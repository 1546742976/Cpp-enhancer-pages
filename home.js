'use strict';
const legacyCourse=new URLSearchParams(location.search).has('lesson') ||
  ['#workbench','#exercise','#workspace','#studyTitle','#visualStart','#labStart'].includes(location.hash);
if(legacyCourse){
  location.replace('lesson.html'+location.search+location.hash);
}else{
  const showcase=document.getElementById('homeShowcase');
  window.addEventListener('pageshow',()=>{
    const saved=localStorage.getItem('lesson');
    const practice=['#exercise','#workspace'].includes(localStorage.getItem('lessonSection'));
    document.getElementById('homeLearn').textContent=saved===null?'开始学习':practice?'继续练习':'继续学习';
    for(const card of showcase.querySelectorAll('.syntax-tile[href^="lesson.html?"]')){
      const id=new URL(card.href).searchParams.get('lesson');
      const passed=localStorage.getItem('passed'+id)==='1';
      const badge=card.querySelector('.lesson-done');
      if(badge && !passed)badge.remove();
      if(passed && !badge){
        const label=document.createElement('span');
        label.className='lesson-done';
        label.textContent='已通过';
        card.append(label);
      }
    }
  });
  showcase.querySelectorAll('.syntax-feature').forEach(enableTopicFilters);
  enableShowcaseMotion(showcase);
}

// All course links are in the HTML. Filters only change which groups are visible.
function enableTopicFilters(section){
  const groups=[...section.querySelectorAll('.topic-group')];
  const heading=section.querySelector('.syntax-heading');
  const destination=heading.querySelector('a');
  const fallback=destination.cloneNode(true);
  const picker=document.createElement('div');
  picker.className='topic-picker';
  picker.setAttribute('role','group');
  picker.setAttribute('aria-labelledby',heading.querySelector('h2').id);

  // Position the highlight using the actual text widths, including wrapped rows.
  function moveHighlight(){
    const active=picker.querySelector('[aria-pressed=true]');
    if(!active||!active.offsetWidth)return;
    picker.style.setProperty('--lens-x',active.offsetLeft+'px');
    picker.style.setProperty('--lens-y',active.offsetTop+'px');
    picker.style.setProperty('--lens-width',active.offsetWidth+'px');
    picker.classList.add('has-lens');
  }

  function show(key){
    const chosen=groups.find(g=>g.dataset.topic===key);
    for(const group of groups){
      group.hidden=Boolean(chosen && chosen!==group);
      // Leave the topic heading in the outline even in single-group view.
      const label=group.querySelector('.topic-heading');
      label.classList.toggle('sr-only',Boolean(chosen));
      const more=label.querySelector('a');
      if(more)more.hidden=Boolean(chosen);
    }
    const route=chosen?.querySelector('.topic-heading a')??fallback;
    destination.href=route.getAttribute('href');
    destination.textContent=route.textContent;
    for(const button of picker.children)button.setAttribute('aria-pressed',String(button.value===key));
    moveHighlight();
  }

  function addButton(key,title,targets){
    const button=document.createElement('button');
    button.type='button';
    button.value=key;
    button.textContent=title;
    button.setAttribute('aria-controls',targets.map(g=>g.id).join(' '));
    button.addEventListener('click',()=>{
      show(key);
      // Back from a lesson should return to the same selection and scroll position.
      const url=new URL(location.href);
      url.searchParams.set(section.id,key);
      url.hash=section.id;
      history.replaceState(null,'',url);
      if(heading.getBoundingClientRect().top<document.querySelector('.site-header').getBoundingClientRect().bottom){
        section.scrollIntoView({block:'start'});
      }
    });
    picker.append(button);
  }
  for(const group of groups)addButton(group.dataset.topic,group.querySelector('h3').textContent,[group]);
  addButton('all','显示全部',groups);
  heading.after(picker);
  if('ResizeObserver' in window){
    const observer=new ResizeObserver(moveHighlight);
    observer.observe(picker);
    for(const button of picker.children)observer.observe(button);
  }else window.addEventListener('resize',moveHighlight);
  picker.addEventListener('keydown',event=>{
    const keys=['ArrowRight','ArrowLeft','Home','End'];
    if(event.isComposing||!keys.includes(event.key))return;
    event.preventDefault();
    const choices=[...picker.children];
    const step=event.key==='ArrowRight'?1:-1;
    const index=event.key==='Home'?0:event.key==='End'?choices.length-1:
      (choices.indexOf(event.target)+step+choices.length)%choices.length;
    choices[index].focus({preventScroll:true});
    choices[index].click();
  });
  function restore(){
    const target=document.getElementById(location.hash.slice(1))?.closest('.topic-group');
    const query=new URLSearchParams(location.search).get(section.id);
    if(groups.includes(target)){
      show(target.dataset.topic);
      section.scrollIntoView({block:'start'});
    }else show(query==='all'||groups.some(g=>g.dataset.topic===query)?query:groups[0].dataset.topic);
  }
  restore();
  window.addEventListener('popstate',restore);
}

function enableShowcaseMotion(showcase){
  const hero=showcase.querySelector('.product-hero');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0;
  function paint(){
    frame=0;
    const {height,top}=hero.getBoundingClientRect();
    const travel=Math.max(0,Math.min(1,-top/Math.max(1,height*.85)));
    hero.style.setProperty('--travel',travel.toFixed(4));
  }
  function schedule(){
    if(!frame)frame=requestAnimationFrame(paint);
  }
  let visible=true;
  function observe(){
    window.removeEventListener('scroll',schedule);
    window.removeEventListener('resize',schedule);
    cancelAnimationFrame(frame);
    frame=0;
    if(visible && !motion.matches){
      window.addEventListener('scroll',schedule,{passive:true});
      window.addEventListener('resize',schedule);
      schedule();
    }
  }
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      observe();
    });
    observer.observe(hero);
    const cards=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(!isIntersecting)continue;
        cards.unobserve(target);
        target.classList.add('entered');
      }
    });
    showcase.querySelectorAll('.syntax-tile,.ticket-feature').forEach(card=>cards.observe(card));
  }
  motion.addEventListener('change',observe);
  observe();
}
