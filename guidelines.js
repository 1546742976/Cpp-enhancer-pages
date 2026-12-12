'use strict';
const byId=id=>document.getElementById(id);
const search=byId('findRule'), picker=byId('chapter'), unread=byId('unread');
const url=new URL(location.href);
const original='https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#';
const readPrefix='cpp-guide-read:';
function node(tag,text){
  const el=document.createElement(tag);
  if(text)el.textContent=text;
  return el;
}
function sourceLink(title,anchor){
  const link=node('a',title);
  link.href=original+anchor;
  link.target='_blank';
  link.rel='noopener';
  return link;
}
const courseForRule=new Map();
for(const [id,rows] of lessonNotes){
  for(const row of rows)if(!courseForRule.has(row))courseForRule.set(row,id);
}
const groups=guideUnits.map(({title,items},i)=>{
  const key=items[0][1];
  picker.add(new Option(title,key));
  const section=node('details'), summary=node('summary',title), status=node('small');
  summary.append(status);
  section.append(summary);
  byId('guideList').append(section);
  const entries=items.map(([id,anchor,description,state],j)=>{
    const row=node('div'), done=node('input'), label=node('label');
    row.className='guide-row';
    done.type='checkbox';
    done.id='read-'+i+'-'+j;
    label.htmlFor=done.id;
    if(state)label.append(node('small',state));
    label.append(description);
    const storageKey=readPrefix+anchor+'|'+id;
    done.checked=localStorage.getItem(storageKey)==='1';
    done.addEventListener('change',()=>{
      if(done.checked)localStorage.setItem(storageKey,'1');
      else localStorage.removeItem(storageKey);
      filter(false);
    });
    const link=sourceLink(id,anchor);
    link.title='阅读原文 · '+id;
    const target=courseForRule.get(items[j]);
    const course=node('a',(syntaxTopics[target]?.[0]??'对应课程')+' ›');
    course.href='lesson.html?lesson='+target+'&rule='+encodeURIComponent(id)+'#ruleFocus';
    const body=node('div');
    body.append(label,course);
    row.append(done,link,body);
    section.append(row);
    return {row,done,id:id.toLowerCase(),keywords:[title,id,anchor,description,state].join(' ').toLowerCase()};
  });
  return {key,entries,section,status};
});
for(const [title,anchor,children] of guideChapters){
  const row=node('article');
  row.append(sourceLink(title,anchor));
  for(const [name,id] of children)row.append(sourceLink(name,id));
  byId('original').append(row);
}
function filter(expand){
  const query=search.value.trim().toLowerCase();
  const terms=query.split(/\s+/);
  const exact=/^[a-z]+(?:\.[a-z]+)*\.\d+$/.test(query);
  let count=0, read=0, total=0, first=true;
  for(const {section,entries,key,status} of groups){
    let hits=0, completed=0;
    for(const {row,done,id,keywords} of entries){
      const match=exact?id===query:terms.every(term=>keywords.includes(term));
      row.hidden=!match || (unread.checked && done.checked);
      if(!row.hidden)hits++;
      if(done.checked)completed++;
    }
    total+=entries.length;
    read+=completed;
    status.textContent=completed+' / '+entries.length+' 已读';
    section.hidden=!hits || Boolean(picker.value && picker.value!==key);
    if(section.hidden)continue;
    if(expand)section.open=first || Boolean(query || picker.value);
    first=false;
    count+=hits;
  }
  byId('result').textContent=(count?'显示 '+count+' 项':'没有匹配项')+' · 已读 '+read+' / '+total;
  for(const [name,value] of [['q',search.value.trim()],['unit',picker.value],['unread',unread.checked?'1':'']]){
    if(value)url.searchParams.set(name,value);
    else url.searchParams.delete(name);
  }
  history.replaceState(null,'',url);
}
picker.value=url.searchParams.get('unit')||'';
if(picker.selectedIndex<0)picker.selectedIndex=0;
search.value=url.searchParams.get('q')||'';
unread.checked=url.searchParams.get('unread')==='1';
for(const el of [picker,unread,search])el.oninput=()=>filter(true);
byId('clearFilters').onclick=()=>{
  search.value=picker.value='';
  unread.checked=false;
  filter(true);
};
filter(true);
