// These authored traces illustrate the original teaching examples and their variants.
const uniqueReading='§6.12.1，PDF 第 195–198 页';
const sharedReading='§6.12.2，PDF 第 198–201 页';
function frame(code,prediction,caption,variables,alive=['A'],links=[]){
  return {code,prediction,caption,variables,alive,links};
}
function scenario(key,title,pointers,objects,frames){
  return {key,title,pointers,objects,frames};
}
const uniqueFactory=scenario('unique-factory','工厂返回与移动',['p','q'],['int(7)'],[
  frame('auto p = makeValue(7);',
      ["工厂函数返回后，现在由谁负责释放值为 7 的对象？", "p 独占这个对象", "p 是空的，工厂还握着对象", "p 和 q 一起拿着"],
      '工厂返回出来的 unique_ptr 交给了 p，现在 p 是它唯一的主人，将来由 p 负责销毁它。',{p:'A'}),
  frame('auto q = std::move(p);',
      ["移动构造执行完后，哪个指针变空了？", "只有 p 变空，q 接管原对象", "只有 q 变空", "两个都非空，各有一份对象"],
      '所有权整个移交给了 q，p 自动变空。注意对象本身呆在原地没动，搬走的只是管理权。',{p:'空',q:'A'}),
  frame('cout << (p == nullptr) << " " << *q;',
      ["执行这行输出语句，屏幕会打印什么？", "1 7", "0 7", "1 0"],
      'p 已经空了（p == nullptr 为 1），q 稳稳拿着值为 7 的对象（*q 为 7），对照下方示例输出 1 7。',{p:'空',q:'A'}),
  frame('}  // 离开作用域',
      ["程序走到大括号末尾离开作用域时，值为 7 的对象会怎样？", "由 q 负责释放，只析构一次", "p 和 q 会各自析构它一次", "因为 p 空了，对象一直不析构"],
      'q 析构时顺手把堆上的对象销毁；至于已经变空的 p，什么也不用做。',{p:'离开作用域',q:'离开作用域'},[])
]);
function shareTransfer(move){
  return scenario(move?'shared-move':'shared-copy',move?'移动 shared_ptr':'复制 shared_ptr',['a','b'],['int(7)'],[
    frame('auto a = make_shared<int>(7);',
      ["make_shared 刚创建完对象时，强引用计数是多少？", "1", "0", "2"],
      'a 是眼下唯一的强所有者，控制块里记着的强引用数是 1。',{a:'A'}),
    move?frame('auto b = std::move(a);',
      ["移动后，a 和 b 的 use_count() 分别是多少？", "0 和 1", "1 和 1", "2 和 2"],
      'a 把手里这份所有权完整让给了 b，自己变空。所以 a 的计数归 0，b 是 1。',{a:'空',b:'A'}):
      frame('auto b = a;',
      ["复制后，a 和 b 的 use_count() 分别是多少？", "2 和 2", "1 和 1", "0 和 1"],
      '复制相当于多添了一根实线指向同一个控制块，所以两边调用 use_count() 都会读到 2。',{a:'A',b:'A'}),
    move?frame('b.reset();',
      ["此时把 b 清空（reset），对象会析构吗？", "会，两个指针都空了，立刻析构", "不会，a 还握着对象", "不会，空指针还算一个强引用"],
      'b 已经是最后一个强所有者了，它一放手，计数归零，值为 7 的对象当场析构。',{a:'空',b:'空'},[]):
      frame('b.reset();',
      ["此时把 b 清空（reset），对象会怎样？", "依然活着，强计数降为 1", "当场析构，强计数归 0", "依然活着，强计数还是 2"],
      '撤掉 b 这一份后，强计数从 2 降成 1；a 依然稳稳握着对象，所以对象还活着。',{a:'A',b:'空'}),
    ...(move?[]:[frame('a.reset();',
      ["再把 a 也清空之后，还剩几个强所有者？", "0 个，对象当场析构", "1 个，对象还活着", "2 个，对象还活着"],
      '最后一条强引用也消失了，强计数归零，值为 7 的对象终于析构释放。',{a:'空',b:'空'},[])])
  ]);
}
const moveCast=scenario('move-cast','转换与移动构造',['p','q'],['int(3)'],[
  frame('auto p = make_unique<int>(3);',
      ["成功创建整数 3 后，p 处于什么状态？", "非空，独占这个对象", "为空，对象还留在临时指针里", "非空，和 q 一起共享"],
      'p 独占这个整数 3。接下来看看只写一句 std::move(p) 会不会真把它掏空。',{p:'A'}),
  frame('(void)std::move(p);',
      ["单独执行这句转换表达式，p 会变空吗？", "不会，p 照样拥有对象", "会，对象当场析构", "会，所有权自动飞给 q"],
      'std::move 本身只是一次类型强转，这里结果又直接被 (void) 丢掉了，没有任何接收者去接管，所以 p 纹丝不动，bool(p) 还是 1。',{p:'A'}),
  frame('auto q = std::move(p);',
      ["把 std::move(p) 的结果真拿去构造 q 之后呢？", "p 空了，q 非空，对象活着", "p 非空，q 是空的，对象活着", "两个都空，对象析构了"],
      '直到这一步，q 的移动构造函数才真正把资源搬走，从这一行起 bool(p) 才变成 0。',{p:'空',q:'A'})
]);
const sharedAddress=scenario('shared-address','共享同一个对象',['a','b'],['int(3)'],[
  frame('auto a = make_shared<int>(3);',
      ["刚创建出整数 3 时，强引用计数是多少？", "1", "0", "2"],
      '动态对象和控制块建好，a 是眼下唯一的强所有者。',{a:'A'}),
  frame('auto b = a;',
      ["把 a 复制给 b 以后，内存里有几个整数对象、几个强所有者？", "1 个整数对象，2 个强所有者", "2 个整数对象，各有 1 个所有者", "1 个整数对象，1 个强所有者"],
      'b 和 a 共用同一个控制块与同一块对象内存，并没有复制出一份新的整数 3，只是强计数涨成了 2。',{a:'A',b:'A'}),
  frame('cout << b.use_count() << " " << (a.get()==b.get());',
      ["按“计数 地址是否相等”的顺序，这行输出什么？", "2 1", "1 1", "2 0"],
      '两条实线箭头的终点是同一块地址，a.get() == b.get() 为 1，所以输出 2 1。',{a:'A',b:'A'})
]);
const weakWatch=scenario('weak-watch','弱观察与临时持有',['owner','watch','hold'],['int(8)'],[
  frame('auto owner = make_shared<int>(8);',
      ["创建完 owner 后，它的 use_count() 是多少？", "1", "0", "2"],
      'owner 目前是唯一的强所有者。',{owner:'A'}),
  frame('weak_ptr<int> watch = owner;',
      ["用 weak_ptr 盯住它以后，owner.use_count() 变了吗？", "没变，依然是 1", "变成 2", "变成 0"],
      'weak_ptr 只旁观不续命，强计数还是 1。原示例这里直接 reset，我们先多演练一步 lock()。',{owner:'A',watch:'~A'}),
  frame('auto hold = watch.lock();',
      ["调用 watch.lock() 后，hold 和强计数分别怎么样？", "hold 非空，强计数变成 2", "hold 非空，强计数仍是 1", "hold 是空的，强计数仍是 1"],
      '对象还活着，所以 lock() 成功借到了一个临时强指针 hold，强计数临时升到 2，此时可以放心经 hold 读取 8。',{owner:'A',watch:'~A',hold:'A'}),
  frame('hold.reset();',
      ["把临时的 hold 清空后，对象会析构吗？", "不会，owner 还握着呢，强计数回 1", "会，强计数归 0", "不会，watch 把强计数顶在 2"],
      '临时工 hold 退场后，强计数回到 1；只要等下再释放 owner，对象就会销毁。',{owner:'A',watch:'~A',hold:'空'}),
  frame('owner.reset();',
      ["再把 owner 也清空后，watch.expired() 返回什么？", "真，最后一个强所有者走了，对象析构", "假，watch 还能保住对象不死", "假，hold 还连着对象"],
      '强指针全部撤光，强计数归零，对象当场析构；此时弱观察者 watch 可以通过 expired() 知道它已过期。',{owner:'空',watch:'已过期',hold:'空'},[]),
  frame('hold = watch.lock();',
      ["对象已经没了，这时再调用 lock() 会拿到什么？", "空的 shared_ptr，强计数为 0", "非空 shared_ptr，把原对象复活", "非空 shared_ptr，指向一个新整数"],
      '既然 watch.expired() 已经是真，lock() 就只安全地返回一个空 shared_ptr，绝不会让你拿到悬空地址。',{owner:'空',watch:'已过期',hold:'空'},[])
]);
function cycle(weak){
  const backKind=weak?'weak':'strong';
  const links=[['A','B','strong'],['B','A',backKind]];
  return scenario(weak?'weak-back':'strong-back',weak?'back 为 weak_ptr':'back 为 shared_ptr',['a','b','watch'],['节点 A','节点 B'],[
    frame('auto a = make_shared<Node>(), b = make_shared<Node>();',
      ["刚建好两个独立节点后，A 和 B 的强引用计数分别是多少？", "1 和 1", "2 和 2", "0 和 0"],
      '两个局部变量 a 和 b 各自握着一个节点，此时强计数都是 1。',{a:'A',b:'B'},['A','B']),
    frame('a->next = b;',
      ["next 是 shared_ptr。连上这条边后，A 和 B 的强计数分别是多少？", "1 和 2", "2 和 1", "2 和 2"],
      'A 内部的成员 next 也强指向了 B，所以 B 现在同时被局部变量 b 和 A->next 两个强指针指着。',{a:'A',b:'B'},['A','B'],[['A','B','strong']]),
    frame('b->back = a; watch = b;',
      weak?["现在连上弱回边和外部观察者，A 和 B 的强计数分别是多少？", "1 和 2", "2 和 2", "1 和 1"]:["现在把强回边也连上，A 和 B 的强计数分别是多少？", "2 和 2", "1 和 2", "1 和 1"],
      weak?'因为 back 是 weak_ptr，不给 A 增加强计数，所以 A 还是 1；watch 同样只是弱观察。':'这一版把 back 改成了 shared_ptr：现在 A 和 B 各有 2 个强所有者，形成了强引用环。',{a:'A',b:'B',watch:'~B'},['A','B'],links),
    frame('b.reset();',
      ["撤掉局部指针 b 后，节点 B 会立刻析构吗？", "不会，b 空了但 A->next 还指着 B，计数为 1", "会，b 一空 B 就当场析构", "不会，b 还是非空且计数为 2"],
      '先撤走外面的 b，因为 A 内部的 next 还强拽着 B，所以 B 的强计数降到 1、照样活着。',{a:'A',b:'空',watch:'~B'},['A','B'],links),
    weak?frame('a.reset();',
      ["接着再把局部指针 a 也清空，两个节点最终命运如何？", "A 先析构，顺带松开 next 后 B 也跟着析构", "A 和 B 互相保活，都没释放", "只有 B 析构，A 还活着"],
      '外面的 a 一撤，A 的强计数归零立刻析构；A 销毁时顺带释放成员 next，B 的强计数跟着归零析构。最后 watch.expired() 为真！',{a:'空',b:'空',watch:'已过期'},[]):
      frame('a.reset();',
      ["接着再把局部指针 a 也清空，两个节点最终命运如何？", "A 和 B 互相拽着对方各 1 次，谁也释放不了", "A 先析构，再去释放 B", "只有 A 析构，B 继续活着"],
      '外面的局部指针全都撤光了，但环里的 A 和 B 依然互相用成员死死拽着对方（强计数都是 1），发生内存泄漏！watch.expired() 一直为假。',{a:'空',b:'空',watch:'~B'},['A','B'],links)
  ]);
}
const resetTwice=scenario('reset-twice','释放与裸指针观察',['p','raw'],['Item'],[
  frame('auto p = make_unique<Item>();',
      ["执行完 make_unique 后，堆上的 Item 对象归谁管？", "p 独占", "raw 独占", "p 和 raw 共同管理"],
      'p 独占管理这个 Item 对象（它的析构函数会印出 destroy）。',{p:'A'}),
  frame('auto raw = p.get();',
      ["调用 get() 拿到裸指针 raw 后，释放责任变了吗？", "没变，依然只归 p 负责", "转交给 raw 负责了", "p 和 raw 都要负责"],
      'get() 只是借看一下对象地址，并不转交所有权，raw 只是旁观，绝不能拿去 delete。',{p:'A',raw:'~A'}),
  frame('p.reset();',
      ["第一次调用 reset() 后，p、raw 和对象分别怎么样？", "p 变空，raw 悬空，对象析构一次", "p 和 raw 都自动变空，对象析构一次", "p 变空，但 raw 让对象继续活着"],
      '对象当场析构一次，p 变为空指针。注意 raw 手里还留着刚才那块废地址——它已经成了悬空指针，绝不能再去解引用！',{p:'空',raw:'悬空'},[]),
  frame('p.reset();',
      ["对着已经变空的 p 再调一次 reset()，会再次析构吗？", "不会，这次析构 0 次", "会，再析构 1 次", "要看 raw 还在不在作用域里"],
      '对象早就没了，对着空指针调用 reset() 什么都不会做；对照下方示例最后检查 p == nullptr，整段只输出 destroy 1。',{p:'空',raw:'悬空'},[])
]);
const ownershipLessons={
  40:{books:[[uniqueReading,'先读 make_unique 和独占所有权部分，再对照下面动画追踪工厂返回的对象由谁释放。'],['§2.3.1，PDF 第 84–85 页，随堂 2.11','把工厂返回的 unique_ptr 交给调用者，预测移交前后的指针状态。']],scenes:[uniqueFactory]},
  41:{shared:true,books:[[sharedReading,'读共享计数和“最后一个所有者离开才析构”的例子，心里先给每个非空指针画一根实线。'],['§2.3.2，PDF 第 85–86 页，随堂 2.12','把示例里的复制改成移动，预测移动后源和目标的 use_count() 怎么变。']],scenes:[shareTransfer(false),shareTransfer(true)]},
  61:{books:[['§18.3.1、§18.4.1，PDF 第 577、579 页','先分清“std::move 只是类型转换”和“移动构造函数”，再盯住真正搬走资源的那一行。'],['章末第 5 题题解，PDF 第 222 页','用非空 unique_ptr 分别试验只写 std::move 和拿去构造新指针，看看什么时候才变空。']],scenes:[moveCast]},
  62:{shared:true,books:[['§6.12.1–2，PDF 第 195–201 页','对比独占指针移动和共享指针复制，留意“所有者数量”和“是不是同一块对象”。'],['§2.3.4，PDF 第 87–88 页；章末第 6 题题解，第 222 页','根据释放责任选对智能指针，再用 get() 返回的地址验证两指针是否指向同一处。']],scenes:[sharedAddress]},
  42:{shared:true,books:[[sharedReading,'先吃透“最后一个强所有者决定对象何时死”，再看加上 weak_ptr 观察者会发生什么。'],['§2.3.3，PDF 第 86–87 页，随堂 2.13','试着从示例里抽出一个弱观察者，分别在对象活着时和死后调用 lock()。']],scenes:[weakWatch,cycle(true),cycle(false)]},
  63:{shared:true,books:[[sharedReading,'把单个 shared_ptr 的计数规则推广到两个互指的节点：各自数清楚指向自己的强实线有几条。'],['§2.3.3，PDF 第 86–87 页；章末第 7 题题解，第 223 页','对照示例 2.22 和 2.23，只改回边类型，看看两个外部指针都撤掉后能不能释放干净。']],scenes:[cycle(true),cycle(false)]},
  56:{books:[['§6.10.1、§6.12.1，PDF 第 192、195–198 页','把悬空裸指针和独占指针放在一起对比：原对象析构后，拿着地址的裸指针不会跟着变空。'],['对象寿命与示例 2.43，PDF 第 119–120 页','顺着所有权找到真正管事的唯一指针，再检查它 reset 之后哪些变量还能安全读取。']],scenes:[resetTwice]}
};

