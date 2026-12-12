// Append permanent lesson IDs 117–136 after the engineering collection.
const lifetimeStart=problems.length;
const ticketLog=`#include <iostream>

struct Ticket {
    int id;
    explicit Ticket(int n) : id(n) { std::cout << "+" << id << " "; }
    ~Ticket() { std::cout << "-" << id << " "; } // 析构时记录归还顺序
    Ticket(const Ticket&) = delete; // 一张凭证不能复制成两张
};
`;
const slotTicket=`class Ticket {
    int& freeSlots; // 借用计数器；计数器必须活得比凭证久
public:
    explicit Ticket(int& slots) : freeSlots(slots) { --freeSlots; } // 领取一个名额
    ~Ticket() { ++freeSlots; } // 归还一次，借用计数器本身无需释放
    Ticket(const Ticket&) = delete;
    Ticket& operator=(const Ticket&) = delete;
};
`;
const scopeExample=ticketLog+`
int main() {
    Ticket outer(1);     // 构造外层凭证，输出 +1
    {
        Ticket inner(2); // 两个对象同时存活
    }                    // 先析构 inner，输出 -2
}                        // 再析构 outer，输出 -1
`;
const slotHeader='#include <iostream>\n\n'+slotTicket;
const raiiExample=slotHeader+`
void visit(int& slots, bool leaveEarly) {
    Ticket outer(slots); // 2 → 1
    {
        Ticket inner(slots); // 1 → 0
        std::cout << slots << " ";
        if (leaveEarly) return; // inner、outer 依次析构，仍会归还两次
    }
    std::cout << slots << " "; // 正常路径：inner 已归还，只剩 outer
}
int main() {
    int slots = 2;
    visit(slots, true); // 改为 false，对比多出来的中间输出
    std::cout << slots;
}
`;
const pointerHeader='#include <iostream>\n#include <memory>\n#include <utility>\n\n'+slotTicket;
const smartExample=pointerHeader+`
int main() {
    int slots = 1;
    auto p = std::make_unique<Ticket>(slots); // 名额被占用，p 独占凭证
    std::shared_ptr<Ticket> a(std::move(p)); // 同一对象，p 变空，a 强计数为 1
    std::weak_ptr<Ticket> watch = a; // 观察者不延长 Ticket 的寿命
    auto b = watch.lock(); // 成功取得第二个强所有者
    std::cout << (p == nullptr) << " " << a.use_count() << " ";
    a.reset(); // b 仍持有，名额尚未归还
    std::cout << slots << " ";
    b.reset(); // 最后一个强所有者释放，触发 ~Ticket()
    std::cout << slots << " " << watch.expired();
}
`;

// A ticket's descriptive data can be copied independently of its owner.
const ticketInfo=`#include <iostream>

struct TicketInfo {
    int seat;
    static int copies;
    explicit TicketInfo(int n) : seat(n) {}
    TicketInfo(const TicketInfo& from) : seat(from.seat) { ++copies; } // 新对象，同一初始座号
};
int TicketInfo::copies = 0;
`;
const movableTicket=ticketInfo+`
#include <memory>
#include <utility>

struct Ticket {
    std::unique_ptr<TicketInfo> info;
    explicit Ticket(int n) : info(std::make_unique<TicketInfo>(n)) {}
    Ticket(const Ticket&) = delete;       // 一张凭证只能由一方持有
    Ticket& operator=(Ticket&&) noexcept = default; // 已构造的持有人也可以接手票面
    Ticket(Ticket&&) noexcept = default;  // 逐成员移动，unique_ptr 交接所有权
};
`;

