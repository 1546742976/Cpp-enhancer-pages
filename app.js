const $=id=>document.getElementById(id);
const groups=['数组与引用','字符串与滑动窗口','容器选择','排序与二分','树与图','动态规划与综合训练'];
const pages=[164,205,619,641,171,619];
const starter='#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}\n';
let day=Number(localStorage.lesson)||0;
if(!problems[day]) day=0;
let editor,worker,timer;
problems.forEach(([name],i)=>$('lesson').add(new Option('第 '+(i+1)+' 天 · '+name,i)));
function update(){
  const [title,statement,sample]=problems[day], group=Math.floor(day/5);
  $('lesson').value=day;
  $('title').textContent=title;
  $('topic').textContent=groups[group]+'　/　第 '+(day+1)+' 天';
  $('statement').textContent=statement;
  const [input,expected]=sample.split('|');
  $('example').textContent=input||'（空行）';$('expected').textContent=expected;
  $('stdin').value=input;$('note').value=localStorage['note'+day]||'';
  $('reading').textContent='阅读《C++20实践入门》第 '+pages[group]+' 页起的相关内容 8 分钟，编程 27 分钟，复盘 10 分钟。';
  $('progress').textContent=problems.filter((_,i)=>localStorage['passed'+i]==='1').length+' / 30 已通过';
  if(editor) editor.setValue(localStorage.getItem('code'+day)??starter);
}
function finish(text){
  worker?.terminate();worker=null;clearTimeout(timer);
  $('terminal').textContent=text;$('stop').hidden=true;
  $('run').disabled=$('submit').disabled=false;
}
function execute(judge){
  if(!editor||worker)return;
  $('run').disabled=$('submit').disabled=true;$('stop').hidden=false;
  $('terminal').textContent='加载本地工具链并编译中…';
  const tests=judge?problems[day].slice(2).map(pair=>{const [input,expected]=pair.split('|');return {input,expected}}):[{input:$('stdin').value}];
  worker=new Worker('runner.js');timer=setTimeout(()=>finish('加载或编译超时，请重试'),120000);
  worker.onerror=e=>finish('工作线程错误：'+e.message);
  worker.onmessage=({data})=>{
    if(data.done){
      if(data.passed){localStorage['passed'+day]='1';$('progress').textContent=problems.filter((_,i)=>localStorage['passed'+i]==='1').length+' / 30 已通过'}
      finish(data.text);
    }else{clearTimeout(timer);$('terminal').textContent='正在运行用例 '+(data.i+1);timer=setTimeout(()=>finish('运行超过 5 秒'),5000)}
  };
  worker.postMessage({code:editor.getValue(),tests});
}
$('lesson').onchange=e=>{finish('就绪');day=Number(e.target.value);localStorage.lesson=day;update()};
$('note').oninput=e=>localStorage['note'+day]=e.target.value;
$('run').onclick=()=>execute(false);$('submit').onclick=()=>execute(true);$('stop').onclick=()=>finish('已停止');
update();
require.config({paths:{vs:new URL('vendor/vs',location.href).href}});
require(['vs/editor/editor.main'],()=>{
  editor=monaco.editor.create($('editor'),{value:localStorage.getItem('code'+day)??starter,language:'cpp',theme:'vs-dark',automaticLayout:true,minimap:{enabled:false},fontSize:15,scrollBeyondLastLine:false});
  editor.onDidChangeModelContent(()=>localStorage.setItem('code'+day,editor.getValue()));
  editor.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyCode.Enter,()=>execute(false));
});
