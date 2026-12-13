// The player owns the step and the questions. This renderer only animates
// a committed state, so rewinding or interrupting a transition cannot grade it.
function createFilmAnimator(get){
  const board=get('filmBoard'),toggle=get('filmMotion');
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  const animations=new Set();
  const enabled=()=>toggle.getAttribute('aria-checked')==='true';
  function stop(){
    for(const animation of animations)animation.cancel();
    animations.clear();
    board.querySelectorAll('.film-exit').forEach(el=>el.remove());
  }
  function setMotion(on){
    toggle.setAttribute('aria-checked',String(on));
    toggle.title=on?'关闭推演动画，直接显示每一步的结果':'开启动画，观看每一步的变化';
    if(!on){
      stop();
      const graph=get('ownershipGraph');
      graph.querySelectorAll('animateMotion,animate,.own-edge-exit').forEach(el=>el.remove());
      graph.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
    }
  }
  setMotion(!preference.matches);
  preference.addEventListener('change',()=>setMotion(!preference.matches));
  toggle.onclick=()=>{
    setMotion(!enabled());
    if(!enabled()||filmTimer||paused)return;
    if(!get('ownership').hidden){
      if(!get('ownershipReplay').disabled)get('ownershipReplay').click();
    }else if(filmStep)replayFilmStep();
    else introduce();
  };
  function move(el,frames,duration,delay=0){
    if(!enabled()||!el?.animate)return;
    const animation=el.animate(frames,{
      duration,delay,fill:'backwards',easing:'cubic-bezier(.22,.68,.28,1)'
    });
    const exiting=el.classList.contains('film-exit');
    animations.add(animation);
    animation.onfinish=animation.oncancel=()=>{
      animations.delete(animation);
      if(exiting)el.remove();
    };
  }
  function pulse(el,delay=0){
    move(el,[
      {boxShadow:'0 0 0 0 #0071e300'},
      {boxShadow:'0 0 0 4px #0071e33b',offset:.36},
      {boxShadow:'0 0 0 9px #0071e300'}
    ],820,delay);
  }
  function travel(el,dx,dy,delay=0){
    move(el,[
      {transform:'translate('+dx+'px,'+dy+'px) scale(.94)',opacity:.58},
      {transform:'translate('+(dx*.52)+'px,'+(dy*.53-17)+'px) scale(1.12)',opacity:1,offset:.43},
      {transform:'translate(0,0) scale(1)',opacity:1}
    ],870,delay);
  }
  function carry(from,to,delay=0){
    if(!from||!to)return;
    const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
    const dx=a.left+a.width/2-b.left-b.width/2,dy=a.top+a.height/2-b.top-b.height/2;
    // Keep each moving glyph legible over both the paper and the terminal.
    const ink={color:'white',backgroundColor:'#0071e3',boxShadow:'0 0 0 2px #0071e3'};
    move(to,[
      {...ink,transform:'translate('+dx+'px,'+dy+'px) scale(.72)',opacity:0},
      {...ink,opacity:1,offset:.17},
      {...ink,transform:'translate('+(dx*.5)+'px,'+(dy*.52-14)+'px)',offset:.48},
      {transform:'none',opacity:1}
    ],930,delay);
  }

  function reset(story,id){
    stop();
    board.classList.toggle('ticket-flow',id===320);
    if(id===320){
      board.replaceChildren(get('ticketScene').content.cloneNode(true));
      return;
    }
    board.replaceChildren(...story.fields.map(field=>{
      const row=document.createElement('div'),label=document.createElement('strong'),tray=document.createElement('div');
      label.textContent=field;
      tray.className='film-cells';
      row.append(label,tray);
      return row;
    }));
  }

  // In the first lesson the literal initializes x. Output is a sequence of
  // characters, including the space and newline, not a set of word tokens.
  function ticket(story,step,animate){
    const value=story.frames[0][1],line=story.frames.at(-1).at(-1);
    const prefix=line.slice(0,-value.length);
    const code=get('filmCode').querySelector('code'),full=code.textContent;
    const token=step<2?value:step===2?'"'+prefix+'"':'x';
    const start=full.indexOf(token);
    const mark=document.createElement('mark');
    mark.textContent=token;
    if(start!==-1)code.replaceChildren(full.slice(0,start),mark,full.slice(start+token.length));
    const x=get('ticketValue'),out=get('ticketOutput');
    x.textContent=step?value:'待创建';
    x.classList.toggle('assigned',step>0);
    const written=step===3?line+'\n':step===2?prefix:'';
    out.replaceChildren(...Array.from(written,c=>{
      const glyph=document.createElement('span');
      glyph.textContent=c;
      if(c===' ')glyph.className='ticket-space';
      if(c==='\n')glyph.className='ticket-newline';
      return glyph;
    }));
    out.setAttribute('aria-label',step===3?line+'，换行':step===2?prefix.trimEnd()+' 后有一个空格':'暂无输出');
    if(!animate)return;
    if(step===1){
      carry(mark,x);
      pulse(x,550);
    }else if(step===2){
      const origin=document.createRange();
      [...out.children].forEach((glyph,i)=>{
        // Source positions skip the opening quotation mark.
        origin.setStart(mark.firstChild,i+1);
        origin.setEnd(mark.firstChild,i+2);
        carry(origin,glyph,i*90);
      });
      pulse(out.lastElementChild,1020);
    }else if(step===3){
      // Reading an integer leaves the source intact.
      pulse(x);
      carry(x,out.children[prefix.length],140);
      move(out.lastElementChild,[{opacity:0,transform:'translateY(-12px)'},{opacity:1,transform:'none'}],420,1010);
    }
  }

  // Reserve matches that stay in place before pairing duplicate values.
  // Reordered cells travel within their row. New and discarded values
  // enter and leave vertically, without guessing dependencies across rows.
  function cells(frame,changed,animate){
    const changes=[...board.children].map((row,i)=>{
      const tray=row.lastElementChild;
      const values=frame[i+1].split(' ');
      const old=[...tray.children].map((cell,index)=>({
        cell,index,value:cell.textContent,x:cell.offsetLeft,y:cell.offsetTop,
        fixed:values[index]===cell.textContent
      }));
      const removed=old.filter(entry=>!entry.fixed);
      const next=values.map((value,j)=>{
        const index=removed.findIndex(entry=>entry.value===value);
        const prior=old[j]?.fixed?old[j]:index<0?null:removed.splice(index,1)[0];
        const cell=prior?.cell??document.createElement('span');
        if(!prior)cell.textContent=value;
        const updated=changed&&prior?.index!==j;
        cell.classList.toggle('film-change',updated);
        return {cell,prior,updated};
      });
      return {row,tray,next,removed};
    });
    for(const {tray,next} of changes)tray.replaceChildren(...next.map(entry=>entry.cell));
    if(!animate)return;
    for(const {row,tray,next,removed} of changes){
      if(!removed.length&&!next.some(entry=>entry.updated))continue;
      move(row.firstElementChild,[{color:'#0071e3',transform:'translateX(7px)'},{transform:'none'}],920);
      for(const {cell,x,y,value} of removed){
        cell.className='film-exit';
        cell.dataset.value=value;
        cell.textContent='';
        cell.setAttribute('aria-hidden','true');
        cell.style.left=x+'px';
        cell.style.top=y+'px';
        tray.append(cell);
        move(cell,[{opacity:.95},{opacity:0,transform:'translateY(-22px) scale(.82)'}],360);
      }
      let order=0;
      for(const {cell,prior,updated} of next){
        if(!updated)continue;
        const delay=Math.min(340,order++*70);
        if(prior)travel(cell,prior.x-cell.offsetLeft,prior.y-cell.offsetTop,delay);
        else move(cell,[
          {transform:'translateY(23px) scale(.78)',opacity:0},
          {transform:'translateY(-3px) scale(1.08)',opacity:1,offset:.7},
          {transform:'none',opacity:1}
        ],760,delay+100);
        pulse(cell,delay+300);
      }
    }
  }
  function draw(story,id,step,changed){
    stop();
    const animate=changed&&enabled()&&typeof board.animate==='function';
    if(id===320)ticket(story,step,animate);
    else cells(story.frames[step],changed,animate);
    if(!animate)return;
    // Some operations only change control flow. The instruction and step
    // indicator still move, even when every displayed value stays the same.
    move(get('filmSteps').querySelector('.present'),[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],990);
    move(get('filmOperation'),[{opacity:.22,transform:'translateX(-14px)'},{opacity:1,transform:'none'}],620);
    const code=get('filmCode');
    if(!code.hidden)pulse(code.querySelector('mark')||code.querySelector('code'));
    for(const vertex of get('filmGraph').querySelectorAll('g.active')){
      move(vertex,[{transform:'scale(.82)'},{transform:'scale(1.19)',offset:.43},{transform:'scale(1)'}],940);
    }
  }
  function introduce(){
    // Show the initial data on entry, without advancing or answering a step.
    if(!enabled())return;
    const inputs=board.querySelectorAll('.film-cells span,.ticket-memory,.ticket-console');
    inputs.forEach((item,i)=>move(item,[
      {opacity:.15,transform:'translateY(16px) scale(.94)'},{opacity:1,transform:'none'}
    ],640,Math.min(i*95,450)));
    pulse(get('filmCode').querySelector('mark'),240);
  }
  function prompt(){
    move(get('filmQuestion'),[{transform:'translateY(12px)',opacity:.22},{transform:'none',opacity:1}],440);
  }
  return {reset,draw,introduce,prompt,enabled,stop,
    pause(){for(const a of animations)a.pause();},
    resume(){for(const a of animations)a.play();}
  };
}