const lifetimeCourse=[
  {
    title:'对象生命周期 · 谁先离开作用域', topic:'对象生命周期',
    concept:'从一张 Ticket 凭证开始。执行到局部变量的定义时才构造对象。进入内层大括号不会销毁外层对象；走出一层时，该层已构造完成的局部对象按构造的逆序析构。',
    reason:'把构造和析构写成两种日志：+n 表示编号 n 的凭证构造完成，-n 表示其析构函数正在执行。inner 销毁以后，outer 仍然有效。下一课把这两处日志换成实际的名额领取和归还。',
    pitfall:'引用可以给现有对象起别名，不能让普通局部变量活过原来的作用域。函数返回后继续使用指向该局部对象的引用会产生悬空访问。',
    guide:'运行后对照四个事件，再交换构造时传入的两个编号。判断改变的是输出编号还是析构次序。',
    code:scopeExample,expected:'+1 +2 -2 -1',
    task:'输入两个正整数 a、b 和开关 k（0 或 1）。用类 Ticket 记录生命周期：在外层创建凭证 a；当 k 为 1 时，在内层块再创建凭证 b。构造输出 +编号，析构输出 -编号，按发生先后用空格分隔。',
    tests:['4 9 1|+4 +9 -9 -4','4 9 0|+4 -4','2 2 1|+2 +2 -2 -2','1 8 0|+1 -1'],
    hint:'把第二个局部变量直接定义在 if 的大括号里。两个编号即使相同，也代表两次独立构造。',
    solution:ticketLog+`
int main() {
    int a, b, k;
    std::cin >> a >> b >> k;
    Ticket outer(a);
    if (k == 1) {
        Ticket inner(b); // 分支结束即析构，输出 -b
    }
} // 最后输出 -a
`,
    trace:['输入 4 9 1，构造 outer 后输出 +4，进入分支构造 inner，输出 +9。','退出分支先输出 -9；main 结束再输出 -4。']
  },{
    title:'RAII · 提前返回也会归还名额',topic:'RAII',
    concept:'把 Ticket 的生命周期用来管理一个有限名额：构造时领取，析构时归还。这就是 RAII。调用者在自己的作用域维护名额池；每个成功构造的 Ticket 承担一次归还责任。',
    reason:'示例从两个空闲名额开始。执行 return 时，控制流要退出内外两个作用域，已经构造的局部凭证都会析构。正常离开作用域或因异常展开栈时，也由对象完成配对清理。标准库的锁守卫用同样的方式把加锁和解锁配对。',
    pitfall:'默认复制可能让两个守卫都以为自己要归还同一份名额。示例删除复制操作，并确保计数器比所有 Ticket 活得更久。调用构造函数前应确认名额足够。',
    guide:'先预测 return 前和返回调用者后的 slots。再把 true 改成 false，观察 inner 离开作用域后多打印的数。',
    code:raiiExample,expected:'0 2',
    task:'输入初始空闲名额 n（1 至 100）及开关 k（0 或 1）。visit 先用 RAII 凭证领取一份并打印剩余量。若 k 为 1 或名额已用完，立即返回；否则在内层再领取一份并打印剩余量。main 在 visit 返回后打印最终空闲数。各数用空格分隔。',
    tests:['3 0|2 1 3','3 1|2 3','1 0|0 1','1 1|0 1','2 0|1 0 2'],
    hint:'调用者持有计数器，Ticket 持有计数器的引用。把每次归还集中在析构函数里。',
    solution:slotHeader+`
void visit(int& n, int k) {
    Ticket outer(n);
    std::cout << n << " ";
    if (k == 1 || n == 0) return; // outer 在此路径也会归还
    {
        Ticket inner(n);
        std::cout << n << " ";
    } // 归还第二份
} // 归还第一份
int main() {
    int n, k;
    std::cin >> n >> k;
    visit(n, k);
    std::cout << n;
}
`,
    trace:['输入 3 0，outer 领取后剩 2，inner 领取后剩 1。','inner 析构使计数回到 2；outer 析构使计数回到 3，调用者输出 3。']
  },{
    title:'智能指针 · 谁持有最后一张凭证',topic:'智能指针与资源寿命',
    concept:'继续使用上一课的 Ticket，这次让凭证可以跨作用域交接。make_unique 构造动态对象。把 unique_ptr 移入 shared_ptr 后，原指针为空，Ticket 仍是同一个对象，名额没有重新领取。',
    reason:'shared_ptr 的强所有者共同决定对象寿命。weak_ptr 观察同一控制块；lock() 成功时产生一个新的强所有者。最后一个强所有者释放时，Ticket 析构并归还名额。此时弱观察者仍可查询 expired()，再次 lock() 会得到空指针。',
    pitfall:'指针变量仍在作用域中，也可以已经 reset 为空。判断对象何时销毁，要看还剩哪些强所有者。把同一个 get() 地址分别交给两个新 shared_ptr 会建立两个控制块，导致错误的重复释放。',
    guide:'用输出依次核对 p 是否为空、强计数、两次 reset 后的空闲数和观察者状态。交换两次 reset 的顺序，预测哪一行仍会触发析构。',
    code:smartExample,expected:'1 2 0 1 1',
    task:'输入开关 k（0 或 1），初始池中有一个名额。用 make_shared 创建 Ticket 并让 weak_ptr 观察它。若 k 为 1，用 lock() 保存第二个强指针。依次输出：原所有者释放前的强计数、原所有者 reset 后的空闲数、此时观察者是否过期、第二个指针 reset 后的最终空闲数。布尔量用 0 或 1。',
    tests:['1|2 0 0 1','0|1 1 1 1'],
    hint:'要让临时取得的强所有权跨过第一次 reset，必须把 lock() 的结果保存在活到那一行的变量里。',
    solution:pointerHeader+`
int main() {
    int k, slots = 1;
    std::cin >> k;
    auto owner = std::make_shared<Ticket>(slots);
    std::weak_ptr<Ticket> watch = owner;
    std::shared_ptr<Ticket> hold;
    if (k == 1) hold = watch.lock(); // hold 的作用域覆盖下一次 reset
    std::cout << owner.use_count() << " ";
    owner.reset();
    std::cout << slots << " " << watch.expired() << " ";
    hold.reset(); // 空指针 reset 无操作；最后一个强指针 reset 会归还名额
    std::cout << slots;
}
`,
    trace:['输入 1，owner 与 hold 指向同一张 Ticket，强计数为 2。','owner 清空后仍有 hold，空闲数是 0，watch.expired() 为 0。','hold 清空后强计数归零，Ticket 析构并把空闲数加回 1。']
  },{
    title:'拷贝 · 座号副本还是原对象',topic:'拷贝构造与引用传参',
    concept:'上一课的 Ticket 独占凭证。这次先取出可复制的票面资料 TicketInfo，记录一个座号。用已有左值初始化一个新的 TicketInfo，拷贝构造函数就用原座号初始化新对象。复制资料不会多发一张凭证。',
    reason:'按值传入已有左值时，形参本身是新对象；绑定引用只给原对象另一个名字。观察 copies 和原座号：副本改座不影响原件，通过可写引用改座则会改变原件。',
    pitfall:'TicketInfo b = a 是初始化；已有 b 之后执行 b = a 是赋值。这里的计数器只统计拷贝构造。本课使用具名左值，避免把临时对象的拷贝消除混入观察。',
    guide:'先预测两次 +1 分别改了谁，再把 bumpCopy 的参数改为 TicketInfo&。重新运行，观察原座号和 copies。',
    code:ticketInfo+`
void bumpCopy(TicketInfo t) { ++t.seat; } // 传入具名左值，构造局部副本
int main() {
    TicketInfo a(7);
    TicketInfo& alias = a; // 绑定引用，拷贝次数仍为 0
    bumpCopy(a);           // 副本变为 8，函数结束后副本销毁
    std::cout << a.seat << " ";
    ++alias.seat;          // 直接修改原对象
    std::cout << a.seat << " " << TicketInfo::copies;
}
`,expected:'7 8 1',
    task:'输入初始座号 n（1 至 100）及模式 k。k=0 时把原票面按值传给函数，k=1 时按可写引用传入。函数把座号加 1 并打印修改后的值。返回后打印原件座号、拷贝构造次数。三个整数用空格分隔。',
    tests:['7 0|8 7 1','7 1|8 8 0','1 0|2 1 1','100 1|101 101 0'],
    hint:'分别实现按值与按引用的入口。执行相同的自增语句时，决定原件是否改变的是参数类型。',
    solution:ticketInfo+`
void changeCopy(TicketInfo t) { std::cout << ++t.seat << " "; }
void changeOriginal(TicketInfo& t) { std::cout << ++t.seat << " "; }
int main() {
    int n, k;
    std::cin >> n >> k;
    TicketInfo a(n);
    if (k == 0) changeCopy(a); // 左值初始化形参，copies 加 1
    else changeOriginal(a);    // 引用直接绑定到 a
    std::cout << a.seat << " " << TicketInfo::copies;
}
`,
    trace:['输入 7 0，形参从 a 拷贝构造，copies 变为 1。','形参的座号加到 8 并输出；返回后原件仍为 7，最终输出 8 7 1。']
  },{
    title:'移动 · 把票面交给新持有人',topic:'移动构造与所有权转移',
    concept:'沿用凭证的独占规则，本课把具体资源换成动态分配的票面资料。Ticket 用 unique_ptr 独占上一课的 TicketInfo。构造 Ticket b(std::move(a)) 时，新建了一个持有人 b。移动构造逐个移动成员，票面仍在原地址，a.info 变空。',
    reason:'std::move(a) 是值类别转换。只有接收方实际执行移动操作，才会发生这个类规定的交接。a 仍活到作用域结束；空 unique_ptr 的析构不会销毁已交给 b 的票面。',
    pitfall:'移动后的具体状态由类型决定。本例可以断言 a.info 为空，因为这里移动的是 unique_ptr。其他类型不能一概断言为空。',
    guide:'先看单独的 std::move 后 a 是否持有，再比较移动构造前后的票面地址和拷贝次数。',
    code:movableTicket+`
int main() {
    Ticket a(7);
    auto* original = a.info.get();       // 借地址，当前由 a 持有
    (void)std::move(a);                  // 只做转换，没有接收者
    std::cout << bool(a.info) << " ";
    Ticket b(std::move(a));              // 到这一行才转移所有权
    std::cout << bool(a.info) << " " << (b.info.get() == original)
              << " " << TicketInfo::copies;
}
`,expected:'1 0 1 0',
    task:'输入座号 n（1 至 100）与 k（0 或 1）。创建 Ticket a；k=0 时只求值 std::move(a)，k=1 时从 a 移动构造 b。在各自的分支内输出：a 是否仍持有票面、当前持有人的座号、票面拷贝构造次数。布尔值用 0 或 1。',
    tests:['7 1|0 7 0','7 0|1 7 0','1 1|0 1 0','100 0|1 100 0'],
    hint:'交接后从 b 读取座号。在 b 生命周期内打印，避免从已变空的 a.info 读取。',
    solution:movableTicket+`
int main() {
    int n, k;
    std::cin >> n >> k;
    Ticket a(n);
    if (k == 1) {
        Ticket b(std::move(a)); // b 接手原来的票面
        std::cout << bool(a.info) << " " << b.info->seat;
    } else {
        (void)std::move(a);     // a 仍拥有票面
        std::cout << bool(a.info) << " " << a.info->seat;
    }
    std::cout << " " << TicketInfo::copies;
}
`,
    trace:['输入 7 1，先在动态存储区构造座号 7 的票面。','构造 b 时转移指针；a.info 为空，b 读出 7，票面的拷贝次数一直为 0。']
  },{
    title:'引用失效 · 持有人和票面谁还活着',topic:'借用引用与悬空',
    concept:'同时跟踪两个引用：holder 绑定外层持有人 a，paper 绑定动态票面。把 a 移给内层 b 后，a 仍活着，holder 仍有效；票面也仍活着，paper 仍可读。两个引用都不会自动改绑。',
    reason:'内层结束时 b 析构，其 unique_ptr 销毁票面。从这一刻起 paper 悬空。holder 绑定的是外层 a，仍可安全查询 holder.info 是否为空。判断引用有效性时，先写出被引用的那个对象，再定位它的寿命终点。例如 vector 扩容并重新分配存储时，指向旧元素的引用也会失效；引用变量本身还在作用域里，并不能保证元素还在原处。',
    pitfall:'普通引用没有 expired()，无法靠读取旧地址或检查旧值是否变化来验证寿命。示例只在票面仍有所有者时读取 paper；销毁后通过控制流说明失效，不访问它。',
    guide:'先预测内层块里哪些引用能读，再观察退出块后检查的是哪个对象。注释掉 reset，让 b 在块末尾自动释放，对照 paper 失效的两种时刻。',
    code:movableTicket+`
int main() {
    Ticket a(7);
    Ticket& holder = a;          // 借用外层持有人
    TicketInfo& paper = *a.info; // 借用票面，不延长其寿命
    {
        Ticket b(std::move(a));
        std::cout << bool(holder.info) << " " << paper.seat << " ";
        b.info.reset();          // 票面此时析构，paper 从此悬空
    }
    std::cout << bool(holder.info); // a 仍在作用域；这里没有读取 paper
}
`,expected:'0 7 0',
    task:'输入座号 n（1 至 100）、移动开关 m、提前释放开关 r（均为 0 或 1）。先借用 a 的票面。m=1 时在内层块移动构造 b，否则由 a 持有。若 r=1，在块内 reset 当前持有人的指针。分别在块内操作后和块结束后输出借用状态：票面仍存活则输出座号，否则输出 DEAD。判断依据是当前所有权，禁止读取已失效的引用。',
    tests:['7 1 0|7 DEAD','7 0 0|7 7','7 1 1|DEAD DEAD','7 0 1|DEAD DEAD','100 0 0|100 100'],
    hint:'每个检查点都知道唯一所有者是谁。先检查该指针，再决定是否可以通过 paper 读座号；第二个检查点只可能剩下 a。',
    solution:movableTicket+`
int main() {
    int n, m, r;
    std::cin >> n >> m >> r;
    Ticket a(n);
    TicketInfo& paper = *a.info;
    auto report = [&](const Ticket& owner) {
        if (owner.info) std::cout << paper.seat; // 仅在同一张票面仍受管时借用
        else std::cout << "DEAD";
    };
    if (m == 1) {
        Ticket b(std::move(a));
        if (r == 1) b.info.reset();
        report(b);
    } else {
        if (r == 1) a.info.reset();
        report(a);
    }
    std::cout << " ";
    report(a); // 内层 b 若曾持有票面，退出分支时已完成释放
}
`,
    trace:['输入 7 1 0，票面从 a 交给 b，块内没有提前释放，借用仍能读出 7。','块结束时 b 析构并销毁票面，外层 a 为空；第二次检查输出 DEAD。']
  }
];
const vectorTicket = movableTicket + `
#include <vector>

// 预留一个空位，再依次构造座号 1 到 n 的持有人。
std::vector<Ticket> makeRow(int n) {
    std::vector<Ticket> row;
    row.reserve(n + 1);
    for (int seat = 1; seat <= n; ++seat) row.emplace_back(seat);
    return row;
}
`;

