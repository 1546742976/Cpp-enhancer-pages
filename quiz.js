'use strict';
const el=id=>document.getElementById(id);
const sets=new Map();
function addSet(group,key,title,items,lesson,exam=false){
  sets.set(key,{title,items,lesson,exam});
  group.append(new Option(title,key));
}
for(const [label,ids] of courseUnits){
  const group=document.createElement('optgroup');
  group.label=label;
  for(const id of ids){
    const topic=topicSets.get(id);
    if(topic) addSet(group,'lesson='+id,topic.title,topic.items,id);
  }
  addSet(group,'exam='+ids[0],label+' · 综合测试',examSets.get(ids[0]),ids.at(-1),true);
  el('set').append(group);
}
addSet(el('set'),'classic=1','经典理论自测',legacyQuestions,null);
const params=new URLSearchParams(location.search);
const key=[...sets.keys()].find(key=>{
  const [name,value]=key.split('=');
  return params.get(name)===value;
}) ?? sets.keys().next().value;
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
let current=0;

el('set').value=key;
el('set').onchange=e=>location.assign('?'+e.target.value);
el('kind').textContent=exam?'模块综合测试':'单项选择';
el('heading').textContent=test.title;
el('instruction').textContent=exam?'完成全部 '+items.length+' 题后交卷，查看总分和逐题解析。':'每题选一项，提交后查看解析。';
el('picker').hidden=exam;
if(exam){
  el('examFocus').hidden=false;
  el('examFocus').textContent=moduleGuides[Number(key.split('=')[1])][0];
}
if(test.lesson!==null) el('back').href='./?lesson='+test.lesson;
if(!exam){
  items.forEach((q,i)=>el('question').add(new Option(q.title ?? '第 '+(i+1)+' 题',i)));
  el('question').onchange=e=>{current=Number(e.target.value);render();};
}

function answerText(q){
  const right=saved(q)===String(q.answer);
  return (right?'答对了。':'答错了。正确选项是「'+q.choices[q.answer]+'」。')+' '+q.why;
}
function redoLink(q){
  const link=document.createElement('a');
  link.href='mistakes.html#redo-'+q.id;
  link.textContent='在错题本中重做';
  return link;
}
function field(q,i){
  const box=document.createElement('fieldset');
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
  if(graded()){
    const review=document.createElement('p');
    review.textContent=answerText(q);
    box.append(review);
    if(saved(q)!==String(q.answer))box.append(redoLink(q));
  }
  return box;
}
function render(){
  const done=graded();
  el('items').replaceChildren(...(exam?items.map(field):[field(items[current],current)]));
  el('score').textContent=exam&&!done?answered()+' / '+items.length+' 已选':correctCount()+' / '+items.length+' 答对';
  el('check').hidden=done;
  el('check').textContent=exam?'交卷评分':'提交答案';
  el('check').disabled=exam?answered()!==items.length:saved(items[current])===null;
  el('feedback').textContent=done?'本次综合测试答对 '+correctCount()+' 题，共 '+items.length+' 题。':
    !exam&&saved(items[current])!==null?answerText(items[current]):'';
  if(!exam && saved(items[current])!==null && saved(items[current])!==String(items[current].answer)){
    el('feedback').append(' ',redoLink(items[current]));
  }
  el('retry').hidden=!done;
  el('next').hidden=exam||current===items.length-1||saved(items[current])===null;
  el('question').value=current;
  const forward=el('continue');
  forward.hidden=true;
  if(done){
    const unit=courseUnits.findIndex(([,ids])=>ids.at(-1)===test.lesson);
    const following=courseUnits[unit+1];
    forward.href=following?'./?lesson='+following[1][0]:'./';
    forward.textContent=following?'进入下一模块 · '+following[0]+' →':'返回课程题库 →';
    forward.hidden=false;
  }else if(!exam&&test.lesson!==null&&answered()===items.length){
    forward.href='./?lesson='+test.lesson;
    forward.textContent='返回本课 →';
    forward.hidden=false;
  }
}
el('quiz').onchange=e=>{
  if(exam){
    localStorage.setItem('theory-v1-'+e.target.name,e.target.value);
    el('check').disabled=answered()!==items.length;
    el('score').textContent=answered()+' / '+items.length+' 已选';
  }else{
    el('check').disabled=false;
    el('feedback').textContent='';
    el('next').hidden=true;
  }
};
el('quiz').onsubmit=e=>{
  e.preventDefault();
  if(exam){
    if(graded()||answered()!==items.length)return;
    localStorage.setItem(examKey,'submitted');
    for(const q of items)recordChoice(q,saved(q));
  }else{
    const q=items[current];
    const choice=new FormData(e.target).get(q.id);
    if(choice===null)return;
    localStorage.setItem(answerKey(q),choice);
    recordChoice(q,choice);
  }
  render();
};
el('next').onclick=()=>{current++;render();el('question').focus();};
el('retry').onclick=()=>{
  localStorage.removeItem(examKey);
  for(const q of items)localStorage.removeItem(answerKey(q));
  render();
  el('items').querySelector('input').focus();
};
render();
