const demos = [
  {
    "guide": "先运行一次，观察第一名、第二名怎么在更新时完成“顺位让贤”。然后把 7 改成 4 试试——你会发现遇到和第一名相等的数时，两个名次都不会动。",
    "expected": "7 4",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int first = 4;\n    int second = 1;\n    const int value = 7;\n    if (value > first) {\n        // 先把旧第一名退给第二名，再覆盖 first，顺序反了就会把旧第一名弄丢。\n        second = first;\n        first = value;\n    }\n    cout << first << \" \" << second;\n}\n",
    "reason": "只要维护好当前已知的“前两名不同值”，新来的数只需要和这两个位置比大小：比第一名大就顶掉它并顺延；介于两者之间就只更新第二名；比第二名还小（或等于其中之一）直接忽略，完全省去排序。",
    "pitfall": "千万别把“第二大”的初始值设成 0 或 INT_MIN！如果输入全是负数（或者本身就包含 INT_MIN），就会分不清“还没找到第二大”和“第二大恰好就是这个值”。用 bool 标记或 std::optional 才稳妥。",
    "hint": "如果最大的数重复出现了两次，第二个槽位应该存什么？"
  },
  {
    "guide": "两个下标就像两根手指，分别指着左右两段剩下的第一个数。试着把 right[0] 改成 1 再跑一遍，看看这次轮到哪边“出队”，另一边的下标为什么纹丝不动。",
    "expected": "2 1 0",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> left{2, 8}, right{3, 5};\n    int i = 0, j = 0;\n    // 两边都已经升序排好，只看各自队头谁小就拿谁，拿完只把那一边的指针往前挪一格。\n    int next = left[i] <= right[j] ? left[i++] : right[j++];\n    cout << next << \" \" << i << \" \" << j;\n}\n",
    "reason": "因为两段序列各自已经排好序，所以剩下的所有元素里，最小的那一个必然蹲在左边队头或右边队头。每次挑走较小的队头后，如果某一边先拿空，另一边剩下的整段直接顺次接在末尾就行。",
    "pitfall": "别忘了“某一条序列可能一开始就是空行”，也别在一条已经走到末尾（i == left.size()）时还去强行比较 left[i] 和 right[j]，主循环结束后记得分别把两条尾巴补齐。",
    "hint": "两个有序序列里，下一个最小的数最多只可能藏在哪两个位置？"
  },
  {
    "guide": "注意写下标 write 只在碰到非零数时才往前走。试着把数组里的 5 改成 0，运行看看“有效非零前缀”和后面“统一补零区间”的分界线怎么移动。",
    "expected": "5 2 0 0",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{0, 5, 0, 2};\n    int write = 0;\n    for (int x : a) if (x != 0) a[write++] = x;\n    // write 左边已经全是按顺序排好的非零数，剩下的空位统一填 0 就行。\n    while (write < int(a.size())) a[write++] = 0;\n    for (int x : a) cout << x << \" \";\n}\n",
    "reason": "写指针永远不会跑得比读指针快，所以把后面的非零元素直接搬到前面 write 的位置，绝对不会踩到还没来得及读的旧数据。这样既不用额外开数组，又能稳稳保住非零元素的先后顺序。",
    "pitfall": "容易忘记把写指针 write 后面的残留元素清零——前面覆盖完后，末尾原本放着非零数的格子还留着旧值；另外遇到全 0 数组时，write 停在 0，补零循环也要能正常跑完。",
    "hint": "原地往前搬非零值时，怎样保证还没读过的数不会被半路覆盖掉？"
  },
  {
    "guide": "每次只拿当前值和“上一个刚留下的数”比较。试着把输入末尾的 4 改成 5 再运行，看看结果什么时候会多出一个元素。",
    "expected": "2 4",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> kept;\n    for (int x : {2, 2, 4, 4}) {\n        // 有序序列里重复的数肯定挨在一起，只要跟最后留下来的那个比一比就行。\n        if (kept.empty()  or  kept.back() != x) kept.push_back(x);\n    }\n    for (int x : kept) cout << x << \" \";\n}\n",
    "reason": "这一招能成立，全靠“输入已经排好序”这个大前提——相同的数字必定紧紧挨在一起，所以没必要记住所有历史元素，盯着最后一个留下的数就够了。",
    "pitfall": "第一个元素（kept 为空时）不能直接读 kept.back()；另外如果题目给的不是有序序列，只看上一项就会漏掉隔着好几个位置的重复值。",
    "hint": "既然数组已经有序，留住一个值之后，还有必要回头翻看更早的数吗？"
  },
  {
    "guide": "代码先印出了整张前缀和表，再演示一次区间相减。试着把 left 从 1 改成 0，看看 P[0] 这个“空前缀”是怎么帮从头开始的查询省掉特判的。",
    "expected": "0 4 2 9 5",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<long long> p{0};\n    // p[0] = 0 代表空前缀，后面每多读一个数，就记录一个累计总和。\n    for (int x : {4, -2, 7}) p.push_back(p.back() + x);\n    for (auto v : p) cout << v << \" \";\n    int left = 1, right = 2;\n    cout << p[right + 1] - p[left];\n}\n",
    "reason": "把前缀和 P[i] 想成“切在下标 i 左侧的一刀”：下标 l 左边那刀是 P[l]，下标 r 右边那刀是 P[r+1]。花 O(n) 预先切好后，不管后面问多少次区间和，每次都能 O(1) 一刀相减算出来。",
    "pitfall": "最容易错两处：一是下标对齐写混，闭区间 [l, r] 对应的是 P[r+1] - P[l] 而不是 P[r] - P[l]；二是累加和遇到十亿级大数时，int 会直接溢出，务必用 long long。",
    "hint": "如果查询的闭区间里只包含下标 i 这一个元素，应该用哪两个前缀和相减？"
  },
  {
    "guide": "先单独测一下字符判断。把 right 改成标点符号再运行，观察“是不是有效字符”和“忽略大小写是否相等”是先后两步不同的检查。",
    "expected": "1 1",
    "code": "#include <iostream>\n#include <cctype>\n\nusing namespace std;\n\nint main() {\n    unsigned char left = 'A', right = 'a';\n    cout << bool(isalnum(right)) << \" \";\n    // 两边都先停在字母或数字上，再统一转成小写比较。\n    cout << (tolower(left) == tolower(right));\n}\n",
    "reason": "左右双指针往中间挤的时候，可能一头连续遇到好几个标点、另一头却停在字母上，所以每一侧必须各自跳过无效字符。最后如果两指针擦肩而过或重合，就证明全部有效字符都配对成功。",
    "pitfall": "调用 <cctype> 的 isalnum、tolower 时，如果直接传入带符号且值为负的 char（比如非 ASCII 字节），在 C++ 里属于未定义行为，一定要先转成 unsigned char；另外指针每次自增/自减都要守住 left < right 边界。",
    "hint": "左边指针遇到逗号跳过时，右边指针也要跟着一起动吗？"
  },
  {
    "guide": "每读一个字母只动一个计数槽。试着把第二个词改成 baa，再改成 aaa，运行看看最后哪几个槽没能归零。",
    "expected": "0 0 0",
    "code": "#include <iostream>\n#include <array>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    array<int, 26> count{};\n    for (char c : string(\"abc\")) ++count[c - 'a'];\n    // 第二个词逐个把字母库存抵消掉，全部归零才算异位词。\n    for (char c : string(\"cab\")) --count[c - 'a'];\n    cout << count[0] << \" \" << count[1] << \" \" << count[2];\n}\n",
    "reason": "小写字母 'a' 到 'z' 的编码是连续的，用 c - 'a' 就能直接映射到 0..25 的数组下标。一个字符串加、另一个字符串减，最后 26 格全为 0，就等价于两串的字母频数完全一样。",
    "pitfall": "如果题目没限定全是小写英文字母（比如混有大写、空格或符号），直接写 c - 'a' 就会下标越界；另外就算两串长度相同，也不能只用异或——比如 aa 和 bb 异或起来也全是 0。",
    "hint": "如果两串长度一样、异或和也一样，能说明它们一定是异位词吗？"
  },
  {
    "guide": "先拿第一个词当候选前缀，每来一个新词就砍掉后面不匹配的部分。把 cat 改成 dog 试试，看看前缀是怎么一步步缩成空串的。",
    "expected": "ca",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    string prefix = \"cart\";\n    for (string word : {\"car\", \"cat\"}) {\n        size_t i = 0;\n        while (i < prefix.size() && i < word.size() && prefix[i] == word[i]) ++i;\n        // 只要发现不匹配或某一方结束，公共前缀最多就只能留到 i 这里。\n        prefix.resize(i);\n    }\n    cout << prefix;\n}\n",
    "reason": "所有单词的公共前缀只会越收越短，绝不可能因为后面又来个新词而重新变长。拿第一个词做起始上限，每对比一个新词就“削短”一次，一旦削成空串其实就可以直接停下。",
    "pitfall": "逐位比较 prefix[i] 和 word[i] 之前，必须同时检查 i 没有超出两边的长度，否则遇到像 cart 后面跟个更短的 car 时就会越界访问。",
    "hint": "如果新读到的单词比当前的候选前缀还要短，该怎么处理？"
  },
  {
    "guide": "观察固定窗口右移一格时的增量更新：吐出左边一个，吞进右边一个。把新加入的 e 改成 k，看看计数变化怎么从 +1 变成 0。",
    "expected": "2",
    "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    string vowels = \"aeiou\";\n    auto vowel = [&](char c) { return vowels.find(c) != string::npos; };\n    int count = 1; // 原窗口 ca\n    // 减掉刚滑出左边的字符，加上刚滑进右边的字符，不用重头数一遍。\n    count -= vowel('c');\n    count += vowel('e');\n    cout << count;\n}\n",
    "reason": "窗口定长 k 时，每次右滑一格，中间 k-1 个字符根本没变。把重复劳动省掉，整个字符串扫一遍只需 O(n)，不会像两层循环那样变成 O(nk)。",
    "pitfall": "在窗口还没凑够完整长度 k 之前（比如 i < k - 1 时），既不能急着把左边的字符减掉，也不应该提前拿不完整的窗口去更新最终答案（虽然本题计数只增不减，但养成攒够长度再更新的习惯很关键）。",
    "hint": "窗口整体往右挪一格，真正进出窗口的字符有几个？"
  },
  {
    "guide": "注意 left 的作用是“守住无重复窗口的底线”。把 old 改成 3 再运行，对比“旧重复在窗口内”和“旧重复早就被甩在窗口外”时 left 的反应。",
    "expected": "2",
    "code": "#include <iostream>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    int left = 2, old = 0;\n    // 只有上次出现位置落在当前窗口里，才需要把 left 往右推；绝不能让 left 倒退回去。\n    left = max(left, old + 1);\n    cout << left;\n}\n",
    "reason": "用数组记下每个字符“最后一次出现的位置”。新字符进来撞车时，直接拿 max(left, last[c] + 1) 更新左边界，一步就能越过那个旧字符，保证 left 只进不退。",
    "pitfall": "最经典的错误就是直接写 left = last[c] + 1 而不套 max！就像 abba 读到最后一个 a 时，last['a'] + 1 是 1，如果不取 max，left 就会从 2 倒退回 1，把中间那两个 b 给包进窗口里。",
    "hint": "如果重复字符上次出现的位置已经在左边界 left 左边了，还要移动 left 吗？"
  },
  {
    "guide": "表里已经记下第一个 5 的下标 0。读到下标 1 的第二个 5 时，目标 10 还差多少？运行后，把 `target` 改为 11，看看程序什么时候输出 `missing`。",
    "expected": "0 1",
    "code": "#include <iostream>\n#include <map>\n\nusing namespace std;\n\nint main() {\n    map<int,int> seen{{5, 0}};\n    int target = 10, current = 5;\n    // 先去表里找“之前出现过的搭档”，再把自己记进去，就不会自己配自己。\n    auto it = seen.find(target - current);\n    if (it != seen.end()) cout << it->second << \" \" << 1;\n    else cout << \"missing\";\n}\n",
    "reason": "把“找 a + b == target”转成“手头有 b，问 target - b 之前见没见过”，就变成了单次查表。更妙的是，先查表、没找到再登记当前数，既不会误把同一个元素配两次，又能顺利让两个相等的数（如 5 和 5）成功配对。",
    "pitfall": "如果先把当前下标写进表，第二个 5 会覆盖第一个 5 的下标，查找时就可能把位置 1 用两次。查表时只考虑已经处理过的位置。",
    "hint": "为什么一定要“先查补数，后记录当前下标”？如果顺序反过来会出什么事？"
  },
  {
    "guide": "第一遍统计次数，第二遍按原数组顺序找答案。试着把末尾的 2 改成 7，观察第一个只出现一次的数会怎么变。",
    "expected": "7",
    "code": "#include <iostream>\n#include <map>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> values{8, 7, 8, 2};\n    map<int,int> count;\n    for (int x : values) ++count[x];\n    // 第二遍必须顺着原数组走，第一个出现次数为 1 的才是“最早的唯一值”。\n    for (int x : values) if (count[x] == 1) { cout << x; break; }\n}\n",
    "reason": "只扫描第一遍时，你刚看见某个数，没办法预知它后面会不会再次登场。只有先把频数表建完，第二遍再沿原本的输入序列查表，才能同时满足“只出现一次”和“最靠前”两个条件。",
    "pitfall": "很多人图省事，建完 map 后直接遍历 map 找 value == 1 的键——但 map 是按数值从小到大排的，不是按输入先后排的！比如输入 [8, 7, 8, 2]，遍历 map 会错输出 2 而不是 7。",
    "hint": "如果直接遍历按数值大小排好序的 map，找出来的还会是“最先出现”的那个数吗？"
  },
  {
    "guide": "栈顶永远代表“最晚打开、最该先关掉”的左括号。把判断里的左方括号改成左圆括号，再运行一次。对照两次输出的 1 和 0，判断栈顶是否匹配。",
    "expected": "1",
    "code": "#include <iostream>\n#include <stack>\n\nusing namespace std;\n\nint main() {\n    stack<char> pending;\n    pending.push('(');\n    pending.push('[');\n    // 遇到右括号时，必须确认栈不空，且栈顶刚好是配对的那一个左括号。\n    cout << (!pending.empty() && pending.top() == '[');\n}\n",
    "reason": "左括号层层嵌套时，总是最后打开的那一层最先遇到右括号来关闭。栈的“后进先出”正好天然记住了每一层该配哪种类型的右括号。",
    "pitfall": "别漏掉两个边界检查：一是遇到右括号时直接调用 pending.top() 却没先判 !pending.empty()，访问空栈的栈顶会产生未定义行为；二是整串扫完以后忘了检查 pending.empty()，导致像 \"([]\" 这样还剩左括号没关的串被误判成合法。",
    "hint": "只数左括号和右括号的个数相不相等，能判断 ([)] 合法吗？"
  },
  {
    "guide": "单调栈里存下标，才能用下标相减算出等了几天。试着把 temp[2] 从 23 降到 20，看看“严格更暖”和“一样暖”到底怎么区分。",
    "expected": "1 2",
    "code": "#include <iostream>\n#include <stack>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> temp{20,20,23};\n    stack<int> waiting;\n    waiting.push(0); waiting.push(1);\n    // 只有今天严格高于栈顶那天的温度，才说明栈顶那天终于等到了更暖日。\n    while (!waiting.empty() && temp[2] > temp[waiting.top()]) {\n        cout << 2 - waiting.top() << \" \";\n        waiting.pop();\n    }\n}\n",
    "reason": "只要后面一直没变暖，这些等待中的日子温度必然是非递增地叠在栈里。一旦迎来某个升温日，栈顶里所有比今天冷的日子都会集中结算答案并弹栈，每个下标最多进栈一次、出栈一次，总体仍是 O(n)。",
    "pitfall": "注意两点：一是“严格更暖”对应 > 而不是 >=，像两天都是 20° 时不能弹出前一天；二是栈里要存日期下标而不是温度值，否则弹栈时不知道怎么算间隔天数，也不知道答案该填回哪个位置。",
    "hint": "今天和昨天温度完全一样时，昨天算等到了“更暖日”吗？"
  },
  {
    "guide": "队首永远是最早到达的请求。对比代码里的 < 和 <=，看看刚好踩在 now - 3000 边界线上的请求到底该留还是该删。",
    "expected": "2",
    "code": "#include <iostream>\n#include <deque>\n\nusing namespace std;\n\nint main() {\n    deque<int> times{999,1000,4000};\n    int now = 4000;\n    // 窗口是闭区间 [now - 3000, now]，所以只踢掉严格小于下界的旧请求。\n    while (!times.empty() && times.front() < now - 3000) times.pop_front();\n    cout << times.size();\n}\n",
    "reason": "因为请求时间戳是递增的，队首永远是目前还留着的最老请求。一旦发现队首没过期，它后面所有请求肯定也都没过期，可以立刻停止弹出；每个请求最多进队、出队各一次，均摊复杂度是 O(1)。",
    "pitfall": "一不小心把 < 写成 <= 就会把恰好等于 t - 3000 的请求踢出去；另外如果时间戳可能超过 20 亿（或者后面有减法计算），用 long long 会更稳妥。",
    "hint": "恰好发生在 3000 毫秒前的那个请求，算在闭区间 [t-3000, t] 里面吗？"
  },
  {
    "guide": "比较器就是给两条记录定先后：先比分数，同分再比姓名。试着改一改 Bo 的分数，看看决定它排名的分别是哪一行代码。",
    "expected": "Cy Ada Bo",
    "code": "#include <iostream>\n#include <algorithm>\n#include <vector>\n#include <string>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    vector<pair<string,int>> a{{\"Bo\",8},{\"Ada\",8},{\"Cy\",9}};\n    sort(a.begin(), a.end(), [](const auto& x, const auto& y) {\n        // 分数不同时直接由分数决定；只有完全同分才轮到姓名出马。\n        if (x.second != y.second) return x.second > y.second;\n        return x.first < y.first;\n    });\n    for (const auto& item : a) cout << item.first << \" \";\n}\n",
    "reason": "多关键字排序写起来最稳的模板就是“依次排除不同的键”：主关键字不相等就直接返回高低，相等才顺延到下一个关键字，层次分明且不容易写反。",
    "pitfall": "在 std::sort 的比较器里千万不能用 <= 或 >=！比较器要求满足“严格弱序”，两个完全相同的元素互相比较必须返回 false，否则轻则排错，重则越界崩溃。",
    "hint": "次关键字“姓名”在什么条件下才能参与决定先后？"
  },
  {
    "guide": "合并时当前段的右端点只能往右扩、不能往回缩。先运行一次看小区间被包含的情况，再把 nextLeft 改成 6，看看新段什么时候才分开。",
    "expected": "5",
    "code": "#include <iostream>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    int end = 5, nextLeft = 2, nextRight = 3;\n    // 只要左端没超过当前右端就能合，注意右端要取两者的最大值。\n    if (nextLeft <= end) cout << max(end, nextRight);\n    else cout << \"separate\";\n}\n",
    "reason": "先把所有区间按左端点排好序，就能确保“如果连下一个区间都接不上当前段的右端，那再往后的区间左端只会更大，更不可能接上”，于是当前段可以放心定案。",
    "pitfall": "最容易漏掉两个细节：一是合并后更新右端直接写成 end = nextRight 忘了套 max，结果遇到 [1, 5] 吞并 [2, 3] 时右端反而缩回 3 了；二是像 [1, 3] 和 [3, 4] 这样端点恰好相接的闭区间，也是有交集需要合并的（用 <=）。",
    "hint": "如果后面来的区间完全被包在当前区间里面，合并后的右端点应该怎么变？"
  },
  {
    "guide": "lower_bound 返回的是迭代器，减去 begin() 才是下标。试着把目标 2 改成 8，看看当目标比所有数都大时，迭代器停在什么危险位置。",
    "expected": "1 3",
    "code": "#include <iostream>\n#include <algorithm>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{1,3,3,6};\n    // lower_bound 找的是第一个 ≥ 2 的位置，就算数组里没有 2 它也会返回一个位置。\n    auto it = lower_bound(a.begin(), a.end(), 2);\n    cout << it - a.begin() << \" \";\n    if (it != a.end()) cout << *it;\n}\n",
    "reason": "lower_bound 在有序序列上划分出一个清晰的分界：它左边全严格小于目标，从它开始全大于等于目标。所以不管目标存不存在，它都能稳定找出“第一个不小于目标的位置”。",
    "pitfall": "拿到 lower_bound 返回的迭代器后，直接解引用 *it 是大忌！它既可能等于 a.end()（所有数都比目标小），也可能指向一个比目标更大的数（目标压根没出现）。必须先判 it != a.end() && *it == key。",
    "hint": "lower_bound 找到第一个 ≥ 目标的位置后，还要再检查哪两个条件才能确认“找到了”？"
  },
  {
    "guide": "lower_bound 和 upper_bound 的距离正好等于目标出现的次数。把 key 改成不存在的 5 试试，观察两个边界怎么缩到重合。",
    "expected": "1 3 2",
    "code": "#include <iostream>\n#include <algorithm>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{1,4,4,7};\n    int key = 4;\n    auto lo = lower_bound(a.begin(),a.end(),key);\n    // upper_bound 指向第一个 > key 的位置，所以最后一个匹配位置在它前面一格。\n    auto hi = upper_bound(a.begin(),a.end(),key);\n    cout << lo-a.begin() << \" \" << hi-a.begin() << \" \" << hi-lo;\n}\n",
    "reason": "lower_bound 卡住“第一个 ≥ key”，upper_bound 卡住“第一个 > key”，两者夹出来的半开区间 [lo, hi) 里面装的就全都是等于 key 的元素。直接调用 equal_range 还能一次性拿到这两个迭代器。",
    "pitfall": "当目标值根本不在数组里时，lo 和 hi 会指向同一个位置（空区间 [lo, lo)）。这时候如果没先判断 lo == hi 就直接去算 hi - 1，就会把前一个不相等元素的下标误当成末次出现位置。",
    "hint": "如果目标数在数组里一次也没出现，lo 和 hi 之间会是什么关系？"
  },
  {
    "guide": "这里把“验证某个容量 cap 够不够用”拆成了独立逻辑。试着把 cap 从 4 改成 5，看看所需天数怎么从 3 降到 2——二分搜索就是靠反复做这个检查。",
    "expected": "3",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int cap = 4, days = 1, load = 0;\n    for (int w : {2,3,4}) {\n        // 装不下才另开一天，贪心把每天尽量装满一定不会让总天数变多。\n        if (load+w > cap) { ++days; load=0; }\n        load += w;\n    }\n    cout << days;\n}\n",
    "reason": "一旦容量固定下来，按顺序能装就装、装不下再开新一天，所需天数就是最少的。而且容量越大天数只会越少（单调性），所以可以在 [最大单件重量, 总重量] 这个范围上二分找出第一个能达标的容量。",
    "pitfall": "二分的左边界 lo 千万别设成 0 或 1！只要某一件包裹比船的容量还重，一天都装不下，装运就直接死循环/失效了。所以左边界至少要取所有包裹里的最大重量。",
    "hint": "如果容量 cap 已经能在规定天数内运完，把容量调得更大还可行吗？"
  },
  {
    "guide": "注意递归函数返回的是“当前这棵子树自己有多高”，跟它上面挂了多少层没关系。把 root.left 改成 nullptr，对比叶节点和有孩子节点的返回值。",
    "expected": "2",
    "code": "#include <iostream>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    struct Node { Node *left, *right; };\n    Node leaf{nullptr,nullptr}, root{&leaf,nullptr};\n    auto height = [](auto self, Node* p) -> int {\n        // 约定空树深度为 0，这样叶子节点算出来自然就是 1 + max(0, 0) = 1。\n        if (!p) return 0;\n        return 1 + max(self(self,p->left), self(self,p->right));\n    };\n    cout << height(height, &root);\n}\n",
    "reason": "树天生就是递归定义的：只要写好“空指针返回 0”，每一层节点只要向左右子树各自要一个高度，取较大的加 1 往上报就行，逻辑完全统一，不用为叶子写特殊判断。",
    "pitfall": "在层序遍历输入里，要注意题目用 `#` 表示空节点，而且只给非空节点提供孩子、末尾空标记可能省略。如果按完全二叉树去算下标（2i+1）而没用队列按层计数，遇到偏斜树（如 1 # 2 # 3）就会对不上。",
    "hint": "如果想让叶子节点的高度正好算出 1，空指针应该返回多少？"
  },
  {
    "guide": "关键技巧是在循环开始前“把当前层的节点数 layer 冻结下来”。试试把循环条件改成 i < q.size()，看看为什么新入队的孩子会搅乱层边界。",
    "expected": "1 2",
    "code": "#include <iostream>\n#include <queue>\n\nusing namespace std;\n\nint main() {\n    queue<int> q; q.push(1);\n    // 先记下本层一共有几个节点，后面往队尾塞进来的孩子属于下一层，本轮不处理。\n    int layer = q.size();\n    for (int i=0; i<layer; ++i) {\n        cout << q.front() << \" \"; q.pop();\n        q.push(2); q.push(3);\n    }\n    cout << q.size();\n}\n",
    "reason": "队列天然保持“先来的节点先处理”。只要每轮开工前拍个快照记下当前长度 layer，本轮只出队 layer 个节点，同时按从左到右把它们的非空孩子压进队尾，就能一层一层切得清清楚楚。",
    "pitfall": "直接写 for (int i = 0; i < q.size(); ++i) 是经典 bug——循环过程中 q.push() 会让 q.size() 不断变大，结果把所有层全搅成一行；另外本题空树要输出 EMPTY 而不是什么都不印。",
    "hint": "把下一层的孩子也放进同一个队列时，怎么防止这一轮就顺手把它们取出来？"
  },
  {
    "guide": "注意看最后一行：remaining == 0 还不够，必须同时满足 !hasChild（真的是叶子）。把 hasChild 改成 false 试试，理解内部节点和叶子的区别。",
    "expected": "0",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int remaining = 5, value = 5;\n    bool hasChild = true;\n    remaining -= value;\n    // 哪怕路径和刚好凑够了，只要下面还有孩子，就不算一条完整的“根到叶”路径。\n    cout << (!hasChild && remaining == 0);\n}\n",
    "reason": "路径必须从根一直走到没有任何子节点的“真正叶节点”才算结束。把一路上经过的节点值扣掉（或累加起来），只到两个孩子都为空的那一刻，才检查和是不是刚好等于目标。",
    "pitfall": "有两个容易踩的坑：一是遇到节点值允许为负数时，不能因为中途路径和已经超过目标就提前剪枝；二是节点只有一个孩子时，另一侧为空指针并不代表它是叶子，必须左右孩子都为空才是叶子。",
    "hint": "刚走过根节点时剩余目标就已经减成 0 了，但根节点还有孩子，这算找到合法路径了吗？"
  },
  {
    "guide": "代码演示了从一块陆地往上下左右四个方向试探。试着把网格第二行第一列的 '1' 改成 '0'，看看四邻接连通是怎么只看上下左右、不看斜对角的。",
    "expected": "1",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<string> grid{\"10\",\"11\"};\n    int dr[]{-1,1,0,0}, dc[]{0,0,-1,1}, count=0;\n    for (int i=0;i<4;++i) {\n        // 只沿着上下左右四个正方向迈步，斜对角的陆地算两座不同的岛。\n        int r=dr[i], c=dc[i];\n        if (r>=0 && c>=0 && r<2 && c<2 && grid[r][c]=='1') ++count;\n    }\n    cout << count;\n}\n",
    "reason": "外层循环扫描每个格子，只要撞见一块还没访问过的 '1'，岛屿数就加 1，然后立刻启动一次 BFS/DFS，把和它连成一片的整座岛屿全部涂掉（比如改成 '0'），免得后面扫到它旁边的格子时再重复计数。",
    "pitfall": "用 BFS 搜索时，一定要在“放进队列的那一刻”就把它标记为已访问（涂成 '0'），千万别等从队列弹出来才标记——否则同一个格子可能被好几个邻居重复塞进队列，数据一大直接爆内存或超时。",
    "hint": "从某块陆地出发把整座岛屿都淹没（标为已访问）后，这座岛应该让岛屿总数加几？"
  },
  {
    "guide": "BFS 第一次发现某个格子时就顺手写上距离。试着在 edges[0] 里直接加上一条通往 3 的边，看看队列为什么总能先算出最短步数。",
    "expected": "2",
    "code": "#include <iostream>\n#include <vector>\n#include <queue>\n\nusing namespace std;\n\nint main() {\n    vector<vector<int>> edges{{1,2},{3},{3},{}};\n    vector<int> dist(4,-1); queue<int> q;\n    dist[0]=0; q.push(0);\n    while (!q.empty()) {\n        int u=q.front(); q.pop();\n        for (int v:edges[u]) if (dist[v]<0) {\n            // 第一次入队时就写入距离，后面更晚发现它的路径就不用再管了。\n            dist[v]=dist[u]+1; q.push(v);\n        }\n    }\n    cout << dist[3];\n}\n",
    "reason": "所有边的步长都是 1，BFS 会严格按照“距离 0 → 距离 1 → 距离 2……”的顺序一层层往外扩。所以某个格子第一次被发现时，走过的步数必定是最少的，用 dist[v] < 0 兼作“是否访问过”的标记一举两得。",
    "pitfall": "注意墙壁 `#` 不能走、网格坐标不能越界，而且如果起点和终点之间被墙隔死，队列跑空后没走到 E，要记得输出 -1。",
    "hint": "在每步代价都是 1 的无权图里，为什么“第一次摸到终点”就已经保证是最短的了？"
  },
  {
    "guide": "不需要开一个长达 n 的数组，两个滚动变量就够用了。把循环里的 n <= 4 改成 5 跑一下，看看 prev 和 current 是怎么一轮轮往前接力的。",
    "expected": "2 3 5",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int prev=1, current=1;\n    for (int n=2; n<=4; ++n) {\n        // 先算出 next，再把 prev 和 current 往前挪，顺序反了就会覆盖掉需要用的旧值。\n        int next=prev+current;\n        prev=current; current=next;\n        cout << current << \" \";\n    }\n}\n",
    "reason": "按最后一步迈了 1 阶还是 2 阶来划分，到达第 n 阶的所有走法天然分成互不相交的两组。两组方案数相加就是答案，所以第 n 项只看前两项，空间可以省到 O(1)。",
    "pitfall": "记得看清 n = 0 的边界（本题约定 0 阶有 1 种走法）；另外算到 n = 45 时，方案数会接近 18 亿（仍在 32 位 int 极限边上，用 long long 更保险），如果从 n = 0 开始循环别多滚一次。",
    "hint": "按最后一步跨 1 阶还是跨 2 阶来分类，这两类走法之间会有重复吗？"
  },
  {
    "guide": "到达每一格，只用挑“正上方”和“正左方”里累计代价更小的一边，再加上本格代价。把 fromTop 从 8 改成 3，看看程序怎么自动切换成更省的那条路。",
    "expected": "9",
    "code": "#include <iostream>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    int fromTop=8, fromLeft=5, cell=4;\n    // 只有上面和左边能走过来，取两者累计代价较小的一边就行。\n    cout << min(fromTop,fromLeft)+cell;\n}\n",
    "reason": "既然只能向右或向下走，走到 (r, c) 的前一步必然不是 (r-1, c) 就是 (r, c-1)。并且前半段路必须也是到那个前驱格子的最优路，否则拿更省的前半段换过来，总代价还能再降——这就是最优子结构。",
    "pitfall": "第一行没有“上方”，第一列没有“左方”！如果对第一行第一列也去取 min(上方, 左方) 并把越界处当 0，就会把不存在的 0 元通道当成最优路线，必须单独处理首行首列。",
    "hint": "网格的第一行和第一列，分别有几个合法的前驱方向可以走过来？"
  },
  {
    "guide": "每往前走一间屋子，就在“跳过它”和“偷它 + 前两步最优”之间二选一。把中间那间屋子的金额 1 改成 10 试试，看看最优策略是怎么翻盘的。",
    "expected": "4 4 8",
    "code": "#include <iostream>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    int twoBack=0, previous=0;\n    for (int value:{4,1,4}) {\n        // 不选当前屋沿用 previous；选当前屋就必须跳过上一间，只能加在 twoBack 上。\n        int best=max(previous,twoBack+value);\n        twoBack=previous; previous=best;\n        cout << best << \" \";\n    }\n}\n",
    "reason": "这里状态 dp[i] 存的是“考虑前 i 间屋子能拿到的最高金额”，而不是“必须偷第 i 间”。正因为允许不偷当前这间，所以跳过它的时候才能直接把上一格的最优值原封不动继承下来。",
    "pitfall": "用滚动变量更新时，必须先拿临时变量算好 best，再去依次移动 twoBack = previous; previous = best;——而且面对大金额累加时要用 long long 防止溢出。",
    "hint": "如果决定选当前这一间屋子，能跟它搭配的最高历史收益来自哪一格之前？"
  },
  {
    "guide": "看看比较器是怎么两层把关的：先按频数从大到小，一样再按字典序从小到大。试着多加一个 \"red\"，看看谁就不用再靠字典序分高下了。",
    "expected": "blue red",
    "code": "#include <iostream>\n#include <map>\n#include <string>\n#include <vector>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    map<string,int> freq;\n    for (string word:{\"red\",\"blue\",\"blue\",\"red\"}) ++freq[word];\n    vector<string> words{\"red\",\"blue\"};\n    sort(words.begin(),words.end(),[&](const auto& a,const auto& b){\n        // 频数不等按次数排；次数打平时按字典序让靠前的单词胜出。\n        if (freq[a]!=freq[b]) return freq[a]>freq[b];\n        return a<b;\n    });\n    for (auto& word:words) cout << word << \" \";\n}\n",
    "reason": "map 本身只支持按“键”（单词）排序，没法直接按“值”（频数）排序。所以先把所有不重复的 (单词, 频数) 倒进 vector 里，再用自定义比较器一次排好，就能稳稳取出前 k 个。",
    "pitfall": "别把原序列里重复出现多次的词直接全塞进 vector 排序！一定要先用 map 统计去重，把“不同单词”放进去排；另外比较器写次关键字时注意题目要求：频数降序（>），同频时字典序升序（<）。",
    "hint": "如果两个词出现的次数一模一样，哪一个应该排在前面？"
  },
  {
    "guide": "这里演示了“总缺口 missing”和“各词缺口 need”怎么配合。试着把第二个 \"a\" 换成 \"b\"，你会看到多出来的 b 并没有替 a 填上缺口。",
    "expected": "2 1 0",
    "code": "#include <iostream>\n#include <map>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    map<string,int> need{{\"a\",2},{\"b\",1}};\n    int missing=3;\n    for (string word:{\"a\",\"b\",\"a\"}) {\n        // 只有这个词目前真的还缺（need[word] > 0），它的加入才让总缺口减 1。\n        if (need[word]>0) --missing;\n        --need[word]; cout << missing << \" \";\n    }\n}\n",
    "reason": "用 need 记录每个目标词“还欠多少份”（多余出来的词减成负数也无妨），再用一个总计数 missing 省去每次遍历整张表。收缩左边界时把词踢出窗口：只有把某个词的 need 从 0 加回 1（说明真开始缺了），才让 missing 加 1 并停止收缩。",
    "pitfall": "两处容易写错：一是只判断窗口里“包含的不同词种类数”而忽略了同一个词可能要求出现多次；二是出现长度并列的最短片段时，题目要求最靠左的，所以只能用严格小于 `<` 来更新答案。",
    "hint": "目标串里某个词要求出现两次时，窗口里只要见过一次它就够了吗？"
  },
  {
    "guide": "运行看看两个独立对象怎么各自守着自己的坐标。试着改掉第二个点 second 的坐标，验证第一个点 first 完全不会受牵连。",
    "expected": "2 5 8 1",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    class Point {\n        double x, y;\n    public:\n        // 构造函数在对象诞生时把私有坐标填好，外面只能通过成员函数读取。\n        Point(double a,double b):x(a),y(b) {}\n        void print() const { cout << x << \" \" << y << \" \"; }\n    };\n    Point first(2,5), second(8,1);\n    first.print(); second.print();\n}\n",
    "reason": "封装把数据和操作它的函数绑定在一个类里：外界既不能绕过构造函数造出没初始化的坐标，也不能随便乱改私有成员，哪怕以后内部改了存储方式，外面的调用代码也不受影响。",
    "pitfall": "写 class 时如果不写访问标号，默认全是 private（struct 则是 public）；记得把 print() 标上 const，否则碰到 const Point 对象就调不动了。",
    "hint": "把坐标 x 和 y 藏进 private 以后，类外面的代码怎么才能把坐标打印出来？"
  },
  {
    "guide": "注意那对嵌套的大括号 `{ Point b; ... }`：它一结束，里面的局部对象 b 就当场析构了。运行看看 live 是怎么先升到 2 又降回 1 的。",
    "expected": "1 2 1",
    "code": "#include <iostream>\n\nusing namespace std;\n\nstruct Point {\n    inline static int live=0;\n    Point(){ ++live; }\n    Point(const Point&){ ++live; } // 复制也会产生新对象\n    Point& operator=(const Point&) = default;\n    // 只要对象离开作用域被销毁，析构函数就会自动扣掉 1。\n    ~Point(){ --live; }\n};\n\nint main() {\n    Point a; cout << Point::live << \" \";\n    { Point b; cout << Point::live << \" \"; }\n    cout << Point::live;\n}\n",
    "reason": "普通成员变量跟着每个对象走，对象没了它就没了；而 static 静态成员变量属于整个类，不管场上有几个对象（甚至 0 个），大家共享同一份计数。再用 stack 配合 emplace/pop 就能精确模拟“创建和销毁最近对象”。",
    "pitfall": "注意本题统计的是“当前还活着的个数”，不是“历史上一共造过几个”；另外用 stack<Point> 模拟时，如果先造临时对象再 push(Point()) 可能会多一次拷贝与临时析构，直接调用 emplace() 原地构造更干净。",
    "hint": "要统计当前存活数，应该用所有对象共用的静态变量，还是每个对象各自存一份？"
  },
  {
    "guide": "同样写着 2 和 2.0，在 C++ 里类型却完全不同。把 2.0 改成 2 试试，看看编译器是怎么在编译期就挑好重载版本的。",
    "expected": "int double",
    "code": "#include <iostream>\n\nusing namespace std;\n\nvoid show(int){ cout << \"int \"; }\nvoid show(double){ cout << \"double \"; }\n\nint main() {\n    show(2);\n    // 2.0 的静态类型是 double，编译器会直接匹配 double 重载。\n    show(2.0);\n}\n",
    "reason": "重载决议完全在编译期完成，看的不是你键盘输入的字符串长什么样，而是传进函数时变量的静态类型。所以在读入类型标签后，必须把数字分别读进 int 变量或 double 变量，才能触发对应版本。",
    "pitfall": "如果图省事把所有输入都读进同一个 double 变量再传给 sum(x, y)，那哪怕前面标签写着 I，调用的也永远只会是 double 重载！此外像 3.0 这种不带 f 后缀的小数字面量，默认类型是 double。",
    "hint": "拿到类型标签 I 或 D 之后，怎么才能让传给 sum 函数的实参真正带上对应类型？"
  },
  {
    "guide": "运行看看同样出现 `=` 号，为什么第一行印出 copy，第二行却印出 assign。试着把 `b = a;` 删掉，观察事件序列的变化。",
    "expected": "new copy assign",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    struct Item {\n        Item(){ cout << \"new \"; }\n        // 拿已有对象初始化刚出生的新对象，走复制构造；目标早就存在时，走赋值运算符。\n        Item(const Item&){ cout << \"copy \"; }\n        Item& operator=(const Item&){ cout << \"assign \"; return *this; }\n    };\n    Item a; Item b=a; b=a;\n}\n",
    "reason": "分清“复制构造”和“复制赋值”只有一个黄金标准：看操作执行之前，左边那个对象是不是已经活着了。声明语句里的 `Item b = a;` 正在创建 b，所以是构造；独立语句 `b = a;` 里的 b 早就建好了，所以是赋值。",
    "pitfall": "很多人一看到等号 `=` 就下意识喊“赋值”，结果在 `Item b = a;` 这里栽跟头。其实这里的等号只是初始化语法糖，压根不会调用 operator=。",
    "hint": "看见代码里有等号 = 时，怎么快速判断它到底是构造还是赋值？"
  },
  {
    "guide": "看看 `operator+` 是怎么构造新对象返回的。试着自己补写一个 `operator<<` 把 sum 以 `(x, y)` 的格式打出来，体会流运算符为什么必须返回 `ostream&`。",
    "expected": "2 2 3",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    struct Point {\n        int x,y;\n        // 返回一个全新的 Point，原来的操作数 a 和 b 保持完好无损。\n        Point operator+(Point rhs) const { return {x+rhs.x,y+rhs.y}; }\n    };\n    Point a{2,-1}, b{0,4};\n    Point sum=a+b;\n    cout << a.x << \" \" << sum.x << \" \" << sum.y;\n}\n",
    "reason": "设计运算符重载要顺应内置类型的直觉：a + b 不该把 a 改掉，所以加号函数加了 const 且按值返回新点；而流输出 `cout << p` 需要和原生类型一样能链式连写 `cout << p << q`，所以要把流引用原样返回出去。",
    "pitfall": "两处常见错误：一是给 `operator+` 返回了局部变量的引用（Point&），函数一结束局部变量销毁，引用当场悬空；二是忘了输出格式 `(x, y)` 里逗号后面其实跟着一个空格。",
    "hint": "点相加和流输出这两个运算符，各自应该返回什么类型才合理？"
  },
  {
    "guide": "虽然 `shape` 的静态类型是基类 `Shape&`，但调出来的却是 `Box::area()`。试着改一改 Box 的宽或高，验证动态绑定确实找对了真实对象。",
    "expected": "6",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    struct Shape {\n        virtual ~Shape() = default; // 允许通过基类安全销毁\n        virtual int area() const=0;\n    };\n    struct Box:Shape { int w=2,h=3; int area() const override { return w*h; } };\n    Box box;\n    // 基类引用保留了原对象的动态类型，虚函数调用在运行时自动分派到 Box::area。\n    Shape& shape=box;\n    cout << shape.area();\n}\n",
    "reason": "当基类把函数标成 virtual、派生类正确覆写它时，哪怕外面只通过基类指针或引用操作，程序也会在运行时沿着虚函数表找到对象真正的类型来执行，不用手写一堆 if-else 分发。",
    "pitfall": "有三个地方容易让多态当场失效：一是把派生类对象直接“按值”塞进基类变量（对象切片，派生部分全丢了）；二是基类忘了写 virtual；三是派生类忘了写 const 导致签名没对上——所以永远加上 `override` 让编译器帮你把关！",
    "hint": "通过同一个基类指针，怎样让圆形和矩形在运行时各自算出正确的面积？"
  },
  {
    "guide": "模板在编译期会针对不同类型各生成一份函数。试着把 `maximum(4, 7)` 改成 `maximum(4, 7.0)` 跑一次，亲眼看看编译器报出的“模板参数推导冲突”长什么样。",
    "expected": "7 2.5",
    "code": "#include <iostream>\n\nusing namespace std;\n\ntemplate<class T>\nT maximum(T a,T b){ return a<b ? b : a; }\n\nint main() {\n    // 两个实参用的是同一个模板占位符 T，自动推导时两边必须得出完全相同的类型。\n    cout << maximum(4,7) << \" \" << maximum(1.5,2.5);\n}\n",
    "reason": "普通函数遇到 int 和 double 会自动把 int 升成 double；但函数模板的自动推导阶段非常严格——它不会主动猜测你想转成哪边，只要两个形参共用同一个 T 而实参类型打架，就直接拒绝推导。",
    "pitfall": "和普通函数习惯混用导致翻车：觉得 4 和 7.0 也能自动转成 double 比较。如果想强行混用，要么显式写 `maximum<double>(4, 7.0)`，要么检查标签不匹配时直接拒绝。",
    "hint": "两个类型不同的实参一起传给 template<class T> T myMax(T, T)，能同时推导出两个不同的 T 吗？"
  },
  {
    "guide": "注意看 live 和 snapshot 是怎么在同一时间拍下完全不同的状态的。试着把 `value = 6;` 挪到创建两个闭包之前，观察输出会发生什么变化。",
    "expected": "6 3",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    struct Counter {\n        int value=3;\n        void compare(){\n            auto live=[this]{ return value; };\n            // [*this] 会在这一瞬间把整个对象复印一份放进闭包，后面原对象再改也影响不到它。\n            auto snapshot=[*this]{ return value; };\n            value=6; cout << live() << \" \" << snapshot();\n        }\n    };\n    Counter c; c.compare();\n}\n",
    "reason": "[this] 捕获的是“指针”，所以它永远顺着指针去读原对象的最新状态；[*this]（C++17 引入）捕获的是“整份对象的副本”，相当于是创建闭包那一刻的一张照片。",
    "pitfall": "用 [this] 捕获返回的闭包如果被存起来、等到原对象已经析构之后再去调用，就会变成悬空指针访问；另外别以为 `[=]` 在老版本里就能安全复制成员变量——`[=]` 抓的其实也是 `this` 指针！",
    "hint": "捕获 [this] 和捕获 [*this]，分别是在“创建闭包时”还是“调用闭包时”决定读到的值？"
  },
  {
    "guide": "这里演示了怎么把降序逻辑交给 std::sort。试着把 `x > y` 改成 `x < y`，看看整组数字是不是立刻翻转，而重复的两个 5 依然稳稳保留。",
    "expected": "5 5 2",
    "code": "#include <iostream>\n#include <vector>\n#include <algorithm>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{5,2,5};\n    // 比较器返回 true 表示“x 应该排在 y 前面”，两者相等时必须返回 false。\n    sort(a.begin(),a.end(),[](int x,int y){return x>y;});\n    for (int x:a) cout << x << \" \";\n}\n",
    "reason": "你只需要在比较器里回答“这两个数谁该站前面”，剩下的搬移与排序工作全交给 std::sort。同一组数据可以用不同的 lambda 排两次，互不干扰。",
    "pitfall": "降序比较器应写成 `x > y`。如果写成 `x >= y`，两个 5 比较时也会返回 true，破坏排序算法要求的严格弱序。",
    "hint": "为了让相同数字也能安全排序而不出错，比较器应该用严格不等（< / >）还是包含等号？"
  },
  {
    "guide": "看看引用参数是怎么打破函数边界的。试着把 swapValues 函数参数里的两个 `&` 删掉，重新运行，体会“函数内部交换了”和“调用者变量变了”的区别。",
    "expected": "9 1",
    "code": "#include <iostream>\n#include <utility>\n\nusing namespace std;\n\n// 引用参数 a、b 分别是调用者变量的别名。\nvoid swapValues(int& a, int& b) {\n    swap(a, b);\n}\n\nint main() {\n    int x = 1, y = 9;\n    swapValues(x, y);\n    cout << x << \" \" << y;\n}\n",
    "reason": "按值传参时，形参拿到的是实参的一份复印件，在函数里面怎么折腾都碰不到外面的原变量；加上 `&` 变成引用传递后，形参就成了实参本人的别名，对别名动手等于直接改写外部内存。",
    "pitfall": "初学者常犯的错是在按值交换函数里面写了一句 `cout`，看到里面确实换了就以为成功了——其实函数一返回，那两个局部副本就销毁了，外面必须照原样输出。",
    "hint": "想确认交换到底有没有真正生效，应该在函数里面打印，还是等返回到调用者那里再打印？"
  },
  {
    "guide": "注意看工厂返回和 `move(p)` 的两步交接。试着在移动之后只检查 `p == nullptr`，感受一下“转移后绝不解引用空指针”的安全习惯。",
    "expected": "1 7",
    "code": "#include <iostream>\n#include <memory>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    auto makeValue=[](int v){ return make_unique<int>(v); };\n    auto p=makeValue(7);\n    // 移动后唯一所有权交给 q，原来的 p 明确变为空指针，不能再去 *p。\n    auto q=move(p);\n    cout << (p==nullptr) << \" \" << *q;\n}\n",
    "reason": "工厂用 `make_unique` 创建对象，并把拥有它的智能指针返回给调用者。在这里，移动操作把所有权从 p 交给 q。离开作用域时，q 的析构函数负责释放对象。",
    "pitfall": "移动完成后可以检查 `p == nullptr`，解引用空指针则是未定义行为。直接用 p 初始化另一个 unique_ptr 会尝试复制，编译器会拒绝这个操作。",
    "hint": "把 unique_ptr 移走之后，还能对原来的源指针做什么安全的检查？"
  },
  {
    "guide": "复制和移动对引用计数的影响截然不同。把代码里的 `b = a;` 改成 `b = move(a);`，再跑一次看看 `a` 和 `b` 的 use_count() 怎么变成 0 和 1。",
    "expected": "2 2",
    "code": "#include <iostream>\n#include <memory>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    auto a=make_shared<int>(7);\n    // 复制 shared_ptr 会新增一个强所有者，两个指针看到的共享计数都是 2。\n    shared_ptr<int> b=a;\n    cout << a.use_count() << \" \" << b.use_count();\n}\n",
    "reason": "shared_ptr 背后挂着一个大家共用的控制块，里面记着当前一共有几个强所有者。复制就是多添一双筷子吃饭（计数 +1），移动则是把自己的那双筷子直接递给别人（总数不变，自己变空计数为 0）。",
    "pitfall": "别误以为移动后 `a.use_count()` 会保留 1——`a` 已经变为空指针了，空指针不拥有任何控制块，它的 `use_count()` 固定返回 0；另外切忌用同一个裸指针去分别构造两个 shared_ptr，那样会产生两个独立控制块导致二次释放。",
    "hint": "复制之后 a 和 b 都还非空，说明控制块里现在记录了几个强所有者？"
  },
  {
    "guide": "注意 `weak_ptr` 是怎么在不增加强计数的情况下观察对象的。运行看看 `owner.reset()` 之后，观察者 `watch.expired()` 如何立刻知道对象已经没了。",
    "expected": "1 1",
    "code": "#include <iostream>\n#include <memory>\n\nusing namespace std;\n\nint main() {\n    auto owner=make_shared<int>(8);\n    // weak_ptr 只是旁观者，不会给对象续命，也不阻止最后的强指针释放对象。\n    weak_ptr<int> watch=owner;\n    cout << owner.use_count() << \" \";\n    owner.reset();\n    cout << watch.expired();\n}\n",
    "reason": "对象什么时候死，完全由强引用计数（shared_ptr）说了算。把双向引用或环里的其中一条回边改成 weak_ptr，既能顺着边找回对方，又不会形成互相保活的强引用环。",
    "pitfall": "weak_ptr 不能直接用 `*` 或 `->` 解引用！即使你前一秒查过 `!watch.expired()`，多线程下下一微秒对象也可能刚析构；必须调用 `auto sp = watch.lock()` 拿到临时 shared_ptr 并判空后才能安全读写。",
    "hint": "把 A 和 B 之间的所有权边画出来，哪些边会真正阻止对方析构？"
  },
  {
    "guide": "注意 reserve(4) 只是预先圈地（扩了 capacity），并没有放进任何元素（size 还是 0）。试着多 push_back 几个数超过 4 个，看看扩容后 capacity 何时会跳变。",
    "expected": "0 1 1",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> a; a.reserve(4);\n    auto oldCapacity=a.capacity();\n    cout << a.size() << \" \";\n    // 容量还够用，所以 push_back 之后不用重新申请内存，oldCapacity 保持不变。\n    a.push_back(7);\n    cout << a.size() << \" \" << (a.capacity()==oldCapacity);\n}\n",
    "reason": "size 是已经住进来的房客数，capacity 是这栋楼一共盖好的房间数。只要还有空房（size < capacity），新房客直接入住；一旦住满了（size == capacity）还要塞人，就必须换一栋更大的新楼把所有旧房客搬过去。",
    "pitfall": "一旦发生重新分配内存，以前保存的所有指向 vector 元素的指针、引用和迭代器都会瞬间全部失效！另外只调 reserve(4) 后别去访问 a[0]，那块内存还没构造元素，属于越界未定义行为。",
    "hint": "每次准备再塞一个元素进去之前，只看 size 和 capacity 怎么判断是否非扩容不可？"
  },
  {
    "guide": "同样塞入 4、1、3，三座容器拿出来的第一个数就已经分道扬镳了。试着换一下输入顺序，看看哪些容器的输出随输入变，哪些只由大小规则决定。",
    "expected": "4 3 4",
    "code": "#include <iostream>\n#include <queue>\n#include <stack>\n\nusing namespace std;\n\nint main() {\n    queue<int> fifo; stack<int> lifo; priority_queue<int> heap;\n    for (int x:{4,1,3}) { fifo.push(x); lifo.push(x); heap.push(x); }\n    // 同样的数据，队列看先来后到，栈看最后进来，大顶堆永远看最大。\n    cout << fifo.front() << \" \" << lifo.top() << \" \" << heap.top();\n}\n",
    "reason": "这几种适配器把底层的线性内存包装出了完全不同的访问纪律：queue 和 stack 忠于插入时间顺序，而 priority_queue（二叉堆）只在乎大小优先级，让你每次 O(log n) 拿到极值。",
    "pitfall": "priority_queue 默认是大顶堆，想做小顶堆要写全三个模板参数：`priority_queue<int, vector<int>, greater<int>>`；另外读取队首是 `front()`，而读取栈顶和堆顶都是 `top()`，而且堆内并不支持直接下标遍历出有序序列。",
    "hint": "四种容器收到的入队顺序一模一样，它们各自按什么规矩决定下一个先拿谁？"
  },
  {
    "guide": "注意代码里的两道检查：循环里防空栈弹错，循环外防剩左括号。把输入字符串改成 \"(()\" 跑一遍，看看循环没报错但最后怎么判出了 NO。",
    "expected": "1",
    "code": "#include <iostream>\n#include <string>\n#include <stack>\n\nusing namespace std;\n\nint main() {\n    stack<char> open; bool valid=true;\n    for (char c:string(\"(())\")) {\n        if (c=='(') open.push(c);\n        // 右括号一来发现栈里连个左括号都没有，立刻判死刑，不能对空栈调用 pop。\n        else if (open.empty()) { valid=false; break; }\n        else open.pop();\n    }\n    cout << (valid && open.empty());\n}\n",
    "reason": "只有一种圆括号时，用栈或者用一个深度计数器都可以直观模拟“未闭合层数”。把栈版本的逻辑吃透，后面遇到多种括号混排时只要再比对一下栈顶类型就能直接复用。",
    "pitfall": "空字符串输入（比如一整行什么都没有）在括号配对里通常是合法的！如果用 `cin >> s` 会直接跳过空行，导致拿不到空串，读整行输入务必用 `getline(cin, s)`。",
    "hint": "除了中途不能出现右括号多过左括号（栈下溢），整行扫完后还要确认什么？"
  },
  {
    "guide": "先按输入顺序往 map 里累加，遍历时它会自动按字母序吐出来。试着把第一个 \"pear\" 挪到最后，看看输出结果是不是纹丝不动。",
    "expected": "apple 1 pear 2",
    "code": "#include <iostream>\n#include <map>\n#include <string>\n\nusing namespace std;\n\nint main() {\n    map<string,int> count;\n    for (string word:{\"pear\",\"apple\",\"pear\"}) ++count[word];\n    // map 底层按红黑树维护有序键，直接遍历出来就是字典序。\n    for (const auto& entry:count) cout << entry.first << \" \" << entry.second << \" \";\n}\n",
    "reason": "std::map 在你插入键的同时就按字典序排好了位置，而 `++count[word]` 会在键缺失时自动先插入一个值为 0 的记录再加 1，两件事一行代码就能一并办妥。",
    "pitfall": "注意 `std::map` 和 `std::unordered_map` 的区别：如果题目要求最后按键字典序输出，用 unordered_map 还得另外倒出来排序；直接用 map 则一次到位，单次操作稳定在 O(log n)。",
    "hint": "哪个标准容器能在统计频数的同时，顺手帮你把单词按字典序排好？"
  },
  {
    "guide": "重点看 `if (...) it = a.erase(it); else ++it;` 这一行。试着把 `{2, 4, 7}` 改成 `{2, 4, 6}` 全部删光，验证返回 end() 后循环也能安全退出。",
    "expected": "7",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> a{2,4,7};\n    for (auto it=a.begin(); it!=a.end();) {\n        // erase 会把后面的元素往前挪，并返回“下一位”的新迭代器；千万别再多写 ++it。\n        if (*it%2==0) it=a.erase(it);\n        else ++it;\n    }\n    for (int x:a) cout << x << \" \";\n}\n",
    "reason": "vector 删掉中间一个元素后，后面的元素会全体往前补位，原本指向当前位置和后续位置的旧迭代器也全都失效了。erase 返回的新迭代器已经顺势指着原先的下一项，所以删完不用（也不能）自己 ++it。",
    "pitfall": "把 `++it` 写在 `for (..., ++it)` 的循环头里是最常见的灾难！删完一个偶数后，新元素刚补上来就被 `++it` 一脚跨过去了，相邻的两个偶数永远漏删第二个，删到最后一个元素时还会直接越过 `end()` 崩溃。",
    "hint": "从数组里擦掉当前位置的偶数后，原本排在它后面的下一个元素会被挪到哪儿？"
  },
  {
    "guide": "两个游标分别盯着两个线程自己该输出的下一个数。试着把 `{3, 1, 4, 2}` 里的 1 和 2 对调，看看日志怎么一眼揪出线程内顺序违规。",
    "expected": "1",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int nextA=1,nextB=3; bool ok=true;\n    for (int x:{3,1,4,2}) {\n        // 每个事件只跟它所属线程的期望值比对，另一个线程的进度不动。\n        int& next=x<=2 ? nextA : nextB;\n        if (x!=next) ok=false;\n        ++next;\n    }\n    cout << ok;\n}\n",
    "reason": "多线程并发时，操作系统调度器允许两个线程的输出以任意方式交叉混排，唯一不变的底线是“单看某一个线程自己，它的步子绝不能乱、也不能漏步”。",
    "pitfall": "除了检查每次值是不是对上了游标（内部顺序），还要确保全部 2n 个数都完整出现（如最后核对 nextA == n+1 && nextB == 2n+1），不能缺项或多余；另外一次运行结果合法，也不代表没有数据竞争。",
    "hint": "把混在一起的总日志拆开，分别只看线程 A 和线程 B 的记录，各自应该长什么样？"
  },
  {
    "guide": "示例用单线程按顺序模拟两次读、两次写。把 `readB` 的声明和初始化移到 A 写回之后，预测 B 读到的值，再运行核对最终计数。",
    "expected": "1",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int count=0;\n    // 两个线程撞到一起：都先读到了旧值 0，各自加 1 后写回，结果总数少了一次。\n    int readA=count, readB=count;\n    count=readA+1;\n    count=readB+1;\n    cout << count;\n}\n",
    "reason": "在 C++ 里，对普通变量执行并发的“读-改-写”属于数据竞争（未定义行为）。只有把工作线程真正应得的总数加起来作为客观基准，才能在测试时一眼看出实际结果是不是丢更新了。",
    "pitfall": "最危险的错觉是“我本地跑了一次输出刚好等于 2，说明程序没问题”。线程调度有随机性，未同步的代码可能跑一百次对九十九次，第一百次直接算错甚至崩溃。",
    "hint": "在没有任何更新丢失的理想情况下，观测到的总计数和各个工作线程的完成次数之和应该是什么关系？"
  },
  {
    "guide": "观察这行简洁的判断逻辑：`!writer && (request=='R' || readers==0)`。把 readers 改成 0 再把 writer 改成 true，看看写者独占时为什么读者也要等。",
    "expected": "1 0",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int readers=2; bool writer=false;\n    bool canRead=!writer;\n    // 只要场内还有读者或写者，新的写请求就必须等；而读请求只怕场上有写者。\n    bool canWrite=!writer && readers==0;\n    cout << canRead << \" \" << canWrite;\n}\n",
    "reason": "读写锁（std::shared_mutex）把访问拆成“只读共享”和“修改独占”两类：只读互不干扰，可以放一群读者一起进；写操作会改数据，必须清场到一个人也没有才安全。",
    "pitfall": "别忘了真实生产环境里的读写锁还要防“写者饥饿”——如果读者源源不断进来且锁优先让新读者插队，排队的写者可能永远等不到机会，所以有些实现会在有写者排队时拦住新读者。",
    "hint": "当场上已经有两个读者正在读数据时，哪一种新请求还能立刻被放行？"
  },
  {
    "guide": "排序后直接核对 `ids[i] == i` 是最直观的漏重检查。把数组里的 0 改成 1 再运行，看看长度虽然没变，核验是怎么精准抓出重复和缺失的。",
    "expected": "1",
    "code": "#include <iostream>\n#include <algorithm>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<int> ids{2,1,0};\n    // 排序后每个下标位置上的编号都应该恰好等于下标自己，同时长度必须等于 n。\n    sort(ids.begin(),ids.end());\n    bool ok=true;\n    for (int i=0;i<3;++i) if (ids[i]!=i) ok=false;\n    cout << ok;\n}\n",
    "reason": "要证明一个集合不多不少正好包含 [0, n) 里的每个整数各一次，必须把“数量对、范围对、无重复、无缺失”全部检查到。排序后逐位比对（或者开个 bool/int 计数数组）是完全无死角的做法。",
    "pitfall": "千万别只检查 `ids.size() == n` 外加 `sum == n*(n-1)/2`！比如 n=4 时，[0, 0, 3, 3] 和 [0, 1, 2, 3] 的数量都是 4、总和都是 6，光靠求和根本分辨不出来。",
    "hint": "只核对总个数和总和，能发现“一个数重复两次、另一个数彻底缺失”的漏洞吗？"
  },
  {
    "guide": "代码模拟了超时等待的时间线。把最后一条事件的时间从 7 改成 8 试试，看看“恰好踩在截止时刻”和“超过截止时刻”是怎么区分的。",
    "expected": "7",
    "code": "#include <iostream>\n#include <vector>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    int deadline=7, readyAt=-1;\n    vector<pair<int,bool>> events{{3,false},{7,true}};\n    for (auto e:events) {\n        // 时间没超过截止点，并且检查到的谓词确实为真，才算等到成功。\n        if (e.first<=deadline && e.second) { readyAt=e.first; break; }\n    }\n    cout << readyAt;\n}\n",
    "reason": "用条件变量的 `wait_until(lock, deadline, pred)` 时，底层逻辑正是这样：哪怕半途被系统莫名其妙唤醒（虚假唤醒），只要谓词还是假、时间又还没到，就必须继续乖乖睡回去等下一次机会。",
    "pitfall": "两处容易踩坑：一是收到通知后不重查谓词就直接向下跑，结果拿到空队列；二是忘了题目规定“恰好到达截止时刻也算有效”，误用 `<` 排除了 deadline 这一刻的成功事件。",
    "hint": "线程被唤醒了，但醒来一查发现条件居然还是假，这时候该直接开始干活还是继续等？"
  },
  {
    "guide": "注意任务 1 明明先完成了，但它是往 `results[1]` 写；任务 0 后完成，往 `results[0]` 写。试着把阈值调高到 0.5 以上，看看边界值 0.5 的判定会怎么翻。",
    "expected": "1 0",
    "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    double threshold=0.5;\n    vector<int> results(2);\n    // 每个任务只写属于自己编号的那一格，所以哪怕乱序完成，输出顺序也不会乱。\n    results[1]=(0.4>=threshold); // 任务 1 先完成\n    results[0]=(0.5>=threshold);\n    for (int r:results) cout << r << \" \";\n}\n",
    "reason": "使用 `std::async` 或线程池时，我们会把返回的 `future` 按提交顺序装进一个 `vector`。之后主线程只要按顺序遍历这个 `vector` 挨个调用 `get()`，就能把快慢不一的结果重新拼回原序。",
    "pitfall": "比较分数是否达到阈值时注意“包含等于号”（`>=`）；另外在真实代码里，普通 `std::future` 的 `get()` 只能调用一次，拿完结果记得存进变量，别对着同一个 future 调第二遍 `get()`。",
    "hint": "某个任务的观测分数恰好等于阈值时，算达标（1）还是没达标（0）？"
  },
  {
    "guide": "编号负责把乱序结果归位，宽整数负责接住大数平方。试着把任务 1 的参数 4 改成 100000，看看为什么做乘法前就必须先用 long long。",
    "expected": "4 16",
    "code": "#include <iostream>\n#include <vector>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    vector<long long> results(2);\n    for (auto job:vector<pair<int,int>>{{1,4},{0,-2}}) {\n        // 按编号填入对应槽位，而且用 1LL 先把类型升宽再相乘，防止溢出。\n        results[job.first]=1LL*job.second*job.second;\n    }\n    for (auto x:results) cout << x << \" \";\n}\n",
    "reason": "把异步任务的逻辑序号和完成时间彻底解耦：谁算完就把结果存进自己序号对应的格子里（或者在主线程按序号收集对应 future），等全收齐了再从 0 开始顺序打印。",
    "pitfall": "非常经典的整数溢出陷阱：如果 `int x = 100000;`，哪怕左边接收的变量类型是 `long long`，写成 `long long y = x * x;` 也已经晚了——右边两个 int 先相乘就已经溢出变成负数了！必须先把操作数转成 `long long` 再乘。",
    "hint": "当任务的完成先后和提交先后不一致时，应该拿什么当结果数组的下标？"
  },
  {
    "guide": "两个消费者的日志写进同一个 count 数组里，立刻就能看出 2 被领了两次、3 一次都没领。把第二份日志里的第二个 2 改成 3 试试，看看表怎么变成全 1。",
    "expected": "1 1 2 0",
    "code": "#include <iostream>\n#include <array>\n\nusing namespace std;\n\nint main() {\n    array<int,4> count{};\n    for (int id:{0,2}) ++count[id];\n    // 两份日志必须合在同一张总表里核对，单看某一方发现不了跨线程重领。\n    for (int id:{1,2}) ++count[id];\n    for (int hits:count) cout << hits << \" \";\n}\n",
    "reason": "多消费者抢同一个队列时，最怕出现“两个线程同时看到队不空，结果抢了同一份任务”。把所有消费者的记录汇到一张总计数表里，每个合法编号都必须不多不少恰好等于 1。",
    "pitfall": "访问 `count[id]` 计数前，一定要先检查 `id >= 0 && id < n`！如果错误日志里混进了越界编号直接拿去当下标，程序就会越界读写内存。",
    "hint": "把所有消费者的日志汇总到一张表后，每个合法任务编号的计数最终必须等于几？"
  },
  {
    "guide": "析构函数会印出 \"destroy\"。跑完看一看：连着调用两次 `p.reset()`，虽然写了两次释放，对象却稳稳当当地只销毁了一次。",
    "expected": "destroy 1",
    "code": "#include <iostream>\n#include <memory>\n\nusing namespace std;\n\nint main() {\n    struct Item { ~Item(){ cout << \"destroy \"; } };\n    auto p=make_unique<Item>();\n    // 第一次 reset 销毁对象并把 p 置空；第二次对着空指针 reset，什么也不会发生。\n    p.reset(); p.reset();\n    cout << (p==nullptr);\n}\n",
    "reason": "unique_ptr 把指针变量自身的寿命和堆上动态对象的寿命解绑了：就算指针变量 p 还在当前作用域里活着，只要调用 `p.reset()`，里面的对象就当场析构，之后 p 自己安全变成空指针。",
    "pitfall": "注意看清题目要你统计的是“命令执行期间”的析构次数，还是“整个 main 函数结束后”的次数！如果指针到末尾都还没 reset，main 退出时还会再析构，统计前记得先输出计数。",
    "hint": "题目要求输出的是命令执行过程中触发的析构次数，还是连带 main 退出时的那一次？"
  },
  {
    "guide": "这里派生类成员可以直接读取基类的 protected 数据。试着把 `protected:` 改成 `private:` 再点运行，看看编译器报错指在代码哪一行。",
    "expected": "4",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    struct Base { protected: int value=4; };\n    // 派生类可以通过自己的对象（this）访问基类的 protected 成员，但外部不行。\n    struct Child:Base { int read() const { return value; } };\n    Child child; cout << child.read();\n}\n",
    "reason": "C++ 提供了三档访问权限：public 谁都能用；protected 留给“自己人和亲儿子（派生类）”用；private 则是彻底的私房钱，连派生类也碰不到。而且这一切检查全在编译期完成。",
    "pitfall": "一个小但很精妙的规则：在派生类内部，它能通过“派生类对象自己”访问基类的 protected 成员，但不能去翻“另一个独立的基类对象”的 protected 成员；另外在 class 里忘写关键字默认是 private，而 struct 默认是 public。",
    "hint": "把成员从 protected 改成 private 后，SELF（类自身）和 CHILD（派生类）的结果会有什么区别？"
  },
  {
    "guide": "前向声明和函数定义的参数与返回类型完全一致，指向同一个函数。试着把前向声明的 `int` 返回类型改成 `double`，看看编译器怎么抓出声明冲突。",
    "expected": "3",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint f(int);\n// 参数列表和返回类型全对上了，这就是前面那个声明的正式定义。\nint f(int x){ return x+1; }\n\nint main() {\n    cout << f(2);\n}\n",
    "reason": "为什么 C++ 不让只靠返回值类型重载？因为调用方经常直接写一句 `f(2);` 而不接收返回值，编译器只看实参 `(2)` 根本猜不出你要调哪个版本。所以重载的第一道门槛永远是“参数列表必须不同”。",
    "pitfall": "有两个容易搞混的假重载：一是只改形参名字（`void f(int a)` 和 `void f(int b)` 是同一个函数）；二是按值传参时加不加顶层 `const`（`void f(int)` 和 `void f(const int)` 也算重复声明，不算重载）。",
    "hint": "判断两个同名声明能不能构成重载，应该先对比参数列表还是先对比返回类型？"
  },
  {
    "guide": "注意加了 `mutable` 以后，闭包里可以改 `x` 了，但改完之后外面的 `x` 依然是 5。把 `[x]` 改成 `[&x]` 再跑一次，对比外部变量什么时候才会真正跟着变。",
    "expected": "7 5",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int x=5;\n    // mutable 只让你能修改闭包自带的副本，外面原本那个 x 纹丝不动。\n    auto add=[x]() mutable { return x+=2; };\n    cout << add() << \" \" << x;\n}\n",
    "reason": "按值捕获的 lambda 默认把它的内部成员函数 `operator()` 标成了 `const`，所以默认连自己的副本都不让改；加上 `mutable` 只是解除了这个 `const` 限制，让同一个闭包在多次调用之间能自己累加状态，依然和外界彻底隔离。",
    "pitfall": "在需要分别对比“值捕获”和“引用捕获”两个实验时，一定要让两次实验从相同的初始值开始（比如各自拿一份独立副本），别让引用捕获把值改掉以后影响了后面的实验基准。",
    "hint": "如果先后做两次捕获实验，怎样确保第二次实验用的还是最初的 x？"
  },
  {
    "guide": "用两个重载函数 `inspect(int&)` 和 `inspect(int&&)` 就能直观测出表达式的值类别。运行看看：明明 `r` 声明成了 `int&&`，直接写 `r` 却走进了左值重载！",
    "expected": "L R",
    "code": "#include <iostream>\n#include <utility>\n\nusing namespace std;\n\nvoid inspect(int&){ cout << \"L \"; }\nvoid inspect(int&&){ cout << \"R \"; }\n\nint main() {\n    int&& r=3;\n    // 变量 r 有名字、有固定身份，所以表达式 r 是左值；套上 move(r) 才变成将亡值。\n    inspect(r); inspect(move(r));\n}\n",
    "reason": "记住区分“变量的类型”和“表达式的值类别”：声明写 `int&& r` 说明 r 能绑定右值，但一旦有了名字 r，它就在栈上安家落户了。之后只要单独写出它的名字 `r`，它就成了一个正儿八经的左值表达式，不会在你没察觉时莫名其妙被移走。",
    "pitfall": "“声明成右值引用就是右值”是学习移动语义时最大的误区之一！在模板转发或自定义移动构造函数里，拿到一个右值引用形参 `T&& param` 之后，往下继续传递时如果忘了套 `std::move` 或 `std::forward`，就会意外变成深拷贝而不是移动。",
    "hint": "变量声明时写了两个 &（int&& r），就能直接断定表达式 r 是右值吗？"
  },
  {
    "guide": "注意代码把 `(void)move(p)` 和 `auto q = move(p)` 拆成了两行。运行看看：第一行过后 `bool(p)` 还是 1，直到第二行真正构造出 `q`，`p` 才变成 0。",
    "expected": "1 0",
    "code": "#include <iostream>\n#include <utility>\n#include <memory>\n\nusing namespace std;\n\nint main() {\n    auto p=make_unique<int>(3);\n    (void)move(p); cout << bool(p) << \" \";\n    // 真正把对象搬走的，是 q 的移动构造函数；前面的 move(p) 本身只是做个类型转换。\n    auto q=move(p); cout << bool(p);\n}\n",
    "reason": "`std::move(p)` 这个名字起得有点像“动作”，其实它一行资源转移代码都不执行——它在底层就干了一件事：把左值 `p` 强制转换成右值引用，相当于贴了张“欢迎随时搬走”的标签。至于搬不搬，全看后面有没有接手它的移动构造或移动赋值。",
    "pitfall": "还有一个常见踩坑：如果把 `std::move` 用在一个 `const` 对象上（比如 `const string s`），由于常量不能被掏空，编译器最终会退回去调用拷贝构造函数，神不知鬼不觉地根本没触发移动。",
    "hint": "代码只执行了一次 std::move(a) 而没有赋值给谁，这时候出现新的所有者了吗？"
  },
  {
    "guide": "先看复制 shared_ptr 后的引用计数和地址比较。试着把 `auto b = a;` 改成 `auto b = move(a);`，注意移动完后就不能再去读原指针的地址和值了。",
    "expected": "2 1",
    "code": "#include <iostream>\n#include <memory>\n#include <utility>\n\nusing namespace std;\n\nint main() {\n    auto a=make_shared<int>(3);\n    // 复制 shared_ptr 后，a 和 b 共享同一个控制块，指向堆里同一个对象。\n    auto b=a;\n    cout << b.use_count() << \" \" << (a.get()==b.get());\n}\n",
    "reason": "unique_ptr 像一把绝版实体钥匙，只能交接（移动）不能配新钥匙（复制）；shared_ptr 像共享公寓的门禁卡，既能多配一张卡（复制，计数加 1），也能把手里这张卡直接转让（移动，原卡失效，总数不变）。",
    "pitfall": "移动之后对 `a.get()` 和 `b.get()` 做比较，它们当然不再相等（`a.get()` 已经变成 `nullptr` 了）；只有复制完两个都还非空时，两者才会指向同一个内存地址。",
    "hint": "unique_ptr 和 shared_ptr 里，哪一种绝对禁止复制，又有哪些情况允许移动？"
  },
  {
    "guide": "注意 `Node` 里一边用 `shared_ptr`、另一边改用 `weak_ptr`。试着把 `weak_ptr<Node> back;` 改回 `shared_ptr<Node> back;` 跑一次，亲眼见证输出从 1（正常销毁）变成 0（内存泄漏）！",
    "expected": "1",
    "code": "#include <iostream>\n#include <memory>\n\nusing namespace std;\n\nint main() {\n    // 只留一条强边、回边改成弱观察，彻底打破互相保活的强引用环。\n    struct Node { shared_ptr<Node> next; weak_ptr<Node> back; };\n    weak_ptr<Node> watch;\n    { auto a=make_shared<Node>(), b=make_shared<Node>();\n      a->next=b; b->back=a; watch=b; }\n    cout << watch.expired();\n}\n",
    "reason": "在图论视角下，只要强边构成了一个有向环，环上每个节点的强引用计数就至少为 1，永远降不到 0；只要环上任意拆掉一条强边换成 weak_ptr，就像多米诺骨牌抽出第一张一样，外部放手后整圈节点都能顺利逐个析构。",
    "pitfall": "在多节点大环里别弄混方向：如果只是给环外面加了个没用的指针，或者只拆掉了环外面的枝杈，只要环本身还是全强边，环里的对象依然会因强引用计数无法归零而泄漏；必须真正把环上的某一条边改成弱引用。",
    "hint": "当多个节点围成一圈强引用环时，只把其中一条边换成弱引用就够解开整圈吗？"
  },
  {
    "guide": "仔细对比 `counts.find(7)` 和 `counts[7]` 的区别——同样都是查不存在的键 7，前者走完表还是空的，后者却偷偷插进了一条新记录！把 `[7]` 再重复写一次试试，看看已有键不会重复加大小。",
    "expected": "0 1",
    "code": "#include <iostream>\n#include <map>\n\nusing namespace std;\n\nint main() {\n    map<int,int> counts;\n    (void)counts.find(7); cout << counts.size() << \" \";\n    // map 的下标运算符有个出名的副作用：键不存在时，哪怕只读不写也会自动插入默认值 0。\n    (void)counts[7]; cout << counts.size();\n}\n",
    "reason": "使用标准库容器时，不仅要看返回值对不对，还要摸清每个操作的“副作用”。像 `queue::front()` 和 `map::find()` 都是纯只读操作，而 `map::operator[]` 为了支持 `m[k] = v` 赋值，在查不到键时必须先帮你把条目造出来。",
    "pitfall": "在只是想“查查这个键在不在”的场景下误用 `if (m[key] == 0)`，不仅会莫名其妙把 `m.size()` 撑大、污染后续遍历，而且在面对 `const map` 时根本编译不过，必须用 `find()` 或 `count()`（C++20 起还有 `contains()`）。",
    "hint": "这几种容器操作里，哪些只看不改，哪一个在查询缺失键时会顺手修改容器？"
  },
  {
    "guide": "观察零入度队列是怎么一步步把图拆空的。试着在 `edges[2]` 里加上 `0` 并把 `degree[0]` 改成 `1`（故意制造一个 0→1→2→0 的环），看看最后 removed 会停在几。",
    "expected": "3",
    "code": "#include <iostream>\n#include <queue>\n#include <vector>\n\nusing namespace std;\n\nint main() {\n    vector<vector<int>> edges{{1},{2},{}};\n    vector<int> degree{0,1,1}; queue<int> ready;\n    for (int i=0;i<3;++i) if (!degree[i]) ready.push(i);\n    int removed=0;\n    while (!ready.empty()) {\n        int u=ready.front(); ready.pop(); ++removed;\n        // 解锁一条前置依赖，只有当后继点的所有前驱都搞定了（入度归零），才能入队。\n        for (int v:edges[u]) if (--degree[v]==0) ready.push(v);\n    }\n    cout << removed;\n}\n",
    "reason": "用 Kahn 算法不断拿掉当前“没有任何前置约束”的锁（入度为 0）。如果整张锁顺序依赖图没有环，最终一定能把所有锁都拆光；一旦最后还有锁没进过队，说明那些锁互相卡着脖子成了死环。",
    "pitfall": "一个隐藏很深的坑：如果输入里多次出现同一条约束（比如写了两次 A B），没去重就直接把 B 的入度加了两次，那移除 A 时只减一次入度，B 永远降不到 0，明明没环也会被误判成有环！所以务必先把边去重。",
    "hint": "所有入度为 0 的点都处理完了，如果图里还有没被取出的锁，说明图里藏着什么结构？"
  },
  {
    "guide": "注意 0.5 恰好踩在阈值线上，既不满足 `> 0.5` 也不满足 `< 0.5`。把比较条件加上等号再跑一次，对比统计总数怎么多出来一项。",
    "expected": "1 1",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int high=0,low=0;\n    for (double score:{0.4,0.5,0.8}) {\n        // 题目要的是“严格高于”和“严格低于”，等于 0.5 的那一项两边都不计数。\n        high+=score>0.5; low+=score<0.5;\n    }\n    cout << high << \" \" << low;\n}\n",
    "reason": "这道小综合题把“多关键字排序”和“边界统计”拼在了一起：排序管所有记录的展示先后（0.5 照样要参加排名），而高分/低分计数器只看原始分数的严格大小关系，两条线各算各的互不冲突。",
    "pitfall": "常见的疏忽是直接拿 `total - high` 当作低分数量——一旦输入里混入了恰好等于 0.5 的边界值，这样算就会把 0.5 错划进低分组里。",
    "hint": "分数刚好等于 0.5 的那条记录，需不需要参与排序？又该不该计入高分或低分？"
  },
  {
    "guide": "这里显式写了 `larger<double>`，于是整数 3 就能顺理成章转成 double 和 2.5 比较。试着把 `<double>` 删掉跑一遍，看看编译报错信息里怎么说。",
    "expected": "3",
    "code": "#include <iostream>\n\nusing namespace std;\n\ntemplate<class T>\nT larger(T a,T b){ return a<b ? b : a; }\n\nint main() {\n    // 显式写死 T 为 double 后，实参就走普通函数的隐式类型转换规则。\n    cout << larger<double>(3,2.5);\n}\n",
    "reason": "模板实参推导走的是“严格匹配”，而显式指定 `larger<double>` 相当于直接通知编译器“形参就是两个 double”，跳过推导阶段，恢复正常的隐式类型转换能力。",
    "pitfall": "虽然显式指定很方便，但千万别乱指定一个太窄的类型——比如写 `larger<int>(3, 3.9)` 时，3.9 会被截断成 3，不仅算错，返回值也悄悄丢失了小数部分。",
    "hint": "AUTO 和 DOUBLE 两种模式里，哪一种允许整数和小数混在一起传进模板？"
  },
  {
    "guide": "这段演示把安全借用的两道门槛拆得清清楚楚。先试着把 `endUse` 改成 9 让寿命不够，再把 `synchronized` 改成 true，体会为什么“没锁但活着”和“加了锁但死了”都不安全。",
    "expected": "1 0",
    "code": "#include <iostream>\n\nusing namespace std;\n\nint main() {\n    int birth=1, end=8, startUse=3, endUse=8;\n    // 既要“用的时候对象还活着”（区间完全被包住），又要“并发读写已经同步”。\n    bool covered=birth<=startUse && endUse<=end;\n    bool synchronized=false;\n    cout << covered << \" \" << (covered && synchronized);\n}\n",
    "reason": "跨线程借用局部变量的引用，就像借用朋友的房子住：第一，朋友退租（对象析构）之前你必须已经搬走（寿命包含）；第二，如果两批人同时住进来改装修，还得先讲好规矩轮流用（同步无竞争）。两件事互相独立，缺一不可。",
    "pitfall": "注意寿命区间是左闭右开 `[birth, end)`，在 end 这一刻对象刚离开作用域，而线程使用区间的右端点如果恰好也在 end（`endUse == end`）表示在销毁前那一瞬已经结束使用，是允许的；此外千万别以为“加了互斥锁就能解决局部变量提前销毁导致的悬空引用”。",
    "hint": "只要保证子线程结束前局部变量一直活着，不检查同步就能算并发安全吗？"
  }
];
