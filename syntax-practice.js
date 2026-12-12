// Focused syntax labs for the chapters that previously taught several
// expressions in a single example. All IDs are shared with the main path.
workshop(300,'const：只读引用和数值快照','Con.1 F.16',
'const int snapshot = x 保存一份不再修改的副本。const int& view = x 不复制整数，只限制通过 view 写入。原变量仍可修改，随后读取 view 会得到新值。需要冻结价格时保留副本，需要观察而不改写时使用只读引用，并确保被引用对象还存活。',
'const int& snapshot=x; // 价格变化后快照也跟着变','const int snapshot=x;','','',
`const int snapshot=x;
const int& view=x;
x+=2; // 原对象可以变，view 观察同一个对象
std::cout << snapshot << ' ' << view;`,
'int','输入原价 x（0～1000）。修改前保存 const 副本和 const 引用，随后原价增加 2。依次输出副本和引用读到的值。','8|8 10;0|0 2;9|9 11;1000|1000 1002',
'复制原价到独立的只读变量|快照为 8|通过原变量涨价后读取 view|引用读到 10|按快照、引用的顺序输出','零元的快照保持不变，引用看到涨价后的 2。',
'能否通过 const int& view 写回 x？|不能|能|只要 x 最初不是 const 就能|只读限制对这条访问路径生效。','原变量修改后，哪个值仍是旧价？|副本|引用|两者都是|副本拥有单独存储，引用仍表示原对象。');
workshop(301,'constexpr 函数：同一公式的两种调用','Con.5 F.4',
'constexpr 函数在参数和执行路径满足常量表达式要求时可以在编译期求值。把结果用于 constexpr 变量或 static_assert，编译器就必须完成常量求值。用运行时读到的数量调用同一函数也合法，普通调用不要求在编译期计算。',
'constexpr int total=price(x); // x 不是常量表达式','const int total=price(x);','',
`constexpr int price(int count) { return count*3; }
static_assert(price(2)==6);`,
`constexpr int base=price(2); // 固定两张，编译期验证
const int extra=price(x);    // 实际追加数量可以在运行时给出
std::cout << base << ' ' << base+extra;`,
'int','输入追加张数 x（0～100）。单价为 3，固定预订 2 张。写一个 constexpr 函数计算票价，输出固定部分的价格和追加之后的总价。','4|6 18;0|6 6;1|6 9;100|6 306',
'对固定数量 2 求值|base 为 6|对追加数量 4 求值|extra 为 12|保留固定价并计算总价','追加数量为零，只有两张固定票。',
'constexpr 函数能接收运行时参数吗？|普通调用可以|绝对不能|必须先去掉返回类型|只有需要常量表达式的上下文才要求这次调用是常量表达式。','static_assert 中的断言何时验证？|编译期|输入完成后|程序结束时|static_assert 要求编译器完成常量条件的判断。');
workshop(302,'表达式：用短路求值保护除法','ES.40 ES.105',
'内置逻辑与从左往右求值。如果左侧为假，右侧完全不执行。把分母非零写在左侧，就能保证取余和整数除法只在合法路径运行。条件结果需要与数值结果分开，避免把无法分组误解成每组零张。',
'if (tickets%groups==0 && groups!=0) { /* ... */ }','if (groups!=0 && tickets%groups==0) { /* ... */ }','','',
`int tickets,groups; in>>tickets>>groups;
// 只有组数非零时才会计算余数
bool ok=groups!=0 && tickets%groups==0;
std::cout << (ok?tickets/groups:-1);`,
'stream','输入票数 t 和组数 g（各为 0～10000）。组数大于零且可均分时输出每组票数，否则输出 -1。','12 3|4;12 0|-1;7 2|-1;0 2|0;0 0|-1',
'先检查组数是否非零|3 非零|再判断 12 除以 3 的余数|余数为 0|条件为真，只计算整除分支','组数为 0，逻辑与立即结束，余数和商都不会计算。',
'内置逻辑与左边为假，右边会运行吗？|不会|一定会|只在优化时跳过|这是语言规定的短路行为。','票数为 0，组数为 2，哪项成立？|可以均分，每组 0|组数非法|余数非零|除数是 2，结果为 0 是合法的。');
workshop(303,'inline 与局部静态变量：连续发号','F.5 SF.2',
'inline 允许满足单一定义规则的同一函数在多个翻译单元中有相同定义，因此简短的公共函数常直接写在头文件。它不要求编译器替换每处调用。函数中的静态局部变量在多次调用间持续存在。用同一个编号生成器连续调用两次，就能观察到这个寿命。',
'int nextId() { static int id{}; return ++id; } // 放入多处包含的头文件有重复定义风险','inline int nextId() { static int id{}; return ++id; }','',
`inline int nextId() {
    static int id{}; // 只在第一次经过声明时初始化一次
    return ++id;
}`,
`for (int i=0;i<x;++i) nextId();
int a=nextId();
int b=nextId();
std::cout << a << ' ' << b;`,
'int','输入已发编号数 x（0～1000）。从 1 开始依次发号，先调用发号函数 x 次，再输出接下来的两个编号。函数用 inline 声明并保存一个局部静态计数器。','3|4 5;0|1 2;1|2 3;1000|1001 1002',
'连续调用三次后检查静态计数器|id 为 3|再调用两次，计数器依次递增|4 和 5|按调用顺序输出两个编号','还没发出任何编号，最初的两次调用得到 1、2。',
'inline 保证调用处不会生成函数调用指令吗？|不保证|保证|只看函数名|是否内联展开由编译器决定。','为什么第二次调用没有重新从零开始？|计数器具有静态存储期|inline 会缓存返回值|使用了默认实参|局部静态对象在调用结束后继续存在。');
workshop(304,'指针：修改指向与修改对象','ES.42 ES.65',
'指针变量保存地址。给 p 赋值改变的是它保存的地址，给 *p 赋值才会修改当前指向的对象。每次解引用前先判断它是否指向仍然存活的对象。对照同一个指针先后指向两个变量的情况，能区分指针和引用的行为。',
'*p=b; // 这只会把 b 的数值写进原对象','p=&b; // 后续解引用访问 b','','',
`int a,b; in>>a>>b;
int* p=&a;
++*p; // 修改 a 的值
p=&b;
*p+=2; // 改指向以后修改 b
std::cout << a << ' ' << b;`,
'stream','输入整数 a 和 b（各为 −100～100）。先通过指针把 a 加一，再将同一个指针改为指向 b 并将 b 加二。输出两个变量的最终值。','4 9|5 11;0 0|1 2;-1 3|0 5;5 5|6 7',
'指针指向 a，解引用后加一|a 为 5|改为指向 b，解引用后加二|b 为 11|改指向没有覆盖 a 的值','虽然初值相同，但两个变量仍是不同对象，分别增加 1 和 2。',
'p=&b 直接改变了什么？|p 保存的地址|a 的值|b 的值|地址赋值只改变后续解引用的目标。','p 指向 b 时，*p=7 会修改谁？|b|指针自身的地址|a|解引用表达式表示指针当前指向的对象。');
workshop(305,'= delete：只允许借用票据','C.81 F.16',
'用 = delete 明确禁止复制构造与复制赋值。编译器仍能找到这两个函数，但如果一次调用最终选中它们，程序就无法编译。只读取票据的函数接收 const Ticket&，这样既没有复制对象，也没有转移所有权。',
'int read(Ticket t) { return t.number; } // 传入左值需要复制','int read(const Ticket& t) { return t.number; }','type_traits',
`struct Ticket {
    int number;
    explicit Ticket(int n): number(n) {}
    Ticket(const Ticket&)=delete;
    Ticket& operator=(const Ticket&)=delete;
};
int read(const Ticket& t) { return t.number; }`,
`Ticket t{x};
// 编译期查询复制能力，随后借用原对象
std::cout << std::is_copy_constructible_v<Ticket> << ' ' << read(t);`,
'int','输入票号 x（1～1000）。声明禁止复制的 Ticket，先输出它是否可复制构造（1 或 0），再用只读引用读取并输出原票号。','17|0 17;1|0 1;100|0 100;1000|0 1000',
'检查被删除的复制构造是否可调用|不可复制，输出 0|把 t 绑定到只读形参|读取票号 17|读取操作没有构造第二张票','禁用复制是类型的属性，改变票号不影响它。',
'= delete 的函数可以参与重载决议吗？|可以，但选中后编译失败|从未声明过|可以正常调用|删除的声明仍然参与候选匹配。','只想查看现有票号，哪种传参最合适？|const Ticket&|按值复制 Ticket|获取所有权后销毁|只读引用直接借用已有对象。');
workshop(306,'继承：基类和派生类的构造顺序','C.35 C.128',
'派生类对象包含基类部分，构造时先完成基类，再按声明顺序构造派生类成员，最后执行派生类构造函数体。用初始化列表把票数交给基类，派生类只增加附加费。通过基类引用调用虚函数时，已经构造完成的派生对象可以提供自己的实现。',
'Express(int n) { Fare{n}; } // 临时对象无法补做基类初始化','Express(int n):Fare(n),extra(2) {}','',
`struct Fare {
    int base;
    explicit Fare(int n):base(3*n) {}
    virtual int price() const { return base; }
    virtual ~Fare()=default;
};
struct Express:Fare {
    int extra;
    explicit Express(int n):Fare(n),extra(2) {}
    int price() const override { return base+extra; }
};`,
`Express ticket(x);
const Fare& view=ticket; // 引用保留对象的动态类型
std::cout << view.base << ' ' << view.price();`,
'int','输入购买的张数 x（1～100）。基类每张收 3 元，派生类再对整单收 2 元服务费。分别输出基类部分保存的基础费用和通过基类引用计算的总价。','3|9 11;1|3 5;2|6 8;100|300 302',
'基类构造函数按张数计算费用|base 为 9|派生类完成附加费初始化|extra 为 2|虚调用选中 Express 的实现，返回 11','一张票基础价为 3，整单另付 2。',
'创建 Express 时先构造哪部分？|Fare 基类|extra 成员|派生构造函数体|基类子对象先完成初始化。','绑定 const Fare& 会复制基类部分吗？|不会|会|取决于票数|引用仍指向原对象，虚调用可到达派生类实现。');
workshop(307,'运算符重载：让输出可以连写','C.160 C.167',
'表达式 out << a << b 按从左向右结合。重载输出运算符时，左操作数是流，右操作数是只读对象，完成一次写入后要返回同一个流的引用。这样下一次插入就可以接着写入，输出目标也可以是字符串流。',
'void operator<<(std::ostream& out, const Ticket& t);','std::ostream& operator<<(std::ostream& out, const Ticket& t);','sstream',
`struct Ticket { int number; };
std::ostream& operator<<(std::ostream& out,const Ticket& t) {
    return out << 'T' << t.number; // 写入传进来的流，返回原流
}`,
`std::ostringstream line;
line << Ticket{x} << ' ' << Ticket{x+1};
std::cout << line.str();`,
'int','输入起始编号 x（0～999）。为 Ticket 重载输出运算符，让编号 n 显示为 Tn。输出连续两张票的编号，用一个空格分隔。','8|T8 T9;0|T0 T1;9|T9 T10;999|T999 T1000',
'把第一张票插入字符串流|T8|沿返回的流继续写入第二张票|T8 T9|读取缓冲区内容','编号从 0 开始，第二张票的编号为 1。',
'为什么返回 ostream&？|让后续操作继续写入这个流|必须新建第二个流|让票据本身可写|返回原流引用可以连写并保留流状态。','如果在重载里直接写 cout，向字符串流插入时会怎样？|内容会写错目标|自动复制给所有流|不影响|写入时必须使用调用者传入的目标流。');
workshop(308,'using 别名：为嵌套容器命名','T.42 ES.11',
'using 可以给现有类型取一个便于阅读的名字。它不会产生新的类型，也不会创建对象。先把一行定义为 Row，再声明由多行组成的 Table，读到 Table::value_type 就知道它对应的是一整行。别名不会阻止普通的复制行为。',
'Row row = table[0]; // 修改的是独立的一行','Row& row = table[0]; // 直接访问原表','vector',
`using Row=std::vector<int>;
using Table=std::vector<Row>;`,
`Table table{{x,1},{2,3}};
Row& row=table[0]; // 引用别名对应的真实类型
row[0]+=row[1];
std::cout << table[0][0] << ' ' << table[1][0];`,
'int','输入整数 x（−100～100）。用 using 定义行类型和表类型，建立两行 [x,1]、[2,3]。通过第一行的引用把第二列加到第一列，输出两行的第一列。','5|6 2;0|1 2;-1|0 2;100|101 2',
'取第一行的引用|[5,1]|将第二列加到第一列|[6,1]|第二行没有参与修改','第一行变成 [1,1]，第二行仍是 [2,3]。',
'using Row=std::vector<int> 是否创建新类型？|没有，只是别名|创建派生类|创建独立容器对象|两个名字表示同一个类型。','Row row=table[0] 能直接改写原表吗？|不能，row 是一份副本|能，别名自动是引用|只有第一列能|类型别名没有改变按值初始化的含义。');
workshop(309,'析构顺序：嵌套作用域中的 RAII','R.1 E.6',
'自动对象在离开作用域时按构造的逆序析构。把资源占用量记录在外部计数中，每个对象构造时申请一份配额，析构时归还。观察内层作用域结束和外层结束时的可用量，就能判断释放是否发生在预期位置。计数器必须比借用它的对象活得久。',
'~Seat() = default; // 离开作用域时余量不会恢复','~Seat() { ++left; }','',
`struct Seat {
    int& left;
    explicit Seat(int& n):left(n) { --left; }
    Seat(const Seat&)=delete;
    Seat& operator=(const Seat&)=delete;
    ~Seat() { ++left; } // 离开作用域时自动归还名额
};`,
`{
    Seat first(x);
    {
        Seat second(x);
        std::cout << x << ' ';
    }
    std::cout << x << ' ';
}
std::cout << x;`,
'int','输入空余座位数 x（2～100）。外层和内层作用域分别占用一个座位，析构归还。依次输出两个对象都存活、仅外层对象存活、两个对象都析构后的空余座位数。','5|3 4 5;2|0 1 2;3|1 2 3;100|98 99 100',
'进入两个作用域，分别占用一席|余 3 席|内层对象先析构并归还一席|余 4 席|离开外层后恢复原有 5 席','总共只有两席，两个对象都存活时正好没有余位。',
'哪个对象先析构？|second|first|同时析构|second 的作用域先结束。','为什么禁止复制 Seat？|防止一次申请被归还两次|为了让引用自动延长寿命|使析构函数不再运行|默认复制会共享同一计数器，且没有额外申请。');
workshop(310,'统一初始化：花括号里的元素还是数量','ES.23 ES.46',
'空花括号让 int 得到零值。对 vector<int> 而言，如果参数能匹配 initializer_list 构造函数，花括号会优先把它们当成元素。圆括号传入数量和初值则调用另一种构造函数。区分这两种写法，才能在需要预先建立若干元素时得到正确长度。',
'std::vector<int> zeros{3,0}; // 两个元素 3 和 0','std::vector<int> zeros(3,0); // 三个元素，全为 0','vector','',
`int start{};
std::vector<int> values{x,start}; // 两个初始值
std::vector<int> zeros(x,start);  // x 个零
std::cout << values.size() << ' ' << zeros.size();`,
'int','输入 x（0～100）。用空花括号初始化 int start，然后分别创建 vector<int> a{x,start} 和 b(x,start)。输出 a 和 b 的元素个数。','4|2 4;0|2 0;2|2 2;100|2 100',
'将 x 和 start 作为两个元素列出|a 含 4、0|圆括号表示数量和填充值|b 含四个 0|输出两个容器各自的大小','{0,0} 仍是两个元素，而 (0,0) 创建空向量。',
'int start{} 的值是多少？|0|不确定|1|空列表让这个标量进行值初始化。','vector<int>{5} 的大小是多少？|1|5|0|花括号中只有一个整数元素 5。',
'O(x+1)，初始化 x 个零。','O(x+1)，保存两个向量的内容。');
workshop(311,'泛型 Lambda：让参数类型参与推导','F.50 T.1',
'Lambda 的形参写 auto 时，编译器会按每次调用的实参类型推导参数，相当于闭包带有模板调用运算符。同一份函数体既能操作整数也能操作字符串，只要对应类型支持其中使用的运算。返回类型同样由每个实例的表达式推导。',
'auto twice=[](int value){ return value+value; }; // 只能接收可转换为 int 的值','auto twice=[](const auto& value){ return value+value; };','string','',
`int n; std::string word;
in>>n>>word;
auto twice=[](const auto& v) { return v+v; };
// 整数使用加法，string 使用字符串连接
std::cout << twice(n) << ' ' << twice(word);`,
'stream','输入一个整数 n（−100～100）和一个 1～30 个字母的单词。使用同一个泛型 Lambda 将值与自身相加，依次输出整数结果和重复两次的单词。','3 go|6 gogo;0 A|0 AA;-5 cpp|-10 cppcpp;10 hello|20 hellohello',
'第一次调用，参数推导成整数|3 加 3 得到 6|第二次调用，参数为字符串|go 加 go 得到 gogo|两次调用分别选择对应的加号','整数相加为零，字符串拼接得到 AA。',
'为什么同一个 Lambda 能接收两种类型？|auto 形参会按每次调用推导|所有值都被转换为 int|加号会忽略参数类型|泛型 Lambda 的调用运算符可以实例化为不同版本。','传入不支持加号的对象会怎样？|对应调用无法编译|自动改用乘法|固定返回零|被实例化的函数体仍要满足类型要求。',
'O(L)，字符串连接与单词长度成正比。','O(L)，保存拼接后的字符串。');
workshop(312,'if constexpr：只实例化匹配的处理分支','T.1 T.10',
'在函数模板中，用 if constexpr 检查编译期条件。实例化时会丢弃未选中的分支，其中依赖模板参数的操作就不需要对这个类型有效。普通 if 的两侧在实例化时通常都要能编译。把数值翻倍和取字符串长度放到同一个接口时，这个区别很直观。',
'if (std::is_integral_v<T>) return v*2; else return v.size();','if constexpr (std::is_integral_v<T>) return v*2; else return v.size();','string type_traits',
`template<class T>
int score(const T& v) {
    if constexpr (std::is_integral_v<T>) return v*2;
    else return static_cast<int>(v.size()); // 仅非整数版本需要 size()
}`,
`int value; std::string word;
in>>value>>word;
std::cout << score(value) << ' ' << score(word);`,
'stream','输入整数 x（−100～100）和一个长度为 1～100 的英文单词。用一个函数模板处理两种输入。整数得分为两倍数值，字符串得分为字符数。依次输出两项得分。','4 code|8 4;0 a|0 1;-3 cpp|-6 3;1 hello|2 5',
'整数版本选择乘法分支|4 乘 2 得到 8|字符串版本只实例化取长度分支|code 长度为 4|依次输出两个实例的结果','0 翻倍仍为零，单个字母的长度为 1。',
'int 没有 size()，模板为什么仍可实例化？|该分支被丢弃|int 自动转成字符串|运行时异常被捕获|在整数实例里不需要实例化依赖 T 的 size 调用。','if constexpr 的条件能依赖用户刚输入的值吗？|不能|任意输入都行|仅当输入为零时可以|条件需要在编译期求值。',
'O(L)，读取长为 L 的单词，得分计算为常数时间。','O(L)，保存输入单词。');
workshop(313,'concept：让约束参与重载选择','T.10 T.11',
'concept 为一组编译期要求命名。定义一个通用函数模板，再定义一个参数形式相同、仅对整数开放的版本，重载决议时约束更强的可用版本会胜出。给字符串调用时，整数约束不满足，仍能使用通用模板。',
'template<class T>\nint rate(T v) { return v*2; }','template<Integer T> int rate(T v) { return v*2; }','concepts string',
`template<class T>
concept Integer = std::integral<T>;
template<class T> int rate(T) { return 0; }
template<Integer T> int rate(T v) { return v*2; }`,
`std::string name="guest";
// 整数选中约束更强的模板，字符串只剩通用模板
std::cout << rate(x) << ' ' << rate(name);`,
'int','输入整数 x（−100～100）。写一个通用 rate 模板返回 0，再用 concept 为整数提供返回两倍数值的版本。依次输出对 x 和字符串 guest 的调用结果。','6|12 0;-2|-4 0;0|0 0;15|30 0',
'检查整数输入，两个版本都可用|整数版本更受约束|检查字符串输入|仅通用版本可用|使用各自选中的实现计算结果','整数 −2 仍满足约束，字符串继续进入通用分支。',
'concept 检查的是哪个阶段的要求？|编译期|程序退出时|网络请求时|约束决定重载候选的可行性。','不满足本题整数约束的字符串会怎样？|选择通用模板|被自动转成整数|必定编译失败|还有一个对任意类型都适用的候选。');
workshop(314,'views::transform：视图何时读取新值','SL.1 ES.71',
'视图管道可以记录计算规则，等到解引用迭代器时才执行变换。用左值 vector 建立 transform_view 后，只修改已有元素的数值，再读取视图，就能看见新结果。先前拷贝出的整数则保留旧值。底层容器必须在读取视图时仍然有效。',
'auto old=view; // 复制视图无法保存原来的元素值','int old=*view.begin(); // 确实需要旧值时保存独立副本','vector ranges','',
`std::vector<int> data{x,2};
auto view=data | std::views::transform([](int n){ return 3*n; });
int old=*view.begin();
++data[0]; // 只改已有元素，容器仍存活
std::cout << old << ' ' << *view.begin();`,
'int','输入整数 x（−100～100）。为 [x,2] 创建每项乘 3 的 transform 视图，保存首项结果。将容器首项加一，输出保存的值和重新从同一视图读取的首项。','5|15 18;0|0 3;-1|-3 0;10|30 33',
'首次从视图中读出 5 的三倍|旧值为 15|更新底层首项到 6，再取一次|新值为 18|手动保存的整数保持不变','原始值为零，更新成 1 后重新计算得到 3。',
'创建 transform 视图时是否已经变换所有元素？|没有|是|只会变换最后一个|规则保存在视图中，读取相应位置时才求值。','此例中保存的 old 会随容器自动更新吗？|不会|会|取决于 vector 容量|old 是独立的整数对象。');
workshop(315,'std::lock_guard：提前返回也能释放锁','CP.20 CP.43',
'用一个有名字的 lock_guard 把互斥量的持有期绑定到词法作用域。库存检查和扣减共同构成一个临界区，失败时直接 return 也会析构锁对象。网页在一个线程里依次调用两次来验证两条退出路径，本地启动两个窗口并发尝试。',
'm.lock(); if (left==0) return false; // 这条路径没有解锁','std::lock_guard guard(m); if (left==0) return false;','mutex',
`bool sell(int& left,std::mutex& m) {
    std::lock_guard guard(m);
    if (left==0) return false; // 失败时同样释放锁
    --left;
    return true;
}`,
`std::mutex m;
int sold=sell(x,m);
sold+=sell(x,m);
std::cout << sold << ' ' << x;`,
'int','输入库存 x（0～100）。窗口尝试卖一张票两次，每次用具名 lock_guard 保护检查和扣减。输出卖出的张数与剩余库存。','1|1 0;0|0 0;2|2 0;5|2 3',
'第一轮加锁并卖出一张，离开函数|剩余 0|第二轮可以重新加锁，但库存不足|返回 false|两轮一共卖出一张','两次检查都提前返回，锁对象均正常析构。',
'return false 会跳过局部锁对象的析构吗？|不会|会|只有加上 noexcept 才不会|正常离开作用域时自动对象会析构。','库存检查和扣减之间可以随意解锁吗？|不可以|可以|库存为一时可以|检查后若其他窗口先扣减，旧判断将不再可靠。');
localThreads(315,`#include <thread>
#include <mutex>
#include <iostream>
int main() {
    std::mutex mutex;
    int left=1,sold=0;
    auto sell=[&] {
        std::lock_guard guard(mutex);
        if (!left) return; // 即使失败也会归还锁
        --left;
        ++sold;
    };
    std::thread a(sell),b(sell);
    a.join();
    b.join();
    std::cout << sold << ' ' << left;
}`,'1 0','两个窗口竞争最后一张票。哪个窗口先获得锁不确定，售票总数和余量固定。');
workshop(316,'std::unique_lock：延迟获取和提前释放','CP.20 CP.43',
'用 defer_lock 构造 unique_lock 时，它知道关联哪一把互斥量，但尚未持有。调用 lock 后进入临界区，复制好必要的快照就可以 unlock。owns_lock 查询当前这个锁对象是否持有锁，不能用来推断其他线程是否正在使用该互斥量。',
'std::unique_lock guard(m,std::defer_lock); ++shared;','std::unique_lock guard(m,std::defer_lock); guard.lock(); ++shared;','mutex','',
`std::mutex m;
std::unique_lock guard(m,std::defer_lock);
bool before=guard.owns_lock();
guard.lock();
bool during=guard.owns_lock();
int snapshot=x+1;
guard.unlock(); // 将格式化和输出放在临界区外面
std::cout << before << ' ' << during << ' ' << guard.owns_lock() << ' ' << snapshot;`,
'int','输入整数 x（0～100）。用 defer_lock 创建 unique_lock，手动加锁、记录 x+1、再解锁。输出构造后、加锁后和解锁后的 owns_lock()，最后输出快照。','4|0 1 0 5;0|0 1 0 1;1|0 1 0 2;100|0 1 0 101',
'延迟加锁后查询持有状态|尚未持有|手动加锁并保存 x+1|持有，快照为 5|解锁后持有状态再次为假，快照仍可读取','加锁和解锁的顺序不变，保存的快照变成 1。',
'defer_lock 构造完成后可以直接访问共享数据吗？|还需要获得锁|已经持锁|它会自动重试|关联互斥量与实际锁住它是两件事。','unlock 后能安全读取自己的快照吗？|能，本例是独立的 int|不能|必须再次锁住原互斥量|快照没有继续引用受保护的共享对象。');
localThreads(316,`#include <iostream>
#include <mutex>
#include <thread>
int main() {
    std::mutex m;
    int count=0;
    auto add=[&] {
        std::unique_lock guard(m,std::defer_lock);
        guard.lock();
        ++count;
        guard.unlock(); // 后面的工作不再访问共享计数器
    };
    std::thread a(add),b(add);
    a.join();
    b.join();
    std::cout << count;
}`,'2','两个工作者使用同一互斥量。主线程等到两者都完成再读取最终值。');
workshop(317,'std::future：一次领取和共享读取','CP.31 CP.60',
'普通 future 是可移动的唯一读取端。调用 share() 后，原 future 失去共享状态，返回的 shared_future 可以复制，让多个使用者读取同一个结果。两个消费者拿到的是同一份已就绪的计算结果，任务没有被重复执行。网页先交付再取值，本地用两个线程分别等待。',
'auto a=f.get(); auto b=f.get(); // 同一个普通 future 不能领取两次','auto shared=f.share(); auto a=shared.get(); auto b=shared.get();','future','',
`std::promise<int> producer;
auto one=producer.get_future();
auto first=one.share(); // 把读取能力转交给可复制的共享读取端
auto second=first;
producer.set_value(x*2);
std::cout << one.valid() << ' ' << first.get() << ' ' << second.get();`,
'int','输入 x（0～100）。将 future 转成 shared_future 后复制一份，生产者交付 x 的两倍。依次输出原 future 的 valid() 和两个共享读取端各自取到的结果。','6|0 12 12;0|0 0 0;1|0 2 2;100|0 200 200',
'把普通 future 转成共享读取端|原读取端无效|生产者只交付一次结果|共享状态为 12|两份 shared_future 都读取 12','零也是正常结果，不能根据数值判断 future 是否有效。',
'share 之后原 future 还可以 get 吗？|不可以|可以|等任务完成就可以|share 将关联的共享状态转移到返回的对象。','两个 shared_future 副本要生产者写几次？|一次|两次|每次 get 都要写一次|两个读取端观察同一个共享状态。');
localThreads(317,`#include <future>
#include <thread>
#include <iostream>
int main() {
    std::promise<int> out;
    auto result=out.get_future().share();
    int a=0,b=0;
    std::thread left([result,&a]{ a=result.get(); });
    std::thread right([result,&b]{ b=result.get(); });
    out.set_value(12); // 一次交付唤醒两个读者
    left.join();
    right.join();
    std::cout << a << ' ' << b;
}`,'12 12','线程各自保存一份 shared_future 副本，分别写入自己的变量。');
workshop(318,'std::stop_token：请求停止只生效一次','CP.25 CP.31',
'stop_source 管理停止状态，多个 stop_token 副本可以观察这个状态。第一次 request_stop 成功改变状态并返回 true，再次请求返回 false。令牌只能观察停止请求，不能强制结束执行中的操作。网页直接验证停止源，本地实验让 jthread 在检查点退出。',
'bool shouldExit=source.request_stop(); // 再次请求会返回 false','bool shouldExit=token.stop_requested();','stop_token','',
`std::stop_source source;
auto token=source.get_token();
auto copy=token;
int changed=0;
for (int i=0;i<x;++i) changed+=source.request_stop();
// 两个令牌都观察同一个停止状态
std::cout << changed << ' ' << token.stop_requested() << ' ' << copy.stop_requested();`,
'int','输入请求停止的次数 x（0～100）。创建一个停止源并复制它的令牌，连续请求 x 次。输出返回 true 的次数、原令牌和副本的停止状态（1 或 0）。','3|1 1 1;0|0 0 0;1|1 1 1;100|1 1 1',
'第一次请求把状态从未停止改为已请求|成功 1 次|后两次请求都不再改变状态|增加 0 次|两份令牌都能观察到请求','一次都没有请求，两个令牌都保持初始状态。',
'重复请求返回 false 是否代表之前的请求被取消？|不代表|是|由线程调度决定|请求不会被反向撤销，返回值只表示本次是否改变状态。','复制令牌会创建新的停止状态吗？|不会|会|只有第一次复制会|令牌副本继续观察同一个停止状态。',
'O(x+1)，发出 x 次请求。','O(1)，停止源和两个令牌。');
localThreads(318,`#include <thread>
#include <iostream>
int main() {
    bool observed=false;
    std::jthread worker([&](std::stop_token token) {
        while (!token.stop_requested()) std::this_thread::yield();
        observed=true; // 由工作者自己观察并退出
    });
    bool first=worker.request_stop();
    bool again=worker.request_stop();
    worker.join();
    std::cout << first << ' ' << again << ' ' << observed;
}`,'1 0 1','本地用一个短暂轮询展示停止请求。生产系统中的长时间等待应使用可中断的等待机制。');
workshop(319,'co_return：交付协程的最终结果','CP.51 CP.52',
'co_return 表达式调用 promise 的 return_value，把最终结果写入协程帧。示例的 final_suspend 返回 suspend_always，协程完成后仍保留帧，调用方可以先读取结果，再由 Task 析构释放帧。done() 为真后不可再 resume。',
'job.h.resume(); job.h.resume(); // 第二次可能恢复已经结束的协程','if (!job.h.done()) job.h.resume();','coroutine exception',
scoreTask+`
Task settle(int n) {
    if (n==0) co_return -1; // 没有订单时提前结束
    co_return n*3;
}`,
`auto job=settle(x);
bool before=job.h.done();
job.h.resume();
std::cout << before << ' ' << job.h.done() << ' ' << job.h.promise().score;`,
'int','输入订单数 x（0～100）。协程先暂停，恢复后若没有订单就 co_return -1，否则返回 3x。输出恢复前和恢复后的 done()，再输出 promise 保存的最终值。','4|0 1 12;0|0 1 -1;1|0 1 3;100|0 1 300',
'创建任务，停在初始暂停点|done 为假|恢复后执行 co_return，写入结果|score 为 12|协程停在最终暂停点，此时 done 为真','空订单也执行 co_return，只是最终值改为 -1。',
'最终值由谁接收？|promise 的 return_value|线程 join|普通 return 语句|co_return 后的表达式交给承诺对象记录。','done 为真后应当做什么？|读取仍存活的帧，按约定释放|再次 resume|无限循环直到变成假|本例最终暂停点保留帧，Task 的析构函数负责释放。');
