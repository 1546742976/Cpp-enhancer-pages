const get=id=>document.getElementById(id);
function element(tag,text){
  const node=document.createElement(tag);
  node.textContent=text;
  return node;
}
function link(text,href){
  const anchor=element('a',text);
  anchor.href=href;
  return anchor;
}
const catalogEntries=[];
const savedLessonId=localStorage.getItem('lesson');
const savedCourse=savedLessonId!==null && /^\d+$/.test(savedLessonId) && problems[Number(savedLessonId)] ? Number(savedLessonId):null;
const passed=id=>localStorage.getItem('passed'+id)==='1';
const resume=savedCourse??courseUnits[0][1][0];
get('resumeCourse').textContent=(savedCourse===null?'开始学习 · ':'继续学习 · ')+(syntaxTopics[resume]?.[0]??problems[resume][0]);
get('resumeCourse').href='lesson.html';
window.addEventListener('pageshow',event=>{
  if(event.persisted)location.reload();
});
get('catalogSummary').textContent=courseUnits.length+' 个模块 · '+problems.length+' 节课 · 已通过 '+problems.filter((_,id)=>passed(id)).length+' 道编程练习';
for(const [index,{name:title,symbol,units:modules}] of courseStages.entries()){
  const panel=element('div','');
  panel.className='path-card';
  const mark=element('span',symbol);
  mark.className='path-mark';
  mark.setAttribute('aria-hidden','true');

  const count=modules.reduce((total,[,ids])=>total+ids.length,0);
  const actions=element('div','');
  actions.className='path-actions';
  actions.append(link('查看课程','#stage-'+(index+1)));
  panel.append(mark,element('h2',title),element('p',modules.length+' 个模块 · '+count+' 节课'),actions);
  get('stageLinks').append(panel);
}
for(const [stageIndex,stage] of courseStages.entries()){
  const section=document.createElement('section');
  section.id='stage-'+(stageIndex+1);
  section.className='catalog-stage';
  section.append(element('h2',stage.name));
  const cards=document.createElement('div');
  cards.className='module-grid';
  for(const unit of stage.units){
    const [label,ids]=unit;
    const first=ids[0],title=moduleTitle(label),chapter=unit[3];
    const test=assessmentFor(first);
    const card=document.createElement('article');
    card.className='module-card';
    if(chapter){
      card.classList.add('syntax-category');
      card.append(element('h3',label));
    }else{
      card.append(element('h3',title),element('p',moduleGuides[moduleId(unit)][0]));
    }
    const status=element('small',ids.filter(passed).length+' / '+ids.length+' 道编程练习已通过');
    const meter=document.createElement('progress');
    meter.max=ids.length;
    meter.value=ids.filter(passed).length;
    meter.setAttribute('aria-label',title+'编程练习通过进度');
    const contents=document.createElement('details');
    const list=document.createElement('ol');
    const summary=element('summary',chapter?'配套课程 · '+chapter.follow.length:'查看 '+ids.length+' 节课');
    contents.append(summary,list);
    const entries=ids.map(id=>{
      const primary=chapter && id===first;
      const item=document.createElement(primary?'p':'li');
      const name=problems[id][0],external=platformLessons[id-platformStart];
      const entry=link(primary?moduleTitle(chapter.title):syntaxTopics[id]?.[0]??name,'lesson.html?lesson='+id);
      item.append(entry);
      if(passed(id)&&!primary)item.append(element('small','已通过'));
      if(primary)card.append(item);
      else list.append(item);
      const tags=[stage.name,label,title,name,lessons[id][0],volume[id-originalCount]?.[1],external?.id,external?.source,external?.topic];
      const ticket=lifetimeCourse[id-lifetimeStart];
      if(id===capstoneId)tags.push('OpenCV Eigen ROS 2 Nav2 综合项目 BFS');
      if(ticket)tags.push('Ticket',ticketSection(id).title,ticket.topic,ticket.reason,ticket.native);
      const pointers=demos[id].code.match(/\b(?:unique_ptr|shared_ptr|weak_ptr|make_shared|make_unique)\b/g);
      if(pointers)tags.push('智能指针',...pointers);
      if(external)tags.push(external.source+' '+external.id);
      const notes=lessonNotes.get(id)??[];
      for(const [ref,,note] of notes)tags.push(ref,note);
      const step=syntaxSteps.get(id);
      if(id>capstoneId)tags.push(demos[id].code,chapterOf.get(id).title,...(nativeChapters.get(id)?.files.flat()??[]));
      if(step)tags.push(syntaxTopics[id][0],step.lesson,step.bad,step.good);
      return {item,entry,id,notes,keywords:tags.filter(Boolean).join(' ').toLowerCase()};
    });
    const footer=document.createElement('div');
    footer.className='module-actions';
    footer.append(link(chapter?'开始学习':'进入模块','lesson.html?lesson='+first));
    if(chapter)footer.append(link('主题自测','quiz.html?lesson='+first));
    if(test[1].at(-1)===ids.at(-1)){
      const text=chapter?test[0].split(' · ')[0]+' 综合测试':'综合测试';
      footer.append(link(text,'quiz.html?exam='+moduleId(test)));
    }
    card.append(status,meter,contents,footer);cards.append(card);
    catalogEntries.push({section,card,contents,entries,chapter,summary});
  }
  section.append(cards);get('catalogStages').append(section);
}
let searching=false;
const searchBox=get('courseSearch');
function filterCourses(){
  const query=searchBox.value.trim().toLowerCase();
  const terms=query.replaceAll('std::','').split(/\s+/);
  let total=0;
  for(const mod of catalogEntries){
    if(query&&!searching)mod.wasOpen=mod.contents.open;
    let count=0;
    for(const {item,entry,id,notes,keywords} of mod.entries){
      const exact=notes.find(([ref])=>ref.toLowerCase()===query);
      const match=/^[a-z]+(?:\.[a-z]+)*\.\d+$/.test(query)?Boolean(exact):terms.every(term=>keywords.includes(term));
      entry.href='lesson.html?lesson='+id+(exact?'&rule='+encodeURIComponent(exact[0])+'#ruleFocus':'');
      item.hidden=!match;
      if(match)count++;
    }
    mod.card.hidden=count===0;
    if(mod.chapter){
      const extra=count-Number(!mod.entries[0].item.hidden);
      mod.contents.hidden=extra===0;
      mod.summary.textContent='配套课程 · '+extra;
    }
    if(query)mod.contents.open=true;
    else if(searching)mod.contents.open=mod.wasOpen;
    total+=count;
  }
  for(const section of get('catalogStages').children){
    section.hidden=!section.querySelector('.module-card:not([hidden])');
  }
  searching=Boolean(query);
  if(searching)document.querySelectorAll('.entered').forEach(card=>card.classList.remove('entered'));
  get('stageLinks').hidden=searching;
  get('resultsCount').hidden=!searching;
  get('resultsCount').textContent=total?'找到 '+total+' 节课':'没有匹配的课程。可以试试“引用”“二分”或平台题号。';
}
searchBox.oninput=()=>{
  const url=new URL(location.href);
  const query=searchBox.value.trim();
  if(query)url.searchParams.set('q',query);
  else url.searchParams.delete('q');
  history.replaceState(null,'',url);
  filterCourses();
};
searchBox.value=new URLSearchParams(location.search).get('q')??'';
filterCourses();

// Animate on first entry. Static cards stay accessible before the observer runs.
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    let position=0;
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      observer.unobserve(entry.target);
      if(searching || matchMedia('(prefers-reduced-motion: reduce)').matches)continue;
      entry.target.style.setProperty('--entry-delay',Math.min(position++,3)*65+'ms');
      const card=entry.target;
      card.classList.add('entered');
      card.addEventListener('animationend',()=>card.classList.remove('entered'),{once:true});
    }
  },{threshold:0});
  for(const card of document.querySelectorAll('.path-card,.module-card'))observer.observe(card);
}
