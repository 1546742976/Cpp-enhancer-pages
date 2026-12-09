importScripts('compiler/shared.js');
const read = async name => {
  const response = await fetch('compiler/' + name);
  if (!response.ok) throw Error('下载编译器失败：' + name);
  return response.arrayBuffer();
};
onmessage = async ({data}) => {
  let output = '', stage = '编译';
  try {
    const api = new API({readBuffer:read, compileStreaming:async n=>WebAssembly.compile(await read(n)), hostWrite:s=>{
      if(output.length+s.length>65536) throw Error('输出超过 64 KiB');
      output+=s;
    }});
    api.clangCommonArgs.push('-std=c++2a');
    await api.compile({input:'main.cpp', contents:new TextEncoder().encode(data.code), obj:'main.o'});
    await api.link('main.o','main.wasm');
    const binary = await WebAssembly.compile(api.memfs.getFileContents('main.wasm'));
    stage='运行';
    api.hostLog=()=>{};
    for(const [i,test] of data.tests.entries()){
      postMessage({phase:'running', i});
      output='';
      api.memfs.setStdinStr(test.input+'\n');
      await api.run(binary,'main.wasm');
      const actual=output.trimEnd();
      if(test.expected!==undefined && actual.trim().split(/\s+/).join(' ')!==test.expected.trim().split(/\s+/).join(' ')){
        postMessage({done:true,text:'答案错误 · 用例 '+(i+1)+'\n输入：'+test.input+'\n期望：'+test.expected+'\n实际：'+actual});return;
      }
      if(test.expected===undefined){postMessage({done:true,text:actual||'（无输出）'});return;}
    }
    postMessage({done:true,passed:true,text:'全部通过 · '+data.tests.length+' 个测试用例'});
  } catch(error){postMessage({done:true,text:stage+'失败\n'+output.replace(/\x1b\[[0-9;]*m/g,'')+'\n'+error.message});}
};
