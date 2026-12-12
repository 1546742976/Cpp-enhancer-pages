'use strict';
const el=id=>document.getElementById(id);
const sets=new Map();
for(const stage of courseStages){
  for(const [label,ids] of stage.units){
    for(const id of ids){
      const topic=topicSets.get(id);
      sets.set('lesson='+id,{...topic,lesson:id,group:stage.name,label,exam:false});
    }
  }
}
// Older exam bookmarks and saved answers keep their original question IDs.
const oldExam=legacyUnits.find(u=>String(moduleId(u))===new URLSearchParams(location.search).get('exam'));
for(const unit of oldExam?[oldExam,...assessmentUnits]:assessmentUnits){
  const [label,ids]=unit;
  const id=moduleId(unit);
  sets.set('exam='+id,{title:label+' · 综合测试',items:examSets.get(id),lesson:ids.at(-1),group:'阶段综合测试',label,exam:true});
}
sets.set('classic=1',{title:'经典理论自测',items:legacyQuestions,lesson:null,group:'拓展',label:'经典理论',exam:false});
const params=new URLSearchParams(location.search);
const drillLessonId=/^#lesson-(\d+)$/.exec(location.hash)?.[1];
const drill=drillUnit(params.get('module'),drillLessonId);
const drillName=drill?drillLabel(drill):'模块';
if(drill){
  for(const stage of catalogs[drillInfo.get(drill).mode]){
    for(const unit of stage.units){
      const [label,ids]=unit;
      sets.set('module='+drillKey(unit),{
        title:label,items:ids.flatMap(id=>topicSets.get(id).items),lesson:ids[0],
        group:stage.name,label,exam:false,unit
      });
    }
  }
}
const savedLesson=localStorage.getItem('lesson');
const savedUnit=assessmentFor(Number(savedLesson??-1));
const savedKey=sets.has('lesson='+savedLesson)?'lesson='+savedLesson:savedUnit?'exam='+moduleId(savedUnit):null;
const key=drill?'module='+drillKey(drill):[...sets.keys()].find(key=>{
  const [name,value]=key.split('=');
  return params.get(name)===value;
}) ?? (sets.has(savedKey)?savedKey:sets.keys().next().value);
const test=sets.get(key);
const {items,exam}=test;
const examKey='theory-v1-'+key;
const priorKey=examKey+'-before-extension';
const originUnit=drillUnit(params.get('fromModule'),test.lesson);
const singleOrigin=!drill&&!exam&&originUnit?.[1].includes(test.lesson)?originUnit:null;
const quizContext=drill??singleOrigin;
// A selected option is still a draft until its individual question is submitted.
const drafts=new Set();
const answerKey=q=>'theory-v1-'+q.id;
const saved=q=>localStorage.getItem(answerKey(q));
// A previously submitted exam can gain a question. Keep the saved answers
// and reopen the attempt until the learner submits the extended exam.
if(exam && localStorage.getItem(examKey)==='submitted' && items.some(q=>saved(q)===null)){
  const previous=Object.fromEntries(items.filter(q=>saved(q)!==null).map(q=>[q.id,saved(q)]));
  localStorage.setItem(priorKey,JSON.stringify(previous));
  localStorage.removeItem(examKey);
}
const graded=()=>exam && localStorage.getItem(examKey)==='submitted';
const submitted=q=>saved(q)!==null&&!drafts.has(q.id);
const answered=()=>items.filter(submitted).length;
const solved=q=>submitted(q)&&saved(q)===String(q.answer);
const firstKey=wantExam=>[...sets].find(([,entry])=>entry.exam===wantExam)[0];
const currentModule=assessmentFor(test.lesson);
const unitIds=currentModule?.[1]??[];
const originLesson=Number(params.get('from')??savedLesson??-1);
const returnId=exam && unitIds.includes(originLesson)?originLesson:test.lesson;
const topicId=sets.has('lesson='+returnId)?returnId:unitIds.find(id=>sets.has('lesson='+id));
el('topicMode').href='?'+(exam?(topicId===undefined?firstKey(false):'lesson='+topicId):key);
el('examMode').href=exam?'?'+key+'&from='+returnId:
  currentModule?'?exam='+moduleId(currentModule)+'&from='+test.lesson:'?'+firstKey(true);
