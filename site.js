// Search the catalog from anywhere. Let editors and dialogs own their shortcuts.
(()=>{
  const bar=document.querySelector('.site-header');
  const field=document.getElementById('courseSearch');
  const chooser=document.getElementById('chooseLesson');
  const tools=document.createElement('div');
  tools.className='site-tools';
  const progress=bar.querySelector('strong');
  if(progress)tools.append(progress);
  const shortcut=document.createElement(field||chooser?'button':'a');
  shortcut.className='site-search';
  const label=chooser?'切换课程':'搜索课程';
  shortcut.setAttribute('aria-label',label);
  shortcut.title=label+' (Ctrl / ⌘ K)';
  shortcut.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.4" cy="10.4" r="7.3"/><path d="m16 16 5.2 5.2"/></svg>';
  if(field)shortcut.onclick=()=>{
    field.scrollIntoView({block:'center'});
    field.focus({preventScroll:true});
    field.select();
  };
  else if(chooser)shortcut.onclick=()=>chooser.click();
  else shortcut.href=new URL('courses.html?search=1',document.currentScript.src).href;
  tools.append(shortcut);
  bar.append(tools);
  document.addEventListener('keydown',event=>{
    if(event.defaultPrevented || event.isComposing || event.altKey || event.shiftKey ||
       event.target.closest('input,textarea,select,dialog,[contenteditable],.monaco-editor'))return;
    const trigger=event.ctrlKey||event.metaKey?event.key.toLowerCase()==='k':event.key==='/';
    if(trigger){
      event.preventDefault();
      shortcut.click();
    }
  });
  if(field&&new URLSearchParams(location.search).has('search'))shortcut.click();

  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const flat=matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)');
  const pointer=matchMedia('(hover:hover) and (pointer:fine)');

  // One lens per control, behind the labels. Only animate the lens. Text,
  // click targets and the selected item stay in their normal document flow.
  function segmented(group){
    const links=group.matches('.site-header nav,.home-topics,.mode-tabs,.quiz-modes');
    const draggable=group.matches('.topic-picker,#track,#filters,#sampleChoice,#bookStatus,.step-nav');
    const items=[...group.children].filter(item=>item.matches('a,button,label'));
    const selected=()=>items.find(el=>el.matches('[aria-current]:not([aria-current=false]),[aria-pressed=true]')||el.querySelector('input:checked'));
    const pad=group.matches('.home-topics')?10:0;
    let target,state,frame=0,last=0,preview,press;
    const velocity=[0,0,0,0];
    group.classList.add('has-lens');

    function shape(item){
      const w=item.offsetWidth,h=item.offsetHeight;
      return [item.offsetLeft+w/2,item.offsetTop+h/2,w+2*pad,h];
    }
    function paint(){
      const [x,y,w,h]=state;
      const sx=Math.min(.17,Math.abs(velocity[0])*.00011);
      const sy=Math.min(.1,Math.abs(velocity[1])*.00025);
      const style=group.style;
      style.setProperty('--lens-x',(x-w/2).toFixed(2)+'px');
      style.setProperty('--lens-y',(y-h/2).toFixed(2)+'px');
      style.setProperty('--lens-width',w.toFixed(2)+'px');
      style.setProperty('--lens-height',h.toFixed(2)+'px');
      style.setProperty('--stretch-x',(1+sx-sy*.28).toFixed(3));
      style.setProperty('--stretch-y',(1+sy-sx*.32).toFixed(3));
    }
    function snap(){
      cancelAnimationFrame(frame);
      last=frame=0;
      velocity.fill(0);
      state=target.slice();
      paint();
    }
    function tick(now){
      // A damped spring with bounded substeps stays stable on slow displays.
      let dt=last?Math.min(.05,(now-last)/1000):1/60;
      last=now;
      while(dt>0){
        const step=Math.min(dt,1/120);
        for(let i=0;i<4;i++){
          velocity[i]+=((target[i]-state[i])*540-37*velocity[i])*step;
          state[i]+=velocity[i]*step;
        }
        dt-=step;
      }
      if(reduce.matches||state.every((n,i)=>Math.abs(n-target[i])<.08&&Math.abs(velocity[i])<1.6)){
        snap();
        return;
      }
      paint();
      frame=requestAnimationFrame(tick);
    }
    function move(next,instant=false){
      target=next;
      if(instant||!state||reduce.matches||!group.classList.contains('lens-on'))snap();
      else if(!frame)frame=requestAnimationFrame(tick);
      group.classList.add('lens-on');
    }
    function sync(instant=false){
      if(press?.dragging)return;
      const item=preview||selected();
      if(item?.offsetWidth)move(shape(item),instant);
      else group.classList.remove('lens-on');
    }
    function child(node){return items.find(el=>el.contains(node));}
    function previewItem(item){
      if(preview===item)return;
      preview=item;
      sync();
    }
    if(links){
      group.addEventListener('pointerover',e=>{
        const item=child(e.target);
        if(item&&e.pointerType==='mouse'&&!reduce.matches)previewItem(item);
      });
      group.addEventListener('pointerleave',()=>previewItem(null));
      group.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))previewItem(child(e.target));});
      group.addEventListener('focusout',()=>previewItem(null));
    }
    // Native click, keyboard and form behaviour stay intact. A deliberate drag
    // can slide across a row or between rows. Commit only on release.
    if(draggable){
      group.classList.add('can-slide');
      group.addEventListener('pointerdown',e=>{
        const item=child(e.target);
        if(!item||!e.isPrimary||e.button!==0||item.disabled)return;
        press={id:e.pointerId,x:e.clientX,y:e.clientY,item,dragging:false};
        item.setPointerCapture(e.pointerId);
        group.classList.add('lens-held');
      });
      group.addEventListener('pointermove',e=>{
        if(!press||press.id!==e.pointerId)return;
        if(!press.dragging&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<6)return;
        press.dragging=true;
        const box=group.getBoundingClientRect();
        const x=e.clientX-box.left-group.clientLeft,y=e.clientY-box.top-group.clientTop;
        let best=Infinity,next;
        for(const item of items){
          if(!item.offsetWidth||item.disabled)continue;
          const rect=shape(item);
          const dx=Math.max(0,Math.abs(x-rect[0])-rect[2]/2);
          const dy=Math.max(0,Math.abs(y-rect[1])-rect[3]/2);
          const distance=dx*dx+dy*dy;
          if(distance<best){best=distance;press.item=item;next=rect;}
        }
        if(!next)return;
        if(!reduce.matches){
          next[0]+=Math.max(-20,Math.min(20,(x-next[0])*.55));
          next[1]+=Math.max(-5,Math.min(5,(y-next[1])*.32));
          next[0]=Math.max(next[2]/2,Math.min(group.clientWidth-next[2]/2,next[0]));
          next[1]=Math.max(next[3]/2,Math.min(group.clientHeight-next[3]/2,next[1]));
        }
        move(next);
      });
      function release(e){
        if(!press||e.pointerId!==press.id)return;
        const {dragging,item}=press;
        press=null;
        group.classList.remove('lens-held');
        if(dragging&&e.type==='pointerup'){
          // Capture routes the native click to the starting button. Avoid
          // letting that second click undo the user's drop.
          const swallow=event=>{event.preventDefault();event.stopImmediatePropagation();};
          const box=group.getBoundingClientRect();
          if(e.clientX>=box.left&&e.clientX<=box.right&&e.clientY>=box.top&&e.clientY<=box.bottom){
            const control=item.querySelector('input')||item;
            control.focus({preventScroll:true});
            control.click();
          }
          group.addEventListener('click',swallow,true);
          setTimeout(()=>group.removeEventListener('click',swallow,true),0);
        }
        sync();
      }
      for(const event of ['pointerup','pointercancel','lostpointercapture'])group.addEventListener(event,release);
    }
    group.addEventListener('change',()=>sync());
    const mutation=new MutationObserver(records=>{
      if(records.some(r=>r.target.getAttribute(r.attributeName)!==r.oldValue))sync();
    });
    mutation.observe(group,{subtree:true,attributeFilter:['aria-current','aria-pressed'],attributeOldValue:true});
    if('ResizeObserver' in window){
      // Bold selected text can change the size of a label mid-gesture.
      // Retarget the moving spring instead of interrupting it on that frame.
      const ro=new ResizeObserver(()=>sync(!frame));
      for(const item of [group,...items])ro.observe(item);
    }else window.addEventListener('resize',()=>sync(true));
    reduce.addEventListener('change',()=>{preview=null;sync(true);});
    window.addEventListener('pageshow',()=>sync(true));
    sync(true);
  }

  const controls='.site-header nav,.home-topics,.topic-picker,.mode-tabs,#filters,.lesson-links,#track,#sampleChoice,.quiz-modes,#bookStatus,.step-nav';
  for(const group of document.querySelectorAll(controls))segmented(group);

  // The reflection follows the pointer, never the text. No background loop.
  const surfaces='.site-header,.home-topics,.topic-picker,.mode-tabs,#filters,.course-search,.lesson-links,#bookStatus,.quiz-modes,.step-nav,.hero-actions a,#resumeCourse,.key-studio';
  for(const surface of document.querySelectorAll(surfaces)){
    const key=surface.matches('.key-studio');
    if(!key)surface.classList.add('glass-lit');
    let frame=0,clientX,clientY;
    surface.addEventListener('pointermove',event=>{
      if(!pointer.matches||reduce.matches||flat.matches)return;
      clientX=event.clientX;
      clientY=event.clientY;
      if(frame)return;
      frame=requestAnimationFrame(()=>{
        frame=0;
        const rect=surface.getBoundingClientRect();
        if(!rect.width||!rect.height)return;
        const x=clientX-rect.left,y=clientY-rect.top;
        if(key){
          surface.style.setProperty('--pitch',((.5-y/rect.height)*9).toFixed(2)+'deg');
          surface.style.setProperty('--yaw',((x/rect.width-.5)*13).toFixed(2)+'deg');
          surface.style.setProperty('--shine',(100-x/rect.width*100).toFixed(1)+'%');
        }else{
          surface.style.setProperty('--light-x',Math.round(x)+'px');
          surface.style.setProperty('--light-y',Math.round(y)+'px');
        }
      });
    },{passive:true});
    if(key)surface.addEventListener('pointerleave',()=>{
      cancelAnimationFrame(frame);
      frame=0;
      for(const name of ['--pitch','--yaw','--shine'])surface.style.removeProperty(name);
    });
  }

  // A small displacement map bends only the outer rim of a capsule. Red and
  // green encode the surface normal. Blue blends the rim into the frosted
  // centre. Rebuild on geometry changes, never on pointer moves or scroll.
  function glassOptics(){
    if(!('ResizeObserver' in window)||!('SVGFEDisplacementMapElement' in window)||
       !CSS.supports('backdrop-filter','url("#glass")'))return;
    const ns='http://www.w3.org/2000/svg';
    function svg(tag,attrs,parent){
      const node=document.createElementNS(ns,tag);
      for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
      parent.append(node);
      return node;
    }
    const defs=svg('svg',{width:0,height:0,'aria-hidden':'true',style:'position:absolute;pointer-events:none'},document.body);
    const canvas=document.createElement('canvas');
    const context=canvas.getContext('2d');
    if(!context)return;
    function normals(w,h,radius){
      canvas.width=w;
      canvas.height=h;
      const pixels=context.createImageData(w,h);
      for(let y=0,i=0;y<h;y++){
        const dy=Math.max(0,Math.abs(y+.5-h/2)-h/2+radius)*Math.sign(y+.5-h/2);
        for(let x=0;x<w;x++,i+=4){
          const dx=Math.max(0,Math.abs(x+.5-w/2)-w/2+radius)*Math.sign(x+.5-w/2);
          const length=Math.sqrt(dx*dx+dy*dy);
          const t=Math.max(0,Math.min(1,(radius-length)/12));
          const bend=124*(1-t)**2/(length||1);
          pixels.data[i]=128-dx*bend;
          pixels.data[i+1]=128-dy*bend;
          pixels.data[i+2]=255*(1-t*t*(3-2*t));
          pixels.data[i+3]=255;
        }
      }
      context.putImageData(pixels,0,0);
      return canvas.toDataURL();
    }
    document.querySelectorAll('.site-header,.home-topics,.lesson-links').forEach((surface,i)=>{
      const id='glass-optics-'+i;
      const filter=svg('filter',{id,x:'0%',y:'0%',width:'100%',height:'100%','color-interpolation-filters':'sRGB'},defs);
      svg('feGaussianBlur',{in:'SourceGraphic',stdDeviation:16,edgeMode:'duplicate',result:'frost'},filter);
      svg('feGaussianBlur',{in:'SourceGraphic',stdDeviation:2.2,edgeMode:'duplicate',result:'edge'},filter);
      const map=svg('feImage',{x:0,y:0,preserveAspectRatio:'none',result:'map'},filter);
      svg('feDisplacementMap',{in:'edge',in2:'map',scale:30,xChannelSelector:'R',yChannelSelector:'G',result:'warp'},filter);
      svg('feColorMatrix',{in:'map',values:'0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 1 0 0',result:'weight'},filter);
      svg('feComposite',{in:'warp',in2:'weight',operator:'in',result:'rim'},filter);
      svg('feComposite',{in:'rim',in2:'frost',operator:'over'},filter);
      let size;
      function update(){
        const w=surface.offsetWidth,h=surface.offsetHeight;
        if(!w||!h||w*h>160000||flat.matches){
          surface.style.removeProperty('--optics');
          return;
        }
        const radius=Math.min(h/2,parseFloat(getComputedStyle(surface).borderTopLeftRadius));
        const key=[w,h,radius].join('/');
        if(size!==key){
          // Absolute CSS pixels are needed here. A percentage is relative
          // to the hidden SVG viewport and can resolve to a zero-size map.
          map.setAttribute('width',w);
          map.setAttribute('height',h);
          map.setAttribute('href',normals(w,h,radius));
          size=key;
        }
        surface.style.setProperty('--optics','url("#'+id+'") saturate(155%)');
      }
      const ro=new ResizeObserver(update);
      ro.observe(surface);
      flat.addEventListener('change',update);
    });
  }
  glassOptics();
})();
