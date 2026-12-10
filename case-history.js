'use strict';

const attemptPrefix=id=>'cpp-attempt-v1:'+id+':';
function caseAttempts(id){
  const prefix=attemptPrefix(id);
  return Object.keys(localStorage).filter(key=>key.startsWith(prefix)).sort()
    .map(key=>JSON.parse(localStorage.getItem(key)));
}
function appendAttempt(id,original,attempt){
  const prefix=attemptPrefix(id);
  if(!Object.keys(localStorage).some(key=>key.startsWith(prefix)))attempt.original=original;
  const nonce=crypto.getRandomValues(new Uint32Array(2)).join('-');
  const key=prefix+String(attempt.time).padStart(14,'0')+':'+nonce;
  localStorage.setItem(key,JSON.stringify(attempt));
  window.dispatchEvent(new CustomEvent('case-history',{detail:id}));
}

// Trim common ends, then align matching lines by longest common subsequence.
// Bound the comparison table for very large pasted programs.
function changedLines(before,after){
  if(before===after)return [];
  const a=before.split('\n'),b=after.split('\n'),changes=[];
  let start=0,endA=a.length,endB=b.length;
  while(start<endA && start<endB && a[start]===b[start])start++;
  while(endA>start && endB>start && a[endA-1]===b[endB-1]){endA--;endB--;}
  const rows=endA-start,cols=endB-start,stride=cols+1;
  const align=rows && cols && (rows+1)*stride<=2000000?new Uint32Array((rows+1)*stride):null;
  if(align){
    for(let i=rows-1;i>=0;i--)for(let j=cols-1;j>=0;j--){
      const pos=i*stride+j;
      align[pos]=a[start+i]===b[start+j]?1+align[pos+stride+1]:Math.max(align[pos+1],align[pos+stride]);
    }
  }
  let i=0,j=0;
  while(i<rows || j<cols){
    const pos=i*stride+j;
    if(i<rows && j<cols && a[start+i]===b[start+j]){i++;j++;continue;}
    if(i<rows && (j===cols || !align || align[pos+stride]>=align[pos+1])){
      changes.push(['删除',start+i+1,a[start+i++]]);continue;
    }
    changes.push(['新增',start+j+1,b[start+j++]]);
  }
  return changes;
}
function historyNode(tag,text){
  const node=document.createElement(tag);
  node.textContent=text;
  return node;
}
function historyDisclosure(label){
  const box=document.createElement('details');
  box.append(historyNode('summary',label));
  return box;
}
function caseHistory(record){
  const id=caseId(record.lesson,record.index),box=historyDisclosure('重做历史');
  box.className='case-history';
  const list=document.createElement('div');
  box.append(list);
  function refresh(){
    if(!box.open)return;
    list.replaceChildren();
    const attempts=caseAttempts(id);
    if(!attempts.length)list.append(historyNode('p','暂无记录。点击「重跑此用例」后，可在这里查看结果与代码改动。'));
    for(let i=attempts.length-1;i>=0;i--){
      const attempt=attempts[i],row=historyDisclosure('第 '+(i+1)+' 次 · '+attempt.status+' · '+new Date(attempt.time).toLocaleString('zh-CN',{hour12:false}));
      row.className='attempt-row';
      row.dataset.passed=String(attempt.status==='通过');
      row.ontoggle=()=>{
        if(!row.open || row.children.length>1)return;
        row.append(historyNode('h4','实际输出'),historyNode('pre',attempt.actual===null?'（未取得程序输出）':attempt.actual||'（空输出）'));
        if(attempt.message)row.append(historyNode('pre',attempt.message));
        const diff=historyDisclosure(i?'与上次重跑对比':'与原错例代码对比');
        diff.ontoggle=()=>{
          if(!diff.open || diff.children.length>1)return;
          const changes=changedLines(i?attempts[i-1].code:attempt.original??record.code,attempt.code);
          if(!changes.length)diff.append(historyNode('p','代码没有变化。'));
          for(const [kind,n,line] of changes){
            const block=historyNode('pre',kind+' L'+n+'  '+line);
            block.className=kind==='新增'?'diff-add':'diff-remove';
            diff.append(block);
          }
        };
        const code=historyDisclosure('查看此次完整代码');
        code.append(historyNode('pre',attempt.code));row.append(diff,code);
      };
      list.append(row);
    }
  }
  box.ontoggle=refresh;
  box.dataset.caseHistory=id;
  box.addEventListener('refresh-history',refresh);
  return box;
}
function refreshCaseHistory(id){
  for(const box of document.querySelectorAll('[data-case-history]')){
    if(!id || box.dataset.caseHistory===id)box.dispatchEvent(new Event('refresh-history'));
  }
}
window.addEventListener('case-history',event=>refreshCaseHistory(event.detail));
window.addEventListener('storage',event=>{
  if(!event.key || event.key.startsWith('cpp-attempt-v1:'))refreshCaseHistory();
});