function vectorLab(operation, sample) {
  const program = vectorTicket + operation;
  return {
    code: program + '\nint main() {\n    inspect(' + sample + '); // 修改参数，验证另一组预测\n}\n',
    solution: program + `
int main() {
    int n, k, j;
    std::cin >> n >> k >> j;
    inspect(n, k, j);
}
`
  };
}

lifetimeCourse.push({
  title:'vector 扩容 · 持有人搬家，票面留在哪里',topic:'vector 扩容与重新分配',
  concept:'size() 是已构造的 Ticket 数量，capacity() 是当前存储最多容纳的数量。reserve 请求超过当前容量时会重新分配存储，元素个数保持不变。这里 Ticket 禁止拷贝，移动构造把每个 unique_ptr 交给新存储中的 Ticket。',
  reason:'把第 j 个元素画成两层：迭代器、Ticket* 和 Ticket& 指向连续存储中的持有人；info.get() 指向单独分配的票面。扩容后，旧持有人寿命结束，三个元素句柄以及旧 end() 全部失效。票面仍由新的 Ticket 持有，借用票面的指针仍可读。',
  pitfall:'capacity 的增长倍数由实现决定。用 capacity()+1 可以在小样例里确定触发扩容；请求当前容量则可以观察零移动的对照组。',
  guide:'先预测 inspect(3, 1, 1) 的三个输出，再把第二个参数改为 0。检查代码通过哪一条分支读取旧的 Ticket 引用。',
  ...vectorLab(`
void inspect(int n, int grow, int j) {
    auto row = makeRow(n);
    Ticket& old = row[j];               // 借用 vector 内部的持有人
    TicketInfo* paper = old.info.get(); // 单独借用动态票面
    auto cap = row.capacity();
    row.reserve(cap + grow);
    bool moved = row.capacity() != cap;
    // 扩容分支只读取仍存活的票面；旧引用不再使用。
    std::cout << (moved ? n : 0) << " " << (moved ? "INVALID" : "VALID")
              << " " << (moved ? paper->seat : old.info->seat);
}
`, '3, 1, 1'), expected:'3 INVALID 2',
  task:'输入 n k j（1≤n≤100，k 为 0 或 1，0≤j<n）。按座号 1 至 n 建立 Ticket 队列，保存下标 j 的元素引用和票面指针，执行 reserve(当前容量+k)。输出迁入新存储的已有 Ticket 数、旧元素引用的状态 VALID 或 INVALID、原票面的座号，以空格分隔。',
  tests:['3 1 1|3 INVALID 2','3 0 1|0 VALID 2','1 1 0|1 INVALID 1','1 0 0|0 VALID 1','100 1 99|100 INVALID 100'],
  hint:'比较操作前后的容量。通过仍有所有者的票面指针读座号，无需检查旧元素地址。',
  trace:['输入 3 1 1 时，下标 1 的 Ticket 持有座号 2。','请求容量比旧容量多 1，三个持有人都迁入新存储，旧引用失效。','独占指针转移后，paper 仍指向座号 2，输出 3 INVALID 2。'],
  time:'O(n)，建立队列和迁移元素均至多遍历一次。',space:'O(n)，包含队列、票面和扩容时的新存储。'
},{
  title:'vector 插入 · 从哪个位置开始失效',topic:'vector 插入与后缀右移',
  concept:'为 n+1 个元素预留空间后，在下标 k 插入新票。原下标小于 k 的持有人保持原位，原下标从 k 开始的票面依次改由右侧一格的 Ticket 持有。尾部新槽可移动构造，已构造的槽位可移动赋值。',
  reason:'未重新分配时，插入点之前的迭代器、指针和引用仍有效；插入点及之后的这些句柄和旧 end() 都失效。insert 返回指向新票的迭代器。若容量不足触发扩容，上一课的全体失效规则优先。',
  pitfall:'尾插且容量足够时，所有旧元素都在插入点之前，但旧 end() 仍要重新取得。',
  guide:'先在中间插入，再改成头插和尾插。对同一张旧票，分别预测元素指针的有效性、票面右移的距离。',
  ...vectorLab(`
void inspect(int n, int k, int j) {
    auto row = makeRow(n); // 还有一个空位，插入不会扩容
    Ticket* old = &row[j];
    auto paper = old->info.get();
    auto added = row.insert(row.begin() + k, Ticket(101));
    int index = j < k ? j : j + 1;
    // 插入点及之后，用新下标取持有人；原动态票面保持存活。
    bool same = row[index].info.get() == paper;
    std::cout << added->info->seat << " " << index << " "
              << (j < k ? "VALID" : "INVALID") << " " << same;
}
`, '3, 1, 2'),expected:'101 3 INVALID 1',
  task:'输入 n k j（1≤n≤100，0≤k≤n，0≤j<n）。队列按座号 1 至 n 排列，预留至少 n+1 个位置。在下标 k 插入座号 101。输出 insert 返回的座号、原下标 j 的票面现下标、原元素指针状态 VALID 或 INVALID、新持有人是否拥有原票面（1 或 0）。',
  tests:['3 1 2|101 3 INVALID 1','3 1 1|101 2 INVALID 1','3 1 0|101 0 VALID 1','3 3 2|101 2 VALID 1','1 0 0|101 1 INVALID 1'],
  hint:'只有 j≥k 的票面右移。比较新持有人的 info.get() 与操作前保存的票面地址。',
  trace:['输入 3 1 2，借用的是座号 3。','插入后队列为 1、101、2、3；旧下标 2 失效，座号 3 来到下标 3。','insert 返回的票为 101，票面地址相同，输出 101 3 INVALID 1。'],
  time:'O(n)，插入时有 n−k 张旧票右移。',space:'O(n)，含队列和票面，操作使用常数辅助空间。'
},{
  title:'vector 删除 · 谁左移，哪张票面析构',topic:'vector 删除与句柄失效',
  concept:'erase 删除下标 k 的票。后面的 Ticket 逐个向前移动赋值，最后一个槽位析构。被删座号的动态票面随独占所有权释放；其余票面随持有人交接而继续存活。',
  reason:'删除点之前的元素句柄有效。删除点及之后的旧迭代器、引用和旧 end() 失效。原始元素指针也不能用来追踪这一段的旧票：中间槽位可能已经换票，原末尾槽位的对象寿命已经结束。erase 的返回值是下一个元素的新迭代器，删除末票时等于新的 end()。',
  pitfall:'先判断观察的票是否被删，再决定能否读取票面。已释放的票面指针不能用来检查原座号。',
  guide:'把观察下标分别设为删除点之前、正好等于删除点、删除点之后。再删除末票，观察返回迭代器的变化。',
  ...vectorLab(`
void inspect(int n, int k, int j) {
    auto row = makeRow(n);
    auto paper = row[j].info.get(); // 借用观察票；删除它就不能再读取
    auto next = row.erase(row.begin() + k);
    if (next == row.end()) std::cout << "END";
    else std::cout << next->info->seat;
    std::cout << " " << (j < k ? "VALID" : "INVALID") << " ";
    if (j == k) std::cout << "DEAD";  // 此分支不访问悬空指针
    else std::cout << paper->seat;   // 存活票面的座号未改变
}
`, '3, 1, 2'),expected:'3 INVALID 3',
  task:'输入 n k j（1≤n≤100，0≤k,j<n）。队列按座号 1 至 n 排列。保存原下标 j 的票面指针并删除下标 k 的元素。输出返回迭代器指向的座号（新尾后位置输出 END）、原下标 j 的旧迭代器状态 VALID 或 INVALID、原票面座号（已销毁输出 DEAD）。',
  tests:['3 1 2|3 INVALID 3','3 1 1|3 INVALID DEAD','3 1 0|3 VALID 1','1 0 0|END INVALID DEAD','3 2 0|END VALID 1','4 0 3|2 INVALID 4'],
  hint:'用 erase 返回值和新的 end() 比较。旧迭代器是否有效看 j<k，原票面是否存活看 j 是否等于 k。',
  trace:['输入 3 1 2，观察的是末票 3，删除的是票 2。','票 3 左移，erase 返回的新迭代器指向票 3，旧末元素迭代器失效。','座号 3 的票面还有所有者，输出 3 INVALID 3。'],
  time:'O(n)，删除时有 n−k−1 次后继元素移动赋值。',space:'O(n)，含队列和票面，操作使用常数辅助空间。'
});

