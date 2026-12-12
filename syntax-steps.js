// The same lesson ID connects the explanation, film, editable example and judge.
// Each edit is relative to the annotated starter. Never apply it to a learner's draft.
const syntaxSteps=new Map();
function syntaxStep(id,refs,lesson,bad,good,from,to,output,why){
  syntaxSteps.set(id,{refs:refs.split(' '),lesson,bad,good,from,to,output,why});
}

// 从程序入口到函数与模板
syntaxStep(0,'F.46 ES.20 ES.43','扫描时用 first 和 second 保存目前最大的两个不同值。样例从 4 和 1 开始。新值超过 first 时，应先把旧的 first 存入 second，随后再更新 first。','first = value; second = first;','second = first; first = value;','value = 7','value = 4','4 1','相等时不进入分支。若颠倒赋值顺序，原例的两个位置都会变成 7。');
syntaxStep(58,'F.1 F.16','把加一操作提取为 f，先声明输入与返回类型，再补函数体。整数按值传入，函数得到自己的 x。调用 f(2) 时编译器只看参数就要能确定目标，不能靠接收结果的变量猜返回类型。','int f(int); double f(int);','int f(int);\nint f(int x){ return x+1; }','f(2)','f(8)','9','两种返回类型配同一参数列表会发生声明冲突。匹配的声明与定义只产生一个函数，8 加一得到 9。');
syntaxStep(39,'F.17 SL.1','先问调用结束后谁必须改变。交换要同时改写 x 和 y，因此两个形参都绑定到原变量，再交给标准库 swap。少写一个 & 就会有一个结果留在局部副本里。','void swapValues(int a, int b)','void swapValues(int& a, int& b)','int& a, int& b','int a, int b','1 9','两个局部副本交换后销毁，调用者仍保留 1 和 9。');
syntaxStep(32,'F.16 ES.46','show 提供 int 和 double 两个重载。先看实参的静态类型，2 精确匹配 int，2.0 精确匹配 double。提前转成整数会丢掉小数，也让编译器看不到原类型。','show(int(2.5));','show(2.5);','show(2);','show(2.5);','double double','两次实参都是 double。强转 2.5 会截成 2 并选中 int 版本。');
syntaxStep(60,'ES.56 F.18','先区分声明类型与使用时的表达式。r 声明成右值引用，但写出名字 r 是左值。要选择右值引用重载，显式转换为将亡值。本例只打印标签，没有资源转移。','inspect(r); // 误以为会选 R','inspect(move(r)); // 需要 R 时','inspect(move(r));','inspect(r);','L L','两次都使用具名表达式，均绑定到 int&。');
syntaxStep(36,'T.1 T.41','把整数和浮点数的比较合成一份模板。形参共用 T，比较结果只需能用作条件。直接比大小既无需减法，也避免大正数减负数时有符号整数溢出。','return a-b > 0 ? a : b;','return a < b ? b : a;','maximum(4,7)','maximum(-2,-8)','-2 2.5','第一组推导为 int，-2 更大。第二组独立推导为 double。');
syntaxStep(67,'T.1 ES.46','当 3 和 2.5 分别给出 int 和 double，同一个 T 无法同时满足两次推导。先选择需要保留的精度，再显式指定 T。选 int 会在比较前把小数截掉。','larger(3, 2.5);','larger<double>(3, 2.5);','larger<double>(3,2.5)','larger<double>(2,2.5)','2.5','2 转成 2.0 后参与比较。若指定 int，这一组只能得到 2。');

