// The same ticket desk runs through the course. Each milestone has a guided
// example followed by a second, separately judged problem with a new constraint.
const ticketMilestones=[
  ['票房日报','把票价函数和读入循环连起来，输出售票张数和总收入。'],
  ['核对票号','把旅客提交的票号整理成统一格式，再逐位检查。'],
  ['管理余票','让每个场次自己维护余票，在多个场次之间处理订单。'],
  ['计算折扣','先表示票种，再让不同票种通过同一接口计算票价。'],
  ['进站验票','用集合挡住重复票号，用映射汇总各站的客流。'],
  ['整理流水','去掉取消的订单，按金额排序并计算实收。'],
  ['交接票据','跟踪谁持有名额，验证取消、转交和观察者失效。'],
  ['查询订单','解析订单文本，用返回类型区分缺失的字段和合法的零元票。'],
  ['泛型结算','把可复用的累计器和回调组合成批量结算函数。'],
  ['调配运力','用二分查找统计高峰需求，再求满足时限的最小运力。'],
  ['并发售票','先在网页验证任务结果，再在本地检查多个窗口争用库存。'],
  ['生成票据','给计价接口加类型约束，再用范围视图筛选和格式化票据。'],
  ['规划换乘','把站点连接建成图，区分起终点相同、可达和无路可走。']
];
const ticketLabs=new Map();
function ticketLab(id,terms,goal,...lesson){
  const milestone=id<323?null:Math.floor((id-323)/2);
  const part=id<323?'起步':(id-323)%2===0?'分步练习':'综合实战';
  ticketLabs.set(id,{terms,goal,milestone,part});
  workshop(id,...lesson);
}

// 入门三课
ticketLab(320,'第一个程序|main 函数|std::cout|输出语句','写出能编译的 main 函数，用一行语句输出文字和数字。',
'第一行 C++ 代码','F.46 SL.io.3',
'从一张票开始。程序要在屏幕上打印 Ticket 7。第一行 `#include <iostream>` 让我们可以使用标准输入输出。程序从 `int main()` 的函数体开始执行，花括号标出函数体的范围。\n\n`std::cout` 把内容写到标准输出。每个 `<<` 都会把右侧的内容接在已有输出后面。双引号内的文字原样保留，变量名写在引号外才会读取它的值。语句末尾需要分号。',
'std::cout << "Ticket " << "x"; // 输出字母 x','std::cout << "Ticket " << x;','','',
`// 字符串末尾留一个空格，把票号接在后面
std::cout << "Ticket " << x << '\\n';`,
'int','编辑器已经把票号读入整数 x。请补上输出语句，打印单词 Ticket、一个空格和票号。票号为 1 到 9999 的整数。不要打印输入提示。','7|Ticket 7;12|Ticket 12;1|Ticket 1;99|Ticket 99;9999|Ticket 9999',
'把整数 7 存进变量 x|x = 7|先输出双引号内的文字和空格|Ticket 后有一个空格|再把 x 的值接在空格后','改成 12 后，文字和空格保持原样，只有票号变化。',
'程序从哪个函数开始执行？|main|cout|iostream|main 是程序入口。iostream 是头文件名，cout 是标准输出流。','x 的值是 7，输出 "x" 会得到什么？|字母 x|数字 7|没有输出|双引号把 x 当作普通文字。要打印变量的值，就把 x 写在引号外。');
ticketLab(321,'std::cin|整数变量|乘法|标准输入','用 cin 接收数量，并把计算结果保存到新变量。',
'读入张数，计算票款','ES.20 SL.io.2',
'每次售出的张数不同，所以要让程序读取数据。`int x{};` 声明一个整数并把它初始化为 0。`std::cin >> x;` 尝试将标准输入中的下一个整数存入 x。本题保证输入是合法整数。\n\n示例把张数写在程序里，方便直接修改。练习改用标准输入，写好一次计价语句，就能处理不同张数。先算右侧的乘法，再把结果存入 total。',
'std::cin << x; // 读入方向写反了','std::cin >> x;','','',
`int price = 6; // 每张票 6 元
int total = price * x;
std::cout << total;`,
'int','每张票 6 元。从标准输入读取张数 x（0～1000），输出应付的整数金额。只输出数字，不加单位。','3|18;5|30;0|0;1|6;1000|6000',
'读取张数，单价保持不变|3 张，每张 6 元|把单价和张数相乘|total = 18|输出 total 的值','输入改为 5，单价仍是 6 元，合计 30 元。',
'哪行代码能把标准输入中的整数存入 x？|std::cin >> x;|std::cout << x;|std::cin << x;|提取运算符 >> 把流中的数据写入变量。','张数是 0 时，本题要输出什么？|0|0 元|不输出|计算结果为 0。题目只要求金额数字。');
ticketLab(322,'if / else|比较运算|库存判断','区分库存不足、刚好售完和售后仍有余票三种情况。',
'余票够吗？用 if 选择分支','ES.20 ES.71',
'窗口还剩 5 张票。用 `x <= left` 判断能否一次买到 x 张。条件为真时执行 if 后的代码块，条件为假时执行 else 后的代码块。两条路径只会走一条。\n\n库存恰好等于申请量时也能售票。先判断能否满足订单，再修改库存，失败时原有库存必须保持不变。',
'if (x < left) left -= x; // 刚好售完也被拒绝','if (x <= left) left -= x;','','',
`int left = 5;
if (x <= left) {
    left -= x; // 确认买得到，才扣除余票
    std::cout << left;
} else {
    std::cout << -1;
}`,
'int','窗口还剩 5 张票。输入要购买的张数 x（1～100），能全部买到时输出剩余张数，否则输出 -1。','5|0;6|-1;1|4;3|2;100|-1',
'用 5 和剩余张数比较|5 ≤ 5 成立|进入允许售票的分支，扣除 5 张|余票为 0|输出新的余票数','6 大于库存 5，进入 else 分支，输出 -1。',
'允许刚好售完，应选哪个条件？|x <= left|x < left|x > left|相等表示库存恰好够用。','库存不足时，程序会执行几次扣减？|0 次|1 次|2 次|只有 if 分支包含扣减操作，失败时只执行 else。');

// 阶段 0
ticketLab(323,'按档计价|函数返回值','用函数封装一笔订单的计价规则，核对折扣边界。',
'把票价规则写成函数','F.2 F.3',
'一笔订单购买 4 张及以上时，所有票都按 8 元计费，其余订单每张 10 元。让函数只负责一笔订单，输入和输出留在 main 中。这样在下一课处理多笔订单时可以复用这段规则。\n\n先用 3、4、5 三个值检查折扣边界，再考虑一般情况。所有张数都按同一个单价结算。',
'if (n > 4) return n * 8; // 漏掉恰好 4 张','if (n >= 4) return n * 8;','',
`int amount(int n) {
    if (n >= 4) return n * 8; // 这一单的每张票都享受折扣
    return n * 10;
}`,
`std::cout << amount(x);`,
'int','输入一笔订单的张数 n（1～100）。不足 4 张时每张 10 元，满 4 张时整单每张 8 元。输出这笔订单的总金额。','4|32;3|30;1|10;5|40;100|800',
'调用 amount 并传入 4|n = 4|比较张数和折扣门槛|单价是 8 元|4 张乘以单价 8 元','3 张未达到折扣门槛，按原价每张 10 元计算。',
'哪一组数据最适合检查折扣边界？|3、4、5|1、2、3|7、8、9|在门槛两侧各测一次，再测门槛本身。','amount 的职责是什么？|计算一笔订单的金额|读取全部订单|保存所有历史记录|单独计算金额的函数可以被循环多次调用。');
ticketLab(324,'票房日报|读到结束标记|分笔累计','把读取、计价和累计拆开，处理多笔订单。',
'生成当天的票房日报','F.2 SL.io.2',
'输入的一串整数表示多笔独立订单。每读到一笔有效订单就更新两个数，tickets 记录累计张数，revenue 记录实收金额。读到 0 代表当天结束，后面的记录不再计入。\n\n折扣按订单判断。先把所有张数相加再决定单价，会错误地给多笔小额订单打折。调用上一课的 amount 函数可以把这条规则固定下来。',
'revenue = amount(tickets); // 把全天合并成一单','revenue += amount(n);','',
`int amount(int n) {
    return n >= 4 ? n * 8 : n * 10;
}`,
`int tickets = 0, revenue = 0;
int n{};
while (in >> n && n != 0) {
    tickets += n;
    revenue += amount(n); // 只用本笔张数决定折扣
}
std::cout << tickets << ' ' << revenue;`,
'stream','依次输入最多 1000 笔订单，每笔为 1～100 张。遇到 0 或输入结束时停止。一单不足 4 张时每张 10 元，否则整单每张 8 元。输出售出张数和总金额，用空格分隔。','2 4 0 9|6 52;2 2 0|4 40;0|0 0;1 4 5|10 82;4 0 4|4 32;3 3 3 3 0|12 120',
'第一笔卖出 2 张，按原价结算|2 张，20 元|再卖出 4 张，增加 32 元|6 张，52 元|遇到 0 停止，忽略后面的 9','两单各买两张都没有折扣。不能用总张数 4 计算整日收入。',
'为什么不能最后对总张数打折？|折扣按每一笔订单判断|整数加法有顺序限制|输入一定以 0 开头|同样是 4 张，一单买 4 张与分两次各买 2 张金额不同。','输入 0 3 时，实际处理了多少笔订单？|0 笔|1 笔|2 笔|第一个 0 就表示停止，后面的 3 不参与计算。',
'O(n)，n 为停止前读到的订单数。','O(1)，只保存两个累计值和当前张数。');

