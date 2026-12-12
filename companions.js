// Each workshop owns a stable ID, two trace transitions, an editable example,
// a distinct second input, a judged exercise and two conceptual questions.
// Quiz/review pages need the metadata but do not build the C++ programs.
function workshop(id,title,refs,concept,bad,good,headers,definitions,body,
                  kind,task,cases,trace,editWhy,firstQuiz,secondQuiz,
                  time='O(1)，只执行固定次数的操作。',space='O(1)，只保留固定数量的值。'){
  if(!cases.includes(";"))throw Error("Missing test cases for "+id);
  const tests=cases.split(';').map(pair=>pair.split('|'));
  const [[input,answer],[other,changed]]=tests;
  const [step,middle,action,after,why]=trace.split('|');
  const rows=[firstQuiz,secondQuiz].map(q=>q.split('|'));
  const setup=value=>kind==='int'?'int x = '+value+';':
    kind==='line'?'std::string x = '+JSON.stringify(value)+';':
    'std::istringstream in('+JSON.stringify(value)+');';
  const edit={from:setup(input),to:setup(other),output:changed,why:editWhy};
  const c={id,title,refs,concept,bad,good,tests,step,middle,action,after,why,rows,edit};
  chapters.push(c);
  chapterOf.set(id,c);
  if(typeof problems==='undefined')return;
  if(problems.length!==id)throw Error('Unexpected workshop ID '+id);
  const program=(init,demo)=>{
    const includes=new Set(['iostream',...headers.split(' ').filter(Boolean)]);
    if(kind==='line')includes.add('string');
    if(demo&&kind==='stream')includes.add('sstream');
    const main=[init,body].join('\n').replaceAll('\n','\n    ');
    return [...includes].map(h=>'#include <'+h+'>').join('\n')+'\n'+
      (definitions?definitions+'\n':'')+'\nint main() {\n    '+main+'\n}\n';
  };
  const read=kind==='int'?'int x{};\nif (!(std::cin >> x)) return 0;':
    kind==='line'?'std::string x;\nstd::getline(std::cin, x);':'auto& in = std::cin;';
  const steps=['输入为 '+(input||'空行')+'。',step+'，得到 '+middle+'。',action+'，得到 '+after+'。',why+'，输出 '+answer+'。'];
  problems.push([title,task,...cases.split(';')]);
  lessons.push([concept,steps.join('')]);
  const notes=typeof workshopNotes==='undefined'?null:workshopNotes[id];
  const [reason,pitfall,guide,hint,method]=notes??[rows[0][4],rows[1][4]];
  demos.push({code:program(edit.from,true),expected:answer,reason,pitfall,guide,hint});
  solutions.push({code:program(read,false),trace:steps,method,time,space});
}

// 阶段 0
workshop(188,'iostream：读到哪里算成功','SL.io.3 SL.io.2',
'输入流保存读取位置和当前状态。执行 in >> n 时会跳过前导空白并尝试读出一个整数。把提取操作放在 while 条件中，只有读取成功才进入循环。遇到字母或输入结束就停下，再用 cout 输出已经处理的结果。',
'while (!in.eof()) { in >> n; total += n; }','while (in >> n) total += n;','','',
`int n{}, total = 0;
// 提取失败时不再使用 n，也不会重复加上末项
while (in >> n) total += n;
std::cout << total;`,
'stream','输入不超过 100 个空格分隔的整数（绝对值 ≤ 100）或单词 stop。遇到 stop 或输入结束即停止，输出此前所有整数的和。','4 7 stop 8|11;stop 5|0;3 -1 4|6;0|0',
'读出第一个整数并累加|4|读出 7 再累加|11|stop 使下一次提取失败，忽略其后的 8','第一项就读取失败，累加器仍为 0。',
'何时可以使用这次读到的整数？|提取成功后|读之前|只要没有检查 eof|提取操作本身会报告本次读入是否有效。','仅检查 eof 能发现所有格式错误吗？|不能|能|只能在循环末尾发现|字母可使提取失败，此时未必到达文件末尾。',
'O(n)，只扫描到首个错误或输入结束。','O(1)，只保留当前值和累加器。');
workshop(189,'基本类型与表达式：整数和小数','ES.46 ES.103',
'先看运算符左右两侧的类型，再看接收结果的变量。int 与 int 相除先做整数除法，商向零截断。希望保留半个单位时，在除法前就转换一个操作数，最后再决定输出精度。bool 适合记录条件是否成立。',
'double half = x / 2;','double half = static_cast<double>(x) / 2;','iomanip','',
`// 先转为浮点数，避免奇数除以 2 时丢掉半个单位
double half = static_cast<double>(x) / 2;
std::cout << std::fixed << std::setprecision(1) << half;`,
'int','输入一个介于 −1000 和 1000 之间的整数，输出它的一半，保留一位小数。','5|2.5;-3|-1.5;0|0.0;8|4.0',
'把操作数转换成 double|5.0|浮点除以 2|2.5|固定保留一位小数','−3 先转换成 −3.0，浮点除法保留负号和小数。',
'把 5 / 2 赋给 double 会得到什么？|2.0|2.5|3.0|赋值转换发生在整数除法之后。','−5 / 2 的整数结果是多少？|-2|-3|-2.5|整数除法向零截断，与向下取整不同。');
workshop(190,'const 与 constexpr：哪些值能提前算','Con.4 Con.5',
'constexpr 变量需要常量表达式初始化，可作为编译期计算的输入。const 只约束后续写入，可以接收运行时读到的值。固定票价能写进程序，购票数量要等用户输入。计算总价时让两种值各司其职。',
'constexpr int count = x;','const int count = x;','','',
`constexpr int price = 6;
constexpr int discount = 1;
// 数量由输入决定，单价可以在编译时确定
const int count = x;
std::cout << (price - discount) * count;`,
'int','输入购票数 x（0～100）。每张票原价 6 元，每张优惠 1 元，输出优惠后的总价。','3|15;0|0;1|5;100|500',
'用常量计算优惠后单价|5|锁定本次购票数量|3|单价乘以张数','没有购票，单价仍为 5，总价为 0。',
'哪个值适合声明成 constexpr？|固定单价|刚读到的数量|运行时随机数|编译期可知的值才可用于初始化 constexpr 变量。','const int n = x 能否接受运行时输入？|能|不能|只接受零|const 禁止经该变量重新赋值，不要求所有初值在编译期可知。');
workshop(191,'控制流：分支、边界与 switch','ES.70 ES.78',
'if 适合判断一段范围，switch 适合匹配离散的整数或枚举值。先用 if 拦下越界输入，再进入 switch。每个分支处理完就 break 或 return，避免误入后续分支。优先测试恰好卡在上下界的值。',
'case 1: price = 3; // 继续落入下一分支','case 1: price = 3; break;','','',
`if (x < 0 || x > 2) { std::cout << -1; return 0; }
int price = 0;
// 0 为免费票，另外两档独立计价
switch (x) {
    case 1: price = 3; break;
    case 2: price = 6; break;
}
std::cout << price;`,
'int','输入票档 x（−9～9）。档位 0、1、2 的票价分别为 0、3、6，其他输入输出 −1。','1|3;3|-1;0|0;2|6;-1|-1',
'检查档位是否落在闭区间内|合法|进入 case 1 并赋值|3|break 跳出 switch','3 大于上界 2，提前返回，不会进入 switch。',
'case 1 结尾省略 break 会怎样？|继续执行后面的语句|自动返回|重新检查 x|case 只是进入位置，控制流可以继续向后执行。','检测 x 位于 0 到 2 内的表达式是？|0 <= x && x <= 2|0 <= x <= 2|x < 0|连续比较在 C++ 中会先算出一个布尔值，再与 2 比较。');
workshop(192,'循环：for、while、continue 与 break','ES.72 ES.73',
'for 把起点、继续条件和更新放在同一行，常用于次数已知的遍历。while 适合由输入决定何时停止。continue 跳过本轮余下的语句，break 结束最近一层循环。先处理停止信号，才能保证后面的值完全不参与统计。',
'if (v < 0) continue; // 负数本应终止','if (v < 0) break;','','',
`int sum = 0;
for (int v; in >> v; ) {
    if (v < 0) break;       // 停止信号
    if (v % 2) continue;    // 跳过奇数
    sum += v;
}
std::cout << sum;`,
'stream','输入至多 100 个绝对值不超过 100 的整数，输出第一个负数前的偶数之和。若没有负数，统计所有偶数。','2 3 4 -1 8|6;-1 6|0;1 3 5|0;8 4|12',
'累加 2，跳过奇数 3|2|再累加 4|6|碰到负数便跳出循环','首项为负数，直接跳出循环，6 不参与。',
'continue 之后本轮余下的累加会执行吗？|不会|执行一次|执行两次|continue 转到下一轮之前的更新或条件检查。','两层循环里内层 break 退出几层？|一层|两层|所有函数|break 只结束最内层的循环或 switch。',
'O(n)，最多扫描每项一次。');
workshop(193,'默认参数与 inline：省略了哪个实参','F.51 F.5',
'默认实参由调用位置能看到的声明提供。缺省的普通参数排在右侧，显式传入的 0 也算提供了值。把短函数写在头文件时，inline 允许多个翻译单元共享符合规则的相同定义。是否展开调用由编译器决定。',
'int fee(int n = 1, int price);','int fee(int n, int price = 2);','',
`inline int fee(int n, int price = 2) {
    return n * price;
}`,
`// 同样的张数，分别按默认票价和指定票价计费
int normal = fee(x);
int express = fee(x, 3);
std::cout << normal << ' ' << express;`,
'int','输入 0～100 的张数 x。使用同一个函数分别按默认单价 2 与显式单价 3 计费，空格分隔输出两笔费用。','4|8 12;0|0 0;1|2 3;7|14 21',
'调用 fee(4) 补入默认单价|8|调用 fee(4,3) 显式计价|12|按两次调用的先后顺序输出','两次传入的张数都是 0，费用均为 0。',
'fee(3,0) 收到哪个单价？|0|2|3|只有省略实参时才补入默认值。','inline 能强制消除函数调用吗？|不能|总能|只在头文件中能|它涉及定义在多个翻译单元中的使用规则，不强制优化。');
workshop(194,'枚举与模拟：逐次处理订单','ES.71 ES.20',
'枚举把可能的选择按顺序试一遍，模拟则按规则改变当前状态。每次请求前先看库存，足够才整体扣减。保持“剩余数量始终非负”，就能在一次扫描里处理失败后继续到来的小订单。',
'left -= request; // 库存可能不足','if (request <= left) left -= request;','','',
`int left = 6;
for (int request; in >> request; ) {
    // 订单只能整单接受或整单拒绝
    if (request <= left) left -= request;
}
std::cout << left;`,
'stream','初始库存为 6。输入 1～100 个订单，每个订单需要 1～9 张票，按输入顺序能整单满足就扣票，否则跳过。输出余票数。','4 3 1|1;7 6|0;5 9|1;1 2 3 4|0',
'处理第一笔 4 张订单|2|3 张超过库存，整单跳过|仍余2|最后一笔扣 1 张','7 张订单失败，6 张订单恰好用完库存。',
'余票不足时应该做什么？|保留原库存|先扣到零|结束整个程序|整单失败不改变状态，后续小单仍有机会。','为何不能先把订单排序？|次序会影响接受结果|排序不合法|排序总是更快|模拟题的输入顺序也是规则的一部分。',
'O(n)，每个订单只判断一次。');

