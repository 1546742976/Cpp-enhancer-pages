// Ticket workshops. Resource arrows point to live objects, never invented
// addresses. Thread schedules below are the ones in the runnable examples.
(()=>{
  const print=(line,src,msg='把结果写入输出流。')=>[line,msg,{out:true},src&&src+'>out'];
  const one=(...steps)=>steps.map(step=>[step]);
  traceLesson(117,
    [[10,'进入 main，尚未构造凭证。',{'call:作用域':['main']}]],
    [[11,'给外层构造函数传入 1。',{n:1}],
     [5,'初始化 outer.id，写入构造日志。',{'object:outer':{id:1},out:'+1 '},['n>outer.id','outer.id>out']]],
    [[12,'进入嵌套块，outer 仍然存活。',{n:null,'call:作用域':['main','内层块']}],
     [13,'用 2 创建第二张票。',{n:2}],
     [5,'构造 inner，日志追加 +2。',{'object:inner':{id:2},out:'+1 +2 '},['n>inner.id','inner.id>out']]],
    [[14,'离开内层块，先清理最后构造的 inner。',{n:null},'inner'],
     [6,'析构函数读取 inner.id，记录 -2。',{out:'+1 +2 -2 '},'inner.id>out'],
     [14,'内层对象的存储期结束。',{'object:inner':null,'call:作用域':['main']}]],
    [[15,'离开 main，轮到 outer。',{},'outer'],
     print(6,'outer.id','析构函数记录 -1。'),
     [15,'两个局部对象都已销毁，日志保留。',{'object:outer':null,'call:作用域':[]}]]);
  traceLesson(118,
    [[22,'main 有两个空闲名额。',{slots:2}],
     [23,'传入原变量的引用，要求提前返回。',{leaveEarly:true,'call:调用':['main','visit']}]],
    [[13,'构造 outer，绑定外层名额池。',{'ref:outer.freeSlots':'slots'}],
     [6,'通过引用消耗一个名额。',{slots:1},'outer.freeSlots>slots']],
    [[15,'inner 也绑定同一份资源。',{'ref:inner.freeSlots':'slots'}],
     [6,'再次扣减，共享的名额池变成 0。',{slots:0},'inner.freeSlots>slots'],
     [16,'输出此时剩余的名额。',{out:'0 '},'slots>out']],
    [[17,'命中 return，跳过后面的普通输出。',{},'leaveEarly'],
     [7,'先析构 inner，归还一个名额。',{slots:1},'inner.freeSlots>slots']],
    [[7,'再析构 outer，归还最后一席。',{'ref:inner.freeSlots':null,slots:2},'outer.freeSlots>slots'],
     [24,'回到调用方，输出恢复后的容量。',{'ref:outer.freeSlots':null,leaveEarly:null,'call:调用':['main'],out:true},'slots>out']]);
  traceLesson(119,
    [[15,'只开放一个名额。',{slots:1}]],
    [[16,'make_unique 分配 Ticket 的存储。',{'heapObj:Ticket':{freeSlots:'&slots'}}],
     [8,'构造函数占用名额。',{slots:0},'Ticket.freeSlots>slots'],
     [16,'p 独占构造好的对象。',{'ref:p':'Ticket'}]],
    [[17,'交给共享指针 a，p 不再持有对象。',{'ref:p':'nullptr','ref:a':'Ticket',强计数:1},'a']],
    [[18,'watch 只观察，强计数不增加。',{'ref:watch':'Ticket'},'强计数']],
    [[19,'lock 成功，新增强持有者 b。',{'ref:b':'Ticket',强计数:2},'watch>b'],
     [20,'p 为空，a 读到两个强引用。',{out:'1 2 '},['p>out','强计数>out']]],
    [[21,'a 释放，b 还在。',{'ref:a':'nullptr',强计数:1},'b'],
     [22,'名额尚未归还。',{out:'1 2 0 '},'slots>out']],
    [[23,'最后一个强持有者释放，弱观察失效。',{'ref:b':'nullptr','ref:watch':'已过期',强计数:0}],
     [9,'析构归还名额。',{slots:1},'Ticket.freeSlots>slots'],
     [24,'对象已销毁，输出空闲数和过期标志。',{'heapObj:Ticket':null,out:true},['slots>out','watch>out']]]);
  traceLesson(120,
    [[9,'静态拷贝计数从 0 开始。',{copies:0}],
     [13,'用 7 直接构造 a。',{n:7}],
     [6,'初始化 a.seat，不触发拷贝。',{'object:a':{seat:7}},'n>a.seat']],
    [[14,'alias 是 a 的另一个名字。',{n:null,'ref:alias':'a'}]],
    [[15,'按值传参，准备创建新形参 t。',{'ref:from':'a'}],
     [7,'拷贝座号，计数增加一次。',{'object:t':{seat:7},copies:1},'a.seat>t.seat']],
    [[11,'只增加副本的座号。',{'ref:from':null,'object:t':{seat:8}},'t.seat']],
    [[16,'函数已返回，副本离开作用域；原件仍是 7。',{'object:t':null,out:'7 '},'a.seat>out']],
    [[17,'通过 alias 直接修改 a。',{'object:a':{seat:8}},'alias>a.seat'],
     [18,'依次写出新座号和拷贝次数。',{out:true},['a.seat>out','copies>out']]]);
  const createTicket=[[23,'给 a 的构造函数传入座号 7。',{n:7}],
    [16,'make_unique 分配独立的动态票面。',{},'n'],
    [6,'调用 TicketInfo 构造函数，保存座号。',{'heapObj:票面':{seat:7}},'n>票面.seat'],
    [23,'a.info 独占新票面。',{n:null,'ref:a.info':'票面'}]];
  const moveTicket=[[27,'传入右值，选择移动构造函数。',{},'a.info'],
    [19,'移动成员指针，票面本身留在原处。',{'ref:a.info':'nullptr','ref:b.info':'票面'},'b.info']];
  traceLesson(121,
    [[9,'初始化票面的拷贝计数。',{copies:0}],...createTicket,
     [24,'original 借用地址，不增加持有者。',{'ref:original':'票面'}]],
    [[25,'仅转换值类别，没有接收者。',{},'a.info'],
     [26,'a 仍然持有票面。',{out:'1 '},'a.info>out']],
    moveTicket,
    [[28,'a 已空，b 持有的仍是 original 所指的对象。',{out:'1 0 1'},['a.info>out','b.info>out','original>out']],
     print(29,'copies','座号对象未发生拷贝。')]);
  traceLesson(122,
    [...createTicket,[24,'holder 引用外层的 a。',{'object:a':{成员:'info'},'ref:holder':'a'}],
     [25,'paper 直接引用动态对象。',{'ref:paper':'票面'}]],
    moveTicket,
    [[28,'holder 仍指向空的持有人；paper 读到 7。',{out:'0 7 '},['a.info>out','票面.seat>out']]],
    [[29,'reset 销毁票面，paper 悬空，禁止解引用。',{'ref:b.info':'nullptr','heapObj:票面':null,'ref:paper':'悬空'}]],
    [[30,'离开内层块，销毁空的 b。',{'ref:b.info':null}],
     print(31,'a.info','holder 依旧有效，可以检查外层 a.info。')]);
  function rowStart(line,args){
    return [[line,'传入三张票和要检查的下标。',args],
      [33,'调用 makeRow 建立连续存储。',{n:3}],
      [26,'构造空向量。',{'array:row':[]}],
      [27,'预留至少四个槽位，点号表示未构造。',{'array:row':['·','·','·','·']}],
      ...[1,2,3].flatMap(seat=>[
        [28,'在尾部就地构造第 '+seat+' 张票。',{seat},'seat'],
        [16,'为新 Ticket 独立分配票面。',{},'seat'],
        [6,'票面保存座号，槽位内的指针负责持有它。',{
          'array:row':[1,2,3,4].map(x=>x<=seat?x:'·')},'seat>row['+(seat-1)+']']]),
      [29,'向量返回给 inspect，格内数字表示所持票面的座号。',{seat:null,n:null},'row']];
  }
  traceLesson(123,
    rowStart(45,{grow:1,j:1}),
    [[34,'old 绑定到原存储的第二个元素。',{'ref:old':'row[1]',存储:'A'}],
     [35,'paper 指向另行分配的票面。',{'heapObj:票面':{seat:2},'ref:paper':'票面'},'row[1]>票面'],
     [36,'记录当前容量，不假定精确值。',{cap:'≥ 4'}]],
    [[37,'申请比旧容量多一格的新存储。',{'array:新存储':['·','·','·','·','·']},'cap>新存储'],
     [19,'三个持有人移动构造到新存储，动态票面留在原处。',{'array:新存储':[1,2,3,'·','·'],'ref:old':'失效'},
       ['row[0]>新存储[0]','row[1]>新存储[1]','row[2]>新存储[2]']],
     [37,'旧区释放，row 接管新存储 B。',{'array:row':[1,2,3,'·','·'],'array:新存储':null,存储:'B'},'row'],
     [38,'容量改变，不再访问 old。',{moved:true},'paper']],
    [[40,'报告移动数量和旧句柄的状态。',{out:'3 INVALID'},'moved>out'],
     print(41,'票面.seat','用 paper 安全读取原票面。')]);
  traceLesson(124,
    rowStart(45,{k:1,j:2}),
    [[34,'保存指向第三张票的元素指针。',{'ref:old':'row[2]'}],
     [35,'另存票面的地址。',{'heapObj:票面':{seat:3},'ref:paper':'票面'},'row[2]>票面']],
    [[36,'构造临时票，容量足够，在下标 1 插入。',{待插入:101},'row[1]'],
     [19,'一种常见实现先在尾部移动构造票 3，旧指针失效。',{'array:row':[1,2,'空',3],'ref:old':'失效'},'row[3]'],
     [18,'移动赋值把票 2 的所有权向右交给空槽。',{'array:row':[1,'空',2,3]},'row[2]'],
     [18,'把新票交给插入点的持有人。',{'array:row':[1,101,2,3]},'待插入>row[1]'],
     [36,'insert 返回指向新票的迭代器。',{待插入:null,'ref:added':'row[1]'}],
     [37,'j 不小于 k，原票 3 的下标加一。',{index:3},'j>index']],
    [[39,'从新下标找到同一张动态票面。',{same:true},['row[3]>same','paper>same']],
     [40,'输出插入的座号和票 3 的新下标。',{out:'101 3 '},['row[1]>out','index>out']],
     print(41,'same','旧指针失效，票面地址仍然相同。')]);
  traceLesson(125,
    rowStart(44,{k:1,j:2}),
    [[34,'paper 保存第三张动态票面的地址。',{'set:存活票面':[1,2,3],'ref:paper':'存活票面[2]'},'row[2]>paper']],
    [[35,'定位要删除的持有人。',{},'row[1]'],
     [18,'票 3 左移并覆盖票 2，原票面 2 被释放。',{
       'array:row':[1,3,'空','·'],'set:存活票面':[1,3],'ref:paper':'存活票面[1]'},'row[1]'],
     [35,'销毁空的尾元素，next 指向新位置。',{'array:row':[1,3,'·','·'],'ref:next':'row[1]'}]],
    [[36,'返回值指向有效元素，跳过 END。',{},'next'],
     [37,'读取后继票的座号。',{out:'3'},'row[1]>out'],
     [38,'报告原下标 2 的元素句柄失效。',{out:'3 INVALID '},'j>out'],
     [39,'删除点与借用点不同。',{},['k','j']],
     print(40,'paper','动态票面仍然存在，读取座号 3。')]);

  traceLesson(126,
    [[5,'用事件序列模拟线程同步，两个标志初始为假。',{done:false,joinStarted:false,'string:事件':'JDR'}]],
    [[6,'读取 J，表示开始等待。',{event:'J'},'事件[0]>event'],
     [7,'工作未完成，记录已开始 join。',{joinStarted:true,'thread:主线程':'等待','thread:工作线程':'验票',out:'WAIT '},'done>out']],
    [[6,'读取工作完成事件 D。',{event:'D'},'事件[1]>event'],
     [8,'设置完成标志，模拟 join 返回。',{done:true,'thread:主线程':'可继续','thread:工作线程':'完成'}]],
    [[6,'读取 R，准备验票。',{event:'R'},'事件[2]>event'],
     [9,'两个标志均为真，读取结果。',{'thread:主线程':'读结果',out:true},['joinStarted>out','done>out']]]);
  traceLesson(127,
    [[5,'模拟顺序访问：库存只有一张票。',{left:1}],
     [6,'按 AB 次序先处理窗口 A。',{window:'A','thread:A':'检查','thread:B':'待处理'}]],
    [[7,'剩余量为正，A 扣减并输出窗口名。',{left:0,out:'A','thread:A':'已售'},'window>out']],
    [[6,'轮到 B 检查同一份库存。',{window:'B','thread:B':'检查'}],
     [7,'条件不成立，跳过扣减。',{'thread:B':'无票'},'left']],
    [print(9,'left','两个窗口都已处理，输出余票。')]);
  traceLesson(128,
    [[5,'按 WPW 模拟检查和放票。',{stock:0,'string:事件':'WPW'}],
     [6,'首次尝试取票。',{step:'W'},'事件[0]>step']],
    [[8,'库存为零，输出等待标志。',{'thread:消费者':'等待',out:'WAIT '},'stock>out']],
    [[6,'轮到制票事件。',{step:'P'},'事件[1]>step'],
     [7,'放入一张票，消费者仍需检查条件。',{stock:1,'thread:消费者':'待检查'},'step>stock']],
    [[6,'第二次尝试取票。',{step:'W'},'事件[2]>step'],
     [8,'库存非零，跳过等待分支。',{'thread:消费者':'允许取票'},'stock']],
    [[9,'扣减库存并打印 TAKE。',{stock:0,'thread:消费者':'取票完成',out:true},'stock>out']]);
  traceLesson(129,
    [[5,'用顺序代码重现两种扣票策略。',{stock:1}]],
    [[6,'A 和 B 分别保存同一时刻的库存判断。',{a:true,b:true},['stock>a','stock>b']],
     [7,'先模拟检查与扣减分离。',{split:1},'stock>split']],
    [[8,'A 根据先前的判断扣减。',{split:0},'a>split']],
    [[9,'B 沿用旧判断，库存变成负数。',{split:-1},'b>split'],
     [10,'从相同初值开始，模拟每次都重新检查。',{guarded:1},'stock>guarded'],
     [11,'轮到窗口 0。',{window:0}],
     [12,'还剩一张，允许扣减。',{guarded:0}],
     [11,'轮到窗口 1。',{window:1}],
     [12,'重新检查得到 0，不再扣票。',{},'guarded'],
     [13,'分别计算售出的张数。',{out:true},['split>out','guarded>out']]]);
  const extend=(id,...steps)=>traceLesson.extension(id,steps);
  extend(130,
    [5,'用字符表示请求的锁，S 为库存，L 为账本。',{'string:a':'SL','string:b':'LS'}],
    [7,'首字符不同，跳过同序等待的分支。',{同序:false},['a[0]>同序','b[0]>同序']],
    [8,'示例仅输出第一把锁，后续等待在延伸中推演。',{'lock:S':'A','lock:L':'B',out:true},['a[0]>out','b[0]>out']]);
  extend(131,
    [6,'创建空的先进先出队列。',{'queue:orders':[]}],
    [7,'首个订单号将从 100 加一。',{id:100}],
    [8,'按 APB 的事件顺序，A 先来。',{step:'A'}],
    [10,'队列为空，写出等待标记。',{'thread:A':'等待',out:'A:WAIT '},'step>out'],
    [8,'收到入队事件。',{step:'P'}],
    [9,'先自增编号，再把它放进队尾。',{id:101,'queue:orders':[101]},'id>orders[0]'],
    [8,'B 先检查队列。',{step:'B','thread:B':'取单'}],
    [12,'front 只读取队首，尚未删除。',{out:true},'orders[0]>out'],
    [13,'pop 移除订单，示例到此结束。',{'queue:orders':[],'thread:B':'处理 101'}]);
  extend(132,
    [6,'创建空队列。',{'queue:q':[]}],
    [7,'仍开放，两个窗口都没有退出。',{closed:false,'array:exited':[false,false]}],
    [8,'准备从 101 开始派单。',{next:101}],
    [9,'处理第一个 P。',{e:'P'}],
    [11,'进入生产者分支，准备检查入口是否关闭。',{},'e'],
    [13,'放入当前编号后自增。',{'queue:q':[101],next:102}],
    [9,'读到停收事件 C。',{e:'C'}],
    [10,'关闭入口，保留余单。',{closed:true},'q[0]'],
    [9,'再次收到提交。',{e:'P'}],
    [12,'拒绝 102，不改变队列。',{out:'REJECT '},'closed>out'],
    [9,'A 尝试取单。',{e:'A'}],
    [15,'先取走队首，处理余单。',{'queue:q':[],out:'REJECT TAKE '}],
    [9,'轮到 B。',{e:'B'}],
    [16,'已关闭且无订单，标记窗口 1 退出。',{'array:exited':[false,true],out:true},'exited[1]>out']);
  const events=(line,name,order,steps)=>steps.flatMap(([n,msg,patch,flow],i)=>[
    [line,'处理第 '+(i+1)+' 个事件 '+order[i]+'。',{[name]:order[i]},'事件['+i+']>'+name],
    [n,msg,patch,flow]
  ]);
  extend(133,
    [5,'用 used 表示两个位置中已占用的数量。',{used:2,'array:占用':['满','满'],'string:事件':'PQTQP'}],
    ...events(6,'e','PQTQP',[
      [8,'没有空位，P 等待。',{'thread:P':'等待',out:'P:WAIT '},'e>out'],
      [8,'仍然已满，Q 也等待。',{'thread:Q':'等待',out:'P:WAIT Q:WAIT '},'e>out'],
      [7,'窗口取单，空出一格。',{used:1,'array:占用':['满','·']}],
      [9,'Q 先使用空位，队列恢复为满。',{used:2,'array:占用':['满','满'],'thread:Q':'入队',out:'P:WAIT Q:WAIT Q:IN '},'e>out'],
      [8,'轮到 P 时仍要等待。',{out:true},'e>out']
    ]));
  extend(134,
    [5,'队列中已有两单，另有两单等待提交。',{used:2,pending:2,'array:占用':['满','满']}],
    [6,'初始化接单状态。',{closed:false}],
    [7,'先读到 C。',{e:'C'}],
    [8,'识别到关闭事件。',{},'e'],
    [9,'关闭入口。',{closed:true}],
    [10,'报告拒绝的待提交订单数。',{out:'REJECT 2 '},'pending>out'],
    [11,'清空待提交计数。',{pending:0}],
    ...[1,0].flatMap(used=>[[7,'处理取单事件 T。',{e:'T'}],
      [13,'领取余单，已占用数减一。',{used,'array:占用':[used?'满':'·','·']}],
      [14,'记录取单。',{out:'REJECT 2 '+'TAKE '.repeat(2-used)}],
      [15,'已停收，不补单。',{},'closed']]),
    [7,'最后一次取单。',{e:'T'}],
    [16,'队列已空且关闭，立即退出循环。',{out:true},'closed>out']);
  extend(135,
    [5,'从 0 毫秒开始，预算 50 毫秒，第 20 毫秒唤醒。',{budget:50,wake:20}],
    [6,'记录统一的截止点。',{deadline:50},'budget>deadline'],
    [7,'原调用只剩 50 − 20 毫秒。',{out:'30 '},['deadline>out','wake>out']],
    [8,'固定截止点仍是 50。',{out:'30 50 '},'deadline>out'],
    [9,'如果此时重新等待完整预算，截止点将推迟。',{out:true},['wake>out','budget>out']]);
  extend(136,
    [5,'从一笔已入队的订单开始。',{used:1,'queue:订单':['待取'],'string:事件':'TTCT'}],
    [6,'队列仍然开放。',{closed:false}],
    ...events(8,'e','TTCT',[
      [10,'有订单，取走唯一一单。',{used:0,'queue:订单':[],out:'TAKE '}],
      [11,'空且开放，模拟等到超时。',{out:'TAKE TIMEOUT '},'closed>out'],
      [9,'收到停收事件。',{closed:true}],
      [11,'空且关闭，返回 CLOSED。',{out:true},'closed>out']
    ]));

  const cells=['0,0','1,0','1,1','1,2','0,2'];
  const distances=last=>Array.from({length:3},(_,r)=>[0,1,2].map(c=>{
    const d=cells.indexOf(r+','+c);
    return d>last?-1:d;
  }));
  traceLesson(137,
    [[39,'给 plan 传入三行地图，# 表示障碍。',{'grid:map':['S#R','...','###'].map(s=>[...s])}],
     [10,'读取地图的高和宽。',{h:3,w:3}],
     [11,'初始化起点和目标。',{'object:start':{r:0,c:0},'object:goal':{r:0,c:0}}],
     [12,'从第 0 行开始扫描。',{r:0}],
     [13,'先检查第 0 列。',{c:0}],
     [14,'在左上角找到 S。',{},'map[0,0]>start'],
     [15,'扫描到第 2 列的 R，记下坐标。',{c:2,'object:goal':{r:0,c:2}},'map[0,2]>goal']],
    [[18,'扫描完成，翻转行方向并移到格子中心。',{out:'2.5 2.5 ',r:null,c:null},['goal.c>out','goal.r>out']]],
    [[19,'所有距离初始化为 -1，表示尚未到达。',{h:null,w:null,'grid:dist':distances(-1)}],
     [20,'创建 BFS 队列。',{'queue:pending':[]}],
     [21,'起点先入队。',{'queue:pending':['0,0']},'start>pending[0]'],
     [22,'起点到自身的距离是 0。',{'object:start':null,'grid:dist':distances(0)},'dist[0,0]'],
     [23,'依次尝试下、上、右、左四个方向。',{},'map[0,0]']],
    ...cells.slice(1).map((pos,i)=>[
      [25,'取出当前队首坐标。',{cur:cells[i]},'pending[0]>cur'],
      [26,'从队列中移除这个坐标。',{'queue:pending':[]}],
      [27,'遍历四个方向，聚焦下一个可以到达的邻格。',{方向:['下','右','右','上'][i]}],
      [28,'检查邻居 ('+pos+')。',{},'map['+pos+']'],
      [29,'行列均在地图范围内。',{},'map['+pos+']'],
      [30,'不是障碍，且距离仍是 -1。',{},'dist['+pos+']'],
      [32,'邻居的距离为当前距离加一。',{'grid:dist':distances(i+1)},'dist['+cells[i]+']>dist['+pos+']'],
      [33,'标记后入队，避免重复访问。',{'queue:pending':[pos]},'dist['+pos+']>pending[0]'],
      ...(i===3?[[25,'处理目标节点。',{cur:pos},'pending[0]>cur'],
        [26,'弹出最后一个格子。',{'queue:pending':[]}],
        [24,'没有新邻居，队列为空。',{cur:null},'pending'],
        print(36,'dist[0,2]','读取红点的最短距离。')]:[])
    ]));
  // The guided Ticket path starts with lesson 320's dedicated glyph animation.
  const input=(line,value)=>[line,'用固定样例构造输入流。',{in:value}];
  const read=(line,values)=>[line,'按顺序提取 '+Object.keys(values).join('、')+'。',values,Object.keys(values).map(k=>'in>'+k)];
  traceLesson(321,...one(
    [4,'把张数 3 存入 x。',{x:3}],
    [5,'把单价 6 存入 price。',{price:6}],
    [6,'两个操作数相乘，结果写入 total。',{total:18},['price>total','x>total']],
    print(7,'total','读取 total，输出本单金额。')));
  traceLesson(322,
    [[4,'申请 5 张票。',{x:5}]],
    [[5,'初始化剩余张数。',{left:5}],
     [6,'比较 5 ≤ 5，进入成功分支。',{'x ≤ left':true},['x','left']]],
    [[7,'从原库存扣除 x 张。',{left:0,'x ≤ left':null},'x>left']],
    [print(8,'left','输出更新后的余票，跳过 else。')]);
  traceLesson(323,
    [[8,'main 准备购买 4 张。',{x:4,'call:调用':['main']}]],
    [[9,'发起调用，先求出函数结果。',{},'x'],
     [2,'按值把张数复制给形参 n。',{n:4,'call:调用':['main','amount']},'x>n']],
    [[3,'达到四张的门槛，选择折扣单价。',{单价:8},'n']],
    [[3,'执行 return，计算 n × 8。',{返回值:32},['n>返回值','单价>返回值']],
     [9,'回到 main，写出返回值。',{'call:调用':['main'],n:null,单价:null,out:true},'返回值>out']]);
  const sale=(n,tickets,amount,revenue)=>[
    [11,'取出非零订单，开始本轮。',{n},'in>n'],
    [12,'先累计票数。',{tickets},'n>tickets'],
    [13,'带着本单张数调用 amount。',{},'n'],
    [4,'按本笔张数选择单价并返回本笔金额。',{本单:amount},'n>本单'],
    [13,'累计营业额。',{revenue},'本单>revenue']];
  traceLesson(324,
    [input(8,'2 4 0 9'),[9,'两个累计量都从 0 开始。',{tickets:0,revenue:0}],[10,'初始化当前张数。',{n:0}]],
    sale(2,2,20,20),sale(4,6,32,52),
    [[11,'读到 0，结束循环，9 不再读取。',{n:0,本单:null},'in>n'],
     [15,'输出累计票数和营业额。',{out:true},['tickets>out','revenue>out']]]);
  function scan(text,helper){
    const key=helper?'result':'ticket';
    let clean='';
    return [...text].map((c,i)=>{
      const steps=[[helper?11:15,'读取下标 '+i+' 的字符。',{c},'x['+i+']>c']];
      if(c==='-')return [...steps,[helper?12:16,'遇到分隔符，continue 跳到下一轮。',{},'c']];
      const upper=c.toUpperCase();
      if(helper)steps.push([13,'把字符传给 upper。',{},'c'],
        [upper===c?5:4,upper===c?'不是小写字母，原样返回。':'按字符偏移转换为大写。',{返回值:upper},'c>返回值']);
      else if(c!==upper)steps.push([17,'把小写字母转成大写。',{c:upper}]);
      clean+=upper;
      steps.push([helper?13:18,'把字符 '+upper+' 追加到末尾。',{['string:'+key]:clean},(helper?'返回值':'c')+'>'+key+'['+(clean.length-1)+']']);
      return steps;
    });
  }
  const chars=scan('ab-07',true);
  traceLesson(325,
    [[9,'用原票号初始化字符串。',{'string:x':'ab-07'}],[10,'准备空结果串。',{'string:result':''}]],
    [...chars[0],...chars[1]],[...chars[2],...chars[3]],
    [...chars[4],[15,'循环结束，输出拼接后的票号。',{c:null,返回值:null,out:true},'result>out']]);
  const check=i=>[[i<2?5:7,'检查下标 '+i+'。',{i},'ticket['+i+']'],
    [i<2?6:8,i<2?'当前字符是大写字母。':'当前字符在 0 到 9 之间。',{},'ticket['+i+']']];
  traceLesson(326,
    [[13,'原票号有一个连字符。',{'string:x':'ab-0031'}],[14,'准备收集规范化的字符。',{'string:ticket':''}]],
    scan('ab-0031',false).flat(),
    [[20,'调用 valid，s 引用 ticket。',{c:null,'ref:s':'ticket'}],
     [4,'长度恰好为 6，不提前返回。',{长度:6},'s>长度'],...check(0),...check(1)],
    [...[2,3,4,5].flatMap(check),[9,'六个位置全部通过。',{i:null,返回值:true}],
     [20,'返回调用处，选择 OK。',{'ref:s':null,out:true},'返回值>out']]);
  traceLesson(327,
    [input(16,'5 3'),read(18,{available:5,wanted:3})],
    [[19,'用可用座位数创建场次。',{n:5},'available>n'],
     [6,'在初始化列表里设置私有成员。',{'object:show':{left:5}},'n>show.left']],
    [[20,'传入本次购票数量。',{n:null,count:3},'wanted>count'],
     [8,'3 没有超过 5，跳过拒绝分支。',{},['count','show.left']],
     [9,'由成员函数扣减余票。',{'object:show':{left:2}},'count>show.left']],
    [[10,'扣票完成，返回真。',{返回值:true}],
     [20,'把布尔结果存入 ok。',{ok:true,count:null},'返回值>ok'],
     [21,'按默认格式先打印成功标志。',{out:'1 '},'ok>out'],
     [12,'只读成员函数返回余票。',{返回值:2},'show.left>返回值'],
     print(21,'返回值','再打印剩余座位。')]);
  function sell(id,count,left){
    const target='shows['+id+']';
    return [[18,'读取场次 '+id+'，申请 '+count+' 张。',{id,count},['in>id','in>count']],
      [8,left?'库存足够，扣减对应场次。':'整单拒绝，库存不变。',left?{'array:shows':left}:{},left?'count>'+target:target]];
  }
  traceLesson(328,
    [input(13,'2 5 1 3 0 4 1 4'),read(15,{n:2,seats:5}),
     [16,'创建填充用的临时 Show。',{},'seats'],
     [7,'初始化临时对象。',{'object:临时':{left:5}},'seats>临时.left'],
     [16,'按场次下标列出两个独立的 left。',{'object:临时':null,'array:shows':[5,5]},['seats>shows[0]','seats>shows[1]']]],
    sell(1,3,[5,2]),sell(0,4,[1,2]),
    [...sell(1,4,null),...[0,1].flatMap(i=>[
      [19,'遍历场次 '+i+'。',{i},'shows['+i+']'],
      ...(i?[[20,'两个结果之间输出一个空格。',{out:'1 '}]]:[]),
      [9,'读取场次的剩余数量。',{返回值:i?2:1},'shows['+i+']>返回值'],
      [21,'打印余票。',{out:i?true:'1'},'返回值>out']])]);
  traceLesson(329,
    [input(12,'S 15'),read(15,{code:'S',price:15})],
    [[17,'按字符 S 选中枚举值。',{type:'Kind::Student'},'code>type']],
    [[18,'按值调用 desk::cost。',{'call:调用':['main','cost']},['type','price']],
     [6,'匹配学生票，选择半价公式。',{算式:'15 / 2'},'price>算式']],
    [[6,'两个操作数都是整数，舍去小数部分。',{返回值:7},'算式>返回值'],
     [18,'回到 main，打印结果。',{'call:调用':['main'],out:true},'返回值>out']]);
  const quote=(key,id,price,kind,line)=>[
    [20+id,'把临时 '+kind+' 绑定给基类引用。',{id,'object:策略':{类型:kind},'ref:rule':'策略'}],
    [16,'根据动态类型分派 cost。',{p:10},'x>p'],
    [line,id===1?'半价策略用整数除法。':'优惠券策略扣除 6 元。',{返回值:price},'p>返回值'],
    [16,'构造带方案编号的报价 '+key+'。',{['object:'+key]:{cost:price,id}},['返回值>'+key+'.cost','id>'+key+'.id']],
    [20+id,'报价存入局部变量，临时策略离开作用域。',{id:null,'object:策略':null,'ref:rule':null,p:null,返回值:null},key]];
  traceLesson(330,
    [[20,'两个方案共用原价 10。',{x:10}]],
    quote('a',1,5,'Half',7),quote('b',2,4,'Coupon',8),
    [[23,'先求 b < a。',{},['b','a']],
     [12,'先比 cost，4 小于 5，无需再比 id。',{比较:true},['b.cost>比较','a.cost>比较']],
     [23,'选中 b，复制给 best。',{'object:best':{cost:4,id:2}},'b>best'],
     [24,'先输出编号，再输出价格。',{out:true},['best.id>out','best.cost>out']]]);
  const gate=(id,seen,duplicates=0)=>[
    [9,'读取票 '+id+'。',{id},'in>id'],
    [10,duplicates?'集合里已有这张票。':'插入新票号；集合只表示成员关系。',{'set:seen':seen,inserted:!duplicates},'id>seen'],
    [11,duplicates?'插入失败，重复次数加一。':'首次登记，不增加重复次数。',{duplicates},'inserted']];
  traceLesson(331,
    [input(6,'7 2 7 7 3'),[7,'创建空集合。',{'set:seen':[]}],[8,'重复数清零。',{duplicates:0}]],
    [...gate(7,[7]),...gate(2,[7,2])],
    [...gate(7,[7,2],1),...gate(7,[7,2],2)],
    [[9,'最后一个票号为 3。',{id:3},'in>id'],
     [10,'第三个不同的票号登记成功。',{'set:seen':[7,2,3],inserted:true},'id>seen'],
     [13,'先输出不同票号数，再输出重复次数。',{out:true},['seen>out','duplicates>out']]]);
  const station=(s,id,seen,counts)=>[
    read(11,{station:s,id}),
    [12,counts?'首次登记，更新本站人数。':'该票已在别站出现，跳过计数。',
      counts?{'set:seen':seen,'map:counts':counts}:{},counts?['id>seen','station>counts.'+s]:'id']];
  traceLesson(332,
    [input(7,'2 7 1 8 1 7 2 9'),[8,'全站共用一个票号集合。',{'set:seen':[]}],[9,'按站号有序计数。',{'map:counts':{}}]],
    [...station(2,7,[7],{2:1}),...station(1,8,[7,8],{1:1,2:1})],
    station(1,7),
    [...station(2,9,[7,8,9],{1:1,2:2}),
     [14,'首项前不打印空格。',{first:true,station:null,id:null}],
     [15,'绑定最小的键和值。',{key:1,n:1},'counts.1>n'],
     [17,'输出第一组。',{out:'1=1'},'n>out'],
     [18,'下一项前需要分隔。',{first:false}],
     [15,'移动到第二个键。',{key:2,n:2},'counts.2>n'],
     [16,'补分隔空格。',{out:'1=1 '}],
     print(17,'n','写出第二组。')]);
  const vector=(line,values)=>[input(line,values.join(' ')),[line+1,'创建空向量。',{'array:a':[]}],
    ...values.map((v,i)=>[line+2,'读取 '+v+' 并追加到尾部。',{'array:a':values.slice(0,i+1)},'in>a['+i+']'])];
  const writeVector=(line,a,prefix)=>a.map((v,i)=>[line,'写出下标 '+i+' 的值 '+v+'。',{
    out:i===a.length-1?true:prefix+' '+a.slice(0,i+1).join(' ')},'a['+i+']>out']);
  traceLesson(333,
    vector(7,[8,0,6,0,4]),
    [[10,'定义判断零值的谓词。',{cancelled:'n == 0'}],
     [11,'定位首个需要移除的位置。',{写入:1},'a[1]'],
     [11,'保留 6，填到下标 1。问号表示不依赖原槽值。',{'array:a':[8,6,'?',0,4],写入:2},'a[1]'],
     [11,'把 4 紧接在 6 后，尾部元素值未指定。',{'array:a':[8,6,4,'?','?'],写入:null,'ref:end':'a[3]',size:5},'a[2]']],
    [[12,'erase 真正移除逻辑末尾之后的区间。',{'array:a':[8,6,4],'ref:end':'失效',size:3}]],
    [[13,'先打印新的元素数。',{out:'3'},'size>out'],...writeVector(14,[8,6,4],'3')]);
  traceLesson(334,
    vector(9,[3,0,8,1]),
    [[12,'remove 形成非零前缀，尾部值未指定。',{'array:a':[3,8,1,'?']}],
     [12,'erase 缩短向量。',{'array:a':[3,8,1]}]],
    [[13,'逐元素应用减一规则。',{'array:a':[2,7,0]},'a'],
     [14,'按大于关系降序排列。',{'array:a':[7,2,0]},'a']],
    [...[7,9,9].map((sum,i)=>[16,'从 0LL 开始，累加下标 '+i+' 的元素。',{累计:sum},'a['+i+']>累计']),
     [16,'写出总数。',{out:'9'},'累计>out'],...writeVector(17,[7,2,0],'9')]);
  traceLesson(335,
    [input(15,'3 0'),read(17,{left:3,paid:0})],
    [[18,'库存为正，进入预留作用域。',{},'left'],
     [19,'给构造函数传入库存引用。',{'ref:n':'left'}],
     [7,'hold 绑定库存并预扣一张。',{'ref:n':null,'ref:hold.left':'left',confirmed:false,left:2},'hold.left>left']],
    [[20,'支付标记为 0，跳过 commit。',{},'paid'],
     [21,'离开块作用域，自动调用析构函数。',{},'confirmed'],
     [11,'未确认的预留回滚，库存加一。',{left:3},'hold.left>left']],
    [[22,'hold 已销毁，输出可售余量。',{'ref:hold.left':null,confirmed:null,out:true},'left>out']]);
  traceLesson(336,
    [input(7,'42 1'),read(9,{number:42,cancel:1})],
    [[10,'动态分配整数，window 独占。',{'heapObj:票据':{值:42},'ref:window':'票据'},'number>票据.值'],
     [11,'把指针交给 owner，window 变空。',{'ref:window':'nullptr','ref:owner':'票据',强引用:1}]],
    [[12,'screen 弱观察，不延长寿命。',{'ref:screen':'票据'},'强引用'],
     [13,'取消订单，释放最后一个强引用。',{'ref:owner':'nullptr','ref:screen':'已过期',强引用:0,'heapObj:票据':null},'cancel']],
    [[15,'提升失败，得到空 shared_ptr。',{'ref:active':'nullptr'},'screen>active'],
     [16,'空窗口输出 0，空 active 选择 -1。',{out:true},['window>out','active>out']]]);
  traceLesson(337,
    [[13,'原字符串包含三个字符 0。',{'string:x':'000'}]],
    [[14,'创建只读视图，不复制字符。',{'ref:text':'x'}],
     [6,'输入不是缺失标记，继续解析。',{},'text']],
    [[7,'十进制累计值从 0 开始。',{value:0}],
     ...[0,1,2].map(i=>[8,'读第 '+(i+1)+' 位，计算 0 × 10 + 0。',{c:'0'},'x['+i+']>value']),
     [9,'返回数值 0，构造有值的 optional。',{'object:price':{有值:true,值:0},c:null},'value>price.值']],
    [[15,'检查是否有值，解引用得到 0。',{'ref:text':null,value:null,out:true},'price.值>out']]);
  traceLesson(338,
    [input(10,'1 0'),read(12,{code:1,amount:0})],
    [[13,'初始活动类型是 Pending。',{'object:state':{类型:'Pending'}}]],
    [[14,'事件 1 切换为 Paid，保留数值 0。',{'object:state':{类型:'Paid',amount:0}},'amount>state.amount'],
     [15,'事件不是 2，状态不变。',{},'code']],
    [[17,'get_if 找到活动成员。',{'ref:p':'state'}],
     print(17,'state.amount','通过有效指针读取金额。')]);
  function total(count,price,sold,cost){
    return [read(16,{count,price}),
      [17,'给整数累计器传入张数。',{v:count},'count>v'],
      [7,'更新 sold 的独立成员。',{'object:sold':{sum:sold}},'v>sold.sum'],
      [18,'乘法前先扩宽成 long long。',{v:count*price},['count>v','price>v']],
      [7,'在另一个实例上累加金额。',{'object:cost':{sum:cost}},'v>cost.sum']];
  }
  traceLesson(339,
    [input(12,'2 8 3 5'),[13,'实例化 Total<int>。',{'object:sold':{sum:0}}],
     [14,'独立实例化 Total<long long>。',{'object:cost':{sum:0}}]],
    total(2,8,2,16),total(3,5,5,31),
    [[8,'读取 sold 的成员 sum。',{v:null,返回值:5},'sold.sum>返回值'],
     [20,'先输出张数。',{out:'5 '},'返回值>out'],
     [8,'读取 cost 的成员 sum。',{返回值:31},'cost.sum>返回值'],
     print(20,'返回值','再输出金额。')]);
  function fill(line,label,values){
    return [[line,'创建空向量 '+label+'。',{['array:'+label]:[]}],
      ...values.map((v,i)=>[line+1,'读入 '+v+' 并放到末尾。',{['array:'+label]:values.slice(0,i+1)},'in>'+label+'['+i+']'])];
  }
  function discount(i,value,sum){
    const result=Math.max(0,value-3);
    return [[8,'从容器取出价格。',{value},'values['+i+']>value'],
      [24,'同一个闭包通过引用更新 calls。',{calls:i+1}],
      [25,result?'原价大于折扣，返回差额。':'原价不超过折扣，返回 0。',{本次:result},['value>本次','discount>本次']],
      [8,'返回 batch，累加净额。',{sum},'本次>sum']];
  }
  traceLesson(340,
    [input(17,'3 10 2 5'),read(19,{discount:3}),...fill(20,'values',[10,2,5]),
     [22,'初始化调用计数。',{calls:0,in:null}],[23,'引用捕获折扣与计数。',{'ref:折扣':'discount','ref:计数':'calls'}],
     [27,'以左值传入 price。',{'call:调用':['main','checkout'],'ref:折扣':null,'ref:计数':null}],
     [13,'保持值类别，转发到 batch。',{'call:调用':['main','checkout','batch']}],
     [7,'从 0 开始累加。',{sum:0}]],
    [...discount(0,10,7),...discount(1,2,7)],discount(2,5,9),
    [[9,'返回累计结果。',{value:null,本次:null},'sum'],
     [13,'checkout 原样返回。',{'call:调用':['main','checkout']},'sum'],
     [27,'保存最终金额。',{'call:调用':['main'],total:9},'sum>total'],
     [28,'输出金额和策略调用次数。',{out:true,sum:null},['total>out','calls>out']]]);
  traceLesson(341,
    [input(7,'2 4 1 2 2 4 4 6'),read(9,{l:2,r:4}),...fill(10,'times',[1,2,2,4,4,6])],
    [[12,'第一个不小于 2 的元素在下标 1。',{'ref:first':'times[1]'},'l>times[1]']],
    [[13,'第一个大于 4 的元素在下标 5。',{'ref:last':'times[5]'},'r>times[5]']],
    [[15,'左闭右开区间的长度是 5 − 1。',{out:true},['first>out','last>out']]]);
  function fits(mid,ok){
    let load=0,trips=1;
    return [[23,'只要上下界不同就继续搜索。',{},['low','high']],
      [24,'取候选区间的下中点。',{mid},['low>mid','high>mid']],
      [25,'尝试按原顺序装车。',{capacity:mid},'mid>capacity'],
      [16,'第一趟从空车开始。',{load,trips}],
      ...[3,2,2,3].flatMap((g,i)=>{
        const steps=[[17,'读取第 '+(i+1)+' 组。',{g},'groups['+i+']>g']];
        if(load+g>mid){
          load=0;
          steps.push([18,'加上这组会超载，再开一趟。',{trips:++trips,load}]);
        }
        load+=g;
        return [...steps,[19,'把整组装上车。',{load},'g>load']];
      }),
      [21,'比较实际趟数和允许的上限。',{g:null,可行:ok},['trips>可行','limit>可行']],
      [ok?25:26,ok?'可行，收紧上界。':'不可行，排除当前容量及更小值。',{
        [ok?'high':'low']:ok?mid:mid+1,可行:null,trips:null,load:null,capacity:null},'mid>'+(ok?'high':'low')]];
  }
  traceLesson(342,
    [input(8,'2 3 2 2 3'),read(10,{limit:2}),...fill(11,'groups',[3,2,2,3]),
     [13,'单组不能拆分，容量至少为最大组人数。',{in:null,low:3},'groups[0]>low'],
     [14,'所有人一车坐下是可行的上界。',{high:10},'groups>high'],
     [15,'保存按组装车的判断规则。',{},'limit']],
    fits(6,true),fits(4,false),
    [...fits(5,true),[23,'上下界重合，结束二分。',{mid:null},['low','high']],
     print(28,'low','输出满足趟数限制的最小容量。')]);
  traceLesson(343,
    [input(6,'4 1'),read(8,{first:4,second:1}),
     [9,'创建两个独立共享状态。',{'thread:p1':'未就绪','thread:p2':'未就绪'}],
     [10,'a 关联第一笔。',{'ref:a':'p1'}],
     [11,'b 关联第二笔。',{'ref:b':'p2'}]],
    [[12,'第二笔先完成，写入 1 × 3。',{'thread:p2':3},'second>p2']],
    [[13,'第一笔随后完成，写入 4 × 3。',{'thread:p1':12},'first>p1']],
    [[14,'先 get 第一笔，a 不再关联共享状态。',{'ref:a':'失效',out:'12 '},'p1>out'],
     [14,'再 get 第二笔，输出顺序由调用方确定。',{'ref:b':'失效',out:true},'p2>out']]);
  function windowTask(name,requests,stock){
    const line=name==='f'?23:24,key='thread:'+name;
    const steps=[[line,'调用 get，此时才开始执行 '+name+'。',{[key]:'运行',requests}],
      [12,'本次调用的局部 sold 从 0 开始。',{'局部 sold':0}]];
    let count=0;
    for(let i=0;i<requests;i++){
      steps.push([13,'处理第 '+(i+1)+' 次请求。',{i}],
        [14,'进入临界区，guard 持有互斥量。',{'lock:m':name}]);
      if(stock===0){
        steps.push([15,'库存为零，break 退出并释放锁。',{'lock:m':'空闲'},'left']);
        break;
      }
      steps.push([16,'检查通过，在锁内扣减库存。',{left:--stock}],
        [17,'本窗口售出数量加一。',{'局部 sold':++count}],
        [18,'退出本轮作用域，guard 析构并解锁。',{'lock:m':'空闲'}]);
    }
    return [...steps,[19,'把本次售出量交回调用方。',{i:null,[key]:count},'局部 sold>'+name],
      [line,'主函数累计已售数量。',{requests:null,'局部 sold':null,sold:5-stock},name+'>sold']];
  }
  traceLesson(344,
    [input(7,'5 3 4'),read(9,{left:5,a:3,b:4}),
     [10,'准备保护共享库存的锁。',{in:null,'lock:m':'空闲'}],
     [11,'定义按引用访问库存和锁的任务。',{},['left','m']],
     [21,'deferred 仅保存任务和参数。',{'thread:f':'待调用'},'a>f'],
     [22,'第二个任务也尚未执行。',{'thread:g':'待调用'},'b>g']],
    windowTask('f',3,5),windowTask('g',4,2),
    [[25,'主函数打印总销量和剩余库存。',{out:true},['sold>out','left>out']]]);
  traceLesson(345,
    [input(14,'6 2 5'),...fill(15,'data',[6,2,5])],
    [[18,'由原向量构造只读 span，元素不复制。',{'ref:values':'data',长度:3}],
     [7,'用满足 integral 的 int 实例化 sum。',{T:'int'},'values']],
    [[8,'用 long long 保存累计值。',{total:0}],
     [9,'读取第一个元素。',{value:6,total:6},'data[0]>total'],
     [9,'再累加第二个元素。',{value:2,total:8},'data[1]>total']],
    [[9,'最后再加 5。',{value:5,total:13},'data[2]>total'],
     [10,'返回累计值。',{value:null,返回值:13},'total>返回值'],
     [18,'打印结果，原数据不变。',{'ref:values':null,total:null,out:true},'返回值>out']]);
  traceLesson(346,
    [input(8,'7 2 0 3'),read(10,{id:7}),...fill(11,'items',[2,0,3])],
    [[13,'绑定过滤视图，此时还没有遍历元素。',{in:null,'ref:过滤源':'items'}],
     [14,'连接变换规则，按需计算票款。',{'object:paid':{筛选:'n > 0',变换:'n × 6'}}],
     [15,'初始化累计量。',{count:0,total:0}]],
    [[16,'开始遍历视图。',{},'paid'],
     [13,'2 通过筛选。',{n:2},'items[0]>n'],
     [14,'按需计算第一笔票款。',{price:12},'n>price'],
     [16,'计数加一，累计 12。',{count:1,total:12},'price>total'],
     [13,'0 不通过，不调用变换函数。',{n:0,price:null},'items[1]>n'],
     [13,'3 通过筛选。',{n:3},'items[2]>n'],
     [14,'按需计算第二笔票款。',{price:18},'n>price'],
     [16,'累计两笔订单。',{count:2,total:30},'price>total']],
    [[18,'编号补齐四位，依次格式化订单数和金额。',{n:null,price:null,out:true},['id>out','count>out','total>out']]]);
  const graph=(edges,active=[])=>({'graph:graph':{nodes:[0,1,2,3,4],edges,active}});
  function lines(line,edges,u,v,duplicate=false){
    const next=duplicate?edges:[...edges,[u,v]];
    const neighbors=next.filter(e=>e.includes(1)).map(e=>e[0]===1?e[1]:e[0]).sort();
    return [read(line,{u,v}),
      [line+1,duplicate?'边已登记，set 不会重复插入。':'先在站 '+u+' 的邻接表登记 '+v+'。',graph(edges,[u,v]),'graph['+v+']>graph['+u+']'],
      [line+2,'再登记反向邻接，显示完整双向线路。',{...graph(next,[u,v]),...(line===12?{'set:站1邻居':neighbors}:{})},'graph['+u+']>graph['+v+']']];
  }
  const branches=[[0,1],[1,3]];
  traceLesson(347,
    [input(7,'5 1 0 1 1 3 1 0 3 4'),read(9,{n:5,start:1}),[10,'为每站建立空邻接集合。',{...graph([]),'set:站1邻居':[]}]],
    [...lines(12,[],0,1),...lines(12,[[0,1]],1,3)],lines(12,branches,1,0,true),
    [...lines(12,branches,3,4),[16,'读取站 1 的邻居数量。',{...graph([...branches,[3,4]],[1]),out:'2'},'站1邻居>out'],
     [17,'先写出最小邻居。',{next:0,out:'2 0'},'站1邻居[0]>out'],
     [17,'再写出第二个。',{next:3,out:true},'站1邻居[1]>out']]);
  const edges=[[0,1],[1,2],[2,4],[1,3]];
  const bfs=active=>graph(edges,active);
  function take(u,queue){
    return [[14,'还有待访问的站点。',{},'pending'],
      [15,'读取队首站点 '+u+'。',{u,...bfs([u])},'pending[0]>u'],
      [16,'弹出当前站。',{'queue:pending':queue}]];
  }
  function discover(u,v,distance,queue){
    return [[18,'沿边 '+u+' → '+v+' 访问邻居。',{v,...bfs([u,v])},'graph['+u+']>graph['+v+']'],
      [19,'距离是 -1，尚未访问。',{},'distance['+v+']'],
      [20,'首次发现，距离加一。',{'array:distance':distance},'distance['+u+']>distance['+v+']'],
      [21,'把站 '+v+' 加到队尾。',{'queue:pending':queue},'v>pending['+(queue.length-1)+']']];
  }
  traceLesson(348,
    [input(28,'5 0 4 0 1 1 2 2 4 1 3'),read(30,{n:5,start:0,target:4}),
     [31,'创建五个站点的邻接表。',graph([])],
     ...edges.flatMap(([u,v],i)=>lines(33,edges.slice(0,i),u,v)),
     [38,'把图和起终点传给 transfers。',{in:null,n:null,u:null,v:null,...bfs([0,4])}]],
    [[10,'用 -1 表示未发现。',{'array:distance':[-1,-1,-1,-1,-1]}],
     [11,'创建待访问队列。',{'queue:pending':[]}],
     [12,'起点距离初始化为零。',{'array:distance':[0,-1,-1,-1,-1],...bfs([0])},'start>distance[0]'],
     [13,'先把起点入队。',{'queue:pending':[0]},'start>pending[0]'],
     ...take(0,[]),...discover(0,1,[0,1,-1,-1,-1],[1])],
    [...take(1,[]),[19,'起点已经访问，跳过回边。',{v:0},'distance[0]'],
     ...discover(1,2,[0,1,2,-1,-1],[2]),...discover(1,3,[0,1,2,2,-1],[2,3])],
    [...take(2,[3]),...discover(2,4,[0,1,2,2,3],[3,4]),
     ...take(3,[4]),[19,'站 3 的唯一邻居已访问。',{v:1},'distance[1]'],
     ...take(4,[]),[17,'命中目标，三段路只换乘两次。',{v:null,返回值:2},'distance[4]>返回值'],
     [38,'expected 持有正常结果。',{u:null,'object:result':{值:2}},'返回值>result.值'],
     print(39,'result.值','解引用并打印换乘次数，跳过错误分支。')]);
})();
