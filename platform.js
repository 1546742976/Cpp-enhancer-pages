// Append after the existing collections so saved lesson IDs remain stable.
const platformStart = problems.length;
const platformLessons = [];
function addPractice(source, id, url, name, topic, statement, tests, {concept, reason, pitfall, method}, guide, demo, expected, hint, body, trace, time, space, headers=[]) {
  const program = body => [...new Set(['iostream', ...headers])].map(h=>'#include <'+h+'>').join('\n')+
    '\n\nusing namespace std;\n\nint main() {\n'+body.split('\n').map(line=>'    '+line).join('\n')+'\n}\n';
  platformLessons.push({source,id,url,topic});
  problems.push([name,statement,...tests]);
  lessons.push([concept,trace[0]]);
  demos.push({code:program(demo),expected,hint,reason,pitfall,guide});
  solutions.push({method,code:program(body),trace,time,space});
}
addPractice('LeetCode','121','https://leetcode.com/problems/best-time-to-buy-and-sell-stock/','买卖股票的最佳时机','前缀最小值',
'本站输入一行非负整数，依次表示每天的价格。最多进行一次先买后卖的交易，输出能赚到的最大差价。没有正收益时输出 0。',
['8 3 6 2 9|7','5 4 1|0','4|0','3 3 3|0','1 9 2|8'],
{
  concept: '如果今天卖出，最佳买入价就是此前几天的最低价。扫描价格时，用 `low` 记录这个最低价，用 `best` 记录已经能获得的最大利润。',
  reason: '对每一天，先算今天卖出的差价，再更新最低价，为以后卖出做准备。只保存两个量，无须枚举所有买卖日期。',
  pitfall: '直接用整个数组的最大值减最小值可能颠倒买卖顺序。若价格持续下跌，允许不交易，因此最大利润从 0 开始。',
  method: '用第一天的价格初始化 low，最优利润 best 从 0 开始。每读一个价格，先用 price − low 更新 best，再用这个价格更新 low。最后输出 best。'
},
'输出从第 1 天到第 5 天的历史最高利润。把最后的 9 改成 4。第 4 天虽然刷新了最低买价，最后一天还能刷新最高利润吗？',
`int low = 8, best = 0;
cout << best;
for (int today : {3, 6, 2, 9}) {
    // 先用此前的最低价计算今天卖出的收益，再记录新的最低价。
    best = max(best, today - low);
    low = min(low, today);
    cout << " " << best;
}`,'0 0 3 3 7','若已经确定在今天卖出，需要保留此前每一天的价格吗？',
'int price; cin >> price;\nint low=price, best=0;\nwhile (cin >> price) {\n    // 先检查今天卖出的利润，再将今天的价格纳入最低价。\n    best=max(best,price-low);\n    low=min(low,price);\n}\ncout << best;',
['第 1 天价格为 8，low = 8，best = 0。第 2 天降至 3，买入候选价更新为 3。','第 3 天卖出可得 6 − 3 = 3。第 4 天价格降至 2，第 5 天卖出可得 9 − 2 = 7，最终输出 7。'],'O(n)，价格只读一次。','O(1)，保存两个状态。',['algorithm']);
addPractice('LeetCode','136','https://leetcode.com/problems/single-number/','只出现一次的数字','位运算',
'输入一行非空整数序列。恰有一个数出现一次，其余各数都出现两次。在线性时间和常量额外空间内找出单独出现的数。',
['6 3 6 8 8|3','-5|-5','0 4 4|0','-2 0 -2 0 -9|-9'],
{
  concept: '按位异或有两个常用性质。`x ^ x` 等于 0，`x ^ 0` 等于 x。若恰好一个数出现一次，其他数各出现两次，把全部输入异或就能找出只出现一次的数。',
  reason: '异或满足交换律和结合律。即使相同的数不相邻，也可以在分析时重新配对，每一对都抵消为 0。',
  pitfall: '这个解法依赖出现次数的约束。若有两个只出现一次的数，得到的是它们的异或结果，不能直接还原其中任何一个。',
  method: '将 result 初始化为 0，依次把每个输入与 result 做按位异或。所有成对的数相互抵消，最后输出 result。'
},
'每一步输出当前的异或结果。动画把最后两个 8 合在一步，程序会多显示一个中间值。把两个 8 一起换成两个 12，最后一项会改变吗？',
`int result = 0;
const int numbers[]{6, 3, 6, 8, 8};
for (int x : numbers) {
    result ^= x; // 同一个数异或两次，效果相互抵消，即使两次不相邻。
    cout << result << " ";
}`,'6 5 3 11 3','把一个整数与同一个数连续异或两次，原来的哪些二进制位会改变？',
'int result=0;\nfor (int x; cin >> x;) {\n    // 成对的输入对最终异或结果没有影响。\n    result ^= x;\n}\ncout << result;',
['从 0 开始，依次异或 6、3、6，累计值分别为 6、5、3。','再异或两个 8，先得到 11，再回到 3。成对出现的 6 和 8 均已抵消。'],'O(n)，每项一次异或。','O(1)。');
addPractice('洛谷','P1428','https://www.luogu.com.cn/problem/P1428','小鱼比可爱','频数统计',
'输入 n（1 至 100）及从左到右的 n 个评分（0 至 10）。对每个位置，输出其左侧评分严格低于它的数量。',
['5\n2 1 2 4 2|0 0 1 3 1','1\n0|0','3\n5 5 5|0 0 0','4\n0 2 4 10|0 1 2 3'],
{
  concept: '评分只可能是 0 到 10。用长度为 11 的计数数组 `seen` 记录已经读过的各个评分出现了多少次。读到当前评分时，只累加比它低的那些计数。',
  reason: '不论左边有多少条鱼，查询时最多检查 10 种更低的评分。处理当前鱼后再把它记入频次表，下一次查询时它就属于左侧了。',
  pitfall: '“严格低于”不包括同分。当前评分为 0 时，没有任何更低的评分，累加循环应当一次也不执行。',
  method: '将 11 个评分的出现次数初始化为 0。每读一个评分 score，就累加 seen 中下标小于 score 的各项并输出，随后给 seen[score] 加 1。'
},
'程序依次输出每条鱼左侧评分更低的数量。把最后一个 2 改为 3，哪些原本同分的鱼也应算入最后一项？',
`int seen[11]{};
const int scores[]{2, 1, 2, 4, 2};
for (int score : scores) {
    int lower = 0;
    // 只统计左侧的低分。同分不计入当前结果。
    for (int i = 0; i < score; ++i) lower += seen[i];
    cout << lower << " ";
    ++seen[score]; // 处理下一条鱼时，当前鱼才属于左侧。
}`,'0 0 1 3 1','如果当前评分为 3，应该累加数组中哪几个下标？需要包括下标 3 吗？',
'int n; cin>>n;\nint seen[11]{};\nwhile(n--) {\n    int score; cin>>score;\n    int lower=0;\n    for(int i=0;i<score;++i) lower+=seen[i];\n    cout<<lower<<" ";\n    // 输出当前结果后，更新频次，供右侧的鱼查询。\n    ++seen[score];\n}',
['前两条鱼的评分是 2、1，左侧都没有评分更低的鱼，分别输出 0。第 3 条评分为 2，左侧只有 1 更低，输出 1。','第 4 条评分为 4，前面三个都更低。第 5 条评分为 2，仍只有一个 1 更低。结果为 0 0 1 3 1。'],'O(11n)，固定评分范围下为 O(n)。','O(11)，即 O(1)。');
addPractice('洛谷','P1567','https://www.luogu.com.cn/problem/P1567','统计天数','连续段扫描',
'输入天数 n（至少 1）和 n 个每日最高温度。选取相邻的一段日期，使每天都比前一天更热，输出这段日期最多包含多少天。',
['7\n2 4 4 5 7 1 3|3','1\n8|1','4\n8 6 4 2|1','4\n1 2 3 4|4'],
{
  concept: '用 `run` 保存以今天为终点的连续升温天数。今天的温度严格高于昨天时，加 1。否则从今天开始新的一段，长度回到 1。每一步都用 `best` 记录最长的一段。',
  reason: '每一段连续升温都有一个结束日期。依次检查每一天作为终点时的最长长度，就不会遗漏整体最优的那一段。',
  pitfall: '温度相同也会中断严格上升。中断时今天仍可作为下一段的第一天，所以长度从 1 开始。只有一天的输入也要输出 1。',
  method: '先读第一天的温度，当前连续段和历史最长段都初始化为 1。此后每天与前一天比较，严格上升时延长当前段，否则从 1 重新计数。每轮都更新最长天数。'
},
'观察两个 4 相邻时 `run` 为什么回到 1。把第二个 4 改成 5，再把紧随其后的 5 改成 6，最长的一段会增加几天？',
`int yesterday = 2, run = 1, best = 1;
for (int today : {4, 4, 5, 7, 1, 3}) {
    if (today > yesterday) ++run;
    else run = 1; // 持平或降温时，今天是新的一段的第 1 天。
    best = max(best, run);
    yesterday = today;
}
cout << best;`,'3','同一组数据里，最后一段可能很短。怎样记住此前已经出现过的最长连续段？',
'int n,previous; cin>>n>>previous;\nint run=1,best=1;\nfor(int i=1;i<n;++i){\n    int today; cin>>today;\n    // 同温或降温都会结束原来的连续段。\n    run=today>previous ? run+1 : 1;\n    best=max(best,run); previous=today;\n}\ncout<<best;',
['温度从 2 上升到 4，当前长度为 2。另一个 4 与前一天持平，长度回到 1。','此后的 4、5、7 构成连续 3 天。温度降到 1 后重新计数，最后一段只有 2 天，所以输出 3。'],'O(n)，每个温度只处理一次。','O(1)。',['algorithm']);
addPractice('牛客','HJ3','https://www.nowcoder.com/practice/3245215fffb84b7b81285493eae92ff0','明明的随机数','有序集合',
'输入 n，然后输入 n 个正整数。相同数只保留一次，按数值从小到大逐行输出。',
['6\n12 4 7 4 12 1|1\n4\n7\n12','1\n5|5','3\n8 8 8|8','4\n9 6 3 1|1\n3\n6\n9'],
{
  concept: '要同时去重和升序输出，可以用 `std::set<int>`。依次插入每个整数，相同的键只保留一份。读完后按默认顺序遍历集合即可。',
  reason: '有序集合在插入时就维护键的顺序。再次插入已有键，不会增加集合大小。若只需判断是否出现过且不要求顺序，也可以考虑哈希集合。',
  pitfall: '第一项输入是后续整数的个数，本身不属于待去重的序列。`std::unordered_set` 虽能去重，却不能保证升序遍历。',
  method: '将 n 个整数依次插入 std::set<int>。重复键不会再次插入，最后用范围 for 依照集合顺序逐行输出。'
},
'四次插入分别对应动画的四步。先预测第三次插入之后集合的大小，再把最后的 1 改成 7，观察最终输出。',
`set<int> values;
values.insert(12);
values.insert({4, 7});
values.insert({4, 12}); // 两个数都在集合中，重复插入不会增加元素。
values.insert(1);
for (int x : values) cout << x << " ";`,'1 4 7 12','能否在每次插入时就只保留一种键，同时让最后一次遍历自然按升序进行？',
'int n; cin>>n;\nset<int> values;\nwhile(n--){int x; cin>>x; values.insert(x);}\n// 默认的整数集合按从小到大的顺序遍历。\nfor(int x:values) cout<<x<<char(10);',
['依次插入 12、4、7，集合中的键按 4、7、12 排列。再次插入 4 和 12，大小不变。','最后插入 1。按键依次遍历，逐行输出 1、4、7、12。'],'O(n log(u+1))，u 为不同整数数目。','O(u)。',['set']);
addPractice('牛客','HJ10','https://www.nowcoder.com/practice/eb94f6a5b2ba49c6ac72d40b5ce95f50','字符个数统计','字符集合',
'读入一行 ASCII 字符，区分大小写并统计不同字符的数量。本站练习保留行内空格，行末换行符不计入。',
['cabca|3','aaaa|1','aAa|2','x x|2'],
{
  concept: '标准 ASCII 编码范围是 0 至 127。用 `bool seen[128]{}` 记录每个编码是否已经出现，首次读到某个字符时才增加不同字符数。',
  reason: '相同字符总是访问同一个位置。在数组中标记之后，再出现多少次也不会重复计数。题目要求区分大小写，A 和 a 对应两个不同的编码。',
  pitfall: '用 `std::getline` 才能保留行内空格。此处 128 个位置只适用于题目保证的 ASCII 输入，不能直接用于任意 UTF-8 文本。',
  method: '用 getline 读整行，准备 128 个初始为假的标记。依次按字符编码查表，只在尚未标记时设置标记并增加计数。'
},
'依次输出读完每个字符后的种类数。把 `cabca` 的最后一个字符换成大写 A，比较最后两项。',
`bool seen[128]{};
int count = 0;
for (unsigned char c : string("cabca")) {
    // 题目只使用 ASCII 字符，直接用字符编码标记是否出现过。
    if (!seen[c]) {
        seen[c] = true;
        ++count;
    }
    cout << count << " ";
}`,'1 2 3 3 3','每次读到一个字符时，怎样判断它是第一次出现，还是已经被计入答案？',
'string line; getline(cin,line);\nbool seen[128]{}; int count=0;\nfor(unsigned char c:line){\n    if(!seen[c]){\n        // 只有从未出现过的字符才增加计数。\n        seen[c]=true; ++count;\n    }\n}\ncout<<count;',
['读到 c、a、b 时，对应位置尚未标记，计数依次变为 1、2、3。','后续 c 和 a 都出现过，计数保持为 3。'],'O(n)，遍历输入字符。','O(n)，保存输入行。额外标记数组只占 O(1)。',['string']);