el(exam?'examMode':'topicMode').setAttribute('aria-current','page');
el('setLabel').textContent=drill?'选择'+drillName:exam?'选择阶段':'选择知识点';
if(drill){
  el('topicMode').textContent=drillName+'自测';
  el('examMode').textContent='知识点选择题';
  const topic=drill[1].includes(Number(drillLessonId))?Number(drillLessonId):test.lesson;
  el('examMode').href=topicQuizLink(topic,drill);
}
if(singleOrigin){
  el('examMode').textContent='整组自测';
  el('examMode').href=drillQuiz(singleOrigin)+'#lesson-'+test.lesson;
}
if(quizContext){
  document.querySelector('.site-header a[href="courses.html"]').href=drillCatalog(quizContext);
}
el('set').value=key;
el('currentSet').textContent=exam?test.label:test.title;
el('chooserTitle').textContent=el('setLabel').textContent;
el('quizSearch').placeholder=drill?'搜索'+drillName+'或知识点':exam?'搜索阶段或主题':'搜索知识点、课名或阶段';
document.title=test.title+' · 学习测验';
setupChooser();
el('heading').textContent=exam?test.label:test.title;
el('scope').textContent=exam?'阶段综合测试 · '+items.length+' 题':test.lesson===null?test.group:drill?test.group:test.group+'  /  '+test.label;
el('instruction').textContent=exam?'选项自动保存，全部选完后交卷。交卷前可随时修改。':
  drill?'共 '+drill[1].length+' 节课。逐题提交后查看解析，成绩与本课自测同步。':
  '每题选一项，提交后查看解析。答错的题会自动收进错题本。';
if(exam){
  if(localStorage.getItem(priorKey))el('instruction').textContent='本阶段新增了题目。旧答案已保留，补交时只会更新新题和改过答案的题。';
  el('examFocus').hidden=false;
  el('examFocus').textContent=moduleGuides[Number(key.split('=')[1])][0];
}
if(exam&&assessmentUnits.some(unit=>moduleId(unit)===Number(params.get('exam')))&&!unitIds.includes(originLesson)){
  el('back').href='courses.html#stage-'+assessmentUnits.indexOf(currentModule);
  el('back').textContent='查看本阶段课程';
}else if(returnId!==null){
  el('back').href=singleOrigin?drillLesson(singleOrigin,returnId,'studyTitle'):'lesson.html?lesson='+returnId+'#studyTitle';
  el('back').textContent='回看课程讲解';
}
if(drill){
  el('back').href=drillCatalog(drill);
  el('back').textContent='返回'+drillName+'列表';
}
items.forEach((q,i)=>{
  const button=document.createElement('button');
  button.type='button';
  button.textContent=i+1;
  button.title=q.prompt;
  button.onclick=()=>jumpTo(i);
  el('question').append(button);
});