// 定义类与管理资源
syntaxStep(30,'C.41 C.49 Con.2','把一对坐标作为整体交给构造函数。用初始化列表把参数写入各自成员，每个点创建好就能打印。参数名遮住成员时，函数体里的 x=x 只会给参数自身赋值。','Point(double x,double y){ x=x; y=y; }','Point(double a,double b):x(a),y(b) {}','first(2,5)','first(-1,5)','-1 5 8 1','每个对象有自己的坐标。只修改 first 的初始化参数，second 不受影响。');
syntaxStep(57,'C.133 Con.2','先判断访问发生在哪里。protected 允许派生类通过自身对象读取成员，外部的 main 没有这项权限。示例用 protected 展示边界，实际设计可进一步把数据改为 private，让基类提供只读查询。','cout << child.value;','cout << child.read();','value=4','value=9','9','外部只调用公开接口，read 在派生类内部读取继承来的值。');
syntaxStep(117,'ES.5 R.5','按需要的存活时间放置声明。outer 在函数结束时归还，inner 只在内层使用，就把它放在更小的块中。右花括号是自动对象的清理点，手动调用析构会导致重复销毁。','Ticket inner(2); inner.~Ticket();','{ Ticket inner(2); }','inner(2)','inner(5)','+1 +5 -5 -1','先构造 1 和 5，离开内层时先归还 5，最后归还 1。');
syntaxStep(31,'C.31 C.21','静态成员 live 由同一个类的所有对象共享。每次成功构造加一，每次析构减一，赋值不改变对象数。若允许复制，编译器生成的复制构造不会执行默认构造里的加一，要单独处理。','~Point() {} // 漏减','~Point(){ --live; }','Point b;','Point b; Point c;','1 3 1','内层多创建两个对象，退出时各扣一次，外层只剩 a。');
syntaxStep(33,'C.60 F.47','在等号左边找类型名。Item b=a 创建新对象，b=a 则复用已有对象。赋值函数要返回仍然存活的目标引用，才能让连续赋值作用在正确的对象上。','Item& operator=(const Item&){ Item t; return t; }','Item& operator=(const Item&){ return *this; }','Item b=a;','Item b;','new new assign','两个默认构造之后才是赋值。示例的 Item 只记录事件，无数据成员需要复制。');
syntaxStep(120,'C.61 F.17','先确定改座位是否应影响原票。按值传入会调用复制构造，把 7 复制到独立对象；若要修改原票，应明确使用可写引用。别名的建立本身不复制。','void bumpCopy(TicketInfo t) // 想改原票却传值','void bumpCopy(TicketInfo& t)','bumpCopy(TicketInfo t)','bumpCopy(TicketInfo& t)','8 9 0','函数先把原座号改成 8，alias 再加一，没有调用复制构造。');
syntaxStep(34,'C.160 F.20','把加法与原地累加分开。a+b 应产生新点，两个分量分别相加，调用后仍能读到原坐标。若修改左操作数，连续使用 a 的表达式就会依赖前一次计算。','x += rhs.x; y += rhs.y; return *this;','return {x+rhs.x, y+rhs.y};','b{0,4}','b{3,4}','2 5 3','原点 a 的横坐标仍是 2，新点是 (2+3, -1+4)。');
syntaxStep(35,'C.128 C.145 C.127','把面积定义为基类的虚接口，用引用保留具体对象。派生实现写 override，编译器会检查 const 是否一致。通过基类指针销毁时还需要公开的虚析构函数。','int area() override; // 漏了 const','int area() const override { return w*h; }','w=2,h=3','w=4,h=3','12','引用仍指向 Box。运行时调用它的面积实现，宽乘高得到 12。');
syntaxStep(118,'R.1 E.6 C.81','把一个名额交给一个 Ticket 管理。构造扣减，析构归还，禁用复制以免一份名额被归还两次。提前 return 会跳过普通语句，但已构造的局部对象仍按逆序析构。','--slots; if (leaveEarly) return; ++slots;','Ticket outer(slots); if (leaveEarly) return;','visit(slots, true)','visit(slots, false)','0 1 2','两个名额先用完，正常离开内层后可见 1，退出函数后恢复到 2。');
syntaxStep(40,'R.23 F.26','工厂创建资源时就确定由谁释放。返回 unique_ptr 让调用者接收销毁责任，之后再显式移动给 q。复制会要求两个独占所有者，编译器会拒绝。','auto q=p;','auto q=move(p);','makeValue(7)','makeValue(12)','1 12','p 为空的判断为真，q 指向值为 12 的对象。');
syntaxStep(61,'ES.56 R.21','把转移拆成两个动作看。move(p) 只提供可移动的表达式，丢弃它不会改变 p。用它初始化 q 时，unique_ptr 的移动构造才会接手资源并清空 p。','(void)move(p); // 以为已转交','auto q=move(p);','auto q=move(p);','auto q=std::move(p); p=std::move(q);','1 1','第一次观察前没有接收者，第二次观察前资源已从 q 转回 p。');
syntaxStep(121,'C.20 C.64 C.66','先检查成员本身能否移动。Ticket 用 unique_ptr 保存票面，默认移动会交接这个成员，票面地址不变。手工从 get() 再构造一个所有者，会让同一地址被释放两次。','b.info.reset(a.info.get());','Ticket b(std::move(a));','Ticket b(std::move(a));','Ticket b(std::move(a)); a=std::move(b);','1 1 0 0','转回后 a 非空，b 为空，b 的指针不等于原地址，全程没有复制票面。');
syntaxStep(122,'R.4 ES.65','分别追踪 holder 绑定的持有人和 paper 绑定的票面。移动后 a 还活着，票面归 b；reset 销毁的是票面。引用不会自动变空，也不会延长被借用堆对象的寿命。','b.info.reset(); std::cout << paper.seat;','std::cout << paper.seat; b.info.reset();','Ticket a(7);','Ticket a(9);','0 9 0','两次检查的都是 a 的空成员。只在 b 仍持有票面时读取座号 9。');
syntaxStep(41,'R.20 R.22','复制 shared_ptr 时复制的是持有关系，两个指针共用控制块。若改为移动，控制块只从 a 转到 b。空指针可以查询 use_count，但不能解引用。','shared_ptr<int> b(a.get());','shared_ptr<int> b=a;','shared_ptr<int> b=a;','shared_ptr<int> b=move(a);','0 1','移动后 a 不关联控制块，b 是唯一持有人。直接用裸地址新建控制块会重复释放。');
syntaxStep(119,'R.21 R.24','先独占名额，确实需要共享时再把 p 移交给 a。观察者 watch 不延长寿命，lock 成功后得到的 b 才是强引用。要观察归还时刻，逐个释放真正的持有人。','auto raw=watch.lock().get(); // 临时强引用随即消失','auto b=watch.lock(); // 使用期间保留 b','a.reset();','/* 暂时保留 a */','1 2 0 0 0','释放 b 时 a 仍在，名额还未归还，观察者也未过期。最后 a 离开作用域才清理。');
syntaxStep(62,'R.21 R.22','需要两个调用者共同延长对象寿命时，先创建一个共享对象，再复制持有关系。即使两个 int 的数值相同，分别创建也会得到两个不同对象，改一个不会影响另一个。','auto b=make_shared<int>(*a); // 想共享却新建','auto b=a;','auto b=a;','auto b=make_shared<int>(*a);','1 0','b 独自持有新对象，两个仍在生存期内的 int 地址不同。');
syntaxStep(42,'R.24 R.20','观察者只需知道对象是否存在。weak_ptr 不增加强引用计数。若还要访问数据，用 lock 一次取得可检查的临时所有者，避免先检查再获取之间对象消失。','cout << *watch.lock(); // 可能为空','if (auto p=watch.lock()) cout << *p;','owner.reset();','auto keep=watch.lock(); owner.reset();','1 0','第一次计数发生在 lock 之前。后面 keep 仍持有对象，第二次 lock 也能成功，expired 为假。');
syntaxStep(63,'R.24 R.21','先画出边的方向：a 负责保留 b，b 只需找回 a。反向边若也持有，外部变量消失后环内仍各有强引用。把 back 改成弱边让析构能沿 next 继续。','shared_ptr<Node> back;','weak_ptr<Node> back;','cout << watch.expired();','cout << watch.use_count();','0','a.reset() 使第一个节点析构，它的 next 随后释放第二个节点，外部观察者看到强计数归零。');
syntaxStep(56,'R.1 R.3','get() 取出的地址只供临时访问，不能自行 delete。要提前结束对象寿命，让持有人 reset。此后不能再通过借来的地址访问对象。对空指针再次 reset 没有对象要销毁。','delete p.get();','p.reset();','p.reset(); p.reset();','p.reset(); p=make_unique<Item>();','destroy 0destroy','第一次重置销毁原对象，新对象让空判断输出 0，离开 main 时再销毁新对象。');

