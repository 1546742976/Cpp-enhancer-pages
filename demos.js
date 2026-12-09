const demos = [
  {
    "guide": "先观察最大值更新前后的两个槽位。把 7 改成 4 时，重复值不会使原第一名退位。",
    "expected": "7 4",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int first = 4, second = 1, value = 7;\n    if (value > first) {\n        second = first;\n        first = value;\n    }\n    cout << first << \" \" << second;\n}\n",
    "reason": "设已经读完的前缀有两个不同值，两个槽位就足以表示它的前两名。新数介于两名之间时只替换第二名，比第二名还小时可以直接跳过；因此无需把所有数字排序。"
  },
  {
    "guide": "两个下标分别指向两段的第一个候选。改小 right[0]，观察哪一边消耗了一个元素，另一边的游标应保持原位。",
    "expected": "2 1 0",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> left{2, 8}, right{3, 5};\n    int i = 0, j = 0;\n    int next = left[i] <= right[j] ? left[i++] : right[j++];\n    cout << next << \" \" << i << \" \" << j;\n}\n",
    "reason": "每轮比较只需看两个序列的头部，因为后方没有更小的候选。某一边读完后，另一边的剩余部分本身已经有序，可以整段追加。"
  },
  {
    "guide": "写下标只在遇见非零值时前进。把 5 改成 0，再看有效前缀的长度和剩余的填零区间。",
    "expected": "5 2 0 0",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{0, 5, 0, 2};\n    int write = 0;\n    for (int x : a) if (x != 0) a[write++] = x;\n    while (write < int(a.size())) a[write++] = 0;\n    for (int x : a) cout << x << \" \";\n}\n",
    "reason": "写指针不会超过读指针，向前写入就不会覆盖未来还要检查的元素。这个性质同时保证原地操作安全、非零元素的相对顺序稳定。"
  },
  {
    "guide": "比较的是上次保留的值。把输入末尾的 4 改成 5，观察输出何时增加一个元素。",
    "expected": "2 4",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> kept;\n    for (int x : {2, 2, 4, 4}) {\n        if (kept.empty()  or  kept.back() != x) kept.push_back(x);\n    }\n    for (int x : kept) cout << x << \" \";\n}\n",
    "reason": "这里利用的是重复值相邻这个前提。换成无序输入后，只和上一个值比较会漏掉远处的重复项；做题时先确认输入是否有序。"
  },
  {
    "guide": "先打印整个前缀表，再用两端相减。把左下标从 1 改成 0，观察空前缀怎样处理从头开始的查询。",
    "expected": "0 4 2 9 5",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<long long> p{0};\n    for (int x : {4, -2, 7}) p.push_back(p.back() + x);\n    for (auto v : p) cout << v << \" \";\n    int left = 1, right = 2;\n    cout << p[right + 1] - p[left];\n}\n",
    "reason": "把 P 想成元素之间的边界：下标 l 左侧的边界是 P[l]，下标 r 右侧是 P[r+1]。预处理遍历一次，之后每次区间查询只需要两次数组读取。"
  },
  {
    "guide": "先把比较规则单独验证。把右端的 a 改成标点，观察过滤有效字符和折叠大小写是两个不同判断。",
    "expected": "1 1",
    "code": "#include <iostream>\n#include <cctype>\n\nusing namespace std;\n\nint main() {\n    unsigned char left = 'A', right = 'a';\n    cout << bool(isalnum(right)) << \" \";\n    cout << (tolower(left) == tolower(right));\n}\n",
    "reason": "左右比较之前要让两端都停在有效字符上；忽略标点后若两端相遇，就完成了所有比较。使用 cctype 函数处理 char 时先转为 unsigned char 可避免负值问题。"
  },
  {
    "guide": "每读一个字符只改变一个计数槽。把第二个词改成 baa，再换成 aaa，比较最后残留的三个计数。",
    "expected": "0 0 0",
    "code": "#include <iostream>\n#include <array>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    array<int, 26> count{};\n    for (char c : string(\"abc\")) ++count[c - 'a'];\n    for (char c : string(\"cab\")) --count[c - 'a'];\n    cout << count[0] << \" \" << count[1] << \" \" << count[2];\n}\n",
    "reason": "对小写英文字母，字符减去 'a' 就得到 0 到 25 的槽号。题目若允许其他字符，必须修改映射方式，否则数组下标可能越界。"
  },
  {
    "guide": "用第一个单词暂作前缀上界，每读一个新词就截掉不匹配的后缀。把 cat 改为 dog，观察长度怎样降到零。",
    "expected": "ca",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    string prefix = \"cart\";\n    for (string word : {\"car\", \"cat\"}) {\n        size_t i = 0;\n        while (i < prefix.size() && i < word.size() && prefix[i] == word[i]) ++i;\n        prefix.resize(i);\n    }\n    cout << prefix;\n}\n",
    "reason": "前缀长度只可能缩短。第一个单词给出起始上界；每读一个新单词更新一次上界，以前淘汰的字符不可能重新成为公共前缀。"
  },
  {
    "guide": "从固定窗口移出、移入各一个字符。将新进入的 e 改为 k，比较更新量如何从加一变成零。",
    "expected": "2",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    string vowels = \"aeiou\";\n    auto vowel = [&](char c) { return vowels.find(c) != string::npos; };\n    int count = 1; // 原窗口 ca\n    count -= vowel('c');\n    count += vowel('e');\n    cout << count;\n}\n",
    "reason": "先完整统计初始窗口，再复用它的结果。串长为 n 时共有 n−k+1 个完整窗口，只有移入和移出的字符会影响新答案。"
  },
  {
    "guide": "左边界记录已经排除的最早位置。旧位置落在窗口左边时，max 会阻止边界后退。把 old 改成 3 再运行。",
    "expected": "2",
    "code": "#include <iostream>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    int left = 2, old = 0;\n    left = max(left, old + 1);\n    cout << left;\n}\n",
    "reason": "记录每个字符最近一次出现的位置，就能直接跳过冲突位置，不必从窗口起点逐个删除。每个右端位置只处理一次。"
  },
  {
    "guide": "补数表存下标而不只存是否出现。把目标改成 11，观察第二个 5 是否还能与已见数字配对。",
    "expected": "0 1",
    "code": "#include <iostream>\n#include <map>\n\nusing namespace std;\n\nint main() {\n    map<int,int> seen{{5, 0}};\n    int target = 10, current = 5;\n    auto it = seen.find(target - current);\n    if (it != seen.end()) cout << it->second << \" \" << 1;\n    else cout << \"missing\";\n}\n",
    "reason": "将等式 a+b=target 改写成 b=target−a，把寻找两个下标变成一次已有记录查询。当前元素查完才加入表中，也允许两个不同位置上的相同数配对。"
  },
  {
    "guide": "先做频数表，再按输入顺序查询，避免把键顺序误当出现顺序。把末尾的 2 改成 7，观察首个唯一值如何变化。",
    "expected": "7",
    "code": "#include <iostream>\n#include <map>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> values{8, 7, 8, 2};\n    map<int,int> count;\n    for (int x : values) ++count[x];\n    for (int x : values) if (count[x] == 1) { cout << x; break; }\n}\n",
    "reason": "某个值第一次出现时，还无法断定它最终唯一，因为后面可能再次出现。等计数阶段结束后，按原顺序扫描才能同时满足唯一和最早两个要求。"
  },
  {
    "guide": "先用两个左括号建立嵌套层次，只检查下一个右括号应该匹配哪一层。把预期的 [ 改为 (，对比检查结果。",
    "expected": "1",
    "code": "#include <iostream>\n#include <stack>\n\nusing namespace std;\n\nint main() {\n    stack<char> pending;\n    pending.push('(');\n    pending.push('[');\n    cout << (!pending.empty() && pending.top() == '[');\n}\n",
    "reason": "遇到右括号时没有左括号可用，应立即判错。成功弹栈只证明当前右括号匹配，还要继续检查后续输入以及最终是否有未闭合的括号。"
  },
  {
    "guide": "栈里存下标才能算出间隔。把第三天温度降到 20，观察严格大于和大于等于会得到什么不同结果。",
    "expected": "1 2",
    "code": "#include <iostream>\n#include <stack>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> temp{20,20,23};\n    stack<int> waiting;\n    waiting.push(0); waiting.push(1);\n    while (!waiting.empty() && temp[2] > temp[waiting.top()]) {\n        cout << 2 - waiting.top() << \" \";\n        waiting.pop();\n    }\n}\n",
    "reason": "遇到较冷的一天，不能丢弃仍在等待的旧下标。只有未来首次出现更高温度时才能确定答案；每个下标只会入栈和出栈各一次。"
  },
  {
    "guide": "队首是最早请求。比较 < 和 <= 的差别，尤其注意恰好位于下界的时间戳。",
    "expected": "2",
    "code": "#include <iostream>\n#include <deque>\n\nusing namespace std;\n\nint main() {\n    deque<int> times{999,1000,4000};\n    int now = 4000;\n    while (!times.empty() && times.front() < now - 3000) times.pop_front();\n    cout << times.size();\n}\n",
    "reason": "由于请求按时间递增，过期项构成连续前缀。每个时间戳最多进队和出队各一次，多次请求的总处理量与请求数成正比。"
  },
  {
    "guide": "把排序规则写成两层判断；仅在分数相同时才读名字。修改 Bo 的分数，观察它由哪一层规则决定位置。",
    "expected": "Cy Ada Bo",
    "code": "#include <iostream>\n#include <algorithm>\n#include <vector>\n#include <string>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    vector<pair<string,int>> a{{\"Bo\",8},{\"Ada\",8},{\"Cy\",9}};\n    sort(a.begin(), a.end(), [](const auto& x, const auto& y) {\n        if (x.second != y.second) return x.second > y.second;\n        return x.first < y.first;\n    });\n    for (const auto& item : a) cout << item.first << \" \";\n}\n",
    "reason": "比较器必须在所有输入上保持一致的严格顺序。若同分时使用小于等于，同一条记录便会被判作应排在自身之前，破坏排序所依赖的条件。"
  },
  {
    "guide": "已合并区间的右端只能向右延伸。先试包含的小区间，再把新左端改为 6，观察何时需要另开一段。",
    "expected": "5",
    "code": "#include <iostream>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    int end = 5, nextLeft = 2, nextRight = 3;\n    if (nextLeft <= end) cout << max(end, nextRight);\n    else cout << \"separate\";\n}\n",
    "reason": "排序后，若下一个左端已经超过当前最远右端，后续所有区间也都无法连接当前段，此时才可以安全输出当前段并开启下一段。"
  },
  {
    "guide": "迭代器相减得到下标。把目标改为 8 时迭代器会等于 end，先检查这个条件再尝试读取值。",
    "expected": "1 3",
    "code": "#include <iostream>\n#include <algorithm>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{1,3,3,6};\n    auto it = lower_bound(a.begin(), a.end(), 2);\n    cout << it - a.begin() << \" \";\n    if (it != a.end()) cout << *it;\n}\n",
    "reason": "二分的目标是找到真假分界：目标左侧都小于 key，从候选位置开始都大于等于 key。即使没有相等项，这个分界仍然存在。"
  },
  {
    "guide": "两个边界相减就是匹配个数。改查不存在的 5，观察上下界怎样落在同一位置。",
    "expected": "1 3 2",
    "code": "#include <iostream>\n#include <algorithm>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{1,4,4,7};\n    int key = 4;\n    auto lo = lower_bound(a.begin(),a.end(),key);\n    auto hi = upper_bound(a.begin(),a.end(),key);\n    cout << lo-a.begin() << \" \" << hi-a.begin() << \" \" << hi-lo;\n}\n",
    "reason": "两个边界相等意味着匹配范围为空。只有非空时才能用右边界减一得到末次出现的下标，否则容易产生错误下标。"
  },
  {
    "guide": "先单独实现容量可行性检查。将 cap 从 4 改到 5，观察为何所需天数减少；二分时可重复调用这个检查。",
    "expected": "3",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int cap = 4, days = 1, load = 0;\n    for (int w : {2,3,4}) {\n        if (load+w > cap) { ++days; load=0; }\n        load += w;\n    }\n    cout << days;\n}\n",
    "reason": "搜索范围的下界是最重包裹，上界是全部重量之和。在固定容量下尽量装满当前天不会增加后续天数，因此可用它判断该容量是否可行。"
  },
  {
    "guide": "递归返回子树自己的高度，而不是从根到当前结点的距离。把 root.left 置空，比较有孩子和无孩子的高度。",
    "expected": "2",
    "code": "#include <iostream>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    struct Node { Node *left, *right; };\n    Node leaf{nullptr,nullptr}, root{&leaf,nullptr};\n    auto height = [](auto self, Node* p) -> int {\n        if (!p) return 0;\n        return 1 + max(self(self,p->left), self(self,p->right));\n    };\n    cout << height(height, &root);\n}\n",
    "reason": "递归调用的含义在每一层都相同：求以这个节点为根的子树高度。空指针对应高度 0，保证叶节点也能直接沿用同一公式。"
  },
  {
    "guide": "先冻结本层长度，再把孩子加入队尾。若循环条件每次读取更新后的队列长度，就可能把两层混在一起。",
    "expected": "1 2",
    "code": "#include <iostream>\n#include <queue>\n\nusing namespace std;\n\nint main() {\n    queue<int> q; q.push(1);\n    int layer = q.size();\n    for (int i=0; i<layer; ++i) {\n        cout << q.front() << \" \"; q.pop();\n        q.push(2); q.push(3);\n    }\n    cout << q.size();\n}\n",
    "reason": "入队孩子时保持从左到右的顺序，就能让下一层同样从左到右输出。不需要为每个节点额外保存层号，队列长度已经给出本层边界。"
  },
  {
    "guide": "剩余和为零还需检查是否为叶子。把 hasChild 设为 false，对比同一个数值出现在内部节点和叶子时的结果。",
    "expected": "0",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int remaining = 5, value = 5;\n    bool hasChild = true;\n    remaining -= value;\n    cout << (!hasChild && remaining == 0);\n}\n",
    "reason": "不要因为剩余目标为负就立即剪枝，题目允许时后面的负节点可能改变结果。遇到空孩子也不等于到达叶节点，叶子要求两个孩子都为空。"
  },
  {
    "guide": "先从一块陆地枚举四邻居，观察对角线不会出现在结果中。把右侧的水改为陆地，就多出一条可走边。",
    "expected": "1",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<string> grid{\"10\",\"11\"};\n    int dr[]{-1,1,0,0}, dc[]{0,0,-1,1}, count=0;\n    for (int i=0;i<4;++i) {\n        int r=dr[i], c=dc[i];\n        if (r>=0 && c>=0 && r<2 && c<2 && grid[r][c]=='1') ++count;\n    }\n    cout << count;\n}\n",
    "reason": "一次搜索会访问同一连通块内所有可达陆地。随后外层扫描跳过这些已访问位置，下一次启动搜索时才应把岛屿数加一。"
  },
  {
    "guide": "BFS 首次发现顶点时就写入距离。加入一条从起点直达终点的边，观察队列如何优先给出更短距离。",
    "expected": "2",
    "code": "#include <iostream>\n#include <vector>\n#include <queue>\n\nusing namespace std;\n\nint main() {\n    vector<vector<int>> edges{{1,2},{3},{3},{}};\n    vector<int> dist(4,-1); queue<int> q;\n    dist[0]=0; q.push(0);\n    while (!q.empty()) {\n        int u=q.front(); q.pop();\n        for (int v:edges[u]) if (dist[v]<0) {\n            dist[v]=dist[u]+1; q.push(v);\n        }\n    }\n    cout << dist[3];\n}\n",
    "reason": "距离数组的初值 −1 可以同时表示未访问和暂不可达。首次入队时就填写距离，避免多个邻居把同一格反复加入队列。"
  },
  {
    "guide": "只保留前两个状态即可滚动更新。先计算 next 再覆盖旧值，试把循环上界从 4 改到 5。",
    "expected": "2 3 5",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int prev=1, current=1;\n    for (int n=2; n<=4; ++n) {\n        int next=prev+current;\n        prev=current; current=next;\n        cout << current << \" \";\n    }\n}\n",
    "reason": "两类走法的最后一步长度不同，计数时不会重复。边界 n=0 的一种空走法让 n=2 的推导自然包含一次直接跨两阶的方案。"
  },
  {
    "guide": "从某格的两个合法前驱中选代价较小者，再加本格代价。把上方代价改小，比较最终选中的路径。",
    "expected": "9",
    "code": "#include <iostream>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    int fromTop=8, fromLeft=5, cell=4;\n    cout << min(fromTop,fromLeft)+cell;\n}\n",
    "reason": "固定到达某格的最后一步后，它之前的路径必须是到该前驱的最优路径，否则可用更便宜的前缀替换。边界上缺少的前驱不能按零代价处理。"
  },
  {
    "guide": "每个前缀要比较取或不取最后一个元素。把中间值 1 改为 10，看最优方案怎样从两端变成中间。",
    "expected": "4 4 8",
    "code": "#include <iostream>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    int twoBack=0, previous=0;\n    for (int value:{4,1,4}) {\n        int best=max(previous,twoBack+value);\n        twoBack=previous; previous=best;\n        cout << best << \" \";\n    }\n}\n",
    "reason": "状态记录前缀的最优值，而非一定选择前缀末尾的值。这样跳过当前元素时可以直接继承前一状态，并且不需要记住整组选中的下标。"
  },
  {
    "guide": "分别观察频数主键和字典序次键。多添加一个 red 后，原本同频的两个词就不再靠字典序决胜。",
    "expected": "blue red",
    "code": "#include <iostream>\n#include <map>\n#include <string>\n#include <vector>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    map<string,int> freq;\n    for (string word:{\"red\",\"blue\",\"blue\",\"red\"}) ++freq[word];\n    vector<string> words{\"red\",\"blue\"};\n    sort(words.begin(),words.end(),[&](const auto& a,const auto& b){\n        if (freq[a]!=freq[b]) return freq[a]>freq[b];\n        return a<b;\n    });\n    for (auto& word:words) cout << word << \" \";\n}\n",
    "reason": "字典序是同频时的明确裁决条件，因此即使统计表的遍历顺序变化，最终答案也应相同。取前 K 项之前必须先保证比较规则完整。"
  },
  {
    "guide": "缺口按词的份数计算。试把第二个 a 换成 b，观察多余的 b 为何不能填补另一个词的缺口。",
    "expected": "2 1 0",
    "code": "#include <iostream>\n#include <map>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    map<string,int> need{{\"a\",2},{\"b\",1}};\n    int missing=3;\n    for (string word:{\"a\",\"b\",\"a\"}) {\n        if (need[word]>0) --missing;\n        --need[word]; cout << missing << \" \";\n    }\n}\n",
    "reason": "窗口扩张时，只有仍欠缺的词才能减少总缺口。窗口收缩时，如果移走后某种词不足，窗口就失效，下一轮需要继续向右寻找。"
  },
  {
    "guide": "构造函数的初始化列表把实参写入成员。改动第二个点的坐标，验证第一个对象的状态独立。",
    "expected": "2 5 8 1",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    class Point {\n        double x, y;\n    public:\n        Point(double a,double b):x(a),y(b) {}\n        void print() const { cout << x << \" \" << y << \" \"; }\n    };\n    Point first(2,5), second(8,1);\n    first.print(); second.print();\n}\n",
    "reason": "封装把初始化和读取放在同一个类型内。打印成员函数标为 const，表示读取坐标不会修改点，也允许通过常量对象调用。"
  },
  {
    "guide": "让对象在嵌套花括号中离开作用域，观察析构发生的时刻。静态计数器由所有实例共享，不能放在每个实例自己的计数槽中。",
    "expected": "1 2 1",
    "code": "#include <iostream>\n\nusing namespace std;\n\nstruct Point {\n    inline static int live=0;\n    Point(){ ++live; }\n    ~Point(){ --live; }\n};\n\nint main() {\n    Point a; cout << Point::live << \" \";\n    { Point b; cout << Point::live << \" \"; }\n    cout << Point::live;\n}\n",
    "reason": "若允许复制构造，创建副本也要增加存活数；给已经存在的对象赋值则不产生新实例。先数清对象寿命区间，再决定在哪些特殊成员函数里更新计数。"
  },
  {
    "guide": "比较实参带不带小数点时的输出。这里两个函数实现打印不同标签，使重载决议在运行结果中可见。",
    "expected": "int double",
    "code": "#include <iostream>\n\nusing namespace std;\n\nvoid show(int){ cout << \"int \"; }\nvoid show(double){ cout << \"double \"; }\n\nint main() {\n    show(2);\n    show(2.0);\n}\n",
    "reason": "重载决议发生在编译时。即便输入文本看起来相同，读入 int 变量后传入与读入 double 变量后传入，也可能执行不同的函数体。"
  },
  {
    "guide": "用带日志的构造和赋值观察调用顺序。把 b=a 这一行删掉，比较事件数量，理解初始化和赋值的时间点。",
    "expected": "new copy assign",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    struct Item {\n        Item(){ cout << \"new \"; }\n        Item(const Item&){ cout << \"copy \"; }\n        Item& operator=(const Item&){ cout << \"assign \"; return *this; }\n    };\n    Item a; Item b=a; b=a;\n}\n",
    "reason": "注意带等号的声明和独立赋值语句。前者正在建立对象，后者的左侧对象早已存在；判断调用哪个成员函数要看对象寿命是否已经开始。"
  },
  {
    "guide": "让运算符返回新对象，再打印原对象和结果。这样能看到加法产生了值，同时原操作数仍保持自己的坐标。",
    "expected": "2 2 3",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    struct Point {\n        int x,y;\n        Point operator+(Point rhs) const { return {x+rhs.x,y+rhs.y}; }\n    };\n    Point a{2,-1}, b{0,4};\n    Point sum=a+b;\n    cout << a.x << \" \" << sum.x << \" \" << sum.y;\n}\n",
    "reason": "用 const 修饰加法成员函数表达只读承诺。流输出则应写入传入的流，这样同一个点既可以写到终端，也可以写到字符串流。"
  },
  {
    "guide": "通过基类引用调用同一接口。改动派生类的尺寸，检查变化是否反映在虚调用的返回值上。",
    "expected": "6",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    struct Shape { virtual int area() const=0; };\n    struct Box:Shape { int w=2,h=3; int area() const override { return w*h; } };\n    Box box;\n    Shape& shape=box;\n    cout << shape.area();\n}\n",
    "reason": "基类定义可调用的接口，派生类定义具体行为。通过指针或引用保留实际对象类型；按基类值复制则可能丢失派生部分。"
  },
  {
    "guide": "同一个模板会为不同类型生成不同实例。把第一个调用改成 maximum(4,7.0)，运行一次观察编译器如何报告推导冲突。",
    "expected": "7 2.5",
    "code": "#include <iostream>\n\nusing namespace std;\n\ntemplate<class T>\nT maximum(T a,T b){ return a<b ? b : a; }\n\nint main() {\n    cout << maximum(4,7) << \" \" << maximum(1.5,2.5);\n}\n",
    "reason": "模板推导分别查看实参，对于同一个 T 得出的结论必须一致。混合整数与浮点数时可显式统一类型，但应先决定希望保留的数值精度。"
  },
  {
    "guide": "创建闭包的时刻决定快照内容，调用时刻决定通过指针读到的值。试把更新语句移到两个闭包创建之前。",
    "expected": "6 3",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    struct Counter {\n        int value=3;\n        void compare(){\n            auto live=[this]{ return value; };\n            auto snapshot=[*this]{ return value; };\n            value=6; cout << live() << \" \" << snapshot();\n        }\n    };\n    Counter c; c.compare();\n}\n",
    "reason": "指针捕获取得最新状态也带来寿命约束：调用时原对象必须存在。对象快照拥有独立副本，修改原对象不会反向改变这个副本。"
  },
  {
    "guide": "比较器每次回答两个值的先后关系。把 > 改成 <，观察整个结果翻转，而重复元素仍然保留。",
    "expected": "5 5 2",
    "code": "#include <iostream>\n#include <vector>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{5,2,5};\n    sort(a.begin(),a.end(),[](int x,int y){return x>y;});\n    for (int x:a) cout << x << \" \";\n}\n",
    "reason": "比较器描述的是顺序关系，不负责移动元素。把规则交给 sort 后由算法重新排列整个范围；打印第二轮排序前应确认使用的是期望的方向。"
  },
  {
    "guide": "看调用前后的外部变量。把形参中的两个引用符号去掉，局部交换照常执行，但调用者会看到不同结果。",
    "expected": "9 1",
    "code": "#include <iostream>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    auto exchange=[](int& a,int& b){ swap(a,b); };\n    int x=1,y=9;\n    exchange(x,y);\n    cout << x << \" \" << y;\n}\n",
    "reason": "引用参数在调用时绑定到已有对象。修改参数就是写入调用者的存储，因此不能仅通过观察函数内部的局部输出来判断交换是否生效。"
  },
  {
    "guide": "移动前后分别检查源和目标。试在移动后仅检查指针是否为空，避免解引用空的智能指针。",
    "expected": "1 7",
    "code": "#include <iostream>\n#include <memory>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    auto makeValue=[](int v){ return make_unique<int>(v); };\n    auto p=makeValue(7);\n    auto q=move(p);\n    cout << (p==nullptr) << \" \" << *q;\n}\n",
    "reason": "用 make_unique 创建对象可把内存分配和所有权建立写在一起。工厂返回智能指针后，清理责任随返回值移动，调用端无需手工 delete。"
  },
  {
    "guide": "复制时源和目标都拥有对象。把 b=a 改成 b=move(a)，比较两边计数，同时观察被管理对象仍然存在。",
    "expected": "2 2",
    "code": "#include <iostream>\n#include <memory>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    auto a=make_shared<int>(7);\n    shared_ptr<int> b=a;\n    cout << a.use_count() << \" \" << b.use_count();\n}\n",
    "reason": "强计数统计的是共享同一个控制块的拥有者数量。指针变量离开作用域通常只减少一个份额，只有最后一个份额释放时对象才析构。"
  },
  {
    "guide": "先观察弱引用不增加强计数，再释放唯一强所有者。expired 能在不解引用对象的情况下告诉你它是否仍存活。",
    "expected": "1 1",
    "code": "#include <iostream>\n#include <memory>\n\nusing namespace std;\n\nint main() {\n    auto owner=make_shared<int>(8);\n    weak_ptr<int> watch=owner;\n    cout << owner.use_count() << \" \";\n    owner.reset();\n    cout << watch.expired();\n}\n",
    "reason": "观察者若要实际使用对象，应调用 lock 获取一个临时强指针，并检查获取是否成功。仅检查早先的状态无法延长对象寿命。"
  },
  {
    "guide": "reserve 预留空间但不改变元素数。插入后对比前后容量，试把插入量增加到超过预留量，避免假设固定的扩容倍数。",
    "expected": "0 1 1",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> a; a.reserve(4);\n    auto oldCapacity=a.capacity();\n    cout << a.size() << \" \";\n    a.push_back(7);\n    cout << a.size() << \" \" << (a.capacity()==oldCapacity);\n}\n",
    "reason": "触发重新分配时，指向旧缓冲区元素的指针和迭代器会失效。增长后的具体容量属于实现策略，所以练习根据插入前的状态推断是否必须扩容。"
  },
  {
    "guide": "对三个容器依次输入相同数据，再读它们各自的首选元素。试调整输入顺序，比较哪些结果由顺序决定。",
    "expected": "4 3 4",
    "code": "#include <iostream>\n#include <queue>\n#include <stack>\n\nusing namespace std;\n\nint main() {\n    queue<int> fifo; stack<int> lifo; priority_queue<int> heap;\n    for (int x:{4,1,3}) { fifo.push(x); lifo.push(x); heap.push(x); }\n    cout << fifo.front() << \" \" << lifo.top() << \" \" << heap.top();\n}\n",
    "reason": "堆保证堆顶最优，却不保证内部存储从头到尾已排序。想读取整个优先次序，需要反复取出堆顶，每次移除后堆会调整。"
  },
  {
    "guide": "每个右括号先检查栈是否为空。把字符串改成 (()，观察扫描中没有下溢却仍未配对的情况。",
    "expected": "1",
    "code": "#include <iostream>\n#include <string>\n#include <stack>\n\nusing namespace std;\n\nint main() {\n    stack<char> open; bool valid=true;\n    for (char c:string(\"(())\")) {\n        if (c=='(') open.push(c);\n        else if (open.empty()) { valid=false; break; }\n        else open.pop();\n    }\n    cout << (valid && open.empty());\n}\n",
    "reason": "只有一种括号时，用一个计数器也能表示当前嵌套深度。理解栈版本后再比较两者：加入第二种括号时，光有深度就无法判断类型。"
  },
  {
    "guide": "按键累加计数，再按 map 自身顺序遍历。试把 pear 放在输入最前和最后，比较输出顺序是否改变。",
    "expected": "apple 1 pear 2",
    "code": "#include <iostream>\n#include <map>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    map<string,int> count;\n    for (string word:{\"pear\",\"apple\",\"pear\"}) ++count[word];\n    for (const auto& entry:count) cout << entry.first << \" \" << entry.second << \" \";\n}\n",
    "reason": "map 的键比较规则决定输出顺序，值保存累计次数。一次访问和更新通常需要对数时间，空间取决于不同单词的数量。"
  },
  {
    "guide": "删除元素时，把返回值赋回迭代器。试在序列末尾连续放两个偶数，检查返回 end 时循环是否安全结束。",
    "expected": "7",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{2,4,7};\n    for (auto it=a.begin(); it!=a.end();) {\n        if (*it%2==0) it=a.erase(it);\n        else ++it;\n    }\n    for (int x:a) cout << x << \" \";\n}\n",
    "reason": "删除导致后续元素向前补位。保留元素时才递增迭代器；大量删除时还可以先用 remove_if 把保留项向前集中，再统一擦除尾部。"
  },
  {
    "guide": "一次只核对产生日志的那条序列，并推进它的游标。交换前两个来自同一线程的事件，输出会揭示顺序违规。",
    "expected": "1",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int nextA=1,nextB=3; bool ok=true;\n    for (int x:{3,1,4,2}) {\n        int& next=x<=2 ? nextA : nextB;\n        if (x!=next) ok=false;\n        ++next;\n    }\n    cout << ok;\n}\n",
    "reason": "核验时要同时关注每条序列的内部顺序和所有事件是否齐全。这是观察日志能证明的性质；一次合法交错无法证明所有调度都安全。"
  },
  {
    "guide": "模拟两次读改写，显式保存各自读到的旧值。再把第二次读取移到第一次写入之后，比较为何交错会造成更新丢失。",
    "expected": "1",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int count=0;\n    int readA=count, readB=count;\n    count=readA+1;\n    count=readB+1;\n    cout << count;\n}\n",
    "reason": "自增可以拆成读取、计算、写回。互斥锁保护整个操作，原子自增提供不可分割的更新；只把最后打印放进锁里不能保护前面的累加。"
  },
  {
    "guide": "分别计算新读者和新写者能否进入。把 readers 改成零，再设置 writer=true，观察锁状态如何限制两类请求。",
    "expected": "1 0",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int readers=2; bool writer=false;\n    bool canRead=!writer;\n    bool canWrite=!writer && readers==0;\n    cout << canRead << \" \" << canWrite;\n}\n",
    "reason": "状态模型只回答此刻的持有者是否相容。真实锁还可能考虑排队与公平性，因此即使相容，也不能据此承诺新请求一定先于等待者获得锁。"
  },
  {
    "guide": "排序把相同编号放在一起，也让位置与期望编号一一对应。把最后的 0 改成 1，长度不变但核验将失败。",
    "expected": "1",
    "code": "#include <iostream>\n#include <algorithm>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> ids{2,1,0};\n    sort(ids.begin(),ids.end());\n    bool ok=true;\n    for (int i=0;i<3;++i) if (ids[i]!=i) ok=false;\n    cout << ok;\n}\n",
    "reason": "相同的数量和总和都不足以证明每个编号恰好一次。排序后逐位检查，或者统计出现次数，才能直接验证完整的覆盖条件。"
  },
  {
    "guide": "把唤醒时刻与实际就绪状态分开记录。把最后的时刻从 7 改成 8，验证截止时刻的包含关系。",
    "expected": "7",
    "code": "#include <iostream>\n#include <vector>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    int deadline=7, readyAt=-1;\n    vector<pair<int,bool>> events{{3,false},{7,true}};\n    for (auto e:events) {\n        if (e.first<=deadline && e.second) { readyAt=e.first; break; }\n    }\n    cout << readyAt;\n}\n",
    "reason": "同一条时间轴上要区分通知、谓词更新和截止时刻。即使收到通知，谓词仍可能是假；超时判断应围绕同一个截止条件进行。"
  },
  {
    "guide": "用任务编号接收已完成的判断，保留提交顺序。提高阈值，比较恰好等于旧阈值的任务怎样改变。",
    "expected": "1 0",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    double threshold=0.5;\n    vector<int> results(2);\n    results[1]=(0.4>=threshold); // 任务 1 先完成\n    results[0]=(0.5>=threshold);\n    for (int r:results) cout << r << \" \";\n}\n",
    "reason": "先定义一个任务负责哪一条数据，再定义如何收集结果。教学示例用确定的完成记录演示关联关系，真实异步计算中仍需通过 future 等待和读取结果。"
  },
  {
    "guide": "编号负责定位，结果数组负责重新排序。试增加参数的绝对值到 100000，乘法开始前就需要使用宽整数。",
    "expected": "4 16",
    "code": "#include <iostream>\n#include <vector>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    vector<long long> results(2);\n    for (auto job:vector<pair<int,int>>{{1,4},{0,-2}}) {\n        results[job.first]=1LL*job.second*job.second;\n    }\n    for (auto x:results) cout << x << \" \";\n}\n",
    "reason": "按完成次序直接逐个打印会把任务结果重新排列。把编号与结果绑定，就能在收集完后按编号输出，或者按提交次序逐个取回。"
  },
  {
    "guide": "把两人的领取记录写进同一张次数表。修改第二份记录的最后一项，观察某个计数由二变一的同时是否补回了缺失编号。",
    "expected": "1 1 2 0",
    "code": "#include <iostream>\n#include <array>\n\nusing namespace std;\n\nint main() {\n    array<int,4> count{};\n    for (int id:{0,2}) ++count[id];\n    for (int id:{1,2}) ++count[id];\n    for (int hits:count) cout << hits << \" \";\n}\n",
    "reason": "计数表的每一项都必须等于一：零表示丢失，大于一表示重复。访问计数表之前还应检查编号范围，防止异常日志造成越界。"
  },
  {
    "guide": "用析构函数打印寿命结束事件。对已空指针再 reset 一次不会重复销毁，第二次调用后仍可安全查询指针状态。",
    "expected": "destroy 1",
    "code": "#include <iostream>\n#include <memory>\n\nusing namespace std;\n\nint main() {\n    struct Item { ~Item(){ cout << \"destroy \"; } };\n    auto p=make_unique<Item>();\n    p.reset(); p.reset();\n    cout << (p==nullptr);\n}\n",
    "reason": "动态对象的寿命与保存智能指针的变量寿命不同。即使指针变量本身仍在作用域中，reset 之后它也可能已经没有可访问的对象。"
  },
  {
    "guide": "派生类成员函数能读取继承来的 protected 数据，外部通过 public 接口访问。把 protected 改成 private 再运行，定位访问检查发生的位置。",
    "expected": "4",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    struct Base { protected: int value=4; };\n    struct Child:Base { int read() const { return value; } };\n    Child child; cout << child.read();\n}\n",
    "reason": "访问控制在编译期间检查，所以非法访问不会产生一个运行时错误码。通过修改限定符制造一次受控编译错误，有助于读懂编译器指向的成员访问位置。"
  },
  {
    "guide": "先看两次声明如何指向同一个定义，再把第二个声明的返回类型改成 double，观察编译错误出现在哪个声明上。",
    "expected": "3",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint f(int);\nint f(int x){ return x+1; }\n\nint main() {\n    cout << f(2);\n}\n",
    "reason": "调用表达式的实参列表用于选择重载，只改返回类型会让同一个调用面对冲突声明。若希望支持两类输入，可改变参数类型并为两种情况分别定义行为。"
  },
  {
    "guide": "mutable 允许给值捕获的副本赋值。分别打印闭包的返回值和外部变量，再把捕获方式改为引用比较。",
    "expected": "7 5",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int x=5;\n    auto add=[x]() mutable { return x+=2; };\n    cout << add() << \" \" << x;\n}\n",
    "reason": "闭包创建时会复制值捕获的成员；多次调用同一个 mutable 闭包会继续修改那份副本。若每次重新创建闭包，副本的起点也随之重新确定。"
  },
  {
    "guide": "用引用重载观察表达式类别。具名的右值引用变量出现在表达式中是左值，给它套上 move 后会选择另一条重载。",
    "expected": "L R",
    "code": "#include <iostream>\n#include <utility>\n\nusing namespace std;\n\nvoid inspect(int&){ cout << \"L \"; }\nvoid inspect(int&&){ cout << \"R \"; }\n\nint main() {\n    int&& r=3;\n    inspect(r); inspect(move(r));\n}\n",
    "reason": "区分声明类型与表达式类别有助于理解重载。右值引用变量虽然绑定了临时值，但通过名字再次使用时，程序仍能定位这个具体对象。"
  },
  {
    "guide": "分两行测试转换和移动构造。先检查只做转换后的 p，再观察新所有者构造完成后 p 是否还持有对象。",
    "expected": "1 0",
    "code": "#include <iostream>\n#include <utility>\n#include <memory>\n\nusing namespace std;\n\nint main() {\n    auto p=make_unique<int>(3);\n    (void)move(p); cout << bool(p) << \" \";\n    auto q=move(p); cout << bool(p);\n}\n",
    "reason": "移动是否改变源对象，要看随后执行的操作。unique_ptr 的移动后状态明确为空；不要把这个结论推广为所有类型移动后都必须清空。"
  },
  {
    "guide": "把共享指针复制给 b，然后分别检查计数和对象地址。试把赋值改为移动，并在读取源指针前检查空状态。",
    "expected": "2 1",
    "code": "#include <iostream>\n#include <memory>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    auto a=make_shared<int>(3);\n    auto b=a;\n    cout << b.use_count() << \" \" << (a.get()==b.get());\n}\n",
    "reason": "共享所有权和独占所有权都支持移动，但复制语义不同。比较对象地址可以判断两个非空指针是否指向同一对象，计数则说明所有权份额。"
  },
  {
    "guide": "建立一强一弱的双向关系，用额外弱观察者检查两个对象何时释放。临时 lock 会增加强计数，用完应让它离开作用域。",
    "expected": "1",
    "code": "#include <iostream>\n#include <memory>\n\nusing namespace std;\n\nint main() {\n    struct Node { shared_ptr<Node> next; weak_ptr<Node> back; };\n    weak_ptr<Node> watch;\n    { auto a=make_shared<Node>(), b=make_shared<Node>();\n      a->next=b; b->back=a; watch=b; }\n    cout << watch.expired();\n}\n",
    "reason": "判断泄漏时只沿强边分析保活关系。弱边可保留导航能力而不参与强计数，因此很适合表示子节点返回父节点的观察关系。"
  },
  {
    "guide": "两种查询都能接收同一个键，但只有下标操作会改变空表。把查询重复一次，观察已有键不会继续增加大小。",
    "expected": "0 1",
    "code": "#include <iostream>\n#include <map>\n\nusing namespace std;\n\nint main() {\n    map<int,int> counts;\n    (void)counts.find(7); cout << counts.size() << \" \";\n    (void)counts[7]; cout << counts.size();\n}\n",
    "reason": "操作是否修改容器是理解题目的关键。读取队首不移除元素，map 的下标即使出现在读取表达式中，也可能因为键缺失而插入新记录。"
  },
  {
    "guide": "沿着已移除顶点的边减少邻居入度，降到零的邻居才能入队。再添加 2→0 并调高 0 的入度，观察是否还能移除全部顶点。",
    "expected": "3",
    "code": "#include <iostream>\n#include <queue>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<vector<int>> edges{{1},{2},{}};\n    vector<int> degree{0,1,1}; queue<int> ready;\n    for (int i=0;i<3;++i) if (!degree[i]) ready.push(i);\n    int removed=0;\n    while (!ready.empty()) {\n        int u=ready.front(); ready.pop(); ++removed;\n        for (int v:edges[u]) if (--degree[v]==0) ready.push(v);\n    }\n    cout << removed;\n}\n",
    "reason": "有向环表示不存在满足所有约束的统一顺序。它指出潜在的锁顺序冲突，并不代表某次具体运行已经发生死锁。"
  },
  {
    "guide": "严格阈值把相等的项留在高低两组之外。把比较运算改成包含等号，观察总数为何会变化。",
    "expected": "1 1",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int high=0,low=0;\n    for (double score:{0.4,0.5,0.8}) {\n        high+=score>0.5; low+=score<0.5;\n    }\n    cout << high << \" \" << low;\n}\n",
    "reason": "排序和计数可以分别验证：先检查同分项的编号顺序，再对原始数值逐个做严格比较。因排序不改变值的集合，两种遍历次序应得到相同计数。"
  },
  {
    "guide": "显式写出模板实参后，传入的整数可以转成 double。把 <double> 去掉，再观察两个实参是否能对 T 达成一致。",
    "expected": "3",
    "code": "#include <iostream>\n\nusing namespace std;\n\ntemplate<class T>\nT larger(T a,T b){ return a<b ? b : a; }\n\nint main() {\n    cout << larger<double>(3,2.5);\n}\n",
    "reason": "显式类型参数也决定返回类型，选择过窄的类型可能丢失信息。将整数与小数一起比较时，先观察二者转换后的值再理解比较结果。"
  },
  {
    "guide": "先用两个端点判断区间包含，再单独检查同步。依次延长访问结束时刻和关闭同步条件，比较两个失败原因。",
    "expected": "1 0",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int birth=1, end=8, startUse=3, endUse=8;\n    bool covered=birth<=startUse && endUse<=end;\n    bool synchronized=false;\n    cout << covered << \" \" << (covered && synchronized);\n}\n",
    "reason": "覆盖寿命区间只能说明对象仍存在，不能排除数据竞争。即便时间区间完全合法，多个线程对同一数据的冲突访问仍需要正确同步。"
  }
];
