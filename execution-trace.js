// Each group begins at an existing prediction boundary. Its beats follow
// source lines in execution order (including loops, calls and returns).
// Store the small patches; materialize snapshots only for the selected lesson.
const executionTraces=new Map();
function traceLesson(id,...groups){
  if(executionTraces.has(id))throw new Error('重复的示例推演 '+id);
  executionTraces.set(id,{groups});
}
traceLesson.extension=(id,...groups)=>{
  traceLesson(id,...groups);
  executionTraces.get(id).extension=true;
};

function traceKey(key){
  if(key==='in'||key==='out')return [key,key];
  const i=key.indexOf(':');
  return i<0?['var',key]:[key.slice(0,i),key.slice(i+1)];
}

// The judge ignores trailing whitespace. The terminal demonstrates each
// insertion, including spaces before a newline and a final line terminator.
const spacedOutput=new Set([2,3,13,15,25,27,28,29,30,32,33,38,44,46,47,53,54,55,60,70,71,73,74,85,
  86,87,91,94,101,117,126,128,131,132,133,136,211,213,223,225,239,242,244,262]);
function traceStdout(id){
  const output=demos[id].expected;
  if([78,80,83].includes(id))return output.split('\n').join(' \n')+' \n';
  if([97,102].includes(id))return output.replace('\n',' \n');
  if([106,265,320].includes(id))return output+'\n';
  return (id===44?output.split('\n').join(' \n'):output)+(spacedOutput.has(id)?' ':'');
}

