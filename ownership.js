// These authored traces illustrate the original teaching examples and their variants.
const uniqueReading='§6.12.1，PDF 第 195–198 页';
const sharedReading='§6.12.2，PDF 第 198–201 页';
function frame(code,prediction,caption,variables,alive=['A'],links=[]){
  return {code,prediction,caption,variables,alive,links};
}
function scenario(title,pointers,objects,frames){
  return {title,pointers,objects,frames};
}
const uniqueFactory=scenario('工厂返回与移动',['p','q'],['int(7)'],[
  frame('auto p = makeValue(7);',
      ["工厂成功返回后，谁负责释放值为 7 的对象？", "p 独占对象", "p 为空，工厂仍持有对象", "p 和 q 共同持有"],
      '工厂返回的 unique_ptr 由 p 接收。右边只有一个值为 7 的对象，p 负责释放它。',{p:'A'}),
  frame('auto q = std::move(p);',
      ["移动构造结束时，哪个指针为空？", "只有 p 为空，q 持有原对象", "只有 q 为空", "两者非空，各自拥有一个对象"],
      '同一个对象交给 q，p 变空。移动的是所有权，对象的地址和值都没变。',{p:'空',q:'A'}),
  frame('cout << (p == nullptr) << " " << *q;',
      ["执行这行输出语句会显示什么？", "1 7", "0 7", "1 0"],
      '先检查空指针，再经仍持有对象的 q 读取 7。与下方示例输出 1 7 对照。',{p:'空',q:'A'}),
  frame('}  // 离开作用域',
      ["离开作用域时，值为 7 的对象会怎样？", "由 q 释放，析构一次", "p 和 q 各析构它一次", "因 p 为空而一直存活"],
      'q 析构时释放对象，空的 p 没有资源需要释放。',{p:'离开作用域',q:'离开作用域'},[])
]);
function shareTransfer(move){
  return scenario(move?'移动 shared_ptr':'复制 shared_ptr',['a','b'],['int(7)'],[
    frame('auto a = make_shared<int>(7);',
      ["make_shared 成功返回后，对象的强引用计数是多少？", "1", "0", "2"],
      'a 是第一个强所有者，控制块记录的强引用数为 1。',{a:'A'}),
    move?frame('auto b = std::move(a);',
      ["移动后，a 和 b 的 use_count() 分别是多少？", "0 和 1", "1 和 1", "2 和 2"],
      'a 把已有份额交给 b。两个变量的 use_count() 分别为 0 和 1。',{a:'空',b:'A'}):
      frame('auto b = a;',
      ["复制后，a 和 b 的 use_count() 分别是多少？", "2 和 2", "1 和 1", "0 和 1"],
      '复制后有两条实线指向同一个对象。两个变量的 use_count() 都读到同一个计数 2。',{a:'A',b:'A'}),
    move?frame('b.reset();',
      ["此时清空 b，对象会析构吗？", "会，两指针均为空", "不会，a 仍持有对象", "不会，空指针也保留一个强引用"],
      'b 是最后一个强所有者。它释放后，值为 7 的对象立即析构。',{a:'空',b:'空'},[]):
      frame('b.reset();',
      ["此时清空 b，对象会怎样？", "仍存活，强计数为 1", "立即析构，强计数为 0", "仍存活，强计数为 2"],
      '去掉 b 的份额，强计数从 2 降到 1。a 仍可访问对象。',{a:'A',b:'空'}),
    ...(move?[]:[frame('a.reset();',
      ["释放 a 后，这个整数还有多少个强所有者？", "0 个，对象析构", "1 个，对象仍存活", "2 个，对象仍存活"],
      '最后一条强边消失，值为 7 的对象析构。',{a:'空',b:'空'},[])])
  ]);
}
const moveCast=scenario('转换与移动构造',['p','q'],['int(3)'],[
  frame('auto p = make_unique<int>(3);',
      ["成功创建整数后，p 处于什么状态？", "非空，独占该对象", "为空，对象由临时指针继续持有", "非空，和 q 共享对象"],
      'p 独占这个整数。先预测只写 std::move(p) 会不会清空它。',{p:'A'}),
  frame('(void)std::move(p);',
      ["只执行这个转换表达式，p 会变空吗？", "不会，p 仍拥有对象", "会，对象同时析构", "会，所有权自动转给 q"],
      '这条语句只做类型转换，结果被丢弃。没有接收者，p 仍持有对象，bool(p) 为 1。',{p:'A'}),
  frame('auto q = std::move(p);',
      ["把转换结果用于构造 q 之后呢？", "p 空，q 非空，对象存活", "p 非空，q 空，对象存活", "两者均空，对象析构"],
      'q 的移动构造函数接收资源。从这一步开始 bool(p) 为 0。',{p:'空',q:'A'})
]);
const sharedAddress=scenario('共享同一个对象',['a','b'],['int(3)'],[
  frame('auto a = make_shared<int>(3);',
      ["新整数的强引用计数是多少？", "1", "0", "2"],
      '动态对象与一份共享所有权建立关联，a 是唯一强所有者。',{a:'A'}),
  frame('auto b = a;',
      ["复制 a 后，有几个整数对象、几个强所有者？", "1 个对象，2 个强所有者", "2 个对象，各有 1 个强所有者", "1 个对象，1 个强所有者"],
      'b 与 a 共用控制块，强计数为 2。没有创建另一个值为 3 的整数。',{a:'A',b:'A'}),
  frame('cout << b.use_count() << " " << (a.get()==b.get());',
      ["按“计数 地址是否相同”的顺序，输出是哪一组？", "2 1", "1 1", "2 0"],
      '两条箭头的终点相同，地址比较结果为 1，整行输出 2 1。',{a:'A',b:'A'})
]);
const weakWatch=scenario('弱观察与临时持有',['owner','watch','hold'],['int(8)'],[
  frame('auto owner = make_shared<int>(8);',
      ["创建 owner 后，它的 use_count() 是多少？", "1", "0", "2"],
      'owner 是唯一强所有者。',{owner:'A'}),
  frame('weak_ptr<int> watch = owner;',
      ["建立弱观察者后，owner.use_count() 是多少？", "1", "2", "0"],
      'watch 只观察，强计数仍为 1。下方原示例从这里直接 reset；这里先试一次 lock()。',{owner:'A',watch:'~A'}),
  frame('auto hold = watch.lock();',
      ["watch.lock() 完成后，hold 与对象分别是什么状态？", "hold 非空，强计数 2", "hold 非空，强计数 1", "hold 为空，强计数 1"],
      '对象还活着，lock() 取得临时强所有权。hold 存活期间可以安全地经它读值。',{owner:'A',watch:'~A',hold:'A'}),
  frame('hold.reset();',
      ["清空 hold 后，对象会析构吗？", "不会，owner 仍持有，强计数 1", "会，强计数 0", "不会，watch 使强计数保持为 2"],
      '临时所有者退出后，强计数回到 1。此刻再释放 owner 就会销毁对象。',{owner:'A',watch:'~A',hold:'空'}),
  frame('owner.reset();',
      ["再清空 owner 后，watch.expired() 会得到什么？", "真，最后一个强所有者已释放，对象析构", "假，watch 使对象继续存活", "假，hold 仍持有对象"],
      '只剩弱观察者，强计数降到 0，对象析构。watch 仍可查询是否过期。',{owner:'空',watch:'已过期',hold:'空'},[]),
  frame('hold = watch.lock();',
      ["这次调用 lock() 返回什么？", "空 shared_ptr，强计数为 0", "非空 shared_ptr，原对象复活", "非空 shared_ptr，指向一个新对象"],
      '此时 watch.expired() 为真，lock() 返回空指针。弱观察者仍在时，控制块可以晚于对象释放。',{owner:'空',watch:'已过期',hold:'空'},[])
]);
function cycle(weak){
  const backKind=weak?'weak':'strong';
  const links=[['A','B','strong'],['B','A',backKind]];
  return scenario(weak?'back 为 weak_ptr':'back 为 shared_ptr',['a','b','watch'],['节点 A','节点 B'],[
    frame('auto a = make_shared<Node>(), b = make_shared<Node>();',
      ["创建两个独立节点后，A、B 的强引用计数分别是多少？", "1 和 1", "2 和 2", "0 和 0"],
      '两个局部变量各拥有一个节点，此时每个节点的强计数都是 1。',{a:'A',b:'B'},['A','B']),
    frame('a->next = b;',
      ["next 是 shared_ptr。赋值后 A、B 的强引用计数分别是多少？", "1 和 2", "2 和 1", "2 和 2"],
      'A 的成员 next 强持有 B，B 有局部变量 b 和成员 next 两个强所有者。',{a:'A',b:'B'},['A','B'],[['A','B','strong']]),
    frame('b->back = a; watch = b;',
      weak?["赋值后，节点 A 和 B 的强引用计数分别是多少？", "1 和 2", "2 和 2", "1 和 1"]:["赋值后，节点 A 和 B 的强引用计数分别是多少？", "2 和 2", "1 和 2", "1 和 1"],
      weak?'back 是 weak_ptr，A 的强计数仍为 1；外部 watch 同样只观察 B。':'此变体把 back 声明为 shared_ptr。现在 A 和 B 各有两个强所有者，watch 不增加计数。',{a:'A',b:'B',watch:'~B'},['A','B'],links),
    frame('b.reset();',
      ["清空局部指针 b 后，节点 B 的状态如何？", "b 为空，B 仍存活，强计数为 1", "b 为空，B 立即析构", "b 非空，B 的强计数为 2"],
      '先撤掉局部变量 b。A 的成员 next 依旧持有 B，B 的强计数降为 1。',{a:'A',b:'空',watch:'~B'},['A','B'],links),
    weak?frame('a.reset();',
      ["再清空 a，两个节点的结局是什么？", "A 先析构，释放 next 后 B 也析构", "A、B 各有一个强引用，都存活", "只有 B 析构，A 继续存活"],
      'A 的强计数归零，析构 A 会释放它的 next，于是 B 也析构。最终 watch.expired() 为真。',{a:'空',b:'空',watch:'已过期'},[]):
      frame('a.reset();',
      ["再清空 a，两个节点的结局是什么？", "A、B 各有一个强引用，都存活", "A 先析构，再释放 B", "只有 A 析构，B 继续存活"],
      '局部强指针都已清空，两个节点仍由对方的成员各持有一次。watch.expired() 为假。',{a:'空',b:'空',watch:'~B'},['A','B'],links)
  ]);
}
const resetTwice=scenario('释放与裸指针观察',['p','raw'],['Item'],[
  frame('auto p = make_unique<Item>();',
      ["成功执行 make_unique 后，该对象由谁持有？", "p 独占", "raw 独占", "p 与 raw 共享"],
      'p 管理一个 Item，其析构函数会输出 destroy。',{p:'A'}),
  frame('auto raw = p.get();',
      ["调用 get() 后，哪个指针负责释放对象？", "仍然只有 p", "只有 raw", "p 和 raw 都负责"],
      '在原示例上加一个观察地址。get() 不转交所有权，raw 也不负责释放。',{p:'A',raw:'~A'}),
  frame('p.reset();',
      ["执行第一次 reset 后，p、raw 和对象会怎样？", "p 为空，raw 悬空，对象析构一次", "p 与 raw 都自动变空，对象析构一次", "p 为空，raw 保持对象存活"],
      '对象析构一次，p 变空。raw 留着原地址，已悬空，不能再解引用。',{p:'空',raw:'悬空'},[]),
  frame('p.reset();',
      ["第二次调用 reset 时，会再次调用 Item 的析构函数吗？", "不会，本次析构 0 次", "会，本次再析构 1 次", "是否析构取决于 raw 是否还在作用域内"],
      '没有第二个对象可销毁。原示例最后检查 p==nullptr，输出 destroy 1。',{p:'空',raw:'悬空'},[])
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
let ownershipLesson, activeScene, stepIndex=0;
const beforeCreation={variables:{},alive:[],links:[]};
function svgNode(tag,attrs={},text){
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [name,value] of Object.entries(attrs))node.setAttribute(name,value);
  if(text!==undefined)node.textContent=text;
  return node;
}
function drawOwnership(state,animate){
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
    labels.push([id,alive?status:state===beforeCreation?'尚未创建':'已析构',!alive]);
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
  if(animate&&!reduced){
    const currentKeys=new Set(edges.map(edge=>edge.join(':')));
    for(const old of svg.querySelectorAll('.own-edge[data-edge]')){
      if(currentKeys.has(old.dataset.edge))continue;
      const fading=old.cloneNode(false);
      fading.removeAttribute('data-edge');
      fading.classList.add('own-edge-exit');
      fragment.append(fading);
    }
  }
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
    fragment.append(svgNode('path',{d:path,class:'own-edge '+kind,'data-edge':[from,to,kind].join(':'),'marker-end':'url(#own-tip-'+kind+')'}));
    if(animate&&!reduced){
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
    if(animate&&!reduced)node.classList.add('own-reveal');
    fragment.append(node);
    text.push(name+' '+status);
  }
  svg.replaceChildren(fragment);
  svg.setAttribute('aria-label',text.join('，'));
  for(const motion of svg.querySelectorAll('[begin="indefinite"]'))motion.beginElement?.();
}
// A checkpoint starts with the preceding state. Only answering reveals its result.
function openPrediction(){
  const state=activeScene.frames[stepIndex];
  drawOwnership(activeScene.frames[stepIndex-1]??beforeCreation,false);
  ownershipEl('ownershipCount').textContent='预测 '+(stepIndex+1)+' / '+activeScene.frames.length+' · 执行前';
  ownershipEl('ownershipLine').textContent=state.code;
  ownershipEl('ownershipText').textContent='';
  const [prompt,correct,...options]=state.prediction;
  ownershipEl('ownershipPrompt').textContent=prompt;
  options.splice((stepIndex+state.code.length)%3,0,correct);
  const choices=ownershipEl('ownershipChoices');
  choices.replaceChildren(...options.map(option=>{
    const button=document.createElement('button');
    button.type='button';
    button.textContent=option;
    button.onclick=()=>{
      const right=option===correct;
      for(const choice of choices.children){
        choice.disabled=true;
        if(choice.textContent===correct)choice.classList.add('answer-key');
      }
      drawOwnership(state,true);
      ownershipEl('ownershipCount').textContent='步骤 '+(stepIndex+1)+' / '+activeScene.frames.length+' · 执行后';
      ownershipEl('ownershipText').textContent=(right?'答对了。':'你选了「'+option+'」。正确答案是「'+correct+'」。')+state.caption;
      ownershipEl('ownershipNext').disabled=false;
      ownershipEl('ownershipReplay').disabled=false;
      ownershipEl('ownershipNext').focus({preventScroll:true});
    };
    return button;
  }));
  ownershipEl('ownershipPrev').disabled=stepIndex===0;
  ownershipEl('ownershipNext').disabled=true;
  ownershipEl('ownershipNext').textContent=stepIndex===activeScene.frames.length-1?'从头再测':'预测下一步';
  ownershipEl('ownershipReplay').disabled=true;
}
function selectOwnershipScene(index){
  activeScene=ownershipLesson.scenes[index];
  stepIndex=0;
  openPrediction();
}
function setOwnershipLesson(id){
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
ownershipEl('ownershipNext').onclick=()=>{
  stepIndex=(stepIndex+1)%activeScene.frames.length;
  openPrediction();
  ownershipEl('ownershipChoices').firstElementChild.focus({preventScroll:true});
};
ownershipEl('ownershipPrev').onclick=()=>{stepIndex--;openPrediction();};
ownershipEl('ownershipReplay').onclick=()=>{
  drawOwnership(activeScene.frames[stepIndex-1]??beforeCreation,false);
  drawOwnership(activeScene.frames[stepIndex],true);
};
