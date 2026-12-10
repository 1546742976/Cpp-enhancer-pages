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
    row.append(bookLink('回看讲解','lesson.html?lesson='+id+'#studyTitle'),bookLink('查看动画','lesson.html?lesson='+id+'#visualStart'));
    box.append(row);
  }
  return box;
}
function records(){
  for(const record of programmingRecords()){
    const {lesson,index,title}=record,id=caseId(lesson,index);
    const q={id,lessonIds:[lesson],prompt:title+' · 测试用例 '+(index+1),choices:['通过','未通过'],answer:0};
    reviewCatalog.set(id,{q,source:'编程练习',program:true});
  }
  return [...reviewCatalog.values()].map(entry=>({...entry,record:mistakeFor(entry.q)})).filter(entry=>entry.record);
}
function updateCount(all){
  const mastered=all.filter(entry=>entry.record.mastered).length;
  bookEl('bookCount').textContent='待复习 '+(all.length-mastered)+' 题 · 已掌握 '+mastered+' 题';
}
function rankedGroups(all,filter,topic){
  const groups=new Map();
  for(const entry of all){
    if(filter!=='all' && entry.record.mastered!==(filter==='mastered'))continue;
    if(topic!=='' && !entry.q.lessonIds.includes(Number(topic)))continue;
    const lesson=topic===''?entry.q.lessonIds[0]:Number(topic);
    if(!groups.has(lesson))groups.set(lesson,[]);
    groups.get(lesson).push(entry);
  }
  for(const entries of groups.values()){
    entries.sort((a,b)=>b.record.wrongCount-a.record.wrongCount ||
      (b.record.lastWrongAt??0)-(a.record.lastWrongAt??0) || a.q.id.localeCompare(b.q.id,'en'));
  }
  return [...groups].sort(([a,aa],[b,bb])=>bb[0].record.wrongCount-aa[0].record.wrongCount ||
    (bb[0].record.lastWrongAt??0)-(aa[0].record.lastWrongAt??0) || a-b);
}
function roundCandidates(all){
  return rankedGroups(all,'pending',bookEl('bookTopic').value)
    .flatMap(([,entries])=>entries.map(({q})=>q.id)).slice(0,5);
}
const selectedStatus=()=>bookEl('bookStatus').querySelector(':checked').value;
let cardObserver;
function revealMistakeCards(container){
  cardObserver?.disconnect();
  if(!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  cardObserver=new IntersectionObserver(entries=>{
    let order=0;
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting)continue;
      target.style.setProperty('--entry-delay',Math.min(order++,3)*65+'ms');
      target.classList.add('book-enter');
      cardObserver.unobserve(target);
    }
  });
  container.querySelectorAll('.mistake-card').forEach(card=>cardObserver.observe(card));
}
function showList(all){
  const groups=rankedGroups(all,selectedStatus(),bookEl('bookTopic').value);
  const list=bookEl('bookList');
  list.replaceChildren();
  if(!groups.length){
    list.append(bookNode('h2',all.length?'当前分类没有错题':'还没有错题'));
    list.append(bookNode('p',all.length?'可以切换知识点或复习状态查看其他题目。':'课程自测、模块综合测试、动画预测和编程练习中答错的题，都会按知识点出现在这里。'),bookLink('进入测验','quiz.html'));
    return;
  }
  for(const [lesson,group] of groups){
    const section=document.createElement('section'),grid=document.createElement('div');
    section.className='book-group';grid.className='book-grid';
    section.append(bookNode('h2',reviewTopic(lesson)+' · '+group.length+' 题'),grid);
    list.append(section);
    for(const {q,record,source,animation,program} of group){
      const card=document.createElement('article');
      card.className='mistake-card';
      card.append(bookNode('small',source+' · 累计答错 '+record.wrongCount+' 次 · '+(record.mastered?'已掌握':'待复习')),bookNode('p',q.prompt));
      const lastWrong=document.createElement('details');
      if(program){
        lastWrong.append(bookNode('summary','查看上次提交'));
        for(const [label,value] of [['输入',record.input],['预期输出',record.expected],['实际输出',record.actual],['当时的 C++ 代码',record.code]]){
          lastWrong.append(bookNode('h3',label),bookNode('pre',value===null?'（未取得输出）':value||'（空）'));
        }
        card.append(bookLink('回到编辑器重做','lesson.html?lesson='+lesson+'&case='+record.index+'#workspace'),lastWrong,caseHistory(record),lessonLinks(q.lessonIds));
        grid.append(card);
        continue;
      }
      lastWrong.append(bookNode('summary','查看答案与解析'),bookNode('p','最近错选：'+q.choices[record.wrong]),bookNode('p','正确答案：'+q.choices[q.answer]),bookNode('p',q.why));
      const retry=animation?'lesson.html?lesson='+lesson+'&retry='+encodeURIComponent(q.id)+'#visualStart':'#redo-'+q.id;
      card.append(bookLink(animation?'从这一步重做':'重做此题',retry),lastWrong,lessonLinks(q.lessonIds));
      grid.append(card);
    }
  }
  revealMistakeCards(list);
}
const roundParam=new URLSearchParams(location.search).get('round');
const roundUrl=token=>'mistakes.html?round='+encodeURIComponent(token);
let currentRedo=null,displayedRound=null;
function usableRound(){
  const round=readReviewRound();
  return round && round.ids.every(id=>reviewCatalog.has(id))?round:null;
}
function showRoundMenu(all,round){
  const count=roundCandidates(all).length;
  const start=bookEl('startRound'),open=bookEl('openRound'),finish=bookEl('finishRound');
  const active=round && round.index<round.ids.length;
  start.hidden=Boolean(active);
  start.disabled=!count;
  open.hidden=!round;
  open.classList.toggle('action-link',Boolean(active));
  finish.hidden=!active;
  finish.onclick=active?()=>{
    if(finishReviewRound(round.token))location.href=roundUrl(round.token);
    else renderBook();
  }:null;
  if(round){
    open.href=roundUrl(round.token);
    open.textContent=active?'继续本轮复习':'查看上轮结果';
  }
  bookEl('roundOffer').textContent=active?
    '本轮共 '+round.ids.length+' 题，已作答 '+Object.keys(round.answers).length+' 题。提前结束会保留已交的答案，跳过的题仍可复习，之后可以改选知识点。':
    count?'按答错次数与最近错答时间排序，从当前知识点范围选出 '+count+' 道待复习题。':'当前知识点范围没有待复习题。';
}
function showRedo({q,source},round){
  const same=currentRedo?.id===q.id && displayedRound===(round?.token??null);
  currentRedo=q;displayedRound=round?.token??null;
  bookEl('backToBook').href=round?'mistakes.html':'#';
  bookEl('roundProgress').hidden=!round;
  if(round)bookEl('roundProgress').textContent='本轮第 '+(round.index+1)+' / '+round.ids.length+' 题';
  if(!same){
    bookEl('redoTopic').textContent=reviewTopic(q.lessonIds[0]);
    bookEl('redoSource').textContent=source;
    bookEl('redoPrompt').textContent=q.prompt;
    bookEl('redoFeedback').textContent='';
    bookEl('redoSubmit').disabled=true;
    bookEl('roundNext').hidden=true;
    bookEl('redoChoices').replaceChildren(...q.choices.map((choice,i)=>{
      const label=document.createElement('label'),radio=document.createElement('input');
      radio.type='radio';radio.name='redo';radio.value=i;
      label.append(radio,choice);
      return label;
    }));
    bookEl('redoLinks').replaceChildren(lessonLinks(q.lessonIds));
  }
  if(round && Object.hasOwn(round.answers,q.id))showAnswer(q,round.answers[q.id],round);
}
function showAnswer(q,choice,round){
  const right=Number(choice)===q.answer;
  bookEl('redoFeedback').textContent=(right?'答对了，这道题已归入“已掌握”。':'正确答案是「'+q.choices[q.answer]+'」。这道题仍需复习。')+' '+q.why;
  for(const input of bookEl('redoChoices').querySelectorAll('input')){
    input.checked=Number(input.value)===Number(choice);
    input.disabled=true;
  }
  bookEl('redoSubmit').disabled=true;
  if(round){
    const next=bookEl('roundNext');
    next.textContent=round.index+1===round.ids.length?'查看本轮结果':'下一题';
    next.hidden=false;
  }
}
function showRoundSummary(round){
  const entries=round.ids.map(id=>reviewCatalog.get(id));
  const answered=entries.filter(({q})=>Object.hasOwn(round.answers,q.id));
  const misses=answered.filter(({q})=>q.answer!==round.answers[q.id]);
  const skipped=entries.length-answered.length;
  bookEl('roundScore').textContent='本轮共 '+entries.length+' 题，已作答 '+answered.length+' 题，答对 '+
    (answered.length-misses.length)+' 题，答错 '+misses.length+' 题，跳过 '+skipped+' 题。';
  const eligibleIds=()=>misses.filter(({q})=>mistakeFor(q)?.mastered===false).map(({q})=>q.id);
  const retry=bookEl('retryRoundMisses'),count=eligibleIds().length;
  retry.hidden=!count;
  retry.textContent='只重练本轮错题（'+count+'）';
  retry.onclick=()=>{
    const latest=usableRound();
    if(latest?.token!==round.token || latest.index!==latest.ids.length){renderBook();return;}
    const next=startReviewRound(eligibleIds());
    if(next)location.href=roundUrl(next.token);
    else renderBook();
  };
  const list=bookEl('roundMisses');
  list.replaceChildren();
  if(!misses.length){
    const note=skipped===0?'本轮题目已全部答对。':answered.length?'已作答的题目全部答对。':'本轮尚未提交答案。';
    list.append(bookNode('p',note));
    return;
  }
  list.append(bookNode('h3','本轮答错的题目'));
  for(const {q,source} of misses){
    const card=document.createElement('article');
    card.className='mistake-card';
    const compare=document.createElement('details');
    compare.append(bookNode('summary','对照本轮答案'),
      bookNode('p','本轮选择：'+q.choices[round.answers[q.id]]),bookNode('p','正确答案：'+q.choices[q.answer]));
    const status=mistakeFor(q)?.mastered?'已掌握':'仍需复习';
    card.append(bookNode('small',reviewTopic(q.lessonIds[0])+' · '+source+' · '+status),
      bookNode('p',q.prompt),compare,lessonLinks(q.lessonIds));
    list.append(card);
  }
}
function renderBook(){
  const all=records();
  updateCount(all);
  const topics=new Set(all.flatMap(({q})=>q.lessonIds));
  const picker=bookEl('bookTopic'),selected=sessionStorage.getItem('cpp-book-topic')??'';
  const status=bookEl('bookStatus'),savedStatus=sessionStorage.getItem('cpp-book-status');
  status.querySelector(savedStatus==='mastered'?'[value=mastered]':'[value=pending]').checked=true;
  picker.replaceChildren(new Option('全部知识点',''));
  for(const [,ids] of courseUnits){
    for(const id of ids)if(topics.has(id))picker.add(new Option(reviewTopic(id),id));
  }
  if([...picker.options].some(option=>option.value===selected))picker.value=selected;
  else sessionStorage.removeItem('cpp-book-topic');
  const round=usableRound();
  if(roundParam!==null && round?.token!==roundParam){
    location.replace('mistakes.html');
    return;
  }
  const inRound=roundParam!==null;
  const completed=inRound && round.index===round.ids.length;
  const entry=inRound?reviewCatalog.get(round.ids[round.index]):
    all.find(({q,animation,program})=>!program && !animation && location.hash==='#redo-'+q.id);
  if(inRound && entry?.program){
    const {lesson,index}=mistakeFor(entry.q);
    location.replace('lesson.html?lesson='+lesson+'&case='+index+'&round='+encodeURIComponent(round.token)+'#workspace');
    return;
  }
  if(inRound && entry?.animation){
    const {q}=entry;
    location.replace('lesson.html?lesson='+q.lessonIds[0]+'&retry='+encodeURIComponent(q.id)+'&round='+encodeURIComponent(round.token)+'#visualStart');
    return;
  }
  bookEl('bookList').hidden=Boolean(entry)||inRound;
  bookEl('roundMenu').hidden=bookEl('bookList').hidden || selectedStatus()==='mastered';
  bookEl('bookFilters').hidden=bookEl('bookList').hidden;
  bookEl('roundSummary').hidden=!completed;
  bookEl('redoView').hidden=!entry;
  bookEl('bookStatus').disabled=bookEl('bookTopic').disabled=inRound;
  if(entry){showRedo(entry,inRound?round:null);return;}
  currentRedo=null;displayedRound=null;
  if(completed){showRoundSummary(round);revealMistakeCards(bookEl('roundMisses'));return;}
  showRoundMenu(all,round);showList(all);
}
bookEl('startRound').onclick=()=>{
  const existing=usableRound();
  if(existing && existing.index<existing.ids.length){location.href=roundUrl(existing.token);return;}
  const ids=roundCandidates(records());
  if(!ids.length){renderBook();return;}
  const round=startReviewRound(ids);
  if(round)location.href=roundUrl(round.token);
};
bookEl('roundNext').onclick=()=>{
  if(currentRedo)nextRoundQuestion(roundParam,currentRedo.id);
  renderBook();
};
bookEl('bookTopic').onchange=bookEl('bookStatus').onchange=()=>{
  sessionStorage.setItem('cpp-book-topic',bookEl('bookTopic').value);
  sessionStorage.setItem('cpp-book-status',selectedStatus());
  if(location.hash)location.hash='';
  else renderBook();
};
bookEl('redoForm').onchange=()=>{bookEl('redoSubmit').disabled=false;};
bookEl('redoForm').onsubmit=e=>{
  e.preventDefault();
  const choice=new FormData(e.target).get('redo');
  if(!currentRedo||choice===null||bookEl('redoSubmit').disabled)return;
  if(roundParam!==null){
    submitRoundChoice(roundParam,currentRedo,Number(choice));
    renderBook();
  }else{
    recordChoice(currentRedo,choice);
    showAnswer(currentRedo,choice,null);
    updateCount(records());
  }
};
window.addEventListener('hashchange',()=>{
  renderBook();
  if(currentRedo)bookEl('redoChoices').querySelector('input').focus();
});
window.addEventListener('pageshow',renderBook);
window.addEventListener('storage',event=>{
  if(event.key===null || event.key.startsWith(mistakePrefix) || event.key===reviewRoundKey)renderBook();
});
renderBook();