// 阶段 1
workshop(195,'指针与 nullptr：先检查再解引用','F.60 ES.65',
'指针变量保存地址，& 取得对象的地址，* 访问该地址上的对象。用 nullptr 表示这次查找没有结果。先判断指针是否有效，再沿地址修改原值。指针在这里仅借用栈上对象，既不分配内存也不负责释放。',
'int* p = nullptr; ++*p;','if (p) ++*p;','','',
`int value = x;
// 只借用有效订单，空指针不指向任何整数
int* order = value > 0 ? &value : nullptr;
if (order) ++*order;
std::cout << value;`,
'int','输入订单号 x（−100～100）。正数表示有效订单，通过指针给它加一；其他输入原样输出。','7|8;0|0;-2|-2;1|2',
'把 x 存入局部变量|value=7|检查编号并让指针指向 value|指向value|解引用修改原值','零走空指针分支，检查失败，不发生写入。',
'&value 产生什么？|对象的地址|对象的副本|对象占用的字节数|地址可赋给类型匹配的指针，用来访问原对象。','p 非空是否足以证明对象仍活着？|不够|足够|仅在堆上足够|对象销毁后地址仍可能非空，借用必须受寿命约束。');
workshop(196,'数组下标与半开区间','SL.con.3 ES.107',
'数组中各元素顺次存放。长度为 n 的数组能访问的下标是 0 到 n−1，记成 [0,n)。把下标作为有符号整数读入，先检查负数和上界，再执行访问。这里使用固定数组观察布局，不需要手动分配和释放。',
'if (x <= 4) return a[x];','if (0 <= x && x < 4) return a[x];','','',
`const int a[] = {3, 5, 7, 9};
// 先判断范围，只有合法下标才会计算 a[x]
bool valid = 0 <= x && x < 4;
std::cout << (valid ? a[x] : -1);`,
'int','数组依次为 3、5、7、9。输入下标 x（−100～100），合法则输出该项，否则输出 −1。','3|9;4|-1;-1|-1;0|3;2|7',
'确定数组长度|4|判断 3 是否落在半开区间中|有效|读取下标 3 对应的第四项','下标 4 位于尾后位置，不会读取 a[4]。',
'长度为 4 的数组首项下标是？|0|1|4|下标表示相对首项的偏移量。','只判断 x < 4 能挡住哪种问题？|上界越界|负下标|所有越界|读取可能为负的下标时还要检查下界。');
workshop(197,'std::string：查找、截取和拼接','SL.str.1 SL.str.2',
'string 自己管理字符存储。find 返回首个匹配位置，未找到时返回 string::npos。先排除这个特殊值，再用 substr(起点,长度) 提取需要的部分。用 + 拼接两个片段时会生成新的字符串。',
'auto tail = x.substr(x.find(\':\') + 1);','if (pos != std::string::npos) tail = x.substr(pos + 1);','','',
`auto pos = x.find(':');
// 找不到分隔符时不对 npos 做加法
if (pos == std::string::npos) std::cout << "INVALID";
else std::cout << x.substr(pos + 1) + "/" + x.substr(0, pos);`,
'line','输入一行不超过 100 个 ASCII 字符。把首个冒号两侧的 A:B 改成 B/A，保留其余字符。没有冒号则输出 INVALID。','car:12|12/car;car|INVALID;a:b:c|b:c/a;:5|5/',
'查找冒号的下标|3|分别截取左右两段|car 12|交换次序并在中间拼入斜杠','没有冒号时 find 返回 npos，直接输出 INVALID。',
'substr(2,3) 中的 3 表示什么？|最多取三个字符|终点下标|跳过三个字符|第二个参数表示长度，超出末尾的部分会被截短。','npos 可以直接当作普通下标吗？|不能|可以|只在空串可以|npos 表示查找失败，不对应有效字符。',
'O(n)，查找和拼接都至多扫描线性长度。','O(n)，保存截取与拼接出的字符。');
workshop(198,'范围 for：副本与可写引用','ES.71 F.17',
'范围 for 依次访问序列里的元素。循环变量写成 char 会得到字符副本，写成 char& 才会直接引用原字符串中的字符。只读时可以使用 const 引用。改变单个字符无需改变字符串长度，遍历期间不要扩容。',
'for (char c : x) if (c == \'-\') c = \'_\';','for (char& c : x) if (c == \'-\') c = \'_\';','','',
`// c 是当前字符的别名，赋值写回 x
for (char& c : x) {
    if (c == '-') c = '_';
}
std::cout << x;`,
'line','输入一行由字母和连字符组成的字符串，长度 1～200。将所有连字符替换为下划线，输出修改后的字符串。','A-B-C|A_B_C;Cpp|Cpp;--|__;X-|X_',
'循环读到第一个连字符|A-B-C|通过引用修改第一个连字符|A_B-C|继续扫描并替换第二个连字符','Cpp 不含目标字符，循环结束后不变。',
'要修改字符串里的字符，循环变量应选？|char&|char|const char&|引用绑定原字符，赋值会写回底层存储。','遍历时追加字符有什么风险？|迭代器可能失效|必定更快|原字符自动变大写|扩容会更换存储位置，原来用于遍历的位置可能失效。',
'O(n)，每个字符检查一次。');
workshop(199,'递归处理字符串：左右边界一起收缩','F.16 F.2',
'用区间 [l,r) 表示还没验证的字符。长度为零或一时自然对称。否则比较 x[l] 和 x[r−1]，相同才递归验证内部。每次只传同一个字符串的只读引用和两个新下标，避免反复复制子串。',
'return pal(s,l,r); // 区间不变','return pal(s,l+1,r-1);','string',
`bool pal(const std::string& s, int l, int r) {
    if (r-l <= 1) return true; // 先处理空区间与中心字符
    return s[l] == s[r-1] && pal(s,l+1,r-1);
}`,
`std::cout << pal(x,0,static_cast<int>(x.size()));`,
'line','输入长度 1～100 的小写字母串，用递归判断是否为回文。是则输出 1，否则输出 0。','abba|1;abca|0;z|1;aba|1',
'比较两端的 a 并收缩区间|[1,3)|比较两个 b 并继续收缩|[2,2)|空区间满足终止条件，逐层返回真','外层的 a 相等，但内层 b 和 c 不同，立即返回假。',
'右边界 r 不包含在区间内，末字符用哪个下标？|r−1|r|r+1|半开区间使长度直接等于 r−l。','为什么需要先处理空区间？|避免读取无效位置|节省一个字符|让下标从 1 开始|在递归终点继续访问首尾可能越界。',
'O(n)，最多比较一半的字符对。','O(n)，递归栈随字符串长度增长。');