// 容器、迭代器与 Lambda
syntaxStep(43,'SL.con.2 SL.con.3','先区分存储空间和已经构造的元素。reserve(4) 保证至少能放四个元素，size 仍为零。写下标需要元素已经存在；追加一个元素会构造它并更新 size。','a.reserve(4); a[0]=7;','a.reserve(4); a.push_back(7);','a.push_back(7);','a.push_back(7); a.push_back(8);','0 2 1','两次追加都在预留空间内，大小变为 2，容量未改变。');
syntaxStep(123,'SL.con.2 ES.65','先保存下标，再请求容量。若请求超过当前 capacity，vector 更换存储，原元素引用全部失效。这里移动的是持有者，独立分配的票面仍由新位置的 unique_ptr 管理。','row.reserve(cap+1); use(old);','row.reserve(cap+1); use(row[j]);','inspect(3, 1, 1)','inspect(3, 0, 1)','0 VALID 2','请求等于当前容量，不重新分配。下标 1 的原引用仍有效，对应座号 2。');
syntaxStep(124,'ES.65 SL.con.3','插入前已留出一个空位。即使不扩容，插入点及之后的旧迭代器和引用仍失效。先比较 j 与 k，再用新下标定位原票。若发生扩容，插入点前的引用也失效。','row.insert(row.begin()+k, Ticket(101)); use(*old);','row.insert(row.begin()+k, Ticket(101));\nuse(row[j<k ? j : j+1]);','inspect(3, 1, 2)','inspect(3, 1, 0)','101 0 VALID 1','下标 0 在插入点前，位置不变，旧指针有效，票面地址也相同。');
syntaxStep(125,'ES.65 R.3','删除前记录需要追踪的座号。erase 会使删除点及后面的迭代器失效，它返回下一个有效位置或 end。若删除的正是所观察的票，票面已释放，裸指针不能再读。','auto next=row.erase(it); use(*next);','auto next=row.erase(it);\nif(next!=row.end()) use(*next);','inspect(3, 1, 2)','inspect(3, 2, 2)','END INVALID DEAD','删除末项没有后继，旧位置失效，观察的票面也同时销毁。');
syntaxStep(47,'ES.65 ES.71','遍历中要删除元素，就需要显式控制位置。erase 返回的迭代器正好指向待检查的后继。删除后直接用返回值继续，只有保留当前元素时才递增，连续偶数才不会漏掉。','a.erase(it); ++it;','it=a.erase(it);','a{2,4,7}','a{1,2,4,7}','1 7','保留 1 后推进，连续两次删除都在下标 1，最后保留 7。');
syntaxStep(59,'F.52 F.53','先判断闭包是否会离开当前作用域。按值捕获把 5 保存为闭包成员，mutable 允许修改这份副本。只在局部同步调用且需要改动外部 x 时，才改成引用捕获。','[x]() mutable { return x+=2; } // 想修改外部 x','[&x](){ return x+=2; }','[x]() mutable','[&x]()','7 7','引用捕获使 x 和闭包操作的变量相同。先打印调用结果，再读取外部 x，均为 7。');
syntaxStep(37,'F.54 F.53','成员函数里的 this 指向当前对象。捕获 this 会跟随对象的后续变化，若回调晚于对象销毁则会悬空。要保留创建时的数值，可以在 C++17 中复制整个对象。','[=]{ return value; } // 误以为复制了成员','[*this]{ return value; }','value=6;','value=9;','9 3','live 通过指针读到 9，snapshot 读取捕获当时复制的 3。');
syntaxStep(38,'SL.1 T.40','把重排交给 sort，只提供先后关系。比较器回答左值是否严格排在右值之前。同一个值和自身比较必须为假，写成大于等于会让两个 5 都要求排在对方前面。','return x>=y;','return x>y;','return x>y;','return x<y;','2 5 5','改成严格小于得到升序，两个相等元素都保留。');
syntaxStep(3,'SL.con.3 ES.71','顺序读入有序序列，只需要与最后保留的数比较。先检查容器是否为空，逻辑或在左侧为真时跳过右侧。反过来写会在第一次循环就访问不存在的末项。','kept.back()!=x || kept.empty()','kept.empty() || kept.back()!=x','{2, 2, 4, 4}','{2, 2, 3, 4}','2 3 4','第一个 2 直接保留，第二个被跳过，3 和 4 都不同于上一个保留值。');
syntaxStep(44,'SL.1 SL.con.3','先确定下一次要取谁。队列读取最早到达的元素，栈读取最后到达的元素，默认优先队列读取最大值，使用 greater<int> 的优先队列读取最小值。pop 只移除元素，需要值时应先检查非空并复制，再弹出。','fifo.pop(); cout << fifo.front(); // 想读原队首','if(!fifo.empty()){ cout << fifo.front(); fifo.pop(); }','{4,1,3}','{2,8,3}','2 8 3 3 8 2 8 3 2 2 3 8','每行三个数。队列按原顺序取出，栈按逆序取出，大顶堆从大到小取出，小顶堆从小到大取出。');
syntaxStep(46,'ES.71 F.16','词频统计分两步。写入时利用 map 下标把新计数初始化为零，再递增。输出时只读每个键值对，用 const 引用避免复制字符串，也防止意外改写计数。','for(auto entry:count) ++entry.second; // 只改副本','for(auto& entry:count) ++entry.second; // 需要改原值时','"pear","apple","pear"','"pear","apple","apple"','apple 2 pear 1','apple 累计两次，pear 一次。默认 map 按键排序，先输出 apple。');
syntaxStep(64,'Con.1 SL.1','先确定查询是否允许改表。只查存在性时用 find，与 end 比较即可；用下标会在缺失时插入零值。给只读视图加 const，还能让编译器阻止意外插入。','if(counts[7]) { /* 已存在？ */ }','if(counts.find(7)!=counts.end()) { /* 已存在 */ }','(void)counts[7];','(void)counts.find(7);','0 0','两次查找都没有插入，表始终为空。');

