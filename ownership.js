// These authored traces illustrate the original teaching examples and their variants.
const uniqueReading='§6.12.1，PDF 第 195–198 页';
const sharedReading='§6.12.2，PDF 第 198–201 页';
function frame(code,caption,variables,alive=['A'],links=[]){
  return {code,caption,variables,alive,links};
}
function scenario(title,pointers,objects,frames){
  return {title,pointers,objects,frames};
}
const uniqueFactory=scenario('工厂返回与移动',['p','q'],['int(7)'],[
  frame('auto p = makeValue(7);','工厂返回的 unique_ptr 由 p 接收。右边只有一个值为 7 的对象，p 负责释放它。',{p:'A'}),
  frame('auto q = std::move(p);','同一个对象交给 q，p 变空。移动的是所有权，对象的地址和值都没变。',{p:'空',q:'A'}),
  frame('cout << (p == nullptr) << " " << *q;','先检查空指针，再经仍持有对象的 q 读取 7。与下方示例输出 1 7 对照。',{p:'空',q:'A'}),
  frame('}  // 离开作用域','q 析构时释放对象，空的 p 没有资源需要释放。',{p:'离开作用域',q:'离开作用域'},[])
]);
function shareTransfer(move){
  return scenario(move?'移动 shared_ptr':'复制 shared_ptr',['a','b'],['int(7)'],[
    frame('auto a = make_shared<int>(7);','a 是第一个强所有者，控制块记录的强引用数为 1。',{a:'A'}),
    move?frame('auto b = std::move(a);','a 把已有份额交给 b。两个变量的 use_count() 分别为 0 和 1。',{a:'空',b:'A'}):
      frame('auto b = a;','复制后有两条实线指向同一个对象。两个变量的 use_count() 都读到同一个计数 2。',{a:'A',b:'A'}),
    move?frame('b.reset();','b 是最后一个强所有者。它释放后，值为 7 的对象立即析构。',{a:'空',b:'空'},[]):
      frame('b.reset();','去掉 b 的份额，强计数从 2 降到 1。a 仍可访问对象。',{a:'A',b:'空'}),
    ...(move?[]:[frame('a.reset();','最后一条强边消失，值为 7 的对象析构。',{a:'空',b:'空'},[])])
  ]);
}
const moveCast=scenario('转换与移动构造',['p','q'],['int(3)'],[
  frame('auto p = make_unique<int>(3);','p 独占这个整数。先预测只写 std::move(p) 会不会清空它。',{p:'A'}),
  frame('(void)std::move(p);','这条语句只做类型转换，结果被丢弃。没有接收者，p 仍持有对象，bool(p) 为 1。',{p:'A'}),
  frame('auto q = std::move(p);','q 的移动构造函数接收资源。从这一步开始 bool(p) 为 0。',{p:'空',q:'A'})
]);
const sharedAddress=scenario('共享同一个对象',['a','b'],['int(3)'],[
  frame('auto a = make_shared<int>(3);','动态对象与一份共享所有权建立关联，a 是唯一强所有者。',{a:'A'}),
  frame('auto b = a;','b 与 a 共用控制块，强计数为 2。没有创建另一个值为 3 的整数。',{a:'A',b:'A'}),
  frame('cout << b.use_count() << " " << (a.get()==b.get());','两条箭头的终点相同，地址比较结果为 1，整行输出 2 1。',{a:'A',b:'A'})
]);
const weakWatch=scenario('弱观察与临时持有',['owner','watch','hold'],['int(8)'],[
  frame('auto owner = make_shared<int>(8);','owner 是唯一强所有者。',{owner:'A'}),
  frame('weak_ptr<int> watch = owner;','watch 只观察，强计数仍为 1。下方原示例从这里直接 reset；这里先试一次 lock()。',{owner:'A',watch:'~A'}),
  frame('auto hold = watch.lock();','对象还活着，lock() 取得临时强所有权。hold 存活期间可以安全地经它读值。',{owner:'A',watch:'~A',hold:'A'}),
  frame('hold.reset();','临时所有者退出后，强计数回到 1。此刻再释放 owner 就会销毁对象。',{owner:'A',watch:'~A',hold:'空'}),
  frame('owner.reset();','只剩弱观察者，强计数降到 0，对象析构。watch 仍可查询是否过期。',{owner:'空',watch:'已过期',hold:'空'},[]),
  frame('auto again = watch.lock();  // 空','此时 watch.expired() 为真，lock() 返回空指针。弱观察者仍在时，控制块可以晚于对象释放。',{owner:'空',watch:'已过期',hold:'空'},[])
]);
function cycle(weak){
  const backKind=weak?'weak':'strong';
  const links=[['A','B','strong'],['B','A',backKind]];
  return scenario(weak?'弱回边 · 可释放':'强回边 · 形成环',['a','b','watch'],['节点 A','节点 B'],[
    frame('auto a = make_shared<Node>(), b = make_shared<Node>();','两个局部变量各拥有一个节点，此时每个节点的强计数都是 1。',{a:'A',b:'B'},['A','B']),
    frame('a->next = b;','A 的成员 next 强持有 B，B 有局部变量 b 和成员 next 两个强所有者。',{a:'A',b:'B'},['A','B'],[['A','B','strong']]),
    frame('b->back = a; watch = b;',weak?'back 是 weak_ptr，A 的强计数仍为 1；外部 watch 同样只观察 B。':'此变体把 back 声明为 shared_ptr。现在 A 和 B 各有两个强所有者，watch 不增加计数。',{a:'A',b:'B',watch:'~B'},['A','B'],links),
    frame('b.reset();','先撤掉局部变量 b。A 的成员 next 依旧持有 B，B 的强计数降为 1。',{a:'A',b:'空',watch:'~B'},['A','B'],links),
    weak?frame('a.reset();','A 的强计数归零，析构 A 会释放它的 next，于是 B 也析构。最终 watch.expired() 为真。',{a:'空',b:'空',watch:'已过期'},[]):
      frame('a.reset();','局部强指针都已清空，两个节点仍由对方的成员各持有一次。watch.expired() 为假。',{a:'空',b:'空',watch:'~B'},['A','B'],links)
  ]);
}
const resetTwice=scenario('释放与裸指针观察',['p','raw'],['Item'],[
  frame('auto p = make_unique<Item>();','p 管理一个 Item，其析构函数会输出 destroy。',{p:'A'}),
  frame('auto raw = p.get();','在原示例上加一个观察地址。get() 不转交所有权，raw 也不负责释放。',{p:'A',raw:'~A'}),
  frame('p.reset();','对象析构一次，p 变空。raw 留着原地址，已悬空，不能再解引用。',{p:'空',raw:'悬空'},[]),
  frame('p.reset();  // 已经为空','没有第二个对象可销毁。原示例最后检查 p==nullptr，输出 destroy 1。',{p:'空',raw:'悬空'},[])
]);
const ownershipLessons={
  40:{books:[[uniqueReading,'先读 make_unique 与独占所有权，再追踪工厂返回的是哪个对象的释放责任。'],['§2.3.1，PDF 第 84–85 页，随堂 2.11','把工厂返回值交给调用者，观察移交前后的指针和值。']],scenes:[uniqueFactory]},
  41:{shared:true,books:[[sharedReading,'读共享计数及最后一个所有者退出的例子，先给每个非空指针画一条强边。'],['§2.3.2，PDF 第 85–86 页，随堂 2.12','将示例的复制改成移动，分别预测源和目标的 use_count()。']],scenes:[shareTransfer(false),shareTransfer(true)]},
  61:{books:[['§18.3.1、§18.4.1，PDF 第 577、579 页','先区分只能移动的类型和 std::move 表达式，再寻找真正调用移动构造的那一行。'],['章末第 5 题题解，PDF 第 222 页','用非空 unique_ptr 比较只做转换与交给新指针后的状态。']],scenes:[moveCast]},
  62:{shared:true,books:[['§6.12.1–2，PDF 第 195–201 页','对比独占指针的移动与共享指针的复制，关注是否增加了所有者以及对象是否仍是同一个。'],['§2.3.4，PDF 第 87–88 页；章末第 6 题题解，第 222 页','按释放责任选类型，再用 get() 返回的地址检验两个共享指针指向何处。']],scenes:[sharedAddress]},
  42:{shared:true,books:[[sharedReading,'先掌握最后一个强所有者决定对象寿命的规则，再用它预测加入观察者后会发生什么。'],['§2.3.3，PDF 第 86–87 页，随堂 2.13','从示例的弱回边抽出一个观察者，分别在对象存活和析构后调用 lock()。']],scenes:[weakWatch,cycle(true),cycle(false)]},
  63:{shared:true,books:[[sharedReading,'把书里的单个 shared_ptr 计数扩展到两个节点：每个节点单独计算指向自己的强边。'],['§2.3.3，PDF 第 86–87 页；章末第 7 题题解，第 223 页','对照示例 2.22 与 2.23，只改回边的类型，观察两个外部所有者都退出后的结果。']],scenes:[cycle(true),cycle(false)]},
  56:{books:[['§6.10.1、§6.12.1，PDF 第 192、195–198 页','把悬挂指针与独占所有权放在一起看：原对象析构后，保存其地址的观察者并不会跟着清空。'],['对象寿命与示例 2.43，PDF 第 119–120 页','沿着工厂返回的所有权找到最后一个持有者，再检查它 reset 后还能安全使用哪些变量。']],scenes:[resetTwice]}
};

