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
      ["makeValue 返回一个 unique_ptr。函数返回后谁负责释放值为 7 的整数？", "p 独占对象", "工厂保留所有权，p 为空", "p 和 q 共享所有权"],
      '工厂将创建的独占指针返回给调用方，p 接收了它。此时只有 p 负责释放这个对象。',{p:'A'}),
  frame('auto q = std::move(p);',
      ["用 p 移动构造 q 后，两个指针分别处于什么状态？", "p 为空，q 独占原对象", "p 持有原对象，q 为空", "p 和 q 各有一份整数对象"],
      '移动的是 unique_ptr 的所有权。p 变为空指针，q 管理的仍是原来的整数，整数本身没有被复制。',{p:'空',q:'A'}),
  frame('cout << (p == nullptr) << " " << *q;',
      ["先判断 p 是否为空，再读取 *q，输出是什么？", "1 7", "0 7", "1 0"],
      'p == nullptr 为真，默认打印 1。q 持有的整数值没有改变，因此第二项为 7。',{p:'空',q:'A'}),
  frame('return 0;  // 离开 main',
      ["离开作用域后，这个整数对象由谁释放？", "q 释放一次", "p 和 q 各释放一次", "p 为空，因此无人释放"],
      '局部对象按构造的逆序销毁。先由 q 释放整数，随后空指针 p 析构，无需再次释放。',{p:'离开作用域',q:'离开作用域'},[])
]);
function shareTransfer(move){
  return scenario(move?'shared-move':'shared-copy',move?'移动 shared_ptr':'复制 shared_ptr',['a','b'],['int(7)'],[
    frame('auto a = make_shared<int>(7);',
      ["make_shared 返回的指针只交给 a，强引用计数是多少？", "1", "0", "2"],
      '此时只有 a 拥有对象。控制块记录一份强引用。',{a:'A'}),
    move?frame('shared_ptr<int> b = std::move(a);',
      ["从 a 移动构造 b 后，a 和 b 的 use_count() 分别是多少？", "0 和 1", "1 和 1", "2 和 2"],
      '移动把 a 的所有权转给 b，控制块中的强引用数仍为 1。a 已经为空，调用 use_count() 返回 0。',{a:'空',b:'A'}):
      frame('shared_ptr<int> b = a;',
      ["从 a 复制构造 b 后，a 和 b 的 use_count() 分别是多少？", "2 和 2", "1 和 1", "0 和 1"],
      '复制 shared_ptr 会增加一份强引用。两个指针关联同一个控制块，读到的都是总数 2。',{a:'A',b:'A'}),
    move?frame('b.reset();',
      ["a 已经移交所有权。现在执行 b.reset()，对象会销毁吗？", "会，最后一份强引用被释放", "不会，a 仍然持有对象", "不会，空指针也贡献强引用"],
      'b 是唯一的所有者。reset() 使强引用计数从 1 变为 0，所管理的整数被销毁。',{a:'空',b:'空'},[]):
      frame('b.reset();',
      ["a 和 b 共享对象。执行 b.reset() 后会发生什么？", "对象存活，强引用计数为 1", "对象销毁，强引用计数为 0", "对象存活，强引用计数为 2"],
      'b 放弃自己的一份所有权，计数从 2 降到 1。a 仍持有对象，可以继续访问它。',{a:'A',b:'空'}),
    ...(move?[]:[frame('a.reset();',
      ["继续执行 a.reset()，还剩几份强引用？", "0 份，对象销毁", "1 份，对象存活", "2 份，对象存活"],
      '前一步已清空 b。现在 a 也被清空，强引用计数归零，对象随即销毁。',{a:'空',b:'空'},[])])
  ]);
}
const moveCast=scenario('move-cast','转换与移动构造',['p','q'],['int(3)'],[
  frame('auto p = make_unique<int>(3);',
      ["make_unique<int>(3) 成功后，p 的状态是什么？", "非空，独占这个对象", "为空，对象仍由临时指针持有", "非空，和 q 共同持有"],
      '表达式创建了值为 3 的整数，返回的独占指针用来初始化 p。',{p:'A'}),
  frame('(void)std::move(p);',
      ["只执行 (void)std::move(p)，p 会变空吗？", "不会，p 仍然持有对象", "会，对象立即销毁", "会，所有权自动转给 q"],
      'std::move 把表达式转换成将亡值，这里随即丢弃了转换结果，没有调用移动构造或移动赋值。bool(p) 仍为 1。',{p:'A'}),
  frame('auto q = std::move(p);',
      ["用 std::move(p) 的结果构造 q，这一次发生什么？", "p 为空，q 持有对象", "p 仍持有对象，q 为空", "两个指针都为空，对象销毁"],
      'q 的移动构造函数接管原对象，源指针 p 变空。这正是示例中 bool(p) 从 1 变为 0 的位置。',{p:'空',q:'A'})
]);
const sharedAddress=scenario('shared-address','共享同一个对象',['a','b'],['int(3)'],[
  frame('auto a = make_shared<int>(3);',
      ["用 make_shared 创建值为 3 的整数后，有几份强引用？", "1", "0", "2"],
      'a 是第一个拥有该对象的 shared_ptr，强引用计数初始为 1。',{a:'A'}),
  frame('auto b = a;',
      ["复制 a 得到 b 后，共有几个动态整数对象、几份强引用？", "1 个对象，2 份强引用", "2 个对象，各有 1 份强引用", "1 个对象，1 份强引用"],
      '复制的是智能指针。a 和 b 共享同一个整数及其控制块，强引用计数从 1 增加到 2。',{a:'A',b:'A'}),
  frame('cout << b.use_count() << " " << (a.get()==b.get());',
      ["依次打印 b.use_count() 和两个 get() 返回的地址是否相等，结果是什么？", "2 1", "1 1", "2 0"],
      '两个指针共享所有权，计数为 2。在这个复制示例中，两个指针还保存相同的地址，所以比较结果为 1。',{a:'A',b:'A'})
]);
const weakWatch=scenario('weak-watch','弱观察与临时持有',['owner','watch','hold'],['int(8)'],[
  frame('auto owner = make_shared<int>(8);',
      ["刚创建 owner，owner.use_count() 返回多少？", "1", "0", "2"],
      '目前只有 owner 持有这个整数对象，因此有一份强引用。',{owner:'A'}),
  frame('weak_ptr<int> watch = owner;',
      ["由 owner 构造 weak_ptr 后，owner.use_count() 是多少？", "1", "2", "0"],
      'watch 只观察对象的状态，不计入强引用。此时程序打印 owner.use_count()，得到第一个输出值 1。',{owner:'A',watch:'~A'}),
  frame('auto hold = watch.lock();',
      ["执行 auto hold = watch.lock() 后，hold 和强引用计数如何变化？", "hold 非空，计数变为 2", "hold 非空，计数仍为 1", "hold 为空，计数仍为 1"],
      'owner 仍持有对象，lock() 成功返回一份新的 shared_ptr。现在 owner 和 hold 都能读取同一个整数 8。',{owner:'A',watch:'~A',hold:'A'}),
  frame('hold.reset();',
      ["清空临时所有者 hold 后，对象会销毁吗？", "不会，owner 仍持有，计数为 1", "会，计数降为 0", "不会，watch 使计数保持为 2"],
      'hold.reset() 只释放一份强引用。owner 还在，因此对象仍可访问。',{owner:'A',watch:'~A',hold:'空'}),
  frame('owner.reset();',
      ["再清空 owner，watch.expired() 返回什么？", "true，最后一份强引用已释放", "false，watch 保持对象存活", "false，hold 仍然拥有对象"],
      '最后一份强引用被释放，整数对象销毁。控制块仍可供 watch 判断过期状态。',{owner:'空',watch:'已过期',hold:'空'},[]),
  frame('hold = watch.lock();',
      ["已经过期的 watch 再次调用 lock()，会得到什么？", "空的 shared_ptr，强引用计数为 0", "非空 shared_ptr，重新持有原对象", "非空 shared_ptr，指向新对象"],
      '已过期的弱引用无法再取得所有权。lock() 返回空指针，应先检查结果再决定是否解引用。',{owner:'空',watch:'已过期',hold:'空'},[])
]);
function cycle(weak){
  const backKind=weak?'weak':'strong';
  const links=[['A','B','strong'],['B','A',backKind]];
  return scenario(weak?'weak-back':'strong-back',weak?'back 为 weak_ptr':'back 为 shared_ptr',['a','b','watch'],['节点 A','节点 B'],[
    frame('std::weak_ptr<Node> watch;\nauto a = make_shared<Node>(), b = make_shared<Node>();',
      ["两个节点分别由 a 和 b 创建。A、B 的强引用计数各是多少？", "1 和 1", "2 和 2", "0 和 0"],
      '局部变量 a 持有 A，b 持有 B。节点之间尚未建立任何所有权关系。',{a:'A',b:'B',watch:'空'},['A','B']),
    frame('a->next = b;',
      ["A 的 next 是 shared_ptr。执行 a->next = b 后，A、B 的强引用计数各是多少？", "1 和 2", "2 和 1", "2 和 2"],
      'a->next 新增一份指向 B 的强引用。A 仍只有 a 持有，B 同时由 b 和 a->next 持有。',{a:'A',b:'B',watch:'空'},['A','B'],[['A','B','strong']]),
    frame('b->back = a;\nwatch = b;',
      weak?["back 和 watch 都是 weak_ptr。建立两条观察关系后，A、B 的强引用计数各是多少？", "1 和 2", "2 和 2", "1 和 1"]:["back 改成 shared_ptr，watch 仍是 weak_ptr。此时 A、B 的强引用计数各是多少？", "2 和 2", "1 和 2", "1 和 1"],
      weak?'b->back 只观察 A，watch 只观察 B。两条虚线都不增加强引用，计数保持 1 和 2。':'b->back 增加了一份指向 A 的强引用，watch 不增加 B 的强引用。两节点通过成员相互持有。',{a:'A',b:'B',watch:'~B'},['A','B'],links),
    frame('b.reset();',
      ["执行 b.reset() 后，节点 B 会立即析构吗？", "不会，a->next 仍持有 B，计数为 1", "会，局部指针 b 已为空", "不会，b 仍然非空，计数为 2"],
      '局部指针 b 被清空，但 a->next 仍持有 B。B 的强引用计数从 2 降到 1。',{a:'A',b:'空',watch:'~B'},['A','B'],links),
    weak?frame('a.reset();',
      ["back 是弱引用。再执行 a.reset()，两个节点会怎样？", "销毁 A 时释放 next，B 也随之销毁", "A 和 B 相互持有，均未销毁", "仅 B 销毁，A 仍存活"],
      '弱引用不阻止 A 的强引用计数归零。A 析构时销毁成员 next，使 B 也失去最后一份强引用，watch.expired() 为 true。',{a:'空',b:'空',watch:'已过期'},[]):
      frame('a.reset();',
      ["back 是强引用。再执行 a.reset()，两个节点会怎样？", "相互持有，各剩 1 份强引用", "A 先销毁，随后 B 销毁", "仅 A 销毁，B 仍存活"],
      '外部指针都已清空，A 的 next 和 B 的 back 仍相互持有，计数都为 1。若没有其他操作打破这个环，两个节点不会自动释放。',{a:'空',b:'空',watch:'~B'},['A','B'],links)
  ]);
}
const resetTwice=scenario('reset-twice','释放对象与悬空指针',['p','raw'],['Item'],[
  frame('auto p = make_unique<Item>();',
      ["执行 make_unique<Item>() 后，谁负责销毁 Item？", "p 独占", "raw 独占", "p 和 raw 共同管理"],
      'p 是唯一所有者。示例中的 Item 每次析构会输出一次 destroy，可以用这个输出核对销毁次数。',{p:'A'}),
  frame('auto raw = p.get();',
      ["调用 p.get() 取得裸指针 raw，释放对象的责任转给了谁？", "仍由 p 负责", "转交给 raw", "p 和 raw 共同负责"],
      'get() 只返回当前对象的地址，raw 不获得所有权。不能对这个借用的地址另行执行 delete。',{p:'A',raw:'~A'}),
  frame('p.reset();',
      ["首次执行 p.reset() 后，p、raw 和对象分别处于什么状态？", "p 为空，raw 悬空，对象析构一次", "p 和 raw 都自动变空，对象析构一次", "p 为空，raw 使对象继续存活"],
      'p 释放并销毁 Item，随后变空。raw 不会自动清空，现在是悬空指针，不能再解引用。',{p:'空',raw:'悬空'},[]),
  frame('p.reset();',
      ["对已经为空的 p 再次调用 reset()，会发生什么？", "无需再析构对象", "再次析构一次", "取决于 raw 的作用域"],
      '空的 unique_ptr 没有可供释放的对象。整个示例只打印一次 destroy，末尾的 p == nullptr 打印 1。',{p:'空',raw:'悬空'},[])
]);
const ownershipLessons={
  40:{books:[[uniqueReading,'阅读 make_unique 的返回类型，沿着返回值和局部变量追踪释放责任。'],['§2.3.1，PDF 第 84–85 页，随堂 2.11','把工厂返回的 unique_ptr 交给调用者，预测移交前后的指针状态。']],scenes:[uniqueFactory]},
  41:{shared:true,books:[[sharedReading,'把每个持有对象的 shared_ptr 画成一条实线，比较复制与移动之后的线条数。'],['§2.3.2，PDF 第 85–86 页，随堂 2.12','把示例里的复制改成移动，预测移动后源和目标的 use_count() 怎么变。']],scenes:[shareTransfer(false),shareTransfer(true)]},
  61:{books:[['§18.3.1、§18.4.1，PDF 第 577、579 页','区分表达式的值类别与对象的所有权，找出调用移动构造函数的语句。'],['章末第 5 题题解，PDF 第 222 页','比较丢弃 std::move 的结果和用它构造新指针时，源指针状态有何不同。']],scenes:[moveCast]},
  62:{shared:true,books:[['§6.12.1–2，PDF 第 195–201 页','分别记录动态对象的个数与强引用计数，比较两种数量变化的原因。'],['§2.3.4，PDF 第 87–88 页，章末第 6 题题解，第 222 页','根据释放责任选对智能指针，再用 get() 返回的地址验证两指针是否指向同一处。']],scenes:[sharedAddress]},
  42:{shared:true,books:[[sharedReading,'把观察关系和持有关系分开，检查 weak_ptr 会不会延长对象的生命周期。'],['§2.3.3，PDF 第 86–87 页，随堂 2.13','在对象销毁前后分别调用 lock()，比较两次返回的 shared_ptr。']],scenes:[weakWatch,cycle(true),cycle(false)]},
  63:{shared:true,books:[[sharedReading,'对两个互相引用的节点，分别统计指向它们的强引用，区分成员和局部变量。'],['§2.3.3，PDF 第 86–87 页，章末第 7 题题解，第 223 页','对照示例 2.22 和 2.23，只修改 back 的类型，判断局部指针释放后还有哪些对象存活。']],scenes:[cycle(true),cycle(false)]},
  56:{books:[['§6.10.1、§6.12.1，PDF 第 192、195–198 页','对照 get() 与 reset()，判断指针变量与它指向的动态对象何时结束生命周期。'],['对象寿命与示例 2.43，PDF 第 119–120 页','找出负责释放对象的指针，检查它调用 reset() 后哪些操作仍然安全。']],scenes:[resetTwice]}
};

