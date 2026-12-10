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
