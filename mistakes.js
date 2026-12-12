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
function lessonLinks(lessonIds,primary=lessonIds[0]){
  const box=document.createElement('div');
  box.className='review-lessons';
  function row(id,showTitle){
    const links=document.createElement('div');
    if(showTitle)links.append(bookNode('span',reviewTopic(id)));
    links.append(bookLink('回看讲解','lesson.html?lesson='+id+'&review=1#studyTitle'),
      bookLink('查看动画','lesson.html?lesson='+id+'&review=1#visualStart'));
    return links;
  }
  box.append(row(primary,false));
  if(lessonIds.length>1){
    const more=document.createElement('details');
    more.append(bookNode('summary','其他相关课程（'+(lessonIds.length-1)+'）'));
    for(const id of lessonIds)if(id!==primary)more.append(row(id,true));
    box.append(more);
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
const selectedStatus=()=>bookEl('bookStatus').querySelector(':checked').value;
const selectedSource=()=>bookEl('bookSource').querySelector(':checked').value;
const sourceOf=entry=>entry.program?'program':entry.animation?'animation':entry.examKey?'exam':'lesson';
let currentTopic=sessionStorage.getItem('cpp-book-topic')??'';
let currentEntries=[];
function updateCount(all){
  const mastered=all.filter(entry=>entry.record.mastered).length;
  bookEl('pendingCount').textContent=all.length-mastered;
  bookEl('masteredCount').textContent=mastered;
  bookEl('bookCount').textContent='待复习 '+(all.length-mastered)+' 题，已掌握 '+mastered+' 题';
}
function sameStatus(entry){return entry.record.mastered===(selectedStatus()==='mastered');}
function sameSource(entry){return selectedSource()==='all'||sourceOf(entry)===selectedSource();}
function sameTopic(entry){return currentTopic===''||entry.q.lessonIds.includes(Number(currentTopic));}
function updateFilters(all){
  const statusEntries=all.filter(sameStatus),topicCounts=new Map();
  for(const input of bookEl('bookSource').querySelectorAll('input')){
    const count=input.value==='all'?statusEntries.length:statusEntries.filter(entry=>sourceOf(entry)===input.value).length;
    const label=input.nextElementSibling;
    let badge=label.querySelector('b');
    if(!badge){badge=document.createElement('b');label.append(badge);}
    badge.textContent=count;
    input.disabled=input.value!=='all'&&!count&&!input.checked;
  }
  currentEntries=statusEntries.filter(sameSource);
  for(const entry of currentEntries){
    for(const id of entry.q.lessonIds)topicCounts.set(id,(topicCounts.get(id)??0)+1);
  }
  // Finishing a filtered set should not silently offer a new round on another topic.
  if(currentTopic!==''&&!topicCounts.has(Number(currentTopic))){
    if(all.some(entry=>sameSource(entry)&&sameTopic(entry)))topicCounts.set(Number(currentTopic),0);
    else currentTopic='';
  }
  const picker=bookEl('bookTopic'),query=bookEl('bookQuery');
  const focusTopic=picker.contains(document.activeElement);
  picker.replaceChildren();
  function addTopic(value,title,count){
    const button=bookNode('button',title);
    button.type='button';
    button.value=value;
    button.setAttribute('aria-pressed',String(currentTopic===value));
    button.dataset.terms=value?normalize([title,...topicsFor(Number(value))].join(' ')):'';
    button.append(bookNode('b',count));
    button.onclick=()=>{
      currentTopic=value;
      if(!value)query.value='';
      applyFilters();
    };
    picker.append(button);
  }
  addTopic('','全部知识点',currentEntries.length);
  for(const [,ids] of courseUnits){
    for(const id of ids)if(topicCounts.has(id))addTopic(String(id),reviewTopic(id),topicCounts.get(id));
  }
  picker.append(bookNode('p','未找到相关知识点'));
  query.hidden=topicCounts.size<=4;
  if(query.hidden)query.value='';
  filterTopicList();
  const active=picker.querySelector('[aria-pressed=true]');
  if(focusTopic)active?.focus({preventScroll:true});
  if(active&&currentTopic&&!query.value)picker.scrollTop=active.offsetTop-picker.clientHeight/2;
  sessionStorage.setItem('cpp-book-topic',currentTopic);
  sessionStorage.setItem('cpp-book-status',selectedStatus());
  sessionStorage.setItem('cpp-book-source',selectedSource());
}
function normalize(value){
  return value.normalize('NFKC').toLowerCase().replaceAll('std::','').replace(/\s+/g,'');
}
function filterTopicList(){
  const term=normalize(bookEl('bookQuery').value);
  let found=0;
  for(const button of bookEl('bookTopic').querySelectorAll('button')){
    button.hidden=button.value!==''&&!button.dataset.terms.includes(term);
    if(button.value!==''&&!button.hidden)found++;
  }
  bookEl('bookTopic').querySelector('p').hidden=!term||found>0;
}
function byPriority(a,b){
  return b.record.wrongCount-a.record.wrongCount ||
    (b.record.lastWrongAt??0)-(a.record.lastWrongAt??0) || a.q.id.localeCompare(b.q.id,'en');
}
function rankedGroups(entries){
  const groups=new Map();
  for(const entry of entries.filter(sameTopic).sort(byPriority)){
    const lesson=currentTopic===''?entry.q.lessonIds[0]:Number(currentTopic);
    if(!groups.has(lesson))groups.set(lesson,[]);
    groups.get(lesson).push(entry);
  }
  return groups;
}
function roundCandidates(all){
  return all.filter(entry=>!entry.record.mastered&&sameSource(entry)&&sameTopic(entry))
    .sort(byPriority).slice(0,5).map(entry=>entry.q.id);
}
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
      target.addEventListener('animationend',()=>target.classList.remove('book-enter'),{once:true});
      cardObserver.unobserve(target);
    }
  });
  container.querySelectorAll('.mistake-card').forEach(card=>cardObserver.observe(card));
}
function showEmpty(list,all){
  const node=bookEl('bookEmpty').content.cloneNode(true);
  const actions=node.querySelector('.empty-actions');
  const firstVisit=!all.length,mastered=selectedStatus()==='mastered';
  if(all.some(sameStatus)){
    node.querySelector('h2').textContent=mastered?'这里还没有已掌握的题目':'当前筛选下没有待复习的题目';
    node.querySelector('p').textContent='可以切换题目来源或知识点，也可以查看全部'+(mastered?'已掌握':'待复习')+'题目。';
    const reset=bookNode('button','清除筛选');
    reset.type='button';
    reset.onclick=()=>{
      bookEl('bookSource').querySelector('[value=all]').checked=true;
      bookEl('bookQuery').value='';
      currentTopic='';
      applyFilters();
    };
    actions.append(reset);
    list.append(node);
    return;
  }
  node.querySelector('h2').textContent=firstVisit?'还没有错题':mastered?'还没有已掌握的题目':'待复习的题目已全部完成';
  node.querySelector('p').textContent=firstVisit?
    '做完自测、阶段测试或动画预测后，答错的题会按知识点收在这里。编程练习未通过的用例也会保存当时的代码和输出。':
    mastered?'从待复习的题目里选一道重做。答对后，就能在这里回顾它。':'可以查看已掌握的题目，也可以继续学习下一课。';
  if(!firstVisit){
    const switchTab=bookNode('button',mastered?'查看待复习':'查看已掌握');
    switchTab.type='button';
    switchTab.onclick=()=>bookEl('bookStatus').querySelector('input:not(:checked)').click();
    actions.append(switchTab);
  }else actions.append(bookLink('开始测验','quiz.html'));
  actions.append(bookLink('前往课程中心','courses.html'));
  list.append(node);
}
function answerDetails(q,wrong,label,wrongText=q.choices[wrong]){
  const details=document.createElement('details');
  details.className='review-answer';
  const row=(caption,index,text)=>{
    const choice=String.fromCharCode(65+Number(index))+'　'+text;
    const p=document.createElement('p');
    p.append(bookNode('span',caption),bookNode('strong',choice));
    return p;
  };
  details.append(bookNode('summary','查看答案与解析'),row(label,wrong,wrongText),row('正确答案',q.answer,q.choices[q.answer]),bookNode('p',q.why));
  return details;
}
function programDetails(record){
  const details=document.createElement('details'),diff=document.createElement('div');
  diff.className='saved-case';
  details.append(bookNode('summary','查看未通过的用例'),diff);
  for(const [label,value] of [['输入',record.input],['预期输出',record.expected],['实际输出',record.actual]]){
    const col=document.createElement('div');
    col.append(bookNode('h3',label),bookNode('pre',value===null?'（未取得输出）':value||'（空）'));
    diff.append(col);
  }
  details.append(bookNode('h3','当时的 C++ 代码'),bookNode('pre',record.code));
  return details;
}
function showList(all){
  const groups=rankedGroups(currentEntries);
  const list=bookEl('bookList');
  list.replaceChildren();
  if(!groups.size){showEmpty(list,all);return;}
  for(const [lesson,group] of groups){
    const section=document.createElement('section'),grid=document.createElement('div');
    section.className='book-group';grid.className='book-grid';
    const heading=bookNode('h2',reviewTopic(lesson));
    heading.append(bookNode('small',group.length+' 题'));
    section.append(heading,grid);
    list.append(section);
    for(const {q,record,source,animation,program} of group){
      const card=document.createElement('article');
      card.id='mistake-'+q.id;
      card.className='mistake-card';
      const label=source.startsWith('本课自测')?'本课自测 · '+source.split(' · ').at(-1):source;
      const meta=document.createElement('div');
      meta.className='mistake-meta';
      meta.append(bookNode('span',label),bookNode('small','累计答错 '+record.wrongCount+' 次'));
      const prompt=bookNode('p',q.prompt);
      prompt.className='mistake-prompt';
      const actions=document.createElement('div');
      actions.className='mistake-actions';
      const target='lesson.html?lesson='+lesson;
      const retry=program?target+'&case='+record.index+'#workspace':
        animation?target+'&retry='+encodeURIComponent(q.id)+'#visualStart':'#redo-'+q.id;
      actions.append(bookLink(program?'回到编辑器重做':animation?'从这一步重做':'重做此题',retry),
        lessonLinks(q.lessonIds,lesson));
      card.append(meta,prompt,actions);
      if(program)card.append(programDetails(record),caseHistory(record));
      else card.append(answerDetails(q,record.wrong,'上次错选',record.wrongText));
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
  bookEl('roundMenu').hidden=selectedStatus()!=='pending'||(!round&&!count);
  start.hidden=Boolean(active)||!count;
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
  const meter=bookEl('roundMeter');
  meter.hidden=!active;
  if(active){
    meter.max=round.ids.length;
    meter.value=Object.keys(round.answers).length;
  }
  bookEl('roundTitle').textContent=active?'本轮已完成 '+meter.value+' / '+meter.max+' 题':
    count?'本轮复习 '+count+' 题':'本轮复习已结束';
  bookEl('roundOffer').textContent=active?
    '提前结束会保留已提交的答案，未答题目仍在待复习列表中。':
    count?'优先复习常错题和最近答错的题。':'可以查看上一轮的答题情况。';
}
function showRedo({q,source},round){
  const same=currentRedo?.id===q.id && displayedRound===(round?.token??null);
  currentRedo=q;displayedRound=round?.token??null;
  bookEl('backToBook').href=round?'mistakes.html':'#';
  bookEl('roundProgress').hidden=!round;
  if(round)bookEl('roundProgress').textContent='本轮第 '+(round.index+1)+' / '+round.ids.length+' 题';
  if(!same){
    bookEl('redoTopic').textContent=reviewTopic(q.lessonIds[0]);
    bookEl('redoSource').textContent=source.startsWith('本课自测')?'本课自测 · '+source.split(' · ').at(-1):source;
    bookEl('redoPrompt').textContent=q.prompt;
    bookEl('redoFeedback').textContent='';
    bookEl('redoSubmit').disabled=true;
    bookEl('redoSubmit').hidden=false;
    bookEl('tryAgain').hidden=true;
    delete bookEl('redoForm').dataset.result;
    delete bookEl('redoFeedback').dataset.result;
    bookEl('roundNext').hidden=true;
    bookEl('redoChoices').replaceChildren(...q.choices.map((choice,i)=>{
      const label=document.createElement('label'),radio=document.createElement('input');
      radio.type='radio';radio.name='redo';radio.value=i;
      const letter=bookNode('span',String.fromCharCode(65+i));
      letter.className='choice-letter';
      label.append(radio,letter,bookNode('span',choice));
      return label;
    }));
    bookEl('redoLinks').replaceChildren(lessonLinks(q.lessonIds));
  }
  if(round && Object.hasOwn(round.answers,q.id))showAnswer(q,round.answers[q.id],round);
}
function showAnswer(q,choice,round){
  const right=Number(choice)===q.answer;
  const title=right?'答对了，这道题已归入“已掌握”。':
    '你选了 '+String.fromCharCode(65+Number(choice))+'，应选 '+String.fromCharCode(65+q.answer)+'。这道题仍需复习。';
  bookEl('redoFeedback').replaceChildren(bookNode('strong',title),bookNode('p',q.why));
  bookEl('redoForm').dataset.result=bookEl('redoFeedback').dataset.result=right?'right':'miss';
  bookEl('tryAgain').hidden=Boolean(round)||right;
  bookEl('redoSubmit').hidden=true;
  for(const input of bookEl('redoChoices').querySelectorAll('input')){
    input.parentNode.classList.toggle('is-answer',Number(input.value)===q.answer);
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
  for(const {q,source,program,animation} of misses){
    const card=document.createElement('article');
    card.className='mistake-card';
    const record=mistakeFor(q);
    const selected=round.answers[q.id];
    const previousText=selected===record?.wrong?record.wrongText:undefined;
    const compare=program?programDetails(record):answerDetails(q,selected,'本轮选择',previousText);
    const status=record?.mastered?'已掌握':'仍需复习';
    const id=q.lessonIds[0];
    const target='lesson.html?lesson='+id;
    const url=program?target+'&case='+record.index+'#workspace':
      animation?target+'&retry='+encodeURIComponent(q.id)+'#visualStart':'mistakes.html#redo-'+q.id;
    const actions=document.createElement('div');
    actions.className='mistake-actions';
    actions.append(bookLink('重做此题',url),lessonLinks(q.lessonIds));
    card.append(bookNode('small',source+' · '+status),bookNode('p',q.prompt),actions,compare);
    list.append(card);
  }
}
function renderBook(){
  const all=records();
  updateCount(all);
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
  bookEl('roundMenu').hidden=true;
  bookEl('bookStatusWrap').hidden=bookEl('bookList').hidden||!all.length;
  bookEl('bookFilters').hidden=bookEl('bookStatusWrap').hidden;
  bookEl('roundSummary').hidden=!completed;
  bookEl('redoView').hidden=!entry;
  if(entry){showRedo(entry,inRound?round:null);return;}
  currentRedo=null;displayedRound=null;
  if(completed){showRoundSummary(round);revealMistakeCards(bookEl('roundMisses'));return;}
  updateFilters(all);
  showRoundMenu(all,round);
  showList(all);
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
function applyFilters(){
  if(location.hash)history.replaceState(null,'',location.pathname+location.search);
  renderBook();
  if(window.scrollY>90)window.scrollTo(0,0);
}
function restoreFilters(){
  for(const name of ['status','source']){
    const saved=sessionStorage.getItem('cpp-book-'+name);
    const input=[...document.getElementsByName(name)].find(node=>node.value===saved);
    if(input)input.checked=true;
  }
  currentTopic=sessionStorage.getItem('cpp-book-topic')??'';
}
bookEl('bookStatus').onchange=bookEl('bookSource').onchange=()=>{
  bookEl('bookQuery').value='';
  applyFilters();
};
bookEl('bookQuery').oninput=filterTopicList;
bookEl('bookQuery').onkeydown=e=>{
  if(e.isComposing||!['ArrowDown','Enter'].includes(e.key))return;
  const first=bookEl('bookTopic').querySelector('button:not(:first-child):not([hidden])');
  if(!first)return;
  e.preventDefault();
  if(e.key==='Enter')first.click();
  else first.focus();
};
bookEl('bookTopic').onkeydown=e=>{
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  const buttons=[...e.currentTarget.querySelectorAll('button:not([hidden])')];
  e.preventDefault();
  const index=buttons.indexOf(e.target)+(e.key==='ArrowDown'?1:-1);
  if(index<0)bookEl('bookQuery').focus();
  else buttons[index]?.focus();
};
bookEl('tryAgain').onclick=()=>{
  currentRedo=null;
  renderBook();
  bookEl('redoChoices').querySelector('input').focus();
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
window.addEventListener('pageshow',event=>{
  if(event.persisted){restoreFilters();renderBook();}
});
window.addEventListener('storage',event=>{
  if(event.key===null || event.key.startsWith(mistakePrefix) || event.key===reviewRoundKey)renderBook();
});
restoreFilters();
renderBook();
