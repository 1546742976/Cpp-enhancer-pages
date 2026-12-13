// @live-codes/clang-wasm 0.3.0. Each worker owns an isolated in-memory filesystem.
// Compile once, then give each test its own WASI instance and stdin.
async function createCompiler(bundle){
  // Older open tabs can still launch runner.js directly during a rollout.
  if(!bundle){
    importScripts('compiler/22/clang-wasm-toolchain.global.js');
    return clangWasmToolchain.createToolchain({baseUrl:new URL('compiler/22/',location.href).href});
  }
  // The hosted toolchain accepts an HTTP base URL but has no asset-reader
  // option. Serve only the five verified files inside this disposable worker.
  // No interception on the page, no second network fetch during compilation.
  const {baseUrl,files}=bundle;
  const originalFetch=self.fetch;
  self.fetch=async input=>{
    const url=new URL(input.url??input,baseUrl).href;
    const file=files.get(url);
    if(!file)throw Error('缺少编译器文件 '+url);
    return new Response(file,{headers:{'Content-Length':String(file.size)}});
  };
  try{
    const tool=await clangWasmToolchain.createToolchain({baseUrl});
    await tool.runtime.ready;
    return tool;
  }finally{
    self.fetch=originalFetch;
  }
}
async function build(tool,code,standard,interfaceCode,trace){
  const rt=tool.runtime;
  const flags=['-std=c++'+standard,'-fgnuc-version=4.2.1','-O0'];
  const result=await tool.captureCompilerOutput(async()=>{
    const objects=['main.o'];
    await rt.ready;
    const clang=await rt.getModule(rt.assetUrls.clang);
    const cc=(...args)=>rt.run(clang,true,'clang','-cc1','-triple','wasm32-wasi',
        '-isysroot','/','-resource-dir','/lib/clang/22',
        ...['/include/c++/v1','/include/wasm32-wasi/c++/v1','/lib/clang/22/include','/include/wasm32-wasi','/include'].flatMap(p=>['-internal-isystem',p]),
        ...flags,...args);
    const addText=(file,text)=>tool.addFile(file,new TextEncoder().encode(text));
    async function instrument(source,name,lang,input,obj){
      await cc('-emit-llvm','-debug-info-kind=standalone','-dwarf-version=4','-x',lang,input,'-o','source.ll');
      const ir=new TextDecoder().decode(rt.memfs.getFileContents('source.ll'));
      addText('traced.ll',trace.instrument(ir,source,name));
      await rt.run(clang,true,'clang','-cc1','-triple','wasm32-wasi',
        '-emit-obj','-O0','-x','ir','traced.ll','-o',obj);
    }
    if(interfaceCode!=null){
      // Clang's module interface must be serialized before either object is built.
      addText('fare.cppm',interfaceCode);
      await cc('-emit-module-interface','-x','c++','fare.cppm','-o','fare.pcm');
      if(trace)await instrument(interfaceCode,'fare.cppm','pcm','fare.pcm','fare.o');
      else await cc('-emit-obj','-x','pcm','fare.pcm','-o','fare.o');
      flags.push('-fmodule-file=fare=fare.pcm');
      objects.push('fare.o');
    }
    if(trace){
      addText('main.cpp',code);
      await instrument(code,'main.cpp','c++','main.cpp','main.o');
    }else await rt.compile({input:'main.cpp',code,obj:'main.o',compileArgs:flags});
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
  let output = '', stage = '加载 Clang 22', activeIndex,trace;
  try {
    const tool=await createCompiler(data.compiler);
    stage='编译';
    if(data.compiler)postMessage({phase:'compiling'});
    trace=data.trace&&data.tests.length===1&&data.tests[0].expected===undefined
      ?createLiveRecorder(data.tests[0].input,()=>output):null;
    const artifact=await build(tool,data.code,data.standard==='20'?'20':'23',data.interfaceCode,trace);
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
      },stdout:write,stderr:write,extraImports:trace?.imports});
      if(status.exitCode!==0)throw Error('退出码 '+status.exitCode);
      const actual=output.trimEnd();
      if(test.expected===undefined){
        postMessage({done:true,success:true,text:actual||'（无输出）',trace:trace?.finish()});
        return;
      }
      const correct=normalize(actual)===normalize(test.expected);
      if(correct)passed++;
      postMessage({phase:'result',i,correct,actual:data.captureOutput?output:correct?'':actual});
    }
    const total=data.tests.length;
    postMessage({done:true,passed:passed===total,text:passed===total?'全部通过 · '+total+' 个测试用例':'答案错误 · '+passed+' / '+total+' 个测试用例通过'});
  } catch(error){
    const partial=stage==='运行'&&trace?trace.finish():undefined;
    if(partial)partial.error=error.message.slice(0,240);
    postMessage({done:true,failedIndex:activeIndex,actual:output,trace:partial,
      text:stage+'失败\n'+output.replace(/\x1b\[[0-9;]*m/g,'')+'\n'+error.message});
  }
};
