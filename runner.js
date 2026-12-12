importScripts('compiler/shared.js');
const read = async name => {
  const response = await fetch('compiler/' + name);
  if (!response.ok) throw Error('下载编译器失败：' + name);
  return response.arrayBuffer();
};
onmessage = async ({data}) => {
  let output = '', stage = '编译', activeIndex;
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
    const normalize=s=>s.trim().split(/\s+/).join(' ');
    let passed=0;
    for(const [i,test] of data.tests.entries()){
      activeIndex=i;
      postMessage({phase:'running', i});
      output='';
      api.memfs.setStdinStr(test.input+'\n');
      await api.run(binary,'main.wasm');
      const actual=output.trimEnd();
      if(test.expected===undefined){postMessage({done:true,success:true,text:actual||'（无输出）'});return;}
      const correct=normalize(actual)===normalize(test.expected);
      if(correct)passed++;
      postMessage({phase:'result',i,correct,actual:data.captureOutput?output:correct?'':actual});
    }
    const total=data.tests.length;
    postMessage({done:true,passed:passed===total,text:passed===total?'全部通过 · '+total+' 个测试用例':'答案错误 · '+passed+' / '+total+' 个测试用例通过'});
  } catch(error){postMessage({done:true,failedIndex:activeIndex,actual:output,text:stage+'失败\n'+output.replace(/\x1b\[[0-9;]*m/g,'')+'\n'+error.message});}
};
