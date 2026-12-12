'use strict';
const get=id=>document.getElementById(id);
function element(tag,text='',cls=''){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text)el.textContent=text;
  return el;
}
function link(text,href,cls){
  const el=element('a',text,cls);
  el.href=href;
  return el;
}
const params=new URLSearchParams(location.search);
const requestedMode=params.get('mode');
const mode=Object.hasOwn(catalogs,requestedMode)?requestedMode:'path';
const drilling=mode!=='path',syntax=mode==='syntax',algorithms=mode==='algorithms',projects=mode==='projects';
const sections=drilling?catalogs[mode]:courseStages;
const topicGroup={path:'阶段',syntax:'语法分类',algorithms:'算法分类',modules:'阶段',projects:'实战任务'}[mode];
const tab={syntax:'syntaxMode',algorithms:'algorithmMode',modules:'drillMode',path:'pathMode',projects:'projectMode'};
const sectionId=s=>({syntax:'syntax-',algorithms:'algorithm-',projects:'project-'}[mode]??'stage-')+s.number;
const lessonIds=s=>s.units.flatMap(unit=>unit[1]);
const allIds=sections.flatMap(lessonIds);
const done=new Set(problems.map((p,id)=>id).filter(lessonPassed));
const countDone=ids=>ids.filter(id=>done.has(id)).length;
const nextStep=recommendedStep();
const saved=localStorage.getItem('lesson');
const previousId=saved!==null&&/^\d+$/.test(saved)&&problems[Number(saved)]?Number(saved):null;
const searchBox=get('courseSearch');
const indexLinks=new Map();
const expanded=new Map();
for(const [key,open] of history.state?.expanded??[]){
  const unit=drillUnit(key);
  if(unit)expanded.set(unit,open);
}
const pad=n=>String(n).padStart(2,'0');
const initialSection=drilling?sections.find(section=>lessonIds(section).some(id=>!done.has(id))):nextStep.stage;
let active=initialSection??sections[0];
let status='all';
let currentQuery='';

get(tab[mode]).setAttribute('aria-current','page');
get('catalog').dataset.mode=mode;
get('indexTitle').textContent={path:'学习阶段',modules:'选择阶段',syntax:'语法分类',algorithms:'算法分类',projects:'实战任务'}[mode];
get('modeHint').textContent={
  path:'每个阶段都以售票系统实战收尾。完成编程练习和阶段测验后，继续下一阶段。',
  modules:'按模块自由选题。练习成绩计入主线进度，原来的学习位置会保留。',
  syntax:'每个语法主题都有主课和配套练习。可以单独学习，也可以整组自测。',
  algorithms:'从基本方法到常见变式，每道题都提供讲解、推演、练习和参考题解。',
  projects:'每个阶段有两节实战课，先跟着示例练习，再独立解决一个新问题。'
}[mode];
get('catalogSummary').textContent=syntax?syntaxUnits.length+' 节主课 · '+(allIds.length-syntaxUnits.length)+' 节配套课 · 共 '+allIds.length+' 节':
  algorithms?sections.length+' 类算法 · '+algorithmUnits.length+' 个专题 · '+allIds.length+' 节课':
  projects?projectUnits.length+' 组实战 · '+allIds.length+' 节课':
  courseStages.length+' 个阶段 · '+courseUnits.length+' 个模块 · '+allIds.length+' 节课';
