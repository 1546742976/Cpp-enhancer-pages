'use strict';
const mistakePrefix='cpp-mistake-v1-';
function mistakeFor(q){
  const raw=localStorage.getItem(mistakePrefix+q.id);
  if(raw===null)return null;
  const record=JSON.parse(raw);
  // Older records preserve one known wrong choice but have no timestamp.
  return {wrongCount:1,lastWrongAt:null,...record};
}
function recordChoice(q,choice,answeredAt=Date.now()){
  const index=q.choices.findIndex((_,i)=>String(i)===String(choice));
  if(index<0)return;
  const previous=mistakeFor(q);
  if(index!==q.answer){
    const wrongCount=(previous?.wrongCount??0)+1;
    localStorage.setItem(mistakePrefix+q.id,JSON.stringify({wrong:index,mastered:false,wrongCount,lastWrongAt:answeredAt}));
  }else if(previous && !previous.mastered){
    localStorage.setItem(mistakePrefix+q.id,JSON.stringify({...previous,mastered:true}));
  }
}