// 阶段 2–3
workshop(200,'this 与成员初始化顺序','C.47 C.49',
'构造函数可以用初始化列表直接构造成员。成员的实际初始化顺序由类中的声明位置决定。先声明单价，再让总价依赖它。实例方法中若参数和成员同名，用 this-> 指明要修改当前对象的成员。',
'struct A { int total = unit*2; int unit = 3; };','struct A { int unit = 3; int total = unit*2; };','',
`class Bill {
    int unit;
    int total;
public:
    // unit 先声明，初始化 total 时已经可读
    explicit Bill(int unit) : unit(unit), total(this->unit*2) {}
    void add(int total) { this->total += total; }
    int amount() const { return total; }
};`,
`Bill bill(x);
bill.add(1);
std::cout << bill.amount();`,
'int','输入单价 x（0～1000），构造含两件商品的账单，再调用成员函数增加 1 元费用，输出总额。','4|9;0|1;8|17;1|3',
'初始化先声明的单价|unit=4|用单价直接初始化总额|total=8|通过 this 修改成员并读回','单价为 0，构造后的总额是 0，再加 1。',
'成员按何种顺序初始化？|声明顺序|初始化列表书写顺序|构造函数参数顺序|成员可能依赖先前构造的成员，声明顺序是依赖顺序。','add 中的 this->total 指代谁？|当前对象的成员|参数|全局变量|同名参数会遮蔽成员，this-> 明确选择当前实例。');
workshop(201,'默认成员值、= default 与 = delete','C.80 C.81',
'类内默认值为没有单独指定初值的成员提供起点。声明了带参数的构造函数后，若还需要无参构造，可显式写 = default。对不允许的复制操作写 = delete，误用会在编译时暴露。用引用观察对象，无需复制它。',
'Pass copy = p; // 已禁用复制','const Pass& view = p;','',
`struct Pass {
    int credits = 2;
    Pass() = default;
    explicit Pass(int n) : credits(n) {}
    Pass(const Pass&) = delete; // 每张通行证不可复制
    Pass& operator=(const Pass&) = delete;
};`,
`Pass basic, custom(x);
const Pass& view = custom;
std::cout << basic.credits + view.credits;`,
'int','默认通行证有 2 点，定制通行证有 x 点（0～100）。禁止复制通行证，输出这两张通行证的总点数。','3|5;0|2;5|7;2|4',
'无参构造使用类内初值|2|显式构造覆盖默认值|3|读取两张通行证并相加','定制值 0 也是有效初值，只有默认通行证贡献 2 点。',
'= default 在此请求什么？|编译器生成无参构造|禁用构造|把所有成员改成零|默认构造仍会使用成员自己的初值。','禁用复制构造后，怎样只读借用对象？|绑定 const 引用|按值复制|先复制再绑定|按值复制会选择已删除的构造函数，引用无需创建新对象。');
workshop(202,'顺序表：reserve、resize 和追加','SL.con.2 SL.con.3',
'vector 把元素连续存放，随机读取只需下标。reserve 只为未来追加预留容量，不创建元素。resize 改变实际长度，扩大时可指定新元素的值。末尾追加的平均代价低，但容量耗尽的那一次可能要搬迁全部元素。',
'v.reserve(4); v[3] = 7;','v.resize(4); v[3] = 7;','vector','',
`std::vector<int> v;
v.reserve(8);   // 此时 size 仍为 0
v.resize(x, 2); // 创建 x 个 2
v.push_back(5);
int sum = 0;
for (int n : v) sum += n;
std::cout << v.size() << ' ' << sum;`,
'int','输入 x（0～10）。对空 vector 预留 8 个位置，调整为 x 个值为 2 的元素，再追加 5，输出长度与总和。','3|4 11;0|1 5;8|9 21;10|11 25',
'预留空间但没有创建元素|size=0|resize 创建三个 2|2 2 2|追加 5 后统计个数和总和','resize(0) 没有创建元素，追加后只有 5。',
'reserve(8) 后空 vector 可以访问 v[0] 吗？|不可以|可以|取决于容量是否正好为 8|下标必须小于 size，预留容量没有构造元素。','push_back 导致重新分配时可能付出什么代价？|搬迁所有旧元素|只移动最后一项|不会移动任何对象|扩容可能更换整个存储区，单次追加可达线性代价。',
'O(n)，构造元素并遍历，n 为最终长度。','O(n)，顺序表保存元素。');
workshop(203,'命名空间与 using 类型别名','SF.20 SF.7',
'命名空间把相关名字归到一处。两个模块都可以定义 cost，调用时通过 :: 指定来源。using Amount = int 只是给现有类型一个有业务含义的名字。头文件避免把整个命名空间引入使用者的全局作用域。',
'using namespace bus; using namespace rail; // cost 调用可能歧义','int total = bus::cost(x) + rail::cost(x);','',
`using Amount = int;
namespace bus  { Amount cost(int n) { return n*2; } }
namespace rail { Amount cost(int n) { return n*3; } }`,
`// 限定名明确了两次调用分别使用哪个计价规则
Amount total = bus::cost(x) + rail::cost(x);
std::cout << total;`,
'int','输入 x（0～1000），公交和地铁各乘 x 次，单次分别为 2 元和 3 元。用不同命名空间中的同名函数计算并输出总价。','3|15;0|0;1|5;4|20',
'限定 bus 并计算公交费用|6|限定 rail 并计算地铁费用|9|把两笔同类型金额相加','两种交通工具的乘坐次数都是零。',
'如何消除两个 cost 的名字冲突？|使用限定名|调整缩进|只改返回类型|命名空间限定可直接选择正确声明。','Amount 和 int 能作为仅有的区别构成重载吗？|不能|能|只在类里能|别名不会创建新类型，两个签名相同。');
workshop(204,'enum class：用状态约束分支','Enum.3 Enum.4',
'把固定集合中的业务状态写成 enum class，使用时加上枚举名。先验证外部整数的合法范围，再转换到枚举。用 switch 列出每个状态的处理，避免把订单状态和数量直接混算。',
'State s = 1;','State s = State::paid;','',
'enum class State { pending, paid, cancelled };',
`// 先验证输入再转换为强类型枚举
if (x < 0 || x > 2) { std::cout << "INVALID"; return 0; }
State state = static_cast<State>(x);
switch (state) {
    case State::pending:   std::cout << "WAIT"; break;
    case State::paid:      std::cout << "SEND"; break;
    case State::cancelled: std::cout << "STOP"; break;
}`,
'int','输入订单状态码 x（−10～10）。0、1、2 分别输出 WAIT、SEND、STOP，其余输出 INVALID。','1|SEND;2|STOP;0|WAIT;9|INVALID;-1|INVALID',
'验证输入在 0 到 2 之间|合法|转换为具名状态|paid|分派到付款完成分支','状态 2 是 cancelled，因此停止发货。',
'枚举值 paid 的限定名是？|State::paid|State.paid|State->paid|作用域枚举的名字位于枚举类型中。','为什么要先检查整数范围？|避免未定义业务含义的状态|强转一定报错|转换会自动截到 2|强制转换本身不检查值是否对应某个已命名枚举项。');
workshop(205,'std::pair：打包两个返回值','F.21 SL.1',
'一个函数需要同时返回两个相关值时，可以用 pair 保存它们。first 和 second 分别表示第一项和第二项，类型允许不同。函数按值返回数对，调用者拿到独立结果，无需维护输出参数。',
'return {x%60,x/60}; // 小时和分钟颠倒','return {x/60,x%60};','utility',
`std::pair<int,int> split(int minutes) {
    return {minutes / 60, minutes % 60};
}`,
`// 一次调用拿到小时数和剩余分钟数
auto parts = split(x);
std::cout << parts.first << ' ' << parts.second;`,
'int','输入总分钟数 x（0～10000），用 pair 返回完整小时数和余下分钟数，按此顺序输出。','135|2 15;60|1 0;59|0 59;0|0 0',
'用整除取完整小时|2|用取余求不足一小时的部分|15|按 first、second 的顺序输出','60 分钟恰好一小时，没有剩余。',
'数对 {2,15} 的 second 是什么？|15|2|17|成员位置由构造时的顺序确定。','pair 的两个成员必须同类型吗？|不必|必须|只允许整数|两个模板类型参数彼此独立。');
workshop(206,'std::tuple：按字段取值与比较','F.21 SL.1',
'元组能组合多个类型。用 std::get<I> 在编译期按从零开始的位置读取。两个元组按字典序比较，找到第一对不相等的项就决定先后。把主要排序键放最前，最后一项再打破平局。',
'std::get<3>(row); // 三元组越界','std::get<2>(row);','tuple','',
`// 依次比较耗时、换乘次数与编号
std::tuple<int,int,int> a{x, 2, 8}, b{5, 1, 9};
const auto& best = a < b ? a : b;
std::cout << std::get<2>(best);`,
'int','线路 A 的耗时、换乘数、编号为 (x,2,8)，B 为 (5,1,9)。输入 0～20 的 x，依次按耗时、换乘数、编号从小到大比较，输出优先线路的编号。','5|9;4|8;6|9;0|8',
'比较第一项耗时|相同|比较换乘次数，1 小于 2|选B|从三元组取出下标 2 的编号','A 耗时更短，直接选 A，无需再比较换乘次数。',
'比较元组时哪一项先决定胜负？|首个不相等的字段|最后一个字段|总和|元组比较按字段顺序逐项进行。','get<2> 读取第几项？|第三项|第二项|最后一项总是第二项|下标从 0 开始，模板索引还需编译期可知。');
workshop(207,'override 与 final：检查多态接口','C.128 C.35',
'基类用 virtual 提供动态分派入口。派生类用 override 让编译器检查参数和 const 限定。final 写在类上表示不能再派生，写在虚函数上表示不能继续覆盖该函数。通过基类引用调用，避免按值复制导致对象切片。',
'int pay(int x) override; // 基类函数带 const','int pay(int x) const override;','','struct Plan {\n    virtual int pay(int x) const { return x; }\n    virtual ~Plan() = default;\n};\nstruct Half final : Plan {\n    int pay(int x) const override { return x / 2; }\n};',
`Half student;
const Plan& p = student; // 基类引用保留真实对象类型
std::cout << p.pay(x);`,
'int','输入原价 x（0～100），通过基类引用调用学生方案，输出折半后向下取整的价格。','9|4;2|1;0|0;10|5',
'构造学生方案|Half|把基类引用绑定到该对象|Plan引用|动态分派到折半计费实现','2 折半后得到 1，引用仍指向学生方案。',
'override 遗漏基类签名中的 const 时会怎样？|编译器报错|正常覆盖|运行时才失败|override 让签名不匹配在编译阶段暴露。','Half 类标记 final 有何影响？|不能从它继续派生|不能构造对象|所有实例不可修改|final 限制继承或覆盖，与实例可写性无关。');

