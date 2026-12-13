// Inspect the wasm32-wasi program at a probe, using its own Clang debug types.
// Never retain a DataView across probes: a call to the allocator may grow memory.
function createLiveMemory(metadata){
  const nodes=new Map(),types=new Map(),lists=new Map();
  const decoder=new TextDecoder();
  const aliases=new Set(['DW_TAG_typedef','DW_TAG_const_type','DW_TAG_restrict_type',
    'DW_TAG_volatile_type','DW_TAG_atomic_type']);
  const pointerKinds=new Set(['DW_TAG_pointer_type','DW_TAG_reference_type','DW_TAG_rvalue_reference_type']);
  const nullptr=t=>t?.name==='decltype(nullptr)'||t?.name==='std::nullptr_t';
  function unquote(text){
    // LLVM escapes non-ASCII bytes in quoted metadata, including Chinese names.
    return text.slice(1,-1).replace(/(?:\\[\da-f]{2})+/gi,encoded=>{
      const bytes=new Uint8Array(encoded.length/3);
      for(let i=0;i<bytes.length;i++)bytes[i]=parseInt(encoded.slice(i*3+1,i*3+3),16);
      return decoder.decode(bytes);
    }).replace(/\\\\/g,'\\');
  }
  function node(id){
    if(nodes.has(id))return nodes.get(id);
    const raw=metadata.get(id);
    const match=raw&&/^(?:distinct )?!(DI\w+)\(/.exec(raw);
    if(!match)return null;
    const info={id,kind:match[1],raw,name:'',flags:'',size:0,offset:0};
    const fields=raw.slice(match[0].length,-1);
    for(const [,key,v] of fields.matchAll(/(?:^|, )(\w+): ("(?:\\.|[^"\\])*"|[^,]*)/g)){
      if(v[0]==='"')info[key]=unquote(v);
      else if(/^!\d+$/.test(v))info[key]=Number(v.slice(1));
      else if(/^-?\d+$/.test(v)&&Number.isSafeInteger(Number(v)))info[key]=Number(v);
      else info[key]=v;
    }
    nodes.set(id,info);
    return info;
  }
  function list(id){
    if(lists.has(id))return lists.get(id);
    const raw=metadata.get(id),items=[];
    if(raw?.startsWith('!{')){
      for(const m of raw.matchAll(/!(\d+)/g)){
        items.push(Number(m[1]));
        if(items.length>=512)break;
      }
    }
    lists.set(id,items);
    return items;
  }
  function type(id){
    if(types.has(id))return types.get(id);
    let t=node(id);
    for(let i=0;i<24&&t&&aliases.has(t.tag);i++)t=node(t.baseType);
    if(aliases.has(t?.tag))t=null;
    types.set(id,t);
    return t;
  }
  function size(id){
    const t=type(id);
    if(!t)return 0;
    if(pointerKinds.has(t.tag)||nullptr(t))return 4;
    return Number.isSafeInteger(t.size)&&t.size>0?Math.ceil(t.size/8):0;
  }
  const stl=typeof createLiveStl==='function'?createLiveStl({metadata,type,size,node,list}):null;
  const hex=x=>'0x'+x.toString(16);
  const scalar=value=>({kind:'var',value});
  const exact=x=>Number.isSafeInteger(Number(x))?Number(x):String(x);
  function character(x){
    if(x===0)return '\\0';
    if(x===9||x===10||x===13||x>=32&&x<127)return String.fromCharCode(x);
    return '\\x'+x.toString(16).padStart(2,'0');
  }
  function real(x){
    if(Object.is(x,-0))return '-0';
    return Number.isFinite(x)?x:String(x);
  }
  // wasm32 long double is binary128. Keep a hex significand when a JavaScript
  // number would round it, so the snapshot never silently drops mantissa bits.
  function extended(view,p){
    const high=view.getBigUint64(p+8,true);
    const negative=high>>63n,sign=negative?'-':'';
    const exponent=Number((high>>48n)&32767n);
    const fraction=(high&0xffffffffffffn)<<64n|view.getBigUint64(p,true);
    if(exponent===32767)return fraction?'NaN':sign+'Infinity';
    if(!exponent&&!fraction)return negative?'-0':0;
    const power=(exponent||1)-16383;
    if(exponent&&power>=-1022&&power<=1023&&!(fraction&((1n<<60n)-1n))){
      return (negative?-1:1)*(1+Number(fraction)/2**112)*2**power;
    }
    return sign+(exponent?'0x1.':'0x0.')+fraction.toString(16).padStart(28,'0')+'p'+power;
  }
  function basic(view,t,p){
    if(t.name==='char'&&t.size===8)return character(view.getUint8(p));
    if(t.encoding==='DW_ATE_boolean'&&t.size===8){
      const b=view.getUint8(p);
      return b<2?Boolean(b):null;
    }
    if(t.encoding==='DW_ATE_float'){
      if(t.size===32)return real(view.getFloat32(p,true));
      if(t.size===64)return real(view.getFloat64(p,true));
      if(t.size===128)return extended(view,p);
      return null;
    }
    if(!/^DW_ATE_(?:unsigned|signed|unsigned_char|signed_char|UTF|UCS|ASCII)$/.test(t.encoding))return null;
    const signed=t.encoding.startsWith('DW_ATE_signed');
    if(t.size===8)return signed?view.getInt8(p):view.getUint8(p);
    if(t.size===16)return signed?view.getInt16(p,true):view.getUint16(p,true);
    if(t.size===32)return signed?view.getInt32(p,true):view.getUint32(p,true);
    if(t.size===64)return exact(signed?view.getBigInt64(p,true):view.getBigUint64(p,true));
    if(t.size===128){
      const bits=view.getBigUint64(p,true)|(view.getBigUint64(p+8,true)<<64n);
      return exact(signed?BigInt.asIntN(128,bits):bits);
    }
    return null;
  }
  function enumeration(t,value){
    if(value==null)return null;
    for(const id of list(t.elements)){
      const item=node(id);
      if(item?.kind==='DIEnumerator'&&String(item.value)===String(value))
        return (t.flags.includes('DIFlagEnumClass')&&t.name?t.name+'::':'')+item.name;
    }
    return value;
  }
  function snapshot(view,locals,allocations){
    const state=Object.create(null),addresses=Object.create(null),targets=new Map();
    const links=new Map(locals.filter(s=>s.link).map(s=>[s.name,s.link]));
    const refs=[],objects=new Map();
    let omitted=0,reads=0,points=0;
    const valid=(p,n=1)=>Number.isSafeInteger(p)&&p>0&&Number.isSafeInteger(n)&&n>=0&&n<=131072&&p+n<=view.byteLength;
    // An alias may point into a released array or make_shared control block.
    // A later allocation can cover the same bytes from a different base.
    const released=allocations?.released,checked=new Map();
    function allocationAt(p){
      if(!allocations)return;
      const exact=allocations.get(p);
      if(exact>0)return exact;
      if(exact!==0&&!released?.size)return;
      if(checked.has(p))return checked.get(p);
      let freed=exact===0;
      if(!freed)for(const [base,bytes] of released){
        if(base<=p&&p<base+bytes){freed=true;break;}
      }
      let remaining;
      if(freed){
        remaining=0;
        for(const [base,bytes] of allocations){
          if(base<=p&&p<base+bytes){remaining=base+bytes-p;break;}
        }
      }
      checked.set(p,remaining);
      return remaining;
    }
    function alive(p,n=1){
      if(!valid(p,n))return false;
      const span=allocationAt(p);
      return span===undefined||span>0&&span>=n;
    }
    // A partially populated C array or aggregate can contain old stack bytes.
    // Merge adjacent writes so a value written in several parts is recognised.
    let written=null;
    function coverage(p,n,ranges){
      const spans=[];
      for(const pair of ranges.slice(0,2048)){
        if(!Array.isArray(pair)||!Number.isSafeInteger(pair[0])||!Number.isSafeInteger(pair[1]))continue;
        const lo=Math.max(p,pair[0]),hi=Math.min(p+n,pair[1]);
        if(lo<hi)spans.push([lo,hi]);
      }
      spans.sort((a,b)=>a[0]-b[0]);
      const merged=[];
      for(const span of spans){
        const last=merged.at(-1);
        if(last&&last[1]>=span[0])last[1]=Math.max(last[1],span[1]);
        else merged.push(span);
      }
      return {p,end:p+n,spans:merged};
    }
    function covered(p,n){
      if(!written||p>=written.end||p+n<=written.p)return true;
      for(const span of written.spans){
        if(span[0]>p)return false;
        if(span[1]>=p+n)return true;
      }
      return false;
    }
    function address(name,p,id){
      if(!name||name.length>256||!valid(p)||points>=1024)return;
      addresses[name]=p;
      alias(name,p,id);
    }
    function target(p,id){
      const options=targets.get(p)||[];
      // An object, its base and its first member can share the same address.
      const canonical=type(id);
      const exact=canonical&&options.find(o=>o.id===canonical.id);
      if(exact)return exact.name;
      const end=endpoints.get(p);
      if(end&&(!end.id||end.id===canonical?.id))return end.label;
      if(!options.length)return;
      if(canonical?.tag==='DW_TAG_array_type'){
        const row=options.find(o=>o.row);
        if(row)return row.name;
      }
      return options.reduce((a,b)=>a.name.length<=b.name.length?a:b).name;
    }
    function ref(name,p,id){
      const link=links.get(name);
      if(link){
        if(link.p===p&&link.invalid)return {kind:'ref',value:link.invalid};
        link.p=p;
        link.invalid=null;
      }
      if(!p)return {kind:'ref',value:'nullptr'};
      if(refs.length>=512)return {kind:'ref',value:hex(p)};
      // Delay name resolution until all locals, fields and container cells exist.
      const index=refs.push({name,p,id})-1;
      return {kind:'ref',value:'\0ref'+index+'\0'};
    }
    function bitField(field,base){
      const t=type(field.baseType),bits=field.size;
      const raw=t?.tag==='DW_TAG_enumeration_type'?type(t.baseType):t;
      const p=base+Math.floor(field.offset/8),start=field.offset%8;
      const count=Math.ceil((bits+start)/8);
      if(!raw||!Number.isInteger(bits)||bits<=0||bits>64||!valid(p,count))return null;
      if(!covered(p,count))return '?';
      let value=0n;
      for(let i=count-1;i>=0;i--)value=value<<8n|BigInt(view.getUint8(p+i));
      value>>=BigInt(start);
      value=raw.encoding?.startsWith('DW_ATE_signed')?BigInt.asIntN(bits,value):BigInt.asUintN(bits,value);
      if(t.tag==='DW_TAG_enumeration_type')return enumeration(t,exact(value));
      return t.encoding==='DW_ATE_boolean'?!!value:exact(value);
    }
    const endpoints=new Map();
    function alias(label,p,id,row=false){
      if(!label||!valid(p)||points>=1024)return;
      const options=targets.get(p)||[];
      const canonical=type(id)?.id;
      if(options.some(o=>o.name===label&&o.id===canonical))return;
      points++;
      options.push({name:label,id:canonical,row});
      targets.set(p,options);
    }
    function endpoint(p,id,label='end'){
      if(!endpoints.has(p)&&valid(p,0)&&endpoints.size<128)endpoints.set(p,{id:type(id)?.id,label});
    }
    let notes=0;
    function note(key,value){
      if(!key||value==null||notes>=16||key.length>200)return;
      if(!['string','boolean','number'].includes(typeof value))return;
      state['var:'+key]=value;
      notes++;
    }
    function compact(data){
      if(!data)return '?';
      const value=data.value;
      if(!value||typeof value!=='object')return value;
      const parts=Object.entries(value).slice(0,6).map(([k,v])=>Array.isArray(value)?String(v):k+'='+v);
      if(Object.keys(value).length>parts.length)parts.push('…');
      return '{'+parts.join(', ')+'}';
    }
    function arrayOf(id,p,name,depth,rows,columns,grid=false){
      const width=size(id);
      const total=rows*columns;
      if(!width||!Number.isSafeInteger(total)||total<1||!valid(p,width*total))return null;
      const nc=Math.min(grid?8:32,columns),nr=Math.min(8,rows);
      const result=[];
      for(let r=0;r<nr;r++){
        const row=[];
        if(grid){
          const label=name+'['+r+']',start=p+r*columns*width;
          alias(label,start,undefined,true);
          addresses[label]=start;
        }
        for(let c=0;c<nc;c++){
          if((c===nc-1&&nc<columns)||(r===nr-1&&nr<rows)){
            row.push('…');
            continue;
          }
          const label=name+'['+(grid?r+',':'')+c+']';
          const item=read(id,p+(r*columns+c)*width,label,depth+1);
          if(!item)return null;
          row.push(compact(item));
        }
        result.push(row);
      }
      return grid?{kind:'grid',value:result}:{kind:'array',value:result[0]};
    }
    function nativeArray(t,p,name,depth){
      const shape=list(t.elements).map(id=>node(id)?.count);
      if(!shape.length||shape.length>2||shape.some(n=>!Number.isSafeInteger(n)||n<1))return null;
      return arrayOf(t.baseType,p,name,depth,shape.length===1?1:shape[0],shape.at(-1),shape.length===2);
    }
    function record(t,p,name,depth){
      const fields=Object.create(null);
      let count=0,hasFields=false,emptyBase=false;
      function add(key,value){
        if(value==null||count>=20||Object.hasOwn(fields,key))return;
        fields[key]=value;
        count++;
      }
      for(const id of list(t.elements)){
        if(count>=20||reads>=768)break;
        const f=node(id);
        if(!f||f.flags.includes('DIFlagArtificial')||f.flags.includes('DIFlagStaticMember'))continue;
        const base=f.tag==='DW_TAG_inheritance';
        if(!base&&(f.tag!=='DW_TAG_member'||!f.name))continue;
        hasFields=true;
        if(base&&f.flags.includes('DIFlagVirtual'))continue;
        if(!Number.isSafeInteger(f.offset)||f.offset<0||f.offset>=t.size)continue;
        if(f.flags.includes('DIFlagBitField')){
          add(f.name,bitField(f,p));
          continue;
        }
        if(f.offset%8||f.offset/8+size(f.baseType)>size(t.id))continue;
        const child=base?name:name+'.'+f.name;
        const data=read(f.baseType,p+f.offset/8,child,depth+1);
        if(!data)continue;
        if(data.kind==='object'){
          if(base&&!Object.keys(data.value).length)emptyBase=true;
          if(!base)add(f.name,type(f.baseType)?.name||'对象');
          const prefix=base?'':f.name+'.';
          for(const [key,value] of Object.entries(data.value))add(prefix+key,value);
        }else if(data.kind==='array'&&data.value.length<=8){
          data.value.forEach((item,i)=>add(f.name+'['+i+']',item));
        }else if(!base)add(f.name,compact(data));
      }
      return count||!hasFields||emptyBase?{kind:'object',value:{...fields}}:null;
    }
    function decode(t,p,name,depth){
      if(!covered(p,size(t.id))){
        if(t.tag==='DW_TAG_array_type')return nativeArray(t,p,name,depth);
        if(t.tag==='DW_TAG_class_type'||t.tag==='DW_TAG_structure_type'){
          // std::array stores elements inline. Other library layouts may
          // contain internal pointers which are not safe to inspect yet.
          if(!node(t.file)?.filename?.includes('/include/'))return record(t,p,name,depth);
          if(t.name.startsWith('array<'))return stl?.(ctx,t,p,name,depth)??null;
        }
        return scalar('?');
      }
      if(nullptr(t))return {kind:'ref',value:'nullptr'};
      if(pointerKinds.has(t.tag))return ref(name,view.getUint32(p,true),t.baseType);
      if(t.kind==='DIBasicType'){
        const value=basic(view,t,p);
        return value==null?null:scalar(value);
      }
      if(t.tag==='DW_TAG_enumeration_type'){
        const raw=type(t.baseType);
        if(!raw||size(raw.id)>size(t.id))return null;
        const value=enumeration(t,basic(view,raw,p));
        return value==null?null:scalar(value);
      }
      if(t.tag==='DW_TAG_array_type')return nativeArray(t,p,name,depth);
      if(t.tag!=='DW_TAG_class_type'&&t.tag!=='DW_TAG_structure_type')return null;
      const special=stl?.(ctx,t,p,name,depth);
      if(special!==undefined)return special;
      // Do not expose the implementation fields of unsupported standard types.
      const file=node(t.file)?.filename;
      if(file&&file!=='main.cpp'&&file.includes('/include/'))return null;
      return record(t,p,name,depth);
    }
    function read(id,p,name,depth=0){
      const t=type(id),width=size(id);
      if(!t||!width||depth>6||reads>=768||!valid(p,width)||name.length>256)return null;
      reads++;
      const data=decode(t,p,name,depth);
      if(data)address(name,p,id);
      return data;
    }
    function heap(name,p,id,depth=1,bytes=0){
      if(!p||!size(id)||depth>6||objects.size>=16||!alive(p,size(id)))return null;
      if(objects.has(p))return objects.get(p);
      const t=type(id);
      const length=bytes/size(id);
      const sequence=length>1&&Number.isInteger(length)&&
        (t.kind==='DIBasicType'||t.tag==='DW_TAG_enumeration_type');
      const label=(sequence?'动态数组·':'*')+name;
      objects.set(p,label);
      const data=sequence?arrayOf(id,p,label,depth,1,length):read(id,p,label,depth);
      if(!data){objects.delete(p);return null;}
      if(sequence)address(label,p,id);
      state[(data.kind==='object'?'heapObj':data.kind)+':'+label]=data.value;
      return label;
    }
    const ctx={view,valid,alive,read,address,ref,heap,alias,endpoint,note};
    const limit=Math.min(64,locals.length);
    omitted+=locals.length-limit;
    for(let i=0;i<limit;i++){
      const local=locals[i];
      const {name,type:id,initialized,indirect}=local;
      let p=local.address;
      if(reads>=768||!name||!size(id)||name.length>200||!valid(p,indirect?4:size(id))){
        omitted++;
        continue;
      }
      if(initialized!==true){
        if(!indirect)address(name,p,id);
        state['var:'+name]='?';
        continue;
      }
      if(indirect)p=view.getUint32(p,true);
      written=Array.isArray(local.written)?coverage(p,size(id),local.written):null;
      const data=read(id,p,name);
      written=null;
      if(data)state[data.kind+':'+name]=data.value;
      else omitted++;
    }
    // Only follow raw pointers when the runtime reports an active allocation.
    // Unknown addresses stay numeric. A one-past iterator is never dereferenced.
    for(const {name,p,id} of refs){
      if(target(p,id)||endpoints.has(p))continue;
      const bytes=allocations?.get(p);
      if(bytes>=size(id)&&valid(p,bytes))heap(name,p,id,1,bytes);
    }
    const resolved=refs.map(({p,id})=>{
      const known=target(p,id);
      if(known)return known;
      if(allocationAt(p)===0)return '已释放';
      return hex(p);
    });
    function resolve(value){
      if(typeof value==='string')return value.replace(/\0ref(\d+)\0/g,(all,i)=>resolved[i]??all);
      if(Array.isArray(value))return value.map(resolve);
      if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,resolve(v)]));
      return value;
    }
    return {state:refs.length?resolve(state):{...state},addresses:{...addresses},omitted};
  }
  return {snapshot,type,node,size,list};
}
