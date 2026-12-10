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

// Position within this collection is the recommended study order across platforms.
const classicStart = problems.length;
addPractice('牛客','NC65','https://www.nowcoder.com/practice/c6c7742f5ba7442aada113136ddea0c3','斐波那契数列','动态规划',
'输入 n（1 至 40）。第 1、2 项都是 1，之后每一项等于前两项之和。输出第 n 项。',
['6|8','1|1','2|1','40|102334155'],
'推导第 i 项只需要相邻两个历史状态。每轮先算 next，再覆盖旧值，可以把整张表压缩成两个整数。',
'把 b 改为 3，预测更新后的相邻两项。',
'int a=1,b=2;\n// 保存和以后，旧的 a 才能丢弃。\nint next=a+b; a=b; b=next;\ncout<<a<<" "<<b;','2 3','更新 a 之后再用 a+b 计算，会重复使用哪个数？',
'int n; cin>>n;\nint a=1,b=1;\nfor(int i=3;i<=n;++i){\n    // 此时 a 和 b 分别是第 i-2、i-1 项。\n    int next=a+b; a=b; b=next;\n}\ncout<<b;',
['n=6，从 (1,1) 开始，第 3、4 项计算后状态是 (1,2)、(2,3)。','第 5、6 项将状态更新为 (3,5)、(5,8)，输出 8。'],'O(n)。','O(1)。');
addPractice('LeetCode','35','https://leetcode.com/problems/search-insert-position/','搜索插入位置','二分查找',
'第一行输入目标整数，第二行输入严格递增的非空整数序列。输出目标已有的位置，或插入后保持升序的位置，下标从 0 开始。',
['6\n2 4 8 13|2','4\n2 4 8|1','0\n2|0','10\n2 6|2'],
'在半开区间 [lo,hi) 搜索第一项不小于目标的位置。小于目标的中点可连同左半段排除，否则中点仍可能是答案。',
'把 key 从 6 改为 9，观察一次比较后候选区间如何改变。',
'int a[]={2,4,8,13},key=6,lo=0,hi=4;\nint mid=(lo+hi)/2;\n// 不能越过可能等于目标的中点。\nif(a[mid]<key) lo=mid+1; else hi=mid;\ncout<<lo<<" "<<hi;','0 2','目标比所有元素大时，合法返回值可以等于数组长度吗？',
'int key,x; cin>>key; vector<int> a;\nwhile(cin>>x) a.push_back(x);\nint lo=0,hi=a.size();\nwhile(lo<hi){\n    int mid=lo+(hi-lo)/2;\n    // 左侧已确认严格小于 key。\n    if(a[mid]<key) lo=mid+1; else hi=mid;\n}\ncout<<lo;',
['[0,4) 的中点 2 对应 8，大于 6，hi 缩到 2。','[0,2) 的中点 1 对应 4，lo 升到 2。边界重合，输出 2。'],'查找 O(log(n+1))，含读入 O(n)。','O(n) 保存数组，查找额外 O(1)。',['vector']);
addPractice('牛客','NC19','https://www.nowcoder.com/practice/459bd355da1549fa8a49e350bf3df484','连续子数组的最大和','动态规划',
'读入一行非空整数序列，输出所有非空连续片段中的最大和。本站保证总绝对值和不超过 64 位有符号整数范围。',
['-3 4 -1 5 -8|8','-7 -2 -9|-2','0|0','5 -9 6|6'],
'ending 只记录以当前项结尾的最优和，best 记录任意终点的最优和。若此前的片段贡献为负，从当前项重新开始更好。',
'把 x 改为 −8，对比以当前项结尾的值和历史最佳值。',
'int ending=4,best=4,x=-1;\n// 是否延长旧片段，只影响当前终点。\nending=max(x,ending+x);\ncout<<ending<<" "<<max(best,ending);','3 4','全负数组中，允许把空片段的和零当作答案吗？',
'long long x; cin>>x;\nlong long ending=x,best=x;\nwhile(cin>>x){\n    // 当前项要么独立开段，要么接在前一段末尾。\n    ending=max(x,ending+x); best=max(best,ending);\n}\ncout<<best;',
['以 −3 初始化；读到 4 时舍弃旧段，ending=4。读 −1 后 ending=3、best=4。','再读 5，ending=8 并刷新 best。最后 −8 令 ending=0，答案仍为 8。'],'O(n)。','O(1)。',['algorithm']);
addPractice('LeetCode','733','https://leetcode.com/problems/flood-fill/','图像渲染','图搜索',
'输入行数 R、列数 C、从 0 开始的起点行列和新颜色，再输入 R×C 个整数。把起点所在的四邻接同色块涂为新颜色，逐行输出图像。',
['2 3 0 0 9\n1 1 0\n0 1 1|9 9 0\n0 9 9','1 2 0 0 1\n1 1|1 1','2 2 1 1 3\n1 0\n0 1|1 0\n0 3','1 1 0 0 0\n7|0'],
'队列保存已发现、尚未检查邻居的格子。入队时就改色，后续路径不会重复入队。当新旧色相同，直接保留图像。',
'把 oldColor 改成 2，观察哪些邻居符合入队条件。',
'int oldColor=1,count=0;\n// 只接受与起点原色相等的邻居。\nfor(int color:{1,2,1,0}) if(color==oldColor) ++count;\ncout<<count;','2','如果入队标记依靠改色，新旧颜色相等时会怎样？',
'int r,c,s,t,color; cin>>r>>c>>s>>t>>color;\nvector<vector<int>> a(r,vector<int>(c));\nfor(auto& row:a) for(auto& x:row) cin>>x;\nint old=a[s][t]; queue<pair<int,int>> q;\nif(old!=color){a[s][t]=color; q.emplace(s,t);}\nint dr[]={1,-1,0,0},dc[]={0,0,1,-1};\nwhile(!q.empty()){\n    auto [i,j]=q.front(); q.pop();\n    for(int k=0;k<4;++k){\n        int y=i+dr[k],x=j+dc[k];\n        if(y>=0 && y<r && x>=0 && x<c && a[y][x]==old){\n            // 入队前涂色，兼作访问标记。\n            a[y][x]=color; q.emplace(y,x);\n        }\n    }\n}\nfor(auto& row:a){for(int x:row) cout<<x<<" "; cout<<char(10);}',
['(0,0) 先变为 9，向右找到 (0,1)，向下的 0 无法通过。','随后经 (1,1) 到 (1,2)，四个 1 全部改色，两个 0 保留。'],'O(RC)。','O(RC)，网格与队列。',['vector','queue','utility']);
addPractice('洛谷','P1873','https://www.luogu.com.cn/problem/P1873','砍树','二分查找',
'输入树数 n、所需木材 M，随后输入 n 个树高。锯片固定在整数高度 h，只收集每棵树高于 h 的部分。保证有解，求仍能收集至少 M 的最高高度。',
['3 6\n3 8 10|6','1 5\n5|0','3 3\n4 4 4|3','3 2000000000\n1000000000 1000000000 1000000000|333333333'],
'锯片越高，收集量只会减少。可行高度形成一个前缀，二分找最后一个可行点；闭区间取偏右中点，以保证只余两个候选时仍会推进。',
'将锯高 6 改为 7，比较收集量与需求 6。',
'int h=6,sum=0;\n// 树顶以下只取超过锯片的部分。\nfor(int x:{3,8,10}) sum+=max(0,x-h);\ncout<<sum;','6','若 mid 可行，还能往哪个方向试？总木材量可能超出 int 吗？',
'int n; long long need; cin>>n>>need;\nvector<long long> trees(n); for(auto& x:trees) cin>>x;\nlong long lo=0,hi=*max_element(trees.begin(),trees.end());\nwhile(lo<hi){\n    long long mid=lo+(hi-lo+1)/2,wood=0;\n    for(auto h:trees) wood+=max(0LL,h-mid);\n    // 仍够用时保留 mid 并试探更高位置。\n    if(wood>=need) lo=mid; else hi=mid-1;\n}\ncout<<lo;',
['范围 [0,10]，试 5 得 8 单位，lo=5；试 8 得 2，hi=7。','试 6 得 6，lo=6；试 7 得 4，hi=6。最高可行高度为 6。'],'O(n log(H+1))，H 为最高树高。','O(n)。',['vector','algorithm']);
addPractice('洛谷','P1048','https://www.luogu.com.cn/problem/P1048','采药','动态规划',
'输入总时间 T、药材数 m，再输入每种药材的耗时与价值。每种至多采一次，在不超时的前提下输出最大总价值。',
['5 3\n2 4\n3 5\n4 8|9','3 1\n4 10|0','6 1\n2 4|4','4 2\n2 3\n2 3|6'],
'best[t] 是时间预算 t 内的最高价值。对每种药从大预算往小预算更新，保证 best[t−cost] 仍来自处理当前药之前的状态。',
'把倒序循环改成正序，观察同一株药怎样被重复计算。',
'int best[5]{};\n// 只有一株药，耗时 2，价值 3。\nfor(int t=4;t>=2;--t) best[t]=max(best[t],best[t-2]+3);\ncout<<best[4];','3','为什么容量相同，正序和倒序更新却代表两种不同约束？',
'int T,m; cin>>T>>m; vector<int> best(T+1);\nwhile(m--){\n    int cost,value; cin>>cost>>value;\n    // 倒序防止当前药成为自己的前驱。\n    for(int t=T;t>=cost;--t) best[t]=max(best[t],best[t-cost]+value);\n}\ncout<<best[T];',
['第一株使预算 2 至 5 的最佳价值都变为 4。第二株使 best[5]=best[2]+5=9。','第三株单采价值 8，预算 5 仍以组合 2+3 最好，输出 9。'],'O(mT)。','O(T)。',['vector','algorithm']);
addPractice('LeetCode','322','https://leetcode.com/problems/coin-change/','零钱兑换','动态规划',
'第一行是目标金额 A（0 至 10000），第二行给出正整数面额。每种可用无限枚。输出凑足目标最少需要几枚，无法凑出则输出 −1。',
['6\n1 3 4|2','3\n2 4|-1','0\n2|0','8\n4|2'],
'设 dp[s] 为恰好凑出金额 s 的最少枚数。枚举最后一枚面额 c，前驱是 dp[s−c]；按金额递增计算，前驱已求好且允许复用同一面额。',
'把目标 6 的最后一枚分别设为 3 和 4，比较哪个前驱的代价更低。',
'int dp3=1,dp2=2;\n// 到金额 6，前驱金额分别为 3 与 2。\ncout<<min(dp3+1,dp2+1);','2','金额为零时需要几枚？不可达如何避免被当作有效的零枚？',
'int A; cin>>A; vector<int> coins;\nfor(int c;cin>>c;) coins.push_back(c);\nvector<int> dp(A+1,A+1); dp[0]=0;\nfor(int s=1;s<=A;++s){\n    for(int c:coins) if(c<=s){\n        // 尝试把面额 c 放在最后。\n        dp[s]=min(dp[s],dp[s-c]+1);\n    }\n}\ncout<<(dp[A]>A ? -1 : dp[A]);',
['dp[0..4] 依次是 0、1、2、1、1；金额 5 用 4+1，共 2 枚。','金额 6 的三个候选为 dp[5]+1=3、dp[3]+1=2、dp[2]+1=3，选两枚 3。'],'O(Ak)，k 为面额数。','O(A+k)。',['vector','algorithm']);
addPractice('洛谷','P1443','https://www.luogu.com.cn/problem/P1443','马的遍历','图搜索',
'输入棋盘行数、列数、起点行和列（坐标从 1 开始）。马每步在一个方向走两格、另一方向走一格。输出到各格的最少步数，不可达填 −1。',
['3 3 1 1|0 3 2\n3 -1 1\n2 1 4','1 1 1 1|0','1 3 1 2|-1 0 -1','2 3 1 1|0 -1 -1\n-1 -1 1'],
'每次跳跃代价相同，广搜的每一层正好多一步。对出队坐标枚举八种位移，首次到达时写入距离，避免在棋盘上绕圈。',
'把起点放在 3×3 棋盘中心，看看偏移 (2,1) 会不会越界。',
'int row=0,col=0;\n// 这里使用从零开始的坐标。\nint y=row+2,x=col+1;\ncout<<(y<3 && x<3);','1','从角落出发时，八种位移有几个仍在棋盘内？',
'int r,c,s,t; cin>>r>>c>>s>>t; --s; --t;\nvector<vector<int>> d(r,vector<int>(c,-1));\nqueue<pair<int,int>> q; q.emplace(s,t); d[s][t]=0;\nint dy[]={1,1,-1,-1,2,2,-2,-2},dx[]={2,-2,2,-2,1,-1,1,-1};\nwhile(!q.empty()){\n    auto [i,j]=q.front(); q.pop();\n    for(int k=0;k<8;++k){\n        int y=i+dy[k],x=j+dx[k];\n        if(y>=0 && y<r && x>=0 && x<c && d[y][x]<0){\n            // 首次入队即确定最短距离。\n            d[y][x]=d[i][j]+1; q.emplace(y,x);\n        }\n    }\n}\nfor(auto& row:d){for(int x:row) cout<<x<<" "; cout<<char(10);}',
['从 (1,1) 一步可到 (2,3)、(3,2)，两步再到 (3,1)、(1,3)。','第三层到 (1,2)、(2,1)，第四层到 (3,3)；中心从未入队，保持 −1。'],'O(RC)，每格最多尝试八条边。','O(RC)。',['vector','queue','utility']);
addPractice('牛客','NC138','https://www.nowcoder.com/practice/7a71a88cdf294ce6bdf54c899be967a2','矩阵最长递增路径','图搜索与动态规划',
'输入行列数 R、C（本站各为 1 至 200）和整数矩阵。可向四邻格移动且值必须严格变大，求任意起点出发最多经过多少个格子。',
'2 3\n1 2 3\n6 5 4|6;1 1\n9|1;2 2\n3 3\n3 3|1;1 4\n4 3 2 1|4'.split(';'),
'从较小格向较大格连边，严格递增保证图无环。按值排序得到合法处理顺序，处理每格时可直接读取所有较小邻居已经算好的路径长度。',
'若两个格子值相等，试比较 < 和 <=；相等边会破坏严格递增这个前提。',
'int value=5,neighbor=4,previous=3,length=1;\n// 从较小邻居延长已有路径。\nif(neighbor<value) length=max(length,previous+1);\ncout<<length;','4','最长路径可以从任意位置开始，每格的初始长度该设为多少？',
'int r,c; cin>>r>>c; int n=r*c;\nvector<int> a(n),order(n),dp(n,1);\nfor(int i=0;i<n;++i){cin>>a[i]; order[i]=i;}\nsort(order.begin(),order.end(),[&](int i,int j){return a[i]<a[j];});\nint dy[]={1,-1,0,0},dx[]={0,0,1,-1},best=1;\nfor(int i:order){\n    for(int k=0;k<4;++k){\n        int y=i/c+dy[k],x=i%c+dx[k];\n        if(y<0 || y>=r || x<0 || x>=c) continue;\n        int j=y*c+x;\n        // 值相等不能接续，较小邻居的 dp 已经确定。\n        if(a[j]<a[i]) dp[i]=max(dp[i],dp[j]+1);\n    }\n    best=max(best,dp[i]);\n}\ncout<<best;',
['按值处理上排 1、2、3，对应最长长度依次为 1、2、3。','值 4 从上方的 3 延长到 4 格，再沿下排从右向左经过 5、6，最长为 6 格。'],'O(N log(N+1))，N=RC，排序后邻接扫描 O(N)。','O(N)。',['algorithm','vector']);

