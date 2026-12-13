// A run is immutable. The reference film and its prediction checkpoints stay
// independent, including when the editor changes while Clang is downloading.
function createLiveReplay(get,current,goToEditor){
  const dialog=get('liveReplay'),toggle=get('liveMotion');
  const board=get('liveBoard'),viewport=get('liveViewport'),source=get('liveSource');
  const play=get('livePlay'),seek=get('liveSeek'),note=get('liveNotice');
  const motion=createTraceMotion(board,toggle);
  const view=createTraceView(id=>get(id.replace(/^film/,'live')),motion);
  const history=new Map(),paces=[1,1.5,2,.5];
  let run,frames,programs,step=0,timer,pace=1,addresses=false,changed=false,wired;
  const last=()=>step===frames.length-1;
  function controls(){
    play.textContent=timer?'暂停':last()?'重播':step?'继续':'播放';
    play.disabled=frames.length<2;
    get('livePrev').disabled=step===0;
    get('liveNext').disabled=last();
    get('liveCount').textContent=(step+1)+' / '+frames.length;
    seek.value=step;
    seek.setAttribute('aria-valuetext','第 '+(step+1)+' 步，共 '+frames.length+' 步');
    get('livePace').textContent=pace+'×';
    get('livePace').setAttribute('aria-label','播放速度 '+pace+' 倍，点击切换');
  }
  function pause(){
    clearTimeout(timer);
    timer=undefined;
    motion.stop();
    if(frames)controls();
  }
  function schedule(){
    clearTimeout(timer);
    timer=last()?undefined:setTimeout(()=>{
      draw(step+1,true);
      schedule();
    },1550/pace);
    controls();
  }
  play.onclick=()=>{
    if(timer){pause();return;}
    if(last())draw(0,true);
    schedule();
  };
  get('livePace').onclick=()=>{
    pace=paces[(paces.indexOf(pace)+1)%paces.length];
    motion.rate(pace);
    if(timer)schedule();
    else controls();
  };
  function jump(index,animate=true){
    pause();
    draw(Math.min(frames.length-1,Math.max(0,index)),animate);
  }
  get('livePrev').onclick=()=>jump(step-1);
  get('liveNext').onclick=()=>jump(step+1);
  seek.oninput=()=>jump(+seek.value,false);
  dialog.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    if(event.key===' '&&event.target.tagName!=='BUTTON'){
      event.preventDefault();play.click();
    }else if(event.target!==seek){
      if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
        event.preventDefault();jump(step+(event.key==='ArrowRight'?1:-1));
      }else if(event.key==='Home'||event.key==='End'){
        event.preventDefault();jump(event.key==='Home'?0:frames.length-1,false);
      }
    }
  });
  function setMotion(on){
    toggle.setAttribute('aria-checked',String(on));
    if(!on)motion.stop();
  }
  toggle.onclick=()=>setMotion(!motion.enabled());
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  preference.addEventListener('change',()=>setMotion(!preference.matches));
  function selectMemory(on){
    addresses=on;
    get('liveValues').setAttribute('aria-pressed',String(!on));
    get('liveAddresses').setAttribute('aria-pressed',String(on));
    board.hidden=on;
    get('liveMemory').hidden=!on;
    viewport.scrollTop=0;
    view.clear();
  }
  get('liveValues').onclick=()=>{pause();selectMemory(false);draw(step,false);};
  get('liveAddresses').onclick=()=>{pause();selectMemory(true);draw(step,false);};

  const text=value=>typeof value==='string'?value:JSON.stringify(value);
  const short=(str,max=40)=>str.length<=max?str:str.slice(0,max-1)+'…';
  const printable=value=>short(text(value).replace(/\n/g,'↵').replace(/\t/g,'⇥')||'""');
  function indexed(frame){
    const result=new Map();
    if(!frame)return result;
    for(const [id,value] of Object.entries(frame.state)){
      if(id==='in'||id==='out')continue;
      const [kind,key]=traceKey(id);
      if(kind==='call')continue;
      result.set(key,kind==='ref'?'→ '+value:printable(value));
      if(Array.isArray(value)||kind==='string'){
        const items=kind==='string'?Array.from(value):value;
        const offsets=kind==='string'?traceByteOffsets(items):null;
        items.forEach((item,i)=>{
          result.set(key+'['+(offsets?.[i]??i)+']',printable(item));
          if(Array.isArray(item))item.forEach((v,j)=>result.set(key+'['+i+','+j+']',printable(v)));
        });
      }else if(value&&typeof value==='object'){
        for(const [sub,item] of Object.entries(value))result.set(key+'.'+sub,printable(item));
      }
    }
    return result;
  }
  function showMemory(frame,before,animate){
    const rows=get('liveRows'),body=document.createDocumentFragment();
    const values=indexed(frame),previous=indexed(before);
    function cell(row,value){
      const td=document.createElement('td');
      td.textContent=value;
      row.append(td);
    }
    for(const [name,addr] of Object.entries(frame.addresses)){
      const row=document.createElement('tr');
      cell(row,name);
      cell(row,'0x'+addr.toString(16).padStart(8,'0'));
      cell(row,values.get(name)??'—');
      if(previous.get(name)!==values.get(name)||before?.addresses[name]!==addr)row.classList.add('address-change');
      body.append(row);
    }
    if(!body.childNodes.length){
      const row=document.createElement('tr');
      cell(row,'暂无活动变量');
      row.firstChild.colSpan=3;
      body.append(row);
    }
    rows.replaceChildren(body);
    if(animate)motion.pulse(rows.querySelector('.address-change'));
  }
  function describe(frame,previous,next){
    const {state,kind,seq}=frame;
    const old=previous?.state??{};
    if(!next&&run.trace.error)return '运行异常，已到最后一条记录';
    if(frame.flushed)return '程序结束，刷新输出';
    if(state.out!==(old.out??'')){
      const written=state.out.startsWith(old.out??'')?state.out.slice((old.out??'').length):state.out;
      return '输出 '+short(JSON.stringify(written),52);
    }
    if(next&&next.depth>frame.depth)return '进入 '+next.fn+'()';
    const changed=[];
    for(const [id,value] of Object.entries(state)){
      const [tag,name]=traceKey(id);
      if(['in','out','call'].includes(tag)||text(old[id])===text(value))continue;
      const prior=old[id],newValue=printable(value);
      const prefix=tag==='ref'?' → ':' = ';
      if(Array.isArray(prior)&&Array.isArray(value)){
        const i=value.findIndex((item,i)=>text(item)!==text(prior[i]));
        if(i>=0){changed.unshift(name+'['+i+'] = '+printable(value[i]));continue;}
      }
      changed.push(name+(prior===undefined||prior==='?'?prefix:('  '+printable(prior)+' → '))+newValue);
    }
    if(changed.length)return short(changed.slice(0,2).join('，'),68);
    if(next&&kind==='exit'&&next.depth<frame.depth)return '返回 '+next.fn+'()';
    if(next&&kind==='branch')return '下一步执行第 '+next.line+' 行';
    if(!next&&!run.trace.limit)return '运行结束';
    if(kind==='destroy')return '对象析构';
    if(previous&&previous.seq!==seq)return '回到 '+frame.fn+'()';
    return ({read:'读取数据',write:'写入数据',bind:'声明变量',call:'执行调用',invoke:'调用函数',exit:'返回'})[kind]||'执行当前行';
  }
  // Debug columns count UTF-8 bytes. Monaco and string indices count UTF-16
  // code units. Do not move the cursor past the token after Chinese comments.
  function position(frame){
    const code=programs[frame.unit].lines[frame.line-1]||'';
    let byte=1,index=0;
    for(const ch of code){
      if(byte>=frame.column)break;
      const cp=ch.codePointAt(0);
      byte+=cp<128?1:cp<2048?2:cp<=65535?3:4;
      index+=ch.length;
    }
    const token=code.slice(index).match(/^(?:[\p{L}\p{N}_]+|>>|<<|\+\+|--|[-+*/=!<>]=|[^\s])/u)?.[0];
    return {token,occurrence:token?code.slice(0,index).split(token).length-1:0,column:index+1};
  }
  // A loop can visit one line many times. Link only executed lines and
  // use the current run's indices even if only the input changed.
  function connectLines(program){
    if(wired===source.firstChild)return;
    wired=source.firstChild;
    for(const row of source.children){
      const line=Number(row.dataset.line),indices=program.steps.get(line);
      const number=row.firstChild;
      if(!indices){
        if(number.tagName==='BUTTON'){
          const plain=document.createElement('span');
          plain.className='trace-number';
          plain.textContent=line;
          plain.setAttribute('aria-hidden','true');
          number.replaceWith(plain);
        }
        continue;
      }
      const button=document.createElement('button');
      button.type='button';
      button.className='trace-number';
      button.textContent=line;
      button.title='第 '+line+' 行 · '+(indices.length>1?'共 '+indices.length+' 步，跳到下一次执行':'跳到第 '+(indices[0]+1)+' 步');
      button.setAttribute('aria-label',button.title);
      button.onclick=()=>jump(indices.find(i=>i>step)??indices[0],false);
      number.replaceWith(button);
    }
  }
  function draw(index,animate){
    motion.stop();
    const forward=index===step+1;
    step=index;
    const frame=frames[step],prior=frames[step-1],next=frames[step+1];
    const {unit,line,fn}=frame,program=programs[unit];
    const {token,occurrence}=position(frame);
    const moving=animate&&motion.enabled();
    view.source(source,program.code,line,moving,token,occurrence);
    connectLines(program);
    get('liveFile').textContent=unit;
    const readOnly=unit==='fare.cppm'&&!run.demo;
    const go=get('liveGoto');
    go.disabled=changed||readOnly;
    go.textContent=readOnly?'只读接口':'编辑第 '+line+' 行';
    if(addresses)showMemory(frame,prior,moving);
    else {
      // Scrubbing or switching tabs should highlight just the current
      // instruction's writes, not every slot as if it had been created.
      if(prior&&!forward)view.render(prior,false,false);
      view.render(frame,moving,!!prior);
      // Keep the short output open to incoming glyphs. Only a genuinely tall
      // stream needs its own scroller, even if it contains just blank lines.
      for(const stream of board.querySelectorAll('.trace-output')){
        if(stream.offsetHeight>126){
          stream.classList.add('live-stream');
          if(stream.dataset.point==='out')stream.scrollTop=stream.scrollHeight;
        }
      }
    }
    viewport.classList.toggle('live-scroll',addresses||board.offsetHeight>viewport.clientHeight+1);
    const op=describe(frame,prior,next);
    get('liveOperation').textContent=fn+'  ·  第 '+line+' 行  ·  '+op;
    get('liveOperation').title=get('liveOperation').textContent;
    get('liveHint').textContent=frame.omitted?'本步有 '+frame.omitted+' 项无法完整展开。':
      addresses?'地址仅对应本次运行。':'← → 单步移动，点击蓝色行号跳转。? 表示尚未观察到完整写入。';
    controls();
    // For large containers keep the changed row in the inspector, without
    // scrolling the source or moving the page behind the modal.
    const selected=addresses?get('liveRows').querySelector('.address-change'):
      prior&&frame.state.out!==prior.state.out?board.querySelector('.console-out'):
      board.querySelector('.trace-changed')||board.querySelector('.trace-focus');
    if(selected){
      const box=selected.getBoundingClientRect(),area=viewport.getBoundingClientRect();
      if(box.top<area.top||box.bottom>area.bottom)viewport.scrollTop+=box.top-area.top-area.height*.35;
    }
  }
  function status(snapshot){
    const now=current(snapshot.demo);
    return {source:now.code!==snapshot.code||now.interfaceCode!==snapshot.interfaceCode,
      settings:now.standard!==snapshot.standard||now.input!==snapshot.input};
  }
  function show(snapshot,fresh){
    pause();
    if(filmTimer)pauseFilm(true);
    run=snapshot;
    frames=run.trace.frames;
    const stale=status(run);
    changed=stale.source;
    const messages=[];
    if(changed||stale.settings)messages.push('代码、输入或标准已更改。这是上次运行的快照，请重新生成推演。');
    if(run.trace.error)messages.push('程序未正常结束（'+run.trace.error+'）。这里只显示中断前记录到的步骤。');
    if(run.trace.limit)messages.push(run.trace.limit+'，仅回放已记录的部分。完整输出见编辑器终端。');
    if(run.trace.clipped)messages.push('输入或输出过长，推演中只显示首尾。');
    note.hidden=!messages.length;
    note.textContent=messages.join(' ');
    programs={};
    wired=null;
    for(const [unit,code] of [['main.cpp',run.code],['fare.cppm',run.interfaceCode]]){
      if(code!=null)programs[unit]={code,lines:code.split('\n'),steps:new Map()};
    }
    frames.forEach(({unit,line},i)=>{
      const entries=programs[unit].steps;
      if(!entries.has(line))entries.set(line,[]);
      entries.get(line).push(i);
    });
    get('liveMeta').textContent=(run.demo?'示例代码':'编程练习')+'  ·  Clang 22  ·  C++'+run.standard+
      '  ·  '+(run.input?'自定义输入 '+short(JSON.stringify(run.input),44):'未填写标准输入');
    seek.max=frames.length-1;
    seek.disabled=frames.length<2;
    selectMemory(false);
    setMotion(get('filmMotion').getAttribute('aria-checked')==='true');
    step=0;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    draw(0,true);
    if(fresh&&motion.enabled()&&!document.hidden&&!changed&&!stale.settings)schedule();
  }
  function ready(snapshot){
    if(!snapshot.trace.frames.length)return false;
    history.set(snapshot.demo,snapshot);
    get(snapshot.demo?'demoReplay':'practiceReplay').hidden=false;
    show(snapshot,true);
    return true;
  }
  function clear(){
    if(dialog.open)dialog.close();
    pause();
    history.clear();
    frames=run=programs=wired=null;
    view.clear();
    board.replaceChildren();
    source.replaceChildren();
    get('liveRows').replaceChildren();
    get('demoReplay').hidden=get('practiceReplay').hidden=true;
  }
  function leave(jumpToLine){
    const frame=frames[step];
    dialog.close();
    goToEditor(run.demo,jumpToLine&&!status(run).source?{...frame,column:position(frame).column}:null);
  }
  get('liveGoto').onclick=()=>leave(true);
  get('liveBack').onclick=()=>leave(false);
  get('liveClose').onclick=()=>dialog.close();
  get('demoReplay').onclick=()=>show(history.get(true),false);
  get('practiceReplay').onclick=()=>show(history.get(false),false);
  dialog.addEventListener('close',()=>{if(!dialog.open)pause();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer)pause();});
  return {ready,clear};
}