// 阶段 1
ticketLab(325,'票号规范化|字符遍历','逐个处理字符，生成一份规范票号。',
'整理票号中的字母和分隔符','SL.str.1 ES.71',
'乘客可能把票号写成 ab-07，也可能写成 AB07。核对前先统一格式。用范围 for 逐个读取原串，跳过连字符，把小写英文字母转换为大写，再把结果追加到新字符串。\n\n编号中的 0 需要保留。将数字段转成整数会丢失前导零。这里的输入只使用 ASCII 字符。',
'for (char c : text) c = upper(c); // 只修改了副本','for (char c : text) result += upper(c);','string',
`char upper(char c) {
    if (c >= 'a' && c <= 'z') return char(c - 'a' + 'A');
    return c;
}`,
`std::string result;
for (char c : x) {
    if (c == '-') continue; // 丢弃分隔符，保留数字 0
    result += upper(c);
}
std::cout << result;`,
'line','输入一行长度为 1～100 的票号，只含英文字母、数字和连字符，至少有一个字母或数字。按 ASCII 规则转为大写并删除所有连字符，输出规范票号。','ab-07|AB07;a--001|A001;A3|A3;-z-|Z;0-00|000',
'把开头的 a 和 b 转为大写|AB|跳过连字符并保留 0|AB0|最后追加数字 7','两个连续连字符都应跳过，所有前导零必须保留。',
'为什么把数字部分保留为字符串？|前导零也是票号的一部分|数字无法相加|字符串不能保存字母|007 与 7 是两个不同的编号。','使用 char c 逐个遍历时，修改 c 会写回原字符串吗？|不会|会|只会修改首字符|这里 c 是副本，应把处理结果追加到新字符串。',
'O(n)，顺序扫描票号。','O(n)，保存新票号。');
ticketLab(326,'引用传参|票号校验|字符串边界','先规范票号，再检查长度和每个位置的字符类型。',
'验票口能否接受这个票号','F.16 SL.str.1',
'验票分两步。先按上一课的规则整理票号，再检查它是否由两个大写字母和四位数字组成。函数通过 const 引用查看整理后的字符串，无需再复制。\n\n先验证总长度，再读取固定下标。长度合法时才能保证下标 0 到 5 都可以访问。只要遇到一个不合格的字符，就可以立即返回。',
'if (s[5] == 0) return false; // 长度未知，可能越界','if (s.size() != 6) return false;','string',
`bool valid(const std::string& s) {
    if (s.size() != 6) return false; // 先确定六个位置都存在
    for (int i=0; i<2; ++i)
        if (s[i]<'A' || s[i]>'Z') return false;
    for (int i=2; i<6; ++i)
        if (s[i]<'0' || s[i]>'9') return false;
    return true;
}`,
`std::string ticket;
for (char c : x) {
    if (c == '-') continue;
    if (c >= 'a' && c <= 'z') c=char(c-'a'+'A');
    ticket+=c;
}
std::cout << (valid(ticket) ? "OK" : "INVALID");`,
'line','输入一行 1～100 个 ASCII 字符，只含字母、数字和连字符。去掉连字符并转为大写后，票号必须为六位，前两位是英文字母，后四位是数字。合法输出 OK，否则输出 INVALID。','ab-0031|OK;AB-03A1|INVALID;-|INVALID;A10000|INVALID;ZZ0000|OK;aa11111|INVALID',
'去掉分隔符并转大写|AB0031|检查长度和前两个字母|6 个字符，前缀 AB 合法|末尾四个位置都是数字','整理后是 AB03A1，数字段的第三位为 A，不符合格式。',
'为什么先检查 size？|保证随后访问的位置有效|触发自动补零|将小写自动转成大写|先检查长度能防止直接访问不存在的字符。','哪种形参能避免复制又限制写入？|const std::string&|std::string|std::string&|const 引用借用原对象，并限制通过该形参修改内容。',
'O(n)，规范化扫描一次，格式检查最多访问六个字符。','O(n)，保存规范化后的票号。');

// 阶段 2
ticketLab(327,'构造函数|封装余票|状态约束','把余票设为私有成员，让对象只接受合法的购票请求。',
'让场次自己管理余票','C.41 C.2',
'如果任意代码都能修改余票，库存很容易变成负数。把余票放进 Show 的私有成员中，只允许构造函数设置初始值，售票函数在扣减前检查库存。\n\n把“余票不会小于零”作为每次公开操作都应保持的条件。读取余票的成员函数用 const 标明它不会修改对象。',
'left -= count; return left >= 0; // 失败时库存已经改变','if (count > left) return false;','',
`class Show {
    int left;
public:
    explicit Show(int n) : left(n) {}
    bool sell(int count) {
        if (count > left) return false;
        left -= count; // 检查通过后才修改成员
        return true;
    }
    int remaining() const { return left; }
};`,
`int available, wanted;
in >> available >> wanted;
Show show(available);
bool ok=show.sell(wanted);
std::cout << ok << ' ' << show.remaining();`,
'stream','输入初始库存 n（0～1000）和申请张数 k（1～1000）。整笔订单能满足时售出，否则保留库存。输出是否成功（1 或 0）和剩余张数。','5 3|1 2;2 3|0 2;0 1|0 0;5 5|1 0;1000 1|1 999',
'创建 Show 对象|left = 5|检查申请量 3 后扣减库存|left = 2|成功标志为 1，同时输出余票','申请量超过 2 张，sell 立即返回，库存不变。',
'销售失败后应该保留哪个值？|原库存|负库存|固定为 0|失败时不提交扣减，下一笔订单仍可使用剩余名额。','读取库存的成员函数为什么声明为 const？|让只读对象也能调用它|让库存永远不变|强制在编译期求值|const 限制这次调用经由当前对象修改普通成员。');
ticketLab(328,'对象数组|std::vector<Show>|多场次订单','用 vector 存放多个场次，并且只修改订单指定的对象。',
'同时处理多个场次的订单','SL.con.2 C.41',
'每个场次都是一个独立对象，编号对应 vector 下标。处理订单时直接调用指定对象的成员函数。如果先复制一份对象，只会改到副本的库存。\n\n按输入顺序逐笔处理。上一笔成功订单留下的新库存，就是下一笔订单要检查的库存。失败的订单不会占座。',
'auto copy = shows[id]; copy.sell(n);','shows[id].sell(n);','vector',
`class Show {
    int left;
public:
    explicit Show(int n) : left(n) {}
    void sell(int n) { if (n<=left) left-=n; }
    int remaining() const { return left; }
};`,
`int n, seats;
in>>n>>seats;
std::vector<Show> shows(n, Show(seats));
int id,count;
while (in>>id>>count) shows[id].sell(count); // 修改对应场次
for (int i=0;i<n;++i) {
    if (i) std::cout << ' ';
    std::cout << shows[i].remaining();
}`,
'stream','输入场次数 n（1～100）和每场初始库存 s（0～1000）。随后最多 1000 对整数，每对是从 0 开始的有效场次编号和申请张数（1～1000）。库存不足就拒绝整笔订单。按编号输出各场余票。','2 5 1 3 0 4 1 4|1 2;1 2 0 3 0 1|1;2 4|4 4;3 0 2 1|0 0 0;3 4 2 4 0 3 0 1|0 4 0',
'场次 1 售出 3 张|5 2|场次 0 售出 4 张|1 2|场次 1 仅剩 2 张，最后一笔订单被拒绝','第一笔申请 3 张被拒绝，第二笔成功扣 1 张。',
'两个场次初始库存一样，卖出一张会改变几个对象？|指定的一个|所有场次|没有对象改变|vector 中各元素拥有独立的成员。','把 shows[id] 复制到局部对象后只修改副本，原库存如何变化？|保持原值|同步减少|被自动清零|复制出的 Show 拥有自己的 left 成员。',
'O(n+m)，初始化并输出 n 场，处理 m 笔订单。','O(n)，每场一个对象。');

