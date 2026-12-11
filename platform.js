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
'本站输入一行非负整数，依次表示每天的价格。最多进行一次先买后卖的交易，输出能赚到的最大差价；没有正收益时输出 0。',
['8 3 6 2 9|7','5 4 1|0','4|0','3 3 3|0','1 9 2|8'],
{
  concept: '把每一天都当成“假设今天卖出”的日子：只要你手里记着“今天之前出现过的最低买入价”，就能当场算出今天卖出最多能赚多少。',
  reason: '买卖必须“先买后卖”，所以第 i 天卖出时，唯一需要关心的历史信息就是前 i-1 天里的最低价，根本不用记住前面每天的完整价格序列。一边往后扫，一边顺手刷新“最低买价”和“最大利润”，一遍搞定。',
  pitfall: '千万别先求整个数组的“最大值减最小值”——如果最低价出现在最高价后面（比如 5 4 1），根本没法时光倒流回去买！另外全程价格一直跌时，不交易利润是 0，别输出负数。',
  method: '用 low 记录截至目前见过的最低价，用 best 记录最大利润（初值 0）。每读入一天价格，先用 price - low 更新 best，再用 min(low, price) 更新最低买价。'
},
'试着把今天的报价 today 从 6 改成 1 再跑一次：虽然当天卖出会亏损，但历史最大利润 best 依然稳稳守在 2 不会倒退。',
'// 昨天以前最低买价是 3，已知最大利润是 2。\nint low=3, best=2, today=6;\ncout << max(best,today-low);','3','假设已经定好今天卖出，你需要记住前面每一天的价格，还是只要记住一个数就够了？',
'int price; cin >> price;\nint low=price, best=0;\nwhile (cin >> price) {\n    // 先拿过去的最低价试着今天卖出，再更新最低买价，顺序不能倒。\n    best=max(best,price-low);\n    low=min(low,price);\n}\ncout << best;',
['第一天开盘 8，low=8、best=0；第二天跌到 3，刷新最低买价 low=3。','6 这天卖出赚 6-3=3；之后 2 刷新更低的买价，最后 9 卖出赚 9-2=7，best 最终定格在 7。'],'O(n)，价格只读一次。','O(1)，保存两个状态。',['algorithm']);
addPractice('LeetCode','136','https://leetcode.com/problems/single-number/','只出现一次的数字','位运算',
'输入一行非空整数序列。恰有一个数出现一次，其余各数都出现两次。在线性时间和常量额外空间内找出单独出现的数。',
['6 3 6 8 8|3','-5|-5','0 4 4|0','-2 0 -2 0 -9|-9'],
{
  concept: '按位异或（^）自带“消消乐”体质：任何数跟自己异或都会变成 0，跟 0 异或还是它自己，而且顺序随便换。把所有数全部异或到一起，成对的自动抵消，剩下的就是落单的那一个。',
  reason: '异或同时满足交换律和结合律，哪怕成对的两个数隔了十万八千里，在总异或和里最终也一定会两两归零，只留下那个唯一的单身数，既省掉哈希表的 O(n) 空间，也省掉排序的 O(n log n) 时间。',
  pitfall: '这个奇招专治“其他数都刚好出现偶数次（2 次）”的情况——如果有数出现了 3 次，它就消不掉了；另外异或累计变量的初始值必须设为 0，如果错设成 1 或第一个数再从头扫就会算偏。',
  method: '把累加器 result 初始化为 0，逐个读入整数并执行 result ^= x，读完直接输出 result。'
},
'试着把两个 12 换成另外一对相同的整数（哪怕是负数），看看异或结果是不是依然纹丝不动地返回 5。',
'int value=5;\n// 同一个数连续异或两次就会彻底抵消，把原值原封不动还回来。\ncout << (value ^ 12 ^ 12);','5','哪种位运算能让两个一模一样的数字凑在一起时自动相互抵消？',
'int result=0;\nfor (int x; cin >> x;) {\n    // 成对出现的数字对最终异或结果贡献为 0。\n    result ^= x;\n}\ncout << result;',
['result 从 0 开始，依次异或 6、3、6 后，两个 6 抵消，状态停在 3。','再连续异或两个 8，状态从 3 变成 11 又回到 3，最终输出 3。'],'O(n)，每项一次异或。','O(1)。');
addPractice('洛谷','P1428','https://www.luogu.com.cn/problem/P1428','小鱼比可爱','频数统计',
'输入 n（1 至 100）及从左到右的 n 个评分（0 至 10）。对每个位置，输出其左侧评分严格低于它的数量。',
['5\n2 1 2 4 2|0 0 1 3 1','1\n0|0','3\n5 5 5|0 0 0','4\n0 2 4 10|0 1 2 3'],
{
  concept: '小鱼的可爱程度只有 0 到 10 这 11 档。每读到一条新鱼时，只要开一个 11 格的小桶记住左边每种分数已经出现过几条，然后把比当前分数小的桶加起来就行。',
  reason: '因为分数取值范围非常小且固定（0..10），用频数桶代替回头重扫整段前缀，可以把原本每条鱼都要回头看一遍的判断压成最多加 11 次的固定开销。',
  pitfall: '注意两条细节：一是“不如自己可爱”指“严格低于”，循环累加只能加到 score - 1，千万别把相等的 score 也算进去；二是先统计输出、再把自己登记进桶里（其实相等不计影响不大，但养成“先查左边再登记自己”的顺序更不容易出错）。',
  method: '开一个长度为 11 的计数数组 seen 初始化为 0。依次读入每个评分 score，累加 seen[0..score-1] 并输出，随后执行 ++seen[score]。'
},
'试着把当前小鱼的分数 score 从 2 改成 1，观察“严格低于”为什么不会把跟它一样可爱的小鱼算进去。',
'int seen[11]{}; seen[1]=2; seen[2]=1;\nint score=2, lower=0;\n// 只统计下标严格小于 score 的桶，相等评分不算在内。\nfor(int i=0;i<score;++i) lower+=seen[i];\ncout<<lower;','2','频数桶应该在查左边答案之前登记当前小鱼，还是查完再登记？和自己同分的算不算？',
'int n; cin>>n;\nint seen[11]{};\nwhile(n--) {\n    int score; cin>>score;\n    int lower=0;\n    for(int i=0;i<score;++i) lower+=seen[i];\n    cout<<lower<<" ";\n    // 等统计完左侧后，再把这条小鱼记进桶里留给后面的鱼看。\n    ++seen[score];\n}',
['前两条鱼 2、1 左边都没有更小的数，输出 0 0；第三条鱼 2 左侧只有一个 1 更小，输出 1。','第四条鱼 4 比前面三条都大，输出 3；最后一条 2 依然只比那个 1 大，完整输出 0 0 1 3 1。'],'O(11n)，固定评分范围下为 O(n)。','O(11)，即 O(1)。');
addPractice('洛谷','P1567','https://www.luogu.com.cn/problem/P1567','统计天数','连续段扫描',
'输入天数 n（至少 1）和 n 个每日最高温度。选取相邻的一段日期，使每天都比前一天更热，输出这段日期最多包含多少天。',
['7\n2 4 4 5 7 1 3|3','1\n8|1','4\n8 6 4 2|1','4\n1 2 3 4|4'],
{
  concept: '只用一个变量 run 记着“截至今天，连续升温已经持续了几天”。今天严格比昨天暖和，就顺着旧段 run + 1；只要没暖和起来，旧段立刻断掉，但今天自己仍然算新一段的第 1 天。',
  reason: '要求“连续的一段日期”，所以一旦今天没比昨天热，前面攒的长度就作废了。整个过程只需要盯住昨天温度和当前连胜天数，顺手拿 max 更新历史最长纪录即可。',
  pitfall: '连续升温一旦断掉，run 必须重置成 1（今天自己算 1 天），绝对不能重置成 0！另外气温和昨天持平时（比如 4 接着 4）不算“更热”，要用严格大于 `>`。',
  method: '先读第一天温度作为 previous，置 run=1、best=1。之后每读入 today，若 today > previous 则 ++run，否则 run = 1，再刷新 best 和 previous。'
},
'试着把 today 从 5 改成 4（和昨天持平），观察连续升温段为什么会在这一天瞬间断回 1。',
'int yesterday=4,today=5,run=2;\n// 没能延续升温时，今天自己也算新一段的第 1 天，所以重置为 1 而不是 0。\nrun=today>yesterday ? run+1 : 1;\ncout<<run;','3','今天和昨天温度一模一样时，当前连续段的长度应该重置成 0 还是 1？',
'int n,previous; cin>>n>>previous;\nint run=1,best=1;\nfor(int i=1;i<n;++i){\n    int today; cin>>today;\n    // 只要不是严格变暖，就从今天重新起算第 1 天。\n    run=today>previous ? run+1 : 1;\n    best=max(best,run); previous=today;\n}\ncout<<best;',
['前两天 2、4 连续上升，run 变成 2；第三天还是 4，没严格升高，run 退回 1。','接着 5、7 把 run 一路推到 3；后面 1、3 只构成长度为 2 的新段，历史最长 best 仍是 3。'],'O(n)，每个读数只比较一次。','O(1)。',['algorithm']);
addPractice('牛客','HJ3','https://www.nowcoder.com/practice/3245215fffb84b7b81285493eae92ff0','明明的随机数','有序集合',
'输入 n，然后输入 n 个正整数。相同数只保留一次，按数值从小到大逐行输出。',
['6\n12 4 7 4 12 1|1\n4\n7\n12','1\n5|5','3\n8 8 8|8','4\n9 6 3 1|1\n3\n6\n9'],
{
  concept: '题目要求同时做到两件事：“去掉重复的数”和“按从小到大排好”。直接把所有输入一股脑塞进 std::set 里，这两件事它一次性全帮你办妥。',
  reason: 'std::set 底层是有序平衡树，插入已经存在的值时会自动忽略，不会放进第二份；而且遍历 set 时默认就是从小到大的升序，代码写起来最短最稳。',
  pitfall: '不要把 `std::set` 和 `std::unordered_set` 搞混了！unordered_set 虽然能去重，但遍历出来顺序是乱的，还得自己倒进数组排序；另外这题要求每行输出一个数，别忘了换行。',
  method: '读入 n 个整数并依次插入 std::set<int>，最后用范围 for 循环遍历集合逐行输出。'
},
'试着把第二个 insert 的值从 7 改成 3 再跑一遍，对比重复键不涨大小、不同键直接插入的差别。',
'set<int> values{7};\n// 集合里已经有 7 了，再次插入不会留下两份。\nvalues.insert(7);\ncout<<values.size();','1','哪个标准库容器能让你一边往里插数据，一边自动顺带完成“去重”和“从小到大排序”？',
'int n; cin>>n;\nset<int> values;\nwhile(n--){int x; cin>>x; values.insert(x);}\n// set 遍历出来天然就是从小到大的顺序。\nfor(int x:values) cout<<x<<char(10);',
['依次插入 12、4、7 后，集合内部会自动整理成 {4, 7, 12}。','后面的重复 4 和 12 直接被忽略，最后插入 1 后按序遍历输出 1、4、7、12。'],'O(n log(u+1))，u 为不同整数数目。','O(u)。',['set']);
addPractice('牛客','HJ10','https://www.nowcoder.com/practice/eb94f6a5b2ba49c6ac72d40b5ce95f50','字符个数统计','字符集合',
'读入一行 ASCII 字符，区分大小写并统计不同字符的数量。本站练习保留行内空格，行末换行符不计入。',
['cabca|3','aaaa|1','aAa|2','x x|2'],
{
  concept: '标准 ASCII 字符总共也就 0 到 127 这 128 个编码。准备一个长度为 128 的布尔数组当“签到表”，整行扫一遍，只有第一次来签到的字符才让总数加 1。',
  reason: '把字符直接转成数组下标去查“来没来过”，是 O(1) 的查表操作，比把字符丢进 std::set 更快更轻；而且大小写字母（比如 A=65、a=97）编码本来就不同，天然区分大小写。',
  pitfall: '第一，如果用 `cin >> s` 遇到带空格的一行（比如 `x x`）会在空格处直接截断，必须用 `getline(cin, line)` 读一整行；第二，用字符做下标前转成 `unsigned char`，避免扩展字符变成负数下标越界。',
  method: '用 getline 读整行，建一个 bool seen[128]{} 数组。遍历每个字符，若 !seen[c] 则标记 seen[c]=true 并递增 count。'
},
'试着把字符串 \"BAA\" 最后一个 A 改成小写 a，看看区分大小写后不同字符数是怎么变成 3 的。',
'bool seen[128]{}; int count=0;\nfor(unsigned char c:string("BAA")) {\n    // 只有以前没见过这个字符时，才签到并让总数加 1。\n    if(!seen[c]) { seen[c]=true; ++count; }\n}\ncout<<count;','2','如果输入的一行里包含空格，直接用 cin >> word 能把整行读全吗？',
'string line; getline(cin,line);\nbool seen[128]{}; int count=0;\nfor(unsigned char c:line){\n    if(!seen[c]){\n        // 每个字符编码只会在第一次出现时触发计数。\n        seen[c]=true; ++count;\n    }\n}\ncout<<count;',
['读到 c、a、b 时对应标志位都是第一次变 true，count 一路涨到 3。','后面再碰到 c 和 a 时标志位早就亮了，直接跳过，最终输出 3。'],'O(n)，遍历输入字符。','O(n)，保存输入行；标志表额外 O(1)。',['string']);

