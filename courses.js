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
const requestedMode=new URLSearchParams(location.search).get('mode');
const mode=Object.hasOwn(catalogs,requestedMode)?requestedMode:'path';
const drilling=mode!=='path',syntax=mode==='syntax',algorithms=mode==='algorithms';
const sections=drilling?catalogs[mode]:courseStages;
const tab={syntax:'syntaxMode',algorithms:'algorithmMode',modules:'drillMode',path:'pathMode'};
get(tab[mode]).setAttribute('aria-current','page');
get('catalog').dataset.mode=mode;
get('modeHint').textContent={
  path:'按阶段从基础语法学到项目实践。依次完成编程练习和阶段综合测试，也可以直接打开任意课程。',
  modules:'选择一个模块，直接做编程题或整组自测。做题成绩计入进度，上次学习位置保持不变。',
  syntax:'每个语法部分都有一节主课和对应的配套课程。展开可单独学习、编程或自测，进度与主线共用。',
  algorithms:'按解法选专题，由基础题练到变式。每道题都能回看讲解，练习和自测成绩与主线共用。'
}[mode];
if(syntax||algorithms){
  get('catalogHelp').textContent=syntax?'展开配套课程，选择具体语法。':'展开题目列表，选择讲解或编程练习。';
  get('courseSearch').placeholder=syntax?'如 weak_ptr、co_return':'如 二分、DP、BFS';
}
const topicIndex=new Map();
const courseName=id=>syntaxTopics[id]?.[0]??problems[id][0];
const topicKey=term=>term.normalize('NFKC').toLowerCase().replaceAll('std::','')
  .replaceAll('ranges::views::','views::').replace(/\s+/g,'');
function topicDirectory(stage){
  const directory=document.createElement('details');
  directory.className='topic-directory';
  const title=element('summary','');
  const groups=element('dl','');
  directory.append(title,groups);
  let count=0;
  for(const unit of stage.units){
    const [name,ids]=unit;
    const row=element('div',''),links=element('dd','');
    row.append(element('dt',name),links);
    for(const id of ids){
      for(const term of topicsFor(id)){
        const item=link(term,drilling?drillLesson(unit,id,'studyTitle'):'lesson.html?lesson='+id+'#studyTitle');
        item.title=courseName(id);
        item.setAttribute('aria-label',term+' · '+courseName(id));
        links.append(item);
        const key=topicKey(term);
        if(!topicIndex.has(key))topicIndex.set(key,new Set());
        topicIndex.get(key).add(id);
        count++;
      }
    }
    groups.append(row);
  }
  title.textContent='知识点索引 · '+count;
  return directory;
}
const savedLessonId=localStorage.getItem('lesson');
const savedCourse=savedLessonId!==null && /^\d+$/.test(savedLessonId) && problems[Number(savedLessonId)] ? Number(savedLessonId):null;
const passed=lessonPassed;
const nextStep=recommendedStep();
const completed=problems.filter((_,id)=>passed(id)).length;
const nextName=nextStep.complete?'主线已完成':('阶段 '+nextStep.stage.number+' · '+(nextStep.id===undefined?'综合测试':courseName(nextStep.id)));
get('resumeCourse').textContent=nextStep.complete?(drilling?'回顾主线':'主线已完成 · 按模块复习'):
  (drilling?'回到主线':completed?'继续主线':'开始主线')+' · '+nextName;
get('resumeCourse').href=nextStep.complete&&drilling?'courses.html':nextStep.href;
if(savedCourse!==null&&savedCourse!==nextStep.id){
  get('lastCourse').hidden=false;
  get('lastCourse').textContent='上次学习 · '+courseName(savedCourse)+' ›';
}else if(savedCourse===nextStep.id){
  get('resumeCourse').href='lesson.html';
}
window.addEventListener('pageshow',event=>{
  if(event.persisted)location.reload();
});
const totals=sections.flatMap(stage=>stage.units);
const lessonIds=totals.flatMap(([,ids])=>ids);
get('catalogSummary').textContent=(syntax?syntaxUnits.length+' 个语法部分 · '+(lessonIds.length-syntaxUnits.length)+' 节配套课':
  algorithms?sections.length+' 类算法 · '+totals.length+' 个专题 · '+lessonIds.length+' 节课':
  courseStages.length+' 个阶段 · '+courseUnits.length+' 个模块 · '+problems.length+' 节课')+
  ' · 已通过 '+lessonIds.filter(passed).length+' 道编程练习';
