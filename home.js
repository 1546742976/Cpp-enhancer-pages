'use strict';
const legacyCourse=new URLSearchParams(location.search).has('lesson') ||
  ['#workbench','#exercise','#workspace','#studyTitle','#visualStart','#labStart'].includes(location.hash);
if(legacyCourse){
  location.replace('lesson.html'+location.search+location.hash);
}else{
  window.addEventListener('pageshow',()=>{
    const saved=localStorage.getItem('lesson');
    const practice=['#exercise','#workspace'].includes(localStorage.getItem('lessonSection'));
    document.getElementById('homeLearn').textContent=saved===null?'开始学习':practice?'继续练习':'继续学习';
  });
  enableShowcaseMotion(document.getElementById('homeShowcase'));
}

function enableShowcaseMotion(showcase){
  const hero=showcase.querySelector('.product-hero');

  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0;
  const clamp=value=>Math.max(0,Math.min(1,value));

  function paint(){
    frame=0;
    if(showcase.hidden)return;
    const heroBox=hero.getBoundingClientRect();

    const travel=clamp(-heroBox.top/Math.max(1,heroBox.height*.85));
    hero.style.setProperty('--travel',travel.toFixed(4));

  }
  function schedule(){
    if(!frame)frame=requestAnimationFrame(paint);
  }
  function observe(active){
    window.removeEventListener('scroll',schedule);
    window.removeEventListener('resize',schedule);
    cancelAnimationFrame(frame);
    frame=0;
    if(active && !motion.matches){
      window.addEventListener('scroll',schedule,{passive:true});
      window.addEventListener('resize',schedule);
      schedule();
    }
  }
  let visible=true;
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      observe(visible);
    });
    observer.observe(hero);
    const cards=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(!isIntersecting)continue;
        target.classList.add('entered');
        cards.unobserve(target);
      }
    });
    showcase.querySelectorAll('.syntax-tile').forEach(card=>cards.observe(card));
  }
  motion.addEventListener('change',()=>observe(visible));
  observe(true);
}
