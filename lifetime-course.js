// Append permanent lesson IDs 117–119 after the engineering collection.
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
  }
];
for(const item of lifetimeCourse){
  problems.push([item.title,item.task,...item.tests]);
  lessons.push([item.concept,item.trace.join(' ')]);
  demos.push({...item});
  solutions.push({method:item.hint,code:item.solution,trace:item.trace,time:'O(1)，构造和释放操作次数有固定上限。',space:'O(1)，同时存活的对象数有固定上限。'});
}