const strategyStart = problems.length;
const disjointSet = `vector<int> parent(count), size(count,1);
for(int i=0;i<count;++i) parent[i]=i;
auto root=[&](int x){
    while(x!=parent[x]){
        parent[x]=parent[parent[x]]; // 查找时缩短路径。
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
'从最小胃口开始，把刚好够用的最小饼干交给它。交换论证：若最优方案给它更大的饼干，换成当前这块，不会减少剩余孩子可用的选择。',
'把尺寸 3 改为 1，观察 matched 是否推进。',
'int appetite=2, biscuit=3, matched=0;\n// 太小的饼干可以跳过，但孩子仍须等待。\nif(biscuit>=appetite) ++matched;\ncout<<matched;','1','最小饼干连最小胃口都不够时，还可能满足其他孩子吗？',
'int n,m; cin>>n>>m; vector<int> needs(n),cookies(m);\nfor(int& x:needs) cin>>x;\nfor(int& x:cookies) cin>>x;\nsort(needs.begin(),needs.end()); sort(cookies.begin(),cookies.end());\nint matched=0;\nfor(int c:cookies){\n    // matched 同时是下一个尚未满足的孩子下标。\n    if(matched<n && c>=needs[matched]) ++matched;\n}\ncout<<matched;',
['最小胃口为 2，尺寸 1 太小，matched 保持 0。','尺寸 3 满足胃口 2，尺寸 5 满足胃口 4，matched 依次升至 1、2。'],'O(n log(n+1)+m log(m+1))。','O(n+m)。',['vector','algorithm']);
addPractice('洛谷','P3367','https://www.luogu.com.cn/problem/P3367','并查集','并查集',
'输入元素数 n 和操作数 m，元素编号为 1 至 n。每次输入 z x y：z=1 合并两个元素所在集合，z=2 查询它们是否同组，逐次输出 Y 或 N。',
['4 5\n2 1 2\n1 1 2\n1 2 3\n2 1 3\n2 3 4|N Y N','1 1\n2 1 1|Y','2 3\n1 1 2\n1 2 1\n2 2 1|Y','3 1\n2 1 3|N'],
'每个集合用一棵父指针树表示，两个节点同组当且仅当根相同。按大小合并并压缩查找路径，可避免树长期退化。',
'把查询点从 2 改成 3，检查父指针最后停在哪个根。',
'int parent[]={0,1,1,3}; int x=2;\n// 根的父指针指向自己。\nwhile(parent[x]!=x) x=parent[x];\ncout<<x;','1','合并时要连接查询点本身，还是它们各自的根？',
'int n,m; cin>>n>>m; int count=n+1;\n'+disjointSet+'\nwhile(m--){\n    int z,x,y; cin>>z>>x>>y;\n    if(z==1) unite(x,y);\n    else cout<<(root(x)==root(y) ? "Y" : "N")<<char(10);\n}',
['初次查询 1、2 根不同，输出 N；合并 1、2 后大小为 2。','再合并 2、3，1 与 3 同根而 4 仍独立，后两次查询为 Y、N。'],'O(n+mα(n))，α 为反阿克曼函数。','O(n)。',['vector','algorithm']);
addPractice('LeetCode','77','https://leetcode.com/problems/combinations/','组合','回溯',
'输入 n、k（本站 1≤k≤n≤12）。从 1 至 n 中选 k 个不同数，每行输出一个升序组合，所有组合按字典序排列。',
['4 2|1 2\n1 3\n1 4\n2 3\n2 4\n3 4','1 1|1','3 3|1 2 3','3 1|1\n2\n3'],
'递归维护已选序列和下次可选的最小值。只能选比末项大的数，使每个集合只有一种生成顺序。候选数不足时可以提前停止。',
'前缀已经选了 2。把 n 从 5 改成 3，看看还剩哪些候选。',
'int n=5,last=2;\n// 严格递增排除了同一组合的不同排列。\nfor(int x=last+1;x<=n;++x) cout<<x<<" ";','3 4 5','选完 x 后，下一层应从哪个值开始？',
'int n,k; cin>>n>>k; vector<int> path;\nauto dfs=[&](auto self,int start)->void{\n    int need=k-int(path.size());\n    if(need==0){for(int x:path) cout<<x<<" "; cout<<char(10); return;}\n    for(int x=start;x<=n-need+1;++x){\n        path.push_back(x); self(self,x+1);\n        path.pop_back(); // 回到相同前缀，尝试兄弟分支。\n    }\n};\ndfs(dfs,1);',
['固定首项 1，依次配 2、3、4，得到前三组；每次输出后撤销末项。','首项 2 可配 3、4；首项 3 仅能配 4，共 6 组。'],'O(k·C(n,k))，包含输出。','O(k)，流式输出。',['vector']);
addPractice('洛谷','P1090','https://www.luogu.com.cn/problem/P1090','合并果子','贪心',
'输入堆数 n 和 n 个正整数重量。每次合并两堆，代价为它们的重量和，合并出的堆可继续参与。求最后合成一堆的最小总代价。',
['4\n2 3 7 9|38','1\n8|0','2\n8 1|9','4\n1 1 1 1|8'],
'越早合并的重量越可能被重复计费。把合并过程看成二叉树，最深的一对兄弟可以安排为两个最轻的堆；合并后缩成一个新问题。',
'加入一堆重量为 1 的果子，观察下一轮最轻的两项怎样变化。',
'priority_queue<int,vector<int>,greater<int>> q;\nfor(int w:{9,2,7}) q.push(w);\nint first=q.top(); q.pop();\n// 移除最轻项后，新的堆顶才是第二轻项。\ncout<<first+q.top();','9','刚合出的新堆可能比某些旧堆更轻，要不要立刻放回堆中？',
'int n; cin>>n; priority_queue<long long,vector<long long>,greater<long long>> q;\nwhile(n--){long long w; cin>>w; q.push(w);}\nlong long cost=0;\nwhile(q.size()>1){\n    auto a=q.top(); q.pop(); auto b=q.top(); q.pop();\n    cost+=a+b; q.push(a+b); // 新堆参与下一轮选择。\n}\ncout<<cost;',
['取 2 和 3 得 5，累计 5；堆中剩 5、7、9。','取 5 和 7 得 12，累计 17；最后 9+12=21，累计 38。'],'O(n log(n+1))。','O(n)。',['queue','vector','functional']);
addPractice('牛客','NC26','https://www.nowcoder.com/practice/c9addb265cdf4cdd92c092c655d164ca','括号生成','回溯',
'输入括号对数 n（本站 1 至 6）。每行输出一种合法串，按字典序排列，左括号优先。',
['2|(())\n()()','1|()','3|((()))\n(()())\n(())()\n()(())\n()()()'],
'用 left、right 表示已放入的左右括号数。任何合法前缀都满足 right≤left≤n。只生成满足约束的下一步，便无需在终点重查整个字符串。',
'前缀是 ()。把 right 改成 0，预测能否再放右括号。',
'int left=1,right=1;\n// 只有未闭合左括号才能匹配新的右括号。\ncout<<(right<left);','0','前缀尚未满长时，什么时候必须禁止追加右括号？',
'int n; cin>>n; string path;\nauto dfs=[&](auto self,int left,int right)->void{\n    if(right==n){cout<<path<<char(10); return;}\n    if(left<n){path.push_back(\'(\'); self(self,left+1,right); path.pop_back();}\n    // 右括号不能让前缀失衡。\n    if(right<left){path.push_back(\')\'); self(self,left,right+1); path.pop_back();}\n};\ndfs(dfs,0,0);',
['从空串只能进入 (。再放左括号到 (( 后，只能补两个右括号，输出 (())。','回退到 (，改放右括号得 ()，接下来只能补 ()，输出 ()()。'],'O(n·Cₙ)，Cₙ 为第 n 个卡特兰数。','O(n)，递归栈与路径。',['string']);
addPractice('LeetCode','684','https://leetcode.com/problems/redundant-connection/','冗余连接','并查集',
'输入 n 和 n 对无向边，顶点为 1 至 n。图由一棵树添加一条边得到，无重边、自环。输出可删除且在输入中最后出现的那条边，保留端点顺序。',
['4\n1 2\n2 3\n1 3\n3 4|1 3','3\n1 3\n2 3\n1 2|1 2','4\n1 2\n2 3\n3 4\n1 4|1 4'],
'依次接纳连接不同连通块的边。当两端已经同根，之前的边中已存在一条连接它们的路径。当前边闭合唯一环，正是环中最后读到的边。',
'把顶点 3 的代表改成 3，再检查 1 与 3 之间的新边会不会闭环。',
'int representative[]={0,1,1,1};\n// 用已知根做一次闭环检查。\ncout<<(representative[1]==representative[3]);','1','一条边未改变任何连通块时，此前的图中已经存在什么？',
'int n; cin>>n; int count=n+1;\n'+disjointSet+'\nfor(int i=0;i<n;++i){\n    int a,b; cin>>a>>b;\n    if(!unite(a,b)){cout<<a<<" "<<b; return 0;} // 环上最后读入的边。\n}',
['读 1–2、2–3 后，1、2、3 已经同组。','读 1–3 时两个根相同，输出 1 3；3–4 是树枝，删除它不能消除环。'],'O(nα(n))。','O(n)。',['vector','algorithm']);
addPractice('牛客','NC147','https://www.nowcoder.com/practice/4edf6e6d01554870a12f218c94e8a299','主持人调度（二）','贪心',
'输入活动数 n，随后每行给出开始和结束时刻，开始严格早于结束。同一主持人可在结束时刻直接开始下一场。输出覆盖全部活动的最少主持人数。',
['4\n1 4\n2 5\n4 6\n4 7|3','1\n0 1|1','3\n1 2\n2 3\n3 4|1','3\n1 5\n1 5\n1 5|3'],
'把每场活动拆成开始与结束事件，同时进行的活动数就是人手下界。按开始顺序安排活动，有空闲主持人就复用，否则新增，因此最大同时占用数也足够。',
'两个事件发生在同一时刻。先结束再开始，看看峰值是否增加。',
'int busy=1,peak=1;\n--busy; // 结束的主持人立刻空闲。\n++busy; peak=max(peak,busy);\ncout<<peak;','1','同一时刻同时开始和结束，哪类事件先处理？',
'int n; cin>>n; vector<pair<int,int>> events;\nwhile(n--){int a,b;cin>>a>>b;events.emplace_back(a,1);events.emplace_back(b,-1);}\nsort(events.begin(),events.end()); // 同时刻 -1 先于 +1。\nint busy=0,peak=0;\nfor(auto event:events){busy+=event.second; peak=max(peak,busy);}\ncout<<peak;',
['时刻 1、2 各开始一场，busy 升为 2。','时刻 4 先结束一场，busy=1；再开始两场，busy=3，之后只下降，答案为 3。'],'O(n log(n+1))。','O(n)。',['algorithm','vector','utility']);
addPractice('牛客','NC42','https://www.nowcoder.com/practice/a43a2b986ef34843ac4fdd9159b69863','有重复项数字的全排列','回溯',
'输入 n（本站 1 至 6）和 n 个整数。每行输出一种不同的全排列，按数值字典序排列。',
['3\n2 1 2|1 2 2\n2 1 2\n2 2 1','2\n4 4|4 4','1\n-1|-1','2\n0 -1|-1 0\n0 -1'],
'用有序频数表代替按下标选数。每层只对仍有剩余的不同值开一个分支；进入时减一次库存，返回时补回。这样相同数不会制造相同分支。',
'把 2 的库存降为 0，观察下一层还有哪些候选。',
'map<int,int> stock{{1,1},{2,2}};\n--stock[2]; // 当前路径使用了一个 2。\nfor(auto entry:stock) if(entry.second) cout<<entry.first<<" ";','1 2','同一层有两个相同数字可用，是否需要分别探索它们的下标？',
'int n; cin>>n; map<int,int> stock;\nfor(int i=0;i<n;++i){int x;cin>>x;++stock[x];}\nvector<int> path;\nauto dfs=[&](auto self)->void{\n    if(int(path.size())==n){for(int x:path) cout<<x<<" "; cout<<char(10); return;}\n    for(auto& entry:stock){\n        if(entry.second==0) continue;\n        --entry.second; path.push_back(entry.first); self(self);\n        path.pop_back(); ++entry.second; // 下一分支看到原来的库存。\n    }\n};\ndfs(dfs);',
['频数为 {1:1,2:2}。首选 1 后仅能补两个 2，输出 1 2 2。','首选 2 后剩余 1、2 各一次，得到 2 1 2 和 2 2 1，没有重复叶子。'],'O(n log(u+1)+uP+nK)，u 为不同值数，P 为非叶前缀数，K 为答案数。','O(n+u)，流式输出。',['map','vector']);
addPractice('洛谷','P2024','https://www.luogu.com.cn/problem/P2024','食物链','并查集',
'有 n 个个体和三个循环相克的类别。输入 n、k 后读 k 条声明：1 x y 表示同类，2 x y 表示 x 吃 y。编号不在 1…n 或与此前采信的声明矛盾时拒绝本条。输出拒绝数。',
['3 5\n2 1 2\n2 2 3\n2 1 3\n1 2 2\n2 4 1|2','1 2\n2 1 1\n1 1 1|1','3 3\n2 1 2\n2 2 3\n2 3 1|0','2 3\n1 1 2\n2 1 2\n1 1 2|1'],
'给每个个体建立三个槽，槽 (x,t) 表示类别值 class(x)+t（模 3）。约定 x 吃 y 意味着 class(x)=class(y)+1。声明只给出相对关系，无需知道任何个体的绝对类别。',
'把两段相对差各设为 1，比较合成差与一次捕食需要的差。',
'int xy=1,yz=1;\n// 沿链相加，三个类别构成循环。\ncout<<(xy+yz)%3;','2','如果 x 的第零槽已经等于 y 的另一个槽，还能接受新的差值吗？',
'int n,k; cin>>n>>k; int count=3*n;\n'+disjointSet+'\nauto slot=[&](int x,int t){return (x-1)*3+t;};\nint rejected=0;\nwhile(k--){\n    int type,x,y;cin>>type>>x>>y;\n    if(x<1 || y<1 || x>n || y>n){++rejected;continue;}\n    int delta=type-1; bool conflict=false;\n    for(int d=0;d<3;++d)\n        if(d!=delta && root(slot(x,0))==root(slot(y,d))) conflict=true;\n    if(conflict){++rejected;continue;}\n    // 三个相位同步合并；拒绝的声明不加入关系网。\n    for(int t=0;t<3;++t) unite(slot(x,t),slot(y,(t+delta)%3));\n}\ncout<<rejected;',
['前两条成立，得到 class(1)−class(3)≡2。第三条要求差为 1，冲突，拒绝数变为 1。','2 与自身同类成立；最后的编号 4 越界，拒绝数变为 2。'],'O(n+kα(n))。','O(n)，每个个体三个槽。',['algorithm','vector']);

const graphStart = problems.length;
addPractice('牛客','单源最短路1','https://www.nowcoder.com/practice/f24504c9ff544f7c808f76693cc34af8','无权图的最短路','最短路',
'输入 n、m 和 m 对无向边，编号 1…n，每条边长度为 1。输出从 1 到 n 的最少边数，不可达输出 −1。',
['5 4\n1 2\n2 3\n3 5\n2 5|2','3 1\n1 2|-1','2 1\n2 1|1','1 0|0'],
'BFS 的队列按距离分层。某点第一次被发现时，所有更短的层都已先扩展，因此这次距离可以定案。',
'将起点距离改为 2，观察下一层距离。把邻居设为已访问，验证距离不会被覆盖。',
'int current=0, neighbor=-1;\n// 首次发现才写入距离。\nif(neighbor<0) neighbor=current+1;\ncout<<neighbor;','1','为什么在入队时标记访问，而不用等到出队？',
`int n,m; cin>>n>>m; vector<vector<int>> adj(n+1);
while(m--){int a,b; cin>>a>>b; adj[a].push_back(b); adj[b].push_back(a);}
vector<int> dist(n+1,-1); queue<int> q;
dist[1]=0; q.push(1);
while(!q.empty()){
    int u=q.front(); q.pop();
    for(int v:adj[u]) if(dist[v]<0){
        dist[v]=dist[u]+1; q.push(v); // 同一顶点只入队一次。
    }
}
cout<<dist[n];`,
['从 1 出发，dist[1]=0，先找到 2，写入距离 1。','扩展 2 时同时找到 3 和 5，两者距离均为 2。再从 3 到 5 不会覆盖已有距离。'],'O(n+m)。','O(n+m)。',['vector','queue']);

addPractice('LeetCode','207','https://leetcode.com/problems/course-schedule/','课程表','拓扑排序',
'输入课程数 n、关系数 m，再输入 m 对课程号 a b（0 至 n−1），表示选 a 前要先完成 b。能完成全部课程输出 YES，否则输出 NO。',
['4 3\n1 0\n2 0\n3 2|YES','2 2\n1 0\n0 1|NO','3 0|YES','3 1\n1 1|NO'],
'把先修课连向后修课。入度为零表示所有先修条件都已解除；完成一门课后，逐个减少后继入度。剩余课程若都不能启动，就存在循环依赖。',
'把 remaining 改成 1，再完成一次先修课，观察课程何时就绪。',
'int remaining=2;\n// 一个前驱完成，对应一条约束解除。\n--remaining; cout<<(remaining==0);','0','有一门独立课程可以完成，是否就能断定整个图无环？',
`int n,m; cin>>n>>m; vector<vector<int>> after(n); vector<int> degree(n);
while(m--){int a,b; cin>>a>>b; after[b].push_back(a); ++degree[a];}
queue<int> ready;
for(int i=0;i<n;++i) if(degree[i]==0) ready.push(i);
int done=0;
while(!ready.empty()){
    int u=ready.front(); ready.pop(); ++done;
    for(int v:after[u]) if(--degree[v]==0) ready.push(v); // 最后一项依赖解除。
}
cout<<(done==n ? "YES" : "NO");`,
['初始入度为 [0,1,1,1]，先取 0，使 1 和 2 都就绪。','取 1、2 后 3 的入度归零。最终 done=4，与课程数相同。'],'O(n+m)。','O(n+m)。',['vector','queue']);

addPractice('牛客','拓扑排序模板','https://www.nowcoder.com/practice/04890358edb44997a4a942ece0f6c867','输出拓扑序','拓扑排序',
'输入 n、m 和 m 对有向边 u v（编号 1…n）。原题允许任一合法顺序；本站要求按字典序最小的顺序输出所有编号，若存在环输出 −1。',
['4 2\n1 3\n2 3|1 2 3 4','3 3\n1 2\n2 3\n3 1|-1','3 0|1 2 3','4 2\n3 1\n1 2|3 1 2 4'],
'每一步可选的恰是剩余入度为零的顶点。用小顶堆选最小编号，就能让首个有分歧的位置尽可能小，得到字典序最小解。',
'把新就绪的课程从 2 改成 5，观察它和早已就绪的 4 谁先处理。',
'priority_queue<int,vector<int>,greater<int>> ready;\nready.push(4); ready.push(2); // 入队顺序不决定优先级。\ncout<<ready.top();','2','有环时可能先处理了一部分点。何时才能安全输出整条序列？',
`int n,m; cin>>n>>m; vector<vector<int>> adj(n+1); vector<int> degree(n+1),order;
while(m--){int u,v; cin>>u>>v; adj[u].push_back(v); ++degree[v];}
priority_queue<int,vector<int>,greater<int>> ready;
for(int i=1;i<=n;++i) if(!degree[i]) ready.push(i);
while(!ready.empty()){
    int u=ready.top(); ready.pop(); order.push_back(u);
    for(int v:adj[u]) if(--degree[v]==0) ready.push(v);
}
// 先检查完整性，避免在有环时输出半段序列。
if(int(order.size())!=n) cout<<-1;
else for(int u:order) cout<<u<<" ";`,
['起初可选 {1,2,4}，先取 1，再取 2，使 3 的入度从 2 降到 0。','此时堆中有 3 和 4，先取 3 再取 4，输出 1 2 3 4。'],'O(m+n log(n+1))。','O(n+m)。',['queue','vector','functional']);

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
    if(d!=dist[u]) continue; // 跳过过期的候选距离。
    for(auto [w,v]:adj[u]) if(d+w<dist[v]){
        dist[v]=d+w; heap.emplace(dist[v],v);
    }
}`;
const heapHeaders=['vector','queue','functional','utility','algorithm'];
addPractice('洛谷','P4779','https://www.luogu.com.cn/problem/P4779','单源最短路径（标准版）','最短路',
'输入 n m s 和 m 条有向边 u v w。边权非负，保证源点 s 能到达全部点，路径长度小于 2⁶⁰。按顶点 1 至 n 的顺序输出最短距离。',
['4 4 1\n1 2 8\n1 3 2\n3 2 1\n2 4 3|0 3 2 6','2 2 2\n2 1 5\n2 1 0|0 0','1 0 1|0','3 2 1\n1 2 1500000000\n2 3 1500000000|0 1500000000 3000000000'],
'带权图中第一次发现顶点时距离仍可能变小。Dijkstra 用小顶堆优先扩展当前距离最小的点，并尝试经该点改善邻居的距离；非负边权保证这个扩展顺序成立。',
'把边权从 1 改成 9，看看经由中转点的方案是否还能改善旧距离。',
'long long old=8,via=2,w=1;\n// 松弛是比较完整路径长度。\ncout<<min(old,via+w);','3','同一顶点以距离 8 和 3 先后入堆，弹出 8 时还应扩展吗？',
weightedInput+'\nfor(int v=1;v<=n;++v) cout<<dist[v]<<" ";',
['从 1 松弛得到 dist[2]=8、dist[3]=2，先弹 3，将 dist[2] 改为 3。','再弹 2，得到 dist[4]=6；旧条目 (8,2) 被忽略。'],'O(n+m log(m+2))。','O(n+m)。',heapHeaders);

