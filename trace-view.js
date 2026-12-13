// Shared by the course player and the runtime snapshot player. Keep all
// source lines, user data and console output as text, never markup.
function traceByteOffsets(chars){
  let offset=0;
  return chars.map(ch=>{
    const cp=ch.codePointAt(0),start=offset;
    offset+=cp<128?1:cp<2048?2:cp<=65535?3:4;
    return start;
  });
}
function createTraceView(get,motion){
  const {move,travel,carry,pulse,enabled}=motion;
  const board=get('filmBoard');
  function el(tag,classes,text){
    const item=document.createElement(tag);
    if(classes)item.className=classes;
    if(text!==undefined)item.textContent=text;
    return item;
  }
  function svg(tag,attrs,text){
    const item=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [key,value] of Object.entries(attrs))item.setAttribute(key,value);
    if(text!==undefined)item.textContent=text;
    return item;
  }
  function label(item,description){
    item.setAttribute('aria-label',description);
    return item;
  }

  // The source can be tall. Scroll its own viewport, never the document.
  const editors=new WeakMap();
  function centerLine(box,current){
    const height=box.clientHeight;
    if(!height)return;
    const y=current.offsetTop,h=current.offsetHeight;
    if(y<box.scrollTop+16||y+h>box.scrollTop+height-20)
      box.scrollTop=Math.max(0,y-Math.max(0,(height-h)*.42));
  }
  const layout=typeof ResizeObserver!=='undefined'&&new ResizeObserver(entries=>{
    for(const {target} of entries){
      const current=editors.get(target)?.current;
      if(current)centerLine(target,current);
      if(target===board&&scene&&scene.width!==board.clientWidth){
        fitGrids();
        connectRefs(false);
      }
    }
  });
  const lexical=/(\/\/.*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:auto|class|struct|template|typename|static|if|else|for|do|while|break|continue|switch|case|return|using|namespace|public|private|protected|try|catch|throw|new|delete|explicit|virtual|override|noexcept|const|constexpr|consteval|constinit|requires|concept|enum|default|final|mutable|co_await|co_yield|co_return|import|export)\b|\b(?:int|bool|long|char|unsigned|double|float|void|std|size_t|string|string_view|vector|array|queue|set|map|stack|unique_ptr|shared_ptr|weak_ptr)\b|\b(?:nullptr|true|false|\d[.\w]*)\b)/g;
  function colorCode(code,text){
    for(const [i,part] of text.split(lexical).entries()){
      if(!part)continue;
      if(i%2===0){code.append(part);continue;}
      const kind=part.startsWith('//')?'comment':/^["']/.test(part)?'literal':
        /^(?:\d|true|false|nullptr)/.test(part)?'number':
        /^(?:int|bool|long|char|unsigned|double|float|void|std|size_t|string|string_view|vector|array|queue|set|map|stack|unique_ptr|shared_ptr|weak_ptr)$/.test(part)?'type':'keyword';
      code.append(el('span','cpp-'+kind,part));
    }
  }
  function source(box,program,line,animate,focus,occurrence=0){
    let view=editors.get(box);
    if(view?.program!==program||!box.firstChild){
      const lines=program.split('\n');
      view={program,lines};
      editors.set(box,view);
      box.replaceChildren(...lines.map((text,i)=>{
        const row=el('div','trace-line');
        row.dataset.line=i+1;
        const number=el('span','trace-number',i+1);
        number.setAttribute('aria-hidden','true');
        const code=el('code');
        colorCode(code,text);
        row.append(number,code);
        return row;
      }));
      box.scrollTop=0;
      layout?.observe(box);
    }
    const prior=view.current,current=box.children[line-1];
    if(prior){
      prior.removeAttribute('aria-current');
      if(prior.querySelector('mark')){
        prior.lastChild.replaceChildren();
        colorCode(prior.lastChild,view.lines[prior.dataset.line-1]);
      }
    }
    if(!current)return;
    const top=box.scrollTop;
    current.setAttribute('aria-current','step');
    view.current=current;
    const code=current.lastChild,text=view.lines[line-1];
    let token=focus,start=-1;
    if(token){
      for(let n=0;n<=occurrence;n++)start=text.indexOf(token,start+1);
    }else{
      const src=text.split('//')[0];
      const out=src.match(/\b(?:cout|printf|print|println|puts)\b/);
      const literal=src.match(/(?<![=<>!])=\s*(-?\d+(?:\.\d+)?|false|true|nullptr)(?=\s*;)/);
      const name=src.match(/\b[A-Za-z_]\w*(?=\s*(?:(?:\+|-|\*|\/)?=(?!=)|\+\+|--|\.(?:push|pop|emplace|insert|reset|erase|reserve|resize|lock)\w*\())/);
      const control=src.match(/\b(?:if|return|for|while|break|continue|throw|co_await|co_return|co_yield)\b/);
      const match=out||control||literal||name;
      if(match){
        token=match[1]??match[0];
        start=match.index+match[0].length-token.length;
      }
    }
    if(start>=0){
      code.replaceChildren();
      colorCode(code,text.slice(0,start));
      code.append(el('mark','',token));
      colorCode(code,text.slice(start+token.length));
    }
    centerLine(box,current);
    if(animate){
      const delta=(prior?.offsetTop??current.offsetTop)-current.offsetTop+box.scrollTop-top;
      const distance=Math.sign(delta)*Math.min(Math.abs(delta),box.clientHeight*.7);
      // Move the gutter separately. The source stays readable while values fly.
      move(current.firstChild,[
        {transform:'translateY('+distance+'px)',opacity:.28},
        {transform:'translateY(0)',opacity:1}
      ],490);
      move(current,[{backgroundColor:'#0071e386'},{backgroundColor:'#21568b65'}],820);
    }
  }

  const names={
    array:'数组',string:'字符',bits:'二进制',grid:'矩阵',map:'键值表',object:'对象',heapObj:'动态对象',
    ref:'引用',call:'调用栈',stack:'栈',queue:'队列',deque:'双端队列',list:'链表',set:'集合',
    graph:'图',tree:'树',heap:'堆',lock:'同步',thread:'任务'
  };
  const scalarKinds=new Set(['var','ref','thread','lock']);
  const missing=/^(?:悬空|失效|已失效|已过期|已释放|失效引用|dangling|expired|invalid)$/i;
  let scene;
  function point(path,element,value,group){
    scene.points.set(path,{element,value,group});
    element.dataset.point=path;
    return element;
  }
  function valueText(value){
    if(value===' ')return '␣';
    if(value==='\n')return '↵';
    if(value==='\t')return '⇥';
    if(value==='')return '""';
    return String(value);
  }
  function cell(path,value,group){
    const item=el('span','trace-cell',valueText(value));
    if(value==='·')item.classList.add('vacant');
    if(value==='?')item.classList.add('unspecified');
    item.title=path+' = '+valueText(value);
    return point(path,item,value,group);
  }
  function scalar(kind,key,value){
    const slot=el('section','trace-slot trace-'+kind);
    const name=el('span','trace-name',key);
    const readable=valueText(value);
    const datum=cell(key,value);
    if(kind==='ref'){
      if(missing.test(readable))slot.classList.add('expired');
      scene.refs.push({slot,datum,key,target:readable});
      label(slot,key+' 指向 '+readable);
    }
    if(kind==='thread'||kind==='lock'){
      name.dataset.kind=names[kind];
      slot.dataset.wait=String(/等待|待获锁|阻塞|未就绪|待调用/.test(readable));
    }
    slot.append(name,datum);
    return slot;
  }
  function indexed(container,key,values,kind){
    const stack=kind==='stack'||kind==='call',queue=kind==='queue'||kind==='deque';
    const offsets=kind==='string'&&scene.byteIndices?traceByteOffsets(values):null;
    const area=el('div','trace-sequence seq-'+kind);
    if(!values.length)area.append(el('span','trace-empty','空'));
    values.forEach((value,i)=>{
      const holder=el('div','trace-element');
      const index=kind==='set'?'':stack?(i===values.length-1?'栈顶':i):
        queue?(i===0?'队首':i===values.length-1?'队尾':i):offsets?.[i]??i;
      const number=el('small','trace-index',index);
      const datum=cell(key+'['+(offsets?.[i]??i)+']',value,key);
      if(index!=='')holder.append(number);
      holder.append(datum);
      area.append(holder);
    });
    container.append(area);
  }
  function grid(container,key,values){
    const columns=values.reduce((max,row)=>Math.max(max,row.length),0);
    if(!columns){
      container.append(el('span','trace-empty','空'));
      return;
    }
    const scroller=el('div','trace-grid-scroll');
    const matrix=el('table','trace-grid');
    const header=el('tr');
    header.append(el('th'));
    for(let j=0;j<columns;j++)header.append(el('th','',j));
    matrix.append(header);
    values.forEach((row,i)=>{
      const tr=point(key+'['+i+']',el('tr'));
      tr.append(el('th','',i));
      row.forEach((value,j)=>{
        const td=el('td');
        td.append(cell(key+'['+i+','+j+']',value));
        tr.append(td);
      });
      matrix.append(tr);
    });
    scroller.append(matrix);
    container.append(scroller);
    scene.grids.push(scroller);
  }
  function fields(container,key,record,kind){
    const area=el('div','trace-fields');
    for(const [field,value] of Object.entries(record)){
      const entry=el('div','trace-pair');
      entry.append(el('span','trace-field',field+(kind==='map'?' →':'')),cell(key+'.'+field,value));
      area.append(entry);
    }
    if(!area.childElementCount)area.append(el('span','trace-empty','空'));
    container.append(area);
  }

  function positions(n,edges,tree){
    if(n<=1)return [[144,50]];
    if(tree){
      const depth=Array(n).fill(-1);
      const root=Array.from({length:n},(_,i)=>i).find(i=>!edges.some(([,b])=>b===i))??0;
      depth[root]=0;
      const todo=[root];
      for(const u of todo){
        for(const [a,b] of edges){
          const v=a===u?b:b===u?a:-1;
          if(v>=0&&depth[v]===-1){depth[v]=depth[u]+1;todo.push(v);}
        }
      }
      const bottom=Math.max(...depth);
      if(!depth.includes(-1)&&bottom<4)return depth.map((level,i)=>{
        const width=depth.filter(d=>d===level).length;
        const j=depth.slice(0,i).filter(d=>d===level).length;
        const gap=Math.min(122,262/width);
        return [144+(j-(width-1)/2)*gap,22+level*50];
      });
    }
    if(n===2)return [[80,39],[208,39]];
    // A constant layout keeps vertex identity stable as edges are discovered.
    return Array.from({length:n},(_,i)=>{
      const a=Math.PI*(1+2*i/n);
      return [144+114*Math.cos(a),80+58*Math.sin(a)];
    });
  }
  function graph(container,key,kind,data){
    const heap=kind==='heap';
    if(heap)data={nodes:data,edges:data.slice(1).map((_,i)=>[Math.floor(i/2),i+1]),active:[0]};
    const {nodes,edges,active=[],directed}=data;
    if(!nodes.length){container.append(el('span','trace-empty','空'));return;}
    const pts=positions(nodes.length,edges,kind!=='graph');
    const height=Math.max(...pts.map(p=>p[1]))+23;
    const chart=svg('svg',{class:'trace-graph',viewBox:'0 0 288 '+height,role:'img'});
    const markerId='trace-end-'+scene.charts++;
    if(directed){
      const marker=svg('marker',{id:markerId,viewBox:'0 0 8 8',refX:7,refY:4,markerWidth:5,markerHeight:5,orient:'auto'});
      marker.append(svg('path',{d:'M0 0L8 4L0 8Z',fill:'#738699'}));
      const defs=svg('defs',{});defs.append(marker);chart.append(defs);
    }
    const details=[];
    for(const [a,b,weight] of edges){
      const [x,y]=pts[a],[tx,ty]=pts[b],dx=tx-x,dy=ty-y,len=Math.hypot(dx,dy)||1;
      const from=18/len,to=(directed?21:18)/len;
      const path=a===b?'M'+(x-10)+' '+(y-12)+' c-16 -27 36 -27 20 0':
        'M'+(x+dx*from)+' '+(y+dy*from)+' L'+(tx-dx*to)+' '+(ty-dy*to);
      const edge=svg('path',{d:path,class:'trace-edge',pathLength:1});
      if(directed)edge.setAttribute('marker-end','url(#'+markerId+')');
      if(active.includes(a)&&active.includes(b))edge.classList.add('active');
      const link=JSON.stringify([key,a,b,weight]);
      scene.edges.set(link,edge);
      chart.append(edge);
      const weighted=weight!==undefined;
      if(weighted)chart.append(svg('text',{x:(x+tx)/2,y:(y+ty)/2+4,class:'weight'},weight));
      details.push(nodes[a]+(directed?'→':'—')+nodes[b]+(weighted?' 权重 '+weight:''));
    }
    nodes.forEach((value,i)=>{
      const [x,y]=pts[i];
      const node=svg('g',{'data-vertex':i,class:active.includes(i)?'active':''});
      const name=String(value);
      const width=Math.max(34,[...name].reduce((n,c)=>n+(c.charCodeAt(0)>255?12:7),10));
      node.append(svg('rect',{x:x-width/2,y:y-16,width,height:32,rx:16}),svg('text',{x,y:y+4},name));
      point(key+'['+i+']',node,value,key);
      chart.append(node);
    });
    label(chart,key+'，'+nodes.join('、')+'。'+details.join('，')+
      (active.length?'。当前 '+active.map(i=>nodes[i]).join('、'):''));
    container.append(chart);
  }
  function record(kind,key,value){
    if(scalarKinds.has(kind))return scalar(kind,key,value);
    const category={grid:'matrix',graph:'network'}[kind]??kind;
    const block=point(key,el('section','trace-record trace-'+category));
    const title=el('div','trace-label');
    const caption=scene.byteIndices&&kind==='string'?'字符 · 字节下标':names[kind];
    title.append(el('span','trace-name',key),el('span','trace-kind',caption));
    block.append(title);
    if(kind==='grid')grid(block,key,value);
    else if(['object','heapObj','map'].includes(kind))fields(block,key,value,kind);
    else if(['tree','graph','heap'].includes(kind))graph(block,key,kind,value);
    else indexed(block,key,Array.from(value),kind);
    return block;
  }

  function terminal(kind,text){
    const block=el('section','trace-console console-'+kind);
    const name=kind==='out'?'输出':'输入';
    const consoleText=point(kind,label(el('samp','trace-output'),name+' '+text),text);
    block.append(el('span','trace-console-label',name),consoleText);
    for(const char of text){
      const glyph=el('span','trace-glyph',char);
      if(char===' ')glyph.classList.add('trace-space');
      if(char==='\n')glyph.classList.add('trace-break');
      consoleText.append(glyph);
      if(char==='\n')consoleText.append(el('br'));
    }
    return block;
  }

  // Draw pointer links in board-local coordinates, even after responsive
  // reflow. Only the SVG is updated on resize, so data and scoring stay put.
  function rect(item){
    const r=item.getBoundingClientRect(),parent=board.getBoundingClientRect();
    return {x:r.left-parent.left,y:r.top-parent.top,w:r.width,h:r.height};
  }
  function connectRefs(animate,previous){
    if(!scene?.overlay?.isConnected)return;
    scene.width=board.clientWidth;
    const layer=scene.overlay;
    layer.replaceChildren();
    const links=new Map();
    scene.links=links;
    for(const ref of scene.refs){
      const pin=scene.points.get(ref.target)?.element;
      if(!pin||pin===ref.datum)continue;
      const a=rect(ref.slot),b=rect(pin);
      if(!a.w||!b.w)continue;
      const sameRow=Math.abs(a.y+a.h/2-b.y-b.h/2)<19;
      const startX=Math.round(a.x+a.w/2),startY=a.y+a.h;
      const targetX=Math.round(b.x+b.w/2);
      let d,x,y,angle;
      if(sameRow){
        x=targetX;y=b.y+b.h+1;angle=0;
        const base=Math.max(startY,y)+12;
        d='M'+startX+' '+startY+' C'+startX+' '+base+' '+x+' '+base+' '+x+' '+y;
      }else{
        // Run down a margin, not through intervening value cells.
        const forward=b.y>a.y;
        const left=(a.x+b.x)<board.clientWidth*.8;
        const side=left?4:board.clientWidth-4;
        x=targetX;y=forward?b.y-1:b.y+b.h+1;angle=forward?180:0;
        const sy=forward?startY:a.y,dy=forward?6:-6;
        const turn=Math.sign(side-startX)*5,back=Math.sign(x-side)*5;
        const v=Math.sign(y-sy);
        d=Math.abs(sy-y)<29
          ?'M'+startX+' '+sy+' C'+startX+' '+(sy+dy*1.65)+' '+x+' '+(y-dy*1.65)+' '+x+' '+y
          :'M'+startX+' '+sy+' q0 '+dy+' '+turn+' '+dy+' H'+(side-turn)+
            ' q'+turn+' 0 '+turn+' '+(v*5)+' V'+(y-dy-v*5)+' q0 '+(v*5)+' '+back+' '+(v*5)+
            ' H'+(x-back)+' q'+back+' 0 '+back+' '+dy;
      }
      const path=svg('path',{d,pathLength:1,class:'trace-pointer'});
      const arrow=svg('path',{d:'M-4 5L0 0L4 5',class:'trace-pointer-tip',transform:'translate('+x+' '+y+') rotate('+angle+')'});
      layer.append(path,arrow);
      links.set(ref.key,{path,target:ref.target});
      ref.slot.classList.add('linked');
      pin.classList.add('pointed');
      if(animate&&previous?.points.get(ref.key)?.value!==ref.target){
        move(path,[{strokeDashoffset:1},{strokeDashoffset:0}],800);
        move(arrow,[{opacity:0},{opacity:1}],280,520);
        pulse(pin,480);
      }
    }
    if(animate&&previous)for(const [key,link] of previous.links||[]){
      if(links.get(key)?.target===link.target)continue;
      const fading=link.path.cloneNode(false);
      fading.setAttribute('class','trace-disconnect film-exit');
      layer.prepend(fading);
      move(fading,[{strokeDashoffset:0,opacity:.75},{strokeDashoffset:1,opacity:0}],450);
    }
  }

  // Match stable positions first. For a shift or a permutation a value
  // should move, including when several elements have equal keys.
  function matchCells(previous){
    const before=previous?.points??new Map(),matches=new Map(),used=new Set();
    const slots=[...scene.points].filter(([,v])=>v.value!==undefined);
    for(const [key,item] of slots){
      const same=before.get(key);
      if(same&&same.value===item.value){
        matches.set(key,same);
        used.add(same);
      }
    }
    for(const [key,item] of slots){
      if(matches.has(key)||!item.group)continue;
      const match=[...before.values()].find(other=>other.group===item.group&&!used.has(other)&&other.value===item.value);
      if(match){
        matches.set(key,match);
        used.add(match);
      }
    }
    return {matches,used};
  }
  function ghost(old){
    if(!old.box||!old.box.w||old.value===undefined||old.value==='·')return;
    const item=el('span','trace-ghost film-exit');
    item.dataset.value=valueText(old.value);
    item.setAttribute('aria-hidden','true');
    const {x,y,w,h}=old.box;
    Object.assign(item.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
    board.append(item);
    move(item,[{transform:'none',opacity:.94},{transform:'translateY(-18px) scale(.78)',opacity:0}],420);
  }
  function focusFlows(flow){
    const sources=new Map();
    const mark=path=>{
      const target=scene.points.get(path)?.element;
      target?.classList.add('trace-focus');
      return target;
    };
    for(const path of (Array.isArray(flow)?flow:flow?[flow]:[])){
      const [from,to]=path.split('>');
      const source=mark(from);
      if(to){
        mark(to);
        if(source){
          if(!sources.has(to))sources.set(to,[]);
          sources.get(to).push(source);
        }
      }
    }
    return sources;
  }
  function bridge(from,to,delay){
    const a=rect(from),b=rect(to);
    if(!a.w||!b.w)return;
    const signal=el('span','trace-dot film-exit');
    signal.setAttribute('aria-hidden','true');
    const dx=a.x+a.w/2-b.x-b.w/2,dy=a.y+a.h/2-b.y-b.h/2;
    Object.assign(signal.style,{left:b.x+b.w/2-4+'px',top:b.y+b.h/2-4+'px'});
    board.append(signal);
    move(signal,[
      {transform:'translate('+dx+'px,'+dy+'px)',opacity:0},
      {opacity:1,offset:.12},
      {transform:'translate('+dx*.55+'px,'+(dy*.52-12)+'px)',opacity:1,offset:.45},
      {transform:'none',opacity:0}
    ],750,delay);
  }
  function printOutput(previous,sources,origin){
    const output=scene.points.get('out');
    if(!output)return;
    const before=previous?.points.get('out')?.value||'';
    if(before===output.value)return;
    const start=output.value.startsWith(before)?Array.from(before).length:0;
    const chars=[...output.element.querySelectorAll('.trace-glyph')].slice(start);
    const from=sources.get('out')??[origin];
    const interval=Math.min(80,540/Math.max(1,chars.length));
    chars.forEach((glyph,i)=>{
      const index=Math.floor(i*from.length/chars.length);
      if(i<18)carry(from[index],glyph,interval*i);
      else move(glyph,[{opacity:0},{opacity:1}],360,550);
    });
    pulse(output.element,550);
  }
  function fitGrids(){
    for(const scroller of scene.grids){
      scroller.classList.toggle('wide',scroller.firstChild.offsetWidth>scroller.clientWidth);
      const selected=scroller.querySelector('.trace-focus,.trace-changed');
      if(selected)scroller.scrollLeft=selected.offsetLeft-scroller.clientWidth/2;
    }
  }
  function changes(previous,sources,animate){
    const {matches,used}=matchCells(previous);
    const line=get('filmSource').querySelector('[aria-current]');
    const origin=line?.querySelector('mark')||line?.lastChild;
    const moved=[];
    for(const [path,next] of scene.points){
      const old=matches.get(path),same=old?.element.dataset.point===path;
      if(!same&&next.value!==undefined&&path!=='out'&&path!=='in'&&next.value!=='·'){
        next.element.classList.add('trace-changed');
        moved.push([path,next,old]);
      }
    }
    fitGrids();
    connectRefs(animate,previous);
    if(!animate)return;
    if(previous)for(const [key,item] of previous.points){
      if(key!=='in'&&key!=='out'&&!used.has(item)&&!item.element.matches('g'))ghost(item);
    }
    for(const [id,edge] of scene.edges){
      if(!previous?.edges.has(id)||edge.classList.contains('active'))
        move(edge,[{strokeDashoffset:1},{strokeDashoffset:0}],750);
    }
    for(const vertex of board.querySelectorAll('.trace-graph g.active,.trace-graph g.trace-focus'))
      move(vertex,[{transform:'scale(.86)'},{transform:'scale(1.16)',offset:.38},{transform:'none'}],780);
    for(const [path,targets] of sources){
      const dest=scene.points.get(path)?.element;
      if(!dest||path==='out')continue;
      // A transfer of equal values can move the glyph itself. Multiple
      // operands converging on a computed result use separate pulses.
      for(const [i,from] of targets.entries()){
        if(from===dest)continue;
        if(targets.length===1&&from.textContent===dest.textContent&&dest.classList.contains('trace-cell')){
          carry(from,dest);
          dest.classList.add('trace-carried');
        }else bridge(from,dest,i*85);
      }
    }
    for(const [i,[key,next,prior]] of moved.entries()){
      const item=next.element;
      if(item.matches('g,.trace-carried'))continue;
      const delay=Math.min(i*62,320);
      if(prior?.box){
        const after=rect(item);
        travel(item,prior.box.x-after.x,prior.box.y-after.y,delay);
      }else if(item.closest('.trace-ref,.trace-lock,.trace-thread')){
        move(item,[{transform:'translateY(8px) scale(.92)',opacity:0},{transform:'none',opacity:1}],580,delay);
      }else if(sources.has(key)){
        move(item,[{opacity:0,transform:'scale(.72)'},{opacity:1,transform:'scale(1.1)',offset:.76},{opacity:1,transform:'none'}],510,345+delay);
      }else if(!get('filmCode').hidden&&origin&&moved.length<=6&&String(next.value).length<=12){
        carry(origin,item,delay);
      }else{
        move(item,[{transform:'translateY(15px) scale(.82)',opacity:.1},{transform:'none',opacity:1}],660,delay);
      }
      if(i<5)pulse(item,delay+470);
    }
    for(const focus of board.querySelectorAll('.trace-focus:not(.trace-changed):not(g)'))pulse(focus,40);
    printOutput(previous,sources,origin);
  }
  function render(frame,animate,retain=true){
    const previous=retain?scene:null;
    if(animate&&previous){
      for(const entry of previous.points.values()){
        if(entry.value!==undefined)entry.box=rect(entry.element);
      }
    }
    scene={points:new Map(),refs:[],charts:0,edges:new Map(),grids:[],byteIndices:!!frame.addresses};
    const fragment=document.createDocumentFragment();
    const state=frame.state;
    board.classList.toggle('trace-extra',Boolean(frame.extension));
    if(state.in!==undefined)fragment.append(terminal('in',state.in));
    const memory=el('section','trace-memory');
    let row;
    for(const [name,value] of Object.entries(state)){
      const [kind,key]=traceKey(name);
      if(kind==='in'||kind==='out')continue;
      const item=record(kind,key,value);
      if(scalarKinds.has(kind)){
        if(!row){row=el('div','trace-row');memory.append(row);}
        row.append(item);
      }else{
        row=null;
        memory.append(item);
      }
    }
    if(!memory.childElementCount)memory.append(el('span','trace-empty','暂无活动变量'));
    const matrices=[...memory.querySelectorAll('.trace-matrix')];
    if(matrices.length===2&&matrices.every(m=>m.querySelectorAll('td').length<=12&&m.querySelectorAll('tr:first-child th').length<=4)){
      const pair=el('div','trace-matrices');
      matrices[0].before(pair);
      pair.append(...matrices);
    }
    if(!frame.extension&&!memory.querySelector('.trace-record')&&memory.querySelectorAll('.trace-slot').length<=4){
      memory.classList.add('trace-scalars');
    }
    fragment.append(memory);
    if(!frame.extension)fragment.append(terminal('out',state.out??''));
    scene.overlay=svg('svg',{class:'trace-pointers','aria-hidden':'true'});
    fragment.append(scene.overlay);
    board.replaceChildren(fragment);
    const flows=focusFlows(frame.flow);
    changes(previous,flows,animate);
  }
  function clear(){
    scene=undefined;
  }
  layout?.observe(board);
  return {render,source,clear};
}
