const solutions = [
  {
    "method": "维护两个可为空的排名槽。先处理超过第一名的情况，再处理严格小于第一名但能进入第二名的数；读完后根据第二个槽是否有值决定输出。",
    "code": "#include <iostream>\n#include <string>\n#include <optional>\n\nusing namespace std;\n\nint main() {\n    optional<long long> best, second;\n    for (long long x; cin >> x;) {\n        if (!best || x > *best) {\n            second = best;\n            best = x;\n        } else if (x < *best && (!second || x > *second)) second = x;\n    }\n    if (second) cout << *second;\n    else cout << \"NONE\";\n}\n"
  },
  {
    "method": "分别用 getline 读取两行，再分别解析成数组，这样空行也能表示空序列。标准库 merge 比较两个有序输入的当前首项，将较小者写到输出流，最后追加剩余部分。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <iterator>\n#include <sstream>\n\nusing namespace std;\n\nint main() {\n    string line;\n    vector<vector<int>> rows(2);\n    for (auto& row : rows) {\n        getline(cin, line);\n        istringstream input(line);\n        for (int x; input >> x;) row.push_back(x);\n    }\n    merge(rows[0].begin(), rows[0].end(), rows[1].begin(), rows[1].end(), ostream_iterator<int>(cout,\" \"));\n}\n"
  },
  {
    "method": "读指针按原序遍历，遇到非零值就写到 next 并推进写指针。扫描完成后把 [next,end) 填零，输出整个数组。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <iterator>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{istream_iterator<int>(cin), {}};\n    size_t next = 0;\n    for (int x : a) if (x != 0) a[next++] = x;\n    fill(a.begin()+next, a.end(), 0);\n    for (int x : a) cout << x << ' ';\n}\n"
  },
  {
    "method": "记录上一个读到的值。第一个值或与上一项不同的值才输出，利用有序性一次扫描完成去重。",
    "code": "#include <iostream>\n#include <string>\n#include <optional>\n\nusing namespace std;\n\nint main() {\n    optional<int> previous;\n    for (int x; cin >> x;) {\n        if (!previous || x != *previous) cout << x << ' ';\n        previous = x;\n    }\n}\n"
  },
  {
    "method": "只将第一行解析进前缀和表，并在开头放零。其余输入每次读一对闭区间端点，输出 prefix[r+1] 减去 prefix[l]，累计和使用 long long。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <sstream>\n\nusing namespace std;\n\nint main() {\n    string line;\n    getline(cin, line);\n    istringstream numbers(line);\n    vector<long long> prefix{0};\n    for (long long x; numbers >> x;) prefix.push_back(prefix.back()+x);\n    for (int l,r; cin >> l >> r;) cout << prefix[r+1]-prefix[l] << ' ';\n}\n"
  },
  {
    "method": "先过滤出字母数字并转为小写，再用正向迭代器与反向迭代器比较。过滤后长度为零也会比较成功；这种写法用额外字符串换取较简单的边界处理。",
    "code": "#include <iostream>\n#include <string>\n#include <algorithm>\n#include <cctype>\n\nusing namespace std;\n\nint main() {\n    string line, letters;\n    getline(cin, line);\n    for (unsigned char c : line) if (isalnum(c)) letters += char(tolower(c));\n    cout << (equal(letters.begin(),letters.end(),letters.rbegin()) ? \"YES\" : \"NO\");\n}\n"
  },
  {
    "method": "对第一行的字母加一，对第二行的字母减一。逐个检查 26 个槽，全部为零时才输出 YES。",
    "code": "#include <iostream>\n#include <string>\n#include <algorithm>\n#include <array>\n\nusing namespace std;\n\nint main() {\n    string a,b;\n    getline(cin,a); getline(cin,b);\n    array<int,26> count{};\n    for (char c : a) ++count[c-'a'];\n    for (char c : b) --count[c-'a'];\n    cout << (all_of(count.begin(),count.end(),[](int n){return n==0;}) ? \"YES\" : \"NO\");\n}\n"
  },
  {
    "method": "以首词作为候选前缀。与每一个后续单词从首字符开始比较，把候选截短到首个不同位置；最后为空则输出 NONE。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    string prefix, word;\n    cin >> prefix;\n    while (cin >> word) {\n        size_t i=0;\n        while (i<prefix.size() && i<word.size() && prefix[i]==word[i]) ++i;\n        prefix.resize(i);\n    }\n    cout << (prefix.empty() ? \"NONE\" : prefix);\n}\n"
  },
  {
    "method": "加入右端字符的元音贡献，若窗口超过 k 再减去离开字符的贡献。从第一次形成完整窗口开始才更新最大值。",
    "code": "#include <iostream>\n#include <string>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    string word; int k;\n    cin >> word >> k;\n    auto vowel=[](char c){return string(\"aeiou\").find(c)!=string::npos;};\n    int count=0, best=0;\n    for (int i=0; i<int(word.size()); ++i) {\n        count += vowel(word[i]);\n        if (i>=k) count -= vowel(word[i-k]);\n        if (i+1>=k) best=max(best,count);\n    }\n    cout << best;\n}\n"
  },
  {
    "method": "用 last 保存每个字节的最近下标并初始化为 −1。每次令左端取原左端与 last[c]+1 的较大者，再用右端减左端加一更新最佳长度。",
    "code": "#include <iostream>\n#include <string>\n#include <algorithm>\n#include <array>\n\nusing namespace std;\n\nint main() {\n    string word; getline(cin,word);\n    array<int,256> last; last.fill(-1);\n    int left=0,best=0;\n    for (int i=0; i<int(word.size()); ++i) {\n        unsigned char c=word[i];\n        left=max(left,last[c]+1);\n        best=max(best,i-left+1);\n        last[c]=i;\n    }\n    cout << best;\n}\n"
  },
  {
    "method": "表中只保存已读数字的下标。对当前数查找目标减当前值，找到就输出表中下标和当前下标，否则再登记当前数；扫描完仍无解时输出 NONE。",
    "code": "#include <iostream>\n#include <string>\n#include <map>\n\nusing namespace std;\n\nint main() {\n    long long target,x; cin >> target;\n    map<long long,int> seen;\n    for (int i=0; cin >> x; ++i) {\n        auto match=seen.find(target-x);\n        if (match!=seen.end()) { cout << match->second << ' ' << i; return 0; }\n        seen[x]=i;\n    }\n    cout << \"NONE\";\n}\n"
  },
  {
    "method": "先保存原序列并建立频数表，再沿原序列找第一个出现一次的值。第二遍仍未命中才输出 NONE。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <map>\n#include <iterator>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{istream_iterator<int>(cin), {}};\n    map<int,int> hits;\n    for (int x:a) ++hits[x];\n    for (int x:a) if (hits[x]==1) { cout << x; return 0; }\n    cout << \"NONE\";\n}\n"
  },
  {
    "method": "用映射把每种右括号对应到所需的左括号。读到右括号时先排除空栈与类型不符，成功才弹出；最终只接受空栈。",
    "code": "#include <iostream>\n#include <string>\n#include <map>\n#include <stack>\n\nusing namespace std;\n\nint main() {\n    string text; getline(cin,text);\n    stack<char> pending;\n    map<char,char> close{{')','('},{']','['},{'}','{'}};\n    for (char c:text) {\n        if (!close.count(c)) pending.push(c);\n        else {\n            if (pending.empty() || pending.top()!=close[c]) { cout<<\"NO\"; return 0; }\n            pending.pop();\n        }\n    }\n    cout << (pending.empty() ? \"YES\" : \"NO\");\n}\n"
  },
  {
    "method": "栈记录尚未找到更暖日的下标。当前温度更高时连续弹出，并给对应日期写入下标差；保留默认零表示没有更暖日。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <iterator>\n#include <stack>\n\nusing namespace std;\n\nint main() {\n    vector<int> temp{istream_iterator<int>(cin), {}};\n    vector<int> wait(temp.size());\n    stack<int> pending;\n    for (int i=0; i<int(temp.size()); ++i) {\n        while (!pending.empty() && temp[i]>temp[pending.top()]) {\n            wait[pending.top()]=i-pending.top();\n            pending.pop();\n        }\n        pending.push(i);\n    }\n    for (int days:wait) cout << days << ' ';\n}\n"
  },
  {
    "method": "每次把新时刻加入队尾，从队首清除严格早于 t−3000 的请求。清除结束时队列长度正好是当前闭区间内的请求数。",
    "code": "#include <iostream>\n#include <string>\n#include <queue>\n\nusing namespace std;\n\nint main() {\n    queue<long long> recent;\n    for (long long t; cin >> t;) {\n        recent.push(t);\n        while (recent.front()<t-3000) recent.pop();\n        cout << recent.size() << ' ';\n    }\n}\n"
  },
  {
    "method": "把姓名和分数绑在同一条记录里。比较函数优先按分数降序，同分才按姓名升序；排序后逐条输出姓名。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    vector<pair<string,int>> rows;\n    string name; int score;\n    while (cin >> name >> score) rows.emplace_back(name,score);\n    sort(rows.begin(),rows.end(),[](const auto& a,const auto& b){\n        if (a.second!=b.second) return a.second>b.second;\n        return a.first<b.first;\n    });\n    for (const auto& row:rows) cout << row.first << ' ';\n}\n"
  },
  {
    "method": "按起点排序后维护已合并结果。若起点超过末段右端就追加新区间，否则把末段右端更新为两个右端的最大值。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    vector<pair<int,int>> ranges, result;\n    for (int l,r;cin >> l >> r;) ranges.emplace_back(l,r);\n    sort(ranges.begin(),ranges.end());\n    for (auto p:ranges) {\n        if (result.empty() || result.back().second<p.first) result.push_back(p);\n        else result.back().second=max(result.back().second,p.second);\n    }\n    for (auto p:result) cout << p.first << ' ' << p.second << ' ';\n}\n"
  },
  {
    "method": "lower_bound 返回第一个不小于目标的位置。确认位置有效且值相等时输出与 begin 的距离，其余情况输出 −1。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <iterator>\n\nusing namespace std;\n\nint main() {\n    int key; cin >> key;\n    vector<int> a{istream_iterator<int>(cin), {}};\n    auto it=lower_bound(a.begin(),a.end(),key);\n    if (it!=a.end() && *it==key) cout << it-a.begin();\n    else cout << -1;\n}\n"
  },
  {
    "method": "equal_range 一次得到匹配段的两个边界。空区间输出两个 −1；非空则把半开右端减一转成题面要求的末次下标。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <iterator>\n\nusing namespace std;\n\nint main() {\n    int key; cin >> key;\n    vector<int> a{istream_iterator<int>(cin), {}};\n    auto range=equal_range(a.begin(),a.end(),key);\n    if (range.first==range.second) cout << \"-1 -1\";\n    else cout << range.first-a.begin() << ' ' << range.second-a.begin()-1;\n}\n"
  },
  {
    "method": "从最大单件重量到总重量二分容量。每次按顺序贪心累加，当天放不下才开启新一天；所需天数满足限制时向更小容量搜索。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <iterator>\n#include <numeric>\n\nusing namespace std;\n\nint main() {\n    int days; cin >> days;\n    vector<long long> weights{istream_iterator<long long>(cin), {}};\n    long long low=*max_element(weights.begin(),weights.end());\n    long long high=accumulate(weights.begin(),weights.end(),0LL);\n    while (low<high) {\n        long long cap=low+(high-low)/2, load=0;\n        int used=1;\n        for (auto w:weights) {\n            if (load+w>cap) { ++used; load=0; }\n            load+=w;\n        }\n        if (used<=days) high=cap; else low=cap+1;\n    }\n    cout << low;\n}\n"
  },
  {
    "method": "输入已经是层序，可以直接数层。非空根构成第一层，每轮为当前层的每个非空节点读取至多两个孩子，只把非空孩子计入下一层。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    string value;\n    if (!(cin>>value) || value==\"#\") { cout<<0; return 0; }\n    int depth=0, layer=1;\n    while (layer>0) {\n        ++depth;\n        int children=0;\n        for (int i=0;i<2*layer;++i) if (cin>>value && value!=\"#\") ++children;\n        layer=children;\n    }\n    cout << depth;\n}\n"
  },
  {
    "method": "队列只保存非空节点。每轮先取本层长度，逐一打印并读取其孩子；若还有下一层，才输出层分隔符。",
    "code": "#include <iostream>\n#include <string>\n#include <queue>\n\nusing namespace std;\n\nint main() {\n    string root;\n    if (!(cin>>root) || root==\"#\") { cout<<\"EMPTY\"; return 0; }\n    queue<string> nodes; nodes.push(root);\n    while (!nodes.empty()) {\n        int level=nodes.size();\n        while (level--) {\n            cout << nodes.front() << ' '; nodes.pop();\n            for (int i=0;i<2;++i) {\n                string child;\n                if (cin>>child && child!=\"#\") nodes.push(child);\n            }\n        }\n        if (!nodes.empty()) cout << \"/ \";\n    }\n}\n"
  },
  {
    "method": "队列保存根到待处理节点的路径和。每个非空孩子继承父节点累计和并加入自身值；两个孩子都为空或省略时，才把该节点作为叶子核对目标。",
    "code": "#include <iostream>\n#include <string>\n#include <queue>\n\nusing namespace std;\n\nint main() {\n    long long target; string root; cin >> target >> root;\n    queue<long long> sums;\n    if (root!=\"#\") sums.push(stoll(root));\n    while (!sums.empty()) {\n        auto sum=sums.front(); sums.pop();\n        bool leaf=true;\n        for (int i=0;i<2;++i) {\n            string child;\n            if (cin>>child && child!=\"#\") { leaf=false; sums.push(sum+stoll(child)); }\n        }\n        if (leaf && sum==target) { cout<<\"YES\"; return 0; }\n    }\n    cout << \"NO\";\n}\n"
  },
  {
    "method": "扫描网格，遇到尚未访问的陆地便新增一个岛屿。从该格开始广搜四邻域，入队时改为水，保证同一块陆地只遍历一次。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <iterator>\n#include <queue>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    vector<string> grid{istream_iterator<string>(cin), {}};\n    int count=0, rows=grid.size(), cols=grid.front().size();\n    int dr[]={-1,1,0,0}, dc[]={0,0,-1,1};\n    for (int r=0;r<rows;++r) for (int c=0;c<cols;++c) {\n        if (grid[r][c]!='1') continue;\n        ++count;\n        queue<pair<int,int>> q; q.emplace(r,c); grid[r][c]='0';\n        while (!q.empty()) {\n            auto cell=q.front(); q.pop();\n            for (int d=0;d<4;++d) {\n                int y=cell.first+dr[d], x=cell.second+dc[d];\n                if (y>=0 && x>=0 && y<rows && x<cols && grid[y][x]=='1') {\n                    grid[y][x]='0'; q.emplace(y,x);\n                }\n            }\n        }\n    }\n    cout << count;\n}\n"
  },
  {
    "method": "定位 S 并将距离设为零。按队列顺序扩展四邻格，跳过墙和已访问位置；第一次取出 E 时返回距离，队列耗尽则输出 −1。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <iterator>\n#include <queue>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    vector<string> maze{istream_iterator<string>(cin), {}};\n    int rows=maze.size(), cols=maze.front().size();\n    vector<vector<int>> dist(rows,vector<int>(cols,-1));\n    queue<pair<int,int>> q;\n    for (int r=0;r<rows;++r) for (int c=0;c<cols;++c)\n        if (maze[r][c]=='S') { q.emplace(r,c); dist[r][c]=0; }\n    int dr[]={-1,1,0,0}, dc[]={0,0,-1,1};\n    while (!q.empty()) {\n        auto cell=q.front(); q.pop();\n        int r=cell.first,c=cell.second;\n        if (maze[r][c]=='E') { cout<<dist[r][c]; return 0; }\n        for (int d=0;d<4;++d) {\n            int y=r+dr[d],x=c+dc[d];\n            if (y>=0 && x>=0 && y<rows && x<cols && maze[y][x]!='#' && dist[y][x]<0) {\n                dist[y][x]=dist[r][c]+1; q.emplace(y,x);\n            }\n        }\n    }\n    cout << -1;\n}\n"
  },
  {
    "method": "令零阶和一阶的方案数都为一。自二阶起依次相加前两项，先保存新值再滚动覆盖，只需两个历史状态。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    long long previous=1, current=1;\n    for (int step=2;step<=n;++step) {\n        long long next=previous+current;\n        previous=current; current=next;\n    }\n    cout << current;\n}\n"
  },
  {
    "method": "逐行读入，cost[c] 在覆盖前代表上方最优值，cost[c−1] 在覆盖后代表左方最优值。首行、首列分别只从唯一前驱转移。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <sstream>\n\nusing namespace std;\n\nint main() {\n    string line;\n    vector<long long> cost;\n    while (getline(cin,line)) {\n        istringstream input(line); size_t col=0;\n        for (long long value; input>>value; ++col) {\n            if (col==cost.size()) cost.push_back(value+(col ? cost.back() : 0));\n            else if (col==0) cost[col]+=value;\n            else cost[col]=value+min(cost[col],cost[col-1]);\n        }\n    }\n    cout << cost.back();\n}\n"
  },
  {
    "method": "依次比较跳过当前项得到的 previous，与选取当前项得到的 older+value。更新前先保存最大值，再依次移动两个历史状态。",
    "code": "#include <iostream>\n#include <string>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    long long older=0,previous=0;\n    for (long long value;cin>>value;) {\n        long long next=max(previous,older+value);\n        older=previous; previous=next;\n    }\n    cout << previous;\n}\n"
  },
  {
    "method": "先用映射计数，再将不同词和对应次数放进数组。比较器先看次数是否不同，再以字典序解决并列，取排序后的前 k 项。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <map>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    int k; cin >> k;\n    map<string,int> hits;\n    for (string w;cin>>w;) ++hits[w];\n    vector<pair<string,int>> words(hits.begin(),hits.end());\n    sort(words.begin(),words.end(),[](const auto& a,const auto& b){\n        if (a.second!=b.second) return a.second>b.second;\n        return a.first<b.first;\n    });\n    for (int i=0;i<k;++i) cout << words[i].first << ' ';\n}\n"
  },
  {
    "method": "右端加入一个词时扣减该词的缺口。所有需求满足后反复收紧左端，移走必要词时停止；只在长度严格更小时更新，保留最靠左的平局答案。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <map>\n#include <iterator>\n#include <sstream>\n\nusing namespace std;\n\nint main() {\n    string line; getline(cin,line);\n    istringstream input(line);\n    vector<string> words{istream_iterator<string>(input), {}};\n    map<string,int> needed;\n    int missing=0;\n    for (string w;cin>>w;) { ++needed[w]; ++missing; }\n    int left=0, first=-1, last=-1;\n    for (int right=0;right<int(words.size());++right) {\n        if (needed[words[right]] > 0) --missing;\n        --needed[words[right]];\n        while (missing==0 && left<=right) {\n            if (first<0 || right-left<last-first) { first=left; last=right; }\n            if (++needed[words[left++]]>0) ++missing;\n        }\n    }\n    cout << first << ' ' << last;\n}\n"
  },
  {
    "method": "将 x、y 设为私有成员并用初始化列表赋值。循环每读到一对坐标就构造一个 Point，通过 const 成员函数输出该实例的坐标。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    class Point {\n        double x,y;\n    public:\n        Point(double a,double b):x(a),y(b){}\n        void print() const {cout<<x<<' '<<y<<' ';}\n    };\n    for (double x,y;cin>>x>>y;) Point(x,y).print();\n}\n"
  },
  {
    "method": "使用 stack 的 emplace 和 pop 对应创建与销毁，避免为入栈生成额外的临时 Point。每步执行后输出构造和析构函数共同维护的静态计数。",
    "code": "#include <iostream>\n#include <string>\n#include <stack>\n\nusing namespace std;\n\nstruct Point {\n    inline static int live=0;\n    Point(){++live;}\n    ~Point(){--live;}\n};\n\nint main() {\n    stack<Point> live;\n    for (char op;cin>>op;) {\n        if (op=='+') live.emplace(); else live.pop();\n        cout << Point::live << ' ';\n    }\n}\n"
  },
  {
    "method": "用标签决定接下来读入 int 还是 double，再将两个同类型变量传给同名 sum。由实参静态类型触发对应重载。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint sum(int a,int b){return a+b;}\ndouble sum(double a,double b){return a+b;}\n\nint main() {\n    char type; cin>>type;\n    cout<<type<<' ';\n    if (type=='I') { int a,b; cin>>a>>b; cout<<sum(a,b); }\n    else { double a,b; cin>>a>>b; cout<<sum(a,b); }\n}\n"
  },
  {
    "method": "操作日志已经给出事件类别，按 new、copy、assign 分别计数即可。输出固定按直接构造、复制构造、赋值排列，不依赖日志首次出现顺序。",
    "code": "#include <iostream>\n#include <string>\n#include <map>\n\nusing namespace std;\n\nint main() {\n    map<string,int> count;\n    for (string op;cin>>op;) ++count[op];\n    cout<<count[\"new\"]<<' '<<count[\"copy\"]<<' '<<count[\"assign\"];\n}\n"
  },
  {
    "method": "给两个点分别读入坐标。加法运算符构造坐标和，流插入运算符负责括号、逗号和空格并返回输出流。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nstruct Point {\n    long long x,y;\n    Point operator+(Point other) const {return {x+other.x,y+other.y};}\n};\nostream& operator<<(ostream& out,Point p){return out<<'('<<p.x<<\", \"<<p.y<<')';}\n\nint main() {\n    Point a,b; cin>>a.x>>a.y>>b.x>>b.y;\n    cout << a+b;\n}\n"
  },
  {
    "method": "分别实现圆和矩形的面积虚函数。按当前形状读取尺寸后，让基类指针指向本轮仍存活的对象，通过指针调用并固定打印两位小数。",
    "code": "#include <iostream>\n#include <string>\n#include <iomanip>\n\nusing namespace std;\n\nint main() {\n    struct Shape { virtual double area() const=0; };\n    struct Circle:Shape { double r; double area() const override {return 3.141592653589793*r*r;} };\n    struct Rect:Shape { double w,h; double area() const override {return w*h;} };\n    cout << fixed << setprecision(2);\n    for (char kind;cin>>kind;) {\n        Circle circle; Rect rect; Shape* shape;\n        if (kind=='C') {cin>>circle.r; shape=&circle;}\n        else {cin>>rect.w>>rect.h; shape=&rect;}\n        cout<<shape->area()<<' ';\n    }\n}\n"
  },
  {
    "method": "先保存类型标签与数值文本，类型不一致直接输出 MISMATCH。标签相同时再按对应类型转换两个值并调用同一模板。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\ntemplate<class T> T myMax(T a,T b){return a<b ? b : a;}\n\nint main() {\n    char left,right; string a,b;\n    cin>>left>>a>>right>>b;\n    if (left!=right) cout<<\"MISMATCH\";\n    else if (left=='I') cout<<myMax(stoi(a),stoi(b));\n    else cout<<myMax(stod(a),stod(b));\n}\n"
  },
  {
    "method": "在成员函数中先创建两个 lambda，再修改成员值。依次调用捕获 this 的闭包和捕获对象副本的闭包，就能观察两种捕获的时间差。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    struct Item {\n        int value;\n        void compare(int next) {\n            auto live=[this]{return value;};\n            auto snapshot=[*this]{return value;};\n            value=next;\n            cout<<live()<<' '<<snapshot();\n        }\n    };\n    Item item; int next; cin>>item.value>>next; item.compare(next);\n}\n"
  },
  {
    "method": "读完整个序列，先用小于比较器排序并输出，再用大于比较器排序并输出。相等值保留原有个数。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <iterator>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{istream_iterator<int>(cin), {}};\n    sort(a.begin(),a.end(),[](int x,int y){return x<y;});\n    for (int x:a) cout<<x<<' ';\n    sort(a.begin(),a.end(),[](int x,int y){return x>y;});\n    for (int x:a) cout<<x<<' ';\n}\n"
  },
  {
    "method": "将同一对外部变量依次传给按值和按引用的交换函数。两次都在调用结束后打印外部变量，按值实验不会改变第二次实验的起点。",
    "code": "#include <iostream>\n#include <string>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    auto byValue=[](int a,int b){swap(a,b);};\n    auto byRef=[](int& a,int& b){swap(a,b);};\n    int a,b; cin>>a>>b;\n    byValue(a,b); cout<<a<<' '<<b<<' ';\n    byRef(a,b); cout<<a<<' '<<b;\n}\n"
  },
  {
    "method": "工厂创建并返回独占指针。每轮把返回值移给接收者，然后通过接收者读 val，并对源指针作空值检查。",
    "code": "#include <iostream>\n#include <string>\n#include <memory>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    struct Item {int val;};\n    auto create=[](int value){return make_unique<Item>(Item{value});};\n    for (int value;cin>>value;) {\n        auto source=create(value);\n        auto receiver=move(source);\n        cout<<receiver->val<<' '<<(source==nullptr)<<' ';\n    }\n}\n"
  },
  {
    "method": "建立含一个强所有者的对象和一个空目标指针。按操作执行复制或移动，再分别从源和目标查询强引用计数。",
    "code": "#include <iostream>\n#include <string>\n#include <memory>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    string op; cin>>op;\n    auto a=make_shared<int>(1);\n    shared_ptr<int> b;\n    if (op==\"COPY\") b=a; else b=move(a);\n    cout<<a.use_count()<<' '<<b.use_count();\n}\n"
  },
  {
    "method": "画出 A 强持有 B 的边。若回边也是强边，两者都被环保留；若回边为弱边，释放外部所有者会让两个对象相继析构。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    string edge; cin>>edge;\n    // 强环中两个对象互相保活；弱回边允许析构沿 A 到 B 传播。\n    cout<<(edge==\"WEAK\" ? 2 : 0);\n}\n"
  },
  {
    "method": "每组输入独立计算。插入后的大小总是原大小加一；在题设 size≤capacity 下，只有原大小恰等于容量时才必须扩容。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    for (long long size,capacity;cin>>size>>capacity;)\n        cout<<size+1<<' '<<(size==capacity ? \"YES\" : \"NO\")<<' ';\n}\n"
  },
  {
    "method": "把每个数同时推入四个容器，分别按队首、栈顶、最大堆顶和最小堆顶连续取值并弹出，直至各自清空。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <queue>\n#include <stack>\n#include <functional>\n\nusing namespace std;\n\nint main() {\n    queue<int> fifo; stack<int> lifo; priority_queue<int> largest;\n    priority_queue<int,vector<int>,greater<int>> smallest;\n    for (int x;cin>>x;) {fifo.push(x); lifo.push(x); largest.push(x); smallest.push(x);}\n    while (!fifo.empty()) {cout<<fifo.front()<<' '; fifo.pop();}\n    while (!lifo.empty()) {cout<<lifo.top()<<' '; lifo.pop();}\n    while (!largest.empty()) {cout<<largest.top()<<' '; largest.pop();}\n    while (!smallest.empty()) {cout<<smallest.top()<<' '; smallest.pop();}\n}\n"
  },
  {
    "method": "读到左括号就入栈。右括号遇空栈立即失败，否则弹栈；整行结束后根据是否还剩未闭合括号给出结果。",
    "code": "#include <iostream>\n#include <string>\n#include <stack>\n\nusing namespace std;\n\nint main() {\n    string line; getline(cin,line);\n    stack<char> open;\n    for (char c:line) {\n        if (c=='(') open.push(c);\n        else if (open.empty()) {cout<<\"NO\"; return 0;}\n        else open.pop();\n    }\n    cout<<(open.empty() ? \"YES\" : \"NO\");\n}\n"
  },
  {
    "method": "将单词作为 map 的键并逐次递增。输入结束后按 map 的遍历顺序输出键和值，自动得到字典序。",
    "code": "#include <iostream>\n#include <string>\n#include <map>\n\nusing namespace std;\n\nint main() {\n    map<string,int> count;\n    for (string word;cin>>word;) ++count[word];\n    for (const auto& entry:count) cout<<entry.first<<' '<<entry.second<<' ';\n}\n"
  },
  {
    "method": "遍历时若是偶数，接住 erase 返回的后继；只有保留元素才递增迭代器。删除结束时若容器为空输出 EMPTY。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <iterator>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{istream_iterator<int>(cin), {}};\n    for (auto it=a.begin();it!=a.end();) {\n        if (*it%2==0) it=a.erase(it); else ++it;\n    }\n    if (a.empty()) cout<<\"EMPTY\";\n    for (int x:a) cout<<x<<' ';\n}\n"
  },
  {
    "method": "分别从 1 和 n+1 初始化期待值。每个观测值只能推进所属线程的游标，比较失败记错；最后同时核对两个游标是否到达终点。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    int n; cin>>n;\n    int nextA=1,nextB=n+1;\n    bool ok=true;\n    for (int x;cin>>x;) {\n        int& next=x<=n ? nextA : nextB;\n        if (x!=next) ok=false;\n        ++next;\n    }\n    cout<<(ok && nextA==n+1 && nextB==2*n+1 ? \"YES\" : \"NO\");\n}\n"
  },
  {
    "method": "先准确读取 n 份贡献并求和，再读取最后的观测数比较。这样不会把观测数错误地加进预期总和。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    int n; cin>>n;\n    long long total=0, observed;\n    for (int i=0;i<n;++i) { long long x; cin>>x; total+=x; }\n    cin>>observed;\n    cout<<total<<' '<<(total==observed ? \"YES\" : \"NO\");\n}\n"
  },
  {
    "method": "先排除已有写者的情况。剩下时读请求可通过，写请求还必须满足读者数为零。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    int readers,writers; char request;\n    cin>>readers>>writers>>request;\n    bool allowed=writers==0 && (request=='R' || readers==0);\n    cout<<(allowed ? \"YES\" : \"NO\");\n}\n"
  },
  {
    "method": "读取全部编号后排序，同时检查总数与 n 一致。排序后下标 i 的值必须正好为 i，越界、重复和缺失都无法通过。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <iterator>\n\nusing namespace std;\n\nint main() {\n    int n; cin>>n;\n    vector<int> ids{istream_iterator<int>(cin), {}};\n    sort(ids.begin(),ids.end());\n    bool ok=int(ids.size())==n;\n    for (int i=0;i<int(ids.size());++i) if (ids[i]!=i) ok=false;\n    cout<<(ok ? \"YES\" : \"NO\");\n}\n"
  },
  {
    "method": "利用记录按时刻递增的前提，超过截止时刻即可结束扫描。在截止或之前遇到第一个真状态立即输出时刻，否则输出 TIMEOUT。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    int deadline; cin>>deadline;\n    for (int t,ready;cin>>t>>ready;) {\n        if (t>deadline) break;\n        if (ready) {cout<<t; return 0;}\n    }\n    cout<<\"TIMEOUT\";\n}\n"
  },
  {
    "method": "先读取阈值，再按原顺序依次比较每个分数。使用大于等于，确保边界恰等于阈值的任务判为通过。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    double threshold; cin>>threshold;\n    for (double value;cin>>value;) cout<<(value>=threshold)<<' ';\n}\n"
  },
  {
    "method": "分配 n 个答案槽。读取完成记录时按任务编号写入平方，计算前用 long long 保存参数；最后从编号零开始输出。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    int n; cin>>n;\n    vector<long long> answers(n);\n    for (int i=0;i<n;++i) {\n        int id; long long x; cin>>id>>x;\n        answers[id]=x*x;\n    }\n    for (auto x:answers) cout<<x<<' ';\n}\n"
  },
  {
    "method": "将两行领取记录放在同一计数域内核验，空白只负责分隔数字。先检查编号范围再递增次数，最后要求每一槽都等于一。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    int n; cin>>n;\n    vector<int> count(n);\n    bool valid=true;\n    for (int id;cin>>id;) {\n        if (id<0 || id>=n) valid=false;\n        else ++count[id];\n    }\n    for (int hits:count) if (hits!=1) valid=false;\n    cout<<(valid ? \"YES\" : \"NO\");\n}\n"
  },
  {
    "method": "让对象析构时递增独立计数器。RESET 释放当前所有者，READ 只检查是否为空；在 main 局部变量自动析构之前输出计数。",
    "code": "#include <iostream>\n#include <string>\n#include <memory>\n\nusing namespace std;\n\nint main() {\n    int destroyed=0;\n    struct Item {int& count; explicit Item(int& n):count(n){} ~Item(){++count;}};\n    auto owner=make_unique<Item>(destroyed);\n    for (string op;cin>>op;) {\n        if (op==\"RESET\") owner.reset();\n        else cout<<(owner ? \"LIVE\" : \"EMPTY\")<<' ';\n    }\n    cout<<destroyed;\n}\n"
  },
  {
    "method": "同类访问者首先放行，public 对所有访问者放行。剩下的情况只允许派生类通过自身对象访问 protected 成员。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    string who,access; cin>>who>>access;\n    bool ok=who==\"SELF\" || access==\"public\" || (who==\"CHILD\" && access==\"protected\");\n    cout<<(ok ? \"YES\" : \"NO\");\n}\n"
  },
  {
    "method": "先看参数类型，不同就构成重载。参数相同时再看返回类型，相同是重复声明，不同就是冲突。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    string returnA,paramA,returnB,paramB;\n    cin>>returnA>>paramA>>returnB>>paramB;\n    if (paramA!=paramB) cout<<\"OVERLOAD\";\n    else cout<<(returnA==returnB ? \"REDECL\" : \"CONFLICT\");\n}\n"
  },
  {
    "method": "先在 mutable 值捕获闭包内加上增量，打印外部变量；它仍是初值。再在引用捕获闭包中执行相同加法并打印外部变量。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    int value,delta; cin>>value>>delta;\n    int x=value;\n    auto copy=[x,delta]() mutable {x+=delta;};\n    copy(); cout<<x<<' ';\n    auto reference=[&x,delta]{x+=delta;};\n    reference(); cout<<x;\n}\n"
  },
  {
    "method": "按标签判断表达式：加法计算得到纯右值，move 转换产生将亡值，其余两个具名表达式都是左值。逐个按输入顺序输出。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    for (string tag;cin>>tag;) {\n        if (tag==\"sum\") cout<<\"PRVALUE \";\n        else if (tag==\"move\") cout<<\"XVALUE \";\n        else cout<<\"LVALUE \";\n    }\n}\n"
  },
  {
    "method": "建立非空源指针。CAST 分支只执行转换并丢弃表达式结果；TRANSFER 分支用转换结果构造目标。最后检查源是否仍拥有对象。",
    "code": "#include <iostream>\n#include <string>\n#include <memory>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    string op; cin>>op;\n    auto a=make_unique<int>(1);\n    if (op==\"CAST\") (void)move(a);\n    else { auto b=move(a); }\n    cout<<(a ? \"YES\" : \"NO\");\n}\n"
  },
  {
    "method": "先排除独占指针复制这种无法编译的组合。其余复制只可能是共享复制，两个所有者均非空；移动成功时仅目标非空。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    string owner,op; cin>>owner>>op;\n    if (owner==\"UNIQUE\" && op==\"COPY\") cout<<\"INVALID\";\n    else if (op==\"COPY\") cout<<\"1 1\";\n    else cout<<\"0 1\";\n}\n"
  },
  {
    "method": "扫描 n 条回路边，只要有一条弱边就无法组成完整的强引用环。全强时 n 个节点都保留，存在弱边时全部可以销毁。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    int n; cin>>n;\n    bool cycle=true;\n    for (int i=0;i<n;++i) {\n        char edge; cin>>edge;\n        if (edge=='W') cycle=false;\n    }\n    cout<<(cycle ? n : 0);\n}\n"
  },
  {
    "method": "按操作选取对应语义。筛选用 erase-remove 保持剩余顺序；队首和最大堆顶分别对应首项和最大值；两种映射查询完成后比较表大小。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <map>\n#include <iterator>\n\nusing namespace std;\n\nint main() {\n    string op; cin>>op;\n    vector<int> a{istream_iterator<int>(cin), {}};\n    if (op==\"FIFO\") cout<<a.front();\n    else if (op==\"HEAP\") cout<<*max_element(a.begin(),a.end());\n    else if (op==\"ERASE\") {\n        a.erase(remove_if(a.begin(),a.end(),[](int x){return x%2==0;}),a.end());\n        if (a.empty()) cout<<\"EMPTY\";\n        for (int x:a) cout<<x<<' ';\n    } else {\n        map<int,int> table;\n        for (int x:a) {\n            if (op==\"INDEX\") (void)table[x]; else (void)table.find(x);\n        }\n        cout<<table.size();\n    }\n}\n"
  },
  {
    "method": "用集合去重有向边，只有首次加入边才增加终点入度。把零入度点依次移除并更新后继，移除数小于顶点总数说明存在有向环。",
    "code": "#include <iostream>\n#include <string>\n#include <map>\n#include <set>\n#include <queue>\n\nusing namespace std;\n\nint main() {\n    map<string,set<string>> edges;\n    map<string,int> degree;\n    for (string a,b;cin>>a>>b;) {\n        degree.emplace(a,0);\n        if (edges[a].insert(b).second) ++degree[b];\n    }\n    queue<string> ready;\n    for (const auto& item:degree) if (!item.second) ready.push(item.first);\n    size_t removed=0;\n    while (!ready.empty()) {\n        string u=ready.front(); ready.pop(); ++removed;\n        for (const auto& v:edges[u]) if (--degree[v]==0) ready.push(v);\n    }\n    cout<<(removed==degree.size() ? \"ORDERED\" : \"CYCLE\");\n}\n"
  },
  {
    "method": "读取记录时用两个严格不等式分别累计高低分。将记录按置信度降序、编号升序排列，先输出全部编号，最后输出两个计数。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    vector<pair<int,double>> records;\n    int high=0,low=0;\n    for (int id;cin>>id;) {\n        double score; cin>>score; records.emplace_back(id,score);\n        high+=score>0.5; low+=score<0.5;\n    }\n    sort(records.begin(),records.end(),[](const auto& a,const auto& b){\n        if (a.second!=b.second) return a.second>b.second;\n        return a.first<b.first;\n    });\n    for (auto item:records) cout<<item.first<<' ';\n    cout<<high<<' '<<low;\n}\n"
  },
  {
    "method": "DOUBLE 分支先按 double 转换两个输入并显式调用模板。AUTO 分支先比较标签，不同则输出 FAIL，相同时按共同类型调用。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\ntemplate<class T> T myMax(T a,T b){return a<b ? b : a;}\n\nint main() {\n    string mode,a,b; char typeA,typeB;\n    cin>>mode>>typeA>>a>>typeB>>b;\n    if (mode==\"DOUBLE\") cout<<myMax<double>(stod(a),stod(b));\n    else if (typeA!=typeB) cout<<\"FAIL\";\n    else if (typeA=='I') cout<<myMax(stoi(a),stoi(b));\n    else cout<<myMax(stod(a),stod(b));\n}\n"
  },
  {
    "method": "分别检验开始、结束边界能否包含整个使用区间。两个边界均满足且模式为 READ 时输出 SAFE，其余情况输出 UNSAFE。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    long long birth,end,startUse,endUse; string mode;\n    cin>>birth>>end>>startUse>>endUse>>mode;\n    bool covered=birth<=startUse && endUse<=end;\n    cout<<(covered && mode==\"READ\" ? \"SAFE\" : \"UNSAFE\");\n}\n"
  }
];