const classicStart = problems.length;
addPractice('牛客','NC65','https://www.nowcoder.com/practice/c6c7742f5ba7442aada113136ddea0c3','斐波那契数列','动态规划',
'输入 n（1 至 40）。第 1、2 项都是 1，之后每一项等于前两项之和。输出第 n 项。',
['6|8','1|1','2|1','40|102334155'],
{
  concept: '算斐波那契数列第 i 项时，你眼前的计算其实只依赖刚刚算出来的那相邻两项。用两个变量一直往前“滚动接力”，就能算到任意第 n 项，连数组都不用开。',
  reason: '很多人一听递归定义就直接写 `fib(n-1) + fib(n-2)`，结果同一个子问题被反复算成指数级爆炸（n=40 就要算几亿次）。改成从 3 往 n 递推，线性一遍过。',
  pitfall: '写滚动更新 `a = b; b = a + b;` 是个经典手误——把 a 覆盖成 b 之后再去算 a + b，其实算出来的是 b + b！必须先用临时变量 `next = a + b` 存好和，再移动指针。',
  method: '初始化 a = 1, b = 1 代表第 1、2 项，从 i = 3 循环到 n，每轮先算 next = a + b，再依次更新 a = b、b = next，最终输出 b。'
},
'试着把 b 从 2 改成 3 跑一次，注意看临时变量 next 是如何护住旧值不被提前覆盖的。',
'int a=1,b=2;\n// 一定要先把两数之和存进 next，才能丢掉旧的 a。\nint next=a+b; a=b; b=next;\ncout<<a<<" "<<b;','2 3','如果省掉临时变量 next，先写 a = b 再算 a + b，会不小心重复加了哪个数？',
'int n; cin>>n;\nint a=1,b=1;\nfor(int i=3;i<=n;++i){\n    // 进入本轮时，a 和 b 分别是第 i-2 和第 i-1 项。\n    int next=a+b; a=b; b=next;\n}\ncout<<b;',
['n=6，从第 1、2 项的 (1, 1) 起步，第 3、4 步滚动变成 (1, 2) 和 (2, 3)。','第 5、6 步继续滚动成 (3, 5) 和 (5, 8)，循环结束时 b 恰好是第 6 项 8。'],'O(n)。','O(1)。');
addPractice('LeetCode','35','https://leetcode.com/problems/search-insert-position/','搜索插入位置','二分查找',
'第一行输入目标整数，第二行输入严格递增的非空整数序列。输出目标已有的位置，或插入后保持升序的位置，下标从 0 开始。',
['6\n2 4 8 13|2','4\n2 4 8|1','0\n2|0','10\n2 6|2'],
{
  concept: '无论是“找到目标的位置”还是“找它该插在哪个位置”，其实都在问同一件事：数组里“第一个大于等于 target 的元素”下标是多少？',
  reason: '采用左闭右开区间 `[lo, hi)`（`hi` 一开始设为 `a.size()`，表示允许插到数组最末尾）来写二分，循环条件 `lo < hi` 清晰干净，每次排除掉不可能的那半边，最后 `lo` 和 `hi` 撞在一起的位置就是唯一答案。',
  pitfall: '二分的右边界 `hi` 不能设成 `n - 1`！因为当目标比数组里所有数都大时，它应该插在下标 `n` 的末尾位置，设成 `n - 1` 就永远返不出 `n` 了；另外中点记得用 `lo + (hi - lo) / 2` 防溢出。',
  method: '令 lo = 0, hi = a.size()。当 lo < hi 时取中点 mid：若 a[mid] < key 说明答案必在右侧，令 lo = mid + 1；否则答案可能是 mid 或在其左侧，令 hi = mid。'
},
'试着把查找目标 key 从 6 改成 9，运行看看一次中点比较后搜索区间 `[lo, hi)` 会往哪一边收缩。',
'int a[]={2,4,8,13},key=6,lo=0,hi=4;\nint mid=(lo+hi)/2;\n// a[mid] >= key 时，mid 自己也可能是最终插入点，不能写成 hi = mid - 1。\nif(a[mid]<key) lo=mid+1; else hi=mid;\ncout<<lo<<" "<<hi;','0 2','当目标值比数组里所有数都大时，合法的插入下标能等于数组长度吗？',
'int key,x; cin>>key; vector<int> a;\nwhile(cin>>x) a.push_back(x);\nint lo=0,hi=a.size();\nwhile(lo<hi){\n    int mid=lo+(hi-lo)/2;\n    // lo 左边的所有元素都已经确定严格小于 key。\n    if(a[mid]<key) lo=mid+1; else hi=mid;\n}\ncout<<lo;',
['区间 [0, 4) 中点下标 2 对应值是 8（不小于 6），所以收缩右界 hi=2。','接着 [0, 2) 中点下标 1 对应值是 4（小于 6），推进左界 lo=2，边界重合输出 2。'],'查找 O(log(n+1))，含读入 O(n)。','O(n) 保存数组，查找额外 O(1)。',['vector']);
addPractice('牛客','NC19','https://www.nowcoder.com/practice/459bd355da1549fa8a49e350bf3df484','连续子数组的最大和','动态规划',
'读入一行非空整数序列，输出所有非空连续片段中的最大和。本站保证总绝对值和不超过 64 位有符号整数范围。',
['-3 4 -1 5 -8|8','-7 -2 -9|-2','0|0','5 -9 6|6'],
{
  concept: '这就是经典的 Kadane 算法。走到每个数 x 时，只问自己一句：前面的连续段到现在为止算出来的“最高积累”ending，到底是个帮手（正数）还是个累赘（负数）？是帮手就接上去，是累赘就干脆甩掉从 x 另起炉灶。',
  reason: '以当前位置结尾的最大连续和，要么只包含 x 自己，要么是“上一项结尾的最大连续和 + x”。一边往后推演 ending，一边拿全局最大值 best 记下路上见过的巅峰就行。',
  pitfall: '当整个数组全是负数时（如 -7 -2 -9），绝对不能把 ending 和 best 初始化成 0！一旦初始为 0，最后就会输出空子数组的和 0，违反“非空连续片段”的要求。必须用第一个读到的元素来初始化它们。',
  method: '先读入首元素 x，令 ending = x, best = x（用 long long）。之后每读入新元素 x，更新 ending = max(x, ending + x)，再更新 best = max(best, ending)。'
},
'试着把当前元素 x 从 -1 改成 -8，观察“当前结尾最优和”跌下去时，“历史最佳值”为什么不受牵连。',
'int ending=4,best=4,x=-1;\n// 甩掉负累还是接续前段，只影响当前结尾这一项。\nending=max(x,ending+x);\ncout<<ending<<" "<<max(best,ending);','3 4','如果输入序列全是负数，题目允许输出“空片段”的和 0 当答案吗？',
'long long x; cin>>x;\nlong long ending=x,best=x;\nwhile(cin>>x){\n    // 当前元素要么自己单飞重开一段，要么接在前面那段后面。\n    ending=max(x,ending+x); best=max(best,ending);\n}\ncout<<best;',
['用首项 -3 初始化 ending 和 best；读到 4 时果断舍弃前面的负前缀，ending=4、best=4；读 -1 时接续变成 3，best 保留 4。','读到 5 时 ending 升到 8 并刷新 best=8；最后的 -8 让 ending 跌回 0，最终答案仍是 8。'],'O(n)。','O(1)。',['algorithm']);
addPractice('LeetCode','733','https://leetcode.com/problems/flood-fill/','图像渲染','图搜索',
'输入行数 R、列数 C、从 0 开始的起点行列和新颜色，再输入 R×C 个整数。把起点所在的四邻接同色块涂为新颜色，逐行输出图像。',
['2 3 0 0 9\n1 1 0\n0 1 1|9 9 0\n0 9 9','1 2 0 0 1\n1 1|1 1','2 2 1 1 3\n1 0\n0 1|1 0\n0 3','1 1 0 0 0\n7|0'],
{
  concept: '就像在画图软件里用“油漆桶”工具点一下某个像素：从起点出发，只沿着上下左右四个方向去染颜色跟“起点原本颜色”一模一样的邻居，一直铺满整片同色区域为止。',
  reason: '用队列做 BFS，只要把符合条件的邻居顺手涂上新颜色再推进队列，“涂新色”这一步本身就顺便充当了“已访问标记”，绝不会再被重复入队。',
  pitfall: '有个极经典的死循环坑：如果新颜色和起点原本的颜色本来就一模一样（old == color），你涂完色它还是老样子，会不断重复入队直接死循环！所以开头必须加一句判断：old == color 时直接跳过搜索输出原图。',
  method: '记录起点原色 old；若 old != color，将起点涂色并入队。循环出队检查上下左右四邻格，只要在边界内且颜色等于 old，就立刻改涂 color 并入队。'
},
'试着把 oldColor 改成 2，看看四邻接的像素中哪些会满足条件准备入队。',
'int oldColor=1,count=0;\n// 只把颜色等于起点原色 oldColor 的邻居拉进队列。\nfor(int color:{1,2,1,0}) if(color==oldColor) ++count;\ncout<<count;','2','如果靠“涂成新颜色”来防止重复入队，万一新颜色和原颜色一模一样会发生什么？',
'int r,c,s,t,color; cin>>r>>c>>s>>t>>color;\nvector<vector<int>> a(r,vector<int>(c));\nfor(auto& row:a) for(auto& x:row) cin>>x;\nint old=a[s][t]; queue<pair<int,int>> q;\nif(old!=color){a[s][t]=color; q.emplace(s,t);}\nint dr[]={1,-1,0,0},dc[]={0,0,1,-1};\nwhile(!q.empty()){\n    auto [i,j]=q.front(); q.pop();\n    for(int k=0;k<4;++k){\n        int y=i+dr[k],x=j+dc[k];\n        if(y>=0 && y<r && x>=0 && x<c && a[y][x]==old){\n            // 入队的同时就改色，兼作访问标记，绝不重复入队。\n            a[y][x]=color; q.emplace(y,x);\n        }\n    }\n}\nfor(auto& row:a){for(int x:row) cout<<x<<" "; cout<<char(10);}',
['起点 (0,0) 先改成 9 并入队，向右找到同色的 (0,1) 改色入队，向下的 0 颜色不同不入队。','接着经 (1,1) 蔓延到右下角 (1,2)，四个相连的 1 全部染成 9，两个 0 原封不动。'],'O(RC)。','O(RC)，网格与队列。',['vector','queue','utility']);
addPractice('洛谷','P1873','https://www.luogu.com.cn/problem/P1873','砍树','二分查找',
'输入树数 n、所需木材 M，随后输入 n 个树高。锯片固定在整数高度 h，只收集每棵树高于 h 的部分。保证有解，求仍能收集至少 M 的最高高度。',
['3 6\n3 8 10|6','1 5\n5|0','3 3\n4 4 4|3','3 2000000000\n1000000000 1000000000 1000000000|333333333'],
{
  concept: '锯片抬得越高，砍下来的木头总量就越少——这就是清晰的“单调性”。不用去推复杂公式，直接在 [0, 最高树高] 之间二分猜锯片高度 h，猜一个就算一下够不够 M 就行。',
  reason: '可行高度是一段从 0 开始的连续前缀，我们要找的是“最后一个仍能凑够 M 木材的边界高度”。只要某高度够用，就保留它作为候选并大胆往更高处试探；不够用就老老实实往下压。',
  pitfall: '有两个大坑：第一，算收集总木材量 `wood` 时，很多棵十亿高的树累加起来会轻松爆掉 32 位 int，必须全程用 `long long`；第二，寻找“最后一个可行值”时每次更新 `lo = mid`，中点一定要向上取整写成 `lo + (hi - lo + 1) / 2`，否则还剩两个相邻数时 `mid == lo` 会死循环！',
  method: '令 lo = 0, hi = max(trees)。当 lo < hi 时取偏右中点 mid = lo + (hi - lo + 1) / 2，统计所有高于 mid 的差值总和 wood；若 wood >= need 则 lo = mid，否则 hi = mid - 1。'
},
'试着把锯片高度 h 从 6 抬高到 7，算算砍下来的木材总量还够不够需求量 6。',
'int h=6,sum=0;\n// 每棵树只砍掉比锯片高出来的那一截，矮过锯片的树贡献 0。\nfor(int x:{3,8,10}) sum+=max(0,x-h);\ncout<<sum;','6','试探高度 mid 够用时应该往哪边继续找？所有树砍下来的总木材量会不会超出 int？',
'int n; long long need; cin>>n>>need;\nvector<long long> trees(n); for(auto& x:trees) cin>>x;\nlong long lo=0,hi=*max_element(trees.begin(),trees.end());\nwhile(lo<hi){\n    long long mid=lo+(hi-lo+1)/2,wood=0;\n    for(auto h:trees) wood+=max(0LL,h-mid);\n    // 够用时保留 mid 本身，接着试探能不能把锯片再抬高一点。\n    if(wood>=need) lo=mid; else hi=mid-1;\n}\ncout<<lo;',
['范围 [0, 10] 先试 5，砍下 8 够用，收缩到 [5, 10]；再试 8 只得 2 不够，缩到 [5, 7]。','继续试 6 刚好砍下 6 够用，试 7 得 4 不够，最终锁定最高可行高度 6。'],'O(n log(H+1))，H 为最高树高。','O(n)。',['vector','algorithm']);
addPractice('洛谷','P1048','https://www.luogu.com.cn/problem/P1048','采药','动态规划',
'输入总时间 T、药材数 m，再输入每种药材的耗时与价值。每种至多采一次，在不超时的前提下输出最大总价值。',
['5 3\n2 4\n3 5\n4 8|9','3 1\n4 10|0','6 1\n2 4|4','4 2\n2 3\n2 3|6'],
{
  concept: '标准的 0/1 背包问题：每种草药要么采、要么不采。把状态压缩成一维数组 best[t]，表示“总耗时不超过 t 时的最大价值”，关键技巧在于更新预算时必须“从大到小倒序枚举”。',
  reason: '计算 best[t] 需要参考上一轮（还没考虑当前这株草药）的 best[t - cost]。如果把二维数组压扁成一维，从大预算 T 往小预算 cost 倒着更新，在修改 best[t] 的那一刻，比它小的 best[t - cost] 还没被本轮碰过，稳稳保存着上一轮的旧值。',
  pitfall: '一旦把内层循环错写成正序 `for (int t = cost; t <= T; ++t)`，前面刚更新过的 best[t - cost]（已经把这株药采了一遍）又会被后面更大的 t 拿去再加一次，瞬间变成“每种药能无限次采摘”的完全背包！',
  method: '开长度为 T + 1 的数组 best 初始化为 0。每读入一株药的耗时 cost 和价值 value，倒序从 T 遍历到 cost，执行 best[t] = max(best[t], best[t - cost] + value)。'
},
'试着把代码里的倒序循环改成正序 `for (int t = 2; t <= 4; ++t)`，运行看看同一株药是怎么被偷偷采了两次变成 6 的。',
'int best[5]{};\n// 只有一株耗时 2 价值 3 的药：倒序更新才能保证只被采一次。\nfor(int t=4;t>=2;--t) best[t]=max(best[t],best[t-2]+3);\ncout<<best[4];','3','同样是用一维数组，为什么把预算循环改成正序和倒序，会对应出完全不同的题目约束？',
'int T,m; cin>>T>>m; vector<int> best(T+1);\nwhile(m--){\n    int cost,value; cin>>cost>>value;\n    // 倒序遍历保证读取到的 best[t-cost] 还没用过当前这株药。\n    for(int t=T;t>=cost;--t) best[t]=max(best[t],best[t-cost]+value);\n}\ncout<<best[T];',
['第一株 (2, 4) 让预算 2..5 的最优价值都升到 4；第二株 (3, 5) 在预算 5 时搭上 best[2]=4，算出 9。','第三株 (4, 8) 虽然单株值 8，但在预算 5 内依然打不过前两株的组合 9，最终输出 9。'],'O(mT)。','O(T)。',['vector','algorithm']);
addPractice('LeetCode','322','https://leetcode.com/problems/coin-change/','零钱兑换','动态规划',
'第一行是目标金额 A（0 至 10000），第二行给出正整数面额。每种可用无限枚。输出凑足目标最少需要几枚，无法凑出则输出 −1。',
['6\n1 3 4|2','3\n2 4|-1','0\n2|0','8\n4|2'],
{
  concept: '凑出金额 s 最少需要几枚硬币，可以退一步想：假如最后放进钱包的那一枚是面额 c，那前面凑 s - c 也必须用了最少枚数。从小到大把金额 1 到 A 的最少枚数依次推出来就行。',
  reason: '这里每种硬币数量不限（完全背包求极小值），正序从小到大算金额 s 时，dp[s - c] 可能早就在更小金额里用过同一面额 c 了，正好顺理成章实现“硬币无限复用”。',
  pitfall: '绝对不能把不可达状态初始化成 `INT_MAX` 后直接加 1——整数上溢瞬间变成负数，后面取 `min` 全盘崩坏！把初值设为 `A + 1`（一个绝不可能达到的“极大值”，因为用最小面额 1 最多也就用 A 枚）既安全又好判无解。',
  method: '建长度为 A + 1 的数组 dp，全部初始化为 A + 1，单独令 dp[0] = 0。对每个金额 s = 1..A，遍历每种硬币面额 c：若 c <= s，更新 dp[s] = min(dp[s], dp[s - c] + 1)。最后若 dp[A] > A 输出 -1。'
},
'对比金额 6 的两个前驱选择：前驱 3（最后用面额 3）和前驱 2（最后用面额 4），看看取较小者怎么得出 2 枚。',
'int dp3=1,dp2=2;\n// 凑金额 6 时，要么从金额 3 再加一枚 3，要么从金额 2 再加一枚 4。\ncout<<min(dp3+1,dp2+1);','2','金额为 0 时最少需要几枚硬币？那些根本凑不出的金额应该初始化成什么值才安全？',
'int A; cin>>A; vector<int> coins;\nfor(int c;cin>>c;) coins.push_back(c);\nvector<int> dp(A+1,A+1); dp[0]=0;\nfor(int s=1;s<=A;++s){\n    for(int c:coins) if(c<=s){\n        // 允许在 dp[s-c] 的基础上再补一枚面额 c。\n        dp[s]=min(dp[s],dp[s-c]+1);\n    }\n}\ncout<<(dp[A]>A ? -1 : dp[A]);',
['面额 1、3、4 下，dp[0..4] 算出来分别是 0、1、2、1、1；金额 5 最优用 4+1 共 2 枚。','算金额 6 时尝试三个前驱：dp[5]+1=3、dp[3]+1=2、dp[2]+1=3，最终选出两枚 3 的最优解 2。'],'O(Ak)，k 为面额数。','O(A+k)。',['vector','algorithm']);
addPractice('洛谷','P1443','https://www.luogu.com.cn/problem/P1443','马的遍历','图搜索',
'输入棋盘行数、列数、起点行和列（坐标从 1 开始）。马每步在一个方向走两格、另一方向走一格。输出到各格的最少步数，不可达填 −1。',
['3 3 1 1|0 3 2\n3 -1 1\n2 1 4','1 1 1 1|0','1 3 1 2|-1 0 -1','2 3 1 1|0 -1 -1\n-1 -1 1'],
{
  concept: '棋盘上马走“日”字，一共有 8 个固定跳法，而且每跳一次步数都是 +1。想求起点到棋盘上每个格子最少跳几步，从起点跑一遍广度优先搜索（BFS）就全部搞定。',
  reason: '因为每一步的代价完全一样（都是 1 步），BFS 会按“1 步可达 → 2 步可达 → 3 步可达……”的层次往外扩散，第一次落脚到某个格子时记下的步数，一定就是最少步数。',
  pitfall: '输入给的起点坐标是从 1 开始编号的，放到 0-indexed 的二维数组里之前一定要先各减 1！另外注意 3×3 棋盘的正中心 (1, 1)（1-indexed 的 (2, 2)）马从任何地方都跳不进去，一定要保持初值 -1。',
  method: '将起点坐标减 1，建 R×C 距离表全填 -1，起点设 0 并入队。每出队一格就枚举 8 个“日”字偏移，若在棋盘内且 d[y][x] < 0，就写入 d[i][j] + 1 并入队。'
},
'把起点的行列从 (0, 0) 改成 3×3 棋盘正中心的 (1, 1)，验证一下从正中心往外走 (2, 1) 偏移为什么会直接越界。',
'int row=0,col=0;\n// 演示中采用 0 起始下标。\nint y=row+2,x=col+1;\ncout<<(y<3 && x<3);','1','马站在棋盘角落出发时，8 种“日”字跳法里有几种还在棋盘边界内？',
'int r,c,s,t; cin>>r>>c>>s>>t; --s; --t;\nvector<vector<int>> d(r,vector<int>(c,-1));\nqueue<pair<int,int>> q; q.emplace(s,t); d[s][t]=0;\nint dy[]={1,1,-1,-1,2,2,-2,-2},dx[]={2,-2,2,-2,1,-1,1,-1};\nwhile(!q.empty()){\n    auto [i,j]=q.front(); q.pop();\n    for(int k=0;k<8;++k){\n        int y=i+dy[k],x=j+dx[k];\n        if(y>=0 && y<r && x>=0 && x<c && d[y][x]<0){\n            // 第一次踏进该格就锁定了最少步数。\n            d[y][x]=d[i][j]+1; q.emplace(y,x);\n        }\n    }\n}\nfor(auto& row:d){for(int x:row) cout<<x<<" "; cout<<char(10);}',
['从 (1, 1) 出发，1 步能跳到 (2, 3) 和 (3, 2)；第 2 步拓展出 (3, 1) 和 (1, 3)。','第 3 步走到 (1, 2) 与 (2, 1)，第 4 步到达右下角 (3, 3)；正中心始终不可达，保持 -1。'],'O(RC)，每格最多尝试八条边。','O(RC)。',['vector','queue','utility']);
addPractice('牛客','NC138','https://www.nowcoder.com/practice/7a71a88cdf294ce6bdf54c899be967a2','矩阵最长递增路径','图搜索与动态规划',
'输入行列数 R、C（本站各为 1 至 200）和整数矩阵。可向四邻格移动且值必须严格变大，求任意起点出发最多经过多少个格子。',
'2 3\n1 2 3\n6 5 4|6;1 1\n9|1;2 2\n3 3\n3 3|1;1 4\n4 3 2 1|4'.split(';'),
{
  concept: '路径要求每走一步数值“严格变大”，这天然保证了路径绝不可能绕圈成环！把所有格子按数值从小到大排个序，依次算出“以每个格子为终点的最长递增路径”，算当前格时所有更小的邻居早就已经算好了。',
  reason: '记忆化搜索可以按需计算同一个状态。令 `dfs(v)` 表示以格子 v 结尾的最长递增路径长度。若缓存中已有答案，直接返回；否则从长度 1 开始，对每个严格更小的四邻格 u，尝试用 `dfs(u) + 1` 更新最大值，再把结果存入缓存。求所有终点的最大值即可。例如一行 [1, 2, 3] 中，已知以 2 结尾的长度为 2，求 3 时直接复用它，就得到 3。递归只走向更小的值，因此不会成环；每格只展开一次，耗时 O(RC)。长路径会加深递归栈，本课的参考实现按值升序迭代计算同一组状态。',
  pitfall: '两个相邻格子数值相等时不能往前接续，必须严格用 `<` 判断（否则在相同数字之间就会左右横跳成无限长路径）；此外每个格子自己单独成一条路径时长度算 1，所以 dp 数组初值都要设成 1 而不是 0。',
  method: '将所有格子编号并按矩阵数值升序排序，dp 初值全为 1。按排序顺序访问每格 i，检查四邻格 j：若 a[j] < a[i]，更新 dp[i] = max(dp[i], dp[j] + 1)，全局取 dp 最大值。'
},
'试着把邻格值 neighbor 从 4 改成 5（和当前格相等），体会为什么严格递增必须用 `<` 而不能用 `<=`。',
'int value=5,neighbor=4,previous=3,length=1;\n// 只有比当前值严格更小的邻居，才能接过来延长路径。\nif(neighbor<value) length=max(length,previous+1);\ncout<<length;','4','因为一条路径可以从矩阵任意一格开始，每个格子的初始路径长度应该设为几？',
'int r,c; cin>>r>>c; int n=r*c;\nvector<int> a(n),order(n),dp(n,1);\nfor(int i=0;i<n;++i){cin>>a[i]; order[i]=i;}\nsort(order.begin(),order.end(),[&](int i,int j){return a[i]<a[j];});\nint dy[]={1,-1,0,0},dx[]={0,0,1,-1},best=1;\nfor(int i:order){\n    for(int k=0;k<4;++k){\n        int y=i/c+dy[k],x=i%c+dx[k];\n        if(y<0 || y>=r || x<0 || x>=c) continue;\n        int j=y*c+x;\n        // 值相等不能接，而比它小的邻居早就按顺序算好 dp[j] 了。\n        if(a[j]<a[i]) dp[i]=max(dp[i],dp[j]+1);\n    }\n    best=max(best,dp[i]);\n}\ncout<<best;',
['按值从小到大处理上排 1、2、3，算出来的最长路径长度依次为 1、2、3。','接着处理下排的 4（从上方的 3 接过来变成 4），再一路往左接上 5 和 6，最长达到 6 格。'],'O(N log(N+1))，N=RC，排序后邻接扫描 O(N)。','O(N)。',['algorithm','vector']);