const classicStart = problems.length;
addPractice('牛客','NC65','https://www.nowcoder.com/practice/c6c7742f5ba7442aada113136ddea0c3','斐波那契数列','动态规划',
'输入 n（1 至 40）。第 1、2 项都是 1，之后每一项等于前两项之和。输出第 n 项。',
['6|8','1|1','2|1','40|102334155'],
{
  concept: '斐波那契数列的第 i 项等于前两项之和。第 1、2 项都为 1，计算下一项时只需要保留相邻的两个旧值。把它们命名为 `a` 和 `b`。',
  reason: '每轮先算 `next = a + b`，再用原来的 b 覆盖 a，用 next 覆盖 b。这样两个变量始终保存最近的两项，额外空间保持不变。',
  pitfall: '如果先执行 `a = b` 再计算下一项，两项就变成相同的值。还要单独核对 n 为 1 或 2 时，循环是否能正确跳过。',
  method: '用 a = 1 和 b = 1 表示前两项。从第 3 项开始先计算 next = a + b，再依次更新 a 和 b。若 n 不超过 2，循环不会执行，直接输出 1。'
},
'先预测 `a = 1, b = 2` 的下一对数。再将 b 改为 3，检查赋值的先后顺序。',
'int a=1,b=2;\n// 先保存两项之和，再更新两个旧值。\nint next=a+b; a=b; b=next;\ncout<<a<<" "<<b;','2 3','到第 i 轮结束时，哪个变量应该保存数列的第 i 项？',
'int n; cin>>n;\nint a=1,b=1;\nfor(int i=3;i<=n;++i){\n    // 每轮开始时，a 和 b 分别是第 i−2 和第 i−1 项。\n    int next=a+b; a=b; b=next;\n}\ncout<<b;',
['前两项都为 1。第 3 项是 2，保存的相邻两项变为 1、2。再算一次得到 2、3。','第 5 项为 2 + 3 = 5，第 6 项为 3 + 5 = 8，所以输出 8。'],'O(n)。','O(1)。');
addPractice('LeetCode','35','https://leetcode.com/problems/search-insert-position/','搜索插入位置','二分查找',
'第一行输入目标整数，第二行输入严格递增的非空整数序列。输出目标已有的位置，或插入后保持升序的位置，下标从 0 开始。',
['6\n2 4 8 13|2','4\n2 4 8|1','0\n2|0','10\n2 6|2'],
{
  concept: '在严格递增的数组中，已有目标的位置和目标应该插入的位置，都等于第一个大于等于目标的下标。若所有元素都更小，就返回数组长度。',
  reason: '在 `[lo, hi)` 里查找，若中点元素小于目标，可以排除中点及左边。否则中点仍可能是答案，把 hi 设为 mid，保留这个边界。',
  pitfall: '不能把右边界写成 `mid - 1`。例如目标恰好是中点元素时，它自己就是正确答案。空区间代表两个边界最终重合。',
  method: '从下标区间 [0, n) 开始二分。若中点值小于目标，左端越过中点。否则把右端设为中点。两端相遇时的位置就是答案。'
},
'示例只执行一次二分。将 `key` 从 6 改成 9，比较两次运行后剩下的候选区间。',
'int a[]={2,4,8,13},key=6,lo=0,hi=4;\nint mid=(lo+hi)/2;\n// 中点元素不小于目标时，mid 仍可能是最终边界。\nif(a[mid]<key) lo=mid+1; else hi=mid;\ncout<<lo<<" "<<hi;','0 2','目标比数组最后一项还大时，最终返回值是否可以等于数组长度？',
'int key,x; cin>>key; vector<int> a;\nwhile(cin>>x) a.push_back(x);\nint lo=0,hi=a.size();\nwhile(lo<hi){\n    int mid=lo+(hi-lo)/2;\n    // 下标小于 lo 的元素都已经确定小于目标值。\n    if(a[mid]<key) lo=mid+1; else hi=mid;\n}\ncout<<lo;',
['在 2、4、8、13 中查找 6。初始区间为 [0, 4)，中点下标 2 对应 8，右边界改为 2。','新中点下标 1 对应 4，左边界变为 2。两个边界重合，6 应插在下标 2。'],'查找 O(log(n+1))，含读入 O(n)。','O(n) 保存数组，查找额外 O(1)。',['vector']);
addPractice('牛客','NC19','https://www.nowcoder.com/practice/459bd355da1549fa8a49e350bf3df484','连续子数组的最大和','动态规划',
'读入一行非空整数序列，输出所有非空连续片段中的最大和。本站保证总绝对值和不超过 64 位有符号整数范围。',
['-3 4 -1 5 -8|8','-7 -2 -9|-2','0|0','5 -9 6|6'],
{
  concept: '用 `ending` 表示必须以当前数结尾的最大连续段和。读到 x 时，当前连续段可以从 x 重新开始，也可以把 x 接到上一段后面。比较这两种结果，再用 `best` 记录所有结尾中的最大值。',
  reason: '若之前的最大结尾和为负，接上它只会比单独取 x 更差。若它为正，就可以保留下来。这个逐项递推称为 Kadane 算法。',
  pitfall: '题目要求选非空区间，不能把最大值一律初始化为 0。对于全部为负数的输入，答案是其中最大的负数。',
  method: '用第一个数初始化 ending 和 best。之后每次读到 x，先把 ending 更新为 x 和 ending + x 中的较大值，再用它更新 best。用 long long 存储区间和。'
},
'把 `x` 从 −1 改成 −8。用 `ending` 记录的当前结果和 `best` 记录的历史结果，哪一个会跟着下降？',
'int ending=4,best=4,x=-1;\n// 先决定从 x 开始，还是把它接在原连续段之后。\nending=max(x,ending+x);\ncout<<ending<<" "<<max(best,ending);','3 4','如果一个最优连续片段在数组中间就结束了，程序需要哪个变量记住它？',
'long long x; cin>>x;\nlong long ending=x,best=x;\nwhile(cin>>x){\n    // 比较单取当前元素与延续前段两种结果。\n    ending=max(x,ending+x); best=max(best,ending);\n}\ncout<<best;',
['从 −3 开始，读到 4 时重新开始，ending 和 best 均为 4。读到 −1 时，当前和变为 3，历史最大值仍为 4。','再加上 5，当前和与最大值都变为 8。最后的 −8 使 ending 降为 0，但 best 保留 8。'],'O(n)。','O(1)。',['algorithm']);
addPractice('LeetCode','733','https://leetcode.com/problems/flood-fill/','图像渲染','图搜索',
'输入行数 R、列数 C、从 0 开始的起点行列和新颜色，再输入 R×C 个整数。把起点所在的四邻接同色块涂为新颜色，逐行输出图像。',
['2 3 0 0 9\n1 1 0\n0 1 1|9 9 0\n0 9 9','1 2 0 0 1\n1 1|1 1','2 2 1 1 3\n1 0\n0 1|1 0\n0 3','1 1 0 0 0\n7|0'],
{
  concept: '从指定像素出发，只向上下左右探索颜色等于起点原色的邻居。每发现一个新像素，就把它改成目标色并放入队列。队列清空时，与起点连通的同色区域全部完成改色。',
  reason: '只要新旧颜色不同，立即改色就兼有“已经访问”的作用。同一个像素即使与多个已处理像素相邻，也只会被放进队列一次。',
  pitfall: '新旧颜色相同就可以直接输出图像。若此时仍用颜色变化标记访问，程序将无法区分已访问和未访问的像素。',
  method: '保存起点颜色。若新旧颜色不同，给起点改色并入队。每次取出一个位置，检查四个方向，给范围内仍是原色的邻居改色后入队。最后逐行输出矩阵。'
},
'从左上角开始把同色像素改成 9。把第二行中间的 1 改成 0，右下角仍是原色，它能被染到吗？',
`vector<vector<int>> image{{1, 1, 0}, {0, 1, 1}};
int original = image[0][0], color = 9;
int rows = image.size(), cols = image[0].size();
int dr[]{0, 0, 1, -1}, dc[]{1, -1, 0, 0};
queue<pair<int, int>> q;
if (original != color) {
    image[0][0] = color;
    q.push({0, 0});
}
while (!q.empty()) {
    auto [row, col] = q.front();
    q.pop();
    for (int d = 0; d < 4; ++d) {
        int nr = row + dr[d], nc = col + dc[d];
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        if (image[nr][nc] != original) continue;
        image[nr][nc] = color; // 先染色再入队，同一像素不会被重复访问。
        q.push({nr, nc});
    }
}
for (const auto& row : image) {
    for (int pixel : row) cout << pixel << " ";
    cout << "\\n";
}`,'9 9 0\n0 9 9','颜色和起点相同、却被其他颜色隔开的像素应当改色吗？应该从哪里开始搜索？',
'int r,c,s,t,color; cin>>r>>c>>s>>t>>color;\nvector<vector<int>> a(r,vector<int>(c));\nfor(auto& row:a) for(auto& x:row) cin>>x;\nint old=a[s][t]; queue<pair<int,int>> q;\nif(old!=color){a[s][t]=color; q.emplace(s,t);}\nint dr[]={1,-1,0,0},dc[]={0,0,1,-1};\nwhile(!q.empty()){\n    auto [i,j]=q.front(); q.pop();\n    for(int k=0;k<4;++k){\n        int y=i+dr[k],x=j+dc[k];\n        if(y>=0 && y<r && x>=0 && x<c && a[y][x]==old){\n            // 入队时立刻改色，用新颜色标记已经访问的像素。\n            a[y][x]=color; q.emplace(y,x);\n        }\n    }\n}\nfor(auto& row:a){for(int x:row) cout<<x<<" "; cout<<char(10);}',
['起点 (0, 0) 的原色是 1，先改成 9。右侧的 (0, 1) 也是 1，可以继续。','再沿 (1, 1)、(1, 2) 染色。原色为 0 的位置不变，两行结果为 9 9 0 和 0 9 9。'],'O(RC)。','O(RC)，网格与队列。',['vector','queue','utility']);
addPractice('洛谷','P1873','https://www.luogu.com.cn/problem/P1873','砍树','二分查找',
'输入树数 n、所需木材 M，随后输入 n 个树高。锯片固定在整数高度 h，只收集每棵树高于 h 的部分。保证有解，求仍能收集至少 M 的最高高度。',
['3 6\n3 8 10|6','1 5\n5|0','3 3\n4 4 4|3','3 2000000000\n1000000000 1000000000 1000000000|333333333'],
{
  concept: '锯片高度为 h 时，一棵高度为 x 的树能提供 `max(0, x - h)` 的木材。h 越高，木材总量不会增加。满足最低需求的高度都在较低的一侧，因此可以二分查找最大的可行高度。',
  reason: '某个高度足够时，把它保留为候选下界，继续检查更高的位置。若不够，更高的位置也一定不够，应缩小上界。',
  pitfall: '当区间只剩相邻的两个整数，且可行时会保留中点为下界，就要取偏右的中点，避免区间始终不变。总木材量还要用足够宽的整数保存。',
  method: '在 0 与最高树高之间二分，取偏右中点。累加每棵树超过该高度的部分，若总量达到要求，就把下界移到中点，否则把上界移到中点减 1。'
},
'把 `h` 从 6 调到 7，分别计算三棵树的贡献。如果需要 6 单位木材，哪一个高度仍可行？',
'int h=6,sum=0;\n// 树高不足 h 时，这棵树的贡献为 0。\nfor(int x:{3,8,10}) sum+=max(0,x-h);\ncout<<sum;','6','固定 h 后，如何在一次遍历中判断是否能得到足够多的木材？',
'int n; long long need; cin>>n>>need;\nvector<long long> trees(n); for(auto& x:trees) cin>>x;\nlong long lo=0,hi=*max_element(trees.begin(),trees.end());\nwhile(lo<hi){\n    long long mid=lo+(hi-lo+1)/2,wood=0;\n    for(auto h:trees) wood+=max(0LL,h-mid);\n    // 目前的高度可行，保留它并继续检查更高的位置。\n    if(wood>=need) lo=mid; else hi=mid-1;\n}\ncout<<lo;',
['三棵树高 3、8、10，锯片高度为 6 时贡献 0、2、4，总量为 6，恰好满足需求。','提高到 7 后总量是 0 + 1 + 3 = 4，高度再增加也不会变多，因此最高可行高度为 6。'],'O(n log(H+1))，H 为最高树高。','O(n)。',['vector','algorithm']);
addPractice('洛谷','P1048','https://www.luogu.com.cn/problem/P1048','采药','动态规划',
'输入总时间 T、药材数 m，再输入每种药材的耗时与价值。每种至多采一次，在不超时的前提下输出最大总价值。',
['5 3\n2 4\n3 5\n4 8|9','3 1\n4 10|0','6 1\n2 4|4','4 2\n2 3\n2 3|6'],
{
  concept: '每株药材只能采一次，属于 0-1 背包问题。用 `best[t]` 记录总耗时不超过 t 能取得的最大价值。对每株药，在“不采”和“采一次后加上剩余时间的最优值”之间取较大者。',
  reason: '更新同一株药时，从大到小枚举可用时间。这样读取的 `best[t - cost]` 仍来自处理这株药之前，不会在一次转移中使用同一株药两次。',
  pitfall: '若改为从小到大更新，较小时间的状态可能已经计入当前药材，再从那里转移就会重复采集。',
  method: '用长度为 T + 1 的数组保存各个时间上限下的最大价值。对每株药，从 T 递减到采集耗时，比较原状态与“较短时间的旧状态加当前价值”，最后读取 best[T]。'
},
'每处理一株药，输出时间上限从 0 到 5 对应的最优值。把第三株的价值从 8 改成 10，哪些位置会随之变化？',
`vector<int> best(6, 0);
auto take = [&](int time, int value) {
    // 倒序更新，较小预算仍保留上一轮的值，不会重复使用同一株药。
    for (int t = 5; t >= time; --t) {
        best[t] = max(best[t], best[t - time] + value);
    }
    for (int x : best) cout << x << " ";
    cout << "\\n";
};
take(2, 4);
take(3, 5);
take(4, 8);`,'0 0 4 4 4 4\n0 0 4 5 5 9\n0 0 4 5 8 9','决定采当前这株药时，除了它自身的价值，还要读取哪一个旧状态？',
'int T,m; cin>>T>>m; vector<int> best(T+1);\nwhile(m--){\n    int cost,value; cin>>cost>>value;\n    // 读取较小时间的旧状态时，当前药材尚未被计入。\n    for(int t=T;t>=cost;--t) best[t]=max(best[t],best[t-cost]+value);\n}\ncout<<best[T];',
['先处理耗时 2、价值 4 的药，时间上限为 5 时可得 4。再加入耗时 3、价值 5 的药，可与前一株组合，价值为 9。','最后一株耗时 4、价值 8，剩余 1 单位时间不能再采其他药，因此最优值仍为 9。'],'O(mT)。','O(T)。',['vector','algorithm']);
addPractice('LeetCode','322','https://leetcode.com/problems/coin-change/','零钱兑换','动态规划',
'第一行是目标金额 A（0 至 10000），第二行给出正整数面额。每种可用无限枚。输出凑足目标最少需要几枚，无法凑出则输出 −1。',
['6\n1 3 4|2','3\n2 4|-1','0\n2|0','8\n4|2'],
{
  concept: '用 `dp[s]` 表示恰好凑出金额 s 至少需要的硬币数。若最后使用面额 c 的硬币，此前必须凑出 `s - c`。在所有可行的面额中，选择 `dp[s - c] + 1` 最小的方案。',
  reason: '金额从小到大计算，较小金额已经得到最优结果。每种硬币可以重复使用，因此构成较小金额的方案中允许已经使用过同一面额。',
  pitfall: '金额 0 需要 0 枚硬币，其他金额最初应标记为不可达。不能简单地优先取最大面额，例如面额为 1、3、4 时凑 6，两个 3 比 4、1、1 更少。',
  method: '把金额 0 的状态设为 0，其余设为大于任何可行枚数的 A + 1。按金额递增枚举可以使用的面额，尝试从较小金额加一枚转移。若目标仍不可达，输出 −1。'
},
'示例比较凑出 6 的两个候选方案。把 `dp2` 改成 1，观察选择面额 4 后是否仍需要更多硬币。',
'int dp3=1,dp2=2;\n// 对照最后使用 3 和最后使用 4 的两个方案。\ncout<<min(dp3+1,dp2+1);','2','目标为 0 时答案是什么？只有面额 2 却想凑出 3 时，怎样表示这种不可达状态？',
'int A; cin>>A; vector<int> coins;\nfor(int c;cin>>c;) coins.push_back(c);\nvector<int> dp(A+1,A+1); dp[0]=0;\nfor(int s=1;s<=A;++s){\n    for(int c:coins) if(c<=s){\n        // 从较小金额的方案再补一枚面额为 c 的硬币。\n        dp[s]=min(dp[s],dp[s-c]+1);\n    }\n}\ncout<<(dp[A]>A ? -1 : dp[A]);',
['用面额 1、3、4 凑 6。金额 2 需两枚 1，金额 3 和 4 各只需一枚。','最后一枚用 3 时，只要再加上金额 3 的一枚，共两枚。用 4 则还需两枚 1，答案为 2。'],'O(Ak)，k 为面额数。','O(A+k)。',['vector','algorithm']);
addPractice('洛谷','P1443','https://www.luogu.com.cn/problem/P1443','马的遍历','图搜索',
'输入棋盘行数、列数、起点行和列（坐标从 1 开始）。马每步在一个方向走两格、另一方向走一格。输出到各格的最少步数，不可达填 −1。',
['3 3 1 1|0 3 2\n3 -1 1\n2 1 4','1 1 1 1|0','1 3 1 2|-1 0 -1','2 3 1 1|0 -1 -1\n-1 -1 1'],
{
  concept: '把棋盘格当作节点，每个合法的马步都对应一条长度为 1 的边。列出行列偏移为 ±1、±2 的八种组合，从起点做广度优先搜索，即可得到到各格的最少步数。',
  reason: '每跳一步距离都恰好增加 1，队列按距离层次访问。新格第一次入队时记录的距离就是最短距离，最终仍未访问的格子保留 −1。',
  pitfall: '题面坐标从 1 开始，数组下标从 0 开始。移动后先检查行和列两个方向的边界，再访问距离表。',
  method: '将起点改为从 0 开始的行列下标，距离设为 0，其余格子设为 −1。按队列顺序检查八种马步，只在新格有效且未访问时更新距离并入队。逐行输出距离表。'
},
'示例单独检查向下 2 格、向右 1 格的走法。把起点下标从 (0, 0) 改为 (1, 1)，判断新位置是否还在 3×3 棋盘内。',
'int row=0,col=0;\n// 本段下标从 0 开始，只检查向下两格、向右一格的移动。\nint y=row+2,x=col+1;\ncout<<(y<3 && x<3);','1','如果目标是输出整张棋盘的最少步数，还需要从每个格子重新执行一遍搜索吗？',
'int r,c,s,t; cin>>r>>c>>s>>t; --s; --t;\nvector<vector<int>> d(r,vector<int>(c,-1));\nqueue<pair<int,int>> q; q.emplace(s,t); d[s][t]=0;\nint dy[]={1,1,-1,-1,2,2,-2,-2},dx[]={2,-2,2,-2,1,-1,1,-1};\nwhile(!q.empty()){\n    auto [i,j]=q.front(); q.pop();\n    for(int k=0;k<8;++k){\n        int y=i+dy[k],x=j+dx[k];\n        if(y>=0 && y<r && x>=0 && x<c && d[y][x]<0){\n            // 首次发现一个格子时就记录它的最少步数。\n            d[y][x]=d[i][j]+1; q.emplace(y,x);\n        }\n    }\n}\nfor(auto& row:d){for(int x:row) cout<<x<<" "; cout<<char(10);}',
['起点 (1, 1) 距离为 0。第一步能到 (2, 3) 和 (3, 2)，分别记为 1。','继续按距离逐层搜索，右下角最少需要 4 步。中心格无法通过马步到达，距离保持为 −1。'],'O(RC)，每格最多尝试八条边。','O(RC)。',['vector','queue','utility']);
addPractice('牛客','NC138','https://www.nowcoder.com/practice/7a71a88cdf294ce6bdf54c899be967a2','矩阵最长递增路径','图搜索与动态规划',
'输入行列数 R、C（本站各为 1 至 200）和整数矩阵。可向四邻格移动且值必须严格变大，求任意起点出发最多经过多少个格子。',
'2 3\n1 2 3\n6 5 4|6;1 1\n9|1;2 2\n3 3\n3 3|1;1 4\n4 3 2 1|4'.split(';'),
{
  concept: '设 `dp[i]` 是以第 i 格为终点的最长严格递增路径长度。每格都可以单独成一条路径，初始长度为 1。若某个相邻格的值更小，就可以在那条路径之后接上当前格。',
  reason: '数值沿路径严格增加，因此路径不可能回到同一格。按格子数值升序处理，所有合法前驱都已确定，无需反复搜索。',
  pitfall: '相同值不能连接。即使两个相邻格在排序后有先后次序，也必须再次检查严格小于的条件。',
  method: '将格子按数值升序排列，所有状态初始为 1。对每个格子，检查四周严格更小的邻居，用邻居的路径长度加 1 更新当前最优值，记录所有格子中的最大值。'
},
'程序按格子的原位置输出以它为终点的最长路径长度。把左下角的 6 改成 5，比较相邻的两个 5 能否继续连接。',
`vector<vector<int>> a{{1, 2, 3}, {6, 5, 4}};
vector<vector<int>> length(2, vector<int>(3, 1));
vector<int> order{0, 1, 2, 3, 4, 5};
// 编号 i 对应第 i/3 行、第 i%3 列。先算原值较小的格子。
sort(order.begin(), order.end(), [&](int i, int j) {
    return a[i/3][i%3] < a[j/3][j%3];
});
int dr[]{0, 0, 1, -1}, dc[]{1, -1, 0, 0};
for (int i : order) {
    int r = i / 3, c = i % 3;
    for (int d = 0; d < 4; ++d) {
        int nr = r + dr[d], nc = c + dc[d];
        if (nr < 0 || nr >= 2 || nc < 0 || nc >= 3) continue;
        if (a[nr][nc] >= a[r][c]) continue; // 只接在严格更小的邻居之后。
        length[r][c] = max(length[r][c], length[nr][nc] + 1);
    }
}
for (const auto& row : length) {
    for (int n : row) cout << n << " ";
    cout << "\\n";
}`,'1 2 3\n6 5 4','如果一个格子四周都没有更小的值，以它为终点的路径最少有多长？',
'int r,c; cin>>r>>c; int n=r*c;\nvector<int> a(n),order(n),dp(n,1);\nfor(int i=0;i<n;++i){cin>>a[i]; order[i]=i;}\nsort(order.begin(),order.end(),[&](int i,int j){return a[i]<a[j];});\nint dy[]={1,-1,0,0},dx[]={0,0,1,-1},best=1;\nfor(int i:order){\n    for(int k=0;k<4;++k){\n        int y=i/c+dy[k],x=i%c+dx[k];\n        if(y<0 || y>=r || x<0 || x>=c) continue;\n        int j=y*c+x;\n        // 按值升序处理，更小的相邻格已完成计算。\n        if(a[j]<a[i]) dp[i]=max(dp[i],dp[j]+1);\n    }\n    best=max(best,dp[i]);\n}\ncout<<best;',
['上排的 1、2、3 可以从左向右连接，三个格子的最优路径长度分别为 1、2、3。','从 3 向下到 4，再向左走过 5 和 6，可经过全部六个格子，结果为 6。'],'O(N log(N+1))，N=RC，排序后邻接扫描 O(N)。','O(N)。',['algorithm','vector']);

