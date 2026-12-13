// A separate animation set for each player keeps pause, speed and teardown local.
function createTraceMotion(board,toggle){
  const animations=new Set();
  let speed=1;
  const enabled=()=>toggle.getAttribute('aria-checked')==='true';
  function stop(){
    for(const animation of animations)animation.cancel();
    animations.clear();
    board.querySelectorAll('.film-exit').forEach(el=>el.remove());
  }
  function move(el,frames,duration,delay=0){
    if(!enabled()||!el?.animate)return;
    const animation=el.animate(frames,{
      duration,delay,fill:'backwards',easing:'cubic-bezier(.22,.68,.28,1)'
    });
    const exiting=el.classList.contains('film-exit');
    animation.playbackRate=speed;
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

  return {enabled,move,travel,carry,pulse,stop,
    rate(next){
      speed=next;
      for(const a of animations)a.updatePlaybackRate(next);
    },
    pause(){for(const a of animations)a.pause();},
    resume(){for(const a of animations)a.play();}
  };
}

// The player owns the step and the questions. This renderer only animates
// a committed state, so rewinding or interrupting a transition cannot grade it.
function createFilmAnimator(get){
  const board=get('filmBoard'),toggle=get('filmMotion');
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  const motion=createTraceMotion(board,toggle);
  const {enabled,move,travel,carry,pulse,stop}=motion;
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
  const view=createTraceView(get,{move,travel,carry,pulse,enabled});
  function reset(story,id){
    stop();
    view.clear();
    board.classList.toggle('ticket-flow',id===320);
    board.classList.toggle('trace-board',id!==320);
    if(id===320)board.replaceChildren(get('ticketScene').content.cloneNode(true));
    else board.replaceChildren();
  }

  // In the first lesson the literal initializes x. Output is a sequence of
  // characters, including the space and newline, not a set of word tokens.
  function ticket(story,step,animate){
    const value=story.frames[0][1],line=story.frames.at(-1).at(-1);
    const prefix=line.slice(0,-value.length);
    const mark=get('filmSource').querySelector('mark');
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

  function draw(film,id,step,changed){
    const animate=changed&&enabled()&&typeof board.animate==='function';
    const frame=film.frames[step];
    if(id===320)ticket(film.story,step,animate);
    else view.render(frame,animate,step>0&&frame.extension===film.frames[step-1].extension);
    if(!animate)return;
    // Some operations only change control flow. The instruction and step
    // indicator still move, even when every displayed value stays the same.
    move(get('filmSteps').querySelector('.present'),[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],990);
    move(get('filmOperation'),[{opacity:.22,transform:'translateX(-14px)'},{opacity:1,transform:'none'}],620);
    if(!get('filmCode').hidden)pulse(get('filmSource').querySelector('mark'));
  }
  function introduce(){
    // Show the initial data on entry, without advancing or answering a step.
    if(!enabled())return;
    const inputs=board.querySelectorAll('.trace-slot,.trace-record,.trace-console,.ticket-memory,.ticket-console');
    inputs.forEach((item,i)=>move(item,[
      {opacity:.15,transform:'translateY(16px) scale(.94)'},{opacity:1,transform:'none'}
    ],640,Math.min(i*95,450)));
    pulse(get('filmCode').querySelector('mark'),240);
  }
  function prompt(){
    move(get('filmQuestion'),[{transform:'translateY(12px)',opacity:.22},{transform:'none',opacity:1}],440);
  }
  return {...motion,reset,draw,introduce,prompt,source:view.source};
}