// 阶段 3
ticketLab(329,'强类型枚举|票种解析','把输入代码转换为有名字的票种，再计算应付金额。',
'用枚举表示票种','ES.20 F.2',
'外部系统用 A 和 S 区分全价票和学生票。读入时做一次转换，业务函数只处理明确的票种。把票种放在命名空间内，可以避免 Adult 等常用名字互相冲突。\n\n扣款单位是整元。约定半价遇到奇数向下取整，因此用整数除法就能表达这条规则。',
'if (type == 1) return price/2; // 数字含义不清晰','if (type == Kind::Student) return price/2;','',
`namespace desk {
    enum class Kind { Adult, Student };
    int cost(Kind type, int price) {
        if (type==Kind::Student) return price/2;
        return price;
    }
}`,
`char code;
int price;
in>>code>>price;
// 输入字符只在读入时解释一次
desk::Kind type=code=='S'?desk::Kind::Student:desk::Kind::Adult;
std::cout << desk::cost(type,price);`,
'stream','输入字符 A（全价）或 S（学生半价）以及原价 p（0～10000 的整数）。计算应付金额，不能整除时向下取整。','S 15|7;A 15|15;S 0|0;S 2|1;A 0|0',
'把字符 S 转成票种|Kind::Student|选择半价公式|15 / 2|整数除法舍去小数部分','A 对应全价票，直接返回原价 15。',
'哪一层需要知道字符 S 的含义？|读入并转换票种的部分|所有调用方|表示金额的整数类型|集中转换可以让业务函数只处理枚举。','原价 1 元，按本题规则学生价是多少？|0 元|1 元|0.5 元|两侧都是整数，1 除以 2 向零截断。');
ticketLab(330,'虚函数分派|报价比较|并列规则','通过同一个基类接口计算不同报价，用比较运算符选出最优方案。',
'选择最便宜的票','C.128 C.160',
'售票系统有两项优惠，半价票把原价除以 2，优惠券从原价中减去 6 元且不低于 0。用两个派生类实现同一个报价接口，调用者通过基类引用取得价格。\n\n最终比较两个报价。先比较价格，同价时选择编号更小的方案。把规则写进运算符，杜绝两种方案因为同价而互相“小于”。',
'return cost <= other.cost; // 相同对象也会小于自己','return std::tie(cost,id) < std::tie(other.cost,other.id);','tuple',
`struct Rule {
    virtual int cost(int p) const=0;
    virtual ~Rule()=default;
};
struct Half final: Rule { int cost(int p) const override { return p/2; } };
struct Coupon final: Rule { int cost(int p) const override { return p<6 ? 0 : p-6; } };
struct Quote {
    int cost, id;
    bool operator<(const Quote& b) const {
        return std::tie(cost,id)<std::tie(b.cost,b.id);
    }
};
Quote ask(const Rule& rule,int price,int id) {
    return {rule.cost(price),id}; // 由实际的优惠类型选择实现
}`,
`Quote a=ask(Half{},x,1);
Quote b=ask(Coupon{},x,2);
Quote best=b<a?b:a;
std::cout << best.id << ' ' << best.cost;`,
'int','输入整元票价 p（0～10000）。方案 1 是半价，向下取整。方案 2 减 6 元，最低付 0 元。不可叠加，选择价格更低的方案，同价选编号小的。输出方案编号和实付金额。','10|2 4;12|1 6;0|1 0;1|1 0;4|2 0;20|1 10;13|1 6',
'方案 1 计算半价|1 号报价 5 元|方案 2 扣减 6 元|2 号报价 4 元|第二个报价更低','两种方案都收 6 元，按约定选 1 号方案。',
'为什么通过 Rule 的引用传参？|保留派生对象的动态类型|复制完整的派生对象|强制选择第一个实现|通过基类引用调用虚函数，最终执行实际对象的实现。','两个报价完全相同，应如何比较？|两边都不小于对方|两边都返回真|总是让最后一个更小|严格弱序要求对象不小于它自己。');

// 阶段 4
ticketLab(331,'重复验票|unordered_set::insert','用插入结果判断票号第一次出现的时刻。',
'识别重复进站的票号','SL.con.2 ES.71',
'验票口只关心票号是否出现过。用 unordered_set 保存已进站的号码，每个号码只存一份。调用 insert 后会得到一个迭代器和一个布尔值。用结构化绑定给它们命名，布尔值为真才表示新增。\n\n集合不保证遍历顺序。如果要找第一个重复票号，应在读取时判断。',
'seen.insert(id); if (seen.count(id)) ++duplicates;','if (!seen.insert(id).second) ++duplicates;','unordered_set','',
`std::unordered_set<int> seen;
int duplicates=0;
for (int id; in>>id; ) {
    auto [it, inserted]=seen.insert(id);
    if (!inserted) ++duplicates; // 同一张票第二次及以后都记作重复
}
std::cout << seen.size() << ' ' << duplicates;`,
'stream','输入 1～10000 个正整数票号，票号不超过 10⁹。每张票第一次出现时放行，重复出现时拒绝。输出放行次数和拒绝次数。','7 2 7 7 3|3 2;9 9 9|1 2;1|1 0;1 2 3|3 0;3 2 1 2 1 3|3 3',
'前两张票第一次出现|放行 2 次|接下来两次读到 7|拒绝 2 次|票号 3 首次出现，放行数再加一','同一票号第一次放行，后两次拒绝。',
'insert 返回的布尔值为 false 说明什么？|集合已有这个票号|集合为空|票号一定无效|元素保持唯一，已有的键不会重复插入。','票号 5 连续出现四次，应拒绝多少次？|3 次|1 次|4 次|只放行首次出现，之后每次都算一次拒绝。',
'平均 O(n)，极端哈希冲突下为 O(n²)。','O(k)，k 是不同票号数。');
ticketLab(332,'站点客流|map 排序|全局去重','让所有站点共用一份已验票号，再按站点汇总人数。',
'按车站统计实际进站人数','SL.con.2 ES.71',
'同一张票只能在全线使用一次。用一个集合记录全线已放行的票号，用一个 map 保存站号和对应的放行人数。只有成功插入票号时才更新相应站点。\n\nmap 的默认顺序按站号从小到大排列。输出时可以用结构化绑定读取每个键值对，不必另写排序循环。',
'++counts[station]; seen.insert(id); // 重复票也增加了人数','if (seen.insert(id).second) ++counts[station];','map unordered_set','',
`std::unordered_set<int> seen;
std::map<int,int> counts;
int station,id;
while (in>>station>>id) {
    if (seen.insert(id).second) ++counts[station]; // 只记首次有效的进站
}
bool first=true;
for (const auto& [key,n]:counts) {
    if (!first) std::cout << ' ';
    std::cout << key << '=' << n;
    first=false;
}`,
'stream','输入 1～10000 对正整数，每对依次为站号、票号，均不超过 10⁹。按输入顺序验票，每张票全线只允许放行一次。按站号升序输出有放行记录的站点，格式为 站号=人数，各项以空格分隔。','2 7 1 8 1 7 2 9|1=1 2=2;3 2 1 2|3=1;5 1|5=1;2 3 2 3 2 4|2=2;8 2 1 3 7 4|1=1 7=1 8=1',
'车站 2 放行票 7，车站 1 放行票 8|两站各 1 人|车站 1 再遇票 7|跨站重复，不计入人数|车站 2 放行票 9 后按站号升序输出','票 2 已在车站 3 使用，车站 1 没有任何人成功进站。',
'为什么 seen 要放在所有车站共用的范围内？|同一票号跨站也只可使用一次|避免对站号排序|所有车站人数相同|如果各站独立去重，同一张票可以在不同站重复使用。','哪个容器让输出自然按站号升序排列？|默认比较器的 map|unordered_map|queue|map 按键排序，遍历顺序稳定。',
'平均 O(n + k log(s+1))，k 为有效票数，s 为有效站点数。极端哈希冲突可达 O(n²)。','O(k+s)，分别保存已验票号和站点人数。');

