// Additional lessons reuse the editor, film, quiz and judging contracts.
// For each example describe the general cost as well as its small test input.
function practice(id,name,refs,concept,bad,good,headers,defs,body,task,cases,trace,time,space,q1,q2,exam,notes){
  chapter(id-137,name,[],refs,concept,bad,good,headers,defs,body,task,cases,trace,q1,q2,exam,notes);
  const c=chapters.at(-1);
  chapterOf.set(id,c);
  if(typeof solutions!=='undefined')Object.assign(solutions[id],{time,space});
}
practice(169,'从循环次数估算复杂度','Per.1 ES.71',
'估算时间复杂度，先找出最常执行的那一步，再看它执行了多少次。假设有 n 个座位，从头到尾检查一次要做 n 次判断，工作量随规模线性增长，记作 O(n)。如果每次检查完一整排，就把一个计数器翻倍，直到它达到 n，扫描轮数约为 log₂ n，总工作量就是 O(n log n)。',
'for(int k=0;k<x;k*=2) {}','for(int k=1;k<x;k*=2) {}','','',
`int visits=0;
for(int k=1;k<x;k*=2){
    // 每轮枚举全部 x 个位置
    for(int i=0;i<x;++i) ++visits;
}
std::cout << visits;`,
'步长从 1 开始，每轮翻倍，严格小于 x 时扫描全部 x 个元素。求总访问次数。','4|8;1|0;0|0;5|15;9|36',
'依次列出小于 4 的步长|1 2|两轮各访问 4 次','O(n log n)，轮数由翻倍次数决定。','O(1)，只保存计数器。',
'令 k 从 1 开始，只要 k 小于 8 就执行一轮，并在轮末将 k 翻倍。共执行几轮？|3|4|8|进入循环时 k 依次是 1、2、4。下一次检查时 k 已变为 8，不满足严格小于 8 的条件，所以只有三轮。',
'外层循环约执行 log₂ n 轮，每一轮都访问 n 个元素，每次访问耗时固定。哪个量级最准确地描述总工作量？|O(n log n)|O(n²)|O(log n)|每轮访问 n 次，总次数约为 n×log₂ n。两层循环不一定就是平方级，关键要看每一层实际执行多少次。',
'一段程序从头到尾只扫描一次 n 个元素，每个元素只做固定次数的比较。哪一项最准确地描述其时间复杂度？|O(n)|O(1)|O(n²)|每多一个元素就多做同样多的比较。把输入规模扩大到原来的两倍，比较次数也约为原来的两倍，属于线性时间 O(n)。',{
  reason: '外层的 `k` 决定是否开始新一轮，内层的 `i` 每次仍从 0 走到 `x-1`。例如 x 为 5 时，k 依次取 1、2、4，每轮访问 5 次，总共 15 次。',
  pitfall: '`k` 必须从 1 开始。若从 0 开始且 x 为正数，反复执行 `k *= 2` 也得不到更大的值，循环条件始终成立。',
  guide: '先写出 k 的取值，再把 `x` 从 4 改成 5。仅多一个位置，为什么访问总数会增加 7？',
  hint: '先数出严格小于 x 的 2 的幂有几个。注意 x 为 0 或 1 时没有符合条件的 k。',
  method: '外层从 k=1 开始，每轮末尾翻倍。每次进入外层循环，内层都让计数器增加 x 次。条件不再成立时输出累计值。'
});
practice(170,'用递归模拟倒计时','F.2 F.20',
'递归函数把一个问题交给规模更小的同类问题。要计算从 n 倒数到 0 的和，可以先保留 n，把剩下的部分交给 `sum(n-1)`。当 n 为 0 时直接返回 0，这个无需继续调用的情况叫作递归基。每一层都必须向递归基靠近。',
'return n+sum(n);','return n==0 ? 0 : n+sum(n-1);','',
`int sum(int n){
    if(n==0) return 0; // 终止条件
    return n+sum(n-1);
}`,'std::cout << sum(x);','从 x 倒数到 0，输出经过的整数之和。','3|6;0|0;1|1;5|15','依次调用直到零|3 2 1 0|返回时依次得到 1、3、6','O(n)，每次减少 1。','O(n)，最深 n+1 层调用。',
'编写递归函数 sum(n) 时，应该在发起下一次递归调用之前先检查什么？|终止条件|文件大小|指针地址|当 n 等于 0 时，结果已经可以直接确定。先判断是否到达递归基，就不必再调用 sum(−1)。',
'计算 sum(3) 时，每一层都调用 sum(n−1)，直到 sum(0) 直接返回。按调用关系计算，最多同时有多少层 sum 尚未返回？|4|3|1|到达 sum(0) 时，上方的 sum(3)、sum(2)、sum(1) 都在等待结果。把当前这一层也算上，共有 4 层。',
'递归函数只有 n 等于 0 时才直接返回。若从正整数开始，却把递归式误写成 n + sum(n)，会发生什么？|无法靠递减到达基例|自动退出|只调用一次|实参始终是相同的正整数，永远到不了 0。每次调用都应减小问题规模，例如改为 sum(n−1)，使终止条件最终成立。',{
  reason: '`sum(3)` 要等 `sum(2)` 返回，后者又要等 `sum(1)`。到达 0 以后，函数按相反顺序返回，依次得到 1、3、6。',
  pitfall: '只写终止条件还不够。把 `sum(n-1)` 写成 `sum(n)`，每次就会遇到相同的问题。递归层数很大时还要考虑调用栈容量，可以改用循环。',
  guide: '从 `sum(3)` 开始，在纸上画两行，一行记录每层收到的参数，另一行按返回顺序记录结果。把输入改为 0，哪行最先结束？',
  hint: '先决定输入为 0 时返回多少，再写出 n 和前 n−1 项之和的关系。题目只要求最终的和。',
  method: '设置 n 等于 0 时的返回值，其他情况返回 `n + sum(n-1)`。主函数只调用一次求和函数并输出结果。'
});
practice(171,'用 string 和范围 for 遍历文本','SL.str.1 ES.71',
'`std::string` 负责保存文本和长度。用 `for (char ch : s)` 逐个读取其中的 char，就不用手写下标。要统计某个数字出现几次，先分清整数 2 和表示它的字符 \'2\'。本课输入只含 ASCII 字符，逐个 char 遍历即可。',
'for(int i=0;i<=s.size();++i)','for(char ch:s)','string','',
`std::string s="2026";
char target=char('0'+x);
int count=0;
for(char ch:s) if(ch==target) ++count;
std::cout << count;`,'统计数字 x 在文本 2026 中出现的次数。','2|2;0|1;6|1;3|0','将整数转成目标字符并扫描前两位|1|后两位还出现一次','O(n)，检查每个字符。','O(1) 额外空间。',
'要把包含空格的一整行文本读入 std::string，应该使用哪一种方式？|getline|只读一个 char|只用 cin >> s|std::getline 会读到换行符，行内的空格会保留。直接使用 cin >> s 按单词提取，遇到空白就会停止。',
'要把变量 ch 与表示数字 2 的单个字符进行比较，常量应该怎样写？|单引号包住 2|整数 2|字符串 22|用单引号写成 \'2\'，它的类型是 char。整数 2 与字符 \'2\' 的编码值不同，而双引号括起来的是字符串字面量。',
'一个保存 UTF-8 文本的 std::string 在常见的八位字节平台上调用 size() 得到 4。这是否一定代表四个 Unicode 码点？|不一定|必定|一定只有一个|size() 统计 char 单元。四个 ASCII 字母占 4 字节，一个三字节汉字加一个 ASCII 字母也占 4 字节，码点数却不同。',{
  reason: '字符 \'0\' 到 \'9\' 的编码连续。给字符 \'0\' 加上整数 x，再转换成 char，就得到要查找的数字字符。扫描 “2026” 时，每次相等就把计数加一。',
  pitfall: '`s.size()` 返回 char 的个数，有效字符的下标小于这个值。对于 UTF-8 文本，一个汉字通常由多个字节组成，不能把这个长度直接当成汉字个数。',
  guide: '先把 `x` 改成 0，再改成 6。注意 `count` 记录的是匹配次数，字符代表的数值大小不会影响它。',
  hint: '把输入的整数转换成同一位数字对应的字符，再在整个字符串中查找。这里的 0 也是要参与匹配的数字。',
  method: '从 \'0\' 加上 x 得到目标字符。使用范围 for 依次读取字符串中的字符，相等时增加计数，循环结束后输出计数。'
});
practice(172,'用 pair 和 tuple 自定义排序','C.160 SL.1',
'一条记录有两个字段时可用 `std::pair`，更多字段可以放进 `std::tuple`。给记录排序时，先列出比较字段的优先级。比如先比较耗时，耗时相同才比较编号。依次比较、遇到首个不同字段就决定先后，这就是字典序。',
'return a.first<=b.first;','return std::tie(a.first,a.second)<std::tie(b.first,b.second);','algorithm tuple utility vector',
`using Row=std::pair<int,int>;
bool before(const Row& a,const Row& b){
    return std::tie(a.first,a.second)<std::tie(b.first,b.second);
}`,
`std::vector<Row> rows={{x,2},{4,1}};
std::sort(rows.begin(),rows.end(),before);
std::cout << rows.front().second;`,'记录 (耗时,编号) 为 (x,2) 和 (4,1)，耗时升序，相同则编号升序。输出第一名编号。','4|1;1|2;9|1','先比较两个耗时|4 4|耗时相同，编号小的先出现','O(n log n) 次比较。','比较键占 O(1)，排序栈由实现决定。',
'比较两个 std::pair<int,int> 的大小时，默认的字典序先看哪个成员？|first|second|地址|先比较 first。只有两者的 first 相等时，second 才决定先后。例如 (2,9) 会排在 (3,1) 之前。',
'给 std::sort 编写分数升序比较器，直接返回 a.score <= b.score 是否合适？|不能|总能|仅同值时用|若两项分数相等，两个方向的比较都会返回 true，甚至一项与自己比较也返回 true。严格升序比较应使用小于号。',
'按分数排序，只比较分数，并要求同分者仍按报名顺序出现。哪种标准算法直接保证这一点？|stable_sort|reverse|nth_element|std::stable_sort 保留比较器认为等价的记录之间的相对顺序。同分时需要保持原顺序，就不要再用姓名或编号打破平局。',{
  reason: '`std::tie(a.first, a.second)` 把两个字段组成引用元组，比较时无须复制记录。两个耗时同为 4 时，编号 1 比编号 2 更小，所以先输出 1。',
  pitfall: '`std::sort` 的比较器应当表示“严格排在前面”。写成 `<=` 会让一条记录排在自己前面，违反严格弱序的要求。',
  guide: '保持编号不变，先把 `x` 改为 1，再改为 9。哪次只比较耗时就能决定先后？',
  hint: '先把两个字段按比较优先级排列。两条记录的首项相同时，再比较第二项。',
  method: '使用由耗时、编号组成的元组进行升序比较。排序后读取首条记录的 second 字段，得到最优先的编号。'
});
practice(173,'array、deque、list 与迭代器','SL.con.1 SL.con.3',
'选容器时，先明确长度是否固定、从哪里增删、是否需要随机访问。`std::array` 适合长度固定的连续数据，`std::vector` 可动态增长。频繁在两端增删可用 `std::deque`。若已知要操作的节点位置，`std::list` 可以直接在该处插入或删除。',
'std::list<int> a; a[0];','if(!a.empty()) use(a.front());','array deque list','',
`std::array<int,2> seed{x,3};
std::deque<int> q(seed.begin(),seed.end());
q.push_front(1);
std::list<int> log(q.begin(),q.end());
log.erase(log.begin()); // 删除刚加的 1
std::cout << log.front();`,'从 [x,3] 出发，在队首加 1，再复制到链表，删除首项。输出剩余首项。','5|5;0|0;9|9','双端队列头部加入 1|1 5 3|删除链表首项，露出原值','O(n)，复制序列。','O(n)，队列和链表存放元素。',
'三个选项中，哪个标准容器把长度作为类型的一部分，并保证元素连续存储？|array|list|map|std::array<int,3> 把 3 写进类型，三个 int 连续存储。链表和映射则不提供这样的连续存储保证。',
'已有 std::list<int> a。能否像访问 vector 一样，直接用 a[k] 读取第 k 个位置的元素？|不能|能|仅偶数下标|list 不提供下标访问。通常要先取得迭代器，再沿链表向前或向后移动，找到对应的节点。',
'用迭代器区间 [begin(),end()) 遍历容器时，end() 表示什么位置？|最后元素之后|最后元素|第一个元素|end() 是尾后迭代器，可用来判断遍历是否结束，不能对它解引用。空容器中 begin() 与 end() 相等，循环应执行零次。',{
  reason: '本例先用数组保存两个数，再复制到双端队列，在队首加入 1。接着用整个队列构造链表，删除链表首项。每个容器保存各自的元素，操作一个容器不改变另外两个。',
  pitfall: '`std::list` 没有下标运算符。要取首项，先确认链表非空再调用 `front()`。要取中间的元素，通常要沿迭代器逐步移动。',
  guide: '在每次复制后写下三个容器各自的内容。删除链表首项之后，队列的首项是否也变了？',
  hint: '向队首插入的新值会成为链表首项。删掉它以后，原数组中哪个元素会成为新的首项？',
  method: '以数组的 [begin,end) 初始化双端队列，在队首插入 1。复制到链表后擦除 begin() 指向的元素，再读取链表的首项。'
});
practice(174,'哈希计数与有序集合','SL.1 Con.1',
'统计每个编号出现的次数，可用 `std::unordered_map` 把编号映射到频次。只关心是否出现过时，用 `std::unordered_set` 即可。若最后还要依次访问从小到大的编号，可以使用有序的 `std::set` 或 `std::map`。',
'if(freq[x]) {} // 查询也可能插入','if(freq.find(x)!=freq.end()) {}','set unordered_map unordered_set','',
`std::unordered_map<int,int> freq;
std::unordered_set<int> seen;
for(int n:{x,2,x}){ ++freq[n]; seen.insert(n); }
std::set<int> ordered(seen.begin(),seen.end());
std::cout << freq[*ordered.begin()];`,'对 x、2、x 去重，输出最小的键在原序列中的频次。','3|1;2|3;1|2;0|2','哈希计数并整理不同的键|2 3|最小键 2 只出现一次','平均 O(n + k log k)，k 是不同键数，碰撞严重时可达 O(n²)。','O(k)，保存不同键。',
'若两个键的哈希值相同，能否据此断定它们就是同一个键？|否|是|仅整数是|哈希值相同可能只是碰撞。容器还要比较键是否相等，才能决定更新已有记录还是插入新键。',
'需要去掉重复整数，并按从小到大的顺序遍历结果。哪种容器默认同时满足这两点？|set|unordered_set|deque|std::set<int> 会去重，并按默认的小于比较规则维护有序性。unordered_set 也会去重，但不保证遍历的先后顺序。',
'已有 std::unordered_map<int,int> freq。想知道键 x 是否存在，又不希望在键缺失时修改表，应该使用哪个操作？|find|下标赋值|erase|把 freq.find(x) 与 freq.end() 比较即可。若直接访问 freq[x]，缺失的键会连同默认初始化的计数一起插入表中。',{
  reason: '哈希表先根据哈希值定位桶，再用键相等判断区分同一桶内的不同键。查询平均只需常数时间，碰撞严重时，一次查找可能需要检查许多键。',
  pitfall: '`++freq[n]` 在第一次见到键 n 时会先插入初值为 0 的计数。计数时正好需要这个行为，只读查询时则应使用 `find` 或 `contains`，避免无意间写入。',
  guide: '令 `x` 分别为 3 和 2，观察最小键是否改变、它对应的次数是否改变。注意集合中每个键只出现一次。',
  hint: '把“出现过哪些键”和“各键出现了几次”分开考虑。最终要查询的是原序列中的次数。',
  method: '依次读取 x、2、x 并更新频数表和不重复的键集合。把键放入升序集合后读取其第一项，再从频数表中查出并输出对应的次数。'
});
practice(175,'sort、find、count 与 copy','SL.1 ES.1',
'用标准算法处理数据，先明确输入区间、目标区间和返回值。`std::copy` 把一段数据写到目标位置，`std::sort` 对指定区间排序，`std::find` 返回首个匹配位置，`std::count` 返回匹配总数。',
'std::vector<int> b; std::copy(a.begin(),a.end(),b.begin());','std::vector<int> b(a.size()); std::copy(a.begin(),a.end(),b.begin());','algorithm vector','',
`std::vector<int> a{3,x,1,3},b(a.size());
std::copy(a.begin(),a.end(),b.begin());
std::sort(b.begin(),b.end());
auto pos=std::find(b.begin(),b.end(),x);
std::cout << std::count(pos,b.end(),x);`,'复制并排序 [3,x,1,3]，从首次出现的 x 开始统计它的次数。','3|3;1|2;8|1','复制后升序排列|1 3 3 3|从首个 3 统计到尾后','O(n log n)，排序占主导。','O(n)，保存副本。',
'用 std::find 在 [a.begin(),a.end()) 中查找一个不存在的值，会得到什么？|end|首项|数字零|查找失败会返回这个区间的尾后迭代器 a.end()。使用 *pos 读取元素前，应先判断 pos 是否不等于 a.end()。',
'空向量 b 执行 b.reserve(10) 后，可以直接把 3 个整数用 std::copy 复制到 b.begin() 吗？|不能|能|只对 int 能|此时 capacity 至少为 10，但 size 仍为 0。先把 b 调整到 3 个元素，或让插入迭代器逐个追加元素，才有合法的写入位置。',
'一个无序数组只需查询一次，找到目标就立刻停止。以下哪种做法无需额外预处理？|find|先排序再查|先构建整棵树|std::find 从头扫描，找到首个匹配项就返回，最坏检查 n 个元素。只查一次时，先排序或建树还要额外支付预处理的代价。',{
  reason: '示例先创建与源数组等长的 b，复制后只排序 b。`find` 找到第一个 x，`count` 从该处一直扫描到尾后，原数组 a 保持不变。',
  pitfall: '`reserve` 只预留存储空间，不创建元素。若 b 还是空向量，不能把非空区间复制到 `b.begin()`。可以先 `resize`，也可以改用 `std::back_inserter`。',
  guide: '令 x 为 3，先算出 b 中会有几个 3。再把 x 改为 8，比较首次出现的位置和出现次数。',
  hint: '输出的是 x 一共出现几次。别漏掉数组中原本就存在的、与 x 相等的数字。',
  method: '先复制 [3,x,1,3] 并排序。找到首个 x 以后，统计从该位置到尾后区间内的匹配次数。实际上只要求次数时，直接对原数组调用 count 就足够。'
});
practice(176,'transform、accumulate 与前缀和','ES.1 F.8',
'把每项票价翻倍再求总额，可以分成两步。先用 `std::transform` 对每个输入计算一个新值，再用 `std::accumulate` 从给定初值开始逐个累加。如果要反复查询不同区间的总额，用 `std::partial_sum` 保存各前缀的累计值会更方便。',
'std::accumulate(a.begin(),a.end(),0); // 小数被截断','std::accumulate(a.begin(),a.end(),0.0);','algorithm numeric vector','',
`std::vector<int> a{x,1,2};
std::transform(a.begin(),a.end(),a.begin(),[](int n){return n*2;});
std::cout << std::accumulate(a.begin(),a.end(),0);`,'把 [x,1,2] 每项翻倍再求和。','2|10;0|6;9|24','逐项翻倍|4 2 4|从 0 开始相加','O(n)，两次线性扫描。','O(1) 额外空间，原地变换。',
'给定一组整数，要对每一项执行同一个函数并把各项结果写到目标区间。应该选哪个标准算法？|transform|find|count|一元形式的 std::transform 为每个输入产生一个对应输出。例如把 [2,1,2] 逐项乘 2，就得到 [4,2,4]。',
'用 std::accumulate 对一组 double 求和，希望保留小数部分。三个选项中应选哪一个作为初始值？|0.0|0|false|初值 0.0 的类型是 double。若使用 0，累加器为 int，例如两次加 0.6 时，两步都可能被截成 0，最后再转成 double 也无法挽回。',
'数组建立后不再改动，却需要频繁查询不同闭区间的和。哪种预处理能把每次查询降到常数时间？|前缀和|逆序副本|最小堆|设 P[i] 是前 i 项的和，P[0]=0。建立前缀表只需一次扫描。下标从 0 开始时，区间 [l,r] 的和为 P[r+1]−P[l]。',{
  reason: '`transform` 的输出从 `a.begin()` 开始，所以结果写回原容器。x 为 2 时，[2,1,2] 变为 [4,2,4]，再从 0 开始相加得到 10。',
  pitfall: '`accumulate` 的初始值决定累加器类型。对小数求和时，初值写成整数 0，可能在每一步丢失小数部分。使用 `0.0` 可得到 double 类型的累加器。',
  guide: '保持第二个和第三个数不变，把 x 从 2 改成 0。预测总和会减少多少，再运行核对。',
  hint: '先求出三个数分别翻倍后的结果，再考虑累加器应该从什么值开始。',
  method: '让变换函数返回每个元素的两倍，将结果写回原位置。再用整数初值 0 累加整个区间，输出总和。'
});
practice(177,'remove-erase 与逻辑末尾','ES.65 SL.con.2',
'要从 `vector` 中移除等于 x 的所有元素，可以把工作分成压缩和擦除。`std::remove` 把要保留的元素依次移到前面，返回新的逻辑末尾。再调用容器的 `erase`，把从逻辑末尾到原尾后的整段删除。',
'std::remove(a.begin(),a.end(),x); // size 不变','a.erase(std::remove(a.begin(),a.end(),x),a.end());','algorithm vector','',
`std::vector<int> a{2,x,2,5};
auto last=std::remove(a.begin(),a.end(),x);
a.erase(last,a.end());
std::cout << a.size();`,'从 [2,x,2,5] 删除所有 x，输出剩余项数。','2|1;5|2;1|3','把不等于 2 的元素移到前面|5|擦除逻辑末尾之后的整个区间','O(n)，线性移动并清理。','O(1) 额外空间。',
'在向量区间中调用 std::remove(first,last,x)，得到的返回值是什么？|新逻辑末尾|删除个数|新容器|它是一个迭代器，指向压缩后有效区间的尾后位置。保留下来的元素位于 [first,返回值) 中。',
'向量 [2,2,2,5] 执行 std::remove 后还没有调用 erase。这时向量的 size() 与原来相比怎样变化？|不变|一定变小|变零|remove 调整元素位置，不会缩短容器。虽然有效前缀里只剩一个 5，a.size() 仍为 4，真正擦除尾段才会改变大小。',
'要把 vector 中连续相同的多项各保留一个，并让容器长度与结果一致，应组合使用哪两个操作？|unique 和 erase|find 和 copy|count 和 sort|std::unique 把连续重复段压成一项，返回新的逻辑末尾。再用 erase 删除尾段。若相同值彼此不相邻，unique 不会把它们合在一起。',{
  reason: 'x 为 2 时，[2,2,2,5] 只保留 5。`remove` 后有效区间已经缩到一项，但向量仍有四个元素。`erase` 完成后，`size()` 才变成 1。',
  pitfall: '不要假定逻辑末尾之后一定都是被删掉的值，那一段的值未指定。若任务是压缩相邻的重复元素，改用 `std::unique`，之后同样要擦除尾段。',
  guide: '把 x 改成 5。先看原序列中有几个 5，再在 `erase` 前后分别打印 `a.size()`，比较结果。',
  hint: '把 `remove` 返回的迭代器保存下来。它正好是需要擦除的尾部区间的起点。',
  method: '先构造 [2,x,2,5]，调用 remove 将所有不等于 x 的元素压缩到前面。对返回位置到原末尾调用 erase，最后输出新的 size()。'
});
practice(178,'string_view 与 filesystem 路径','SL.str.2 R.4',
'`std::filesystem::path` 把路径分成目录、文件名和扩展名等组成部分，`operator/` 用来拼接路径。`std::string_view` 可以只读地查看一段现有字符，不负责保存字符，也不会延长原字符串的寿命。',
'std::string_view v=path.string(); // 临时对象销毁','auto s=path.string(); std::string_view v=s;','filesystem string string_view','',
`std::filesystem::path dir="tickets";
auto file=dir/(std::to_string(x)+".csv");
std::string owner=file.stem().string();
std::string_view view=owner;
std::cout << (file.extension()==".csv" ? view.front()-'0' : -1);`,'组装 tickets/x.csv，取出文件主名表示的一位数并输出。','5|5;0|0;9|9','组合目录与文件名|tickets/5.csv|取主名并把字符转为整数','O(n)，n 为路径长度。','O(n)，保存路径和字符串。',
'对于路径 tickets/5.csv，调用 extension() 得到的扩展名会包含分隔用的点吗？|包含|不含|取决于目录深度|这条路径的文件名是 5.csv，stem() 取得 5，extension() 取得 .csv。判断文件类型时不要漏掉开头的点。',
'把临时 std::string 返回的字符交给 std::string_view。临时字符串已销毁后，还能通过视图安全读这些字符吗？|不能|可以|只要小于 8 字节|视图只记住字符所在的位置和长度，不拥有那块存储。临时字符串已销毁，视图悬空，字符串原来多短都不能保证读取安全。',
'已有 std::filesystem::path 类型的目录 dir，要把相对文件名拼在目录后面，应该使用哪个运算符？|/|%|乘号|path 重载了 / 运算符，表达式 dir / "5.csv" 可以按路径规则拼接目录和文件名，无需自己判断系统使用哪一种路径分隔符。',{
  reason: '对路径 tickets/5.csv 调用 `stem()` 得到文件主名 5，再用 `string()` 取得存放字符的字符串。示例让变量 owner 持有它，view 只在 owner 仍有效时读取字符。整个过程都不需要打开磁盘文件。',
  pitfall: '直接把 `file.stem().string()` 赋给 string_view 会借用一个临时字符串，语句结束时它就会销毁。请先用 `std::string` 接住返回值，再创建视图。',
  guide: '先观察 x 为 5 时的文件名、主名和扩展名，再把 x 改为 0。字符 \'0\' 为什么仍是一个有效字符？',
  hint: '把扩展名与 `".csv"` 比较。主名只含一位数字，取出首字符后还要把数字字符转回整数。',
  method: '把输入转换为字符串并加上扩展名，用 path 的 / 运算符拼到目录后面。保存主名的字符串，创建视图，最后用首字符减去 \'0\' 得到数值。'
});
practice(179,'lower_bound 与 upper_bound','SL.1 Per.1',
'在按升序排列的序列里查找 x，`std::lower_bound` 找到第一个不小于 x 的位置，`std::upper_bound` 找到第一个严格大于 x 的位置。把两者记作 lo 和 hi，所有等于 x 的元素就落在 `[lo, hi)` 中。',
'*std::lower_bound(a.begin(),a.end(),x); // 可能越界','if(lo!=a.end() && *lo==x) use(*lo);','algorithm vector','',
`std::vector<int> a{1,3,3,5};
auto lo=std::lower_bound(a.begin(),a.end(),x);
auto hi=std::upper_bound(a.begin(),a.end(),x);
std::cout << hi-lo;`,'在 [1,3,3,5] 中用两个边界求 x 出现的次数。','3|2;9|0;0|0;5|1','找到第一个不小于 3 的下标|1|大于 3 的首个下标是 3，两者相减','O(log n)，两次二分。','O(1) 额外空间。',
'对升序数组用默认比较规则调用 std::upper_bound，如果存在比目标更大的元素，会返回哪个位置？|首个大于目标的位置|最后一个相等值|首个小于目标的位置|upper_bound 会越过所有等于目标的元素。例如在 [1,3,3,5] 中查找 3，返回的位置指向 5，恰好是等值区间的尾后。',
'在升序数组 [1,3,3,5] 中查找不存在的 4，lower_bound 和 upper_bound 之间的区间长度是多少？|0|1|-1|第一个不小于 4 的数和第一个严格大于 4 的数都是 5。两个边界指向同一个位置，差为 0。',
'在有 n 个元素的升序 vector 中，分别用 lower_bound 和 upper_bound 查询一个目标。比较次数的增长量级最接近哪一项？|O(log n)|O(n²)|O(n log n)|每次比较都把未确定的区间缩小约一半。一次查询需要对数量级的比较，执行两次只增加常数因子，总量仍是 O(log n)。',{
  reason: '对向量 [1,3,3,5] 查找 3，lo 和 hi 对应下标 1 和 3。向量迭代器支持相减，`hi-lo` 就是出现次数。换成 set 或 map 时，通常优先使用容器自身的边界查询函数。',
  pitfall: '找不到大于或等于目标的元素时，lo 会等于 `end()`。取值前要先检查边界。若只统计次数，直接计算两个边界之间的距离即可。',
  guide: '依次查询 3、9 和 0，分别写出两个边界的位置。后两次返回的位置不同，为什么个数都为零？',
  hint: '分别找到等值区间的起点和终点。要计算的是区间长度，不能把两端都当作区间内的元素。',
  method: '用 lower_bound 查找首个大于等于 x 的位置，用 upper_bound 查找首个严格大于 x 的位置。两者之差就是出现次数，目标缺失时自然为 0。'
});
practice(180,'partial_sort 与 nth_element','SL.1 Per.1',
'若只想知道第 k 小的值，不需要把整个数组排好。`std::nth_element` 把指定位置放上完整排序后应有的值，并将序列分成两部分。若还要按升序列出最小的 k 项，则可使用 `std::partial_sort` 对前缀排序。',
'std::nth_element(a.begin(),a.begin()+k,a.end()); // 第 k 小偏一位','std::nth_element(a.begin(),a.begin()+k-1,a.end());','algorithm vector','',
`std::vector<int> a{5,x,2,8};
std::nth_element(a.begin(),a.begin()+1,a.end());
int second=a[1];
std::partial_sort(a.begin(),a.begin()+2,a.end());
std::cout << a[0]+second;`,'求 [5,x,2,8] 中最小的两项之和，允许重复。','3|5;0|2;9|7;2|4','先定位第二小的值|3|前两项排序后最小值是 2，二者相加','平均 O(n) 选择，前 k 项部分排序 O(n log k)，此处 k=2。','原地处理，辅助空间依实现而定。',
'数组至少有三个元素，下标从 0 开始。用 std::nth_element 定位第 3 小的值，目标迭代器应对应哪个下标？|2|3|4|升序排列后的第 1、2、3 项分别位于下标 0、1、2。应把 begin()+2 作为第 3 小元素的目标位置。',
'执行 std::nth_element 后，它是否保证目标位置两侧的元素也都已分别排好序？|没有|有|仅右侧|目标位置的值与完整排序后相同，前后两部分满足分区要求。算法不承诺任一部分内部有序，因此不能直接按排名输出整个前缀。',
'从一批至少有 10 项的成绩中，取出最小的 10 项并要求它们按升序排列。哪种算法能直接完成？|partial_sort|find|count|把中间迭代器设为 begin()+10，std::partial_sort 会把最小的 10 项排到前缀并按序排列，无需先排好其余成绩。',{
  reason: '本例把第 2 小的数定位到下标 1，再保存该值。接着对最小的两个元素执行部分排序，从下标 0 读取最小值。这里并列使用两种算法方便对照，实际求和只做第二步也可以。',
  pitfall: '第 k 小从 1 数起，下标从 0 数起。`nth_element` 要传入 `begin()+k-1`，而 `partial_sort` 的中间迭代器代表前缀尾后，要传入 `begin()+k`。',
  guide: '把 x 改为 2。序列中有两个相同的最小值，预测第二小的值和最后的和。不要假设其余元素也已排好。',
  hint: '先确认是否允许重复值。这里两个相同的数可以分别占据第一和第二个名次。',
  method: '在 [5,x,2,8] 中用 nth_element 确定下标 1 上的第 2 小值。再用 partial_sort 排列最小的两项，读取首项并与已保存的值相加。'
});
practice(181,'merge 与集合运算','SL.1 ES.71',
'合并两个有序序列时，先确认它们使用相同的排序规则。`std::merge` 保留两边的全部元素。若同一个值分别出现 m 次和 n 次，`set_union` 取较大的次数，`set_intersection` 取较小的次数。',
'std::merge(a.begin(),a.end(),b.begin(),b.end(),a.begin());','std::merge(a.begin(),a.end(),b.begin(),b.end(),std::back_inserter(out));','algorithm iterator vector','',
`std::vector<int> a{1,3},b{x},all,common;
std::merge(a.begin(),a.end(),b.begin(),b.end(),std::back_inserter(all));
std::set_intersection(a.begin(),a.end(),b.begin(),b.end(),std::back_inserter(common));
std::cout << all.size()-common.size();`,'归并 [1,3] 与 [x]，输出归并后总项数减去交集项数。','3|2;2|3;1|2;9|3','归并保留两份 3|1 3 3|交集含一项，扣除它','O(n+m)，双指针单向推进。','O(n+m)，存放结果。',
'两个升序序列都包含数字 3，直接用 std::merge 归并。算法会怎样处理相等的元素？|都保留|只要一份|都删除|归并只负责按顺序合并，不会自动去重。若左边有两个 3、右边有一个 3，结果中就有三个 3。',
'向 std::set_union 或 std::set_intersection 传递两段序列时，对输入顺序有什么要求？|按同一规则有序|长度相同|元素必须唯一|两个区间都必须按照调用算法时使用的同一个比较规则排好序。算法才能只向前移动两个迭代器，决定每一步该保留或跳过哪一项。',
'两个升序序列中，某个值分别出现 3 次和 2 次。调用 std::set_intersection 时，交集中该值会出现几次？|2|3|5|每保留一个值，两边都要各有一个匹配项。较少的一侧只有 2 个，最多只能组成 2 对，因此交集取两侧出现次数的较小值。',{
  reason: '以左侧出现 3 次、右侧出现 2 次的值为例，归并保留 5 个，并集保留 3 个，交集保留 2 个。从左侧做 `set_difference` 时剩 1 个。`set_symmetric_difference` 取两边次数差的绝对值，这里也是 1 个。',
  pitfall: '归并的输出不能与输入区间重叠。可以准备独立的输出向量，再用 `std::back_inserter` 让标准算法逐项追加结果。',
  guide: '先输入 x 为 3，再试 x 为 2。两次归并的长度相同，交集长度是否也相同？',
  hint: '写出归并序列和交集各自包含哪些元素。题目要输出它们的长度之差。',
  method: '将 [1,3] 和 [x] 归并到 all，用 set_intersection 把交集写入 common，输出两个向量长度之差。x 与原序列中的某项相同，交集就多一项。'
});
practice(182,'用 span 传区间，用 format 输出','F.24 SL.1',
'如果函数只需要读取数组里连续的一部分，可以把接口写成 `std::span<const int>`。这个视图把起始地址和长度一起传给函数，能借用数组或向量的元素。`subspan` 可以在已有视图上选取更小的连续范围，不必复制元素。',
'return std::span<const int>(local); // local 为局部数组','void show(std::span<const int> data);','span format',
`int total(std::span<const int> part){
    int sum=0;
    for(int v:part) sum+=v;
    return sum;
}`,
`int data[]={9,x,3};
std::span<const int> view(data);
std::cout << std::format("{}",total(view.subspan(1,2)));`,'取 [9,x,3] 从下标 1 开始的两项，使用 format 输出它们的和。','4|7;0|3;9|12','取出从下标 1 开始的视图|4 3|相加并格式化成十进制文本','O(k)，k 是子区间长度。','视图为 O(1)，另需输出文本空间。',
'把一个 std::vector<int> 的连续元素交给 std::span<const int>。这个 span 是否拥有底层元素？|不拥有|拥有|只拥有末项|span 只描述一段连续存储。销毁 span 不会释放这些元素，使用 span 期间必须确保原元素仍然有效。',
'对长度足够的视图调用 view.subspan(1,2)，第二个参数 2 表示什么？|长度|末下标|步长|第一个参数是相对起点的偏移，第二个是元素个数。这里选中下标 1 和 2，对应半开区间 [1,3)。',
'执行 auto text = std::format("票款 {} 元", 8) 后，text 保存的是什么？|格式化字符串|文件句柄|原数组|std::format 用 8 替换占位符，返回内容为“票款 8 元”的字符串。它只生成文本，若要显示出来还需调用输出操作。',{
  reason: '`view.subspan(1,2)` 从下标 1 开始取两个元素。x 为 4 时，函数收到的是 [4,3]。计算结果 7 先由 `std::format` 转成字符串，随后交给 `std::cout` 输出。',
  pitfall: '创建子视图时，偏移和长度必须在范围内。原数组销毁或向量重新分配存储后，原来的 span 就不能继续使用。将元素声明为 const 也不能延长它们的寿命。',
  guide: '把 `x` 改成 0，想想前面的 9 会不会参与求和。再把子视图的起点改成 0，对比结果。',
  hint: '`subspan` 的两个参数分别表示从哪里开始和取多少项。先把实际参与相加的两项圈出来。',
  method: '用 span 借用 [9,x,3]，截取下标 1 开始的两个元素。遍历子视图求和，再把结果填入 format 的占位符并输出。'
});
practice(183,'并行算法与独立任务','CP.vec CP.2',
'把一批数分别平方再相加时，计算任意一项都不依赖其他项。`std::transform_reduce` 先用变换函数描述每一项要做什么，再用归约操作把结果合成一个值。这里的变换是平方，归约操作是加法，初值为 0。',
'sum += square(v); // 并行回调同时修改普通变量','auto sum=std::transform_reduce(first,last,0,std::plus<>{},square);','numeric functional array','',
`std::array<int,3> a{x,1,2};
auto square=[](int n){return n*n;};
std::cout << std::transform_reduce(a.begin(),a.end(),0,std::plus<>{},square);`,'求 [x,1,2] 各项平方和。','3|14;0|5;2|9','每一项独立平方|9 1 4|合并三个局部值','O(n) 总工作量。','额外空间取决于规约实现。',
'采用并行执行策略计算一组数的平方和。下面哪种回调设计能让每一项独立计算？|只读取自己的输入并返回结果|写同一非原子变量|依赖上一项写入|让回调读取一个数并返回它的平方，算法再合并局部结果。若多个回调同时修改同一个未同步的普通变量，就可能发生数据竞争。',
'给标准算法传入 std::execution::par，是否保证本次调用一定使用多个线程？|否|是|总是四线程|par 允许并行执行，并不指定线程数。实现可以根据数据规模、运行环境和可用资源选择顺序执行。',
'对同一组浮点数做加法归约。若算法改变了相加的分组，结果可能与从左到右逐项累加稍有不同吗？|可能|绝不可能|只看数组名|浮点运算会舍入，不同的分组可能改变中间结果。若必须严格按从左到右的顺序累加，可用 std::accumulate 明确指定顺序。',{
  reason: '网页运行不带执行策略的版本，便于先核对计算结果。本地实验传入 `std::execution::par`，允许标准库并行处理，但实际是否并行由实现决定，不能根据结果相同就断定创建了多个线程。',
  pitfall: '如果回调直接执行 `sum += v`，多个线程可能同时修改同一个普通变量。让回调返回独立的计算结果，再交给算法归约，就不需要这份共享的可变状态。',
  guide: '先手算三个平方值，再把 x 从 3 改为 0。最后的结果会比原来少多少？本地对照时只比较计算结果。',
  hint: '将每个输入单独平方，再用加法合并。不要先把全部元素相加再平方。',
  method: '用只依赖一个形参的 Lambda 计算平方，传给 transform_reduce，再以 0 为初值执行加法归约。输出 x²+1²+2²。'
});
practice(184,'异步票价服务：JSON、日志与测试','I.1 F.2',
'票价服务可以拆成接收请求、核对张数、计算金额和记录结果四步。计价函数 `price` 只接收张数并返回金额。网页先运行这个函数，让你能直接检查零张票和普通订单的结果。下方的本地实验再加入 JSON、测试、日志与异步任务。',
'boost::asio::post(io,[&local]{ use(local); }); // 可能悬空','boost::asio::post(io,[value=local]{ use(value); });','','int price(int n){return n*2;}',
'std::cout << price(x);','每张票 2 元，输出购买 x 张的金额。本地项目的异步回调调用同一函数。','4|8;0|0;9|18','提取请求里的票数|4|调用计价函数并返回结果','O(1)，一次整数乘法。','O(1)。',
'异步票价服务收到文本 {"count":4}，应使用哪个库解析 JSON 并读取 count 字段？|nlohmann/json|spdlog|GoogleTest|nlohmann/json 负责解析结构化数据。拿到数值后还要检查张数是否在业务范围内。spdlog 负责日志，GoogleTest 用来验证结果。',
'调用 boost::asio::post(io, callback) 并顺利返回，是否就能断言 callback 已经执行完毕？|否|是|仅在 Linux 上是|post 把任务提交给执行器。在本课的单线程事件循环中，后面的 io.run() 才会驱动回调执行，提交和完成是两个不同的时刻。',
'要先验证“每张票 2 元，购买 4 张应收 8 元”的规则，以下哪一项最适合单独做单元测试？|无副作用的计价函数|日志颜色|系统调度次序|计价函数只依赖传入的张数。直接断言 price(4) 等于 8，再加上 price(0) 等于 0 的边界测试，就能独立验证业务规则。',{
  reason: '本地程序先用 GoogleTest 验证计价规则，再用 nlohmann/json 取出张数。`boost::asio::post` 提交任务，`io.run()` 驱动事件循环。任务执行时调用 price，并通过 spdlog 写出结果，整个示例无需打开网络端口。',
  pitfall: '`post` 返回表示任务已经提交，不保证它已经执行完毕。按引用捕获即将离开作用域的局部变量可能导致悬空引用。这里只有一个张数，用 `[n]` 保存副本就足够。',
  guide: '将网页里的 x 分别改成 0 和 4，对照本地测试中的两个预期结果。找到提交任务和实际打印日志的两行代码。',
  hint: '只需实现计价规则，按题面输出金额。JSON 解析、日志和事件循环都留在本地项目中完成。',
  method: '把固定单价 2 与张数 x 相乘。在网页输出这个整数即可。本地程序会在核对输入后调用相同的 price 函数，把返回值写入日志。'
});
practice(185,'手写二叉堆上浮','SL.con.2 ES.65',
'大顶堆是一棵完全二叉树，每个父节点都不小于自己的孩子，所以最大值在根上。用下标从 0 开始的数组保存堆时，非根节点 i 的父节点下标是 `(i-1)/2`。新值放到数组末尾后，只可能破坏它到根这条路径上的大小关系。',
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
'用从 0 开始的数组下标存储二叉堆，下标 3 的节点对应哪个父节点下标？|1|0|2|非根节点 i 的父节点下标为 (i−1)/2，使用整数除法。代入 3，得到 (3−1)/2=1。',
'让新元素沿二叉堆向上移动时，如果已经到达下标 0，下一步应该怎么办？|停止|继续向上|转到末项|根节点没有父节点。先判断 i>0 可以在到达根时直接停止，也能避免无符号下标减一时发生回绕。',
'在含 n 个元素的二叉堆末尾追加新值，只计算上浮过程。最坏情况下，经过的层数随 n 以什么量级增长？|O(log n)|O(n²)|O(n)|完全二叉树每向下一层，最多可容纳的节点数约翻一倍。沿父节点一路走到根，只需经过对数量级的层数。',{
  reason: '把 9 放到 [6,4,2] 的末尾。9 先与父节点 4 交换，到达下标 1，再与根节点 6 交换，到达下标 0。整个上浮过程只检查了两条父子关系。',
  pitfall: '先判断 `i > 0`，确认当前节点有父节点，再计算父下标。尤其当 i 是无符号整数时，若 i 为 0，表达式 `i-1` 会绕回很大的正数。',
  guide: '先预测 x 为 4、6、9 时分别交换几次。示例用优先队列核对堆顶，若要检查每一条父子关系，还要逐个查看数组里的节点。',
  hint: '将新元素追加到末尾。只要它比父节点大，就交换并继续向上。它与父节点相等时已经满足堆的要求。',
  method: '从追加位置 3 出发，沿父节点下标向上比较，直到到达根或父节点不小于新值。输出根节点，并用 priority_queue 的 top() 对照最大值。'
});
practice(186,'原子计数与内存序','CP.101 CP.2',
'两个线程同时给一个普通计数器加一，读取旧值和写回新值可能交错。`std::atomic<int>` 的 `fetch_add` 把读取、加法和写回合成一次不可分割的操作，返回修改前的值。只需要独立计数时，可以考虑 `std::memory_order_relaxed`。',
'count.store(count.load()+1); // 多线程可能丢更新','count.fetch_add(1,std::memory_order_relaxed);','atomic','',
`std::atomic<int> count{x};
int before=count.fetch_add(1,std::memory_order_relaxed);
std::cout << before+count.load(std::memory_order_relaxed);`,'原子计数器初值 x，执行一次 fetch_add(1)，求返回值与更新后计数的和。','4|9;0|1;9|19','记录原值后完成一次原子加一|4 5|把旧值和新值相加','一次原子操作和一次读取。','O(1)。',
'原子计数器的值为 4。调用 count.fetch_add(1) 后，该函数本身返回的是哪一项？|原值|新值|地址|fetch_add 返回这次修改之前的值 4，并把计数器更新为 5。若要得到更新后的值，可以用返回值加上本次增量。',
'对原子计数器执行 fetch_add(1, std::memory_order_relaxed)。下面哪一项仍然有保证？|当前操作的原子性|所有其他数据可见|全局互斥|同一原子对象上的读改写仍不可分割，但 relaxed 本身不会让其他普通变量的写入自动对另一个线程同步可见。',
'两个窗口都需要先检查库存，再扣减余票并写入对应订单。这些步骤必须作为一个整体完成，优先考虑哪种同步方法？|同一互斥锁|两个无关原子计数|只用 volatile|用同一把互斥锁保护检查、扣减和记录，使其他窗口不能在这些步骤之间插入操作。把不同字段分别设成原子变量，仍无法自动保证整组操作的完整性。',{
  reason: '网页示例在单线程里核对返回值。初值为 4 时，`fetch_add(1)` 先取得旧值 4，再把计数变成 5，随后读到 5，因此输出 9。多线程中，另一个线程可能在这两次操作之间再次增加计数。',
  pitfall: '两个独立的原子操作不一定能合成一个不可分割的动作。若两个线程都先 `load()` 得到 4，再各自 `store(5)`，最终就少加了一次。库存和订单要共同更新时，应先考虑同一把互斥锁。',
  guide: '令 x 为 0，分别预测 `before` 和最后一次 load 的值。再想想另一个线程在两次操作之间加一时，哪一个值可能改变。',
  hint: '区分“原子操作返回的旧值”和“随后读取的新值”。本题没有其他线程同时修改计数。',
  method: '用 x 初始化计数器。把 fetch_add 的返回值保存在 before 中，再读取计数器更新后的值。输出两者之和，也就是 x+(x+1)。'
});
practice(187,'用 optional 表达订单状态','F.20 SL.str.2',
'订单状态里，已支付 0 元和仍在等待支付是两种不同的情况。`std::optional<int>` 既能保存一个整数，也能表示当前没有金额。先用 `has_value()` 检查是否存在，再用 `*amount` 取出具体值。',
'if(amount.value_or(0)) // 把零元订单误判为缺失','if(amount.has_value())','optional string_view type_traits','',
`std::string_view state=x==9 ? "pending" : "paid";
std::optional<int> amount;
if(state=="paid") amount=x;
if constexpr(std::is_integral_v<decltype(x)>) {
    std::cout << (amount.has_value() ? *amount+1 : 0);
}`,'9 代表待支付，其余输入代表已支付的金额。待支付输出 0，已支付输出金额加一。','0|1;9|0;4|5','零元订单仍保存有效金额|已支付|存在值时金额加一','O(1)，状态字符串长度固定。','O(1)。',
'已有 std::optional<int> amount{0}。调用 amount.has_value() 时，它是否被视为有值？|有|无|无法判断|构造时传入的整数是 0，这仍是一个有效值。has_value() 检查内部是否存放了对象，不会把这个整数当作真假条件。',
'付款状态来自运行时读入的订单。要根据它决定是否给 optional 写入金额，应该使用哪种分支？|普通 if|consteval|static_assert|状态只有读入订单后才能知道，普通 if 可以在运行时检查。consteval 和 static_assert 则对编译时求值有要求，不能替代这一判断。',
'下面哪一项适合用 if constexpr 配合类型特征进行判断？|静态类型|键盘输入|网络延迟|if constexpr 的条件必须是编译时可确定的常量表达式。类型特征可以判断某个类型是否为整数，而键盘输入和实际网络延迟要到运行时才知道。',{
  reason: '本题用 9 代表待支付，其他输入代表已支付金额。`state` 是借用字符串字面量的视图。只有已支付时才给 amount 赋值。输出时将有效金额加一，给待支付状态单独保留编码 0。',
  pitfall: '`value_or(0)` 在没有值时返回 0，已保存的金额也可能恰好为 0。若用它判断是否已付款，零元订单就会被误判。判断运行时订单状态应使用普通 if。',
  guide: '比较 x 为 0 和 9 时的结果。`if constexpr` 检查的是 x 的静态类型，改变输入值并不会改变这次类型判断的结果。',
  hint: '先确定是否已支付，再对存在的金额进行编码。即使已支付的金额为 0，也不能走待支付分支。',
  method: '把输入 9 映射到待支付状态，保持 optional 为空。其他输入直接作为已支付金额保存。有金额时输出金额加一，否则输出 0。'
});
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
