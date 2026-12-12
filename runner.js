// @live-codes/clang-wasm 0.3.0. Each worker owns an isolated in-memory filesystem.
// Compile once, then give each test its own WASI instance and stdin.
importScripts('compiler/22/clang-wasm-toolchain.global.js');
async function build(tool,code,standard,interfaceCode){
  const rt=tool.runtime;
  const flags=['-std=c++'+standard,'-fgnuc-version=4.2.1','-O0'];
  const result=await tool.captureCompilerOutput(async()=>{
    const objects=['main.o'];
    if(interfaceCode!=null){
      // Clang's module interface must be serialized before either object is built.
      await rt.ready;
      const clang=await rt.getModule(rt.assetUrls.clang);
      const cc=(...args)=>rt.run(clang,true,'clang','-cc1','-triple','wasm32-wasi',
        '-isysroot','/','-resource-dir','/lib/clang/22',
        ...['/include/c++/v1','/include/wasm32-wasi/c++/v1','/lib/clang/22/include','/include/wasm32-wasi','/include'].flatMap(p=>['-internal-isystem',p]),
        ...flags,...args);
      tool.addFile('fare.cppm',interfaceCode);
      await cc('-emit-module-interface','-x','c++','fare.cppm','-o','fare.pcm');
      await cc('-emit-obj','-x','pcm','fare.pcm','-o','fare.o');
      flags.push('-fmodule-file=fare=fare.pcm');
      objects.push('fare.o');
    }
    await rt.compile({input:'main.cpp',code,obj:'main.o',compileArgs:flags});
    await rt.link(objects,'main.wasm');
    return {bytes:Uint8Array.from(rt.memfs.getFileContents('main.wasm')),
      target:'wasm32-wasi',format:'wasi-core-wasm',fileName:'main.wasm'};
  });
  if(result.error){
    const diagnostics=clangWasmToolchain.compilerDiagnostics(result.raw).join('\n');
    throw Error(diagnostics.slice(0,12000)||result.error.message);
  }
  return result.result;
}
onmessage = async ({data}) => {
  let output = '', stage = '加载 Clang 22', activeIndex;
  try {
    const tool=await clangWasmToolchain.createToolchain({baseUrl:new URL('compiler/22/',location.href).href});
    stage='编译';
    const artifact=await build(tool,data.code,data.standard==='20'?'20':'23',data.interfaceCode);
    stage='运行';
    const write=chunk=>{
      if(output.length+chunk.length>65536)throw Error('输出超过 64 KiB');
      output+=chunk;
    };
    const normalize=s=>s.trim().split(/\s+/).join(' ');
    let passed=0;
    for(const [i,test] of data.tests.entries()){
      activeIndex=i;
      postMessage({phase:'running', i});
      output='';
      let input=test.input+'\n';
      const status=await tool.execute(artifact,{args:[],stdin:()=>{
        const chunk=input;input=null;return chunk;
      },stdout:write,stderr:write});
      if(status.exitCode!==0)throw Error('退出码 '+status.exitCode);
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