// Use links in a page-owned dialog. Embedded browsers need no native dropdown.
function setupChooser(){
  const dialog=el('quizChooser'),search=el('quizSearch'),list=el('quizList');
  const sections=new Map();
  const normalize=value=>value.normalize('NFKC').toLowerCase().replaceAll('std::','').replace(/\s+/g,'');
  for(const [value,entry] of sets){
    if(entry.exam!==exam||Boolean(entry.unit)!==Boolean(drill))continue;
    if(!sections.has(entry.group)){
      const section=document.createElement('section'),title=document.createElement('h3');
      title.textContent=entry.group;
      section.append(title);
      list.append(section);
      sections.set(entry.group,{section,rows:[]});
    }
    const {section,rows}=sections.get(entry.group);
    const link=document.createElement('a');
    link.href='?'+value;
    link.textContent=entry.title;
    if(value===key){
      link.setAttribute('aria-current','page');
      link.onclick=event=>{event.preventDefault();dialog.close();};
    }
    const hint=document.createElement('small');
    link.append(hint);
    const topics=drill?entry.unit[1].flatMap(topicsFor):
      !exam&&entry.lesson!=null?topicsFor(entry.lesson):exam?entry.items.flatMap(q=>q.lessonIds.flatMap(topicsFor)):[];
    rows.push({link,hint,value,entry,terms:topics.map(normalize),
      text:normalize([entry.title,entry.group,entry.label,...topics].join(' '))});
    section.append(link);
  }
  const active=list.querySelector('[aria-current]');
  const onlyOpen=el('onlyOpen');
  function updateRows(){
    for(const {rows} of sections.values()){
      for(const row of rows){
        const n=row.entry.items.filter(submitted).length,total=row.entry.items.length;
        row.done=n===total&&(!exam||localStorage.getItem('theory-v1-'+row.value)==='submitted');
        row.hint.textContent=row.value===key?'当前':row.done?'已完成':n===total?'待交卷':n?n+' / '+total+' 题':total+' 题';
      }
    }
  }
  function filter(){
    const query=normalize(search.value);
    const exact=query&&[...sections.values()].some(group=>group.rows.some(row=>row.terms.includes(query)));
    let count=0;
    for(const {section,rows} of sections.values()){
      let shown=0;
      for(const row of rows){
        const matches=exact?row.terms.includes(query):row.text.includes(query);
        row.link.hidden=!matches||onlyOpen.checked&&row.done;
        if(!row.link.hidden)shown++;
      }
      section.hidden=shown===0;
      count+=shown;
    }
    el('quizMatches').textContent=count?'共 '+count+' 项':'没有符合条件的测验';
    list.scrollTop=0;
  }
  function locate(){
    search.value='';
    onlyOpen.checked=false;
    filter();
    active.scrollIntoView({block:'center'});
    search.focus({preventScroll:true});
  }
  el('set').onclick=()=>{
    updateRows();
    dialog.showModal();
    el('set').setAttribute('aria-expanded','true');
    locate();
  };
  el('closeChooser').onclick=()=>dialog.close();
  el('locateSet').onclick=locate;
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{
    el('set').setAttribute('aria-expanded','false');
    el('set').focus({preventScroll:true});
  });
  search.oninput=filter;
  onlyOpen.onchange=filter;
  dialog.addEventListener('keydown',e=>{
    if(e.isComposing||!['ArrowDown','ArrowUp','Enter'].includes(e.key))return;
    const matches=[...list.querySelectorAll('a:not([hidden])')];
    if(!matches.length)return;
    if(e.key==='Enter'){
      if(e.target===search&&search.value.trim()){e.preventDefault();matches[0].click();}
      return;
    }
    e.preventDefault();
    const pos=matches.indexOf(e.target);
    if(pos<0)matches[e.key==='ArrowUp'?matches.length-1:0].focus();
    else if(pos===0&&e.key==='ArrowUp')search.focus();
    else matches[Math.min(matches.length-1,pos+(e.key==='ArrowDown'?1:-1))].focus();
  });
}

function markQuestion(i){
  const buttons=el('question'),target=buttons.children[i];
  if(!target||target.hasAttribute('aria-current'))return;
  buttons.querySelector('[aria-current]')?.removeAttribute('aria-current');
  target.setAttribute('aria-current','step');
  const root=buttons.getBoundingClientRect(),rect=target.getBoundingClientRect();
  if(rect.top<root.top||rect.bottom>root.bottom)buttons.scrollTop+=rect.top-root.top-root.height/2;
}
el('items').addEventListener('focusin',event=>{
  const card=event.target.closest('.quiz-card');
  if(card)markQuestion(card.querySelector('fieldset').dataset.index);
});
function jumpTo(i){
  const card=el('items').children[i];
  card.focus({preventScroll:true});
  card.scrollIntoView({block:'start'});
}