const strategyStart = problems.length;
const disjointSet = `vector<int> parent(count), size(count,1);
for(int i=0;i<count;++i) parent[i]=i;
auto root=[&](int x){
    while(x!=parent[x]){
        parent[x]=parent[parent[x]]; // 查找顺手做路径压缩，把树压扁。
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
  concept: '胃口小的孩子最容易打发，先把两边都从小到大排好序：拿着手头最小的饼干去试当前还没喂饱的最小胃口，能喂饱就正好给他，绝不把大饼干浪费在小胃口上。',
  reason: '为什么这样一定最优（交换论证）？假如某个最优方案把一块更大的饼干给了胃口最小的孩子，我们把“刚好够用的小饼干”换给他、把大饼干留给后面胃口更大的孩子，原本能满足的人一个都不会少，只会更宽裕。',
  pitfall: '写代码时容易把外层循环写成“遍历孩子”，在内部找饼干时没跳过已经喂不饱任何人的小碎饼干；按饼干从小到大扫一遍更简洁——块块饼干拿去试当前下标 matched 的孩子，能喂饱就让 matched++，喂不饱直接扔掉这块饼干看下一块。',
  method: '将孩子胃口 needs 和饼干尺寸 cookies 分别升序排序，matched 初始化为 0。遍历每块饼干 c，若 matched < n 且 c >= needs[matched]，则 matched++。'
},
'试着把饼干尺寸 3 改成 1，观察“连最小胃口都喂不饱的碎饼干”是怎么直接被跳过而 matched 不前进的。',
'int appetite=2, biscuit=3, matched=0;\n// 小饼干喂不饱最小胃口就丢弃，孩子留着等下一块更大的饼干。\nif(biscuit>=appetite) ++matched;\ncout<<matched;','1','如果手里最小的一块饼干连胃口最小的孩子都满足不了，它还能用来满足其他孩子吗？',
'int n,m; cin>>n>>m; vector<int> needs(n),cookies(m);\nfor(int& x:needs) cin>>x;\nfor(int& x:cookies) cin>>x;\nsort(needs.begin(),needs.end()); sort(cookies.begin(),cookies.end());\nint matched=0;\nfor(int c:cookies){\n    // matched 既代表已满足人数，也指向下一个还没吃饱的孩子下标。\n    if(matched<n && c>=needs[matched]) ++matched;\n}\ncout<<matched;',
['最小胃口是 2：第一块饼干尺寸 1 太小喂不饱，丢弃，matched 保持 0。','第二块尺寸 3 满足胃口 2（matched=1），第三块尺寸 5 满足胃口 4（matched=2），最终输出 2。'],'O(n log(n+1)+m log(m+1))。','O(n+m)。',['vector','algorithm']);
addPractice('洛谷','P3367','https://www.luogu.com.cn/problem/P3367','并查集','并查集',
'输入元素数 n 和操作数 m，元素编号为 1 至 n。每次输入 z x y：z=1 合并两个元素所在集合，z=2 查询它们是否同组，逐次输出 Y 或 N。',
['4 5\n2 1 2\n1 1 2\n1 2 3\n2 1 3\n2 3 4|N Y N','1 1\n2 1 1|Y','2 3\n1 1 2\n1 2 1\n2 2 1|Y','3 1\n2 1 3|N'],
{
  concept: '把每个集合想成一棵树，帮派里的每个人都记着自己的“直属上级”是谁，一路顺藤摸瓜找到最顶上的大帮主（根）。两个人是不是一伙的，只要看他们的大帮主是不是同一个人就行。',
  reason: '为了防止树退化成一条长链导致每次找帮主走半天，加上两个加速招数：“路径压缩”（查过一次后顺便让沿路小弟直接认大帮主当上级）和“按规模合并”（矮树往高/大树底下挂），均摊耗时几乎就是 O(1)。',
  pitfall: '合并操作（z=1）时最常犯的错误是直接写 `parent[x] = y`，那等于只把 x 自己拐走了，丢下了 x 原本整个分支！必须先找到各自的根 `rx = root(x), ry = root(y)`，只有 `rx != ry` 时再把其中一棵的根挂到另一棵的根下面。',
  method: '初始化 parent[i]=i、size[i]=1。实现带路径压缩的 root(x) 查找根节点，unite(a,b) 将较小集合的根挂到较大集合的根下。'
},
'试着把查询点 x 从 2 改成 3，跟踪循环 `while (parent[x] != x)` 是怎么停在帮主节点上的。',
'int parent[]={0,1,1,3}; int x=2;\n// 大帮主（根）的父指针永远指向它自己。\nwhile(parent[x]!=x) x=parent[x];\ncout<<x;','1','合并两个元素所在集合时，应该直接连接 x 和 y，还是连接它们各自的根节点？',
'int n,m; cin>>n>>m; int count=n+1;\n'+disjointSet+'\nwhile(m--){\n    int z,x,y; cin>>z>>x>>y;\n    if(z==1) unite(x,y);\n    else cout<<(root(x)==root(y) ? "Y" : "N")<<char(10);\n}',
['起初 1 和 2 各自为政，查询输出 N；合并 1、2 后它们同属一棵树。','再合并 2、3 后 1、2、3 全聚到一起而 4 仍孤立，后续两次查询分别输出 Y 和 N。'],'O(n+mα(n))，α 为反阿克曼函数。','O(n)。',['vector','algorithm']);
addPractice('LeetCode','77','https://leetcode.com/problems/combinations/','组合','回溯',
'输入 n、k（本站 1≤k≤n≤12）。从 1 至 n 中选 k 个不同数，每行输出一个升序组合，所有组合按字典序排列。',
['4 2|1 2\n1 3\n1 4\n2 3\n2 4\n3 4','1 1|1','3 3|1 2 3','3 1|1\n2\n3'],
{
  concept: '选“组合”跟选“排列”不一样，{1, 2} 和 {2, 1} 算同一个组合。只要规定好“每次挑的下一个数必须比前面挑的更大”（把起点传给下一层 start = x + 1），就能自动做到既不重复、又刚好按字典序排好。',
  reason: '回溯就是沿着决策树一条路走到黑，凑满 k 个就输出；然后退回一步，把刚刚放进 path 里的末项弹出（撤销选择），换下一个兄弟数字继续试。加个剪枝：如果剩下的可选数字已经不够凑满还差的 need 个，直接止步省下无用分支。',
  pitfall: '两处常见错误：一是忘记在递归返回后 `path.pop_back()` 撤销现场，导致上一条分支的数字污染下一条分支；二是下一层递归参数错写成 `start + 1` 而不是 `x + 1`，会把同一层前面选过的数又拿来重选。',
  method: 'dfs(start) 记录当前还需选 need = k - path.size() 个数。need==0 时输出 path 并返回；否则让 x 从 start 枚举到 n - need + 1，依次压入 x、递归 dfs(x + 1)、再弹出 x。'
},
'假设前缀已经选了 2，试着把总数 n 从 5 改成 3，看看后面还能选的候选数字还剩几个。',
'int n=5,last=2;\n// 规定后面只能选严格更大的数，彻底杜绝同一组数字换个顺序重复输出。\nfor(int x=last+1;x<=n;++x) cout<<x<<" ";','3 4 5','当这一层刚刚选中数字 x 后，下一层递归的起始候选值应该从几开始？',
'int n,k; cin>>n>>k; vector<int> path;\nauto dfs=[&](auto self,int start)->void{\n    int need=k-int(path.size());\n    if(need==0){for(int x:path) cout<<x<<" "; cout<<char(10); return;}\n    for(int x=start;x<=n-need+1;++x){\n        path.push_back(x); self(self,x+1);\n        path.pop_back(); // 退回这一步时记得撤销选择，再去试下一个兄弟。\n    }\n};\ndfs(dfs,1);',
['先定首项 1，后面依次配上 2、3、4 得到 [1 2]、[1 3]、[1 4]，每次输出完回溯撤销。','首项换成 2 可配 3、4，最后首项 3 只能配 4，刚好凑齐全部 6 组。'],'O(k·C(n,k))，包含输出。','O(k)，流式输出。',['vector']);
addPractice('洛谷','P1090','https://www.luogu.com.cn/problem/P1090','合并果子','贪心',
'输入堆数 n 和 n 个正整数重量。每次合并两堆，代价为它们的重量和，合并出的堆可继续参与。求最后合成一堆的最小总代价。',
['4\n2 3 7 9|38','1\n8|0','2\n8 1|9','4\n1 1 1 1|8'],
{
  concept: '越早被合并的果子，在后面轮次里被连带着反复搬来搬去的次数就越多（就像哈夫曼树越深权重乘的倍数越大）。所以每一轮最聪明的做法，都是永远挑出当前“最轻的两堆”先合起来。',
  reason: '小顶堆（最小优先队列）天生适合干这个：每次 O(log n) 弹出目前最轻的两堆，把重量相加计入总代价后，立刻把合并出的新堆再塞回小顶堆里参与下一轮竞争，直到堆里只剩 1 堆为止。',
  pitfall: '第一，别在开头排一次序就完事了——新合并出来的那一堆可能比原本剩下的旧堆还要轻（比如 1、2 合成 3，比剩下的 7 还轻），必须塞回堆里重新排队！第二，n 堆果子最多要合 n-1 次，总代价可能超出 int，务必用 `long long`。',
  method: '把所有果子重量放进小顶堆。只要堆大小大于 1，弹出最轻的 a 和 b，将 a + b 累加进 cost，再把 a + b 压回堆中。'
},
'试着往堆里再丢进一堆重量为 1 的果子，看看下一轮被选出来合并的“最轻两堆”会怎么变。',
'priority_queue<int,vector<int>,greater<int>> q;\nfor(int w:{9,2,7}) q.push(w);\nint first=q.top(); q.pop();\n// 弹出最轻项之后，浮上来的新堆顶才是当前第二轻的果子堆。\ncout<<first+q.top();','9','刚合成出来的新堆重量可能比某些没动过的旧堆还要轻，它要不要立刻放回堆里？',
'int n; cin>>n; priority_queue<long long,vector<long long>,greater<long long>> q;\nwhile(n--){long long w; cin>>w; q.push(w);}\nlong long cost=0;\nwhile(q.size()>1){\n    auto a=q.top(); q.pop(); auto b=q.top(); q.pop();\n    cost+=a+b; q.push(a+b); // 合出的新堆必须重新放回小顶堆里参与后续挑拣。\n}\ncout<<cost;',
['先合最轻的 2 和 3 得 5（累计代价 5），堆里变成 {5, 7, 9}。','接着合 5 和 7 得 12（累计 17），最后合 9 和 12 得 21，总代价 38。'],'O(n log(n+1))。','O(n)。',['queue','vector','functional']);
addPractice('牛客','NC26','https://www.nowcoder.com/practice/c9addb265cdf4cdd92c092c655d164ca','括号生成','回溯',
'输入括号对数 n（本站 1 至 6）。每行输出一种合法串，按字典序排列，左括号优先。',
['2|(())\n()()','1|()','3|((()))\n(()())\n(())()\n()(())\n()()()'],
{
  concept: '与其先把所有括号组合乱排一气最后再检查合不合法，不如在构造的每一步就守好两条纪律：1) 左括号最多放 n 个；2) 右括号任何时候都不能超过已经放进去的左括号数。',
  reason: '每次添加括号后都要满足 right ≤ left ≤ n。这样，前缀中每个右括号都有左括号与之配对；长度达到 2n 时，左右括号恰好各有 n 个。每层先尝试左括号，再尝试右括号，就会按字典序输出。',
  pitfall: '别把右括号的限制条件写成 `right < n`——只要当前 `right == left`（例如前缀已经成了 `()`），就算右括号还没用完 n 个，这一步也绝对不能再放 `)` 了，必须写 `if (right < left)`。',
  method: 'dfs(left, right) 维护已放置的左右括号数。当 right == n 时输出 path；否则若 left < n 先试追加 \'(\' 并递归，回溯后再在 right < left 时试追加 \')\'。'
},
'当前前缀是 `()`（left=1, right=1），试着把 right 改成 0 再运行，体会什么情况下才能放新的右括号。',
'int left=1,right=1;\n// 必须还有“没关掉的左括号”（right < left），才能安全追加右括号。\ncout<<(right<left);','0','前缀还没凑够 2n 长度时，什么时候绝对禁止再往后面放右括号？',
'int n; cin>>n; string path;\nauto dfs=[&](auto self,int left,int right)->void{\n    if(right==n){cout<<path<<char(10); return;}\n    if(left<n){path.push_back(\'(\'); self(self,left+1,right); path.pop_back();}\n    // 只有右括号数量严格少于左括号时，才允许补右括号。\n    if(right<left){path.push_back(\')\'); self(self,left,right+1); path.pop_back();}\n};\ndfs(dfs,0,0);',
['从空串先试放 ( 再放 ( 到达 ((，接着只能补两个 ) 输出 (())。','退回到 ( 改走右分支放 ) 得到 ()，后面唯一合法路径就是补完 ()，输出 ()()。'],'O(n·Cₙ)，Cₙ 为第 n 个卡特兰数。','O(n)，递归栈与路径。',['string']);
addPractice('LeetCode','684','https://leetcode.com/problems/redundant-connection/','冗余连接','并查集',
'输入 n 和 n 对无向边，顶点为 1 至 n。图由一棵树添加一条边得到，无重边、自环。输出可删除且在输入中最后出现的那条边，保留端点顺序。',
['4\n1 2\n2 3\n1 3\n3 4|1 3','3\n1 3\n2 3\n1 2|1 2','4\n1 2\n2 3\n3 4\n1 4|1 4'],
{
  concept: '一棵 n 个点的树原本只有 n-1 条边，多添了第 n 条边以后图里恰好出现唯一一个环。顺着输入顺序一条条用并查集把边连起来，第一条遇到“两个端点早就已经是同伙（同根）”的边，就是把环封口的那条冗余边。',
  reason: '只要一条边的两个端点之前就能通过别的路互相走到（同一个连通块），再连上这条边必定形成闭合环。删掉它既能破环成树，而且按输入顺序最晚出现才封环，天然就是最后那条。',
  pitfall: '不要找到一条树枝边就随便删！只有真正在环上的边删掉后图才依然连通；像样例里的 3-4 如果删掉，顶点 4 就变成孤岛了，而用并查集抓出的 1-3 才是唯一环上最后出现的那条。',
  method: '初始化 1..n 的并查集，逐条读入无向边 (a, b) 并调用 unite(a, b)。一旦某条边合并返回 false（两端早已同根），立即输出这条边并结束程序。'
},
'试着把 `representative[3]` 改成 3 再跑一次，观察当两个端点还不在同一个连通块时，新边为什么就不会成环。',
'int representative[]={0,1,1,1};\n// 如果两个端点早就归同一个根管，再连一条边必定闭合出环。\ncout<<(representative[1]==representative[3]);','1','加进某条边却发现没有把任何两个分离的集合连到一起，这说明原本的图里已经有什么了？',
'int n; cin>>n; int count=n+1;\n'+disjointSet+'\nfor(int i=0;i<n;++i){\n    int a,b; cin>>a>>b;\n    if(!unite(a,b)){cout<<a<<" "<<b; return 0;} // 发现两端早已同根，它就是封死唯一环的边。\n}',
['先读 1-2 和 2-3，成功把 1、2、3 合并进了同一个大集合。','接着读到 1-3 时发现 1 和 3 早已同根，立刻抓出 1 3 输出（而后面的 3-4 是连向树叶的树枝，删不得）。'],'O(nα(n))。','O(n)。',['vector','algorithm']);
addPractice('牛客','NC147','https://www.nowcoder.com/practice/4edf6e6d01554870a12f218c94e8a299','主持人调度（二）','贪心',
'输入活动数 n，随后每行给出开始和结束时刻，开始严格早于结束。同一主持人可在结束时刻直接开始下一场。输出覆盖全部活动的最少主持人数。',
['4\n1 4\n2 5\n4 6\n4 7|3','1\n0 1|1','3\n1 2\n2 3\n3 4|1','3\n1 5\n1 5\n1 5|3'],
{
  concept: '把每场活动拆成两个时间点事件：开始时（+1 个忙碌主持人），结束时（-1 个，腾出一名空主持人）。把所有事件按时间从早到晚扫一遍，同一时刻最多同时占用了几个主持人，答案就是几。',
  reason: '同时进行的活动高峰有多少场，最少就必须有这么多主持人（下界）；反过来如果按开始时间挨个排场，只要有空闲主持人就复用、没空闲才加人，需要的人手也绝不会超过这个峰值（上界）。',
  pitfall: '同一时刻既有活动结束、又有新活动开始时，题目允许同一个主持人无缝接上下一场！所以排序时“结束事件 (-1)”必须排在“开始事件 (+1)”前面。利用 `pair<int, int>` 默认字典序排序，把 -1 和 +1 放第二维刚好天然让 -1 先发生！',
  method: '每场活动 [a, b] 生成 (a, +1) 和 (b, -1) 两个事件，对事件数组整体升序排序。从头遍历累加 busy 并同步维护最大值 peak。'
},
'运行看看同一时刻“先下台（--busy）再上台（++busy）”的效果。如果把这两句调换顺序，峰值为什么会虚高成 2？',
'int busy=1,peak=1;\n--busy; // 上一场结束腾出人手，同一时刻就能直接接上下一场。\n++busy; peak=max(peak,busy);\ncout<<peak;','1','如果某个时刻恰好同时有一场活动结束、另一场活动开始，哪一类事件必须先处理？',
'int n; cin>>n; vector<pair<int,int>> events;\nwhile(n--){int a,b;cin>>a>>b;events.emplace_back(a,1);events.emplace_back(b,-1);}\nsort(events.begin(),events.end()); // 时间相同时，-1（结束）会自动排在 +1（开始）前面。\nint busy=0,peak=0;\nfor(auto event:events){busy+=event.second; peak=max(peak,busy);}\ncout<<peak;',
['时刻 1 和 2 先后开场，占用主持人人数 busy 升到 2。','到了时刻 4 先把结束的一场减掉（回到 1），再迎来两场同时开场（升到 3），之后一路退场，峰值就是 3。'],'O(n log(n+1))。','O(n)。',['algorithm','vector','utility']);
addPractice('牛客','NC42','https://www.nowcoder.com/practice/a43a2b986ef34843ac4fdd9159b69863','有重复项数字的全排列','回溯',
'输入 n（本站 1 至 6）和 n 个整数。每行输出一种不同的全排列，按数值字典序排列。',
['3\n2 1 2|1 2 2\n2 1 2\n2 2 1','2\n4 4|4 4','1\n-1|-1','2\n0 -1|-1 0\n0 -1'],
{
  concept: '全排列遇到重复数字（比如两个 2）时，如果在同一层分别选第一个 2 和第二个 2，下面搜出来的分支就会一模一样。最干净的去重办法不是按位置下标选，而是先建一张有序频数表（每个不同数字还剩几个），每层只对“还有库存的每种不同数值”开一个分支。',
  reason: '用 std::map 按数值从小到大记着库存：同一层不管某个数字还有 2 个还是 10 个，在这一位上放这个数值本质上只有 1 种分支，扣掉 1 个库存往下走，回来再加回去。这样绝不会重、也不用额外写“同层前一个相等元素是否用过”的易错判定，而且天然按字典序输出。',
  pitfall: '如果改用传统排序+下标数组写回溯，同层去重条件非常容易把 `!used[i-1]` 和 `used[i-1]` 写反导致全漏或全重；用 map 统计库存直接从源头上消除了同层选重复值的可能。',
  method: '用 map<int,int> stock 统计每个不同整数的出现次数。递归 dfs() 每次遍历 stock 中剩余数量大于 0 的键：扣减库存、入 path、递归，再弹出 path 并恢复库存。'
},
'试着把 2 的库存再减掉 1 变成 0，看看下一层循环中哪些数值还能继续当候选。',
'map<int,int> stock{{1,1},{2,2}};\n--stock[2]; // 拿走一个 2 之后，库存里 1 和 2 都还有剩。\nfor(auto entry:stock) if(entry.second) cout<<entry.first<<" ";','1 2','如果在同一层里还有两个一模一样的数字可选，有必要顺着它们的下标分别往下搜两次吗？',
'int n; cin>>n; map<int,int> stock;\nfor(int i=0;i<n;++i){int x;cin>>x;++stock[x];}\nvector<int> path;\nauto dfs=[&](auto self)->void{\n    if(int(path.size())==n){for(int x:path) cout<<x<<" "; cout<<char(10); return;}\n    for(auto& entry:stock){\n        if(entry.second==0) continue;\n        --entry.second; path.push_back(entry.first); self(self);\n        path.pop_back(); ++entry.second; // 返回时把库存归还，保证下一个分支看到原来的库存。\n    }\n};\ndfs(dfs);',
['输入 2、1、2 统计成库存表 {1: 1, 2: 2}。第一位先拿 1，后面只能依次填两个 2，输出 1 2 2。','回溯把第一位换成 2 后，剩下的 1 和 2 各自展开出 2 1 2 与 2 2 1，全部 3 种排列不重不漏。'],'O(n log(u+1)+uP+nK)，u 为不同值数，P 为非叶前缀数，K 为答案数。','O(n+u)，流式输出。',['map','vector']);
addPractice('洛谷','P2024','https://www.luogu.com.cn/problem/P2024','食物链','并查集',
'有 n 个个体和三个循环相克的类别。输入 n、k 后读 k 条声明：1 x y 表示同类，2 x y 表示 x 吃 y。编号不在 1…n 或与此前采信的声明矛盾时拒绝本条。输出拒绝数。',
['3 5\n2 1 2\n2 2 3\n2 1 3\n1 2 2\n2 4 1|2','1 2\n2 1 1\n1 1 1|1','3 3\n2 1 2\n2 2 3\n2 3 1|0','2 3\n1 1 2\n2 1 2\n1 1 2|1'],
{
  concept: '我们根本不用猜每只动物绝对是 A 类、B 类还是 C 类，只需要管好它们之间的“相对关系”（差 0 步同类，差 1 步吃，差 2 步被吃，按模 3 循环）。给每只动物在并查集里开 3 个平行分身槽（分别代表“它处于第 0/1/2 档时对应谁”），就能把相对捕食关系一网打尽。',
  reason: '拓展域并查集（3 倍空间）把三种假想情况同时连起来：如果 x 吃 y（差 delta=1），就把 (x,0) 和 (y,1)、(x,1) 和 (y,2)、(x,2) 和 (y,0) 三对全部合并。以后只要查 (x, 0) 和 (y, 别的偏移) 早就在同一个集合里，说明新声明和老关系打架了！',
  pitfall: '三处容易翻车：第一，千万别忘了先检查编号 `x < 1 || y < 1 || x > n || y > n`，一旦越界这句就是假话必须拒绝（而且不能用越界编号去查并查集！）；第二，像 `2 1 1`（自己吃自己）其实不用特判也会因为 `(1,0)` 本来就等于 `(1,0)`（差 0）而在 `d != delta` 检查里被自然揪出来；第三，判定矛盾后千万记得 `continue` 跳过合并，别把假话写进关系网。',
  method: '为 1..n 每个个体设 3 个槽 slot(x, 0..2)。读入 (type, x, y)，先判越界；令 delta = type - 1，检查是否存在 d != delta 使得 root(slot(x,0)) == root(slot(y,d))，有则拒绝，否则三组相位同步 unite。'
},
'看看两步捕食关系（xy=1, yz=1）按模 3 相加是怎么转回 2（即 z 吃 x）的。试着再添一步变成 3 步，看看循环怎么回到 0（同类）。',
'int xy=1,yz=1;\n// A 吃 B、B 吃 C，在三物种食物链里就意味着 C 反过来吃 A（偏移合成 2）。\ncout<<(xy+yz)%3;','2','如果之前的关系已经把 x 的第 0 槽连到了 y 的另一个槽上，还能接受新的矛盾差值吗？',
'int n,k; cin>>n>>k; int count=3*n;\n'+disjointSet+'\nauto slot=[&](int x,int t){return (x-1)*3+t;};\nint rejected=0;\nwhile(k--){\n    int type,x,y;cin>>type>>x>>y;\n    if(x<1 || y<1 || x>n || y>n){++rejected;continue;}\n    int delta=type-1; bool conflict=false;\n    for(int d=0;d<3;++d)\n        if(d!=delta && root(slot(x,0))==root(slot(y,d))) conflict=true;\n    if(conflict){++rejected;continue;}\n    // 同步绑定三种可能相位；被拒绝的假话绝不污染已有关系网。\n    for(int t=0;t<3;++t) unite(slot(x,t),slot(y,(t+delta)%3));\n}\ncout<<rejected;',
['前两条真话“1 吃 2、2 吃 3”推出 1 和 3 的相对差为 2；第三条“1 吃 3”要求差为 1，当场冲突拒绝，计数变 1。','第四条“2 和 2 同类”没毛病；第五条出现越界编号 4 直接拒绝，最终输出 2。'],'O(n+kα(n))。','O(n)，每个个体三个槽。',['algorithm','vector']);

const graphStart = problems.length;
addPractice('牛客','单源最短路1','https://www.nowcoder.com/practice/f24504c9ff544f7c808f76693cc34af8','无权图的最短路','最短路',
'输入 n、m 和 m 对无向边，编号 1…n，每条边长度为 1。输出从 1 到 n 的最少边数，不可达输出 −1。',
['5 4\n1 2\n2 3\n3 5\n2 5|2','3 1\n1 2|-1','2 1\n2 1|1','1 0|0'],
{
  concept: '所有边的长度都是 1，这跟迷宫里求最少步数一模一样：从起点 1 开始跑广度优先搜索（BFS），像水波一样一圈圈往外漫延，第一次漫到节点 n 时走过的层数就是最短距离。',
  reason: '因为队列里永远是距离为 d 的点全部出完、才轮到距离为 d+1 的点，所以任何顶点首次被发现时，绝对不可能有更短的路还没算到。顺手把距离表初值全设成 -1，就能同时拿它当“有没有访问过”的标记。',
  pitfall: '老生常谈但最容易爆内存的错误：只在节点“出队”时才改 dist[v]，而不肯在“入队”时立刻改！那样同一层的多个邻居会争先恐后把同一个点反复塞进队列，遇到稠密图直接超时爆栈。另外注意本题建的是“无向边”，`adj[a]` 和 `adj[b]` 两头都要加！',
  method: '建邻接表 adj 存双向边，dist 数组初值 -1。设 dist[1]=0 并入队 1；出队 u 时遍历邻接点 v，若 dist[v]<0 则令 dist[v]=dist[u]+1 并入队 v，最后输出 dist[n]。'
},
'试着把起点距离 `current` 改成 2，或者把 `neighbor` 设成已经访问过的 1，验证代码只在还没访问过（< 0）时才写入距离。',
'int current=0, neighbor=-1;\n// 只有第一次发现这个点（距离还是 -1）时才写距离，后面绕路来的不覆盖。\nif(neighbor<0) neighbor=current+1;\ncout<<neighbor;','1','为什么在 BFS 里必须在“入队那一刻”就标成已访问，而不能等“出队时”再标？',
`int n,m; cin>>n>>m; vector<vector<int>> adj(n+1);
while(m--){int a,b; cin>>a>>b; adj[a].push_back(b); adj[b].push_back(a);}
vector<int> dist(n+1,-1); queue<int> q;
dist[1]=0; q.push(1);
while(!q.empty()){
    int u=q.front(); q.pop();
    for(int v:adj[u]) if(dist[v]<0){
        dist[v]=dist[u]+1; q.push(v); // 入队即定案，每个点最多入队一次。
    }
}
cout<<dist[n];`,
['从 1 起步 dist[1]=0，第一层先摸到 2，记下距离 1。','从 2 往外扩时同时首次发现 3 和 5，写入距离 2；后面 3 再通向 5 时因为 dist[5] 已非负，自动跳过，最终输出 2。'],'O(n+m)。','O(n+m)。',['vector','queue']);

addPractice('LeetCode','207','https://leetcode.com/problems/course-schedule/','课程表','拓扑排序',
'输入课程数 n、关系数 m，再输入 m 对课程号 a b（0 至 n−1），表示选 a 前要先完成 b。能完成全部课程输出 YES，否则输出 NO。',
['4 3\n1 0\n2 0\n3 2|YES','2 2\n1 0\n0 1|NO','3 0|YES','3 1\n1 1|NO'],
{
  concept: '选课有先修要求，最像拆积木：挑一门目前“没有任何先修门槛（入度为 0）”的课修掉，然后通知所有指望它的后续课程“门槛少了一道（入度减 1）”。能把 n 门课全修完就 YES，中途卡死说明有循环依赖（环）！',
  reason: '用 Kahn 算法维护每个节点的“剩余先修课数（入度）”和零入度队列。如果有环，环上每门课都在互相等待对方先修完，它们的入度永远降不到 0，所以最终修完的课程数 `done` 必定小于 `n`。',
  pitfall: '输入给的边 `a b` 意思是“选 a 之前要先完成 b”，所以依赖方向是 `b → a`！千万别顺手连成 `a → b` 把入度和出度方向搞反了；另外注意这题课程编号从 0 到 n-1，不是从 1 开始。',
  method: '对每对 (a, b) 添加有向边 b→a 并让 degree[a]++。把所有 degree 为 0 的课放进队列；不断出队并累加 done，同时把后继入度减 1，入度降到 0 就入队。最后判 done == n。'
},
'试着把还差的前置课门数 remaining 从 2 改成 1 再跑一次，观察最后一门前置课修完后课程何时立刻解锁。',
'int remaining=2;\n// 每修完一门先修课，剩余门槛减 1，降到 0 才算就绪可修。\n--remaining; cout<<(remaining==0);','0','如果图里有一门完全没依赖的独立课可以顺顺利利修完，就能断定整张选课图都没有环吗？',
`int n,m; cin>>n>>m; vector<vector<int>> after(n); vector<int> degree(n);
while(m--){int a,b; cin>>a>>b; after[b].push_back(a); ++degree[a];}
queue<int> ready;
for(int i=0;i<n;++i) if(degree[i]==0) ready.push(i);
int done=0;
while(!ready.empty()){
    int u=ready.front(); ready.pop(); ++done;
    for(int v:after[u]) if(--degree[v]==0) ready.push(v); // 最后一道先修门槛解开了，马上入队。
}
cout<<(done==n ? "YES" : "NO");`,
['初始入度 [0, 1, 1, 1]，先把唯一零入度的 0 号课修掉，紧接着解锁了 1 和 2。','修完 1 和 2 后 3 号课入度也归零，4 门课全部修完，done == 4，输出 YES。'],'O(n+m)。','O(n+m)。',['vector','queue']);

addPractice('牛客','拓扑排序模板','https://www.nowcoder.com/practice/04890358edb44997a4a942ece0f6c867','输出拓扑序','拓扑排序',
'输入 n、m 和 m 对有向边 u v（编号 1…n）。原题允许任一合法顺序；本站要求按字典序最小的顺序输出所有编号，若存在环输出 −1。',
['4 2\n1 3\n2 3|1 2 3 4','3 3\n1 2\n2 3\n3 1|-1','3 0|1 2 3','4 2\n3 1\n1 2|3 1 2 4'],
{
  concept: '同样是拓扑排序，要想输出“字典序最小”的那一条，非常简单：把原本装零入度点的普通队列，直接换成“小顶堆（最小优先队列）”！只要当前不止一个点就绪，永远先挑编号最小的那个出门。',
  reason: '在任何出现分叉选择的位置，先选能选到的最小编号，贪心地保证最靠前的输出位尽量小，剩下的后续节点也顺其自然按字典序最小继续展开。',
  pitfall: '千万不要一边从堆里弹出节点 u 就一边急着 `cout << u`！万一图里后面藏着个环（比如 1 可以走完，后面 2-3-4 成环），提前把 1 印出来之后发现有环再补印 -1 就彻底脏了输出！必须先全部存进 `order`，最后确认 `order.size() == n` 再整条输出。',
  method: '将零入度点全部放进小顶堆 ready。每次弹出堆顶最小编号 u 存入 order，解锁它的后继入度并在归零时压入堆。结束后检查 order.size() == n，是则输出序列，否则输出 -1。'
},
'看看堆是怎么忽略入队先后的：先塞 4 再塞 2，堆顶依然先吐出 2。把 2 改成 5 再跑一次试试。',
'priority_queue<int,vector<int>,greater<int>> ready;\nready.push(4); ready.push(2); // 不管谁先就绪，小顶堆永远先把编号小的放最顶上。\ncout<<ready.top();','2','如果图里有环，算法半途可能还是先弹出了几个零入度点。什么时候才能放心输出拓扑序列？',
`int n,m; cin>>n>>m; vector<vector<int>> adj(n+1); vector<int> degree(n+1),order;
while(m--){int u,v; cin>>u>>v; adj[u].push_back(v); ++degree[v];}
priority_queue<int,vector<int>,greater<int>> ready;
for(int i=1;i<=n;++i) if(!degree[i]) ready.push(i);
while(!ready.empty()){
    int u=ready.top(); ready.pop(); order.push_back(u);
    for(int v:adj[u]) if(--degree[v]==0) ready.push(v);
}
// 一定要先验明所有点都排进去了，绝不在有环时只印出半截序列。
if(int(order.size())!=n) cout<<-1;
else for(int u:order) cout<<u<<" ";`,
['开始时 1、2、4 都没有前置依赖，全部在小顶堆里待命；先选最小的 1，再选 2，解除了 3 的两道门槛。','接着 3 进堆和 4 竞争，3 更小所以先选 3 再选 4，完整输出 1 2 3 4。'],'O(m+n log(n+1))。','O(n+m)。',['queue','vector','functional']);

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
    if(d!=dist[u]) continue; // 堆里早先塞进去的“过时大距离”直接跳过不处理。
    for(auto [w,v]:adj[u]) if(d+w<dist[v]){
        dist[v]=d+w; heap.emplace(dist[v],v);
    }
}`;
const heapHeaders=['vector','queue','functional','utility','algorithm'];
addPractice('洛谷','P4779','https://www.luogu.com.cn/problem/P4779','单源最短路径（标准版）','最短路',
'输入 n m s 和 m 条有向边 u v w。边权非负，保证源点 s 能到达全部点，路径长度小于 2⁶⁰。按顶点 1 至 n 的顺序输出最短距离。',
['4 4 1\n1 2 8\n1 3 2\n3 2 1\n2 4 3|0 3 2 6','2 2 2\n2 1 5\n2 1 0|0 0','1 0 1|0','3 2 1\n1 2 1500000000\n2 3 1500000000|0 1500000000 3000000000'],
{
  concept: '边权大小各不相同时，跳数少不一定路程短（比如直达花 8，绕个路 2+1 只要 3）。Dijkstra 算法把普通队列换成小顶堆：每一轮只挑“当前离起点最近的那个未定案顶点”出堆定案，再顺着它去尝试刷短邻居的距离（松弛）。',
  reason: '因为所有边权都不小于 0，一条已经走得比别人长的路，以后再怎么往前接非负边也不可能反超变成更短的路！这就保证了每次从小顶堆里弹出的“目前最小候选”，只要它还没过期，就一定是最终定案的最短路。',
  pitfall: '有三处高频坑：第一，用小顶堆写懒删除时，出堆必须写 `if (d != dist[u]) continue;`，否则堆里残留的旧条目还会把所有邻接边重新白白松弛一遍（重边多直接超时）；第二，距离累加轻松突破 int 上限，必须全程用 `long long` 和大无穷量 `1LL << 60`；第三，千万别把 Dijkstra 用在带负权边的图上！',
  method: 'dist 初值设为 INF（dist[s]=0），小顶堆存 (距离, 顶点)。每次弹出最小距离 d 的点 u：若 d != dist[u] 跳过；否则遍历邻接边 (w, v)，若 d + w < dist[v] 就更新 dist[v] 并把新条目压入堆中。'
},
'试着把中转边权 w 从 1 改成 9，体会“只有经由中转点算出来的总路程比旧记录更短时”才会成功松弛。',
'long long old=8,via=2,w=1;\n// 松弛比的是“从源点经中转过来的完整路径总长”和旧距离谁更短。\ncout<<min(old,via+w);','3','如果顶点 2 先以距离 8 进堆、后来又以更短的距离 3 进堆，等那个老条目 (8, 2) 浮出堆顶时还应该拿它去松弛邻居吗？',
weightedInput+'\nfor(int v=1;v<=n;++v) cout<<dist[v]<<" ";',
['从 1 出发，先写出 dist[2]=8、dist[3]=2，并把 (2,3) 和 (8,2) 放进小顶堆。先弹出 3 号点，顺着 3→2 边把 dist[2] 成功刷短到 3，再把 (3,2) 压进堆。','接着弹出新条目 (3,2) 把 dist[4] 刷成 6；最后弹出老条目 (8,2) 时因为 8 != dist[2] 直接跳过，输出 0 3 2 6。'],'O(n+m log(m+2))。','O(n+m)。',heapHeaders);

