(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const canvas = byId('map-view'), ctx = canvas.getContext('2d');
  const tabs = [...document.querySelectorAll('.step-nav button')];
  const select = byId('run-select'), slider = byId('time-slider'), play = byId('play');
  const {width, height, resolution, origin, runs} = mapReplay;
  // 显示有观测数据的区域；目标和录制数据始终保留全图像素系。
  const view = {u:136, v:125, w:124, h:118};
  const scale = canvas.width / view.w;
  const raster = document.createElement('canvas');
  raster.width = width; raster.height = height;
  const base = raster.getContext('2d');
  const image = new Image();
  let cells, point = [210,143], centroid, mask, plan = [], stage = 0, progress = 0;
  let animation = 0, playing = false;
  const metric = ([u,v]) => [origin[0]+(u+.5)*resolution, origin[1]+(height-v-.5)*resolution];
  const pixel = (x,y) => [(x-origin[0])/resolution-.5, height-.5-(y-origin[1])/resolution];
  const records=[];
  let backupBusy=false, historyDB=null, activeRecord=null, selectionVersion=0;
  let overlays=new Set(), goalRecords=[];
  // Use the same line style in the history key and on the map.
  const theme=getComputedStyle(canvas);
  const color=name=>theme.getPropertyValue(name).trim();
  const current={ink:color('--blue'),dash:[]};
  const preview={ink:color('--preview-line'),dash:[7,5]};
  const targetColor=color('--danger');
  const traceInks=[color('--muted'),current.ink,color('--ink')];
  const patterns=[[4,6],[14,6],[12,4,3,4],[18,5,4,5,4,5]];
  function traceStyle(entry,index=goalRecords.indexOf(entry)){
    if(entry===activeRecord)return current;
    return {ink:traceInks[index%traceInks.length],dash:patterns[index%patterns.length]};
  }
  function traceKey(style){
    const ns='http://www.w3.org/2000/svg';
    const key=document.createElementNS(ns,'svg'),line=document.createElementNS(ns,'path');
    key.setAttribute('viewBox','0 0 76 12');
    key.setAttribute('aria-hidden','true');
    line.setAttribute('d','M0 6H76');
    line.setAttribute('stroke',style.ink);
    line.setAttribute('stroke-width','4');
    if(style.dash.length)line.setAttribute('stroke-dasharray',style.dash.join(' '));
    key.append(line);
    return key;
  }
  const historyReady=openTraceHistory(()=>{
    byId('backup-status').textContent='请关闭其他打开此项目的旧版标签页，以完成已有历史升级。';
  }).then(async db=>{
    const saved=await traceTransaction(db,'readonly',store=>store.getAll());
    records.push(...saved);historyDB=db;byId('backup-status').textContent='';
  }).catch(()=>{/* Imports can still be compared during this session. */});
  let pendingImport = null, importVersion = 0;
  const chosenRun = () => activeRecord?.run || runs.find(r => r.pixel[0] === point[0] && r.pixel[1] === point[1]);
  const free = (u,v) => u>=0 && v>=0 && u<width && v<height && cells[(v*width+u)*4]>220;
  const screen = ([u,v]) => [(u-view.u+.5)*scale,(v-view.v+.5)*scale];

  function recognize() {
    // 在地图像素副本上绘制半径 4 的整像素红点，按 C++ 节点同一颜色范围取掩膜。
    const roi = base.getImageData(point[0]-5,point[1]-5,11,11);
    mask = []; let sx=0, sy=0;
    for(let y=0;y<11;y++) for(let x=0;x<11;x++) {
      const i=(y*11+x)*4;
      if((x-5)**2+(y-5)**2<=16) roi.data.set([255,0,0,255],i);
      const [r,g,b]=roi.data.subarray(i,i+3);
      if(r>=200 && g<=50 && b<=50) {
        mask.push([x,y]); sx+=point[0]+x-5; sy+=point[1]+y-5;
      }
    }
    centroid=[sx/mask.length,sy/mask.length];
  }

  function previewPath() {
    const frame=chosenRun()?.frames[0];
    const start=(frame ? pixel(frame[1],frame[2]) : pixel(-.5,2)).map(Math.round);
    if(!free(...start))return [];
    const first=start[1]*width+start[0];
    const last=point[1]*width+point[0], parent=new Int32Array(width*height).fill(-1);
    const queue=[first]; parent[first]=first;
    for(let head=0;head<queue.length && parent[last]===-1;head++) {
      const here=queue[head], x=here%width, y=Math.floor(here/width);
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const u=x+dx, v=y+dy, id=v*width+u;
        if(free(u,v) && parent[id]===-1) {parent[id]=here;queue.push(id);}
      }
    }
    if(parent[last]===-1) return [];
    const path=[];
    for(let id=last;;id=parent[id]) {
      path.push([id%width,Math.floor(id/width)]); if(id===first) break;
    }
    return path.reverse();
  }

  function dot(p,r,color) {
    const [x,y]=screen(p); ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);
    ctx.fillStyle=color;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='white';ctx.stroke();
  }
  function path(points,style) {
    if(!points.length) return;
    ctx.beginPath();ctx.setLineDash(style.dash);ctx.lineWidth=4;ctx.strokeStyle=style.ink;
    points.forEach((p,i)=>{const [x,y]=screen(p);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});
    ctx.stroke();ctx.setLineDash([]);
  }
  function stop() {
    cancelAnimationFrame(animation); playing=false; play.textContent='播放回放';
  }
  function draw() {
    if(!cells)return;
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(raster,view.u,view.v,view.w,view.h,0,0,canvas.width,canvas.height);
    const run=chosenRun(), values=byId('step-values');
    const [x,y]=metric(centroid);
    dot(point,stage===1?4*scale:9,targetColor);
    values.textContent='像素 (u, v) = ('+point.join(', ')+')';
    if(stage===1) {
      const size=8, left=16, top=16;
      ctx.fillStyle='#000';ctx.fillRect(left,top,11*size,11*size);
      ctx.fillStyle='#fff';for(const [a,b] of mask)ctx.fillRect(left+a*size,top+b*size,size-1,size-1);
      values.textContent='前景 '+mask.length+' 个像素 · 质心 ('+centroid.join(', ')+')';
    }
    if(stage===2) values.textContent='地图行 '+(height-1-centroid[1])+' · x = '+x.toFixed(3)+' m · y = '+y.toFixed(3)+' m';
    if(stage!==3)return;
    path(plan,preview);
    if(!run) {
      values.textContent=plan.length?'像素目标已转换。虚线为四邻域空闲栅格预览；此目标没有本地录制。':'此目标与起点之间没有连通的空闲栅格。';
      return;
    }
    const t=progress*run.end;
    const frames=run.frames.filter(f=>f[0]<=t);
    const positions=frames.map(f=>pixel(f[1],f[2]));
    path(positions,current);
    if(positions.length)dot(positions.at(-1),7,current.ink);
    for(const entry of overlays) {
      if(entry===activeRecord || !entry.run)continue;
      const coords=entry.track ??= entry.run.frames.map(f=>pixel(f[1],f[2]));
      const style=traceStyle(entry);
      path(coords,style);
      dot(coords.at(-1),4,style.ink);
    }
    const last=frames.at(-1);
    const state=progress===1?run.status:(t>=run.accepted?'已接受':'等待接受');
    values.textContent=t.toFixed(2)+' / '+run.end.toFixed(2)+' s · '+state+(last?
      ' · 位置 ('+last[1].toFixed(3)+', '+last[2].toFixed(3)+') m · 剩余 '+last[3].toFixed(3)+' m · 恢复 '+last[4]+' 次':' · 等待位置反馈');
    slider.setAttribute('aria-valuetext',t.toFixed(2)+' 秒');
  }
  const titles=['选取红点','提取红色连通域','从像素中心到地图坐标','发送 NavigateToPose'];
  function setStage(n) {
    stop();stage=n;progress=0;slider.value=0;
    tabs.forEach((b,i)=>{if(i===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
    byId('step-title').textContent=titles[n];
    byId('step-description').textContent=[
      '点击地图的白色区域，或选一个实测目标。键盘方向键可逐格移动。',
      '按颜色阈值筛出标记。左上角放大图中白格为前景，质心取这些像素坐标的平均值。',
      '翻转图像行号，再加半格取中心。每格 0.05 米，原点 (−10, −10) 米，地图旋转角为零。',
      chosenRun()?(activeRecord?'本地 CSV':'内置实测')+' · 拖动时间轴，比较栅格预览和 Nav2 实际轨迹。':'浏览器用点模型查找四邻域路径。复制下方命令运行本地仿真，导入 CSV 即可叠加实际轨迹。'
    ][n];
    byId('replay-controls').hidden=!(n===3 && chosenRun());
    byId('step-next').hidden=n===3;
    if(n===3) plan=previewPath();
    draw();
  }
  async function choose(u,v,historyView=false) {
    if(!cells)return;
    if(!free(u,v)) {byId('map-message').textContent='请选择白色空闲区；深色为障碍，灰色为未知。';return;}
    byId('map-message').textContent='';point=[u,v];recognize();
    importVersion++;pendingImport=null;
    byId('confirm-trace').hidden=true;
    byId('trace-notice').textContent='';
    byId('trace-file').value='';
    byId('trace-file').disabled=false;
    byId('copy-goal').disabled=false;
    byId('goal-command').textContent=localGoalCommand(u,v);
    const index=runs.findIndex(r=>r.pixel[0]===u && r.pixel[1]===v);select.value=index<0?'custom':String(index);
    activeRecord=null;overlays=new Set();goalRecords=[];
    const version=++selectionVersion;
    setStage(0);
    renderHistory();
    await historyReady;
    if(version!==selectionVersion)return;
    goalRecords=records.filter(r=>r.goal===point.join(',')).sort((a,b)=>b.date-a.date || b.id-a.id);
    // Only expand the selected goal's CSV files into feedback frames.
    const group=goalRecords, selectedPixel=point.slice();
    try {
      await Promise.all(group.map(async entry=>{
        if(!entry.run)entry.run=readLocalTrace(await entry.file.text(),selectedPixel).run;
      }));
    } catch {
      if(version===selectionVersion)byId('trace-notice').textContent='有记录无法读取，可下载原始 CSV 检查。';
    }
    if(version!==selectionVersion)return;
    activeRecord=group.find(entry=>entry.run) || null;
    overlays=new Set(group.filter(e=>e.run).slice(0,2));
    renderHistory();
    if(historyView || stage===3)showComparison();
  }
  byId('copy-goal').onclick=async()=>{
    try {
      await navigator.clipboard.writeText(byId('goal-command').textContent);
      byId('trace-notice').textContent='目标命令已复制。';
    } catch {
      byId('command-details').open=true;
      const range=document.createRange();range.selectNodeContents(byId('goal-command'));
      const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
      byId('trace-notice').textContent='请使用系统复制操作复制已选中的命令。';
    }
  };
  function showComparison(){
    setStage(3);progress=1;slider.value=1000;draw();
  }
  function renderHistory(){
    const goal=point.join(',');
    byId('backup-goal').disabled=backupBusy || !records.some(r=>r.goal===goal);
    byId('backup-all').disabled=backupBusy || !records.length;
    byId('backup-file').disabled=backupBusy || !cells;
    const targets=byId('history-target');
    targets.replaceChildren();
    for(const key of new Set([goal,...records.map(r=>r.goal)])){
      const option=document.createElement('option');
      option.value=key;option.textContent='目标 ('+key+')';targets.append(option);
    }
    const list=byId('history-list');list.replaceChildren();
    byId('history-state').textContent=goalRecords.length?'共 '+goalRecords.length+' 次导入':'这个目标还没有导入记录。';
    for(const [i,entry] of goalRecords.entries()){
      const card=document.createElement('div');card.className='history-entry';
      const title=document.createElement('strong');
      title.textContent='第 '+(goalRecords.length-i)+' 次 · '+entry.file.name;
      title.prepend(traceKey(traceStyle(entry,i)));
      const date=document.createElement('small');
      date.textContent=new Date(entry.date).toLocaleString('zh-CN')+(entry.temporary?' · 仅本次会话':'');
      card.append(title,date);
      const run=entry.run;
      const actions=document.createElement('div');actions.className='history-actions';
      if(run){
        const stats=runComparison(run,metric);
        const info=document.createElement('p');
        info.textContent=run.status+' · 耗时 '+stats.duration_s.toFixed(2)+' s · 终点误差 '+stats.end_error_m.toFixed(3)+' m';
        card.append(info);
        const label=document.createElement('label'), check=document.createElement('input');
        check.type='checkbox';check.checked=overlays.has(entry) || entry===activeRecord;
        check.disabled=entry===activeRecord;
        check.onchange=()=>{
          if(check.checked)overlays.add(entry);else overlays.delete(entry);
          if(stage!==3)showComparison();else draw();
        };
        label.append(check,entry===activeRecord?'当前轨迹':'叠加轨迹');
        const button=document.createElement('button');
        button.textContent=entry===activeRecord?'查看回放':'设为当前回放';
        button.onclick=()=>{activeRecord=entry;overlays.add(entry);showComparison();renderHistory();};
        actions.append(label,button);
      }
      const download=document.createElement('button');download.textContent='下载 CSV';
      download.onclick=()=>{
        const url=URL.createObjectURL(entry.file),a=document.createElement('a');
        a.href=url;a.download=entry.file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      };
      actions.append(download);card.append(actions);list.append(card);
    }
  }
  function validateMapFrames(run){
    if(run.frames.some(f=>{
        const [u,v]=pixel(f[1],f[2]).map(Math.round);
        return u<0 || v<0 || u>=width || v>=height;
      }))throw new Error('反馈位置超出此地图范围，请检查地图和坐标系。');
  }

  let restorePlan=null;
  async function backupAction(action){
    if(backupBusy)return;
    backupBusy=true;byId('restore-preview').disabled=true;renderHistory();
    const status=byId('backup-status');status.textContent='正在处理备份…';
    try {await historyReady;status.textContent=await action();}
    catch(error){status.textContent='备份操作未完成：'+error.message;}
    finally{backupBusy=false;byId('restore-preview').disabled=false;byId('backup-file').value='';renderHistory();}
  }

  function exportHistory(all){
    return backupAction(async()=>{
      const goal=point.join(',');
      const batch=records.filter(r=>all || r.goal===goal);
      const view={goal,active:activeRecord?.uid,overlays:[...overlays].map(r=>r.uid)};
      const blob=await makeHistoryBackup(batch,view,metric);
      const url=URL.createObjectURL(blob),link=document.createElement('a');
      link.href=url;link.download='nav2-'+(all?'all':goal.replace(',','-'))+'-'+Date.now()+'.tar';
      link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
      return '已打包 '+batch.length+' 条记录。';
    });
  }
  byId('backup-goal').onclick=()=>exportHistory(false);
  byId('backup-all').onclick=()=>exportHistory(true);
  function closePreview(){
    restorePlan=null;
    byId('preview-filter').onchange=null;
    byId('min-seconds').oninput=null;byId('min-meters').oninput=null;
    byId('preview-select-matches').onclick=null;
    byId('restore-preview').hidden=true;
    byId('preview-groups').replaceChildren();
  }
  async function localPreviewBaselines(local,archive,existing){
    const goals=new Set(archive.records.filter(r=>!existing.has(r.uid)).map(r=>r.goal));
    const latest=new Map();
    for(const row of local){
      if(!goals.has(row.goal))continue;
      const prior=latest.get(row.goal);
      if(!prior || row.date>prior.date || (row.date===prior.date && row.id>prior.id)){
        latest.set(row.goal,row);
      }
    }
    const baselines=new Map();
    for(const [goal,row] of latest){
      const baseline={row,stats:null};
      try {
        const run=row.run || readLocalTrace(await row.file.text(),goal.split(',').map(Number)).run;
        validateMapFrames(run);
        baseline.stats=runComparison(run,metric);
      } catch { /* Preserve the newest record's identity if its CSV cannot be read. */ }
      baselines.set(goal,baseline);
    }
    return baselines;
  }
  function displayedChange(value,local,digits){
    return Number((value-local).toFixed(digits));
  }
  function comparisonTable(stats,baseline){
    const table=document.createElement('table');table.className='preview-comparison';
    table.setAttribute('aria-label','本次备份与同一目标的本地最近记录对比');
    const head=table.createTHead().insertRow();
    for(const text of ['指标','本地最近','备份记录','变化']){
      const th=document.createElement('th');th.scope='col';th.textContent=text;head.append(th);
    }
    const body=table.createTBody();
    for(const [key,label,digits,unit,lower,higher] of [
      ['duration_s','导航耗时',2,'s','快','慢'],
      ['end_error_m','终点误差',3,'m','减少','增加']
    ]){
      const tr=body.insertRow(),th=document.createElement('th');th.scope='row';th.textContent=label;tr.append(th);
      const local=baseline?.stats?.[key],value=stats[key].toFixed(digits);
      tr.insertCell().textContent=local===undefined?'—':local.toFixed(digits)+' '+unit;
      tr.insertCell().textContent=value+' '+unit;
      const change=tr.insertCell();
      if(local===undefined){change.textContent='—';continue;}
      const delta=displayedChange(stats[key],local,digits);
      const magnitude=Math.abs(delta).toFixed(digits);
      change.textContent=Number(magnitude)===0?'持平':(delta<0?lower:higher)+' '+magnitude+' '+unit;
      change.className=delta<0?'delta-down':delta>0?'delta-up':'';
    }
    return table;
  }
  function showPreview(name,archive,existing,baselines){
    const groups=new Map(),selected=new Set();
    for(const record of archive.records){
      if(!groups.has(record.goal))groups.set(record.goal,[]);
      groups.get(record.goal).push(record);
      if(!existing.has(record.uid))selected.add(record.uid);
    }
    restorePlan={archive,selected};
    const count=archive.records.length;
    byId('preview-summary').textContent=name+' · '+groups.size+' 个目标 · '+count+' 次导航 · 新增 '+selected.size+' 条 · 已存在 '+(count-selected.size)+' 条';
    function updateCount(){
      byId('preview-count').textContent='已勾选 '+selected.size+' 条新增记录';
      byId('restore-confirm').disabled=selected.size===0;
    }
    function checkbox(text){
      const label=document.createElement('label'),input=document.createElement('input');
      input.type='checkbox';label.append(input,document.createTextNode(text));
      return {label,input};
    }
    const filter=byId('preview-filter'),bulk=byId('preview-select-matches');
    const secondsInput=byId('min-seconds'),metersInput=byId('min-meters');
    secondsInput.value='0';metersInput.value='0';filter.value='all';
    let eligible=[];
    function matches(record,baseline){
      if(filter.value==='all')return true;
      if(existing.has(record.uid) || !baseline?.stats)return false;
      const stats=archive.comparisons.get(record.uid);
      const timeGain=-displayedChange(stats.duration_s,baseline.stats.duration_s,2);
      const errorGain=-displayedChange(stats.end_error_m,baseline.stats.end_error_m,3);
      const faster=timeGain>0 && timeGain>=secondsInput.valueAsNumber;
      const closer=errorGain>0 && errorGain>=metersInput.valueAsNumber;
      return filter.value==='faster'?faster:filter.value==='closer'?closer:faster && closer;
    }
    function renderFiltered(){
      eligible=[];
      secondsInput.disabled=!['faster','both'].includes(filter.value);
      metersInput.disabled=!['closer','both'].includes(filter.value);
      byId('preview-groups').replaceChildren();
      const invalid=[secondsInput,metersInput].find(input=>!input.disabled && !input.validity.valid);
      if(invalid){
        bulk.disabled=true;
        byId('preview-matches').textContent=invalid===secondsInput?'请输入非负秒数，最多两位小数。':'请输入非负米数，最多三位小数。';
        updateCount();return;
      }
      for(const [goal,allRows] of groups){
        const rows=allRows.filter(record=>matches(record,baselines.get(goal)));
        if(!rows.length)continue;
        renderGroup(goal,rows);
      }
      bulk.disabled=eligible.length===0;
      byId('preview-matches').textContent=eligible.length?'当前结果可勾选 '+eligible.length+' 条新增记录。':'当前条件没有可勾选的新增记录。';
      updateCount();
    }
    function renderGroup(goal,rows){
      const box=document.createElement('div');box.className='preview-group';
      const group=checkbox('目标 ('+goal+') · '+rows.length+' 次导航');
      const summary=document.createElement('p'),list=document.createElement('ul');
      const available=[],baseline=baselines.get(goal);
      let seconds=0,errors=0;
      function updateGroup(){
        const checked=available.filter(item=>item.input.checked).length;
        group.input.disabled=!available.length;
        group.input.checked=checked>0 && checked===available.length;
        group.input.indeterminate=checked>0 && checked<available.length;
        updateCount();
      }
      for(const row of rows){
        const stats=archive.comparisons.get(row.uid),already=existing.has(row.uid);
        seconds+=stats.duration_s;errors+=stats.end_error_m;
        const li=document.createElement('li'),detail=document.createElement('small');
        const item=checkbox((already?'已存在':'新增')+' · '+row.file.name);
        item.input.checked=selected.has(row.uid);item.input.disabled=already;
        if(!already)available.push({input:item.input,uid:row.uid});
        item.input.onchange=()=>{
          if(item.input.checked)selected.add(row.uid);else selected.delete(row.uid);
          updateGroup();
        };
        detail.textContent=new Date(row.date).toLocaleString('zh-CN')+' · '+stats.status+' · 耗时 '+stats.duration_s.toFixed(2)+' s · 终点误差 '+stats.end_error_m.toFixed(3)+' m';
        li.append(item.label,detail);
        if(!already){
          detail.textContent=new Date(row.date).toLocaleString('zh-CN')+' · '+stats.status;
          li.append(comparisonTable(stats,baseline));
        }
        list.append(li);
      }
      group.input.onchange=()=>{
        for(const item of available){
          item.input.checked=group.input.checked;
          if(item.input.checked)selected.add(item.uid);else selected.delete(item.uid);
        }
        updateGroup();
      };
      summary.textContent='总耗时 '+seconds.toFixed(2)+' s · 平均终点误差 '+(errors/rows.length).toFixed(3)+' m · 新增 '+available.length+' 条 · 已存在 '+(rows.length-available.length)+' 条';
      box.append(group.label,summary);
      if(available.length){
        const note=document.createElement('p');note.className='preview-baseline';
        note.textContent=baseline?'本地最近导入：'+baseline.row.file.name+' · '+
          new Date(baseline.row.date).toLocaleString('zh-CN')+' · '+(baseline.stats?.status || 'CSV 无法读取'):
          '此红点暂无本地导航记录，可先恢复所需记录。';
        box.append(note);
      }
      box.append(list);byId('preview-groups').append(box);
      for(const item of available)eligible.push(item.uid);
      updateGroup();
    }
    filter.onchange=secondsInput.oninput=metersInput.oninput=()=>{selected.clear();renderFiltered();};
    bulk.onclick=()=>{
      for(const uid of eligible)selected.add(uid);
      renderFiltered();
    };
    renderFiltered();
    byId('restore-preview').hidden=false;
  }
  byId('restore-cancel').onclick=()=>{closePreview();byId('backup-status').textContent='已取消恢复。';};
  byId('backup-file').onchange=e=>{
    const file=e.target.files[0];if(!file)return;
    backupAction(async()=>{
      closePreview();
      if(!historyDB)throw new Error('浏览器本地存储不可用，请允许存储后重试。');
      const archive=await restoreHistoryBackup(file,free,validateMapFrames,metric);
      const local=await traceTransaction(historyDB,'readonly',store=>store.getAll());
      const existing=new Set(local.map(row=>row.uid));
      const baselines=await localPreviewBaselines(local.concat(records.filter(r=>r.temporary)),archive,existing);
      showPreview(file.name,archive,existing,baselines);
      return '备份已校验。核对预览后，点击「恢复所选记录」。';
    });
  };
  byId('restore-confirm').onclick=()=>{
    if(!restorePlan?.selected.size)return;
    backupAction(async()=>{
      const {archive,selected}=restorePlan;
      const batch=archive.records.filter(record=>selected.has(record.uid));
      const view=archive.view;
      const added=await mergeTraceHistory(historyDB,batch);
      closePreview();
      const saved=await traceTransaction(historyDB,'readonly',store=>store.getAll());
      const known=new Map(records.map(r=>[r.uid,r]));
      for(const entry of saved){
        const old=known.get(entry.uid);
        if(!old)records.push(entry);
        else if(old.temporary){old.id=entry.id;delete old.temporary;}
      }
      const target=batch.find(r=>r.goal===view?.goal)?.goal || batch[0].goal;
      await choose(...target.split(',').map(Number),true);
      if(view?.goal===target && target===point.join(',')){
        activeRecord=goalRecords.find(r=>r.uid===view.active) || activeRecord;
        if(Array.isArray(view.overlays) && view.active){
          const ids=new Set(view.overlays);
          overlays=new Set(goalRecords.filter(r=>r.run && ids.has(r.uid)));
          if(activeRecord)overlays.add(activeRecord);
        }
        showComparison();renderHistory();
      }
      return '已恢复 '+added.length+' 条，跳过已有 '+(batch.length-added.length)+' 条。';
    });
  };
  byId('history-target').onchange=e=>choose(...e.target.value.split(',').map(Number),true);
  async function showImported({run,file}) {
    const entry={uid:crypto.randomUUID(),goal:run.pixel.join(','),date:Date.now(),file};
    pendingImport=null;byId('confirm-trace').hidden=true;
    await historyReady;
    try {
      entry.id=await traceTransaction(historyDB,'readwrite',store=>store.add(entry));
    } catch {entry.temporary=true;}
    entry.run=run;records.push(entry);
    if(point.join(',')!==entry.goal){renderHistory();return;}
    ++selectionVersion;
    goalRecords=[entry,...goalRecords.filter(r=>r!==entry)];
    overlays.add(entry);activeRecord=entry;
    showComparison();renderHistory();
    byId('trace-notice').textContent='已导入 '+run.frames.length+' 帧 · '+run.status+
      (entry.temporary?'。浏览器存储不可用，本次记录仅供当前会话对比。':'。已保存到该目标的验证历史。');
  }
  byId('confirm-trace').onclick=()=>{if(pendingImport)showImported(pendingImport);};
  byId('trace-file').onchange=async e=>{
    const file=e.target.files[0];
    const version=++importVersion;
    pendingImport=null;byId('confirm-trace').hidden=true;
    if(!file)return;
    try {
      if(file.size>4*1024*1024)throw new Error('请选择 4 MiB 以内的单次目标录制。');
      const csv=await file.text();
      if(version!==importVersion)return;
      const {run,tagged}=readLocalTrace(csv,point);
      validateMapFrames(run);
      if(tagged)await showImported({run,file});
      else {
        pendingImport={run,file};
        byId('trace-notice').textContent='旧版 CSV 只有轨迹。请核对地图和原始目标，再关联到当前红点。';
        byId('confirm-trace').textContent='关联到目标 ('+point.join(', ')+')';
        byId('confirm-trace').hidden=false;
      }
    } catch(error) {byId('trace-notice').textContent=error.message;}
    finally {if(version===importVersion)e.target.value='';}
  };
  canvas.addEventListener('click',e=>{
    const b=canvas.getBoundingClientRect();
    choose(view.u+Math.floor((e.clientX-b.left)*view.w/b.width),view.v+Math.floor((e.clientY-b.top)*view.h/b.height));
  });
  canvas.addEventListener('keydown',e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(d){e.preventDefault();choose(point[0]+d[0],point[1]+d[1]);}
  });
  select.onchange=()=>{if(select.value==='custom')choose(200,145);else choose(...runs[Number(select.value)].pixel);};
  tabs.forEach((b,i)=>b.onclick=()=>{if(cells)setStage(i);});
  byId('step-next').onclick=()=>{if(cells)setStage(Math.min(3,stage+1));};
  slider.oninput=()=>{stop();progress=Number(slider.value)/1000;draw();};
  play.onclick=()=>{
    if(playing){stop();return;}
    const run=chosenRun();if(!run)return;
    if(run.end===0){progress=1;slider.value=1000;draw();return;}
    if(progress>=1)progress=0;
    const start=performance.now()-progress*run.end*1000;
    playing=true;play.textContent='暂停';
    function tick(now) {
      progress=Math.max(0,Math.min(1,(now-start)/(run.end*1000)));
      slider.value=Math.round(progress*1000);draw();
      if(progress<1)animation=requestAnimationFrame(tick);else stop();
    }
    animation=requestAnimationFrame(tick);
  };
  image.onload=()=>{
    base.drawImage(image,0,0);cells=base.getImageData(0,0,width,height).data;
    choose(...runs[0].pixel);
  };
  image.onerror=()=>{byId('map-message').textContent='地图加载失败，请重新加载页面。';};
  image.src=mapReplay.mapImage;
})();