const strategyStart = problems.length;
const disjointSet = `vector<int> parent(count), size(count,1);
for(int i=0;i<count;++i) parent[i]=i;
auto root=[&](int x){
    while(x!=parent[x]){
        parent[x]=parent[parent[x]]; // 查找时跳过一层父节点，缩短以后到根的路径。
        x=parent[x];
    }
    return x;
};
auto unite=[&](int a,int b){
    a=root(a); b=root(b);
    if(a==b) return false;
    if(size[a]<size[b]) swap(a,b);
    parent[b]=a; size[a]+=size[b];
    return true;
};`;
addPractice('LeetCode','455','https://leetcode.com/problems/assign-cookies/','分发饼干','贪心',
'第一行给出孩子数 n 和饼干数 m，接下来依次读入 n 个胃口值和 m 个尺寸值。一块饼干只能交给一个孩子，尺寸达到胃口才算满足。输出最多能满足的人数。',
['3 3\n2 4 5\n1 3 5|2','1 0\n2|0','3 2\n2 2 2\n2 2|2','2 1\n5 6\n1|0'],
{
  concept: '分别把孩子的需求和饼干尺寸升序排序。从需求最小的孩子开始，为他选择能满足要求的最小饼干。若当前饼干太小，跳过它，保留当前孩子继续尝试。',
  reason: '若某个最优方案把更大的饼干给了这个孩子，可以把它与当前足够大的小饼干交换。接收更大饼干的孩子仍满足要求，因此满足的人数不会减少。',
  pitfall: '只有成功分配时才推进孩子的下标。饼干太小时，只需试下一块。全部孩子都已满足后就不能再用当前下标访问需求数组。',
  method: '将需求和饼干尺寸分别升序排序。按尺寸从小到大扫描饼干，用 matched 表示下一名孩子的下标。若孩子仍在等待且尺寸足够，给 matched 加 1，最后输出它的值。'
},
'把饼干尺寸从 3 改为 1，再改为 2。比较尺寸小于需求和恰好等于需求的两种结果。',
'int appetite=2, biscuit=3, matched=0;\n// 尺寸不够时跳过这块饼干，孩子等待下一块。\nif(biscuit>=appetite) ++matched;\ncout<<matched;','1','若最小的饼干连当前最小需求都无法满足，它还能满足后面的孩子吗？',
'int n,m; cin>>n>>m; vector<int> needs(n),cookies(m);\nfor(int& x:needs) cin>>x;\nfor(int& x:cookies) cin>>x;\nsort(needs.begin(),needs.end()); sort(cookies.begin(),cookies.end());\nint matched=0;\nfor(int c:cookies){\n    // matched 表示已满足人数，也是下一名待分配孩子的下标。\n    if(matched<n && c>=needs[matched]) ++matched;\n}\ncout<<matched;',
['需求为 2、4、5，饼干尺寸为 1、3、5。第一块太小，已满足人数仍为 0。','尺寸 3 分给需求为 2 的孩子，尺寸 5 分给需求为 4 的孩子。饼干用完，共满足 2 人。'],'O(n log(n+1)+m log(m+1))。','O(n+m)。',['vector','algorithm']);
addPractice('洛谷','P3367','https://www.luogu.com.cn/problem/P3367','并查集','并查集',
'输入元素数 n 和操作数 m，元素编号为 1 至 n。每次输入 z x y：z=1 合并两个元素所在集合，z=2 查询它们是否同组，逐次输出 Y 或 N。',
['4 5\n2 1 2\n1 1 2\n1 2 3\n2 1 3\n2 3 4|N Y N','1 1\n2 1 1|Y','2 3\n1 1 2\n1 2 1\n2 2 1|Y','3 1\n2 1 3|N'],
{
  concept: '并查集用一组树表示互不重叠的集合。每个元素通过 `parent` 记录父节点，根节点的父节点就是它自己。两个元素沿父节点走到同一个根，说明它们属于同一集合。',
  reason: '合并时只把一个根接到另一个根下。把较小的树接到较大的树下，并在查找时缩短到根的路径，可以降低后续查询的代价。',
  pitfall: '不能只比较直接父节点。同一棵树的两个节点可以有不同的父节点。重复合并同一集合时也不能重复累计集合大小。',
  method: '每个元素最初独立成组。查找时沿父节点到根并缩短路径。合并时把较小集合的根挂到较大集合的根下，查询时比较两者的根，输出 Y 或 N。'
},
'合并后，1 的直接父节点是 2，但 1 和 3 的根已经相同。把第二次合并改成 `join(3, 4)`，最后两次查询会怎样变化？',
`int parent[]{0, 1, 2, 3, 4};
auto root = [&](int x) {
    while (parent[x] != x) x = parent[x];
    return x;
};
auto join = [&](int x, int y) {
    parent[root(x)] = root(y); // 只改变根的父节点，原集合的成员仍然连在一起。
};
auto ask = [&](int x, int y) {
    cout << (root(x) == root(y) ? "Y " : "N ");
};
ask(1, 2);
join(1, 2);
join(2, 3);
ask(1, 3);
ask(3, 4);`,'N Y N','合并两个集合之前，为什么必须先查出双方的根？',
'int n,m; cin>>n>>m; int count=n+1;\n'+disjointSet+'\nwhile(m--){\n    int z,x,y; cin>>z>>x>>y;\n    if(z==1) unite(x,y);\n    else cout<<(root(x)==root(y) ? "Y" : "N")<<char(10);\n}',
['四个元素起初各自独立。第一次查询 1 和 2，输出 N。依次合并 1 与 2、2 与 3。','此时 1 和 3 同根，输出 Y。4 仍单独成组，查询 3 和 4 输出 N。'],'O(n+mα(n))，α 为反阿克曼函数。','O(n)。',['vector','algorithm']);
addPractice('LeetCode','77','https://leetcode.com/problems/combinations/','组合','回溯',
'输入 n、k（本站 1≤k≤n≤12）。从 1 至 n 中选 k 个不同数，每行输出一个升序组合，所有组合按字典序排列。',
['4 2|1 2\n1 3\n1 4\n2 3\n2 4\n3 4','1 1|1','3 3|1 2 3','3 1|1\n2\n3'],
{
  concept: '组合只看选中了哪些数。要求每一步新选的数都比前一个大，就能让每个组合只有一种生成顺序。回溯时撤销刚加入的数字，再尝试下一个候选。',
  reason: '若还需选择 need 个数，当前候选 x 到 n 之间至少应包含 need 个可选数。由此可得 `x ≤ n - need + 1`，更大的起点可以直接跳过。',
  pitfall: '每次递归返回后都要恢复原来的选择序列。若没有移除刚才加入的数字，下一条分支会使用错误的前缀。',
  method: '每层从上一个数之后继续枚举，候选值至多为 n − 剩余所需个数 + 1。选满 k 个数时按序输出整组，返回后撤销本次选择，继续尝试下一个数字。'
},
'每个组合连续输出两位数字，与动画一致。把 `n` 改成 5，列出新增的组合，再核对程序输出。',
`const int n = 4;
vector<int> path;
auto search = [&](auto& self, int start) -> void {
    if (path.size() == 2) {
        cout << path[0] << path[1] << " ";
        return;
    }
    for (int x = start; x <= n; ++x) {
        path.push_back(x);
        self(self, x + 1); // 下一位只选更大的数，避免输出 21 这样的重复组合。
        path.pop_back();   // 回到本层，撤销刚才的选择。
    }
};
search(search, 1);`,'12 13 14 23 24 34','要输出字典序最小的组合，第一层应该从哪个数字开始？下层应从哪里接着枚举？',
'int n,k; cin>>n>>k; vector<int> path;\nauto dfs=[&](auto self,int start)->void{\n    int need=k-int(path.size());\n    if(need==0){for(int x:path) cout<<x<<" "; cout<<char(10); return;}\n    for(int x=start;x<=n-need+1;++x){\n        path.push_back(x); self(self,x+1);\n        path.pop_back(); // 返回上一层时撤销刚才的选择，恢复进入此分支前的状态。\n    }\n};\ndfs(dfs,1);',
['当 n = 4、k = 2 时，先固定首项 1，可得到 (1, 2)、(1, 3) 和 (1, 4)。','首项改为 2 时可接 3、4，改为 3 时只能接 4。共输出六个组合。'],'O(k·C(n,k))，包含输出。','O(k)，流式输出。',['vector']);
addPractice('洛谷','P1090','https://www.luogu.com.cn/problem/P1090','合并果子','贪心',
'输入堆数 n 和 n 个正整数重量。每次合并两堆，代价为它们的重量和，合并出的堆可继续参与。求最后合成一堆的最小总代价。',
['4\n2 3 7 9|38','1\n8|0','2\n8 1|9','4\n1 1 1 1|8'],
{
  concept: '每次合并两堆都要支付它们的重量和，新堆还会参与后面的合并。用小顶堆保存当前各堆重量，每轮取最小的两项合并，把新重量重新放回堆中。',
  reason: '把合并过程画成一棵树，一堆原料的重量会按它到根的层数重复计费。在最优合并树中，可以把最轻的两堆放到最深的一对兄弟叶子上而不增加代价，因此可以先合并它们。',
  pitfall: '新堆可能比其他待选堆更轻，不能只对最初的重量排序一次就固定后续配对。总代价可能超过单个重量所需的整数范围。',
  method: '把所有重量放进小顶堆。堆中至少有两项时，连续取出最小的两项，把它们的和计入总费用，再把和放回堆中。只剩一项时输出总费用。'
},
'每次合并后输出累计代价。把重量 9 改成 4，推算第二次合并会选择哪两堆。',
`priority_queue<int, vector<int>, greater<int>> q;
for (int w : {2, 3, 7, 9}) q.push(w);
long long total = 0;
while (q.size() > 1) {
    int a = q.top();
    q.pop();
    int b = q.top();
    q.pop();
    int merged = a + b;
    q.push(merged); // 合出的新堆参与下一轮比较。
    total += merged;
    cout << total << " ";
}`,'5 17 38','合并后的重量既计入当轮费用，又会出现在哪个数据结构里？',
'int n; cin>>n; priority_queue<long long,vector<long long>,greater<long long>> q;\nwhile(n--){long long w; cin>>w; q.push(w);}\nlong long cost=0;\nwhile(q.size()>1){\n    auto a=q.top(); q.pop(); auto b=q.top(); q.pop();\n    cost+=a+b; q.push(a+b); // 把合并产生的新堆放回优先队列，供下一轮比较。\n}\ncout<<cost;',
['先合并 2 和 3，得到重量 5，累计费用为 5。再合并 5 和 7，得到重量 12，累计费用为 17。','最后合并 9 和 12，支付 21，合计 38。此时只剩一堆，停止合并。'],'O(n log(n+1))。','O(n)。',['queue','vector','functional']);
addPractice('牛客','NC26','https://www.nowcoder.com/practice/c9addb265cdf4cdd92c092c655d164ca','括号生成','回溯',
'输入括号对数 n（本站 1 至 6）。每行输出一种合法串，按字典序排列，左括号优先。',
['2|(())\n()()','1|()','3|((()))\n(()())\n(())()\n()(())\n()()()'],
{
  concept: '构造一个合法括号串时，用 `left` 和 `right` 记录已经放入的左右括号数。只要 left 小于 n，就可以追加左括号。只有 right 小于 left 时，才可以追加右括号。',
  reason: '合法括号串的任何前缀中，右括号都不能多于左括号。在构造过程中就检查这个条件，可以提前排除所有无法完成的分支。',
  pitfall: '达到 n 个左括号后，可能还需要继续补右括号。每次递归返回时都要把刚才追加的字符删除，避免影响下一条分支。',
  method: '递归记录已经使用的左右括号数。左括号不足 n 个时先尝试补左括号，右括号少于左括号时再尝试补右括号。每次返回都恢复原前缀，左右各用满 n 个时输出。'
},
'当前前缀为 `()`，左右括号各一个。把 left 改为 2，模拟 `()(`，检查能否再放一个右括号。',
'int left=1,right=1;\n// 只有仍有未匹配的左括号，才允许继续放右括号。\ncout<<(right<left);','0','哪一个计数条件表示还有尚未匹配的左括号？两侧分别达到多少才算完整？',
'int n; cin>>n; string path;\nauto dfs=[&](auto self,int left,int right)->void{\n    if(right==n){cout<<path<<char(10); return;}\n    if(left<n){path.push_back(\'(\'); self(self,left+1,right); path.pop_back();}\n    // 当右括号数小于左括号数时，可以追加一个右括号。\n    if(right<left){path.push_back(\')\'); self(self,left,right+1); path.pop_back();}\n};\ndfs(dfs,0,0);',
['n = 2 时，先选左括号并继续选左括号，随后只能依次补两个右括号，得到 (())。','回到首个左括号后，这次选择右括号，前缀成为 ()。再追加一对，得到 ()()。'],'O(n·Cₙ)，Cₙ 为第 n 个卡特兰数。','O(n)，递归栈与路径。',['string']);
addPractice('LeetCode','684','https://leetcode.com/problems/redundant-connection/','冗余连接','并查集',
'输入 n 和 n 对无向边，顶点为 1 至 n。图由一棵树添加一条边得到，无重边、自环。输出可删除且在输入中最后出现的那条边，保留端点顺序。',
['4\n1 2\n2 3\n1 3\n3 4|1 3','3\n1 3\n2 3\n1 2|1 2','4\n1 2\n2 3\n3 4\n1 4|1 4'],
{
  concept: '原来是一棵树，再加一条边后恰好出现一个环。按输入顺序处理边，用并查集维护已经连通的顶点。如果某条边的两端已经在同一个集合，这条边就闭合了环。',
  reason: '环上的最后一条输入边出现前，其余环边已经连出一条连接两端的路径。此时再加这条边才会首次得到同根的两个端点，恰好符合题目对输入顺序的要求。',
  pitfall: '判环时要比较集合代表，而不是直接父节点。输出还要保留原输入边的端点顺序，不能用合并后的根编号代替。',
  method: '用并查集处理输入边。若两端尚未连通，合并它们的集合。遇到第一条两端同根的边时，按原端点顺序输出后结束。'
},
'把节点 3 的集合代表改为 3，判断此时连接 1 和 3 是在合并两个集合，还是在闭合一个环。',
'int representative[]={0,1,1,1};\n// 两端已连通时，再加入这条边会形成环。\ncout<<(representative[1]==representative[3]);','1','在加入一条无向边之前，能用什么查询判断两个端点之间是否已经有一条路径？',
'int n; cin>>n; int count=n+1;\n'+disjointSet+'\nfor(int i=0;i<n;++i){\n    int a,b; cin>>a>>b;\n    if(!unite(a,b)){cout<<a<<" "<<b; return 0;} // 两端同根，当前边使唯一的环闭合。\n}',
['加入 1 到 2 和 2 到 3 两条边后，三个点已在同一个集合。','读到 1 到 3 时两端同根。它是唯一环中最后出现的边，按原顺序输出 1 3。'],'O(nα(n))。','O(n)。',['vector','algorithm']);
addPractice('牛客','NC147','https://www.nowcoder.com/practice/4edf6e6d01554870a12f218c94e8a299','主持人调度（二）','贪心',
'输入活动数 n，随后每行给出开始和结束时刻，开始严格早于结束。同一主持人可在结束时刻直接开始下一场。输出覆盖全部活动的最少主持人数。',
['4\n1 4\n2 5\n4 6\n4 7|3','1\n0 1|1','3\n1 2\n2 3\n3 4|1','3\n1 5\n1 5\n1 5|3'],
{
  concept: '每场活动产生两个事件，开始时需要一位主持人，结束时释放一位主持人。按时刻排序，扫描时维护正在进行的活动数 `busy` 和它的最大值 `peak`。',
  reason: '高峰时刻每个活动都需要不同的主持人，所以 peak 是人数下界。活动一结束就能复用主持人，按开始时间分配也不需要超过这个人数。',
  pitfall: '题目允许某场活动结束时立即开始下一场。同一时刻应先处理结束事件，否则会人为增加同时进行的活动数。',
  method: '每个开始时刻记为 +1，结束时刻记为 −1。对二元组按时刻再按增量升序排序，这样同一时刻先处理 −1。扫描并累计正在进行的活动数，取最大值。'
},
'同一时刻，结束事件记作 −1，开始记作 +1。把第一个活动的结束时刻从 4 改成 5，时刻 4 需要多少位主持人？',
`vector<pair<int, int>> events;
auto add = [&](int start, int end) {
    events.push_back({start, 1});
    events.push_back({end, -1});
};
add(1, 4);
add(2, 5);
add(4, 6);
add(4, 7);
// pair 先比较时刻，再比较变化量。同一时刻先减后加。
sort(events.begin(), events.end());
int busy = 0, peak = 0;
for (auto [time, change] : events) {
    busy += change;
    peak = max(peak, busy);
}
cout << peak;`,'3','活动 1 在时刻 4 结束，活动 2 恰好在 4 开始。排序同一时刻的事件时，谁应排在前面？',
'int n; cin>>n; vector<pair<int,int>> events;\nwhile(n--){int a,b;cin>>a>>b;events.emplace_back(a,1);events.emplace_back(b,-1);}\nsort(events.begin(),events.end()); // 时间相同时，结束事件 −1 会排在开始事件 +1 之前。\nint busy=0,peak=0;\nfor(auto event:events){busy+=event.second; peak=max(peak,busy);}\ncout<<peak;',
['时刻 1、2 各开始一场活动，忙碌人数依次为 1、2。','时刻 4 先结束一场，人数降为 1，再开始两场，人数依次变为 2、3。后续没有更高峰值，输出 3。'],'O(n log(n+1))。','O(n)。',['algorithm','vector','utility']);
addPractice('牛客','NC42','https://www.nowcoder.com/practice/a43a2b986ef34843ac4fdd9159b69863','有重复项数字的全排列','回溯',
'输入 n（本站 1 至 6）和 n 个整数。每行输出一种不同的全排列，按数值字典序排列。',
['3\n2 1 2|1 2 2\n2 1 2\n2 2 1','2\n4 4|4 4','1\n-1|-1','2\n0 -1|-1 0\n0 -1'],
{
  concept: '如果输入里有两个相同的数字，交换它们不能得到新的排列。先用有序映射统计每个值还可以使用几次，递归时按值选择，不再按原始数组下标选择。',
  reason: '固定当前前缀后，每种仍有剩余次数的数字恰好产生一个分支。进入分支前减去一次，返回时再加回一次。按键的升序尝试可以得到字典序排列。',
  pitfall: '一个数字的次数可能大于 1，只用布尔标记会丢失合法的重复项。还要同时恢复次数和当前前缀长度。',
  method: '用有序映射统计每个值的剩余次数。每层按值从小到大枚举还有余量的候选，扣减次数并加到序列末尾。递归返回时同时恢复序列和次数，长度达到 n 时输出。'
},
'把示例中对 2 的扣减执行两次，检查还有哪些不同的数字可以放入下一位。',
'map<int,int> stock{{1,1},{2,2}};\n--stock[2]; // 每选一个 2，就把它的剩余次数减一。\nfor(auto entry:stock) if(entry.second) cout<<entry.first<<" ";','1 2','选定第一个 2 后，还有几个 2 可以使用？同一层是否需要为每一个相同的 2 分别建立分支？',
'int n; cin>>n; map<int,int> stock;\nfor(int i=0;i<n;++i){int x;cin>>x;++stock[x];}\nvector<int> path;\nauto dfs=[&](auto self)->void{\n    if(int(path.size())==n){for(int x:path) cout<<x<<" "; cout<<char(10); return;}\n    for(auto& entry:stock){\n        if(entry.second==0) continue;\n        --entry.second; path.push_back(entry.first); self(self);\n        path.pop_back(); ++entry.second; // 返回时恢复这个数字的剩余次数，供下一条分支使用。\n    }\n};\ndfs(dfs);',
['输入 2、1、2，对应剩余次数为 1 有一次、2 有两次。先选 1，只能接两个 2，得到 1 2 2。','再把首项改为 2，剩余的 1 和 2 各有一次，得到 2 1 2 与 2 2 1。总共三个排列。'],'O(n log(u+1)+uP+nK)，u 为不同值数，P 为非叶前缀数，K 为答案数。','O(n+u)，流式输出。',['map','vector']);
addPractice('洛谷','P2024','https://www.luogu.com.cn/problem/P2024','食物链','并查集',
'有 n 只动物，分为三种循环相克的类别。输入 n、k 后读 k 条声明：1 x y 表示同类，2 x y 表示 x 吃 y。编号不在 1…n 或与此前采信的声明矛盾时拒绝本条。输出拒绝数。',
['3 5\n2 1 2\n2 2 3\n2 1 3\n1 2 2\n2 4 1|2','1 2\n2 1 1\n1 1 1|1','3 3\n2 1 2\n2 2 3\n2 3 1|0','2 3\n1 1 2\n2 1 2\n1 1 2|1'],
{
  concept: '把三种关系编码成对 3 取余的偏移量。0 表示同类，1 表示前者吃后者，2 表示前者被后者吃。沿关系链合并两个已知关系时，把两段的偏移量相加后对 3 取余。',
  reason: '给每只动物建立三个代表不同相对关系的位置。若 x 与 y 的关系是 d，就把 `(x, t)` 与 `(y, (t + d) % 3)` 对应合并。之后可以从是否同组判断新声明是否与已有关系冲突。',
  pitfall: '先检查编号范围，再检查是否已确定另一种关系。被拒绝的声明不能影响后面判断，因此验证通过前不要执行合并。',
  method: '为每只动物准备三个位置。先拒绝越界编号，再检查已有关系是否与新偏移矛盾。若发生冲突则只增加拒绝数，否则将对应的三组位置按偏移量分别合并。'
},
'若 x 吃 y，y 吃 z，两段偏移分别为 1。把第二个偏移改为 0，看看 x 和 z 的关系怎样变化。',
'int xy=1,yz=1;\n// 沿关系链合并两段偏移后对 3 取模。\ncout<<(xy+yz)%3;','2','当 x 和 y 已经属于同类时，再声明 x 吃 y，对应的两种偏移量是否冲突？',
'int n,k; cin>>n>>k; int count=3*n;\n'+disjointSet+'\nauto slot=[&](int x,int t){return (x-1)*3+t;};\nint rejected=0;\nwhile(k--){\n    int type,x,y;cin>>type>>x>>y;\n    if(x<1 || y<1 || x>n || y>n){++rejected;continue;}\n    int delta=type-1; bool conflict=false;\n    for(int d=0;d<3;++d)\n        if(d!=delta && root(slot(x,0))==root(slot(y,d))) conflict=true;\n    if(conflict){++rejected;continue;}\n    // 只对通过检查的关系执行三次对应合并。\n    for(int t=0;t<3;++t) unite(slot(x,t),slot(y,(t+delta)%3));\n}\ncout<<rejected;',
['前两条声明给出 1 吃 2、2 吃 3。偏移量相加得到 2，表示 3 吃 1，第三条“1 吃 3”与此矛盾，拒绝一次。','第四条声明 2 与自身同类，可以接受。第五条编号 4 越界，再拒绝一次，最终输出 2。'],'O(n+kα(n))。','O(n)，每只动物对应三个位置。',['algorithm','vector']);