// 阶段 5
ticketLab(333,'remove_if|取消订单|erase','正确删除取消的订单，确认容器的实际长度。',
'移除已取消的订单','SL.1 ES.71',
'正数表示有效订单，0 表示取消。remove_if 把需要保留的元素移到前面并返回新的逻辑末尾。向量的 size 此时还没变，新末尾之后的内容不能当作有效记录。\n\n把新末尾和原 end 交给 erase，才会真正缩短向量。有效订单的相对顺序得到保留。',
'std::remove_if(a.begin(),a.end(),cancelled); // 忽略了返回值','a.erase(std::remove_if(a.begin(),a.end(),cancelled),a.end());','algorithm vector','',
`std::vector<int> a;
for (int n; in>>n; ) a.push_back(n);
auto cancelled=[](int n) { return n==0; };
auto end=std::remove_if(a.begin(),a.end(),cancelled);
a.erase(end,a.end()); // 丢弃逻辑末尾之后的区域
std::cout << a.size();
for (int n:a) std::cout << ' ' << n;`,
'stream','输入 1～1000 个非负订单金额（不超过 10000），0 表示取消。保持原顺序，先输出有效订单数，再逐个输出有效金额，均用空格分隔。','8 0 6 0 4|3 8 6 4;0 0|0;9|1 9;1 0 0 3|2 1 3;0 5 5 0|2 5 5',
'把有效金额移到向量前面|有效前缀 8 6 4|从逻辑末尾开始擦除|size = 3|先输出个数，再按原顺序输出各项','全部订单取消，删除后向量为空，只输出个数 0。',
'remove_if 返回的迭代器表示什么？|有效区间的尾后位置|被删元素的个数|原数组首地址|整理后的有效区间是从 begin 到返回值的半开区间。','保留的订单会被自动按金额排序吗？|不会|会升序排列|会降序排列|remove_if 稳定地保留未删除元素的相对次序。',
'O(n)，整理、擦除和输出均为线性操作。','O(n)，保存输入金额。');
ticketLab(334,'流水结算|transform|降序排序|accumulate','用算法组合完成过滤、变换、排序和汇总。',
'生成一份实收流水','SL.1 ES.103',
'把流水处理拆成有顺序的四步。先过滤取消的订单，再从每笔有效订单中扣 1 元手续费。将净收入降序排列，最后用 long long 作为累加类型。\n\n金额为 1 的订单扣费后变为 0，但它仍是一笔有效订单。先扣费再过滤会错误地把这类订单当成取消。',
'auto total=std::accumulate(a.begin(),a.end(),0);','auto total=std::accumulate(a.begin(),a.end(),0LL);','vector algorithm numeric functional','',
`std::vector<int> a;
for (int v; in>>v; ) a.push_back(v);
a.erase(std::remove(a.begin(),a.end(),0),a.end());
std::transform(a.begin(),a.end(),a.begin(),[](int v){return v-1;});
std::sort(a.begin(),a.end(),std::greater<int>{});
// 用 64 位整数保存跨订单的总收入
std::cout << std::accumulate(a.begin(),a.end(),0LL);
for (int v:a) std::cout << ' ' << v;`,
'stream','输入 1～1000 个 0～10⁹ 的整数金额。0 表示已取消。每笔有效订单扣除 1 元手续费。先输出净收入总和，再按降序输出所有有效订单的净收入，用空格分隔。','3 0 8 1|9 7 2 0;0 0|0;1|0 0;5 5|8 4 4;1000000000 1000000000 1000000000|2999999997 999999999 999999999 999999999',
'去掉已取消的订单|3 8 1|扣除每笔手续费，按净额降序排序|7 2 0|三个净额合计为 9，零元净收入也要输出','两笔都已取消，没有手续费和明细，合计为 0。',
'为什么 1 元订单的净额 0 仍要输出？|它在扣费前是有效订单|所有取消订单也要输出|排序不能处理 0|只有原始金额为 0 才表示取消。','用 0LL 作为 accumulate 的初值有什么作用？|让累加采用 long long|改变输入数组|忽略负数|总和可能超过 int 范围，累加的类型由初值决定。',
'O(n log n)，排序是主要开销。','O(n)，用向量保存各笔收入。');

// 阶段 6
ticketLab(335,'RAII 回滚|预留座位|提交操作','把撤销动作放进析构函数，确保提前返回也能归还名额。',
'付款失败后归还座位','R.1 E.6',
'售票分为预留和确认两个步骤。预留成功就扣掉一个座位。若付款失败，预留对象析构时自动归还座位。若付款成功，调用 commit 解除回滚责任。\n\n预留对象只借用库存变量，因此库存要比预留对象先构造、后销毁。禁止复制预留对象，避免同一次预留被撤销两次。',
'--left; if (!paid) return; // 提前返回漏掉恢复库存','Hold hold(left); if (paid) hold.commit();','',
`class Hold {
    int& left;
    bool confirmed=false;
public:
    explicit Hold(int& n) : left(n) { --left; }
    Hold(const Hold&)=delete;
    Hold& operator=(const Hold&)=delete;
    void commit() { confirmed=true; }
    ~Hold() { if (!confirmed) ++left; } // 只有未确认的预留需要回滚
};`,
`int left, paid;
in>>left>>paid;
if (left>0) {
    Hold hold(left);
    if (paid) hold.commit();
}
std::cout << left;`,
'stream','输入初始余票数 n（0～1000）和付款结果 p（1 成功，0 失败）。有余票时先预留一席，付款成功则成交，失败则自动归还。没有余票时跳过。输出最终余票数。','3 0|3;3 1|2;0 1|0;1 0|1;1 1|0',
'构造预留对象，扣除一席|left = 2|付款失败，离开作用域并执行析构|left = 3|输出回滚后的库存','付款成功后 commit 改变了状态，析构不再归还名额。',
'为什么只在 left 大于 0 时创建 Hold？|构造函数会立即扣一席|析构函数不会运行|引用要求正数|在获取资源前保证库存足够，才能维持非负约束。','已付款的预留对象离开作用域时会怎样？|执行析构，保留扣减|不执行析构|再次扣减|commit 解除回滚责任，析构仍然会执行。');
ticketLab(336,'unique_ptr 转交|weak_ptr 观察|失效检测','转移出票权，再验证最后一份强引用释放后观察者的状态。',
'把票从售票窗口交给乘客','R.21 R.24',
'窗口用 unique_ptr 持有新票。出票后把所有权转给乘客的 shared_ptr，让检票屏只保存一份 weak_ptr。检票屏不能阻止乘客退票时销毁票据。\n\n查验时只调用一次 lock，并把结果保存到局部对象。成功时这份强引用保护接下来的读取，失败时没有票可以访问。退票要发生在尝试锁定之前。',
'auto held=owner; // 检票屏长期持有强引用','std::weak_ptr<int> screen=owner;','memory utility','',
`int number,cancel;
in>>number>>cancel;
auto window=std::make_unique<int>(number);
std::shared_ptr<int> owner(std::move(window));
std::weak_ptr<int> screen=owner;
if (cancel) owner.reset();
// 先锁定，再决定能否解引用
auto active=screen.lock();
std::cout << bool(window) << ' ' << (active?*active:-1);`,
'stream','输入正整数票号 n（1～10⁶）和退票标记 c（0 保留，1 退票）。窗口把唯一所有权交给乘客，检票屏只保留弱引用。按标记处理后，输出窗口是否仍有票（1 或 0）和检票屏读到的票号，票已销毁则第二项为 -1。','42 1|0 -1;42 0|0 42;1 1|0 -1;1 0|0 1;1000000 0|0 1000000',
'窗口把所有权移交给乘客|窗口为空，强引用 1 份|乘客退票，释放最后一个持有人|强引用 0 份，票据销毁|检票屏无法锁定票据，输出 -1 作为第二项','乘客保留强引用，检票屏可以临时锁定并读取 42。',
'检票屏保存 weak_ptr 会增加强引用计数吗？|不会|增加一份|增加两份|弱引用只观察对象，成功调用 lock 后才得到新的强引用。','先保存强引用再退票，票据一定立即销毁吗？|不会，保存的强引用还在|一定销毁|取决于票号|必须释放最后一份强引用，对象才会销毁。');

// 阶段 7
ticketLab(337,'optional 零值|string_view 参数|解析金额','用 optional 把零元票和缺失票价区分开。',
'查询零元票和缺失的票价','F.20 SL.str.2',
'零元可以是合法的优惠价格，不能同时拿 0 表示没有记录。用 optional<int> 表示金额，空值表示没有票价。解析函数只需临时查看输入，可以接收 string_view，最终返回一个独立的整数。\n\n先检查是否有值，再解引用。if (price) 检查可选值是否存在，if (*price) 才是检查内部整数是否非零。',
'if (price && *price) show(*price); // 会漏掉零元票','if (price) show(*price);','optional string_view',
`std::optional<int> parse(std::string_view text) {
    if (text=="-") return std::nullopt;
    int value=0;
    for (char c:text) value=value*10+(c-'0');
    return value;
}`,
`auto price=parse(x); // x 在调用期间一直存在
if (price) std::cout << *price;
else std::cout << "MISSING";`,
'line','输入一行 1～6 位十进制数字或单个减号。数字表示实际票价，允许前导零。减号表示票价缺失。输出整数金额或 MISSING。','000|0;-|MISSING;0|0;027|27;100001|100001',
'检查输入，000 不等于减号|存在票价字段|逐位累加，得到合法的零元票|optional 持有 0|可选值存在，因此输出数值 0','减号表示没有记录，函数返回空的 optional。',
'optional<int> 保存 0 时 has_value() 返回什么？|true|false|未定义|是否存在和内部数字的真假是两个不同的条件。','为什么返回整数而不返回局部字符串的视图？|整数独立于原文本的寿命|视图一定会复制字符|整数不能为零|读取完成后返回值拥有自己的数据。');
ticketLab(338,'variant 分支|std::get_if|订单状态','让不同订单状态各自携带所需的数据，避免无意义的金额。',
'生成订单状态摘要','SL.str.2 F.20',
'订单可能尚未支付、已经支付或已经取消。只有已支付状态需要携带金额。用三个类型分别表示状态，variant 在同一时刻只保存其中一个。\n\n用 get_if 取得当前分支的指针，匹配失败时返回空指针。待支付与零元已支付分别属于不同分支，即使都没有实收也不能混为一谈。',
'if (amount==0) state=Pending{}; // 零元也可能已经支付','if (auto p=std::get_if<Paid>(&state)) show(p->amount);','variant',
`struct Pending {};
struct Paid { int amount; };
struct Cancelled {};
using Order=std::variant<Pending,Paid,Cancelled>;`,
`int code,amount;
in>>code>>amount;
Order state=Pending{};
if (code==1) state=Paid{amount};
if (code==2) state=Cancelled{};
// 金额只在已支付分支读取
if (auto p=std::get_if<Paid>(&state)) std::cout << "PAID " << p->amount;
else if (std::holds_alternative<Pending>(state)) std::cout << "PENDING";
else std::cout << "CANCELLED";`,
'stream','输入状态码 s（0、1、2 之一）和金额 p（0～10⁶）。s 为 0 时输出 PENDING，为 1 时输出 PAID、一个空格和金额，为 2 时输出 CANCELLED。只有已支付状态保存金额。','1 0|PAID 0;0 50|PENDING;2 50|CANCELLED;1 50|PAID 50;2 0|CANCELLED',
'构造订单的初始状态|Pending|状态码 1 选择已支付分支|Paid{0}|get_if 成功并读出零元','状态码 0 对应待支付，输入金额 50 不进入订单状态。',
'哪一个状态需要保存金额？|Paid|Pending|Cancelled|让数据跟随有意义的分支可以减少无效组合。','实际存放 Cancelled 时 get_if<Paid> 返回什么？|空指针|金额 0|一个新的 Paid|get_if 不改变现有分支，类型不匹配时返回空指针。');

