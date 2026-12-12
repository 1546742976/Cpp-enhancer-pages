const syllabus=[
 [1,4,'基本类型、函数、引用与容器'],
 [5,9,'类、多态、运算符与异常'],
 [10,14,'推导、初始化、移动与智能指针'],
 [15,18,'Lambda、结构化绑定与值类型'],
 [19,22,'模板、完美转发与类型特征'],
 [23,26,'C++20 约束、范围与编译期计算'],
 [27,28,'并发语法与线程协作'],
 [29,31,'协程、模块与 C++23']
].map(([first,last,title])=>{
 const block=chapters.slice(first-1,last);
 const range=String(first).padStart(2,'0')+'–'+String(last).padStart(2,'0');
 return [range+' · '+title,block.flatMap(c=>[c.id,...c.follow]),block[0].id,block];
});
const units=[
  ['算法学习 ① · 数组、字符串与常用容器',[1,2,5,6,7,8,9,10,11,12,45,13,14,4]],
  ['算法学习 ② · 排序、二分与区间',[15,66,16,17,18,19]],
  ['算法学习 ③ · 树、图与动态规划',[20,21,22,23,24,65,25,26,27,28,29]]
];
const miniExercises=new Set([0,3,46]);
const advancedUnits=[
  ['算法进阶 · LeetCode 精选',[69,70,102,103,104,105,108,109,110,111]],
  ['算法进阶 · 洛谷 精选',[71,72,106,107]],
  ['算法进阶 · 牛客 精选',[73,74]],
  ['算法进阶 · 二分、动态规划与图搜索 · 由易到难',[75,76,77,78,79,80,81,82,83]],
  ['算法进阶 · 贪心、回溯与并查集 · 由易到难',[84,85,86,87,88,89,90,91,92]],
  ['算法进阶 · 最短路、最小生成树与拓扑排序 · 由易到难',[93,94,95,96,97,98,99,100,101]]
];
const engineeringUnit=["各种库 · 构建、视觉与机器人",[112,113,114,115,116]];
const projectUnit=['综合 · 地图目标导航',[137]];

// Reordered modules retain their original assessment and progress keys.
function moduleId([,ids,originalId]){
  return originalId ?? ids[0];
}
const moduleGuides={
  137:['把地图识别、坐标转换和路径搜索串成一次导航任务，再用仿真轨迹复核结果。','地图任务交给工作线程后，哪些数据需要独立保存，何时才能判断导航成功？'],
  112:["用 CMake 构建程序，处理图像与坐标，再观察 ROS 2 消息和 Nav2 导航反馈。","追踪一个输入从本地库、消息到导航反馈的表示与生命周期。"],
  32:['先在 main 中用变量和分支处理输入，再提取函数，选择传参方式，最后用重载和模板复用逻辑。','把一个按值形参改成引用，预测调用后哪一个变量会变。'],
  30:['把数据封装成类，跟踪构造和析构，再用 RAII、移动和智能指针管理资源。','释放最后一个外部指针后，哪个对象仍然存活？用所有权关系解释。'],
  37:['先把对象存入 vector，观察增删时的迭代器变化，再用 Lambda 排序、去重，按访问方式选择容器。','删除两个相邻元素时，下一轮迭代应从哪里开始？'],
  48:['把线程事件排成时间线，分别核验同步、结果归属和对象寿命。','任务完成顺序改变后，哪些结果可以变化，哪些必须保持一致？'],
  1:['用读写指针、滑动窗口、栈或队列概括已经处理的部分。','说清一轮循环开始时，窗口、栈顶或写指针代表什么。'],
  15:['先确定排序规则和边界含义，再在有序序列上查找或合并。','用重复值、空区间或恰好相接的端点检查边界。'],
  20:['从树的递归、图的遍历过渡到状态递推，区分可达、最短和最优。','选一道题说明状态依赖，并用一个最小输入检查初始条件。'],
  69:['各从前缀最值和异或累积，进阶到子序列与字符串前缀的动态规划。','在价格全程下降或单独的数为零时，初始状态应是什么？'],
  71:['区分整个前缀的统计量与必须连续的上升段。','相邻两个评分相等时，频数表和连续段长度怎样更新？'],
  73:['用集合或字符表去重，按题意决定输出个数还是有序序列。','输入中加入一个重复元素，分别预测集合大小与遍历结果。'],
  75:['比较二分、动态规划和图搜索的适用条件，用状态验证答案。','判断题目依赖单调性、重叠子问题还是等权路径，再选择方法。'],
  84:['为贪心选择找交换依据，为回溯写撤销步骤，用并查集维护连通性。','在一次分支返回或一次集合合并之后，哪些信息必须恢复或保留？'],
  93:['分别求从源点出发的最短路径、覆盖全部顶点的最小总代价和合法依赖顺序。','给图添加一条边，分别判断最短距离、生成树和拓扑序会受什么影响。']
};
for(const [, ,key,block] of syllabus){
  moduleGuides[key]=[block.map(c=>c.title.split(' · ')[1]).join(' → '),block.at(-1).rows[2][0]];
}
// Each topic owns its lessons. Assessments keep their original multi-topic boundaries.
const categoryNames=[
  '类型与控制流','函数','引用、指针与数组','字符串与容器',
  '类与对象','继承与多态','运算符重载','命名空间与枚举','异常处理',
  '类型推导','列表初始化','默认与删除函数','移动语义','智能指针',
  'Lambda 表达式','函数包装器','结构化绑定','值类型与视图',
  '模板基础','完美转发','编译期分支与折叠','类型特征',
  '概念与约束','范围与视图','三路比较','编译期初始化',
  '线程与同步','C++20 并发','协程','模块','C++23 新特性'
];
const syntaxUnits=chapters.map(c=>[
  String(c.n).padStart(2,'0')+' · '+categoryNames[c.n-1],[c.id,...c.follow],c.id,c
]);
const courseStages=[
  {name:'C++ 语法 · 01–26',symbol:'{ }',units:syntaxUnits.slice(0,26)},
  {name:'并发、协程与 C++23 · 27–31',symbol:'join',units:syntaxUnits.slice(26)},
  {name:'各种库',symbol:'lib',units:[engineeringUnit]},
  {name:'算法',symbol:'O(n)',units:[...units,...advancedUnits]},
  {name:'综合',symbol:'map',units:[projectUnit]}
];
const courseUnits=courseStages.flatMap(stage=>stage.units);
const assessmentUnits=[...syllabus,...courseUnits.filter(unit=>!unit[3])];
function assessmentFor(id){
  return assessmentUnits.find(([,ids])=>ids.includes(id));
}
function moduleTitle(label){return label.split(' · ')[1];}