const ownershipEl=id=>document.getElementById(id);
const ownershipRoot=ownershipEl('ownership');
let ownershipLesson, activeScene, stepIndex=0, playback;
function pauseOwnership(){
  clearInterval(playback);
  playback=undefined;
  ownershipEl('ownershipPlay').textContent=activeScene && stepIndex===activeScene.frames.length-1?'重新播放':'播放动画';
}
function svgNode(tag,attrs={},text){
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [name,value] of Object.entries(attrs))node.setAttribute(name,value);
  if(text!==undefined)node.textContent=text;
  return node;
}
function drawOwnership(state){
  const svg=ownershipEl('ownershipGraph');
  const {pointers,objects}=activeScene;
  const points=new Map(), edges=[...state.links];
  const labels=[];
  pointers.forEach((name,index)=>{
    const value=state.variables[name];
    const y=pointers.length===1?82:28+index*(106/(pointers.length-1));
    const weak=value?.startsWith('~');
    const target=weak?value.slice(1):value;
    const connected=state.alive.includes(target);
    if(connected)edges.push([name,target,weak?'weak':'strong']);
    points.set(name,{x:70,y});
    labels.push([name,connected?(weak?'观察':'持有'):value??'尚未声明',!value||!connected]);
  });
  objects.forEach((title,i)=>{
    const id=['A','B'][i];
    points.set(id,{x:316,y:objects.length===1?81:36+i*90});
    const alive=state.alive.includes(id);
    const count=edges.filter(([,target,kind])=>target===id&&kind==='strong').length;
    const status=ownershipLesson.shared?'强计数 '+count:alive?'独占对象':'所有权已释放';
    labels.push([id,alive?status:'已析构',!alive]);
  });
  const defs=svgNode('defs');
  for(const kind of ['strong','weak']){
    const marker=svgNode('marker',{id:'own-tip-'+kind,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:5,markerHeight:5,orient:'auto'});
    marker.append(svgNode('path',{d:'M0 0 L10 5 L0 10 Z',class:'tip-'+kind}));
    defs.append(marker);
  }
  const text=[];
  const fragment=document.createDocumentFragment();
  fragment.append(defs);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  for(const [from,to,kind] of edges){
    const a=points.get(from),b=points.get(to);
    let path;
    if(a.x!==b.x){
      path='M '+(a.x+55)+' '+a.y+' C 174 '+a.y+' 209 '+b.y+' '+(b.x-61)+' '+b.y;
    }else{
      const offset=to==='B'?-28:28;
      const sign=to==='B'?1:-1;
      path='M '+(a.x+offset)+' '+(a.y+21*sign)+' L '+(b.x+offset)+' '+(b.y-23*sign);
    }
    fragment.append(svgNode('path',{d:path,class:'own-edge '+kind,'marker-end':'url(#own-tip-'+kind+')'}));
    if(!reduced){
      const dot=svgNode('circle',{r:3.5,class:'tip-'+kind,opacity:0});
      dot.append(svgNode('animateMotion',{path,dur:'0.65s',begin:'indefinite'}),svgNode('animate',{attributeName:'opacity',values:'0;1;1;0',dur:'0.65s',begin:'indefinite'}));
      fragment.append(dot);
    }
    text.push(from+(kind==='weak'?' 观察 ':' 持有 ')+to);
  }
  for(const [id,status,dim] of labels){
    const {x,y}=points.get(id);
    const index=['A','B'].indexOf(id);
    const name=index<0?id:objects[index];
    const node=svgNode('g',{class:'own-node '+(index<0?'pointer':'object')+(dim?' dim':'')});
    node.append(svgNode('rect',{x:x-54,y:y-21,width:108,height:42,rx:7}),
      svgNode('text',{x,y:y-2,class:'own-name'},name),
      svgNode('text',{x,y:y+13,class:'own-status'},status));
    fragment.append(node);
    text.push(name+' '+status);
  }
  svg.replaceChildren(fragment);
  svg.setAttribute('aria-label',text.join('，'));
  for(const motion of svg.querySelectorAll('[begin="indefinite"]'))motion.beginElement?.();
}
function renderOwnership(){
  const state=activeScene.frames[stepIndex];
  drawOwnership(state);
  ownershipEl('ownershipCount').textContent='步骤 '+(stepIndex+1)+' / '+activeScene.frames.length;
  ownershipEl('ownershipLine').textContent=state.code;
  ownershipEl('ownershipText').textContent=state.caption;
  ownershipEl('ownershipPrev').disabled=stepIndex===0;
  const last=stepIndex===activeScene.frames.length-1;
  ownershipEl('ownershipNext').disabled=last;
  if(last)pauseOwnership();
}
function selectOwnershipScene(index){
  activeScene=ownershipLesson.scenes[index];
  stepIndex=0;
  pauseOwnership();
  renderOwnership();
}
function setOwnershipLesson(id){
  pauseOwnership();
  ownershipLesson=ownershipLessons[id];
  activeScene=undefined;
  ownershipRoot.hidden=!ownershipLesson;
  if(!ownershipLesson)return;
  const books=ownershipEl('ownershipBooks');
  books.replaceChildren();
  ownershipLesson.books.forEach(([section,guide],index)=>{
    const heading=document.createElement('dt'),body=document.createElement('dd');
    heading.textContent=(index===0?'《C++20实践入门》第 6 版':'《视觉组培训教材 · 卷一》')+' · '+section;
    body.textContent=guide;
    books.append(heading,body);
  });
  const selector=ownershipEl('ownershipScenario');
  selector.replaceChildren(...ownershipLesson.scenes.map((scene,i)=>new Option(scene.title,i)));
  selector.hidden=ownershipEl('scenarioLabel').hidden=ownershipLesson.scenes.length===1;
  selectOwnershipScene(0);
}
ownershipEl('ownershipScenario').onchange=e=>selectOwnershipScene(Number(e.target.value));
ownershipEl('ownershipNext').onclick=()=>{pauseOwnership();stepIndex++;renderOwnership();};
ownershipEl('ownershipPrev').onclick=()=>{stepIndex--;pauseOwnership();renderOwnership();};
ownershipEl('ownershipPlay').onclick=()=>{
  if(playback){pauseOwnership();return;}
  if(stepIndex===activeScene.frames.length-1){stepIndex=0;renderOwnership();}
  ownershipEl('ownershipPlay').textContent='暂停';
  playback=setInterval(()=>{stepIndex++;renderOwnership();},3200);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseOwnership();});
