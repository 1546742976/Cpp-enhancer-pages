const solutions = [
  {
    "method": "先给最大值和第二大值各配一个布尔标记。遇到新的最大值时，同时把原来的值和标记移到第二位。否则，只有严格小于最大值且能更新第二位的数才需要保留。",
    "code": "#include <iostream>\n\nint main() {\n    long long best = 0, second = 0;\n    // 0 也可以是输入值，是否已找到相应名次由标记决定。\n    bool hasBest = false, hasSecond = false;\n    long long x;\n    while (std::cin >> x) {\n        if (!hasBest || x > best) {\n            // 读到新的最大值时，先保留旧值。第一次读数还没有第二名。\n            second = best;\n            hasSecond = hasBest;\n            best = x;\n            hasBest = true;\n        } else if (x < best && (!hasSecond || x > second)) {\n            // 相同的最大值不能再计入第二名。\n            second = x;\n            hasSecond = true;\n        }\n    }\n    if (hasSecond) std::cout << second;\n    else std::cout << \"NONE\";\n}\n",
    "trace": [
      "读到 3 后，最大值是 3，hasBest 为真，hasSecond 仍为假。",
      "读到 8 时，先保存 second = 3，再更新 best = 8。此时两个标记都为真。",
      "第二个 8 与最大值相等，−1 又小于 3，两次都无需更新。最后输出 3。"
    ],
    "time": "O(n)，从左向右扫描一次，每个整数只做常数次比较。",
    "space": "O(1)，只保存两个候选值、状态标记和当前输入。"
  },
  {
    "method": "分别用 getline 读取两行，再分别解析成数组，这样空行也能表示空序列。标准库 merge 比较两个有序输入的当前首项，将较小者写到输出流，最后追加剩余部分。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <iterator>\n#include <sstream>\n\nusing namespace std;\n\nint main() {\n    string line;\n    vector<vector<int>> rows(2);\n    // 两行分别解析成 [1,3,5] 和 [2,3]，两端都从首项开始。\n    for (auto& row : rows) {\n        getline(cin, line);\n        istringstream input(line);\n        for (int x; input >> x;) row.push_back(x);\n    }\n    // 先比较 1 和 2 取 1，再比较 3 和 2 取 2。相等时先取左边的 3，再取右边的 3，最后追加 5。\n    merge(rows[0].begin(), rows[0].end(), rows[1].begin(), rows[1].end(), ostream_iterator<int>(cout,\" \"));\n}\n",
    "trace": [
      "两行分别解析成 [1,3,5] 和 [2,3]，两端都从首项开始。",
      "先比较 1 和 2 取 1，再比较 3 和 2 取 2。相等时先取左边的 3，再取右边的 3，最后追加 5。"
    ],
    "time": "O(n+m)，两行各扫描一次并归并。",
    "space": "O(n+m)，保存两个输入序列。"
  },
  {
    "method": "按输入顺序读取。非零数写入 next 所指的位置，随后把 next 加一。扫描结束时，next 正好是非零数的总数，从这个位置开始将其余元素填成 0。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <iterator>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{istream_iterator<int>(cin), {}};\n    // next=0。遇到 0 跳过。遇到 2 就写到 a[0]，next 变成 1。\n    size_t next = 0;\n    for (int x : a) if (x != 0) a[next++] = x;\n    // 跳过第二个 0，把 1 写到 a[1]。next=2，余下两格填零。\n    fill(a.begin()+next, a.end(), 0);\n    for (int x : a) cout << x << ' ';\n}\n",
    "trace": [
      "next=0。遇到 0 跳过。遇到 2 就写到 a[0]，next 变成 1。",
      "跳过第二个 0，把 1 写到 a[1]。next=2，余下两格填零。"
    ],
    "time": "O(n)，一次压缩，再填充和输出。",
    "space": "O(n)，保存输入数组。原地移动仅另用 O(1)。"
  },
  {
    "method": "记录上一个读到的值。第一个值或与上一项不同的值才输出，利用有序性一次扫描完成去重。",
    "code": "#include <iostream>\n#include <string>\n#include <optional>\n\nusing namespace std;\n\nint main() {\n    // previous 初始为空，首个 1 输出并记录。\n    optional<int> previous;\n    for (int x; cin >> x;) {\n        // 第二个 1 跳过。第一个 2 输出，第二个 2 跳过，最后输出 3。\n        if (!previous || x != *previous) cout << x << ' ';\n        previous = x;\n    }\n}\n",
    "trace": [
      "previous 初始为空，首个 1 输出并记录。",
      "第二个 1 跳过。第一个 2 输出，第二个 2 跳过，最后输出 3。"
    ],
    "time": "O(n)，顺序读一遍。",
    "space": "O(1)，只存前一项。"
  },
  {
    "method": "先读取第一行数据，用 long long 保存前缀和，并在下标 0 放入空前缀。对后续每组闭区间端点 l 和 r，输出 `prefix[r + 1] - prefix[l]`。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <sstream>\n\nusing namespace std;\n\nint main() {\n    string line;\n    getline(cin, line);\n    istringstream numbers(line);\n    // 从 [0] 起，读入 2、4、−1 后，prefix 依次追加 2、6、5。\n    vector<long long> prefix{0};\n    for (long long x; numbers >> x;) prefix.push_back(prefix.back()+x);\n    // 查询 [0,2] 得 5−0=5。查询 [1,1] 得 6−2=4。\n    for (int l,r; cin >> l >> r;) cout << prefix[r+1]-prefix[l] << ' ';\n}\n",
    "trace": [
      "从 [0] 起，读入 2、4、−1 后，prefix 依次追加 2、6、5。",
      "查询 [0,2] 得 5−0=5。查询 [1,1] 得 6−2=4。"
    ],
    "time": "O(n+q)，n 个元素、q 次查询。",
    "space": "O(n)，前缀表及输入行。"
  },
  {
    "method": "先保留字母和数字，并把字母统一转为小写。让一个迭代器从前向后、另一个从后向前，比较两段字符是否完全一致。参考实现保留了过滤后的字符串，便于处理空串和标点。",
    "code": "#include <iostream>\n#include <string>\n#include <algorithm>\n#include <cctype>\n\nusing namespace std;\n\nint main() {\n    string line, letters;\n    getline(cin, line);\n    // 忽略空格、逗号和冒号，把字母统一转为小写，letters 得到 amanaplanacanalpanama。\n    for (unsigned char c : line) if (isalnum(c)) letters += char(tolower(c));\n    // 从两端依次比较 a/a、m/m、a/a，直到中间全部匹配，得到 YES。\n    cout << (equal(letters.begin(),letters.end(),letters.rbegin()) ? \"YES\" : \"NO\");\n}\n",
    "trace": [
      "忽略空格、逗号和冒号，把字母统一转为小写，letters 得到 amanaplanacanalpanama。",
      "从两端依次比较 a/a、m/m、a/a，直到中间全部匹配，得到 YES。"
    ],
    "time": "O(n)，过滤和正反比较各扫描一次。",
    "space": "O(n)，输入行及过滤后的字符串。"
  },
  {
    "method": "两个单词分别对相应字母的计数执行加一和减一。遍历所有 26 个计数器，只有每项都为 0 时才输出 YES。",
    "code": "#include <iostream>\n#include <string>\n#include <algorithm>\n#include <array>\n\nusing namespace std;\n\nint main() {\n    string a,b;\n    getline(cin,a); getline(cin,b);\n    array<int,26> count{};\n    // listen 使 l、i、s、t、e、n 六个槽各变成 1。\n    for (char c : a) ++count[c-'a'];\n    // silent 依次抵消 s、i、l、e、n、t。所有槽归零，输出 YES。\n    for (char c : b) --count[c-'a'];\n    cout << (all_of(count.begin(),count.end(),[](int n){return n==0;}) ? \"YES\" : \"NO\");\n}\n",
    "trace": [
      "listen 使 l、i、s、t、e、n 六个槽各变成 1。",
      "silent 依次抵消 s、i、l、e、n、t。所有槽归零，输出 YES。"
    ],
    "time": "O(n+m)，n、m 是两串长度。",
    "space": "O(n+m)，保存两行。26 个计数器为常量。"
  },
  {
    "method": "以首词作为候选前缀。与每一个后续单词从首字符开始比较，把候选截短到首个不同位置。最后为空则输出 NONE。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    string prefix, word;\n    // 首词 flower 是初始上界。\n    cin >> prefix;\n    while (cin >> word) {\n        size_t i=0;\n        while (i<prefix.size() && i<word.size() && prefix[i]==word[i]) ++i;\n        // 与 flow 匹配 4 个字符，截成 flow。与 flight 匹配 2 个，截成 fl。\n        prefix.resize(i);\n    }\n    cout << (prefix.empty() ? \"NONE\" : prefix);\n}\n",
    "trace": [
      "首词 flower 是初始上界。",
      "与 flow 匹配 4 个字符，截成 flow。与 flight 匹配 2 个，截成 fl。"
    ],
    "time": "O(S)，S 为所有输入字符数。",
    "space": "O(L)，L 为最长单词长度。"
  },
  {
    "method": "加入右端字符的元音贡献，若窗口超过 k 再减去离开字符的贡献。从第一次形成完整窗口开始才更新最大值。",
    "code": "#include <iostream>\n#include <string>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    string word; int k;\n    cin >> word >> k;\n    auto vowel=[](char c){return string(\"aeiou\").find(c)!=string::npos;};\n    // 窗口 abc 有 1 个元音，bci 也有 1 个。cii 的 count 增至 2。\n    int count=0, best=0;\n    for (int i=0; i<int(word.size()); ++i) {\n        count += vowel(word[i]);\n        if (i>=k) count -= vowel(word[i-k]);\n        // 窗口 iii 时 best=3。接下来 iid、ide、def 的计数为 2、2、1，最大值保持 3。\n        if (i+1>=k) best=max(best,count);\n    }\n    cout << best;\n}\n",
    "trace": [
      "窗口 abc 有 1 个元音，bci 也有 1 个。cii 的 count 增至 2。",
      "窗口 iii 时 best=3。接下来 iid、ide、def 的计数为 2、2、1，最大值保持 3。"
    ],
    "time": "O(n)，元音表大小固定。",
    "space": "O(n)，存输入串。计数状态 O(1)。"
  },
  {
    "method": "用 last 保存每个字节的最近下标并初始化为 −1。每次令左端取原左端与 last[c]+1 的较大者，再用右端减左端加一更新最佳长度。",
    "code": "#include <iostream>\n#include <string>\n#include <algorithm>\n#include <array>\n\nusing namespace std;\n\nint main() {\n    string word; getline(cin,word);\n    array<int,256> last; last.fill(-1);\n    // 开头 abc 依次把 best 提升到 1、2、3，left 仍为 0。\n    int left=0,best=0;\n    for (int i=0; i<int(word.size()); ++i) {\n        unsigned char c=word[i];\n        // 下标 3 的 a 使 left 变成 1。后续 b、c 使其变成 2、3。末尾重复 b 继续缩窗，best 保持 3。\n        left=max(left,last[c]+1);\n        best=max(best,i-left+1);\n        last[c]=i;\n    }\n    cout << best;\n}\n",
    "trace": [
      "开头 abc 依次把 best 提升到 1、2、3，left 仍为 0。",
      "下标 3 的 a 使 left 变成 1。后续 b、c 使其变成 2、3。末尾重复 b 继续缩窗，best 保持 3。"
    ],
    "time": "O(n)，每次只更新一个最近位置。",
    "space": "O(n)，存输入串。最近位置表为固定 256 项。"
  },
  {
    "method": "表中只保存已读数字的下标。对当前数查找目标减当前值，找到就输出表中下标和当前下标，否则再登记当前数。扫描完仍无解时输出 NONE。",
    "code": "#include <iostream>\n#include <string>\n#include <map>\n\nusing namespace std;\n\nint main() {\n    long long target,x; cin >> target;\n    // target=9。读到下标 0 的 2，查补数 7 未命中，记录 seen[2]=0。\n    map<long long,int> seen;\n    for (int i=0; cin >> x; ++i) {\n        // 下标 1 的 7 需要补数 2，表中已有下标 0。立即输出 0 1。\n        auto match=seen.find(target-x);\n        if (match!=seen.end()) { cout << match->second << ' ' << i; return 0; }\n        seen[x]=i;\n    }\n    cout << \"NONE\";\n}\n",
    "trace": [
      "target=9。读到下标 0 的 2，查补数 7 未命中，记录 seen[2]=0。",
      "下标 1 的 7 需要补数 2，表中已有下标 0。立即输出 0 1。"
    ],
    "time": "O(n log(n+1))，使用有序 map 查找和登记。",
    "space": "O(n)，最多记录 n 个不同值。"
  },
  {
    "method": "先保存原序列并建立频数表，再沿原序列找第一个出现一次的值。第二遍仍未命中才输出 NONE。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <map>\n#include <iterator>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{istream_iterator<int>(cin), {}};\n    map<int,int> hits;\n    // 计数完成后 hits[2]=2，hits[1]=1，hits[3]=1。\n    for (int x:a) ++hits[x];\n    // 沿原序跳过 2，遇到 1 就输出。虽然后面的 3 也唯一，但位置更晚。\n    for (int x:a) if (hits[x]==1) { cout << x; return 0; }\n    cout << \"NONE\";\n}\n",
    "trace": [
      "计数完成后 hits[2]=2，hits[1]=1，hits[3]=1。",
      "沿原序跳过 2，遇到 1 就输出。虽然后面的 3 也唯一，但位置更晚。"
    ],
    "time": "O(n log(u+1))，u 为不同值数。",
    "space": "O(n+u)，保存序列和频数表。"
  },
  {
    "method": "用映射把每种右括号对应到所需的左括号。读到右括号时先排除空栈与类型不符，成功才弹出。最终只接受空栈。",
    "code": "#include <iostream>\n#include <string>\n#include <map>\n#include <stack>\n\nusing namespace std;\n\nint main() {\n    string text; getline(cin,text);\n    stack<char> pending;\n    map<char,char> close{{')','('},{']','['},{'}','{'}};\n    for (char c:text) {\n        // 读入 (、[ 后栈底到栈顶为 (、[。遇到 ] 就匹配并弹出 [。\n        if (!close.count(c)) pending.push(c);\n        else {\n            if (pending.empty() || pending.top()!=close[c]) { cout<<\"NO\"; return 0; }\n            // 随后 { 入栈、} 弹出它，最后 ) 弹出 (。栈空，输出 YES。\n            pending.pop();\n        }\n    }\n    cout << (pending.empty() ? \"YES\" : \"NO\");\n}\n",
    "trace": [
      "读入 (、[ 后栈底到栈顶为 (、[。遇到 ] 就匹配并弹出 [。",
      "随后 { 入栈、} 弹出它，最后 ) 弹出 (。栈空，输出 YES。"
    ],
    "time": "O(n)，括号类型数固定。",
    "space": "O(n)，字符串与待配对栈。"
  },
  {
    "method": "栈记录尚未找到更暖日的下标。当前温度更高时连续弹出，并给对应日期写入下标差。保留默认零表示没有更暖日。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <iterator>\n#include <stack>\n\nusing namespace std;\n\nint main() {\n    vector<int> temp{istream_iterator<int>(cin), {}};\n    vector<int> wait(temp.size());\n    // 70 的下标 0 入栈。71 使其弹出，wait[0]=1。\n    stack<int> pending;\n    for (int i=0; i<int(temp.size()); ++i) {\n        while (!pending.empty() && temp[i]>temp[pending.top()]) {\n            // 69 的下标 2 留在 1 之上。75 先弹 2 再弹 1，分别写入 1 和 2。最后一天保留 0。\n            wait[pending.top()]=i-pending.top();\n            pending.pop();\n        }\n        pending.push(i);\n    }\n    for (int days:wait) cout << days << ' ';\n}\n",
    "trace": [
      "70 的下标 0 入栈。71 使其弹出，wait[0]=1。",
      "69 的下标 2 留在 1 之上。75 先弹 2 再弹 1，分别写入 1 和 2。最后一天保留 0。"
    ],
    "time": "O(n)，每个下标最多进出栈一次。",
    "space": "O(n)，温度、答案和下标栈。"
  },
  {
    "method": "每次把新时刻加入队尾，从队首清除严格早于 t−3000 的请求。清除结束时队列长度正好是当前闭区间内的请求数。",
    "code": "#include <iostream>\n#include <string>\n#include <queue>\n\nusing namespace std;\n\nint main() {\n    queue<long long> recent;\n    for (long long t; cin >> t;) {\n        // 时刻 1、100 入队后分别有 1、2 项。\n        recent.push(t);\n        // 3001 的下界是 1，三个请求均保留。3002 的下界是 2，弹出 1 后仍有 3 项。\n        while (recent.front()<t-3000) recent.pop();\n        cout << recent.size() << ' ';\n    }\n}\n",
    "trace": [
      "时刻 1、100 入队后分别有 1、2 项。",
      "3001 的下界是 1，三个请求均保留。3002 的下界是 2，弹出 1 后仍有 3 项。"
    ],
    "time": "O(n)，每次请求各入队一次、最多出队一次。",
    "space": "O(w)，w 为窗口内最大请求数。"
  },
  {
    "method": "把姓名和分数存入同一条记录。比较函数先按分数降序排列，只有同分时才按姓名升序排列。排序完成后依次输出姓名。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    vector<pair<string,int>> rows;\n    string name; int score;\n    // rows 收到 zoe/8、ann/8、bob/10 三条记录。\n    while (cin >> name >> score) rows.emplace_back(name,score);\n    sort(rows.begin(),rows.end(),[](const auto& a,const auto& b){\n        // bob 分数最高排首位。ann 和 zoe 同分，比较姓名后 ann 在前。\n        if (a.second!=b.second) return a.second>b.second;\n        return a.first<b.first;\n    });\n    for (const auto& row:rows) cout << row.first << ' ';\n}\n",
    "trace": [
      "rows 收到 zoe/8、ann/8、bob/10 三条记录。",
      "bob 分数最高排首位。ann 和 zoe 同分，比较姓名后 ann 在前。"
    ],
    "time": "O(n log(n+1)·L)，同分比较最长 L 个姓名字符。",
    "space": "O(nL)，保存记录及姓名。"
  },
  {
    "method": "按起点排序后维护已合并结果。若起点超过末段右端就追加新区间，否则把末段右端更新为两个右端的最大值。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    vector<pair<int,int>> ranges, result;\n    for (int l,r;cin >> l >> r;) ranges.emplace_back(l,r);\n    // 排序得到 [1,3]、[2,4]、[6,8]。初始结果为空，先放入 [1,3]。\n    sort(ranges.begin(),ranges.end());\n    for (auto p:ranges) {\n        if (result.empty() || result.back().second<p.first) result.push_back(p);\n        // 2≤3，更新末段右端为 4。6>4，另开 [6,8]，依次输出两段端点。\n        else result.back().second=max(result.back().second,p.second);\n    }\n    for (auto p:result) cout << p.first << ' ' << p.second << ' ';\n}\n",
    "trace": [
      "排序得到 [1,3]、[2,4]、[6,8]。初始结果为空，先放入 [1,3]。",
      "2≤3，更新末段右端为 4。6>4，另开 [6,8]，依次输出两段端点。"
    ],
    "time": "O(n log(n+1))，排序后线性扫描。",
    "space": "O(n)，输入区间和合并结果。"
  },
  {
    "method": "lower_bound 返回第一个不小于目标的位置。确认位置有效且值相等时输出与 begin 的距离，其余情况输出 −1。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <iterator>\n\nusing namespace std;\n\nint main() {\n    int key; cin >> key;\n    vector<int> a{istream_iterator<int>(cin), {}};\n    // 目标为 2，序列 [1,2,2,3] 中小于 2 的前缀只有 1，it 指向下标 1。\n    auto it=lower_bound(a.begin(),a.end(),key);\n    // 候选有效且 *it==2，输出它与 begin 的距离 1。\n    if (it!=a.end() && *it==key) cout << it-a.begin();\n    else cout << -1;\n}\n",
    "trace": [
      "目标为 2，序列 [1,2,2,3] 中小于 2 的前缀只有 1，it 指向下标 1。",
      "候选有效且 *it==2，输出它与 begin 的距离 1。"
    ],
    "time": "O(n)，读入数组。单次查找 O(log(n+1))。",
    "space": "O(n)，保存数组。"
  },
  {
    "method": "使用 `std::equal_range` 同时取得匹配区间的两个边界。若两者相等，输出 −1 −1。否则用左边界得到首次下标，再把右边界对应的下标减一，得到末次下标。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <iterator>\n\nusing namespace std;\n\nint main() {\n    int key; cin >> key;\n    vector<int> a{istream_iterator<int>(cin), {}};\n    // 第一个不小于 2 的位置是 1，第一个大于 2 的位置是 3。\n    auto range=equal_range(a.begin(),a.end(),key);\n    if (range.first==range.second) cout << \"-1 -1\";\n    // 半开区间 [1,3) 非空，换成闭区间 [1,2]，输出 1 2。\n    else cout << range.first-a.begin() << ' ' << range.second-a.begin()-1;\n}\n",
    "trace": [
      "第一个不小于 2 的位置是 1，第一个大于 2 的位置是 3。",
      "半开区间 [1,3) 非空，换成闭区间 [1,2]，输出 1 2。"
    ],
    "time": "O(n)，读入数组。边界查询 O(log(n+1))。",
    "space": "O(n)，保存数组。"
  },
  {
    "method": "从最大单件重量到总重量二分容量。每次按顺序贪心累加，当天放不下才开启新一天。所需天数满足限制时向更小容量搜索。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <iterator>\n#include <numeric>\n\nusing namespace std;\n\nint main() {\n    int days; cin >> days;\n    vector<long long> weights{istream_iterator<long long>(cin), {}};\n    // 两天运完 [1,2,3,4]，搜索范围 [4,10]。试 7 需要 2 天，上界降至 7。\n    long long low=*max_element(weights.begin(),weights.end());\n    long long high=accumulate(weights.begin(),weights.end(),0LL);\n    while (low<high) {\n        long long cap=low+(high-low)/2, load=0;\n        int used=1;\n        for (auto w:weights) {\n            if (load+w>cap) { ++used; load=0; }\n            load+=w;\n        }\n        // 试 5 时装成 [1,2]、[3]、[4]，需 3 天，下界升至 6。试 6 可行，上下界合于 6。\n        if (used<=days) high=cap; else low=cap+1;\n    }\n    cout << low;\n}\n",
    "trace": [
      "两天运完 [1,2,3,4]，搜索范围 [4,10]。试 7 需要 2 天，上界降至 7。",
      "试 5 时装成 [1,2]、[3]、[4]，需 3 天，下界升至 6。试 6 可行，上下界合于 6。"
    ],
    "time": "O(n log(S+1))，S 为总重量，每次检查扫描 n 件。",
    "space": "O(n)，保存重量序列。"
  },
  {
    "method": "输入已经是层序，可以直接数层。非空根构成第一层，每轮为当前层的每个非空节点读取至多两个孩子，只把非空孩子计入下一层。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    string value;\n    if (!(cin>>value) || value==\"#\") { cout<<0; return 0; }\n    // 根 3 使 layer=1。处理第一层读到 9、20，children=2，depth=1。\n    int depth=0, layer=1;\n    while (layer>0) {\n        ++depth;\n        int children=0;\n        for (int i=0;i<2*layer;++i) if (cin>>value && value!=\"#\") ++children;\n        // 第二层读到 #、#、15、7，下一层仍有 2 项。第三层无孩子，layer 归零，depth=3。\n        layer=children;\n    }\n    cout << depth;\n}\n",
    "trace": [
      "根 3 使 layer=1。处理第一层读到 9、20，children=2，depth=1。",
      "第二层读到 #、#、15、7，下一层仍有 2 项。第三层无孩子，layer 归零，depth=3。"
    ],
    "time": "O(n)，逐层读取节点与空标记。",
    "space": "O(1)，仅保存计数与一个定长整数标签。"
  },
  {
    "method": "队列只保存非空节点。每轮先取本层长度，逐一打印并读取其孩子。若还有下一层，才输出层分隔符。",
    "code": "#include <iostream>\n#include <string>\n#include <queue>\n\nusing namespace std;\n\nint main() {\n    string root;\n    if (!(cin>>root) || root==\"#\") { cout<<\"EMPTY\"; return 0; }\n    // 队列从 [1] 开始，打印 1 后加入 2、3，输出层分隔符。\n    queue<string> nodes; nodes.push(root);\n    while (!nodes.empty()) {\n        // 第二层固定处理两项。2 的孩子为 #、4，留下 [4]。随后打印第三层，结果 1 / 2 3 / 4。\n        int level=nodes.size();\n        while (level--) {\n            cout << nodes.front() << ' '; nodes.pop();\n            for (int i=0;i<2;++i) {\n                string child;\n                if (cin>>child && child!=\"#\") nodes.push(child);\n            }\n        }\n        if (!nodes.empty()) cout << \"/ \";\n    }\n}\n",
    "trace": [
      "队列从 [1] 开始，打印 1 后加入 2、3，输出层分隔符。",
      "第二层固定处理两项。2 的孩子为 #、4，留下 [4]。随后打印第三层，结果 1 / 2 3 / 4。"
    ],
    "time": "O(n)，每个节点入队、出队各一次。",
    "space": "O(w)，w 为最大层宽，节点值按固定字长计。"
  },
  {
    "method": "队列保存根到待处理节点的路径和。每个非空孩子继承父节点累计和并加入自身值。两个孩子都为空或省略时，才把该节点作为叶子核对目标。",
    "code": "#include <iostream>\n#include <string>\n#include <queue>\n\nusing namespace std;\n\nint main() {\n    long long target; string root; cin >> target >> root;\n    // 根路径和为 1。两个孩子入队后，sums 为 [3,4]。\n    queue<long long> sums;\n    if (root!=\"#\") sums.push(stoll(root));\n    while (!sums.empty()) {\n        auto sum=sums.front(); sums.pop();\n        bool leaf=true;\n        for (int i=0;i<2;++i) {\n            string child;\n            if (cin>>child && child!=\"#\") { leaf=false; sums.push(sum+stoll(child)); }\n        }\n        // 弹出和 3，加入孩子 4 后路径和为 7。和 4 的叶子不匹配，和 7 的叶子匹配，输出 YES。\n        if (leaf && sum==target) { cout<<\"YES\"; return 0; }\n    }\n    cout << \"NO\";\n}\n",
    "trace": [
      "根路径和为 1。两个孩子入队后，sums 为 [3,4]。",
      "弹出和 3，加入孩子 4 后路径和为 7。和 4 的叶子不匹配，和 7 的叶子匹配，输出 YES。"
    ],
    "time": "O(n)，最多检查所有节点。",
    "space": "O(w)，w 为最大层宽，队列保存路径和。"
  },
  {
    "method": "逐格扫描，遇到未访问的陆地就给岛屿数加一。从该格开始做广度优先搜索，每次检查上、下、左、右四个相邻位置。陆地入队时就改成水，防止重复入队。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <iterator>\n#include <queue>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    vector<string> grid{istream_iterator<string>(cin), {}};\n    int count=0, rows=grid.size(), cols=grid.front().size();\n    int dr[]={-1,1,0,0}, dc[]={0,0,-1,1};\n    for (int r=0;r<rows;++r) for (int c=0;c<cols;++c) {\n        if (grid[r][c]!='1') continue;\n        // 从 (0,0) 启动搜索，count=1，依次标记相连的 (0,1)、(1,1)。\n        ++count;\n        queue<pair<int,int>> q; q.emplace(r,c); grid[r][c]='0';\n        while (!q.empty()) {\n            auto cell=q.front(); q.pop();\n            for (int d=0;d<4;++d) {\n                int y=cell.first+dr[d], x=cell.second+dc[d];\n                if (y>=0 && x>=0 && y<rows && x<cols && grid[y][x]=='1') {\n                    // 剩余 (2,2) 仅与上一块对角相邻。扫描到它时另开搜索，count=2。\n                    grid[y][x]='0'; q.emplace(y,x);\n                }\n            }\n        }\n    }\n    cout << count;\n}\n",
    "trace": [
      "从 (0,0) 启动搜索，count=1，依次标记相连的 (0,1)、(1,1)。",
      "剩余 (2,2) 仅与上一块对角相邻。扫描到它时另开搜索，count=2。"
    ],
    "time": "O(RC)，每个网格位置最多访问一次。",
    "space": "O(RC)，网格和搜索队列。"
  },
  {
    "method": "定位 S 并将距离设为零。按队列顺序扩展四邻格，跳过墙和已访问位置。第一次取出 E 时返回距离，队列耗尽则输出 −1。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <iterator>\n#include <queue>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    vector<string> maze{istream_iterator<string>(cin), {}};\n    int rows=maze.size(), cols=maze.front().size();\n    vector<vector<int>> dist(rows,vector<int>(cols,-1));\n    queue<pair<int,int>> q;\n    for (int r=0;r<rows;++r) for (int c=0;c<cols;++c)\n        if (maze[r][c]=='S') { q.emplace(r,c); dist[r][c]=0; }\n    // 起点 (0,0) 距离 0，右侧有墙，先向下到 (1,0)，距离 1。\n    int dr[]={-1,1,0,0}, dc[]={0,0,-1,1};\n    while (!q.empty()) {\n        auto cell=q.front(); q.pop();\n        int r=cell.first,c=cell.second;\n        if (maze[r][c]=='E') { cout<<dist[r][c]; return 0; }\n        for (int d=0;d<4;++d) {\n            int y=r+dr[d],x=c+dc[d];\n            if (y>=0 && x>=0 && y<rows && x<cols && maze[y][x]!='#' && dist[y][x]<0) {\n                // 向右到 (1,1) 写入 2，再向右到 E 写入 3。终点出队时输出 3。\n                dist[y][x]=dist[r][c]+1; q.emplace(y,x);\n            }\n        }\n    }\n    cout << -1;\n}\n",
    "trace": [
      "起点 (0,0) 距离 0，右侧有墙，先向下到 (1,0)，距离 1。",
      "向右到 (1,1) 写入 2，再向右到 E 写入 3。终点出队时输出 3。"
    ],
    "time": "O(RC)，每格最多扩展四条边。",
    "space": "O(RC)，地图、距离表和队列。"
  },
  {
    "method": "令零阶和一阶的方案数都为一。自二阶起依次相加前两项，先保存新值再滚动覆盖，只需两个历史状态。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    // 第 0、1 阶的方案数均为 1。到第 2 阶时 next=1+1=2。\n    long long previous=1, current=1;\n    for (int step=2;step<=n;++step) {\n        long long next=previous+current;\n        // 第 3 阶得到 1+2=3，第 4 阶得到 2+3=5，返回 current。\n        previous=current; current=next;\n    }\n    cout << current;\n}\n",
    "trace": [
      "第 0、1 阶的方案数均为 1。到第 2 阶时 next=1+1=2。",
      "第 3 阶得到 1+2=3，第 4 阶得到 2+3=5，返回 current。"
    ],
    "time": "O(n)，每阶一次转移。",
    "space": "O(1)，两个历史值。"
  },
  {
    "method": "逐行读入，cost[c] 在覆盖前代表上方最优值，cost[c−1] 在覆盖后代表左方最优值。首行、首列分别只从唯一前驱转移。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <sstream>\n\nusing namespace std;\n\nint main() {\n    string line;\n    vector<long long> cost;\n    while (getline(cin,line)) {\n        istringstream input(line); size_t col=0;\n        for (long long value; input>>value; ++col) {\n            // 首行扫描后 cost=[1,4,5]，只能一直向右。\n            if (col==cost.size()) cost.push_back(value+(col ? cost.back() : 0));\n            else if (col==0) cost[col]+=value;\n            // 第二行依次更新为 [2,7,6]。第三行变为 [6,8,7]。右下角取上方 6 加 1，输出 7。\n            else cost[col]=value+min(cost[col],cost[col-1]);\n        }\n    }\n    cout << cost.back();\n}\n",
    "trace": [
      "首行扫描后 cost=[1,4,5]，只能一直向右。",
      "第二行依次更新为 [2,7,6]。第三行变为 [6,8,7]。右下角取上方 6 加 1，输出 7。"
    ],
    "time": "O(RC)，每格一次更新。",
    "space": "O(C)，一行输入文本及 C 个累计值，整数按固定字长计。"
  },
  {
    "method": "依次比较跳过当前项得到的 previous，与选取当前项得到的 older+value。更新前先保存最大值，再依次移动两个历史状态。",
    "code": "#include <iostream>\n#include <string>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    // 读 2、7 后 previous 依次为 2、7。读 9 时比较 7 与 2+9，取 11。\n    long long older=0,previous=0;\n    for (long long value;cin>>value;) {\n        long long next=max(previous,older+value);\n        // 再读 3 时比较 11 与 7+3，仍取 11。读 1 时比较 11 与 11+1，最终取 12。\n        older=previous; previous=next;\n    }\n    cout << previous;\n}\n",
    "trace": [
      "读 2、7 后 previous 依次为 2、7。读 9 时比较 7 与 2+9，取 11。",
      "再读 3 时比较 11 与 7+3，仍取 11。读 1 时比较 11 与 11+1，最终取 12。"
    ],
    "time": "O(n)，每项一次取舍。",
    "space": "O(1)，仅保留两个前缀状态。"
  },
  {
    "method": "先用映射计数，再将不同词和对应次数放进数组。比较器先看次数是否不同，再以字典序解决并列，取排序后的前 k 项。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <map>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    int k; cin >> k;\n    map<string,int> hits;\n    // 词频为 b:2、a:2、c:1。k=2。\n    for (string w;cin>>w;) ++hits[w];\n    vector<pair<string,int>> words(hits.begin(),hits.end());\n    sort(words.begin(),words.end(),[](const auto& a,const auto& b){\n        // a 与 b 同频，按字典序得到 [a,b,c]。取前两项输出 a b。\n        if (a.second!=b.second) return a.second>b.second;\n        return a.first<b.first;\n    });\n    for (int i=0;i<k;++i) cout << words[i].first << ' ';\n}\n",
    "trace": [
      "词频为 b:2、a:2、c:1。k=2。",
      "a 与 b 同频，按字典序得到 [a,b,c]。取前两项输出 a b。"
    ],
    "time": "O(L·(n log(u+1)+u log(u+1)))，n 个词、u 个不同词、最长词长 L。",
    "space": "O(uL)，保存不同词及其计数。"
  },
  {
    "method": "右端加入一个词时扣减该词的缺口。所有需求满足后反复收紧左端，移走必要词时停止。只在长度严格更小时更新，保留最靠左的平局答案。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <map>\n#include <iterator>\n#include <sstream>\n\nusing namespace std;\n\nint main() {\n    string line; getline(cin,line);\n    istringstream input(line);\n    vector<string> words{istream_iterator<string>(input), {}};\n    map<string,int> needed;\n    // 缺 a、b 各一次。右端到下标 2 时 missing 归零，首次记录 [0,2]。移出 a 后失效。\n    int missing=0;\n    for (string w;cin>>w;) { ++needed[w]; ++missing; }\n    int left=0, first=-1, last=-1;\n    for (int right=0;right<int(words.size());++right) {\n        if (needed[words[right]] > 0) --missing;\n        --needed[words[right]];\n        while (missing==0 && left<=right) {\n            // 右端到 3 补回 a，收紧到 [2,3]。末尾 b 又得到 [3,4]，同为长度 2，保留更早的 [2,3]。\n            if (first<0 || right-left<last-first) { first=left; last=right; }\n            if (++needed[words[left++]]>0) ++missing;\n        }\n    }\n    cout << first << ' ' << last;\n}\n",
    "trace": [
      "缺 a、b 各一次。右端到下标 2 时 missing 归零，首次记录 [0,2]。移出 a 后失效。",
      "右端到 3 补回 a，收紧到 [2,3]。末尾 b 又得到 [3,4]，同为长度 2，保留更早的 [2,3]。"
    ],
    "time": "O(L·(n+m)·log(u+1))，文章 n 词、目标 m 词、共 u 种词，最长词长 L。",
    "space": "O((n+u)L)，保存文章及词频差额。"
  },
  {
    "method": "将 x、y 声明为私有成员，在构造函数的成员初始化列表中直接初始化。每读一对坐标，就创建一个新的 Point，调用只读成员函数输出这两个坐标。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    class Point {\n        double x,y;\n    public:\n        // 首行令 x=1、y=2，通过 print 输出 1 2。\n        Point(double a,double b):x(a),y(b){}\n        void print() const {cout<<x<<' '<<y<<' ';}\n    };\n    // 第二轮新对象保存 3、4，继续输出 3 4。\n    for (double x,y;cin>>x>>y;) Point(x,y).print();\n}\n",
    "trace": [
      "首行令 x=1、y=2，通过 print 输出 1 2。",
      "第二轮新对象保存 3、4，继续输出 3 4。"
    ],
    "time": "O(n)，n 对坐标。",
    "space": "O(1)，每次仅创建一个点。"
  },
  {
    "method": "使用 stack 的 emplace 和 pop 对应创建与销毁，避免为入栈生成额外的临时 Point。每步执行后输出构造和析构函数共同维护的静态计数。",
    "code": "#include <iostream>\n#include <string>\n#include <stack>\n\nusing namespace std;\n\nstruct Point {\n    inline static int live=0;\n    Point(){++live;}\n    ~Point(){--live;}\n};\n\nint main() {\n    stack<Point> live;\n    for (char op;cin>>op;) {\n        // 开始 live=0，两次 + 依次构造两个实例，计数变为 1、2。\n        if (op=='+') live.emplace(); else live.pop();\n        // − 弹栈析构后变为 1，最后 + 再变为 2，每步依次输出 1 2 1 2。\n        cout << Point::live << ' ';\n    }\n}\n",
    "trace": [
      "开始 live=0，两次 + 依次构造两个实例，计数变为 1、2。",
      "− 弹栈析构后变为 1，最后 + 再变为 2，每步依次输出 1 2 1 2。"
    ],
    "time": "O(n)，n 次栈操作。",
    "space": "O(h)，h 为同时存活的最多对象数。"
  },
  {
    "method": "用标签决定接下来读入 int 还是 double，再将两个同类型变量传给同名 sum。由实参静态类型触发对应重载。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint sum(int a,int b){return a+b;}\ndouble sum(double a,double b){return a+b;}\n\nint main() {\n    char type; cin>>type;\n    // 首项 D 决定输出类型标签并进入浮点分支。\n    cout<<type<<' ';\n    if (type=='I') { int a,b; cin>>a>>b; cout<<sum(a,b); }\n    // a=2.5、b=3.5，sum(double,double) 得到 6，输出 D 6。\n    else { double a,b; cin>>a>>b; cout<<sum(a,b); }\n}\n",
    "trace": [
      "首项 D 决定输出类型标签并进入浮点分支。",
      "a=2.5、b=3.5，sum(double,double) 得到 6，输出 D 6。"
    ],
    "time": "O(1)，固定两个数。",
    "space": "O(1)。"
  },
  {
    "method": "操作日志已经给出事件类别。依次读取操作标签，分别统计 new、copy、assign 的次数。输出固定按直接构造、复制构造、赋值排列，不依赖日志首次出现顺序。",
    "code": "#include <iostream>\n#include <string>\n#include <map>\n\nusing namespace std;\n\nint main() {\n    // 三个槽初始为 0，new 使直接构造计数变为 1。\n    map<string,int> count;\n    // copy 和 assign 分别把对应槽加到 1，按固定次序输出 1 1 1。\n    for (string op;cin>>op;) ++count[op];\n    cout<<count[\"new\"]<<' '<<count[\"copy\"]<<' '<<count[\"assign\"];\n}\n",
    "trace": [
      "三个槽初始为 0，new 使直接构造计数变为 1。",
      "copy 和 assign 分别把对应槽加到 1，按固定次序输出 1 1 1。"
    ],
    "time": "O(n)，事件类别固定。",
    "space": "O(1)，最多三个计数。"
  },
  {
    "method": "给两个点分别读入坐标。加法运算符构造坐标和，流插入运算符负责括号、逗号和空格并返回输出流。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nstruct Point {\n    long long x,y;\n    Point operator+(Point other) const {return {x+other.x,y+other.y};}\n};\nostream& operator<<(ostream& out,Point p){return out<<'('<<p.x<<\", \"<<p.y<<')';}\n\nint main() {\n    // 读入 a=(1,2)、b=(3,4)。\n    Point a,b; cin>>a.x>>a.y>>b.x>>b.y;\n    // 相加得到 (1+3,2+4)=(4,6)，流运算符打印 (4, 6)。\n    cout << a+b;\n}\n",
    "trace": [
      "读入 a=(1,2)、b=(3,4)。",
      "相加得到 (1+3,2+4)=(4,6)，流运算符打印 (4, 6)。"
    ],
    "time": "O(1)，固定四个坐标。",
    "space": "O(1)。"
  },
  {
    "method": "分别实现圆和矩形的面积虚函数。按当前形状读取尺寸后，让基类指针指向本轮仍存活的对象，通过指针调用并固定打印两位小数。",
    "code": "#include <iostream>\n#include <string>\n#include <iomanip>\n\nusing namespace std;\n\nint main() {\n    struct Shape { virtual double area() const=0; };\n    struct Circle:Shape { double r; double area() const override {return 3.141592653589793*r*r;} };\n    struct Rect:Shape { double w,h; double area() const override {return w*h;} };\n    cout << fixed << setprecision(2);\n    for (char kind;cin>>kind;) {\n        Circle circle; Rect rect; Shape* shape;\n        // C 1 使 shape 指向圆，面积为 π×1²，保留两位得到 3.14。\n        if (kind=='C') {cin>>circle.r; shape=&circle;}\n        else {cin>>rect.w>>rect.h; shape=&rect;}\n        // R 2 3 使 shape 指向矩形，面积为 6，输出 6.00。\n        cout<<shape->area()<<' ';\n    }\n}\n",
    "trace": [
      "C 1 使 shape 指向圆，面积为 π×1²，保留两位得到 3.14。",
      "R 2 3 使 shape 指向矩形，面积为 6，输出 6.00。"
    ],
    "time": "O(n)，n 个形状。",
    "space": "O(1)，逐个计算。"
  },
  {
    "method": "先保存类型标签与数值文本，类型不一致直接输出 MISMATCH。标签相同时再按对应类型转换两个值并调用同一模板。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\ntemplate<class T> T myMax(T a,T b){return a<b ? b : a;}\n\nint main() {\n    char left,right; string a,b;\n    // 读取两个标签均为 I，且 a、b 分别为文本 3、9。\n    cin>>left>>a>>right>>b;\n    if (left!=right) cout<<\"MISMATCH\";\n    // 转换为整数后 myMax 比较 3<9，返回 9。\n    else if (left=='I') cout<<myMax(stoi(a),stoi(b));\n    else cout<<myMax(stod(a),stod(b));\n}\n",
    "trace": [
      "读取两个标签均为 I，且 a、b 分别为文本 3、9。",
      "转换为整数后 myMax 比较 3<9，返回 9。"
    ],
    "time": "O(1)，固定两个机器数值。",
    "space": "O(1)，按定长数值文本计。"
  },
  {
    "method": "在更新成员之前创建两个 Lambda，一个捕获当前对象的地址，另一个保存当前对象的副本。更新后分别调用两个闭包，先输出新值，再输出副本中的旧值。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    struct Item {\n        int value;\n        void compare(int next) {\n            auto live=[this]{return value;};\n            // 两个闭包在 value=2 时创建。snapshot 的副本中保存 2。\n            auto snapshot=[*this]{return value;};\n            // 原成员改为 9，live() 读取当前的 9，snapshot() 仍返回 2。\n            value=next;\n            cout<<live()<<' '<<snapshot();\n        }\n    };\n    Item item; int next; cin>>item.value>>next; item.compare(next);\n}\n",
    "trace": [
      "两个闭包在 value=2 时创建。snapshot 的副本中保存 2。",
      "原成员改为 9，live() 读取当前的 9，snapshot() 仍返回 2。"
    ],
    "time": "O(1)，固定一次捕获实验。",
    "space": "O(1)，两个闭包及一个对象。"
  },
  {
    "method": "读完整个序列，先用小于比较器排序并输出，再用大于比较器排序并输出。相等值保留原有个数。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <iterator>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{istream_iterator<int>(cin), {}};\n    // 第一轮将 [2,5,1,5] 升序排列，先输出 1 2 5 5。\n    sort(a.begin(),a.end(),[](int x,int y){return x<y;});\n    // 第二轮使用降序比较器得到 [5,5,2,1]，两个 5 都保留。\n    for (int x:a) cout<<x<<' ';\n    sort(a.begin(),a.end(),[](int x,int y){return x>y;});\n    for (int x:a) cout<<x<<' ';\n}\n",
    "trace": [
      "第一轮将 [2,5,1,5] 升序排列，先输出 1 2 5 5。",
      "第二轮使用降序比较器得到 [5,5,2,1]，两个 5 都保留。"
    ],
    "time": "O(n log(n+1))，两轮排序。",
    "space": "O(n)，数组及排序调用栈。"
  },
  {
    "method": "将同一对外部变量依次传给按值和按引用的交换函数。两次都在调用结束后打印外部变量，按值实验不会改变第二次实验的起点。",
    "code": "#include <iostream>\n#include <string>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    auto byValue=[](int a,int b){swap(a,b);};\n    auto byRef=[](int& a,int& b){swap(a,b);};\n    int a,b; cin>>a>>b;\n    // 开始 a=3、b=8，按值交换只改形参，因此第一次仍输出 3 8。\n    byValue(a,b); cout<<a<<' '<<b<<' ';\n    // 引用指向原变量，第二次交换后 a=8、b=3，输出 8 3。\n    byRef(a,b); cout<<a<<' '<<b;\n}\n",
    "trace": [
      "开始 a=3、b=8，按值交换只改形参，因此第一次仍输出 3 8。",
      "引用指向原变量，第二次交换后 a=8、b=3，输出 8 3。"
    ],
    "time": "O(1)。",
    "space": "O(1)。"
  },
  {
    "method": "工厂每次返回一个新的独占指针。将它移动给接收者后，先通过接收者读取 val，再检查原指针是否为空。",
    "code": "#include <iostream>\n#include <string>\n#include <memory>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    struct Item {int val;};\n    auto create=[](int value){return make_unique<Item>(Item{value});};\n    for (int value;cin>>value;) {\n        // 第一轮 source 管理 val=7，移动后 receiver 读到 7，source 为空，输出 7 1。\n        auto source=create(value);\n        // 第二轮对 −2 重复转移，receiver 读到 −2，源指针检查仍为 1。\n        auto receiver=move(source);\n        cout<<receiver->val<<' '<<(source==nullptr)<<' ';\n    }\n}\n",
    "trace": [
      "第一轮 source 管理 val=7，移动后 receiver 读到 7，source 为空，输出 7 1。",
      "第二轮对 −2 重复转移，receiver 读到 −2，源指针检查仍为 1。"
    ],
    "time": "O(n)，n 个输入依次创建、移动和释放。",
    "space": "O(1)，每次只管理一个对象。"
  },
  {
    "method": "让 a 成为初始对象唯一的所有者，b 为空。根据输入执行复制赋值或移动赋值。操作后分别调用 a 和 b 的 use_count() 取得强引用计数。",
    "code": "#include <iostream>\n#include <string>\n#include <memory>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    string op; cin>>op;\n    // a 初始强计数 1，b 为空。\n    auto a=make_shared<int>(1);\n    shared_ptr<int> b;\n    // COPY 执行 b=a。两者共享控制块，各自查询都得到 2。\n    if (op==\"COPY\") b=a; else b=move(a);\n    cout<<a.use_count()<<' '<<b.use_count();\n}\n",
    "trace": [
      "a 初始强计数 1，b 为空。",
      "COPY 执行 b=a。两者共享控制块，各自查询都得到 2。"
    ],
    "time": "O(1)。",
    "space": "O(1)，两个指针及一个共享对象。"
  },
  {
    "method": "A 通过强引用持有 B。若 B 也强持有 A，移除外部所有者后两者仍互相持有，无对象析构。若 B 使用弱引用，则两个对象都能析构。直接根据回边类型输出 0 或 2。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    // 输入 WEAK 表示 B 到 A 的回边不增加 A 的强计数。\n    string edge; cin>>edge;\n    // 强环中两个对象互相保活。弱回边允许析构沿 A 到 B 传播。\n    // 外部拥有者释放后 A 可以析构，A 的强边随之释放 B，最终两个对象都析构。\n    cout<<(edge==\"WEAK\" ? 2 : 0);\n}\n",
    "trace": [
      "输入 WEAK 表示 B 到 A 的回边不增加 A 的强计数。",
      "外部拥有者释放后 A 可以析构，A 的强边随之释放 B，最终两个对象都析构。"
    ],
    "time": "O(1)，两个对象的关系固定。",
    "space": "O(1)。"
  },
  {
    "method": "每组输入独立计算。插入后的大小总是原大小加一。在题设 size≤capacity 下，只有原大小恰等于容量时才必须扩容。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    // 第一行 size=0、capacity=0，没有空槽。插入后大小为 1，输出 1 YES。\n    for (long long size,capacity;cin>>size>>capacity;)\n        // 第二行 size=1、capacity=4，尚有三个空槽，插入后输出 2 NO。\n        cout<<size+1<<' '<<(size==capacity ? \"YES\" : \"NO\")<<' ';\n}\n",
    "trace": [
      "第一行 size=0、capacity=0，没有空槽。插入后大小为 1，输出 1 YES。",
      "第二行 size=1、capacity=4，尚有三个空槽，插入后输出 2 NO。"
    ],
    "time": "O(n)，n 行测量记录。",
    "space": "O(1)。"
  },
  {
    "method": "把每个数同时推入四个容器，分别按队首、栈顶、最大堆顶和最小堆顶连续取值并弹出，直至各自清空。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <queue>\n#include <stack>\n#include <functional>\n\nusing namespace std;\n\nint main() {\n    queue<int> fifo; stack<int> lifo; priority_queue<int> largest;\n    priority_queue<int,vector<int>,greater<int>> smallest;\n    // 将 2、5、1、5 放入四个容器。队列和栈分别输出 2 5 1 5 和 5 1 5 2。\n    for (int x;cin>>x;) {fifo.push(x); lifo.push(x); largest.push(x); smallest.push(x);}\n    while (!fifo.empty()) {cout<<fifo.front()<<' '; fifo.pop();}\n    while (!lifo.empty()) {cout<<lifo.top()<<' '; lifo.pop();}\n    // 大顶堆弹出 5 5 2 1，小顶堆弹出 1 2 5 5。相同值各自占一项。\n    while (!largest.empty()) {cout<<largest.top()<<' '; largest.pop();}\n    while (!smallest.empty()) {cout<<smallest.top()<<' '; smallest.pop();}\n}\n",
    "trace": [
      "将 2、5、1、5 放入四个容器。队列和栈分别输出 2 5 1 5 和 5 1 5 2。",
      "大顶堆弹出 5 5 2 1，小顶堆弹出 1 2 5 5。相同值各自占一项。"
    ],
    "time": "O(n log(n+1))，两个堆分别插入和弹出 n 项。",
    "space": "O(n)，四种容器各存 n 项。"
  },
  {
    "method": "读到左括号就入栈。右括号遇空栈立即失败，否则弹栈。整行结束后根据是否还剩未闭合括号给出结果。",
    "code": "#include <iostream>\n#include <string>\n#include <stack>\n\nusing namespace std;\n\nint main() {\n    string line; getline(cin,line);\n    stack<char> open;\n    for (char c:line) {\n        // 读前两个左括号，栈深从 0 到 1 再到 2。\n        if (c=='(') open.push(c);\n        else if (open.empty()) {cout<<\"NO\"; return 0;}\n        // 随后两个右括号令栈深回到 0。最后一对令栈深 0→1→0，输出 YES。\n        else open.pop();\n    }\n    cout<<(open.empty() ? \"YES\" : \"NO\");\n}\n",
    "trace": [
      "读前两个左括号，栈深从 0 到 1 再到 2。",
      "随后两个右括号令栈深回到 0。最后一对令栈深 0→1→0，输出 YES。"
    ],
    "time": "O(n)，每个括号处理一次。",
    "space": "O(n)，输入和未闭合括号栈。"
  },
  {
    "method": "将单词作为 map 的键并逐次递增。输入结束后按 map 的遍历顺序输出键和值，自动得到字典序。",
    "code": "#include <iostream>\n#include <string>\n#include <map>\n\nusing namespace std;\n\nint main() {\n    map<string,int> count;\n    // 读 tea、jam 后，两词计数各为 1。再读 tea，计数增至 2。\n    for (string word;cin>>word;) ++count[word];\n    // 按键迭代时 jam 在前，输出 jam 1 tea 2。\n    for (const auto& entry:count) cout<<entry.first<<' '<<entry.second<<' ';\n}\n",
    "trace": [
      "读 tea、jam 后，两词计数各为 1。再读 tea，计数增至 2。",
      "按键迭代时 jam 在前，输出 jam 1 tea 2。"
    ],
    "time": "O(nL log(u+1))，n 个词、u 个不同词、最长词长 L。",
    "space": "O(uL)，有序词频表。"
  },
  {
    "method": "遍历向量。遇到偶数，就把迭代器更新为 erase 的返回值，继续检查新的当前位置。只有保留元素时才递增迭代器。最终为空时输出 EMPTY。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <iterator>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{istream_iterator<int>(cin), {}};\n    // 删除 4 后 it 指向移到首位的 2。再删 2，it 指向 3。\n    for (auto it=a.begin();it!=a.end();) {\n        // 保留 3 并递增，删除 6 后检查 1。最终数组只剩 [3,1]。\n        if (*it%2==0) it=a.erase(it); else ++it;\n    }\n    if (a.empty()) cout<<\"EMPTY\";\n    for (int x:a) cout<<x<<' ';\n}\n",
    "trace": [
      "删除 4 后 it 指向移到首位的 2。再删 2，it 指向 3。",
      "保留 3 并递增，删除 6 后检查 1。最终数组只剩 [3,1]。"
    ],
    "time": "O(n²)，反复从 vector 中部擦除可能多次搬移后缀。",
    "space": "O(n)，输入数组。擦除循环额外 O(1)。"
  },
  {
    "method": "期望编号分别从 1 和 n + 1 开始。按观测值所属范围，核对对应线程的下一个期望编号，再让该线程的编号加 1。最后确认两条序列都已完整输出。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    int n; cin>>n;\n    // n=3 时游标起点 (1,4)。读 1、4、2 后，依次推进到 (2,4)、(2,5)、(3,5)。\n    int nextA=1,nextB=n+1;\n    bool ok=true;\n    for (int x;cin>>x;) {\n        int& next=x<=n ? nextA : nextB;\n        // 再读 5、6、3，游标最终为 (4,7)，没有顺序冲突，输出 YES。\n        if (x!=next) ok=false;\n        ++next;\n    }\n    cout<<(ok && nextA==n+1 && nextB==2*n+1 ? \"YES\" : \"NO\");\n}\n",
    "trace": [
      "n=3 时游标起点 (1,4)。读 1、4、2 后，依次推进到 (2,4)、(2,5)、(3,5)。",
      "再读 5、6、3，游标最终为 (4,7)，没有顺序冲突，输出 YES。"
    ],
    "time": "O(n)，处理 2n 个观测。",
    "space": "O(1)，两个游标和一个标志。"
  },
  {
    "method": "依次累加 n 个线程的成功自增次数。再读取观测总数，与期望值进行比较。最后一个观测值不能参与之前的累加。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    int n; cin>>n;\n    // total 初始为 0，前两份 50000 让它依次变成 50000、100000。\n    long long total=0, observed;\n    for (int i=0;i<n;++i) { long long x; cin>>x; total+=x; }\n    // 后两份使总数达到 200000，与 observed=200000 一致，输出 200000 YES。\n    cin>>observed;\n    cout<<total<<' '<<(total==observed ? \"YES\" : \"NO\");\n}\n",
    "trace": [
      "total 初始为 0，前两份 50000 让它依次变成 50000、100000。",
      "后两份使总数达到 200000，与 observed=200000 一致，输出 200000 YES。"
    ],
    "time": "O(n)，读取 各线程的 n 个计数。",
    "space": "O(1)，流式累加。"
  },
  {
    "method": "如果已有写者，新的读写请求都不能立即通过。若没有写者，可以允许新读者进入。写请求还必须确认读者数为 0。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    int readers,writers; char request;\n    // 读者数 3、写者数 0，请求为 R。\n    cin>>readers>>writers>>request;\n    // writers==0 为真，读请求允许与现有读者并存，allowed 为真，输出 YES。\n    bool allowed=writers==0 && (request=='R' || readers==0);\n    cout<<(allowed ? \"YES\" : \"NO\");\n}\n",
    "trace": [
      "读者数 3、写者数 0，请求为 R。",
      "writers==0 为真，读请求允许与现有读者并存，allowed 为真，输出 YES。"
    ],
    "time": "O(1)。",
    "space": "O(1)。"
  },
  {
    "method": "读取全部编号后排序，同时检查总数与 n 一致。排序后下标 i 的值必须正好为 i，越界、重复和缺失都无法通过。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <iterator>\n\nusing namespace std;\n\nint main() {\n    int n; cin>>n;\n    vector<int> ids{istream_iterator<int>(cin), {}};\n    // n=4，[2,0,3,1] 排序后为 [0,1,2,3]。\n    sort(ids.begin(),ids.end());\n    // 长度为 4，各位置的值都等于下标，ok 始终为真。\n    bool ok=int(ids.size())==n;\n    for (int i=0;i<int(ids.size());++i) if (ids[i]!=i) ok=false;\n    cout<<(ok ? \"YES\" : \"NO\");\n}\n",
    "trace": [
      "n=4，[2,0,3,1] 排序后为 [0,1,2,3]。",
      "长度为 4，各位置的值都等于下标，ok 始终为真。"
    ],
    "time": "O(m log(m+1))，m 为读到的编号数。",
    "space": "O(m)，保存 m 个实际编号。"
  },
  {
    "method": "利用记录按时刻递增的前提，超过截止时刻即可结束扫描。在截止或之前遇到第一个真状态立即输出时刻，否则输出 TIMEOUT。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    int deadline; cin>>deadline;\n    // 截止时刻 10。第一项 t=3、ready=0，仍需等待。\n    for (int t,ready;cin>>t>>ready;) {\n        if (t>deadline) break;\n        // 第二项 t=8、ready=1，未超时，立即输出 8。\n        if (ready) {cout<<t; return 0;}\n    }\n    cout<<\"TIMEOUT\";\n}\n",
    "trace": [
      "截止时刻 10。第一项 t=3、ready=0，仍需等待。",
      "第二项 t=8、ready=1，未超时，立即输出 8。"
    ],
    "time": "O(m)，最多扫描 m 条事件。",
    "space": "O(1)，当前时刻、状态和截止值。"
  },
  {
    "method": "先读取阈值，再按原顺序依次比较每个分数。使用大于等于，确保边界恰等于阈值的任务判为通过。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    // threshold=0.5。0.3 小于阈值，先输出 0。\n    double threshold; cin>>threshold;\n    // 0.5 恰好达标、0.9 超过阈值，依次输出 1 1。\n    for (double value;cin>>value;) cout<<(value>=threshold)<<' ';\n}\n",
    "trace": [
      "threshold=0.5。0.3 小于阈值，先输出 0。",
      "0.5 恰好达标、0.9 超过阈值，依次输出 1 1。"
    ],
    "time": "O(n)，n 个分数。",
    "space": "O(1)，按顺序读取和输出。"
  },
  {
    "method": "准备 n 个结果位置。每读一条完成记录，先用 long long 保存参数，再把平方写入编号对应的位置。全部读完后从编号 0 开始逐项输出。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    int n; cin>>n;\n    vector<long long> answers(n);\n    for (int i=0;i<n;++i) {\n        int id; long long x; cin>>id>>x;\n        // 先到的编号 2 写入 4²=16。随后编号 0 写入 (−2)²=4。\n        answers[id]=x*x;\n    }\n    // 编号 1 写入 9 后，按下标 0、1、2 输出 4 9 16。\n    for (auto x:answers) cout<<x<<' ';\n}\n",
    "trace": [
      "先到的编号 2 写入 4²=16。随后编号 0 写入 (−2)²=4。",
      "编号 1 写入 9 后，按下标 0、1、2 输出 4 9 16。"
    ],
    "time": "O(n)，写入和遍历结果各一次。",
    "space": "O(n)，保存 n 个结果。"
  },
  {
    "method": "两位消费者共用一张计数表，因此可以把两行日志作为连续的整数序列读入。先检查编号范围，再增加对应次数，最后检查每个编号的总次数是否恰好为 1。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    int n; cin>>n;\n    vector<int> count(n);\n    bool valid=true;\n    // n=4。首份日志 0、3 让 count 变为 [1,0,0,1]。\n    for (int id;cin>>id;) {\n        if (id<0 || id>=n) valid=false;\n        else ++count[id];\n    }\n    // 第二份日志 1、2 补成 [1,1,1,1]。每项恰为一，输出 YES。\n    for (int hits:count) if (hits!=1) valid=false;\n    cout<<(valid ? \"YES\" : \"NO\");\n}\n",
    "trace": [
      "n=4。首份日志 0、3 让 count 变为 [1,0,0,1]。",
      "第二份日志 1、2 补成 [1,1,1,1]。每项恰为一，输出 YES。"
    ],
    "time": "O(n+m)，n 是编号数，m 是日志长度。",
    "space": "O(n)，每个合法编号一个计数器。"
  },
  {
    "method": "让对象析构时递增独立计数器。RESET 释放当前所有者，READ 只检查是否为空。在 main 局部变量自动析构之前输出计数。",
    "code": "#include <iostream>\n#include <string>\n#include <memory>\n\nusing namespace std;\n\nint main() {\n    int destroyed=0;\n    struct Item {int& count; explicit Item(int& n):count(n){} ~Item(){++count;}};\n    // 初始 owner 非空，destroyed=0。首个 READ 输出 LIVE。\n    auto owner=make_unique<Item>(destroyed);\n    for (string op;cin>>op;) {\n        // RESET 触发析构令 destroyed=1，owner 变空。下一次 READ 输出 EMPTY。最后打印 1。\n        if (op==\"RESET\") owner.reset();\n        else cout<<(owner ? \"LIVE\" : \"EMPTY\")<<' ';\n    }\n    cout<<destroyed;\n}\n",
    "trace": [
      "初始 owner 非空，destroyed=0。首个 READ 输出 LIVE。",
      "RESET 触发析构令 destroyed=1，owner 变空。下一次 READ 输出 EMPTY。最后打印 1。"
    ],
    "time": "O(n)，n 条命令。",
    "space": "O(1)，仅一个对象和计数器。"
  },
  {
    "method": "类自己的成员函数可以直接访问这三类成员。外部代码只能访问 public 成员。公有继承下，派生类通过自身对象还可以访问 protected 成员。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    // who=CHILD、access=private，不满足 SELF 或 public 分支。\n    string who,access; cin>>who>>access;\n    // 虽然访问者是派生类，但成员不为 protected，最终 ok=false，输出 NO。\n    bool ok=who==\"SELF\" || access==\"public\" || (who==\"CHILD\" && access==\"protected\");\n    cout<<(ok ? \"YES\" : \"NO\");\n}\n",
    "trace": [
      "who=CHILD、access=private，不满足 SELF 或 public 分支。",
      "虽然访问者是派生类，但成员不为 protected，最终 ok=false，输出 NO。"
    ],
    "time": "O(1)，标签集合固定。",
    "space": "O(1)。"
  },
  {
    "method": "先看参数类型，不同就构成重载。参数相同时再看返回类型，相同是重复声明，不同就是冲突。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    string returnA,paramA,returnB,paramB;\n    // 两行的参数均为 int，因此不能通过参数区分重载。\n    cin>>returnA>>paramA>>returnB>>paramB;\n    if (paramA!=paramB) cout<<\"OVERLOAD\";\n    // 返回类型 int 和 double 不同，排除重复声明，输出 CONFLICT。\n    else cout<<(returnA==returnB ? \"REDECL\" : \"CONFLICT\");\n}\n",
    "trace": [
      "两行的参数均为 int，因此不能通过参数区分重载。",
      "返回类型 int 和 double 不同，排除重复声明，输出 CONFLICT。"
    ],
    "time": "O(1)，声明类型标签固定。",
    "space": "O(1)。"
  },
  {
    "method": "先在 mutable 值捕获闭包内加上增量，打印外部变量。它仍是初值。再在引用捕获闭包中执行相同加法并打印外部变量。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    int value,delta; cin>>value>>delta;\n    int x=value;\n    // x=4，delta=3。copy 将闭包副本加到 7，但外部 x 仍为 4，先打印 4。\n    auto copy=[x,delta]() mutable {x+=delta;};\n    copy(); cout<<x<<' ';\n    // reference 按引用写入外部 x，使其变成 7，第二次打印 7。\n    auto reference=[&x,delta]{x+=delta;};\n    reference(); cout<<x;\n}\n",
    "trace": [
      "x=4，delta=3。copy 将闭包副本加到 7，但外部 x 仍为 4，先打印 4。",
      "reference 按引用写入外部 x，使其变成 7，第二次打印 7。"
    ],
    "time": "O(1)。",
    "space": "O(1)，两个小闭包。"
  },
  {
    "method": "先把每个标签对应到具体表达式。整数加法得到纯右值，std::move 产生将亡值，另外两个具名表达式都是左值。依次输出对应标签。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    // name 既不属于 sum 也不属于 move，是具名变量表达式，输出 LVALUE。\n    for (string tag;cin>>tag;) {\n        if (tag==\"sum\") cout<<\"PRVALUE \";\n        // 第二项 move 表示转换得到的将亡值，输出 XVALUE。\n        else if (tag==\"move\") cout<<\"XVALUE \";\n        else cout<<\"LVALUE \";\n    }\n}\n",
    "trace": [
      "name 既不属于 sum 也不属于 move，是具名变量表达式，输出 LVALUE。",
      "第二项 move 表示转换得到的将亡值，输出 XVALUE。"
    ],
    "time": "O(n)，n 个固定标签。",
    "space": "O(1)。"
  },
  {
    "method": "建立非空源指针。CAST 分支只执行转换并丢弃表达式结果。TRANSFER 分支用转换结果构造目标。最后检查源是否仍拥有对象。",
    "code": "#include <iostream>\n#include <string>\n#include <memory>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    string op; cin>>op;\n    // 创建后 a 持有整数，转为布尔值是真。\n    auto a=make_unique<int>(1);\n    // CAST 仅求值 move(a)，没有构造目标，a 仍非空，输出 YES。\n    if (op==\"CAST\") (void)move(a);\n    else { auto b=move(a); }\n    cout<<(a ? \"YES\" : \"NO\");\n}\n",
    "trace": [
      "创建后 a 持有整数，转为布尔值是真。",
      "CAST 仅求值 move(a)，没有构造目标，a 仍非空，输出 YES。"
    ],
    "time": "O(1)。",
    "space": "O(1)。"
  },
  {
    "method": "先排除独占指针复制这种无法编译的组合。其余复制只可能是共享复制，两个所有者均非空。移动成功时仅目标非空。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    // owner=UNIQUE，op=COPY。\n    string owner,op; cin>>owner>>op;\n    // 独占指针不允许复制，这一组合直接输出 INVALID。\n    if (owner==\"UNIQUE\" && op==\"COPY\") cout<<\"INVALID\";\n    else if (op==\"COPY\") cout<<\"1 1\";\n    else cout<<\"0 1\";\n}\n",
    "trace": [
      "owner=UNIQUE，op=COPY。",
      "独占指针不允许复制，这一组合直接输出 INVALID。"
    ],
    "time": "O(1)。",
    "space": "O(1)。"
  },
  {
    "method": "依次检查环上的 n 条边。若每条边都是强引用，环中的 n 个节点都会保留。只要存在一条弱边，这个单一的环就会断开，最终不再有节点存活。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    int n; cin>>n;\n    // n=3 时 cycle 初始为真。前两条 S 均保留强连接。\n    bool cycle=true;\n    for (int i=0;i<n;++i) {\n        char edge; cin>>edge;\n        // 第三条也是 S，全环仍为强边，因此外部释放后仍有 3 个对象。\n        if (edge=='W') cycle=false;\n    }\n    cout<<(cycle ? n : 0);\n}\n",
    "trace": [
      "n=3 时 cycle 初始为真。前两条 S 均保留强连接。",
      "第三条也是 S，全环仍为强边，因此外部释放后仍有 3 个对象。"
    ],
    "time": "O(n)，检查 n 条边。",
    "space": "O(1)，只保存环是否完整。"
  },
  {
    "method": "按操作选取对应语义。筛选用 erase-remove 保持剩余顺序。队首和最大堆顶分别对应首项和最大值。两种映射查询完成后比较表大小。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <map>\n#include <iterator>\n\nusing namespace std;\n\nint main() {\n    string op; cin>>op;\n    vector<int> a{istream_iterator<int>(cin), {}};\n    if (op==\"FIFO\") cout<<a.front();\n    else if (op==\"HEAP\") cout<<*max_element(a.begin(),a.end());\n    // 选中 ERASE，a 的初值为 [2,3,4,5]。\n    else if (op==\"ERASE\") {\n        // remove_if 将奇数 3、5 稳定前移，erase 截去尾部，输出 3 5。\n        a.erase(remove_if(a.begin(),a.end(),[](int x){return x%2==0;}),a.end());\n        if (a.empty()) cout<<\"EMPTY\";\n        for (int x:a) cout<<x<<' ';\n    } else {\n        map<int,int> table;\n        for (int x:a) {\n            if (op==\"INDEX\") (void)table[x]; else (void)table.find(x);\n        }\n        cout<<table.size();\n    }\n}\n",
    "trace": [
      "选中 ERASE，a 的初值为 [2,3,4,5]。",
      "remove_if 将奇数 3、5 稳定前移，erase 截去尾部，输出 3 5。"
    ],
    "time": "最坏 O(n log(n+1))，INDEX 建表。ERASE、FIFO、HEAP、空表 FIND 含读入均为 O(n)。",
    "space": "O(n)，读入数组及可能建立的映射。"
  },
  {
    "method": "用集合去重有向边，只有首次加入边才增加终点入度。把零入度点依次移除并更新后继，移除数小于顶点总数说明存在有向环。",
    "code": "#include <iostream>\n#include <string>\n#include <map>\n#include <set>\n#include <queue>\n\nusing namespace std;\n\nint main() {\n    map<string,set<string>> edges;\n    map<string,int> degree;\n    for (string a,b;cin>>a>>b;) {\n        degree.emplace(a,0);\n        // A→B 令 B 入度为 1。B→A 再令 A 入度为 1。\n        if (edges[a].insert(b).second) ++degree[b];\n    }\n    queue<string> ready;\n    for (const auto& item:degree) if (!item.second) ready.push(item.first);\n    // 没有零入度点，ready 为空，removed=0 小于 2，输出 CYCLE。\n    size_t removed=0;\n    while (!ready.empty()) {\n        string u=ready.front(); ready.pop(); ++removed;\n        for (const auto& v:edges[u]) if (--degree[v]==0) ready.push(v);\n    }\n    cout<<(removed==degree.size() ? \"ORDERED\" : \"CYCLE\");\n}\n",
    "trace": [
      "A→B 令 B 入度为 1。B→A 再令 A 入度为 1。",
      "没有零入度点，ready 为空，removed=0 小于 2，输出 CYCLE。"
    ],
    "time": "O(ML log(M+2))，M 为输入约束数，锁名长度至多 L。map、set 的比较计入时间。",
    "space": "O((V+E)L)，V 把锁、E 条去重边。"
  },
  {
    "method": "读取记录时用两个严格不等式分别累计高低分。将记录按置信度降序、编号升序排列，先输出全部编号，最后输出两个计数。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    vector<pair<int,double>> records;\n    int high=0,low=0;\n    for (int id;cin>>id;) {\n        double score; cin>>score; records.emplace_back(id,score);\n        // 编号 2 的 0.5 不计数。编号 4 的 0.9 使 high=1，编号 1 的 0.2 使 low=1。\n        high+=score>0.5; low+=score<0.5;\n    }\n    // 降序得到编号 4、2、1，追加计数 1、1。\n    sort(records.begin(),records.end(),[](const auto& a,const auto& b){\n        if (a.second!=b.second) return a.second>b.second;\n        return a.first<b.first;\n    });\n    for (auto item:records) cout<<item.first<<' ';\n    cout<<high<<' '<<low;\n}\n",
    "trace": [
      "编号 2 的 0.5 不计数。编号 4 的 0.9 使 high=1，编号 1 的 0.2 使 low=1。",
      "降序得到编号 4、2、1，追加计数 1、1。"
    ],
    "time": "O(n log(n+1))，排序占主导。",
    "space": "O(n)，保存 n 条记录。"
  },
  {
    "method": "DOUBLE 分支先按 double 转换两个输入并显式调用模板。AUTO 分支先比较标签，不同则输出 FAIL，相同时按共同类型调用。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\ntemplate<class T> T myMax(T a,T b){return a<b ? b : a;}\n\nint main() {\n    string mode,a,b; char typeA,typeB;\n    // 读入 AUTO，实参标签为 I 和 D，数值文本为 1 和 2.5。\n    cin>>mode>>typeA>>a>>typeB>>b;\n    if (mode==\"DOUBLE\") cout<<myMax<double>(stod(a),stod(b));\n    // 两个标签推出不同类型，直接输出 FAIL，不进入取最大值分支。\n    else if (typeA!=typeB) cout<<\"FAIL\";\n    else if (typeA=='I') cout<<myMax(stoi(a),stoi(b));\n    else cout<<myMax(stod(a),stod(b));\n}\n",
    "trace": [
      "读入 AUTO，实参标签为 I 和 D，数值文本为 1 和 2.5。",
      "两个标签推出不同类型，直接输出 FAIL，不进入取最大值分支。"
    ],
    "time": "O(1)，两个固定字长数值及类型标签。",
    "space": "O(1)，按定长数值文本计。"
  },
  {
    "method": "先检查线程开始使用的时刻不早于对象创建时刻，且结束使用的时刻不晚于对象销毁时刻。两项条件均为真且模式为 READ 时，才输出 SAFE。",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    long long birth,end,startUse,endUse; string mode;\n    cin>>birth>>end>>startUse>>endUse>>mode;\n    // 对象寿命为 [0,10)，借用为 [1,10)，左端 0≤1、右端 10≤10，covered 为真。\n    bool covered=birth<=startUse && endUse<=end;\n    // 模式为 READ，覆盖与同步条件均通过，输出 SAFE。\n    cout<<(covered && mode==\"READ\" ? \"SAFE\" : \"UNSAFE\");\n}\n",
    "trace": [
      "对象寿命为 [0,10)，借用为 [1,10)，左端 0≤1、右端 10≤10，covered 为真。",
      "模式为 READ，覆盖与同步条件均通过，输出 SAFE。"
    ],
    "time": "O(1)。",
    "space": "O(1)。"
  }
];