for(const stage of sections){
  const target=(syntax?'syntax-':algorithms?'algorithm-':'stage-')+stage.number;
  const shortcut=link('','#'+target);
  shortcut.append(element('span',stage.range??String(stage.number).padStart(2,'0')),stage.title);
  if(stage===nextStep.stage&&!drilling)shortcut.setAttribute('aria-current','step');
  const groupIds=stage.units.flatMap(([,ids])=>ids);
  const done=groupIds.filter(passed).length;
  const groupInfo=stage.exam?(stageSubmitted(stage)?'已交卷':'未交卷'):stage.units.length+(syntax?' 个部分':' 个专题');
  shortcut.append(element('small',done+' / '+groupIds.length+' 练习 · '+groupInfo));
  get('stageLinks').append(shortcut);

  const section=document.createElement('section');
  section.id=target;
  section.className='catalog-stage';
  const heading=element('div','');
  heading.className='stage-heading';
  heading.append(element('h2',stage.name));
  if(stage.exam)heading.append(link('阶段综合测试 ›','quiz.html?exam='+moduleId(stage.exam)));
  else heading.append(link('回到分类 ↑','#stageLinks'));
  section.append(heading,element('p',stage.goal),topicDirectory(stage));
  const cards=document.createElement('div');
  cards.className='module-grid';
  for(const unit of stage.units){
    const [label,ids]=unit;
    const first=ids[0],title=label;
    const card=document.createElement('article');
    card.id='module-'+drillKey(unit);
    card.className='module-card syntax-category';
    if(!drilling&&ids.includes(nextStep.id))card.classList.add('current-module');
    card.append(element('h3',label));
    const status=element('small',ids.filter(passed).length+' / '+ids.length+' 道编程练习已通过');
    const meter=document.createElement('progress');
    meter.max=ids.length;
    meter.value=ids.filter(passed).length;
    meter.setAttribute('aria-label',title+'编程练习通过进度');
    const contents=document.createElement('details');
    const list=document.createElement('ol');
    const summary=element('summary','');
    contents.append(summary,list);
    const entries=ids.map(id=>{
      const primary=(!drilling||syntax)&&id===first;
      const item=document.createElement(primary?'p':'li');
      const name=problems[id][0],external=platformLessons[id-platformStart];
      const entry=link(courseName(id),'lesson.html?lesson='+id);
      entry.className='course-main';
      item.append(entry);
      if(drilling&&!primary){
        const jump=mode==='modules'?link('讲解',drillLesson(unit,id,'studyTitle')):link('练习',drillLesson(unit,id));
        jump.className='course-alternate';
        jump.setAttribute('aria-label',courseName(id)+' · '+jump.textContent);
        item.append(jump);
      }
      if(passed(id)&&!primary)item.append(element('small','已通过'));
      if(primary)card.append(item);
      else list.append(item);
      const tags=[stage.name,label,name,...topicsFor(id),topicSets.get(id)?.title,lessons[id][0],volume[id-originalCount]?.[1],external?.id,external?.source,external?.topic];
      const ticket=lifetimeCourse[id-lifetimeStart];
      if(id===capstoneId)tags.push('OpenCV Eigen ROS 2 Nav2 综合项目 BFS');
      if(ticket)tags.push('Ticket',ticketSection(id).title,ticket.topic,ticket.reason,ticket.native);
      const pointers=demos[id].code.match(/\b(?:unique_ptr|shared_ptr|weak_ptr|make_shared|make_unique)\b/g);
      if(pointers)tags.push('智能指针',...pointers);
      if(external)tags.push(external.source+' '+external.id);
      if(algorithms&&stage.name.includes('动态规划'))tags.push('DP');
      if(algorithms&&label==='广度优先搜索')tags.push('BFS');
      if(algorithms&&label==='深度优先搜索')tags.push('DFS');
      const notes=lessonNotes.get(id)??[];
      for(const [ref,,note] of notes)tags.push(ref,note);
      const step=syntaxSteps.get(id);
      if(id>capstoneId)tags.push(demos[id].code,chapterOf.get(id).title,...(nativeChapters.get(id)?.files.flat()??[]));
      if(step)tags.push(syntaxTopics[id][0],step.lesson,step.bad,step.good);
      return {item,entry,id,notes,keywords:tags.filter(Boolean).join(' ').toLowerCase()};
    });
    const footer=document.createElement('div');
    footer.className='module-actions';
    footer.append(link('开始学习','lesson.html?lesson='+first));
    footer.append(link('知识点自测','quiz.html?lesson='+first));
    if(drilling){
      const questions=ids.flatMap(id=>topicSets.get(id).items);
      const correct=questions.filter(q=>localStorage.getItem('theory-v1-'+q.id)===String(q.answer)).length;
      if(!syntax){
        const terms=algorithms?ids.map(id=>problems[id][0].split('：').at(-1)):ids.flatMap(topicsFor);
        const n=algorithms?2:4;
        card.append(element('p',terms.slice(0,n).join(' · ')+(terms.length>n?' 等':'')));
      }else{
        footer.prepend(link('学习主课',drillLesson(unit,first,'studyTitle')));
      }
      status.textContent=ids.filter(passed).length+' / '+ids.length+' 编程通过 · '+correct+' / '+questions.length+' 自测答对';
    }
    card.append(status,meter,contents,footer);cards.append(card);
    catalogEntries.push({section,card,contents,entries,summary,footer,unit});
  }
  section.append(cards);get('catalogStages').append(section);
}
let searching=false;
const searchBox=get('courseSearch');
function filterCourses(){
  const query=searchBox.value.trim().toLowerCase();
  const terms=query.replaceAll('std::','').split(/\s+/).filter(Boolean);
  // A named topic should not be buried under incidental matches in example code.
  const exactTopic=topicIndex.get(topicKey(query));
  const namedGroup=query&&(algorithms||syntax)&&catalogEntries.some(({unit})=>topicKey(moduleTitle(unit[0]))===topicKey(query));
  const ruleSearch=/^[a-z]+(?:\.[a-z]+)*\.\d+$/.test(query);
  let total=0;
  for(const mod of catalogEntries){
    if(query&&!searching)mod.wasOpen=mod.contents.open;
    const groupFound=namedGroup&&topicKey(moduleTitle(mod.unit[0]))===topicKey(query);
    let count=0;
    for(const {item,entry,id,notes,keywords} of mod.entries){
      const exact=!exactTopic&&notes.find(([ref])=>ref.toLowerCase()===query);
      const match=namedGroup?groupFound:exactTopic?exactTopic.has(id):ruleSearch?Boolean(exact):terms.every(term=>keywords.includes(term));
      entry.href=drilling?drillLesson(mod.unit,id,mode==='modules'?'exercise':'studyTitle'):
        'lesson.html?lesson='+id+(exact?'&rule='+encodeURIComponent(exact[0])+'#ruleFocus':'');
      item.hidden=!match;
      if(match)count++;
    }
    mod.card.hidden=count===0;
    const extra=mode==='modules'||algorithms?count:count-Number(!mod.entries[0].item.hidden);
    mod.contents.hidden=extra===0;
    mod.summary.textContent=(algorithms?'题目列表 · ':mode==='modules'?'选择编程题 · ':'配套课程 · ')+extra;
    const firstMatch=mod.entries.find(row=>!row.item.hidden);
    if(firstMatch&&drilling){
      const pending=mod.entries.find(row=>!row.item.hidden&&!passed(row.id));
      if(syntax){
        mod.footer.firstElementChild.href=firstMatch.entry.href;
        mod.footer.firstElementChild.textContent=query?'进入课程':'学习主课';
      }
      const practice=mod.footer.lastElementChild.previousElementSibling;
      practice.href=drillLesson(mod.unit,(pending??firstMatch).id);
      practice.textContent=pending?'编程练习':'重新练习';
      mod.footer.lastElementChild.href=drillQuiz(mod.unit);
      mod.footer.lastElementChild.textContent=syntax?'整组自测':algorithms?'专题自测':'模块自测';
    }else if(firstMatch){
      mod.footer.firstElementChild.href=firstMatch.entry.href;
      mod.footer.lastElementChild.href='quiz.html?lesson='+firstMatch.id;
      mod.footer.firstElementChild.textContent=query?'进入匹配课程':'开始学习';
    }
    if(query)mod.contents.open=true;
    else if(searching)mod.contents.open=mod.wasOpen;
    total+=count;
  }
  for(const section of get('catalogStages').children){
    section.hidden=!section.querySelector('.module-card:not([hidden])');
    section.querySelector('.topic-directory').hidden=Boolean(query);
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
  url.hash='';
  if(query)url.searchParams.set('q',query);
  else url.searchParams.delete('q');
  history.replaceState(null,'',url);
  filterCourses();
};
searchBox.value=new URLSearchParams(location.search).get('q')??'';
filterCourses();
function highlightModule(){
  const card=get(location.hash.slice(1));
  if(!card?.classList.contains('module-card'))return;
  if(syntax||algorithms)card.querySelector('details').open=true;
  card.scrollIntoView({block:'start'});
}
window.addEventListener('hashchange',highlightModule);
highlightModule();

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
  for(const card of document.querySelectorAll('.module-card'))observer.observe(card);
}