// The browser runner replays a schedule. The companion programs use OS threads.
const replayHeader = '#include <iostream>\n#include <string>\n';
lifetimeCourse.push({
  title:'线程与 join · 何时可以验票',topic:'线程生命周期与结果可见性',
  concept:'主线程建好一张 Ticket，再启动工作线程，把票借给它验票。构造 std::thread 就可能开始执行任务。两个线程谁先执行下一行由调度决定。join() 会等待工作线程完成；它返回后，主线程可以读取工作线程写入的结果。',
  reason:'借用票需要同时满足两个条件：Ticket 一直活到工作结束，主线程也不在工作线程写入时读取同一成员。把 join 放在读结果和退出作用域之前，两件事都有了保证。',
  pitfall:'joinable() 表示线程对象仍关联一条执行线程，任务已经完成也可能为真。销毁一个仍 joinable 的 std::thread 会调用 std::terminate。detach() 不会延长被捕获对象的寿命。',
  native:`#include <iostream>
#include <thread>
struct Ticket { int seat; bool checked = false; };

int main() {
    Ticket t{7};
    std::thread worker([&t] { t.checked = true; }); // 借用仍存活的票
    worker.join(); // 等待完成，之后才读取 checked
    std::cout << t.seat << " " << t.checked << '\\n';
}`, nativeExpected:'7 1',
  guide:'网页用 D 表示工作完成，J 表示主线程调用 join，R 表示主线程想读票。把 D 放在 J 之前或之后，观察等待和读取的区别。',
  code:replayHeader+`
int main() {
    bool done = false, joinStarted = false;
    for (char event : std::string("JDR")) {
        if (event == 'J') { joinStarted = true; std::cout << (done ? "READY " : "WAIT "); }
        if (event == 'D') done = true; // 工作完成，已发起的 join 可以返回
        if (event == 'R') std::cout << (done && joinStarted ? "CHECKED " : "EARLY ");
    }
}`,expected:'WAIT CHECKED',
  task:'输入一串仅含 J、D、R 各一次的事件。D 为工作结束，J 为发起 join，R 为请求查看结果。输出两个词：调用 join 时是否需要等待（WAIT 或 READY）；在 R 的位置是否已有 join 返回的保证（SAFE 或 EARLY）。R 是日志观察点，EARLY 时不实际读取票。',
  tests:['JDR|WAIT SAFE','DJR|READY SAFE','DRJ|READY EARLY','JRD|WAIT EARLY','RDJ|READY EARLY','RJD|WAIT EARLY'],
  hint:'分别记录工作是否已结束、join 是否已发起。观察点必须在两个事件之后才能依靠 join 读取。',
  solution:replayHeader+`
int main() {
    std::string log, wait, read;
    std::cin >> log;
    bool done = false, joined = false;
    for (char e : log) {
        if (e == 'D') done = true;
        if (e == 'J') { wait = done ? "READY" : "WAIT"; joined = true; }
        if (e == 'R') read = done && joined ? "SAFE" : "EARLY"; // 只分析日志
    }
    std::cout << wait << " " << read;
}`,trace:['JDR：J 到来时 D 尚未发生，主线程需要等待。','D 到来后 join 可返回，R 处可以安全读结果，输出 WAIT SAFE。'],
  time:'O(1)，固定三个事件。',space:'O(1)。'
},{
  title:'互斥锁 · 两个窗口争最后一张票',topic:'共享状态与互斥锁',
  concept:'余票为 1 时，两个窗口若分别完成“检查”和“扣票”，都可能先看到有票。真实 C++ 中，对普通 int 的无同步冲突读写会造成数据竞争，程序行为未定义。要让每次售票成为一个完整操作，所有窗口都用同一把 mutex，持锁检查并扣票。',
  reason:'lock_guard 在构造时取得锁，在离开作用域时自动解锁，包括提前 return。后来的窗口取得同一把锁后才能读取更新后的库存。哪个窗口抢先没有保证，成功售出的总数可以确定。',
  pitfall:'把检查和扣减各自加锁仍可能超卖。即使把余票改为 atomic<int>，分开的 load 与递减也不能自动合成一次条件扣票。',
  native:`#include <iostream>
#include <mutex>
#include <thread>
struct TicketOffice {
    int left = 1, sold = 0;
    std::mutex gate;
    void sell() {
        std::lock_guard<std::mutex> lock(gate); // 检查与扣票共用临界区
        if (left == 0) return; // lock 离开作用域时释放
        --left;
        ++sold;
    }
};
int main() {
    TicketOffice office;
    std::thread a([&] { office.sell(); });
    std::thread b([&] { office.sell(); });
    a.join();
    b.join(); // 两个窗口都已结束，再核对总数
    std::cout << office.sold << " " << office.left << '\\n';
}`,nativeExpected:'1 0',
  guide:'网页给定拿锁顺序 AB。把它改成 BA，观察获票窗口变化，再对照本地真实线程的总销量。',
  code:replayHeader+`
int main() {
    int left = 1;
    for (char window : std::string("AB")) { // 一次循环代表一次完整临界区
        if (left > 0) { --left; std::cout << window; }
    }
    std::cout << " " << left;
}`,expected:'A 0',
  task:'输入初始余票 n（0 至 100）和长度 1 至 100 的 AB 字符串，按给定的获锁顺序重放。每个窗口每次至多买一张。输出 A 和 B 的购票数及最终余票。',
  tests:['1 AB|1 0 0','1 BA|0 1 0','0 AB|0 0 0','5 ABA|2 1 2','3 BBAA|1 2 0'],
  hint:'沿获锁顺序逐个执行检查、扣票和登记。票数为零时跳过本次请求。',
  solution:replayHeader+`
int main() {
    int left, a = 0, b = 0;
    std::string order;
    std::cin >> left >> order;
    for (char window : order) {
        if (left == 0) break;
        --left; // 同一次售票的检查和扣票合在一起
        if (window == 'A') ++a; else ++b;
    }
    std::cout << a << " " << b << " " << left;
}`,trace:['1 AB：A 获锁，余票从 1 变为 0，A 记一张。','B 随后看到 0，输出 1 0 0。'],
  time:'O(m)，m 为请求数。',space:'O(m)，存储输入顺序。'
},{
  title:'条件变量 · 等到有票再取',topic:'条件变量与等待谓词',
  concept:'制票线程把一张票放进交接槽，取票线程可能先到。取票线程以 unique_lock 持锁，调用 cv.wait(lock, 谓词)。无票时 wait 原子地释放锁并等待，使制票线程有机会填槽；醒来时重新取得锁，再检查槽中是否有票。',
  reason:'票槽是否有票是受同一把锁保护的共享状态。先放票再通知，取票者即使稍晚才开始等待，也会先看到谓词为真。通知本身不存票；虚假唤醒或另一个消费者先取走票时，仍须检查谓词。',
  pitfall:'只调用 wait(lock) 而不检查条件，既可能错过早到的通知，也可能在无票时醒来。主线程应先启动生产者与消费者，再等待它们结束。',
  native:`#include <condition_variable>
#include <iostream>
#include <mutex>
#include <thread>
struct Ticket { int seat; };
int main() {
    std::mutex gate;
    std::condition_variable cv;
    Ticket slot{0}; // 0 表示空槽；所有并发访问都受 gate 保护
    int received = 0;
    std::thread buyer([&] {
        std::unique_lock<std::mutex> lock(gate);
        cv.wait(lock, [&] { return slot.seat != 0; });
        received = slot.seat;
        slot.seat = 0;
    });
    std::thread maker([&] {
        { std::lock_guard<std::mutex> lock(gate); slot.seat = 7; }
        cv.notify_one(); // 状态已经更新；消费者随后能重新取得锁
    });
    maker.join();
    buyer.join();
    std::cout << received << " " << slot.seat << '\\n';
}`,nativeExpected:'7 0',
  guide:'网页把调度拆成单步。W 表示消费者持锁检查，P 表示制票者放入一张票并通知。试试 WPW 与 PWW，找到真正取票的那一步。',
  code:replayHeader+`
int main() {
    int stock = 0;
    for (char step : std::string("WPW")) {
        if (step == 'P') ++stock;
        else if (stock == 0) std::cout << "WAIT ";
        else { --stock; std::cout << "TAKE "; } // 醒来后持锁且有票才取
    }
}`,expected:'WAIT TAKE',
  task:'给定长度 1 至 100 的 PW 字符串。共享票池初始为空。P 增加一张票并通知；每个 W 是消费者获得锁后检查谓词的一次机会（可由初次检查、通知或虚假唤醒引起）。有票则取一张，否则继续等待。输出取票次数、空等次数、剩余票数。',
  tests:['WPW|1 1 0','PWW|1 1 0','WWW|0 3 0','PP|0 0 2','PPWPW|2 0 1'],
  hint:'P 只改变库存，不代表消费者已经运行。W 必须依据检查当时的库存决定。',
  solution:replayHeader+`
int main() {
    std::string steps;
    std::cin >> steps;
    int stock = 0, taken = 0, waited = 0;
    for (char e : steps) {
        if (e == 'P') ++stock;
        else if (stock == 0) ++waited; // 谓词为假，继续等待
        else { --stock; ++taken; }
    }
    std::cout << taken << " " << waited << " " << stock;
}`,trace:['WPW：第一次检查票池为空，累计空等一次。','P 放票后库存为 1；下一次 W 取票，最终输出 1 1 0。'],
  time:'O(m)，m 为事件数。',space:'O(m)，存储输入事件。'
});

