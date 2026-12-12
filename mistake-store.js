'use strict';
const mistakePrefix='cpp-mistake-v1-';
function mistakeFor(q){
  const raw=localStorage.getItem(mistakePrefix+q.id);
  if(raw===null)return null;
  const record=JSON.parse(raw);
  // Old prediction records only stored a position. Reconstruct what the
  // learner actually picked, even if a distractor has since been rewritten.
  if(record.wrong!=null){
    record.wrongText??=q.legacyChoices?.[record.wrong]??q.choices?.[record.wrong];
  }
  // Older records preserve one known wrong choice but have no timestamp.
  return {wrongCount:1,lastWrongAt:null,...record};
}
function recordChoice(q,choice,answeredAt=Date.now()){
  const index=q.choices.findIndex((_,i)=>String(i)===String(choice));
  if(index<0)return;
  const previous=mistakeFor(q);
  if(index!==q.answer){
    const wrongCount=(previous?.wrongCount??0)+1;
    localStorage.setItem(mistakePrefix+q.id,JSON.stringify({
      wrong:index,wrongText:q.choices[index],mastered:false,wrongCount,lastWrongAt:answeredAt
    }));
  }else if(previous && !previous.mastered){
    localStorage.setItem(mistakePrefix+q.id,JSON.stringify({...previous,mastered:true}));
  }
}

const caseId=(lesson,index)=>'codecase-'+lesson+'-'+index;
function programmingRecords(){
  return Object.keys(localStorage).filter(key=>key.startsWith(mistakePrefix+'codecase-'))
    .map(key=>JSON.parse(localStorage.getItem(key)));
}
function saveCaseVerdict(snapshot,correct,keepSnapshot){
  const {lesson,index}=snapshot,id=caseId(lesson,index);
  const previous=mistakeFor({id});
  if(correct && (!previous || previous.mastered))return;
  const record=correct?{...previous,mastered:true}:{
    ...(keepSnapshot && previous?previous:snapshot),mastered:false,
    wrongCount:(previous?.wrongCount??0)+1,lastWrongAt:Date.now()
  };
  localStorage.setItem(mistakePrefix+id,JSON.stringify(record));
  if(!correct && !keepSnapshot)localStorage.removeItem('draft-'+id);
}