// 阶段 4
workshop(208,'auto、auto& 与 const auto&','ES.11 Con.3',
'auto 会根据初值推导类型。普通 auto 声明新值，auto& 绑定原对象，const auto& 提供只读访问。先确定想得到快照还是持续观察原对象，然后再选择声明方式。只读别名也能看见其他别名做出的更新。',
'auto edit = x; ++edit; // 只改副本','auto& edit = x; ++edit;','','',
`auto copy = x;
auto& edit = x;
const auto& read = x;
++edit; // 只通过可写引用修改原值
std::cout << copy << ' ' << read;`,
'int','输入 x（−100～100），用 auto 保存快照并通过可写引用自增原值。依次输出快照和只读引用读到的值。','4|4 5;0|0 1;-1|-1 0;8|8 9',
'复制初始值|copy=4|通过 edit 自增|x=5|分别读取快照与别名','快照是 0，原对象更新为 1，只读引用也读到 1。',
'哪种声明会跟随 x 后续的变化？|auto& a=x|auto a=x|const auto a=x|引用和被引用对象共享同一份状态。','const auto& r=x 会冻结 x 吗？|不会|会|只在局部作用域会|它只限制通过 r 写入，x 本身仍可由其他路径修改。');
workshop(209,'decltype：括号为什么会改变推导','ES.11 T.41',
'decltype(x) 对未加括号的变量名给出声明类型。decltype((x)) 检查表达式的值类别，具名变量是左值，因此得到左值引用。decltype 的操作数通常只检查类型，不会在运行期执行里面的自增等操作。',
'decltype(x) ref = x; // 得到副本','decltype((x)) ref = x;','','',
`decltype(x) value = x;
decltype((x)) ref = x;
ref += 3; // 通过左值引用修改 x
std::cout << value << ' ' << x;`,
'int','输入整数 x（−100～100）。用 decltype(x) 保存副本，用 decltype((x)) 绑定引用并加 3，输出副本和原变量。','2|2 5;0|0 3;-3|-3 0;7|7 10',
'通过未加括号的名字得到值副本|value=2|对左值表达式推导引用并修改|x=5|读取两个不同的对象','初始副本是 0，引用修改原变量后成为 3。',
'int x 中 decltype((x)) 是什么？|int&|int|int&&|带括号的表达式按值类别判断，x 是左值。','decltype(++x) 会让 x 增加吗？|不会|会增加一次|增加两次|decltype 在不求值语境中分析表达式类型。');
workshop(210,'大括号与 std::initializer_list','ES.23 ES.46',
'大括号初始化会拒绝许多窄化转换。有匹配的 initializer_list 构造函数时，列表通常优先解释为一组元素。vector<int>(3,7) 构造三份 7，vector<int>{3,7} 只包含两个整数。传入 initializer_list 时按只读序列遍历。',
'std::vector<int> v{3,7}; // 本想创建三个 7','std::vector<int> v(3,7);','initializer_list vector',
`int sum(std::initializer_list<int> values) {
    int result = 0;
    for (int n : values) result += n;
    return result;
}`,
`std::vector<int> repeated(x,7); // 数量和值
std::cout << repeated.size() << ' ' << sum({x,7});`,
'int','输入 x（0～100）。先输出 vector<int>(x,7) 的元素数，再输出传给 initializer_list 函数的 {x,7} 的和。','3|3 10;0|0 7;1|1 8;7|7 14',
'用圆括号创建 x 个相同元素|size=3|用大括号传入两个整数|3 7|输出长度与列表之和','圆括号构造空向量，列表仍有 0 和 7 两项。',
'vector<int>{4,2} 有多少项？|2|4|6|列表构造把 4 与 2 都当作元素。','能否直接将 3.5 放入 int n{3.5}？|不能，发生窄化|可以，得到 3|可以，得到 4|列表初始化会检查浮点到整数的窄化转换。',
'O(x)，构造 x 个整数。','O(x)，保存重复的整数。');
workshop(211,'std::array：固定大小的连续存储','SL.con.1 SL.con.3',
'std::array 把固定长度作为类型的一部分，可像普通值一样复制，并提供 size、front、back 和迭代器。调用 fill 为每个位置写入相同的值。容量固定，修改元素不会导致扩容，访问前仍需保证下标有效。',
'std::array<int,3> a;\n++a.front(); // 读到了未初始化的整数','std::array<int,3> a{};\n++a.front();','array','',
`std::array<int,3> a{};
a.fill(x);
a.front() += 1; // 只修改首项
a.back() -= 1;
for (auto v : a) std::cout << v << ' ';`,
'int','输入 x（−100～100）。用 x 填充长度为 3 的 array，首项加一，末项减一，按顺序输出三项。','5|6 5 4;0|1 0 -1;-1|0 -1 -2;1|2 1 0',
'用 fill 覆盖三个元素|5 5 5|修改首项|6 5 5|最后修改末项再遍历','从三个 0 出发，首项变为 1，末项变为 −1。',
'array<int,3> 与 array<int,4> 类型相同吗？|不同|相同|只在空数组时相同|长度也是模板参数。','fill 会增加元素数吗？|不会|每次加一|增加一倍|fill 写入已有的元素，固定长度不会改变。');
workshop(212,'std::deque：两端进出','SL.con.1 SL.1',
'deque 在两端追加或移除元素都很方便，适合队首和队尾都会变动的场景。front 只读取前端，pop_front 才执行删除且没有返回值。它支持下标，但不要假定所有元素位于单个连续内存块。',
'int first = q.pop_front();','int first = q.front(); q.pop_front();','deque','',
`std::deque<int> q{4, 7};
q.push_front(x);
q.push_back(9);
// 先读队首，再安全地移除它
int first = q.front();
q.pop_front();
std::cout << first << ' ' << q.front() << ' ' << q.back();`,
'int','双端队列初始为 4、7。输入 x（0～100），将 x 加到队首、9 加到队尾。依次输出移除的首项、新队首和队尾。','2|2 4 9;8|8 4 9;0|0 4 9;4|4 4 9',
'把 x 压入队首|2 4 7|把 9 压入队尾|2 4 7 9|记录首项再删除，读取新两端','先取出新加入的 8，剩下的两端仍为 4 和 9。',
'push_front 后谁处在最前？|新元素|原首项|原末项|前端插入会改变逻辑首项。','访问空队列的 front 是否安全？|不安全|安全，得到零|安全，返回空指针|必须先检查非空，空队列没有首项。');
workshop(213,'std::list：定位、插入与删除','SL.con.1 ES.65',
'list 按节点连接元素，无法用下标随机定位。给定有效迭代器后，在它之前插入或删掉所在节点都无需搬动其余元素。删除会使指向该节点的迭代器失效，用 erase 返回值继续遍历。',
'log.erase(it); ++it;','it = log.erase(it);','list iterator','',
`std::list<int> log{1,3,5};
auto it = std::next(log.begin());
log.insert(it,x); // it 仍指向原来的 3
it = log.erase(it);
for (int n : log) std::cout << n << ' ';`,
'int','链表初始为 1、3、5。输入 x（−100～100），在原来第二项之前插入 x，再删除原来的第二项。输出剩余序列。','2|1 2 5;3|1 3 5;9|1 9 5;0|1 0 5',
'从首项前进一次|指向3|在原节点前插入新值|1 2 3 5|删除迭代器指向的原节点','新旧节点虽然都是 3，迭代器只删除原节点。',
'插入后原来的 it 指向什么？|原来的 3|插入的 x|末尾|链表插入不会使其余节点的迭代器失效。','按编号查找链表中间位置的代价？|线性|常数|对数|链表没有随机访问迭代器，需要沿节点逐步移动。',
'已知位置的插入和删除为 O(1)，输出 n 项为 O(n)。','O(n)，节点各自保存一个元素。');
workshop(214,'迭代器与线性查找：读懂 begin 和 end','ES.65 SL.con.3',
'迭代器描述位置。begin 指向第一项，end 指向最后一项之后的位置，空容器中两者相等。线性查找每次只检查当前元素，找到就停止。访问 *it 之前必须排除 end。未排序数据也能这样查找。',
'while (*it != x && it != a.end()) ++it;','while (it != a.end() && *it != x) ++it;','vector','',
`std::vector<int> a{6,1,4,1};
auto it = a.begin();
// 短路运算保护尾后位置
while (it != a.end() && *it != x) ++it;
std::cout << (it == a.end() ? -1 : it - a.begin());`,
'int','在无序序列 6、1、4、1 中线性查找输入的整数 x（0～9）。输出第一次出现的下标，未找到输出 −1。','4|2;9|-1;1|1;6|0',
'从下标 0 开始，跳过 6|下标1|跳过不等于目标的 1|下标2|遇到 4 时停止','所有元素都不匹配，it 最终等于 end，不能继续解引用。',
'空向量的 begin 与 end 有何关系？|相等|始终相差一|无法获取 begin|空区间的起点就是尾后位置。','为何先比较 it 和 end？|防止解引用尾后位置|使序列自动有序|保证常数时间|内置逻辑与先判断左侧，左侧为假时不会访问右侧。',
'O(n)，最坏情况检查全部元素。');
workshop(215,'unordered_set：边读边去重','SL.1 ES.1',
'unordered_set 只保留互不相等的键。insert 返回一个数对，second 表示这次是否插入了新元素。利用它区分首次出现和重复事件，无需预先排序。哈希表的迭代顺序不代表输入顺序。',
'seen.insert(n);\nif (seen.count(n)) ++duplicates;','if (!seen.insert(n).second) ++duplicates;','unordered_set','',
`std::unordered_set<int> seen;
int duplicates = 0;
for (int n; in >> n; ) {
    // 插入失败说明已有相等的键
    if (!seen.insert(n).second) ++duplicates;
}
std::cout << seen.size() << ' ' << duplicates;`,
'stream','输入 1～1000 个 0～9999 的编号。用哈希集合分别统计不同编号数和重复出现次数，按此顺序输出。','3 1 3 3|2 2;5 5 5|1 2;1 2 3|3 0;0|1 0',
'插入 3 和 1|不同键2个|再插入 3，插入失败|重复1次|最后一个 3 也计为重复','只有第一个 5 插入成功，后两项都计为重复。',
'插入已存在的键，返回值中的 second 是什么？|false|true|原值加一|相等的键不会新增元素。','能依靠哈希集合的遍历次序还原输入吗？|不能|能|仅当键为正整数时能|集合的桶组织与插入次序没有这种保证。',
'平均 O(n)，大量哈希冲突时最坏可达 O(n²)。','O(k)，k 为不同键数。');
workshop(216,'unordered_map：桶、冲突与计数','SL.1 Con.1',
'哈希函数把键映射到桶，键相等比较决定是否是同一项。两个不同键的哈希值相同仍可共存。下面故意只返回奇偶性让冲突发生。计数用下标创建缺失键，只读查询用 find 避免无意插入。',
'int n = counts[missing]; // 只读却插入','auto it = counts.find(missing);','unordered_map cstddef',
`struct Parity {
    std::size_t operator()(int n) const noexcept { return n % 2; }
};`,
`std::unordered_map<int,int,Parity> counts;
for (int n; in >> n; ) ++counts[n];
// 1 与 3 的哈希值相同，但仍是两个键
auto it = counts.find(1);
std::cout << (it == counts.end() ? 0 : it->second)
          << ' ' << counts.size();`,
'stream','输入 1～100 个 0～99 的整数，先输出整数 1 的出现次数，再输出不同整数的个数。查询不能增加键。','1 3 1|2 2;3 5|0 2;1|1 1;2 2 4|0 2',
'键 1 和 3 的哈希值相同|同一桶|比较键后保存为两个条目|1:1 3:1|再次读取 1，只增加该键频数','未找到 1，用 find 查询后仍只有 3 和 5 两个键。',
'哈希值相同必然表示键相等吗？|不一定|一定|只要是整数就一定|仍须通过相等判断区分发生冲突的键。','只读访问不存在的键，应优先选？|find|下标运算符|insert|下标会为缺失键创建默认值，改变表的大小。',
'一般哈希表平均 O(n)，此处刻意制造冲突，最坏 O(n²)。','O(k)，k 为不同键数。');
workshop(217,'结构化绑定：更新 map 的值','ES.71 F.21',
'map 中每一项是一个键值对。用 auto& [key,value] 把键和值分别命名，key 保持只读，value 可写。改为 auto [key,value] 会复制这一项，修改副本不会写回容器。',
'for (auto [k,v] : data)\n    if (k == x) v += 5;','for (auto& [k,v] : data)\n    if (k == x) v += 5;','map','',
`std::map<int,int> data{{1,2},{3,4}};
for (auto& [key,value] : data) {
    // 直接更新命中键的值
    if (key == x) value += 5;
}
std::cout << data.at(1) << ' ' << data.at(3);`,
'int','map 初始为 1→2、3→4。读入键 x（0～9），若存在则加 5。按键升序输出原来两个键的值。','3|2 9;2|2 4;1|7 4;5|2 4',
'检查键 1，不匹配|1→2|检查键 3，引用原来的值|3→4|将第二项加 5 再按键输出','键 2 不存在，循环只检查已有键，不插入。',
'哪种写法会修改 map 里的原值？|auto& [k,v]|auto [k,v]|const auto& [k,v]|按引用绑定才会把普通赋值写回可写的值。','为什么不能通过这种绑定修改键？|键是只读的|两个绑定都只读|键和值总相等|修改键会破坏 map 的有序组织。',
'O(n)，扫描所有键值对。','遍历额外空间 O(1)。');

