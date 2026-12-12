// The chooser is a real in-page dialog, including in embedded browsers.
(()=>{
  const dialog=$('lessonChooser'), field=$('lessonSearch'), list=$('lessonResults');
  const scopes=$('track').querySelectorAll('button');
  let scope='path';
  function paint(reveal=false){
    const sections=catalogs[scope]??courseStages;
    const matches=matchCourses(sections,field.value);
    const fragment=document.createDocumentFragment();
    let count=0;
    for(const section of sections)for(const unit of section.units){
      const [label,ids]=unit;
      const visible=ids.filter(id=>matches.has(id)&&(!$('onlyTodo').checked||!lessonPassed(id)));
      if(!visible.length)continue;
      const name=document.createElement('h3');
      name.textContent=section.name+' / '+label;
      fragment.append(name);
      for(const id of visible){
        const anchor=document.createElement('a');
        anchor.href=lessonLink(id,scope==='path'?null:unit,scope==='modules'?'exercise':'studyTitle',matches.get(id));
        anchor.textContent=courseName(id);
        if(day===id)anchor.setAttribute('aria-current','page');
        const mark=document.createElement('span');
        if(lessonPassed(id))mark.textContent='已通过';
        else if(id===day)mark.textContent='当前课程';
        else if(matches.get(id))mark.textContent=matches.get(id);
        anchor.append(mark);
        fragment.append(anchor);
        count++;
      }
    }
    $('choiceCount').textContent='共 '+count+' 节课';
    if(!count){
      const empty=document.createElement('p');
      empty.textContent='这个范围里没有匹配的课程。可以切回学习路线或换个关键词。';
      fragment.append(empty);
    }
    list.replaceChildren(fragment);
    list.scrollTop=0;
    if(reveal){
      const active=list.querySelector('[aria-current]');
      if(active)list.scrollTop=active.offsetTop-list.clientHeight/3;
    }
    for(const button of scopes)button.setAttribute('aria-pressed',String(button.dataset.scope===scope));
  }
  $('chooseLesson').onclick=()=>{
    pauseFilm();
    scope=drill?drillInfo.get(drill).mode:'path';
    field.value='';
    $('onlyTodo').checked=false;
    dialog.showModal();
    paint(true);
    field.focus();
  };
  $('closeChooser').onclick=()=>dialog.close();
  dialog.addEventListener('click',event=>{
    if(event.target.closest('a'))dialog.close();
    if(event.target!==dialog)return;
    const rect=dialog.getBoundingClientRect();
    if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();
  });
  for(const button of scopes)button.onclick=()=>{
    scope=button.dataset.scope;
    paint();
  };
  field.oninput=()=>paint();
  $('onlyTodo').onchange=()=>paint();
  dialog.addEventListener('keydown',event=>{
    if(event.isComposing)return;
    const row=event.target.closest('#lessonResults a');
    if(!row && event.target!==field)return;
    const links=[...list.querySelectorAll('a')];
    if(!links.length)return;
    if(event.key==='Enter'&&event.target===field){
      event.preventDefault();
      links[0].click();
    }
    if(event.key==='ArrowDown'||event.key==='ArrowUp'){
      event.preventDefault();
      const index=links.indexOf(row)+(event.key==='ArrowDown'?1:-1);
      (links[Math.min(index,links.length-1)]??field).focus();
    }
  });

  // Keep the current study section clear while scrolling or following a deep link.
  const links=[...document.querySelectorAll('.lesson-links a')];
  function updateLocation(){
    if($('study').hidden)return;
    const top=document.querySelector('.lesson-links').getBoundingClientRect().bottom+54;
    const active=links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<=top).at(-1)??links[0];
    for(const a of links){
      if(a===active)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll',updateLocation,{passive:true});
  window.addEventListener('pageshow',updateLocation);
  window.addEventListener('resize',updateLocation);
  updateLocation();
})();