// Some original predictions work through a different input, or a whole
// algorithm after a short demonstration. Keep this problem's state separate.
function extensionState(id,story,stage){
  const state={},graph=filmGraphs[id],row=story.frames[stage];
  if(id===82)return {'grid:棋盘距离':row.slice(1).map(r=>r.split(' '))};
  if(id===130){
    // Request edges point from a window to a lock. Ownership points from
    // the lock to its holder. Opposing acquisition order closes the cycle.
    const edges=[[[1,0],[2,1]],[],[[1,0],[3,2]],[[1,0],[3,2],[0,3]],[[1,0],[3,2],[0,3],[2,1]]][stage];
    state['graph:窗口请求锁 · 锁指向持有者']={nodes:['A','锁 S','B','锁 L'],edges,directed:true,
      active:[[2,1],[],[0,2],[0,3],[0,1,2,3]][stage]};
  }
  if([89,98,99,110].includes(id)){
    const root=id===110;
    const edges=root?[[0,1],[1,2],[1,3]]:id===89?[[0,1],[1,2]].slice(0,stage):
      [[0,1],[1,2],[2,3]].slice(0,[0,2,2,3][stage]);
    const active=root?[Number(row[1])]:[...row[1].matchAll(/(\d)–(\d)/g)].flatMap(m=>[m[1]-1,m[2]-1]);
    state[root?'tree:树与根节点':'graph:已连接的边']={nodes:root?[0,1,2,3]:[1,2,3,4],edges,active:[...new Set(active)]};
  }
  if(id===68){
    state['array:时间点']=[1,2,3,4,5,6,7,8];
    state['array:对象存活']=['●','●','●','●','●','●','●','·'];
    state['array:线程借用']=['·','·','●','●','●','●','●','·'];
  }
  if(id===135||id===136){
    state['array:时钟（毫秒）']=id===135?[0,20,50,60,70]:[0,10,20,30,35,40,60,80];
    const tick=Number.parseInt(row[1],10);
    if(Number.isFinite(tick))state['ref:当前']='时钟（毫秒）['+state['array:时钟（毫秒）'].indexOf(tick)+']';
    if(id===136)state['queue:待取订单']=row[1].match(/\b10\d\b/g)??[];
  }
  if(id===76&&row[3]!=='结束')state['ref:mid']='有序数组['+row[3]+']';
  if(id===79){
    const [lo,hi]=row[3].match(/\d+/g).map(Number);
    state['array:候选锯高']=Array.from({length:11},(_,i)=>i<lo||i>hi?'·':i);
  }
  if(graph){
    const {nodes,edges,undirected,active}=graph;
    state[(id>=20&&id<=22?'tree:':'graph:')+'访问节点']={nodes,edges,directed:!undirected,active:active[stage]};
  }
  story.fields.forEach((label,i)=>{
    const value=row[i+1];
    const parts=/^(∅|空|空队列)$/.test(value)?[]:value.split(/\s+/);
    if(/^(窗口|工作线程|主线程|接单者|消费者|售票窗口|P ·|Q ·|重启相对|任务状态|新读请求|新写请求)/.test(label)){
      state['thread:'+label]=value;
    }else if(/锁的持有者|占锁|条件谓词|接单状态/.test(label)){
      state['lock:'+label]=value;
    }else if(/频数表|值→下标|数字库存/.test(label)&&parts.every(v=>/[:→]/.test(v))){
      state['map:'+label]=Object.fromEntries(parts.map(v=>v.split(/[:→]/)));
    }else if(/栈底|栈顶|等待栈|栈里/.test(label)){
      state['stack:'+label]=/栈顶在前/.test(label)?parts.reverse():parts;
    }else if(/队列|队首|待领|左侧未取|右侧未取|缓存内容/.test(label)&&!label.includes('时刻')){
      state['queue:'+label]=parts;
    }else if(/窗口$|公共前缀|构造串|源前缀/.test(label)){
      state['string:'+label]=value==='空串'?'':parts.join('');
    }else if(/小顶堆中就绪点|堆内候选/.test(label)){
      state['heap:'+label]=parts;
    }else if(/二进制|已处理的集合/.test(label)){
      state['bits:'+label]=value;
    }else if(/连通片区|当前连通块/.test(label)){
      state['set:'+label]=parts;
    }else if(/还没读的区间|装车方案|合法前缀|已输出列表|已输出排列|当前排列前缀|当前距离|各点距离|当前行（/.test(label)){
      state['array:'+label]=value.includes('、')?value.split('、'):parts;
    }else if(/序列|顺序|集合|数组|累计日志|前缀和表|网格第|合并结果|已有元素|保留结果|槽位|待输出|连续存储|下标表|输出顺序|距离 d|剩余入度|dp\[0|最大价值/.test(label)||parts.length>1&&parts.every(s=>/^[-\d.+∞]+$/.test(s))){
      state['array:'+label]=parts;
    }else state['var:'+label]=value;
  });
  return state;
}

function buildExecutionTrace(id){
  const story=visualLessons.get(id);
  if(!story)return null;
  const groups=[],frames=[];
  if(id===320){
    // The introductory lesson already has a dedicated character-by-character
    // renderer. It shares the numbered source viewer and prediction player.
    story.frames.forEach((row,i)=>{
      groups.push({start:i,end:i});
      frames.push({line:i<2?4:6,action:i?row[0]:'进入 main，准备创建变量 x。',stage:i});
    });
    return {frames,groups,story,mainCount:frames.length};
  }
  const sequence=executionTraces.get(id);
  let state={};
  for(const [stage,steps] of sequence.groups.entries()){
    const start=frames.length;
    for(const [line,action,patch,flow] of steps){
      state={...state};
      for(const [key,value] of Object.entries(patch)){
        if(value===null)delete state[key];
        else state[key]=key==='out'&&value===true?traceStdout(id):value;
      }
      frames.push({line,action,state,flow,stage:sequence.extension?null:stage});
    }
    if(!sequence.extension)groups.push({start,end:frames.length-1});
  }
  const mainCount=frames.length;
  if(sequence.extension)story.frames.forEach(([action],stage)=>{
    groups.push({start:frames.length,end:frames.length});
    frames.push({action,stage,extension:true,state:extensionState(id,story,stage)});
  });
  return {frames,groups,story,mainCount};
}