// 阶段 8
ticketLab(339,'类模板实例化|泛型累计器','用同一个类模板分别累计张数和大额收入。',
'把张数和金额交给同一套累计器','T.1 T.41',
'累计张数和累计金额的操作相同，但数值范围不同。把保存总量的类型写成模板参数 T。实例化时用 int 存张数，用 long long 存总收入。\n\n在创建对象时用花括号把累计值初始化为零。计算乘积时也要先转换成足够宽的类型，避免在进入函数前就发生溢出。',
'cost.add(count * price); // 可能先在 int 中溢出','cost.add(1LL * count * price);','',
`template<class T>
class Total {
    T sum{};
public:
    void add(T v) { sum+=v; }
    T value() const { return sum; }
};`,
`Total<int> sold;
Total<long long> cost;
int count, price;
while (in>>count>>price) {
    sold.add(count);
    cost.add(1LL*count*price); // 在第一次乘法前扩宽
}
std::cout << sold.value() << ' ' << cost.value();`,
'stream','输入 1～1000 对整数，每对为张数（1～100000）和单价（0～100000）。分别用两个 Total<T> 对象累计张数和总收入，输出这两项。','2 8 3 5|5 31;100000 100000|100000 10000000000;1 0|1 0;4 2 5 2|9 18;1 1 1 1 1 1|3 3',
'第一笔卖出两张单价 8 元的票|2 张，16 元|第二笔增加 3 张和 15 元|5 张，31 元|读出两个模板实例分别保存的数值','十万乘十万需要 64 位整数，先在乘法左侧放 1LL。',
'两个不同模板实参的实例会共用同一个 sum 吗？|不会|会|只有零值时会|sum 是非静态成员，每个对象都有独立存储。','把两个 int 相乘后再转成 long long 一定安全吗？|不一定|一定|只要都是正数就安全|乘法先按 int 完成，转换来不及修复已经发生的溢出。',
'O(n)，每笔订单更新两次。','O(1)，只有两个累计器。');
ticketLab(340,'可调用对象转发|引用折叠|批量计价','转交一次计价策略，并在批处理中重复使用它。',
'给批量结算传入不同的计价规则','F.19 T.1',
'把遍历订单和计算单价分开。入口函数用 T&& 接收调用者提供的策略，只在交给批处理函数时转发一次。进入循环后，策略已经有了名字，把它当作普通左值重复调用。\n\n传入可变的计数器或记录器时，按值复制会使调用者看不到状态变化。引用形参能保留原对象身份。',
'return batch(values, std::move(rule)); // 不区分调用方的值类别','return batch(values, std::forward<T>(rule));','vector utility',
`template<class Rule>
int batch(const std::vector<int>& values, Rule&& rule) {
    int sum=0;
    for (int value:values) sum+=rule(value); // 循环里反复使用同一策略
    return sum;
}
template<class T>
int checkout(const std::vector<int>& values,T&& rule) {
    return batch(values,std::forward<T>(rule));
}`,
`int discount;
in>>discount;
std::vector<int> values;
for (int v;in>>v;) values.push_back(v);
int calls=0;
auto price=[&](int v) {
    ++calls;
    return v>discount ? v-discount : 0;
};
int total=checkout(values,price);
std::cout << total << ' ' << calls;`,
'stream','先输入每笔减免金额 d，随后输入 1～1000 笔原价。d 与原价均为 0～10000 的整数。逐笔减免，最低付 0 元。用模板函数接收计价策略，输出应付总额和策略的调用次数。','3 10 2 5|9 3;5 0 5|0 2;0 8|8 1;1 2 3 4|6 3;7 9 9|4 2',
'把折扣 3 应用到前两笔|净额 7 和 0|再处理原价为 5 的订单|增加 2 元，调用 3 次|将三笔净额相加并报告调用次数','两笔原价都没有超过减免额，但策略仍执行两次。',
'外层转发的主要目的是保留什么？|调用者实参的值类别|当前总金额|下标范围|用模板参数 T 恢复原来传入的是左值还是右值。','为什么没有把折扣从总价中一次性减掉？|每笔都有独立的零元下限|无法累加整数|函数模板不允许减法|原价不足减免额的部分不应补贴其他订单。',
'O(n)，策略对每笔调用一次。','O(n)，保存订单数组。');

// 阶段 9
ticketLab(341,'双边界|到站区间|时间段统计','从排好序的时间表中找出落在闭区间内的乘客数量。',
'统计高峰时段的到站人数','SL.1 Per.1',
'将到站时刻升序排列后，同一个时间段内的乘客占据一段连续位置。lower_bound(L) 定位首个不早于 L 的位置，upper_bound(R) 定位首个晚于 R 的位置。将后者减去前者，就能同时计入两个端点的重复值。',
'auto last=std::lower_bound(a.begin(),a.end(),r); // 排除了时刻 r','auto last=std::upper_bound(a.begin(),a.end(),r);','vector algorithm','',
`int l,r;
in>>l>>r;
std::vector<int> times;
for (int t;in>>t;) times.push_back(t);
auto first=std::lower_bound(times.begin(),times.end(),l);
auto last=std::upper_bound(times.begin(),times.end(),r);
// 两个迭代器之间的距离就是人数
std::cout << last-first;`,
'stream','先输入起止时刻 L R，再输入 1～10000 个按非降序排列的到站时刻。所有时刻均为 0～1440 的整数，L ≤ R。输出区间 [L,R] 内的到站人数。','2 4 1 2 2 4 4 6|4;3 3 1 2 4|0;0 0 0 0 0|3;0 1440 1 2 1440|3;5 9 1 2|0;3 3 3 3 4|2',
'查找第一个大于等于 2 的位置|下标 1|查找第一个严格大于 4 的位置|下标 5|用右边界减去左边界','没有人恰好在时刻 3 到站，两个边界重合。',
'为什么右侧用 upper_bound？|需要包含所有等于 R 的元素|排除所有等于 R 的元素|为了查找第一个等于 L 的位置|第一个大于 R 的位置正好是有效区间的尾后位置。','两边界相等时答案是多少？|0|1|无法计算|空区间中没有乘客，两位置之差为零。',
'读入 O(n)，每次对 vector 做两次二分查询共 O(log n)。','O(n)，存储时刻表。');
ticketLab(342,'二分可行性|最少车次|运力上限','用一次顺序扫描检查运力，再用二分寻找最小可行容量。',
'在规定车次内运完所有乘客','SL.1 ES.103',
'每组乘客必须一起上车，发车时也不能改变组的先后顺序。给定容量后，当前车尽量多装，装不下下一组时再发车。这样第一辆车覆盖的前缀最长，把同样的判断应用到后续车辆即可。\n\n容量增大不会使原本可行的分组失效。左边界取单组最大人数，右边界取全部人数，寻找第一个能在规定车次内完成的容量。',
'if (load + group >= capacity) ++trips; // 刚好装满也被拆开','if (load + group > capacity) ++trips;','algorithm vector numeric','',
`int limit;
in>>limit;
std::vector<int> groups;
for (int g;in>>g;) groups.push_back(g);
int low=*std::max_element(groups.begin(),groups.end());
int high=std::accumulate(groups.begin(),groups.end(),0);
auto fits=[&](int capacity) {
    int load=0,trips=1;
    for (int g:groups) {
        if (load+g>capacity) { ++trips; load=0; }
        load+=g;
    }
    return trips<=limit;
};
while (low<high) {
    int mid=low+(high-low)/2;
    if (fits(mid)) high=mid; // 可行时保留当前答案并继续缩小
    else low=mid+1;
}
std::cout << low;`,
'stream','先输入允许的最大车次 k（1～10000），再依次输入 1～10000 组人数（每组 1～10000 人）。不能改变顺序或拆分同组乘客。每车容量相同，求在 k 车次内运完所有人的最小容量。','2 3 2 2 3|5;1 3 2 2 3|10;10 2 8 3|8;2 1 2 3 4|6;3 5|5;2 7 2 5 10 8|18',
'先试容量 6，可以分两车完成|上界降到 6|再试容量 4，至少要三车|下界提高到 5|容量 5 允许两车各载 5 人，取得最小值','只允许发一辆车，容量必须达到总人数 10。',
'判断是否可行为什么不排序？|要保留候车次序|所有输入已经排序|排序会影响人数总和|打乱顺序会改变可以一起上车的分组。','某个容量可行，增加容量后会怎样？|仍然可行|一定不可行|必须再增加车次|直接沿用原方案即可证明可行性具有单调性。',
'O(n log(S+1))，S 是总人数，每次可行性判断扫描全部分组。','O(n)，存放分组人数。');

