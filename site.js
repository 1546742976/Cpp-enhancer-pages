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

  // Follow the existing selection, without handling navigation or changing the selection.
  const groups='.topic-picker,#filters,.lesson-links,#sampleChoice,#track,#bookStatus,.step-nav';
  for(const group of document.querySelectorAll(groups)){
    group.classList.add('has-lens');
    function placeLens(){
      const selected=group.querySelector(':scope > [aria-current],:scope > [aria-pressed="true"],:scope > label:has(input:checked)');
      if(!selected||!selected.offsetWidth)return;
      const {offsetLeft,offsetTop,offsetWidth,offsetHeight}=selected;
      group.style.setProperty('--lens-x',offsetLeft+'px');
      group.style.setProperty('--lens-y',offsetTop+'px');
      group.style.setProperty('--lens-width',offsetWidth+'px');
      group.style.setProperty('--lens-height',offsetHeight+'px');
    }
    placeLens();
    group.addEventListener('change',placeLens);
    const selection=new MutationObserver(changes=>{
      // Scrolling the lesson can set the same aria-current more than once.
      if(changes.some(c=>c.oldValue!==c.target.getAttribute(c.attributeName)))placeLens();
    });
    selection.observe(group,{subtree:true,attributeFilter:['aria-pressed','aria-current'],attributeOldValue:true});
    if('ResizeObserver' in window){
      const size=new ResizeObserver(placeLens);
      size.observe(group);
      for(const child of group.children)size.observe(child);
    }else window.addEventListener('resize',placeLens);
  }

  // Only update the surface under the pointer. No animation loop when idle.
  const shine=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  const surfaces='.site-header,.home-topics,.has-lens,.quiz-modes,.guide-tools';
  for(const surface of document.querySelectorAll(surfaces)){
    surface.classList.add('glass-lit');
    let frame=0,x;
    surface.addEventListener('pointermove',event=>{
      if(!shine.matches)return;
      x=event.clientX;
      if(frame)return;
      frame=requestAnimationFrame(()=>{
        frame=0;
        surface.style.setProperty('--light-x',Math.round(x-surface.getBoundingClientRect().left)+'px');
      });
    },{passive:true});
  }
})();
