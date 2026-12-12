const demos = [
  {
    "guide": "示例只演示新数超过最大值的分支。把 `value` 从 7 改为 4，再看 `first` 和 `second` 是否变化。",
    "expected": "7 4",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int first = 4;\n    int second = 1;\n    const int value = 7;\n    if (value > first) {\n        // 先保留旧的最大值。交换这两条赋值语句的顺序会丢失原值。\n        second = first;\n        first = value;\n    }\n    cout << first << \" \" << second;\n}\n",
    "reason": "后续读数不会让已经排在第三位或更低的值升为第二大。因此保留两个值就够了，每个输入只处理一次。",
    "pitfall": "把 0 当作“还没有第二大”会误判全负数输入。另设两个 `bool` 变量记录两个位置是否已经有值。",
    "hint": "如果只读到 `8 8`，第二大存在吗？怎样把“还没找到”与“值恰好为 0”区分开？"
  },
  {
    "guide": "示例只合并一步，依次输出选中的值和两个新下标。把 `right` 的首项从 3 改为 1，预测哪一个下标会增加。",
    "expected": "2 1 0",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> left{2, 8}, right{3, 5};\n    int i = 0, j = 0;\n    // 同值先取左侧。后置自增先用旧下标取值，再把下标加一。\n    int next = left[i] <= right[j] ? left[i++] : right[j++];\n    cout << next << \" \" << i << \" \" << j;\n}\n",
    "reason": "两边的剩余元素各自有序，因此所有候选中最小的值一定在某一边的首位。整个过程对每个元素只读取和输出一次，标准算法 `std::merge` 就利用了这一点。",
    "pitfall": "序列可能一开始就是空的。比较前检查两个下标都有效，再分别处理两边剩余的元素。",
    "hint": "一边先读完后，另一边还有必要继续比较吗？"
  },
  {
    "guide": "把 5 改成 0，跟踪每次写入前的 `write`。最后需要补几个零？",
    "expected": "5 2 0 0",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{0, 5, 0, 2};\n    int write = 0;\n    for (int x : a) if (x != 0) a[write++] = x;\n    // 下标小于 write 的位置已按原顺序存入全部非零数。\n    while (write < int(a.size())) a[write++] = 0;\n    for (int x : a) cout << x << \" \";\n}\n",
    "reason": "写入次数不超过已读元素数，所以写入位置不会越过当前读到的位置。非零数按读取顺序写回，相对顺序保持不变。",
    "pitfall": "向前写入并不会清除数组尾部的旧值。最后的补零要从 `write` 本身开始，全是零时它仍为 0。",
    "hint": "读完前 i 个数后，应该用哪个变量表示其中非零数的个数？"
  },
  {
    "guide": "把最后一个 4 改为 5，观察 `kept.back()` 何时改变。再试试输入 `{2, 4, 2}`。",
    "expected": "2 4",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> kept;\n    for (int x : {2, 2, 4, 4}) {\n        // 先判空。逻辑或的左侧为真时，不会读取末项。\n        if (kept.empty() || kept.back() != x) kept.push_back(x);\n    }\n    for (int x : kept) cout << x << \" \";\n}\n",
    "reason": "`kept.empty() || kept.back() != x` 会从左向右求值。结果为空时左侧已为真，右侧不会执行，因此无需读取不存在的末项。",
    "pitfall": "若输入无序，`[2, 4, 2]` 中的两个 2 会被 4 隔开，此时只比较相邻值无法去重。",
    "hint": "怎样安排条件的先后顺序，才能在结果为空时跳过 `back()`？"
  },
  {
    "guide": "前四项输出是前缀和表，末项是查询结果。把 `left` 从 1 改为 0，解释为什么不需要额外分支。",
    "expected": "0 4 2 9 5",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<long long> p{0};\n    // 首项代表空前缀。每读到一个数，就把新的累计和追加到表尾。\n    for (int x : {4, -2, 7}) p.push_back(p.back() + x);\n    for (auto v : p) cout << v << \" \";\n    int left = 1, right = 2;\n    cout << p[right + 1] - p[left];\n}\n",
    "reason": "`p[r + 1]` 包含下标 0 到 r 的全部元素，减去 `p[l]` 恰好去掉 0 到 l − 1。即使数组包含负数，等式也成立。",
    "pitfall": "把右端写成 `p[r]` 会漏掉最后一项。还要根据总和范围选择类型，例如三个十亿相加会超过 32 位有符号整数的上限。",
    "hint": "只查一个位置 i 时，哪两个相邻的前缀和之差等于 `a[i]`？"
  },
  {
    "guide": "`isalnum` 判断字符是否是字母或数字，`tolower` 负责转成小写。把 `right` 改为感叹号，比较两项输出。",
    "expected": "1 1",
    "code": "#include <iostream>\n#include <cctype>\n\nusing namespace std;\n\nint main() {\n    unsigned char left = 'A', right = 'a';\n    cout << bool(isalnum(right)) << \" \";\n    // 比较前统一大小写，避免把大写 A 和小写 a 视为不同字母。\n    cout << (tolower(left) == tolower(right));\n}\n",
    "reason": "每次成功比较都排除一对首尾字符。左右下标相遇或交错后，最多剩下一个有效字符，无须再比较。这也涵盖空串和只有标点的情况。",
    "pitfall": "跳过标点时也要检查边界。向 `<cctype>` 的函数传入字符时，先转为 `unsigned char`，避免有符号的 `char` 产生不合法的负值。",
    "hint": "左侧是逗号、右侧是字母时，下一步应移动哪一侧？"
  },
  {
    "guide": "示例只显示 a、b、c 的计数差。把第二个单词改为 `baa`，先判断哪一项会得到负数。",
    "expected": "0 0 0",
    "code": "#include <iostream>\n#include <array>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    array<int, 26> count{};\n    for (char c : string(\"abc\")) ++count[c - 'a'];\n    // 第一个单词累加，第二个单词扣减。计数的正负表示哪一边出现得更多。\n    for (char c : string(\"cab\")) --count[c - 'a'];\n    cout << count[0] << \" \" << count[1] << \" \" << count[2];\n}\n",
    "reason": "在本题的 ASCII 字母表中，`c - 'a'` 将小写字母映射到 0 至 25。一个字符串逐项加一，另一个逐项减一，最终每项为 0 才表示频次完全相同。",
    "pitfall": "只比较长度或异或结果都会漏判，例如 `aa` 与 `bb` 等长且各自的异或结果都为 0。完整练习要检查全部 26 个计数器。",
    "hint": "一个字母在第二个单词里多出现两次，对应的最终计数应该是多少？"
  },
  {
    "guide": "先把 `cat` 换成 `cog`，看看公共前缀缩短到哪里。再试 `dog`。示例直接输出前缀，练习要求空前缀输出 `NONE`。",
    "expected": "ca",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    string prefix = \"cart\";\n    for (string word : {\"car\", \"cat\"}) {\n        size_t i = 0;\n        while (i < prefix.size() && i < word.size() && prefix[i] == word[i]) ++i;\n        // i 是已经匹配的字符数，保留下标小于 i 的部分。\n        prefix.resize(i);\n    }\n    cout << prefix;\n}\n",
    "reason": "增加单词相当于增加一项限制。新前缀必须仍是旧前缀的一部分，长度只可能缩短或不变，因此前缀为空后可以提前停止。",
    "pitfall": "比较两个字符前要同时检查两边的长度。若只有一个输入词，它本身就是最长公共前缀。",
    "hint": "对 `abc` 和 `ab` 已求出前缀 `ab`。再读到 `abcd`，结果有可能重新变长吗？"
  },
  {
    "guide": "先对照动画检查四个窗口的计数，再看输出的最大值。把 `cakea` 末尾的 a 改成 t，哪一个窗口的计数会改变？",
    "expected": "2",
    "code": "#include <iostream>\n#include <algorithm>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    const string text = \"cakea\", vowels = \"aeiou\";\n    auto vowel = [&](char c) { return vowels.find(c) != string::npos; };\n    const int k = 2;\n    if (k <= 0 || k > int(text.size())) return 0;\n    // 先统计首个窗口 ca，之后每次只检查离开和进入的两个字符。\n    int count = 0;\n    for (int i = 0; i < k; ++i) count += vowel(text[i]);\n    int best = count;\n    for (int i = k; i < int(text.size()); ++i) {\n        count -= vowel(text[i - k]);\n        count += vowel(text[i]);\n        best = max(best, count);\n    }\n    cout << best;\n}\n",
    "reason": "相邻两个窗口共享 k − 1 个字符。每次移动只检查两端，无须把整个窗口再扫一遍。判断新字符是否在 `aeiou` 中时，查找失败的标记是 `std::string::npos`。",
    "pitfall": "第一次移动前就要记录首个窗口的计数。若 k 等于字符串长度，后面不会发生任何移动。",
    "hint": "新加入字符的下标是 i，哪个下标的字符恰好离开长度为 k 的窗口？"
  },
  {
    "guide": "示例从 `left = 2` 开始。把上次出现位置 `old` 从 0 改成 2，比较左端在两次运行中的变化。",
    "expected": "2",
    "code": "#include <iostream>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    int left = 2, old = 0;\n    // 旧位置可能已在窗口之外，左端只能保持不变或向右移动。\n    left = max(left, old + 1);\n    cout << left;\n}\n",
    "reason": "只有窗口内的重复会破坏条件。当 `old < left` 时，旧字符已经被排除。取较大值既能排除窗口内的重复，也避免把之前排除的字符重新纳入。",
    "pitfall": "直接写 `left = old + 1` 会让左端后退。例如扫描 `abba` 的最后一个 a 时，窗口会错误地包含两个 b。",
    "hint": "上一次出现的位置在窗口外时，为什么无需缩短当前窗口？"
  },
  {
    "guide": "把 `target` 从 10 改成 9，检查 `find` 返回的迭代器是否等于 `end()`。",
    "expected": "0 1",
    "code": "#include <iostream>\n#include <map>\n\nusing namespace std;\n\nint main() {\n    map<int,int> seen{{5, 0}};\n    int target = 10, current = 5;\n    // 先查之前出现的数，再记录当前值，避免重复使用同一个下标。\n    auto it = seen.find(target - current);\n    if (it != seen.end()) cout << it->second << \" \" << 1;\n    else cout << \"missing\";\n}\n",
    "reason": "查找前，表中只含更早的位置。即使目标是当前数的两倍，也不会把同一个下标用两次。用哈希表时平均查找时间为常数，有序表则按键查找。",
    "pitfall": "先登记再查找可能把单个 5 错当作两个 5。查询不存在的键时用 `find`，直接用下标会插入默认值。",
    "hint": "读到下标 j 时，如何保证查到的另一项下标一定小于 j？"
  },
  {
    "guide": "在最后一个 2 前面再插入一个 7，观察最先出现的唯一元素如何变化。接着删掉 2，想想没有唯一元素时，练习要求输出什么。",
    "expected": "7",
    "code": "#include <iostream>\n#include <map>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> values{8, 7, 8, 2};\n    map<int,int> count;\n    for (int x : values) ++count[x];\n    // 第二次按原序列遍历，找到第一个频次为 1 的值就停止。\n    for (int x : values) if (count[x] == 1) { cout << x; break; }\n}\n",
    "reason": "频次表回答某个值是否唯一，原序列决定哪个唯一值最先出现。缺少其中任何一条信息，都无法确定正确答案。",
    "pitfall": "`std::map` 按键排序，`std::unordered_map` 也不保证保留输入次序。遍历频次表得到的首个唯一值未必是题目要求的值。",
    "hint": "第二遍扫描要按数值大小、哈希桶位置，还是原始输入顺序？"
  },
  {
    "guide": "示例用 0 表示匹配失败，1 表示完全配对。把 `([)]` 改成 `([])`，观察第一个右括号出现时，栈顶应该是哪种左括号。",
    "expected": "0",
    "code": "#include <iostream>\n#include <stack>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    stack<char> pending;\n    for (char c : string(\"([)]\")) {\n        if (c == '(' || c == '[' || c == '{') {\n            pending.push(c);\n            continue;\n        }\n        // 输入只有三类括号。右括号必须先与最近的左括号配对。\n        const char required = c == ')' ? '(' : c == ']' ? '[' : '{';\n        if (pending.empty() || pending.top() != required) {\n            cout << 0;\n            return 0;\n        }\n        pending.pop();\n    }\n    cout << pending.empty();\n}\n",
    "reason": "嵌套括号要求最后打开的一层最先闭合。栈顶正好是最近一个未匹配的左括号，因此不需要遍历整个栈。",
    "pitfall": "左右括号数量相等并不能保证嵌套顺序正确。调用 `top()` 或 `pop()` 之前，先确认栈非空。",
    "hint": "处理到 `([]` 的末尾时还剩几个未匹配的左括号？只检查遇到的右括号够吗？"
  },
  {
    "guide": "把温度改为 21、20、21，观察最后一天能让栈中哪些下标出栈。再试试三天都是 20，看看相同温度是否符合条件。",
    "expected": "1 2",
    "code": "#include <iostream>\n#include <stack>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> temp{20,20,23};\n    stack<int> waiting;\n    waiting.push(0); waiting.push(1);\n    // 只有严格升温才弹出栈顶，随后用今天的下标减去栈顶日期。\n    while (!waiting.empty() && temp[2] > temp[waiting.top()]) {\n        cout << 2 - waiting.top() << \" \";\n        waiting.pop();\n    }\n}\n",
    "reason": "栈中某天一直留到今天，说明之前没有更暖的日子。今天首次满足条件时就能确定答案。每个日期最多入栈和出栈各一次，总时间为 `O(n)`。",
    "pitfall": "相等的温度不算更暖。还要把天数写回被弹出的日期，不能直接把出栈次序当成最终输出次序。",
    "hint": "为什么栈里保存日期下标更合适？只有温度值时还能直接求出间隔吗？"
  },
  {
    "guide": "把 999 改成 998，再把 1000 改成 999，检查两条过期记录能否在同一轮一起删除。",
    "expected": "2",
    "code": "#include <iostream>\n#include <deque>\n\nusing namespace std;\n\nint main() {\n    deque<int> times{999,1000,4000};\n    int now = 4000;\n    // 保留恰好早 3000 毫秒的请求，只移除严格早于左端的时间戳。\n    while (!times.empty() && times.front() < now - 3000) times.pop_front();\n    cout << times.size();\n}\n",
    "reason": "过期记录总在队首，且被移除后永远不会再次有效。处理 n 次请求，每项最多入队一次、出队一次。",
    "pitfall": "题目包含区间两端，删除条件应是严格小于左端。若一次跨过很长时间，要用循环清理所有过期请求。",
    "hint": "时间为 0 的请求在 t = 3000 和 t = 3001 时分别是否有效？"
  },
  {
    "guide": "把 Bo 的分数改成 10，观察姓名比较是否还会影响第一名。随后让三人同分，核对字典序。",
    "expected": "Cy Ada Bo",
    "code": "#include <iostream>\n#include <algorithm>\n#include <vector>\n#include <string>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    vector<pair<string,int>> a{{\"Bo\",8},{\"Ada\",8},{\"Cy\",9}};\n    sort(a.begin(), a.end(), [](const auto& x, const auto& y) {\n        // 先按分数降序排，只有分数相同时才按姓名升序排。\n        if (x.second != y.second) return x.second > y.second;\n        return x.first < y.first;\n    });\n    for (const auto& item : a) cout << item.first << \" \";\n}\n",
    "reason": "分数不同就能确定先后，继续比较姓名反而可能产生冲突。分数相同且姓名也相同的两条记录，在这个规则下等价。",
    "pitfall": "比较器必须满足严格弱序。把降序写成 `>=` 会让相同记录排在自己前面，违反 `std::sort` 对比较器的要求。",
    "hint": "如果直接用一个逻辑或连接“分数更高”和“姓名更小”，两条记录会不会同时都应排在对方前面？"
  },
  {
    "guide": "先把 `nextRight` 从 3 改为 8，再把 `nextLeft` 改成 5，观察闭区间相接时的结果。",
    "expected": "5",
    "code": "#include <iostream>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    int end = 5, nextLeft = 2, nextRight = 3;\n    // 相交时取两个右端的较大值，避免新段完全在旧段内时缩短结果。\n    if (nextLeft <= end) cout << max(end, nextRight);\n    else cout << \"separate\";\n}\n",
    "reason": "排好序后，若下一段的起点已经超过当前右端，后面的所有区间也必然在它右边，当前区间就可以安全输出。",
    "pitfall": "直接用新右端替换旧右端会错误缩短被包含的区间。循环结束后，最后一个合并区间也要输出。",
    "hint": "区间 `[1, 3]` 与 `[3, 4]` 共享端点。若改成左闭右开，判断相交的条件需要怎样变化？"
  },
  {
    "guide": "示例打印候选位置和对应值。把查找值改为 7，观察为什么只输出一个数字。",
    "expected": "1 3",
    "code": "#include <iostream>\n#include <algorithm>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{1,3,3,6};\n    // lower_bound 找到的是第一个不小于目标的位置，还需核对值是否相等。\n    auto it = lower_bound(a.begin(), a.end(), 2);\n    cout << it - a.begin() << \" \";\n    if (it != a.end()) cout << *it;\n}\n",
    "reason": "目标值之前的区域全都小于目标，从边界开始的区域都大于等于目标。二分查找每轮根据中点排除一半候选位置，在数组上只需对数次比较。",
    "pitfall": "返回值可能指向一个更大的元素，也可能是尾后位置。对 `end()` 解引用无效，先检查范围再取值。",
    "hint": "为什么找到一个等于目标的中点后，仍然可能需要继续向左查找？"
  },
  {
    "guide": "把 `key` 改为 5，比较两个边界及其差值。再改成 7，检查右边界是否可以等于数组长度。",
    "expected": "1 3 2",
    "code": "#include <iostream>\n#include <algorithm>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{1,4,4,7};\n    int key = 4;\n    auto lo = lower_bound(a.begin(),a.end(),key);\n    // hi 指向第一个严格大于目标的位置，在非空区间中 hi 的前一项才是末次匹配。\n    auto hi = upper_bound(a.begin(),a.end(),key);\n    cout << lo-a.begin() << \" \" << hi-a.begin() << \" \" << hi-lo;\n}\n",
    "reason": "等于目标的元素都在左边界之后或左边界上，且没有一个到达右边界。两个边界相等时，没有匹配项。",
    "pitfall": "右边界本身不属于目标区间。只有确定区间非空后，才能把 `hi - 1` 作为最后一次出现的位置。",
    "hint": "如果目标不存在，两个查找函数各自返回的插入位置有什么关系？"
  },
  {
    "guide": "把 `cap` 从 4 改为 5，再改为 9，记录所需天数。哪些容量可以在两天内完成？",
    "expected": "3",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int cap = 4, days = 1, load = 0;\n    for (int w : {2,3,4}) {\n        // 保持包裹顺序，只有加上下一件会超重时才开启新的一天。\n        if (load+w > cap) { ++days; load=0; }\n        load += w;\n    }\n    cout << days;\n}\n",
    "reason": "固定容量后，每天尽量装满能使当天运出的前缀尽可能长。保持原顺序时，提前换天不会比这种安排运得更多。",
    "pitfall": "容量至少是最重单件的重量，至多是总重量。相加后刚好装满时仍能装下，判断条件要用 `>`。",
    "hint": "若当前容量需要的天数超过限制，接下来应排除更小还是更大的容量？"
  },
  {
    "guide": "把 `root` 的左孩子从 `&leaf` 改为 `nullptr`。再让 `height` 直接接收空指针，比较单节点树和空树。",
    "expected": "2",
    "code": "#include <iostream>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    struct Node { Node *left, *right; };\n    Node leaf{nullptr,nullptr}, root{&leaf,nullptr};\n    auto height = [](auto self, Node* p) -> int {\n        // 先处理空指针，避免访问不存在的孩子。叶子的深度因此是 1。\n        if (!p) return 0;\n        return 1 + max(self(self,p->left), self(self,p->right));\n    };\n    cout << height(height, &root);\n}\n",
    "reason": "从根出发的路径只能进入其中一棵子树。更深子树决定最长路径，再加上当前节点自身，所以取最大值，不把两个深度相加。",
    "pitfall": "按层数计深度时，只有根节点的树深度是 1。输入中的 `#` 代表空位置，不能给它再分配孩子。",
    "hint": "如果左树深度是 3，右树是 1，从当前节点出发的最长路径经过几个节点？"
  },
  {
    "guide": "示例输出当前层的根节点和下一层的节点数。删去 `q.push(3)`，观察第二项怎样变化。",
    "expected": "1 2",
    "code": "#include <iostream>\n#include <queue>\n\nusing namespace std;\n\nint main() {\n    queue<int> q; q.push(1);\n    // 本轮处理的节点数在进入本层时就已确定，新加入的孩子留到下一轮。\n    int layer = q.size();\n    for (int i=0; i<layer; ++i) {\n        cout << q.front() << \" \"; q.pop();\n        q.push(2); q.push(3);\n    }\n    cout << q.size();\n}\n",
    "reason": "处理本层时，新加入的孩子总在尚未处理的本层节点之后。按本层初始长度出队，正好能在下一层开始前停下。",
    "pitfall": "若循环条件反复读取 `q.size()`，入队和出队会改变上限，导致漏掉本层节点或提前处理下一层。",
    "hint": "需要在哪个时刻记录队列长度，才能准确地在层与层之间输出分隔符？"
  },
  {
    "guide": "把 `hasChild` 改成 `false`，再把 `remaining` 的初值改为 6，分别检查终点条件与数值条件。",
    "expected": "0",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int remaining = 5, value = 5;\n    bool hasChild = true;\n    remaining -= value;\n    // 只有到达叶子，才检查从根到这里的总和是否满足要求。\n    cout << (!hasChild && remaining == 0);\n}\n",
    "reason": "沿路径每走一步，剩余目标都等于原目标减去已访问节点之和。左右分支只需有一条成功，递归结果就为真。",
    "pitfall": "空树没有根到叶的路径。若节点可取负数，即使剩余目标暂时小于 0，也不能直接停止搜索。",
    "hint": "目标和已经达到，但当前节点有一个非空孩子，此时应该继续搜索还是返回成功？"
  },
  {
    "guide": "左上角到右下角只有一条四邻域通路。把第二行从 `11` 改成 `01`，再判断需要从几块陆地分别开始搜索。",
    "expected": "1",
    "code": "#include <iostream>\n#include <queue>\n#include <string>\n#include <utility>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<string> grid{\"10\", \"11\"};\n    int rows = grid.size(), cols = grid[0].size(), islands = 0;\n    int dr[]{1, -1, 0, 0}, dc[]{0, 0, 1, -1};\n    for (int r = 0; r < rows; ++r) {\n        for (int c = 0; c < cols; ++c) {\n            if (grid[r][c] != '1') continue;\n            ++islands; // 只从尚未访问的陆地发起一次新搜索。\n            queue<pair<int, int>> q;\n            grid[r][c] = '0';\n            q.push({r, c});\n            while (!q.empty()) {\n                auto [row, col] = q.front();\n                q.pop();\n                for (int d = 0; d < 4; ++d) {\n                    int nr = row + dr[d], nc = col + dc[d];\n                    if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;\n                    if (grid[nr][nc] != '1') continue;\n                    grid[nr][nc] = '0'; // 入队时标记，防止其他方向重复入队。\n                    q.push({nr, nc});\n                }\n            }\n        }\n    }\n    cout << islands;\n}\n",
    "reason": "一次完整搜索能到达且只会到达同一连通块内的陆地。搜索结束再继续扫描，就不会把同一岛屿计算两次。",
    "pitfall": "斜对角的格子没有直接连边，但可能经由其他格子连通。读取邻居前要先验证行列下标。",
    "hint": "在同一个岛屿的不同位置开始搜索，能访问的陆地集合是否会发生变化？"
  },
  {
    "guide": "示例用节点编号表示可走位置。给 `edges[0]` 再加一个直接相邻的 3，距离会怎样变化？",
    "expected": "2",
    "code": "#include <iostream>\n#include <vector>\n#include <queue>\n\nusing namespace std;\n\nint main() {\n    vector<vector<int>> edges{{1,2},{3},{3},{}};\n    vector<int> dist(4,-1); queue<int> q;\n    dist[0]=0; q.push(0);\n    while (!q.empty()) {\n        int u=q.front(); q.pop();\n        for (int v:edges[u]) if (dist[v]<0) {\n            // 首次入队就确定最少步数，之后遇到同一节点可直接跳过。\n            dist[v]=dist[u]+1; q.push(v);\n        }\n    }\n    cout << dist[3];\n}\n",
    "reason": "队列优先处理步数更小的节点。若首次到达某点已有更短路径，那条路径的前一个节点理应更早被处理，矛盾。",
    "pitfall": "入队时就要标记已访问，避免多个前驱把同一点重复入队。若各条边代价不同，首次到达未必是最短路径。",
    "hint": "队列为空时终点的距离仍为 −1，说明了什么？"
  },
  {
    "guide": "把循环上限从 4 改为 5，观察 `prev` 和 `current` 在每一轮分别对应哪两阶。",
    "expected": "2 3 5",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int prev=1, current=1;\n    for (int n=2; n<=4; ++n) {\n        // 在覆盖任一旧值前，先用前两阶的走法数求出下一阶。\n        int next=prev+current;\n        prev=current; current=next;\n        cout << current << \" \";\n    }\n}\n",
    "reason": "两类走法的最后一步不同，彼此不会重复，而且覆盖了所有可能。只要保留最近两个结果，就能计算下一项。",
    "pitfall": "先算出新值，再更新前两项。若一开始就覆盖较早的项，下一次加法可能使用两个相同的值。",
    "hint": "走到第 2 阶有一步跨两阶的走法。初始值 `ways[0]` 应该是多少才能把它计入？"
  },
  {
    "guide": "把 `fromTop` 改为 3，观察较优路径是否改变。再让两侧累计代价相同，比较结果。",
    "expected": "9",
    "code": "#include <iostream>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    int fromTop=8, fromLeft=5, cell=4;\n    // 比较的是到达两个相邻格子的总成本，再加上当前格子的成本。\n    cout << min(fromTop,fromLeft)+cell;\n}\n",
    "reason": "两条路线到达同一格后，后面的可选路径完全相同。保留累计代价更小的一条，后续选择就不会变差。",
    "pitfall": "第一行只能从左边来，第一列只能从上边来。不能把不存在的方向当作代价为 0 的合法路径，起点自身的数值也要计入。",
    "hint": "如果整个网格只有一行，一共能走出几条路径？累加应从哪里开始？"
  },
  {
    "guide": "把中间的 1 改成 9，观察每一步最优总和。为什么此时不应再选两端？",
    "expected": "4 4 8",
    "code": "#include <iostream>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    int twoBack=0, previous=0;\n    for (int value:{4,1,4}) {\n        // 选当前项时必须跳过上一项，不选时直接沿用 previous。\n        int best=max(previous,twoBack+value);\n        twoBack=previous; previous=best;\n        cout << best << \" \";\n    }\n}\n",
    "reason": "任一合法方案对当前元素只有选与不选两种情况。分别记录处理前 i − 1 项和前 i − 2 项的最优值，就能得到前 i 项的最优值。",
    "pitfall": "把当前值直接加到前一项最优总和上，可能同时选中相邻位置。`twoBack` 和 `previous` 要等本轮计算完成后再更新。",
    "hint": "序列 `[5, 1, 1, 5]` 中，只比较奇数位置之和与偶数位置之和，能得到最优解吗？"
  },
  {
    "guide": "把输入词序列中的一个 `blue` 换成 `red`，不要修改待排序的不同词列表。检查此时由哪个条件决定顺序。",
    "expected": "blue red",
    "code": "#include <iostream>\n#include <map>\n#include <string>\n#include <vector>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    map<string,int> freq;\n    for (string word:{\"red\",\"blue\",\"blue\",\"red\"}) ++freq[word];\n    vector<string> words{\"red\",\"blue\"};\n    sort(words.begin(),words.end(),[&](const auto& a,const auto& b){\n        // 先比较频次，频次相同时才比较字典序。\n        if (freq[a]!=freq[b]) return freq[a]>freq[b];\n        return a<b;\n    });\n    for (auto& word:words) cout << word << \" \";\n}\n",
    "reason": "频次决定主顺序，字典序决定同频词的先后。若只需要很小的 k，可进一步用 `partial_sort` 排出前 k 项。",
    "pitfall": "排序对象应是不同的单词。同频时也要执行第二个条件，否则只按次数排序不能保证输出顺序。",
    "hint": "为什么只对原始输入直接排序，再取前 k 个位置，可能重复输出同一个词？"
  },
  {
    "guide": "把示例的词序列改为 `a a a b`，观察第三个 a 进入时 `missing` 是否减少。",
    "expected": "2 1 0",
    "code": "#include <iostream>\n#include <map>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    map<string,int> need{{\"a\",2},{\"b\",1}};\n    int missing=3;\n    for (string word:{\"a\",\"b\",\"a\"}) {\n        // 先检查这个词是否仍有缺额，再更新该词的剩余需求。\n        if (need[word]>0) --missing;\n        --need[word]; cout << missing << \" \";\n    }\n}\n",
    "reason": "某个词的差额为负，表示窗口中有多余的副本。移走其中一个不会让需求立刻失效。两端只向右移动，每个词最多进入和离开窗口各一次。",
    "pitfall": "目标词可能重复，单纯统计不同词的种类数会漏判。若两个窗口一样短，只在长度严格变小时更新答案，就能保留最靠左的那个。",
    "hint": "加入一个词之前，要看它的差额满足什么条件，才能让总缺口减少 1？"
  },
  {
    "guide": "把第一个点的横坐标从 2 改成 −1，观察第二个点的输出是否受到影响。",
    "expected": "2 5 8 1",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    class Point {\n        double x, y;\n    public:\n        // 先用参数 a 和 b 初始化两个私有坐标，再通过公开接口读取。\n        Point(double a,double b):x(a),y(b) {}\n        void print() const { cout << x << \" \" << y << \" \"; }\n    };\n    Point first(2,5), second(8,1);\n    first.print(); second.print();\n}\n",
    "reason": "每个 Point 对象都有自己的非静态数据成员。`void print() const` 表示这个函数不会通过当前对象改写普通成员，便于在只读场景使用。",
    "pitfall": "若构造参数和成员同名，函数体里的 `x = x` 只会给参数自身赋值。可以写 `Point(double x, double y) : x(x), y(y) {}` 明确初始化两个成员。",
    "hint": "每读到一对坐标，如何让新创建的点立即具备可用的 x 和 y？"
  },
  {
    "guide": "在内层再创建一个 c，比较进入内层、离开内层前和离开内层后的数值。",
    "expected": "1 2 1",
    "code": "#include <iostream>\n\nusing namespace std;\n\nstruct Point {\n    inline static int live=0;\n    Point(){ ++live; }\n    Point(const Point&){ ++live; } // 复制也会产生新对象\n    Point& operator=(const Point&) = default;\n    // 离开内层作用域时，先销毁内层对象，对应的存活数减一。\n    ~Point(){ --live; }\n};\n\nint main() {\n    Point a; cout << Point::live << \" \";\n    { Point b; cout << Point::live << \" \"; }\n    cout << Point::live;\n}\n",
    "reason": "复制构造同样会创建新对象，也需要增加计数。赋值只修改已有对象的状态，不改变存活对象总数。",
    "pitfall": "若依赖编译器生成的复制构造函数，它不会调用你写在默认构造函数中的计数逻辑。另外，容器扩容时也可能临时构造和销毁元素。",
    "hint": "题目用 `+` 和 `-` 表示构造与销毁。怎样表示每一步之后实际还活着的对象数？"
  },
  {
    "guide": "将第一次调用改为 `show(2.5)`，再试 `show(int(2.5))`。观察类型转换发生在选择重载之前还是之后。",
    "expected": "int double",
    "code": "#include <iostream>\n\nusing namespace std;\n\nvoid show(int){ cout << \"int \"; }\nvoid show(double){ cout << \"double \"; }\n\nint main() {\n    show(2);\n    // 整数字面量 2 匹配 int，带小数点的 2.0 则匹配 double。\n    show(2.0);\n}\n",
    "reason": "实参与形参精确匹配时，通常优先于需要数值转换的版本。要保留小数，就应让输入分支直接读取浮点变量。",
    "pitfall": "先把所有数读成 int 再调用重载，会改变可用的实参类型，输入小数时还可能在流中留下未读内容。",
    "hint": "读取类型标签后，怎样让整数分支和浮点分支在调用处分别持有正确类型的两个实参？"
  },
  {
    "guide": "把 `Item b = a` 改成 `Item b`，保留后面的赋值。哪一条构造信息会发生变化？",
    "expected": "new copy assign",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    struct Item {\n        Item(){ cout << \"new \"; }\n        // 声明 b 时用 a 初始化它，随后再把 a 赋给已经存在的 b。\n        Item(const Item&){ cout << \"copy \"; }\n        Item& operator=(const Item&){ cout << \"assign \"; return *this; }\n    };\n    Item a; Item b=a; b=a;\n}\n",
    "reason": "构造负责建立对象初始状态，赋值负责替换已有状态。它们对目标原有资源的处理不同，因此应分别实现和统计。",
    "pitfall": "输入中的 `new` 是表示直接创建的事件标签。题目只要求辨认三类操作，无需手动申请动态内存。",
    "hint": "逐个读取事件时，哪两种事件会创建新对象，哪一种只改变已有对象？"
  },
  {
    "guide": "将 b 改为 `{3, 4}`，预测 `a.x` 与 `sum.x` 是否相同。再检查纵坐标有没有被误改。",
    "expected": "2 2 3",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    struct Point {\n        int x,y;\n        // 按分量相加并返回新点，保留两个输入点的原始坐标。\n        Point operator+(Point rhs) const { return {x+rhs.x,y+rhs.y}; }\n    };\n    Point a{2,-1}, b{0,4};\n    Point sum=a+b;\n    cout << a.x << \" \" << sum.x << \" \" << sum.y;\n}\n",
    "reason": "`operator+` 按值返回结果可避免引用已销毁的局部对象。成员函数末尾的 `const` 表明此次相加不会改写左操作数的普通成员。",
    "pitfall": "练习要求输出括号和逗号。`operator<<` 应写入参数中的流，不要在函数内部固定使用 `std::cout`，否则无法用于其他输出流。",
    "hint": "如果想写出 `out << a << b`，第一次调用应该返回什么？"
  },
  {
    "guide": "只修改 Box 的宽和高。保持调用处 `shape.area()` 不变，核对输出与矩形公式是否一致。",
    "expected": "6",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    struct Shape {\n        virtual ~Shape() = default; // 允许通过基类安全销毁\n        virtual int area() const=0;\n    };\n    struct Box:Shape { int w=2,h=3; int area() const override { return w*h; } };\n    Box box;\n    // 基类引用绑定 Box，因此虚函数调用会执行矩形面积公式。\n    Shape& shape=box;\n    cout << shape.area();\n}\n",
    "reason": "把共同接口和具体计算分开，调用者就不必在求面积时再次判断形状。`override` 可以让编译器检查派生函数是否确实覆盖了对应的基类函数。",
    "pitfall": "通过基类指针删除派生对象时，基类通常应提供公开的虚析构函数。输出浮点面积时，要同时使用固定小数形式和两位精度。",
    "hint": "读入图形种类后如何创建具体对象？开始计算面积时能否只调用统一的接口？"
  },
  {
    "guide": "把第一组输入改为两个负整数。再试着将其中一个写为浮点数，查看关于模板参数冲突的诊断。",
    "expected": "7 2.5",
    "code": "#include <iostream>\n\nusing namespace std;\n\ntemplate<class T>\nT maximum(T a,T b){ return a<b ? b : a; }\n\nint main() {\n    // 两个参数共享同一个 T，每次调用都必须推导出一致的类型。\n    cout << maximum(4,7) << \" \" << maximum(1.5,2.5);\n}\n",
    "reason": "直接比较 `a < b` 就能选择较大的值，不必先计算差。对有符号整数，两个数各自在范围内时，它们的差仍然可能溢出。",
    "pitfall": "本题要求两个类型标签不同就输出 `MISMATCH`。运行时的条件不能让一条本身无法通过编译的混合类型调用变成合法代码。",
    "hint": "可以先检查标签是否相同，再让每个分支读出两个同类型的值吗？"
  },
  {
    "guide": "把原对象后续的赋值从 6 改成 9。预测哪一个返回值会变化，再对照输出。",
    "expected": "6 3",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    struct Counter {\n        int value=3;\n        void compare(){\n            auto live=[this]{ return value; };\n            // 复制当前对象后，闭包保存的整数成员不受随后赋值影响。\n            auto snapshot=[*this]{ return value; };\n            value=6; cout << live() << \" \" << snapshot();\n        }\n    };\n    Counter c; c.compare();\n}\n",
    "reason": "两个闭包的差别在于捕获时保存了什么。保存地址就要在调用时访问原对象，复制一个普通整数成员则保留捕获那一刻的值。",
    "pitfall": "捕获 `this` 不延长原对象寿命。复制 `*this` 也不自动深复制成员指针所指向的数据，具体复制行为仍由类定义决定。",
    "hint": "两个闭包应在修改成员之前还是之后创建，才能观察到原对象与副本的差异？"
  },
  {
    "guide": "把 `return x > y` 改为 `return x < y`，记录顺序和元素数量。对于两个相等的值，比较器应返回什么？",
    "expected": "5 5 2",
    "code": "#include <iostream>\n#include <vector>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{5,2,5};\n    // 当 x 应排在 y 前面时返回真。相等时返回假。\n    sort(a.begin(),a.end(),[](int x,int y){return x>y;});\n    for (int x:a) cout << x << \" \";\n}\n",
    "reason": "比较器只描述严格的先后关系。对于整数，有了升序或降序规则，排序算法就能据此重排整个区间。",
    "pitfall": "不要用 `>=` 或 `<=` 把相等元素也判成应排在前面。若只想调整顺序，不要额外执行去重。",
    "hint": "第一遍完成升序输出后，如何直接在同一个向量里得到第二遍要输出的降序结果？"
  },
  {
    "guide": "将 `int& a, int& b` 改为 `int a, int b`，在函数内部和函数返回后各打印一次数值，找出差异出现在哪里。",
    "expected": "9 1",
    "code": "#include <iostream>\n#include <utility>\n\nusing namespace std;\n\n// 引用形参 a、b 分别表示调用者的原变量，交换结果会保留下来。\nvoid swapValues(int& a, int& b) {\n    swap(a, b);\n}\n\nint main() {\n    int x = 1, y = 9;\n    swapValues(x, y);\n    cout << x << \" \" << y;\n}\n",
    "reason": "同样一句 `swap(a, b)` 操作的是形参表示的两个对象。决定结果能否传回调用者的关键，是形参究竟表示原对象还是副本。",
    "pitfall": "引用绑定后，执行 `a = b` 只是把 b 的值写给 a。若下一行再执行 `b = a`，原来 a 的值已经丢失。可以使用 `std::swap`。",
    "hint": "按值交换和引用交换完成后，分别应该在函数内还是在调用处读取结果？"
  },
  {
    "guide": "把工厂实参改为 0。比较 `p == nullptr` 与 `*q == 0`，它们检查的是同一件事吗？",
    "expected": "1 7",
    "code": "#include <iostream>\n#include <memory>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    auto makeValue=[](int v){ return make_unique<int>(v); };\n    auto p=makeValue(7);\n    // 用 p 移动构造 q。此后 p 为空，q 管理原来的整数。\n    auto q=move(p);\n    cout << (p==nullptr) << \" \" << *q;\n    return 0; // 离开 main，仍持有对象的局部智能指针负责释放它。\n}\n",
    "reason": "独占指针不能隐式复制。通过移动构造接收者，可以在编译时排除两个独立所有者管理同一资源的常见错误。",
    "pitfall": "移动后的 p 可以重新赋值或判断是否为空，不能直接解引用。练习要求先输出接收者的值，再输出原指针是否为空，注意与演示的顺序区分。",
    "hint": "工厂创建的整数什么时候转交给接收者？转交后应通过哪个名字读取它？"
  },
  {
    "guide": "把 b 的初始化从复制改成移动，分别比较 a 和 b 的计数。再确认所管理的整数本身是否发生变化。",
    "expected": "2 2",
    "code": "#include <iostream>\n#include <memory>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    auto a=make_shared<int>(7);\n    // 复制指针会增加一份强引用，两个指针共享同一计数。\n    shared_ptr<int> b=a;\n    cout << a.use_count() << \" \" << b.use_count();\n    b.reset(); // b 放弃自己的那一份所有权。\n    a.reset(); // 复制版本到这里才释放整数，移动版本的 a 已经为空。\n}\n",
    "reason": "两个共享指针各有自己的变量，但共同关联同一个控制块。计数由这组所有者共享，因此复制后的两次查询都得到 2。",
    "pitfall": "不要把 `a.get()` 返回的地址用来新建独立的 shared_ptr。那会产生互不知情的两个控制块，可能对同一对象重复释放。",
    "hint": "复制和移动后，源指针分别是否仍然持有对象？据此推导两个指针看到的计数。"
  },
  {
    "guide": "紧挨着 `owner.reset()` 之前插入 `auto keep = watch.lock();`。只要 keep 仍持有对象，下一次调用 `watch.lock()` 会成功吗？",
    "expected": "1 1",
    "code": "#include <iostream>\n#include <memory>\n\nusing namespace std;\n\nint main() {\n    auto owner=make_shared<int>(8);\n    // 弱引用不会增加强引用计数，最后一个所有者释放时对象随即销毁。\n    weak_ptr<int> watch=owner;\n    cout << owner.use_count() << \" \";\n    auto hold=watch.lock(); // 对象还在，临时取得一份强引用。\n    hold.reset();           // 归还这份引用，只剩 owner。\n    owner.reset();\n    hold = watch.lock();    // 若已没有其他强引用，这次会得到空指针。\n    cout << watch.expired();\n}\n",
    "reason": "观察者不负责维持对象存活。对 A、B 组成的两节点环，若回边是弱引用，释放最后一个外部所有者后，就可以按所有权依赖依次销毁对象。",
    "pitfall": "`weak_ptr` 本身仍存在，并不意味着被观察的对象仍存在。读取对象前应先检查一次 `lock()` 得到的临时强引用。",
    "hint": "先去掉两个外部所有者，只画仍然维持对象存活的强引用。此时哪个对象能最先析构？"
  },
  {
    "guide": "再追加一个整数，观察大小和容量是否同时变化。不要预设实际容量一定恰好等于请求值。",
    "expected": "0 1 1",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> a; a.reserve(4);\n    auto oldCapacity=a.capacity();\n    cout << a.size() << \" \";\n    // 已有预留空间足以追加元素，size 会增加，capacity 保持不变。\n    a.push_back(7);\n    cout << a.size() << \" \" << (a.capacity()==oldCapacity);\n}\n",
    "reason": "若追加前 `size() < capacity()`，已有存储区可以容纳新项。若两者相等，成功追加就必须取得更大的存储区，原来指向元素的迭代器、指针和引用都会失效。",
    "pitfall": "`reserve` 之后不能把尚未创建的位置当成元素读写。要直接得到 n 个元素可使用 `resize(n)`。不同实现的扩容倍数可能不同。",
    "hint": "本题只询问是否必须重新分配。知道当前大小和容量后，还需要猜测扩容后会变成多大吗？"
  },
  {
    "guide": "按队列、栈、大顶堆、小顶堆的顺序，每行输出一个容器的完整取出顺序。把输入改成 `2,8,3`，先预测这四行的首项。",
    "expected": "4 1 3\n3 1 4\n4 3 1\n1 3 4",
    "code": "#include <iostream>\n#include <functional>\n#include <queue>\n#include <stack>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    queue<int> fifo;\n    stack<int> lifo;\n    priority_queue<int> large;\n    priority_queue<int, vector<int>, greater<int>> small;\n    for (int x : {4,1,3}) {\n        fifo.push(x);\n        lifo.push(x);\n        large.push(x);\n        small.push(x);\n    }\n    // 四个容器各有一份数据。先读取，再弹出。\n    while (!fifo.empty()) { cout << fifo.front() << \" \"; fifo.pop(); }\n    cout << \"\\n\";\n    while (!lifo.empty()) { cout << lifo.top() << \" \"; lifo.pop(); }\n    cout << \"\\n\";\n    while (!large.empty()) { cout << large.top() << \" \"; large.pop(); }\n    cout << \"\\n\";\n    while (!small.empty()) { cout << small.top() << \" \"; small.pop(); }\n}\n",
    "reason": "这些容器都允许依次插入元素，但取出规则不同。队列与栈取决于插入时间，优先队列则由比较规则选出优先级最高的元素。",
    "pitfall": "`pop()` 只移除元素，不返回元素本身。先用 `front()` 或 `top()` 读值，再调用 `pop()`。每次读取前要确保容器非空。",
    "hint": "同一批数需要输出四种顺序。如何让一个容器的弹出操作不影响其他三种结果？"
  },
  {
    "guide": "分别换成 `)(` 和 `(()`，观察前者在哪一步失败，后者为什么要等扫描结束后才能发现问题。",
    "expected": "1",
    "code": "#include <iostream>\n#include <string>\n#include <stack>\n\nusing namespace std;\n\nint main() {\n    stack<char> open; bool valid=true;\n    for (char c:string(\"(())\")) {\n        if (c=='(') open.push(c);\n        // 右括号到来时先检查是否有左括号可用，不能对空栈执行 pop。\n        else if (open.empty()) { valid=false; break; }\n        else open.pop();\n    }\n    cout << (valid && open.empty());\n}\n",
    "reason": "每个前缀中右括号都不能多于左括号，且最终两者数量相同。只有一种括号时，栈的大小就足以表示所有待匹配信息。",
    "pitfall": "只比较最后的左右括号数量会把 `)(` 错判为合法。对空输入，不发生非法出栈，结束时栈也是空的，因此应判为合法。",
    "hint": "哪些错误能在扫描途中立刻发现？哪些需要查看扫描结束时的状态？"
  },
  {
    "guide": "把最后一个 pear 改成 apple，比较键的数量、顺序和频次。哪些发生了变化？",
    "expected": "apple 1 pear 2",
    "code": "#include <iostream>\n#include <map>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    map<string,int> count;\n    for (string word:{\"pear\",\"apple\",\"pear\"}) ++count[word];\n    // 按键的默认顺序遍历，使用只读引用避免复制每个键值对。\n    for (const auto& entry:count) cout << entry.first << \" \" << entry.second << \" \";\n}\n",
    "reason": "默认的 map 按键的比较规则遍历，使用普通的小写英文单词时自然得到字典序。遍历每个键值对就能同时取出单词和频次。",
    "pitfall": "`std::unordered_map` 不保证字典序。若只想查询某个词是否存在，直接用下标可能会添加新词，此时更适合使用 `find`。",
    "hint": "每读一个词，需要插入一个新键，还是只更新已有键的值？可以用哪一条语句同时处理两种情况？"
  },
  {
    "guide": "把输入改成 `[1, 2, 4, 7]`，分别记录保留与删除时下一轮访问的元素，再测试连续两个偶数。",
    "expected": "7",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{2,4,7};\n    for (auto it=a.begin(); it!=a.end();) {\n        // 删除后直接使用返回的迭代器，否则才执行自增。\n        if (*it%2==0) it=a.erase(it);\n        else ++it;\n    }\n    for (int x:a) cout << x << \" \";\n}\n",
    "reason": "循环里有两种前进方式。保留当前值时执行 `++it`，删除当前值时执行 `it = a.erase(it)`。两者每轮只做一种。",
    "pitfall": "删除后若再无条件递增，会跳过紧随其后的元素。逐个从中间删除还可能反复搬移元素，批量筛选时可考虑 `std::erase_if`。",
    "hint": "删除最后一个元素后会得到什么迭代器？下一次判断条件还应该递增它吗？"
  },
  {
    "guide": "将日志改成 `3, 2, 4, 1`。输入编号仍然齐全，哪个线程会先遇到顺序错误？",
    "expected": "1",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int nextA=1,nextB=3; bool ok=true;\n    for (int x:{3,1,4,2}) {\n        // 每个事件只与所属线程的下一个期望编号比较。\n        int& next=x<=2 ? nextA : nextB;\n        if (x!=next) ok=false;\n        ++next;\n    }\n    cout << ok;\n}\n",
    "reason": "两个编号范围互不重叠，所以看到任一编号就能判断它属于哪个线程。只推进对应线程的进度，另一个线程的期望编号保持不变。",
    "pitfall": "全局排序会清除原先的执行顺序，不能用于判断交错是否合法。完整练习还要核对编号范围以及两个线程是否都已输出全部事件。",
    "hint": "某一步由线程 B 输出时，线程 A 的下一个期望编号是否应该变化？"
  },
  {
    "guide": "把 B 的读取放到 A 写回之后再运行。对照两种事件顺序，比较最终计数。",
    "expected": "1",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int count=0;\n    // 这里只按顺序模拟两次读取同一旧值，不在真实线程之间制造数据竞争。\n    int readA=count, readB=count;\n    count=readA+1;\n    count=readB+1;\n    cout << count;\n}\n",
    "reason": "用同一把互斥锁保护整个更新，或对独立计数器使用原子自增，可让操作不会相互覆盖。核对时，把各线程确认成功的次数加起来就是期望总数。",
    "pitfall": "真实 C++ 线程无同步地读写同一个普通整数会产生数据竞争，行为未定义。演示的输出只是一个解释更新丢失的顺序模型，不能据此预测含数据竞争的程序。",
    "hint": "先计算所有成功自增的次数之和，再比较实测计数。一次结果一致能证明代码没有数据竞争吗？"
  },
  {
    "guide": "先把读者数改成 0，保留没有写者的状态。再让写者持锁，比较这两种状态下读写请求的结果。",
    "expected": "1 0",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int readers=2; bool writer=false;\n    bool canRead=!writer;\n    // 读请求排除写者。写请求还要排除所有读者。\n    bool canWrite=!writer && readers==0;\n    cout << canRead << \" \" << canWrite;\n}\n",
    "reason": "共享读只需要确认没有写者。独占写除了检查没有其他写者，还必须确认读者数为 0。",
    "pitfall": "兼容性判断只说明访问方式是否冲突。真实锁的实现可能考虑排队中的写者，不能仅凭这样的状态表断定实际调度顺序。",
    "hint": "用一个布尔条件表达“没有写者”，再想想写请求还需要额外满足什么条件。"
  },
  {
    "guide": "将示例中的最后一个 0 改成 1，再换成 3，分别测试重复领取与编号越界。",
    "expected": "1",
    "code": "#include <iostream>\n#include <algorithm>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> ids{2,1,0};\n    // 排序后逐项比较下标。完整日志还要检查记录数恰好为 n。\n    sort(ids.begin(),ids.end());\n    bool ok=true;\n    for (int i=0;i<3;++i) if (ids[i]!=i) ok=false;\n    cout << ok;\n}\n",
    "reason": "领取顺序可以改变，编号集合及每个编号的次数不能变。排序后只要有一处不匹配，就不可能恰好覆盖全部任务。",
    "pitfall": "仅比较编号之和会遗漏错误。`[0, 0, 3, 3]` 和 `[0, 1, 2, 3]` 的总和相同，前者仍有两个编号缺失。",
    "hint": "假设 n 为 4，编号 0、1、2 都只出现一次，这份日志是否完整？比较下标之前还应检查什么？"
  },
  {
    "guide": "把第二个事件的时刻从 7 改为 8。示例用 −1 表示没有按时就绪，完整练习要求输出 `TIMEOUT`。",
    "expected": "7",
    "code": "#include <iostream>\n#include <vector>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    int deadline=7, readyAt=-1;\n    vector<pair<int,bool>> events{{3,false},{7,true}};\n    for (auto e:events) {\n        // 只有检查时间不晚于截止值，且谓词为真，才记录首次就绪时刻。\n        if (e.first<=deadline && e.second) { readyAt=e.first; break; }\n    }\n    cout << readyAt;\n}\n",
    "reason": "真实程序中，`wait_for` 接受相对时长，`wait_until` 接受绝对时刻。若要让多次重试共享同一份等待预算，可先计算固定截止时刻，再围绕同一个时刻检查谓词。",
    "pitfall": "不要把收到通知当作条件成立。真实线程还要重新获取锁才能判断状态，返回时刻可能晚于给出的截止时刻。本题以日志中的检查时刻为准。",
    "hint": "读取到截止时刻之后的事件时，后面还会出现合法的更早时刻吗？"
  },
  {
    "guide": "把阈值改成 0.4，检查刚好等于阈值的那一项。再交换两条赋值语句，看看输出顺序是否变化。",
    "expected": "1 0",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    double threshold=0.5;\n    vector<int> results(2);\n    // 按照原任务编号写入结果，完成顺序不会改变最终的展示顺序。\n    results[1]=(0.4>=threshold); // 任务 1 先完成\n    results[0]=(0.5>=threshold);\n    for (int r:results) cout << r << \" \";\n}\n",
    "reason": "接收结果与展示结果可以分开。按提交顺序保存 future，再依次调用 `get()`，即使任务先后完成的时间不同，也能按要求输出。",
    "pitfall": "“达到阈值”包含相等，判断应写成 `score >= threshold`。网页示例只演示数据如何归位，真实线程还必须先确认任务完成，才能读取其结果。",
    "hint": "若第 2 个任务先完成，结果应该立刻输出，还是放到指定位置等待统一读取？"
  },
  {
    "guide": "交换两个任务的完成次序，检查输出是否相同。再把参数改为 100000，观察保存平方需要多大的整数类型。",
    "expected": "4 16",
    "code": "#include <iostream>\n#include <vector>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    vector<long long> results(2);\n    for (auto job:vector<pair<int,int>>{{1,4},{0,-2}}) {\n        // 1LL 使第一次乘法就使用 long long，避免在赋值前发生整数溢出。\n        results[job.first]=1LL*job.second*job.second;\n    }\n    for (auto x:results) cout << x << \" \";\n}\n",
    "reason": "题目保证编号各出现一次，且范围为 0 至 n − 1，可以直接用编号作为数组下标，无需排序。",
    "pitfall": "100000 的平方是 10000000000，超过 32 位有符号整数范围。乘法前就要把操作数提升到 `long long`，只把计算结果赋给较宽类型已经太晚。",
    "hint": "哪一个字段决定写入位置？哪一个字段决定写入的数值？"
  },
  {
    "guide": "把第二组里的 2 改为 3，重新读取频次表。再把所有编号放在同一组里，判断结果应不应该改变。",
    "expected": "1 1 2 0",
    "code": "#include <iostream>\n#include <array>\n\nusing namespace std;\n\nint main() {\n    array<int,4> count{};\n    for (int id:{0,2}) ++count[id];\n    // 两个消费者写入同一张统计表，才能识别跨消费者的重复编号。\n    for (int id:{1,2}) ++count[id];\n    for (int hits:count) cout << hits << \" \";\n}\n",
    "reason": "总领取次数相同并不意味着任务一一对应。按编号累计次数，可以同时查出跨消费者的重复、同一消费者重复领取和任务遗漏。",
    "pitfall": "两个消费日志都可能有空行。按行读取可以保留空日志的含义。检查编号范围后再用它访问数组。",
    "hint": "只比较两组记录的总数与 n，能发现一次重复恰好抵消一次遗漏的情况吗？"
  },
  {
    "guide": "第一次重置后再创建一个新对象，观察它在何时打印析构信息。区分命令处理期间的销毁与离开 main 后的自动清理。",
    "expected": "destroy 1",
    "code": "#include <iostream>\n#include <memory>\n\nusing namespace std;\n\nint main() {\n    struct Item { ~Item(){ cout << \"destroy \"; } };\n    auto p=make_unique<Item>();\n    [[maybe_unused]] auto raw=p.get(); // 只借用地址。对象销毁后 raw 悬空，不能再解引用。\n    // 第一次重置销毁对象。若对空指针再重置一次，不会重复析构。\n    p.reset(); p.reset();\n    cout << (p==nullptr);\n}\n",
    "reason": "对象是否存在与析构次数是两个不同的信息。`READ` 只检查所有者是否持有对象，成功释放一次才增加一次析构计数。",
    "pitfall": "不能拿释放前保存的裸地址判断对象是否仍然有效。对象销毁后，保存地址的变量可能仍不为空，此时解引用会产生未定义行为。",
    "hint": "如果输入中没有 RESET，输出统计时对象是否还存活？程序结束时的清理应否计入本题？"
  },
  {
    "guide": "尝试在 main 中直接读取 `child.value`，再恢复通过成员函数读取的写法。比较两次访问发生的位置。",
    "expected": "4",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    struct Base { protected: int value=4; };\n    // 派生类成员函数可以通过当前对象访问继承来的 protected 成员。\n    struct Child:Base { int read() const { return value; } };\n    Child child; cout << child.read();\n}\n",
    "reason": "访问控制在编译时检查。通过一个公开查询函数提供只读结果，可以让外部取得所需的数值，同时把成员的存储和修改方式保留在类内。",
    "pitfall": "派生类有条件地访问基类的 protected 成员，并不意味着它能通过任意基类对象访问。本题明确限定为派生类通过自己的对象访问。",
    "hint": "先判断访问者属于类自身、派生类还是普通外部代码，再对照三种访问级别。哪一种访问级别只允许类自己直接访问？"
  },
  {
    "guide": "把函数调用改为 `f(8)`，观察返回值。再让声明和定义只在返回类型上不同，阅读编译器的诊断。",
    "expected": "3",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint f(int);\n// 前面的声明和这里的定义描述同一个函数，参数名不改变函数类型。\nint f(int x){ return x+1; }\n\nint main() {\n    cout << f(2);\n}\n",
    "reason": "调用点可以忽略返回值，所以编译器不能靠期待的返回类型区分本题的两个同名普通函数。形参的名称同样不会产生新的重载。",
    "pitfall": "对按值参数，`int f(const int)` 与 `int f(int)` 声明的是同一个函数。判断重载时不能把形参的顶层 const 当作额外类型差异。",
    "hint": "先比较两个声明的参数类型。如果参数相同，怎样区分重复声明和冲突声明？"
  },
  {
    "guide": "把 `[x]() mutable` 改成 `[&x]()`，保留函数体和输出语句。观察返回值与外部 x 是否仍然不同。",
    "expected": "7 5",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int x=5;\n    // mutable 让闭包可以修改捕获的副本，原来的整数 x 保持不变。\n    auto add=[x]() mutable { return x+=2; };\n    cout << add() << \" \" << x;\n}\n",
    "reason": "对同一个按值捕获的可变闭包调用两次，第二次会使用第一次修改过的副本。重新创建闭包才会从外部 x 再复制一次。",
    "pitfall": "两次独立实验应从相同的初值开始。引用捕获允许修改原变量，但不能延长它的生命周期。",
    "hint": "题目问的是调用结束后外部 x 的值。它与 Lambda 返回的值一定相同吗？"
  },
  {
    "guide": "把第二个 `inspect(move(r))` 换成 `inspect(r)`。声明中的两个 & 还在，为什么输出却变了？",
    "expected": "L R",
    "code": "#include <iostream>\n#include <utility>\n\nusing namespace std;\n\nvoid inspect(int&){ cout << \"L \"; }\nvoid inspect(int&&){ cout << \"R \"; }\n\nint main() {\n    int&& r=3;\n    // r 本身是左值表达式，move(r) 则产生指向同一个对象的将亡值。\n    inspect(r); inspect(move(r));\n}\n",
    "reason": "重载选择依据实参表达式。转成将亡值使右值引用形参可以绑定这个对象，而示例的函数只打印标签，未转移任何资源。",
    "pitfall": "右值包括纯右值和将亡值。两者都能匹配本例的右值引用版本，但题目要求进一步分辨它们。",
    "hint": "判断时先看表达式表示的是具名对象、一个新计算出的数，还是一个允许转移资源的已有对象。"
  },
  {
    "guide": "再把 q 中的所有权移回 p，观察第二次读取 `bool(p)` 的结果。对照每条语句，找出实际调用移动操作的位置。",
    "expected": "1 0",
    "code": "#include <iostream>\n#include <utility>\n#include <memory>\n\nusing namespace std;\n\nint main() {\n    auto p=make_unique<int>(3);\n    (void)move(p); cout << bool(p) << \" \";\n    // 真正接管整数的是 q 的移动构造函数，前面的类型转换没有接收者。\n    auto q=move(p); cout << bool(p);\n}\n",
    "reason": "`std::unique_ptr` 的移动操作明确规定来源变空。这个行为来自智能指针类型自己的实现，单独的类型转换不会清空任何变量。",
    "pitfall": "不要把某个类型的移动后状态推广到所有类型。若接收方只有复制接口，有些可复制类型即使使用了 move，最后仍可能调用复制构造。",
    "hint": "输入 CAST 和 TRANSFER 时，哪一个操作真的创建了接收资源的对象？"
  },
  {
    "guide": "用 `make_shared<int>(*a)` 创建 b，再检查引用计数和地址。为什么这次不会得到两个共享所有者？",
    "expected": "2 1",
    "code": "#include <iostream>\n#include <memory>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    auto a=make_shared<int>(3);\n    // 直接复制 shared_ptr 后，两个变量共享同一控制块和同一个整数对象。\n    auto b=a;\n    cout << b.use_count() << \" \" << (a.get()==b.get());\n}\n",
    "reason": "复制 shared_ptr 会共享控制块和管理责任。用原对象的值创建一个新对象则产生独立的控制块，两个对象可以分别销毁。",
    "pitfall": "普通 shared_ptr 的值相等不能普遍替代所有权比较。本例用 make_shared 创建普通整数，再进行复制，因此既共享控制块，也指向同一个整数。",
    "hint": "先排除无法通过编译的操作，再判断复制和移动结束后，源与目标各自是否非空。"
  },
  {
    "guide": "将 `watch.expired()` 改成 `watch.use_count()`，比较“对象已经销毁”和“剩余强引用数”两项结果。",
    "expected": "1",
    "code": "#include <iostream>\n#include <memory>\n\nusing namespace std;\n\nint main() {\n    // 正向使用共享所有权，回访使用弱引用，避免两个对象彼此强持有。\n    struct Node { shared_ptr<Node> next; weak_ptr<Node> back; };\n    weak_ptr<Node> watch;\n    {\n        auto a=make_shared<Node>(), b=make_shared<Node>();\n        a->next=b;\n        b->back=a;\n        watch=b;\n        b.reset(); // a 的 next 仍持有第二个节点。\n        a.reset(); // 第一个节点析构，其 next 也随之释放。\n    }\n    cout << watch.expired();\n}\n",
    "reason": "若所有边都是强引用，即使移除所有外部所有者，每个对象仍至少被前一个对象持有。若有弱边，它的目标在移除外部所有者后就能开始释放。",
    "pitfall": "对于存在多个环的一般对象图，改掉一条边并不一定解除所有环。这里的判断依赖“恰好一个单向环”这个约束。",
    "hint": "在外部引用全部释放后，先尝试找一个没有任何强引用指向它的对象。它释放后会影响谁？"
  },
  {
    "guide": "把第二次下标查询也改成 `find(7)`，观察键的数量。再恢复下标并重复查询同一个键，比较两次结果。",
    "expected": "0 1",
    "code": "#include <iostream>\n#include <map>\n\nusing namespace std;\n\nint main() {\n    map<int,int> counts;\n    (void)counts.find(7); cout << counts.size() << \" \";\n    // 即使没有显式赋值，访问一个不存在的下标也会在 map 中创建新键。\n    (void)counts[7]; cout << counts.size();\n}\n",
    "reason": "查找缺失键时，`find` 返回尾后迭代器，适合只读核验。若要为新键建立计数器，下标自动初始化整数的行为就很方便。",
    "pitfall": "题目问的是键的数量，重复访问同一个键不会增加大小。执行 ERASE 时还要保留奇数原有的相对顺序。",
    "hint": "把操作分为取一个值、筛选序列和统计键数三类。哪一种查询会给空 map 增加新键？"
  },
  {
    "guide": "在示例中给节点 2 增加到 0 的边，并把节点 0 的入度改成 1。再次运行，比较成功移除的节点数。",
    "expected": "3",
    "code": "#include <iostream>\n#include <queue>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<vector<int>> edges{{1},{2},{}};\n    vector<int> degree{0,1,1}; queue<int> ready;\n    for (int i=0;i<3;++i) if (!degree[i]) ready.push(i);\n    int removed=0;\n    while (!ready.empty()) {\n        int u=ready.front(); ready.pop(); ++removed;\n        // 移除一条依赖关系后，只有入度降为零的后继才能进入队列。\n        for (int v:edges[u]) if (--degree[v]==0) ready.push(v);\n    }\n    cout << removed;\n}\n",
    "reason": "若仍有节点却没有入度为 0 的候选，从任一剩余节点沿前驱不断回溯，有限节点中必然有重复，因此存在有向环。",
    "pitfall": "顺序约束存在环，说明无法按这些约束安排统一顺序，提示有死锁风险。它不能证明某次实际运行一定死锁。题目还要求重复约束只计一次。",
    "hint": "当待处理队列为空时，用哪个计数与不同锁的总数比较，可以判断全部约束是否都能满足？"
  },
  {
    "guide": "把最后的 0.8 改成 0.5，检查高分数量和低分数量。两者之和是否一定等于记录数？",
    "expected": "1 1",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int high=0,low=0;\n    for (double score:{0.4,0.5,0.8}) {\n        // 等于阈值时两项条件都不成立，两个计数都保持原值。\n        high+=score>0.5; low+=score<0.5;\n    }\n    cout << high << \" \" << low;\n}\n",
    "reason": "比较器只决定先后顺序，频次与重排无关。因此可以在读取时累加两个计数，也可以在排序后统计。",
    "pitfall": "不能用总数减去高分数直接得到低分数，否则会把恰好等于 0.5 的记录也算作低分。比较器也要明确同分时按编号排序。",
    "hint": "哪些记录既不计入高分数也不计入低分数？输出排序后的名单时能省略这些记录吗？"
  },
  {
    "guide": "把第一个参数从 3 改为 2，观察小数部分是否保留。再试着显式指定 `int`，比较转换发生的位置。",
    "expected": "3",
    "code": "#include <iostream>\n\nusing namespace std;\n\ntemplate<class T>\nT larger(T a,T b){ return a<b ? b : a; }\n\nint main() {\n    // 显式指定 double 后，两个参数都转换成 double 再比较。\n    cout << larger<double>(3,2.5);\n}\n",
    "reason": "推导要先确定函数模板参数，显式指定 T 则绕过了这一步。目标类型已知时，编译器可以对普通函数实参执行允许的隐式转换。",
    "pitfall": "指定较窄的类型可能损失精度。例如 `larger<int>(2, 2.5)` 会在进入函数前把 2.5 截断成 2。",
    "hint": "AUTO 模式什么时候要报告推导冲突？DOUBLE 模式需要先把两个输入都转换成哪种类型？"
  },
  {
    "guide": "先只把 `synchronized` 改为真。再把 `endUse` 改成 9，观察哪个条件变成了假。",
    "expected": "1 0",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int birth=1, end=8, startUse=3, endUse=8;\n    // 先检查使用区间是否完全被生命周期覆盖，再核对访问是否同步。\n    bool covered=birth<=startUse && endUse<=end;\n    bool synchronized=false;\n    cout << covered << \" \" << (covered && synchronized);\n}\n",
    "reason": "主线程可以在局部变量销毁前等待工作线程结束，确保最后一次访问发生在对象仍然有效时。使用互斥锁则是为了解决冲突访问，这两种约束需要分别检查。",
    "pitfall": "互斥锁不能让一个已经销毁的局部变量重新有效。反过来，线程结束前对象一直存在，也无法排除期间发生的未同步读写冲突。",
    "hint": "两个区间都采用左闭右开形式。线程最后的使用边界能和对象销毁边界相等吗？还要检查输入中的哪个标记？"
  }
];