get('passCount').textContent=countDone(allIds)+' / '+allIds.length+' 已通过';
get('catalogProgress').max=allIds.length;
get('catalogProgress').value=countDone(allIds);
if(drilling)searchBox.placeholder=syntax?'搜索语法，例如 weak_ptr':algorithms?'搜索算法，例如二分、BFS':projects?'搜索实战，例如退票、换乘':'搜索模块或练习';
function showSpotlight(target){
  let title,caption,goal,action,href;
  if(drilling){
    const unit=target??active.units.find(([,ids])=>ids.some(id=>!done.has(id)))??active.units[0];
    const first=unit[1].find(id=>!done.has(id))??unit[1][0];
    title={modules:'按模块练习',algorithms:'算法专题',syntax:'语法配套课',projects:'售票系统实战'}[mode];
    caption={modules:'自由练习',algorithms:'按解法选题',syntax:'主课与配套练习',projects:'Ticket · 阶段实战'}[mode];
    goal=projects?'从第一张票到多窗口协作，用同一个项目练习每一阶段的 C++。':get('modeHint').textContent;
    action=mode==='modules'?'开始练习':projects?'进入实战':syntax?'学习主课':'开始学习';
    href=drillLesson(unit,syntax?unit[1][0]:first,mode==='modules'?'exercise':'studyTitle');
    get('lastCourse').textContent=previousId!==null?'上次学习 · '+courseName(previousId)+' ›':'回到学习路线 ›';
    get('lastCourse').href=previousId!==null?'lesson.html':'courses.html';
    get('lastCourse').hidden=false;
  }else{
    const {stage,id,complete}=nextStep;
    const exam=!complete&&id===undefined;
    title=complete?'全部阶段已完成':exam?stage.title+' · 综合测验':courseName(id);
    caption=complete?'完成学习路线':'阶段 '+pad(stage.number)+'  /  '+stage.title;
    goal=complete?'回顾错题中的关键步骤，或选择一个感兴趣的模块重新练习。':
      exam?'本阶段编程练习已全部通过。提交综合测验后，查看每道题的解析。':
      ticketLabs.get(id)?.goal??moduleCheck(stage.units.find(([,ids])=>ids.includes(id)))[0];
    action=complete?'按模块复习':exam?'开始测验':done.size||previousId===id?'继续学习':'开始学习';
    href=previousId===id?'lesson.html':nextStep.href;
    if(previousId!==null && previousId!==id){
      get('lastCourse').hidden=false;
      get('lastCourse').textContent='上次学习 · '+courseName(previousId)+' ›';
    }else{
      const alt=get('lastCourse');
      alt.hidden=false;
      alt.href=complete?'mistakes.html':'#'+sectionId(stage);
      alt.textContent=complete?'复习错题 ›':'查看本阶段 ›';
    }
  }
  get('spotStage').textContent=caption;
  get('spotTitle').textContent=title;
  get('spotTitle').classList.toggle('long-title',title.length>22);
  get('spotGoal').textContent=goal;
  get('resumeCourse').textContent=action;
  get('resumeCourse').href=href;
}
for(const section of sections){
  const anchor=link('','#'+sectionId(section));
  const count=element('small');
  const number=element('span',section.range??pad(section.number),'index-no');
  anchor.append(number,element('span',section.title),count);
  get('stageLinks').append(anchor);
  indexLinks.set(section,{anchor,count,ids:lessonIds(section)});
}
// Open only the requested stage. Named anchors, history and bookmarks stay usable.
function readTarget(){
  const hash=location.hash.slice(1);
  const key=hash.startsWith('module-')?hash.slice(7):null;
  const unit=key?drillUnit(key):null;
  const section=sections.find(s=>s.units.includes(unit)||sectionId(s)===hash);
  if(section)active=section;
  return {section,unit:section?unit:null};
}
function lessonRow(unit,id,rule){
  const listItem=element('li');
  const name=courseName(id);
  const isCurrent=!drilling&&id===nextStep.id;
  const isDone=done.has(id);
  if(isCurrent)listItem.className='current-lesson';
  const badge=element('span',isDone?'✓':pad(unit[1].indexOf(id)+1),'lesson-no'+(isDone?' complete':''));
  if(isDone)badge.setAttribute('aria-label','练习已通过');
  const study=lessonLink(id,drilling?unit:null,drilling?'studyTitle':'',rule);
  const practice=lessonLink(id,drilling?unit:null,'exercise');
  const main=link(name,mode==='modules'&&!rule?practice:study,'course-main');
  listItem.append(badge,main);
  const part=syntax&&id===unit[1][0]?'主课':ticketLabs.get(id)?.milestone!=null?ticketLabs.get(id).part:'';
  if(part||rule)main.append(element('small',rule||part,'lesson-tag'));
  const navigation=element('div','','row-actions');
  const open=link(mode==='modules'&&!rule?'讲解':'练习',mode==='modules'&&!rule?study:practice,'course-alternate');
  open.setAttribute('aria-label',name+' · '+open.textContent);
  const quiz=link('自测',topicQuizLink(id,drilling?unit:null));
  quiz.setAttribute('aria-label',name+' · 自测');
  navigation.append(open,quiz);
  listItem.append(navigation);
  return listItem;
}
function topicDirectory(groups){
  const directory=element('details','','topic-directory');
  const title=element('summary');
  const rows=element('dl');
  let total=0;
  for(const [unit,ids] of groups){
    const row=element('div'),links=element('dd');
    for(const id of ids)for(const term of topicsFor(id)){
      const a=link(term,lessonLink(id,drilling?unit:null,'studyTitle'));
      a.title=courseName(id);
      links.append(a);
      total++;
    }
    row.append(element('dt',unit[0]),links);
    rows.append(row);
  }
  title.textContent='知识点索引 · '+total;
  directory.append(title,rows);
  return directory;
}

