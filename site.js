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
    const links=group.matches('.site-header nav,.home-topics,.mode-tabs,.quiz-modes,.lesson-links');
    const draggable=group.matches('.topic-picker,#track,#filters,#sampleChoice,#bookStatus,.step-nav,.standard-picker');
    const readItems=()=>[...group.children].filter(item=>item.matches('a,button:not(#jumpPractice),label'));
    let items=readItems();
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
      let dt=last?Math.min(.16,(now-last)/1000):1/60;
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
        if(e.pointerType==='mouse'&&!reduce.matches)previewItem(item);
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
    const resize='ResizeObserver' in window?new ResizeObserver(()=>sync(!frame)):null;
    function watchSizes(){
      // Bold labels can change width mid-gesture. Keep the spring moving
      // when retargeting it, and drop observers for removed filter rows.
      resize?.disconnect();
      resize?.observe(group);
      for(const item of items)resize?.observe(item);
    }
    watchSizes();
    if(!resize)window.addEventListener('resize',()=>sync(true));
    const mutation=new MutationObserver(records=>{
      if(records.some(r=>r.type==='childList'&&r.target===group)){
        items=readItems();
        watchSizes();
      }
      if(records.some(r=>r.type==='childList'||r.target.getAttribute(r.attributeName)!==r.oldValue))sync();
    });
    // Review filters rebuild the topic list and restore a saved radio selection.
    mutation.observe(group,{subtree:true,childList:group.matches('#sourceChoices,#bookTopic'),
      attributeFilter:['aria-current','aria-pressed'],attributeOldValue:true});
    reduce.addEventListener('change',()=>{preview=null;sync(true);});
    window.addEventListener('pageshow',()=>sync(true));
    sync(true);
  }

  const controls='.site-header nav,.home-topics,.topic-picker,.mode-tabs,#filters,.lesson-links,#track,#sampleChoice,.quiz-modes,#bookStatus,.step-nav,.standard-picker,#stageLinks,#sourceChoices,#bookTopic';
  for(const group of document.querySelectorAll(controls))segmented(group);

  // The reflection follows the pointer, never the text. No background loop.
  const surfaces='.site-header,.home-topics,.topic-picker,.mode-tabs,#filters,.course-search,.lesson-links,#bookStatus,.quiz-modes,.step-nav,#track,#sampleChoice,.key-studio';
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
          const t=Math.max(0,Math.min(1,(radius-length)/Math.min(12,radius)));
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
    function createLens(id,blur,strength){
      const filter=svg('filter',{id,x:'0%',y:'0%',width:'100%',height:'100%','color-interpolation-filters':'sRGB'},defs);
      svg('feGaussianBlur',{in:'SourceGraphic',stdDeviation:blur,edgeMode:'duplicate',result:'frost'},filter);
      svg('feGaussianBlur',{in:'SourceGraphic',stdDeviation:2.2,edgeMode:'duplicate',result:'edge'},filter);
      const map=svg('feImage',{x:0,y:0,preserveAspectRatio:'none',result:'map'},filter);
      svg('feDisplacementMap',{in:'edge',in2:'map',scale:strength,xChannelSelector:'R',yChannelSelector:'G',result:'warp'},filter);
      svg('feColorMatrix',{in:'map',values:'0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 1 0 0',result:'weight'},filter);
      svg('feComposite',{in:'warp',in2:'weight',operator:'in',result:'rim'},filter);
      svg('feComposite',{in:'rim',in2:'frost',operator:'over'},filter);
      let size;
      return surface=>{
        const w=surface.offsetWidth,h=surface.offsetHeight;
        const radius=Math.min(w/2,h/2,parseFloat(getComputedStyle(surface).borderTopLeftRadius));
        if(!radius||w*h>160000||flat.matches){
          surface.style.removeProperty('--optics');
          return;
        }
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
      };
    }
    document.querySelectorAll('.site-header,.home-topics,.lesson-links').forEach((surface,i)=>{
      const lens=createLens('glass-optics-'+i,16,30);
      const update=()=>lens(surface);
      const ro=new ResizeObserver(update);
      ro.observe(surface);
      flat.addEventListener('change',update);
    });
    // Share one more filter between hover targets, including items added
    // after a search. Hundreds of rows should never need hundreds of maps.
    return createLens('control-optics',10,16);
  }
  const light=glassOptics();

  // Use delegation so that changing lessons, checking answers or importing
  // new records doesn't require binding new listeners. Leave selection and
  // keyboard handling to native controls and keep Monaco completely separate.
  const hitSelector='a[href],button,summary,input,select,textarea,label,#map-view';
  const motionOff=()=>reduce.matches||flat.matches;
  function control(node){
    if(!(node instanceof Element)||node.closest('.monaco-editor,.monaco-component,.monaco-menu-container'))return;
    const target=node.closest(hitSelector);
    if(!target||target.matches(':disabled,[aria-disabled=true]'))return;
    if(target.matches('label')){
      if(!target.control||target.control.disabled)return;
      // Keep text entry and the native pointer-to-caret mapping stationary.
      if(target.control.matches('input[type=checkbox],input[type=file]'))return target.control;
      if(!target.control.matches('input[type=radio]'))return;
    }
    if(target.matches('input'))return target.closest('label:has(input[type=radio]),.course-search')||target;
    if(target.id==='map-view')return target.parentElement;
    return target;
  }
  let hot,held,frame=0,x,y,releaseTimer;
  function locate(el,x,y,down=false){
    const rect=el.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    const dx=x===null?rect.width/2:x-rect.left;
    const dy=y===null?rect.height/2:y-rect.top;
    if(down){
      el.style.setProperty('--press-x',Math.round(dx)+'px');
      el.style.setProperty('--press-y',Math.round(dy)+'px');
    }
    const percent=n=>Math.max(0,Math.min(100,n*100)).toFixed(1)+'%';
    el.style.setProperty('--spec-x',percent(dx/rect.width));
    el.style.setProperty('--spec-y',percent(dy/rect.height));
    if(el.classList.contains('syntax-tile')){
      el.style.setProperty('--mark-x',((dx/rect.width-.5)*5).toFixed(1)+'px');
      el.style.setProperty('--mark-y',((dy/rect.height-.5)*4).toFixed(1)+'px');
    }
  }
  function clearReflection(el){
    for(const name of ['--spec-x','--spec-y','--optics','--mark-x','--mark-y'])el.style.removeProperty(name);
  }
  function leave(){
    if(!hot)return;
    cancelAnimationFrame(frame);
    frame=0;
    clearReflection(hot);
    hot=null;
  }
  function reflect(event){
    if(!pointer.matches||motionOff()||event.pointerType!=='mouse')return;
    // The segmented track already owns the moving reflection. Don't keep
    // writing custom properties to it or to every editable text field.
    const el=event.target.closest?.('button,summary,.syntax-tile,.choices label,.demo-frame,.hero-actions a,.ticket-copy a,#resumeCourse,.action-link,.mistake-actions a,.demo-console a,#workspace a,.course-search');
    if(!el||el.matches(':disabled,.has-lens>:not(#jumpPractice),.monaco-editor *,.monaco-component *,.monaco-menu-container *')){
      leave();
      return;
    }
    if(hot!==el){
      leave();
      hot=el;
      if(el.matches('button,.syntax-tile,summary,.choices label,.hero-actions a,.course-search,#resumeCourse')&&
         (!el.closest('.has-lens,.demo-console,#workspace')||el.id==='jumpPractice'))light?.(el);
    }
    x=event.clientX;y=event.clientY;
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;locate(hot,x,y);});
  }
  function release(){
    clearTimeout(releaseTimer);
    if(!held)return;
    held.classList.remove('is-pressing');
    for(const name of ['--press-x','--press-y'])held.style.removeProperty(name);
    if(held!==hot)clearReflection(held);
    held=null;
  }
  let pressedAt;
  function press(el,x=null,y=null){
    release();
    if(!el||reduce.matches||el.matches('input:not([type=checkbox],[type=file]),textarea,select,.course-search'))return;
    if(!flat.matches)locate(el,x,y,true);
    held=el;
    pressedAt=performance.now();
    held.classList.add('is-pressing');
  }
  function lift(){
    // Even a very quick click should travel down before springing back.
    clearTimeout(releaseTimer);
    if(held)releaseTimer=setTimeout(release,Math.max(0,85-(performance.now()-pressedAt)));
  }
  document.addEventListener('pointermove',reflect,{passive:true});
  document.addEventListener('pointerout',e=>{if(hot&&!hot.contains(e.relatedTarget))leave();},{passive:true});
  document.addEventListener('pointerdown',e=>{
    if(e.isPrimary&&e.button===0)press(control(e.target),e.clientX,e.clientY);
  },{passive:true,capture:true});
  document.addEventListener('pointerup',e=>{if(e.isPrimary)lift();},true);
  document.addEventListener('pointercancel',release,true);
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
    if(e.key==='Enter'||e.key===' ')press(control(e.target));
  },true);
  document.addEventListener('keyup',e=>{if(e.key==='Enter'||e.key===' ')lift();},true);
  function clear(){leave();release();}
  window.addEventListener('blur',clear);
  window.addEventListener('pagehide',clear);
  reduce.addEventListener('change',clear);
  flat.addEventListener('change',clear);
})();
