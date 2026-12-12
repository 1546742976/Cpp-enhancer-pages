// Stable IDs 138–168. Quiz and review pages load only the chapter metadata.
const chapters=[];
function chapter(n,title,follow,refs,concept,bad,good,headers,definitions,body,task,cases,trace,q1,q2,exam){
  const id=137+n,number=String(n).padStart(2,'0');
  const tests=cases.split(';').map(pair=>pair.split('|'));
  const [start,out]=tests[0];
  const [step,middle,why]=trace.split('|');
  const rows=[q1,q2,exam].map(line=>line.split('|'));
  const lesson={id,n,title:number+' · '+title,follow,refs,concept,bad,good,tests,step,middle,why,rows};
  chapters.push(lesson);
  if(typeof problems==='undefined')return;
  if(problems.length!==id)throw Error('Unexpected lesson ID '+id);
  const program=input=>['iostream',...headers.split(' ').filter(Boolean)].map(h=>'#include <'+h+'>').join('\n')+
    '\n'+definitions+'\nint main() {\n    '+input+'\n    // '+step+'\n    '+body.replaceAll('\n','\n    ')+'\n}\n';
  const sample='int x = '+start+';';
  const hint=task+' '+step+'。';
  const walkthrough=['从 x = '+start+' 开始。',step+'，得到 '+middle+'。',why+'，输出 '+out+'。'];
  problems.push([title,'输入一个整数 x（0 ≤ x ≤ 9）。'+task+' 输出一个整数。',...cases.split(';')]);
  lessons.push([concept,walkthrough.join('')]);
  demos.push({code:program(sample),expected:out,reason:rows[0][4],pitfall:rows[1][4],guide:step,hint});
  solutions.push({code:program('int x{};\n    if (!(std::cin >> x)) return 0; // 输入无效就退出'),trace:walkthrough,
    method:step+'。'+why+'。',time:'O(1)，输入是一位数，操作次数有固定上限。',space:'O(1)，只保存有限个值。'});
}
chapter(1,'基本类型、const、constexpr、表达式与控制流',[0],'F.46 ES.20 ES.25',
'int 表示整数，double 保留小数，bool 保存真假，char 可存一个字符。先把编译期已知的次数写成 constexpr，再用 const 固定本次输入。for 每轮更新计数器，if 决定是否加分。整数相除会截断小数部分。','constexpr int base=x; // x 在运行期读取','const int base=x;','','',
'constexpr int rounds=3;\nconst int base=x;\nint score=base;\nfor(int i=0;i<rounds;++i) if(i%2==0) ++score;\nstd::cout << score;',
'初始分数 x，依次检查轮次 0、1、2，每逢偶数轮加 1。','4|6;0|2;9|11','第 0 轮加一，第 1 轮跳过|5|第 2 轮再加一',
'运行期读入的值要锁定，选什么？|const int|constexpr int|void|const 可用运行期表达式初始化，之后不再赋值。','5 / 2 的结果？|2|2.5|3|两个操作数都是 int，除法向零截断。','循环 i 从 0 到小于 4，i%2 为真的次数？|2|3|4|只有 1 和 3 余数非零。');
chapter(2,'函数重载、默认参数、inline 与 noexcept',[58,32],'F.5 F.6 F.51',
'先声明函数名、参数和返回类型，再定义计算。重载由参数区分，缺省实参从调用处可见的声明补齐。inline 允许符合规则的相同定义出现在多个翻译单元，不能强制展开调用。noexcept 承诺异常不会逃出函数。','int add(int a=1,int b);','int add(int a,int b=1);','',
'inline int add(int a,int b=1) noexcept { return a+b; }','const int first=add(x);\nstd::cout << add(first,2);','先调用默认加一，再显式加二。','3|6;0|3;7|10','省略第二个实参，先加一|4|显式的 2 取代默认值',
'inline 保证什么？|可在多个翻译单元提供相同的合规定义|调用一定展开|只调用一次|是否展开由优化器决定。','异常逃出 noexcept 函数会怎样？|调用 terminate|自动返回 0|忽略异常|noexcept 不能当成异常处理器。','add(4,0) 的结果？|4|5|0|显式提供的 0 不会换成默认值。');
chapter(3,'引用、指针、nullptr 与数组',[39],'F.17 ES.65',
'数组下标从 0 开始。引用初始化后始终指向原对象；指针可重新赋值，也可以用 nullptr 表示无目标。先检查指针，再通过 *p 写入。数组作为普通函数参数会退化为指针，长度要另外传递。','int* p=nullptr; *p=1;','if(p) ++*p;','','',
'int a[2]={x,0};\nint& first=a[0];\nint* p=first ? &first : nullptr;\nif(p) ++*p;\nstd::cout << a[0];','当 x 为零时保持零，其余情况经指针给数组首项加一。','5|6;0|0;1|2','让 first 绑定数组首项，非零时让 p 指向它|a[0]=5|通过 p 改动同一个元素',
'长度为 2 的数组末项下标？|1|2|0|下标是从首项算起的偏移量。','p 等于 nullptr 能否读取 *p？|不能|得到 0|得到空串|空指针不指向有效对象。','int a=2,b=4; int& r=a; r=b; 此时 a？|4|2|未定义|给引用赋值会写入它绑定的对象。');
chapter(4,'std::string、std::vector 与范围 for',[43,3,47,44],'ES.71 SL.con.2',
'string 管理字符序列，vector 管理连续元素。先创建空容器，用 push_back 增加实际元素，再用范围 for 逐个访问。按值循环得到副本，按引用才能原地修改；不要在循环里让正在遍历的 vector 扩容。','for(int v:values) ++v;','for(int& v:values) ++v;','string vector','',
'std::string tag="C++";\nstd::vector<int> values;\nvalues.push_back(x);\nvalues.push_back(int(tag.size()));\nint sum=0;\nfor(int v:values) sum+=v;\nstd::cout << sum;','存入 x 和字符串 C++ 的长度，遍历求和。','2|5;0|3;9|12','将 x 与三个字符的长度加入容器|2 3|依次累加两项',
'向空 vector 追加一项后 size 是多少？|1|0|由容量决定|size 只统计实际元素。','哪种循环变量能修改原整数元素？|int& v|int v|const int& v|按值写入只修改局部副本。','string s="abc"; s.size() 是多少？|3|4|2|末尾的空字符不计入长度。');
chapter(5,'类、构造与析构、初始化列表、this 和访问控制',[30,57,117,31,33,120],'C.41 C.49',
'用 private 隐藏余额，public 只公开允许的操作。构造函数冒号后的列表直接初始化成员，实际顺序由声明顺序决定。this 指向当前实例，可消除同名遮蔽。局部实例离开作用域时调用析构函数。','void set(int v){ v=v; }','void set(int v){ this->v=v; }','',
'class Card {\n    int v;\npublic:\n    explicit Card(int n):v(n) {}\n    void set(int v){ this->v=v; }\n    int get() const { return v; }\n    ~Card() {} // 离开作用域时调用\n};','Card c(x);\nc.set(c.get()+2);\nstd::cout << c.get();','用 x 构造 Card，再把余额提高 2，输出新余额。','3|5;0|2;8|10','构造时直接初始化成员 v|v=3|set 通过 this 写入新余额',
'谁决定成员初始化先后？|声明顺序|冒号后书写顺序|名称长度|初始化列表的书写顺序不改变实际顺序。','同名形参下 v=v 改了谁？|形参自身|类成员|所有对象|形参遮蔽了成员，可写 this->v。','未显式标注时 class 的成员默认访问级别？|private|public|protected|class 默认私有，struct 默认公开。');
chapter(6,'继承与多态：virtual、override、final',[35],'C.128 C.145',
'基类用 virtual 声明可替换的行为。通过基类引用调用时由真实对象决定实现。派生函数写 override 可检查签名，函数标 final 禁止进一步覆盖，类标 final 禁止继续派生。','int cost(int x) override; // 缺少 const','int cost(int x) const override;','',
'struct Fare { virtual int cost(int x) const=0; virtual ~Fare()=default; };\nstruct Express final: Fare {\n    int cost(int x) const override { return x*2; }\n};','Express e;\nconst Fare& f=e;\nstd::cout << f.cost(x);','通过 Fare 引用调用快车计费规则，每站 2 元，输出 x 站票价。','3|6;0|0;9|18','将基类引用绑定到快车对象|Express|虚调用执行双倍计费',
'override 检查什么？|确实覆盖基类虚函数|一定更快|必须私有|签名不匹配会在编译时暴露。','能从 final 类继续继承吗？|不能|可以|必须私有继承|类上的 final 直接禁止派生。','用基类指针多态删除对象通常需要什么？|公开虚析构|静态析构|友元构造|虚析构确保派生部分得到清理。');
chapter(7,'运算符重载基础',[34],'C.160 C.161',
'先约定符号含义。相加应产生一个新值，让左、右操作数保持不变。对称二元操作可以写成非成员函数。重载不能改变优先级或操作数数量。','Score& operator+(Score a,Score b){ Score r; return r; }','Score operator+(Score a,Score b);','',
'struct Score { int value; };\nScore operator+(Score a,Score b){\n    Score sum; sum.value=a.value+b.value; return sum;\n}','Score a,b; a.value=x; b.value=4;\nScore result=a+b;\nstd::cout << result.value;','两份分数分别为 x 和 4，输出相加后新分数的值。','2|6;0|4;9|13','构造两个操作数|2 4|按值返回相加结果',
'哪个操作通常不应修改左侧？|a+b|a+=b|++a|加法用新值表达结果。','返回局部临时结果应选择？|按值|局部引用|局部地址|局部对象离开函数后寿命结束。','重载加号能否改变优先级？|不能|可以|仅成员函数可以|表达式按原有语法解析。');
chapter(8,'命名空间、using 别名与 enum class',[],'Enum.3 SF.20',
'命名空间组织相关声明，使用 :: 定位名字。using 给已有类型取短名，不产生新的类型。enum class 把枚举值限制在类型作用域，避免不同状态名冲突和意外整数运算。','Mode m=1;','Mode m=Mode::fast;','',
'namespace rail {\n    using Price=int;\n    enum class Mode { normal,fast };\n}','rail::Price base=x;\nrail::Mode m=x%2 ? rail::Mode::fast : rail::Mode::normal;\nstd::cout << base+(m==rail::Mode::fast ? 2 : 0);','奇数选快车加 2，偶数选普通车，输出最终票价。','3|5;0|0;4|4','用奇偶性选择枚举值|fast|快车在原价上加二',
'using Price=int 是否创建独立类型？|否|是|只在类内是|别名与原类型相同。','如何访问作用域枚举的 fast？|Mode::fast|Mode.fast|直接写 1|枚举名是作用域，不能用整数隐式替代。','两个命名空间中存在同名函数如何明确选择？|写限定名|更改缩进|增加注释|限定名指定查找范围。');
chapter(9,'try、catch、throw 与异常安全',[118],'E.6 R.1',
'先计算临时结果，全部成功后再提交状态。throw 使控制流转到匹配的 catch，栈展开时已构造的局部对象会自动清理。基本保证要求状态有效且无泄漏；强保证要求失败后可观察状态不变。按 const 引用捕获标准异常。','--balance; if(balance<0) throw 1;','if(balance<1) throw 1; --balance;','','',
'int balance=x;\n// 网页用条件分支表示校验失败，本地版实际抛出异常\nif(balance>=2) balance-=2;\nstd::cout << balance;','尝试扣 2，余额不足时保持原状。输出最后余额。','1|1;2|0;7|5','先检查能否扣除 2|不足|失败时不提交修改',
'throw 后谁接管控制流？|匹配的 catch|下一条普通语句|构造函数|处理器按匹配规则接收异常。','强异常保证要求失败后怎样？|原状态不变|只要无泄漏|清空状态|先修改再抛出可能破坏强保证。','栈展开时局部 RAII 对象如何清理？|自动析构|全部泄漏|调用复制构造|已完成构造的自动对象按逆序销毁。');
chapter(10,'auto、decltype 与类型推导',[],'ES.11 F.17',
'auto 按初始化表达式推导，按值通常去掉顶层 const 和引用。auto& 保留绑定。decltype(x) 对未加括号的变量名取得声明类型，decltype((x)) 则按表达式类别判断，普通变量是左值，得到引用。','auto copy=x; ++copy; // 无法修改 x','auto& alias=x; ++alias;','','',
'auto copy=x;\ndecltype((x)) alias=x;\n++alias;\nstd::cout << x+copy;','保存 x 的副本，再通过别名将 x 加一，输出新值与副本之和。','3|7;0|1;9|19','复制原值，再通过引用加一|4 3|副本不变，累加新旧值',
'int x; decltype((x)) 是？|int&|int|int&&|带括号的左值表达式推导为左值引用。','const int n=1; auto a=n; a 的类型？|int|const int|int&|按值推导去掉顶层 const。','要通过新名字修改 x 应选？|auto&|auto|const auto&|可写引用绑定原变量。');
chapter(11,'统一初始化 {} 与 std::initializer_list',[],'ES.23 ES.46',
'花括号可用于标量、聚合和容器初始化，并拒绝窄化。类有可用的 initializer_list 构造时，列表初始化优先尝试它。vector<int>(3,7) 表示三个 7，vector<int>{3,7} 只有两个值。','int n{2.5};','double n{2.5};','initializer_list','',
'std::initializer_list<int> values{x,2,3};\nint sum{};\nfor(int n:values) sum+=n;\nstd::cout << sum;','把 x、2、3 放入初始化列表并输出总和。','1|6;0|5;8|13','从零开始加入前两项|3|再加末项 3',
'int n{} 的初值？|0|随机|1|空列表初始化整数得到零。','vector<int>{3,7} 有几项？|2|3|7|优先匹配列表构造。','int n{3.5} 会怎样？|编译失败|自动舍入|截断为 3|列表初始化拒绝此窄化。');
chapter(12,'= default、= delete 与成员默认初始化',[],'C.48 C.81',
'把常用初值放在成员声明处。构造函数显式初始化该成员时会覆盖默认值。= default 请求生成默认实现，= delete 禁止调用。删除拷贝构造后，若还需要无参构造应显式声明。','Counter(const Counter&) {} // 错误地允许复制','Counter(const Counter&)=delete;','',
'struct Counter {\n    int value=2;\n    Counter()=default;\n    Counter(const Counter&)=delete;\n};','Counter c;\nc.value+=x;\nstd::cout << c.value;','计数器成员初值为 2，累计 x，输出计数。','4|6;0|2;2|4','默认构造读取成员初值|2|累加输入',
'禁用复制构造用什么？|=delete|=default|inline|删除函数仍参与重载决议，选中后报错。','成员默认值与构造列表冲突谁优先？|构造列表|成员默认值|相加|显式初始化取代默认值。','默认构造显式请求编译器实现用？|=default|=delete|final|默认实现仍须满足成员构造条件。');
chapter(13,'右值引用、移动构造与移动赋值',[60,61,121,122],'C.64 ES.56',
'右值引用用 &&。std::move 改变表达式类别，具体转移由接收方完成。新建目标调用移动构造，已有目标调用移动赋值，后者还要处理旧资源与自移动。移动后的值由类型约定。','Box b=a; // 需要复制','Box b=std::move(a);','utility',
'struct Box {\n    int n;\n    explicit Box(int v):n(v){}\n    Box(Box&& b) noexcept:n(std::exchange(b.n,0)) {}\n    Box& operator=(Box&& b) noexcept {\n        if(this!=&b) n=std::exchange(b.n,0);\n        return *this;\n    }\n};','Box a(x); Box b(std::move(a));\nBox c(9); c=std::move(b);\nstd::cout << c.n*10+b.n;','Box 转移后源值归零。从 a 移动构造 b，再移动赋值给 c，输出 10 倍 c 加 b。','4|40;0|0;9|90','先把 a 的值交给新对象 b|b=4|赋值后 c 为 4，b 为 0',
'std::move 本身做什么？|转换值类别|立即释放|分配新对象|是否移动取决于接收方。','c 已存在时 c=std::move(b) 调用？|移动赋值|移动构造|析构|赋值需要处理已有状态。','所有类型移动后都归零吗？|不一定|一定|一定销毁|这里清零由 exchange 明确实现。');
chapter(14,'unique_ptr、shared_ptr 与 weak_ptr',[40,41,119,62,42,63,56,123,124,125],'R.21 R.24',
'先确认销毁责任。独占优先 unique_ptr，有共同寿命需求时才转成 shared_ptr。weak_ptr 只观察，使用前调用 lock 取得临时强引用。最后一份强引用消失时销毁对象。','*watch.lock(); // 可能为空','if(auto p=watch.lock()) use(*p);','memory utility','',
'auto p=std::make_unique<int>(x);\nstd::shared_ptr<int> owner(std::move(p));\nstd::weak_ptr<int> watch=owner;\nif(!x) owner.reset();\nauto hold=watch.lock();\nstd::cout << (hold ? *hold : -1);','持有值 x。若 x 为 0 先释放所有者，再尝试锁定观察者。成功输出值，否则输出 -1。','3|3;0|-1;8|8','由独占转为共享，建立弱观察|强计数1|非零时 lock 成功，读取票面',
'weak_ptr 增加强计数吗？|不增加|增加一|减少一|弱观察不负责维持对象寿命。','lock 失败返回什么？|空 shared_ptr|裸引用|整数 0|访问前检查返回值。','unique_ptr 如何交接？|移动|复制|重复托管裸地址|独占资源不可复制所有权。');
chapter(15,'Lambda 捕获、mutable 与泛型 Lambda',[59,37,38],'F.52 F.53',
'[] 声明闭包所保存的环境。[x] 复制，[&x] 借用。mutable 允许修改按值捕获的内部副本。参数写 auto 时调用运算符是模板，可接受不同类型。','[x]{ return ++x; }','[x]() mutable { return ++x; }','','',
'auto add=[x](auto n) mutable { return x+=n; };\nadd(2);\nstd::cout << add(3);','用可变闭包保存 x，连续加 2 和 3，输出第二次返回值。','1|6;0|5;9|14','第一次调用改变闭包内部副本|3|第二次使用上次保存的值',
'参数 auto 形成什么？|泛型 Lambda|函数指针数组|全局变量|同一闭包可按不同实参类型实例化。','mutable 改动谁？|捕获的副本|总是原件|禁止写入|按值捕获独立存储。','[&x] 返回后能否忽略 x 的寿命？|不能|总能|只看类型|引用捕获不会延长寿命。');
chapter(16,'std::function 与可调用对象',[],'F.50 T.40',
'用 std::function<int(int)> 统一保存接收一个 int 并返回 int 的可调用对象。它擦除具体类型，便于运行时切换策略。目标需要可复制；空包装器先判断再调用。','std::function<int(int)> f; f(x);','if(f) f(x);','functional','',
'std::function<int(int)> f;\nif(x%2) f=[](int n){ return n*2; };\nstd::cout << (f ? f(x) : x);','奇数安装翻倍回调，偶数不安装。输出回调结果或原值。','3|6;2|2;0|0','奇数安装回调|已绑定|调用后翻倍',
'int(int) 表示什么？|接收整数返回整数|接收两个整数|无返回值|括号内描述参数。','调用空包装器按标准会怎样？|抛出 bad_function_call|返回零|跳过调用|先判断是否有目标。','能否先后保存两种签名兼容的可复制闭包？|可以|不可以|必须同一闭包类型|类型擦除隐藏具体目标类型。');
chapter(17,'结构化绑定 auto [a, b]',[46,64],'F.21 ES.11',
'将数组、元组或可分解的类拆成有意义的名字。auto [a,b] 先保存一份值，auto& [a,b] 绑定原对象，const auto& 避免复制且只读。名字的顺序跟随被分解对象。','auto [a,b]=p; ++a; // 不会改 p','auto& [a,b]=p; ++a;','utility','',
'std::pair<int,int> p{x,2};\nauto& [a,b]=p;\na+=b;\nstd::cout << p.first;','构造数对 (x,2)，通过引用绑定把第二项加到第一项，输出原数对第一项。','5|7;0|2;9|11','引用绑定数对的两个成员|5 2|更新 a 同时修改 p.first',
'auto [a,b]=p 中通常保存什么？|副本|指向 p 的裸指针|函数|按值分解会创建隐藏对象。','只读且避免复制用什么？|const auto&|auto|int|引用可避免复制原数对。','两项 pair 可以绑定三个名字吗？|不能|可以|第三项为零|C++17 的绑定数量必须匹配。');
chapter(18,'optional、variant、any 与 string_view',[],'SL.str.2 ES.65',
'可能没有值用 optional；候选类型固定用 variant 并用 get_if 检查；运行期装入任意可复制类型用 any，指针形式 any_cast 失败返回空。string_view 只借用字符，不能比底层存储活得久，也不保证末尾有零。','std::string_view s=std::string("ok");','std::string_view s="ok";','optional variant any string_view','',
'std::optional<int> ticket;\nif(x) ticket=x;\nstd::variant<int,bool> v=ticket.value_or(-1);\nstd::any box=*std::get_if<int>(&v);\nstd::string_view label="OK";\nauto ptr=std::any_cast<int>(&box);\nstd::cout << (ptr && *ptr>=0 ? *ptr+int(label.size()) : -1);','零表示无票，输出 -1；有票时输出票号加标签 OK 的长度。','4|6;0|-1;1|3','有票时保留整数票号|4|加两个字符的长度',
'哪种类型明确表达可缺失的 int？|optional<int>|string_view|int&|value_or 为缺失情况提供替代值。','临时 string 销毁后指向它的 view 怎样？|悬空|拥有副本|自动延寿|视图不持有字符。','有限候选类型并需要检查当前分支，选什么？|variant|any|void*|variant 在类型中列出候选集合。');
chapter(19,'函数模板、类模板与模板参数推导',[36,67],'T.1 T.41',
'在声明前写 template<class T>。函数模板由实参推导 T，类模板用 T 定义成员。C++17 起，可利用构造函数推导类模板参数。推导时多个位置给出的 T 需要一致。','sum(1,2.5);','sum<double>(1,2.5);','',
'template<class T> struct Box { T v; explicit Box(T n):v(n){} };\ntemplate<class T> T sum(T a,T b){ return a+b; }','Box b(x);\nstd::cout << sum(b.v,b.v);','用 Box 保存 x，再用同类型模板求两个 x 的和。','4|8;0|0;7|14','由构造实参推导类型|Box<int>|同类型相加',
'Box b(3) 中 T 是？|int|double|void|整数实参决定 T。','同一 T 同时推导 int 与 double？|冲突|自动取 double|自动取 int|推导不自动找共同类型。','显式选择浮点模板如何写？|sum<double>(1,2)|sum.double(1,2)|sum[double](1,2)|尖括号指定模板实参。');
chapter(20,'可变参数模板与完美转发 T&&、std::forward',[],'F.19 T.100',
'模板参数包接收不定数量的类型，函数参数包接收对应实参。推导语境中的 T&& 可以绑定左值或右值。形参一旦有名字就是左值表达式，使用 std::forward<T> 恢复调用者原来的值类别。','return f(args...); // 丢失右值类别','return f(std::forward<T>(args)...);','utility',
'int pick(int& n){return n;}\nint pick(int&& n){return n+1;}\ntemplate<class... T> int pass(T&&... args){\n    return pick(std::forward<T>(args)...);\n}','int a=pass(x);\nstd::cout << a+pass(x+0);','左值原样返回，右值加一。输出转发 x 和 x+0 两次返回值之和。','2|5;0|1;9|19','转发具名变量调用左值版本|2|临时表达式调用右值版本加一后求和',
'哪个操作保留推导出的值类别？|std::forward<T>|无条件 move|按值复制|forward 使用推导的引用信息。','可变参数包如何展开？|模式后写 ...|加分号|加方括号|展开把模式分别作用到各参数。','传入左值时转发引用 T&& 的 T 推导为？|左值引用|右值引用|void|引用折叠后仍是左值引用。');
chapter(21,'折叠表达式与 if constexpr',[],'T.100 T.101',
'折叠表达式把二元操作沿参数包展开。初值 0 让空包的加法也有定义。if constexpr 在模板实例化时选择分支，不要求未选分支对本次参数也能实例化，但代码仍要符合语法。','return (... + a); // 空包加法无初值','return (0 + ... + a);','',
'template<class... T> int total(T... a){\n    if constexpr(sizeof...(a)==0) return 0;\n    else return (0 + ... + a);\n}','int base=total();\nstd::cout << base+total(x,2,3);','空包返回 0，非空包累加，求空包与 (x,2,3) 两次结果的和。','4|9;0|5;9|14','空包分支返回零，非空包先累加 x 和 2|6|再加 3',
'sizeof...(a) 表示什么？|参数数量|字节总数|第一个值|参数个数是编译期常量。','空包折叠 0 + ... + a 得到？|0|1|未定义|二元折叠保留初始值。','if constexpr 条件能依赖运行期输入值吗？|不能|总能|仅正数能|条件必须是常量表达式。');
chapter(22,'type_traits 常用工具',[],'T.41 T.42',
'用 is_integral_v 判断整数类型，is_same_v 比较两个类型。remove_reference_t 先去引用，再用 remove_cv_t 去掉顶层 const 和 volatile。后缀 _t 表示类型，_v 表示值。','std::is_integral_v<int&> // 为假','std::is_integral_v<std::remove_reference_t<int&>>','type_traits','',
'const int& ref=x;\nusing T=std::remove_cv_t<std::remove_reference_t<decltype(ref)>>;\nstatic_assert(std::is_same_v<T,int>);\nstd::cout << x+std::is_integral_v<T>;','去掉 const int& 的引用和限定，输出 x 加其整数类型判断值。','4|5;0|1;9|10','先去引用，再去 const|int|整数类型判断为真，加一',
'is_same_v<int,const int> 为？|false|true|编译错误|比较类型时保留限定。','哪个后缀常表示类型？|_t|_v|_ptr|别名工具返回类型。','对 const int& 只去引用得到？|const int|int|int&|const 仍修饰目标类型。');
chapter(23,'C++20 concepts 与 requires',[],'T.10 T.11',
'concept 定义命名约束，requires 子句限制候选模板。requires 表达式可检查具体操作是否有效。约束不满足时模板不参与匹配。网页实际检查 AddInt，浮点数由单独的重载处理。','template<class T> T twice(T x); // 未限制类型','template<class T> requires std::integral<T> T twice(T x);','concepts',
`template<class T>
concept AddInt=std::integral<T> && requires(T n){ {n+n} -> std::same_as<T>; };
template<class T> requires AddInt<T>
T twice(T n){return n+n;}
int twice(double){return 0;} // 浮点走另一个重载`,
`std::cout << twice(x)+twice(1.5);`,'只对整数执行翻倍，浮点输入贡献零，输出 x 和 1.5 的结果之和。','4|8;0|0;7|14','识别 x 为整数，允许计算|通过|整数翻倍，浮点项贡献零',
'concept 在何时检查？|编译期|运行结束|析构时|模板实参需要满足约束。','requires 表达式检查什么？|操作是否合法|运行速度|内存余量|它可表达类型需要具备的能力。','std::integral<double> 为？|false|true|取决于数值|判断类型，不看数值是否恰好是整数。');
chapter(24,'C++20 ranges 与 views',[],'ES.71 SL.1',
'用 views::filter 选择元素，再用 views::transform 变换值。管道构造视图，遍历时才按需计算。借用底层容器的视图不能在容器销毁后继续访问。网页可直接修改筛选条件并观察输出。','auto v=values; // 复制整个容器','auto v=values | std::views::filter(even);','ranges',
``,
`int values[]={x,x+1};
auto selected=values | std::views::filter([](int n){return n%2==0;})
                     | std::views::transform([](int n){return n*2;});
int sum=0;
for(int v:selected) sum+=v;
std::cout << sum;`,'从 x 和 x+1 中筛出偶数，乘二后求和。','3|8;0|0;6|12','从相邻两数中筛选偶数|4|将保留项翻倍',
'哪一个适配器筛选？|filter|transform|reverse|谓词决定是否保留。','视图一定拥有源数据吗？|不一定|一定|一定复制|引用型视图依赖源的寿命。','先筛偶数再翻倍，输入 1、2 得到？|4|6|2|1 被剔除，2 变为 4。');
chapter(25,'C++20 三路比较 <=>',[],'C.160 C.86',
'三路比较产生比较类别对象，与零比较即可判断小于、相等或大于。默认成员比较按声明顺序逐项进行。整数提供强序，浮点 NaN 可能无序。网页直接比较两个 Seat 对象。','int r=a<=>b;','auto r=a<=>b;','compare',
`struct Seat { int value; auto operator<=>(const Seat&) const=default; };`,
`auto order=Seat{x}<=>Seat{5};
std::cout << (order<0 ? -1 : order>0 ? 1 : 0);`,'与 5 比较，小于输出 -1，相同输出 0，大于输出 1。','3|-1;5|0;9|1','按成员比较 3 与 5|less|比较结果小于零',
'三路比较结果应与什么比较？|0|类型名|字符串|比较类别支持与零比较。','浮点 NaN 可能产生？|无序|永远大于|永远相等|偏序允许不可比较。','默认成员比较先检查哪个？|先声明的成员|最大成员|最后赋值的成员|按声明顺序比较。');
chapter(26,'C++20 consteval 与 constinit',[],'Con.5 ES.25',
'consteval 声明立即函数，普通调用必须在编译期求值。constinit 要求静态或线程存储期变量静态初始化，之后仍可修改。网页分别在编译期计算初值、运行期更新计数。','consteval int f(int x){return x;} int v=f(runtime);','constinit int v=f(3);','',
`consteval int seed(int v){return v*2;}
constinit int count=seed(3);`,
`count+=x;
std::cout << count;`,'初值为编译期计算的 3 的两倍，运行期再加 x。','4|10;0|6;9|15','用常量参数计算初值|6|运行期累加输入',
'立即函数的关键字？|consteval|constinit|inline|立即调用必须是常量表达式。','constinit 变量一定只读吗？|否|是|只能读一次|它约束初始化方式。','普通自动局部变量能加 constinit 吗？|不能|可以|仅 int 可以|需要静态或线程存储期。');
chapter(27,'thread、mutex、condition_variable、atomic 与 future',[48,126,127,128,129,130,131,132,133,134,135,136,49,50,51,52,53,54,55,68],'CP.20 CP.42',
'std::thread 启动任务，join 等待结束。mutex 保护共享状态；lock_guard 管理整段临界区，unique_lock 允许 condition_variable 等待时解锁、返回前重新加锁。atomic 适合独立计数。promise 提交结果，future.get 等待取值；async 可直接返回 future。网页用 deferred 在调用 get 时执行任务，真实线程间的唤醒请运行本地版。','cv.wait(lock); // 醒来就取','cv.wait(lock,[&]{return ready;});','future mutex atomic condition_variable',
``,
`std::atomic<int> count{x};
std::promise<int> result;
auto value=result.get_future();
std::mutex m;
std::condition_variable cv;
bool ready=false;
{
    std::lock_guard lock(m);
    result.set_value(++count);
    ready=true;
}
cv.notify_one();
std::unique_lock lock(m);
cv.wait(lock,[&]{return ready;}); // 已就绪，不会阻塞
lock.unlock();
auto next=std::async(std::launch::deferred,[&]{return value.get()*2;});
std::cout << next.get();`,'工作线程交付 x+1，下一任务将结果翻倍。输出最终值。','3|8;0|2;7|16','生产者写入结果并通知等待者|4|取回结果并翻倍',
'条件等待通常搭配哪个锁对象？|unique_lock|lock_guard|atomic|等待期间需要先解锁再重新加锁。','通知后为何检查谓词？|状态可能再变化|保证先来先得|避免构造线程|唤醒不等于一定可消费。','哪个接口把值放入共享状态？|promise.set_value|future.get|thread.join|promise 写入，future 取回。');
chapter(28,'C++20 jthread、stop_token、semaphore、latch、barrier',[],'CP.25 CP.31',
'jthread 析构时若可连接会请求停止并等待。stop_token 供任务合作检查，不能强杀线程。counting_semaphore 限制同时进入数，latch 一次性倒数，barrier 在参与者到齐后开启下一轮。网页实际使用同步原语，只有一个执行线程，多线程协作请运行本地版。','while(true) work();','while(!token.stop_requested()) work();','stop_token semaphore latch barrier',
``,
`std::counting_semaphore<2> slots(2);
std::stop_source source;
auto token=source.get_token();
int active=0;
std::latch issued(x<2 ? x : 2);
while(active<x && active<2){
    slots.acquire();
    ++active;
    issued.count_down();
}
issued.wait(); // 已经归零
std::barrier<> phase(1); // 网页仅一个参与者
phase.arrive_and_wait();
source.request_stop();
if(token.stop_requested()) std::cout << x-active;
if(active) slots.release(active);`,'x 个任务同时到达，初始只有两个许可且暂不释放，输出等待任务数。','5|3;0|0;2|0;1|0','两个许可被最先进入的任务占用|2|其余任务仍需等待',
'谁可以循环分阶段会合？|barrier|latch|stop_token|barrier 可进入下一阶段。','request_stop 会强行中断任务吗？|不会|一定中断|仅在主线程中断|任务需要主动响应停止请求。','限制最多三人同时进入用哪个？|counting_semaphore|latch|future|信号量维护可用许可数。');
chapter(29,'C++20 协程：co_await、co_yield、co_return',[],'CP.51 CP.52',
'编译器把需要跨暂停点保存的局部状态放入协程帧。co_await 根据 awaiter 决定是否暂停，co_yield 通过 promise 交出一个值，co_return 完成协程。持有句柄的对象要管理帧寿命，恢复前先判断 done。网页可以逐次恢复协程并读取 promise 保存的值。','h.resume(); // 可能已结束','if(h && !h.done()) h.resume();','coroutine exception',
`struct Task {
    struct promise_type;
    using Handle=std::coroutine_handle<promise_type>;
    struct promise_type {
        int value=0;
        Task get_return_object(){ return Task{Handle::from_promise(*this)}; }
        std::suspend_always initial_suspend() noexcept {return {};}
        std::suspend_always final_suspend() noexcept {return {};}
        std::suspend_always yield_value(int n){value=n; return {};}
        void return_value(int n){value=n;}
        void unhandled_exception(){std::terminate();}
    };
    Handle h;
    explicit Task(Handle p):h(p){}
    Task(const Task&)=delete;
    ~Task(){h.destroy();} // 唯一所有者回收帧
};
Task next(int x){
    co_await std::suspend_never{}; // 已就绪，不暂停
    co_yield ++x; // 交出当前值，暂停并保存 x
    co_return x+1;
}`,
`auto t=next(x);
while(!t.h.done()) t.h.resume();
std::cout << t.h.promise().value;`,'以 x 开始，第一次交出 x+1，再恢复时加一并完成，输出完成值。','2|4;0|2;7|9','第一次恢复后交出一个中间值|3|第二次恢复继续加一',
'co_yield 的主要作用？|交出中间值|创建线程|释放所有帧|交出值后可再次恢复。','已完成句柄能否继续 resume？|不能|能|仅一次|完成的协程不允许再恢复。','co_await 一定切换线程吗？|不一定|一定|总在新进程|是否暂停和怎样调度由等待协议决定。');
chapter(30,'C++20 模块：export 与 import',[],'SF.1 I.1',
'接口单元以 export module 声明模块名。只导出调用者需要的接口，让实现细节留在模块内部。先编译接口让编译器生成模块信息，再编译 import 它的使用方，最后链接目标文件。网页先编译 fare.cppm 接口，再编译 main.cpp 并链接两个目标文件。','import fare; hidden(); // 未导出','import fare; price(3);','',
`import fare;`,
`std::cout << price(x);`,'模块公开 price，给输入票价加 2，输出调用结果。','5|7;0|2;8|10','使用方把实参交给公开接口|5|模块内计算加价',
'使用方写什么？|import fare;|export fare;|module import;|import 使导出的声明可见。','通常先编译哪个单元？|模块接口|使用方|链接器|使用方需要已生成的接口信息。','模块内容是否全部自动导出？|否|是|只看文件名|需要显式导出公开声明。');
chapter(31,'C++23 expected、print、deducing this 与 mdspan',[],'F.20 SL.con.3',
'std::expected<T,E> 保存结果或错误；失败可返回 std::unexpected。std::print 使用格式字符串。显式对象参数 this Self&& 可在同一成员模板中推导对象类型。mdspan 提供多维非拥有视图，必须先检查下标并确保底层数组仍存活。网页使用 C++23 直接编译这四项特性。','return cells[row,col]; // 未检查范围','if(row>=2) return std::unexpected(1);','expected print mdspan',
`struct Table {
    int cells[4]={2,4,6,8};
    template<class Self>
    std::expected<int,int> read(this Self&& self,int row){
        if(row<0 || row>=2) return std::unexpected(-1);
        // 行优先二维视图借用成员数组，按值返回查询结果
        std::mdspan view(self.cells,2,2);
        return view[row,1];
    }
};`,
`Table t;
auto result=t.read(x);
std::print("{}",result.value_or(-1));`,'按行存储 2×2 表格 2、4、6、8。查询下标 x 行第 1 列，越界输出 -1。','1|8;0|4;2|-1;9|-1','检查行号后计算从零开始的偏移|3|读取第 4 个元素',
'expected 的错误分支用什么构造？|std::unexpected|std::print|std::move|错误类型独立于成功类型。','mdspan 自动延长数组寿命吗？|不会|会|只对二维会|非拥有视图依赖外部存储。','this Self&& 出现在成员函数哪里？|首个显式参数|返回类型|最后一行|显式对象参数让对象参与类型推导。');

