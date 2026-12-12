'use strict';
const el=id=>document.getElementById(id);
const sets=new Map();
function addSet(group,key,title,items,lesson,exam=false){
  sets.set(key,{title,items,lesson,exam});
  group.append(new Option(title,key));
}
for(const unit of courseUnits){
  const [label,ids]=unit;
  const group=document.createElement('optgroup');
  group.label=label;
  for(const id of ids){
    const topic=topicSets.get(id);
    if(topic) addSet(group,'lesson='+id,topic.title,topic.items,id);
  }
  el('set').append(group);
}
for(const unit of assessmentUnits){
  const [label,ids]=unit;
  const group=document.createElement('optgroup');
  group.label=label;
  addSet(group,'exam='+moduleId(unit),label+' · 综合测试',examSets.get(moduleId(unit)),ids.at(-1),true);
  el('set').append(group);
}
addSet(el('set'),'classic=1','经典理论自测',legacyQuestions,null);
const params=new URLSearchParams(location.search);
const savedLesson=localStorage.getItem('lesson');
const savedUnit=assessmentFor(Number(savedLesson??-1));
const savedKey=sets.has('lesson='+savedLesson)?'lesson='+savedLesson:savedUnit?'exam='+moduleId(savedUnit):null;
const key=[...sets.keys()].find(key=>{
  const [name,value]=key.split('=');
  return params.get(name)===value;
}) ?? (sets.has(savedKey)?savedKey:sets.keys().next().value);
const test=sets.get(key);
const {items,exam}=test;
const examKey='theory-v1-'+key;
const answerKey=q=>'theory-v1-'+q.id;
const saved=q=>localStorage.getItem(answerKey(q));
// A previously submitted exam can gain a question. Keep the saved answers
// and reopen the attempt until the learner submits the extended exam.
if(exam && localStorage.getItem(examKey)==='submitted' && items.some(q=>saved(q)===null)){
  localStorage.removeItem(examKey);
}
const graded=()=>exam && localStorage.getItem(examKey)==='submitted';
const correctCount=()=>items.filter(q=>saved(q)===String(q.answer)).length;
const answered=()=>items.filter(q=>saved(q)!==null).length;
for(const option of [...el('set').options]){
  if(sets.get(option.value).exam!==exam)option.remove();
}
for(const group of el('set').querySelectorAll('optgroup')){
  if(!group.children.length)group.remove();
}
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
el('setLabel').textContent=exam?'选择模块':'选择知识点';
el('set').value=key;
el('set').onchange=e=>location.assign('?'+e.target.value);
el('heading').textContent=test.title;
el('instruction').textContent=exam?'完成全部 '+items.length+' 题后交卷，查看总分和逐题解析。':'每题选一项，提交后查看解析。';
if(exam){
  el('examFocus').hidden=false;
  el('examFocus').textContent=moduleGuides[Number(key.split('=')[1])][0];
}
if(returnId!==null)el('back').href='lesson.html?lesson='+returnId;
el('question').add(new Option('选择题号',''));
items.forEach((q,i)=>el('question').add(new Option(q.title??'第 '+(i+1)+' 题',i)));
el('question').onchange=e=>{
  if(e.target.value!=='')jumpTo(Number(e.target.value));
  e.target.value='';
};
function jumpTo(i){
  const card=el('items').children[i];
  card.focus({preventScroll:true});
  card.scrollIntoView({block:'start'});
}

function answerText(q){
  const right=saved(q)===String(q.answer);
  return (right?'答对了！':'选「'+q.choices[q.answer]+'」才对。')+' '+q.why;
}
function redoLink(q){
  const link=document.createElement('a');
  link.href='mistakes.html#redo-'+q.id;
  link.textContent='在错题本中重做';
  return link;
}
function field(q,i){
  const box=document.createElement('fieldset');
  box.dataset.index=i;
  const prompt=document.createElement('legend');
  prompt.textContent='第 '+(i+1)+' 题　'+q.prompt;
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
    label.append(input,text);
    choices.append(label);
  });
  box.append(choices);
  const card=document.createElement('article');
  card.className='quiz-card';
  card.tabIndex=-1;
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
  const review=card.querySelector('.quiz-answer');
  review.textContent=answerText(q);
  if(saved(q)!==String(q.answer))review.append(' ',redoLink(q));
}
function updateProgress(){
  const done=graded();
  const score=exam&&!done?answered()+' / '+items.length+' 已选':correctCount()+' / '+items.length+' 答对';
  el('score').textContent=score;
  el('quizProgress').textContent=score;
  el('examSubmit').hidden=!exam||done;
  el('examSubmit').disabled=answered()!==items.length;
  el('examSubmit').textContent='交卷评分';
  el('retry').hidden=!done;
  el('feedback').textContent=done?'本次综合测试答对 '+correctCount()+' 题，共 '+items.length+' 题。':'';
  const forward=el('continue');
  forward.hidden=true;
  if(done){
    const unit=courseUnits.findIndex(([,ids])=>ids.at(-1)===test.lesson);
    const following=courseUnits[unit+1];
    forward.href=following?'lesson.html?lesson='+following[1][0]:'courses.html';
    forward.textContent=following?'进入下一模块 · '+following[0]+' →':'返回课程题库 →';
    forward.hidden=false;
  }else if(!exam&&test.lesson!==null&&answered()===items.length){
    forward.href='lesson.html?lesson='+test.lesson;
    forward.textContent='返回本课 →';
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
    card.querySelector('button').disabled=false;
    card.querySelector('.quiz-answer').replaceChildren();
  }
};
el('quiz').onsubmit=e=>{
  e.preventDefault();
  if(exam){
    if(graded()||answered()!==items.length)return;
    localStorage.setItem(examKey,'submitted');
    for(const q of items)recordChoice(q,saved(q));
    render();
    const wrong=items.findIndex(q=>saved(q)!==String(q.answer));
    jumpTo(wrong<0?0:wrong);
  }else{
    const button=e.submitter;
    if(!button||button.disabled||button.dataset.index===undefined)return;
    const q=items[Number(button.dataset.index)],card=button.closest('.quiz-card');
    const choice=card.querySelector('input:checked')?.value;
    if(choice===undefined)return;
    localStorage.setItem(answerKey(q),choice);
    recordChoice(q,choice);
    button.disabled=true;
    showAnswer(card,q);
    updateProgress();
  }
};
el('retry').onclick=()=>{
  localStorage.removeItem(examKey);
  for(const q of items)localStorage.removeItem(answerKey(q));
  render();jumpTo(0);
};
render();
