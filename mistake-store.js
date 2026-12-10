'use strict';
// Use the assessment question ID for storage and the teaching lesson ID for navigation.
const reviewCatalog=new Map();
for(const [lesson,topic] of topicSets){
  topic.items.forEach((q,i)=>reviewCatalog.set(q.id,{q,source:'本课自测 · '+topic.title+' · 第 '+(i+1)+' 题'}));
}
for(const [label,ids] of courseUnits){
  const examKey='theory-v1-exam='+ids[0];
  examSets.get(ids[0]).forEach((q,i)=>reviewCatalog.set(q.id,{q,examKey,source:moduleTitle(label)+' · 综合测试第 '+(i+1)+' 题'}));
}
legacyQuestions.forEach((q,i)=>reviewCatalog.set(q.id,{q,source:'经典理论自测 · 第 '+(i+1)+' 题'}));
const algorithmTopics={
  4:'前缀和与区间查询',9:'无重复字符的滑动窗口',10:'哈希表与补数查找',
  16:'区间合并',18:'二分查找的上下界',19:'二分答案与可行性',
  23:'网格连通分量',24:'广度优先搜索与最短步数',27:'动态规划与不相邻选择',
  69:'前缀最低价与最大利润',70:'按位异或与成对抵消',71:'前缀频数统计',
  72:'连续上升段',73:'有序集合与去重',74:'字符集合与计数',76:'二分查找的下界',
  80:'0/1 背包',83:'矩阵递增路径与状态复用',84:'贪心匹配与交换论证',
  87:'小顶堆与贪心合并',89:'并查集判环',91:'回溯与排列去重',
  94:'拓扑排序与环检测',96:'Dijkstra 最短路',99:'Kruskal 与连通性',100:'拓扑排序与最早完成时间'
};
const reviewTopic=id=>topicSets.get(id)?.title??algorithmTopics[id];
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
// Older quizzes retain the latest choice. An exam choice is only graded after submission.
// Only import missing entries, so revisiting an old result never undoes a successful redo.
function importSavedMistakes(){
  for(const {q,examKey} of reviewCatalog.values()){
    if(examKey && localStorage.getItem(examKey)!=='submitted')continue;
    if(localStorage.getItem(mistakePrefix+q.id)!==null)continue;
    const saved=localStorage.getItem('theory-v1-'+q.id);
    if(saved!==null && saved!==String(q.answer))recordChoice(q,saved);
  }
}
importSavedMistakes();
