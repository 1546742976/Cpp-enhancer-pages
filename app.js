const $=id=>document.getElementById(id);
const groups=['数组与引用','字符串与滑动窗口','容器选择','排序与二分','树与图','动态规划与综合训练'];
const pages=[164,205,619,641,171,619];
const starter='#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}\n';
let day=Number(localStorage.lesson)||0;
if(!problems[day]) day=0;
let editor, demoEditor, worker, timer;
let outputPanel = "terminal";
function volumeNumber(i){
  return i<27?'随堂 2.'+(i+1):'章末 '+(i-26);
}
function showProgress(){
  const passed=problems.filter((_,i)=>localStorage['passed'+i]==='1').length;
  $('progress').textContent=passed+' / '+problems.length+' 已通过';
}
for(const [label,start,end] of [['30 天学习计划',0,originalCount],['卷一 · 现代 C++ 随堂练习',originalCount,originalCount+27],['卷一 · 第二章章末题',originalCount+27,platformStart],...['LeetCode','洛谷','牛客'].map(source=>{const start=platformStart+platformLessons.findIndex(p=>p.source===source);return [source+' 精选',start,start+platformLessons.slice(0,classicStart-platformStart).filter(p=>p.source===source).length]}),['经典进阶 · 本站难度由易到难',classicStart,strategyStart],['贪心、回溯与并查集 · 由易到难',strategyStart,graphStart],['最短路、最小生成树与拓扑排序 · 由易到难',graphStart,problems.length]]){
  const group=document.createElement('optgroup');group.label=label;
  for(let i=start;i<end;i++){
    const v=i-originalCount;
    if(i>=platformStart){group.append(new Option((i>=classicStart ? ['入门','入门','基础','基础','进阶','进阶','进阶','综合','综合'][i-(i>=graphStart?graphStart:i>=strategyStart?strategyStart:classicStart)]+' · '+platformLessons[i-platformStart].source+' ' : '')+platformLessons[i-platformStart].id+' · '+problems[i][0],i));continue;}
    group.append(new Option((v<0?'第 '+(i+1)+' 天':volumeNumber(v))+' · '+problems[i][0]+(v<0?'':' · '+volume[v][1]),i));
  }
  $('lesson').append(group);
}
// IDs are the displayed exercise numbers within each collection.
const tracks=[
  ['双指针与滑动窗口',[2,3,4,6,9,10,30],[19]],
  ['排序与二分查找',[16,17,18,19,20,29],[9,15,22,37]],
  ['栈、队列与堆',[13,14,15,22,25],[2,15,16,35]],
  ['哈希、集合与有序映射',[7,10,11,12,29,30],[17,22,26,35]],
  ['图遍历与拓扑排序',[21,22,23,24,25],[13,34,36]],
  ['前缀和与动态规划',[5,26,27,28],[]],
  ['扫描、位运算与计数',[],[]],
  ['经典进阶 · 由易到难',[],[]],
  ['贪心、回溯与并查集 · 由易到难',[],[]],
  ['贪心',[],[]],['回溯',[],[]],['并查集',[],[]],
  ['图论进阶 · 由易到难',[],[]],['最短路',[],[]],['最小生成树',[],[]],['拓扑排序',[],[]]
];
tracks.forEach(([label],i)=>$('track').add(new Option(label,i)));
$('track').onchange=()=>{
  const selected=$('track').value;
  const ids=new Set();
  if(selected!==''){
    const [,base,extra]=tracks[Number(selected)];
    const selectedTopics=[['连续段扫描'],['有序集合','二分查找'],[],['频数统计','字符集合'],['图搜索','图搜索与动态规划'],['前缀最小值','动态规划','图搜索与动态规划'],platformLessons.slice(0,classicStart-platformStart).map(p=>p.topic),platformLessons.slice(classicStart-platformStart,strategyStart-platformStart).map(p=>p.topic),['贪心','回溯','并查集'],['贪心'],['回溯'],['并查集'],['最短路','最小生成树','拓扑排序'],['最短路'],['最小生成树'],['拓扑排序']][Number(selected)];
    platformLessons.forEach((p,i)=>{if(selectedTopics.includes(p.topic))ids.add(platformStart+i)});
    base.forEach(n=>ids.add(n-1));extra.forEach(n=>ids.add(originalCount+n-1));
  }
  for(const option of $('lesson').options){
    option.hidden=selected!==''&&!ids.has(Number(option.value));
    option.disabled=option.hidden;
  }
  for(const group of $('lesson').children) group.hidden=[...group.children].every(o=>o.hidden);
  if(selected!==''&&!ids.has(day)){
    $('lesson').value=[...ids][0];$('lesson').dispatchEvent(new Event('change'));
  }
};
function showPractice(active){
  $('study').hidden=active;
  $('workspace').hidden=!active;
  $('exercise').hidden=!active;
  $('review').hidden=!active;
  if(worker) finish('已停止');
  if(active) requestAnimationFrame(()=>editor?.layout());
}
$('practice').onclick=()=>showPractice(true);
$('review').onclick=()=>showPractice(false);
function currentDemo(){
  const saved=localStorage.getItem('demo'+day);
  const annotated=demos[day].code;
  // Earlier versions also saved the untouched starter when switching lessons.
  const previousStarter=annotated.replace(/^ *\/\/ .*\n/gm,'');
  return saved===null || saved===previousStarter ? annotated : saved;
}
function update(){
  const [title,statement,sample]=problems[day], group=Math.floor(day/5);
  $('lesson').value=day;
  $('title').textContent=title;
  $('studyTitle').textContent=title;
  [$('concept').textContent,$('walkthrough').textContent]=lessons[day];
  showPractice(false);
  $('reason').textContent=demos[day].reason;
  $('demoGuide').textContent=demos[day].guide;
  $('demoExpected').textContent=demos[day].expected;
  $('demoExpected').parentElement.open=false;
  $('demoOutput').textContent='就绪';
  $('demoInput').value=localStorage.getItem('demoInput'+day)??'';
  demoEditor?.setValue(currentDemo());
  const v=day-originalCount;
  const external=platformLessons[day-platformStart];
  $('originLink').hidden=!external;
  if(external) $('originLink').href=external.url;
  $('topic').textContent=external ? external.source+' / '+external.id+' · '+external.topic : v>=0?'卷一 / '+volumeNumber(v)+' · '+volume[v][1]:groups[group]+'　/　第 '+(day+1)+' 天';
  $('statement').textContent=statement;
  for(const panel of $('exercise').querySelectorAll('details')) panel.open=false;
  $('hint').textContent=demos[day].hint;
  $('hintDetail').textContent=lessons[day][0];
  const solution=solutions[day];
  $('solutionMethod').textContent=solution.method;
  $('traceSteps').replaceChildren(...solution.trace.map(step=>{
    const item=document.createElement('li');
    item.textContent=step;
    return item;
  }));
  $('timeCost').textContent=solution.time;
  $('spaceCost').textContent=solution.space;
  $('solutionCode').textContent=solution.code;
  const [input,expected]=sample.split('|');
  $('traceInput').textContent=input||'（空行）';
  $('traceOutput').textContent=expected;
  $('example').textContent=input||'（空行）';$('expected').textContent=expected;
  $('stdin').value=input;$('note').value=localStorage['note'+day]||'';
  $('reading').textContent=external?'先推演样例，再实现并提交；对照平台原题复盘输入输出与边界条件。':v>=0?'对照《卷一》第二章'+volumeNumber(v)+'。先预测样例，再实现并提交；将原题中的解释、编译诊断或线程实验记录在下方。':'阅读《C++20实践入门》第 '+pages[group]+' 页起的相关内容 8 分钟，编程 27 分钟，复盘 10 分钟。';
  showProgress();
  if(editor) editor.setValue(localStorage.getItem('code'+day)??starter);
}
function finish(text){
  worker?.terminate();worker=null;clearTimeout(timer);
  $(outputPanel).textContent=text;
  $('stop').hidden=$('demoStop').hidden=true;
  $('demoRun').disabled=!demoEditor;
  $('run').disabled=$('submit').disabled=false;
}
function execute(judge, demo=false){
  if(!editor||worker)return;
  outputPanel=demo?'demoOutput':'terminal';
  $('demoRun').disabled=true;
  $('run').disabled=$('submit').disabled=true;$(demo?'demoStop':'stop').hidden=false;
  $(outputPanel).textContent='加载本地工具链并编译中…';
  const tests=judge?problems[day].slice(2).map(pair=>{const [input,expected]=pair.split('|');return {input,expected}}):[{input:demo?$('demoInput').value:$('stdin').value}];
  worker=new Worker('runner.js');timer=setTimeout(()=>finish('加载或编译超时，请重试'),120000);
  worker.onerror=e=>finish('工作线程错误：'+e.message);
  worker.onmessage=({data})=>{
    if(data.done){
      if(data.passed){localStorage['passed'+day]='1';showProgress()}
      finish(data.text);
    }else{clearTimeout(timer);$(outputPanel).textContent='正在运行用例 '+(data.i+1);timer=setTimeout(()=>finish('运行超过 5 秒'),5000)}
  };
  worker.postMessage({code:(demo?demoEditor:editor).getValue(),tests});
}
$('lesson').onchange=e=>{finish('就绪');$('terminal').textContent='就绪';day=Number(e.target.value);localStorage.lesson=day;update()};
$('demoInput').oninput=e=>localStorage.setItem('demoInput'+day,e.target.value);
$('demoRun').onclick=()=>execute(false,true);
$('demoStop').onclick=()=>finish('已停止');
$('demoReset').onclick=()=>{
  if(worker) finish('已停止');
  demoEditor?.setValue(demos[day].code);
  $('demoInput').value='';
  localStorage.removeItem('demoInput'+day);
  $('demoOutput').textContent='已还原，可以重新运行。';
};
$('note').oninput=e=>localStorage['note'+day]=e.target.value;
$('run').onclick=()=>execute(false);$('submit').onclick=()=>execute(true);$('stop').onclick=()=>finish('已停止');
update();
require.config({paths:{vs:new URL('vendor/vs',location.href).href}});
require(['vs/editor/editor.main'],()=>{
  editor=monaco.editor.create($('editor'),{value:localStorage.getItem('code'+day)??starter,language:'cpp',theme:'vs-dark',automaticLayout:true,minimap:{enabled:false},fontSize:15,scrollBeyondLastLine:false});
  demoEditor=monaco.editor.create($('demoEditor'),{
    value:currentDemo(),
    language:'cpp',theme:'vs-dark',automaticLayout:true,minimap:{enabled:false},
    fontSize:15,scrollBeyondLastLine:false,ariaLabel:'可编辑的 C++ 学习示例'
  });
  $('demoRun').disabled=false;
  demoEditor.onDidChangeModelContent(()=>localStorage.setItem('demo'+day,demoEditor.getValue()));
  demoEditor.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyCode.Enter,()=>execute(false,true));
  editor.onDidChangeModelContent(()=>localStorage.setItem('code'+day,editor.getValue()));
  editor.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyCode.Enter,()=>execute(false));
});