addPractice('LeetCode','743','https://leetcode.com/problems/network-delay-time/','网络延迟时间','最短路',
'输入 n m s 和 m 条有向边 u v w，顶点编号 1…n，w 为非负传输时间。信号从 s 同时向各方向传播，输出全网最早收齐的时间；有点不可达则输出 −1。',
['4 4 2\n2 1 5\n2 3 1\n3 1 2\n1 4 4|7','3 1 1\n1 2 2|-1','1 0 1|0','3 2 1\n1 2 6\n1 3 2|6'],
'每个点的最早收信时间是从源点到它的最短距离。各点可以并行收信，因此取这些距离的最大值；求和会把并行等待重复计算。',
'把较慢节点的收信时间从 6 改成 1，观察全网完成时间。',
'int a=2,b=6;\n// 两点同时等待，最后到达者决定总时间。\ncout<<max(a,b);','6','取最大值之前，怎样区分永远收不到信号的顶点？',
weightedInput+'\nlong long last=*max_element(dist.begin()+1,dist.end());\ncout<<(last==INF ? -1 : last);',
['源点 2 直接到 3 用时 1；经过 3 到 1 只需 3，优于直达的 5。','经 1 到 4 共 7。四个最早到达时间为 [3,0,1,7]，最大值为 7。'],'O(n+m log(m+2))。','O(n+m)。',heapHeaders);