const graphStart = problems.length;
addPractice('牛客','单源最短路1','https://www.nowcoder.com/practice/f24504c9ff544f7c808f76693cc34af8','无权图的最短路','最短路',
'输入 n、m 和 m 对无向边，编号 1…n，每条边长度为 1。输出从 1 到 n 的最少边数，不可达输出 −1。',
['5 4\n1 2\n2 3\n3 5\n2 5|2','3 1\n1 2|-1','2 1\n2 1|1','1 0|0'],
{
  concept: '图中每条边长度都是 1，从顶点 1 出发执行广度优先搜索。先访问距离为 1 的顶点，再依次访问距离为 2、3 的顶点。首次到达终点时记录的距离就是最少边数。',
  reason: '队列中较早的层先处理。如果还存在更短的路径，那么它的前一个顶点应当更早访问到终点。因此在第一次发现邻居时就能确定其距离。',
  pitfall: '无向边需要在两个方向上都加入邻接表。入队时就标记已访问，避免同一层的多个前驱把同一顶点重复加入队列。',
  method: '建立无向邻接表，把所有距离初始化为 −1。将顶点 1 的距离设为 0 并入队。依次取出顶点，对尚未访问的邻居记录当前距离加 1 再入队。最后输出终点距离。'
},
'将 `current` 改为 2，再让 `neighbor` 初始为 1。比较节点未访问和已经有距离时，这一轮会不会改写它。',
'int current=0, neighbor=-1;\n// 仅在邻居的距离未知时写入最少步数。\nif(neighbor<0) neighbor=current+1;\ncout<<neighbor;','1','如果使用 −1 表示距离未知，能否让同一张距离表同时承担访问标记的作用？',
`int n,m; cin>>n>>m; vector<vector<int>> adj(n+1);
while(m--){int a,b; cin>>a>>b; adj[a].push_back(b); adj[b].push_back(a);}
vector<int> dist(n+1,-1); queue<int> q;
dist[1]=0; q.push(1);
while(!q.empty()){
    int u=q.front(); q.pop();
    for(int v:adj[u]) if(dist[v]<0){
        dist[v]=dist[u]+1; q.push(v); // 入队时标记已访问，保证每个顶点最多入队一次。
    }
}
cout<<dist[n];`,
['起点 1 的距离为 0。沿边走到 2，记录它的距离为 1。','从 2 继续发现 3 和 5，两者距离均为 2。经 3 再到 5 需 3 条边，不会改写已有记录，结果为 2。'],'O(n+m)。','O(n+m)。',['vector','queue']);