// 阶段 10
ticketLab(343,'future 结果顺序|订单回执','分清任务完成的顺序与结果输出的顺序。',
'按下单顺序打印回执','CP.31 CP.60',
'两个窗口分别处理订单，第二笔先完成。要按下单顺序输出，只需按提交时的顺序保留两个 future。结果写入共享状态的先后顺序，不会改变每个 future 对应哪一笔订单。\n\n网页示例先写入两个结果，再依次读取。本地实验使用两个线程，用同步点保证第二笔先完成。',
'std::cout << b.get() << \' \' << a.get(); // 把完成顺序当作下单顺序','std::cout << a.get() << \' \' << b.get();','future','',
`int first,second;
in>>first>>second;
std::promise<int> p1,p2;
auto a=p1.get_future();
auto b=p2.get_future();
p2.set_value(second*3); // 第二笔先完成
p1.set_value(first*3);
std::cout << a.get() << ' ' << b.get();`,
'stream','输入按下单顺序排列的两笔张数 a b（各 1～1000），每张 3 元。第二笔先处理完成。用两个 promise 分别写入金额，按下单顺序输出两张回执的金额。','4 1|12 3;1 4|3 12;1 1|3 3;1000 2|3000 6;5 7|15 21',
'窗口 2 写入第二笔金额|b 已就绪，值为 3|窗口 1 再写入第一笔金额|a 已就绪，值为 12|先取 a 再取 b，保持提交顺序','窗口 2 先交付 12，输出时仍先读窗口 1 的 3。',
'第二笔先完成时，第一笔的 future 会拿到哪一笔的结果？|第一笔|第二笔|随机一笔|每个 future 关联自己的共享状态。','同一线程先 get 再给同一状态 set_value 有什么风险？|一直等待自己尚未执行的操作|结果自动交换|自动返回零|没有其他执行者完成写入时，等待可能一直持续。');
localThreads(343,`#include <future>
#include <thread>
#include <latch>
#include <iostream>
int main() {
    std::promise<int> p1,p2;
    auto a=p1.get_future();
    auto b=p2.get_future();
    std::latch ready(1);
    std::jthread left([&]{ ready.wait(); p1.set_value(12); });
    std::jthread right([&]{
        p2.set_value(3);
        ready.count_down(); // 第二笔已经交付，再放行第一笔
    });
    std::cout << a.get() << ' ' << b.get();
}`,'12 3','两名工作线程按固定的先后顺序交付金额，主线程仍然按下单顺序读取。');
ticketLab(344,'库存互斥|异步任务|合并结果','把检查和扣减放进同一临界区，合并多个工作者的售票结果。',
'让两个窗口共用同一份余票','CP.20 CP.43',
'两个窗口都可能尝试卖掉最后一张票。如果在锁外检查余票，即使扣减时加锁，两个窗口仍可能各自依据过时的判断卖出票。把检查和扣减一起交给同一把互斥锁保护。\n\n网页使用 deferred，在调用 get 时依次运行任务，便于分析每次扣减。本地实验才启动并发的两个工作者，验证总销量和余票。窗口各自售出的数量可能变化，因此只输出两者合计。',
'if (left>0) { std::lock_guard guard(m); --left; }','std::lock_guard guard(m); if (left>0) --left;','future mutex','',
`int left,a,b;
in>>left>>a>>b;
std::mutex m;
auto sell=[&](int requests) {
    int sold=0;
    for (int i=0;i<requests;++i) {
        std::lock_guard guard(m);
        if (left==0) break;
        --left; // 检查和扣减共享同一个临界区
        ++sold;
    }
    return sold;
};
auto f=std::async(std::launch::deferred,sell,a);
auto g=std::async(std::launch::deferred,sell,b);
int sold=f.get();
sold+=g.get();
std::cout << sold << ' ' << left;`,
'stream','输入余票 n 和两个窗口各自尝试购买的次数 a b（三者均为 0～1000）。每次只买一张，售完即停止。输出两个窗口的总销量和最终余票。网页检查确定的总量，线程调度请在本地实验中观察。','5 3 4|5 0;9 3 4|7 2;0 2 2|0 0;1 1 1|1 0;7 0 0|0 7;4 0 8|4 0',
'网页先取窗口 A 的结果，成功 3 次|售出 3 张，剩余 2 张|再运行窗口 B，最多还能卖 2 张|合计售出 5 张|核对初始库存等于总销量与余票之和','7 次购票都能成功，最终剩余 2 张。',
'库存判断放在锁外，扣减放在锁内是否足够？|不够，两步必须一起保护|足够|只要余票为奇数就足够|无同步地读写同一库存会发生数据竞争，即使分开同步也可能按过期判断扣减。','本地并发实验中哪个量不依赖调度？|两个窗口总销量|第一个窗口销量|最后一次取锁的窗口编号|所有请求都处理完后，总销量由总请求数和库存决定。',
'O(a+b)，每个购票请求至多处理一次。','O(1)，只有两个任务和固定数量的共享状态。');
localThreads(344,`#include <iostream>
#include <future>
#include <mutex>
int main() {
    std::mutex m;
    int left=5;
    auto sell=[&](int n){
        int sold=0;
        while (n-->0) {
            std::lock_guard guard(m);
            if (!left) break;
            --left; // 在同一把锁内检查和扣减
            ++sold;
        }
        return sold;
    };
    auto a=std::async(std::launch::async,sell,3);
    auto b=std::async(std::launch::async,sell,4);
    int total=a.get()+b.get();
    std::cout << total << ' ' << left;
}`,'5 0','两笔任务使用 launch::async。把余票从 5 改成 9，再对比网页中的第二个样例。');

// 阶段 11
ticketLab(345,'std::integral|std::span|连续数据','为统计函数约束元素类型，借用连续区间而不复制容器。',
'写一个只读的票款统计接口','T.10 F.16',
'统计函数需要知道每笔金额和笔数，无需拥有整张表。用 span<const T> 表示只读的连续区间。用 std::integral 约束元素类型，避免把小数金额无意间截断。\n\n函数只在调用期间使用这个视图，不把它保存到容器寿命之外。调用处显式构造匹配的 span，模板参数由视图的元素类型推导。',
'int price = 2.75; // 允许隐式丢掉小数部分','template<std::integral T> long long sum(std::span<const T> values);','concepts span vector',
`template<std::integral T>
long long sum(std::span<const T> values) {
    long long total=0;
    for (T value:values) total+=value;
    return total;
}`,
`std::vector<int> data;
for (int x;in>>x;) data.push_back(x);
// 视图只借用 data 内已有的连续元素
std::cout << sum(std::span<const int>{data});`,
'stream','输入 1～1000 笔整数金额（0～10⁹）。用约束为 std::integral 的模板函数接收只读 span，输出整数总额。','6 2 5|13;0|0;1000000000 1000000000 1000000000|3000000000;1 1|2;7|7',
'从 vector 构造只读 span|视图长度为 3|按顺序处理前两笔|累计 8 元|最后一笔增加 5 元','视图里有一个零值，累计结果为零。',
'span 会取得 vector 的所有权吗？|不会|一定会|长度大于 1 时会|span 是借用视图，原容器仍然管理存储。','std::integral 能直接约束哪种类型？|long long|double|std::string|这个标准概念检查整数类型，不把浮点类型当作整数。',
'O(n)，扫描票款一次。','O(n) 保存输入，统计函数本身只需 O(1) 额外空间。');
ticketLab(346,'范围管道|格式化票据|std::format','把筛选和变换写成惰性视图，再输出格式固定的票据。',
'打印带编号的结算单','SL.1 ES.71',
'收银台只统计非零的售出票数。filter 选出有效订单，transform 把张数变成金额。创建管道时不会生成一份完整的金额数组，遍历时才逐个读取结果。\n\n票据编号需要固定的最小宽度。格式串中的 04 表示宽度为 4，左侧补零。只给编号补零，金额按普通整数输出。',
'auto paid=items;\nstd::erase_if(paid,invalid); // 多复制一份','auto paid=items | std::views::filter(positive);','ranges vector format','',
`int id;
in>>id;
std::vector<int> items;
for (int n;in>>n;) items.push_back(n);
auto paid=items | std::views::filter([](int n){return n>0;})
                | std::views::transform([](int n){return n*6;});
int count=0,total=0;
for (int price:paid) { ++count; total+=price; }
// 只给结算单编号补零
std::cout << std::format("T{:04} {} {}",id,count,total);`,
'stream','输入结算单编号 id（0～9999）和 1～1000 笔订单的张数（0～100）。0 表示取消，每张票 6 元。输出 T 加四位补零编号、有效订单笔数和总金额，三项以空格分隔。','7 2 0 3|T0007 2 30;12 0 0|T0012 0 0;0 1|T0000 1 6;1234 3 3|T1234 2 36;9999 0 100|T9999 1 600',
'过滤取消的订单，保留张数 2 和 3|2 笔订单|按每张 6 元计算|12 元和 18 元|编号 7 补成四位，金额合计 30 元','编号补成 0012。全部取消时，订单数和金额都为零。',
'有效订单笔数和总张数相同吗？|不一定，一笔可以有多张|一定相同|永远不同|遍历一次有效记录只增加一笔，金额按张数计算。','编号 42 用四位补零显示是什么？|0042|4200|42.00|整数格式使用前导零填充到最小宽度。',
'O(n)，遍历范围时逐笔处理。','O(n) 保存原始张数，管道只保留固定大小的视图。');

