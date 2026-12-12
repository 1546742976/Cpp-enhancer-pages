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
  else shortcut.href='courses.html?search=1';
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
})();