// 阶段 5
workshop(218,'泛型 Lambda 与 mutable：保存上一次结果','F.50 F.52',
'按值捕获时闭包保存创建瞬间的副本。mutable 允许在后续调用中修改这份副本，原变量保持不变。参数用 auto 让同一个闭包按调用参数的类型产生不同调用运算符，捕获的数据仍属于同一个闭包对象。',
'auto f = [x](int n) { return x += n; };','auto f = [x](int n) mutable { return x += n; };','','',
`auto add = [sum=x](auto n) mutable {
    return sum += n; // 修改闭包自己的累计量
};
int a = add(2);
int b = add(3L);
std::cout << a << ' ' << b << ' ' << x;`,
'int','输入初值 x（0～100），使用同一个按值捕获的泛型 Lambda 先累加 int 2，再累加 long 3，输出两次返回值和外部 x。','4|6 9 4;0|2 5 0;1|3 6 1;9|11 14 9',
'按值捕获 x 并初始化 sum|4|传入 int 2，更新内部状态|6|传入 long 3，原 x 保持不变','从 0 累加到 2，再到 5，外部 x 仍为 0。',
'参数 auto 在推导什么？|调用时实参类型|原变量地址|捕获列表长度|泛型 Lambda 可以接受不同静态类型的实参。','mutable 能否让按值捕获直接修改外部 x？|不能|可以|第二次调用时才行|mutable 改变闭包成员的可修改性，不会把副本变成引用。');
workshop(219,'std::function：切换和清空回调','F.50 F.53',
'把多种可调用对象装进一个固定签名的 std::function。先判断它是否持有目标，再决定调用还是使用默认路径。替换回调会更新以后的行为。不要把引用了短命局部变量的闭包带出作用域。',
'std::function<int(int)> f; int n = f(1);','int n = f ? f(1) : 1;','functional','',
`std::function<int(int)> op = [](int n){ return n*2; };
int first = op(x);
op = [](int n){ return n+1; }; // 更换行为
int next = op(first);
op = nullptr;
std::cout << (op ? op(next) : next);`,
'int','输入 x（0～100）。先用回调翻倍，替换回调后再加一。最后清空回调，空时直接返回已有结果。输出最终值。','3|7;0|1;9|19;5|11',
'第一次调用翻倍|6|更换回调后加一|7|清空后走默认分支','先得到 0，再得到 1，空回调不再执行。',
'固定签名的包装器能保存不同类型的 Lambda 吗？|能，只要满足要求|不能|只能保存函数指针|可复制且调用结果符合签名要求的目标可以替换使用。','调用空 std::function 安全吗？|不安全|自动返回零|自动忽略|空调用在支持异常的标准环境抛出 bad_function_call，应提前判断。');
workshop(220,'std::copy：给输出准备位置','SL.con.3 ES.1',
'copy 读取左闭右开区间，逐个写到输出位置。空 vector 的 begin 没有可写元素。back_inserter 将每一次写入转为 push_back，让输出容器随结果增长。输入和输出分开也避免迭代器因追加而失效。',
'std::copy(x.begin(),x.end(),out.begin()); // 会覆盖 ID-，还可能越界','std::copy(x.begin(),x.end(),std::back_inserter(out));','algorithm iterator string','',
`std::string out = "ID-";
// 将输入字符逐个追加到已有前缀之后
std::copy(x.begin(),x.end(),std::back_inserter(out));
std::cout << out;`,
'line','输入长度不超过 100 的字母数字串（允许空行），用 copy 追加到 ID- 后，输出新字符串。','B07|ID-B07;|ID-;42|ID-42;X|ID-X',
'创建目标字符串|ID-|依次追加 B 和 0|ID-B0|追加末项 7 后结束','空区间没有写入，保留原前缀。',
'copy 的输入终点是否包含在内？|不包含|包含|仅字符串包含|半开区间在抵达 end 时停止。','空向量要接收追加结果，选择哪种输出迭代器？|back_inserter|begin|end|只有适配器会主动追加，空向量没有可直接解引用的位置。',
'O(n)，每个输入字符复制一次。','O(n)，目标字符串需要保存副本。');
workshop(221,'std::find：区分末项和未找到','ES.1 ES.65',
'find 从区间开头顺序比较，匹配就返回该位置。查找失败返回传入的终点，必须先判断再读取元素。string 提供随机访问迭代器，因此可以用迭代器相减得到下标。',
'char c = *std::find(x.begin(),x.end(),\'#\');','auto it = std::find(x.begin(),x.end(),\'#\');\nif (it == x.end()) std::cout << -1;\nelse std::cout << it - x.begin();','algorithm','',
`auto it = std::find(x.begin(),x.end(),'#');
// 先排除尾后位置，再计算偏移
if (it == x.end()) std::cout << -1;
else std::cout << it - x.begin();`,
'line','输入一行长度不超过 200 的 ASCII 文本。用 find 返回第一个 # 的下标，没有则输出 −1。','ab#c#|2;abc|-1;#|0;a#|1;|-1',
'从开头比较字符|a|继续比较第二项|b|第一次遇到井号，下标从 0 开始','整行没有井号，返回 end，输出 −1。',
'匹配多个元素时返回哪个？|第一个|最后一个|全部元素|find 在第一次相等时停止。','查找失败后能否读取 *it？|不能|可以|仅在非空容器可以|返回的是尾后位置，那里没有有效元素。',
'O(n)，最坏扫描整个区间。');
workshop(222,'std::count 与 count_if：值和条件','ES.1 F.50',
'count 统计与给定值相等的元素数，count_if 统计令谓词返回真的元素数。两者都扫描整个输入区间。谓词只做判断，避免在统计时修改正在遍历的数据。',
'std::count(x.begin(),x.end(),isDigit);','std::count_if(x.begin(),x.end(),isDigit);','algorithm','',
`auto isDigit = [](char c){ return '0' <= c && c <= '9'; };
// 字符 0 也属于数字字符
auto zeros = std::count(x.begin(), x.end(), '0');
auto digits = std::count_if(x.begin(), x.end(), isDigit);
std::cout << zeros << ' ' << digits;`,
'line','输入一行长度不超过 200 的 ASCII 文本，依次输出字符 0 的个数和所有数字字符的个数。','a02b0|2 3;abc|0 0;123|0 3;00|2 2;|0 0',
'对整行按字符 0 计数|2|按数字条件再次扫描|3|依次输出两个计数','所有字符都是字母，两次统计结果都是 0。',
'判断一组数字字符应使用什么？|count_if 加谓词|只查找字符 0|find 第一个数字|谓词可以表达一整个范围。','count 在第一次匹配后会停止吗？|不会|会|只有首字符匹配才会|统计全部出现次数必须检查剩余元素。',
'O(n)，两次顺序扫描。');
workshop(223,'std::transform：逐项变换','ES.1 F.8',
'transform 对每项调用一次变换函数，把结果写入对应位置。原地变换可以把起点同时用作目标，写入另一容器时应先准备足够位置或使用插入迭代器。变换不会自动筛掉不匹配的元素。',
'for (int n : a) n *= n; // 只更新副本','std::transform(a.begin(),a.end(),a.begin(),square);','algorithm vector','',
`std::vector<int> a;
for (int v; in >> v; ) a.push_back(v);
// 每一项只依赖修改前的自身
std::transform(a.begin(), a.end(), a.begin(), [](int v){ return v*v; });
for (int v : a) std::cout << v << ' ';`,
'stream','输入 1～100 个绝对值不超过 100 的整数，用原地 transform 逐项平方，按输入顺序输出。','-2 0 3|4 0 9;1 -1|1 1;0|0;3 4|9 16',
'保存原序列|-2 0 3|对每个位置计算平方|4 0 9|顺序遍历变换后的区间','1 和 −1 平方后均为 1，结果仍有两项。',
'一元 transform 变换 5 个输入会产生几项？|5|由数值决定|1|变换按输入位置写出结果，数量保持一致。','原地变换要写到哪里？|原序列的起点|原序列的 end|一个未分配的指针|end 不能作为普通可写位置，原地操作可以覆盖自己的当前元素。',
'O(n)，每个元素调用一次变换。','保存输入需要 O(n)，原地变换额外 O(1)。');
workshop(224,'std::accumulate：初值决定累计类型','ES.103 ES.1',
'accumulate 从初值开始按输入顺序合并元素。初值的类型决定累计变量类型，即使最后用 long long 接收结果，先用 int 累加仍可能溢出。0LL 让第一步开始就使用足够宽的整数。',
'long long sum = std::accumulate(a.begin(),a.end(),0);','auto sum = std::accumulate(a.begin(),a.end(),0LL);','numeric vector','',
`std::vector<int> amounts;
for (int v; in >> v; ) amounts.push_back(v);
// 初值使用 long long，避免 32 位有符号溢出
std::cout << std::accumulate(amounts.begin(),amounts.end(),0LL);`,
'stream','输入 1～100 个不超过 2,000,000,000 的非负整数。用 accumulate 输出它们的总和，注意结果可能超出 32 位有符号整数。','2000000000 500000000|2500000000;0|0;1 2 3|6;2000000000 2000000000|4000000000',
'用 0LL 初始化累加器|0|加入第一项|2000000000|继续用 64 位数加上第二项','输入只有 0，初值与结果均为 0。',
'0LL 决定什么？|累加器使用 long long|容器大小|迭代方向|累加器类型由传入的初值推导。','最后赋给 long long 能补救已经发生的有符号溢出吗？|不能|可以|只要加数为正就能|普通有符号整数溢出会产生未定义行为，应在运算前选择合适类型。',
'O(n)，从左到右合并各项。','存储输入 O(n)，累计器 O(1)。');
workshop(225,'std::unique：相邻去重与真正缩短','SL.1 ES.65',
'unique 将相邻等价项压缩成一个，返回有效区间的新终点。它不会改变 vector 的 size。若要对无序输入做全局去重，先排序使相同元素相邻，再把尾部整段 erase 掉。不要依赖逻辑末尾之后的内容。',
'std::unique(a.begin(), a.end()); // 长度没变','a.erase(std::unique(a.begin(),a.end()),a.end());','algorithm vector','',
`std::vector<int> a;
for (int n; in >> n; ) a.push_back(n);
std::sort(a.begin(), a.end());
// 只保留逻辑末尾之前的有效元素
auto last = std::unique(a.begin(),a.end());
a.erase(last, a.end());
for (int n : a) std::cout << n << ' ';`,
'stream','输入 1～100 个绝对值不超过 1000 的整数，先排序，再用 unique 和 erase 去重，按升序输出。','3 1 3 2|1 2 3;4 4 4|4;1|1;0 -1 0|-1 0',
'升序排列|1 2 3 3|把连续重复的 3 压缩为一个|有效长度3|擦除尾段后输出有效前缀','全为 4 时只保留一个 4，擦除另外两项。',
'unique 直接处理 1 2 1 会怎样？|三项都留下|变为 1 2|变为 2 1|两个 1 没有相邻，不能直接被压缩。','执行 unique 后谁负责改变 size？|erase|unique 的返回值|sort|逻辑尾部要用 erase 真正删除。',
'O(n log n)，排序占主要代价。','O(n) 存储输入，去重阶段只需常数额外空间。');