// 阶段 12
ticketLab(347,'邻接表|无向连接|直达站点','用邻接表描述车站间的双向连接，按编号列出直达站。',
'先把车站连接成图','SL.con.2 SL.con.3',
'用整数为车站编号。一条双向线路连接 u 和 v，需要把 v 放进 u 的邻居表，同时把 u 放进 v 的邻居表。若同一对车站之间有多趟车，直达站列表只保留一个编号。\n\n每站使用有序集合保存邻居，插入时去重，输出时自然按编号递增。下一课会复用建图方法，再从直接相邻扩展到多次乘车。',
'graph[u].insert(v); // 只能从 u 走到 v','graph[u].insert(v); graph[v].insert(u);','set vector','',
`int n,start;
in>>n>>start;
std::vector<std::set<int>> graph(n);
int u,v;
while (in>>u>>v) {
    graph[u].insert(v);
    graph[v].insert(u); // 双向线路要记两次
}
std::cout << graph[start].size();
for (int next:graph[start]) std::cout << ' ' << next;`,
'stream','输入车站数 n（1～1000）、出发站 s，随后最多 5000 对双向直达线路 u v。车站编号均为 0 到 n−1，u 与 v 不同，线路可重复。输出从 s 可直达的不同站数，再按升序输出这些站的编号，各项用空格分隔。','5 1 0 1 1 3 1 0 3 4|2 0 3;3 2 0 1|0;1 0|0;3 2 1 2 0 2|2 0 1;3 1 1 2 2 1|1 2',
'双向记录前两条线路|1 的邻居是 0 和 3|再读到 1 与 0 的重复连接|邻居仍为 0 和 3|3 到 4 需要换乘，4 不在直达站中','线路只连接 0 和 1，车站 2 是孤立点。',
'线路 0 到 1 双向通行，站 1 的邻接表应包含哪个站？|0|2|无需添加|每个端点都要记录另一个端点。','同一对车站有两条线路，为什么只输出一次？|按目的站去重|只保留起点|每次只读一条线路|set 让同一个邻居编号只保留一份。',
'O(n+m log(n+1))，最多向有序集合执行 2m 次插入。','O(n+m)，保存每站的邻居。');
ticketLab(348,'换乘规划|广度优先搜索|std::expected 结果','按层找出最少乘车段数，用 C++23 的 expected 区分成功和不可达。',
'给乘客规划最少换乘路线','F.20 SL.con.3',
'沿用上一课的双向线路。每经过一条边，就乘一段车。所有边代价相同，用队列按段数从小到大扩展，第一次发现某站就是到它的最少段数。入队时就记录距离，避免在环中反复访问。\n\n每条边都需要乘一趟独立的车。经过 k 段需要换乘 k−1 次。起终点相同则不用换乘，无法到达时用 std::unexpected 返回错误。调用者不必把某个合法的数字当作失败。',
'return distance[target] - 1; // 原地出发会得到负数','return std::max(0, distance[target]-1);','vector queue string expected algorithm',
`using Graph=std::vector<std::vector<int>>;
std::expected<int,std::string> transfers(const Graph& graph,int start,int target) {
    std::vector<int> distance(graph.size(),-1);
    std::queue<int> pending;
    distance[start]=0;
    pending.push(start);
    while (!pending.empty()) {
        int u=pending.front();
        pending.pop();
        if (u==target) return std::max(0,distance[u]-1);
        for (int v:graph[u]) {
            if (distance[v]!=-1) continue;
            distance[v]=distance[u]+1; // 首次发现时记录最短段数
            pending.push(v);
        }
    }
    return std::unexpected(std::string("NO_ROUTE"));
}`,
`int n,start,target;
in>>n>>start>>target;
Graph graph(n);
int u,v;
while (in>>u>>v) {
    graph[u].push_back(v);
    graph[v].push_back(u);
}
// 零次换乘也是成功结果
auto result=transfers(graph,start,target);
if (result) std::cout << *result;
else std::cout << result.error();`,
'stream','输入车站数 n（1～1000）、起点 s 和终点 t，随后最多 5000 对双向线路 u v。所有站号为 0 到 n−1。每条边代表一段独立车程，连续乘两段需换乘一次。输出最少换乘次数。起终点相同或直达时输出 0，不可达输出 NO_ROUTE。','5 0 4 0 1 1 2 2 4 1 3|2;4 0 3 0 1 2 3|NO_ROUTE;1 0 0|0;2 0 1 1 0|0;4 0 3 0 1 1 2 2 3 3 0|0;4 2 3 3 1 2 1 0 1|1',
'从车站 0 直达 1|到站 1 用 1 段|扩展 1 的邻居，发现 2 和 3|到站 2 和 3 用 2 段|再从 2 到 4 共乘三段，换乘两次','起点和终点属于不同连通分量。队列耗尽后返回 NO_ROUTE。',
'到目的站最少需要乘三段车，要换乘几次？|2 次|3 次|1 次|第一段直接上车，从第二段开始每换一趟车计一次。','expected<int,string> 中的结果是整数 0 时，if (result) 走哪一条路径？|成功分支|错误分支|无法判断|布尔转换检查是否有结果，零次换乘仍是合法结果。',
'O(n+m)，每个站最多入队一次，每条边从两端检查。','O(n+m)，邻接表占 O(n+m)，队列和距离表占 O(n)。');

