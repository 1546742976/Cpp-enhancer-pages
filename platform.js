// Append after the existing collections so saved lesson IDs remain stable.
const platformStart = problems.length;
const platformLessons = [];
function addPractice(source, id, url, name, topic, statement, tests, concept, guide, demo, expected, hint, body, trace, time, space, headers=[]) {
  const program = body => [...new Set(['iostream', ...headers])].map(h=>'#include <'+h+'>').join('\n')+
    '\n\nusing namespace std;\n\nint main() {\n'+body.split('\n').map(line=>'    '+line).join('\n')+'\n}\n';
  platformLessons.push({source,id,url,topic});
  problems.push([name,statement,...tests]);
  lessons.push([concept,trace[0]]);
  demos.push({code:program(demo),expected,hint,reason:trace[1],guide});
  solutions.push({method:concept,code:program(body),trace,time,space});
}
addPractice('LeetCode','121','https://leetcode.com/problems/best-time-to-buy-and-sell-stock/','买卖股票的最佳时机','前缀最小值',
'本站输入一行非负整数，依次表示每天的价格。最多进行一次先买后卖的交易，输出能赚到的最大差价；没有正收益时输出 0。',
['8 3 6 2 9|7','5 4 1|0','4|0','3 3 3|0','1 9 2|8'],
'把今天当作卖出日，最优买价一定是之前出现过的最低价格。扫描时分别保存最低价和迄今最大收益。',
'把今天的报价改为 1。即使尝试卖出会亏损，历史最大收益也不会下降。',
'// 昨天以前最低价是 3，已知最大收益是 2。\nint low=3, best=2, today=6;\ncout << max(best,today-low);','3','若固定卖出的日期，需要记住之前所有价格吗？',
'int price; cin >> price;\nint low=price, best=0;\nwhile (cin >> price) {\n    // 先按过去的最低价尝试卖出，再更新买价。\n    best=max(best,price-low);\n    low=min(low,price);\n}\ncout << best;',
['起价 8，low=8、best=0；读到 3 后 low 降为 3。','6 可带来 3 的收益；随后 2 成为最低买价，9 卖出使 best 从 3 变为 7。'],'O(n)，价格只读一次。','O(1)，保存两个状态。',['algorithm']);
addPractice('LeetCode','136','https://leetcode.com/problems/single-number/','只出现一次的数字','位运算',
'输入一行非空整数序列。恰有一个数出现一次，其余各数都出现两次。在线性时间和常量额外空间内找出单独出现的数。',
['6 3 6 8 8|3','-5|-5','0 4 4|0','-2 0 -2 0 -9|-9'],
'按位异或具有交换律和结合律，同一个数异或两次会抵消。把 0 作为起始状态，扫描结束时留下的就是未配对的值。',
'把两个 12 改成另一对相同整数，预测结果是否变化。',
'int value=5;\n// 两次相同的异或恢复原有位模式。\ncout << (value ^ 12 ^ 12);','5','什么运算能让两个相同的值相互抵消？',
'int result=0;\nfor (int x; cin >> x;) {\n    // 成对的值对最终结果贡献为零。\n    result ^= x;\n}\ncout << result;',
['初始 result=0，读入 6、3、6 后依次为 6、5、3。','再读两个 8，状态由 3 变成 11，再回到 3。'],'O(n)，每项一次异或。','O(1)。');
addPractice('洛谷','P1428','https://www.luogu.com.cn/problem/P1428','小鱼比可爱','频数统计',
'输入 n（1 至 100）及从左到右的 n 个评分（0 至 10）。对每个位置，输出其左侧评分严格低于它的数量。',
['5\n2 1 2 4 2|0 0 1 3 1','1\n0|0','3\n5 5 5|0 0 0','4\n0 2 4 10|0 1 2 3'],
'评分只有 11 种，可以用固定频数表概括已读前缀。当前分数为 x 时，只需累加 0 到 x−1 各槽。',
'试把当前分数改成 1，看看相同分数为什么不能算进去。',
'int seen[11]{}; seen[1]=2; seen[2]=1;\nint score=2, lower=0;\n// 只读严格低于 score 的槽位。\nfor(int i=0;i<score;++i) lower+=seen[i];\ncout<<lower;','2','计数表应该先查询还是先登记？相等评分是否算入？',
'int n; cin>>n;\nint seen[11]{};\nwhile(n--) {\n    int score; cin>>score;\n    int lower=0;\n    for(int i=0;i<score;++i) lower+=seen[i];\n    cout<<lower<<" ";\n    // 当前鱼从下一轮起才属于左侧。\n    ++seen[score];\n}',
['前两个评分 2、1 都没有更小的前驱，输出 0、0；第二个 2 的左侧只有一个 1 更小。','处理 4 时，左侧三个评分都更小；最后的 2 仍只数到一个 1，结果为 0 0 1 3 1。'],'O(11n)，固定评分范围下为 O(n)。','O(11)，即 O(1)。');
addPractice('洛谷','P1567','https://www.luogu.com.cn/problem/P1567','统计天数','连续段扫描',
'输入天数 n（至少 1）和 n 个每日最高温度。选取相邻的一段日期，使每天都比前一天更热，输出这段日期最多包含多少天。',
['7\n2 4 4 5 7 1 3|3','1\n8|1','4\n8 6 4 2|1','4\n1 2 3 4|4'],
'run 表示以今天结尾的递增长度。只有今天严格高于昨天才能延长旧段，否则必须从今天重新开始。',
'把今天的温度从 5 改为 4，观察连续段会不会跨过两天相同的温度。',
'int yesterday=4,today=5,run=2;\n// 新段即使不能延长，也包含今天。\nrun=today>yesterday ? run+1 : 1;\ncout<<run;','3','温度持平时，当前段的长度应该重置成 0 还是 1？',
'int n,previous; cin>>n>>previous;\nint run=1,best=1;\nfor(int i=1;i<n;++i){\n    int today; cin>>today;\n    // 连续段断开后，从今天重新计数。\n    run=today>previous ? run+1 : 1;\n    best=max(best,run); previous=today;\n}\ncout<<best;',
['前两天 2、4 让 run 依次为 1、2；第二个 4 让 run 回到 1。','5、7 将 run 推至 2、3；1、3 又形成长度 2 的新段，best 仍为 3。'],'O(n)，每个读数只比较一次。','O(1)。',['algorithm']);
addPractice('牛客','HJ3','https://www.nowcoder.com/practice/3245215fffb84b7b81285493eae92ff0','明明的随机数','有序集合',
'输入 n，然后输入 n 个正整数。相同数只保留一次，按数值从小到大逐行输出。',
['6\n12 4 7 4 12 1|1\n4\n7\n12','1\n5|5','3\n8 8 8|8','4\n9 6 3 1|1\n3\n6\n9'],
'std::set 将每个不同的键保存一次，并按比较规则有序遍历。插入已经存在的键，集合大小保持原值。',
'将第二次 insert 的值改成 3，比较集合大小和遍历顺序。',
'set<int> values{7};\n// 重复插入已有键。\nvalues.insert(7);\ncout<<values.size();','1','哪种标准容器能在插入时同时完成去重和有序维护？',
'int n; cin>>n;\nset<int> values;\nwhile(n--){int x; cin>>x; values.insert(x);}\n// 集合迭代器已经按升序排列。\nfor(int x:values) cout<<x<<char(10);',
['插入 12、4、7 后集合为 {4,7,12}。','重复的 4、12 不产生新元素，插入 1 后遍历得到 1、4、7、12。'],'O(n log(u+1))，u 为不同整数数目。','O(u)。',['set']);
addPractice('牛客','HJ10','https://www.nowcoder.com/practice/eb94f6a5b2ba49c6ac72d40b5ce95f50','字符个数统计','字符集合',
'读入一行 ASCII 字符，区分大小写并统计不同字符的数量。本站练习保留行内空格，行末换行符不计入。',
['cabca|3','aaaa|1','aAa|2','x x|2'],
'ASCII 码可直接作为 128 个标志位的下标。只有第一次遇到某个字符时才增加计数。',
'将最后一个 A 改为 a，观察大小写不同的字符怎样占据不同槽位。',
'bool seen[128]{}; int count=0;\nfor(unsigned char c:string("BAA")) {\n    // 首次遇见才登记。\n    if(!seen[c]) { seen[c]=true; ++count; }\n}\ncout<<count;','2','如果输入中有空格，使用 cin >> word 会读完整行吗？',
'string line; getline(cin,line);\nbool seen[128]{}; int count=0;\nfor(unsigned char c:line){\n    if(!seen[c]){\n        // 相同字符只触发一次计数。\n        seen[c]=true; ++count;\n    }\n}\ncout<<count;',
['读 c、a、b 时相应槽第一次变为真，count 从 0 增到 3。','最后的 c 和 a 已登记，count 保持 3。'],'O(n)，遍历输入字符。','O(n)，保存输入行；标志表额外 O(1)。',['string']);