lifetimeCourse.push({
  title:'atomic · 最后一张票能卖两次吗',topic:'原子计数与条件扣票',
  concept:'窗口 A、B 共用 std::atomic<int> 余票。load、fetch_sub 各自都是原子操作，但 load 返回的只是当时的库存。两个窗口可以都读到 1，再各自扣 1；即使使用默认的顺序一致内存序，也能得到销量 2、库存 −1。',
  reason:'compare_exchange_weak（CAS）把“仍等于我观察到的值”和“写入新值”合成一次操作。若 expected 为 1，只有一个窗口能把余票从 1 改为 0。比较失败时 expected 会获得当前读数，重新检查是否还有票；弱 CAS 也可能偶发失败，因此要循环。成功的那一次更新才算售出。',
  pitfall:'fetch_sub 返回扣减前的值，但扣减已经发生。盲目扣减可能让库存变负。若一次售票还要同时修改票号表和账本，单个原子计数器无法保证多个对象一起更新。',
  guide:'浏览器重放两个窗口都先查票的顺序。将初始余票改成 2，比较“先查再扣”和“按当前库存条件扣票”的最终销量。本地实验每行依次打印策略、销量和余票。',
  code:replayHeader+`
int main() {
    int stock = 1;
    bool a = stock > 0, b = stock > 0; // 两个独立 load 都读到同一份余票
    int split = stock;
    if (a) --split;
    if (b) --split;
    int guarded = stock;
    for (int window = 0; window < 2; ++window)
        if (guarded > 0) --guarded; // 一个步骤代表一次成功的条件提交
    std::cout << stock - split << " " << stock - guarded;
}`,expected:'2 1',
  native:`#include <atomic>
#include <iostream>
#include <thread>

void run(bool useCAS) {
    std::atomic<int> left{1}, ready{0}, sold{0};
    auto window = [&] {
        int seen = left.load();
        ++ready; // 两个窗口先读完，再让它们竞争最后一张票
        while (ready.load() != 2) std::this_thread::yield();
        if (!useCAS) {
            if (seen > 0) { left.fetch_sub(1); ++sold; }
            return;
        }
        while (seen > 0) {
            if (left.compare_exchange_weak(seen, seen - 1)) {
                ++sold; // 只有成功提交的窗口计入销量
                return;
            }
            // 比较失败时 seen 已更新；再次检查余票是否大于零
        }
    };
    std::thread a(window), b(window);
    a.join();
    b.join();
    std::cout << (useCAS ? "CAS " : "SPLIT ") << sold.load()
              << " " << left.load() << '\\n';
}
int main() { run(false); run(true); }`,nativeExpected:'SPLIT 2 -1\nCAS 1 0',
  task:'输入初始票数 n（0 至 100）和四字符事件串。A、B 表示对应窗口读库存，a、b 表示该窗口尝试购买一次。每个字符出现一次且各自先读后买。重放两种策略：按读到的库存决定是否直接扣减；使用 CAS，失败时更新读数，有余票就重试到成功。输出前一种的销量、余票，再输出后一种的销量、余票。',
  tests:['1 ABab|2 -1 1 0','1 BAba|2 -1 1 0','1 AaBb|1 0 1 0','1 BbAa|1 0 1 0','0 ABba|0 0 0 0','2 ABab|2 0 2 0','7 BAab|2 5 2 5'],
  hint:'给两个窗口各存一个独立的读数。窗口提交后，直接扣减依赖旧读数；CAS 循环结束时的销量取决于当前库存。回放中每次提交执行到结束再处理下一事件。',
  solution:replayHeader+`
int main() {
    int n;
    std::string events;
    std::cin >> n >> events;
    int split = n, safe = n, seen[2]{};
    for (char e : events) {
        int id = (e == 'A' || e == 'a') ? 0 : 1;
        if (e == 'A' || e == 'B') seen[id] = split;
        else {
            if (seen[id] > 0) --split; // 分离操作依据旧快照
            if (safe > 0) --safe;     // 重放 CAS 重试后的条件提交
        }
    }
    std::cout << n - split << " " << split << " " << n - safe << " " << safe;
}`,trace:['1 ABab：A 和 B 都读到 1。a 成功后两种策略的库存均为 0。','b 按快照仍然扣减，库存为 −1；CAS 遇到 0 放弃。最终输出 2 -1 1 0。'],
  time:'O(1)，四个事件。',space:'O(1)，两个窗口的快照。'
},{
  title:'死锁 · 售票锁和账本锁先拿哪一把',topic:'循环等待与多锁获取',
  concept:'一笔售票要同时改库存 S 和账本 L。若 A 持有 S 等 L，而 B 持有 L 等 S，两个线程都等对方先释放，形成循环等待。反序获取使这种交错成为可能；若 A 已经完成交易再轮到 B，两者仍能完成。',
  reason:'约定所有路径都先拿 S 再拿 L，拿不到 S 的窗口手里没有 L，持有 S 的窗口就能继续。另一种写法是 C++17 的 std::scoped_lock guard(stock, ledger)：一次交给标准库协调两把锁，在离开作用域时释放。调用前不能已持有其中一把普通 mutex。',
  pitfall:'lock_guard 能在退出作用域时解锁，但线程若阻塞在第二次 lock，就无法走到作用域末尾。等待一把锁也不等于死锁，先检查持锁者能否继续。',
  guide:'浏览器把两条交易的锁顺序写成字符串。将 B 的 LS 改成 SL，比较两个窗口尝试获取第一把锁后的局面。本地实验的第一个数是反序交错中有几个窗口拿不到第二把锁，第二个数是改用 scoped_lock 后完成了几笔交易。',
  code:replayHeader+`
int main() {
    std::string a = "SL", b = "LS";
    // A 先取得第一把锁，B 随后尝试自己的第一把锁
    if (a[0] == b[0]) std::cout << "B WAITS"; // B 空手等待，A 可以继续
    else std::cout << "A HOLDS " << a[0] << " B HOLDS " << b[0];
}`,expected:'A HOLDS S B HOLDS L',
  native:`#include <atomic>
#include <iostream>
#include <mutex>
#include <thread>

int main() {
    std::mutex stock, ledger;
    std::atomic<int> holding{0}, tried{0}, blocked{0};
    auto probe = [&](std::mutex& first, std::mutex& second) {
        std::lock_guard<std::mutex> own(first);
        ++holding;
        while (holding.load() != 2) std::this_thread::yield();
        // 两人都持有第一把锁。非阻塞探测让实验能打印结果并退出。
        if (!second.try_lock()) ++blocked;
        else second.unlock();
        ++tried;
        while (tried.load() != 2) std::this_thread::yield();
    };
    std::thread a([&] { probe(stock, ledger); });
    std::thread b([&] { probe(ledger, stock); });
    a.join();
    b.join();
    int sales = 0;
    auto sell = [&](std::mutex& first, std::mutex& second) {
        std::scoped_lock guard(first, second); // 成组获取，避免相互抱锁等待
        ++sales;
    };
    std::thread c([&] { sell(stock, ledger); });
    std::thread d([&] { sell(ledger, stock); });
    c.join();
    d.join();
    std::cout << blocked.load() << " " << sales << '\\n';
}`,nativeExpected:'2 2',
  task:'输入窗口 A、B 的锁顺序（各为 SL 或 LS）及长度 1 至 100 的 AB 调度串。每个字符让该窗口尝试获取下一把锁；失败则持有原锁等待下次调度，取得第二把锁则立即完成并释放两锁，已完成窗口忽略调度。输出完成数以及状态：双方均完成为 DONE；双方均已尝试并正互等对方持有的锁为 DEADLOCK；其余为 PENDING。',
  tests:['SL LS ABAB|0 DEADLOCK','LS SL BABA|0 DEADLOCK','SL LS AABB|2 DONE','SL SL ABABBB|2 DONE','SL LS AB|0 PENDING','LS LS BA|0 PENDING','SL LS AA|1 PENDING','SL LS BBBBAA|2 DONE'],
  hint:'为两把锁记录持有者，为每个窗口记录已获得的锁数和是否正在等待。单方阻塞时，另一方仍可能取得第二把锁。',
  solution:replayHeader+`
int main() {
    std::string order[2], events;
    std::cin >> order[0] >> order[1] >> events;
    int step[2]{}, owner[2]{-1, -1}, finished = 0;
    bool waiting[2]{};
    for (char e : events) {
        int w = e - 'A';
        if (step[w] == 2) continue;
        int lock = order[w][step[w]] == 'S' ? 0 : 1;
        if (owner[lock] != -1) { waiting[w] = true; continue; }
        waiting[w] = false;
        owner[lock] = w;
        if (++step[w] == 2) {
            owner[0] = owner[1] = -1; // 一笔交易完成，一并释放
            waiting[1-w] = false;     // 对方若曾阻塞，下次调度可重试
            ++finished;
        }
    }
    bool cycle = waiting[0] && waiting[1];
    std::cout << finished << " " << (finished == 2 ? "DONE" : cycle ? "DEADLOCK" : "PENDING");
}`,trace:['SL LS ABAB：A 先拿 S，B 先拿 L。此时两人还没请求第二把锁。','第三步 A 等 L，第四步 B 等 S；两个等待首尾相接，无人能释放，输出 0 DEADLOCK。'],
  time:'O(m)，逐个处理 m 次调度。',space:'O(m)，保存调度串，锁状态占常数空间。'
});

