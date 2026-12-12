// 阶段 7–12
workshop(228,'std::variant：实现订单状态机','C.181 C.182',
'用几种互斥类型表示订单的可能状态。variant 同一时刻只保存一个活动值。处理事件之前用 get_if 检查当前类型，只有转换合法才改写状态。替换活动对象后，不能继续使用指向旧值的指针。',
'std::get<Paid>(state); // 未检查当前状态','if (auto* p = std::get_if<Paid>(&state)) use(*p);','variant',
`struct Pending {};
struct Paid { int amount; };
struct Refunded {};`,
`std::variant<Pending,Paid,Refunded> state = Pending{};
for (char e : x) {
    // P 只能把待支付改为已支付；R 只能退已付订单
    if (e == 'P' && std::holds_alternative<Pending>(state)) state = Paid{8};
    if (e == 'R' && std::get_if<Paid>(&state)) state = Refunded{};
}
std::cout << state.index();`,
'line','订单从待支付开始。输入长度 1～100 的事件串，P 表示支付，R 表示退款。只允许待支付→已支付→已退款，其他事件忽略。输出最终状态下标 0、1 或 2。','RPR|2;RP|1;RR|0;PPRP|2;P|1',
'初始待支付，忽略无效退款|Pending|收到付款事件|Paid|最后退款成功，读取状态下标','初次退款被忽略，最后收到付款，停在下标 1。',
'get_if 请求了未激活的类型会怎样？|返回空指针|自动切换状态|总返回零值|指针形式的查询便于在分支中检查类型。','替换活动对象后还能访问原指针吗？|不能|可以|只读时可以|旧对象的寿命可能已经结束，必须重新查询。',
'O(n)，每个事件只触发固定次数的检查。');
workshop(229,'std::any：识别运行时类型','I.4 ES.49',
'any 在运行时保存一个可复制类型的值，读取时需要知道准确类型。把 any 的地址传给 any_cast，匹配时得到指针，不匹配时得到空指针。它不会把字符串自动转换为数字。如果候选类型很少且固定，优先考虑 variant。',
'int n = std::any_cast<int>(box); // 可能类型不匹配','if (auto* p = std::any_cast<int>(&box)) use(*p);','any string','',
`std::any box;
if (x >= 0) box = x;
else box = std::string("missing");
// 指针形式转换失败时可以走备用分支
auto* p = std::any_cast<int>(&box);
std::cout << (p ? *p + 1 : -1);`,
'int','输入 x（−100～100）。非负数放入 any，负数时放入文本 missing。若能取出 int 则输出该数加一，否则输出 −1。','0|1;-3|-1;7|8;1|2',
'按非负分支保存整数零|int|使用指针形式检查类型|匹配|读取整数并加一','负数分支保存字符串，any_cast<int> 返回空指针。',
'any 中保存 long，指针形式读取 int 会得到什么？|空指针|自动缩窄的整数|原对象的 int 引用|any_cast 按类型匹配，不做常规数值转换。','has_value 就能证明保存的是 int 吗？|不能|能|只在值不为零时能|有值只说明容器非空，仍需检查具体类型。');
workshop(230,'std::string_view：只读参数和借用寿命','SL.str.2 F.43',
'string_view 是指针和长度组成的只读视图。复制和截取视图无需复制字符。由调用者持有原字符串，处理期间不能销毁或重分配它。子视图末端不一定有零字符，因此按长度输出，避免把 data() 当作完整的 C 字符串。',
'std::string_view v = std::string("tmp");','std::string owner = "tmp"; std::string_view v = owner;','string_view',
`std::string_view code(std::string_view text) {
    auto pos = text.find('-');
    return text.substr(0, pos); // 找不到时 npos 代表取到末尾
}`,
`// x 一直存活到输出完成
auto prefix = code(x);
std::cout << prefix.size() << ' ' << (prefix.empty() ? "_" : prefix);`,
'line','输入由字母、数字和连字符组成的字符串，长度 1～100。取首个连字符前的前缀；没有连字符则取整串。先输出长度，再输出前缀，空前缀用 _ 表示。','ABC-42|3 ABC;-Z|0 _;Cpp|3 Cpp;A-B-C|1 A',
'让视图借用原字符串|ABC-42|在下标 3 处截断视图|ABC|按视图长度读取前缀','连字符就在首位，得到长度为 0 的视图，按约定输出下划线。',
'截取 string_view 时会复制所有字符吗？|不会|会|只复制一半|子视图只调整起始位置和长度。','返回指向局部 string 的视图有什么风险？|悬空|所有权自动转移|自动变为空串|局部字符串销毁后原存储不再可借用。',
'O(n)，查找首个连字符并输出前缀。','O(1) 额外空间，视图不复制输入。');
workshop(231,'std::filesystem：规范路径并替换扩展名','SL.1 SL.str.1',
'path 用路径组件表示目录和文件名。lexically_normal 只按文字规则折叠点和双点，不探测文件系统，也不能验证权限或符号链接。replace_extension 只替换最后一个扩展名。用 generic_string 统一显示斜杠。',
'file += ".log"; // 旧扩展名还在','file.replace_extension(".log");','filesystem','',
`std::filesystem::path file{x};
// 这里只处理路径文本，不打开文件
file = file.lexically_normal();
file.replace_extension(".log");
std::cout << file.generic_string();`,
'line','输入不超过 100 个字符的相对路径，末项是文件名。按词法消去 . 和可配对的 ..，将最后一个扩展名替换为 .log，没有扩展名时追加。输出规范路径。','a/./b/../car.csv|a/car.log;logs/a.tar.gz|logs/a.tar.log;run|run.log;t/../a.txt|a.log',
'合并目录中的单点|a/b/../car.csv|折叠 b 与双点|a/car.csv|替换文件的最后一个扩展名','a.tar.gz 的扩展名是 .gz，保留 a.tar 部分。',
'lexically_normal 是否要求文件存在？|不要求|必须存在|必须打开文件|它只按路径组件进行词法处理。','给无扩展名的 run 替换成 .log 会怎样？|run.log|.log|保持 run|不存在旧扩展名时会附加新的扩展名。',
'路径长度为 n，按组件处理与输出通常为 O(n)。','O(n)，保存路径和输出文本。');
workshop(232,'编译期分支：提取可选值的类型','T.10 ES.11',
'constexpr 保存能在编译期间确定的判断结果。if constexpr 可以按类型选择要实例化的代码。用一个泛型 Lambda 同时接收整数与 optional<int>，让只对 optional 有效的 value_or 留在专用分支。是否有值仍要在运行时检查。',
'if (isNumber) return v; else return v.value_or(0);','if constexpr (isNumber) return v; else return v.value_or(0);','type_traits optional utility','',
`auto read = [](auto v) {
    constexpr bool isNumber = std::is_same_v<decltype(v),int>;
    if constexpr (isNumber) return v;
    else return v.value_or(0);
};
std::optional<int> extra;
if (x > 0) extra = x;
// 结构化绑定得到两种不同的静态类型
auto [base,bonus] = std::pair{3,extra};
std::cout << read(base) + read(bonus);`,
'int','输入 x（−100～100），基础值为 3，只有正数 x 才被保存为可选奖励。按静态类型选择读取方式，输出二者之和。','4|7;-2|3;0|3;1|4',
'对 int 选择直接返回分支|3|对 optional 选择 value_or 分支|4|将基础值与奖励相加','奖励为空，value_or(0) 提供默认值 0。',
'决定编译分支的是什么？|参数的静态类型|用户输入的数字|是否已经输出|每种参数类型实例化时都能确定类型判断结果。','optional 是否有值可以由类型单独决定吗？|不可以|可以|只在类型是 int 时可以|类型只描述可能为空，实际状态要运行时检查。');

// 阶段 8
workshop(233,'类模板参数推导：从构造实参得到类型','T.1 T.41',
'类模板在实例化后才是具体类型。构造实参可以为编译器提供推导线索。Box b(x) 根据构造参数推导 T，Box<long> 则显式指定。成员函数复用同一个类型参数，保留容器中值的静态类型。',
'Box b; // 缺少用于推导的实参','Box b(x);','type_traits',
`template<class T>
struct Box {
    T value;
    explicit Box(T v) : value(v) {}
    T twice() const { return value + value; }
};`,
`Box a(x); // 由 int 实参推导出 Box<int>
static_assert(std::is_same_v<decltype(a), Box<int>>);
std::cout << a.twice();`,
'int','输入整数 x（−1000～1000）。实现类模板 Box，让构造实参推导出类型，用成员函数输出存入值的两倍。','4|8;-2|-4;0|0;10|20',
'由 int 实参推导模板参数|T=int|初始化成员|value=4|调用成员函数让值与自身相加','−2 仍然推导成 int，自身相加得到 −4。',
'Box a(2.0) 推导出的类型是？|Box<double>|Box<int>|double|2.0 的类型是 double，构造函数为推导提供线索。','没有初值时本课的 Box b 能自动推导吗？|不能|能，默认 int|能，默认 double|这个模板既无默认类型也无无参构造。');
workshop(234,'读懂 STL 模板接口与推导错误','T.3 T.42',
'阅读模板报错时，先定位自己调用的那一行，再找编译器列出的候选与实际参数类型。std::max 的两个值参数需要推导为同一 T。int 和 long 分别推导出不同结果时，在调用前把两者准确转换到共同类型。按值保存结果可避免借用临时量。',
'auto high = std::max(x, 10L);','auto high = std::max(static_cast<long>(x), 10L);','algorithm vector','',
`std::vector<int> scores{x, 10};
// 两个位置都推导为 long；按值保存比较结果
auto high = std::max(static_cast<long>(scores.front()), 10L);
std::cout << high;`,
'int','输入 x（−1000～1000）并存进 vector<int>，将它与 long 类型的 10 比较，输出较大值。','7|10;12|12;10|10;-2|10',
'从 vector 读出 int|7|转换并用同一个 long 类型比较|7L 10L|按值保存最大值','两个参数类型一致后，较大值是 12。',
'max(x,10L) 推导冲突发生在哪里？|同一 T 被推成两种类型|没有比较运算符|函数名太短|推导先收集实参类型，不能依赖后续隐式转换来消除矛盾。','哪个操作能避免保存对临时值的引用？|用 auto 按值接收|永远用 const auto&|返回临时对象的地址|两个值版本的 max 返回引用，按值接收能在完整表达式结束前复制结果。');
workshop(235,'可变参数模板：展开参数包','T.100 T.101',
'template<class... T> 声明类型包，函数形参 T... values 接收相同数量的实参。sizeof...(values) 在编译期给出个数。把模式写在省略号之前会为每个实参生成一项。用固定数组收集展开结果，再按顺序遍历。',
'auto n = sizeof(values);','auto n = sizeof...(values);','array',
`template<class... T>
int price(T... values) {
    // 对每个实参都加上手续费 1
    std::array<int,sizeof...(values)> bills{(static_cast<int>(values)+1)...};
    int total = 0;
    for (int v : bills) total += v;
    return total;
}`,
`std::cout << price() << ' ' << price(x,2L,3);`,
'int','输入 x（0～1000）。每笔金额都加 1 元手续费，先输出无订单的总额，再输出 x、2、3 三笔的总额。','4|0 12;0|0 8;1|0 9;10|0 18',
'空参数包生成零长度 array|0|非空参数包展开三次|5 3 4|分别汇总两次调用','金额为 0 的订单仍产生 1 元手续费，三笔合计为 8。',
'sizeof...(values) 统计什么？|实参数量|每项字节数|所有金额之和|参数包长度是编译期已知的整数。','空包展开会产生几项？|0|1|无法使用零长度 array|std::array<int,0> 合法，空区间不会进入循环。',
'O(k)，k 为参数个数。','O(k)，数组保存展开后的金额。');
workshop(236,'完美转发：保留调用者的值类别','F.19 T.11',
'在推导语境中，T&& 可接收左值或右值。形参有名字，在函数体中直接使用时是左值。std::forward<T> 根据推导出来的 T 恢复原值类别，让下游重载知道调用者传来的是原对象还是临时值。只在最后一次使用时转发。',
'return route(std::move(v)); // 把左值也转为将亡值','return route(std::forward<T>(v));','utility',
`int route(int& n) { return n+1; }
int route(int&& n) { return n+5; }
template<class T>
int relay(T&& v) {
    return route(std::forward<T>(v)); // 恢复实参类别
}`,
`std::cout << relay(x) << ' ' << relay(x+0);`,
'int','输入 x（−100～100）。左值重载返回参数加 1，右值重载返回参数加 5。用同一转发函数输出传入 x 和 x+0 的结果。','3|4 8;0|1 5;-1|0 4;5|6 10',
'把具名 x 转发为左值|4|把表达式 x+0 转发为右值|8|依次输出两个重载的结果','虽然两个实参的值都是 0，值类别不同，分别加 1 和 5。',
'形参 v 声明为 T&&，表达式 v 本身是什么？|左值|纯右值|一定是将亡值|具名变量表达式是左值，必须按 T 选择如何转交。','如果总写 move(v) 会怎样？|左值也可能匹配右值重载|仍保留左值|一定编译失败|move 直接转换为将亡值，不能代替转发。');

