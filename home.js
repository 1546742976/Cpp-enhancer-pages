'use strict';
const legacyCourse=new URLSearchParams(location.search).has('lesson') ||
  ['#workbench','#exercise','#workspace','#studyTitle','#visualStart','#labStart'].includes(location.hash);
if(legacyCourse){
  location.replace('lesson.html'+location.search+location.hash);
}else{
  if(localStorage.getItem('lesson')!==null)document.getElementById('homeLearn').textContent='继续学习';
  enableShowcaseMotion(document.getElementById('homeShowcase'));
}

function enableShowcaseMotion(showcase){
  const hero=showcase.querySelector('.product-hero');
  const feature=showcase.querySelector('.ownership-feature');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0;
  const clamp=value=>Math.max(0,Math.min(1,value));

  function paint(){
    frame=0;
    if(showcase.hidden)return;
    const heroBox=hero.getBoundingClientRect();
    const featureBox=feature.getBoundingClientRect();
    const travel=clamp(-heroBox.top/Math.max(1,heroBox.height*.85));
    // Use the entry edge of the course panel so short mobile screens get the same reveal.
    const entered=clamp((innerHeight-featureBox.top)/Math.min(innerHeight*.5,featureBox.height));
    const reveal=Math.min(entered,.3+travel*2);
    hero.style.setProperty('--travel',travel.toFixed(4));
    feature.style.setProperty('--reveal',(1-(1-reveal)**2).toFixed(4));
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
    observer.observe(showcase);
  }
  motion.addEventListener('change',()=>observe(visible));
  observe(true);
}