addPractice('LeetCode','207','https://leetcode.com/problems/course-schedule/','课程表','拓扑排序',
'输入课程数 n、关系数 m，再输入 m 对课程号 a b（0 至 n−1），表示选 a 前要先完成 b。能完成全部课程输出 YES，否则输出 NO。',
['4 3\n1 0\n2 0\n3 2|YES','2 2\n1 0\n0 1|NO','3 0|YES','3 1\n1 1|NO'],
{
  concept: '先修关系 `a b` 表示先完成 b 才能选择 a，因此从 b 向 a 连一条有向边。每门课的入度就是当前还没完成的先修要求数。所有入度为 0 的课都可以加入队列。',
  reason: '每完成一门课，就移除它向后续课程提供的那条依赖。不断加入新满足条件的课程，若最终处理了全部课程，就得到了一个可行的学习顺序。',
  pitfall: '只要还有未完成的先修要求，就不能安排这门课。若队列已经为空但仍有课未完成，剩余依赖里存在环。',
  method: '读到 a b 时建立从 b 到 a 的有向边并增加 a 的入度。把所有零入度课程入队。每完成一门课就减少后继的入度，归零时入队。完成数等于课程总数时输出 YES，否则输出 NO。'
},
'示例输出一种可行的修课顺序，练习只要求判断能否完成。把最后一项空列表改为 `{0}`，让课程 3 成为课程 0 的先修课，看看还能否找到起点。',
`// next[u] 列出完成课程 u 后可以减少一项先修要求的课程。
vector<vector<int>> next{{1, 2}, {}, {3}, {}};
vector<int> degree(4, 0);
for (const auto& courses : next)
    for (int v : courses) ++degree[v];

queue<int> ready;
for (int i = 0; i < 4; ++i)
    if (degree[i] == 0) ready.push(i);
int done = 0;
while (!ready.empty()) {
    int u = ready.front();
    ready.pop();
    cout << u << " ";
    ++done;
    for (int v : next[u]) {
        if (--degree[v] == 0) ready.push(v); // 最后一门先修课刚刚完成。
    }
}
if (done < 4) cout << "CYCLE";`,'0 1 2 3','没有任何先修课的课程最初应该放在哪里？循环结束时用什么统计量判断能否毕业？',
`int n,m; cin>>n>>m; vector<vector<int>> after(n); vector<int> degree(n);
while(m--){int a,b; cin>>a>>b; after[b].push_back(a); ++degree[a];}
queue<int> ready;
for(int i=0;i<n;++i) if(degree[i]==0) ready.push(i);
int done=0;
while(!ready.empty()){
    int u=ready.front(); ready.pop(); ++done;
    for(int v:after[u]) if(--degree[v]==0) ready.push(v); // 全部先修要求都已满足，将课程加入待选队列。
}
cout<<(done==n ? "YES" : "NO");`,
['开始时只有课程 0 没有先修要求。完成它后，课程 1 与课程 2 同时可以选择。','完成课程 2 后，课程 3 的入度降为 0。最终四门课都可完成，输出 YES。'],'O(n+m)。','O(n+m)。',['vector','queue']);

addPractice('牛客','拓扑排序模板','https://www.nowcoder.com/practice/04890358edb44997a4a942ece0f6c867','输出拓扑序','拓扑排序',
'输入 n、m 和 m 对有向边 u v（编号 1…n）。原题允许任一合法顺序。本站要求按字典序最小的顺序输出所有编号，若存在环输出 −1。',
['4 2\n1 3\n2 3|1 2 3 4','3 3\n1 2\n2 3\n3 1|-1','3 0|1 2 3','4 2\n3 1\n1 2|3 1 2 4'],
{
  concept: '普通拓扑排序可以任意选择当前入度为 0 的顶点。若要得到字典序最小的顺序，就用小顶堆维护候选集合，每次取编号最小的可用顶点。',
  reason: '任何合法顺序的下一项都必须来自当前零入度集合。先取其中最小者不会破坏已有依赖，且在第一次可能不同的位置取得最小编号。',
  pitfall: '新出现的零入度点要立即加入候选集合，与此前未选的顶点一起比较。若图中有环，即使已经排出一部分顶点也只能输出 −1。',
  method: '把当前所有零入度点放入小顶堆。每次取出最小编号，追加到结果序列，更新它的后继，入度归零时入堆。若最终输出序列不足 n 项，改为输出 −1。'
},
'先把 4 放入堆，再放入 2。交换它们的插入顺序，观察取出的第一个编号是否改变。',
'priority_queue<int,vector<int>,greater<int>> ready;\nready.push(4); ready.push(2); // 堆顶是当前所有候选中编号最小的顶点。\ncout<<ready.top();','2','初始有 1、2、4 三个可选点，选完 1、2 后新加入了 3。下一项应该由插入顺序决定吗？',
`int n,m; cin>>n>>m; vector<vector<int>> adj(n+1); vector<int> degree(n+1),order;
while(m--){int u,v; cin>>u>>v; adj[u].push_back(v); ++degree[v];}
priority_queue<int,vector<int>,greater<int>> ready;
for(int i=1;i<=n;++i) if(!degree[i]) ready.push(i);
while(!ready.empty()){
    int u=ready.top(); ready.pop(); order.push_back(u);
    for(int v:adj[u]) if(--degree[v]==0) ready.push(v);
}
// 完整处理全部顶点后再输出。有环时不能输出部分顺序。
if(int(order.size())!=n) cout<<-1;
else for(int u:order) cout<<u<<" ";`,
['开始时 1、2、4 都可选。先取 1，再取 2，顶点 3 的两条前置约束都已满足。','堆中有 3 和 4，先取 3 再取 4。所有顶点均已处理，输出 1 2 3 4。'],'O(m+n log(n+1))。','O(n+m)。',['queue','vector','functional']);

const weightedInput = `int n,m,s; cin>>n>>m>>s;
using Item=pair<long long,int>;
vector<vector<Item>> adj(n+1);
while(m--){int u,v; long long w; cin>>u>>v>>w; adj[u].emplace_back(w,v);}
const long long INF=1LL<<60;
vector<long long> dist(n+1,INF);
priority_queue<Item,vector<Item>,greater<Item>> heap;
dist[s]=0; heap.emplace(0,s);
while(!heap.empty()){
    auto [d,u]=heap.top(); heap.pop();
    if(d!=dist[u]) continue; // 跳过已被更短路径替代的旧距离记录。
    for(auto [w,v]:adj[u]) if(d+w<dist[v]){
        dist[v]=d+w; heap.emplace(dist[v],v);
    }
}`;
const heapHeaders=['vector','queue','functional','utility','algorithm'];
addPractice('洛谷','P4779','https://www.luogu.com.cn/problem/P4779','单源最短路径（标准版）','最短路',
'输入 n m s 和 m 条有向边 u v w。边权非负，保证源点 s 能到达全部点，路径长度小于 2⁶⁰。按顶点 1 至 n 的顺序输出最短距离。',
['4 4 1\n1 2 8\n1 3 2\n3 2 1\n2 4 3|0 3 2 6','2 2 2\n2 1 5\n2 1 0|0 0','1 0 1|0','3 2 1\n1 2 1500000000\n2 3 1500000000|0 1500000000 3000000000'],
{
  concept: '边有不同权重时，经过的边数更少，路径总长度未必更短。Dijkstra 算法用 `dist[v]` 保存目前发现的最短路程，每次从小顶堆选出距离最小且仍有效的候选顶点。',
  reason: '尝试通过 u 到达 v 时，比较原距离和 `dist[u] + w`。若后者更短，就更新并把新记录入堆，这个过程称为松弛。边权非负保证当前最小的有效距离不会再被后来的路径缩短。',
  pitfall: '同一个顶点可能以不同距离多次入堆。取出一条记录时，若距离已与当前 dist 不符，说明已有更短路径，应跳过旧记录。含负权边的图不能直接套用这里的结论。',
  method: '把源点距离设为 0，其他距离设为足够大的初值。每次取出堆中最小距离，跳过过期记录。对每条出边比较经当前点到达的总距离，若更短则更新并入堆，最后按编号输出。'
},
'把 `w` 从 1 改成 9，比较直达和经过中间点的总距离。哪一条路径会保留在距离表中？',
'long long old=8,via=2,w=1;\n// 将经过中间点的总距离与旧距离比较，保留较短者。\ncout<<min(old,via+w);','3','顶点 2 先以距离 8 入堆，之后又以距离 3 入堆。取出旧记录 (8, 2) 时，怎样判断它已经过期？',
weightedInput+'\nfor(int v=1;v<=n;++v) cout<<dist[v]<<" ";',
['从 1 出发，2 的距离暂为 8，3 的距离为 2。先处理 3，经由 3 到 2 的总距离是 2 + 1 = 3，更新顶点 2。','用新距离 3 继续到 4，得到 6。旧记录 (8, 2) 已经失效，跳过它，最后输出 0 3 2 6。'],'O(n+m log(m+2))。','O(n+m)。',heapHeaders);