function optionLetter(n){return String.fromCharCode(65+n);}
function redoLink(q){
  const link=document.createElement('a');
  link.href='mistakes.html#redo-'+q.id;
  link.textContent='去错题本重做';
  return link;
}
function field(q,i){
  const box=document.createElement('fieldset');
  box.dataset.index=i;
  const prompt=document.createElement('legend');
  const number=document.createElement('span');
  number.className='question-number';
  number.textContent='第 '+(i+1)+' 题';
  prompt.append(number,q.prompt);
  box.append(prompt);
  const choices=document.createElement('div');
  choices.className='choices';
  q.choices.forEach((text,n)=>{
    const label=document.createElement('label');
    const input=document.createElement('input');
    input.type='radio';
    input.name=q.id;
    input.value=n;
    input.checked=saved(q)===String(n);
    input.disabled=graded();
    const letter=document.createElement('span'),body=document.createElement('span');
    letter.className='choice-letter';
    letter.textContent=optionLetter(n);
    body.textContent=text;
    label.append(input,letter,body);
    choices.append(label);
  });
  box.append(choices);
  const card=document.createElement('article');
  card.className='quiz-card';
  card.tabIndex=-1;
  if(drill){
    const id=q.lessonIds[0];
    if(i===0||items[i-1].lessonIds[0]!==id)card.id='lesson-'+id;
    const source=document.createElement('a');
    source.className='drill-source';
    source.href=drillLesson(drill,id,'studyTitle');
    source.textContent=topicSets.get(id).title+' ›';
    card.append(source);
  }
  card.append(box);
  if(!exam){
    const submit=document.createElement('button');
    submit.type='submit';submit.dataset.index=i;
    submit.textContent='提交答案';
    submit.disabled=true;
    card.append(submit);
  }
  const review=document.createElement('div');
  review.className='quiz-answer';
  review.setAttribute('role','status');
  card.append(review);
  if(graded() || (!exam && saved(q)!==null))showAnswer(card,q);
  return card;
}
function showAnswer(card,q){
  const right=solved(q);
  card.dataset.result=right?'right':'miss';
  const answer=card.querySelector('.quiz-answer');
  const title=document.createElement('strong'),why=document.createElement('p');
  title.textContent=right?'答对了':'你选了 '+optionLetter(Number(saved(q)))+'，应选 '+optionLetter(q.answer);
  why.textContent=q.why;
  answer.replaceChildren(title,why);
  card.querySelectorAll('.choices label').forEach((row,i)=>{
    row.classList.toggle('is-answer',i===q.answer);
  });
  if(!right)answer.append(redoLink(q));
  if(!exam)card.querySelector('button[type=submit]').hidden=true;
}