addPractice('LeetCode','743','https://leetcode.com/problems/network-delay-time/','网络延迟时间','最短路',
'输入 n m s 和 m 条有向边 u v w，顶点编号 1…n，w 为非负传输时间。信号从 s 同时向各方向传播，输出全网最早收齐的时间；有点不可达则输出 −1。',
['4 4 2\n2 1 5\n2 3 1\n3 1 2\n1 4 4|7','3 1 1\n1 2 2|-1','1 0 1|0','3 2 1\n1 2 6\n1 3 2|6'],
{
  concept: '信号从源点 s 发出后，是朝着所有方向“同时并发”扩散的！所以每个节点最早收到信号的时刻，就是 s 到它的最短路；而整个网络“全部收到”的时刻，取决于跑得最慢的那一个节点（所有最短路里的最大值）。',
  reason: '直接套用单源最短路 Dijkstra 算出 s 到 1..n 每个点的最短耗时 dist[i]。因为各条线路同时在传，总等待时间取 `*max_element(dist.begin() + 1, dist.end())`，而不是把所有 dist 加起来。',
  pitfall: '注意两件事：第一，如果图里哪怕只有一个点信号传不到（`dist[i] == INF`），那全网就永远收不齐，直接输出 `-1`（恰巧 `INF` 是所有距离里最大的，所以取完最大值再判 `last == INF` 就能一次揪出不可达点）；第二，注意节点编号是从 1 到 n，求最大值时别把没用到的 `dist[0]` 也扫进去了（`dist[0]` 是 INF，扫进去必输出 -1！）。',
  method: '用 Dijkstra 求源点 s 到 1..n 的最短距离 dist，随后在 dist[1..n] 中取最大值 last：若 last == INF 返回 -1，否则返回 last。'
},
'试着把较慢节点 b 的收信时间从 6 改成 1，看看并联传播下决定全网完工时刻的永远是谁。',
'int a=2,b=6;\n// 信号是同时往各路发送的，最后那个点收到信号，全网才算收齐。\ncout<<max(a,b);','6','对所有点的最短时间取最大值之前，怎么一眼揪出那些“永远也收不到信号”的点？',
weightedInput+'\nlong long last=*max_element(dist.begin()+1,dist.end());\ncout<<(last==INF ? -1 : last);',
['信号从 2 发出，直奔 3 只用 1；直奔 1 要 5，但绕道 3→1 只要 1+2=3，刷短了 1 的收信时间。','经 1 再传到 4 总共用 3+4=7。四个点最快收信时刻分别是 [3, 0, 1, 7]，取最大值 7。'],'O(n+m log(m+2))。','O(n+m)。',heapHeaders);