addPractice('LeetCode','743','https://leetcode.com/problems/network-delay-time/','网络延迟时间','最短路',
'输入 n m s 和 m 条有向边 u v w，顶点编号 1…n，w 为非负传输时间。信号从 s 同时向各方向传播，输出全网最早收齐的时间。有点不可达则输出 −1。',
['4 4 2\n2 1 5\n2 3 1\n3 1 2\n1 4 4|7','3 1 1\n1 2 2|-1','1 0 1|0','3 2 1\n1 2 6\n1 3 2|6'],
{
  concept: '信号可以同时沿各个方向传播。对单个节点，最早到达时间是从源点到它的最短路径长度。对整个网络，全部收到信号的时刻取决于这些到达时间中的最大值。',
  reason: '当边的传输时间非负时，用 Dijkstra 算法求每个顶点的最短距离。各条路径可以并行传输，无须把所有节点的到达时间再加起来。',
  pitfall: '有向边只允许沿指定方向传播。若仍有顶点没有有限距离，网络永远无法全部接收，应该输出 −1。',
  method: '用 Dijkstra 算法求从源点到每个节点的最早到达时间。排除未使用的 0 号位置，在编号 1 至 n 中取最大值。若有节点不可达，输出 −1。'
},
'先读第一行各节点的最早收信时刻，再看第二行的全网耗时。把 3 到 1 的边权从 2 改为 6，节点 1 还会从中转路径获益吗？',
`using Entry = pair<int, int>;
vector<vector<Entry>> edges(5);
edges[2] = {{1, 5}, {3, 1}}; // 每条边写成 {终点, 耗时}。
edges[3] = {{1, 2}};
edges[1] = {{4, 4}};
const int inf = 1000000;
vector<int> dist(5, inf);
dist[2] = 0;
priority_queue<Entry, vector<Entry>, greater<Entry>> q;
q.push({0, 2}); // 堆中按 {到达时刻, 节点} 排序。
while (!q.empty()) {
    auto [now, u] = q.top();
    q.pop();
    if (now != dist[u]) continue; // 跳过已经被更短路径替代的记录。
    for (auto [v, cost] : edges[u]) {
        if (now + cost >= dist[v]) continue;
        dist[v] = now + cost;
        q.push({dist[v], v});
    }
}
for (int i = 1; i <= 4; ++i) cout << (dist[i] == inf ? -1 : dist[i]) << " ";
int latest = *max_element(dist.begin() + 1, dist.end());
cout << "\\n" << (latest == inf ? -1 : latest);`,'3 0 1 7\n7','若一个节点在第 2 秒接收到信号，另一个在第 6 秒接收到信号，全网收齐是在第 6 秒还是第 8 秒？',
weightedInput+'\nlong long last=*max_element(dist.begin()+1,dist.end());\ncout<<(last==INF ? -1 : last);',
['源点 2 在时刻 0 发出信号，1 秒后到达节点 3。经 3 到节点 1 只用 3 秒，比直接到 1 的 5 秒更快。','从节点 1 再经过 4 秒到达节点 4。四个节点的最短时间依次是 3、0、1、7，最大值为 7。'],'O(n+m log(m+2))。','O(n+m)。',heapHeaders);

const kruskal = `int n,m; cin>>n>>m; int count=n+1;
vector<tuple<long long,int,int>> edges;
while(m--){int u,v; long long w; cin>>u>>v>>w; edges.emplace_back(w,u,v);}
sort(edges.begin(),edges.end()); // 先按边的造价从低到高排序。
`+disjointSet+`
long long total=0; int used=0;
for(auto [w,u,v]:edges) if(unite(u,v)){
    total+=w; ++used; // 仅当边连接两个不同的连通块时才选中它。
    if(used==n-1) break;
}`;
const treeHeaders=['vector','algorithm','tuple'];
addPractice('牛客','NC159','https://www.nowcoder.com/practice/735a34ff4672498b95660f43b7fcd628','最小生成树：村庄修路','最小生成树',
'输入 n m 和 m 条无向候选道路 u v w，村庄编号 1…n。保证可连通，允许两村间有不同造价的路线。求把全部村庄接入同一网络的最低总价。',
['4 5\n1 2 7\n1 2 2\n2 3 3\n1 3 4\n3 4 6|11','1 0|0','2 2\n1 2 9\n2 1 1|1','3 3\n1 2 2\n2 3 2\n1 3 2|4'],
{
  concept: '把村庄看作顶点、道路造价看作无向边权。Kruskal 算法先把道路按造价升序排列，再依次检查两端。若两个村庄尚未连通，选择这条路并合并对应的连通块。',
  reason: '在当前不同连通块之间选取最便宜的可用边，总能保留一棵包含它的最小生成树。若某个最优方案没有这条边，加入后会形成环，可以删去环中另一条跨越同一分割的边而不增加费用。',
  pitfall: '同一对村庄可能有多条道路，不要让较贵的边覆盖较便宜的边。两个村庄已经连通时，新增道路只会成环。',
  method: '按造价升序排列所有道路。每次取一条道路，若两端位于不同集合，则合并并把造价计入总费用。成功选择 n − 1 条边后，全部村庄已经连通。'
},
'把第 3 个村庄的集合代表改为 1。再检查 2 到 3 的道路，这次是否会连接两个不同的连通块？',
'int group[]={0,1,1,3};\n// 只有两个村庄尚未连通，才需要用这条路合并它们。\ncout<<(group[2]!=group[3]);','1','树有 n 个顶点时应有几条边？遇到两端已经连通的道路应该怎样处理？',
kruskal+'\ncout<<total;',
['先选 1 到 2 的低价道路，费用为 2。再选 2 到 3，累计为 5。1 到 3 的道路会形成环，跳过。','选择 3 到 4 的道路再支付 6，此时 4 个村庄全部连通，总费用为 11。'],'O(n+m log(m+1)+mα(n))。','O(n+m)。',treeHeaders);
addPractice('洛谷','P3366','https://www.luogu.com.cn/problem/P3366','最小生成树：连通性验收','最小生成树',
'输入 n m 和 m 条无向加权边 u v w，编号 1…n。若能生成覆盖全部顶点的树，输出最小总权。否则输出 orz。',
['4 4\n1 2 1\n1 3 3\n2 3 2\n3 4 8|11','4 2\n1 2 3\n3 4 4|orz','1 0|0','3 3\n1 2 1\n2 3 1\n3 1 1|2'],
{
  concept: '计算最小生成树时，还要确认输入图能否连通全部顶点。起初 n 个顶点各自独立。每成功选中连接两个不同连通块的边，连通块总数就减少 1。',
  reason: '若成功合并了 k 次，还剩 n − k 个连通块。只有选到 n − 1 条有效边，才能让所有顶点处于同一个连通块。',
  pitfall: '候选边数量达到 n − 1 不能保证连通。有些边可能集中在一个局部区域并形成环，仍有顶点没有连接。必须统计真正成功的合并次数。',
  method: '运行 Kruskal 算法，每次成功合并两个不同的连通块，增加已选边数并累计权重。最后检查是否恰好选中 n − 1 条边，满足才输出总费用，否则输出 orz。'
},
'把 `accepted` 从 2 改成 3，观察 4 个顶点还剩几个连通块。哪一种情况已经形成生成树？',
'int vertices=4,accepted=2;\n// 每次有效合并恰好让连通块数量减少 1。\ncout<<vertices-accepted;','2','图有四个顶点但所有边都只连接 1、2、3。即使边很多，最后还能合并几次？',
kruskal+'\nif(used==n-1) cout<<total; else cout<<"orz";',
['按权值选入 1 到 2、2 到 3，累计费用为 3。1 到 3 会形成环，跳过。','再选 3 到 4，增加费用 8。共成功合并三次，四个顶点已经连通，输出 11。'],'O(n+m log(m+1)+mα(n))。','O(n+m)。',treeHeaders);

addPractice('洛谷','P1113','https://www.luogu.com.cn/problem/P1113','杂务：依赖下的最短工期','拓扑排序',
'输入 n，再按编号递增给出 n 行：任务编号、耗时、所有前置编号，最后用 0 结束。前置编号均小于当前编号。能并行的任务可同时进行。求全部完成的最早时刻。',
['4\n1 3 0\n2 5 0\n3 2 1 2 0\n4 4 3 0|11','1\n1 7 0|7','2\n1 4 0\n2 3 0|4','3\n1 2 0\n2 3 1 0\n3 5 2 0|10'],
{
  concept: '任务只有在全部前置任务完成后才能开始。不同前置任务可以同时执行，所以当前任务的最早开始时刻是所有前置任务完成时刻的最大值。再加自身耗时，就得到它的最早完成时刻。',
  reason: '输入保证前置任务编号较小，因此读取顺序已经是合法拓扑序。每个任务只需查阅前面记录的完成时刻，就能计算自己的结果。',
  pitfall: '没有前置任务时从时刻 0 开始。最终应该取所有任务完成时刻的最大值，编号最大的任务未必最后完成。',
  method: '按编号读入各任务及其前置任务列表，遇到 0 结束当前列表。用前置任务完成时刻的最大值作为开始时刻，加上自身工期，再更新全部任务的最晚完成时刻。'
},
'两个前置任务分别在时刻 3、5 完成，当前任务需要 2 个时间单位。把第二个前置任务的完成时刻改为 1，比较新旧结果。',
'int a=3,b=5,duration=2;\n// 两个前置任务并行执行，需要等最后一个完成。\ncout<<max(a,b)+duration;','7','如果两个前置任务都可以从 0 开始，当前任务的等待时间是它们耗时之和，还是更长的那个？',
`int n; cin>>n; vector<long long> finish(n+1);
long long answer=0;
for(int i=0;i<n;++i){
    int id; long long duration; cin>>id>>duration;
    long long start=0;
    for(int p;cin>>p && p!=0;) start=max(start,finish[p]);
    finish[id]=start+duration; // 前置任务编号较小，所以这里已知每个前置任务的完成时刻。
    answer=max(answer,finish[id]);
}
cout<<answer;`,
['任务 1、2 可以并行，分别在时刻 3 和 5 完工。任务 3 等到时刻 5 才能开始，耗时 2，完成时刻为 7。','任务 4 在时刻 7 开始，耗时 4，完成时刻为 11。此时全部任务完成，故输出 11。'],'O(n+m)，m 为依赖数。','O(n)。',['vector','algorithm']);

addPractice('LeetCode','1584','https://leetcode.com/problems/min-cost-to-connect-all-points/','连接所有点的最小费用','最小生成树',
'输入点数 n（1 至 1000）及 n 对整数坐标。任意两点均可连边，费用是横纵坐标差的绝对值之和。求把所有点连通的最低费用。',
['4\n0 0\n2 0\n2 3\n5 3|8','1\n-2 5|0','2\n-3 2\n1 -1|7','4\n0 0\n0 1\n1 0\n1 1|3'],
{
  concept: '任意两点都能直接相连，两点间费用等于横纵坐标差的绝对值之和。Prim 算法从一个点开始，每次用最便宜的一条跨界边，把一个新点接入已经连通的点集。',
  reason: '为每个树外点 v 记录到已有点集的最小单边费用 `best[v]`。每增加一个点 u，只要计算 u 到各树外点的费用并更新记录即可。无需事先保存所有成对的边。',
  pitfall: 'Prim 维护连接到当前树的单条边费用。Dijkstra 维护的是从源点出发的整条路径长度。更新 Prim 的 best 时不要再加上到达 u 的路径费用。',
  method: '只保存坐标、入树标记和各点最低接入费用。每轮选择未入树且接入费用最低的点，累加费用，用该点到其余各点的曼哈顿距离更新接入费用。重复直到全部点入树。'
},
'每接入一个点就输出累计费用，先从 A 开始。把点 D 的横坐标从 5 改成 6，观察前三步和最后一步的变化。',
`int x[]{0, 2, 2, 5}, y[]{0, 0, 3, 3}; // 依次是 A、B、C、D。
vector<int> best(4, 1000000);
bool used[4]{};
best[0] = 0;
int total = 0;
for (int step = 0; step < 4; ++step) {
    int u = -1;
    for (int i = 0; i < 4; ++i)
        if (!used[i] && (u < 0 || best[i] < best[u])) u = i;
    used[u] = true;
    total += best[u];
    cout << total << " ";
    for (int v = 0; v < 4; ++v) {
        if (used[v]) continue;
        int cost = abs(x[u] - x[v]) + abs(y[u] - y[v]);
        best[v] = min(best[v], cost); // 只比较接入树的单边费用。
    }
}`,'0 2 5 8','有 n 个点时，两两连边需要保存多少条无向边？只保存每个树外点的最低接入费需要多少位置？',
`int n; cin>>n; vector<long long> x(n),y(n),best(n,1LL<<60);
for(int i=0;i<n;++i) cin>>x[i]>>y[i];
vector<bool> inTree(n); best[0]=0; long long total=0;
for(int step=0;step<n;++step){
    int u=-1;
    for(int i=0;i<n;++i) if(!inTree[i] && (u<0 || best[i]<best[u])) u=i;
    inTree[u]=true; total+=best[u];
    for(int v=0;v<n;++v) if(!inTree[v]){
        long long edge=abs(x[u]-x[v])+abs(y[u]-y[v]);
        best[v]=min(best[v],edge); // 刚进入树的 u 为每个树外点 v 多提供了一条候选边。
    }
}
cout<<total;`,
['先把 (0, 0) 加入树。连接 (2, 0) 的费用为 2，它是当前最低的接入费用。','从 (2, 0) 到 (2, 3) 付 3，再从 (2, 3) 到 (5, 3) 付 3，总费用为 2 + 3 + 3 = 8。'],'O(n²)，每轮选点和更新各扫描一次。','O(n)，不存完全图边表。',['vector','algorithm','cstdlib']);