const kruskal = `int n,m; cin>>n>>m; int count=n+1;
vector<tuple<long long,int,int>> edges;
while(m--){int u,v; long long w; cin>>u>>v>>w; edges.emplace_back(w,u,v);}
sort(edges.begin(),edges.end()); // 按边权从小到大尝试。
`+disjointSet+`
long long total=0; int used=0;
for(auto [w,u,v]:edges) if(unite(u,v)){
    total+=w; ++used; // 只在连接两个不同分量时付费。
    if(used==n-1) break;
}`;
const treeHeaders=['vector','algorithm','tuple'];
addPractice('牛客','NC159','https://www.nowcoder.com/practice/735a34ff4672498b95660f43b7fcd628','最小生成树：村庄修路','最小生成树',
'输入 n m 和 m 条无向候选道路 u v w，村庄编号 1…n。保证可连通，允许两村间有不同造价的路线。求把全部村庄接入同一网络的最低总价。',
['4 5\n1 2 7\n1 2 2\n2 3 3\n1 3 4\n3 4 6|11','1 0|0','2 2\n1 2 9\n2 1 1|1','3 3\n1 2 2\n2 3 2\n1 3 2|4'],
'把不同连通块看成待连接的区域。当前最便宜的跨块边可以安全选入：若某棵最优树没用它，加入后形成的环上可以换掉一条不更便宜的跨块边。',
'把第三个点所在分量改成 1，看看新的道路是否还有连接价值。',
'int group[]={0,1,1,3};\n// 仅当端点属于不同分量时才考虑修路。\ncout<<(group[2]!=group[3]);','1','两村间有平行道路，先考虑哪条才能避免多花钱？',
kruskal+'\ncout<<total;',
['按价选 1–2 的 2、2–3 的 3，总价为 5。造价 4 的 1–3 已在同一分量，跳过。','接着选 3–4 的 6，已选三条路，总价 11。'],'O(n+m log(m+1)+mα(n))。','O(n+m)。',treeHeaders);
addPractice('洛谷','P3366','https://www.luogu.com.cn/problem/P3366','最小生成树：连通性验收','最小生成树',
'输入 n m 和 m 条无向加权边 u v w，编号 1…n。若能生成覆盖全部顶点的树，输出最小总权；否则输出 orz。',
['4 4\n1 2 1\n1 3 3\n2 3 2\n3 4 8|11','4 2\n1 2 3\n3 4 4|orz','1 0|0','3 3\n1 2 1\n2 3 1\n3 1 1|2'],
'跨分量合并一次就把分量数减少一。从 n 个分量出发，成功 n−1 次才得到生成树；否则当前代价只是最小生成森林的权重。',
'把 accepted 从 2 改为 3，推断四个顶点还剩几个分量。',
'int vertices=4,accepted=2;\n// 每次无环合并都恰好减少一个分量。\ncout<<vertices-accepted;','2','所有边都处理完，total 有值就代表所有点连起来了吗？',
kruskal+'\nif(used==n-1) cout<<total; else cout<<"orz";',
['先接纳权为 1、2 的边，使 1、2、3 连通。权为 3 的边闭环，used 保持 2。','权为 8 的边接入顶点 4，used=3=n−1，输出 1+2+8=11。'],'O(n+m log(m+1)+mα(n))。','O(n+m)。',treeHeaders);