const kruskal = `int n,m; cin>>n>>m; int count=n+1;
vector<tuple<long long,int,int>> edges;
while(m--){int u,v; long long w; cin>>u>>v>>w; edges.emplace_back(w,u,v);}
sort(edges.begin(),edges.end()); // 把所有候选边按造价从便宜到贵排好序。
`+disjointSet+`
long long total=0; int used=0;
for(auto [w,u,v]:edges) if(unite(u,v)){
    total+=w; ++used; // 只有连接两个本来不通的块时，才花钱修这条路。
    if(used==n-1) break;
}`;
const treeHeaders=['vector','algorithm','tuple'];
addPractice('牛客','NC159','https://www.nowcoder.com/practice/735a34ff4672498b95660f43b7fcd628','最小生成树：村庄修路','最小生成树',
'输入 n m 和 m 条无向候选道路 u v w，村庄编号 1…n。保证可连通，允许两村间有不同造价的路线。求把全部村庄接入同一网络的最低总价。',
['4 5\n1 2 7\n1 2 2\n2 3 3\n1 3 4\n3 4 6|11','1 0|0','2 2\n1 2 9\n2 1 1|1','3 3\n1 2 2\n2 3 2\n1 3 2|4'],
{
  concept: '修路既要连通所有村庄又要总价最低，Kruskal 算法的思路直白得像“穷游省钱”：先把所有备选道路按造价从便宜到贵排好队，一条条往外挑——只要这条路能连起两个原本不通的片区（不形成环），就修；如果两头早就在同一片区里了，果断跳过不花冤枉钱。',
  reason: '为什么每次捡当前最便宜的“跨片区边”绝不会亏？假设某棵最优树没选这条便宜边 e，把 e 硬塞进去会形成一个环，环上必定还有另一条跨片区边比 e 更贵（或不比它便宜），把那条贵的拆掉换成 e，既还连通又不会更贵。',
  pitfall: '两村之间可能有好几条造价不同的平行重边（甚至自环），好在按边权排序加并查集天然处理一切重边和自环——便宜的先并完后，后面贵的那条重边或自环会因为“两端早已同根”自动被跳过去。另外总造价可能爆 int，记得用 `long long`。',
  method: '将所有边按造价升序排列，用并查集逐边尝试合并：若两端不在同一集合就花钱修路、累加 total 并统计已选边数 used，直到选满 n-1 条边停止。'
},
'试着把第 3 个村庄所在的片区号从 3 改成 1，看看原本能连起两片区域的路为什么瞬间失去修路价值。',
'int group[]={0,1,1,3};\n// 只有两端目前还属于两个不同片区时，修这条路才有新贡献。\ncout<<(group[2]!=group[3]);','1','如果两个村子之间修出了好几条不同价格的平行候选路，Kruskal 怎么保证不会多花冤枉钱？',
kruskal+'\ncout<<total;',
['先挑最便宜的 1-2（2）和 2-3（3），花 5 元把 1、2、3 连成一片；接着看到 1-3（4），发现两头早通了，跳过省下 4 元。','再看 3-4（6）把孤立的 4 号村接进来，凑齐 n-1=3 条路，总造价 2+3+6=11。'],'O(n+m log(m+1)+mα(n))。','O(n+m)。',treeHeaders);
addPractice('洛谷','P3366','https://www.luogu.com.cn/problem/P3366','最小生成树：连通性验收','最小生成树',
'输入 n m 和 m 条无向加权边 u v w，编号 1…n。若能生成覆盖全部顶点的树，输出最小总权；否则输出 orz。',
['4 4\n1 2 1\n1 3 3\n2 3 2\n3 4 8|11','4 2\n1 2 3\n3 4 4|orz','1 0|0','3 3\n1 2 1\n2 3 1\n3 1 1|2'],
{
  concept: '同样跑 Kruskal 最小生成树，但这题专门考最后一步“验收”：n 个原本互不相干的点，每成功修一条无环的边就少 1 个连通块。想要把全图合成唯一一棵大树，最后必须不多不少正好选满 n - 1 条边！',
  reason: '哪怕把全部 m 条边都扫完了，如果图中本来就隔着海（不连通），最终选出的边数 used 会严格小于 n - 1（剩下的是好几棵孤立树组成的森林），这时候千万不能把半成品总价交上去，必须输出 orz。',
  pitfall: '别忘了 `n == 1` 的特殊情况！只有 1 个顶点、0 条边时，`n - 1 == 0`，一开始 `used == 0` 就已经达标了（输出 0，不能输出 orz）。用 `if (used == n - 1)` 刚好能自然覆盖 `n == 1`。',
  method: '按边权升序运行 Kruskal 并查集，统计成功合并次数 used 和权重和 total。循环结束后仅当 used == n - 1 时输出 total，否则输出 "orz"。'
},
'试着把成功合并的边数 `accepted` 从 2 改成 3，看看 4 个原本独立的点还剩下几个连通块。',
'int vertices=4,accepted=2;\n// 初始有 n 个孤立点，每次有效合并恰好让连通块总数减少 1。\ncout<<vertices-accepted;','2','所有边都看完了，只要 total 累加过数字，就说明所有点肯定已经连成一棵树了吗？',
kruskal+'\nif(used==n-1) cout<<total; else cout<<"orz";',
['先后选入权为 1 的 (1,2) 和权为 2 的 (2,3)，让 1、2、3 连成一体；权为 3 的 (1,3) 成环被跳过，used 停在 2。','最后权为 8 的 (3,4) 接入顶点 4，used 达到 3（正好等于 n-1），输出总权 11。'],'O(n+m log(m+1)+mα(n))。','O(n+m)。',treeHeaders);

