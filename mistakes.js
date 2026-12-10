'use strict';
for(const q of [...getFilmReviewQuestions(),...getOwnershipReviewQuestions()]){
  reviewCatalog.set(q.id,{q,source:q.source,animation:true});
}
const bookEl=id=>document.getElementById(id);
function bookNode(tag,text){
  const node=document.createElement(tag);
  node.textContent=text;
  return node;
}
function bookLink(text,href){
  const link=bookNode('a',text);
  link.href=href;
  return link;
}
function lessonLinks(lessonIds){
  const box=document.createElement('div');
  box.className='review-lessons';
  for(const id of lessonIds){
    const row=document.createElement('div');
    if(lessonIds.length>1)row.append(bookNode('span',reviewTopic(id)));
    row.append(bookLink('回看讲解','./?lesson='+id+'#studyTitle'),bookLink('查看动画','./?lesson='+id+'#visualStart'));
    box.append(row);
  }
  return box;
}
function records(){
  return [...reviewCatalog.values()].map(entry=>({...entry,record:mistakeFor(entry.q)})).filter(entry=>entry.record);
}
function updateCount(all){
  const mastered=all.filter(entry=>entry.record.mastered).length;
  bookEl('bookCount').textContent='待复习 '+(all.length-mastered)+' 题 · 已掌握 '+mastered+' 题';
}
function showList(all){
  const groups=new Map();
  const filter=bookEl('bookStatus').value;
  const topic=bookEl('bookTopic').value;
  for(const entry of all){
    if(filter!=='all' && entry.record.mastered!==(filter==='mastered'))continue;
    if(topic!=='' && !entry.q.lessonIds.includes(Number(topic)))continue;
    const lesson=topic===''?entry.q.lessonIds[0]:Number(topic);
    if(!groups.has(lesson))groups.set(lesson,[]);
    groups.get(lesson).push(entry);
  }
  const list=bookEl('bookList');
  list.replaceChildren();
  if(!groups.size){
    list.append(bookNode('h2',all.length?'当前分类没有错题':'还没有错题'));
    list.append(bookNode('p',all.length?'可以切换知识点或复习状态查看其他题目。':'课程自测、模块综合测试和动画预测中答错的题，都会按知识点出现在这里。'),bookLink('进入测验','quiz.html'));
    return;
  }
  for(const [,ids] of courseUnits){
    for(const lesson of ids){
      const group=groups.get(lesson);
      if(!group)continue;
      list.append(bookNode('h2',reviewTopic(lesson)+' · '+group.length+' 题'));
      for(const {q,record,source,animation} of group){
        const card=document.createElement('div');
        card.className='mistake-card';
        card.append(bookNode('small',source+' · '+(record.mastered?'已掌握':'待复习')),bookNode('p',q.prompt));
        const lastWrong=document.createElement('details');
        lastWrong.append(bookNode('summary','查看最近一次错选'),bookNode('p',q.choices[record.wrong]));
        const retry=animation?'./?lesson='+lesson+'&retry='+encodeURIComponent(q.id)+'#visualStart':'#redo-'+q.id;
        card.append(bookLink('重做此题',retry),lastWrong,lessonLinks(q.lessonIds));
        list.append(card);
      }
    }
  }
}
let currentRedo=null;
function showRedo({q,source}){
  currentRedo=q;
  bookEl('redoTopic').textContent=reviewTopic(q.lessonIds[0]);
  bookEl('redoSource').textContent=source;
  bookEl('redoPrompt').textContent=q.prompt;
  bookEl('redoFeedback').textContent='';
  bookEl('redoSubmit').disabled=true;
  bookEl('redoChoices').replaceChildren(...q.choices.map((choice,i)=>{
    const label=document.createElement('label'),radio=document.createElement('input');
    radio.type='radio';radio.name='redo';radio.value=i;
    label.append(radio,choice);
    return label;
  }));
  bookEl('redoLinks').replaceChildren(lessonLinks(q.lessonIds));
}
function renderBook(){
  const all=records();
  updateCount(all);
  const topics=new Set(all.flatMap(({q})=>q.lessonIds));
  const picker=bookEl('bookTopic'),selected=picker.value;
  picker.replaceChildren(new Option('全部知识点',''));
  for(const [,ids] of courseUnits){
    for(const id of ids)if(topics.has(id))picker.add(new Option(reviewTopic(id),id));
  }
  if(selected!=='' && topics.has(Number(selected)))picker.value=selected;
  const entry=all.find(({q,animation})=>!animation && location.hash==='#redo-'+q.id);
  bookEl('bookList').hidden=Boolean(entry);
  bookEl('redoView').hidden=!entry;
  if(entry)showRedo(entry);
  else{currentRedo=null;showList(all);}
}
bookEl('bookTopic').onchange=bookEl('bookStatus').onchange=()=>{
  if(location.hash)location.hash='';
  else renderBook();
};
bookEl('redoForm').onchange=()=>{bookEl('redoSubmit').disabled=false;};
bookEl('redoForm').onsubmit=e=>{
  e.preventDefault();
  const choice=new FormData(e.target).get('redo');
  if(!currentRedo||choice===null||bookEl('redoSubmit').disabled)return;
  recordChoice(currentRedo,choice);
  const right=Number(choice)===currentRedo.answer;
  bookEl('redoFeedback').textContent=(right?'答对了，这道题已归入“已掌握”。':'正确答案是「'+currentRedo.choices[currentRedo.answer]+'」。这道题仍需复习。')+' '+currentRedo.why;
  for(const input of bookEl('redoChoices').querySelectorAll('input'))input.disabled=true;
  bookEl('redoSubmit').disabled=true;
  updateCount(records());
};
window.addEventListener('hashchange',()=>{
  renderBook();
  if(currentRedo)bookEl('redoChoices').querySelector('input').focus();
});
window.addEventListener('pageshow',renderBook);
window.addEventListener('storage',event=>{
  if(event.key===null || event.key.startsWith(mistakePrefix)){
    if(currentRedo && mistakeFor(currentRedo))updateCount(records());
    else renderBook();
  }
});
renderBook();