const chapterOf=new Map();
for(const c of chapters)for(const id of [c.id,...c.follow])chapterOf.set(id,c);
const nativeChapters=new Map();
// Reference builds use GCC 16 with its matching libstdc++.
function nativeExample(n,output,source,iface){
  const flags=n===31?'-std=c++23':'-std=c++20';
  const build=iface?'g++ -std=c++20 -fmodules -c fare.cpp\ng++ -std=c++20 -fmodules main.cpp fare.o -o demo':
    'g++ '+flags+' -pthread main.cpp -o demo';
  const files=iface?[['fare.cpp',iface]]:[];
  files.push(['main.cpp',source],['在同一目录编译运行',build+'\n./demo'],['预期输出',output]);
  nativeChapters.set(137+n,{native:'本地使用 GCC 16 与配套标准库运行以下完整语法。下方网页判题核对程序输出。',files});
}
nativeExample(9,'1',`#include <iostream>
#include <stdexcept>
int main(){
    int balance=1;
    try {
        // 先检查再提交，失败不会改变余额
        if(balance<2) throw std::runtime_error("insufficient");
        balance-=2;
    } catch(const std::runtime_error&){
        std::cout << balance;
    }
}`);
nativeExample(23,'8',`#include <concepts>
#include <iostream>
// 约束整数，并检查加法结果仍为 T
template<class T>
concept AddInt=std::integral<T> && requires(T a){ {a+a} -> std::same_as<T>; };
template<class T> requires AddInt<T>
T twice(T n){ return n+n; }
int main(){
    static_assert(!AddInt<double>); // 浮点不满足约束
    std::cout << twice(4);
}`);
nativeExample(24,'8',`#include <ranges>
#include <iostream>
int main(){
    int a[]={3,4};
    // 视图借用数组，遍历时筛选并变换
    auto values=a | std::views::filter([](int n){return n%2==0;})
                  | std::views::transform([](int n){return 2*n;});
    for(int v:values) std::cout << v;
}`);
nativeExample(25,'-1',`#include <compare>
#include <iostream>
struct Seat { int n; auto operator<=>(const Seat&) const=default; };
int main(){
    auto order=Seat{3}<=>Seat{5}; // 取得比较类别，与零比较
    std::cout << (order<0 ? -1 : order>0 ? 1 : 0);
}`);
nativeExample(26,'10',`#include <iostream>
consteval int seed(int x){return x*2;}
constinit int count=seed(3); // 静态初始化
int main(){ count+=4; std::cout << count; } // 仍可修改`);
nativeExample(27,'8',`#include <atomic>
#include <thread>
#include <mutex>
#include <condition_variable>
#include <future>
#include <iostream>
int main(){
    std::mutex m;
    std::condition_variable cv;
    bool ready=false;
    std::atomic<int> count{3};
    std::promise<int> result;
    auto value=result.get_future();
    std::thread worker([&]{
        std::unique_lock lock(m);
        cv.wait(lock,[&]{return ready;}); // 被唤醒后重新判断
        lock.unlock();
        result.set_value(++count);
    });
    { std::lock_guard lock(m); ready=true; }
    cv.notify_one();
    auto next=std::async(std::launch::async,[&]{return value.get()*2;});
    worker.join();
    std::cout << next.get();
}`);
nativeExample(28,'3',`#include <thread>
#include <stop_token>
#include <semaphore>
#include <latch>
#include <barrier>
#include <iostream>
#include <vector>
#include <atomic>
int main(){
    std::counting_semaphore<2> slots(2);
    std::latch entered(2);
    std::barrier<> phase(3); // 两个工作线程与主线程
    std::atomic<int> active{0};
    std::vector<std::jthread> workers;
    for(int i=0;i<2;++i) workers.emplace_back([&](std::stop_token stop){
        slots.acquire();
        ++active;
        entered.count_down();
        phase.arrive_and_wait(); // 等待主线程完成快照
        while(!stop.stop_requested()) std::this_thread::yield();
        --active;
        slots.release();
    });
    entered.wait();
    std::cout << 5-active.load(); // 五个任务中仍有三个待调度
    for(auto& w:workers) w.request_stop();
    phase.arrive_and_wait();
    // workers 先析构，自动等待线程结束
}`);
nativeExample(29,'4',`#include <coroutine>
#include <exception>
#include <iostream>
struct Task {
    struct promise_type;
    using Handle=std::coroutine_handle<promise_type>;
    struct promise_type {
        int value=0;
        Task get_return_object(){ return Task{Handle::from_promise(*this)}; }
        std::suspend_always initial_suspend() noexcept {return {};}
        std::suspend_always final_suspend() noexcept {return {};}
        std::suspend_always yield_value(int n){value=n; return {};}
        void return_value(int n){value=n;}
        void unhandled_exception(){std::terminate();}
    };
    Handle h;
    explicit Task(Handle p):h(p){}
    Task(const Task&)=delete;
    ~Task(){h.destroy();} // 唯一所有者回收帧
};
Task next(int x){
    co_await std::suspend_never{}; // 已就绪，不暂停
    co_yield ++x; // 交出当前值，暂停并保存 x
    co_return x+1;
}
int main(){
    auto t=next(2);
    while(!t.h.done()) t.h.resume();
    std::cout << t.h.promise().value;
}`);
nativeExample(30,'7',`#include <iostream>
import fare;
int main(){ std::cout << price(5); } // 仅调用导出的函数`,`export module fare;
int extra(){return 2;} // 内部实现
export int price(int x){return x+extra();}`);
nativeExample(31,'8',`#include <expected>
#include <print>
#include <mdspan>
struct Table {
    int cells[4]={2,4,6,8};
    template<class Self>
    std::expected<int,int> read(this Self&& self,int row){
        if(row<0 || row>=2) return std::unexpected(-1);
        // 行优先二维视图借用成员数组，按值返回查询结果
        std::mdspan view(self.cells,2,2);
        return view[row,1];
    }
};
int main(){
    Table t;
    auto result=t.read(1);
    std::print("{}",result.value_or(-1));
}`);