addPractice('LeetCode','300','https://leetcode.com/problems/longest-increasing-subsequence/','最长递增子序列','动态规划',
'输入一行整数（最多 2000 个），输出严格递增子序列的最大长度。子序列保留原顺序，可以跳过元素。空行输出 0。',
['3 1 2 2 4|3','7 7 7|1','9 6 3|1','|0','-2 5 -1 0 4|4'],
{
  concept:'子序列可以跳过元素，但不能改变原来的先后顺序。让 `dp[i]` 表示以第 i 个数结尾的最长严格递增子序列长度。每个数单独就能构成长度为 1 的子序列，因此所有位置从 1 开始。',
  reason:'检查所有更早的位置 j。只有 `a[j] < a[i]` 时，才可以把当前数接在那段子序列后面，用 `dp[j] + 1` 更新 `dp[i]`。最终答案是所有结尾中的最大值。',
  pitfall:'相等的数不能延长严格递增子序列。最优子序列也可能在最后一个位置之前结束。',
  method:'从左到右枚举结尾，对每个结尾扫描所有更早、更小的数，同时记录全局最大长度。'
},'第一行是每个位置作为结尾时的最长长度，第二行是全局最大值。把第二个 2 改成 3，最后的 4 能接在哪个数之后？',
`vector<int> a{3, 1, 2, 2, 4};
vector<int> dp(a.size(), 1); // 每个元素都能独自构成长度为 1 的子序列。
int best = 0;
for (int i = 0; i < int(a.size()); ++i) {
    for (int j = 0; j < i; ++j) {
        if (a[j] < a[i]) { // 相同的两个 2 不能前后相接。
            dp[i] = max(dp[i], dp[j] + 1);
        }
    }
    best = max(best, dp[i]);
    cout << dp[i] << " ";
}
cout << "\\n" << best;`,'1 1 2 2 3\n3','固定最后一个数时，哪些位置能做它的前驱？',
`vector<int> a;
int x;
while (cin >> x) a.push_back(x);
vector<int> dp(a.size(), 1);
int best = 0;
for (int i = 0; i < (int)a.size(); ++i) {
    for (int j = 0; j < i; ++j) {
        // 从一个更早且数值更小的位置延长。
        if (a[j] < a[i]) dp[i] = max(dp[i], dp[j] + 1);
    }
    best = max(best, dp[i]); // 最优结尾不一定在末尾。
}
cout << best;`,
['3 和 1 各自作为结尾时，长度都是 1。','第一个 2 可以接在 1 后面，长度为 2。第二个 2 不能接在相等的 2 后面，长度仍是 2。','4 接在任意一个 2 后面，长度为 3。整张表是 [1,1,2,2,3]。'],'O(n²)。','O(n)。',['vector','algorithm']);

addPractice('LeetCode','72','https://leetcode.com/problems/edit-distance/','编辑距离','动态规划',
'输入两行小写英文字母串，每行最多 500 个字符，可以为空。每次可插入、删除或替换一个字符，输出把第一串变成第二串所需的最少次数。',
['cat\ncut|1','\nabc|3','abc\n|3','book\nbook|0','horse\nros|3','\n|0'],
{
  concept:'编辑距离衡量把一个字符串变成另一个字符串需要的最少操作数。用 `dp[i][j]` 记录两个长度分别为 i、j 的前缀之间的编辑距离。从空串开始需要插入 j 次，把源串删空则要删除 i 次。',
  reason:'末字符相同时沿用左上格。否则从上格删除一个源字符、从左格插入一个目标字符，或从左上格替换末字符，取三种代价的最小值再加 1。',
  pitfall:'第 i 个字符在字符串中的下标是 i-1。第 0 行和第 0 列都是有效状态，需要先初始化。',
  method:'按行填写前缀表，取右下角作为答案。每格只依赖已经算好的上方、左方和左上方。'
},'把目标字符改成与源字符相同的字符，观察替换代价。',
`char source = 'a', target = 'u';
// 两个单字符前缀：上格与左格均为 1，左上格为 0。
int removeCost = 1 + 1, insertCost = 1 + 1;
int diagonalCost = 0 + (source != target);
cout << min({removeCost, insertCost, diagonalCost});`,'1','把一个空串变成目标串需要几次插入？',
`string a, b;
getline(cin, a);
getline(cin, b);
int n = a.size(), m = b.size();
vector<vector<int>> dp(n + 1, vector<int>(m + 1));
for (int i = 0; i <= n; ++i) dp[i][0] = i; // 删除全部字符。
for (int j = 0; j <= m; ++j) dp[0][j] = j; // 从空串逐个插入。
for (int i = 1; i <= n; ++i) {
    for (int j = 1; j <= m; ++j) {
        int diagonal = dp[i-1][j-1] + (a[i-1] != b[j-1]);
        dp[i][j] = min({dp[i-1][j] + 1, dp[i][j-1] + 1, diagonal});
    }
}
cout << dp[n][m];`,
['目标前缀依次为空串、c、cu、cut，初始行是 [0,1,2,3]。','加入源字符 c，得到 [1,0,1,2]。加入 a 时，ca 变成 cu 只需替换末字符，这一行是 [2,1,1,2]。','最后两个 t 相同，右下角沿用左上格的 1，答案为 1 次替换。'],'O(nm+n+m)。','O((n+1)(m+1))。',['vector','algorithm','string']);

addPractice('LeetCode','1143','https://leetcode.com/problems/longest-common-subsequence/','最长公共子序列','动态规划',
'输入两行小写字母串，每行最多 500 个字符，允许空串。输出两串的最长公共子序列长度。可以跳过字符，但须保持原顺序。',
['abcde\nace|3','abc\ndef|0','ba\nab|1','aa\na|1','\nabc|0','abc\n|0'],
{
  concept:'公共子序列在两个字符串中都要保持相同的先后顺序，可以跳过中间的字符。用 `dp[i][j]` 记录前缀 `a[0..i)` 和 `b[0..j)` 的最长公共子序列长度。只要一个前缀为空，答案就是 0。',
  reason:'末字符相同，可以接到两个较短前缀的公共子序列后面，取左上格加 1。末字符不同，至少有一边的末字符要跳过，取上格和左格中的较大值。',
  pitfall:'例如 ab 和 ac 虽然末字符不同，之前匹配的 a 仍然有效。把当前格清零会漏掉这样的结果。',
  method:'从短前缀推向长前缀，按行填表。从第 1 行、第 1 列开始比较对应的末字符，最后读取右下角。'
},'把源串中的 b 改成 c，观察它何时能与目标串中的 c 匹配。',
`string a = "ab", b = "ac";
vector<vector<int>> dp(3, vector<int>(3));
for (int i = 1; i <= 2; ++i) {
    for (int j = 1; j <= 2; ++j) {
        // 末字符匹配时，沿左上角多接一个字符。
        if (a[i-1] == b[j-1]) dp[i][j] = dp[i-1][j-1] + 1;
        else dp[i][j] = max(dp[i-1][j], dp[i][j-1]);
    }
}
cout << dp[2][2];`,'1','两个末字符不同，分别舍弃哪一边能得到两个更小的子问题？',
`string a, b;
getline(cin, a);
getline(cin, b);
int n = a.size(), m = b.size();
vector<vector<int>> dp(n + 1, vector<int>(m + 1));
for (int i = 1; i <= n; ++i) {
    for (int j = 1; j <= m; ++j) {
        // 空前缀所在的行和列已初始化为 0。
        if (a[i-1] == b[j-1]) dp[i][j] = dp[i-1][j-1] + 1;
        else dp[i][j] = max(dp[i-1][j], dp[i][j-1]);
    }
}
cout << dp[n][m];`,
['按空串、a、ac、ace 排列各列。读完源串的 a 后，该行是 [0,1,1,1]，读入 b 后不变。','读到 c 时，匹配列 ac 的末字符，左上格 1 加 1 得 2，该行变成 [0,1,2,2]。','跳过 d 后读到 e，右下格从左上格 2 得到 3，对应子序列 ace。'],'O(nm+n+m)。','O((n+1)(m+1))。',['algorithm','string','vector']);

addPractice('LeetCode','1547','https://leetcode.com/problems/minimum-cost-to-cut-a-stick/','切棍子的最小成本','区间动态规划',
'第一行输入木棍长度 L（1 至 1000000），第二行给出最多 100 个互不相同的整数切点，均在 0 与 L 之间。切点可乱序，也可为空。每次切割花费等于当前这一段的长度，输出完成全部切割的最小总成本。',
['6\n2 4|10','7\n5 1 4 3|16','10\n|0','10\n9|10','9\n1 8|17'],
{
  concept:'第一刀切在哪里，会改变后续各段的长度和费用。先将切点和两端点一起排序，用 `dp[l][r]` 表示完成 `p[l]` 与 `p[r]` 之间所有切割的最小总成本。相邻端点之间没有切点，成本为 0。',
  reason:'枚举这段的第一刀 k。此刀花费 p[r] − p[l]，随后左右两段互不影响，可以分别取最优解。把第一刀的成本和两段的最优成本相加，在所有 k 中选最小值。',
  pitfall:'成本取实际木棍长度 p[r] − p[l]，而非数组下标差 r − l。按端点间距从小到大填表，才能先得到两个子区间的答案。',
  method:'排序并补齐端点，初始化无切点区间，按跨度枚举区间，再枚举首刀。完整区间的状态就是答案。'
},'假设第一刀切在 2 或 4，比较两种方案。把棍长从 6 改成 7 再运行。',
`int length = 6;
// 第一刀均花费整棍长度，第二刀只需支付剩余待切段的长度。
int cutAtTwo = length + (length - 2);
int cutAtFour = length + 4;
cout << min(cutAtTwo, cutAtFour);`,'10','如果已经确定了第一刀的位置，左右两段的切割顺序会影响彼此的成本吗？',
`int length, cut;
cin >> length;
vector<int> p{0, length};
while (cin >> cut) p.push_back(cut);
sort(p.begin(), p.end());
int n = p.size();
vector<vector<int>> dp(n, vector<int>(n));
for (int gap = 2; gap < n; ++gap) {
    for (int l = 0; l + gap < n; ++l) {
        int r = l + gap;
        dp[l][r] = numeric_limits<int>::max();
        for (int k = l + 1; k < r; ++k) {
            // 支付第一刀，然后独立解决左右两个更短的区间。
            int cost = p[r] - p[l] + dp[l][k] + dp[k][r];
            dp[l][r] = min(dp[l][r], cost);
        }
    }
}
cout << dp[0][n-1];`,
['端点为 [0,2,4,6]。相邻端点间都不用切，成本为 0。','区间 [0,4] 只有切点 2，成本为 4。区间 [2,6] 只有切点 4，成本也为 4。','整棍先切 2 的成本为 6+0+4，先切 4 为 6+4+0，最小值为 10。'],'O(k³)，k 为含两端点的位置数。','O(k²)。',['algorithm','limits','vector']);

addPractice('洛谷','P1776','https://www.luogu.com.cn/problem/P1776','限量物品的最大价值','多重背包',
'第一行输入物品种数 n 和容量 W（1≤n≤40，0≤W≤200）。随后每行输入一类物品的价值、重量和库存（价值 1 至 1000，重量 1 至 200，库存 0 至 30）。输出总重量不超过容量的最大价值。',
['2 7\n3 2 2\n5 3 1|11','1 10\n3 2 2|6','1 0\n9 1 2|0','2 4\n9 1 0\n5 4 1|5','2 3\n5 5 2\n6 4 1|0'],
{
  concept:'多重背包限制每类物品的可用数量。一类物品可以一件都不取，也可以取若干件，最多取到库存上限。用 `old[c]` 保存只考虑前几类物品、总重量不超过 c 时的最大价值。',
  reason:'处理重量 w、价值 v 的新物品时，枚举件数 k，使 k 不超过库存且 k×w 不超过容量 c。候选价值是 old[c-k×w]+k×v。取所有候选中的最大值，得到新表的这一格。',
  pitfall:'枚举件数时必须读取上一类算完的旧表。若读了本轮刚更新的状态，就可能把同一份库存算两遍。',
  method:'开始新一轮时复制上一轮的表，表示不选当前物品。再对各个容量依次尝试选一件、两件或更多，直到耗尽库存或剩余容量不足。'
},'每行依次显示容量 4 和 7 的最大价值。把第一类物品的库存从 2 改成 1，再计算第二轮能从旧表中取到多少价值。',
`vector<int> best(8, 0);
auto add = [&](int value, int weight, int stock) {
    const auto old = best; // 固定上一轮的状态，避免重复使用这批库存。
    for (int c = 0; c <= 7; ++c) {
        for (int k = 1; k <= stock && k * weight <= c; ++k) {
            int candidate = old[c - k * weight] + k * value;
            best[c] = max(best[c], candidate);
        }
    }
    cout << best[4] << " " << best[7] << "\\n";
};
add(3, 2, 2); // 参数依次是每件价值、重量和可用件数。
add(5, 3, 1); // 容量 7 可从旧容量 4 的最优方案接上这件物品。`,'6 6\n6 11','容量装得下三件，但库存只有两件时，枚举应停在哪里？',
`int n, capacity;
cin >> n >> capacity;
vector<int> best(capacity + 1);
for (int i = 0; i < n; ++i) {
    int value, weight, stock;
    cin >> value >> weight >> stock;
    const vector<int> old = best; // 固定上一类的结果。
    for (int c = 0; c <= capacity; ++c) {
        for (int k = 1; k <= stock && k * weight <= c; ++k) {
            best[c] = max(best[c], old[c - k * weight] + k * value);
        }
    }
}
cout << best[capacity];`,
['先处理价值 3、重 2 的两件物品。容量 4 和 7 的最大价值都是 6，库存已用完。','再看重量为 3 的物品。在容量 7 下，不取时价值仍为 6。取一件可得 old[4] + 5 = 11，因此更新为 11。'],'O(n(W+1)(K+1))，K 为最大库存。','O(W+1)。',['algorithm','vector']);