// Each interval begins at a rule ID in guide-data.js. A lesson's highlighted
// rules take priority over the default chapter placement.
const lessonNotes=new Map();
const placement=[
  {'F.46':0,'ES.1':44},
  {'ES.5':0,'ES.64':30,'Con.1':64,'Con.2':30,'Enum.1':32},
  {'ES.40':0,'ES.44':58,'ES.45':32,'ES.48':60,'ES.100':36,'ES.107':43,'ES.70':3,'ES.72':47,'ES.77':0},
  {'F.1':58,'F.15':39,'F.20':34,'F.51':32,'F.48':121},
  {'F.7':39,'F.24':43,'F.42':122,'ES.42':123,'ES.47':40,'ES.62':120,'SL.str.1':46},
  {'I.1':58,'I.5':39,'I.10':118,'I.11':40,'I.13':43,'I.23':32,'I.25':35},
  {'T.1':36,'T.40':38,'T.42':67},
  {'C.1':30,'C.7':57,'C.40':30,'C.50':40,'C.30':117,'C.31':31,'C.32':118,'C.35':35,'C.36':118},
  {'C.20':33,'C.61':120,'C.62':33,'C.63':121,'C.67':35,'C.80':33,'F.18':60,'ES.56':61,'F.47':33,'C.83':39,'C.86':34,'C.90':120},
  {'R.1':118,'R.2':122,'R.5':117,'R.10':40,'ES.60':56,'R.20':40,'R.21':62,'R.22':41,'R.23':40,'R.24':63,'R.30':119,'R.32':61,'R.34':41,'R.37':122,'F.26':40,'F.27':62,'C.149':40,'C.151':41},
  {'C.120':35,'C.133':57,'C.135':35,'C.160':34,'C.162':32,'C.164':34,'C.180':30},
  {'E.1':118,'E.4':30,'E.6':118,'E.16':117,'E.17':118,'SL.C.1':43},
  {'SL.con.1':43,'SL.con.4':120,'C.100':64,'C.101':120,'C.102':123,'F.11':59,'F.54':37,'C.170':38},
  {'T.20':36,'F.19':60,'T.60':67,'T.100':36,'T.120':67},
  {'CP.1':48,'CP.2':127,'CP.20':127,'CP.21':130,'CP.23':126,'CP.24':68,'CP.25':126,'CP.31':131,'CP.40':51,'CP.42':128,'CP.43':127,'CP.60':53,'SL.chrono':135,'CP.mess':131},
  {'CP.51':53,'CP.100':129,'CP.200':51},
  {'Per.1':38,'Per.10':43,'Per.14':123,'CP.vec':38},
  {'SF.1':112,'I.22':30,'I.26':112,'CPL.1':113,'A.1':137,'ES.30':36},
  {'NL.1':0,'NL.10':58,'NL.17':30,'In.0':137},
  {'GSL.ptr':39,'Type.1':60,'Bounds.1':43,'Lifetime.1':122,'Type.1 · 1':60,'GSL.view':122,'GSL.owner':40,'GSL.assert':58,'GSL.util':118,'GSL.concept':36},
  {'FAQ.1':137},
  {'讨论 1':30,'讨论 3':35,'讨论 5':121,'讨论 6':39,'讨论 7':118,'讨论 9':122,'讨论 11':36,'讨论 12':123,'讨论 13':33,'讨论 14':43,'工具 1':112,'特殊成员':33},
  {'讨论稿 1':57,'讨论稿 2':112,'讨论稿 7':32,'讨论稿 8':30,'讨论稿 10':39,'讨论稿 12':0,'讨论稿 13':43,'讨论稿 14':35,'讨论稿 15':122,'讨论稿 16':58,'讨论稿 17':35,'讨论稿 19':59,'讨论稿 21':122,'讨论稿 22':124,'讨论稿 23':35,'讨论稿 25':127,'讨论稿 27':130,'讨论稿 28':126,'讨论稿 29':130,'讨论稿 30':128,'讨论稿 31':30,'讨论稿 32':41,'讨论稿 34':0},
  {'ABI':112}
];
const termsByLesson={
  0:'code constant declaration definition initialize input integer literal output overflow program programming programming_language rounding truncation type uninitialized value variable word bit byte floating-point_number global_variable infinite_loop loop',
  58:'argument function overload parameter post-condition pre-condition specification unit interface API assertion',
  30:'class concrete_type constructor encapsulation information_hiding invariant object object-oriented_programming operation state',
  35:'abstract_class base_class derived_class hiding override pure_virtual_function RTTI subtype supertype virtual_function',
  36:'concept generic_programming requirement template regular semiregular customization_point',
  39:'alias reference',117:'destructor lifetime scope',120:'copy value_type',121:'move move-only_type',
  40:'address owner pointer handle',118:'error RAII resource',43:'array container STL sequence library',47:'iteration iterator range',
  38:'algorithm complexity cost',46:'string regular_expression',59:'mutable',137:'abstraction approximation bug correctness debugging design feature_creep ideal implementation paradigm pseudo_code software style system testing trade-off use_case'
};
const termOwners=new Map(Object.entries(termsByLesson).flatMap(([id,list])=>list.split(' ').map(term=>[term.replaceAll('_',' '),Number(id)])));
guideUnits.forEach((unit,i)=>{
  let owner;
  for(const item of unit.items){
    const ref=item[0];
    owner=Object.hasOwn(placement[i],ref)?placement[i][ref]:owner;
    const focus=[...syntaxSteps].filter(([,s])=>s.refs.includes(ref)).map(([id])=>id);
    for(const id of focus.length?focus:[i===23?termOwners.get(ref)??owner:owner]){
      if(!lessonNotes.has(id))lessonNotes.set(id,[]);
      lessonNotes.get(id).push(item);
    }
  }
});

