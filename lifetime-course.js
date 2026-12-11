// Append permanent lesson IDs 117–125 after the engineering collection.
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

for(const item of lifetimeCourse){
  problems.push([item.title,item.task,...item.tests]);
  lessons.push([item.concept,item.trace.join(' ')]);
  demos.push({...item});
  solutions.push({method:item.hint,code:item.solution,trace:item.trace,time:item.time || 'O(1)，构造和释放操作次数有固定上限。',space:item.space || 'O(1)，同时存活的对象数有固定上限。'});
}