addPractice('洛谷','P1113','https://www.luogu.com.cn/problem/P1113','杂务：依赖下的最短工期','拓扑排序',
'输入 n，再按编号递增给出 n 行：任务编号、耗时、所有前置编号，最后用 0 结束。前置编号均小于当前编号；能并行的任务可同时进行。求全部完成的最早时刻。',
['4\n1 3 0\n2 5 0\n3 2 1 2 0\n4 4 3 0|11','1\n1 7 0|7','2\n1 4 0\n2 3 0|4','3\n1 2 0\n2 3 1 0\n3 5 2 0|10'],
'题目已经给出一个合法拓扑序。任务开始前必须等待所有前驱完成，所以最早开始时刻取前驱完成时间的最大值，再加自己的工时。',
'把第二个前驱耗时从 5 改为 1，看看控制开工时间的是哪个任务。',
'int a=3,b=5,duration=2;\n// 前驱可以并行，等待较晚者。\ncout<<max(a,b)+duration;','7','最后编号的任务一定是最后完成的吗？怎样兼顾独立任务？',
`int n; cin>>n; vector<long long> finish(n+1);
long long answer=0;
for(int i=0;i<n;++i){
    int id; long long duration; cin>>id>>duration;
    long long start=0;
    for(int p;cin>>p && p!=0;) start=max(start,finish[p]);
    finish[id]=start+duration; // 所有前驱均已在更早的行处理。
    answer=max(answer,finish[id]);
}
cout<<answer;`,
['任务 1、2 独立开工，finish 分别为 3、5；任务 3 最早时刻 5 开始，7 完成。','任务 4 等任务 3，finish[4]=7+4=11，也是所有完成时间的最大值。'],'O(n+m)，m 为依赖数。','O(n)。',['vector','algorithm']);