// Keep anchors scoped to the lesson. For example, lesson 42 includes the
// cycle as an extra exercise, but only lesson 63 has a Node in its sample.
// A null anchor avoids jumping to a similar line with different ownership.
const ownershipLines={
  40:{
    'unique-factory':['auto p=makeValue(7);','auto q=move(p);','cout << (p==nullptr)','return 0;']
  },
  41:{
    'shared-copy':['auto a=make_shared<int>(7);','shared_ptr<int> b=a;','b.reset();','a.reset();'],
    'shared-move':['auto a=make_shared<int>(7);',null,null]
  },
  42:{
    'weak-watch':['auto owner=make_shared<int>(8);','weak_ptr<int> watch=owner;','auto hold=watch.lock();','hold.reset();','owner.reset();','hold = watch.lock();'],
    'weak-back':[null,null,null,null,null],
    'strong-back':[null,null,null,null,null]
  },
  56:{
    'reset-twice':['auto p=make_unique<Item>();','auto raw=p.get();','p.reset(); p.reset();','p.reset(); p.reset();']
  },
  61:{
    'move-cast':['auto p=make_unique<int>(3);','(void)move(p);','auto q=move(p);']
  },
  62:{
    'shared-address':['auto a=make_shared<int>(3);','auto b=a;','cout << b.use_count()']
  },
  63:{
    'weak-back':['auto a=make_shared<Node>()','a->next=b;','b->back=a;','b.reset();','a.reset();'],
    'strong-back':['auto a=make_shared<Node>()','a->next=b;',null,null,null]
  }
};