// 阶段 9
workshop(237,'type_traits：移除限定再判断类型','T.11 T.41',
'类型特征在编译期回答类型相关问题。decltype 得到声明类型，remove_cvref_t 先去掉引用，再去掉顶层 const 和 volatile。is_integral_v 检查是否属于整数类型，is_same_v 检查两种类型是否相同。类型变换不会修改实际对象。',
'std::is_integral_v<const int&> // 结果为 false','std::is_integral_v<std::remove_cvref_t<const int&>>','type_traits','',
`const int& ref = x;
using Raw = decltype(ref);
using Value = std::remove_cvref_t<Raw>;
static_assert(std::is_same_v<Value,int>);
// 原引用类型本身不属于整数类型
std::cout << std::is_integral_v<Raw> << ' '
          << std::is_integral_v<Value> << ' ' << ref;`,
'int','输入整数 x（−100～100），用 const int& 借用。依次输出引用类型、移除限定和引用后的类型是否为整数（1 或 0），最后输出 x。','7|0 1 7;0|0 1 0;-1|0 1 -1;3|0 1 3',
'取得 ref 声明的类型|const-int引用|去掉引用和顶层常量限定|int|分别输出类型判断和原值','数值改成 0 不会改变静态类型，因此前两项仍为 0 和 1。',
'remove_cvref_t<const long&> 是什么？|long|const long&|long&|移除引用与顶层限定后保留基础类型。','类型特征会修改 ref 绑定的对象吗？|不会|会清零|会解除绑定|类型计算只产生新类型或常量，不会改写实例。');
workshop(238,'折叠表达式：结合方向和空包','T.100 T.101',
'折叠表达式把参数包按运算符逐步合并。二元左折叠 (初值 - ... - 参数包) 从左到右加括号，右折叠 (参数包 - ... - 初值) 从右侧结合。减法不满足结合律，两种结果经常不同。空包时这两种二元折叠都返回初值。',
'return (... - values); // 空包缺少初值','return (0 - ... - values);','',
`template<class... T>
int left(T... values) { return (0 - ... - values); }
template<class... T>
int right(T... values) { return (values - ... - 0); }`,
`// 显式写出左右两种结合方向
std::cout << left(x,2) << ' ' << right(x,2) << ' ' << left();`,
'int','输入 x（−100～100）。对 x 和 2 用减法及初值 0 分别作左折叠、右折叠，最后执行一次空包左折叠，输出三个结果。','5|-7 3 0;0|-2 -2 0;2|-4 0 0;-3|1 -5 0',
'左折叠计算 (0−5)−2|-7|右折叠计算 5−(2−0)|3|空包返回初值，输出三项','两种结合方向在 x 为 0 时都得到 −2，空包仍返回 0。',
'右折叠 x、2 与初值 0 如何结合？|x−(2−0)|(0−x)−2|0−(x−2)|省略号右边是初值时从右向左加括号。','带初值的二元折叠处理空包时返回什么？|初值|最后一项|固定为 1|没有要合并的项时只剩初始操作数。');
workshop(239,'stable_sort：保留同分队员的原次序','C.160 SL.1',
'普通 sort 不保证等价元素的相对次序，stable_sort 则保留它。若比较器只按分数比较，同分时两个方向都必须返回 false。记录原来的编号用于观察次序，不把编号作为额外排序条件。',
'return a.score >= b.score;','return a.score > b.score;','algorithm vector',
'struct Player { int score; int id; };',
`std::vector<Player> team;
int id = 0;
for (int score; in >> score; ) team.push_back({score,++id});
// 同分不加额外规则，保留输入顺序
std::stable_sort(team.begin(),team.end(),[](const auto& a,const auto& b){
    return a.score > b.score;
});
for (const auto& p : team) std::cout << p.id << ' ';`,
'stream','输入 1～100 名队员的成绩（0～100），编号从 1 按输入顺序分配。用 stable_sort 按成绩降序排列，同分保持原顺序，输出编号。','3 8 3 8|2 4 1 3;5 5 5|1 2 3;2 1|1 2;0 4 1|2 3 1',
'给四名队员记录原编号|1 2 3 4|两个 8 分队员保持相对次序排在前面|2 4|两个 3 分队员依次跟上','所有项等价，稳定排序保留全部原编号次序。',
'同分时正确比较器返回什么？|两个方向都为假|两个方向都为真|随机|严格弱序要求任何元素不能排在自己之前。','std::sort 一定打乱等价元素吗？|不一定，但没有稳定性保证|一定|保证稳定|不能凭一次观察推断排序算法的稳定性。',
'有足够辅助内存时 O(n log n)，否则比较次数可到 O(n log² n)。','O(n) 存放队员记录，排序可能另用线性缓冲区。');
workshop(240,'set_union 与 set_intersection：重复值算几次','SL.1 ES.1',
'集合算法要求两个区间按同一规则排好序。对某个值，若左边有 a 个、右边有 b 个，并集保留较大的重数，交集保留较小的重数。merge 会留下 a+b 个。输出向量要与输入分开。',
'std::merge(a.begin(),a.end(),b.begin(),b.end(),out); // 并集不能直接归并','std::set_union(a.begin(),a.end(),b.begin(),b.end(),out);','algorithm iterator vector','',
`std::vector<int> a{1,2,2}, b, u, common;
for (int n; in >> n; ) b.push_back(n);
// 两个输入均非降序，结果写入独立向量
std::set_union(a.begin(),a.end(),b.begin(),b.end(),std::back_inserter(u));
std::set_intersection(a.begin(),a.end(),b.begin(),b.end(),std::back_inserter(common));
std::cout << u.size() << ' ' << common.size();`,
'stream','A 为 1、2、2。输入一个非降序序列 B（1～100 项，值在 0～100）。用集合算法输出保留重数的并集与交集长度。','2 2 2 4|5 2;1 2|3 2;4 5|5 0;1 2 2|3 3',
'统计两边数字 2 的重数|2 3|并集选择较大重数并保留独有项|1 2 2 2 4|交集只有两个 2，依次输出长度','B 的两项都能在 A 中配对，交集长度 2，并集保留 A 的三个元素。',
'同一值左边两份、右边三份，并集含几份？|3|2|5|并集取两侧出现次数的最大值。','为什么不能随意传入未排序序列？|算法依赖按相同规则排序|会自动先排序|只因为数组太短|两个当前位置的先后关系决定该推进哪一侧。',
'O(n+m)，两个有序区间各扫描常数次。','O(n+m)，存放输出。');
workshop(241,'set_difference 与对称差集','SL.1 ES.1',
'左差集 A−B 从 A 的重数中扣掉能和 B 配对的份数，下限为零。对称差集还保留 B 中未配对的部分，所以每个值剩下两侧重数之差的绝对值。先明确是否区分方向，再挑算法。',
'std::set_difference(a.begin(),a.end(),b.begin(),b.end(),out); // 漏掉右侧独有项','std::set_symmetric_difference(a.begin(),a.end(),b.begin(),b.end(),out);','algorithm iterator vector','',
`std::vector<int> a{1,2,2}, b, left, either;
for (int n; in >> n; ) b.push_back(n);
// 左差集有方向，对称差集保留双方无法配对的元素
std::set_difference(a.begin(),a.end(),b.begin(),b.end(),std::back_inserter(left));
std::set_symmetric_difference(a.begin(),a.end(),b.begin(),b.end(),std::back_inserter(either));
std::cout << left.size() << ' ' << either.size();`,
'stream','A 为 1、2、2。输入非降序序列 B（1～100 项，值在 0～100）。按重数配对，依次输出 A−B 的长度与对称差集长度。','2 3|2 3;1 2 2|0 0;2 2 2|1 2;4|3 4',
'配对一个 2，左侧还剩两项|1 2|加入右侧未配对的 3|1 2 3|输出两个结果的长度','两边序列完全相同，所有元素都配对，两种结果都为空。',
'左边两个 2，右边三个 2，A−B 中剩几个 2？|0|1|2|左侧差集不会出现负的重数。','交换 A 和 B 后什么一定不变？|对称差集|左差集|第一个区间长度|对称差集保留双方未配对项，与方向无关。',
'O(n+m)，分别线性扫描两序列。','O(n+m)，保存输入与结果。');
workshop(242,'partial_sort：只排出最小的几项','SL.1 Per.1',
'partial_sort(first,middle,last) 将最小的一段按从小到大排到 [first,middle)，其余元素的顺序没有保证。需要前 k 名的完整顺序时，令 middle 为 begin()+k。先根据实际长度裁剪 k，避免构造越界迭代器。',
'auto middle = a.begin()+3; // 可能不足三项','auto middle = a.begin()+std::min<std::size_t>(3,a.size());','algorithm vector','',
`std::vector<int> a;
for (int n; in >> n; ) a.push_back(n);
auto middle = a.begin() + std::min<std::size_t>(3,a.size());
// 前缀有序，后缀无须再排
std::partial_sort(a.begin(),middle,a.end());
for (auto it=a.begin(); it!=middle; ++it) std::cout << *it << ' ';`,
'stream','输入 1～100 个 0～1000 的整数。用 partial_sort 从小到大输出最小的三项，不足三项则全部输出，保留重复值。','6 2 4 1 9|1 2 4;7 3|3 7;5|5;1 1 1 0|0 1 1',
'根据实际长度确定前缀大小|3|选出最小三项并排好顺序|1 2 4|只输出前缀','只有两项，middle 等于 end，两项都要排好。',
'得到三个最小值的有序前缀时 middle 应该在哪里？|begin()+3|begin()+2|begin()+1|middle 是前缀尾后位置。','后缀也保证排好序吗？|不保证|保证升序|保证降序|算法只承诺指定前缀的结果。',
'所求 k 项一般为 O(n log(k+1))，这里 k≤3，因此是 O(n)。','O(n) 保存输入，排序在原区间进行。');
workshop(243,'nth_element：只定位第 K 小','SL.1 Per.1',
'要第 k 小的值且不需要前 k 项内部有序时，可以传入 begin()+k−1。nth_element 把目标位置变成完整排序后应有的值，同时使前段没有元素大于后段的元素。重复值分别占据位置。先确认目标位置存在。',
'auto pos = a.begin()+k; // k 从 1 计数','auto pos = a.begin()+(k-1);','algorithm vector','',
`std::vector<int> a;
for (int n; in >> n; ) a.push_back(n);
// 第三小对应从零开始的下标 2
auto pos = a.begin()+2;
std::nth_element(a.begin(),pos,a.end());
std::cout << *pos;`,
'stream','输入 3～100 个绝对值不超过 1000 的整数，输出第三小的值，重复值分别计数。','7 1 4 2 9|4;2 2 2|2;9 0 -1|9;4 2 2 1|2',
'把第三小换成零基下标|2|统计比 4 小的两项|1 2|目标位置的值是 4，无需排序两侧','所有数相同，第三项仍为 2。',
'第四小对应的目标下标是多少？|3|4|5|名次从 1 开始，下标从 0 开始。','能直接把 nth 前面的项当成升序结果吗？|不能|总能|仅数字可以|划分保证相对分区关系，区间内部不保证有序。',
'平均 O(n)，只要求定位目标。','输入保存 O(n)，算法原地划分。');
workshop(244,'手写堆下沉：移除最大值','SL.con.3 ES.65',
'大顶堆中父节点不小于孩子。删除堆顶时，把末项放到根再缩短数组。每次比较左右孩子，选择较大的一个，只有父节点更小时才交换。先检查右孩子是否存在，只有左孩子也必须处理。',
'if (a[r] > a[l]) ++l;','if (r < a.size() && a[r] > a[l]) ++l;','vector utility','',
`std::vector<int> a;
for (int n; in >> n; ) a.push_back(n);
a[0] = a.back();
a.pop_back();
std::size_t p = 0;
while (2*p+1 < a.size()) {
    auto c = 2*p+1; // 先选择左孩子
    if (c+1 < a.size() && a[c+1] > a[c]) ++c;
    if (a[p] >= a[c]) break;
    std::swap(a[p],a[c]);
    p = c;
}
for (int v : a) std::cout << v << ' ';`,
'stream','输入按层序存放的合法大顶堆（2～100 项，值在 0～1000）。移除堆顶，用末项补根并下沉，两孩子相等优先选左侧，父节点不小于较大孩子即停止。输出调整后的数组。','9 7 6 4 2|7 4 6 2;5 2|2;9 5 7 1|7 5 1;8 6 6 3|6 3 6;8 4 1|4 1',
'末项补根并缩短数组|2 7 6 4|与较大孩子 7 交换|7 2 6 4|继续与唯一孩子 4 交换','删除根后只剩 2，没有孩子，直接结束。',
'下沉时为什么优先选较大孩子？|使新的父节点不小于两个孩子|保证数组升序|为了交换更多次|与较小者交换可能让另一个孩子仍大于父节点。','只剩左孩子时应怎么办？|比较左孩子|直接结束|仍然读取右孩子|判断左孩子存在后，还须单独检查右孩子边界。',
'下沉本身 O(log n)，加上读写整个数组共 O(n)。','O(n) 保存堆，下沉额外 O(1)。');

