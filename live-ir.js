// Worker-only. Instrument Clang 22's -O0 LLVM IR, never the user's source.
// Locations and addresses come from Clang debug records. A hook executes only
// if the corresponding WASM instruction runs (including recursion/back edges).
function instrumentLiveIR(ir,source,unit='main.cpp',offset=0){
  const metadata=new Map(), events=[], functions=new Map(), files=new Set();
  const sourceLines=source.split(/\r?\n/);
  const number=(text,key)=>Number(text?.match(new RegExp('(?:\\(|, )'+key+': !?(\\d+)'))?.[1]||0);
  function nameOf(text){
    const raw=text?.match(/\bname: "((?:\\.|[^"\\])*)"/)?.[1]||'';
    return raw.replace(/(?:\\[\da-f]{2})+/gi,bytes=>
      new TextDecoder().decode(Uint8Array.from(bytes.match(/[\da-f]{2}/gi),hex=>parseInt(hex,16)))).slice(0,100);
  }
  const lines=ir.split('\n');
  for(const line of lines){
    if(line[0]!=='!')continue;
    const match=/^!(\d+) = (.*)$/.exec(line);
    if(!match)continue;
    metadata.set(+match[1],match[2]);
    if(match[2].startsWith('!DIFile(filename: "'+unit+'"')||
       match[2].startsWith('!DIFile(filename: "/'+unit+'"'))files.add(+match[1]);
  }
  const inFile=node=>files.has(number(node,'file'));
  const validLine=n=>n>=1&&n<=sourceLines.length;
  const locations=new Map(), scopes=new Map();
  function scopePath(id){
    if(scopes.has(id))return scopes.get(id);
    const path=[];
    while(id&&path.length<64){
      path.push(id);
      const node=metadata.get(id);
      if(!node?.includes('!DILexicalBlock'))break;
      id=number(node,'scope');
    }
    scopes.set(path[0],path);
    return path;
  }
  function location(id){
    if(locations.has(id))return locations.get(id);
    let node=metadata.get(id);
    for(let i=0;i<32&&node?.includes('inlinedAt:');i++)node=metadata.get(number(node,'inlinedAt'));
    const line=number(node,'line'),scope=number(node,'scope');
    const loc=validLine(line)?{line,column:number(node,'column'),scope,path:scopePath(scope),
      structural:/^\s*[{};]*\s*(?:\/\/.*)?$/.test(sourceLines[line-1])}:null;
    locations.set(id,loc);
    return loc;
  }
  function variable(id){
    const node=metadata.get(id),name=nameOf(node),type=number(node,'type');
    if(!type||!name||name.startsWith('__')||name!=='this'&&node.includes('DIFlagArtificial'))return null;
    return {id,name,type,scope:number(node,'scope'),line:number(node,'line'),arg:!!number(node,'arg')};
  }
  const symbol=String.raw`(?:"(?:\\.|[^"\\])*"|[-a-zA-Z$._0-9]+)`;
  const definition=new RegExp('^define .*?@('+symbol+')\\(.*!dbg !(\\d+) .*\\{$');
  const globalPattern=new RegExp('^(@'+symbol+') = .* !dbg !(\\d+)');
  const globals=[];
  for(const line of lines){
    if(line.startsWith('define ')){
      const match=definition.exec(line);
      if(!match)continue;
      const id=+match[2],node=metadata.get(id);
      if(!inFile(node)||node.includes('DIFlagArtificial'))continue;
      const name=nameOf(node),start=number(node,'scopeLine')||number(node,'line');
      if(!name||!validLine(start))continue;
      functions.set(match[1],{id,name,unit,line:start,column:0,scope:id,path:[id]});
    }else if(line[0]==='@'){
      const match=globalPattern.exec(line);
      if(!match||globals.length>=128)continue;
      const id=number(metadata.get(+match[2]),'var');
      if(!inFile(metadata.get(id)))continue;
      const slot=variable(id);
      if(slot)globals.push({slot,address:match[1]});
    }
  }
  const hookName='__cpp_enhancer_live_'+offset;
  if(ir.includes('@'+hookName+'('))throw Error('当前代码使用了推演保留的函数名。');
  function hook(event,pointer='null',size='0',old='null'){
    const index=offset+events.length;
    events.push(event);
    return '  call void @'+hookName+'(i32 '+index+', ptr '+pointer+', i32 '+size+', ptr '+old+')';
  }
  const output=[];
  const emit=(...args)=>output.push(hook(...args));
  // Track real allocation ranges across library and application functions.
  // Ignore placement new, indirect calls and expressions without a simple SSA
  // operand. A pointer without a known live target stays an address.
  const resultPattern=new RegExp('^  (%'+symbol+') = ');
  const simplePtr=new RegExp('([%@]'+symbol+'|null)$');
  const simpleInt=new RegExp('(%'+symbol+'|-?\\d+)$');
  const pointerArg=arg=>arg?.trim().match(simplePtr)?.[1];
  const intArg=arg=>arg?.trim().match(simpleInt)?.[1];
  const width=arg=>arg?.match(/\bdereferenceable\((\d+)\)/)?.[1]||'0';
  function storeWidth(line){
    const t=line.match(/^  store (?:atomic )?(?:volatile )?(\w+)/)?.[1];
    return String(/^i\d+$/.test(t)?Math.ceil(+t.slice(1)/8):({ptr:4,float:4,double:8,fp128:16})[t]||0);
  }
  function allocation(line,callee,args){
    if(!/^(?:_Zn[aw]m(?!Pv)|_Zd[la]Pv|malloc$|calloc$|realloc$|free$|aligned_alloc$)/.test(callee))return;
    const first=pointerArg(args[0]);
    if(callee==='free'||callee.startsWith('_Zd')){
      if(first)emit({kind:'free'},first);
      return;
    }
    const result=line.match(resultPattern)?.[1];
    if(!result||!line.includes('ptr @'))return;
    let size=intArg(args[callee==='realloc'||callee==='aligned_alloc'?1:0]);
    if(!size)return;
    if(callee==='calloc'){
      const count=intArg(args[1]);
      if(!count)return;
      const temp='%__cpp_enhancer_count_'+events.length;
      output.push('  '+temp+' = mul i32 '+size+', '+count);
      size=temp;
    }
    emit({kind:'alloc'},result,size,callee==='realloc'?first:undefined);
  }
  const declPattern=new RegExp('#dbg_declare\\(ptr ([%@]'+symbol+'), !(\\d+), !DIExpression\\(([^)]*)\\), !(\\d+)');
  const callPattern=new RegExp('\\bcall\\b.*?([@%]'+symbol+')\\((.*)\\)(?: [^,]*)?(?:, !|$)');
  const accessPattern=new RegExp(', ptr ([%@]'+symbol+')(?:,|$)');
  const unbuffered=unit==='main.cpp'&&!/@(?:setbuf|setvbuf|setlinebuf|setbuffer)\(/.test(ir)
    &&!/^@stdout = (?!external .*ptr)/m.test(ir);
  let fn=null,entry=false,withStdout=false;
  for(let i=0;i<lines.length;i++){
    let line=lines[i];
    if(line.startsWith('define ')){
      const key=definition.exec(line)?.[1];
      fn=functions.get(key);
      // The Itanium ABI emits outer constructor/destructor forwarding thunks
      // for the same source function. Instrument the body only.
      if(fn&&/[CD]1/.test(key)&&functions.has(key.replace(/([CD])1/,'$12')))fn=null;
      entry=!!fn;
      output.push(line);
      continue;
    }
    if(line==='}')fn=null;
    if(entry&&/^[^ ;].*:\s*(;.*)?$/.test(line)){
      entry=false;
      output.push(line);
      if(fn.name==='main'&&unbuffered){
        withStdout=true;
        output.push('  %__cpp_enhancer_stdout = load ptr, ptr @stdout, align 4',
          '  call void @setbuf(ptr %__cpp_enhancer_stdout, ptr null)');
      }
      emit({kind:'enter',fn});
      for(const {slot,address} of globals)emit({kind:'global',slot},address);
      continue;
    }
    if(!fn&&!/ call .*@(?:_Z[nad]|malloc|calloc|free|realloc|aligned_alloc)/.test(line)){
      output.push(line);
      continue;
    }
    if(line.includes('#dbg_declare(')){
      output.push(line);
      const bind=declPattern.exec(line);
      if(!bind||bind[3]&&bind[3]!=='DW_OP_deref')continue;
      const slot=variable(+bind[2]);
      if(slot)emit({kind:'bind',slot:{...slot,indirect:!!bind[3]},loc:location(+bind[4])},bind[1]);
      continue;
    }
    if(/^  switch /.test(line)&&line.endsWith('[')){
      const start=i;
      while(i+1<lines.length&&!/^\s*\]/.test(lines[i]))i++;
      line=lines.slice(start,i+1).join('\n');
    }
    const call=line.includes('call ')?callPattern.exec(line):null;
    const callee=call?.[1].slice(1)||'';
    const args=call?call[2].split(','):[];
    const dbg=fn&&line.match(/!dbg !(\d+)/);
    const loc=dbg&&location(+dbg[1]);
    const ret=fn&&/^  ret /.test(line);
    if(ret||loc&&/^  (?:br |switch |indirectbr |unreachable)/.test(line)){
      if(ret)emit({kind:'exit',loc});
      else emit({kind:'branch',loc,conditional:!line.startsWith('  br label')});
      output.push(line);
      continue;
    }
    const isCall=loc&&call&&!callee.startsWith('llvm.')&&!line.includes('musttail ');
    if(isCall)emit({kind:'before',loc});
    output.push(line);
    if(call)allocation(line,callee,args);
    if(!loc)continue;
    if(/^  store |^  %.* = (?:load|atomicrmw|cmpxchg) /.test(line)){
      const operand=accessPattern.exec(line)?.[1];
      const kind=line.includes(' = load ')?'read':'write';
      if(operand)emit({kind,loc},operand,kind==='write'?storeWidth(line):'0');
    }else if(isCall||/^llvm\.mem(?:set|move|cpy)/.test(callee)){
      // Constructors and stream extraction can initialise storage without
      // emitting a store in the caller. Observe the destination after return.
      const destroy=/D[012](?:B\w+)?Ev$/.test(callee);
      const stream=/basic_istream|__2rs|getline/.test(callee);
      const first=pointerArg(args[0]);
      if(stream||/scanf/.test(callee)){
        for(const arg of args.slice(1)){
          const target=pointerArg(arg);
          if(target&&arg.trim().startsWith('ptr '))emit({kind:'touch',loc},target,width(arg));
        }
      }
      const target=destroy||/C[012]|^llvm\.mem/.test(callee)||args[0]?.includes('sret(')?first:undefined;
      // Constructor dereferenceable(N) excludes trailing ABI padding, e.g.
      // optional<int> has 5 data bytes in an 8-byte slot. The completed
      // object is valid even when the last three bytes were never touched.
      const size=callee.startsWith('llvm.mem')?intArg(args[2]):'0';
      emit({kind:destroy?'destroy':'call',loc},target,size);
    }
  }
  if(!events.length&&unit==='main.cpp')throw Error('未取得 main.cpp 的源码位置，请检查 #line 或入口函数。');
  if(withStdout){
    if(!/^@stdout = /m.test(ir))output.push('@stdout = external constant ptr, align 4');
    output.push('declare void @setbuf(ptr, ptr)');
  }
  output.push('declare void @'+hookName+'(i32, ptr, i32, ptr) "wasm-import-module"="cpp_live" "wasm-import-name"="step"');
  return {ir:output.join('\n'),metadata,events};
}
