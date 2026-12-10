'use strict';
const mistakePrefix='cpp-mistake-v1-';
function mistakeFor(q){
  const raw=localStorage.getItem(mistakePrefix+q.id);
  return raw===null?null:JSON.parse(raw);
}
function recordChoice(q,choice){
  const index=q.choices.findIndex((_,i)=>String(i)===String(choice));
  if(index<0)return;
  if(index!==q.answer){
    localStorage.setItem(mistakePrefix+q.id,JSON.stringify({wrong:index,mastered:false}));
  }else{
    const previous=mistakeFor(q);
    if(previous && !previous.mastered){
      localStorage.setItem(mistakePrefix+q.id,JSON.stringify({...previous,mastered:true}));
    }
  }
}