// One guiding question for the existing prediction animation in each lesson.
const syntaxTopics={
  0:['一次扫描找出第二大不同值','读到一个新的最大值时，应先修改 first 还是 second？'],
  58:['声明、定义与重载','参数相同，只改返回类型，编译器能区分两次调用吗？'],
  39:['按值传递与可写引用','交换发生在函数内部，外面的 x 和 y 为什么也变了？'],
  32:['按实参类型选择重载','把 2 写成 2.0，数值一样，调用的函数还一样吗？'],
  60:['区分左值和将亡值','同一个 r，写出名字和写 move(r) 分别匹配哪个重载？'],
  36:['将重复比较提取成函数模板','两个实参要共同决定 T。哪一次调用会推导失败？'],
  67:['模板推导与显式类型','把类型显式定为 double，哪个参数要先转换？'],
  30:['用构造函数初始化成员','构造第二个点时，第一个点的两个坐标会改变吗？'],
  57:['控制成员访问权限','成员的访问级别不变，为什么从派生类切到 main 就读不到了？'],
  117:['用作用域控制对象寿命','每遇到一个右花括号，哪张票先归还？'],
  31:['用静态成员追踪存活对象','内层对象析构以后，共享计数是否会归零？'],
  33:['区分复制构造与赋值','执行等号时，左边的对象已经存在了吗？'],
  120:['区分副本与别名','修改副本和修改 alias，哪一步会改变原座号？'],
  34:['让运算符保持常规含义','计算新坐标时，两个原始点还保留哪些值？'],
  35:['用基类引用调用虚函数','引用的类型和实际对象不同，谁决定面积公式？'],
  118:['用 RAII 处理提前返回','提前返回时跳过了普通语句，哪两个析构函数仍会运行？'],
  40:['用 unique_ptr 返回独占资源','独占指针交接后，哪个变量为空，谁负责最终释放？'],
  61:['从 std::move 到移动构造','只写 move(p) 和用它构造 q，哪一步才会清空 p？'],
  121:['移动资源并检查源对象','持有人换了，原票面地址和复制次数会变吗？'],
  122:['识别悬空引用','持有人与票面有各自的寿命，reset 让哪一个引用失效？'],
  41:['复制与移动 shared_ptr','创建第二个持有人后，原指针和强计数分别怎样改变？'],
  119:['从独占到共享再到观察','watch.lock() 成功以后，释放 a 是否立即归还名额？'],
  62:['判断是否共享同一对象','两个变量中保存的地址相同吗？有几个强持有人？'],
  42:['用 weak_ptr 观察资源','只留下观察者时，对象能否继续存活？'],
  63:['用弱引用拆开所有权环','外部变量消失后，哪一条边会阻止强引用计数归零？'],
  56:['主动释放与重复重置','第二次 reset 还会调用一次析构函数吗？'],
  43:['区分 vector 大小与容量','预留空间后，第一次追加前有几个可访问的元素？'],
  123:['扩容后的引用与指针','重新分配存储之后，旧引用和票面指针还能用哪一个？'],
  124:['插入与迭代器失效','预留空间足够时，从哪个位置开始要重新定位？'],
  125:['删除与对象销毁','erase 的返回值指向哪里，哪张票的票面消失了？'],
  47:['边遍历边删除','一次删除后，新移到当前位置的偶数会被跳过吗？'],
  59:['按值捕获与引用捕获','闭包把 5 加到 7 时，外面的 x 会不会跟着变？'],
  37:['捕获 this 与复制对象','对象更新后，哪个闭包仍能读到旧值 3？'],
  38:['为 sort 编写比较器','切换排序方向时，重复的 5 会保留几个？'],
  3:['范围遍历与短路求值','结果为空时会读取末项吗？遇到第二个 2 怎么处理？'],
  44:['按取出顺序选择容器','相同元素依次放入三种容器，各自先取出哪个？'],
  46:['用 map 计数并按键遍历','第二次读到 pear 时，会增加一个键还是更新已有的值？'],
  64:['区分查询与隐式插入','查找不存在的键 7，哪一步会改变 map 的大小？']
};

