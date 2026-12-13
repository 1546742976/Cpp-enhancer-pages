const $=id=>document.getElementById(id);
function setLessonText(element,value){
  // Lessons are plain text. Mark explicit code spans and qualified C++ names
  // without interpreting input, code examples or comparison operators as HTML.
  const parts=value.split(/(`[^`\n]+`|\b(?:std|views|ranges)::\w+(?:::\w+)*\b)/g);
  element.replaceChildren(...parts.map((part,index)=>{
    if(index%2===0)return document.createTextNode(part);
    const code=document.createElement('code');
    code.textContent=part.startsWith('`')?part.slice(1,-1):part;
    return code;
  }));
}
const pages=[164,205,619,641,171,619];
const starter='#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}\n';
let day;
let currentUnit;
const compilerLoader=createCompilerLoader(new URL('.',document.currentScript.src));
let editor, demoEditor, activeRun;
let outputPanel = "terminal";
function volumeNumber(i){
  return i<27?'随堂 2.'+(i+1):'章末 '+(i-26);
}
function showProgress(){
  const passed=problems.filter((_,i)=>localStorage['passed'+i]==='1').length;
  $('progress').textContent=passed+' / '+problems.length+' 已通过';
  const ids=currentUnit[1];
  const complete=ids.filter(id=>localStorage['passed'+id]==='1').length;
  $('moduleProgress').textContent='编程练习 · 已通过 '+complete+' / '+ids.length;
  [...$('relatedList').children].forEach((item,i)=>{
    item.classList.toggle('passed',lessonPassed(ids[i]));
  });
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
const candidateUnit=drillUnit(params.get('module'),requested);
const drill=candidateUnit&&candidateUnit[1].some(id=>String(id)===requested)?candidateUnit:null;
const drillName=drill?drillLabel(drill):'模块';
if(drill){
  $('drillBar').hidden=false;
  $('drillBack').textContent='← 返回'+drillName+'列表';
  $('drillTest').textContent=drillName+'自测';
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
const starterFiles={
  320:`#include <iostream>

int main() {
    int x{};
    std::cin >> x; // 已为你读入票号。请在下一行输出 Ticket、空格和 x。

}
`,
  321:`#include <iostream>

int main() {
    int x{}; // 先读入张数，再计算总价并输出

}
`,
  322:`#include <iostream>

int main() {
    int x{};
    std::cin >> x;
    int left = 5;
    // 比较申请张数和库存，选择正确的输出

}
`
};
function practiceCode(){return localStorage.getItem(draftKey())??retryCase?.code??starterFiles[day]??starter;}
let sampleIndex=0;
function selectSample(index){
  sampleIndex=index;
  const [input,expected]=problems[day][2+index].split('|');
  $('example').textContent=input||'（空行）';
  $('expected').textContent=expected;
  $('loadedSample').textContent='';
  for(const option of $('sampleChoice').children){
    option.setAttribute('aria-pressed',String(Number(option.dataset.example)===index));
  }
}
for(const choice of $('sampleChoice').children)choice.onclick=()=>selectSample(Number(choice.dataset.example));
$('useSample').onclick=()=>{
  $('stdin').value=problems[day][2+sampleIndex].split('|')[0];
  $('stdin').dispatchEvent(new Event('input'));
  $('loadedSample').textContent='已填入样例 '+(sampleIndex+1);
  $('stdin').focus();
};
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
  if(drill || retryCase || query.has('retry') || query.has('round') || query.has('review'))return;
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
$('prevLesson').onclick=()=>{
  if(menu.selectedIndex<=0)return;
  menu.selectedIndex--;
  menu.dispatchEvent(new Event('change'));
  window.scrollTo(0,0);
};
function updateNext(){
  if(drill){
    $('nextLesson').textContent=nextLesson()?($('exercise').hidden?'下一课 →':'下一题 →'):'返回'+drillName+'列表 →';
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
    const practicing=!$('exercise').hidden;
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
function showPractice(active){
  if(active) pauseFilm();
  $('workbench').classList.toggle('practicing',active);
  $('moduleOverview').hidden=active;
  $('prevLesson').hidden=active||menu.selectedIndex===0;
  $('study').hidden=active;
  $('workspace').hidden=!active;
  $('exercise').hidden=!active;
  $('review').hidden=!active;
  if(!active&&!$('syntaxCompanions').hidden)refreshSyntaxLinks();
  if(activeRun) finish('已停止');
  if(drill)updateNext();
  if(active) requestAnimationFrame(()=>editor?.layout());
}
function enterPractice(){
  setLessonSection('#exercise');
  showPractice(true);
  window.scrollTo(0,0);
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
  replayFilmStep(true);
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
  $('syntaxSource').hidden=!step&&!fallback;
  // Chapter traces describe a particular example, not a general rule.
  const note=id<=capstoneId?(step?.lesson??fallback?.[3]??''):'';
  setLessonText($('ruleNote'),note);
  const sources=$('ruleCitations');
  sources.hidden=!focus.length&&!extra.length;
  sources.open=Boolean(requested&&[...focus,...extra].some(row=>row[0]===requested));
  sources.querySelector('summary').textContent='相关编程规范 · C++ Core Guidelines';
  $('ruleNote').hidden=!$('ruleNote').textContent;
  $('codeCompare').hidden=$('editTask').hidden=!step;
  $('editStatus').textContent='';
  if(step){
    $('wrongCode').textContent=step.bad;
    $('rightCode').textContent=step.good;
    $('editFrom').textContent=step.from.replaceAll('\n    ','\n');
    $('editTo').textContent=step.to.replaceAll('\n    ','\n');
  }
  function ruleRow([ref,anchor,text,state]){
    const row=document.createElement('div'),link=document.createElement('a');
    link.textContent=ref+' ↗';
    link.href='https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#'+anchor;
    link.target='_blank';
    link.rel='noopener';
    link.title='C++ Core Guidelines · 查看原文';
    if(requested===ref)row.id='ruleFocus';
    const box=document.createElement('input'),body=document.createElement('span');
    const key=guidelineReadKey(ref,anchor);
    box.type='checkbox';
    box.checked=localStorage.getItem(key)==='1';
    box.title='标记已读';
    box.setAttribute('aria-label','已读 '+ref);
    box.dataset.ruleKey=key;
    box.onchange=()=>{
      if(box.checked)localStorage.setItem(key,'1');
      else localStorage.removeItem(key);
    };
    body.append(link,(state?'〔'+state+'〕':'')+text);
    row.append(box,body);
    return row;
  }
  $('ruleRefs').replaceChildren(...focus.map(ruleRow));
  $('ruleRows').replaceChildren(...extra.map(ruleRow));
  $('ruleMore').hidden=!extra.length;
  $('ruleMore').open=!focus.length||extra.some(([ref])=>ref===requested);
  $('ruleMore').querySelector('summary').textContent='更多规范与术语 · '+extra.length;
}
function refreshRuleStatus(){
  for(const box of document.querySelectorAll('#ruleCitations [data-rule-key]')){
    box.checked=localStorage.getItem(box.dataset.ruleKey)==='1';
  }
}
window.addEventListener('pageshow',event=>{if(event.persisted)refreshRuleStatus();});
window.addEventListener('storage',event=>{
  if(!event.key||event.key.startsWith('cpp-guide-read:'))refreshRuleStatus();
});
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
  livePlayer.clear();
  clearCompilerHelp(true);
  clearCompilerHelp(false);
  showCaseReview();
  const [title,statement,sample]=problems[day], group=Math.floor(day/5);
  $('lesson').value=day;
  currentUnit=drill??courseUnits.find(([,ids])=>ids.includes(day));
  showSyntaxCompanions();
  const [label,ids]=currentUnit;
  const test=assessmentFor(day);
  const [goal,review,explanation]=moduleCheck(currentUnit);
  $('quickCheck').open=$('quickCheck').querySelector('details').open=false;
  setLessonText($('checkQuestion'),review);
  setLessonText($('checkExplanation'),explanation);
  const chapter=day>capstoneId?chapterOf.get(day):null;
  $('unit').textContent='‹ '+test[0];
  $('unit').href='courses.html#module-'+drillKey(currentUnit);
  $('moduleName').textContent=label;
  $('relatedLessons').querySelector('summary').textContent='本模块课程 · '+ids.length;
  $('relatedList').replaceChildren(...ids.map(id=>{
    const li=document.createElement('li'), a=document.createElement('a');
    a.href=drill?drillLesson(drill,id,'studyTitle'):'?lesson='+id+'#studyTitle';
    a.textContent=courseName(id);
    a.title=topicsFor(id).join(' · ');
    if(id===day)a.setAttribute('aria-current','page');
    a.dataset.order=String(ids.indexOf(id)+1).padStart(2,'0');
    li.append(a);
    return li;
  }));
  $('moduleGoal').textContent=goal;
  const highlighted=$('relatedList').querySelector('[aria-current]');
  requestAnimationFrame(()=>{
    if(!highlighted?.isConnected)return;
    const list=$('relatedList');
    list.scrollTop=Math.max(0,highlighted.offsetTop-list.clientHeight/2);
  });
  $('moduleTest').textContent='阶段综合测试 ›';
  $('moduleTest').href='quiz.html?exam='+moduleId(test)+'&from='+day;
  if(drill){
    $('unit').href=drillCatalog(drill);
    const section=drillInfo.get(drill).section;
    $('unit').textContent=section.name;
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
  $('reviewPrompt').textContent='复习时想一想，'+review;
  const url=new URL(location.href);
  if(url.searchParams.get('lesson')!==String(day)){
    url.searchParams.delete('rule');
    if(!url.searchParams.has('round'))url.searchParams.delete('retry');
  }
  url.searchParams.set('lesson',day);
  history.replaceState(null,'',url);
  document.title=courseName(day)+' · C++ 训练站';
  updateNext();
  const topicQuiz=topicSets.get(day);
  $('lessonQuiz').hidden=false;
  $('lessonQuiz').textContent=topicQuiz?'本课自测 · '+topicQuiz.items.length+' 道选择题':'阶段综合测试';
  $('lessonQuiz').href=topicQuiz?topicQuizLink(day,drill):$('moduleTest').href;
  $('title').textContent=title;
  const topic=syntaxTopics[day];
  $('studyTitle').textContent=topic?.[0]??title;
  $('lineInfo').hidden=true;
  $('filmCue').hidden=!topic||Boolean(ownershipLessons[day]);
  $('filmCue').textContent=chapter?'点击播放。遇到预测题时，选出答案再看变化。':topic?.[1]??'';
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
  animation.before($('filmHeading'),$('filmCue'));
  loadAnimationReview(url,animation);
  setLessonText($('reason'),demos[day].reason||'');
  $('reasonCard').hidden=!demos[day].reason;
  setLessonText($('pitfall'),demos[day].pitfall||'');
  $('pitfallCard').hidden=!demos[day].pitfall;
  $('traceReading').open=false;
  $('concurrencyNote').hidden=!(day>=126&&day<=136||day>=48&&day<=55||[68,343,344].includes(day));
  const standard=localStorage.getItem('standard-'+day)??defaultCppStandard(day);
  setCppStandard(standard);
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
  setLessonText($('demoGuide'),[demos[day].guide,guides[day]].filter(Boolean).join('\n'));
  $('demoExpected').textContent=demos[day].expected;
  $('demoExpected').parentElement.open=false;
  $('demoOutput').textContent='就绪';
  $('demoInput').value=localStorage.getItem('demoInput'+day)??'';
  demoEditor?.setValue(currentDemo());
  refreshEditTask();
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
  const labInfo=ticketLabs.get(day);
  let context=label;
  if(drill)context=drillName+' · '+label+(external?' · '+external.source+' '+external.id:'');
  else if(labInfo?.milestone!=null)context='Ticket · '+labInfo.part+' / '+label;
  else if(day===capstoneId)context='综合项目 · 地图导航';
  else if(lifetime)context=label+' · '+lifetime.topic;
  else if(external)context=external.source+' / '+external.id+' · '+external.topic;
  else if(volume[v])context='卷一 / '+volumeNumber(v)+' · '+volume[v][1];
  $('topic').textContent=context+'  /  第 '+(ids.indexOf(day)+1)+' 课';
  $('statement').textContent=statement;
  for(const panel of $('exercise').querySelectorAll('details')) panel.open=false;
  setLessonText($('hint'),demos[day].hint);
  setLessonText($('hintDetail'),lessons[day][0]);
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
  // Reserve at least one unseen judge case, even for binary-choice exercises.
  $('sampleChoice').hidden=problems[day].length<5;
  $('solutionTrace').textContent=$('sampleChoice').hidden?'样例推演':'样例 1 推演';
  selectSample(0);
  $('stdin').value=localStorage.getItem(inputKey())??input;$('note').value=localStorage['note'+day]||'';
  $('reading').textContent=lifetime?'沿 Ticket 主线复盘。在每个作用域边界标出仍存活的持有人、票面对象和可以安全读取的引用。':lab?'先运行网页中的标准 C++ 练习，再用本地实验观察真实 API 的输入与输出。':external?'先手算样例，再提交程序。和平台原题对照，检查输入格式和边界条件。':v>=0?'对照《卷一》第二章'+volumeNumber(v)+'。把你对样例的预测和运行结果写进笔记，记录产生差异的那一步。':'阅读《C++20实践入门》第 '+pages[group]+' 页的相关内容。尝试找一个能检验边界处理的输入。';
  if(day>capstoneId)$('reading').textContent=labInfo?.goal??goal;
  $('studyNote').value=$('note').value;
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
  $('afterJudge').hidden=true;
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
function sourceSnapshot(demo){
  const interfaceCode=nativeChapters.get(day)?.interfaceCode?
    (demo?$('moduleCode').value:$('practiceInterface').textContent):null;
  return {demo,code:(demo?demoEditor:editor).getValue(),interfaceCode,
    standard:$(demo?'demoStandard':'practiceStandard').value,
    input:$(demo?'demoInput':'stdin').value};
}
const livePlayer=createLiveReplay($,sourceSnapshot,(demo,frame)=>{
  if(frame?.unit==='fare.cppm'){
    const field=$('moduleCode');
    $('moduleEditor').open=true;
    field.scrollIntoView({block:'center'});
    field.focus();
    const start=field.value.split('\n').slice(0,frame.line-1).reduce((n,line)=>n+line.length+1,0);
    field.setSelectionRange(start,start+field.value.slice(start).split('\n')[0].length);
    return;
  }
  const instance=demo?demoEditor:editor;
  $(demo?'demoEditor':'editor').scrollIntoView({block:'center'});
  if(frame){
    instance.setPosition({lineNumber:frame.line,column:frame.column});
    instance.revealLineInCenter(frame.line);
  }
  instance.focus();
});
function syncTraceButtons(){
  const busy=!!activeRun;
  $('demoTrace').disabled=$('liveFromFilm').disabled=busy||!demoEditor;
  $('practiceTrace').disabled=busy||!editor;
  $('demoReplay').disabled=$('practiceReplay').disabled=busy;
}
function finish(text,interrupted='已中止'){
  const tracing=activeRun?.trace;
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
  if(activeRun && !tracing && caseCards.length){
    for(const card of caseCards){
      if(card.dataset.state==='running')setCaseStatus(card,'stopped',interrupted);
      else if(card.dataset.state==='waiting')setCaseStatus(card,'skipped','未运行');
    }
    $('judgeSummary').textContent=text.split('\n')[0];
  }
  if(activeRun){
    activeRun.controller.abort();
    activeRun.worker?.terminate();
    clearTimeout(activeRun.timer);
    activeRun.panel.hidden=true;
    activeRun=null;
  }
  if(retryCase&&!tracing)showCaseReview();
  syncTraceButtons();
  $(outputPanel).textContent=text;
  $('stop').hidden=$('demoStop').hidden=true;
  $('demoRun').disabled=!demoEditor;
  $('rerunCase').disabled=$('run').disabled=$('submit').disabled=!editor;
}
function showCompilerProgress(run,{label,loaded,total}){
  if(activeRun!==run)return;
  const panel=run.panel,bar=panel.querySelector('progress');
  const status=panel.querySelector('[role=status]');
  if(status.textContent!==label)status.textContent=label;
  if(bar.max!==total)bar.max=total;
  bar.value=loaded;
  const mb=n=>(n/1000000).toFixed(1);
  const size=panel.querySelector('.load-size');
  const text=Math.floor(100*loaded/total)+'% · '+mb(loaded)+' / '+mb(total)+' MB';
  if(size.textContent!==text)size.textContent=text;
  panel.hidden=false;
}
function showLoadError(demo,action){
  const panel=$(demo?'demoIssue':'practiceIssue');
  const button=document.createElement('button');
  button.type='button';
  button.textContent='重试加载并'+action.textContent;
  button.onclick=()=>action.click();
  panel.replaceChildren(button,'已完成的文件可以复用。请检查网络连接后重试。');
  panel.hidden=false;
}
async function execute(judge, demo=false, single=false, trace=false){
  if(!editor||activeRun)return;
  if(retryCase&&!trace)$('caseNext').hidden=true;
  clearCompilerHelp(demo);
  outputPanel=demo?'demoOutput':'terminal';
  const run={controller:new AbortController(),panel:$(demo?'demoLoad':'practiceLoad'),trace};
  activeRun=run;
  syncTraceButtons();
  $('demoRun').disabled=true;
  $('rerunCase').disabled=$('run').disabled=$('submit').disabled=true;$(demo?'demoStop':'stop').hidden=false;
  // Freeze the exact program and input before downloading any compiler files.
  const snapshot=sourceSnapshot(demo);
  const {standard,code,interfaceCode,input}=snapshot;
  const caption='Clang 22 · C++'+standard+(trace?' · 运行推演 · ':' · ');
  $(outputPanel).textContent=caption+'正在准备编译器…';
  const tests=single?[retryCase]:judge?problems[day].slice(2).map((pair,index)=>{const [input,expected]=pair.split('|');return {input,expected,index}}):[{input}];
  if(!trace)prepareResults(judge?tests:null);
  let compiler;
  try{
    compiler=await compilerLoader.prepare(run.controller.signal,progress=>showCompilerProgress(run,progress));
    if(activeRun!==run)return;
    run.worker=new Worker(compiler.workerURL);
  }catch(error){
    if(activeRun!==run)return;
    finish('编译器加载失败\n'+error.message,'加载失败');
    showLoadError(demo,$(trace?(demo?'demoTrace':'practiceTrace'):demo?'demoRun':single?'rerunCase':judge?'submit':'run'));
    return;
  }
  run.panel.hidden=true;
  $(outputPanel).textContent=caption+compiler.source+'，正在初始化…';
  const worker=run.worker;
  if(single)pendingAttempt={id:caseId(day,retryCase.index),original:retryCase.code,entry:{code,time:Date.now(),actual:null}};
  let saveError=false;
  function verdict(i,correct,actual,label){
    const test=tests[i],snapshot={lesson:day,title:problems[day][0],index:test.index,input:test.input,expected:test.expected,actual,code,label};
    if(single)Object.assign(pendingAttempt.entry,{status:label??(correct?'通过':'答案错误'),actual});
    try{
      saveCaseVerdict(snapshot,correct,single || retryCase?.index===test.index);
      // Submitting the entire exercise also evaluates the current review case.
      if(retryCase && test.index===retryCase.index){
        const round=readReviewRound(),id=caseId(day,test.index);
        if(round && params.get('round')===round.token && round.ids[round.index]===id && !Object.hasOwn(round.answers,id)){
          round.answers[id]=correct?0:1;
          sessionStorage.setItem(reviewRoundKey,JSON.stringify(round));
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
  // Download inactivity, compiler initialization, compiling and each test case
  // have separate deadlines. A slow connection cannot consume execution time.
  function deadline(ms,expire){
    clearTimeout(run.timer);
    run.timer=setTimeout(()=>{if(activeRun===run)expire();},ms);
  }
  deadline(120000,()=>finish('编译器初始化超时，请重新运行。','初始化超时'));
  worker.onerror=e=>{if(activeRun===run)finish('工作线程错误：'+e.message,'运行异常');};
  worker.onmessage=({data})=>{
    if(activeRun!==run)return;
    if(data.done){
      if(!data.success&&data.passed===undefined&&data.text.startsWith('编译失败\n')){
        showCompilerHelp(demo,data.text,code,interfaceCode);
      }
      if(judge && data.failedIndex!==undefined)verdict(data.failedIndex,false,data.actual,'运行失败');
      if(single && data.passed===undefined){
        pendingAttempt.entry.message=data.text;
        pendingAttempt.entry.status=data.failedIndex===undefined?'编译失败':'运行失败';
      }
      const edit=demo&&syntaxSteps.get(day);
      if(edit && data.success && code===revisedDemo(edit)){
        const matches=data.text.trim().split(/\s+/).join(' ')===edit.output;
        data.text+=matches?'\n\n改写后的输出符合预期。'+edit.why:
          '\n\n本课改写目标的预期输出为 '+edit.output+'。'+edit.why;
      }
      if(data.passed && !single && judge){
        localStorage['passed'+day]='1';
        showProgress();
        $('afterJudge').hidden=false;
        $('afterQuiz').href=$('lessonQuiz').href;
        $('afterNext').textContent=$('nextLesson').textContent;
        $('afterNext').disabled=$('nextLesson').disabled;
      }
      finish((single && data.passed?'此用例已通过，可以提交整题。':data.text)+(saveError?'\n错例保存失败，请检查浏览器存储。':''),'运行失败');
      const opened=trace&&data.trace&&livePlayer.ready({...snapshot,trace:data.trace});
      if(trace&&data.success&&!opened){
        $(outputPanel).textContent+='\n未取得可回放的执行步骤。请检查源码中是否有可执行的语句。';
      }
    }else if(data.phase==='compiling'){
      $(outputPanel).textContent=caption+compiler.source+'，正在编译…';
      deadline(120000,()=>finish('编译超时，请检查代码后重新运行。','编译超时'));
    }else if(data.phase==='result'){
      clearTimeout(run.timer);
      verdict(data.i,data.correct,data.actual);
    }else if(data.phase==='running'){
      if(judge)setCaseStatus(caseCards[data.i],'running','运行中');
      $(outputPanel).textContent=trace?'正在运行并记录变量与内存变化…':'正在运行用例 '+(data.i+1);
      deadline(5000,()=>{if(judge)verdict(data.i,false,null,'超时');finish('运行超过 5 秒','超时');});
    }
  };
  worker.postMessage({code,tests,standard,interfaceCode,captureOutput:single,trace,compiler:compiler.bundle});
}
$('lesson').onchange=e=>{finish('就绪');prepareResults(null);$('terminal').textContent='就绪';day=Number(e.target.value);
  const url=new URL(location.href);
  retryCase=null;url.searchParams.delete('case');url.searchParams.delete('round');url.searchParams.delete('retry');url.searchParams.delete('review');
  url.hash='studyTitle';
  history.replaceState(null,'',url);
  rememberLesson();
  update();
};
function inputKey(){return retryCase?'stdin-'+caseId(day,retryCase.index):'stdin'+day;}
$('stdin').oninput=e=>{
  localStorage.setItem(inputKey(),e.target.value);
  $('loadedSample').textContent='';
};
$('restoreInput').onclick=()=>{
  localStorage.removeItem(inputKey());
  selectSample(0);
  $('stdin').value=problems[day][2].split('|')[0];
  $('stdin').focus();
};
function defaultCppStandard(id){
  return id>=160&&id<168||id>=250&&id<=263||id>=313&&id<=319||id>=343&&id<=346?'20':'23';
}
function setCppStandard(value){
  for(const el of [$('demoStandard'),$('practiceStandard')]){
    el.value=value;
    for(const option of el.parentElement.querySelectorAll('button')){
      option.setAttribute('aria-pressed',String(value===option.dataset.standard));
    }
  }
}
for(const el of [$('demoStandard'),$('practiceStandard')]){
  const container=el.parentElement;
  const picker=document.createElement('div');
  picker.className='standard-picker';
  picker.setAttribute('role','group');
  picker.setAttribute('aria-label',el.getAttribute('aria-label'));
  for(const opt of el.options){
    const button=document.createElement('button');
    button.textContent=opt.textContent;
    button.dataset.standard=opt.value;
    button.type='button';
    button.onclick=()=>{
      el.value=opt.value;
      el.dispatchEvent(new Event('change'));
    };
    picker.append(button);
  }
  container.append(picker);
  el.hidden=true;
  el.onchange=()=>{
    setCppStandard(el.value);
    localStorage.setItem('standard-'+day,el.value);
  };
}
$('moduleCode').oninput=e=>{
  clearCompilerHelp(true);
  localStorage.setItem(moduleStorageKey(),e.target.value);
};
$('demoInput').oninput=e=>localStorage.setItem('demoInput'+day,e.target.value);
$('demoRun').onclick=()=>execute(false,true);
$('demoTrace').onclick=()=>execute(false,true,false,true);
$('practiceTrace').onclick=()=>execute(false,false,false,true);
$('liveFromFilm').onclick=()=>{
  if(filmTimer)pauseFilm(true);
  $('demoTrace').scrollIntoView({block:'center'});
  $('demoTrace').click();
};
$('demoStop').onclick=()=>finish('已停止');
function revisedDemo(edit){
  return demos[day].code.replace(edit.from,()=>edit.to);
}
function refreshEditTask(){
  const edit=syntaxSteps.get(day);
  if(!edit||!demoEditor)return;
  const code=demoEditor.getValue();
  const applied=code===revisedDemo(edit);
  $('applyEdit').textContent=applied?'撤销改写':'应用改写';
  $('editStatus').textContent=applied?'已应用。运行示例，核对输出和预测是否一致。':
    code===demos[day].code?'先预测输出会怎样变化，再运行改写后的示例。':'正在编辑自己的版本，应用改写不会覆盖你的代码。';
}
$('applyEdit').onclick=()=>{
  const edit=syntaxSteps.get(day);
  if(!demoEditor||!edit)return;
  const code=demoEditor.getValue();
  const original=demos[day].code;
  const applied=code===revisedDemo(edit);
  const status=$('editStatus');
  if(code!==original&&!applied){
    status.textContent='保留了你修改的代码。请手动改写，或还原示例后再试。';
    return;
  }
  const model=demoEditor.getModel();
  const offset=original.indexOf(edit.from);
  const begin=model.getPositionAt(offset);
  const end=model.getPositionAt(offset+(applied?edit.to:edit.from).length);
  demoEditor.pushUndoStop();
  demoEditor.executeEdits('lesson-task',[{range:new monaco.Range(begin.lineNumber,begin.column,end.lineNumber,end.column),text:applied?edit.from:edit.to}]);
  demoEditor.pushUndoStop();
  demoEditor.revealLineInCenterIfOutsideViewport(begin.lineNumber);
  demoEditor.setPosition(begin);
  demoEditor.focus();
  if(applied)status.textContent='已撤销改写，可以重新运行原示例。';
};
$('demoReset').onclick=()=>{
  if(activeRun) finish('已停止');
  if(nativeChapters.get(day)?.interfaceCode){
    $('moduleCode').value=$('practiceInterface').textContent;
    localStorage.removeItem(moduleStorageKey());
  }
  demoEditor?.setValue(demos[day].code);
  $('demoInput').value='';
  localStorage.removeItem('demoInput'+day);
  $('demoOutput').textContent='已还原，可以重新运行。';
  refreshEditTask();
};
$('afterNext').onclick=()=>$('nextLesson').click();
for(const area of [$('studyNote'),$('note')])area.oninput=e=>{
  localStorage['note'+day]=e.target.value;
  const other=area===$('studyNote')?$('note'):$('studyNote');
  other.value=e.target.value;
};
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
    fontSize:15,wordWrap:'on',scrollBeyondLastLine:false,ariaLabel:'可编辑的 C++ 学习示例'
  });
  // Preserve Monaco's fixed menu placement and keyboard handling. Only
  // watch for new menu hosts, never changes inside the code or text model.
  for(const instance of [editor,demoEditor]){
    const menus=new MutationObserver(records=>{
      for(const record of records)for(const node of record.addedNodes){
        const root=node.shadowRoot;
        if(node.classList?.contains('shadow-root-host')&&root&&!root.getElementById('editorMenuGlass')){
          root.append($('editorMenuGlass').cloneNode(true));
        }
      }
    });
    menus.observe(instance.getDomNode(),{childList:true});
    instance.onDidDispose(()=>menus.disconnect());
  }
  $('applyEdit').disabled=$('demoReset').disabled=false;
  $('rerunCase').disabled=$('run').disabled=$('submit').disabled=$('demoRun').disabled=false;
  syncTraceButtons();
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
  refreshEditTask();
  demoEditor.onDidChangeModelContent(()=>{
    clearCompilerHelp(true);
    refreshEditTask();
    const code=demoEditor.getValue();
    if(code===demos[day].code)localStorage.removeItem(demoKey());
    else localStorage.setItem(demoKey(),code);
  });
  demoEditor.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyCode.Enter,()=>execute(false,true));
  editor.onDidChangeModelContent(()=>{
    clearCompilerHelp(false);
    localStorage.setItem(draftKey(),editor.getValue());
  });
  editor.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyCode.Enter,()=>execute(false));
  editor.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyMod.Shift|monaco.KeyCode.Enter,()=>execute(true));
});