// 阶段 6
workshop(226,'移动赋值：替换已有资源','C.64 C.65',
'移动构造在新对象中接手资源，移动赋值则面对已经存在的目标。这里用 unique_ptr 表示独占资源。赋值时目标先处理旧资源，再接管源对象的所有权。移动后源 unique_ptr 为空，这是该类型的保证，不能照搬到所有类型上。',
'b = a; // 无法复制独占所有权','b = std::move(a);','memory utility','',
`auto a = std::make_unique<int>(x);
auto b = std::make_unique<int>(99);
// b 原来持有的 99 被释放
b = std::move(a);
std::cout << (a == nullptr) << ' ' << *b;`,
'int','输入 x（0～100）。a 独占 x，b 独占 99。把 a 移动赋值给 b，依次输出 a 是否为空（1 或 0）和 b 所指的值。','7|1 7;0|1 0;99|1 99;3|1 3',
'构造两个独占所有者|a→7 b→99|把 a 的所有权移给 b|a空 b→7|检查源指针并读取目标','即使资源里存储的是整数零，b 仍是非空指针，只有 a 为空。',
'b 已存在时 b=std::move(a) 属于什么？|移动赋值|移动构造|复制构造|等号作用在已构造的目标上。','std::move(a) 单独求值会释放资源吗？|不会|会|只在指针为空时会|它只改变表达式的值类别，由接收方执行移动操作。');
workshop(227,'异常安全：先验证再提交','E.6 E.16',
'更新一组相关数据时，先在临时值上做可能失败的检查，全部通过后一次提交。强保证要求失败后原有可观察状态不变。这里用失败返回值检查提交时机，本地实验对照真正的 throw、catch 与栈展开。清理工作交给自动对象。',
'balance -= n; if (balance < 0) return false;','if (n < 0 || n > balance) return false;\nbalance -= n;','',
`bool debit(int& balance, int n) {
    if (n < 0 || n > balance) return false;
    balance -= n; // 通过校验后才写入
    return true;
}`,
`int balance = 10;
bool ok = debit(balance,x);
std::cout << ok << ' ' << balance;`,
'int','账户初始余额为 10。输入扣款额 x（−100～100），负数或余额不足则拒绝且保持余额。依次输出是否成功（1 或 0）与最终余额。','12|0 10;10|1 0;-1|0 10;0|1 10;3|1 7',
'记录扣款前余额|10|比较扣款额和余额|拒绝|失败路径不修改余额','扣款额恰好等于余额，校验成功并扣到 0。',
'强异常保证关心什么？|失败时原状态不变|永远成功|只要资源不泄漏即可|失败时应保持提交前的可观察状态。','什么时候才可修改正式余额？|所有校验完成后|刚读入时|抛出异常之后|过早修改会使失败路径留下部分结果。');
nativeChapters.set(227,{native:'网页检查成功和失败后的余额。复制以下程序到本地，可看到真实异常如何离开扣款函数。',files:[
  ['main.cpp',`#include <iostream>
#include <stdexcept>
void debit(int& balance, int n) {
    if (n < 0 || n > balance) throw std::invalid_argument("invalid amount");
    balance -= n; // 可能失败的校验都在写入之前
}
int main() {
    int balance = 10;
    try { debit(balance,12); }
    catch (const std::invalid_argument&) { std::cout << 0 << ' ' << balance; }
}`],['编译运行','g++ -std=c++20 main.cpp -o demo && ./demo'],['预期输出','0 10']
]});