addPractice('洛谷','P1352','https://www.luogu.com.cn/problem/P1352','没有上司的舞会','树形动态规划',
'输入人数 n（1 至 2000），再输入每人的快乐值（−1000 至 1000），随后 n−1 对整数表示下属和直属上司的编号（1 至 n）。关系构成一棵树。直属上下级不能同时出席，可以无人出席，求最大快乐值。',
['3\n5 4 3\n2 1\n3 1|7','1\n-5|0','3\n6 4 5\n1 2\n3 1|9','1\n8|8','4\n1 9 2 3\n1 2\n3 2\n4 2|9'],
{
  concept:'把上下级关系画成一棵树。对每个节点 u 保存两个子树最优值，`take[u]` 表示 u 出席时的最大总快乐值，`skip[u]` 表示 u 缺席时的最大总快乐值。上级是否出席决定了下级可以选择哪些状态。',
  reason:'若 u 出席，每个直属下属 v 都只能缺席。若 u 缺席，各下属可独立选出席或缺席的较优方案。先算完孩子，再把贡献累加到父节点。',
  pitfall:'只禁止直属上下级同时出席，祖孙可以一起出席。根节点的编号也不一定是 1。',
  method:'找到没有上司的根，从根向下记录遍历顺序，再倒序合并子树。最后比较根出席和缺席的两个结果。'
},'把上司的快乐值从 5 改为 9，比较选上司和选两位下属的总快乐值，它们中哪一个更高？',
`int take = 5, skip = 0;
for (int child : {4, 3}) {
    // 这里孩子都是叶子。上司缺席时，叶子可以单独出席。
    skip += max(0, child);
}
cout << max(take, skip);`,'7','上司缺席时，是否必须让每个下属都出席？',
`int n;
cin >> n;
vector<int> take(n), skip(n), hasParent(n);
vector<vector<int>> children(n);
for (int &value : take) cin >> value;
for (int i = 1; i < n; ++i) {
    int child, parent;
    cin >> child >> parent;
    children[parent - 1].push_back(child - 1);
    hasParent[child - 1] = 1;
}
int root = 0;
while (hasParent[root]) ++root;
vector<int> order{root};
for (int i = 0; i < (int)order.size(); ++i) {
    for (int v : children[order[i]]) order.push_back(v);
}
for (int i = n - 1; i >= 0; --i) {
    int u = order[i];
    for (int v : children[u]) {
        take[u] += skip[v]; // 上司出席，孩子只能缺席。
        skip[u] += max(take[v], skip[v]);
    }
}
cout << max(take[root], skip[root]);`,
['两个叶子的（出席，缺席）分别为 (4,0) 和 (3,0)。','根出席得到 5+0+0=5。根缺席得到 max(4,0)+max(3,0)=7，因此选两名下属。'],'O(n)。','O(n)。',['algorithm','vector']);

addPractice('LeetCode','526','https://leetcode.com/problems/beautiful-arrangement/','优美的排列','状态压缩动态规划',
'输入整数 n（1 至 15）。将 1 至 n 各用一次组成排列，每个位置 i 的数 x 必须满足 x 能被 i 整除或 i 能被 x 整除，位置从 1 开始。输出合法排列数。',
['2|2','1|1','3|3','4|8','5|10'],
{
  concept:'用二进制位表示一个集合。从最低位起按 0 编号，整数 `mask` 的第 x − 1 位为 1 表示已经用过数字 x。`dp[mask]` 记录恰好用掉这组数的合法前缀数。空前缀只有一种，因此 `dp[0] = 1`。',
  reason:'下一位置等于已用数字个数加 1。构造下一步时只需知道哪些数字还可选，以及当前位置，所以不同排列前缀可以合并进同一个状态。',
  pitfall:'转移时要累加方案数。两个不同前缀即使使用同一批数字，也可能各自贡献一个完整排列。',
  method:'按 mask 从小到大处理，每次加入一个未使用且满足整除条件的数。加入一位总会得到更大的 mask，所有数字都用完时读取答案。'
},'把 mask 从 1 改为 2，观察加入数字 2 之前它是否已经被使用。',
`int mask = 1, x = 2;
int bit = 1 << (x - 1); // 数字 2 对应从右数第二位。
cout << ((mask & bit) != 0) << " " << (mask | bit);`,'0 3','为什么不需要在状态里额外保存下一个位置？',
`int n;
cin >> n;
int states = 1 << n;
vector<long long> dp(states);
dp[0] = 1;
for (int mask = 0; mask < states; ++mask) {
    int position = 1;
    for (int bits = mask; bits; bits &= bits - 1) ++position;
    for (int x = 1; x <= n; ++x) {
        int bit = 1 << (x - 1);
        if ((mask & bit) || (x % position && position % x)) continue;
        dp[mask | bit] += dp[mask]; // 将当前前缀的全部方案延长一位。
    }
}
cout << dp.back();`,
['n=2 时空集合 00 有一个前缀，位置 1 可放 1 或 2，状态 01 与 10 各有一种方案。','从 01 加入 2，从 10 加入 1，均满足位置 2 的整除条件。两条路径汇入 11，方案数为 2。'],'O(n·2ⁿ)。','O(2ⁿ)。',['vector']);

addPractice('LeetCode','600','https://leetcode.com/problems/non-negative-integers-without-consecutive-ones/','不含连续 1 的非负整数','数位动态规划',
'输入整数 N（0 至 1000000000），输出闭区间 [0,N] 中二进制表示不含连续两个 1 的整数个数，计入 0。',
['5|5','0|1','3|3','7|5','8|6','10|8'],
{
  concept:'从最高位向右构造二进制数。每一步只需记录已选前缀是否仍与上界相等，以及上一位是否为 1。用 `dp[tight][last]` 统计符合这两项条件的合法前缀数。',
  reason:'前缀仍与上界对应部分相等时，本位不能超过 N 的对应位。前缀已经更小时，本位可自由选 0 或 1。若上一位是 1，本位只能选 0。把旧状态的方案数加到新状态，最后对四个状态求和。',
  pitfall:'固定长度并补前导 0，可以让每个整数恰好出现一次。初始只有一个空前缀，它紧贴上界，上一位按 0 处理。',
  method:'逐位建立一张清零的新表，分别尝试允许的数位，再用新表替换旧表。'
},'假设当前前缀已经小于上界。把上一位从 1 改为 0，观察下一位的选择数。',
`int last = 1, choices = 0;
for (int bit = 0; bit <= 1; ++bit) {
    if (last && bit) continue; // 排除连续两个 1。
    ++choices;
}
cout << choices;`,'1','只记录上一位，能区分可以自由选数位和仍受上界限制的前缀吗？',
`int n;
cin >> n;
int high = 0;
while ((n >> high) > 1) ++high;
int dp[2][2] = {};
dp[1][0] = 1; // 空前缀与上界相同。
for (int i = high; i >= 0; --i) {
    int limit = (n >> i) & 1;
    int next[2][2] = {};
    for (int tight = 0; tight <= 1; ++tight) {
        for (int last = 0; last <= 1; ++last) {
            for (int bit = 0; bit <= (tight ? limit : 1); ++bit) {
                if (last && bit) continue;
                next[tight && bit == limit][bit] += dp[tight][last];
            }
        }
    }
    for (int t = 0; t <= 1; ++t)
        for (int b = 0; b <= 1; ++b) dp[t][b] = next[t][b];
}
cout << dp[0][0] + dp[0][1] + dp[1][0] + dp[1][1];`,
['N=5 的二进制为 101。首位可选 0 或 1，只有 1 仍贴着上界。','处理第二位后，合法前缀为 00、01、10。前缀 10 仍与上界相等。','最后一位得到 000、001、010、100、101，对应 0、1、2、4、5，共 5 个。'],'O(B)，B 为二进制位数。','O(1)。');

addPractice('LeetCode','834','https://leetcode.com/problems/sum-of-distances-in-tree/','树中距离之和','换根动态规划',
'输入节点数 n（1 至 20000），随后 n−1 行输入无向树的边，编号 0 至 n−1，每条边长度为 1。按节点编号输出从各节点到全树所有节点的距离之和。',
['4\n0 1\n1 2\n1 3|5 3 5 5','1|0','2\n1 0|1 1','4\n0 1\n1 2\n2 3|6 4 4 6','3\n2 0\n2 1|3 3 2'],
{
  concept:'先以 0 为根，求各点深度和每棵子树的大小。所有深度相加，就是顶点 0 到全树的距离和。把根移到相邻节点时，只需计算有多少点变近、多少点变远，无须重新遍历整棵树。',
  reason:'把根从父节点 u 移到孩子 v，原来 v 子树中的 size[v] 个点各近一步，其余 n−size[v] 个点各远一步。因此 ans[v]=ans[u]+n−2×size[v]。沿每条边都这样传一次，就得到所有答案。',
  pitfall:'size[v] 包含 v 本身，并且始终按最初以 0 为根的树计算。先自底向上求大小，再自顶向下传答案，不能颠倒这两个顺序。',
  method:'记录一次从根向外的遍历顺序和父节点。逆序将子树大小累加给父节点，然后按正序用换根公式计算距离和。'
},'把子树大小和原根距离和分别改为 1 和 4。移到叶子后，多少个点变近，多少个点变远？',
`int n = 4, size = 3, fromParent = 5;
// 子树内每个点近一步，子树外每个点远一步。
cout << fromParent - size + (n - size);`,'3','跨过父子之间的一条边时，哪些点会变近？哪些会变远？',
`int n;
cin >> n;
vector<vector<int>> adj(n);
for (int i = 1; i < n; ++i) {
    int a, b;
    cin >> a >> b;
    adj[a].push_back(b);
    adj[b].push_back(a);
}
vector<int> parent(n, -1), depth(n), size(n, 1), order{0};
vector<long long> ans(n);
for (int i = 0; i < n; ++i) {
    int u = order[i];
    ans[0] += depth[u];
    for (int v : adj[u]) {
        if (v == parent[u]) continue;
        parent[v] = u;
        depth[v] = depth[u] + 1;
        order.push_back(v);
    }
}
for (int i = n-1; i > 0; --i) {
    int v = order[i];
    size[parent[v]] += size[v]; // 先处理孩子。
}
for (int i = 1; i < n; ++i) {
    int v = order[i];
    ans[v] = ans[parent[v]] + n - 2 * size[v];
}
for (long long value : ans) cout << value << ' ';`,
['以 0 为根，深度为 0、1、2、2，故 ans[0]=5。节点 1 的子树包含 1、2、3，大小为 3。','从 0 移到 1：三个点近一步，一个点远一步，ans[1]=5−3+1=3。','从 1 移到任一叶子：一个点近一步，三个点远一步，两片叶子的距离和都是 5。'],'O(n)。','O(n)。',['vector']);

addPractice('LeetCode','688','https://leetcode.com/problems/knight-probability-in-chessboard/','骑士留在棋盘上的概率','概率动态规划',
'输入棋盘边长 n（1 至 25）、步数 k（0 至 20）和起点行列 r c（从 0 开始）。骑士每步等概率选择八种马步之一，出界即离开。输出走完 k 步仍在棋盘上的概率，固定保留六位小数。',
['3 2 0 0|0.062500','1 0 0 0|1.000000','1 1 0 0|0.000000','8 1 3 3|1.000000','3 1 0 0|0.250000'],
{
  concept:'用 `prob[r][c]` 表示走过当前步数后，骑士仍在棋盘内且恰好位于该格的概率。第 0 步只可能位于起点，因此起点概率为 1，其他位置均为 0。',
  reason:'从一格出发，八种方向各分到当前概率的八分之一。落点在棋盘内，就把这份概率累加到下一层的落点。出界的概率不再参与后续转移。最后一层所有格子的概率总和就是答案。',
  pitfall:'即使角落只有两步能留在棋盘内，每步仍各占八分之一。每轮都要清空下一层，避免把不同步数的概率混在一起。',
  method:'用两张棋盘逐层转移。步数为 0 时直接合计初始层，概率为 1。其余情况只对最终结果做输出格式化。'
},'把 `legalMoves` 从 2 改为 8，模拟八个方向都不会出界的内部格子，比较走一步后仍在棋盘上的概率。',
`int legalMoves = 2;
double probability = 1.0;
// 八个方向始终等可能，包括会出界的方向。
cout << fixed << setprecision(6) << probability * legalMoves / 8;`,'0.250000','为什么从角落出发时不能把起点概率平分给仅有的两个合法落点？',
`int n, steps, r, c;
cin >> n >> steps >> r >> c;
vector<vector<double>> prob(n, vector<double>(n));
prob[r][c] = 1;
int dr[] = {1,1,-1,-1,2,2,-2,-2};
int dc[] = {2,-2,2,-2,1,-1,1,-1};
for (int step = 0; step < steps; ++step) {
    vector<vector<double>> next(n, vector<double>(n));
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            for (int d = 0; d < 8; ++d) {
                int y = i + dr[d], x = j + dc[d];
                if (y >= 0 && y < n && x >= 0 && x < n)
                    next[y][x] += prob[i][j] / 8; // 汇总所有到达途径。
            }
        }
    }
    prob.swap(next);
}
double total = 0;
for (const auto &row : prob)
    for (double value : row) total += value;
cout << fixed << setprecision(6) << total;`,
['3×3 棋盘从 (0,0) 出发，第一步的合法落点为 (1,2) 和 (2,1)，各有 1/8，总和为 1/4。','第二步从两个落点各有两个方向留在棋盘内，四条路径各占 1/64，合计 4/64=0.062500。'],'O((k+1)n²)，每格只枚举八种方向。','O(n²)。',['vector','iomanip']);
