// Alternate directories point at the same immutable lessons and progress keys.
// Keep these independent of the 13-stage order and the historical exam numbers.
const syntaxParts=[
  [138,'基本类型与控制流',320,321,189,190,300,301,302,322,191,192,188,0],
  [139,'函数与重载',58,32,193,303,245,323,324],
  [140,'引用、指针与数组',39,304,195,196,211,326],
  [141,'string、vector 与范围 for',171,197,198,3,43,202,173,212,213,214,47,44,325,328],
  [142,'类与对象',30,200,57,117,309,31,33,120,327],
  [143,'继承与多态',306,35,207,330],
  [144,'运算符重载',34,307],
  [145,'命名空间、别名与枚举',203,308,204,329],
  [146,'异常与异常安全',118,227,335],
  [147,'auto 与 decltype',208,209],
  [148,'统一初始化',310,210],
  [149,'默认成员与特殊成员函数',201,305],
  [150,'右值引用与移动语义',60,61,121,226,122],
  [151,'智能指针',40,56,41,119,62,42,63,123,124,125,336],
  [152,'Lambda 表达式',59,37,218,311,38],
  [153,'std::function',219],
  [154,'结构化绑定',205,206,217,46,64],
  [155,'现代值类型与字符串视图',187,228,229,230,178,231,337,338],
  [156,'函数模板与类模板',36,67,233,234,339],
  [157,'参数包与完美转发',235,236,340],
  [158,'折叠表达式与 if constexpr',238,312,232],
  [159,'type_traits',237,275],
  [160,'concepts 与 requires',313,250,345],
  [161,'ranges 与视图',251,314,252,182,253,346],
  [162,'三路比较 <=>',254],
  [163,'consteval 与 constinit',256,255],
  [164,'线程同步与任务结果',126,48,127,315,316,246,49,50,130,65,68,128,131,132,133,134,135,136,52,55,129,186,247,248,317,249,51,53,54,343,344],
  [165,'C++20 并发协作',257,318,258,259,260,183],
  [166,'协程',261,262,319],
  [167,'模块',263],
  [168,'C++23 常用语法',264,265,266,267,348]
];
const syntaxUnits=syntaxParts.map(([id,title,...other],i)=>[
  String(i+1).padStart(2,'0')+' · '+title,[id,...other]
]);
const syntaxFamilies=syllabus.map(([name,,,block],i)=>{
  const units=block.map(c=>syntaxUnits.find(([,ids])=>ids[0]===c.id));
  return {number:i+1,range:name.split(' · ')[0],title:moduleTitle(name),name,units,
    goal:[
      '从表达式和函数开始，再练习引用、指针和容器的访问方式。',
      '用构造和析构管理对象，沿虚函数调用和异常路径追踪控制流。',
      '区分副本、引用和所有者，跟踪初始化、移动与资源释放。',
      '把操作作为值传递，再拆分复合返回值，判断借用是否安全。',
      '从函数模板入手，尝试类型推导、参数包展开和编译期选择。',
      '让类型约束、范围管道、比较规则和常量求值各自承担明确的任务。',
      '先保护共享状态，再组织异步任务、等待、停止和多线程协作。',
      '观察暂停与恢复，划分模块接口，再试用 C++23 的常用库和语言特性。'
    ][i]};
});
function syntaxUnitFor(id){return syntaxUnits.find(([,ids])=>ids.includes(id));}

