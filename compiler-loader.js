// Keep the downloaded compiler independent of the short-lived execution workers.
// Sizes are of the hosted files (the binaries stay gzipped). Check with
// node tests/compiler-assets.cjs after changing the worker or the toolchain.
function createCompilerLoader(root){
  const baseUrl=new URL('compiler/22/',root).href;
  const assets=[
    ['执行位置','live-ir.js',10013,'1a1850919757d726f5d19d9f76492c9185d363cd9ea05d868c9aa6065a7ebba4'],
    ['运行记录','live-recorder.js',10689,'6750ab24d7521010644df7c65bb63b27199f346fd01fc41170baaca4027be235'],
    ['内存布局','live-memory.js',18080,'f8b61c88611c6239c2ae5e50e44da1a8feaee3bac71a65ec9f42c93b16ee45a3'],
    ['标准容器','live-stl.js',25586,'177f072746e4a490e42ce380f2fdbcf1f34837f990d6868ad70350a8070890e6'],
    ['运行线程','runner.js',5461,'82aae28e4bab3770450004f0ae0b3454ed256fd69df183514a362e478f9eb9d9'],
    ['编译工具链','compiler/22/clang-wasm-toolchain.global.js',297894,'dfc2459e4e99d2b3e57485c68a129b4ebb1e7e24c0f8d15a070e114a029831f5'],
    ['资源清单','compiler/22/runtime-manifest.v1.json',876,'1420808d0391ff2d8a2fdf2a9f6bbce8f728e06b1ed1651029ed80b226101444'],
    ['内存文件系统','compiler/22/bin/memfs.wasm.gz',38702,'cbca9e27ceafbca840603a39fc71e4f83bfb085237c8eab84fd0401ac76806c7'],
    ['C++ 标准库','compiler/22/bin/sysroot.tar.gz',5401380,'195e8083bace1baf86014f134a210db354cd77825988eaac7d262161cf496c4f'],
    ['LLD 链接器','compiler/22/bin/lld.wasm.gz',7837837,'f842a9b5df3c6d326f0260bfd313c11c2e22bc8b8ae0387deede9a4af55779cd'],
    ['Clang 编译器','compiler/22/bin/clang.wasm.gz',15721977,'b1174438d9a67b7ff11e623541b9a0572c024a9e798084b9b021dd9da2da0874']
  ].map(([name,path,size,hash])=>({name,url:new URL(path,root).href,size,hash}));
  const total=assets.reduce((sum,a)=>sum+a.size,0);
  const idleMs=20000,retries=3;
  const memory=new Map();
  let ready;

  // Cache Storage may be disabled, out of space or unavailable on LAN HTTP.
  // In that case keep verified files in this tab and carry on with the run.
  async function storage(operation){
    let timeout;
    try{
      return await Promise.race([operation(),new Promise(resolve=>{
        timeout=setTimeout(()=>resolve(null),4000);
      })]);
    }catch{return null;}
    finally{clearTimeout(timeout);}
  }
  async function valid(bytes,asset){
    if(bytes.byteLength!==asset.size)return false;
    if(!globalThis.crypto?.subtle)return true; // Network only, no persistent cache.
    const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
    return Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('')===asset.hash;
  }
  async function cached(cache,asset){
    const hit=await cache.match(asset.url);
    if(!hit)return null;
    const bytes=await hit.arrayBuffer();
    if(await valid(bytes,asset))return new Blob([bytes]);
    // Do not evict any of the other files or another project's cache.
    await cache.delete(asset.url);
    return null;
  }

  function pause(ms,signal){
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{signal.removeEventListener('abort',stop);resolve();},ms);
      function stop(){clearTimeout(timer);reject(signal.reason);}
      signal.addEventListener('abort',stop,{once:true});
    });
  }

  async function download(asset,signal,report){
    const bytes=new Uint8Array(asset.size);
    let received=0;
    for(let attempt=0;attempt<=retries;attempt++){
      signal.throwIfAborted();
      const controller=new AbortController();
      const cancel=()=>controller.abort();
      signal.addEventListener('abort',cancel,{once:true});
      let watchdog;
      // A slow transfer that is still making progress must not time out.
      function resetIdle(){
        clearTimeout(watchdog);
        watchdog=setTimeout(cancel,idleMs);
      }
      let reason;
      try{
        const resume=received>0&&received<asset.size&&asset.url.endsWith('.gz');
        const headers=resume?{Range:'bytes='+received+'-'}:{};
        const url=asset.url.endsWith('runner.js')?asset.url+'?v='+asset.hash.slice(0,12):asset.url;
        report(resume?'请求续传':'正在下载',received,attempt);
        resetIdle();
        const response=await fetch(url,{
          signal:controller.signal,headers,cache:attempt?'reload':'default',credentials:'omit'
        });
        if(response.status===206){
          const range='bytes '+received+'-'+(asset.size-1)+'/'+asset.size;
          if(!resume||response.headers.get('Content-Range')!==range){
            received=0;
            throw Error('续传位置不匹配');
          }
        }else if(response.status===200){
          // Some static hosts ignore Range and return the entire file again.
          received=0;
        }else{
          if(response.status===416)received=0;
          throw Error('HTTP '+response.status);
        }
        if(!response.body)throw Error('服务器没有返回文件');
        const reader=response.body.getReader();
        resetIdle();
        for(;;){
          const {done,value}=await reader.read();
          if(done)break;
          if(!value.byteLength)continue;
          resetIdle();
          if(received+value.byteLength>asset.size){
            received=0;
            throw Error('文件大小不匹配');
          }
          bytes.set(value,received);
          received+=value.byteLength;
          report(response.status===206?'正在续传':'正在下载',received,attempt);
        }
        clearTimeout(watchdog);
        signal.throwIfAborted();
        if(received!==asset.size)throw Error('下载中断');
        report('校验',received,attempt);
        if(!await valid(bytes,asset)){
          received=0;
          throw Error('文件校验失败');
        }
        return new Blob([bytes]);
      }catch(error){
        signal.throwIfAborted();
        reason=controller.signal.aborted?'连续 '+idleMs/1000+' 秒未收到数据':
          error instanceof TypeError?'网络连接中断':error.message;
        controller.abort();
      }finally{
        clearTimeout(watchdog);
        signal.removeEventListener('abort',cancel);
      }
      if(attempt===retries)throw Error(asset.name+'下载失败，'+reason+'。已自动重试 '+retries+' 次。');
      if(received===asset.size||!asset.url.endsWith('.gz'))received=0;
      const seconds=2**attempt;
      report('重试',received,attempt+1,asset.name+' · '+reason+'，'+seconds+' 秒后自动重试');
      await pause(seconds*1000,signal);
    }
  }

  async function prepare(signal,notify){
    signal.throwIfAborted();
    if(ready)return ready;
    notify({label:'正在检查本地缓存',loaded:0,total});
    const cache=globalThis.crypto?.subtle&&await storage(()=>caches.open('cpp-enhancer:clang-22:'+root.pathname));
    let completed=0,persistent=!!cache,downloaded=false;
    // Sequential downloads avoid the contention caused by parallel cold fetches.
    for(const [index,asset] of assets.entries()){
      signal.throwIfAborted();
      const report=(action,received,attempt=0,reason='')=>{
        const position=(index+1)+'/'+assets.length;
        const retry=attempt+'/'+retries;
        const label=reason?reason+' '+retry:action+' '+asset.name+' · '+position+(attempt?' · 重试 '+retry:'');
        notify({label,loaded:completed+received,total});
      };
      let entry=memory.get(asset.url);
      if(!entry){
        report('检查',0);
        let blob=cache&&await storage(()=>cached(cache,asset));
        signal.throwIfAborted();
        let saved=!!blob;
        if(!blob){
          downloaded=true;
          blob=await download(asset,signal,report);
          signal.throwIfAborted();
          saved=!!cache&&await storage(async()=>{
            await cache.put(asset.url,new Response(blob));
            return true;
          });
        }
        signal.throwIfAborted();
        entry={blob,saved};
        memory.set(asset.url,entry);
      }
      persistent=persistent&&entry.saved;
      report('已加载',asset.size);
      completed+=asset.size;
    }
    const runtime=assets.filter(asset=>!asset.url.endsWith('.js'));
    const blob=asset=>memory.get(asset.url).blob;
    const scripts=assets.filter(asset=>asset.url.endsWith('.js'));
    const script=new Blob(scripts.reverse().flatMap(asset=>[blob(asset),'\n']),{type:'text/javascript'});
    const files=new Map(runtime.map(asset=>[asset.url,blob(asset)]));
    // One immutable script URL per document, a fresh filesystem for each run.
    ready={workerURL:URL.createObjectURL(script),bundle:{baseUrl,files},
      source:persistent?(downloaded?'已缓存到本地':'已从本地缓存加载'):'仅在当前标签页缓存'};
    return ready;
  }
  return {prepare};
}
