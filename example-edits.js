// Edits for standalone exercises and the local lab companions.
// [incorrect, recommended, original fragment, replacement, output, explanation]
// Keep the edits independent of a learner's saved program.
const exampleEdits={
  1:[
    "int next = left[i] >= right[j] ? left[i++] : right[j++];",
    "int next = left[i] <= right[j] ? left[i++] : right[j++];",
    "right{3, 5}", "right{1, 5}", "1 0 1",
    "两边的首项分别是 2 和 1。先取右边的 1，左下标 i 仍是 0，右下标 j 变成 1。"
  ],
  2:[
    "if (x != 0) a[write] = x; // 写入位置没有前进",
    "if (x != 0) a[write++] = x;",
    "{0, 5, 0, 2}", "{0, 0, 0, 2}", "2 0 0 0",
    "只有 2 需要写回。它占据下标 0，write 变成 1，剩余三个位置全部补零。"
  ],
  4:[
    "cout << p[right] - p[left];",
    "cout << p[right + 1] - p[left];",
    "int left = 1", "int left = 0", "0 4 2 9 9",
    "前缀和表没有变化。查询区间改为 [0, 2]，用 p[3] 减去空前缀 p[0]，得到 9 − 0 = 9。"
  ],
  5:[
    "bool same = left == right; // 未忽略大小写",
    "bool same = tolower(left) == tolower(right);",
    "right = 'a'", "right = '!'", "0 0",
    "感叹号既不是字母也不是数字，第一项为 0。转成小写后，左侧是 a，右侧仍是感叹号，比较结果也为 0。完整的回文判断应先跳过标点。"
  ],
  6:[
    "for (char c : second) ++count[c - 'a'];",
    "for (char c : second) --count[c - 'a'];",
    "string(\"cab\")", "string(\"baa\")", "-1 0 1",
    "结果按第一个单词的次数减去第二个单词的次数计算。第二个单词多一个 a，少一个 c，两个单词的 b 一样多。"
  ],
  7:[
    "prefix = word.substr(i); // 取到了未匹配的后半段",
    "prefix.resize(i); // 只保留已匹配的前 i 个字符",
    "\"cat\"", "\"cog\"", "c",
    "cart 与 car 的公共前缀是 car。再和 cog 比较时，第二个字符 a 与 o 不同，最后只保留开头的 c。"
  ],
  8:[
    "int best = 0; // 漏掉首个窗口",
    "int best = count;",
    "\"cakea\"", "\"caket\"", "1",
    "前三个窗口 ca、ak、ke 各有一个元音。最后的 ea 变成 et，也只剩 e 这一个元音，四个窗口的最大值降为 1。"
  ],
  9:[
    "left = old + 1;",
    "left = max(left, old + 1);",
    "old = 0", "old = 2", "3",
    "上一次出现的位置正好是窗口左端 2。为了排除这个重复字符，左端要移动到下标 3。"
  ],
  10:[
    "if (seen[target - current]) { /* 下标 0 会被当成假 */ }",
    "auto it = seen.find(target - current);\nif (it != seen.end()) cout << it->second;",
    "target = 10", "target = 9", "missing",
    "当前数字是 5，需要查找 9 − 5 = 4。表中只有键 5，find 返回 end()，程序输出 missing。"
  ],
  11:[
    "for (auto [x, n] : count) if (n == 1) { cout << x; break; }",
    "for (int x : values) if (count[x] == 1) { cout << x; break; }",
    "{8, 7, 8, 2}", "{8, 7, 8, 7, 2}", "2",
    "再加入一个 7 后，8 和 7 都出现了两次。按原序列逐项检查，只有最后的 2 恰好出现一次。"
  ],
  12:[
    "if (!pending.empty()) pending.pop(); // 漏检括号类型",
    "if (pending.empty() || pending.top() != required) { cout << 0; return 0; }\npending.pop();",
    "\"([)]\"", "\"([])\"", "1",
    "先读到右方括号，栈顶正是左方括号。弹出它后再匹配圆括号，扫描结束时栈为空，所以输出 1。"
  ],
  13:[
    "while (!waiting.empty() && temp[2] >= temp[waiting.top()]) waiting.pop();",
    "while (!waiting.empty() && temp[2] > temp[waiting.top()]) waiting.pop();",
    "{20,20,23}", "{21,20,21}", "1",
    "第 3 天比第 2 天高 1 度，因此先弹出下标 1，等待天数为 2 − 1 = 1。第 3 天与第 1 天同温，下标 0 仍留在栈中。"
  ],
  14:[
    "if (!times.empty() && times.front() < now - 3000) times.pop_front();",
    "while (!times.empty() && times.front() < now - 3000) times.pop_front();",
    "{999,1000,4000}", "{998,999,4000}", "1",
    "当前时刻为 4000，有效区间是 [1000, 4000]。998 和 999 都在左端之前，循环连续删除两条记录，只剩 4000。"
  ],
  15:[
    "return x.second > y.second; // 同分时没有按姓名比较",
    "if (x.second != y.second) return x.second > y.second;\nreturn x.first < y.first;",
    "{\"Bo\",8}", "{\"Bo\",10}", "Bo Cy Ada",
    "Bo、Cy、Ada 的分数依次为 10、9、8。这次没有人同分，仅按分数降序就能确定全部名次。"
  ],
  16:[
    "if (nextLeft <= end) end = nextRight;",
    "if (nextLeft <= end) end = max(end, nextRight);",
    "nextLeft = 2, nextRight = 3", "nextLeft = 5, nextRight = 8", "8",
    "新闭区间 [5, 8] 与原区间共享端点 5，可以合并。右端取 5 和 8 中较大的值，结果为 8。"
  ],
  17:[
    "if (it != a.end()) cout << \"找到目标值\";",
    "if (it != a.end() && *it == 2) cout << \"找到目标值\";",
    "a.end(), 2)", "a.end(), 7)", "4",
    "数组中最大的数只有 6。查找 7 时 lower_bound 返回尾后迭代器，它离起点有 4 个位置。没有对应元素，第二项不会输出。"
  ],
  18:[
    "auto count = hi - lo + 1;",
    "auto count = hi - lo;",
    "key = 4", "key = 5", "3 3 0",
    "数组里没有 5。第一个大于等于 5 和第一个严格大于 5 的元素都是下标 3 的 7。两个边界重合，出现次数为 0。"
  ],
  19:[
    "if (load + w >= cap) { ++days; load = 0; }",
    "if (load + w > cap) { ++days; load = 0; }",
    "cap = 4", "cap = 5", "2",
    "第一天装 2 和 3，恰好达到容量 5。再放 4 会超出容量，需要另开一天，所以两天就能完成。"
  ],
  20:[
    "if (!p) return 1;",
    "if (!p) return 0;",
    "Node leaf{nullptr,nullptr}, root{&leaf,nullptr};", "Node root{nullptr,nullptr};", "1",
    "根节点现在没有左右孩子，两棵空子树的深度都是 0。加上根自身的一层，整棵树的深度是 1。"
  ],
  21:[
    "for (int i = 0; i < q.size(); ++i) { /* 队列长度随循环变化 */ }",
    "const int layer = q.size();\nfor (int i = 0; i < layer; ++i) { /* 只处理这一层 */ }",
    "q.push(2); q.push(3);", "q.push(2);", "1 1",
    "本层仍然只有根节点 1。根出队后只放入孩子 2，队列长度为 1，因此第二个输出从 2 变成 1。"
  ],
  22:[
    "bool found = remaining == 0;",
    "bool found = !hasChild && remaining == 0;",
    "hasChild = true", "hasChild = false", "1",
    "扣除当前节点值 5 后，剩余目标为 0。现在节点也没有孩子，路径同时满足数值相等和到达叶子这两个条件。"
  ],
  23:[
    "int dr[]{1, -1, 0, 1}, dc[]{0, 0, 1, -1}; // 把向左误写成了左下",
    "int dr[]{1, -1, 0, 0}, dc[]{0, 0, 1, -1};",
    "{\"10\", \"11\"}", "{\"10\", \"01\"}", "2",
    "左下角变成水后，左上角与右下角只在对角方向相邻。第一次搜索无法到达另一块陆地，需要再搜索一次，共有两座岛。"
  ],
  24:[
    "if (dist[v] < 0) q.push(v); // 入队时没有记录访问",
    "if (dist[v] < 0) { dist[v] = dist[u] + 1; q.push(v); }",
    "edges{{1,2},", "edges{{1,2,3},", "1",
    "新增边 0 → 3 后，起点的第一轮扩展就能给节点 3 标上距离 1。后来经过 1 或 2 的两步路线不会覆盖它。"
  ],
  25:[
    "prev = current;\ncurrent = prev + current;",
    "int next = prev + current;\nprev = current;\ncurrent = next;",
    "n<=4", "n<=5", "2 3 5 8",
    "第 5 阶可以从第 4 阶跨一步，或从第 3 阶跨两步。两种来源分别有 5 和 3 种走法，合计 8 种。"
  ],
  26:[
    "cout << min(fromTop, fromLeft); // 漏算本格代价",
    "cout << min(fromTop, fromLeft) + cell;",
    "fromTop=8", "fromTop=3", "7",
    "从上方到达的累计代价降到 3，低于左方的 5。选上方，再计入本格的 4，总代价为 7。"
  ],
  27:[
    "int best = previous + value; // 可能选中相邻位置",
    "int best = max(previous, twoBack + value);",
    "{4,1,4}", "{4,9,4}", "4 9 9",
    "读到中间的 9 时，选它比选前面的 4 更好。最后只能在保留 9 和选择两端的 4 + 4 之间取较大值，结果仍为 9。"
  ],
  28:[
    "return freq[a] > freq[b]; // 漏掉同频时的字典序",
    "if (freq[a] != freq[b]) return freq[a] > freq[b];\nreturn a < b;",
    "\"blue\",\"blue\"", "\"red\",\"blue\"", "red blue",
    "red 出现 3 次，blue 只出现 1 次。频次已经决定了先后顺序，这次无需比较字典序。"
  ],
  29:[
    "--missing;\n--need[word];",
    "if (need[word] > 0) --missing;\n--need[word];",
    "{\"a\",\"b\",\"a\"}", "{\"a\",\"a\",\"a\",\"b\"}", "2 1 1 0",
    "两个 a 已经满足所需数量。第三个 a 只增加多余的数量，缺口仍为 1。直到 b 进入窗口，缺口才降为 0。"
  ],
  45:[
    "cout << valid; // 忽略了尚未闭合的左括号",
    "cout << (valid && open.empty());",
    "\"(())\"", "\"(()\"", "0",
    "右括号只匹配掉一个左括号，中途没有出现非法出栈。扫描结束时栈里仍有一个左括号，因此结果为 0。"
  ],
  48:[
    "int next = x <= 2 ? nextA : nextB;\nif (x != next) ok = false;\n++next; // 只改变局部副本",
    "int& next = x <= 2 ? nextA : nextB;\nif (x != next) ok = false;\n++next; // 更新对应线程的下一个编号",
    "{3,1,4,2}", "{3,2,4,1}", "0",
    "第一个事件 3 符合线程 B 的顺序。第二个事件是 2，但线程 A 此时应该先输出 1，所以这份日志不合法。"
  ],
  49:[
    "int readA = count, readB = count;\ncount = readA + 1;\ncount = readB + 1;",
    "int readA = count;\ncount = readA + 1;\nint readB = count;\ncount = readB + 1;",
    "// 这里只按顺序模拟两次读取同一旧值，不在真实线程之间制造数据竞争。\n    int readA=count, readB=count;\n    count=readA+1;", "// 顺序模拟 A 写回后，B 再读取新值。\n    int readA=count;\n    count=readA+1;\n    int readB=count;", "2",
    "A 读到 0 并写回 1。B 随后读到 1，写回 2，两个增量都保留了。这里模拟的是依次执行两次更新的结果。"
  ],
  50:[
    "bool canWrite = !writer;",
    "bool canWrite = !writer && readers == 0;",
    "readers=2", "readers=0", "1 1",
    "当前没有读者或写者持锁，单独发起读请求或写请求都能获准。两个 1 表示分别判断的结果，实际写入时仍需独占锁。"
  ],
  51:[
    "bool ok = ids[0] + ids[1] + ids[2] == 3; // 不同组合可能同和",
    "sort(ids.begin(), ids.end());\nbool ok = true;\nfor (int i = 0; i < 3; ++i) if (ids[i] != i) ok = false;",
    "ids{2,1,0}", "ids{2,1,1}", "0",
    "排序后得到 1、1、2。编号 0 缺失，编号 1 出现两次，检查第一个位置时就会发现不匹配。"
  ],
  52:[
    "if (e.first <= deadline) { readyAt = e.first; break; }",
    "if (e.first <= deadline && e.second) { readyAt = e.first; break; }",
    "{7,true}", "{8,true}", "-1",
    "时刻 3 的条件仍为假。时刻 8 虽然条件成立，却已超过截止时刻 7，因此没有按时就绪的事件，readyAt 保持为 −1。"
  ],
  53:[
    "results[i] = score > threshold;",
    "results[i] = score >= threshold;",
    "threshold=0.5", "threshold=0.4", "1 1",
    "0 号任务的分数 0.5 超过阈值，1 号任务的分数 0.4 恰好达到阈值。按编号读取，两项都为 1。"
  ],
  54:[
    "long long square = x * x; // 若 x 是 int，乘法仍按 int 计算",
    "long long square = 1LL * x * x;",
    "{{1,4},{0,-2}}", "{{0,-2},{1,100000}}", "4 10000000000",
    "交换完成顺序后，0 号任务仍然输出 4。1 号任务改算 100000 的平方，乘法从 1LL 开始，能用 long long 保存结果 10000000000。"
  ],
  55:[
    "count[id] = 1; // 重复领取也只会记一次",
    "++count[id];",
    "{1,2}", "{1,3}", "1 1 1 1",
    "第一组领取 0、2，第二组改为领取 1、3。四个编号各出现一次，没有重复，也没有遗漏。"
  ],
  65:[
    "if (degree[v] == 0) ready.push(v); // 删除前驱时忘记更新入度",
    "if (--degree[v] == 0) ready.push(v);",
    "edges{{1},{2},{}};\n    vector<int> degree{0,1,1}", "edges{{1},{2},{0}};\n    vector<int> degree{1,1,1}", "0",
    "新增 2 → 0 后，三个节点构成环，每个节点的入度都是 1。初始队列为空，一个节点也无法移除。"
  ],
  66:[
    "if (score > 0.5) ++high; else ++low;",
    "if (score > 0.5) ++high;\nif (score < 0.5) ++low;",
    "{0.4,0.5,0.8}", "{0.4,0.5,0.5}", "0 1",
    "两个 0.5 都恰好等于阈值，既不计入高分也不计入低分。只有 0.4 低于阈值，因此高分为 0，低分为 1。"
  ],
  68:[
    "bool safe = covered; // 只检查对象的生命期",
    "bool safe = covered && synchronized;",
    "synchronized=false", "synchronized=true", "1 1",
    "对象在 [1, 8) 存活，借用区间 [3, 8) 完全包含在其中。再满足同步条件后，两项检查都通过。"
  ],
  69:[
    "best = today - low;",
    "best = max(best, today - low);",
    "{3, 6, 2, 9}", "{3, 6, 2, 4}", "0 0 3 3 3",
    "第 4 天把最低价降到 2，最后一天以 4 卖出只能赚 2。第 2 天以 3 买入、第 3 天以 6 卖出的利润更高，历史最大值仍为 3。"
  ],
  70:[
    "result |= x;  // 按位或无法抵消重复值",
    "result ^= x;",
    "{6, 3, 6, 8, 8}", "{6, 3, 6, 12, 12}", "6 5 3 15 3",
    "处理前三个数后结果是 3。第一次与 12 异或得到 15，再与 12 异或就回到 3。成对替换改变了中间值，却没有改变最后剩下的数。"
  ],
  71:[
    "for (int i = 0; i <= score; ++i) lower += seen[i];",
    "for (int i = 0; i < score; ++i) lower += seen[i];",
    "{2, 1, 2, 4, 2}", "{2, 1, 2, 4, 3}", "0 0 1 3 3",
    "最后一条鱼的评分升到 3，左边两个原先同分的 2 也都比它低。加上评分为 1 的鱼，最后一项从 1 变成 3，前面四项不受影响。"
  ],
  72:[
    "if (today >= yesterday) ++run;\nelse run = 1;",
    "if (today > yesterday) ++run;\nelse run = 1;",
    "{4, 4, 5, 7, 1, 3}", "{4, 5, 6, 7, 1, 3}", "5",
    "前五天的温度依次为 2、4、5、6、7，每天都比昨天高。第六天降温使 run 回到 1，但 best 保留了 5 天的记录，比原来多 2 天。"
  ],
  73:[
    "multiset<int> values;  // 保留重复值",
    "set<int> values;",
    "values.insert(1);", "values.insert(7);", "4 7 12",
    "最后插入的 7 已经存在，集合仍然只有三个不同的数。原来的 1 没有被插入，按升序遍历时从 4 开始。"
  ],
  74:[
    "++count;  // 每次读到字符都计数",
    "if (!seen[c]) {\n    seen[c] = true;\n    ++count;\n}",
    "string(\"cabca\")", "string(\"cabcA\")", "1 2 3 3 4",
    "第四个字符 c 已经出现过，种类数仍为 3。大写 A 与小写 a 的 ASCII 编码不同，最后一次读入新增了一种字符。"
  ],
  75:[
    "a = b;\nb = a + b;",
    "int next = a + b;\na = b;\nb = next;",
    "int a=1,b=2;", "int a=1,b=3;", "3 4",
    "先用旧值 1 和 3 算出下一项 4，再把旧的 b 移给 a，最后把 4 写入 b。若先覆盖 a，就会错把两个 3 相加。"
  ],
  76:[
    "if (a[mid] <= key) lo = mid + 1;\nelse hi = mid;",
    "if (a[mid] < key) lo = mid + 1;\nelse hi = mid;",
    "key=6", "key=9", "3 4",
    "第一轮中点下标为 2，对应元素 8 小于目标 9，下界移到 3，上界仍为 4。程序只执行一轮，输出的是新边界，尚未继续检查下标 3。"
  ],
  77:[
    "ending = max(x, ending + x);\nbest = ending;",
    "ending = max(x, ending + x);\nbest = max(best, ending);",
    "x=-1", "x=-8", "-4 4",
    "只取当前项得到 −8，接在前面的 4 后得到 −4，因此以当前项结尾的最大和为 −4。此前已经得到过 4，历史最大和仍是 4。"
  ],
  78:[
    "if (image[nr][nc] == color) continue;  // 会越过其他颜色",
    "if (image[nr][nc] != original) continue;",
    "{0, 1, 1}", "{0, 0, 1}", "9 9 0 0 0 1",
    "第二行中间的格子变成 0，切断了通往右下角的同色路径。右下角虽然仍是 1，却只能与上方的 1 对角相邻，四向搜索只会染到第一行的两个像素。"
  ],
  79:[
    "sum += x - h;",
    "sum += max(0, x - h);",
    "int h=6,sum=0;", "int h=7,sum=0;", "4",
    "锯片升到 7 后，三棵树分别贡献 0、1、3，合计 4，达不到 6 的需求。高度 6 恰好能收集 6，再升高就不可行。"
  ],
  80:[
    "for (int t = time; t <= 5; ++t)\n    best[t] = max(best[t], best[t-time] + value);",
    "for (int t = 5; t >= time; --t)\n    best[t] = max(best[t], best[t-time] + value);",
    "take(4, 8);", "take(4, 10);", "0 0 4 4 4 4 0 0 4 5 5 9 0 0 4 5 10 10",
    "前两株的更新不变。第三株耗时 4，预算不足 4 时不能采。预算为 4 或 5 时，单采它就有 10 点价值，超过原先的 5 和 9，因此最后一行的末两项都变成 10。"
  ],
  81:[
    "cout << min(dp3, dp2);  // 漏算最后一枚",
    "cout << min(dp3 + 1, dp2 + 1);",
    "dp2=2", "dp2=1", "2",
    "假设凑出 2 也只用一枚硬币，最后选面额 4 的方案就从 3 枚降为 2 枚。它与最后选面额 3 的方案并列最优，所以最少枚数仍为 2。"
  ],
  82:[
    "cout << (y < 3 || x < 3);",
    "cout << (0 <= y && y < 3 && 0 <= x && x < 3);",
    "int row=0,col=0;", "int row=1,col=1;", "0",
    "从下标 (1,1) 向下两格、向右一格，落点是 (3,2)。列下标 2 合法，但行下标 3 超出 0 到 2 的范围，因此输出 0。"
  ],
  83:[
    "if (a[nr][nc] > a[r][c]) continue;",
    "if (a[nr][nc] >= a[r][c]) continue;",
    "{6, 5, 4}", "{5, 5, 4}", "1 2 3 2 5 4",
    "左下角与右邻的值都为 5，不能从右邻继续走到左下角。左下角只能接在上方的 1 之后，路径长度变为 2。沿 1、2、3、4 到下排中间的 5 仍有 5 格。"
  ],
  84:[
    "if (biscuit > appetite) ++matched;",
    "if (biscuit >= appetite) ++matched;",
    "biscuit=3", "biscuit=1", "0",
    "孩子的胃口是 2，尺寸为 1 的饼干不够，匹配人数保持为 0。再把尺寸改成 2，恰好满足要求，人数就会变成 1。"
  ],
  85:[
    "cout << (parent[x] == parent[y] ? \"Y \" : \"N \");",
    "cout << (root(x) == root(y) ? \"Y \" : \"N \");",
    "join(2, 3);", "join(3, 4);", "N N Y",
    "首次查询时各自独立。两次合并后，1 和 2 在一组，3 和 4 在另一组。因此 1 与 3 的根不同，3 与 4 的根相同，后两次分别输出 N 和 Y。"
  ],
  86:[
    "self(self, x);  // 下一位可能再选 x",
    "self(self, x + 1);",
    "const int n = 4;", "const int n = 5;", "12 13 14 15 23 24 25 34 35 45",
    "新候选 5 只能排在更小的数后面，新增 15、25、35、45 四个组合。每个新组合都出现在相应首位的分支末尾，组合总数从 6 个增加到 10 个。"
  ],
  87:[
    "total += merged;  // 遗漏新堆，后续无法再合并它",
    "q.push(merged);\ntotal += merged;",
    "{2, 3, 7, 9}", "{2, 3, 7, 4}", "5 14 30",
    "先合并 2 和 3 得到 5，放回后最轻的两堆是 4 和 5，第二轮花费 9。最后合并 7 和 9 花费 16，累计代价依次为 5、14、30。"
  ],
  88:[
    "cout << (right <= left);",
    "cout << (right < left);",
    "int left=1,right=1;", "int left=2,right=1;", "1",
    "前缀变为 ()(，两个左括号中只有一个已经配对。此时还可以追加一个右括号，条件为真，输出 1。"
  ],
  89:[
    "cout << (representative[1] == 3);  // 把顶点编号当成集合代表",
    "cout << (representative[1] == representative[3]);",
    "{0,1,1,1}", "{0,1,1,3}", "0",
    "顶点 1 的集合代表是 1，顶点 3 的集合代表变成 3。两端尚未连通，加入这条边只会合并两个集合，判环结果为假，因此输出 0。"
  ],
  90:[
    "sort(events.begin(), events.end(), [](auto a, auto b){ return a.first < b.first; });",
    "sort(events.begin(), events.end()); // 同一时刻按变化量先减后加",
    "add(1, 4);", "add(1, 5);", "4",
    "时刻 4 之前已有两场活动进行中。第一场要到时刻 5 才结束，时刻 4 又有两场同时开始，峰值增至 4。"
  ],
  91:[
    "stock[2] = 0; // 选一次就把同值的全部次数清零",
    "--stock[2]; // 每次只用掉一份",
    "--stock[2];", "stock[2] -= 2;", "1",
    "两个 2 都已使用，剩余次数变为零。数字 1 仍有一次可用，因此下一位只有 1 可以选择。"
  ],
  92:[
    "cout << (xy * yz) % 3;",
    "cout << (xy + yz) % 3;",
    "yz=1", "yz=0", "1",
    "偏移为 0 表示 y 和 z 同类。x 吃 y，沿关系链相加得到 (1 + 0) % 3 = 1，因此 x 也吃 z。"
  ],
  93:[
    "neighbor = current + 1; // 覆盖已经确定的距离",
    "if (neighbor < 0) neighbor = current + 1;",
    "current=0", "current=2", "3",
    "邻居的初值仍是 −1，表示尚未访问。从距离为 2 的顶点再走一条边，距离变成 3。若邻居已有距离 1，这次就应保留 1。"
  ],
  94:[
    "if (degree[v]-- == 0) ready.push(v);",
    "if (--degree[v] == 0) ready.push(v);",
    "next{{1, 2}, {}, {3}, {}}", "next{{1, 2}, {}, {3}, {0}}", "CYCLE",
    "新增依赖 3 → 0 后形成 0 → 2 → 3 → 0 的环。四门课的初始入度都不为零，队列没有起点，因此输出 CYCLE。"
  ],
  95:[
    "priority_queue<int> ready; // 默认取最大编号",
    "priority_queue<int, vector<int>, greater<int>> ready;",
    "ready.push(4); ready.push(2);", "ready.push(2); ready.push(4);", "2",
    "两个编号都进入小顶堆后，堆顶由数值大小决定。交换插入顺序并未改变候选集合，最小编号依然是 2。"
  ],
  96:[
    "old = via + w; // 直接覆盖旧距离",
    "old = min(old, via + w);",
    "w=1", "w=9", "8",
    "经中间点的候选距离变成 2 + 9 = 11，比已知的 8 更长。松弛时保留较短的旧距离 8。"
  ],
  97:[
    "int latest = *max_element(dist.begin(), dist.end()); // 把未使用的 0 号位也算进来",
    "int latest = *max_element(dist.begin() + 1, dist.end());",
    "edges[3] = {{1, 2}};", "edges[3] = {{1, 6}};", "5 0 1 9 9",
    "从 2 经 3 到 1 需要 1 + 6 = 7，直达只需 5。节点 4 经过节点 1，在时刻 9 收到信号。四个节点的最早收信时刻依次为 5、0、1、9，全网耗时取最大值 9。"
  ],
  98:[
    "cout << (2 != 3); // 只比较村庄编号",
    "cout << (group[2] != group[3]);",
    "group[]={0,1,1,3}", "group[]={0,1,1,1}", "0",
    "村庄 2 和 3 的集合代表现在都是 1，说明已经连通。再连接它们不会合并两个不同的集合，判断结果为 0。"
  ],
  99:[
    "cout << vertices - accepted - 1;",
    "cout << vertices - accepted;",
    "accepted=2", "accepted=3", "1",
    "四个顶点开始时有四个连通块。三次有效合并各减少一个连通块，最后只剩一个。选中的三条边让四个顶点全部连通且没有环。"
  ],
  100:[
    "cout << min(a,b) + duration; // 只等最早完成的前置任务",
    "cout << max(a,b) + duration;",
    "b=5", "b=1", "5",
    "前置任务分别在时刻 3 和 1 完成，仍需等到时刻 3 才能开始当前任务。再加两单位工时，最早在时刻 5 完成。"
  ],
  101:[
    "best[v] = min(best[v], best[u] + cost); // 累加了到达 u 的费用",
    "best[v] = min(best[v], cost);",
    "x[]{0, 2, 2, 5}", "x[]{0, 2, 2, 6}", "0 2 5 9",
    "从 A 开始不花费用，接入 B 和 C 分别增加 2 和 3。D 移到 (6,3) 后，从 C 接入的费用变为 4，累计费用依次为 0、2、5、9。"
  ],
  102:[
    "if (a[j] <= a[i]) dp[i] = max(dp[i], dp[j] + 1);",
    "if (a[j] < a[i]) dp[i] = max(dp[i], dp[j] + 1);",
    "a{3, 1, 2, 2, 4}", "a{3, 1, 2, 3, 4}", "1 1 2 3 4 4",
    "修改后的 3 可以接在 1、2 后，末尾 4 再接到 3 后面。各位置作为结尾的长度为 1、1、2、3、4，全局最长长度为 4。"
  ],
  103:[
    "int diagonalCost = 0 + 1; // 相同字符也计算替换费用",
    "int diagonalCost = 0 + (source != target);",
    "target = 'u'", "target = 'a'", "0",
    "源字符和目标字符都为 a，直接保留即可。对角转移代价为 0，删除或插入的候选代价都是 2，最少操作数为 0。"
  ],
  104:[
    "else dp[i][j] = 0; // 误把子序列当成连续子串",
    "else dp[i][j] = max(dp[i-1][j], dp[i][j-1]);",
    "a = \"ab\"", "a = \"ac\"", "2",
    "两个字符串都变成 ac。第一个字符 a 匹配得到长度 1，第二个字符 c 匹配时从左上角再加一，最长公共子序列长度为 2。"
  ],
  105:[
    "int cutAtTwo = length + 2; // 误把已经切完的左段长度计入第二刀",
    "int cutAtTwo = length + (length - 2);",
    "length = 6", "length = 7", "11",
    "先切位置 2，第二刀在长 5 的右段上，总费用为 7 + 5 = 12。先切位置 4，第二刀在长 4 的左段上，总费用为 7 + 4 = 11，后者更省。"
  ],
  106:[
    "int candidate = best[c - k * weight] + k * value;",
    "int candidate = old[c - k * weight] + k * value;",
    "add(3, 2, 2);", "add(3, 2, 1);", "3 3 5 8",
    "第一类只剩一件，两种容量都只能取得价值 3。加入第二类后，容量 4 无法装下总重 5 的两件，只取价值 5 的那件。容量 7 能在上一轮容量 4 的价值 3 上再加 5，得到 8。"
  ],
  107:[
    "cout << take + skip; // 同时选了上司和直属下属",
    "cout << max(take, skip);",
    "take = 5", "take = 9", "9",
    "上司出席时两位直属下属都不能参加，总快乐值为 9。上司缺席时两人可以一起参加，共得 4 + 3 = 7，因此选择上司。"
  ],
  108:[
    "int bit = 1 << x;",
    "int bit = 1 << (x - 1);",
    "mask = 1", "mask = 2", "1 2",
    "掩码 2 的二进制是 10，表示数字 2 已经使用。按位与检查得到真，输出 1。再把同一位设为 1 不会改变集合，掩码仍是 2。"
  ],
  109:[
    "if (last || bit) continue; // 连单独出现的 1 也会被排除",
    "if (last && bit) continue;",
    "last = 1", "last = 0", "2",
    "当前前缀已经小于上界，上一位又是 0。这一位无论选 0 还是 1 都不会出现连续的 1，因此有两种选择。"
  ],
  110:[
    "cout << fromParent - size + n; // 子树内的点被重复计入",
    "cout << fromParent - size + (n - size);",
    "size = 3, fromParent = 5", "size = 1, fromParent = 4", "6",
    "换一棵四个顶点的树，原根以外的深度分别为 1、1、2，距离和为 4。向其中一个直接相邻的叶子换根，只有该叶子近一步，其余三个点各远一步，所以新距离和为 4 − 1 + 3 = 6。"
  ],
  111:[
    "double next = probability * (legalMoves / 8); // 先做整数除法会截掉小数",
    "double next = probability * legalMoves / 8;",
    "legalMoves = 2", "legalMoves = 8", "1.000000",
    "八个方向都在棋盘内，每个方向分到初始概率的八分之一。合计为 8 × 1/8 = 1，按六位小数输出 1.000000。"
  ],
  112:[
    "scope == \"PUBLIC\"",
    "scope != \"INTERFACE\"",
    "scope = \"PUBLIC\"", "scope = \"INTERFACE\"", "0",
    "INTERFACE 只把使用要求传给下游。当前目标自身不使用这项依赖，因此输出 0。"
  ],
  113:[
    "value >= threshold ? 255 : 0",
    "value > threshold ? 255 : 0",
    "value = 100", "value = 101", "255",
    "阈值仍是 100。像素值 101 严格大于它，所以这个位置由背景变为前景。"
  ],
  114:[
    "cout << y << \" \" << -x;",
    "cout << -y << \" \" << x;",
    "x = 2, y = 3", "x = 0, y = -2", "2 0",
    "向下的向量逆时针旋转 90° 后指向右侧，纵坐标变为 0，长度仍是 2。"
  ],
  115:[
    "samples.pop_back();",
    "samples.pop_front();",
    "samples{10, 20}", "samples{10, 25}", "25",
    "这个示例的缓存深度是 2。新读数 30 进入后，最早的 10 被移除，剩下 25 和 30。"
  ],
  116:[
    "if (event == \"0\") status = \"SUCCEEDED\";",
    "if (event == \"SUCCEEDED\") status = event;",
    "event = \"0\"", "event = \"SUCCEEDED\"", "SUCCEEDED",
    "这次收到的是导航成功的结果事件。距离反馈再小，也不能代替动作的最终结果。"
  ],
  126:[
    "read_result(); worker.join();",
    "worker.join(); read_result();",
    "\"JDR\"", "\"DJR\"", "READY CHECKED",
    "工作线程先完成。主线程调用 join 时不再需要等待，随后可以读取结果。"
  ],
  127:[
    "if (left > 0) { lock_guard lock(m); --left; }",
    "lock_guard lock(m); if (left > 0) --left;",
    "\"AB\"", "\"BA\"", "B 0",
    "B 先进入临界区并取走最后一张票。A 在锁内重新检查余票时只能读到 0。"
  ],
  128:[
    "if (!stock) cv.wait(lock);",
    "cv.wait(lock, [&]{ return stock > 0; });",
    "\"WPW\"", "\"PWW\"", "TAKE WAIT",
    "票先到，第一次检查就能取走它。第二次检查时库存已空，需要等待。"
  ],
  129:[
    "if (stock.load() > 0) --stock;",
    "lock_guard lock(m); if (stock > 0) --stock;",
    "stock = 1", "stock = 2", "2 2",
    "两张票刚好够两个窗口各取一张。这次结果相同，不能据此证明把检查与扣减分开也安全。"
  ],
  130:[
    "lock_guard a(sales); lock_guard b(ledger); // 另一处顺序相反",
    "scoped_lock guard(sales, ledger);",
    "b = \"LS\"", "b = \"SL\"", "B WAITS",
    "两个窗口都要先拿售票锁。A 已经持有它，B 必须等待，因而无法先占住账本锁形成环路。"
  ],
  131:[
    "if (!orders.empty()) cv.wait(lock);",
    "cv.wait(lock, [&]{ return !orders.empty(); });",
    "\"APB\"", "\"PAB\"", "A:101 B:WAIT",
    "101 号订单先到，窗口 A 先取走它。轮到 B 时队列已空，需要继续等待。"
  ],
  132:[
    "if (closed) return;",
    "if (closed && q.empty()) return;",
    "\"PCPAB\"", "\"CPPAB\"", "REJECT REJECT EXIT EXIT",
    "停止接单发生在两次提交之前，两个新订单都被拒绝。队列里没有余单，两个窗口都可以退出。"
  ],
  133:[
    "notFull.wait(lock);",
    "notFull.wait(lock, [&]{ return used < 2; });",
    "\"PQTQP\"", "\"PQTPQ\"", "P:WAIT Q:WAIT P:IN Q:WAIT",
    "释放了一个位置后，P 这次先重新拿到锁，填满了队列。轮到 Q 时，它仍然需要等待。"
  ],
  134:[
    "notEmpty.notify_all(); // 只有窗口收到通知",
    "notEmpty.notify_all(); notFull.notify_all();",
    "\"CTTT\"", "\"TCTTT\"", "TAKE REJECT 1 TAKE TAKE EXIT",
    "停收前窗口先取走一单，一个接单者补入新订单。停收时只需拒绝另一个等待者，队列里仍有两单要处理。"
  ],
  135:[
    "while (!ready) cv.wait_for(lock, budget);",
    "cv.wait_until(lock, deadline, [&]{ return ready; });",
    "wake = 20", "wake = 40", "10 50 90",
    "第 40 毫秒醒来时，只剩 10 毫秒预算。沿用截止点仍在第 50 毫秒结束，重新等待完整时长则会拖到第 90 毫秒。"
  ],
  136:[
    "if (closed) return CLOSED;",
    "if (closed && used == 0) return CLOSED;",
    "\"TTCT\"", "\"CTT\"", "TAKE CLOSED",
    "停收时还有一张订单，第一次取单成功。第二次检查时队列已经排空，可以直接报告关闭。"
  ],
  137:[
    "double y = goal.r + 0.5;",
    "double y = h - goal.r - 0.5;",
    "\"S#R\", \"...\", \"###\"", "\"S#R\", \".#.\", \"###\"", "2.5 2.5 -1",
    "目标像素没有移动，地图坐标不变。新障碍堵住唯一通路，广度优先搜索结束后目标距离仍为 -1。"
  ]
};
for(const [key,[bad,good,from,to,output,why]] of Object.entries(exampleEdits)){
  const id=Number(key);
  const rule=syntaxRules.find(([ids])=>ids.includes(id));
  syntaxSteps.set(id,{bad,good,from,to,output,why,refs:rule?[rule[1]]:[],lesson:rule?.[3]??''});
}