// Keep a compact set of links to the actual lessons behind the missed questions.
// Some exam questions draw on more than one lesson.
function showResults(finished,misses){
  el('results').hidden=!finished;
  el('revisit').replaceChildren();
  if(!finished)return;
  if(!misses.length){
    el('feedback').textContent=items.length+' 题全部答对。';
    return;
  }
  const pending=misses.filter(i=>!mistakeFor(items[i])?.mastered).length;
  el('feedback').textContent='答对 '+(items.length-misses.length)+' / '+items.length+' 题。'+
    (pending?'还有 '+pending+' 道错题待复习。':'这些错题已在错题本中掌握。');
  const review=document.createElement('details'),title=document.createElement('summary');
  const lessonsToReview=new Set(misses.flatMap(i=>items[i].lessonIds));
  title.textContent='回顾相关课程（'+lessonsToReview.size+'）';
  review.append(title);
  for(const id of lessonsToReview){
    const lesson=document.createElement('a');
    lesson.href=quizContext?drillLesson(quizContext,id,'studyTitle'):'lesson.html?lesson='+id+'&review=1#studyTitle';
    lesson.textContent=reviewTopic(id);
    review.append(lesson);
  }
  el('revisit').append(review);
}
function updateProgress(){
  const done=graded(),count=answered(),canGrade=exam&&!done&&count===items.length;
  const finished=exam?done:count===items.length,showScores=!exam||done;
  const misses=[],pending=[];
  items.forEach((q,i)=>{
    const jump=el('question').children[i];
    const sent=submitted(q),wrong=sent&&showScores&&!solved(q);
    const state=!sent?(drafts.has(q.id)?'待提交':'未作答'):!showScores?'已选':wrong?'答错':'答对';
    if(wrong)misses.push(i);
    if(!sent)pending.push(i);
    jump.classList.toggle('answered',sent);
    jump.classList.toggle('right',sent&&showScores&&!wrong);
    jump.classList.toggle('miss',wrong);
    jump.setAttribute('aria-label','第 '+(i+1)+' 题，'+state);
    jump.title=state+' · '+q.prompt;
  });
  el('score').textContent=(finished?'已完成':exam?'已选':'已提交')+' '+count+' / '+items.length;
  el('quizMeter').max=items.length;
  el('quizMeter').value=count;
  el('quizProgress').textContent=showScores?(count-misses.length)+' 题答对 · '+misses.length+' 题答错':
    canGrade?'全部选完，可以交卷了。':'还有 '+pending.length+' 题未作答';
  el('examSubmit').hidden=!exam||done;
  el('examSubmit').disabled=!canGrade;
  el('gradeNow').hidden=!canGrade;
  el('gradeNow').disabled=!canGrade;
  el('retry').hidden=!done;
  el('instruction').hidden=finished;
  const jump=el('findQuestion'),targets=pending.length?pending:misses;
  jump.hidden=!targets.length;
  jump.textContent=pending.length?'跳到未完成的题':'查看错题解析';
  let pos=0;
  jump.onclick=()=>{
    jumpTo(targets[pos]);
    pos=(pos+1)%targets.length;
  };
  showResults(finished,misses);
  const forward=el('continue');
  forward.hidden=true;
  if(done){
    const unit=assessmentUnits.indexOf(currentModule);
    const following=assessmentUnits[unit+1];
    forward.href=following?'lesson.html?lesson='+following[1][0]:'courses.html';
    forward.textContent=following?'下一阶段 · '+moduleTitle(following[0])+' →':'返回课程中心 →';
    forward.hidden=false;
  }else if(finished&&test.lesson!==null){
    forward.href=drill?drillCatalog(drill):singleOrigin?drillLesson(singleOrigin,test.lesson):'lesson.html?lesson='+test.lesson+'#exercise';
    forward.textContent=drill?'返回'+drillName+'列表 →':'开始本课编程练习 →';
    forward.hidden=false;
  }
}
let observer;
function render(){
  observer?.disconnect();
  el('items').replaceChildren(...items.map(field));
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    observer=new IntersectionObserver(entries=>{
      let order=0;
      for(const {target,isIntersecting} of entries){
        if(!isIntersecting)continue;
        target.style.setProperty('--entry-delay',65*Math.min(order++,3)+'ms');
        target.classList.add('quiz-enter');
        target.addEventListener('animationend',()=>target.classList.remove('quiz-enter'),{once:true});
        observer.unobserve(target);
      }
    });
    for(const card of el('items').children)observer.observe(card);
  }
  updateProgress();
}
el('quiz').onchange=e=>{
  const input=e.target;
  if(exam){
    if(graded())return;
    localStorage.setItem('theory-v1-'+input.name,input.value);
    updateProgress();
  }else{
    const card=input.closest('.quiz-card');
    const submit=card.querySelector('button[type=submit]');
    drafts.add(input.name);
    submit.hidden=false;
    submit.disabled=false;
    delete card.dataset.result;
    card.querySelector('.quiz-answer').replaceChildren();
    card.querySelector('.is-answer')?.classList.remove('is-answer');
    updateProgress();
  }
};
el('quiz').onsubmit=e=>{
  e.preventDefault();
  if(exam){
    if(graded()||answered()!==items.length)return;
    // An unchanged, already graded answer may since have been mastered in the notebook.
    const previous=JSON.parse(localStorage.getItem(priorKey)??'{}');
    for(const q of items){
      if(previous[q.id]!==saved(q))recordChoice(q,saved(q));
    }
    localStorage.setItem(examKey,'submitted');
    localStorage.removeItem(priorKey);
    el('instruction').textContent='选项自动保存，全部选完后交卷。交卷前可随时修改。';
    render();
    const wrong=items.findIndex(q=>saved(q)!==String(q.answer));
    if(wrong<0){
      el('question').querySelector('[aria-current]')?.removeAttribute('aria-current');
      el('results').focus({preventScroll:true});
      el('results').scrollIntoView({block:'start'});
    }else jumpTo(wrong);
  }else{
    const button=e.submitter;
    if(!button||button.disabled||button.dataset.index===undefined)return;
    const q=items[Number(button.dataset.index)],card=button.closest('.quiz-card');
    const choice=card.querySelector('input:checked')?.value;
    if(choice===undefined)return;
    localStorage.setItem(answerKey(q),choice);
    drafts.delete(q.id);
    recordChoice(q,choice);
    button.disabled=true;
    showAnswer(card,q);
    updateProgress();
  }
};
el('quiz').addEventListener('keydown',event=>{
  if(exam||event.key!=='Enter'||event.target.type!=='radio')return;
  event.preventDefault();
  event.target.closest('.quiz-card').querySelector('button[type=submit]:enabled')?.click();
});
el('retry').onclick=()=>{
  el('retryDialog').returnValue='';
  el('retryDialog').showModal();
};
el('retryDialog').onclose=()=>{
  if(el('retryDialog').returnValue!=='retry')return;
  localStorage.removeItem(examKey);
  localStorage.removeItem(priorKey);
  for(const q of items)localStorage.removeItem(answerKey(q));
  render();jumpTo(0);
};
render();
