// This reader targets the wasm32 libc++ in compiler/22. Resolve field offsets
// from that program's DWARF. Never call a student's methods during inspection.
function createLiveStl({node,type,size,list}){
  const layouts=new Map(),parameters=new Map(),decoder=new TextDecoder('utf-8',{ignoreBOM:true,fatal:true});
  const lazyViews=new Set(['filter_view','transform_view','take_view','drop_view']);
  // A reverse iterator stores the position *after* the element it denotes.
  // Expose base() rather than guessing the predecessor, even for list nodes.
  const projections={
    reverse_iterator:{'base()':'current'},
    move_iterator:{'base()':'__current_'},
    counted_iterator:{'base()':'__current_','count()':'__count_'},
    subrange:{'begin()':'__begin_','end()':'__end_'},
    iota_view:{起点:'__value_','终点（不含）':'__bound_sentinel_'},
    time_point:{'time_since_epoch().count()':'__d_'},
    unique_lock:{'mutex()':'__m_','owns_lock()':'__owns_'},
    lock_guard:{互斥量:'__m_'},
    counting_semaphore:{可用许可:'__semaphore_.__a_'},
    latch:{剩余计数:'__a_'},
    barrier:{本轮门槛:'__b_.__expected_',阶段标志:'__b_.__phase_'}
  };
  const short=t=>t?.name?.split('<',1)[0];
  function libraryType(t){
    if(t?.kind!=='DICompositeType'||!t.name)return;
    let ns=node(t.scope);
    if(ns?.name==='std'&&short(t)==='initializer_list')return 'initializer_list';
    if(short(t)==='__iterator'&&['filter_view','transform_view'].includes(short(ns)))ns=node(ns.scope);
    if(ns?.name==='chrono'||ns?.name==='filesystem'||ns?.name==='ranges')ns=node(ns.scope);
    if(ns?.kind==='DINamespace'&&ns.name==='__2'&&node(ns.scope)?.name==='std')return short(t);
  }
  function args(t){
    if(!t)return [];
    if(!parameters.has(t.id))parameters.set(t.id,list(t.templateParams).map(node));
    return parameters.get(t.id);
  }
  const param=(t,i=0)=>args(t)[i]?.type;
  const extent=(t,i)=>Number(/^i\d+ (\d+)$/.exec(args(t)[i]?.value)?.[1]);

  // A base class or anonymous union contributes its members to the parent.
  // Keep metadata only, not views or addresses from earlier snapshots.
  function members(t,level=0){
    if(!t?.elements||level>16)return [];
    if(layouts.has(t.id))return layouts.get(t.id);
    const result=[];
    layouts.set(t.id,result);
    for(const id of list(t.elements)){
      const item=node(id);
      if(!item||item.flags.includes('DIFlagStaticMember')||result.length>=96)continue;
      if(item.tag!=='DW_TAG_member'&&item.tag!=='DW_TAG_inheritance')continue;
      const offset=item.offset/8;
      if(!Number.isInteger(offset)||offset<0)continue;
      if(item.name)result.push({name:item.name,offset,id:item.baseType});
      else for(const field of members(type(item.baseType),level+1)){
        if(result.length>=96)break;
        result.push({...field,offset:offset+field.offset});
      }
    }
    return result;
  }
  function field(t,...path){
    let offset=0,id;
    for(const key of path){
      const f=members(t).find(item=>item.name===key);
      if(!f)return null;
      offset+=f.offset;
      id=f.id;
      t=type(id);
    }
    return {offset,id};
  }

  function readStl(ctx,t,p,name,depth){
    const kind=libraryType(t);
    if(!kind)return undefined;
    if(depth>6||!ctx.valid(p,size(t.id)))return null;
    const {view,alive}=ctx;
    const u32=a=>alive(a,4)?view.getUint32(a,true):NaN;
    const top=depth===0;
    const id=param(t),elem=type(id),width=size(id);
    const offset=key=>field(t,key)?.offset;
    const at=key=>u32(p+offset(key));
    const read=(tid,a,label)=>alive(a,size(tid))?ctx.read(tid,a,label,depth+1):null;
    function compact(child){
      if(!child)return null;
      const {kind,value}=child;
      if(kind==='var'||kind==='ref'||kind==='string'||kind==='bits')return value;
      // A nested container in a map, pair or object gets one bounded cell.
      // Keep whole fields so a reference token cannot be split mid-name.
      const sequence=Array.isArray(value);
      if(!sequence&&kind!=='object'&&kind!=='map')return null;
      const parts=[];
      let length=0;
      for(const [k,v] of Object.entries(value)){
        const part=sequence?String(v):k+'='+v;
        length+=part.length+2;
        if(length>128||parts.length===8){parts.push('…');break;}
        parts.push(part);
      }
      return sequence?'['+parts.join(', ')+']':parts.join(', ');
    }

    if(kind==='basic_string'||kind==='basic_string_view'){
      if(width!==1)return null;
      let ptr,n;
      if(kind==='basic_string'){
        // libc++ alternate string layout: the high bit of byte 11 selects
        // heap storage. A short value has 11 inline bytes including the NUL.
        if(size(t.id)!==12||field(t,'__rep_','__l','__cap_')?.offset!==8)return null;
        const tag=view.getUint8(p+11);
        if(tag&128){
          ptr=u32(p);n=u32(p+4);
          if(n>=(u32(p+8)&0x7fffffff)||!ptr)return null;
        }else{
          if(tag>10)return null;
          ptr=p;n=tag;
        }
      }else{ptr=at('__data_');n=at('__size_');}
      if(!Number.isInteger(n)||n&&(!alive(ptr,Math.min(n,128))||ptr+n>view.byteLength))return null;
      let bytes=Math.min(n,128);
      // Never split a UTF-8 sequence at the display limit.
      while(bytes&&bytes<n&&(view.getUint8(ptr+bytes)&192)===128)bytes--;
      let text='';
      if(bytes)try{
        text=decoder.decode(new Uint8Array(view.buffer,view.byteOffset+ptr,bytes));
      }catch{
        // std::string is also a byte container. Replacement characters would
        // corrupt the index of every subsequent byte in non-UTF-8 data.
        const value=[];
        for(let i=0;i<Math.min(n,32);i++){
          value.push('0x'+view.getUint8(ptr+i).toString(16).padStart(2,'0'));
          ctx.address(name+'['+i+']',ptr+i,id);
        }
        if(n>32)value.push('…');
        if(top)ctx.note(name+'.size()',n);
        return {kind:'array',value};
      }
      let a=ptr,i=0;
      for(const ch of text){
        if(!name||a>=ptr+bytes)break;
        ctx.address(name+'['+(a-ptr)+']',a,id);
        i++;
        const code=ch.codePointAt(0);
        a+=code<128?1:code<2048?2:code<65536?3:4;
      }
      if(name&&ptr&&kind==='basic_string')ctx.endpoint(ptr+n,id,name+'.end()');
      if(top&&n!==i)ctx.note(name+'.size()',n);
      return {kind:'string',value:text+(bytes<n?'…':'')};
    }

    if(kind==='unique_ptr'||kind==='shared_ptr'||kind==='weak_ptr'){
      const pointer=type(field(t,'__ptr_')?.id),ptr=at('__ptr_');
      if(!Number.isInteger(ptr)||pointer?.tag!=='DW_TAG_pointer_type')return null;
      let owns=kind==='unique_ptr';
      if(!owns){
        const control=at('__cntrl_');
        if(!Number.isInteger(control))return null;
        let count=0;
        if(control){
          // __shared_owners_ stores one less than use_count(). A weak_ptr
          // retains its control block even after the managed object is gone.
          const ctl=type(type(field(t,'__cntrl_').id)?.baseType);
          const a=control+field(ctl,'__shared_owners_')?.offset;
          if(!alive(control,8)||!alive(a,4))return null;
          count=view.getInt32(a,true)+1;
          if(count<0)return null;
        }
        if(top)ctx.note(name+'.use_count()',count);
        if(kind==='weak_ptr'&&!count)return {kind:'ref',value:'已过期'};
        // A weak observer may precede the surviving owner in declaration
        // order. Let the shared_ptr register the object and resolve it later.
        owns=kind==='shared_ptr'&&count>0;
      }
      const pointed=pointer.baseType;
      // A smart array has no portable element count. Do not infer a length
      // from adjacent memory, or inspect it as a single allocated object.
      if(ptr&&owns&&elem&&elem.tag!=='DW_TAG_array_type'&&width&&alive(ptr,width))
        ctx.heap(name,ptr,pointed,depth+1);
      return ctx.ref(name,ptr,pointed);
    }

    if(kind==='__wrap_iter'||kind==='__deque_iterator'){
      const f=field(t,kind==='__wrap_iter'?'__i_':'__ptr_');
      if(!f||size(f.id)!==4)return null;
      const ptr=u32(p+f.offset);
      return Number.isInteger(ptr)?ctx.ref(name,ptr,type(f.id)?.baseType):null;
    }
    if(Object.hasOwn(projections,kind)){
      const value={};
      for(const [key,member] of Object.entries(projections[kind])){
        const f=field(t,...member.split('.'));
        if(!f)return null;
        const v=compact(read(f.id,p+f.offset,name+'.'+key));
        if(v==null)return null;
        value[key]=v;
      }
      return {kind:'object',value};
    }
    if(/^__(?:map|hash_map)_(?:const_)?iterator$/.test(kind)){
      const f=field(t,'__i_');
      return f?ctx.read(f.id,p+f.offset,name,depth+1):null;
    }
    if(/^__(?:tree|hash|list|forward_list)_(?:const_)?iterator$/.test(kind)){
      const key=kind.startsWith('__hash_')?'__node_':'__ptr_',ptr=at(key);
      return Number.isInteger(ptr)?ctx.ref(name,ptr,type(field(t,key).id)?.baseType):null;
    }

    if(kind==='atomic'||kind==='duration'||kind==='path'){
      const f=kind==='atomic'?field(t,'__a_','__a_value'):field(t,kind==='path'?'__pn_':'__rep_');
      return f?read(f.id,p+f.offset,name):null;
    }
    if(kind==='basic_istringstream'&&width===1){
      const buffer=field(t,'__sb_','__str_');
      const ptr=key=>u32(p+field(t,'__sb_',key)?.offset);
      const first=ptr('__binp_'),pos=ptr('__ninp_'),end=ptr('__einp_');
      if(!buffer||!(first<=pos&&pos<=end&&end<=view.byteLength))return null;
      const text=read(buffer.id,p+buffer.offset,'');
      if(text?.kind!=='string')return null;
      return {kind:'object',value:{原文:text.value,已读字节:pos-first,剩余字节:end-pos}};
    }
    if(lazyViews.has(kind)){
      // Views are lazy. Follow the base chain, but never call a predicate
      // or transform to manufacture values that have not been evaluated.
      let viewType=t,a=p;
      const ops=[];
      while(ops.length<6){
        const op=libraryType(viewType);
        if(!lazyViews.has(op))break;
        const f=field(viewType,'__base_');
        if(!f)return null;
        let text=op.slice(0,-5);
        if(op==='take_view'||op==='drop_view'){
          const count=field(viewType,'__count_');
          const n=count&&read(count.id,a+count.offset,'')?.value;
          if(!Number.isSafeInteger(n))return null;
          text+='('+n+')';
        }
        ops.unshift(text);
        viewType=type(f.id);
        a+=f.offset;
      }
      const v=compact(read(viewType?.id,a,name+'.来源'));
      return v==null?null:{kind:'object',value:{来源:v,惰性操作:ops.join(' → ')}};
    }
    if(kind==='ref_view'||kind==='__iterator'||kind==='coroutine_handle'){
      const f=field(t,kind==='ref_view'?'__range_':kind==='__iterator'?'__current_':'__handle_');
      return f?read(f.id,p+f.offset,name):null;
    }
    if(['strong_ordering','weak_ordering','partial_ordering'].includes(kind)){
      const f=field(t,'__value_');
      if(!f||size(f.id)!==1)return null;
      const code=view.getInt8(p+f.offset);
      const rank=code===-1?'less':code===1?'greater':code===0?(kind==='strong_ordering'?'equal':'equivalent'):
        code===-127&&kind==='partial_ordering'?'unordered':null;
      return rank?{kind:'var',value:kind+'::'+rank}:null;
    }
    if(kind==='stop_source'||kind==='stop_token'){
      const f=field(t,'__state_','__raw_ptr_');
      if(!f)return null;
      const ptr=u32(p+f.offset),control=type(type(f.id)?.baseType);
      const bits=field(control,'__state_','__a_','__a_value');
      if(!bits||!Number.isInteger(ptr))return null;
      const word=ptr?u32(ptr+bits.offset):0;
      if(!Number.isInteger(word))return null;
      // In this libc++ the low bit records stop_requested and the upper
      // bits count sources. Bit one is the callback-list spin lock.
      return {kind:'object',value:{'stop_requested()':!!(word&1),'stop_possible()':!!((word&1)||(word>>>2))}};
    }
    if(['promise','future','shared_future'].includes(kind)){
      const f=field(t,'__state_'),ptr=at('__state_');
      if(!f||!Number.isInteger(ptr))return null;
      if(!ptr)return {kind:'object',value:{共享状态:'无'}};
      const control=type(type(f.id)?.baseType),flags=field(control,'__state_');
      if(!flags||!alive(ptr,flags.offset+4))return null;
      // __assoc_sub_state flags in compiler/22: ready=4, deferred=8.
      const word=u32(ptr+flags.offset);
      if(!(word<=15))return null;
      return {kind:'object',value:{共享状态:'0x'+ptr.toString(16),已就绪:!!(word&4),延迟执行:!!(word&8)}};
    }
    if(kind==='mutex'||kind==='condition_variable'){
      // Do not infer lock state or waiters from opaque pthread storage.
      const a=p+offset(kind==='mutex'?'__m_':'__cv_');
      return alive(a)?{kind:'object',value:{原生句柄:'0x'+a.toString(16)}}:null;
    }
    if(kind==='any'){
      // Type erasure leaves a handler, not a reliable payload type.
      const handler=at('__h_');
      return Number.isInteger(handler)?{kind:'object',value:{有值:!!handler}}:null;
    }
    if(kind==='function'){
      const policy=field(t,'__f_','__policy_');
      if(!policy)return null;
      const ptr=u32(p+policy.offset),flag=field(type(type(policy.id)?.baseType),'__is_null');
      if(!ptr||!flag||!alive(ptr+flag.offset))return null;
      const empty=view.getUint8(ptr+flag.offset);
      return empty<2?{kind:'object',value:{可调用:!empty}}:null;
    }
    if(kind==='pair'||kind==='tuple'||kind==='complex'){
      let fields=members(t);
      if(kind==='tuple'){
        const base=field(t,'__base_');
        if(!base)return null;
        fields=members(type(base.id)).filter(f=>f.name==='__value_')
          .map((f,i)=>({...f,name:String(i),offset:f.offset+base.offset}));
        const pack=args(t)[0]?.value;
        if(fields.length!==list(pack).length)return null;
      }else if(kind==='complex'){
        fields=fields.filter(f=>f.name==='__re_'||f.name==='__im_')
          .map(f=>({...f,name:f.name==='__re_'?'real':'imag'}));
      }else fields=fields.filter(f=>f.name==='first'||f.name==='second');
      if(!fields.length||fields.length>16)return null;
      const value={};
      for(const f of fields){
        const v=compact(read(f.id,p+f.offset,name+'.'+f.name));
        if(v==null)return null;
        value[f.name]=v;
      }
      return {kind:'object',value};
    }

    if(kind==='optional'||kind==='expected'){
      const expected=kind==='expected';
      const path=expected?['__repr_','__v']:[];
      const flag=field(t,...path,expected?'__has_val_':'__engaged_');
      if(!flag||!ctx.valid(p+flag.offset))return null;
      const active=view.getUint8(p+flag.offset);
      if(active>1)return null;
      const value={有值:!!active};
      if(active||expected){
        const key=active?'值':'错误';
        const f=expected?field(t,...path,'__union_','__v',active?'__val_':'__unex_'):field(t,'__val_');
        if(f){
          const v=compact(read(f.id,p+f.offset,name+'.'+key));
          if(v!=null)value[key]=v;
        }
      }
      return {kind:'object',value};
    }
    if(kind==='variant'){
      const alt=field(t,'__impl_','__index'),data=field(t,'__impl_','__data');
      if(!alt||!data||!ctx.valid(p+alt.offset,size(alt.id)))return null;
      const at=p+alt.offset,bytes=size(alt.id);
      const index=bytes===1?view.getUint8(at):bytes===2?view.getUint16(at,true):u32(at);
      const tid=node(list(args(t)[0]?.value)[index])?.type;
      if(!tid)return null;
      const value={下标:index,类型:short(type(tid))||'?'};
      const v=compact(read(tid,p+data.offset,name+'.值'));
      if(v!=null)value.值=v;
      return {kind:'object',value};
    }

    if(kind==='bitset'){
      const n=extent(t,0);
      if(!Number.isInteger(n)||n>size(t.id)*8)return null;
      let value='';
      for(let i=Math.min(32,n)-1;i>=0;i--)value+=(view.getUint8(p+(i>>3))>>(i&7))&1;
      return {kind:'bits',value:(n>32?'…':'')+value};
    }
    if(kind==='queue'||kind==='stack'||kind==='priority_queue'){
      const c=field(t,'c');
      if(!c)return null;
      const data=ctx.read(c.id,p+c.offset,name,depth+1);
      if(!data||!['list','array','deque'].includes(data.kind))return null;
      return {kind:kind==='priority_queue'?'heap':kind,value:data.value};
    }

    // Decode storage separately from elements. Each row of a vector<vector<T>>
    // owns an independent allocation and may have a different length.
    function storage(container,a,label){
      const key=libraryType(container),tid=param(container),stride=size(tid);
      if(!stride||!ctx.valid(a,size(container.id)))return null;
      const get=(...path)=>u32(a+field(container,...path)?.offset);
      let data,count,cap;
      if(key==='array'){
        data=a;count=extent(container,1);
        if(count*stride>size(container.id))return null;
      }else if(key==='span'||key==='initializer_list'){
        data=get(key==='span'?'__data_':'__begin_');
        count=field(container,'__size_')?get('__size_'):extent(container,1);
      }else if(key==='vector'){
        data=get('__begin_');
        if(field(container,'__size_')){
          // vector<bool> packs bits into 32-bit storage words.
          count=get('__size_');cap=get('__cap_')*32;
          if(type(tid)?.name!=='bool'||!(count<=cap)||!data&&cap||data+cap/8>view.byteLength||count&&!alive(data,Math.min(4,Math.ceil(count/8))))return null;
          return {count,tid,cap,bit:i=>(view.getUint8(data+(i>>3))&(1<<(i&7)))!==0};
        }
        const end=get('__end_'),limit=get('__cap_');
        if(!(data<=end&&end<=limit&&limit<=view.byteLength)||!data&&limit)return null;
        count=(end-data)/stride;cap=(limit-data)/stride;
        if(!Number.isInteger(cap))return null;
      }else if(key==='deque'){
        // libc++ __deque_block_size in the bundled sysroot.
        const block=stride<256?Math.floor(4096/stride):16;
        const begin=get('__map_','__begin_'),end=get('__map_','__end_'),start=get('__start_');
        count=get('__size_');
        if(!(begin<=end&&end<=view.byteLength&&start+count<=(end-begin)/4*block)||(end-begin)%4)return null;
        const loc=i=>{
          const j=start+i,b=u32(begin+4*Math.floor(j/block));
          return alive(b)?b+j%block*stride:NaN;
        };
        if(start+count<(end-begin)/4*block)ctx.endpoint(loc(count),tid,label+'.end()');
        return {count,tid,loc};
      }else return null;
      if(!Number.isSafeInteger(count)||count<0||count&&(!alive(data,Math.min(32,count)*stride)||data+stride*count>view.byteLength))return null;
      if(data&&key!=='span')ctx.endpoint(data+stride*count,tid,label+'.end()');
      return {count,tid,cap,loc:i=>data+i*stride};
    }
    // mdspan borrows a contiguous block. Static extents are template values;
    // only dynamic extents have storage in the mapping.
    function matrix(){
      const dims=type(param(t,1)),layout=libraryType(type(param(t,2)));
      if(!width||!['layout_left','layout_right'].includes(layout)||
         libraryType(type(param(t,3)))!=='default_accessor')return null;
      const pack=list(args(dims)[1]?.value);
      if(pack.length!==2)return null;
      const index=param(dims),step=size(index),data=at('__ptr_');
      const dynamic=field(t,'__map_','__extents_','__vals_','__dyn_vals_','__vals_');
      let next=0;
      const dimensions=pack.map(key=>{
        const value=node(key)?.value;
        if(value!=='i32 -1')return Number(/^i32 (\d+)$/.exec(value)?.[1]);
        if(!dynamic||!step||(next+1)*step>size(dynamic.id))return;
        return read(index,p+dynamic.offset+next++*step,'')?.value;
      });
      if(!dimensions.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=view.byteLength))return null;
      const [rows,cols]=dimensions,bytes=rows*cols*width;
      if(bytes&&(!alive(data,Math.min(bytes,131072))||data+bytes>view.byteLength))return null;
      const row=r=>({count:cols,tid:id,loc:c=>data+(layout==='layout_left'?c*rows+r:r*cols+c)*width});
      return {count:rows,cols,row};
    }
    if(['array','span','vector','deque','initializer_list','mdspan'].includes(kind)){
      const seq=kind==='mdspan'?matrix():storage(t,p,name);
      if(!seq)return null;
      const grid=kind==='mdspan'||['array','span','vector','deque'].includes(libraryType(elem));
      const limit=grid?8:32;
      function dimensions(){
        if(!top)return;
        if(seq.row){
          if(seq.count>limit||seq.cols>limit){
            ctx.note(name+'.extent(0)',seq.count);
            ctx.note(name+'.extent(1)',seq.cols);
          }
          return;
        }
        if(seq.cap!=null)ctx.note(name+'.capacity()',seq.cap);
        if(seq.cap!=null||seq.count>limit)ctx.note(name+'.size()',seq.count);
      }
      function row(data,r){
        const values=[];
        for(let j=0;j<Math.min(limit,data.count);j++){
          if(j===limit-1&&data.count>limit){values.push('…');break;}
          const label=name+'['+(grid?r+',':'')+j+']';
          const v=data.bit?data.bit(j):compact(read(data.tid,data.loc(j),label));
          if(v==null)return null;
          values.push(v);
        }
        return values;
      }
      if(!grid){
        const value=row(seq);
        if(value)dimensions();
        return value?{kind:kind==='deque'?'deque':'array',value}:null;
      }
      const value=[];
      for(let r=0;r<Math.min(limit,seq.count);r++){
        if(r===limit-1&&seq.count>limit){value.push(['…']);break;}
        const a=seq.loc?.(r),label=name+'['+r+']';
        const inner=seq.row?seq.row(r):storage(elem,a,label);
        if(!inner)return null;
        const items=row(inner,r);
        if(!items)return null;
        if(!seq.row)ctx.address(label,a,id);
        value.push(items);
      }
      dimensions();
      return {kind:'grid',value};
    }

    const forward=kind==='forward_list',linked=forward||kind==='list';
    if(!linked&&!/^(?:unordered_)?(?:multi)?(?:set|map)$/.test(kind))return null;
    const hashed=kind.startsWith('unordered_'),mapped=kind.endsWith('map');
    const duplicateKeys=kind.endsWith('multimap');
    // The allocator template argument names the concrete node type. This
    // accounts for alignment of T, including a pair<const K, V> in maps.
    const table=linked?{id:t.id,offset:0}:field(t,hashed?'__table_':'__tree_');
    if(!table)return null;
    const container=type(table.id),base=p+table.offset;
    const alloc=type(field(container,forward?'__alloc_':'__node_alloc_')?.id);
    const item=type(param(alloc)),payload=field(item,'__value_');
    const count=forward?null:u32(base+field(container,'__size_')?.offset);
    if(!payload||!size(item.id)||!forward&&(!Number.isInteger(count)||count>view.byteLength/size(item.id)))return null;
    const value=mapped&&!duplicateKeys?Object.create(null):[];
    const visited=new Set();
    const check=a=>alive(a,size(item.id))&&!visited.has(a)&&visited.size<96;
    let index=0;
    function take(a){
      const ptr=a+payload.offset;
      if(mapped){
        const pair=type(payload.id),key=field(pair,'first'),second=field(pair,'second');
        if(!key||!second)return false;
        const k=compact(read(key.id,ptr+key.offset,''));
        if(k==null||!duplicateKeys&&Object.hasOwn(value,k))return false;
        const label=name+(duplicateKeys?'['+index+']':'.'+k);
        const v=compact(read(second.id,ptr+second.offset,label));
        if(v==null)return false;
        if(duplicateKeys)value.push(k+' → '+v);
        else value[k]=v;
        ctx.alias(label,a,item.id);
        ctx.alias(label,ptr,pair.id);
      }else{
        const label=name+'['+index+']';
        const v=compact(read(payload.id,ptr,label));
        if(v==null)return false;
        value.push(v);
        ctx.alias(label,a,item.id);
      }
      index++;
      return true;
    }
    const limit=forward?32:count>32?31:count;
    if(linked||hashed){
      const first=field(container,forward?'__before_begin_':linked?'__end_':'__first_node_','__next_');
      const next=field(item,'__next_');
      if(!first||!next)return null;
      const sentinel=kind==='list'?base:0;
      if(sentinel)ctx.alias(name+'.end()',base,field(container,'__end_').id);
      let current=u32(base+first.offset);
      while(index<limit&&(!forward||current!==0)){
        if(current===sentinel||!check(current)||!take(current))return null;
        visited.add(current);
        current=u32(current+next.offset);
      }
      if(forward&&current)value[limit-1]='…';
      if(count===limit&&current!==sentinel)return null;
    }else{
      // In-order traversal follows the container's comparator, not JS sorting.
      const root=field(container,'__end_node_','__left_');
      const left=field(item,'__left_'),right=field(item,'__right_');
      if(!root||!left||!right)return null;
      ctx.endpoint(base+root.offset,null,name+'.end()');
      const stack=[];
      let current=u32(base+root.offset);
      while(index<limit){
        while(current){
          if(!check(current))return null;
          visited.add(current);
          stack.push(current);
          current=u32(current+left.offset);
        }
        if(!stack.length)return null;
        const a=stack.pop();
        if(!take(a))return null;
        current=u32(a+right.offset);
      }
      if(count===limit&&(current||stack.length))return null;
    }
    if(count>limit){
      if(mapped&&!duplicateKeys)value['…']='…';
      else value.push('…');
      ctx.note(name+'.size()',count);
    }
    return {kind:duplicateKeys?'array':mapped?'map':linked?'list':'set',value};
  }
  return readStl;
}