const ticketQueueNative = `#include <condition_variable>
#include <iostream>
#include <mutex>
#include <queue>
#include <thread>

class TicketOrders {
    std::mutex gate;
    std::condition_variable changed;
    std::queue<int> orders;
    bool closed = false;
public:
    bool submit(int id) {
        {
            std::lock_guard<std::mutex> lock(gate);
            if (closed) return false; // 关闭与接单由同一把锁决定先后
            orders.push(id);
        }
        changed.notify_one(); // 唤醒一位等待者；订单保存在队列中
        return true;
    }
    bool take(int& id) {
        std::unique_lock<std::mutex> lock(gate);
        changed.wait(lock, [&] { return closed || !orders.empty(); });
        if (orders.empty()) return false; // 走到这里意味着已关闭且已排空
        id = orders.front();
        orders.pop(); // 在同一临界区领取，其他窗口无法重复领取
        return true;
    }
    void close() {
        { std::lock_guard<std::mutex> lock(gate); closed = true; }
        changed.notify_all(); // 所有等待者都需要重新判断是否退出
    }
};
`;
const queueReplayHeader = replayHeader + '#include <queue>\n';
lifetimeCourse.push({
  title:'订单队列 · 哪个窗口能取走队首',topic:'线程安全队列与多消费者',
  concept:'把订单编号按到达顺序放进 FIFO 队列。窗口 A、B 进入 take 时先拿同一把互斥锁。队列还开放却没有订单时，wait 释放锁并休眠；生产者就能拿锁入队、解锁并 notify_one。通知没有指定窗口，也没有替窗口预留这张订单。',
  reason:'窗口醒来后要重新获得锁并检查谓词。检查非空、读取 front 和 pop 必须在一次持锁期间完成。若另一个窗口先取走队首，醒来的窗口会发现队列又空了，继续等待。订单一旦离队，出票等耗时工作就可以在锁外进行。FIFO 约束领取顺序，两个窗口完成出票的顺序可以不同。',
  pitfall:'单独把 empty、front、pop 各自加锁仍会留下交错的间隙。生产者先入队、窗口后到时，即使通知早已过去，窗口也能直接看到订单。',
  guide:'网页按给定调度重放。试着交换 A、B，或让两张订单先到。展开本地实验可用两个真实线程各取一单；输出是两张订单的编号和，具体由哪个窗口领到哪张由调度决定。',
  native:ticketQueueNative+`
int main() {
    TicketOrders orders;
    int a = 0, b = 0;
    std::thread first([&] { orders.take(a); });
    std::thread second([&] { orders.take(b); });
    orders.submit(101);
    orders.submit(102);
    first.join();
    second.join(); // 两个窗口都已完成，再汇总各自结果
    std::cout << a + b << '\\n';
}`,nativeExpected:'203',
  code:queueReplayHeader+`
int main() {
    std::queue<int> orders;
    int id = 100;
    for (char step : std::string("APB")) {
        if (step == 'P') orders.push(++id); // 入队不会自动执行消费者
        else if (orders.empty()) std::cout << step << ":WAIT ";
        else {
            std::cout << step << ":" << orders.front() << " ";
            orders.pop(); // 模拟一次完整的持锁领取
        }
    }
}`, expected:'A:WAIT B:101',
  task:'输入长度 1 至 100 的 PAB 调度串。P 依次放入编号从 101 起的订单。A、B 表示该窗口获得锁并检查一次（也可表示醒来后的检查）。有单时取队首，否则记一次等待。依次输出 A 所取编号之和、B 所取编号之和、空等总次数和剩余订单数。',
  tests:['APB|0 101 1 0','PPBA|102 101 0 0','PABA|101 0 2 0','ABP|0 0 2 1','PPP|0 0 0 3','PBPAPB|102 204 0 0'],
  hint:'P 只入队。每次遇到 A 或 B，依据当时的队首决定输出归属，同一订单只出队一次。',
  solution:queueReplayHeader+`
int main() {
    std::string events;
    std::cin >> events;
    std::queue<int> orders;
    int next = 101, sum[2]{}, waits = 0;
    for (char event : events) {
        if (event == 'P') orders.push(next++);
        else if (orders.empty()) ++waits;
        else {
            sum[event - 'A'] += orders.front(); // 按窗口登记订单号
            orders.pop();
        }
    }
    std::cout << sum[0] << " " << sum[1] << " " << waits << " " << orders.size();
}`,trace:['APB：A 先检查空队列，等待一次。','P 将 101 入队；B 获锁取走 101。最终 A 合计 0，B 合计 101，队列为空。'],
  time:'O(m)，逐次重放 m 个事件。',space:'O(m)，保存事件和待领订单。'
},{
  title:'订单队列 · 停止接单后排空退出',topic:'关闭队列与消费者退出',
  concept:'同一个队列增加关闭协议。close 在锁内把 closed 设为真，随后 notify_all。之后 submit 拒绝新订单。窗口等待的谓词是 closed || !orders.empty()：关闭后窗口都可以通过等待点，但只要队列还有订单，就要继续领取。',
  reason:'持锁检查时有三种情况：有单就取；无单且开放就等；无单且关闭才退出。close 与 submit 共用互斥锁，先成功入队的订单一定保留。最后一张订单被取走时，窗口也许还在锁外出票，主线程要 join 所有窗口后才能结算并销毁队列。',
  pitfall:'若一看到 closed 就退出，会遗留余单。若关闭只 notify_one，其他睡眠中的窗口可能一直等下去。避免先 join 再 close，否则主线程可能等着永远收不到退出信号的窗口。',
  guide:'网页演示关闭时队列还有一单，试试把关闭移到第一步。本地实验先接三单，再启动窗口并关闭队列。窗口可能先处理一些订单，也可能在关闭后才开始取单；核验结果应相同。输出依次为迟到订单是否被接收、处理数和所有处理完的订单编号。',
  native:ticketQueueNative+`
#include <algorithm>
#include <vector>
int main() {
    TicketOrders orders;
    for (int id : {101, 102, 103}) orders.submit(id);
    std::vector<int> a, b;
    auto work = [&](std::vector<int>& receipts) {
        int id;
        while (orders.take(id)) receipts.push_back(id); // 取单返回后已解锁
    };
    std::thread first([&] { work(a); });
    std::thread second([&] { work(b); });
    orders.close(); // 通知所有窗口；窗口和主线程的运行先后由调度决定
    bool accepted = orders.submit(104); // 关闭后拒绝，不能混入已接订单
    first.join();
    second.join();
    a.insert(a.end(), b.begin(), b.end());
    std::sort(a.begin(), a.end()); // 排序核验每单恰好一次，不依赖窗口快慢
    std::cout << accepted << " " << a.size();
    for (int id : a) std::cout << " " << id;
    std::cout << '\\n';
}`,nativeExpected:'0 3 101 102 103',
  code:queueReplayHeader+`
int main() {
    std::queue<int> q;
    bool closed = false, exited[2]{};
    int next = 101;
    for (char e : std::string("PCPAB")) {
        if (e == 'C') closed = true; // 停收，保留余单
        else if (e == 'P') {
            if (closed) std::cout << "REJECT ";
            else q.push(next++);
        } else if (!exited[e - 'A']) {
            if (!q.empty()) { q.pop(); std::cout << "TAKE "; }
            else if (closed) { exited[e - 'A'] = true; std::cout << "EXIT "; }
            else std::cout << "WAIT ";
        }
    }
}`,expected:'REJECT TAKE EXIT',
  task:'输入长度 1 至 100 的 PCAB 事件串。P 提交一单；C 永久停止接单，可重复。A、B 表示对应窗口获锁检查一次：有单即取，空且开放就等待，空且关闭就退出。已退出窗口忽略后续调度。输出已取、拒绝、剩余订单数和退出窗口数。只统计事件串实际执行到的状态。',
  tests:['PCPAB|1 1 0 1','CPPAB|0 2 0 2','PPCABAB|2 0 0 2','ABCP|0 1 0 0','PPPCBA|2 0 1 0','CCAAAB|0 0 0 2','PAB|1 0 0 0','PPC|0 0 2 0'],
  hint:'关闭后优先检查库存。一个窗口取走最后一单，要等它下一次检查空队列时才记作退出。',
  solution:replayHeader+`
int main() {
    std::string events;
    std::cin >> events;
    bool closed = false, exited[2]{};
    int pending = 0, taken = 0, rejected = 0;
    for (char e : events) {
        if (e == 'C') closed = true;
        else if (e == 'P') {
            if (closed) ++rejected;
            else ++pending;
        } else {
            int w = e - 'A';
            if (exited[w]) continue;
            if (pending > 0) { --pending; ++taken; } // 先处理已接受的订单
            else if (closed) exited[w] = true;
        }
    }
    std::cout << taken << " " << rejected << " " << pending << " " << exited[0] + exited[1];
}`,trace:['PCPAB：第一单入队，C 停收，第二次 P 被拒。','A 领取最后一单。B 看到关闭且队列为空，退出；A 暂未再次检查。输出 1 1 0 1。'],
  time:'O(m)，每个调度事件处理一次。',space:'O(m)，存储输入；状态计数占常数空间。'
});