// 阶段 10
function localThreads(id,source,expected,description){
  nativeChapters.set(id,{native:description,files:[
    ['main.cpp',source],['编译运行','g++ -std=c++20 -pthread main.cpp -o demo && ./demo'],['预期输出',expected]
  ]});
}
workshop(245,'noexcept：先检查回调契约','F.6 E.12',
'noexcept 写在函数声明上，表示异常不能逃出该函数。noexcept(表达式) 是另一种用法，编译期判断表达式是否潜在抛出，不真正执行它。线程入口必须自己处理可能逃出的异常，外层 join 不会代替它捕获。',
'void run() noexcept { might_throw(); }','void run() { might_throw(); } // 同步调用方负责捕获异常','',
`int fast(int n) noexcept { return n+1; }
int normal(int n) { return n+1; }`,
`// 仅检查声明，两个表达式都不改变 x
bool safe = noexcept(fast(x));
bool uncertain = noexcept(normal(x));
std::cout << safe << ' ' << uncertain << ' ' << fast(x);`,
'int','输入 x（0～100）。有两个返回 x+1 的函数，只有 fast 声明 noexcept。依次输出两个调用的 noexcept 判断（1 或 0）和 fast 的实际结果。','4|1 0 5;0|1 0 1;9|1 0 10',
'查询已声明 noexcept 的调用|1|查询没有该声明的普通调用|0|最后真正调用 fast 一次','两项契约不随输入变动，fast(0) 返回 1。',
'noexcept(fast(x)) 会执行函数体吗？|不会|会|仅输入非零时会|表达式处于不求值语境，检查的是异常规范。','异常逃出 noexcept 函数会发生什么？|调用 std::terminate|join 捕获|返回默认值|只有能履行无异常契约时才应承诺 noexcept。');
workshop(246,'lock_guard 和 unique_lock：控制锁的持有期','CP.20 CP.43',
'固定作用域内保护共享状态时用具名 lock_guard。需要提前解锁、延迟加锁或配合条件变量时，用 unique_lock。锁内只复制必要数据，把输出移到解锁后。网页运行真实锁对象的单线程操作，本地实验再让两个线程争用同一把锁。',
'std::lock_guard<std::mutex>{m}; // 临时对象马上析构','std::lock_guard guard(m);','mutex','',
`std::mutex m;
{
    std::lock_guard guard(m);
    ++x;
} // guard 离开作用域，自动解锁
std::unique_lock lock(m);
int snapshot = x;
lock.unlock(); // 输出不会延长临界区
std::cout << snapshot << ' ' << lock.owns_lock();`,
'int','输入计数 x（0～100）。在 lock_guard 保护下加一，再用 unique_lock 取快照并提前解锁。输出快照和解锁后的 owns_lock()。','3|4 0;0|1 0;8|9 0',
'在第一段临界区加一|x=4|退出作用域，第二把锁对象获得同一互斥量|已持锁|取快照后解锁并输出','初值 0 加一为 1，显式解锁后 owns_lock 为假。',
'哪种锁对象直接支持 unlock？|unique_lock|lock_guard|两种都不支持|unique_lock 记录所有权状态，允许提前释放。','创建无名临时 lock_guard 有什么问题？|语句结束就解锁|永远不解锁|导致双重加锁|应使用有名字的局部对象覆盖完整临界区。');
localThreads(246,`#include <thread>
#include <mutex>
#include <iostream>
int main() {
    std::mutex m;
    int count=3;
    auto add=[&]{ std::lock_guard guard(m); ++count; };
    std::thread a(add), b(add);
    a.join(); b.join(); // 等两个更新结束再读取
    std::unique_lock lock(m);
    int snapshot=count;
    lock.unlock();
    std::cout << snapshot << ' ' << lock.owns_lock();
}`,'5 0','本地用两个线程分别加一，join 后再读快照。对照网页中一次加一的结果。');
workshop(247,'std::async 与 future：启动策略和 get','CP.31 CP.60',
'async 返回一个 future，把发起计算和取得结果分开。launch::deferred 推迟到首次非定时等待时在等待者线程执行，launch::async 则安排独立线程。get 取走结果，普通 future 随后不再关联该状态。网页使用延迟策略，本地对照异步策略。',
'int a = result.get(), b = result.get();','int a = result.get(), b = a;','future','',
`// 捕获副本，任务读取创建时的数值
auto result = std::async(std::launch::deferred,[x]{ return x*x; });
++x;
int value = result.get();
std::cout << value << ' ' << result.valid();`,
'int','输入 x（−100～100）。按值捕获 x 创建延迟平方任务。外部 x 加一后取回任务结果，输出结果和 get 后 future 是否有效。','4|16 0;0|0 0;-3|9 0;2|4 0',
'闭包保存 x 的副本|4|外部变量递增|外部5|调用 get 计算原值平方并消费结果','任务保存的是 0，外部自增不影响它；get 后 valid 为假。',
'强制延迟策略在何处执行本例任务？|调用 get 的线程|必须新建线程|编译期|显式 deferred 让任务等到首次非定时等待时再运行。','普通 future 调用 get 后可以再 get 一次吗？|不能|可以|只对整数可以|取走结果后 future 不再持有共享状态，需要多次读取可考虑 shared_future。');
localThreads(247,`#include <future>
#include <iostream>
int main() {
    int x=4;
    auto task=std::async(std::launch::async,[x]{ return x*x; });
    ++x; // 任务拥有自己的副本
    int answer=task.get();
    std::cout << answer << ' ' << task.valid();
}`,'16 0','本地改为 launch::async，按值捕获仍保证任务看到创建时的副本。');
workshop(248,'std::promise：将结果交给等待者','CP.31 CP.60',
'promise 负责写入，future 负责等待和取回，二者通过共享状态相连。先取得 future，再把 promise 移交给工作者。一个状态只能完成一次。若在同一个线程先 get 再写入，会阻塞自己。网页先写后取，本地实验由子线程交付。',
'auto n = result.get(); producer.set_value(3);','producer.set_value(3); auto n = result.get();','future utility','',
`std::promise<int> producer;
auto result = producer.get_future();
auto worker = std::move(producer); // 转移写端
worker.set_value(x+2);
std::cout << result.get();`,
'int','输入工作量 x（0～100），将 promise 移交给工作者并写入 x+2，接收方用 future 获取并输出结果。','5|7;0|2;1|3;8|10',
'为 promise 取得读取端|未就绪|转移写入端并交付计算结果|已就绪|读取共享状态中保存的值','输入为 0，工作者交付 2，接收方取得 2。',
'哪一端调用 set_value？|promise|future|mutex|写入者完成共享状态，读取者通过 future 等待。','同一状态可以连续交付两次成功结果吗？|不可以|可以|只在不同线程时可以|一次性交付完成后不能再次设置该结果。');
localThreads(248,`#include <future>
#include <thread>
#include <iostream>
#include <utility>
int main() {
    std::promise<int> p;
    auto value=p.get_future();
    std::thread worker([out=std::move(p)]() mutable {
        out.set_value(5+2); // 写入端归工作线程
    });
    std::cout << value.get();
    worker.join();
}`,'7','本地将写入端移动给工作线程。即使主线程先调用 get，工作线程也能完成交付。');
workshop(249,'并发任务划分：分段计算再合并','CP.2 CP.3',
'给每个任务一个半开下标区间。两个区间在中点衔接，既不重叠也不遗漏。工作者各自保存局部和，最后由主线程汇总，避免多个线程同时写同一普通变量。网页验证分段与归并，本地用两个异步任务执行。',
'total += v; // 两个线程无同步地修改同一变量','int left = a.get();\nint right = b.get();\nint total = left + right; // 主线程合并','vector numeric','',
`std::vector<int> a;
for (int n; in >> n; ) a.push_back(n);
auto mid = a.begin()+a.size()/2;
// 两个半开区间没有重复下标
int left = std::accumulate(a.begin(),mid,0);
int right = std::accumulate(mid,a.end(),0);
std::cout << left << ' ' << right << ' ' << left+right;`,
'stream','输入 1～100 个绝对值不超过 100 的整数。前 ⌊n/2⌋ 个交给任务 A，其他交给 B。输出 A、B 的局部和以及总和。','1 2 3 4 5|3 12 15;8|0 8 8;-1 1|-1 1 0;0 0 2|0 2 2',
'按长度 5 确定分界点|下标2|分别汇总左右区间|3 12|由主线程合并两个结果','只有一项，左区间为空，空区间和为 0，右区间得到 8。',
'奇数个元素多出的一项分到哪里？|右侧|左侧|丢弃|左侧只取向下取整的一半，右侧覆盖到末尾。','为什么不要并发写普通 total？|会发生数据竞争|一定计算更快|数据会自动同步|多个线程对同一非原子对象的冲突访问必须同步。',
'O(n) 总工作量，每项参与一次求和。','输入 O(n)，每个任务的局部和 O(1)。');
localThreads(249,`#include <future>
#include <numeric>
#include <vector>
#include <iostream>
int main(){
    const std::vector<int> a{1,2,3,4,5};
    auto mid=a.begin()+a.size()/2;
    auto sum=[](auto b, auto e){ return std::accumulate(b,e,0); };
    auto l=std::async(std::launch::async,sum,a.begin(),mid);
    auto r=std::async(std::launch::async,sum,mid,a.end());
    int x=l.get(), y=r.get(); // 取回前保持输入存活且只读
    std::cout << x << ' ' << y << ' ' << x+y;
}`,'3 12 15','本地让两个任务只读同一向量，完成后再合并。');