// Within each method, begin with the basic operation and then vary a constraint.
// Where a whole module already matches a method, reuse its ordered list.
function family(title,goal,groups){
  return {title,goal,units:groups.map(group=>{
    if(typeof group==='string'){
      const [name,ids]=courseUnits.find(([name])=>name===group);
      return [name,ids];
    }
    const [name,...ids]=group;
    return [name,ids];
  })};
}
const algorithmFamilies=[
  family('基础方法','先估算工作量，再从枚举、递归、递推和二进制表示中选择解法。',[
    ['复杂度与枚举',169,274,194],
    ['递归',170,199],
    ['递推与连续段',75,72],
    '位运算'
  ]),
  family('查找与排序','对照标准算法和手写实现，区分查找元素、查找边界和搜索可行答案。',[
    ['线性查找与计数',214,221,222],
    ['复制与变换',220,223,224,176,334],
    ['删除与去重',177,225,333],
    ['排序',175,38,172,15,239,66],
    '部分排序与第 K 项','有序归并','集合运算',
    ['二分查找',17,76,179,277,279,18,341],
    ['二分答案',19,79,342]
  ]),
  family('数组与字符串','观察左右边界如何移动，比较前缀表、频数表和哈希表分别适合哪些查询。',[
    ['双指针',5,2,3],['滑动窗口',8,9,29],['字符串匹配',7,272],
    '前缀和',['频数统计',74,46,71,73],['哈希表',174,215,216,6,11,10,331,332]
  ]),
  family('栈、队列与树','先掌握元素进出的顺序，再用这个顺序维护候选或遍历树。',[
    ['括号匹配',45,12],['队列',44,212,14],'单调栈','堆与优先队列','二叉树遍历'
  ]),
  family('贪心、区间与回溯','判断一次选择能否确定下来，比较合并覆盖、统计重叠和撤销选择。',[
    ['贪心',69,84],'区间合并','扫描线','回溯'
  ]),
  family('图搜索与图论','先分清可达性和最短距离，再处理动态连通、依赖顺序和最小连通代价。',[
    ['广度优先搜索',78,23,24,93,82,347,348],'深度优先搜索','并查集',
    ['拓扑排序',94,95,65,100],'最短路','最小生成树'
  ]),
  family('动态规划与背包','写清状态、初值和遍历方向。用同一类问题对比一次、无限次和有限次选择。',[
    '线性动态规划','网格动态规划','记忆化搜索与递推','0-1 背包','完全背包','多重背包'
  ]),
  family('序列与区间动态规划','分清子序列和连续区间，比较前缀状态、最小结尾和区间断点。',[
    '最长递增子序列','最长公共子序列','编辑距离','区间动态规划'
  ]),
  family('动态规划进阶','把状态扩展到子树、根的位置、集合、数位上界和概率分布。',[
    '树形动态规划','换根动态规划','状态压缩动态规划','数位动态规划','概率动态规划'
  ])
].map((group,i)=>({...group,number:i+1,name:group.title}));
const algorithmUnits=algorithmFamilies.flatMap(s=>s.units);
// A project route has its own return link but shares the original exercises.
const projectFamilies=[
  [0,3,'售票与计价','从一笔订单开始，逐步加入票号、场次和折扣。'],
  [4,7,'验票与订单管理','用容器核对进站记录，整理流水，再处理退票和订单查询。'],
  [8,10,'批量结算与调度','将计价函数复用于批量订单，计算运力并让窗口安全协作。'],
  [11,12,'票据与换乘','用现代 C++ 生成结算单，再为乘客规划换乘路线。']
].map(([start,end,title,goal],i)=>{
  const units=courseStages.slice(start,end+1).map(stage=>{
    const [name,ids]=stage.units.at(-1);
    return [name,ids];
  });
  return {number:i+1,title,name:title,goal,units};
});
const projectUnits=projectFamilies.flatMap(s=>s.units);
const catalogs={modules:courseStages,syntax:syntaxFamilies,algorithms:algorithmFamilies,projects:projectFamilies};
const drillIndex=new Map();
const drillInfo=new Map();
for(const [mode,sections] of Object.entries(catalogs)){
  const prefix={modules:'',syntax:'syntax-',algorithms:'algo-',projects:'project-'}[mode];
  for(const section of sections)for(const unit of section.units){
    const key=prefix+unit[1][0];
    drillIndex.set(key,unit);
    drillInfo.set(unit,{mode,key,section});
  }
}
function drillKey(unit){return drillInfo.get(unit).key;}
function drillUnit(value,lesson){
  // Bookmarked links from before the introductory units were split.
  const previous={'188':[188,189,0],'190':[190,300,301,302,138],'191':[191,192]};
  if(Object.hasOwn(previous,value)){
    const group=previous[value];
    const id=group.includes(Number(lesson))?Number(lesson):group[0];
    return courseUnits.find(([,ids])=>ids.includes(id));
  }
  return drillIndex.get(value)??null;
}
function drillCatalog(unit){
  const {mode,key}=drillInfo.get(unit);
  return 'courses.html?mode='+mode+'#module-'+key;
}
function drillLesson(unit,id,section='exercise'){
  return 'lesson.html?lesson='+id+'&module='+drillKey(unit)+'#'+section;
}
function drillQuiz(unit){return 'quiz.html?module='+drillKey(unit);}
function topicQuizLink(id,unit){
  const origin=unit?.[1].includes(id)?'&fromModule='+drillKey(unit):'';
  return 'quiz.html?lesson='+id+origin;
}
function drillLabel(unit){
  return {syntax:'语法',algorithms:'算法',modules:'模块',projects:'实战'}[drillInfo.get(unit).mode];
}