function moduleCard(section,unit,visible,matches,open){
  const [label,ids]=unit;
  const [goal,question,explanation]=moduleCheck(unit);
  const project=ticketLabs.get(ids[0])?.milestone;
  const box=element('article','','module-card');
  box.id='module-'+drillKey(unit);
  if(project!=null)box.classList.add('project-card');
  if(!drilling&&ids.includes(nextStep.id))box.classList.add('current-module');
  const details=element('details');
  const summary=element('summary');
  let marker=syntax?label.split(' · ')[0]:pad(section.units.indexOf(unit)+1);
  if(projects)marker=pad(project);
  const heading=element('span','','module-info');
  const title=element('strong',syntax?moduleTitle(label):label);
  if(project!=null&&!projects)title.prepend(element('small','阶段实战','project-label'));
  heading.append(title,element('span',goal,'module-goal'));
  const count=element('span',visible.length===ids.length?countDone(ids)+' / '+ids.length:'匹配 '+visible.length+' 节','module-count');
  if(countDone(ids)===ids.length)count.classList.add('complete');
  count.title='已通过 '+countDone(ids)+' / '+ids.length+' 道编程练习';
  summary.append(element('span',marker,'module-index'),heading,count);
  const list=element('ol');
  list.append(...visible.map(id=>lessonRow(unit,id,matches.get(id))));
  const footer=element('div','','module-actions');
  const check=element('details','','self-check');
  const prompt=element('summary','先想一想');
  check.append(prompt,element('p',question));
  const reveal=element('details');
  reveal.append(element('summary','查看解析'),element('p',explanation));
  check.append(reveal);
  const quiz=link((syntax?'整组':drillLabel(unit))+'自测 · '+ids.reduce((n,id)=>n+topicSets.get(id).items.length,0)+' 题',drillQuiz(unit));
  quiz.title='包含这个模块的全部课程';
  if(drilling){
    const todo=visible.find(id=>!done.has(id));
    const begin=link(todo?'开始练习 ›':'重新练习 ›',drillLesson(unit,todo??visible[0]));
    footer.append(check,quiz,begin);
  }else footer.append(check,quiz);
  details.append(summary,list,footer);
  details.open=open;
  details.addEventListener('toggle',()=>{
    if(details.isConnected&&!currentQuery&&status==='all')expanded.set(unit,details.open);
  });
  box.append(details);
  if(observer)observer.observe(box);
  return box;
}
function renderSection(section,visible,matches,target,available){
  const box=element('section','','catalog-stage');
  box.id=sectionId(section);
  const heading=element('div','','stage-heading');
  const title=element('h2',section.title);
  if(section.exam)title.prepend(element('span','阶段 '+pad(section.number)));
  heading.append(title);
  if(section.exam){
    heading.append(link(stageSubmitted(section)?'查看测验解析 ›':'阶段综合测试 ›','quiz.html?exam='+moduleId(section.exam)));
  }
  box.append(heading);
  if(!currentQuery){
    box.append(element('p',section.goal,'stage-goal'));
    if(status==='all')box.append(topicDirectory(visible));
  }
  const cards=element('div','','module-grid');
  const preferred=target??visible.find(([,ids])=>ids.some(id=>!done.has(id)))?.[0]??visible[0][0];
  for(const [unit,ids] of visible){
    const open=Boolean(currentQuery)||unit===target||(expanded.get(unit)??(unit===preferred));
    cards.append(moduleCard(section,unit,ids,matches,open));
  }
  box.append(cards);
  if(!currentQuery){
    const i=available.indexOf(section),nav=element('nav','','stage-nav');
    nav.setAttribute('aria-label','切换'+topicGroup);
    if(i>0)nav.append(link('‹ '+available[i-1].title,'#'+sectionId(available[i-1])));
    if(i+1<available.length)nav.append(link(available[i+1].title+' ›','#'+sectionId(available[i+1]),'next-stage'));
    else nav.append(link('回到顶部 ↑','#catalog','next-stage'));
    box.append(nav);
  }
  return box;
}
const observer='IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches?
  new IntersectionObserver(entries=>{
    let delay=0;
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting)continue;
      observer.unobserve(target);
      if(currentQuery)continue;
      target.style.setProperty('--delay',Math.min(delay++,3)*60+'ms');
      target.classList.add('entered');
    }
  }):null;
