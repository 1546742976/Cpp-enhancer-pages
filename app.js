const $=id=>document.getElementById(id);
function setLessonText(element, value){
  const parts=value.split(/(`[^`\n]+`)/g);
  element.replaceChildren(...parts.map((part,index)=>{
    if(index%2===0)return document.createTextNode(part);
    const code=document.createElement('code');
    code.textContent=part.slice(1,-1);
    return code;
  }));
}
const groups=['数组与引用','字符串与滑动窗口','容器选择','排序与二分','树与图','动态规划与综合训练'];
const pages=[164,205,619,641,171,619];
const starter='#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}\n';
let day;
let currentUnit;
let editor, demoEditor, worker, timer;
let outputPanel = "terminal";
function volumeNumber(i){
  return i<27?'随堂 2.'+(i+1):'章末 '+(i-26);
}
function showProgress(){
  const passed=problems.filter((_,i)=>localStorage['passed'+i]==='1').length;
  $('progress').textContent=passed+' / '+problems.length+' 已通过';
  const ids=currentUnit[1];
  const complete=ids.filter(id=>localStorage['passed'+id]==='1').length;
  $('moduleProgress').textContent='本模块已通过 '+complete+' / '+ids.length+' 道编程练习';
  $('moduleMeter').max=ids.length;
  $('moduleMeter').value=complete;
  if(drill){
    $('drillExit').href=recommendedStep().href;
    [...$('drillNumbers').children].forEach((a,i)=>a.classList.toggle('passed',lessonPassed(ids[i])));
  }
}
// Lesson values are permanent IDs used by drafts, notes and judging progress.
const menu=$('lesson');
const params=new URLSearchParams(location.search);
const requested=params.get('lesson');
const candidateUnit=drillUnit(params.get('module'));
const drill=candidateUnit&&candidateUnit[1].some(id=>String(id)===requested)?candidateUnit:null;
const drillName=drill?drillLabel(drill):'模块';
if(drill){
  $('drillBar').hidden=false;
  $('drillBack').textContent='← 返回'+drillName+'列表';
  $('drillTest').textContent=drillName+'自测';
  $('coursePicker').hidden=true;
  $('drillBack').href=drillCatalog(drill);
  $('drillTest').href=drillQuiz(drill);
  document.querySelector('.site-header a[href="courses.html"]').href=drillCatalog(drill);
}
function appendUnit(label,options){
  const group=document.createElement('optgroup');
  group.label=label;
  group.append(...options);
  menu.append(group);
}
const levels=['入门','入门','基础','基础','进阶','进阶','进阶','综合','综合'];
for(const [label,ids] of drill?[drill]:courseUnits){
  appendUnit(label,ids.map((id,index)=>{
    const lesson=platformLessons[id-platformStart];
    let prefix=miniExercises.has(id)?'随堂小练 · ':'';
    if(lesson && id<engineeringStart){
      prefix=id>=classicStart?(levels[index]??'综合')+' · '+lesson.source+' ':'';
      prefix+=lesson.id+' · ';
    }
    return new Option(syntaxTopics[id]?.[0]??prefix+problems[id][0],id);
  }));
}
const savedLesson=requested ?? localStorage.getItem('lesson');
day=savedLesson!==null && /^\d+$/.test(savedLesson) && problems[Number(savedLesson)] ? Number(savedLesson) : Number(menu.options[0].value);
let retryCase=mistakeFor({id:caseId(day,Number(params.get('case')))});
if(!/^\d+$/.test(params.get('case')??'') || retryCase?.lesson!==day)retryCase=null;
function draftKey(){return retryCase?'draft-'+caseId(day,retryCase.index):'code'+day;}
function practiceCode(){return localStorage.getItem(draftKey())??retryCase?.code??starter;}
function showCaseReview(){
  $('caseReview').hidden=$('rerunCase').hidden=!retryCase;
  if(!retryCase)return;
  $('caseReviewTitle').textContent='错例重做 · 测试用例 '+(retryCase.index+1);
  $('retryData').textContent='输入\n'+retryCase.input+'\n\n预期输出\n'+retryCase.expected+'\n\n上次实际输出\n'+(retryCase.actual===null?'（未取得输出）':retryCase.actual||'（空）');
  const round=readReviewRound(),id=caseId(day,retryCase.index);
  if($('retryHistory').firstChild?.dataset.caseHistory!==id)$('retryHistory').replaceChildren(caseHistory(retryCase));
  const inRound=round && params.get('round')===round.token && round.ids[round.index]===id;
  $('caseNext').hidden=!(inRound && Object.hasOwn(round.answers,id));
  $('caseNext').href='mistakes.html?round='+encodeURIComponent(round?.token??'');
  $('caseNext').onclick=()=>nextRoundQuestion(round.token,id);
}
// Reviewing a saved mistake should not replace the learner's main course.
function rememberLesson(){
  const query=new URLSearchParams(location.search);
  if(drill || retryCase || query.has('retry') || query.has('round'))return;
  localStorage.lesson=day;
  localStorage.setItem('lessonSection',location.hash);
}
function setLessonSection(hash){
  const url=new URL(location.href);
  url.hash=hash;
  history.replaceState(null,'',url);
  rememberLesson();
}
if(requested===null && !location.hash && savedLesson===String(day)){
  const section=localStorage.getItem('lessonSection');
  if(['#exercise','#workspace','#visualStart','#labStart','#studyTitle'].includes(section)){
    setLessonSection(section);
  }
}
window.addEventListener('hashchange',()=>{
  const practice=['#exercise','#workspace'].includes(location.hash);
  if(!retryCase && practice===$('workspace').hidden)showPractice(practice);
  rememberLesson();
});
if(matchMedia('(max-width:760px)').matches)$('coursePicker').open=false;
function updateTicketDirectory(id){
  const section=ticketSection(id);
  const directory=$('lifetimePath');
  directory.hidden=!section;
  directory.open=false;
  if(!section)return;
  $('ticketSummary').textContent='Ticket 目录 · '+section.title+' · 第 '+(id-lifetimeStart+1)+' / '+lifetimeCourse.length+' 课';
  const groups=$('ticketGroups');
  groups.replaceChildren();
  let group;
  for(const [index,lesson] of lifetimeCourse.entries()){
    const lessonId=lifetimeStart+index;
    const part=ticketSection(lessonId);
    if(lessonId===part.first){
      group=document.createElement('section');
      const heading=document.createElement('h3');
      heading.textContent=part.title;
      group.append(heading);
      groups.append(group);
    }
    const link=document.createElement('a');
    link.href=drill&&drill[1].includes(lessonId)?drillLesson(drill,lessonId,'studyTitle'):'?lesson='+lessonId+'#studyTitle';
    link.textContent=lesson.topic;
    if(lessonId===id)link.setAttribute('aria-current','page');
    group.append(link);
  }
}
function moduleExam(){
  const test=assessmentFor(day);
  return test[1].at(-1)===day ? 'quiz.html?exam='+moduleId(test) : '';
}
function updateNext(){
  if(drill){
    $('nextLesson').textContent=nextLesson()?(drillInfo.get(drill).mode!=='modules'&&$('exercise').hidden?'下一课 →':'下一题 →'):'返回'+drillName+'列表 →';
    $('nextLesson').disabled=false;
    return;
  }
  const exam=moduleExam();
  $('nextLesson').textContent=exam?'开始阶段综合测试 →':'下一课 →';
  $('nextLesson').disabled=!exam && !nextLesson();
}
function nextLesson(){
  const choices=[...menu.options].filter(o=>!o.disabled);
  return choices[choices.findIndex(o=>Number(o.value)===day)+1];
}
$('nextLesson').onclick=()=>{
  if(drill){
    const next=nextLesson();
    if(!next){location.href=drillCatalog(drill);return;}
    const practicing=drillInfo.get(drill).mode==='modules'||!$('exercise').hidden;
    menu.value=next.value;
    menu.dispatchEvent(new Event('change'));
    if(practicing)enterPractice();
    else window.scrollTo(0,0);
    return;
  }
  const exam=moduleExam();
  if(exam){location.href=exam;return;}
  const next=nextLesson();
  if(next){menu.value=next.value; menu.dispatchEvent(new Event('change'));$('studyTitle').scrollIntoView({block:'start'});}
};
// Use the same ordered directories here and in the course center. Entering a
// practice group changes the URL so refreshing preserves the group's scope.
function trackOptions(label,choices){
  const group=document.createElement('optgroup');
  group.label=label;
  for(const [name,value] of choices)group.append(new Option(name,value));
  $('track').append(group);
}
if(!drill){
  trackOptions('主线阶段',courseStages.map(s=>[s.name,'stage-'+s.number]));
  trackOptions('语法配套课',syntaxUnits.map(unit=>[unit[0],drillKey(unit)]));
  for(const section of algorithmFamilies)trackOptions('算法 · '+section.title,
    section.units.map(unit=>[unit[0],drillKey(unit)]));
  $('track').onchange=()=>{
    const selected=$('track').value;
    const group=drillUnit(selected);
    if(group){
      const first=group[1].find(id=>!lessonPassed(id))??group[1][0];
      location.href=drillLesson(group,first,'studyTitle');
      return;
    }
    const stage=courseStages.find(s=>selected==='stage-'+s.number);
    for(const option of menu.options){
      option.hidden=Boolean(stage)&&!stage.exam[1].includes(Number(option.value));
      option.disabled=option.hidden;
    }
    for(const group of menu.children)group.hidden=[...group.children].every(o=>o.hidden);
    if(stage&&!stage.exam[1].includes(day)){
      menu.value=stage.exam[1][0];
      menu.dispatchEvent(new Event('change'));
    }
    updateNext();
  };
}
function showPractice(active){
  if(active) pauseFilm();
  $('workbench').classList.toggle('practicing',active);
  $('moduleOverview').hidden=active;
  $('study').hidden=active;
  $('workspace').hidden=!active;
  $('exercise').hidden=!active;
  $('review').hidden=!active;
  if(!active&&!$('syntaxCompanions').hidden)refreshSyntaxLinks();
  if(worker) finish('已停止');
  if(drill)updateNext();
  if(active) requestAnimationFrame(()=>editor?.layout());
}
function enterPractice(){
  setLessonSection('#exercise');
  showPractice(true);
  if(drill)window.scrollTo(0,0);
  else $('title').scrollIntoView({block:'start'});
}
$('practice').onclick=enterPractice;
$('jumpPractice').onclick=enterPractice;
$('review').onclick=()=>{setLessonSection('#studyTitle');showPractice(false);$('studyTitle').scrollIntoView({block:'start'});};
function moduleStorageKey(){return day===167?'module-fare':'module-fare-'+day;}
function demoKey(){return (day>=160 && day<=168?'clang22-demo-':'demo')+day;}
function currentDemo(){
  const saved=localStorage.getItem(demoKey());
  const annotated=demos[day].code;
  // Earlier versions also saved the untouched starter when switching lessons.
  const previousStarter=annotated.replace(/^ *\/\/ .*\n/gm,'');
  return saved===null || saved===previousStarter ? annotated : saved;
}
let animationRound=null;
function roundNotebook(token){
  return 'mistakes.html?round='+encodeURIComponent(token);
}
function answerAnimationQuestion(q,index){
  if(!animationRound){
    recordChoice(q,index);
    return true;
  }
  if(!submitRoundChoice(animationRound.token,q,index)){
    location.replace(roundNotebook(animationRound.token));
    return false;
  }
  $('roundNext').disabled=false;
  $('roundReplay').disabled=false;
  return true;
}
$('roundNext').onclick=()=>{
  if(!animationRound || $('roundNext').disabled)return;
  const {token,ids,index}=animationRound;
  nextRoundQuestion(token,ids[index]);
  location.replace(roundNotebook(token));
};
$('roundReplay').onclick=()=>{
  if(!animationRound || $('roundReplay').disabled)return;
  const round=readReviewRound();
  if(round?.token!==animationRound.token || round.index!==animationRound.index){
    location.replace(roundNotebook(animationRound.token));
    return;
  }
  const answer=round.answers[checkpoint.id];
  if(!Number.isInteger(answer))return;
  filmStep=checkpoint.step-1;
  paintFrame(false);
  showFilmAnswer(answer,true);
};
function loadAnimationReview(url,animation){
  const retryId=url.searchParams.get('retry'),token=retryCase?null:url.searchParams.get('round');
  const pointer=!$('ownership').hidden;
  const questions=retryId?(pointer?getOwnershipReviewQuestions():getFilmReviewQuestions()):[];
  const q=questions.find(item=>item.id===retryId && item.lessonIds[0]===day);
  animationRound=null;
  if(token!==null){
    const round=readReviewRound();
    if(!q || round?.token!==token || round.ids[round.index]!==q.id){
      location.replace(roundNotebook(token));
      return;
    }
    animationRound=round;
  }
  const choice=animationRound?.answers[q?.id];
  const roundActive=Boolean(animationRound);
  animation.querySelector('figcaption').after($('roundPosition'));
  animation.after($('roundControls'),$('retryBack'));
  $('roundPosition').hidden=$('roundControls').hidden=!roundActive;
  $('roundNext').disabled=$('roundReplay').disabled=!Number.isInteger(choice);
  $('roundReplay').hidden=pointer;
  $('lessonFilm').querySelector('.film-controls').hidden=roundActive;
  $('ownershipPrev').hidden=$('ownershipNext').hidden=roundActive;
  $('ownershipScenario').disabled=roundActive;
  if(roundActive){
    const {index,ids}=animationRound;
    $('roundPosition').textContent='本轮复习 · 第 '+(index+1)+' / '+ids.length+' 题 · '+q.source;
    $('roundNext').textContent=index+1===ids.length?'查看本轮结果 →':'下一题 →';
  }
  $('retryBack').hidden=!q;
  if(q){
    if(pointer)retryOwnershipQuestion(q,choice);
    else retryFilmQuestion(q,choice);
  }
}
let studyCardObserver;
function revealStudyCards(){
  studyCardObserver?.disconnect();
  const cards=document.querySelectorAll('.study-card,.exercise-card');
  const enabled='IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(enabled){
    studyCardObserver=new IntersectionObserver(entries=>{
      let order=0;
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        entry.target.style.setProperty('--card-delay',Math.min(order++,3)*65+'ms');
        entry.target.classList.add('card-visible');
        studyCardObserver.unobserve(entry.target);
      }
    });
  }
  for(const card of cards){
    card.classList.remove('card-visible');
    if(enabled)studyCardObserver.observe(card);
  }
}
function renderSyntax(id,requested){
  const step=syntaxSteps.get(id);
  const fallback=!step&&syntaxRules.find(([ids])=>ids.includes(id));
  const notes=lessonNotes.get(id)??[];
  const refs=step?.refs??(fallback?[fallback[1]]:[]);
  const focus=refs.map(ref=>notes.find(row=>row[0]===ref)??guideUnits.flatMap(u=>u.items).find(row=>row[0]===ref)).filter(Boolean);
  const extra=notes.filter(([ref])=>!refs.includes(ref));
  $('syntaxSource').hidden=!focus.length&&!extra.length;
  $('ruleNote').textContent=step?.lesson??fallback?.[3]??'';
  $('ruleNote').hidden=!$('ruleNote').textContent;
  $('codeCompare').hidden=$('editTask').hidden=!step;
  if(step){
    $('wrongCode').textContent=step.bad;
    $('rightCode').textContent=step.good;
    $('editFrom').textContent=step.from;
    $('editTo').textContent=step.to;
  }
  function ruleRow([ref,anchor,text,state]){
    const row=document.createElement('div'),link=document.createElement('a');
    link.textContent=ref+' ↗';
    link.href='https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#'+anchor;
    link.target='_blank';
    link.rel='noopener';
    link.title='C++ Core Guidelines · 查看原文';
    if(requested===ref)row.id='ruleFocus';
    row.append(link,' '+(state?'〔'+state+'〕':'')+text);
    return row;
  }
  $('ruleRefs').replaceChildren(...focus.map(ruleRow));
  $('ruleRows').replaceChildren(...extra.map(ruleRow));
  $('ruleMore').hidden=!extra.length;
  $('ruleMore').open=extra.some(([ref])=>ref===requested);
  $('ruleMore').querySelector('summary').textContent='本课相关规则与术语 · '+extra.length;
}
function refreshSyntaxLinks(){
  for(const a of $('companionList').querySelectorAll('[data-lesson]')){
    a.textContent=lessonPassed(Number(a.dataset.lesson))?'已通过 · 再练':'编程练习';
    a.setAttribute('aria-label',a.previousElementSibling.textContent+' · '+a.textContent);
  }
}
function showSyntaxCompanions(){
  const group=syntaxUnitFor(day);
  const panel=$('syntaxCompanions');
  panel.hidden=!group;
  panel.open=false;
  if(!group)return;
  const [title,ids]=group;
  const list=$('companionList');
  panel.querySelector('summary').textContent='语法配套课程 · '+title+'（主课 + '+(ids.length-1)+' 节）';
  list.replaceChildren(...ids.map((id,i)=>{
    const li=document.createElement('li');
    const a=document.createElement('a');
    a.textContent=(i===0?'主课 · ':'')+(syntaxTopics[id]?.[0]??problems[id][0]);
    a.href=drillLesson(group,id,'studyTitle');
    if(id===day)a.setAttribute('aria-current','page');
    const exercise=document.createElement('a');
    exercise.href=drillLesson(group,id);
    exercise.dataset.lesson=id;
    li.append(a,exercise);
    return li;
  }));
  $('companionCatalog').textContent='查看本组课程 ›';
  $('companionCatalog').href=drillCatalog(group);
  $('companionQuiz').href=drillQuiz(group);
}
function update(){
  showCaseReview();
  const [title,statement,sample]=problems[day], group=Math.floor(day/5);
  $('lesson').value=day;
  currentUnit=drill??courseUnits.find(([,ids])=>ids.includes(day));
  showSyntaxCompanions();
  const [label,ids]=currentUnit;
  const test=assessmentFor(day);
  const [goal,review]=moduleGuides[moduleId(test)];
  const chapter=day>capstoneId?chapterOf.get(day):null;
  $('unit').textContent=test[0]+' · 第 '+(ids.indexOf(day)+1)+' / '+ids.length+' 课';
  const stage=courseStages.find(s=>s.exam===test);
  $('unit').href='courses.html#stage-'+stage.number;
  $('moduleName').textContent=label;
  $('relatedLessons').querySelector('summary').textContent='本类课程 · '+ids.length;
  $('relatedList').replaceChildren(...ids.map(id=>{
    const li=document.createElement('li'), a=document.createElement('a');
    a.href=drill?drillLesson(drill,id,'studyTitle'):'?lesson='+id+'#studyTitle';
    a.textContent=syntaxTopics[id]?.[0]??problems[id][0];
    a.title=topicsFor(id).join(' · ');
    if(id===day)a.setAttribute('aria-current','page');
    li.append(a);
    return li;
  }));
  $('moduleGoal').textContent=goal;
  $('moduleTest').textContent='阶段综合测试 →';
  $('moduleTest').href='quiz.html?exam='+moduleId(test)+'&from='+day;
  if(drill){
    $('unit').href=drillCatalog(drill);
    const section=drillInfo.get(drill).section;
    $('unit').textContent=section.name+' · 第 '+(ids.indexOf(day)+1)+' / '+ids.length+' 课';
    $('moduleGoal').textContent=section.goal;
    $('moduleTest').textContent=drillName+'自测 →';
    $('moduleTest').href=drillQuiz(drill);
    $('drillTitle').textContent=label+' · 第 '+(ids.indexOf(day)+1)+' / '+ids.length+' 题';
    $('drillNumbers').replaceChildren(...ids.map((id,index)=>{
      const a=document.createElement('a');
      a.href=drillLesson(drill,id);
      a.textContent=index+1;
      a.title=problems[id][0];
      a.setAttribute('aria-label','第 '+(index+1)+' 题 · '+a.title);
      if(id===day)a.setAttribute('aria-current','step');
      return a;
    }));
  }
  $('reviewPrompt').textContent=chapter?(chapter.rows[2]??chapter.rows[1])[0]:review;
  const url=new URL(location.href);
  if(url.searchParams.get('lesson')!==String(day)){
    url.searchParams.delete('rule');
    if(!url.searchParams.has('round'))url.searchParams.delete('retry');
  }
  url.searchParams.set('lesson',day);
  history.replaceState(null,'',url);
  document.title=title+' · C++ 训练站';
  updateNext();
  const topicQuiz=topicSets.get(day);
  $('lessonQuiz').hidden=false;
  $('lessonQuiz').textContent=topicQuiz?'本课自测 · '+topicQuiz.items.length+' 道选择题':'阶段综合测试';
  $('lessonQuiz').href=topicQuiz?'quiz.html?lesson='+day:$('moduleTest').href;
  if(drill){
    $('lessonQuiz').href=drillQuiz(drill)+'#lesson-'+day;
    $('lessonQuiz').textContent='本课自测 · 2 道选择题';
  }
  $('title').textContent=title;
  const topic=syntaxTopics[day];
  $('studyTitle').textContent=topic?.[0]??title;
  $('filmCue').hidden=!topic;
  $('filmCue').textContent=topic?.[1]??'';
  $('practiceHeading').textContent=topic?'对应练习 · '+title:'对应练习';
  $('practiceBrief').textContent=statement;
  revealStudyCards();
  renderSyntax(day,url.searchParams.get("rule"));
  const lab=engineeringLabs[day-engineeringStart]??nativeChapters.get(day);
  $('nativeLab').hidden=!lab;
  $('nativeLab').querySelector('summary').textContent=nativeChapters.has(day)?'本地实验 · 完整示例与编译命令':'本地工具与 API 实验';
  $('nativeLab').open=Boolean(lab)&&!nativeChapters.has(day);
  $('nativeFiles').replaceChildren();
  $('nativeFiles').nextElementSibling.hidden=nativeChapters.has(day);
  if(lab){
    $('nativeIntro').textContent=lab.native;
    for(const [name,code] of lab.files){
      const label=document.createElement('h4'),block=document.createElement('pre');
      label.textContent=name;block.textContent=code;
      $('nativeFiles').append(label,block);
    }
  }
  setLessonText($('concept'),lessons[day][0]);
  setLessonText($('walkthrough'),day>=platformStart?solutions[day].trace.join(' '):lessons[day][1]);
  showPractice(false);
  setOwnershipLesson(day);
  selectFilm(day);
  // Keep the animation deep link immediately before the active figure in both lesson layouts.
  const animation=$('ownership').hidden?$('lessonFilm'):$('ownershipTitle').closest('figure');
  animation.before($('visualStart'));
  loadAnimationReview(url,animation);
  setLessonText($('reason'),demos[day].reason||'');
  $('reasonCard').hidden=!demos[day].reason;
  setLessonText($('pitfall'),demos[day].pitfall||'');
  $('pitfallCard').hidden=!demos[day].pitfall;
  $('traceReading').open=false;
  $('concurrencyNote').hidden=!(day>=126&&day<=136||day>=48&&day<=55||day===68);
  const standard=localStorage.getItem('standard-'+day)??(day>=160&&day<168||day>=250&&day<=263||day>=313&&day<=319?'20':'23');
  $('demoStandard').value=$('practiceStandard').value=standard;
  const iface=nativeChapters.get(day)?.interfaceCode;
  $('moduleEditor').hidden=$('practiceModule').hidden=!iface;
  $('moduleEditor').open=Boolean(iface);
  $('practiceInterface').textContent=iface??'';
  $('moduleCode').value=iface?(localStorage.getItem(moduleStorageKey())??iface):'';
  const oldCode=day>=160&&day<=168?localStorage.getItem('demo'+day):null;
  $('previousDemo').hidden=!oldCode;
  $('previousDemo').open=false;
  $('previousCode').textContent=oldCode??'';
  const guides={
    146:'当前 WebAssembly 运行库未启用异常。网页仅验证余额变化，真实 throw 与 catch 请用本地实验。',
    164:'网页以单线程运行 promise、future 和延迟任务。创建线程和阻塞唤醒请用本地实验。',
    165:'网页直接运行信号量、锁存器、屏障与停止令牌。多线程 jthread 版本见本地实验。',
    167:'运行时先构建下方 fare.cppm，再编译 main.cpp 并链接。可修改接口中的加价金额，练习判题使用原始接口。',
    183:'网页直接运行 transform_reduce，带 par 策略的版本见上方本地实验。',
    184:'网页验证核心计价函数。展开本地实验可运行 JSON、日志、单元测试和事件循环。',
    168:'选择 C++23 后直接运行 expected、显式对象参数、mdspan 和 print。'
  };
  setLessonText($('demoGuide'),guides[day]??(syntaxSteps.has(day)&&!chapter?.edit?'对照刚才的推演，观察原例的输出。':demos[day].guide));
  $('demoExpected').textContent=demos[day].expected;
  $('demoExpected').parentElement.open=false;
  $('demoOutput').textContent='就绪';
  $('demoInput').value=localStorage.getItem('demoInput'+day)??'';
  demoEditor?.setValue(currentDemo());
  const v=day-originalCount;
  const external=platformLessons[day-platformStart];
  const lifetime=lifetimeCourse[day-lifetimeStart];
  updateTicketDirectory(day);
  $('threadNative').hidden=!lifetime?.native;
  $('threadNative').open=false;
  $('threadSource').textContent=lifetime?.native || '';
  $('threadExpected').textContent=lifetime?.nativeExpected || '';
  for(const anchor of [$('originLink'),$('studyOrigin')]){
    anchor.hidden=!external && day!==capstoneId;
    if(day===capstoneId){
      anchor.href='projects/map_target_nav/index.html';
      anchor.textContent='打开导航仿真实验 ↗';
    }
    if(external){
      anchor.href=external.url;
      anchor.textContent=lab?'阅读官方文档 ↗':'查看平台原题 ↗';
    }
  }
  $('topic').textContent=day>capstoneId?test[0]:day===capstoneId?'综合 · 导航任务':lifetime?.native?'多线程 · '+lifetime.topic:lifetime?'C++ 语法主线 · '+lifetime.topic:external ? external.source+' / '+external.id+' · '+external.topic : v>=0?'卷一 / '+volumeNumber(v)+' · '+volume[v][1]:groups[group]+' · 原题单 '+(day+1);
  if(drill)$('topic').textContent=drillName+' · '+label+(external?' · '+external.source+' '+external.id:'');
  $('statement').textContent=statement;
  for(const panel of $('exercise').querySelectorAll('details')) panel.open=false;
  setLessonText($('hint'),demos[day].hint);
  setLessonText($('hintDetail'),syntaxSteps.get(day)?.lesson??lessons[day][0]);
  const solution=solutions[day];
  setLessonText($('solutionMethod'),solution.method);
  $('traceSteps').replaceChildren(...solution.trace.map(step=>{
    const item=document.createElement('li');
    setLessonText(item,step);
    return item;
  }));
  $('timeCost').textContent=solution.time;
  $('spaceCost').textContent=solution.space;
  $('solutionCode').textContent=solution.code;
  const [input,expected]=sample.split('|');
  $('traceInput').textContent=input||'（空行）';
  $('traceOutput').textContent=expected;
  $('example').textContent=input||'（空行）';$('expected').textContent=expected;
  $('stdin').value=localStorage.getItem(inputKey())??input;$('note').value=localStorage['note'+day]||'';
  $('reading').textContent=lifetime?'沿 Ticket 主线复盘。在每个作用域边界标出仍存活的持有人、票面对象和可以安全读取的引用。':lab?'先运行网页中的标准 C++ 练习，再用本地实验观察真实 API 的输入与输出。':external?'先推演样例，再实现并提交；对照平台原题复盘输入输出与边界条件。':v>=0?'对照《卷一》第二章'+volumeNumber(v)+'。先预测样例，再实现并提交；将原题中的解释、编译诊断或线程实验记录在下方。':'阅读《C++20实践入门》第 '+pages[group]+' 页起的相关内容 8 分钟，编程 27 分钟，复盘 10 分钟。';
  if(day>capstoneId)$('reading').textContent=chapterOf.get(day).rows[0][4];
  if(day===capstoneId)$('reading').textContent=moduleGuides[day][0];
  if(lifetime?.native)$('reading').textContent='记录每个线程读写的共享状态、持有的锁和退出条件。对照本地实验，区分调度顺序可能改变的输出与每次都应满足的条件。';
  if(ownershipLessons[day]){
    const [intro,volumeOne]=ownershipLessons[day].books;
    $('reading').textContent='复盘时对照《C++20实践入门》'+intro[0]+'，以及《卷一》'+volumeOne[0]+'。标出哪一行改变了所有权，哪一行触发了析构。';
  }
  showProgress();
  if(editor) editor.setValue(practiceCode());
}
let caseCards=[];
function setCaseStatus(card,state,label){
  card.dataset.state=state;
  card.querySelector('.case-status').textContent=label;
}
function prepareResults(tests){
  $('judgeResults').hidden=!tests;
  caseCards=(tests??[]).map((test,i)=>{
    const card=document.createElement('article'),heading=document.createElement('h3'),status=document.createElement('span');
    heading.textContent='测试用例 '+((test.index??i)+1);
    status.className='case-status';
    heading.append(status);card.append(heading);
    setCaseStatus(card,'waiting','等待运行');
    return card;
  });
  $('caseList').replaceChildren(...caseCards);
  $('judgeSummary').textContent=tests?'正在判题，共 '+tests.length+' 个用例。':'';
}
function showCaseResult(test,{i,correct,actual}){
  const card=caseCards[i];
  setCaseStatus(card,correct?'pass':'wrong',correct?'通过':'答案错误');
  if(correct)return;
  const details=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent='对比输入与输出';details.append(summary);
  for(const [label,value] of [['输入',test.input],['预期输出',test.expected],['实际输出',actual]]){
    const title=document.createElement('h4'),code=document.createElement('pre');
    title.textContent=label;code.textContent=value===''?'（空）':value;
    details.append(title,code);
  }
  const back=document.createElement('button');
  back.type='button';back.textContent='返回修改';back.onclick=focusPracticeEditor;
  details.append(back);card.append(details);
}
function focusPracticeEditor(){
  $('editor').scrollIntoView({block:'center'});
  editor?.focus();
}
$('editAgain').onclick=focusPracticeEditor;
let pendingAttempt=null;
function finish(text,interrupted='已中止'){
  if(pendingAttempt){
    const {id,original,entry}=pendingAttempt;
    pendingAttempt=null;
    if(!entry.status){
      entry.status=interrupted;
      if(interrupted!=='已中止')entry.message=text;
    }
    try{appendAttempt(id,original,entry);}
    catch{text+='\n此次重跑历史保存失败，请检查浏览器的存储空间。';}
  }
  if(worker && caseCards.length){
    for(const card of caseCards){
      if(card.dataset.state==='running')setCaseStatus(card,'stopped',interrupted);
      else if(card.dataset.state==='waiting')setCaseStatus(card,'skipped','未运行');
    }
    $('judgeSummary').textContent=text.split('\n')[0];
  }
  worker?.terminate();worker=null;clearTimeout(timer);
  $(outputPanel).textContent=text;
  $('stop').hidden=$('demoStop').hidden=true;
  $('demoRun').disabled=!demoEditor;
  $('rerunCase').disabled=$('run').disabled=$('submit').disabled=!editor;
}
function execute(judge, demo=false, single=false){
  if(!editor||worker)return;
  outputPanel=demo?'demoOutput':'terminal';
  $('demoRun').disabled=true;
  $('rerunCase').disabled=$('run').disabled=$('submit').disabled=true;$(demo?'demoStop':'stop').hidden=false;
  const standard=$(demo?'demoStandard':'practiceStandard').value;
  $(outputPanel).textContent='Clang 22 · C++'+standard+' · 浏览器内编译中，首次加载约 28 MB…';
  const code=(demo?demoEditor:editor).getValue();
  const tests=single?[retryCase]:judge?problems[day].slice(2).map((pair,index)=>{const [input,expected]=pair.split('|');return {input,expected,index}}):[{input:demo?$('demoInput').value:$('stdin').value}];
  prepareResults(judge?tests:null);
  const currentWorker=new Worker('runner.js?v=22.1.8');
  if(single)pendingAttempt={id:caseId(day,retryCase.index),original:retryCase.code,entry:{code,time:Date.now(),actual:null}};
  let saveError=false;
  function verdict(i,correct,actual,label){
    const test=tests[i],snapshot={lesson:day,title:problems[day][0],index:test.index,input:test.input,expected:test.expected,actual,code,label};
    if(single)Object.assign(pendingAttempt.entry,{status:label??(correct?'通过':'答案错误'),actual});
    try{
      saveCaseVerdict(snapshot,correct,single || retryCase?.index===test.index);
      if(single){
        const round=readReviewRound(),id=caseId(day,test.index);
        if(round && params.get('round')===round.token && round.ids[round.index]===id && !Object.hasOwn(round.answers,id)){
          round.answers[id]=correct?0:1;
          sessionStorage.setItem(reviewRoundKey,JSON.stringify(round));
          showCaseReview();
        }
      }
    }catch{saveError=true;}
    showCaseResult(test,{i,correct,actual:actual??'（未取得输出）'});
    if(label)setCaseStatus(caseCards[i],'wrong',label);
    if(!correct){
      const note=document.createElement('a');
      note.href='mistakes.html';note.textContent=saveError?'保存错例失败，请检查浏览器存储':'已记入错题本';
      caseCards[i].append(note);
    }
  }
  worker=currentWorker;timer=setTimeout(()=>finish('加载或编译超时，请重试','加载或编译超时'),120000);
  worker.onerror=e=>{if(worker===currentWorker)finish('工作线程错误：'+e.message,'运行异常');};
  worker.onmessage=({data})=>{
    if(worker!==currentWorker)return;
    if(data.done){
      if(judge && data.failedIndex!==undefined)verdict(data.failedIndex,false,data.actual,'运行失败');
      if(single && data.passed===undefined){
        pendingAttempt.entry.message=data.text;
        pendingAttempt.entry.status=data.failedIndex===undefined?'编译失败':'运行失败';
      }
      const edit=demo&&syntaxSteps.get(day);
      if(edit && data.success && code.trim()!==demos[day].code.trim()){
        const matches=data.text.trim().split(/\s+/).join(' ')===edit.output;
        data.text+=matches?'\n\n改写后的输出符合预期。'+edit.why:
          '\n\n本课改写目标的预期输出为 '+edit.output+'。'+edit.why;
      }
      if(data.passed && !single){localStorage['passed'+day]='1';showProgress()}
      finish((single && data.passed?'此用例已通过，可以提交整题。':data.text)+(saveError?'\n错例保存失败，请检查浏览器存储。':''),'运行失败');
    }else if(data.phase==='result'){
      clearTimeout(timer);
      verdict(data.i,data.correct,data.actual);
    }else{
      clearTimeout(timer);
      if(judge)setCaseStatus(caseCards[data.i],'running','运行中');
      $(outputPanel).textContent='正在运行用例 '+(data.i+1);
      timer=setTimeout(()=>{if(judge)verdict(data.i,false,null,'超时');finish('运行超过 5 秒','超时');},5000);
    }
  };
  const interfaceCode=nativeChapters.get(day)?.interfaceCode?(demo?$('moduleCode').value:$('practiceInterface').textContent):null;
  worker.postMessage({code,tests,standard,interfaceCode,captureOutput:single});
}
$('lesson').onchange=e=>{finish('就绪');prepareResults(null);$('terminal').textContent='就绪';day=Number(e.target.value);
  const url=new URL(location.href);
  retryCase=null;url.searchParams.delete('case');url.searchParams.delete('round');url.searchParams.delete('retry');
  url.hash='studyTitle';
  history.replaceState(null,'',url);
  rememberLesson();
  update();
};
function inputKey(){return retryCase?'stdin-'+caseId(day,retryCase.index):'stdin'+day;}
$('stdin').oninput=e=>localStorage.setItem(inputKey(),e.target.value);
$('restoreInput').onclick=()=>{
  localStorage.removeItem(inputKey());
  $('stdin').value=problems[day][2].split('|')[0];
  $('stdin').focus();
};
for(const el of [$('demoStandard'),$('practiceStandard')])el.onchange=()=>{
  $('demoStandard').value=$('practiceStandard').value=el.value;
  localStorage.setItem('standard-'+day,el.value);
};
$('moduleCode').oninput=e=>localStorage.setItem(moduleStorageKey(),e.target.value);
$('demoInput').oninput=e=>localStorage.setItem('demoInput'+day,e.target.value);
$('demoRun').onclick=()=>execute(false,true);
$('demoStop').onclick=()=>finish('已停止');
$('demoReset').onclick=()=>{
  if(worker) finish('已停止');
  if(nativeChapters.get(day)?.interfaceCode){
    $('moduleCode').value=$('practiceInterface').textContent;
    localStorage.removeItem(moduleStorageKey());
  }
  demoEditor?.setValue(demos[day].code);
  $('demoInput').value='';
  localStorage.removeItem('demoInput'+day);
  $('demoOutput').textContent='已还原，可以重新运行。';
};
$('note').oninput=e=>localStorage['note'+day]=e.target.value;
$('rerunCase').onclick=()=>execute(true,false,true);
$('run').onclick=()=>execute(false);$('submit').onclick=()=>execute(true);$('stop').onclick=()=>finish('已停止');
window.addEventListener('pageshow',event=>{
  if(!event.persisted)return;
  if(new URLSearchParams(location.search).has('round'))update();
  else {showProgress();refreshSyntaxLinks();}
});
update();
if(retryCase)showPractice(true);
else if(location.hash==='#exercise')enterPractice();
else if(location.hash==='#workspace'){
  showPractice(true);
  requestAnimationFrame(()=>$('workspace').scrollIntoView());
}
rememberLesson();
require.config({paths:{vs:new URL('vendor/vs',location.href).href}});
require(['vs/editor/editor.main'],()=>{
  editor=monaco.editor.create($('editor'),{value:practiceCode(),language:'cpp',theme:'vs-dark',automaticLayout:true,minimap:{enabled:false},fontSize:16,wordWrap:'on',ariaLabel:'C++ 练习代码编辑器',scrollBeyondLastLine:false});
  demoEditor=monaco.editor.create($('demoEditor'),{
    value:currentDemo(),
    language:'cpp',theme:'vs-dark',automaticLayout:true,minimap:{enabled:false},
    fontSize:15,scrollBeyondLastLine:false,ariaLabel:'可编辑的 C++ 学习示例'
  });
  $('rerunCase').disabled=$('run').disabled=$('submit').disabled=$('demoRun').disabled=false;
  if(retryCase)requestAnimationFrame(focusPracticeEditor);
  const keys=$('cppKeys');
  for(const symbol of ['{','}','(',')','[',']',';','#']){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=symbol;
    button.onpointerdown=e=>e.preventDefault();
    button.onclick=()=>{
      editor.focus();
      editor.trigger('cppKeys','type',{text:symbol});
    };
    keys.append(button);
  }
  keys.hidden=false;
  demoEditor.onDidChangeModelContent(()=>localStorage.setItem(demoKey(),demoEditor.getValue()));
  demoEditor.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyCode.Enter,()=>execute(false,true));
  editor.onDidChangeModelContent(()=>localStorage.setItem(draftKey(),editor.getValue()));
  editor.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyCode.Enter,()=>execute(false));
});
