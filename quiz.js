'use strict';
const questions = [
  {id:'capture', title:'C++ · 捕获发生在何时', prompt:'依次执行 int x=2; auto f=[x]{return x;}; auto g=[&x]{return x;}; x=7;。在 x 仍存活时，f() 和 g() 依次返回什么？',
   choices:['2 和 2','2 和 7','7 和 2','7 和 7'], answer:1,
   why:'创建 f 时，闭包已经保存 x 的值 2。g 捕获的是引用，调用时读取原变量，此时 x 已变为 7。'},
  {id:'knapsack', title:'动态规划 · 更新方向', prompt:'只有一株药，耗时 2、价值 3，时间预算为 4。dp 初值全为 0。若 t 从 2 递增到 4，执行 dp[t]=max(dp[t],dp[t-2]+3)，哪个描述正确？',
   choices:['dp[4]=3，每株药只会读取一次','dp[4]=0，预算必须恰好花完','dp[4]=6，同一株药被算了两次','dp[4]=6，表示还有 6 单位时间'], answer:2,
   why:'t=2 时本轮已写入 dp[2]=3，t=4 时又用它得到 6。若每株只许采一次，预算应倒序更新，让前驱值来自上一轮。'},
  {id:'greedy', title:'贪心 · 局部选择的依据', prompt:'孩子的胃口和饼干尺寸均已升序排列。为什么可以把刚好够用的最小饼干分给胃口最小的孩子？',
   choices:['交换后满足人数不会减少，且较大的饼干可留给后面的孩子','尺寸最接近胃口就一定能让所有孩子吃饱','最大饼干留到最后一定能满足最后一个孩子','输入已排序，所以任何分配顺序都最优'], answer:0,
   why:'设最优方案把更大的饼干给了当前孩子。换给它较小但够用的饼干后，原先得到小饼干的孩子也能用释放的大饼干。若当前孩子原本未获分配，可把这块饼干转给它，人数同样不会减少。'},
  {id:'dijkstra', title:'最短路 · 首次发现与定案', prompt:'有向边 S→A 权重 8、S→B 权重 2、B→A 权重 1。从 S 运行 Dijkstra 时，首次把 A 放入堆后，应怎样处理 A？',
   choices:['立刻定案为 8','以后只比较通往 A 的最后一条边','等所有边权排序后取最小边权 1','保留距离 8 作为候选，经 B 可把它更新为 3'], answer:3,
   why:'先弹出的 B 距离为 2。松弛 B→A 时，2+1 小于 8，于是 A 的最佳距离变为 3。之后弹出的旧条目 (8,A) 可以跳过。'},
  {id:'mst', title:'最小生成树 · 连通性的证据', prompt:'对 6 个顶点运行 Kruskal，扫描完所有边后，只有 4 次合并成功。由此一定能推出什么？',
   choices:['已经得到生成树，只需加上最后一条扫描的边','图中还剩两个连通分量，无法生成覆盖全部顶点的树','有两个孤立顶点','一定存在两棵总权相同的生成树'], answer:1,
   why:'初始有 6 个分量，每次成功合并恰好减少一个。扫描完仍有 6−4=2 个分量；两个分量都可能含多个顶点，因此不能据此判断孤立点数。'},
  {id:'topology', title:'拓扑排序 · 为什么队列会空', prompt:'用入度法处理一个 5 顶点有向图。每次移除零入度顶点并更新后继。取出 2 个顶点后队列变空，哪个判断一定成立？',
   choices:['剩余 3 个顶点都在同一个环上','剩余顶点都没有出边','剩余子图至少含一个有向环','任取一个剩余顶点都能接在已有拓扑序后'], answer:2,
   why:'剩余子图非空，且每个顶点都有未移除的前驱。沿前驱不断回走，有限顶点中必有重复，从而形成有向环。环还可能阻塞下游顶点，因此不能断言剩余顶点全在环上。'}
];
const el=id=>document.getElementById(id);
const saved=q=>localStorage.getItem('theory-v1-'+q.id);
let current=0;
function render(){
  const q=questions[current], previous=saved(q);
  el('question').value=current;
  el('heading').textContent=q.title;
  el('prompt').textContent=q.prompt;
  el('choices').replaceChildren(...q.choices.map((text,i)=>{
    const label=document.createElement('label'), input=document.createElement('input');
    input.type='radio'; input.name='choice'; input.value=i; input.checked=previous===String(i);
    label.append(input,' '+text);
    return label;
  }));
  el('check').disabled=previous===null;
  el('feedback').textContent=previous===null?'':feedback(q,Number(previous));
  el('next').hidden=current===questions.length-1 || previous===null;
  el('score').textContent=questions.filter(q=>saved(q)===String(q.answer)).length+' / '+questions.length+' 答对';
}
function feedback(q,choice){
  return (choice===q.answer?'答对了。':'答错了。正确选项为「'+q.choices[q.answer]+'」。')+' '+q.why;
}
questions.forEach((q,i)=>el('question').add(new Option((i+1)+' · '+q.title,i)));
el('question').onchange=e=>{current=Number(e.target.value);render()};
el('quiz').onchange=()=>{el('check').disabled=false;el('feedback').textContent='';el('next').hidden=true};
el('quiz').onsubmit=e=>{
  e.preventDefault();
  const choice=new FormData(e.target).get('choice');
  if(choice===null)return;
  localStorage.setItem('theory-v1-'+questions[current].id,choice);
  render();
};
el('next').onclick=()=>{++current;render();el('question').focus()};
render();