// 阶段 11
workshop(250,'requires 表达式：检查一个类型能做什么','T.10 T.11',
'concept 为一组编译期要求命名。requires 表达式可以描述成员调用是否存在以及结果是否满足要求。requires 子句把约束附加到函数模板上。不满足时可以让另一个重载处理，避免在函数体深处才触发错误。',
'template<class T> int sizeOf(T v){ return v.size(); }','template<class T> requires Sized<T> int sizeOf(const T& v);','concepts string',
`template<class T>
concept Sized = requires(const T& v) {
    { v.size() } -> std::convertible_to<int>;
};
template<class T> requires Sized<T>
int length(const T& v) { return static_cast<int>(v.size()); }
int length(int) { return -1; }`,
`// 同名调用按类型选择满足约束的版本
std::cout << length(x) << ' ' << length(7);`,
'line','输入一行不超过 200 个 ASCII 字符，定义要求 size() 可转为 int 的概念。输出该行长度，再输出整数 7 调用备用重载时的结果 −1。','Ticket|6 -1;|0 -1;a b|3 -1;X|1 -1',
'编译器检查 string 的 size 成员|满足约束|整数不满足 Sized，选择备用重载|返回−1|依次输出两个调用结果','空字符串仍支持 size()，其长度为 0。整数仍走备用版本。',
'concept 在何时判断？|编译期间|读入文本时|输出时|检查的是类型允许的表达式，与运行期长度无关。','要求不满足时约束模板会怎样？|不作为可行候选|强制调用|自动增加成员|重载决议仍可选择其他合适的函数。');
workshop(251,'ranges：惰性管道只取需要的结果','ES.71 SL.1',
'views::filter 用条件筛选，views::transform 对通过的元素计算新值，views::take 限制输出数量。构造视图通常不立即生成所有结果。遍历过程中才按需求值，底层容器要一直保持有效。不要依赖谓词调用的精确次数。',
'auto bad(){ std::vector<int> a{2}; return a | std::views::take(1); }','auto first = a | std::views::take(1); // 保持 a 存活','ranges vector','',
`std::vector<int> a;
for (int n; in >> n; ) a.push_back(n);
// 组合视图，读取时才计算被选中元素的平方
auto first = a | std::views::filter([](int n){ return n%2==0; })
               | std::views::transform([](int n){ return n*n; })
               | std::views::take(2);
int sum = 0;
for (int n : first) sum += n;
std::cout << sum;`,
'stream','输入 1～100 个绝对值不超过 100 的整数，用视图按原顺序取前两个偶数的平方和。少于两个就取全部偶数。','3 4 1 2 8|20;1 3|0;6|36;-2 -4 6|20',
'筛选到第一个偶数并平方|16|继续找到第二个偶数并平方|4|只累计这两项','没有偶数通过筛选，循环一次也不进入，累加器保留初值。',
'take 放在 filter 之前会改变含义吗？|可能改变|从不|只在空输入改变|先取两个输入再筛偶数，可能漏掉后面的偶数。','借用局部容器的视图能在容器销毁后继续使用吗？|不能|可以|仅能迭代一次|视图不拥有这个左值容器，必须保证底层对象存活。',
'O(n)，最坏遍历完整输入。','O(n) 存放原序列，视图与累加器额外 O(1)。');
workshop(252,'std::span：传递连续子区间','F.24 SL.con.3',
'span 把连续存储的起点和长度一起传入函数。span<const int> 允许读取但禁止通过它改写元素。subspan(offset,count) 从给定偏移开始取 count 项，调用前必须确认两端有效。切片不会复制元素，也不会延长原容器寿命。',
'auto mid = a.subspan(1,a.size());','auto mid = a.subspan(1,a.size()-2); // 已确认至少两项','span vector',
`int inside(std::span<const int> a) {
    if (a.size() <= 2) return 0;
    int sum = 0;
    // 去掉头尾，各排除一个元素
    for (int v : a.subspan(1,a.size()-2)) sum += v;
    return sum;
}`,
`std::vector<int> a;
for (int v; in >> v; ) a.push_back(v);
std::cout << inside(a);`,
'stream','输入 1～100 个绝对值不超过 100 的整数。用只读 span 求去掉首尾后的内部元素之和，不足三项输出 0。','9 2 3 4 8|9;7 1|0;2|0;4 -3 5|-3',
'读取视图长度|5|从位置 1 取中间三项|2 3 4|累加内部元素','长度只有 2，切片前直接返回 0。',
'span<const int> 是否拥有底层内存？|不拥有|拥有|只拥有首项|视图保存的是访问连续区间所需的信息。','为什么对短序列提前返回？|避免无效切片和长度下溢|要求偶数长度|让容器扩容|size 是无符号数，小于 2 时直接减 2 会得到错误的大数。',
'O(n)，遍历区间一次。','输入容器 O(n)，函数内额外 O(1)。');
workshop(253,'std::format：宽度、补零与对齐','SL.1 SL.io.3',
'format 将参数按格式说明写入新字符串，不会直接输出。花括号对应替换字段，冒号后的 04d 表示十进制、最小宽度 4、左侧补零。宽度是下限，较长的数字不会被截断。固定格式字符串能在编译时检查类型。',
'std::format("{:d}", "12"); // 字符串不是整数','std::format("{:04d}", 12);','format','',
`// 生成字符串后再输出，方便继续拼接或记录
auto code = std::format("T-{:04d}", x);
std::cout << code;`,
'int','输入编号 x（0～99999），用 format 生成 T- 开头、数字部分至少 4 位且左侧补零的票号，输出完整票号。','7|T-0007;12345|T-12345;0|T-0000;99|T-0099',
'取编号的十进制数字|7|按最小宽度补零|0007|加上固定前缀','原编号已有五位，最小宽度不截断它。',
'format 返回什么？|字符串|整数|输入流|返回的字符串可保存或继续交给输出流。','宽度 4 遇到五位整数怎么办？|保持五位|截掉首位|截掉末位|字段宽度是最小值，不是最大长度。');
workshop(254,'三路比较：按声明顺序比较复合键','C.86 C.160',
'把 <=> 声明为 default，可以让编译器逐个比较基类和成员。前一项不相等就不需要后面的键。对整数成员的比较结果可与零比较读取相对次序，也可直接使用派生出的 <、> 等运算。',
'return a.row < b.row && a.col < b.col;','return (a <=> b) < 0;','compare',
`struct Seat {
    int row, col;
    auto operator<=>(const Seat&) const = default;
};`,
`int row, col;
if (!(in >> row >> col)) return 0;
// 行相同才轮到比较列
auto order = Seat{row,col} <=> Seat{2,5};
std::cout << (order<0 ? -1 : order>0 ? 1 : 0);`,
'stream','输入两个 0～100 的整数行号与列号。按先行后列与座位 (2,5) 比较，小于、相等、大于分别输出 −1、0、1。','2 3|-1;2 5|0;1 9|-1;3 1|1',
'比较行号|相等|比较列号 3 与 5|小于|将比较类别映射为整数','两项都相同，比较结果与零相等。',
'比较 (1,9) 和 (2,1) 的第一决定项是什么？|行号|列号|两个数的和|默认比较按声明顺序，首个不等的成员决定先后。','三路比较结果应该如何检查？|与零比较|当成数组下标|总是当成布尔值|比较类别对象表示次序，不能直接当任意整数使用。');
workshop(255,'constinit：固定初始化时机','Con.5 ES.25',
'constinit 用在具有静态或线程存储期的变量上，要求它进行静态初始化。初始值在程序开始前就准备好，运行时仍可更新。如果同时需要只读语义，应另行使用 const 或 constexpr。它也不保证线程同步。',
'void f(){ constinit int n=1; } // 自动存储期','constinit int n=1; // 命名空间作用域','',
`constinit int serial = 100; // 静态初始化，运行时可修改`,
`int old = serial;
serial += x;
std::cout << old << ' ' << serial;`,
'int','定义静态初始化的序号 100，输入增量 x（0～1000），输出修改前和修改后的序号。','4|100 104;0|100 100;1|100 101;33|100 133',
'完成静态初始化|100|进入 main 后读入增量|4|把增量写回并输出新旧值','允许写入零增量，序号保持原值。',
'constinit 是否让变量只读？|不会|会|只有全局变量会|它约束初始化时机，并未给类型增加 const。','能否给普通自动局部变量加 constinit？|不能|可以|只要是 int 就可以|constinit 要求静态或线程存储期。');
workshop(256,'consteval：让调用在编译期完成','F.4 Con.5',
'consteval 声明立即函数。普通调用点要提供能在编译期求值的实参。constexpr 函数则可以在合适的上下文中参与常量计算，也可以处理运行时输入。把固定倍率与用户输入分开，能看出两者承担的不同工作。',
'auto scale = twice(x); // x 来自输入','constexpr int scale = twice(3);','',
`consteval int twice(int n) { return n*2; }
constexpr int add(int n,int k) { return n+k; }`,
`constexpr int scale = twice(3); // 编译期确定
static_assert(scale == 6);
std::cout << add(x,scale);`,
'int','用 consteval 把常量 3 翻倍得到固定增量，再用 constexpr 函数将其与运行时输入 x（−100～100）相加。输出结果。','2|8;0|6;-6|0;4|10',
'编译期计算固定增量|6|运行时读取 x|2|调用加法函数得到最终值','运行时 x 为 0，编译期增量仍为 6。',
'哪个函数允许普通运行时实参调用？|constexpr 的 add|consteval 的 twice|两个都不行|constexpr 函数可以在运行时执行。','把运行时变量改成 const 就能调用立即函数吗？|不一定|一定|只有奇数可以|只读属性不能让运行时读取的值变成常量表达式。');
workshop(257,'jthread 与 stop_token：合作停止','CP.25 CP.23',
'jthread 能把 stop_token 交给线程函数。request_stop 只发出请求，工作者负责在合适的边界检查并收尾。可连接的 jthread 析构时先请求停止，再等待线程退出。网页运行停止源与令牌，本地实验启动真实工作线程。',
'worker.request_stop();\ndata.clear(); // 线程可能还在读取','worker.request_stop();\nworker.join();\ndata.clear();','stop_token','',
`std::stop_source source;
auto token = source.get_token();
int done = 0;
for (int i = 0; i < 5; ++i) {
    if (i == x) source.request_stop(); // 开始本轮前请求停止
    if (token.stop_requested()) break;
    ++done;
}
std::cout << done << ' ' << token.stop_requested();`,
'int','共有 5 个任务，下标从 0 开始。输入 x（0～5），在任务 x 开始前请求停止，若 x=5 则不请求。输出已完成数和令牌是否收到请求。','2|2 1;5|5 0;0|0 1;4|4 1',
'完成前两个任务|done=2|在下标 2 开始前发出停止请求|stop=true|令牌生效，不再增加计数','没有到达下标 5，五个任务全部完成，未发出请求。',
'request_stop 会强制中断执行中的函数吗？|不会|会|只会中断循环|线程需要主动检查令牌并进入退出路径。','可连接 jthread 析构时如何处理？|请求停止并等待|直接分离|立刻销毁栈|未响应停止请求的任务仍可能让析构等待。');
localThreads(257,`#include <thread>
#include <latch>
#include <iostream>
int main(){
    std::latch ready(1), go(1);
    int done=0;
    std::jthread worker([&](std::stop_token token){
        done=2;
        ready.count_down();
        go.wait(); // 让主线程在明确的检查点提出请求
        if (!token.stop_requested()) ++done;
    });
    ready.wait();
    worker.request_stop();
    go.count_down();
    worker.join();
    std::cout << done << ' ' << worker.get_stop_token().stop_requested();
}`,'2 1','通过两个一次性信号固定检查点，避免用睡眠猜测线程进度。');
workshop(258,'counting_semaphore：限制同时进入的任务','CP.40 CP.43',
'信号量保存可用许可数，acquire 需要一个许可，release 归还许可。计数归零时继续 acquire 可能阻塞，应确保另一个执行者能够归还。信号量没有互斥锁那样的线程所有权。网页只领取确定存在的许可，本地实验让第三名工作者等待。',
'slots.acquire(); // 初始许可数为 2\nslots.acquire();\nslots.acquire(); // 没有其他线程归还','slots.acquire();\nrun_task(); // 保证不会抛异常\nslots.release();','semaphore','',
`std::counting_semaphore<2> slots(2);
int active = 0;
// 单线程只申请初始可用的两个许可
while (active < x && active < 2) { slots.acquire(); ++active; }
std::cout << active << ' ' << x-active;
if (active) slots.release(active);`,
'int','输入同时到达的任务数 x（0～100），资源只有 2 个许可。第一批尚未归还许可时，依次输出占用的许可数和等待的任务数。','5|2 3;1|1 0;0|0 0;2|2 0',
'第一个任务取得许可|剩余1|第二个任务取得许可|剩余0|计算已进入和仍等待的任务数','只有一个任务，取得一个许可后无需排队。',
'没有许可时 acquire 会怎样？|等待可用许可|创建许可|返回负数|可用数量为零时获取操作不能直接成功。','信号量容量为 2 能保证共享计数无需同步吗？|不能|能|仅三名任务时能|两名工作者可能同时进入，仍需保护共享写入。');
localThreads(258,`#include <thread>
#include <semaphore>
#include <latch>
#include <atomic>
#include <iostream>
int main(){
    std::counting_semaphore<2> slots(2);
    std::latch entered(2), leave(1);
    std::atomic<int> count{0};
    auto work=[&]{
        slots.acquire();
        if (++count <= 2) entered.count_down();
        leave.wait(); // 前两人持有许可，直到主线程放行
        slots.release();
    };
    std::jthread a(work), b(work), c(work);
    entered.wait();
    std::cout << count.load() << ' ';
    leave.count_down();
    a.join(); b.join(); c.join();
    std::cout << count.load();
}`,'2 3','三个任务共享两个许可。第一次输出已进入的任务数，放行后输出最终累计进入的任务数。');
workshop(259,'latch：等一批任务全部就绪','CP.31 CP.40',
'latch 在创建时设置剩余计数。每个任务完成后 count_down 一次，等待者调用 wait，在计数归零后继续。它只能使用一次，不可在归零之后再减。网页逐个交付准备结果，本地让两个工作者独立写入。',
'gate.wait();\ngate.count_down(); // 已经归零','gate.wait();\nstd::latch nextBatch(count); // 下一批另建','latch','',
`std::latch ready(x);
int sum = 0;
for (int i=1; i<=x; ++i) {
    sum += i;
    ready.count_down(); // 每份任务交付一次
}
ready.wait();
std::cout << sum;`,
'int','输入任务数 x（0～50），第 i 个任务交付整数 i（从 1 开始）。用 latch 记录完成，全部就绪后输出结果总和。','3|6;0|0;1|1;5|15',
'任务 1 交付，计数减一|剩余2|任务 2 再次交付|剩余1|任务 3 使计数归零，输出累计值','初始计数已经是零，不需要交付，wait 直接返回。',
'latch 的计数何时允许等待者继续？|归零后|减过一次后|重新变大时|每个参与者交付后，最后一次递减解除等待。','同一个 latch 能重置下一轮吗？|不能|能|调用 wait 即可|它只表达一次完成事件，多轮同步可用 barrier。',
'O(x)，每个任务交付一次。');
localThreads(259,`#include <thread>
#include <latch>
#include <iostream>
int main(){
    int results[2]{};
    std::latch ready(2);
    std::jthread a([&]{ results[0]=4; ready.count_down(); });
    std::jthread b([&]{ results[1]=6; ready.count_down(); });
    ready.wait(); // 两个写入都发生在对应的交付之前
    std::cout << results[0]+results[1];
}`,'10','两个线程各写一个独立位置，主线程等所有结果交付后再汇总。');
workshop(260,'barrier：分轮推进与完成回调','CP.2 CP.40',
'barrier 适合反复对齐多个任务的阶段。参与者调用 arrive_and_wait，最后一次到达触发本轮完成，完成回调结束后进入下一轮。每轮参与次数必须匹配。网页用一个参与者演示回调，本地用两名工作者重复会合。',
'if (finished) return; // 其他线程仍在等它','if (finished) {\n    gate.arrive_and_drop();\n    return;\n}','barrier','',
`int rounds = 0;
std::barrier gate(1,[&]() noexcept { ++rounds; });
// 只有一名参与者，每次到达都完成一轮
for (int i=0; i<x; ++i) gate.arrive_and_wait();
std::cout << rounds;`,
'int','输入同步轮数 x（0～50）。建立单参与者 barrier，每轮在完成函数中加一，输出最终完成次数。','3|3;0|0;1|1;6|6',
'第一轮完成|1|第二轮重新对齐|2|第三轮完成后读取次数','没有调用到达操作，完成回调没有执行。',
'每轮都对齐相同参与者应选什么？|barrier|一次性 latch|普通 int|barrier 在一个阶段完成后能进入下一阶段。','固定参与者中有人直接退出会有什么风险？|其余任务可能一直等待|自动补齐人数|所有线程一起退出|必须协调退出，必要时在正确阶段使用 arrive_and_drop。',
'O(x)，每轮完成回调执行固定工作。');
localThreads(260,`#include <thread>
#include <barrier>
#include <iostream>
int main(){
    int parts[2]{}, total=0;
    std::barrier gate(2,[&]() noexcept { total+=parts[0]+parts[1]; });
    auto work=[&](int id){
        for(int round=1; round<=3; ++round){
            parts[id]=(id+1)*round;
            gate.arrive_and_wait(); // 完成回调读完两项才能开始下一轮写入
        }
    };
    std::jthread a(work,0), b(work,1);
    a.join(); b.join();
    std::cout << total;
}`,'18','两个工作线程同步三轮，回调依次累加 3、6、9。');

