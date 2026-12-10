'use strict';
// Only the tab's current round is resumable. Persistent mastery lives in mistake-store.js.
const reviewRoundKey='cpp-review-round-v1';

function readReviewRound(){
  return JSON.parse(sessionStorage.getItem(reviewRoundKey));
}

function startReviewRound(ids){
  const questions=[...new Set(ids)].slice(0,5);
  if(!questions.length)return null;
  const token=crypto.getRandomValues(new Uint32Array(2)).join('-');
  const round={token,ids:questions,index:0,answers:{}};
  sessionStorage.setItem(reviewRoundKey,JSON.stringify(round));
  return round;
}

function submitRoundChoice(token,q,index){
  const round=readReviewRound();
  if(!round || round.token!==token || round.ids[round.index]!==q.id)return false;
  if(Object.hasOwn(round.answers,q.id) || !Number.isInteger(index) || index<0 || index>=q.choices.length)return false;
  recordChoice(q,index);
  round.answers[q.id]=index;
  sessionStorage.setItem(reviewRoundKey,JSON.stringify(round));
  return true;
}

function nextRoundQuestion(token,qid){
  const round=readReviewRound();
  if(!round || round.token!==token || round.ids[round.index]!==qid || !Object.hasOwn(round.answers,qid))return false;
  round.index++;
  sessionStorage.setItem(reviewRoundKey,JSON.stringify(round));
  return true;
}

function finishReviewRound(token){
  const round=readReviewRound();
  if(!round || round.token!==token || round.index>=round.ids.length)return false;
  round.index=round.ids.length;
  sessionStorage.setItem(reviewRoundKey,JSON.stringify(round));
  return true;
}
