// POSIX ustar, regular files only. Generated archive paths are ASCII; original
// Unicode filenames are kept in the per-goal JSON. CSV blobs are never recoded.
const backupEncoder=new TextEncoder();
function archiveFiles(files) {
  const parts=[];
  for(const [name,blob] of files){
    const header=new Uint8Array(512);
    const put=(at,value)=>header.set(backupEncoder.encode(value),at);
    const oct=(n,width)=>n.toString(8).padStart(width-1,'0')+'\0';
    put(0,name);put(100,oct(420,8));put(108,oct(0,8));put(116,oct(0,8));
    put(124,oct(blob.size,12));put(136,oct(Math.floor(Date.now()/1000),12));
    put(148,'        ');put(156,'0');put(257,'ustar\0');put(263,'00');
    put(148,header.reduce((a,b)=>a+b,0).toString(8).padStart(6,'0')+'\0 ');
    parts.push(header,blob,new Uint8Array((512-blob.size%512)%512));
  }
  return new Blob([...parts,new Uint8Array(1024)],{type:'application/x-tar'});
}

async function unpackHistory(file){
  const entries=new Map(),decoder=new TextDecoder();
  const bad=()=>new Error('备份包不完整或格式不受支持，请选择本站导出的 TAR 文件。');
  for(let pos=0;pos+512<=file.size;){
    const h=new Uint8Array(await file.slice(pos,pos+512).arrayBuffer());pos+=512;
    if(h.every(b=>b===0)){
      if(pos+512>file.size || new Uint8Array(await file.slice(pos,pos+512).arrayBuffer()).some(b=>b!==0))throw bad();
      return entries;
    }
    const str=(a,b)=>decoder.decode(h.slice(a,b)).split('\0')[0].trim();
    const size=parseInt(str(124,136),8),name=str(0,100);
    const sum=h.reduce((s,b,i)=>s+(i>=148&&i<156?32:b),0);
    if(str(257,263)!=='ustar'||h[156]!==48||sum!==parseInt(str(148,156),8)||
       !Number.isSafeInteger(size)||size<0||pos+size>file.size||entries.has(name))throw bad();
    entries.set(name,file.slice(pos,pos+size));pos+=Math.ceil(size/512)*512;
  }
  throw bad();
}

async function csvHash(blob){
  const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
  return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
}

function runComparison(run,metric) {
  const [x,y]=metric(run.pixel),last=run.frames.at(-1);
  return {status:run.status,duration_s:run.end-run.accepted,end_error_m:Math.hypot(last[1]-x,last[2]-y)};
}

async function makeHistoryBackup(records,view,metric){
  const files=new Map(),groups=new Map();
  const json=value=>new Blob([JSON.stringify(value,null,2)],{type:'application/json'});
  for(const entry of records){
    const [u,v]=entry.goal.split(',').map(Number),dir='goal-'+u+'-'+v;
    if(!groups.has(dir))groups.set(dir,[]);
    const run=entry.run || readLocalTrace(await entry.file.text(),[u,v]).run;
    const path=dir+'/'+entry.uid+'.csv';
    files.set(path,entry.file);
    groups.get(dir).push({uid:entry.uid,name:entry.file.name,imported:entry.date,modified:entry.file.lastModified,
      sha256:await csvHash(entry.file),...runComparison(run,metric)});
  }
  for(const [dir,rows] of groups)files.set(dir+'/comparison.json',json(rows));
  files.set('manifest.json',json({format:'map-target-nav-history',version:1,map:'turtlebot3_world',goals:[...groups.keys()],view}));
  return archiveFiles(files);
}

async function restoreHistoryBackup(blob,validGoal,validRun,metric){
  const files=await unpackHistory(blob);
  async function json(path){
    const part=files.get(path);
    if(!part || part.size>16*1024*1024)throw new Error('缺少或无法读取备份索引：'+path);
    return JSON.parse(await part.text());
  }
  const manifest=await json('manifest.json');
  if(manifest.format!=='map-target-nav-history'||manifest.version!==1||manifest.map!=='turtlebot3_world'||
     !Array.isArray(manifest.goals)||!manifest.goals.length)throw new Error('备份版本或地图不匹配。');
  const records=[],seen=new Set(),comparisons=new Map();
  for(const dir of manifest.goals){
    const match=/^goal-(\d+)-(\d+)$/.exec(dir);
    if(!match)throw new Error('目标目录无效。');
    const point=match.slice(1).map(Number);
    if(!validGoal(...point))throw new Error('备份包含无效的目标坐标。');
    const rows=await json(dir+'/comparison.json');
    if(!Array.isArray(rows)||!rows.length)throw new Error('目标的对比结果为空。');
    for(const row of rows){
      if(!/^[0-9a-f-]{36}$/i.test(row.uid)||seen.has(row.uid)||typeof row.name!=='string'||
         !Number.isSafeInteger(row.imported)||!Number.isSafeInteger(row.modified))throw new Error('记录标识、时间或名称无效。');
      seen.add(row.uid);
      const raw=files.get(dir+'/'+row.uid+'.csv');
      if(!raw||raw.size>4*1024*1024||await csvHash(raw)!==row.sha256)throw new Error('原始 CSV 缺失或校验失败：'+row.name);
      const run=readLocalTrace(await raw.text(),point).run;
      validRun(run);
      comparisons.set(row.uid,runComparison(run,metric));
      records.push({uid:row.uid,goal:point.join(','),date:row.imported,
        file:new File([raw],row.name,{type:'text/csv',lastModified:row.modified})});
    }
  }
  return {records,comparisons,view:manifest.view};
}