// 阶段 12
const scoreTask = `struct Task {
    struct promise_type;
    using Handle = std::coroutine_handle<promise_type>;
    struct promise_type {
        int score = 0;
        Task get_return_object() { return Task{Handle::from_promise(*this)}; }
        std::suspend_always initial_suspend() noexcept { return {}; }
        std::suspend_always final_suspend() noexcept { return {}; }
        std::suspend_always yield_value(int x) { score=x; return {}; }
        void return_value(int x) { score=x; }
        void unhandled_exception() { std::terminate(); }
    };
    Handle h;
    explicit Task(Handle handle) : h(handle) {}
    Task(const Task&) = delete;
    Task& operator=(const Task&) = delete;
    ~Task() { h.destroy(); } // 唯一持有者负责释放协程帧
};`;
workshop(261,'co_await：跟踪暂停和恢复','CP.52 CP.53',
'协程开始时按 initial_suspend 的约定暂停。调用 resume 后执行到 co_await。suspend_always 让控制权交还调用者，此时局部变量保存在帧里。再次恢复从暂停点之后继续。这个示例在同一个线程手动恢复，不需要额外调度器。',
'while (true) job.h.resume();','while (!job.h.done()) job.h.resume();','coroutine exception',
scoreTask+`
Task compute(int n) {
    int saved = n+1;
    co_await std::suspend_always{}; // 在此处返回调用者
    co_return saved*2;
}`,
`auto job = compute(x);
int calls = 0;
while (!job.h.done()) { job.h.resume(); ++calls; }
std::cout << calls << ' ' << job.h.promise().score;`,
'int','输入整数 x（0～100）。协程初始暂停，首次恢复时保存 x+1 并再次暂停，最后返回保存值的两倍。输出恢复次数和最终值。','3|2 8;0|2 2;2|2 6;7|2 16',
'构造任务，停在初始暂停点|恢复0次|第一次恢复并把局部值存入帧|saved=4|第二次恢复后返回保存值的两倍','暂停次数不变，先保存 1，再返回 2。',
'协程暂停后 saved 保存在哪里？|协程帧|调用者输入流|必须放在全局变量里|跨暂停点使用的局部状态需要在恢复时仍然存在。','对已经完成的协程可以继续 resume 吗？|不能|可以|只要句柄非空就能|非空不代表可恢复，须确认协程尚未完成。');
workshop(262,'co_yield 和 co_return：中间值与最终值','CP.51 CP.53',
'co_yield 把值交给 promise 的 yield_value，本课返回 suspend_always 让调用者逐项读取。co_return 调用 return_value 并转向最终暂停点。用 done 区分这两种结果；只有协程帧仍由对象持有时才能读取 promise。',
'job.h.destroy(); auto n = job.h.promise().score;','auto n = job.h.promise().score; // 释放前读取','coroutine exception',
scoreTask+`
Task ticks(int n) {
    co_yield n;   // 第一次交出起点
    co_yield n+1; // 继续执行后再交出一个值
    co_return n+2;
}`,
`auto job = ticks(x);
while (!job.h.done()) {
    job.h.resume();
    std::cout << job.h.promise().score << ' ';
}`,
'int','输入整数 x（−100～100）。协程先后产出 x、x+1，再以 x+2 结束。按三次恢复的顺序输出两个中间值和最终值。','5|5 6 7;0|0 1 2;-1|-1 0 1;8|8 9 10',
'首次恢复，执行第一个 co_yield|5|第二次恢复，执行下一个 co_yield|6|第三次恢复，读出 co_return 的值','产出的两个中间值为 0 和 1，最后返回 2。',
'本例第一个 co_yield 返回后 done 为真吗？|否|是|是否为真取决于数值|yield_value 让协程暂停，后面仍有代码等待执行。','读取最后的 promise 之前能否先销毁帧？|不能|可以|只要先调用 done 即可|销毁帧也结束了 promise 对象的寿命。');
workshop(263,'模块接口：export 的类型与内部实现','SF.1 I.1',
'模块接口可以导出一个类型和使用该类型的函数。调用方 import 模块后能使用这两个名字，未导出的辅助函数留在模块内部。对照下方两份文件，修改接口中的折扣值再运行。练习判题始终使用原始接口。',
'import fare; int n = discount(); // 内部函数未导出','import fare; int n = cost(Ticket{4});','','import fare;',
`// 调用模块导出的类型和函数
Ticket ticket{x};
std::cout << cost(ticket);`,
'int','已提供 fare 模块，导出结构体 Ticket{int count;} 和函数 cost(Ticket)。输入张数 x（0～100），单价 3 元，满 4 张总价优惠 2 元。导入模块并输出价格。','4|10;3|9;0|0;7|19',
'导入接口并构造 4 张票的订单|count=4|计算未打折的金额|12|满足优惠条件，扣除 2 元','只买 3 张，未达到折扣门槛，总价为 9。',
'调用方可以直接调用未导出的 discount 吗？|不能|能|只要写 extern 就能|接口只导出了 Ticket 和 cost，内部名字没有供导入者查找。','本例先编译哪个文件？|模块接口|使用者文件|两个都不编译|使用者编译时要先获取已构建的模块接口信息。');
nativeExample(263-137,'10',`#include <iostream>
import fare;
int main() { std::cout << cost(Ticket{4}); }`,`export module fare;
export struct Ticket { int count; };
int discount() { return 2; } // 只在模块内部使用
export int cost(Ticket t) {
    return 3*t.count - (t.count>=4 ? discount() : 0);
}`);
workshop(264,'C++23 std::expected：把失败原因交给调用者','E.1 F.20',
'expected<T,E> 把成功值和错误原因放进同一个返回类型。成功时直接返回 T，失败时返回 unexpected 构造的错误。调用者先判断是否有值，再读取 *result 或 error()。与 optional 相比，失败路径能保留具体原因。',
'auto fee = *result; // 忽略错误分支','if (result) use(*result); else report(result.error());','expected string',
`std::expected<int,std::string> fee(int n) {
    if (n < 0) return std::unexpected(std::string("NEGATIVE"));
    if (n > 8) return std::unexpected(std::string("LIMIT"));
    return n*3;
}`,
`auto result = fee(x);
// 区分合法的零元订单与失败
if (result) std::cout << *result;
else std::cout << result.error();`,
'int','输入 x（−100～100）。负数输出 NEGATIVE，大于 8 输出 LIMIT，其他输入输出 3x。用 expected 返回价格或明确错误。','9|LIMIT;0|0;-1|NEGATIVE;8|24;2|6',
'检查是否为负数|非负|检查最大票数 8|超限|读取错误分支中的原因','零张是合法输入。即使金额为 0，expected 仍处于成功状态。',
'成功存入整数 0 时 has_value 是什么？|true|false|抛异常|判断的是是否包含值，而非金额的真假。','什么时候才应读取 error()？|没有成功值时|有值时|任意时刻|错误对象只在失败分支处于活动状态。');
workshop(265,'C++23 std::print：格式化输出一行票据','SL.io.3 SL.1',
'print 接收格式字符串和参数，直接写到标准输出。println 额外写入换行。每对花括号消耗一个对应参数，格式字段可以指定补零和宽度。需要先保存文本时用 format，本课直接输出完整票据。',
'std::print("{} {}", x); // 参数不足','std::print("{} {}", x, x*3);','print','',
`// 一次输出两个字段，编号至少三位
std::println("T{:03d} {}", x, x*3);`,
'int','输入编号 x（0～999）。用 println 输出大写 T、三位补零编号、一个空格和 x 的三倍。','7|T007 21;0|T000 0;12|T012 36;999|T999 2997',
'将编号补足三位|007|计算第二个字段|21|按格式写入前缀和两个字段','编号 0 补成 000，金额字段独立输出 0。',
'println 比 print 额外写入什么？|换行|空格|制表符|println 在格式化内容末尾结束当前行。','需要先得到字符串再处理时用哪个？|std::format|std::print|std::println|print 和 println 负责输出，format 生成字符串。');
workshop(266,'C++23 deducing this：显式对象参数','F.19 Con.2',
'显式对象参数放在非静态成员函数的第一个位置。this Self& 让编译器根据调用对象推导 Self，同一个实现就能从可写对象得到可写引用，从 const 对象得到只读引用。限定为左值还能避免把临时对象的成员引用交出去。',
'auto get(this auto& self) { return self.value; } // 自动复制','auto& get(this auto& self) { return self.value; }','type_traits',
`struct Counter {
    int value;
    template<class Self>
    auto& get(this Self& self) { return self.value; }
};`,
`Counter c{x};
const Counter& view = c;
static_assert(std::is_same_v<decltype(view.get()),const int&>);
c.get() += 2; // 可写实例得到 int&
std::cout << view.get();`,
'int','输入初始值 x（0～100），写一个含显式对象参数的 get 成员函数。由可写对象把值加 2，再通过只读引用输出结果。','5|7;0|2;3|5;10|12',
'构造对象并建立只读观察者|5|通过可写实例取得成员引用|int引用|修改成员后由只读对象观察结果','初始成员为零，原地加 2，观察者读取相同对象。',
'显式对象参数应排第几个？|第一个|最后一个|任意位置|该参数代表发起成员调用的对象。','为什么此处返回 auto&？|保留成员引用|确保复制|方便修改 const 对象|返回普通 auto 会得到副本，无法通过返回值修改原成员。');
workshop(267,'C++23 std::mdspan：二维下标与行优先布局','F.24 SL.con.3',
'mdspan 在一维数据上建立多维索引映射。默认的 layout_right 让最后一个下标连续变化。对 2 行 3 列的矩阵，位置 (r,c) 对应 r×3+c。先检查每一维，再访问元素。视图不拥有数据，数组必须一直存活。',
'return grid[r,c]; // 未检查下标','if (r<0 || r>=2 || c<0 || c>=3) return -1;\nreturn grid[r,c];','mdspan','',
`int a[]{10,20,30,40,50,60};
std::mdspan grid(a,2,3);
int r,c;
if (!(in >> r >> c)) return 0;
// 先检查两维，超出范围不访问底层数组
if (r<0 || r>=2 || c<0 || c>=3) std::cout << -1;
else std::cout << grid[r,c];`,
'stream','数据 10、20、30、40、50、60 按行组成 2×3 表。输入从 0 开始的行列号 r、c（各在 −10～10）。用 mdspan 输出该位置的值，越界输出 −1。','1 1|50;2 0|-1;0 2|30;1 2|60;0 -1|-1',
'核对行列均未越界|合法|按行优先计算一维下标|4|读取下标 4 的元素','两行的合法下标只有 0 和 1，行号 2 被拒绝。',
'默认布局中 (1,0) 的一维下标是多少？|3|1|2|每一整行包含 3 项，跨过一行来到下标 3。','mdspan 会自动拷贝被观察的数组吗？|不会|会|只复制第一行|非拥有视图只描述如何访问已有数据。');