function render({jump=false,requested=false}={}){
  const target=requested?readTarget():{};
  currentQuery=searchBox.value.trim();
  const matches=matchCourses(sections,currentQuery);
  const filtered=Boolean(currentQuery)||status!=='all';
  for(const id of matches.keys()){
    if(status!=='all'&&done.has(id)!==(status==='done'))matches.delete(id);
  }
  if(observer)observer.disconnect();
  const countFor=ids=>ids.filter(id=>matches.has(id)).length;
  const available=sections.filter(s=>countFor(indexLinks.get(s).ids)>0);
  if(!available.includes(active)&&available.length)active=available[0];
  for(const [s,{anchor,count,ids}] of indexLinks){
    const n=countFor(ids);
    if(s===active&&!currentQuery)anchor.setAttribute('aria-current','step');
    else anchor.removeAttribute('aria-current');
    anchor.hidden=filtered&&!n;
    count.textContent=filtered?n+' 节':countDone(ids)+'/'+ids.length;
    anchor.title=s.title+' · '+(filtered?n+' 节匹配课程':'编程练习已通过 '+countDone(ids)+' / '+ids.length);
  }
  get('courseSpotlight').hidden=filtered;
  if(!filtered)showSpotlight(target.unit);
  get('findBanner').hidden=!filtered;
  get('resultsCount').textContent=(currentQuery?'搜索「'+currentQuery+'」 · ':'')+
    (status==='todo'?'待完成 · ':status==='done'?'已通过 · ':'')+'共 '+matches.size+' 节课'+
    (!currentQuery&&available.length>1?'，当前'+topicGroup+' '+countFor(indexLinks.get(active).ids)+' 节':'');
  get('emptyResults').hidden=matches.size!==0;
  document.querySelectorAll('#filters button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.status===status)));
  const nodes=[];
  for(const s of available){
    if(!currentQuery&&active!==s)continue;
    const visible=s.units.map(unit=>[unit,unit[1].filter(id=>matches.has(id))]).filter(([,ids])=>ids.length);
    nodes.push(renderSection(s,visible,matches,target.unit,available));
  }
  get('catalogStages').replaceChildren(...nodes);
  if(jump){
    const node=(target.unit&&get('module-'+drillKey(target.unit)))??(target.section&&get(sectionId(target.section)));
    if(node)node.scrollIntoView({block:'start'});
  }
  const current=indexLinks.get(active).anchor;
  const nav=get('stageLinks');
  if(current.offsetTop+current.clientHeight>nav.scrollTop+nav.clientHeight||current.offsetTop<nav.scrollTop)
    nav.scrollTop=current.offsetTop-nav.clientHeight/2;
}
function setLocation(){
  const url=new URL(location.href);
  url.searchParams.delete('search');
  if(searchBox.value.trim())url.searchParams.set('q',searchBox.value.trim());
  else url.searchParams.delete('q');
  if(status==='all')url.searchParams.delete('status');
  else url.searchParams.set('status',status);
  url.hash='';
  history.replaceState(null,'',url);
  render();
}
function restore(){
  const url=new URL(location.href);
  searchBox.value=url.searchParams.get('q')??'';
  const savedStatus=url.searchParams.get('status');
  status=['todo','done'].includes(savedStatus)?savedStatus:'all';
  render({requested:true,jump:Boolean(url.hash)});
}
searchBox.addEventListener('input',setLocation);
function navigateResults(event){
  if(!currentQuery||event.isComposing||event.altKey||event.metaKey||event.ctrlKey||event.shiftKey)return;
  const start=event.target===searchBox;
  if(!start&&!event.target.matches('.course-main'))return;
  const entries=[...get('catalogStages').querySelectorAll('details[open] .course-main')];
  if(event.key==='Escape'&&!start){
    searchBox.focus();
  }else if(event.key==='Enter'&&start&&entries.length){
    entries[0].click();
  }else if(event.key==='ArrowDown'||event.key==='ArrowUp'){
    const next=entries.indexOf(event.target)+(event.key==='ArrowDown'?1:-1);
    (entries[Math.min(next,entries.length-1)]??searchBox).focus();
  }else return;
  event.preventDefault();
}
searchBox.addEventListener('keydown',navigateResults);
get('catalogStages').addEventListener('keydown',navigateResults);
get('filters').addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  status=button.dataset.status;
  setLocation();
});
get('resetSearch').onclick=()=>{
  status='all';
  searchBox.value='';
  setLocation();
  searchBox.focus({preventScroll:true});
};
window.addEventListener('hashchange',restore);
window.addEventListener('pagehide',()=>{
  const saved=[...expanded].map(([unit,open])=>[drillKey(unit),open]);
  history.replaceState({expanded:saved},'');
});
window.addEventListener('pageshow',event=>{
  if(event.persisted)location.reload();
});
restore();