const ownershipEl=id=>document.getElementById(id);
const ownershipRoot=ownershipEl('ownership');
let ownershipLessonId, ownershipLesson, activeScene, stepIndex=0;
// Older notebook entries saved only an index. Keep the wording that each
// learner originally selected, separate from the revised teaching example.
const previousPointerChoices={
  'unique-factory-0':["p 是空的，工厂还握着对象", "p 和 q 一起拿着", "p 独占这个对象"],
  'unique-factory-1':["只有 p 变空，q 接管原对象", "只有 q 变空", "两个都非空，各有一份对象"],
  'unique-factory-3':["p 和 q 会各自析构它一次", "因为 p 空了，对象一直不析构", "由 q 负责释放，只析构一次"],
  'shared-move-2':["不会，a 还握着对象", "会，两个指针都空了，立刻析构", "不会，空指针还算一个强引用"],
  'shared-copy-2':["当场析构，强计数归 0", "依然活着，强计数降为 1", "依然活着，强计数还是 2"],
  'shared-copy-3':["1 个，对象还活着", "2 个，对象还活着", "0 个，对象当场析构"],
  'move-cast-0':["非空，独占这个对象", "为空，对象还留在临时指针里", "非空，和 q 一起共享"],
  'move-cast-1':["会，对象当场析构", "不会，p 照样拥有对象", "会，所有权自动飞给 q"],
  'move-cast-2':["p 非空，q 是空的，对象活着", "两个都空，对象析构了", "p 空了，q 非空，对象活着"],
  'shared-address-1':["1 个整数对象，2 个强所有者", "2 个整数对象，各有 1 个所有者", "1 个整数对象，1 个强所有者"],
  'weak-watch-1':["变成 2", "变成 0", "没变，依然是 1"],
  'weak-watch-2':["hold 非空，强计数变成 2", "hold 非空，强计数仍是 1", "hold 是空的，强计数仍是 1"],
  'weak-watch-3':["会，强计数归 0", "不会，owner 还握着呢，强计数回 1", "不会，watch 把强计数顶在 2"],
  'weak-watch-4':["假，watch 还能保住对象不死", "假，hold 还连着对象", "真，最后一个强所有者走了，对象析构"],
  'weak-watch-5':["空的 shared_ptr，强计数为 0", "非空 shared_ptr，把原对象复活", "非空 shared_ptr，指向一个新整数"],
  'weak-back-3':["不会，b 空了但 A->next 还指着 B，计数为 1", "会，b 一空 B 就当场析构", "不会，b 还是非空且计数为 2"],
  'weak-back-4':["A 和 B 互相保活，都没释放", "A 先析构，顺带松开 next 后 B 也跟着析构", "只有 B 析构，A 还活着"],
  'strong-back-3':["会，b 一空 B 就当场析构", "不会，b 还是非空且计数为 2", "不会，b 空了但 A->next 还指着 B，计数为 1"],
  'strong-back-4':["A 和 B 互相拽着对方各 1 次，谁也释放不了", "A 先析构，再去释放 B", "只有 A 析构，B 继续活着"],
  'reset-twice-1':["没变，依然只归 p 负责", "转交给 raw 负责了", "p 和 raw 都要负责"],
  'reset-twice-2':["p 和 raw 都自动变空，对象析构一次", "p 变空，raw 悬空，对象析构一次", "p 变空，但 raw 让对象继续活着"],
  'reset-twice-3':["会，再析构 1 次", "要看 raw 还在不在作用域里", "不会，这次析构 0 次"]
};
function ownershipQuestion(lessonId,scene,step){
  const [prompt,correct,...choices]=scene.frames[step].prediction;
  const answer=(step+scene.key.length)%(choices.length+1);
  choices.splice(answer,0,correct);
  return {
    id:'ownership-'+lessonId+'-'+scene.key+'-'+step,
    lessonIds:[lessonId],sceneKey:scene.key,step,choices,answer,prompt,why:scene.frames[step].caption,
    legacyChoices:previousPointerChoices[scene.key+'-'+step],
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
    const status=ownershipLesson.shared?'强引用 '+count+' 份':'独占对象';
    labels.push([id,alive?status:state===beforeCreation?'尚未创建':'已销毁',!alive]);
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
  const reduced=!filmAnimator.enabled();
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
// Extra console writes between two ownership predictions. A restored answer
// or the next prediction must show the same output as uninterrupted playback.
const ownershipWrites={
  40:{2:[12,'1 7']},41:{1:[11,'2 2']},42:{1:[10,'1 '],5:[15,'1 1']},
  56:{2:[7,'destroy '],3:[12,'destroy 1']},61:{1:[9,'1 '],2:[11,'1 0']},
  62:{2:[11,'2 1']},63:{4:[18,'1']}
};
let ownershipTimer;
function showOwnershipSource(answered,animate){
  clearTimeout(ownershipTimer);
  filmAnimator.stop();
  const id=ownershipLessonId,key=activeScene.key;
  const original=activeScene===ownershipLesson.scenes[0];
  const output=ownershipEl('ownershipOutput'),box=ownershipEl('ownershipSource');
  const lines=activeScene.frames.map(state=>state.code);
  const program=original?demos[id].code:lines.join('\n');
  const line=original?studyLine(id,stepIndex,key).line:
    lines.slice(0,stepIndex+1).join('\n').split('\n').length;
  const writes=original?ownershipWrites[id]:{};
  const prior=Object.entries(writes).filter(([i])=>i<stepIndex).at(-1)?.[1]?.[1]||'';
  output.hidden=!prior;
  output.textContent=prior;
  ownershipEl('ownershipSourceLabel').textContent=original?'原始示例':'对照情形 · 关键语句';
  function show(n,reset=false){
    const code=program.split('\n')[n-1].trim();
    ownershipEl('ownershipLine').textContent=code;
    paintStudySteps(id,stepIndex,lines.length,key,original?{line:n}:{});
    filmAnimator.source(box,program,n,animate,reset?'p.reset()':undefined,stepIndex===3?1:0);
  }
  show(line,id===56&&stepIndex>=2);
  if(!answered)return;
  const write=writes[stepIndex];
  const follow=id===63&&original&&stepIndex===2?14:write?.[0];
  if(!follow)return;
  function finish(){
    if(follow!==line)show(follow);
    if(!write)return;
    output.hidden=false;
    output.replaceChildren(prior);
    const added=document.createElement('span');
    added.textContent=write[1].slice(prior.length);
    output.append(added);
    if(animate)filmAnimator.carry(box.querySelector('[aria-current] mark')||box.querySelector('[aria-current] code'),added);
  }
  if(animate&&filmAnimator.enabled()&&line!==follow)ownershipTimer=setTimeout(finish,840);
  else finish();
}
// A checkpoint starts with the preceding state. Only answering reveals its result.
function openPrediction(){
  drawOwnership(activeScene.frames[stepIndex-1]??beforeCreation,false);
  ownershipEl('ownershipCount').textContent='预测 '+(stepIndex+1)+' / '+activeScene.frames.length+' · 执行前';
  showOwnershipSource(false,false);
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
  const previous=!animate&&!right?mistakeFor(q):null;
  const picked=previous?.wrong===index?previous.wrongText:q.choices[index];
  drawOwnership(state,animate);
  showOwnershipSource(true,animate);
  ownershipEl('ownershipCount').textContent='步骤 '+(stepIndex+1)+' / '+activeScene.frames.length+' · 执行后';
  ownershipEl('ownershipText').textContent=(right?'答对了。':'你选了「'+picked+'」。正确答案是「'+q.choices[q.answer]+'」。')+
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
  clearTimeout(ownershipTimer);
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
  selector.replaceChildren(...ownershipLesson.scenes.map((scene,i)=>
    new Option((i?'对比情形 · ':'本课示例 · ')+scene.title,i)));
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
    showOwnershipSource(true,true);
  };
}