// Each third-party exercise keeps its portable part executable in the browser.
// The companion project uses the actual library and its imported CMake target.
function packageLab(id,description,packages,find,target,source,output){
  nativeChapters.set(id,{native:description,files:[
    ['main.cpp',source],
    ['CMakeLists.txt',`cmake_minimum_required(VERSION 3.16)
project(ticket_lab LANGUAGES CXX)
find_package(${find} REQUIRED)
add_executable(ticket main.cpp)
target_compile_features(ticket PRIVATE cxx_std_20)
target_link_libraries(ticket PRIVATE ${target})`],
    ['Ubuntu 22.04 · 在两个文件所在的目录运行',`sudo apt update
sudo apt install -y build-essential cmake ${packages}
cmake -S . -B build
cmake --build build
./build/ticket`],
    ['预期输出',output]
  ]});
}
workshop(268,'spdlog：设置日志级别和格式','I.1 SL.1',
'先确定哪些信息值得记录。spdlog 允许设置最低级别，级别过低的消息会被过滤。模式 %v 只显示消息内容，占位符 {} 在调用时填入数据。网页用标准库练习筛选与文本拼接，本地用真实 spdlog 验证相同规则。',
'spdlog::info(user_text); // 不要拿输入当格式串','spdlog::info("{}", user_text);','string','',
`// 本题只保留 info(1) 及更高级别
if (x < 1) std::cout << "SKIP";
else {
    std::string level = x==1 ? "info" : "warn";
    std::cout << level << " total=8";
}`,
'int','输入级别 x，0 为 debug、1 为 info、2 为 warn。阈值为 info，被过滤时输出 SKIP，否则输出小写级别、空格、total=8。','1|info total=8;0|SKIP;2|warn total=8',
'读取最低输出级别|info|当前级别达到阈值|保留|写入级别和订单金额','debug 低于 info 阈值，网页约定用 SKIP 标记。',
'最低级别为 info 时哪项被过滤？|debug|info|warn|更详细的 debug 可以在正常运行时关闭。','传入不受控制的文本时应如何记录？|通过固定格式的参数传入|直接作为格式串|拼成格式指令|固定格式将消息内容与格式语法分开。');
packageLab(268,'本地固定为 info 阈值，debug 消息被过滤。将阈值改成 debug 比较输出。',
'libspdlog-dev','spdlog','spdlog::spdlog',
`#include <spdlog/spdlog.h>
int main(){
    spdlog::set_pattern("%v"); // 只显示消息本身
    spdlog::set_level(spdlog::level::info);
    spdlog::debug("debug total={}",8);
    spdlog::info("info total={}",8);
    spdlog::warn("warn total={}",8);
}`,'info total=8\nwarn total=8');
workshop(269,'nlohmann/json：解析订单并校验字段','I.5 SL.1',
'解析成功只说明 JSON 格式正确。先确认根节点是对象、字段存在并且类型正确，再验证业务范围。网页练习对已经提取的字段做范围检查，本地程序还会区分非法 JSON、缺失字段、数字字符串与有效整数。',
'int n = obj["count"]; // 没有检查字段和类型','if (obj.contains("count") && obj.at("count").is_number_integer()) use(obj);','','',
`// 输入为已经解析出的整数，先做业务范围校验
if (x<0 || x>9) std::cout << "INVALID";
else std::cout << "{\\"total\\":" << (2*x) << '}';`,
'int','输入已提取的订单数量 x（−100～100）。数量 0～9 合法，每张 2 元，输出紧凑 JSON 对象 {"total":金额}，其他情况输出 INVALID。','4|{"total":8};-1|INVALID;0|{"total":0};10|INVALID;9|{"total":18}',
'验证数量在合法范围内|合法|按每张 2 元计价|8|生成含 total 字段的对象','订单数量不能为负，校验失败，不生成金额对象。',
'JSON 中字符串 "4" 是否等同于整数 4？|不等同|等同|只在对象内等同|字段的 JSON 类型不同，业务要求整数时应显式检查。','解析出合法对象后还需要什么？|检查字段类型和业务范围|立刻执行订单|自动接受缺失字段|格式正确不表示对象必然满足业务约束。');
packageLab(269,'复制项目运行，观察正确数量、字符串、缺失字段和格式错误的区别。',
'nlohmann-json3-dev','nlohmann_json','nlohmann_json::nlohmann_json',
`#include <nlohmann/json.hpp>
#include <iostream>
using Json = nlohmann::json;
int main(){
    for(const char* text : {R"({"count":4})", R"({"count":"4"})", "{}", "bad"}){
        auto obj=Json::parse(text,nullptr,false); // 解析错误返回 discarded
        if(!obj.is_object() || !obj.contains("count") || !obj.at("count").is_number_integer()){
            std::cout << "INVALID\\n"; continue;
        }
        const auto& count=obj.at("count");
        if(count<0 || count>9){ std::cout << "INVALID\\n"; continue; }
        std::cout << Json{{"total",count.get<int>()*2}}.dump() << '\\n';
    }
}`,'{"total":8}\nINVALID\nINVALID\nINVALID');
workshop(270,'GoogleTest：把边界条件写成断言','I.5 F.8',
'把计价代码提取成不依赖输入输出的纯函数。给每个边界写出独立预期，覆盖刚好合法、刚好非法和正常输入。EXPECT_EQ 失败后仍能检查后续断言，ASSERT_EQ 失败会从当前函数返回。网页提交计价函数，本地通过 GoogleTest 验证同一组约束。',
'EXPECT_EQ(fee(n), fee(n)); // 两边重复被测逻辑','EXPECT_EQ(fee(9), 18);','',
`int fee(int count) {
    return count<0 || count>9 ? -1 : count*2;
}`,
`// 将标准输入输出与可测试的纯函数分离
std::cout << fee(x);`,
'int','输入整数张数 x（−100～100），用函数 fee 计算票价。0 至 9 张每张 2 元，其他输入输出 −1。重点检查上下界内外各一个值。','9|18;10|-1;0|0;-1|-1;4|8',
'检查下界|通过|检查是否超过 9|未超过|返回边界输入的两倍','10 刚好超过上界，返回错误标记 −1。',
'哪个输入能发现把 >9 写成 >=9 的错误？|9|10|0|9 应当被接受，正好区分两种比较符。','为什么不要用 fee(n) 自身生成期望值？|同一个错误会出现在两边|编译一定失败|输入会丢失|测试期望应当来自独立的需求或已知结果。');
packageLab(270,'执行 GoogleTest，然后把上界判断改成 >=9，再观察哪条断言报告失败。',
'libgtest-dev','GTest','GTest::gtest_main',
`#include <gtest/gtest.h>
int fee(int n){ return n<0 || n>9 ? -1 : n*2; }
TEST(Price, Accepted){
    EXPECT_EQ(0,fee(0));
    EXPECT_EQ(18,fee(9)); // 合法上界
    EXPECT_EQ(8,fee(4));
}
TEST(Price, Rejected){
    EXPECT_EQ(-1,fee(-1));
    EXPECT_EQ(-1,fee(10));
}`,'[  PASSED  ] 2 tests.');
workshop(271,'Boost.Asio：事件循环与 TCP 消息边界','CP.31 I.1',
'TCP 提供连续的字节流，一次读取可能只得到半条消息，也可能含有多条。用换行作为边界，保留未完成的尾部。Boost.Asio 的异步调用安排操作，io_context.run 驱动完成回调。网页以逗号练习拆分文本，本地程序用回环地址收发真实的换行消息。',
'handle(chunk); // 一次接收不一定恰好是一条消息','for (char c : chunk) {\n    if (c == \',\') {\n        handle(pending);\n        pending.clear();\n    } else pending += c;\n}','string','',
`int messages = 0;
std::string pending;
for (char c : x) {
    if (c == ',') {
        ++messages;
        pending.clear(); // 只在完整边界清空缓冲
    } else pending += c;
}
std::cout << messages << ' ' << pending.size();`,
'line','输入一行由字母、数字和逗号组成的文本，长度不超过 100。每个逗号结束一条消息，空消息也计数。输出完整消息数和未完成尾部的长度。','A,BC,D|2 1;ABC|0 3;A,|1 0;,,|2 0;|0 0',
'遇到第一个边界，提交 A|1条|提交 BC 并清空缓冲|2条|剩余 D 尚未收到结束符','没有分隔符，三个字符全都保留在未完成的缓冲中。',
'TCP 的一次读取总能得到恰好一条消息吗？|不能|一定能|仅短消息可以|TCP 是字节流，协议要自己约定消息边界。','异步读写尚未完成时缓冲区应该怎样处理？|保持有效并遵守访问限制|立即销毁|重用并覆盖|回调执行之前，异步操作仍可能引用该缓冲。',
'O(n)，逐字符识别边界。','O(n)，最坏情况下整行都没有分隔符。');
packageLab(271,'本地只使用 127.0.0.1 和系统分配的临时端口。客户端分两次写入一条消息，服务端异步读到换行符再计价。无需外部服务器。',
'libboost-system-dev','Boost','Boost::boost',
`#include <utility>
#include <boost/asio.hpp>
#include <iostream>
#include <string>
using boost::asio::ip::tcp;
namespace net=boost::asio;
int main(){
    net::io_context io;
    tcp::acceptor acceptor(io,{net::ip::address_v4::loopback(),0});
    tcp::socket server(io), client(io);
    net::streambuf buffer;
    // 所有 socket 和缓冲区的寿命覆盖 io.run()
    acceptor.async_accept(server,[&](auto ec){
        if(ec){ std::cerr<<ec.message(); return; }
        net::async_read_until(server,buffer,'\\n',[&](auto error,std::size_t){
            if(error){ std::cerr<<error.message(); return; }
            std::istream input(&buffer);
            std::string key; int count{};
            if(input>>key>>count && key=="count" && count>=0 && count<=9)
                std::cout<<"total="<<count*2;
        });
    });
    client.connect(acceptor.local_endpoint());
    net::write(client,net::buffer(std::string("count ")));
    net::write(client,net::buffer(std::string("4\\n")));
    io.run(); // 驱动已安排的接收操作和回调
}`,'total=8');
workshop(272,'字符串算法：KMP 与重叠匹配','SL.str.2 Per.1',
'前缀函数 pi[i] 保存模式串前 i+1 项中，既是真前缀又是后缀的最大长度。失配时把已匹配长度 j 退回 pi[j−1]，保留可复用的部分，无需回退文本。完整匹配后同样回退，才能数到相互重叠的出现位置。',
'if (j==m) { ++count; j=0; } // 漏重叠匹配','if (j==m) { ++count; j=pi[j-1]; }','vector string','',
`const std::string p = "aba";
int m = static_cast<int>(p.size());
std::vector<int> pi(m);
for (int i=1,j=0; i<m; ++i) {
    while (j && p[i]!=p[j]) j=pi[j-1];
    if (p[i]==p[j]) ++j;
    pi[i]=j;
}
int count=0, j=0;
for (char c : x) {
    while (j && c!=p[j]) j=pi[j-1];
    if (c==p[j]) ++j;
    if (j==m) { ++count; j=pi[j-1]; } // 复用末尾的 a
}
std::cout << count;`,
'line','输入一行长度不超过 10000 的小写字母串，统计连续子串 aba 的出现次数，允许重叠。','ababa|2;aaa|0;aba|1;abababa|3;aabaaba|2;|0',
'构建 aba 的前缀表|0 0 1|前三个字符匹配后复用末尾 a|匹配1次|后续 ba 又完成一次匹配','只有 a 而没有 b，任何起点都无法完成匹配。',
'aba 的最长相同真前缀和后缀是什么？|a|ab|aba|真前缀不包含整串，首尾的 a 可以复用。','为什么完整匹配后不直接把 j 清零？|要保留重叠部分|文本会缩短|模式被修改|ababa 中的两个 aba 共用中间的 a。',
'O(n+m)，n 为文本长度，m 为模式长度。','O(m)，存放前缀表。');
workshop(273,'综合项目复盘：轨迹终点误差','F.2 ES.1',
'在同一个坐标系和单位下比较目标点与实际终点。先分别求两个坐标分量的差，再用 hypot 计算欧氏距离。验收时使用原始距离比较阈值，最后才格式化显示。位置误差只是一项指标，导航任务还要核对动作终态。',
'double error = dx + dy; // 不同方向会抵消','double error = std::hypot(dx,dy);','cmath iomanip','',
`double gx,gy,ax,ay;
if (!(in >> gx >> gy >> ax >> ay)) return 0;
// 地图坐标均以米为单位
// 按题目的毫米精度转为整数，避免边界上的浮点舍入误判
auto dx = std::llround((ax-gx)*1000);
auto dy = std::llround((ay-gy)*1000);
double error = std::hypot(dx,dy)/1000.0;
bool close = dx*dx + dy*dy <= 500LL*500;
std::cout << std::fixed << std::setprecision(2) << error << ' ' << close;`,
'stream','输入目标 (gx,gy) 与终点 (ax,ay) 的四个坐标，单位米，绝对值不超过 100，最多三位小数。输出距离（保留两位小数）和是否不超过 0.5 米（1 或 0）。以未格式化的距离比较。','0 0 0.3 0.4|0.50 1;0 0 0.501 0|0.50 0;0 0 3 4|5.00 0;2 3 2 3|0.00 1;2 1 2.3 1.4|0.50 1',
'分别计算横纵坐标差|0.3 0.4|取欧氏距离|0.5米|距离恰好在阈值内','实测距离为 0.501 米，虽然显示 0.50，但仍超过阈值。',
'接近目标能否单独证明 Nav2 已成功？|不能|可以|距离为零就够|仍需确认对应的动作任务已经返回成功终态。','为什么先比较再格式化？|避免显示舍入改变验收结论|让距离更小|可以省略坐标变换|接近阈值的两段不同距离可能显示成相同文本。');