const boundedTicketNative = `#include <condition_variable>
#include <iostream>
#include <mutex>
#include <queue>
#include <thread>

class TicketOrders {
    static constexpr int capacity = 2;
    std::queue<int> orders;
    std::mutex gate;
    std::condition_variable space, data;
    bool closed = false;
    // 实验用观察点，让主线程确认两个接单者都已走到等待处
    std::condition_variable observed;
    int waiting = 0;
public:
    void awaitBoth() {
        std::unique_lock<std::mutex> lock(gate);
        observed.wait(lock, [&] { return waiting == 2; });
    }
    bool submit(int id) {
        std::unique_lock<std::mutex> lock(gate);
        if (!closed && orders.size() == capacity) {
            ++waiting;
            observed.notify_one();
            space.wait(lock, [&] { return closed || orders.size() < capacity; });
            --waiting;
        }
        if (closed) return false; // 即使已有空位，停收后也要拒绝
        orders.push(id);
        lock.unlock();
        data.notify_one(); // 有订单，通知一个窗口
        return true;
    }
    bool take(int& id) {
        std::unique_lock<std::mutex> lock(gate);
        data.wait(lock, [&] { return closed || !orders.empty(); });
        if (orders.empty()) return false; // 已停收且无余单
        id = orders.front();
        orders.pop();
        lock.unlock();
        space.notify_one(); // 每腾出一格，通知一个接单者
        return true;
    }
    void close() {
        { std::lock_guard<std::mutex> lock(gate); closed = true; }
        space.notify_all(); // 让等待空位的线程返回失败
        data.notify_all();  // 让窗口取余单或退出
    }
};

int main() {
    TicketOrders q;
    q.submit(101);
    q.submit(102);
    bool p = false, r = false;
    std::thread first([&] { p = q.submit(103); });
    std::thread second([&] { r = q.submit(104); });
    q.awaitBoth(); // 两张新单均在等空位，无须猜测 sleep 时长
`;
const boundedWindow = `    int count = 0, sum = 0;
    std::thread window([&] {
        int id;
        while (q.take(id)) { ++count; sum += id; } // 锁外处理
    });
`;
const boundedReport = `    window.join();
    std::cout << p + r << " " << count << " " << sum << '\\n';
}`;
lifetimeCourse.push({
  title:'有界订单队列 · 两个接单者争一个空位',topic:'有界队列与生产者等待',
  concept:'上一课只让售票窗口等订单。现在待领区只有两格，接单线程 P、Q 也可能等待。容量只计算队列里的订单，窗口一取走队首就腾出一格，出票可以在锁外继续。满时让上游暂停提交，这种机制叫背压。',
  reason:'用一把互斥锁保护队列和关闭标志。窗口在 data 上等有单，接单者在 space 上等空位。wait 等待时释放锁，窗口才有机会执行 pop。每次取单后调用 space.notify_one()。被唤醒的接单者要重新拿锁，确认仍开放且有空位，再把原订单放进队尾。',
  pitfall:'notify_one 不保证先等先醒。动画给出一次具体调度，Q 可以先于 P 入队。FIFO 约束已入队的顺序，等待提交的 103 还没排进队列。',
  guide:'网页用 T 表示窗口取走一单，P、Q 表示接单者获得锁并检查。交换最后两个字母，观察谁抢到空位。本地实验用两个线程分别提交 103 和 104，输出成功追加数、处理数、订单编号和。观察点只用于复现实验。',
  native:boundedTicketNative+boundedWindow+`    first.join();
    second.join(); // 窗口正在消费，生产者都能等到空位
    q.close();     // 所有生产者提交完，窗口处理剩余订单
`+boundedReport,nativeExpected:'2 4 410',
  code:replayHeader+`
int main() {
    int used = 2;
    for (char e : std::string("PQTQP")) {
        if (e == 'T') { if (used) --used; }
        else if (used == 2) std::cout << e << ":WAIT ";
        else { ++used; std::cout << e << ":IN "; } // 获锁后仍有空位
    }
}`,expected:'P:WAIT Q:WAIT Q:IN P:WAIT',
  task:'输入容量 k（1 至 20）和长度 1 至 100 的 PQT 串。初始队列已满。T 在非空时取一单；P、Q 表示对应接单者持锁检查，满则继续等原订单，有空位则放一单并结束本次提交。成功后的下一次检查代表新单。输出 P、Q 各自成功数、遇满次数之和及最终队长。',
  tests:['2 PQTQP|0 1 3 2','1 TTPQ|1 0 1 1','2 TTQP|1 1 0 2','3 PQQ|0 0 3 3','1 TPTP|2 0 0 1','3 TTTT|0 0 0 0','2 PQTPQ|1 0 3 2'],
  hint:'每个字母只处理一次。T 放出空位，实际入队要等下一次 P 或 Q 获锁检查。',
  solution:replayHeader+`
int main() {
    int capacity;
    std::string events;
    std::cin >> capacity >> events;
    int used = capacity, p = 0, q = 0, waits = 0;
    for (char e : events) {
        if (e == 'T') {
            if (used > 0) --used; // 取单立即释放容量
        } else if (used == capacity) ++waits;
        else {
            ++used;
            if (e == 'P') ++p; else ++q;
        }
    }
    std::cout << p << " " << q << " " << waits << " " << used;
}`, trace:['2 PQTQP：P、Q 各遇满一次，T 把队长从 2 降为 1。','Q 获锁后补满，P 再检查仍满。输出 0 1 3 2。'],
  time:'O(m)，逐个重放 m 次检查。',space:'O(m)，存储事件串，计数只用常数空间。'
},{
  title:'有界订单队列 · 停收时唤醒两端',topic:'双向唤醒与排空退出',
  concept:'队列满时 P 和 Q 都在等空位。若此时停收，它们即使醒来也不能再入队。close 持锁设置 closed，解锁后分别向 space 和 data 广播，让等待空位和等待订单的线程都重新检查条件。',
  reason:'接单者等 closed || size < capacity，醒来先检查 closed。售票窗口等 closed || !empty，醒来先看还有没有单。这样 103、104 会被拒绝，已经入队的 101、102 仍按顺序取走。窗口处理完手上的订单，再次发现已关闭且空才退出。',
  pitfall:'只通知窗口会漏掉等待空位的线程。立即停收时先 close，再 join；若先等接单者退出而队列一直满，主线程可能一直阻塞。最后等所有窗口结束，才可销毁队列。',
  guide:'本地实验沿用前一课的初始状态，确认两位接单者都阻塞后先停收，再启动窗口。对照成功追加数、处理数和编号和。网页里把 C 移到第一次 T 之后，试试停收前补进一单。',
  native:boundedTicketNative+`    q.close(); // 满队列上停收，两个接单者都应被唤醒
    first.join();
    second.join(); // 此时没有窗口释放空位，仍应顺利返回
`+boundedWindow+boundedReport,nativeExpected:'0 2 203',
  code:replayHeader+`
int main() {
    int used = 2, pending = 2; // 两张已接单，两位接单者各等一张
    bool closed = false;
    for (char e : std::string("CTTT")) {
        if (e == 'C') {
            closed = true;
            std::cout << "REJECT " << pending << " ";
            pending = 0;
        } else if (used > 0) {
            --used;
            std::cout << "TAKE ";
            if (!closed && pending) { --pending; ++used; } // 假设立即补位
        } else if (closed) { std::cout << "EXIT"; break; }
    }
}`,expected:'REJECT 2 TAKE TAKE EXIT',
  task:'输入容量 k（1 至 20）、初始等待接单者数 w（0 至 20）和长度 1 至 100、恰含一个 C 的 CT 串。初始队列满，每位等待者仅提交一单。T 表示一个窗口检查，非空取一单；若仍开放且有人等待，假设一位接单者立即补位。C 停收并拒绝全部等待提交。窗口在 T 发现已关闭且空时退出，忽略后续事件。输出补位数、拒绝数、已取数、余单数、退出标记（1 或 0）。',
  tests:['2 2 CTTT|0 2 2 0 1','2 2 TCTT|1 1 3 0 0','1 2 TTCTT|2 0 3 0 1','2 0 C|0 0 0 2 0','3 2 CT|0 2 1 2 0','1 0 TTCTTT|0 0 1 0 1','2 3 TC|1 2 1 2 0'],
  hint:'C 只清除尚未入队的请求。最后一次取单和下一次发现队列已空是两个事件。',
  solution:replayHeader+`
int main() {
    int used, waiting;
    std::string events;
    std::cin >> used >> waiting >> events;
    int added = 0, rejected = 0, taken = 0;
    bool closed = false, exited = false;
    for (char e : events) {
        if (e == 'C') {
            closed = true;
            rejected = waiting; // 已接的 used 张继续保留
            waiting = 0;
        } else if (used > 0) {
            --used;
            ++taken;
            if (!closed && waiting > 0) {
                --waiting;
                ++used;
                ++added;
            }
        } else if (closed) {
            exited = true;
            break;
        }
    }
    std::cout << added << " " << rejected << " " << taken << " "
              << used << " " << exited;
}`,trace:['2 2 CTTT：停收拒绝两张未入队的订单，队长仍为 2。','前两个 T 依次取走 101 和 102，第三个 T 看到关闭且空，输出 0 2 2 0 1。'],
  time:'O(m)，每个事件至多处理一次。',space:'O(m)，保存调度串，状态占常数空间。'
});