if(typeof chapters!=='undefined'){
  const editReason={
    3:'输入为零，p 为空，条件不成立，数组首项保持零。',
    4:'首项改成零，字符串 C++ 的长度仍为 3。',
    8:'零是偶数，普通车不收附加费。',
    9:'余额恰好够支付 2，成功扣款后余额为零。',
    14:'零触发 reset，最后一份强引用消失，lock 失败后输出 -1。',
    16:'偶数没有安装回调，直接返回原值 2。',
    18:'零表示票号缺失，走默认分支输出 -1。',
    25:'输入与基准相等，两个比较结果都为假。',
    28:'零个任务没有占用许可，也没有等待者。',
    31:'第 0 行第 1 列的偏移为 1，对应元素为 4。',
    32:'步长 1 已经等于 x，外层循环一次也不执行。',
    33:'第一次调用就到达递归终点，直接返回 0。',
    34:'2026 中只有第二个字符是 0。',
    35:'耗时 1 小于 4，编号 2 排在前面。',
    36:'删除刚加入的 1 后，链表只剩 0 和 3。',
    37:'三个键都是 2，去重后它的频次仍是 3。',
    38:'排序后是 1、1、3、3，从开头能数到两个 1。',
    39:'翻倍后得到 0、2、4，相加得到 6。',
    40:'两个 5 都被擦除，只剩两个 2。',
    41:'路径 tickets/0.csv 的主名是字符 0，减去字符 0 得到整数 0。',
    42:'9 超出最大值，两个边界都在尾后，距离为 0。',
    43:'最小两项是 0 和 2，相加得到 2。',
    44:'归并得到 1、2、3，交集为空，保留全部三项。',
    45:'跳过首项 9，剩下 0 和 3，和为 3。',
    46:'三个平方分别为 0、1、4，合并得到 5。',
    47:'购买 0 张票，金额为 0。',
    48:'新增的 4 等于父节点，无需上浮，堆顶仍为 6。',
    49:'原子加一返回旧值 0，随后读到 1，两者之和为 1。',
    50:'9 表示待支付，optional 为空，进入输出 0 的分支。'
  };
  for(const c of chapters){
    const [first,edit]=c.tests;
    syntaxTopics[c.id]=[c.title,'样例输入为「'+(first[0]||'空行')+'」。哪一步会改变最后的输出？'];
    const refs=c.refs.split(' ');
    const notes=refs.map(ref=>guideUnits.flatMap(u=>u.items).find(item=>item[0]===ref));
    lessonNotes.set(c.id,notes);
    if(c.edit){
      const {from,to,output,why}=c.edit;
      syntaxStep(c.id,c.refs,c.concept,c.bad,c.good,from,to,output,why);
      continue;
    }
    syntaxStep(c.id,c.refs,c.concept,c.bad,c.good,'int x = '+first[0]+';','int x = '+edit[0]+';',edit[1],c.editWhy??editReason[c.n]??c.why+'。');
  }
}
