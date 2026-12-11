const get=id=>document.getElementById(id);
function element(tag,text){
  const node=document.createElement(tag);
  node.textContent=text;
  return node;
}
function link(text,href){
  const anchor=element('a',text);
  anchor.href=href;
  return anchor;
}
const catalogEntries=[];
const savedLessonId=localStorage.getItem('lesson');
const savedCourse=savedLessonId!==null && /^\d+$/.test(savedLessonId) && problems[Number(savedLessonId)] ? Number(savedLessonId):null;
const passed=id=>localStorage.getItem('passed'+id)==='1';
const resume=savedCourse??courseUnits[0][1][0];
get('resumeCourse').textContent=(savedCourse===null?'开始学习 · ':'继续学习 · ')+problems[resume][0];
get('resumeCourse').href='lesson.html?lesson='+resume;
get('catalogSummary').textContent=courseUnits.length+' 个模块 · '+problems.length+' 节课 · 已通过 '+problems.filter((_,id)=>passed(id)).length+' 道编程练习';
for(const [title,symbol,stages] of [
  ['语法复习','{ }',courseStages.slice(0,1)],
  ['算法学习','O(n)',courseStages.slice(1,3)],
  ['工程实践','C++',courseStages.slice(3)]
]){
  const panel=element('div','');
  panel.className='path-card';
  const mark=element('span',symbol);
  mark.className='path-mark';
  mark.setAttribute('aria-hidden','true');
  const modules=stages.flatMap(stage=>stage.units);
  const count=modules.reduce((total,[,ids])=>total+ids.length,0);
  const actions=element('div','');
  actions.className='path-actions';
  for(const stage of stages){
    const anchor=link(stages.length===1?'查看'+stage.name+'模块':stage.name,'#stage-'+(courseStages.indexOf(stage)+1));
    actions.append(anchor);
  }
  panel.append(mark,element('h2',title),element('p',modules.length+' 个模块 · '+count+' 节课'),actions);
  get('stageLinks').append(panel);
}
for(const [stageIndex,stage] of courseStages.entries()){
  const section=document.createElement('section');
  section.id='stage-'+(stageIndex+1);
  section.className='catalog-stage';
  section.append(element('h2',stage.name));
  const cards=document.createElement('div');
  cards.className='module-grid';
  for(const [label,ids] of stage.units){
    const first=ids[0],title=moduleTitle(label),[objective]=moduleGuides[first];
    const card=document.createElement('article');
    card.className='module-card';
    card.append(element('h3',title),element('p',objective));
    const status=element('small',ids.filter(passed).length+' / '+ids.length+' 道编程练习已通过');
    const meter=document.createElement('progress');
    meter.max=ids.length;
    meter.value=ids.filter(passed).length;
    meter.setAttribute('aria-label',title+'编程练习通过进度');
    const contents=document.createElement('details');
    const list=document.createElement('ol');
    contents.append(element('summary','查看 '+ids.length+' 节课'),list);
    const entries=ids.map(id=>{
      const item=document.createElement('li');
      const name=problems[id][0],external=platformLessons[id-platformStart];
      const entry=link(name,'lesson.html?lesson='+id);
      item.append(entry);
      if(passed(id))item.append(element('small','已通过'));
      list.append(item);
      const tags=[stageIndex===0?'语法复习':stageIndex===3?'工程实践':'算法学习',stage.name,title,name,lessons[id][0],volume[id-originalCount]?.[1],external?.id,external?.source,external?.topic];
      const ticket=lifetimeCourse[id-lifetimeStart];
      if(ticket)tags.push('Ticket',ticketSection(id).title,ticket.topic,ticket.reason,ticket.native);
      const pointers=demos[id].code.match(/\b(?:unique_ptr|shared_ptr|weak_ptr|make_shared|make_unique)\b/g);
      if(pointers)tags.push('智能指针',...pointers);
      if(external)tags.push(external.source+' '+external.id);
      return {item,keywords:tags.filter(Boolean).join(' ').toLowerCase()};
    });
    const footer=document.createElement('div');
    footer.className='module-actions';
    footer.append(link('进入模块','lesson.html?lesson='+first),link('综合测试','quiz.html?exam='+first));
    card.append(status,meter,contents,footer);cards.append(card);
    catalogEntries.push({section,card,contents,entries});
  }
  section.append(cards);get('catalogStages').append(section);
}
let searching=false;
get('courseSearch').oninput=e=>{
  const query=e.target.value.trim().toLowerCase();
  const terms=query.split(/\s+/);
  let total=0;
  for(const mod of catalogEntries){
    if(query&&!searching)mod.wasOpen=mod.contents.open;
    let count=0;
    for(const {item,keywords} of mod.entries){
      const match=terms.every(term=>keywords.includes(term));
      item.hidden=!match;
      if(match)count++;
    }
    mod.card.hidden=count===0;
    if(query)mod.contents.open=true;
    else if(searching)mod.contents.open=mod.wasOpen;
    total+=count;
  }
  for(const section of get('catalogStages').children){
    section.hidden=!section.querySelector('.module-card:not([hidden])');
  }
  searching=Boolean(query);
  if(searching)document.querySelectorAll('.entered').forEach(card=>card.classList.remove('entered'));
  get('stageLinks').hidden=searching;
  get('resultsCount').hidden=!searching;
  get('resultsCount').textContent=total?'找到 '+total+' 节课':'没有匹配的课程。可以试试“引用”“二分”或平台题号。';
};

// Animate on first entry. Static cards stay accessible before the observer runs.
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    let position=0;
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      observer.unobserve(entry.target);
      if(searching || matchMedia('(prefers-reduced-motion: reduce)').matches)continue;
      entry.target.style.setProperty('--entry-delay',Math.min(position++,3)*65+'ms');
      const card=entry.target;
      card.classList.add('entered');
      card.addEventListener('animationend',()=>card.classList.remove('entered'),{once:true});
    }
  },{threshold:0});
  for(const card of document.querySelectorAll('.path-card,.module-card'))observer.observe(card);
}