const timedTicketNative = `#include <chrono>
#include <condition_variable>
#include <iostream>
#include <mutex>
#include <queue>
#include <string>
#include <thread>
using namespace std::chrono_literals;
using Clock = std::chrono::steady_clock;

class TicketOrders {
    std::mutex gate;
    std::condition_variable space, data;
    std::queue<int> orders;
    bool closed = false;
public:
    // 容量为 2。接单者给这一次等待分配相对时长。
    const char* submit(int id, std::chrono::milliseconds budget) {
        std::unique_lock<std::mutex> lock(gate);
        bool ready = space.wait_for(lock, budget, [&] {
            return closed || orders.size() < 2;
        });
        if (!ready) return "TIMEOUT"; // 最后一次检查仍然满且开放
        if (closed) return "CLOSED"; // 停收优先，不能再入队
        orders.push(id);
        lock.unlock();
        data.notify_one();
        return "OK";
    }
    // 窗口传入绝对截止点，多次调用可共用同一个截止点。
    const char* take(int& id, Clock::time_point deadline) {
        std::unique_lock<std::mutex> lock(gate);
        bool ready = data.wait_until(lock, deadline, [&] {
            return closed || !orders.empty();
        });
        if (!ready) return "TIMEOUT";
        if (orders.empty()) return "CLOSED"; // 关闭后优先取走余单
        id = orders.front();
        orders.pop();
        lock.unlock();
        space.notify_one();
        return "OK";
    }
    void close() {
        { std::lock_guard<std::mutex> lock(gate); closed = true; }
        space.notify_all();
        data.notify_all(); // 两端都可以结束等待
    }
};
`;
lifetimeCourse.push({
  title:'限时接单 · wait_for 和 wait_until 怎么选',topic:'超时等待 · 相对时长与绝对截止点',
  concept:'队列容量为 2。接单者 P 从第 0 毫秒开始，用 wait_for(lock, 50ms, pred) 等空位。Q 在第 20 毫秒加入，调用 wait_until(lock, deadline, pred)，沿用第 50 毫秒的截止点，只剩 30 毫秒。若 Q 改用一次新的 50ms 相对等待，它的截止点就到了第 70 毫秒。',
  reason:'带谓词的 wait_for 在一次调用内使用同一个截止点。虚假唤醒或空位被抢后，它会重新检查条件，继续用剩余时间等待。若自己在循环里一次次调用完整时长的 wait_for，就会反复追加预算。跨步骤共用总预算时，用 steady_clock 计算一次 deadline，再传给 wait_until。',
  pitfall:'带谓词的两个接口返回的是最后一次持锁检查的结果。false 表示到期时条件仍为假；true 还要区分关闭和资源可用。重获锁可能延迟返回，截止点无法保证线程恰好在那一刻运行。普通 mutex 的初次加锁也可能花时间。',
  guide:'网页用毫秒模拟一次无效唤醒，把 20 改成 40，看看错误重启的等待会延长多少。本地用一满一空两个独立队列，让接单线程和窗口分别超时，再腾出空位用零等待重试。输出依次是满队提交、空队取单、重试结果和取出的订单号。',
  native:timedTicketNative+`
int main() {
    TicketOrders full, empty;
    full.submit(101, 0ms);
    full.submit(102, 0ms);
    const char *producer, *buyer;
    std::thread p([&] { producer = full.submit(103, 30ms); });
    std::thread a([&] {
        int id;
        auto deadline = Clock::now() + 30ms;
        buyer = empty.take(id, deadline);
    });
    p.join();
    a.join();
    int first = 0;
    full.take(first, Clock::now()); // 即使没有等待预算，也会先检查谓词
    std::cout << producer << " " << buyer << " "
              << full.submit(103, 0ms) << " " << first << '\\n';
}`,nativeExpected:'TIMEOUT TIMEOUT OK 101',
  code:replayHeader+`
int main() {
    int budget = 50, wake = 20;
    int deadline = budget; // 从第 0 毫秒开始，谓词始终为假
    std::cout << deadline - wake << " " // 剩余预算
              << deadline << " "         // 固定截止点
              << wake + budget;          // 错误示范：醒来后重新等完整时长
}`,expected:'30 50 70',
  task:'输入三个整数 d w t（1≤d≤1000，0≤w<d，w<t≤3000）。满队列从 0 开始等，w 时无效唤醒，t 时出现可用空位。分别求带谓词单次 wait_for(d)、wait_until(d)、在 w 重新调用完整 wait_for(d) 的结果。每项输出 OK 或 TIMEOUT，空格分隔。按理想调度，恰在截止点出现的空位先于最终检查生效。',
  tests:['50 20 60|TIMEOUT TIMEOUT OK','50 20 50|OK OK OK','50 20 70|TIMEOUT TIMEOUT OK','50 20 71|TIMEOUT TIMEOUT TIMEOUT','10 0 11|TIMEOUT TIMEOUT TIMEOUT','100 30 31|OK OK OK','1 0 1|OK OK OK'],
  hint:'前两次实验各自只有一个截止点 d。第三次实验额外开始一轮相对等待，截止点变成 w+d。',
  solution:replayHeader+`
int main() {
    int d, w, t;
    std::cin >> d >> w >> t;
    auto outcome = [t](int deadline) {
        return t <= deadline ? "OK" : "TIMEOUT"; // 题设先更新队列再检查
    };
    std::cout << outcome(d) << " " << outcome(d) << " " << outcome(w + d);
}`,trace:['50 20 60：第 20 毫秒醒来仍满，原等待还剩 30 毫秒。','第 50 毫秒前两组超时。重启的等待延至 70，能在 60 时提交。'],time:'O(1)，比较三个截止点。',space:'O(1)，只保存时间与结果。'
},{
  title:'限时取单 · 超时、唤醒与停收',topic:'超时队列与安全退出',
  concept:'空队列上窗口 A 等到第 30 毫秒，B 等到第 60 毫秒。即使 A 先收到通知，订单也可能被另一个窗口取走。A 重新获得锁时要检查 closed || !orders.empty()。若仍开放且为空，就等到原截止点；到期仍不满足才返回 TIMEOUT。',
  reason:'TIMEOUT 结束这一次请求，队列仍可使用。close 持锁置位后同时广播给接单者和窗口。接单者看到 closed 就拒绝新单；窗口看到余单先取，关闭且空才返回 CLOSED。主线程先关闭、再 join，等待正在出票的窗口完成。',
  pitfall:'等待返回 true 也可能只是因为关闭。超时后要由调用者决定重试还是放弃。不要反复拿过期的截止点轮询空队列；开始一轮新等待时再分配预算。',
  guide:'动画先观察空队列，再切换到队满停收。网页可修改检查顺序。本地同时关闭一个满队列和一个空队列，输出接单者与空窗口的结果，随后打印满队列余单和最终退出状态。',
  native:timedTicketNative+`
int main() {
    TicketOrders full, empty;
    full.submit(101, 0ms);
    full.submit(102, 0ms);
    const char *producer, *buyer;
    std::thread p([&] { producer = full.submit(103, 1min); });
    std::thread b([&] {
        int id;
        buyer = empty.take(id, Clock::now() + 1min);
    });
    // 关闭可能先于线程进入等待。谓词同样能观察到关闭状态。
    full.close();
    empty.close();
    p.join();
    b.join();
    std::cout << producer << " " << buyer;
    int id;
    for (;;) {
        auto result = full.take(id, Clock::now()); // 已关闭，无须再等
        if (std::string(result) != "OK") {
            std::cout << " " << result << '\\n';
            break;
        }
        std::cout << " " << id; // 在锁外处理余单
    }
}`,nativeExpected:'CLOSED CLOSED 101 102 CLOSED',
  code:replayHeader+`
int main() {
    int used = 1;
    bool closed = false;
    // T 在截止点取单，C 表示停收；已有订单始终优先处理。
    for (char e : std::string("TTCT")) {
        if (e == 'C') closed = true;
        else if (used) { --used; std::cout << "TAKE "; }
        else std::cout << (closed ? "CLOSED " : "TIMEOUT ");
    }
}`,expected:'TAKE TIMEOUT CLOSED',
  task:'容量为 2，输入初始单数 n（0 至 2）和长度 1 至 100 的事件串。C 停收；P、T 分别表示一次提交或取单请求在截止点持锁做最终检查。每次请求独立。P 遇停收则拒绝，否则有空位就入队；T 有余单就取，否则停收时返回 CLOSED。开放时条件不满足记为超时。依次输出提交超时数、取单超时数、两端 CLOSED 总次数、成功取单数和余单数。',
  tests:['2 PCTTT|1 0 1 2 0','0 TTCP|0 2 1 0 0','2 CPTTT|0 0 2 2 0','0 PTPPT|0 0 0 2 1','1 CTPT|0 0 2 1 0','2 PTPT|1 0 0 2 1','0 CTP|0 0 2 0 0'],
  hint:'先分清接单和取单。接单优先检查关闭，取单优先检查库存。只有开放且无资源时才统计超时。',
  solution:replayHeader+`
int main() {
    int used;
    std::string events;
    std::cin >> used >> events;
    int full = 0, empty = 0, stopped = 0, taken = 0;
    bool closed = false;
    for (char e : events) {
        if (e == 'C') closed = true;
        else if (e == 'P') {
            if (closed) ++stopped;
            else if (used == 2) ++full;
            else ++used;
        } else if (used > 0) {
            --used; // 停收后仍处理余单
            ++taken;
        } else if (closed) ++stopped;
        else ++empty;
    }
    std::cout << full << " " << empty << " " << stopped << " "
              << taken << " " << used;
}`,trace:['2 PCTTT：P 到期时仍满，提交超时一次。C 停收，保留两单。','前两个 T 各取一单，第三个 T 看到关闭且空，输出 1 0 1 2 0。'],
  time:'O(m)，逐个处理 m 次事件。',space:'O(m)，保存事件串，计数器使用常数空间。'
});

for(const item of lifetimeCourse){
  problems.push([item.title,item.task,...item.tests]);
  lessons.push([item.concept,item.trace.join(' ')]);
  demos.push({...item});
  solutions.push({method:item.hint,code:item.solution,trace:item.trace,time:item.time || 'O(1)，构造和释放操作次数有固定上限。',space:item.space || 'O(1)，同时存活的对象数有固定上限。'});
}

// Group the existing permanent IDs without changing module order or saved progress.
const ticketSections = [
  {title:'对象与所有权', first:117},
  {title:'vector 与引用失效', first:123},
  {title:'多线程与同步', first:126},
  {title:'多线程与订单队列', first:131}
];
function ticketSection(id) {
  if (!lifetimeCourse[id-lifetimeStart]) return;
  return ticketSections.findLast(section=>id>=section.first);
}