addPractice('洛谷','P1113','https://www.luogu.com.cn/problem/P1113','杂务：依赖下的最短工期','拓扑排序',
'输入 n，再按编号递增给出 n 行：任务编号、耗时、所有前置编号，最后用 0 结束。前置编号均小于当前编号；能并行的任务可同时进行。求全部完成的最早时刻。',
['4\n1 3 0\n2 5 0\n3 2 1 2 0\n4 4 3 0|11','1\n1 7 0|7','2\n1 4 0\n2 3 0|4','3\n1 2 0\n2 3 1 0\n3 5 2 0|10'],
{
  concept: '这其实是一道在有向无环图（DAG）上求关键路径的 DP：能并行的杂务大家一起开工，某项任务什么时候能动工？必须等到它最慢的那个前置任务也完工了才行！所以它的最早完成时刻 = max(所有前置任务的完成时刻) + 它自己的耗时。',
  reason: '题目白送了一个超级好用的条件：“前置任务的编号一定小于当前任务编号”——这意味着输入的编号顺序 1, 2, ..., n 本身就已经是一个合法拓扑序了！连邻接表和入度队列都不用建，一边读输入就能一边当场算出完成时间。',
  pitfall: '有两个经典大坑：第一，千万别以为“最后一个编号的任务 n 一定是最后完工的”，如果前面有个耗时巨长的独立支线任务跟 n 没关系，最后总工期是所有任务 finish[i] 里的最大值，而不是直接输出 finish[n]！第二，每行末尾的结束标志 `0` 别当成前置任务读了（好在 finish[0]=0 影响不大，但读到 0 立刻停下更规范）。',
  method: '按行读入任务 id、工期 duration 与各前置编号 p（遇 0 结束）。令 start = max(finish[p])，算出 finish[id] = start + duration，并同步取最大值更新全局 answer。'
},
'试着把第二个前置任务的完工时间 b 从 5 改成 1，体会“必须等最慢的那个前置干完才能动工”的含义。',
'int a=3,b=5,duration=2;\n// 两个前置任务并行推进，木桶短板由最后结束的那个决定。\ncout<<max(a,b)+duration;','7','编号最大的最后一项杂务，完工时刻一定是全流程最晚的吗？遇到并行支线怎么处理？',
`int n; cin>>n; vector<long long> finish(n+1);
long long answer=0;
for(int i=0;i<n;++i){
    int id; long long duration; cin>>id>>duration;
    long long start=0;
    for(int p;cin>>p && p!=0;) start=max(start,finish[p]);
    finish[id]=start+duration; // 因为前置编号更小，读到这行时所有 finish[p] 早已算好。
    answer=max(answer,finish[id]);
}
cout<<answer;`,
['任务 1、2 没有前置直接同时开工，分别在时刻 3 和 5 完工；任务 3 等最晚的 5 才动工，时刻 7 完工。','任务 4 等任务 3 完工后在时刻 7 动工、11 完工；所有任务完成时刻的最大值是 11。'],'O(n+m)，m 为依赖数。','O(n)。',['vector','algorithm']);

