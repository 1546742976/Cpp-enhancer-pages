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
  const imports = new Map();
  let pendingImport = null, importVersion = 0;
  const chosenRun = () => imports.get(point.join(',')) || runs.find(r => r.pixel[0] === point[0] && r.pixel[1] === point[1]);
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
  function path(points,color,dashed) {
    if(!points.length) return;
    ctx.beginPath();ctx.setLineDash(dashed?[7,5]:[]);ctx.lineWidth=4;ctx.strokeStyle=color;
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
    dot(point,stage===1?4*scale:9,'#ed383e');
    values.textContent='像素 (u, v) = ('+point.join(', ')+')';
    if(stage===1) {
      const size=8, left=16, top=16;
      ctx.fillStyle='#172333';ctx.fillRect(left,top,11*size,11*size);
      ctx.fillStyle='#fff';for(const [a,b] of mask)ctx.fillRect(left+a*size,top+b*size,size-1,size-1);
      values.textContent='前景 '+mask.length+' 个像素 · 质心 ('+centroid.join(', ')+')';
    }
    if(stage===2) values.textContent='地图行 '+(height-1-centroid[1])+' · x = '+x.toFixed(3)+' m · y = '+y.toFixed(3)+' m';
    if(stage!==3)return;
    path(plan,'#007c7a',true);
    if(!run) {
      values.textContent=plan.length?'像素目标已转换。虚线为四邻域空闲栅格预览；此目标没有本地录制。':'此目标与起点之间没有连通的空闲栅格。';
      return;
    }
    const t=progress*run.end;
    const frames=run.frames.filter(f=>f[0]<=t);
    const positions=frames.map(f=>pixel(f[1],f[2]));
    path(positions,'#2975be',false);
    if(positions.length)dot(positions.at(-1),7,'#2975be');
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
      chosenRun()?(imports.has(point.join(','))?'本地 CSV':'内置实测')+' · 拖动时间轴，比较栅格预览和 Nav2 实际轨迹。':'浏览器用点模型查找四邻域路径。复制下方命令运行本地仿真，导入 CSV 即可叠加实际轨迹。'
    ][n];
    byId('replay-controls').hidden=!(n===3 && chosenRun());
    byId('step-next').hidden=n===3;
    if(n===3) plan=previewPath();
    draw();
  }
  function choose(u,v) {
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
    setStage(0);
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
  function showImported(run) {
    imports.set(point.join(','),run);
    pendingImport=null;byId('confirm-trace').hidden=true;
    setStage(3);progress=1;slider.value=1000;draw();
    byId('trace-notice').textContent='已导入 '+run.frames.length+' 帧 · '+run.status+
      (plan.length?'。可播放或拖动回放。':'。反馈起点与目标之间没有可用的栅格预览。');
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
      if(run.frames.some(f=>{
        const [u,v]=pixel(f[1],f[2]).map(Math.round);
        return u<0 || v<0 || u>=width || v>=height;
      }))throw new Error('反馈位置超出此地图范围，请检查地图和坐标系。');
      if(tagged)showImported(run);
      else {
        pendingImport=run;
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
