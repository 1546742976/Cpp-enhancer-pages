// Additional lessons reuse the editor, film, quiz and judging contracts.
// For each example describe the general cost as well as its small test input.
function practice(id,name,refs,concept,bad,good,headers,defs,body,task,cases,trace,time,space,...questions){
  chapter(id-137,name,[],refs,concept,bad,good,headers,defs,body,task,cases,trace,...questions);
  const c=chapters.at(-1);
  chapterOf.set(id,c);
  if(typeof solutions!=='undefined')Object.assign(solutions[id],{time,space});
}
practice(169,'从循环次数估算复杂度','Per.1 ES.71',
'只遍历 n 项一次是 O(n)。如果每一轮都扫描 n 项，轮次随每次翻倍增长到约 log₂ n，总工作量是 O(n log n)。先在纸上列出步长，再相加。小规模时可以直接枚举，避免凭循环层数猜复杂度。',
'for(int k=0;k<x;k*=2) {}','for(int k=1;k<x;k*=2) {}','','',
`int visits=0;
for(int k=1;k<x;k*=2){
    // 每轮枚举全部 x 个位置
    for(int i=0;i<x;++i) ++visits;
}
std::cout << visits;`,
'步长从 1 开始，每轮翻倍，严格小于 x 时扫描全部 x 个元素。求总访问次数。','4|8;1|0;0|0;5|15;9|36',
'依次列出小于 4 的步长|1 2|两轮各访问 4 次','O(n log n)，轮数由翻倍次数决定。','O(1)，只保存计数器。',
'从 1 翻倍到不小于 8 需要几轮？|3|4|8|依次经过 1、2、4 后停在 8。','内层每轮扫描 n 项，外层约 log₂ n 轮，总成本？|O(n log n)|O(n²)|O(log n)|总次数是各轮工作量之和。','只将 n 项从头扫描一次，复杂度多少？|O(n)|O(1)|O(n²)|每项只访问一次。');
practice(170,'用递归模拟倒计时','F.2 F.20',
'倒计时可以用循环，也可以用函数调用保存尚未完成的计算。先写零时的返回值，再保证递归参数严格减小。返回阶段把每层贡献累加。深度不受控时优先迭代，避免耗尽调用栈。',
'return n+sum(n);','return n==0 ? 0 : n+sum(n-1);','',
`int sum(int n){
    if(n==0) return 0; // 终止条件
    return n+sum(n-1);
}`,'std::cout << sum(x);','从 x 倒数到 0，输出经过的整数之和。','3|6;0|0;1|1;5|15','依次调用直到零|3 2 1 0|返回时依次得到 1、3、6','O(n)，每次减少 1。','O(n)，最深 n+1 层调用。',
'递归调用前先检查什么？|终止条件|文件大小|指针地址|基例必须能直接返回。','sum(3) 同时最多几层调用（含零）？|4|3|1|参数依次是 3、2、1、0。','参数始终不变会怎样？|无法靠递减到达基例|自动退出|只调用一次|必须证明每步都更接近结束。');
practice(171,'用 string 和范围 for 遍历文本','SL.str.1 ES.71',
'用 string 保存一行文字，长度由对象管理。范围 for 每轮取得一个 char，先判断字符再计数。需要读入空格时选 getline。这里仅处理 ASCII 字符，UTF-8 的字节数与汉字数不同。',
'for(int i=0;i<=s.size();++i)','for(char ch:s)','string','',
`std::string s="2026";
char target=char('0'+x);
int count=0;
for(char ch:s) if(ch==target) ++count;
std::cout << count;`,'统计数字 x 在文本 2026 中出现的次数。','2|2;0|1;6|1;3|0','将整数转成目标字符并扫描前两位|1|后两位还出现一次','O(n)，检查每个字符。','O(1) 额外空间。',
'带空格的一整行怎么读？|getline|只读一个 char|只用 cin >> s|流提取遇到空白会结束一个单词。','字符 2 的写法？|单引号包住 2|整数 2|字符串 22|数字与它的字符编码不同。','四字节的 UTF-8 文本必定有四个字符吗？|不一定|必定|一定只有一个|size 统计 char 单元。');
practice(172,'用 pair 和 tuple 自定义排序','C.160 SL.1',
'pair 保存两项，tuple 可组合更多类型。先用主键排序，主键相等再比较次键。用 std::tie 构造引用元组可免去复制。比较器对完全相同的对象必须返回 false。要求等价项保持输入顺序时选 stable_sort。',
'return a.first<=b.first;','return std::tie(a.first,a.second)<std::tie(b.first,b.second);','algorithm tuple utility vector',
`using Row=std::pair<int,int>;
bool before(const Row& a,const Row& b){
    return std::tie(a.first,a.second)<std::tie(b.first,b.second);
}`,
`std::vector<Row> rows={{x,2},{4,1}};
std::sort(rows.begin(),rows.end(),before);
std::cout << rows.front().second;`,'记录 (耗时,编号) 为 (x,2) 和 (4,1)，耗时升序，相同则编号升序。输出第一名编号。','4|1;1|2;9|1','先比较两个耗时|4 4|耗时相同，编号小的先出现','O(n log n) 次比较。','比较键占 O(1)，排序栈由实现决定。',
'默认 pair 先比较哪项？|first|second|地址|首项等价时才会比较次项。','比较器能使用小于等于吗？|不能|总能|仅同值时用|自身不能严格排在自身前面。','需要保留同分者的到达顺序，选什么？|stable_sort|reverse|nth_element|稳定排序保持等价元素相对次序。');
practice(173,'array、deque、list 与迭代器','SL.con.1 SL.con.3',
'固定长度用 array，可变连续存储用 vector，两端频繁增删可选 deque。list 适合已知位置的插入删除，不能直接按下标访问。迭代器区间左闭右开，end 代表尾后位置。优先根据实际访问方式选择容器。',
'std::list<int> a; a[0];','if(!a.empty()) use(a.front());','array deque list','',
`std::array<int,2> seed{x,3};
std::deque<int> q(seed.begin(),seed.end());
q.push_front(1);
std::list<int> log(q.begin(),q.end());
log.erase(log.begin()); // 删除刚加的 1
std::cout << log.front();`,'从 [x,3] 出发，在队首加 1，再复制到链表，删除首项。输出剩余首项。','5|5;0|0;9|9','双端队列头部加入 1|1 5 3|删除链表首项，露出原值','O(n)，复制序列。','O(n)，队列和链表存放元素。',
'固定大小的连续容器？|array|list|map|array 长度是类型的一部分。','list 可以用下标随机读第 k 项吗？|不能|能|仅偶数下标|需要沿迭代器移动。','end() 表示什么？|最后元素之后|最后元素|第一个元素|尾后位置不能解引用。');
practice(174,'哈希计数与有序集合','SL.1 Con.1',
'需要有序输出时用 map 或 set；只想快速检查键是否存在，可选 unordered_map 或 unordered_set。哈希表先定位桶，再用相等判断区分冲突的键。平均查找常数时间，所有键碰撞时会退化。只读查询用 find，避免下标插入缺失键。',
'if(freq[x]) {} // 查询也可能插入','if(freq.find(x)!=freq.end()) {}','set unordered_map unordered_set','',
`std::unordered_map<int,int> freq;
std::unordered_set<int> seen;
for(int n:{x,2,x}){ ++freq[n]; seen.insert(n); }
std::set<int> ordered(seen.begin(),seen.end());
std::cout << freq[*ordered.begin()];`,'对 x、2、x 去重，输出最小的键在原序列中的频次。','3|1;2|3;1|2;0|2','哈希计数并整理不同的键|2 3|最小键 2 只出现一次','平均 O(n + k log k)，k 是不同键数，碰撞严重时可达 O(n²)。','O(k)，保存不同键。',
'哈希值相同一定是同一个键吗？|否|是|仅整数是|冲突时仍需比较键。','哪个集合默认按键递增遍历？|set|unordered_set|deque|无序容器不承诺键序。','只读检查缺失键用什么？|find|下标赋值|erase|find 不会插入默认值。');
practice(175,'sort、find、count 与 copy','SL.1 ES.1',
'先把原数据复制到有空间的目标区间，再排序。find 返回首个匹配位置，找不到返回 end；count 扫描整个区间。仅查一次无需先排序，反复查询有序数组可考虑二分。',
'std::vector<int> b; std::copy(a.begin(),a.end(),b.begin());','std::vector<int> b(a.size()); std::copy(a.begin(),a.end(),b.begin());','algorithm vector','',
`std::vector<int> a{3,x,1,3},b(a.size());
std::copy(a.begin(),a.end(),b.begin());
std::sort(b.begin(),b.end());
auto pos=std::find(b.begin(),b.end(),x);
std::cout << std::count(pos,b.end(),x);`,'复制并排序 [3,x,1,3]，从首次出现的 x 开始统计它的次数。','3|3;1|2;8|1','复制后升序排列|1 3 3 3|从首个 3 统计到尾后','O(n log n)，排序占主导。','O(n)，保存副本。',
'find 失败返回？|end|首项|数字零|先比较尾后迭代器再读取。','只 reserve 就能向 begin 复制非空序列吗？|不能|能|只对 int 能|reserve 没有构造元素。','无序数组只查一次优先用？|find|先排序再查|先构建整棵树|一次扫描无需额外预处理。');
practice(176,'transform、accumulate 与前缀和','ES.1 F.8',
'transform 逐项产生新值。accumulate 从给定初值向右累加，初值类型决定累加器类型。若需多次区间查询，用 partial_sum 保存中间前缀，之后可用两个前缀之差求和。',
'std::accumulate(a.begin(),a.end(),0); // 小数被截断','std::accumulate(a.begin(),a.end(),0.0);','algorithm numeric vector','',
`std::vector<int> a{x,1,2};
std::transform(a.begin(),a.end(),a.begin(),[](int n){return n*2;});
std::cout << std::accumulate(a.begin(),a.end(),0);`,'把 [x,1,2] 每项翻倍再求和。','2|10;0|6;9|24','逐项翻倍|4 2 4|从 0 开始相加','O(n)，两次线性扫描。','O(1) 额外空间，原地变换。',
'变换每个元素用什么？|transform|find|count|每个输入对应一个输出。','小数求和应选择哪个初值？|0.0|0|false|初值决定累加器的类型。','频繁查询静态区间和先建立什么？|前缀和|逆序副本|最小堆|一次预处理后可做常数次减法。');
practice(177,'remove-erase 与逻辑末尾','ES.65 SL.con.2',
'remove 把保留元素向前移动并返回新的逻辑末尾，容器大小尚未改变。接着用 erase 删除尾部区间。去相邻重复可把 remove 换为 unique，需要全局去重时先判断能否排序。',
'std::remove(a.begin(),a.end(),x); // size 不变','a.erase(std::remove(a.begin(),a.end(),x),a.end());','algorithm vector','',
`std::vector<int> a{2,x,2,5};
auto last=std::remove(a.begin(),a.end(),x);
a.erase(last,a.end());
std::cout << a.size();`,'从 [2,x,2,5] 删除所有 x，输出剩余项数。','2|1;5|2;1|3','把不等于 2 的元素移到前面|5|擦除逻辑末尾之后的整个区间','O(n)，线性移动并清理。','O(1) 额外空间。',
'remove 返回什么？|新逻辑末尾|删除个数|新容器|返回值指示剩余有效区间的终点。','只调用 remove 后 size 怎样？|不变|一定变小|变零|算法不能改变容器大小。','向量去掉所有相邻重复用哪一对？|unique 和 erase|find 和 copy|count 和 sort|unique 也只压缩区间。');
practice(178,'string_view 与 filesystem 路径','SL.str.2 R.4',
'string_view 表达只读字符区间，不延长字符串寿命。filesystem::path 按组件处理路径，使用 / 拼接、stem 取主名、extension 取扩展名。这里仅解析文字，不读取设备上的文件。',
'std::string_view v=path.string(); // 临时对象销毁','auto s=path.string(); std::string_view v=s;','filesystem string string_view','',
`std::filesystem::path dir="tickets";
auto file=dir/(std::to_string(x)+".csv");
std::string owner=file.stem().string();
std::string_view view=owner;
std::cout << (file.extension()==".csv" ? view.front()-'0' : -1);`,'组装 tickets/x.csv，取出文件主名表示的一位数并输出。','5|5;0|0;9|9','组合目录与文件名|tickets/5.csv|取主名并把字符转为整数','O(n)，n 为路径长度。','O(n)，保存路径和字符串。',
'extension() 返回的扩展名包含点吗？|包含|不含|取决于目录深度|普通文件 a.csv 的扩展名为 .csv。','视图能否安全借用已经销毁的临时字符串？|不能|可以|只要小于 8 字节|视图需要有效的底层存储。','拼接跨平台路径用哪个运算符？|/|%|乘号|path 的除号按路径组件拼接。');
practice(179,'lower_bound 与 upper_bound','SL.1 Per.1',
'升序区间中，lower_bound 找第一个不小于目标的位置，upper_bound 找第一个大于目标的位置。两个位置构成左闭右开的等值区间。对 vector 可直接相减；树形有序容器优先使用成员查找函数。',
'*std::lower_bound(a.begin(),a.end(),x); // 可能越界','if(lo!=a.end() && *lo==x) use(*lo);','algorithm vector','',
`std::vector<int> a{1,3,3,5};
auto lo=std::lower_bound(a.begin(),a.end(),x);
auto hi=std::upper_bound(a.begin(),a.end(),x);
std::cout << hi-lo;`,'在 [1,3,3,5] 中用两个边界求 x 出现的次数。','3|2;9|0;0|0;5|1','找到第一个不小于 3 的下标|1|大于 3 的首个下标是 3，两者相减','O(log n)，两次二分。','O(1) 额外空间。',
'upper_bound 查找哪个位置？|首个大于目标的位置|最后一个相等值|首个小于目标的位置|它指向等值区间的右端。','目标不存在时等值区间长度？|0|1|-1|上下界指向同一位置。','对升序 vector 查询单个目标的上下界，需要多少次量级的比较？|O(log n)|O(n²)|O(n log n)|每轮只保留一半候选区间。');
practice(180,'partial_sort 与 nth_element','SL.1 Per.1',
'只求第 k 小，用 nth_element 把下标 k-1 的值放到最终位置；两边内部顺序未指定。要按顺序输出前 k 个，用 partial_sort 排好前缀。全量排序则会做额外工作。',
'std::nth_element(a.begin(),a.begin()+k,a.end()); // 第 k 小偏一位','std::nth_element(a.begin(),a.begin()+k-1,a.end());','algorithm vector','',
`std::vector<int> a{5,x,2,8};
std::nth_element(a.begin(),a.begin()+1,a.end());
int second=a[1];
std::partial_sort(a.begin(),a.begin()+2,a.end());
std::cout << a[0]+second;`,'求 [5,x,2,8] 中最小的两项之和，允许重复。','3|5;0|2;9|7;2|4','先定位第二小的值|3|前两项排序后最小值是 2，二者相加','平均 O(n) 选择，前 k 项部分排序 O(n log k)，此处 k=2。','原地处理，辅助空间依实现而定。',
'第三小的下标？|2|3|4|序号从 1 起，下标从 0 起。','nth_element 保证两侧都排好了吗？|没有|有|仅右侧|只保证分区性质和目标位置。','需要有序的前 10 项用什么？|partial_sort|find|count|只需要排好指定前缀。');
practice(181,'merge 与集合运算','SL.1 ES.71',
'先确保两个输入按同一规则有序。merge 会保留所有重复值；set_union 取两边重数最大值，set_intersection 取最小值，set_difference 从左侧扣除右侧重数，set_symmetric_difference 取重数差的绝对值。',
'std::merge(a.begin(),a.end(),b.begin(),b.end(),a.begin());','std::merge(a.begin(),a.end(),b.begin(),b.end(),std::back_inserter(out));','algorithm iterator vector','',
`std::vector<int> a{1,3},b{x},all,common;
std::merge(a.begin(),a.end(),b.begin(),b.end(),std::back_inserter(all));
std::set_intersection(a.begin(),a.end(),b.begin(),b.end(),std::back_inserter(common));
std::cout << all.size()-common.size();`,'归并 [1,3] 与 [x]，输出归并后总项数减去交集项数。','3|2;2|3;1|2;9|3','归并保留两份 3|1 3 3|交集含一项，扣除它','O(n+m)，双指针单向推进。','O(n+m)，存放结果。',
'merge 遇到相等项怎样处理？|都保留|只要一份|都删除|归并不自动去重。','集合算法的输入应满足什么条件？|按同一规则有序|长度相同|元素必须唯一|需要按相同比较规则推进指针。','两侧分别有 3 个和 2 个相同值，交集保留几个？|2|3|5|交集取重复次数较少的一侧。');
practice(182,'用 span 传区间，用 format 输出','F.24 SL.1',
'std::span<const int> 携带首地址和长度，可借用数组或 vector。subspan 切出连续片段，不复制元素。调用前检查范围，借用期间不能让容器重新分配。std::format 用占位符生成字符串，输出格式和计算逻辑可以分别验证。',
'return std::span<const int>(local); // local 为局部数组','void show(std::span<const int> data);','span format',
`int total(std::span<const int> part){
    int sum=0;
    for(int v:part) sum+=v;
    return sum;
}`,
`int data[]={9,x,3};
std::span<const int> view(data);
std::cout << std::format("{}",total(view.subspan(1,2)));`,'取 [9,x,3] 从下标 1 开始的两项，使用 format 输出它们的和。','4|7;0|3;9|12','取出从下标 1 开始的视图|4 3|相加并格式化成十进制文本','O(k)，k 是子区间长度。','视图为 O(1)，另需输出文本空间。',
'span 拥有底层数据吗？|不拥有|拥有|只拥有末项|视图只描述连续区间。','subspan(1,2) 的 2 是什么？|长度|末下标|步长|切片从偏移 1 开始，共两项。','format 返回什么？|格式化字符串|文件句柄|原数组|生成文本后仍须自行输出。');
practice(183,'并行算法与独立任务','CP.vec CP.2',
'先拆分互不依赖的工作，再用规约合并局部结果。执行策略 par 允许实现并行，不保证一定有多个工作线程。不要从回调同时写普通共享计数器。网页先运行无策略的 transform_reduce，本地再用执行策略对照。',
'// 并行回调里写共享 sum += v;','std::transform_reduce(first,last,0,std::plus<>{},square);','numeric functional array','',
`std::array<int,3> a{x,1,2};
auto square=[](int n){return n*n;};
std::cout << std::transform_reduce(a.begin(),a.end(),0,std::plus<>{},square);`,'求 [x,1,2] 各项平方和。','3|14;0|5;2|9','每一项独立平方|9 1 4|合并三个局部值','O(n) 总工作量。','额外空间取决于规约实现。',
'哪种回调更适合并行？|只读取自己的输入并返回结果|写同一非原子变量|依赖上一项写入|相互独立的任务可安全拆分。','par 是否保证多线程？|否|是|总是四线程|实现可以选择顺序执行。','浮点规约可能与顺序累加有微小差异吗？|可能|绝不可能|只看数组名|运算分组会影响舍入。');
practice(184,'异步票价服务：JSON、日志与测试','I.1 F.2',
'把服务拆成输入解析、票价计算和异步回调。nlohmann/json 读取字段，GoogleTest 测试纯函数，Boost.Asio 的 post 排入任务，io_context.run 驱动执行，spdlog 记录完成事件。先在网页测试计算，再在本地连接四个库。示例无需开放网络端口。',
'boost::asio::post(io,[&local]{ use(local); }); // 可能悬空','boost::asio::post(io,[value=local]{ use(value); });','','int price(int n){return n*2;}',
'std::cout << price(x);','每张票 2 元，输出购买 x 张的金额。本地项目的异步回调调用同一函数。','4|8;0|0;9|18','提取请求里的票数|4|调用计价函数并返回结果','O(1)，一次整数乘法。','O(1)。',
'哪个库负责解析 JSON？|nlohmann/json|spdlog|GoogleTest|解析后先验证业务字段再调用计算。','post 返回是否等于任务完成？|否|是|仅在 Linux 上是|回调由事件循环执行。','什么最适合单独做单元测试？|无副作用的计价函数|日志颜色|系统调度次序|业务规则可以脱离网络反复测试。');
practice(185,'手写二叉堆上浮','SL.con.2 ES.65',
'大顶堆的父节点不小于孩子。把新元素追加到数组末尾，下标 i 的父节点为 (i-1)/2。只要新值大于父节点就交换并继续向上，否则停止。用 priority_queue 的 top 核对根节点。',
'while(a[i]>a[(i-1)/2]) // 未先判断根','while(i>0 && a[i]>a[(i-1)/2])','queue vector utility','',
`std::vector<int> a{6,4,2};
a.push_back(x);
int i=3;
while(i>0 && a[i]>a[(i-1)/2]){
    std::swap(a[i],a[(i-1)/2]);
    i=(i-1)/2;
}
std::priority_queue<int> heap(a.begin(),a.end());
if(heap.top()==a.front()) std::cout << a.front();`,'向大顶堆 [6,4,2] 追加 x，手写上浮并输出堆顶。','9|9;4|6;6|6;8|8','先与下标 1 的父节点 4 交换|6 9 2 4|再与根 6 交换','上浮 O(log n)，示例额外建堆核验 O(n)。','上浮本身 O(1)，核验副本 O(n)。',
'下标 3 的父节点是？|1|0|2|先减一再整除二。','到达根后还计算父下标吗？|停止|继续向上|转到末项|根没有父节点。','插入最坏经过多少层？|O(log n)|O(n²)|O(n)|完全二叉树高度为对数量级。');
practice(186,'原子计数与内存序','CP.101 CP.2',
'先用互斥锁保护跨字段的不变量。只有单独累计次数、不发布其他数据时，才考虑 relaxed。fetch_add 是不可分割的读改写并返回修改前的值。需要跨线程发布数据时，再判断 release 写入和读到它的 acquire 读取能否建立同步。',
'count.store(count.load()+1); // 多线程可能丢更新','count.fetch_add(1,std::memory_order_relaxed);','atomic','',
`std::atomic<int> count{x};
int before=count.fetch_add(1,std::memory_order_relaxed);
std::cout << before+count.load(std::memory_order_relaxed);`,'原子计数器初值 x，执行一次 fetch_add(1)，求返回值与更新后计数的和。','4|9;0|1;9|19','记录原值后完成一次原子加一|4 5|把旧值和新值相加','一次原子操作和一次读取。','O(1)。',
'fetch_add 返回什么？|原值|新值|地址|读改写返回修改前的值。','relaxed 保证什么？|当前操作的原子性|所有其他数据可见|全局互斥|它不会单独为其他字段建立同步。','要一起检查库存和修改订单，首先考虑？|同一互斥锁|两个无关原子计数|只用 volatile|复合不变量要在同一临界区维护。');
practice(187,'用 optional 表达订单状态','F.20 SL.str.2',
'把“未找到”与金额零区分开。先用 string_view 匹配命令，再用 optional 保存结果。只有已付款状态才交付金额。if constexpr 可按金额的静态类型选择处理方式，运行时订单状态仍需普通 if。',
'if(amount.value_or(0)) // 把零元订单误判为缺失','if(amount.has_value())','optional string_view type_traits','',
`std::string_view state=x==9 ? "pending" : "paid";
std::optional<int> amount;
if(state=="paid") amount=x;
if constexpr(std::is_integral_v<decltype(x)>) {
    std::cout << (amount.has_value() ? *amount+1 : 0);
}`,'9 代表待支付，其余输入代表已支付的金额。待支付输出 0，已支付输出金额加一。','0|1;9|0;4|5','零元订单仍保存有效金额|已支付|存在值时金额加一','O(1)，状态字符串长度固定。','O(1)。',
'optional<int>{0} 有值吗？|有|无|无法判断|是否有值与值是否为零无关。','按订单状态选择分支用什么？|普通 if|consteval|static_assert|订单状态在运行期才确定。','if constexpr 适合判断哪项？|静态类型|键盘输入|网络延迟|编译期判断需要常量表达式。');