addPractice('LeetCode','1584','https://leetcode.com/problems/min-cost-to-connect-all-points/','连接所有点的最小费用','最小生成树',
'输入点数 n（1 至 1000）及 n 对整数坐标。任意两点均可连边，费用是横纵坐标差的绝对值之和。求把所有点连通的最低费用。',
['4\n0 0\n2 0\n2 3\n5 3|8','1\n-2 5|0','2\n-3 2\n1 -1|7','4\n0 0\n0 1\n1 0\n1 1|3'],
{
  concept: 'n 个点两两之间都能连边，一共将近 50 万条边，把它们全算出来放进 Kruskal 排序既占内存又慢。这种稠密图（完全图）轮到 Prim 算法大显身手：不用存任何边表，每次从树外挑一个“离当前生成树最近”的点拉进树里，再顺手用这个新点刷新其他树外点到树的最近距离。',
  reason: 'Prim 维护一个数组 best[v]，记录“已经进树的点到树外点 v 的单条边最小费用”。每轮只需 O(n) 找最小值、O(n) 更新其余点，总共 O(n²) 时间和 O(n) 空间，对 n=1000 轻松秒杀。',
  pitfall: '千万不要把 Prim 的 `best[v] = min(best[v], edge)` 和 Dijkstra 最短路公式 `dist[v] = min(dist[v], dist[u] + edge)` 搞混了！Dijkstra 算的是到源点的总路径长，而 Prim 算的是“把点 v 接到当前这棵大树上只需要再花多少单条边费用”，绝对不能加上 `best[u]`！',
  method: '不建边表，设 best[0]=0 其余为 INF，inTree 全 false。循环 n 轮：挑出未入树且 best[u] 最小的点 u 标记入树并累加费用；随后遍历所有未入树点 v，用曼哈顿距离更新 best[v] = min(best[v], edge)。'
},
'对比 Prim 和 Dijkstra 的松弛区别：这里已经有接入费用 8，新点到它只有一条边权 3，可以直接取 min 变成 3 而不用累加旧路程。',
'int best=8, edge=3;\n// Prim 只看“跨越树边界的这一条边有多贵”，不累加从源点走过来的总路程。\ncout<<min(best,edge);','3','Prim 算法里的接入费用 best[v]，为什么绝对不能像 Dijkstra 那样写成 best[u] + edge？',
`int n; cin>>n; vector<long long> x(n),y(n),best(n,1LL<<60);
for(int i=0;i<n;++i) cin>>x[i]>>y[i];
vector<bool> inTree(n); best[0]=0; long long total=0;
for(int step=0;step<n;++step){
    int u=-1;
    for(int i=0;i<n;++i) if(!inTree[i] && (u<0 || best[i]<best[u])) u=i;
    inTree[u]=true; total+=best[u];
    for(int v=0;v<n;++v) if(!inTree[v]){
        long long edge=abs(x[u]-x[v])+abs(y[u]-y[v]);
        best[v]=min(best[v],edge); // 新进树的点 u 给树外点 v 提供了新的单边接法。
    }
}
cout<<total;`,
['从 (0,0) 起步进树，其余三点入树费分别是 [2, 5, 8]。挑最便宜的 (2,0) 花费 2 进树，顺便把后面两点接入费刷新成 [3, 6]。','接着花 3 接入 (2,3)，再把最后一点刷新成 3 并花 3 接入 (5,3)，总费用 2+3+3=8。'],'O(n²)，每轮选点和更新各扫描一次。','O(n)，不存完全图边表。',['vector','algorithm','cstdlib']);