addPractice('LeetCode','1584','https://leetcode.com/problems/min-cost-to-connect-all-points/','连接所有点的最小费用','最小生成树',
'输入点数 n（1 至 1000）及 n 对整数坐标。任意两点均可连边，费用是横纵坐标差的绝对值之和。求把所有点连通的最低费用。',
['4\n0 0\n2 0\n2 3\n5 3|8','1\n-2 5|0','2\n-3 2\n1 -1|7','4\n0 0\n0 1\n1 0\n1 1|3'],
'完全图不必存下所有边。Prim 的 best[v] 是树内某点到 v 的最便宜单条边。每轮取 best 最小的树外点入树，再用它到其他点的曼哈顿距离更新 best。',
'已有接入费用为 8，新入树点到目标的边权为 3。改变边权，观察 best 如何更新。',
'int best=8, edge=3;\n// 只计跨越树边界的单条边，不累加到根的路程。\ncout<<min(best,edge);','3','这里的 best 与 Dijkstra 中的 dist 为什么不能用同一个更新公式？',
`int n; cin>>n; vector<long long> x(n),y(n),best(n,1LL<<60);
for(int i=0;i<n;++i) cin>>x[i]>>y[i];
vector<bool> inTree(n); best[0]=0; long long total=0;
for(int step=0;step<n;++step){
    int u=-1;
    for(int i=0;i<n;++i) if(!inTree[i] && (u<0 || best[i]<best[u])) u=i;
    inTree[u]=true; total+=best[u];
    for(int v=0;v<n;++v) if(!inTree[v]){
        long long edge=abs(x[u]-x[v])+abs(y[u]-y[v]);
        best[v]=min(best[v],edge); // 一个新树内点提供另一条接入边。
    }
}
cout<<total;`,
['从 (0,0) 起步，其余三点 best 为 [2,5,8]。选 (2,0) 后，总费为 2，另外两点降为 [3,6]。','选 (2,3) 花 3，再以费用 3 接入 (5,3)，总费 2+3+3=8。'],'O(n²)，每轮选点和更新各扫描一次。','O(n)，不存完全图边表。',['vector','algorithm','cstdlib']);