// Follow-ups have permanent IDs even when they appear earlier on the map.
workshop(274,'枚举：不重不漏地数购票方案','ES.72 ES.103',
'把问题拆成几个能依次尝试的选择。普通票每张 2 元，快车票每张 3 元。固定快车票张数后，剩余金额只可能对应一种普通票张数。只枚举不会超过预算的快车票数，检查剩余金额能否被 2 整除，就不会重复计数。',
'for (int k=1; k*3<x; ++k) {} // 漏掉两端','for (int k=0; k*3<=x; ++k) {}','','',
`int ways = 0;
for (int fast=0; fast*3<=x; ++fast) {
    int left = x - fast*3;
    if (left%2 == 0) ++ways; // 余款恰好能买普通票
}
std::cout << ways;`,
'int','输入预算 x（0～1000）。票价为 2 元和 3 元，两类张数可以为 0，统计刚好花完预算的不同张数组合。预算为 0 时空方案也算一种。','6|2;1|0;0|1;5|1;12|3',
'枚举 0 张快车票，普通票可买三张|方案1种|尝试 1 张快车票，余款 3 无法配齐|余款为奇数|尝试 2 张快车票，恰好用完预算','1 元买不了任何一张票，也不能用空方案恰好花完。',
'为什么不需要再套一个循环枚举普通票？|剩余金额已经唯一确定其数量|普通票免费|快车票一定更好|余款整除 2 时只有一个非负整数解。','为什么从 0 开始枚举快车票？|允许只买普通票|下标都必须从零起|预算必为零|从 1 开始会漏掉不使用快车票的方案。',
'O(x)，候选数量为 ⌊x/3⌋+1。');
workshop(275,'模板中的编译期选择：按类型切换实现','T.11 T.42',
'模板参数具体化后，is_integral_v<T> 可以在编译期判断 T 是否为整数。if constexpr 让不同类型使用不同操作。只有字符串分支需要 size()，当 T 是 int 时这个分支不被实例化。遇到模板报错先确认是哪种类型进入了哪个分支。',
'if (std::is_integral_v<T>) return v; else return v.size();','if constexpr (std::is_integral_v<T>) return v; else return v.size();','type_traits string',
`template<class T>
int weight(const T& v) {
    if constexpr (std::is_integral_v<T>) return v;
    else return static_cast<int>(v.size()); // 仅在非整数实例中使用
}`,
`// 相同函数名，两种按静态类型选择的实现
std::cout << weight(x) + weight(std::string("cpp"));`,
'int','实现 weight 模板，本课只传 int 或 string。整数返回本身，字符串返回长度。输入 x（−100～100），输出 x 与字符串 cpp 两次调用结果之和。','2|5;-3|0;0|3;5|8',
'实例化整数版本并取值|2|实例化字符串版本并取长度|3|把两个调用的结果相加','整数权重为 −3，字符串长度 3，两者相消。',
'int 分支为何无需提供 size 成员？|未选中的依赖分支不实例化|int 本来就有 size|编译器忽略所有错误|编译期条件按特化选择实现。','若传入 double 会发生什么？|非整数分支调用 size 失败|自动变成字符串|永远返回零|示例只面向整数和有 size 的类型，其他类型可进一步用概念约束。');
workshop(276,'priority_queue：先用小顶堆调度','SL.1 ES.1',
'priority_queue 默认先取最大值。将比较器改为 greater<int> 就先取最小值。top 读取队首，pop 移除但不返回数值。每次加入或移除后只需恢复堆序，无需让所有元素全局有序。',
'std::priority_queue<int> q; // 默认最大优先','std::priority_queue<int,std::vector<int>,std::greater<int>> q;','queue vector functional','',
`std::priority_queue<int,std::vector<int>,std::greater<int>> q;
for (int t; in >> t; ) q.push(t);
// 先保存堆顶，再删除并观察下一项
int first = q.top();
q.pop();
std::cout << first << ' ' << q.top();`,
'stream','输入 2～100 个耗时（0～1000）。在小顶堆中依次取出最短的两个耗时，按先后输出，重复耗时也要保留。','7 2 5 3|2 3;4 4|4 4;9 1|1 9;0 6 0|0 0',
'插入所有耗时，读取最小值|2|移除首项并恢复堆序|堆顶3|输出先后两次读到的值','两个相同的 4 分别入堆，弹出第一个后仍有一个 4。',
'小顶堆访问最小元素应使用哪个操作？|top|front|begin|priority_queue 的公开接口通过 top 访问当前优先元素。','pop 会返回被删除的值吗？|不会|会|只在小顶堆会|需要先读取并保存 top，再调用 pop。',
'逐个入堆 O(n log n)，取顶 O(1)，弹出 O(log n)。','O(n)，存放所有待调度项。');
workshop(277,'有序区间：重复值左右的插入位置','SL.1 Per.1',
'lower_bound 找第一项不小于目标的位置，upper_bound 找第一项严格大于目标的位置。把目标插在等值段之前或之后，就分别选这两个边界。区间中不存在目标时两处重合。允许返回尾后位置，不能直接解引用它。',
'if (*lo == x) use(*lo); // lo 可能为 end','if (lo != a.end() && *lo == x) use(*lo);','algorithm vector','',
`std::vector<int> a{1,3,3,3,7};
// 两个端点一起界定所有等值元素
auto lo = std::lower_bound(a.begin(),a.end(),x);
auto hi = std::upper_bound(a.begin(),a.end(),x);
std::cout << lo-a.begin() << ' ' << hi-a.begin();`,
'int','给定有序序列 1、3、3、3、7，输入 x（0～9）。输出将 x 插在所有相等项之前和之后的两个零基位置。','3|1 4;5|4 4;9|5 5;0|0 0;7|4 5',
'找第一个不小于 3 的位置|1|找第一个严格大于 3 的位置|4|输出等值段的两个端点','没有 5，两次查找都指向 7 所在的下标 4。',
'目标不存在时两个边界应如何？|重合|相差一|都指向开头|不存在等值元素，因此等值区间为空。','结果等于 end 时能否计算到 begin 的距离？|可以|不可以|只能解引用|同一向量的尾后迭代器可以参与距离计算，但不能读取所指元素。',
'O(log n)，在有序向量上二分两次。');
workshop(278,'记忆化搜索：缓存网格上的最长递增路径','F.2 Per.1',
'令 dfs(r,c) 表示从该格出发能经过的最多格数。没有更大邻居时返回 1，否则尝试走向每个严格更大的四邻格，取最大值再加一。严格递增排除了环，答案只依赖当前位置。缓存非零就直接返回，多个起点可以复用同一个后缀。对照下一课按值排序的递推方法。',
'if (visited[r][c]) return 0; // 丢掉已经求出的长度','if (memo[r][c]) return memo[r][c];','algorithm vector',
`using Grid = std::vector<std::vector<int>>;
int dfs(const Grid& a, Grid& memo, int r, int c) {
    int& best=memo[r][c];
    if (best) return best; // 已经完整计算过，直接复用
    best=1;
    const int dr[]{-1,1,0,0}, dc[]{0,0,-1,1};
    for(int k=0; k<4; ++k) {
        int i=r+dr[k], j=c+dc[k];
        if(i<0 || j<0 || i>=int(a.size()) || j>=int(a[0].size())) continue;
        if(a[i][j]>a[r][c]) best=std::max(best,1+dfs(a,memo,i,j));
    }
    return best;
}`,
`int rows,cols;
if (!(in>>rows>>cols)) return 0;
Grid a(rows,std::vector<int>(cols)), memo=a;
for(auto& row:a) for(auto& v:row) in>>v;
int ans=0;
for(int r=0;r<rows;++r) for(int c=0;c<cols;++c)
    ans=std::max(ans,dfs(a,memo,r,c)); // 枚举起点，共享缓存
std::cout << ans;`,
'stream','先输入行数与列数（各为 1～20），再按行输入所有格子的值（0～1000）。每次只能走向上下左右中严格更大的值。用记忆化搜索输出所有起点中的最大路径长度，按格子数计。','2 2 1 2 2 3|3;2 2 5 5 5 5|1;1 1 9|1;2 3 1 2 3 6 5 4|6;1 4 2 4 6 5|3',
'从 1 经下方的 2 搜到 3，记录终点长度|memo(3)=1|两个值为 2 的位置共享 3 的缓存|两条后缀长2|从 1 接上最长后缀','所有相邻值相同，不能继续前进，每个起点的答案都是 1。',
'两个不同起点到达同一格时为什么能复用答案？|下一步只取决于当前位置和网格|所有路径一样长|起点编号相同|严格上升排除了绕回旧位置的可能，无须在状态里携带历史路径。','为什么不能把“访问过”简单当成长度 0？|会漏掉已求出的合法后缀|会增加行数|会改动输入|记忆化需要复用实际最优值，不能只记录是否搜索过。',
'O(R×C)，每格至多展开一次，每次检查四个方向。','O(R×C)，保存缓存，最深递归也不超过格子数。');
workshop(279,'手写二分：维护左闭右开区间','SL.con.3 ES.65',
'在非降序序列上手写 lower_bound。维护 [l,r) 为未判定区间，左侧所有数都小于目标，右侧所有数都不小于目标。若中点太小可排除中点，否则将中点作为新右边界。最后 l 和 r 相等，恰好指向第一个不小于目标的位置。',
'if (a[mid] < x) l = mid; // 可能无法缩小区间','if (a[mid] < x) l = mid+1;','vector','',
`int x;
if (!(in>>x)) return 0;
std::vector<int> a;
for (int v; in>>v; ) a.push_back(v);
int l=0, r=static_cast<int>(a.size());
while(l<r) {
    int mid=l+(r-l)/2;
    if(a[mid]<x) l=mid+1; // 中点也可排除
    else r=mid;           // 相等时继续找更靠左的边界
}
std::cout << l;`,
'stream','先输入目标整数 x，再输入 0～1000 个非降序整数，所有值的绝对值不超过 10000。手写二分，输出第一个不小于 x 的零基下标；若没有，输出序列长度。','3 1 3 3 5|1;9 1 2|2;0|0;1 1 1|0;4 1 2 5|2',
'初始区间 [0,4)，下标 2 的值等于目标，收缩右端|[0,2)|下标 1 也相等，再收缩右端|[0,1)|下标 0 过小，左端前进到 1 后终止','9 比所有元素大，待判定区间缩到 [2,2)，返回长度 2。',
'区间只剩一个过小元素时，l 应如何变化？|改为 mid+1|保持 mid|直接返回 −1|起点必须越过已确认太小的位置，循环才能结束。','找到一个等于目标的值后为什么还更新 r？|左侧可能有更早的匹配|右侧一定更小|需要删除重复值|本题寻找第一个满足条件的位置，不是任一匹配项。',
'二分 O(log(n+1))，另需 O(n) 读入数据。','保存输入 O(n)，查找本身额外 O(1)。');
