// Shared by the catalog and the in-lesson picker. Only build the full-text
// index after a search so opening a course never has to parse every example.
function courseName(id){
  return syntaxTopics[id]?.[0] ?? problems[id][0];
}
function courseKey(text){
  return text.normalize('NFKC').toLowerCase().replaceAll('std::','')
    .replaceAll('ranges::views::','views::').replace(/\s+/g,'');
}
const ruleCodes=new Set(guideUnits.flatMap(group=>group.items.map(([ref])=>courseKey(ref))));
const topicAliases={
  '01背包':'0-1背包','零一背包':'0-1背包','二分法':'二分查找','二分搜索':'二分查找',
  '动规':'dp','动态规划':'dp','广搜':'bfs','宽搜':'bfs','深搜':'dfs','散列表':'哈希表',
  '计算复杂度':'复杂度','算法复杂度':'复杂度','指针与引用':'引用、指针与数组',
  '引用与指针':'引用、指针与数组','图遍历':'图搜索','语法基础':'语言基础',
  '独占指针':'unique_ptr','共享指针':'shared_ptr','弱指针':'weak_ptr',
  '内存管理':'资源管理与移动语义','并发编程':'线程同步与任务结果',
  '大根堆':'堆与优先队列','小根堆':'堆与优先队列',
  '入门':'写出第一个程序','第一节课':'第一行c++代码','第一课':'第一行c++代码',
  dsu:'并查集',mst:'最小生成树'
};
const courseText=new Map();
function searchText(id){
  if(!courseText.has(id)){
    const external=platformLessons[id-platformStart];
    const ticket=lifetimeCourse[id-lifetimeStart];
    const code=demos[id].code;
    const step=syntaxSteps.get(id);
    const tags=[
      courseName(id),problems[id][0],...topicsFor(id),topicSets.get(id)?.title,lessons[id][0],
      volume[id-originalCount]?.[1],external?.topic,external?.id,external?.source,
      nativeChapters.get(id)?.files.flat().join(' '),step?.bad,step?.good,code
    ];
    if(id===capstoneId)tags.push('OpenCV Eigen ROS 2 Nav2 综合项目 BFS');
    if(ticket)tags.push('Ticket',ticketSection(id).title,ticket.topic,ticket.reason,ticket.native);
    if(ticketLabs.has(id))tags.push('Ticket 售票系统',ticketLabs.get(id).goal);
    if(/\b(?:unique_ptr|shared_ptr|weak_ptr|make_shared|make_unique)\b/.test(code))tags.push('智能指针');
    if(external)tags.push(external.source+' '+external.id);
    for(const [ref,,note] of lessonNotes.get(id)??[])tags.push(ref,note);
    courseText.set(id,courseKey(tags.filter(Boolean).join(' ')));
  }
  return courseText.get(id);
}
function matchCourses(sections,input){
  // Prefix a glossary label with # to distinguish it from a C++ identifier.
  const raw=courseKey(input);
  const labeled=raw.startsWith('#')&&ruleCodes.has(raw.slice(1));
  const key=labeled?raw.slice(1):raw;
  const query=Object.hasOwn(topicAliases,key)?topicAliases[key]:key;
  const terms=query===key?input.trim().split(/\s+/).map(courseKey):[query];
  const standardName=/^std::/i.test(input.trim())&&/^[a-z_]\w*$/.test(query);
  const rule=labeled||(ruleCodes.has(query)&&/[.\u4e00-\u9fa5]/.test(query))||/^[a-z]+(?:\.[a-z]+)*\.\d+$/.test(query);
  const matches=new Map(),exact=new Map(),named=new Map(),specific=new Map();
  const methodAliases={
    bfs:'广度优先搜索',dfs:'深度优先搜索',dp:'动态规划',lis:'最长递增子序列',lcs:'最长公共子序列',
    '二叉树':'二叉树遍历','二分':'二分','哈希':'哈希表','背包':'背包','贪心':'贪心'
  };
  const method=Object.hasOwn(methodAliases,query)?methodAliases[query]:query;
  const related=new Set();
  if(query&&!rule)for(const [name,ids] of syntaxUnits){
    if(courseKey(moduleTitle(name))===query)for(const id of ids)related.add(id);
  }
  const stage=courseStages.find(s=>query===courseKey(s.title)||query==='阶段'+s.number||
    query==='阶段'+String(s.number).padStart(2,'0')||query==='c++20'&&s.title.startsWith('C++20'));
  if(stage)for(const [,ids] of stage.units){
    for(const id of ids)related.add(id);
  }
  if(query&&!rule)for(const family of algorithmFamilies){
    for(const [name,ids] of family.units){
      if(courseKey(name)===method || (Object.hasOwn(methodAliases,query) && (family.title+name).includes(method)) ||
        (query==='图搜索'&&['广度优先搜索','深度优先搜索'].includes(name))){
        for(const id of ids)related.add(id);
      }
    }
  }
  for(const section of sections)for(const unit of section.units){
    const [label,ids]=unit;
    const group=courseKey(moduleTitle(label));
    const aliases=(section.name+label).includes('动态规划')?'DP':label==='广度优先搜索'?'BFS':label==='深度优先搜索'?'DFS':'';
    const category=courseKey(section.name+label+aliases);
    for(const id of ids){
      if(!query){matches.set(id,'');continue;}
      if(rule){
        const ref=lessonNotes.get(id)?.find(([key])=>courseKey(key)===query);
        if(ref)matches.set(id,ref[0]);
        continue;
      }
      if(group===query)named.set(id,'');
      // Qualified queries also find a class member (vector::reserve) or a
      // specialization (vector<Show>), but never the suffix of unordered_map.
      if((standardName&&topicsFor(id).some(t=>t.toLowerCase().match(/[a-z_]\w*/g)?.includes(query)))||
         (['bfs','dfs','dp','lcs','lis'].includes(query)&&related.has(id)))specific.set(id,'');
      if(related.has(id)||courseKey(courseName(id)).includes(query)||group.includes(query)||
          topicsFor(id).some(topic=>courseKey(topic).includes(query)))exact.set(id,'');
      if(terms.every(term=>category.includes(term)||searchText(id).includes(term)))matches.set(id,'');
    }
  }
  // A named topic is more useful than every incidental use in example code.
  if(sections!==courseStages&&named.size)return named;
  if(specific.size)return specific;
  return exact.size?exact:matches;
}
function lessonLink(id,unit=null,anchor='',rule=''){
  let url=unit?drillLesson(unit,id,anchor):'lesson.html?lesson='+id+(anchor?'#'+anchor:'');
  if(rule)url=url.split('#')[0]+'&rule='+encodeURIComponent(rule)+'#ruleFocus';
  return url;
}