addPractice('LeetCode','300','https://leetcode.com/problems/longest-increasing-subsequence/','最长递增子序列','动态规划',
'输入一行整数（最多 2000 个），输出严格递增子序列的最大长度。子序列保留原顺序，可以跳过元素。空行输出 0。',
['3 1 2 2 4|3','7 7 7|1','9 6 3|1','|0','-2 5 -1 0 4|4'],
{
  concept:'令 dp[i] 表示以第 i 个数结尾的最长递增子序列长度。每个数都可以独自成段，因此初值为 1。',
  reason:'检查所有更早的位置 j。只有 a[j] < a[i] 时，才可以把当前数接在那段子序列后面，用 dp[j] + 1 更新 dp[i]。最终答案是所有结尾中的最大值。',
  pitfall:'相等的数不能延长严格递增子序列。最优子序列也可能在最后一个位置之前结束。',
  method:'从左到右枚举结尾，对每个结尾扫描所有更早、更小的数，同时记录全局最大长度。'
},'把第二个 2 改成 3，观察每个位置作为结尾时的长度。',
`vector<int> a{1, 2, 2}, dp(a.size(), 1);
for (int i = 0; i < (int)a.size(); ++i) {
    for (int j = 0; j < i; ++j) {
        // 只有严格更大的数可以接在后面。
        if (a[j] < a[i]) dp[i] = max(dp[i], dp[j] + 1);
    }
    cout << dp[i] << ' ';
}`,'1 2 2','固定最后一个数时，哪些位置能做它的前驱？',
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
  concept:'令 dp[i][j] 表示将源串前 i 个字符变成目标串前 j 个字符的最少操作数。空串变出 j 个字符要插入 j 次，删空 i 个字符要删除 i 次。',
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
  concept:'让 dp[i][j] 表示两个前缀 a[0..i) 和 b[0..j) 的最长公共子序列长度。任一前缀为空时，答案都是 0。',
  reason:'末字符相同，可以接到两个较短前缀的公共子序列后面，取左上格加 1。末字符不同，至少有一边的末字符要跳过，取上格和左格中的较大值。',
  pitfall:'公共子序列允许间隔。遇到不同字符时保留之前找到的长度；把当前格清零会漏掉跨过这些字符的答案。',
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
  concept:'先将切点与两端点一起排序。dp[l][r] 表示完成端点 p[l] 与 p[r] 之间所有切割的最小成本。相邻端点之间没有切点，成本为 0。',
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
['端点为 [0,2,4,6]。相邻端点间都不用切，成本为 0。','区间 [0,4] 只有切点 2，成本为 4；区间 [2,6] 只有切点 4，成本也为 4。','整棍先切 2 的成本为 6+0+4，先切 4 为 6+4+0，最小值为 10。'],'O(k³)，k 为含两端点的位置数。','O(k²)。',['algorithm','limits','vector']);

addPractice('洛谷','P1776','https://www.luogu.com.cn/problem/P1776','限量物品的最大价值','多重背包',
'第一行输入物品种数 n 和容量 W（1≤n≤40，0≤W≤200）。随后每行输入一类物品的价值、重量和库存（价值 1 至 1000，重量 1 至 200，库存 0 至 30）。输出总重量不超过容量的最大价值。',
['2 7\n3 2 2\n5 3 1|11','1 10\n3 2 2|6','1 0\n9 1 2|0','2 4\n9 1 0\n5 4 1|5','2 3\n5 5 2\n6 4 1|0'],
{
  concept:'每类物品可以取零件到库存上限之间的任意件数。用 old[c] 保存只考虑前几类物品时，容量不超过 c 能得到的最大价值。',
  reason:'处理重量 w、价值 v 的新物品时，枚举件数 k，使 k 不超过库存且 k×w 不超过容量 c。候选价值是 old[c-k×w]+k×v。取所有候选中的最大值，得到新表的这一格。',
  pitfall:'枚举件数时必须读取上一类算完的旧表。若读了本轮刚更新的状态，就可能把同一份库存算两遍。',
  method:'每处理一类物品先复制上一轮状态。保留取零件的方案，再逐容量枚举可选件数。'
},'将库存改为 1，看看容量 6 是否还能放入两件同类物品。',
`int capacity = 6, stock = 2, best = 0;
for (int k = 0; k <= stock && k * 2 <= capacity; ++k) {
    // 每件重 2、价值 3，同时满足容量和库存限制。
    best = max(best, k * 3);
}
cout << best;`,'6','容量装得下三件，但库存只有两件时，枚举应停在哪里？',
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
['先处理价值 3、重 2 的两件物品。容量 4 和 7 的最大价值都是 6，库存已用完。','考虑重 3 的新物品：容量 7 时取零件得到 6，取一件得到 old[4]+5=11，最终选 11。'],'O(n(W+1)(K+1))，K 为最大库存。','O(W+1)。',['algorithm','vector']);

addPractice('洛谷','P1352','https://www.luogu.com.cn/problem/P1352','没有上司的舞会','树形动态规划',
'输入人数 n（1 至 2000），再输入每人的快乐值（−1000 至 1000），随后 n−1 对整数表示下属和直属上司的编号（1 至 n）。关系构成一棵树。直属上下级不能同时出席，可以无人出席，求最大快乐值。',
['3\n5 4 3\n2 1\n3 1|7','1\n-5|0','3\n6 4 5\n1 2\n3 1|9','1\n8|8','4\n1 9 2 3\n1 2\n3 2\n4 2|9'],
{
  concept:'对每个节点 u 保存两个子树最优值。take[u] 要求 u 出席，skip[u] 要求 u 缺席。这样父节点能直接知道每棵子树在约束下能贡献多少。',
  reason:'若 u 出席，每个直属下属 v 都只能缺席。若 u 缺席，各下属可独立选出席或缺席的较优方案。先算完孩子，再把贡献累加到父节点。',
  pitfall:'只禁止直属上下级同时出席，祖孙可以一起出席。根节点的编号也不一定是 1。',
  method:'找到没有上司的根，从根向下记录遍历顺序，再倒序合并子树。最后比较根出席和缺席的两个结果。'
},'把上司的快乐值从 5 改为 9，看看舞会名单会怎样变化。',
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
['两个叶子的（出席，缺席）分别为 (4,0) 和 (3,0)。','根出席得到 5+0+0=5；根缺席得到 max(4,0)+max(3,0)=7，因此选两名下属。'],'O(n)。','O(n)。',['algorithm','vector']);

addPractice('LeetCode','526','https://leetcode.com/problems/beautiful-arrangement/','优美的排列','状态压缩动态规划',
'输入整数 n（1 至 15）。将 1 至 n 各用一次组成排列，每个位置 i 的数 x 必须满足 x 能被 i 整除或 i 能被 x 整除，位置从 1 开始。输出合法排列数。',
['2|2','1|1','3|3','4|8','5|10'],
{
  concept:'用整数 mask 的第 x−1 位表示数字 x 是否已用。dp[mask] 记录恰好用掉这一组数字的合法前缀数。空前缀只有一种，因此 dp[0]=1。',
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
  concept:'从最高位向右构造数字。每一位只需记住两件事：前缀是否仍与上界相等，以及上一位是不是 1。dp[tight][last] 统计到当前位为止的合法前缀数。',
  reason:'前缀仍贴着上界时，本位不能超过 N 的对应位。前缀已经更小时，本位可自由选 0 或 1。若上一位是 1，本位只能选 0。把旧状态的方案数加到新状态，最后对四个状态求和。',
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
  concept:'先选 0 为根，求各点深度和每棵子树的大小。所有深度相加，就是根 0 到全树的距离和。',
  reason:'把根从父节点 u 移到孩子 v，原来 v 子树中的 size[v] 个点各近一步，其余 n−size[v] 个点各远一步。因此 ans[v]=ans[u]+n−2×size[v]。沿每条边都这样传一次，就得到所有答案。',
  pitfall:'size[v] 包含 v 本身，并且始终按最初以 0 为根的树计算。先自底向上求大小，再自顶向下传答案，不能颠倒这两个顺序。',
  method:'记录一次从根向外的遍历顺序和父节点。逆序将子树大小累加给父节点，然后按正序用换根公式计算距离和。'
},'试着把子树大小改为 1，比较根移入大子树和小子树时距离和的变化。',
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
  concept:'用当前层 prob[r][c] 保存已经走过指定步数、仍在棋盘内且恰好位于该格的概率。开始时只有起点的概率为 1。',
  reason:'从一格出发，八种方向各分到当前概率的八分之一。落点在棋盘内，就把这份概率累加到下一层的落点；出界的概率不再参与后续转移。最后一层所有格子的概率总和就是答案。',
  pitfall:'即使角落只有两步能留在棋盘内，每步仍各占八分之一。每轮都要清空下一层，避免把不同步数的概率混在一起。',
  method:'用两张棋盘逐层转移。步数为 0 时直接合计初始层，概率为 1；其余情况只对最终结果做输出格式化。'
},'把角落的合法方向数从 2 改为 8，观察走一步后的留存概率。',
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
