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
const drill=drillUnit(params.get('module'));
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
  el('examMode').href='?lesson='+test.lesson;
  document.querySelector('.site-header a[href="courses.html"]').href=drillCatalog(drill);
}
el('set').value=key;
el('currentSet').textContent=test.title;
el('chooserTitle').textContent=el('setLabel').textContent;
el('quizSearch').placeholder=drill?'搜索'+drillName+'或知识点':exam?'搜索阶段或主题':'搜索知识点、课名或阶段';
document.title=test.title+' · 学习测验';
setupChooser();
el('heading').textContent=test.title;
el('instruction').textContent=drill?'本组共 '+drill[1].length+' 节课，每课 2 题。作答记录与本课自测同步。':exam?'完成全部 '+items.length+' 题后交卷，查看总分和逐题解析。':'每题选一项，提交后查看解析。';
if(exam){
  el('examFocus').hidden=false;
  el('examFocus').textContent=moduleGuides[Number(key.split('=')[1])][0];
}
if(returnId!==null)el('back').href='lesson.html?lesson='+returnId;
if(drill){
  el('back').href=drillCatalog(drill);
  el('back').textContent='← 返回'+drillName+'列表';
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
    hint.textContent=value===key?'当前':entry.items.length+' 题';
    link.append(hint);
    const topics=drill?entry.unit[1].flatMap(topicsFor):!exam&&entry.lesson!=null?topicsFor(entry.lesson):[];
    rows.push({link,terms:topics.map(normalize),text:normalize([entry.title,entry.group,entry.label,...topics].join(' '))});
    section.append(link);
  }
  const active=list.querySelector('[aria-current]');
  function filter(){
    const query=normalize(search.value);
    const exact=query&&[...sections.values()].some(group=>group.rows.some(row=>row.terms.includes(query)));
    let count=0;
    for(const {section,rows} of sections.values()){
      let shown=0;
      for(const row of rows){
        row.link.hidden=exact?!row.terms.includes(query):!row.text.includes(query);
        if(!row.link.hidden)shown++;
      }
      section.hidden=shown===0;
      count+=shown;
    }
    el('quizMatches').textContent=count?'共 '+count+' 项':'未找到匹配项，请换一个关键词。';
    list.scrollTop=0;
  }
  function locate(){
    search.value='';
    filter();
    active.scrollIntoView({block:'center'});
    search.focus({preventScroll:true});
  }
  el('set').onclick=()=>{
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
  dialog.addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp','Enter'].includes(e.key))return;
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
  items.forEach((q,i)=>{
    const jump=el('question').children[i];
    jump.classList.toggle('answered',saved(q)!==null);
    jump.setAttribute('aria-label','第 '+(i+1)+' 题，'+(saved(q)!==null?'已作答':'未作答'));
  });
  const forward=el('continue');
  forward.hidden=true;
  if(done){
    const unit=assessmentUnits.indexOf(currentModule);
    const following=assessmentUnits[unit+1];
    forward.href=following?'lesson.html?lesson='+following[1][0]:'courses.html';
    forward.textContent=following?'进入下一阶段 · '+following[0]+' →':'返回课程题库 →';
    forward.hidden=false;
  }else if(!exam&&test.lesson!==null&&answered()===items.length){
    forward.href=drill?drillCatalog(drill):'lesson.html?lesson='+test.lesson;
    forward.textContent=drill?'返回'+drillName+'列表 →':'返回本课 →';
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
