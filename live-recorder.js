// The trace is a bounded sequence of immutable snapshots. Code, input and
// memory stay in this run's disposable worker. No console parsing, no eval.
function createLiveRecorder(input,getOutput){
  const events=[],frames=[],stack=[],globals=new Map(),allocations=new Map();
  const links=new Set();
  const definitions=new Map();
  allocations.released=new Map();
  const frameLimit=1200,byteLimit=4*1024*1024;
  let probes=0,bytes=0,limit='',sequence=0,omitted=0,clipped=false;
  const trim=s=>{
    if(s.length<=800)return s;
    clipped=true;
    return s.slice(0,390)+' … '+s.slice(-390);
  };
  const stdin=trim(input);
  function instrument(ir,source,unit){
    const result=instrumentLiveIR(ir,source,unit,events.length);
    const memory=createLiveMemory(result.metadata);
    // Clang emits only a forward declaration for imported record types in
    // main.cpp. Resolve it against the module's own DWARF by ODR identifier.
    if(unit!=='main.cpp')for(const [id,text] of result.metadata){
      if(!text.includes('!DICompositeType(')||!text.includes('identifier:')||text.includes('DIFlagFwdDecl'))continue;
      const identifier=memory.node(id)?.identifier;
      if(identifier)definitions.set(identifier,{memory,type:id});
    }
    for(const event of result.events){
      if(event.kind==='enter')event.memory=memory;
      events.push(event);
    }
    return result.ir;
  }
  // Track the lifetime of the pointee, not just its address. The allocator can
  // reuse freed bytes for an unrelated object before the next assignment.
  function expire(address,size,reason){
    for(const link of links){
      if(link.p>=address&&link.p<address+size)link.invalid=reason;
    }
  }
  function retire(context,local){
    if(local.link)links.delete(local.link);
    if(!local.indirect)expire(local.address,local.size,'已失效');
    context.slots.delete(local.id);
  }
  function allocation(address,size){
    if(!address)return;
    const {released}=allocations;
    if(size){
      for(const [lo,width] of released){
        if(lo<address+size&&lo+width>address){
          released.delete(lo);
          if(allocations.get(lo)===0)allocations.delete(lo);
        }
      }
    }else if(allocations.get(address)){
      expire(address,allocations.get(address),'已释放');
      if(released.size>=128){
        const first=released.keys().next().value;
        if(allocations.get(first)===0)allocations.delete(first);
        released.delete(first);
      }
      released.set(address,allocations.get(address));
    }
    if(!size&&!allocations.has(address))return;
    allocations.delete(address);
    if(allocations.size>=4096)allocations.delete(allocations.keys().next().value);
    allocations.set(address,size);
  }
  function bind(context,event,address){
    const {slot,kind}=event,global=kind==='global';
    if(global&&globals.has(address))return;
    const imported=definitions.get(context.memory.type(slot.type)?.identifier);
    const memory=imported?.memory??context.memory;
    const type=imported?.type??slot.type;
    const size=memory.size(type);
    const local={...slot,address,initialized:global||slot.arg||slot.indirect,type,size,memory};
    const t=memory.type(type);
    const prior=context.slots.get(slot.id);
    if(!global&&prior)retire(context,prior);
    if(['DW_TAG_pointer_type','DW_TAG_reference_type','DW_TAG_rvalue_reference_type'].includes(t?.tag)
       ||/^(?:__wrap_iter|__\w+_iterator)</.test(t?.name)){
      local.link={p:0};
      links.add(local.link);
    }
    if(!local.initialized&&t?.tag==='DW_TAG_array_type'){
      local.initialized=true;
      local.written=[];
    }
    if(global)globals.set(address,local);
    else context.slots.set(slot.id,local);
  }
  function visible(context){
    return [...context.slots.values()].filter(slot=>slot.arg||context.loc.path.includes(slot.scope));
  }
  function mark(local,address,n){
    if(local.link&&address===local.address)local.link.invalid=null;
    if(local.initialized&&!local.written)return;
    const start=local.address,end=start+local.size;
    if(address<start||address>=end)return;
    local.initialized=true;
    if(address===start&&(!n||n>=local.size)){delete local.written;return;}
    const ranges=local.written??=[];
    let lo=address,hi=Math.min(end,address+(n||1));
    for(let i=ranges.length-1;i>=0;i--){
      const [a,b]=ranges[i];
      if(a<=hi&&b>=lo){
        lo=Math.min(lo,a);hi=Math.max(hi,b);
        ranges.splice(i,1);
      }
    }
    if(lo===start&&hi===end)delete local.written;
    else if(ranges.length<128)ranges.push([lo,hi]);
  }
  function touch(address,size,destroy){
    if(!address)return;
    if(!destroy&&globals.has(address))mark(globals.get(address),address,size);
    for(let i=stack.length-1;i>=Math.max(0,stack.length-12);i--){
      const context=stack[i];
      for(const slot of context.slots.values()){
        if(destroy&&slot.address===address)retire(context,slot);
        else if(!destroy)mark(slot,address,size);
      }
    }
  }
  function snapshot(view){
    const groups=new Map(),names=new Set(['in','out','调用栈']);
    let total=0,skip=0;
    function add(slot,owner,shadowed=false){
      if(total++>=48){skip++;return;}
      let name=shadowed?owner+'.'+slot.name:slot.name;
      if(names.has(name))name=owner+'.'+name;
      for(let i=2;names.has(name);i++)name=owner+'.'+slot.name+'#'+i;
      names.add(name);
      if(!groups.has(slot.memory))groups.set(slot.memory,[]);
      groups.get(slot.memory).push({...slot,name});
    }
    for(let i=stack.length-1;i>=Math.max(0,stack.length-6);i--){
      const context=stack[i],list=visible(context);
      const inner=new Map(list.map(slot=>[slot.name,slot]));
      for(const slot of list)add(slot,context.fn.name+'#'+(i+1),inner.get(slot.name)!==slot);
    }
    for(const slot of globals.values())add(slot,'全局');
    const addresses=Object.create(null),state=Object.create(null);
    if(stdin)state.in=stdin;
    if(stack.length>1)state['call:调用栈']=[...(stack.length>8?['…']:[]),...stack.slice(-8).map(c=>c.fn.name)];
    for(const [memory,slots] of groups){
      const data=memory.snapshot(view,slots,allocations);
      Object.assign(state,data.state);
      Object.assign(addresses,data.addresses);
      skip+=data.omitted;
    }
    state.out=trim(getOutput());
    return {state,addresses,omitted:skip};
  }
  function pathAt(addresses,address){
    if(!address)return;
    // An object and its first element may have the same numeric address.
    // Prefer the element/field over its enclosing object in a data flow.
    let path;
    for(const [name,p] of Object.entries(addresses)){
      if(p===address&&(!path||name.length>path.length))path=name;
    }
    return path;
  }
  function capture(view,context,kind,target=0){
    const {fn,loc,reads,seq}=context;
    const previous=frames.at(-1);
    const same=previous&&previous.line===loc.line&&previous.seq===seq;
    const {state,addresses,omitted:skip}=snapshot(view);
    const flow=new Set();
    const outputChanged=previous?state.out!==previous.state.out:!!state.out;
    const destination=outputChanged?'out':pathAt(addresses,target);
    for(const p of reads){
      const name=pathAt(addresses,p);
      if(name)flow.add(destination&&name!==destination?name+'>'+destination:name);
    }
    if(destination)flow.add(destination);
    if(same&&!outputChanged&&JSON.stringify(state)===JSON.stringify(previous.state)
      &&JSON.stringify(addresses)===JSON.stringify(previous.addresses)){
      if(kind==='exit'||kind==='branch'||kind==='invoke')previous.kind=kind;
      if(flow.size)previous.flow=[...new Set([...previous.flow,...flow])].slice(-10);
      reads.clear();
      return;
    }
    reads.clear();
    const frame={unit:fn.unit,fn:fn.name,line:loc.line,column:loc.column,seq,kind,depth:stack.length,
      state,addresses,flow:[...flow],omitted:skip};
    bytes+=JSON.stringify(frame).length*2;
    if(bytes>byteLimit){limit='记录大小达到 4 MiB';return;}
    omitted=Math.max(omitted,skip);
    frames.push(frame);
    if(frames.length>=frameLimit)limit='已记录前 '+frameLimit+' 步';
  }
  function step(instance,id,address,size,old){
    if(limit)return;
    if(++probes>60000){limit='已达到运行观察次数上限';return;}
    const event=events[id];
    if(!event)return;
    const {kind,loc}=event;
    address>>>=0;size>>>=0;
    if(kind==='free'){allocation(address,0);return;}
    if(kind==='alloc'){
      if(address&&old)allocation(old>>>0,0);
      allocation(address,size);
      return;
    }
    const context=stack.at(-1);
    const view=new DataView(instance.current.exports.memory.buffer);
    if(kind==='enter'){
      if(context)capture(view,context,'invoke');
      if(stack.length>=128){limit='调用深度达到 128 层';return;}
      const {fn,memory}=event;
      stack.push({fn,seq:++sequence,loc:fn,memory,slots:new Map(),reads:new Set()});
      return;
    }
    if(!context)return;
    if(context.pending&&(!loc||context.loc.line!==loc.line)){
      capture(view,context,context.pending);
      context.pending=null;
    }
    if(loc){
      if(loc.scope!==context.loc.scope){
        for(const slot of context.slots.values()){
          if(!slot.arg&&!loc.path.includes(slot.scope))retire(context,slot);
        }
      }
      context.loc=loc;
    }
    if(kind==='bind'||kind==='global'){
      bind(context,event,address);
      if(kind==='bind'&&loc&&!event.slot.arg)context.pending='bind';
      return;
    }
    if(kind==='before')return;
    if(kind==='read'){
      if(context.reads.size<12)context.reads.add(address);
      context.pending='read';
      return;
    }
    if(kind==='touch'||kind==='write'||kind==='call'||kind==='destroy'){
      touch(address,size,kind==='destroy');
      if(kind==='touch')return;
    }
    context.pending=null;
    if(kind==='branch'&&!event.conditional&&loc.structural&&frames.at(-1)?.seq===context.seq
       &&frames.at(-1).line!==context.loc.line&&!context.reads.size)return;
    capture(view,context,kind,address);
    if(kind==='exit'){
      for(const slot of context.slots.values())retire(context,slot);
      stack.pop();
    }
  }
  function imports({instance}){
    return {cpp_live:{step:(...args)=>step(instance,...args)}};
  }
  function finish(){
    const last=frames.at(-1);
    // Libraries may flush a buffered stream at process exit. Only associate
    // the last screen with that output if we actually reached the end.
    if(last&&!limit&&last.state.out!==trim(getOutput())){
      last.state.out=trim(getOutput());
      last.flushed=true;
    }
    return {frames,limit,omitted,clipped};
  }
  return {instrument,imports,finish};
}
