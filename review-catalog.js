'use strict';
// Use the assessment question ID for storage and the teaching lesson ID for navigation.
const reviewCatalog=new Map();
for(const [lesson,topic] of topicSets){
  topic.items.forEach((q,i)=>reviewCatalog.set(q.id,{q,source:'本课自测 · '+topic.title+' · 第 '+(i+1)+' 题'}));
}
for(const unit of [...assessmentUnits,...[32,30,37,48].map(key=>["旧版 · 语法复习",[key]])]){
  const [label,ids]=unit;
  const examKey='theory-v1-exam='+moduleId(unit);
  examSets.get(moduleId(unit)).forEach((q,i)=>reviewCatalog.set(q.id,{q,examKey,source:moduleTitle(label)+' · 综合测试第 '+(i+1)+' 题'}));
}
legacyQuestions.forEach((q,i)=>reviewCatalog.set(q.id,{q,source:'经典理论自测 · 第 '+(i+1)+' 题'}));
const algorithmTopics={
  112:"CMake 目标依赖",113:"OpenCV 二值掩膜",114:"Eigen 坐标变换",115:"ROS 2 话题",116:"Nav2 导航动作",
  102:"最长递增子序列",103:"编辑距离",104:"最长公共子序列",105:"区间动态规划",106:"多重背包",107:"树形动态规划",108:"状态压缩动态规划",109:"数位动态规划",110:"换根动态规划",111:"概率动态规划",
  1:'双指针归并',2:'原地压缩与写指针',5:'回文判断与双指针',6:'字符频数与异位词',
  7:'最长公共前缀',8:'定长滑动窗口',11:'频数统计与原序扫描',12:'栈与括号匹配',
  13:'单调栈与等待天数',14:'队列与时间窗口',15:'多关键字排序',17:'二分查找首个位置',
  20:'递归与树高',21:'队列与层序遍历',22:'根到叶的路径和',25:'动态规划与滚动状态',
  26:'网格最小路径和',28:'词频与排序',29:'最小覆盖窗口',45:'圆括号配对与边界检查',
  65:'锁顺序与有向环',66:'排序与阈值统计',75:'斐波那契递推',77:'最大子数组和',
  78:'连通区域染色',79:'二分答案与切割高度',81:'完全背包与最少硬币',82:'棋盘上的广度优先搜索',
  85:'并查集与连通性查询',86:'组合枚举与回溯',88:'回溯与括号剪枝',90:'扫描线与区间重叠',
  92:'带权并查集',93:'广度优先搜索与无权最短路',95:'拓扑序与优先队列',
  97:'Dijkstra 与信号传播',98:'最小生成树与边的选择',101:'Prim 与曼哈顿距离',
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
// Older quizzes retain the latest choice. An exam choice is only graded after submission.
// Only import missing entries, so revisiting an old result never undoes a successful redo.
function importSavedMistakes(){
  for(const {q,examKey} of reviewCatalog.values()){
    if(examKey && localStorage.getItem(examKey)!=='submitted')continue;
    if(localStorage.getItem(mistakePrefix+q.id)!==null)continue;
    const saved=localStorage.getItem('theory-v1-'+q.id);
    if(saved!==null && saved!==String(q.answer))recordChoice(q,saved,null);
  }
}
importSavedMistakes();