const ownershipEl=id=>document.getElementById(id);
const ownershipRoot=ownershipEl('ownership');
let ownershipLessonId, ownershipLesson, activeScene, stepIndex=0;
function ownershipQuestion(lessonId,scene,step){
  const [prompt,correct,...choices]=scene.frames[step].prediction;
  const answer=(step+scene.key.length)%(choices.length+1);
  choices.splice(answer,0,correct);
  return {
    id:'ownership-'+lessonId+'-'+scene.key+'-'+step,
    lessonIds:[lessonId],sceneKey:scene.key,step,choices,answer,prompt,why:scene.frames[step].caption,
    source:'动画预测 · '+scene.title+' · 第 '+(step+1)+' 步'
  };
}
function getOwnershipReviewQuestions(){
  return Object.entries(ownershipLessons).flatMap(([id,lesson])=>
    lesson.scenes.flatMap(scene=>scene.frames.map((_,step)=>ownershipQuestion(Number(id),scene,step))));
}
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
  const q=ownershipQuestion(ownershipLessonId,activeScene,stepIndex);
  ownershipEl('ownershipPrompt').textContent=q.prompt;
  const choices=ownershipEl('ownershipChoices');
  choices.replaceChildren(...q.choices.map((option,index)=>{
    const button=document.createElement('button');
    button.type='button';
    button.textContent=option;
    button.onclick=()=>{
      if(!answerAnimationQuestion(q,index))return;
      showOwnershipAnswer(q,index,true);
      ownershipEl(animationRound?'roundNext':'ownershipNext').focus({preventScroll:true});
    };
    return button;
  }));
  ownershipEl('ownershipPrev').disabled=stepIndex===0;
  ownershipEl('ownershipNext').disabled=true;
  ownershipEl('ownershipNext').textContent=stepIndex===activeScene.frames.length-1?'从头再测':'预测下一步';
  ownershipEl('ownershipReplay').disabled=true;
}
function showOwnershipAnswer(q,index,animate){
  for(const [i,choice] of [...ownershipEl('ownershipChoices').children].entries()){
    choice.disabled=true;
    choice.classList.toggle('answer-key',i===q.answer);
  }
  const state=activeScene.frames[stepIndex],right=index===q.answer;
  drawOwnership(state,animate);
  ownershipEl('ownershipCount').textContent='步骤 '+(stepIndex+1)+' / '+activeScene.frames.length+' · 执行后';
  ownershipEl('ownershipText').textContent=(right?'答对了！':'你选了「'+q.choices[index]+'」。正确答案是「'+q.choices[q.answer]+'」。')+
    state.caption+(right?'':' 这一步已记入错题本。');
  ownershipEl('ownershipNext').disabled=false;
  ownershipEl('ownershipReplay').disabled=false;
}
function selectOwnershipScene(index,step=0){
  ownershipEl('ownershipScenario').value=String(index);
  activeScene=ownershipLesson.scenes[index];
  stepIndex=step;
  openPrediction();
}
function setOwnershipLesson(id){
  ownershipLessonId=id;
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
function retryOwnershipQuestion(q,savedAnswer){
  if(!ownershipLesson || q.lessonIds[0]!==ownershipLessonId)return false;
  const index=ownershipLesson.scenes.findIndex(scene=>scene.key===q.sceneKey);
  if(index<0 || !ownershipLesson.scenes[index].frames[q.step])return false;
  selectOwnershipScene(index,q.step);
  if(Number.isInteger(savedAnswer))showOwnershipAnswer(q,savedAnswer,false);
  return true;
}
if(ownershipRoot){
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
}