// The hint should help on a different input. Keep the example's numbers and
// the complete algorithm out of it until the learner opens the solution.
if(typeof demos!=='undefined'){
  const practiceNotes={
    320:[
      '先在输出里找一找，哪些字符写在引号里，哪一部分来自变量？把 7 换成两位数，再看文字和空格的位置。',
      '把输出分成固定的前缀和会变化的票号。前缀里可以包含一个空格。',
      '程序已经把票号读到 x。用同一条输出语句先写字符串 "Ticket "，再写变量 x。只需要改动 x 的输入值，前缀对任何票号都相同。'
    ],
    321:[
      '先把张数设为 3，再把它改成 5。比较两次运行时哪个变量保持不变。',
      '每张票都是 6 元。先想想需要读取几个整数，程序里又有哪些量是题目给定的。',
      '用一个变量接收张数，把单价保存在另一个变量里。两者相乘就是实付金额。题目规定最多买 1000 张，乘积不超过 6000。'
    ],
    322:[
      '库存固定为 5。先让申请量等于库存，再增加一张，观察程序走进哪个分支。',
      '刚好售完也算成功。写判断条件时先把相等的情况放进去。',
      '先比较申请量与余票，申请量不超过库存时输出两者之差，否则直接输出 -1。不要让失败的订单也修改库存。'
    ],
    323:[
      '把同一笔订单的张数从 4 调到 3，观察折扣是对整单生效，还是只对超出的部分生效。',
      '先根据张数选单价，再乘张数。函数只负责一笔订单。',
      '让计价函数按 n 是否达到 4 返回 n × 8 或 n × 10，主函数只负责读取和输出。把门槛单独放在函数里，下一课就可以复用这条规则。'
    ],
    324:[
      '先按 2、4、0、9 的顺序读订单，再把它们换成 2、2、0。注意折扣取决于每笔订单自己的张数。',
      '别用当天总张数判断折扣。想一想计价函数应该在循环内还是循环外调用。',
      '准备两个初值为零的累计量。每次成功读入非零张数，分别加上本次张数和这笔订单的金额。读到 0 或读取失败时，两个累计量都不再更新。'
    ],
    325:[
      '先试 ab-07，再试 a--001。连续的分隔符和数字 0 应该分别怎样处理？',
      '创建一个空结果串。按原顺序只写入保留的字符，比一边遍历一边擦除更容易检查。',
      '范围循环读入每个字符。遇到连字符就跳过。小写字母按 ASCII 中与 a 的距离换成对应大写字母，数字保持原样追加。票号始终按文本保存。'
    ],
    326:[
      '把 ab-0031 改成 AB-03A1。两者去掉分隔符后一样长，试着找出后者出错的下标。',
      '先检查清洗后的长度，再检查各个位置。长度不足时不要先访问最后一个字符。',
      '先把输入规范化，再把结果作为常量引用传给校验函数。长度必须恰好为 6，前两个位置逐个验证为大写字母，其余四位必须是数字。任一检查失败即可返回。'
    ],
    327:[
      '比较库存 5 和库存 2 两次申请 3 张的结果。重点看失败之后有没有多扣或少扣。',
      '让库存保持私有。成员函数先判断能否接受整笔订单，再决定是否更新库存。',
      '构造场次时用参数初始化余票。sell 在不足时直接返回 false，在足够时一次扣完并返回 true。主函数打印返回值和调用后的剩余量，避免在两个地方实现扣减。'
    ],
    328:[
      '给不同场次交错下单。再换成只有一个场次的样例，看一次拒单会不会影响下一笔合法订单。',
      '编号从 0 开始。每次只找到一个场次，直接对其中的对象调用售票函数。',
      '先用相同的初始库存创建 n 个场次对象。每读入一对编号和数量，就更新指定场次。所有订单结束后，从下标 0 开始依次输出各场余票，失败的订单保持原库存。'
    ],
    329:[
      '把票种从 S 改成 A，原价仍为 15。检查半价计算的取整方向。',
      '字符负责接收输入，程序内部可以用枚举标明含义。',
      '在输入处把 A 和 S 映射到不同的票种。用票种决定返回原价还是整数除以 2 的结果。价格非负，所以整数除法截去小数部分就符合要求。'
    ],
    330:[
      '原价取 10 和 12 时分别比较报价。留意两种优惠恰好同价的情况。',
      '除了价格，还要为每个报价保存方案编号。先比较哪一项才能满足同价规则？',
      '两个派生类各自实现计价接口。经基类引用获取报价，保证优惠券计算不低于零。按实付金额、方案编号的顺序比较两个报价，输出胜出者的编号和金额。'
    ],
    331:[
      '先找出每张票第一次出现的位置，再只输入三个相同票号。对照集合大小和重复次数。',
      '关注 insert 返回值中的布尔量。它能告诉你这一次是否真的加入了新元素。',
      '维护一份已放行票号的集合。插入成功就新增一个有效票号，失败就把拒绝次数加一。处理结束后，集合的大小正好等于放行次数。'
    ],
    332:[
      '把同一票号先交给车站 3 再交给车站 1。实际放行的先后和最后的输出顺序是两件事。',
      '用一份集合回答这张票是否用过，用另一份映射回答各站分别放行了几人。',
      '按输入顺序全线去重。只有首次插入票号时才给对应站点加一，避免建立零人站点。最后遍历按站号排序的 map，输出每站的有效人数。'
    ],
    333:[
      '观察 remove_if 返回的位置。改成只有 0 的输入，再对照 erase 前后的元素个数。',
      '先把符合取消条件的元素移到有效区间之外，记住新的逻辑末尾。',
      'remove_if 将保留元素按原顺序排到前面，并返回第一个无效位置。调用 erase 删除从该位置到末尾的区间。若全部取消，输出长度 0 即可。'
    ],
    334:[
      '只留意输入中的金额 1。它扣费后也是 0，为什么不会和已取消的订单一起消失？',
      '取消标记只在原始金额中有效。想清楚删除、扣费、排序和求和的先后顺序。',
      '先删除原值为零的项，再对每笔有效金额减一，按降序排列净额。用 0LL 作为累加初值，保证大额订单不会在求和途中溢出，最后输出总额和各笔净额。'
    ],
    335:[
      '只改付款标记。跟踪预留对象构造时先少一张，离开作用域时是否补回。',
      '让预留对象记住它扣减的库存和这次付款是否确认。析构时还需要执行什么？',
      '有票时构造局部预留对象并扣减库存。付款成功才确认。离开作用域时析构函数只回滚未确认的预留，输出放在作用域外，确保读到结算后的库存。'
    ],
    336:[
      '比较乘客保留和退票两种情况。看窗口的指针和检票屏的弱引用各在哪一步发生变化。',
      '弱引用只能观察。需要读取票号时，先把 lock() 的结果保存下来并判断它是否为空。',
      '先用 unique_ptr 创建票，再移动给乘客的 shared_ptr，由检票屏保存 weak_ptr。若乘客退票就释放最后的强引用。最后锁定弱引用，成功才读取票号，否则输出 -1。'
    ],
    337:[
      '先解析 000，再解析减号。观察判断条件检查的是有没有值，还是数值是否非零。',
      '看见减号时直接返回无值状态。其他输入即使全是 0，也要返回一个整数。',
      '解析函数只借用输入文本。逐位把当前值乘十并加上新数字，返回一个有值的 optional。调用方先判断是否有值，再决定打印金额还是 MISSING。'
    ],
    338:[
      '试一笔已支付的零元订单和一笔还在等待支付的订单。观察状态与金额的关系。',
      '先决定订单属于哪种状态，再考虑是否需要读取它携带的金额。',
      '用 variant 只保存一种当前状态。初始值为 Pending，再按状态码改成 Paid 或 Cancelled。通过 get_if 检查已支付分支，只在获得有效地址时输出金额。'
    ],
    339:[
      '用张数和单价都为 100000 的订单测试。比较先按 int 相乘再赋值，和先把乘法提升到 long long 的区别。',
      '累加器保存的是大整数，能自动保证传给它的乘法也用大整数吗？',
      '分别实例化保存张数和金额的累计器。张数上限为一亿，总额上限为十万亿。让 1LL 从第一次乘法开始参与运算，再把金额加入 long long 累计器。'
    ],
    340:[
      '改动折扣和原价，观察即使本笔应付为零，回调是否仍被调用一次。',
      '把调用次数保存在回调外，通过引用捕获修改它。把负的应付金额截为零。',
      'checkout 接收转发引用，把策略转发给 batch。batch 逐笔调用同一策略，每笔都增加一次计数，并返回非负净额计入总和。不要对已经累计的总额统一扣一次折扣。'
    ],
    341:[
      '先查包含重复端点的 [2,4]，再查没有乘客的 [3,3]。标出两次查询的两个迭代器位置。',
      '左侧找第一个不小于 L 的时刻，右侧应该找大于 R，还是不小于 R？',
      '输入已经有序。lower_bound 找到第一个不小于 L 的位置，upper_bound 找到第一个严格大于 R 的位置。两者之差正好是含左右端点的乘客数。没有匹配时位置相同。'
    ],
    342:[
      '对同一组乘客依次尝试容量 4、5 和 6。再把允许车次改为 1，观察可行容量的分界。',
      '给定容量时，按顺序尽量装满当前车，放不下下一组再开新车。容量增加后，需要的车次会增加吗？',
      '下界取人数最多的一组，上界取总人数。对一个容量，尽可能装满首车就能给后续车次留下最少的乘客，依次扫描可算出最少车次。在可行容量形成的后缀上二分，首个可行值就是答案。'
    ],
    343:[
      '让第二笔先写入结果，再交换两笔张数。检查打印顺序取决于 set_value 还是 get 的调用顺序。',
      '按订单编号各保留一对 promise 和 future，把完成任务与读取任务结果分开。',
      '先取得两笔订单各自的 future，再按题意把第二笔、第一笔金额写入对应的 promise。输出端始终先读取第一笔的结果，每个 future 只调用一次 get。'
    ],
    344:[
      '先试库存不够的情况，再把库存加到 9。网页核对总量，打开本地实验才会看到两个真实窗口并发售票。',
      '写出一个必须一直成立的关系，已售张数加上余票应等于初始库存。整个检查和扣减过程要受同一把锁保护。',
      '每个窗口在锁内检查余票，够用时扣减一张并记录本窗口成功次数。合并两个结果，检查总销量与余额。网页示例采用延迟执行，另用本地线程检验并发访问。'
    ],
    345:[
      '把连续存储的金额数组视为只读区间，观察函数形参。金额为零时同样应该得到一个合法总和。',
      '模板约束判断元素类型，span 表示可读范围。不要让累加器的类型限制总额。',
      '用 integral 限制模板实参，从 vector 构造指向同一存储的只读 span。按元素遍历求和，使用 long long 处理可能超过 int 范围的总额。借用期间不要改变底层存储。'
    ],
    346:[
      '把订单全部改为取消状态，检查结算单编号、有效订单数和总金额是否都按格式显示。',
      '将过滤和变换串成视图。想一想编号要补零到四位时，format 的宽度和填充字符应怎样写。',
      '对张数先过滤零，再把有效张数乘以 6。遍历视图时同步统计有效笔数和金额。用格式串 T{:04} {} {} 保留编号的前导零，即使没有有效订单也输出完整结算单。'
    ],
    347:[
      '先加入一条已经存在的反向线路，再把出发站改成孤立站。观察邻接集合的大小。',
      '每条线路都能双向通行。想想哪种容器既能去掉重复邻居，又能按编号顺序遍历。',
      '为每个站建立有序集合，读一条线路就在两个端点各插入一次对方的编号。集合自动去重。打印出发站的邻居数量，再按升序输出，孤立站只输出 0。'
    ],
    348:[
      '对比三种路线，起点等于终点、直达、不可达。特别留意最少乘车段数和换乘次数有什么区别。',
      '从起点按层搜索，首次到达一个站时记录乘车段数。找不到目标时需要一个和 0 不同的结果。',
      '双向建图后从起点做 BFS。第一次出队到达目标时，段数已经最少。把段数减一并限制为非负数，可同时处理直达和原地不动。队列耗尽仍未到达就用 unexpected 返回 NO_ROUTE。'
    ]
  };
  for(const [id,[guide,hint,method]] of Object.entries(practiceNotes)){
    Object.assign(demos[id],{guide,hint});
    solutions[id].method=method;
  }
}