nativeChapters.set(183,{native:'Ubuntu 22.04 本地对照实验。执行策略允许并行，具体线程数由标准库后端决定。',files:[
  ['main.cpp',`#include <execution>
#include <functional>
#include <iostream>
#include <numeric>
int main(){
    int a[]={3,1,2};
    // 每个回调只使用自己的输入
    std::cout << std::transform_reduce(std::execution::par,a,a+3,0,
        std::plus<>{},[](int x){return x*x;});
}`],
  ['安装与运行','sudo apt install g++ libtbb-dev\ng++ -std=c++20 main.cpp -ltbb -pthread -o demo && ./demo'],
  ['预期输出','14']
]});
nativeChapters.set(184,{native:'Ubuntu 22.04 项目练习。在空目录保存以下两个文件，先做单元测试，再由事件循环处理 JSON 请求。',files:[
  ['CMakeLists.txt',`cmake_minimum_required(VERSION 3.16)
project(fares LANGUAGES CXX)
find_package(Boost REQUIRED COMPONENTS system)
find_package(nlohmann_json REQUIRED)
find_package(spdlog REQUIRED)
find_package(GTest REQUIRED)
add_executable(fares main.cpp)
target_compile_features(fares PRIVATE cxx_std_17)
target_link_libraries(fares PRIVATE Boost::system nlohmann_json::nlohmann_json spdlog::spdlog GTest::gtest)`],
  ['main.cpp',`#include <boost/asio/io_context.hpp>
#include <boost/asio/post.hpp>
#include <nlohmann/json.hpp>
#include <spdlog/spdlog.h>
#include <gtest/gtest.h>
int price(int n){ return n*2; }
TEST(Fare, Boundary){
    EXPECT_EQ(price(0),0);
    EXPECT_EQ(price(4),8);
}
int main(int argc,char** argv){
    testing::InitGoogleTest(&argc,argv);
    if(RUN_ALL_TESTS()!=0) return 1;
    // 固定请求方便复现，实际服务还要处理格式错误
    auto request=nlohmann::json::parse(R"({"count":4})");
    int n=request.at("count").get<int>();
    if(n<0 || n>9) return 2;
    boost::asio::io_context io;
    spdlog::set_pattern("%v");
    // 按值捕获，任务执行时不借用局部请求
    boost::asio::post(io,[n]{ spdlog::info("total={}",price(n)); });
    io.run();
}`],
  ['安装与运行','sudo apt install build-essential cmake libboost-system-dev nlohmann-json3-dev libspdlog-dev libgtest-dev\ncmake -S . -B build\ncmake --build build && ./build/fares'],
  ['预期输出','GoogleTest 通过 1 项测试，最后一行是 total=8。']
]});
