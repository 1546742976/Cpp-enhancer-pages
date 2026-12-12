// Stable IDs 138–168. Quiz and review pages load only the chapter metadata.
const chapters=[];
function chapter(n,title,follow,refs,concept,bad,good,headers,definitions,body,task,cases,trace,q1,q2,exam,notes={}){
  const id=137+n;
  const tests=cases.split(';').map(pair=>pair.split('|'));
  const [start,out]=tests[0];
  const [step,middle,why]=trace.split('|');
  const rows=[q1,q2,exam].map(line=>line.split('|'));
  const lesson={id,n,title,follow,refs,concept,bad,good,tests,step,middle,why,rows,editWhy:notes.editWhy};
  chapters.push(lesson);
  if(typeof problems==='undefined')return;
  if(problems.length!==id)throw Error('Unexpected lesson ID '+id);
  const program=input=>['iostream',...headers.split(' ').filter(Boolean)].map(h=>'#include <'+h+'>').join('\n')+
    '\n'+definitions+'\nint main() {\n    '+input+'\n    // '+(notes.comment??step)+'\n    '+body.replaceAll('\n','\n    ')+'\n}\n';
  const sample='int x = '+start+';';
  // A lesson's worked example, practice hint and quiz feedback serve different purposes.
  const {reason=rows[0][4],pitfall=rows[1][4],guide=step,hint=task+' '+step+'。',method=step+'。'+why+'。'}=notes;
  const walkthrough=notes.walkthrough??['输入 x = '+start+'。',step+'，得到 '+middle+'。',why+'，输出 '+out+'。'];
  problems.push([title,'输入一个整数 x（0 ≤ x ≤ 9）。'+task,...cases.split(';')]);
  lessons.push([concept,walkthrough.join('')]);
  demos.push({code:program(sample),expected:out,reason,pitfall,guide,hint});
  solutions.push({code:program('int x{};\n    if (!(std::cin >> x)) return 0; // 输入无效就退出'),trace:walkthrough,
    method,time:'O(1)，输入是一位数，操作次数有固定上限。',space:'O(1)，只保存有限个值。'});
}
chapter(1,'基本类型、const、constexpr、表达式与控制流',[0],'F.46 ES.20 ES.25',
'用 `int` 保存分数和轮次，用 `double` 表示带小数的量，`char` 可以保存一个英文字母，`bool` 表示真假。设计计分程序时，先看每个量什么时候确定、以后是否会变。轮数事先确定，用 `constexpr`。初始分数在运行时读入，此后不改，用 `const` 保存。当前总分每次加分都要更新，使用普通的 `int`。',
'constexpr int base = x; // x 是运行时输入','const int base = x;','',
'',
'constexpr int rounds=3;\nconst int base=x;\nint score=base;\nfor(int i=0;i<rounds;++i) if(i%2==0) ++score;\nstd::cout << score;',
'初始分数为 x。依次检查第 0、1、2 轮，每逢偶数轮加 1，求最终分数。','4|6;0|2;9|11',
'第 0 轮加 1，第 1 轮跳过|5|第 2 轮为偶数，再加 1',
'初始分数在运行时读入，想另存一份不可修改的整数副本，应该用什么类型声明？|const int|constexpr int|int|const int base = x 可以在运行时初始化，此后不能给 base 重新赋值。constexpr 要求初始化表达式在编译时就能求值。',
'表达式 5 / 2 的值是多少？|2|2.5|3|两个操作数都是整数，商的小数部分向零截断。若要得到 2.5，可写成 5.0 / 2。',
'循环变量 i 依次取 0、1、2、3。哪几轮会执行 if (i % 2) 里的语句？|第 1、3 轮|第 0、2、3 轮|每一轮|四次取余的结果依次是 0、1、0、1。在条件判断中，0 为假，非零为真。',{
  reason: '`for` 先把 i 初始化为 0，每轮开始前检查 `i < rounds`。只有 `i % 2 == 0` 时才执行 `++score`。无论是否加分，本轮最后都执行 `++i`。',
  pitfall: '`const` 保证初始化后不能再次赋值，`constexpr` 变量还要求初值满足常量表达式的条件。即使本次输入恰好是 4，也不能在编译时知道它。',
  guide: '先列出被检查的几个轮次，再把 `rounds` 改成 4。新增的一轮会改变结果吗？',
  hint: '先把分数的初值和每轮要改变的量分开。哪几个轮次除以 2 的余数为零？',
  method: '保存初始分数的副本。从第 0 轮遍历到第 2 轮，遇到除以 2 余数为 0 的轮次就给总分加 1。最后只输出总分。',
  comment: '原始分数固定不变，只有偶数轮才更新当前分数。',
  editWhy: '初始分数为 0。第 0 轮和第 2 轮各得 1 分，第 1 轮没有加分，总分为 2。',
  walkthrough: ['x 为 4，初始分数 base 设为 4，当前分数 score 也从 4 开始。','第 0 轮满足偶数条件，score 变为 5。第 1 轮不满足，score 仍为 5。','第 2 轮再次加 1。此后 i 变为 3，不再小于 rounds，循环结束，输出 6。']
});
chapter(2,'函数重载、默认参数、inline 与 noexcept',[58,32],'F.5 F.6 F.51',
'同名函数可以按参数数量或类型重载，调用时编译器根据实参选择版本。默认参数则让调用者可以省略末尾的实参。例如 `add(int a, int b = 1)` 既能接收两个整数，也能只传一个。前者使用显式值，后者相当于传入 1。',
'int add(int a = 1, int b);','int add(int a, int b = 1);','',
'inline int add(int a,int b=1) noexcept { return a+b; }',
'const int first=add(x);\nstd::cout << add(first,2);',
'定义整数加法函数 add，第二个参数默认为 1。先计算 add(x)，再把结果传入 add 并显式加 2，输出最后的和。','3|6;0|3;7|10',
'第一次调用省略第二个实参，默认加 1|4|第二次调用显式传入 2，继续相加',
'把函数定义放进公共头文件时，inline 的作用是什么？|在满足规则时允许多个翻译单元含有同一定义|保证每次调用都展开函数体|限制整个程序只能调用它一次|每个包含头文件的源文件都会看到这个定义。inline 处理多处定义的规则，是否展开调用由编译器决定。',
'如果异常离开了声明为 noexcept 的函数，程序会怎样处理？|调用 std::terminate|自动返回 0|丢弃异常并继续调用者的下一条语句|noexcept 没有捕获异常的作用。函数内部仍可自行处理异常，但不能让异常越过它的边界。',
'给定 int add(int a, int b = 1) { return a + b; }，调用 add(4, 0) 的结果是多少？|4|5|0|0 是显式提供的实参。只有省略第二个实参时，调用处才补上默认值 1。',{
  reason: '`inline` 允许符合规则的同一定义出现在多个翻译单元，常用于头文件中的函数。`noexcept` 声明异常不能从函数中传出。两者都不会改变求和规则。',
  pitfall: '对于这里的普通函数，首次声明中带默认值的参数后面不能再放必填参数。若同时声明 `add(int)`，调用 `add(3)` 还可能有两个同样合适的候选。',
  guide: '先把 `add(x)` 补成 `add(x, 1)`，再改成 `add(x, 0)`。比较省略参数和显式传 0 的区别。',
  hint: '把两次调用分成两行。第一行省略的第二个实参实际取什么值？',
  method: '给第二个参数设置默认值 1。第一次调用只传 x，第二次把第一次的结果作为首个实参，显式传入 2。',
  comment: '省略参数时使用默认值，显式传入的值优先。',
  editWhy: '第一次调用使用默认值，0 加 1 变成 1。第二次明确加 2，结果是 3。',
  walkthrough: ['x 为 3。第一次调用 add(3)，第二个实参缺省，编译器使用默认值 1。','把第一次得到的 4 保存在 first 中，再调用 add(4, 2)。','第二个实参已明确给出，因此求 4 + 2，输出 6。']
});
chapter(3,'引用、指针、nullptr 与数组',[39],'F.17 ES.65',
'`int a[2]` 包含两个整数，下标分别是 0 和 1。`int& first = a[0]` 给首元素取了另一个名字。`int* p = &first` 则把它的地址存进指针。引用一直绑定这个元素，指针可以改为指向别处，也可以用 `nullptr` 表示暂时没有目标。',
'int* p = nullptr;\n++*p;','int* p = first ? &first : nullptr;\nif (p) ++*p;','',
'',
'int a[2]={x,0};\nint& first=a[0];\nint* p=first ? &first : nullptr;\nif(p) ++*p;\nstd::cout << a[0];',
'用 x 初始化数组首项。非零时通过指针给它加 1，零保持不变，输出最终的首项。','5|6;0|0;1|2',
'让 first 绑定首项，再让 p 指向这个非零元素|a[0] = 5|通过 p 把同一个元素加 1',
'声明 int a[2] 后，最后一个元素的下标是多少？|1|2|0|下标从 0 开始。两个元素依次是 a[0] 和 a[1]，a[2] 已越过数组末尾。',
'当 p 等于 nullptr 时，可以读取 *p 吗？|不可以|可以，得到 0|可以，得到空字符串|空指针没有指向可读取的对象。若需要给出缺省值，要先判断 p，再决定是否取值。',
'已知 int a = 2, b = 4; int& r = a; 执行 r = b 后，a 的值是多少？|4|2|无法确定|r 已经是 a 的别名。给 r 赋值会把 b 的值写入 a，不会让 r 改为引用 b。',{
  reason: '首项非零时，`p`、`first` 与 `a[0]` 关联同一个整数。`++*p` 先访问指向的整数，再把它加一。因此从数组读取也能看到这次修改。',
  pitfall: '`if (p)` 可以排除空指针，不能证明所指对象仍然存活。这里数组在整个操作期间都有效，函数返回后则不能再借用局部数组的地址。',
  guide: '将 `x` 设成 0，检查 `p` 的取值，再预测 `if (p)` 内的语句会不会运行。',
  hint: '写下数组、首项引用和指针的三种访问方式。x 为零时，哪一种不能直接读取？',
  method: '先建立长度为 2 的数组并把引用绑定到首项。按首项是否非零决定指针取地址还是空指针。只通过有效的指针递增，最后读取数组首项。',
  comment: '当首项为零时让指针保持为空，通过检查后才递增。',
  editWhy: '首项为 0，p 取空指针，条件不成立，所以首项仍为 0。',
  walkthrough: ['数组 a 初始为 [5, 0]，引用 first 绑定 a[0]。','首元素为 5，条件为真，p 得到 a[0] 的地址。','通过 p 将首元素递增，数组变成 [6, 0]。读取 a[0]，输出 6。']
});
chapter(4,'std::string、std::vector 与范围 for',[43,3,47,44],'ES.71 SL.con.2',
'用 `std::string` 保存文本，用 `std::vector<int>` 保存数量可变的整数。两者的 `size()` 都返回当前元素数。把 x 和字符串 `"C++"` 的长度依次加入空向量，就得到一个可以逐项求和的序列。',
'for (int v : values) ++v; // 只改变副本','for (int& v : values) ++v;','string vector',
'',
'std::string tag="C++";\nstd::vector<int> values;\nvalues.push_back(x);\nvalues.push_back(int(tag.size()));\nint sum=0;\nfor(int v:values) sum+=v;\nstd::cout << sum;',
'把 x 和字符串 C++ 的长度依次存入 vector，用范围 for 求和并输出结果。','2|5;0|3;9|12',
'把 x 和字符串长度依次加入向量|2 3|从 0 开始依次累加这两个整数',
'向空的 vector<int> 成功执行一次 push_back(7) 后，size() 返回多少？|1|0|由预留容量决定|push_back 新增一个实际元素。容量是可以容纳的元素上限，和当前元素数不同。',
'遍历普通的 vector<int> 时，哪种范围 for 循环变量能直接修改向量里的整数？|int& v|int v|const int& v|int& 绑定到原元素。按值写入只会改变副本，const 引用则不允许通过它写入。',
'执行 std::string s = "abc" 后，s.size() 是多少？|3|4|2|字符串包含 a、b、c 三个 char。用于与 C 字符串接口交互的末尾空字符不计入 size()。',{
  reason: '`for (int v : values)` 在每轮把一个整数复制到 v 中，适合只读求和。要在原序列上修改每个值，把循环变量改成 `int& v`。',
  pitfall: '`reserve` 只预留存储空间，不会创建新元素。也不要在范围循环中向正在遍历的向量追加元素，即使没有发生扩容，原来的尾后迭代器也会失效。',
  guide: '把字符串从 `"C++"` 改为 `"C++23"`。不要改求和代码，预测第二次加入向量的值。',
  hint: '先确定向量里有几个元素，再思考每轮循环应把哪个值加入总和。',
  method: '创建字符串和空向量，先追加输入 x，再追加字符串的长度。把累加器初始化为零，用范围循环把两项依次加到其中。',
  comment: 'push_back 新增元素，循环变量 v 是当前整数的副本。',
  editWhy: '向量中依次存入 0 和字符串 C++ 的长度 3，求和得到 3。',
  walkthrough: ['字符串 C++ 含三个 char，tag.size() 返回 3。','先加入 x 的值 2，再加入字符串长度 3。此时 values 为 [2, 3]。','sum 从 0 变为 2，再变为 5。循环结束，输出 5。']
});
chapter(5,'类、构造与析构、初始化列表、this 和访问控制',[30,57,117,31,33,120],'C.41 C.49',
'类把状态和允许的操作放到一起。`Card` 用私有成员 `v` 保存余额，外部通过公开的 `get` 和 `set` 读写。构造函数 `Card(int n) : v(n) {}` 在进入函数体之前用 n 初始化成员，局部对象离开作用域时执行析构函数。',
'void set(int v) { v = v; }','void set(int v) { this->v = v; }','',
'class Card {\n    int v;\npublic:\n    explicit Card(int n):v(n) {}\n    void set(int v){ this->v=v; }\n    int get() const { return v; }\n    ~Card() {} // 离开作用域时调用\n};',
'Card c(x);\nc.set(c.get()+2);\nstd::cout << c.get();',
'用 x 作为余额构造 Card。通过成员函数给余额增加 2，再读取并输出新余额。','3|5;0|2;8|10',
'构造 Card，使用输入值初始化余额|v = 3|读取原余额，加 2 后通过 this 写回成员',
'同一个类有多个非静态数据成员，哪个顺序决定它们的初始化先后？|成员在类中的声明顺序|初始化列表中的书写顺序|成员名称的长短|即使交换初始化列表中两项的位置，成员的实际初始化顺序也不变。按声明顺序书写更便于检查依赖关系。',
'在 void set(int v) { v = v; } 中，赋值左侧的 v 指的是谁？|形参 v|当前对象的成员 v|所有对象的成员 v|同名形参遮蔽了成员。左侧改为 this->v 才能把参数值写入当前对象。',
'class 内部在第一个访问说明符之前声明的成员，默认访问权限是什么？|private|public|protected|class 的默认成员访问权限是 private。struct 的默认成员访问权限则是 public。',{
  reason: '`set(int v)` 的参数名和成员名相同。左边的 `this->v` 明确表示当前对象的成员，右边的 `v` 表示参数。`get() const` 表明查询不会改写普通成员。',
  pitfall: '成员按类内的声明顺序初始化。把初始化列表的书写顺序调换，并不能让一个成员提前获得依赖它的另一个成员的值。',
  guide: '把 `this->v = v` 改成 `v = v`，观察调用 `set` 后余额为何没有变化。再恢复正确代码。',
  hint: '构造函数何时给余额赋初值？参数名和成员名相同时，怎样指定要改的是成员？',
  method: '用构造函数直接初始化余额。读取当前余额并加 2，调用公开的修改接口写回，再通过只读接口查询结果。',
  comment: 'get 读取余额，set 通过 this 修改同一个对象。',
  editWhy: '构造时余额为 0，读取后加 2，再写回对象，最终余额为 2。',
  walkthrough: ['用输入 3 构造对象 c，成员初始化列表把 v 设为 3。','读出 c.get() 的值 3，加 2 后调用 c.set(5)。形参 v 为 5，this->v 仍指当前对象的成员。','赋值将成员改成 5。再次调用 c.get()，输出 5。']
});
chapter(6,'继承与多态：virtual、override、final',[35],'C.128 C.145',
'`Fare` 用纯虚函数 `cost` 规定各票种都要提供的计价接口。`Express` 实现快车规则。把快车对象绑定给 `const Fare&` 后，通过这个引用调用虚函数，程序会使用实际对象的实现。',
'int cost(int x) override; // 漏写 const','int cost(int x) const override;','',
'struct Fare { virtual int cost(int x) const=0; virtual ~Fare()=default; };\nstruct Express final: Fare {\n    int cost(int x) const override { return x*2; }\n};',
'Express e;\nconst Fare& f=e;\nstd::cout << f.cost(x);',
'快车每站 2 元。通过 Fare 基类引用调用快车的计价函数，输出乘坐 x 站应付的金额。','3|6;0|0;9|18',
'把基类引用 f 绑定到实际的快车对象|Express|通过 f 调用快车的计价规则，站数乘 2',
'给派生类的成员函数加上 override，编译器会检查什么？|它是否覆盖了基类的虚函数|调用是否一定更快|它是否声明为 private|例如基类函数带 const、派生函数却漏写 const 时，签名不匹配，override 能让编译器直接报错。',
'声明 struct Express final : Fare 之后，能让新类继续继承 Express 吗？|不能|可以|只能使用私有继承|类声明上的 final 禁止继续从这个类派生，与采用哪种继承方式无关。',
'希望调用者能通过基类指针安全地 delete 派生对象，基类通常应提供什么？|公开的虚析构函数|静态析构函数|友元构造函数|公开使调用者能够访问析构函数，虚调用让派生类的清理过程也能执行。',{
  reason: '派生类写上 `override`，编译器就会核对它是否真的覆盖了基类的虚函数。类上的 `final` 禁止继续派生，虚函数上的 `final` 则禁止继续覆盖该函数。',
  pitfall: '基类计价函数带 `const`，派生类也必须匹配。漏掉它会变成另一个函数，标上 `override` 就能在编译时发现错误。',
  guide: '将 `Express::cost` 的单价从 2 改成 3，保留 `f.cost(x)` 不动，观察同一个调用点怎样得到新报价。',
  hint: '让计价方法在基类中声明，在快车类里覆盖。调用时怎样保留实际对象的类型？',
  method: '定义公开的计价接口和虚析构函数。快车类覆盖计价方法，按站数乘 2 收费。调用者持有基类引用，并通过它取得结果。',
  comment: '基类引用仍指向快车对象，因此调用快车的计价函数。',
  editWhy: '站数改成 0 后，虚调用仍然选择快车规则。0 乘以单价 2，结果为 0。',
  walkthrough: ['输入站数 x 为 3，创建快车对象 e。','基类引用 f 绑定 e。调用 f.cost(3) 时，虚函数分派选择 Express 的实现。','快车每站 2 元，3 × 2 = 6，输出 6。']
});
chapter(7,'运算符重载基础',[34],'C.160 C.161',
'把两个分数相加时，通常希望保留原来的两个值，并获得一个新分数。定义一个非成员函数 `Score operator+(Score a, Score b)`，写下 `a + b` 就能让编译器找到它。',
'Score& operator+(Score a, Score b) {\n    Score r{a.value + b.value};\n    return r; // 返回了局部变量的引用\n}','Score operator+(Score a, Score b) {\n    return {a.value + b.value};\n}','',
'struct Score { int value; };\nScore operator+(Score a,Score b){\n    Score sum; sum.value=a.value+b.value; return sum;\n}',
'Score a,b; a.value=x; b.value=4;\nScore result=a+b;\nstd::cout << result.value;',
'两个 Score 对象的分数分别为 x 和 4。重载加号，输出相加后新对象的分数。','2|6;0|4;9|13',
'分别初始化两个 Score 对象|2 4|将两个成员值相加，按值返回新的 Score',
'按照通常的整数运算习惯，哪一种操作应当保留左操作数的原值？|a + b|a += b|++a|普通加法产生一个新结果。复合赋值和前置自增则表达了对左侧对象的修改。',
'operator+ 在函数内新建一个局部 Score 作为结果，应当如何返回？|按值返回|返回它的引用|返回它的地址|局部对象会在离开函数时被销毁。按值返回让调用者得到有效的结果对象。',
'给自定义类型重载加号后，可以让它的运算优先级高于乘号吗？|不能|可以|只有成员函数可以|表达式先按语言规定的语法解析。重载只决定对相应操作数调用哪个实现。',{
  reason: '返回值是新建的 `Score`，应当按值返回。若函数只返回局部变量的引用，调用者拿到它时，被引用的对象已经结束了生命周期。',
  pitfall: '重载只能给已有运算符定义适用于自定义类型的行为。加法的优先级、结合方式和操作数个数仍由语言规则决定。',
  guide: '输出 `a.value`、`b.value` 和 `result.value`，确认相加后两个输入对象是否保留了原值。',
  hint: '相加后两个原对象都应保持原样。谁负责保存这次产生的新分数？',
  method: '实现非成员加法函数，把两个操作数的 value 相加后存入新对象，按值返回。调用方取结果对象的 value 输出。',
  comment: '重载加法按值返回新对象，两个操作数保留原值。',
  editWhy: '两个操作数的分数分别为 0 和 4，新建的结果对象保存 4。',
  walkthrough: ['将输入 2 保存到 a.value，将 4 保存到 b.value。','表达式 a + b 调用非成员加法函数，局部结果对象的 value 为 2 + 4 = 6。','按值返回后，a 和 b 仍保持原值，输出 result.value 即 6。']
});
chapter(8,'命名空间、using 别名与 enum class',[],'Enum.3 SF.20',
'`namespace rail` 把售票相关声明放在同一个作用域，外部可用 `rail::Price` 指定名称。`using Price = int` 为已有类型提供别名。`enum class Mode` 把车次限定为几个有名字的选项。',
'rail::Mode m = 1;','rail::Mode m = rail::Mode::fast;','',
'namespace rail {\n    using Price=int;\n    enum class Mode { normal,fast };\n}',
'rail::Price base=x;\nrail::Mode m=x%2 ? rail::Mode::fast : rail::Mode::normal;\nstd::cout << base+(m==rail::Mode::fast ? 2 : 0);',
'基础票价为 x。奇数表示快车，加收 2 元，偶数表示普通车。用枚举表示车次并输出实付票价。','3|5;0|0;4|4',
'根据输入的奇偶性选择车次|fast|选中快车，给基础票价加 2',
'声明 using Price = int 后，Price 是独立于 int 的新类型吗？|不是|是|只有写在类内才是|Price 只是 int 的另一个名称。它能说明数值的用途，但不能阻止普通整数参与运算。',
'在声明 enum class Mode { normal, fast } 的同一命名空间内，如何写出快车这个枚举值？|Mode::fast|Mode.fast|直接赋整数 1|作用域枚举的成员由枚举名限定，使用双冒号。不能直接用整数给 Mode 赋值。',
'两个命名空间都定义了 price(int)，怎样明确调用 rail 里的版本？|写 rail::price(3)|只写 price(3)，期待优先选择 rail|写 rail.price(3)|限定名中的 rail 指明了查找作用域，调用者无需把整个命名空间引入当前作用域。',{
  reason: '票价需要参与加法，整数别名就够用。车次用于选择分支，写成 `Mode::fast` 能清楚表明当前规则，避免把其他枚举或普通整数当作车次。',
  pitfall: '类型别名与原类型是同一个类型，不能仅凭 `Price` 和 `int` 区分两个重载。作用域枚举则有独立类型，不会自动与整数互换。',
  guide: '在奇数和偶数之间切换 `x`，观察 `m` 何时为 `rail::Mode::fast`。试着将附加费从 2 改成 3。',
  hint: '先把奇偶性转换成有名字的枚举值，再根据车次分别决定附加费。',
  method: '先把 x 保存为基础票价。用取余判断车次，将结果存入作用域枚举。只有快车加收 2 元，普通车保持原价。',
  comment: '先判断车次，再决定是否收取快车附加费。',
  editWhy: '0 是偶数，选择普通车，不加收附加费，结果为 0。',
  walkthrough: ['输入 x 为 3，基础票价 base 也是 3。','3 除以 2 的余数为 1，选择 rail::Mode::fast。','快车附加费为 2，最终输出 3 + 2 = 5。']
});
chapter(9,'try、catch、throw 与异常安全',[118],'E.6 R.1',
'把扣款写在 `try` 中。余额不足时用 `throw` 抛出异常，控制转到匹配的 `catch`，沿途已构造的自动对象按逆序析构。常用 `catch (const std::exception& e)` 捕获标准异常，避免复制和丢失派生类信息。',
'balance -= 2;\nif (balance < 0) throw std::runtime_error("余额不足");','if (balance < 2) throw std::runtime_error("余额不足");\nbalance -= 2;','',
'',
'int balance=x;\n// 网页用条件分支表示校验失败，本地版实际抛出异常\nif(balance>=2) balance-=2;\nstd::cout << balance;',
'初始余额为 x，尝试支付 2 元。若余额不足则不扣款，输出最终余额。','1|1;2|0;7|5',
'用 1 元余额尝试支付 2 元，检查支付条件|余额不足|跳过扣款，保留原余额',
'在 try 中执行 throw 后，如果存在匹配的处理器，接下来由谁处理这个异常？|匹配的 catch 子句|throw 后的下一条普通语句|异常对象的构造函数|抛出异常会中止当前正常执行路径。程序寻找匹配的处理器并执行相应的栈展开。',
'扣款操作承诺强异常保证。若操作抛出异常，用户能观察到的余额应当怎样？|与调用前相同|只要没有内存泄漏就可以改变|清零|强保证要求失败后可观察的状态不变。只保证对象有效、资源无泄漏属于基本保证。',
'异常传播导致程序离开作用域，已经构造好的自动 RAII 对象会怎样？|按构造完成的逆序析构|全部泄漏|先调用复制构造函数|栈展开会清理这些已构造对象。把资源交给局部对象管理，就能在异常路径上也执行清理。',{
  reason: '基本异常保证要求失败后对象仍然有效且没有资源泄漏。强保证还要求失败后可观察的状态保持原样。本例只需先检查余额，再执行一次不会抛出异常的整数扣减，就能实现强保证。',
  pitfall: '先扣钱再抛异常，进入 `catch` 时余额已经改变。异常处理不会自动撤销已经完成的普通赋值。网页演示用条件分支验证余额变化，本地实验演示真实的异常传播。',
  guide: '依次试用 1、2、3 元，区分余额不足、恰好付清和付款后仍有余额的情况。',
  hint: '把支付失败和支付成功分开考虑。哪一个条件成立后才能修改原来的余额？',
  method: '读取余额后先判断是否至少有 2 元。检查成功才扣款，失败时保留原值，两种路径都输出最终余额。',
  comment: '扣款前检查余额，失败时保留原值。',
  editWhy: '余额恰好为 2，检查通过。扣掉 2 元后余额为 0。',
  walkthrough: ['余额为 1 元，本次需要支付 2 元。','检查 1 是否大于或等于 2，条件不成立。网页版跳过扣款，本地异常版进入处理余额不足的 catch。','两条路径都在修改余额前停止支付，所以余额不变，输出 1。']
});
chapter(10,'auto、decltype 与类型推导',[],'ES.11 F.17',
'`auto copy = x` 根据初值推导变量类型。对于普通整数，按值推导会去掉引用和顶层 `const`，复制出一个独立的整数。若希望写入原对象，可以改用 `auto& alias = x`。',
'auto copy = x;\n++copy; // x 没变','auto& alias = x;\n++alias;','',
'',
'auto copy=x;\ndecltype((x)) alias=x;\n++alias;\nstd::cout << x+copy;',
'保存 x 的副本。通过另一个引用把 x 加 1，输出新的 x 和原副本之和。','3|7;0|1;9|19',
'先复制 x，再通过 alias 将原变量加 1|4 3|把修改后的原值和不变的副本相加',
'已知 int x = 3，decltype((x)) 表示什么类型？|int&|int|int&&|带括号的 (x) 是左值表达式，所以得到 int&。若写成 decltype(x)，则直接取得声明类型 int。',
'已知 const int n = 1，执行 auto a = n 后，a 的类型是什么？|int|const int|int&|按值推导创建了一个新的整数，去掉原表达式的顶层 const。改变 a 不会影响 n。',
'已有 int x = 3。想通过 alias 修改 x，应该用什么声明开头？|auto& alias = x|auto alias = x|const auto& alias = x|可写引用绑定原对象。按值声明创建副本，只读引用则不能通过它赋值。',{
  reason: '`decltype(x)` 对未加括号的变量名取得声明类型。`decltype((x))` 根据表达式的值类别推导。普通整数变量的名字是左值，所以这里得到 `int&`。',
  pitfall: '括号会影响 `decltype` 的结果。把本例的 `decltype((x))` 改成 `decltype(x)` 后，递增的只是另一个整数，原来的 x 不再改变。',
  guide: '分别用 `decltype(x)` 和 `decltype((x))` 声明 alias。每次执行 `++alias` 后输出 x、copy 和 alias，比较三者。',
  hint: '程序需要同时看到旧值和新值。哪一个变量要单独保存旧值，哪一个名字应绑定原变量？',
  method: '保存 x 的整数副本，再声明一个指向原对象的引用。通过引用加一后，输出修改后的 x 与旧副本的和。',
  comment: 'copy 保存原值，alias 则直接绑定原对象。',
  editWhy: '副本为 0，通过引用递增后 x 变成 1。两者相加得到 1。',
  walkthrough: ['x 为 3。执行 auto copy = x 后，copy 是另一个值为 3 的整数。','decltype((x)) 得到 int&。alias 绑定 x，递增 alias 后 x 为 4，copy 仍为 3。','程序将原值的副本和修改后的整数相加，4 + 3 = 7，输出 7。']
});
chapter(11,'统一初始化 {} 与 std::initializer_list',[],'ES.23 ES.46',
'`int sum{}` 会把整数初始化为 0。若列表中有值，编译器会检查窄化转换，例如 `int n{2.5}` 无法通过编译。`std::initializer_list<int>` 让一组整数可以用范围循环遍历，元素只能读取。',
'int n{2.5}; // 窄化转换','double n{2.5};','initializer_list',
'',
'std::initializer_list<int> values{x,2,3};\nint sum{};\nfor(int n:values) sum+=n;\nstd::cout << sum;',
'把 x、2、3 放入 std::initializer_list<int>，遍历后输出三项之和。','1|6;0|5;8|13',
'累加器从 0 开始，先加入首项和 2|3|再加入最后一项 3',
'声明 int n{} 后，n 的初始值是多少？|0|不确定|1|对整数使用空花括号进行值初始化，得到零。局部的 int n 没有初始化器时则不能直接读取。',
'用 std::vector<int> v{3, 7} 构造向量，v.size() 是多少？|2|3|7|这里匹配的是初始化列表构造函数。元素本身是 3 和 7，若要三个 7 可写成 v(3, 7)。',
'编译器如何处理 int n{3.5} 这个声明？|编译失败|四舍五入成 4|截断成 3|从浮点数到整数的转换属于列表初始化禁止的窄化转换。需要转换时应明确选择舍入或截断方式。',{
  reason: '`std::vector<int> v(3, 7)` 表示三个值为 7 的元素。写成 `v{3, 7}` 会优先考虑初始化列表构造函数，得到两个元素，分别是 3 和 7。',
  pitfall: '花括号和圆括号并不总能互换。需要指定“数量和初值”时应使用与该构造函数匹配的圆括号形式。',
  guide: '给列表末尾再加一个 4，观察循环次数和总和。再把 `int sum{}` 改成 `int sum{10}`。',
  hint: '先确认初始化列表有几项。第一轮加法执行前，累加器应该是多少？',
  method: '直接用 x、2、3 构造整数初始化列表。让累加器从 0 开始，遍历列表并加入每个元素。',
  comment: 'sum 由空列表初始化为零，循环依次读取三个值。',
  editWhy: '列表的三项是 0、2、3，累加结果依次为 0、2、5。',
  walkthrough: ['x 为 1，初始化列表中依次放入 1、2、3。','sum 初始化为 0，前两轮依次累加为 1、3。','最后一轮再加 3，输出 6。']
});
chapter(12,'= default、= delete 与成员默认初始化',[],'C.48 C.81',
'把常见的初值写在数据成员声明处，例如 `int value = 2`。构造函数没有单独初始化该成员时，就会使用这个值。`= default` 请求编译器按默认规则生成实现，`= delete` 明确禁止调用。',
'Counter(const Counter&) {} // 仍可复制构造','Counter(const Counter&) = delete;','',
'struct Counter {\n    int value=2;\n    Counter()=default;\n    Counter(const Counter&)=delete;\n};',
'Counter c;\nc.value+=x;\nstd::cout << c.value;',
'创建一个可以默认构造、禁止复制构造的 Counter。计数初值为 2，增加 x 后输出计数。','4|6;0|2;2|4',
'默认构造 Counter，使用成员的默认值|2|把输入值加入计数器',
'希望编译器拒绝 Counter b = a 这样的复制构造，应如何声明复制构造函数？|Counter(const Counter&) = delete|Counter(const Counter&) = default|把复制构造函数标记为 inline|被删除的函数仍参与重载决议。调用选中它后，编译器会报告错误。',
'某个成员声明时写了初值 2，构造函数的成员初始化列表又为它指定了 5。创建对象时使用哪个值？|初始化列表里的 5|声明处的 2|两者相加得到 7|当构造函数显式初始化这个成员时，声明处的默认值就不会生效。',
'怎样显式请求编译器按默认规则实现无参构造函数？|Counter() = default|Counter() = delete|Counter() final|= default 请求默认实现。如果成员本身无法按此方式初始化，该构造函数仍可能被定义为删除。',{
  reason: '声明了复制构造函数后，即使它被标记为删除，编译器也不会再自动声明无参构造函数。因此示例明确写出 `Counter() = default`，这样仍能创建一个新的计数器。',
  pitfall: '删除复制构造函数只禁止复制构造。若设计上还要禁止两个已有对象之间的复制赋值，需要单独处理复制赋值运算符。',
  guide: '把成员默认值改为 5，观察相同输入下的输出。再试着加入 `Counter other = c`，阅读与被删除函数有关的诊断。',
  hint: '区分数据成员的默认初值和由输入增加的量，先单独测试 x 为 0 的情况。',
  method: '在成员声明处设置默认值 2，保留默认构造并禁止复制构造。创建对象后直接加上 x，输出更新后的成员。',
  comment: '默认构造时采用成员声明中的初值。',
  editWhy: '成员默认值是 2。输入 0 没有改变计数，因此仍输出 2。',
  walkthrough: ['默认构造计数器 c，成员声明给出的初始值为 2。','输入为 4，执行 c.value += 4。','成员的值由 2 变为 6，输出 6。整个过程没有复制 Counter 对象。']
});
chapter(13,'右值引用、移动构造与移动赋值',[60,61,121,122],'C.64 ES.56',
'`Box&&` 是右值引用。`std::move(a)` 让可移动对象 a 以将亡值的形式参与重载选择。用它初始化新对象 b 时调用移动构造，给已有对象 c 赋值时调用移动赋值。资源是否转移由被调用的函数决定。',
'Box b = a; // 这个类没有可用的复制构造函数','Box b = std::move(a);','utility',
'struct Box {\n    int n;\n    explicit Box(int v):n(v){}\n    Box(Box&& b) noexcept:n(std::exchange(b.n,0)) {}\n    Box& operator=(Box&& b) noexcept {\n        if(this!=&b) n=std::exchange(b.n,0);\n        return *this;\n    }\n};',
'Box a(x); Box b(std::move(a));\nBox c(9); c=std::move(b);\nstd::cout << c.n*10+b.n;',
'Box 转移数值后将来源清零。用 x 构造 a，从 a 移动构造 b，再将 b 移动赋值给初值为 9 的 c，输出 10 × c.n + b.n。','4|40;0|0;9|90',
'从 a 移动构造新对象 b|b.n = 4|移动赋值使 c.n 取到 4、b.n 归零，再按题意组合数值',
'只计算 std::move(a) 这个表达式而不用它初始化或赋值，表达式本身做了什么？|改变参与重载选择的值类别|立即释放 a 的资源|为新对象分配内存|std::move 产生一个指向原对象的将亡值表达式。接收方决定是否以及怎样转移资源。',
'按示例的 Box 定义，c 已存在时执行 c = std::move(b)，调用哪个操作？|移动赋值|移动构造|直接析构 c|赋值的目标对象已经存在，调用的是 operator=(Box&&)。只有创建新目标时才涉及构造。',
'像示例那样，所有类型移动后都会把源对象的数值归零吗？|不一定，取决于类型约定|一定归零|源对象一定被销毁|这里的 0 来自代码显式执行的 std::exchange。移动表达式本身没有规定源对象必须变成什么值。',{
  reason: '本例用 `std::exchange(b.n, 0)` 读出旧值并把来源改成 0。移动赋值还要处理目标原来持有的状态。若管理的是文件或内存，应先妥善处理旧资源。',
  pitfall: '不能把本例的归零规则推广到所有对象。许多标准库对象移动后仍然有效，但具体值未指定。除非类型有明确承诺，不要假定它一定为空。',
  guide: '在移动构造和移动赋值后分别打印 `a.n`、`b.n`、`c.n`。把 c 的初值从 9 改成 5，观察最终结果是否变化。',
  hint: '画出 a、b、c 三列。每次转移后，来源列要写什么？目标列的旧值还会保留吗？',
  method: '让构造和赋值都使用 exchange 取走原数值并归零。先从 a 构造 b，再把 b 赋给 c。最终按题意计算 10 倍的 c.n 加 b.n。',
  comment: '创建 b 时调用移动构造，给已有的 c 赋值时调用移动赋值。',
  editWhy: '数值 0 经过两次转移后覆盖了 c 原来的 9。b 和 c 最后都是 0，组合结果为 0。',
  walkthrough: ['用 4 创建 a。从 a 移动构造 b 后，a.n 归零，b.n 为 4。','创建初值为 9 的 c。移动赋值把 b.n 的旧值 4 写入 c.n，同时将 b.n 置为 0。','按题意计算 10 × 4 + 0，输出 40。']
});
chapter(14,'unique_ptr、shared_ptr 与 weak_ptr',[40,41,119,62,42,63,56,123,124,125],'R.21 R.24',
'先判断谁负责释放资源。`std::unique_ptr` 表达独占所有权，转交时要移动它。需要多个所有者时可改由 `std::shared_ptr` 管理。`std::weak_ptr` 只记录观察关系，不增加强引用计数。',
'auto hold = watch.lock();\nstd::cout << *hold; // 可能为空','if (auto hold = watch.lock()) {\n    std::cout << *hold;\n}','memory utility',
'',
'auto p=std::make_unique<int>(x);\nstd::shared_ptr<int> owner(std::move(p));\nstd::weak_ptr<int> watch=owner;\nif(!x) owner.reset();\nauto hold=watch.lock();\nstd::cout << (hold ? *hold : -1);',
'先独占一个值为 x 的整数，再把所有权转交给 shared_ptr，并建立 weak_ptr。若 x 为 0，先释放所有者。尝试获取强引用，成功输出对象的值，失败输出 −1。','3|3;0|-1;8|8',
'把所有权从 p 转给 owner，再建立观察者|强引用 1 份|输入非零，owner 仍然持有对象，lock 成功后读取整数',
'从已有的 shared_ptr 创建一个 weak_ptr，会怎样改变强引用计数？|保持不变|增加 1|减少 1|弱引用只观察对象。使用 lock 成功获得一个新的 shared_ptr 后，才会多出一份强引用。',
'对象已经销毁时，调用 weak_ptr 的 lock() 会得到什么？|空的 shared_ptr|指向原对象的引用|一个整数 0|lock 返回的类型始终是 shared_ptr。先检查这个返回值，再决定是否可以解引用。',
'希望把 unique_ptr 的独占所有权交给另一个智能指针，应该怎样做？|使用移动构造或移动赋值|复制 unique_ptr|取出裸地址，再交给另一个独立的所有者|移动把管理责任转给目标，原 unique_ptr 变空。让两个独立的所有者管理同一裸地址可能重复释放资源。',{
  reason: '使用观察者时，先调用一次 `watch.lock()`。若对象仍存在，返回的 `shared_ptr` 会在本次使用期间保持对象存活。若最后一份强引用已经释放，结果就是空指针。',
  pitfall: '只检查 `expired()` 再单独调用 `lock()` 并不能保证成功，两步之间其他线程可能释放最后一份强引用。应保留并检查 `lock()` 的返回值。',
  guide: '把 x 从 3 改成 0，记录执行 `owner.reset()` 前后的强引用数，再判断 `hold` 是否有效。',
  hint: '画出 owner 与 watch 对对象的关系。owner 被清空后还有谁能保持对象存活？',
  method: '先创建独占指针，再移动给共享所有者并创建观察者。x 为 0 时先释放所有者。通过 lock 尝试取得临时强引用，成功才解引用。',
  comment: '弱引用不维持对象存活，需要先检查 lock 的结果。',
  editWhy: '输入为 0，owner.reset() 释放最后一份强引用。lock 返回空指针，所以输出 −1。',
  walkthrough: ['p 独占值为 3 的整数。把它移动给 owner 后，p 变空，owner 是唯一的强引用。','watch 不增加强引用。x 为 3，未触发 reset，owner 仍然持有对象。','lock 成功，hold 成为第二个强引用。通过 hold 读出整数，输出 3。']
});
chapter(15,'Lambda 捕获、mutable 与泛型 Lambda',[59,37,38],'F.52 F.53',
'Lambda 可以把操作和它使用的数据一起保存到闭包对象里。`[x]` 按值捕获一份副本，`[&x]` 引用外部变量。参数使用 `auto` 时，编译器会为不同的参数类型生成相应的调用运算符。',
'auto add = [x] { return ++x; };','auto add = [x]() mutable { return ++x; };','',
'',
'auto add=[x](auto n) mutable { return x+=n; };\nadd(2);\nstd::cout << add(3);',
'定义一个按值捕获 x 的可修改 Lambda。对同一闭包依次传入 2 和 3，每次都将参数加到保存的值上，输出第二次的返回值。','1|6;0|5;9|14',
'第一次调用给闭包中的副本加 2|3|第二次沿用上一次的结果，继续加 3',
'表达式 [](auto n) { return n + n; } 定义了什么？|泛型 Lambda|只接受 int 的普通函数|不接收参数的 Lambda|使用 auto 形参后，闭包的调用运算符将按参数类型实例化。传 int 和 double 可以使用同一份定义。',
'已知 int x = 4，执行 [x]() mutable { ++x; }() 时，递增的是哪个值？|闭包里捕获的副本|外部变量 x|编译器禁止这次写入|[x] 保存副本，mutable 允许修改该副本。调用结束后，外部 x 仍是 4。',
'函数返回了用 [&x] 捕获局部整数 x 的闭包。函数返回后还能安全地通过这个引用读取 x 吗？|不能|总是可以|只要 x 是 int 就可以|函数返回时自动局部变量已销毁。对闭包中悬空的引用进行读取会导致未定义行为。',{
  reason: '`mutable` 允许修改按值捕获的副本。只要连续使用同一个闭包对象，前一次调用写入的值就会保留到下一次调用。',
  pitfall: '捕获引用不会延长局部变量的生命周期。若把闭包返回给外部或传给异步任务，执行时原变量可能已经不存在。',
  guide: '在两次调用后分别打印外面的 x。把 `[x]` 改为 `[&x]`，再看哪一份数据发生了改变。',
  hint: '两次加法需要共享哪一份状态？分别新建两个闭包能保留第一次调用的结果吗？',
  method: '按值捕获初始值并允许修改副本。连续两次调用同一个闭包，先加 2 再加 3，只输出第二次返回的值。',
  comment: '两次调用使用同一个闭包内部的副本，不会写回外部变量。',
  editWhy: '闭包中的副本从 0 开始，第一次调用后为 2，第二次再加 3，结果为 5。',
  walkthrough: ['闭包创建时复制 x，内部初值为 1。','第一次传入 2，内部副本变为 3，外部 x 仍为 1。','第二次沿用副本中的 3，再加 3 后返回 6，输出 6。']
});
chapter(16,'std::function 与可调用对象',[],'F.50 T.40',
'`std::function<int(int)>` 表示一个可调用对象，接受一个整数并返回整数。具体实现可以是普通函数，也可以是不同类型的 Lambda。调用者只需知道参数和返回值。',
'std::function<int(int)> f;\nf(x); // 目标为空','std::function<int(int)> f;\nif (f) f(x);','functional',
'',
'std::function<int(int)> f;\nif(x%2) f=[](int n){ return n*2; };\nstd::cout << (f ? f(x) : x);',
'奇数时将一个翻倍回调存入 std::function，偶数时保持为空。有回调则输出调用结果，否则输出 x。','3|6;2|2;0|0',
'输入是奇数，给 f 绑定翻倍操作|已绑定|检查 f 成功，调用回调将输入翻倍',
'std::function<int(int)> 中的 int(int) 表示怎样的调用接口？|接收一个 int，返回一个 int|接收两个 int|接收一个 int，不返回值|括号外的 int 是返回类型，括号内的 int 是参数类型。',
'直接调用一个没有绑定目标的 std::function，按 C++ 标准会怎样？|抛出 std::bad_function_call|返回零|静默跳过此次调用|空包装器没有可以调用的目标。可以在调用前先判断它在布尔上下文中是否为真。',
'能否先后给同一个 std::function<int(int)> 赋两个签名兼容、可复制但类型不同的 Lambda？|可以|不可以|只有闭包类型也相同时才行|包装器对调用者保留统一的调用接口。更换目标时，新的闭包类型不必与旧的闭包类型相同。',{
  reason: '让不同实现共用一个接口的做法称为类型擦除。程序可以运行到某个分支时再决定使用哪个回调。`std::function` 保存的目标必须能够复制。',
  pitfall: '默认构造的 `std::function` 没有绑定目标。直接调用空对象会抛出 `std::bad_function_call`。先用 `if (f)` 检查是否有目标，再决定如何处理空状态。',
  guide: '分别输入奇数与偶数，观察哪次执行了回调。尝试把回调从翻倍改成加一，检查未绑定时的结果。',
  hint: '让函数包装器先保持空状态，在哪个分支里为它指定目标？调用前要检查什么？',
  method: '先声明空的函数包装器。遇到奇数时给它赋一个翻倍的 Lambda，输出前检查包装器是否非空，空时直接使用输入值。',
  comment: '先判断函数包装器是否非空，再决定是否调用。',
  editWhy: '2 是偶数，f 始终为空，调用分支不会执行，直接输出 2。',
  walkthrough: ['x 为 3，刚创建的 f 没有可调用目标。','3 是奇数，给 f 赋一个把整数翻倍的 Lambda。','检查 f 成功，调用 f(3) 得到 6，输出 6。']
});
chapter(17,'结构化绑定 auto [a, b]',[46,64],'F.21 ES.11',
'结构化绑定让你直接给数组、元组或可分解的类成员命名。对整数数对 p，`auto [a, b] = p` 先复制数对，`auto& [a, b] = p` 则直接绑定原数对。若只需读取又不想复制，可以使用 `const auto&`。',
'auto [a, b] = p;\na += b; // p 保持原样','auto& [a, b] = p;\na += b;','utility',
'',
'std::pair<int,int> p{x,2};\nauto& [a,b]=p;\na+=b;\nstd::cout << p.first;',
'创建数对 (x, 2)。用结构化绑定将第二项加到第一项，输出原数对中更新后的第一项。','5|7;0|2;9|11',
'用引用把 a 和 b 分别绑定到数对的两个成员|5 2|把 b 加到 a，更新原数对的第一项',
'已有 std::pair<int,int> p。执行 auto [a,b] = p 后，a 和 b 对应哪个对象的成员？|p 的副本|指向 p 的裸指针|一个函数对象|编译器先从 p 创建一份数对副本，再让两个名字对应副本的成员。修改 a 不影响 p.first。',
'想读取已有数对 p 的成员，既避免复制，又不能通过绑定修改原数据，应该用哪一种？|const auto& [a,b] = p|auto [a,b] = p|auto& [a,b] = p|const auto& 绑定原对象且只允许读取。普通 auto 会复制，auto& 则允许修改非 const 的原对象。',
'按 C++17 的规则，能给一个普通 pair 同时绑定三个名字吗？|不能|可以|可以，第三个名字自动绑定到 0|普通 pair 只包含两个可分解的元素，结构化绑定中的名字数量必须匹配。',{
  reason: '引用绑定后，`a` 对应 `p.first`，`b` 对应 `p.second`。写成 `a += b` 就能把第二项加到原数对的第一项里。',
  pitfall: '绑定按元素的既定顺序进行。调整名字的拼写不会交换两个成员的位置。还要确保绑定的原对象在使用期间仍然存在。',
  guide: '删去 `auto&` 里的 `&`，分别打印 a 和 `p.first`。两个值从哪一行开始不同？',
  hint: '结尾读取的是 p.first。若只改变一个局部副本，能在 p.first 中观察到结果吗？',
  method: '先用 x 和 2 构造整数数对。通过引用形式的结构化绑定修改第一项，再从原数对中读出它。',
  comment: 'a 和 b 通过引用关联原数对的两个成员。',
  editWhy: '数对初始为 (0, 2)，a 加上 b 后，原数对的第一项也变成 2。',
  walkthrough: ['输入为 5，初始数对 p 是 (5, 2)。','a 和 b 通过引用分别对应 p.first 和 p.second。执行 a += b 后，第一项从 5 变为 7。','直接从原数对读取 p.first，输出 7。']
});
chapter(18,'optional、variant、any 与 string_view',[],'SL.str.2 ES.65',
'先看数据有哪些可能。`std::optional<int>` 可以有一个整数，也可以没有值。`std::variant<int, bool>` 在预先列出的候选类型中选择当前状态。`std::any` 可装入不同的可复制类型。`std::string_view` 则只借用一段字符。',
'std::string_view s = std::string("OK");','std::string_view s = "OK";','optional variant any string_view',
'',
'std::optional<int> ticket;\nif(x) ticket=x;\nstd::variant<int,bool> v=ticket.value_or(-1);\nstd::any box=*std::get_if<int>(&v);\nstd::string_view label="OK";\nauto ptr=std::any_cast<int>(&box);\nstd::cout << (ptr && *ptr>=0 ? *ptr+int(label.size()) : -1);',
'x 为 0 表示没有票号，输出 −1。其他情况下 x 为有效票号，输出票号与标签 OK 的字符数之和。','4|6;0|-1;1|3',
'x 非零，保留整数票号并从包装对象中读回|4|把票号与标签 OK 的长度相加',
'查询可能得到一个整数，也可能没有结果。哪种返回类型直接表达这两种情况？|std::optional<int>|std::string_view|int&|optional 允许不含值，也允许保存 0。调用者可用 has_value() 检查，或用 value_or 提供缺省值。',
'临时 std::string 被销毁后，仍指向它那段字符的 string_view 处于什么状态？|悬空，不能继续读取|拥有一份字符副本|已自动延长字符串寿命|视图只借用字符。它可以仍是一个对象，但原字符存储已经失效，不能继续通过它访问。',
'程序只允许结果为整数或布尔值，希望类型本身列出这两个候选并能检查当前分支，应选什么？|std::variant<int, bool>|std::any|void*|variant 在声明时列出允许保存的类型。用 get_if 可以检查当前分支，而 any 并不限定为这两种类型。',{
  reason: '对 variant 使用 `std::get_if<int>`，对 any 使用指针形式的 `std::any_cast<int>`。若当前类型不匹配，两者都返回空指针。本例把几种接口放在一起演示，实际查询只有“有票”和“无票”时，用 optional 就足够。',
  pitfall: '`std::string_view` 不复制字符。用临时 `std::string` 初始化视图后，临时字符串会在该语句末尾销毁，视图随即悬空。字符串字面量则在整个程序运行期间都有效。',
  guide: '把标签 `"OK"` 改成 `"READY"`，先试 x 为 4，再试 x 为 0。判断哪一次输出受标签长度影响。',
  hint: '先考虑缺少票号时该返回什么，再决定是否需要加上标签长度。',
  method: '用 optional 表示有无票号。把票号或缺失标记放入 variant 的整数分支，再从 any 取得整数指针。只有票号有效时才加上标签长度。',
  comment: '用 optional 表示缺失，只有有效票号才加上标签长度。',
  editWhy: '输入 0 表示没有票号。value_or 提供 −1，跳过标签长度的加法，输出 −1。',
  walkthrough: ['x 为 4，ticket 有值。value_or 取到 4，variant 当前保存整数分支。','把这个整数放入 any，用 any_cast<int> 取得指向 4 的有效指针。','4 为非负数，标签 OK 的长度为 2，最终输出 4 + 2 = 6。']
});
chapter(19,'函数模板、类模板与模板参数推导',[36,67],'T.1 T.41',
'把会变化的类型写成模板参数 `T`。函数模板 `sum(T a, T b)` 可以根据实参推导类型。类模板 `Box<T>` 用同一个 T 定义成员和构造参数。C++17 起，`Box b(x)` 可以根据构造参数推导出类模板实参。',
'sum(1, 2.5); // 同一个 T 得到两个推导结果','sum<double>(1, 2.5);','',
'template<class T> struct Box { T v; explicit Box(T n):v(n){} };\ntemplate<class T> T sum(T a,T b){ return a+b; }',
'Box b(x);\nstd::cout << sum(b.v,b.v);',
'用类模板 Box 保存 x。借助两个参数类型相同的函数模板 sum，输出两个成员值 x 的和。','4|8;0|0;7|14',
'根据整数实参推导出 b 的具体类型|Box<int>|两个成员实参均为整数，调用求和模板',
'类模板 Box<T> 提供构造函数 Box(T n)。写下 Box b(3) 时，T 被推导成什么类型？|int|double|void|整数字面量 3 的类型为 int。根据构造函数的形参，类模板实参被推导为 int。',
'只有函数模板 T sum(T, T) 时，调用 sum(1, 2.5) 会发生什么？|同一 T 的两次推导冲突|自动把 T 定为 double|自动把 T 定为 int|第一个实参推导出 int，第二个推导出 double。编译器不会在这个推导过程中替你选择两者的公共类型。',
'希望显式指定 T 为 double，哪种调用方式正确？|sum<double>(1, 2)|sum.double(1, 2)|sum[double](1, 2)|模板实参写在函数名后的尖括号里。T 确定后，两个整数实参可以转换为 double。',{
  reason: '当 x 是整数时，编译器据此得到 `Box<int>`。两次使用 `b.v` 作为求和函数的实参，又在两个参数位置推导出相同的 `int`。这两次推导是独立的。',
  pitfall: '调用 `sum(1, 2.5)` 时，同一 T 会分别被推导成 int 和 double，发生冲突。若希望两项都用浮点数相加，可以显式指定 `sum<double>`。',
  guide: '改为调用 `sum(b.v, 2.5)`，先观察编译器报告的两个候选类型。再显式指定 `sum<double>` 后运行。',
  hint: '分别检查类模板构造参数和求和函数的两个实参类型。它们能否各自推导出一致的 T？',
  method: '用 x 调用类模板的构造函数，让编译器推导成员类型。把同一个成员传给求和函数的两个参数，返回相加后的值。',
  comment: '由 x 推导 Box 的类型，再由两个同类型成员推导求和函数。',
  editWhy: '0 的类型仍然是 int，数值变化不影响类型推导。两个 0 相加得到 0。',
  walkthrough: ['输入 4 的类型为 int，调用构造函数时推导出 Box<int>。','b.v 中存着 4，两次传入同一个值，sum 的参数都推导为 int。','计算 4 + 4，输出 8。']
});
chapter(20,'可变参数模板与完美转发 T&&、std::forward',[],'F.19 T.100',
'`class... T` 声明类型参数包，`T&&... args` 接收对应的实参。这里 T 由调用推导，因此每个 `T&&` 都是转发引用，可以绑定左值或右值。`std::forward<T>(args)...` 会逐项展开，保留各实参原来的左值或右值属性。',
'return pick(args...); // 具名形参是左值','return pick(std::forward<T>(args)...);','utility',
'int pick(int& n){return n;}\nint pick(int&& n){return n+1;}\ntemplate<class... T> int pass(T&&... args){\n    return pick(std::forward<T>(args)...);\n}',
'int a=pass(x);\nstd::cout << a+pass(x+0);',
'用转发函数分别传递 x 与 x + 0。左值版本返回原值，右值版本返回原值加 1，输出两次调用结果之和。','2|5;0|1;9|19',
'转发变量 x，调用左值引用重载|2|转发临时值 x + 0，右值重载加 1，再将两次结果相加',
'转发引用形参 T&& arg 在函数体内有了名字。哪种写法能把原实参的左值或右值属性传下去？|std::forward<T>(arg)|无条件使用 std::move(arg)|直接按值复制 arg|T 保留了推导得到的引用信息。forward 会按它进行转换，左值保持左值，右值按右值传递。',
'想对参数包里的每个 args 分别调用 std::forward<T>，应当如何展开？|在 std::forward<T>(args) 后写 ...|在调用之后加分号|把调用放进方括号|省略号会把前面的模式按包中的每个元素展开，得到一组独立的转发参数。',
'对于 template<class T> void pass(T&&)，传入一个 int 类型的左值时，T 被推导为何种类型？|int&|int&&|void|转发引用接收左值时，T 被推导为左值引用。经过引用折叠，形参类型也是 int&。',{
  reason: '`x` 是已有变量，`x + 0` 是计算得到的临时值。两者的数值相同，却会选择 `pick(int&)` 和 `pick(int&&)` 两个不同的重载。这里的 pick 只有单参数版本，所以示例每次只转发一个参数。',
  pitfall: '函数内部直接写出参数名时，它是左值表达式。漏掉 forward 会把原来的右值也当成左值传下去。无条件使用 move 又会把调用者的左值也转成将亡值。',
  guide: '把 `std::forward<T>(args)...` 换成 `args...`。比较两次 `pick` 调用，哪一次选中的重载发生变化？',
  hint: '转发函数中的参数即使声明为右值引用，直接写出名字时是什么值类别？',
  method: '定义一个接收左值引用的重载，原样返回参数。右值引用重载返回参数加 1。用转发引用接收两次调用的输入，在调用 pick 时按原类型转发，最后把两个返回值相加。',
  comment: '具名变量按左值转发，计算得到的临时值按右值转发。',
  editWhy: '变量 x 选中左值重载，返回 0。表达式 x + 0 选中右值重载，返回 1，合计为 1。',
  walkthrough: ['x 为 2，pass(x) 的参数是左值。转发后选中 pick(int&)，返回 2。','x + 0 的计算结果也是 2，但它是右值。转发后选中 pick(int&&)，返回 3。','两次结果相加，输出 5。']
});
chapter(21,'折叠表达式与 if constexpr',[],'T.100 T.101',
'把多个参数按同一个运算符合并时，可以用折叠表达式。`(0 + ... + a)` 从初值 0 开始，依次与参数包中的各项相加。`sizeof...(a)` 得到参数个数，在编译时就能确定。',
'return (... + a); // 空参数包没有加法初值','return (0 + ... + a);','',
'template<class... T> int total(T... a){\n    if constexpr(sizeof...(a)==0) return 0;\n    else return (0 + ... + a);\n}',
'int base=total();\nstd::cout << base+total(x,2,3);',
'写一个函数模板 total。无参数时返回 0，有参数时返回各项之和。输出 total() 与 total(x, 2, 3) 的结果之和。','4|9;0|5;9|14',
'空包贡献 0，另一次调用先把 x 和 2 相加|6|折叠到最后一项，再加 3',
'在函数模板中，sizeof...(a) 返回什么？|参数包中元素的个数|所有元素占用的总字节数|首个参数的值|包的长度由本次调用的参数列表决定，与各个参数的运行时数值无关。',
'参数包 a 为空时，折叠表达式 (0 + ... + a) 的结果是什么？|0|1|没有定义|这是带初值的二元折叠。空包中没有额外项可合并，因此只剩初值 0。',
'if constexpr 的条件能否直接采用运行时才从键盘读到的整数值？|不能|总能|只有正整数可以|条件必须能作为常量表达式求值。需要根据实际输入选择分支时，用普通 if。',{
  reason: '`if constexpr` 根据编译期条件选择分支。本例让空参数包单独返回 0，非空时再折叠。其实带初值的加法折叠本身也能处理空包，这里的分支用于展示两种写法。',
  pitfall: '对空参数包直接写 `(... + a)` 没有可用于求和的初始项。也不能把运行时读入的 x 当作 `if constexpr` 的判断条件。',
  guide: '把最后一次调用改为 `total(x)` 或 `total()`，观察参数个数变化如何影响输出。再尝试只保留带初值的折叠表达式。',
  hint: '模板参数包的长度何时确定？在尚未加入任何数之前，总和应是多少？',
  method: '用编译期分支处理空参数包。其余情况从 0 开始做加法折叠，最后把两次函数调用的返回值相加。',
  comment: '空参数包贡献零，其他参数从初值零开始相加。',
  editWhy: '第一次无实参，返回 0。第二次折叠 0、2、3，得到 5，因此两次结果之和是 5。',
  walkthrough: ['第一次调用 total() 时参数包为空，编译期分支返回 0。','第二次调用的实参是 4、2、3。从初值 0 开始，先加 4 再加 2，得到 6。','再加 3 得到 9，与第一次的 0 相加，输出 9。']
});
chapter(22,'type_traits 常用工具',[],'T.41 T.42',
'`<type_traits>` 提供编译期的类型查询和变换。`std::is_same_v<A, B>` 判断两个类型是否相同，`std::is_integral_v<T>` 判断 T 是否为整数类型。常见后缀 `_v` 表示值，`_t` 表示变换得到的类型。',
'std::is_integral_v<int&> // 引用本身不是整数','using T = std::remove_reference_t<int&>;\nstatic_assert(std::is_integral_v<T>);','type_traits',
'',
'const int& ref=x;\nusing T=std::remove_cv_t<std::remove_reference_t<decltype(ref)>>;\nstatic_assert(std::is_same_v<T,int>);\nstd::cout << x+std::is_integral_v<T>;',
'让 const int& 引用 x。依次去掉引用和顶层 const，再判断剩余类型是否为整数。将判断结果作为 1 或 0 加到 x 上，输出总和。','4|5;0|1;9|10',
'先去掉引用，再去掉顶层 const|int|整数类型判断为真，参与加法时转成 1',
'表达式 std::is_same_v<int, const int> 的值是什么？|false|true|编译错误|is_same 比较完整类型。const 限定是类型的一部分，int 和 const int 并不相同。',
'在标准库类型特征中，哪个后缀常表示一个类型别名？|_t|_v|_ptr|例如 remove_reference_t<T> 表示移除引用后得到的类型，而 is_same_v<A,B> 表示一个布尔值。',
'对 const int& 只应用 std::remove_reference_t，所得类型是什么？|const int|int|int&|去掉引用后，被引用整数上的 const 仍然保留。还需要 remove_cv_t 才能得到 int。',{
  reason: '对 `const int&`，先用 `std::remove_reference_t` 得到 `const int`，再用 `std::remove_cv_t` 去掉顶层限定，得到 `int`。C++20 起也可用 `std::remove_cvref_t` 合并这两步。',
  pitfall: '`int&` 自身是引用类型。直接检查 `std::is_integral_v<int&>` 会得到假。先明确要判断的是表达式的实际类型，还是去掉引用后的底层类型。',
  guide: '保留 `static_assert`，把两次类型变换的顺序调换。观察编译器指出哪一个类型判断不再成立。',
  hint: '把类型变换分成两步。先去掉引用后，剩下的类型上还有哪个限定符？',
  method: '从引用变量的声明取出类型，按顺序去掉引用和顶层限定。在编译期验证结果是 int，再把是否为整数的布尔值加到 x 上。',
  comment: '先移除引用，再移除顶层 const，判断底层整数类型。',
  editWhy: '输入值改为 0 不会改变类型。整数类型判断仍为真，0 加 1 得到 1。',
  walkthrough: ['ref 的声明类型为 const int&。去掉引用得到 const int，去掉顶层限定得到 int。','类型相等断言通过。整数类型判断为真，参与加法时转换为整数 1。','原输入 x 为 4，4 + 1 = 5，输出 5。']
});
chapter(23,'C++20 concepts 与 requires',[],'T.10 T.11',
'`concept` 给一组类型要求命名。模板声明中的 `requires AddInt<T>` 决定这个候选能否用于调用。概念定义里的 `requires(T n) { ... }` 则检查某个表达式是否有效，并可要求它具有指定的结果类型。',
'template<class T>\nT twice(T x); // 没有约束','template<class T> requires AddInt<T>\nT twice(T x);','concepts',
`template<class T>
concept AddInt=std::integral<T> && requires(T n){ {n+n} -> std::same_as<T>; };
template<class T> requires AddInt<T>
T twice(T n){return n+n;}
int twice(double){return 0;} // 浮点走另一个重载`,
`std::cout << twice(x)+twice(1.5);`,
'为 twice 提供一个只接受满足 AddInt 约束的模板和一个 double 重载。前者返回参数的两倍，后者返回 0，输出 twice(x) 与 twice(1.5) 的和。','4|8;0|0;7|14',
'检查 x 的整数类型与加法结果类型|满足 AddInt|整数项翻倍，浮点重载返回 0',
'调用一个受概念约束的函数模板时，编译器在哪个阶段检查类型约束？|编译期|程序运行结束时|对象析构时|编译器选择候选函数时就要检查模板实参是否满足约束。运行时无需重复判断这个条件。',
'在 requires(T n) { n + n; } 中，主要检查的是哪件事？|类型 T 的对象能否执行这个加法表达式|加法运行得够不够快|系统是否有足够的可用内存|requires 表达式检查相应代码在给定类型下是否成立，不会执行加法来测量时间。',
'当某个 double 变量的值为 3.0 时，std::integral<double> 的值是什么？|false|true|由具体数值决定|integral 判断类型是否属于整数类型，与这个浮点值恰好没有小数部分无关。',{
  reason: '这里要求 T 是整数类型，并且 `n + n` 的类型仍是 T。传入 int 时选中受约束的模板，传入 double 时条件不满足，程序选择另一个普通重载。',
  pitfall: '即使值看起来是整数，`2.0` 仍是 double。反过来，某些较窄的整数类型在加法时会提升为 int，未必满足“结果类型仍为 T”的要求。',
  guide: '把 `twice(1.5)` 改成 `twice(2)`，比较哪一个重载被调用。再试 `twice(2.0)`，检查类型与数值的区别。',
  hint: '让两个函数同名，先列出整数模板的约束，再考虑约束不满足时还剩哪个候选。',
  method: '定义整数概念并要求加法返回原类型。受约束的函数模板负责整数翻倍，另设 double 重载返回 0，最后合并两个调用的结果。',
  comment: '约束根据类型选择函数，与输入的具体数值无关。',
  editWhy: '0 是整数，选中整数模板并翻倍为 0。浮点重载也返回 0，最后输出 0。',
  walkthrough: ['输入 4 的类型为 int，其加法结果也为 int，因此满足 AddInt。','twice(4) 使用受约束的模板，得到 8。实参 1.5 属于 double，模板约束不满足，改用普通重载，得到 0。','两次调用的结果相加，输出 8。']
});
chapter(24,'C++20 ranges 与 views',[],'ES.71 SL.1',
'范围表示一段可以遍历的数据。`std::views::filter` 根据条件决定是否保留每个元素，`std::views::transform` 再根据给定规则计算新值。两步可以用竖线连接成一条范围管道。',
'auto v = values; // 数组退化为指针，未筛选','auto v = values | std::views::filter(\n    [](int n) { return n % 2 == 0; });','ranges',
``,
`int values[]={x,x+1};
auto selected=values | std::views::filter([](int n){return n%2==0;})
                     | std::views::transform([](int n){return n*2;});
int sum=0;
for(int v:selected) sum+=v;
std::cout << sum;`,
'对 x 和 x + 1 先筛选偶数，再将保留的数乘以 2，输出变换后的总和。','3|8;0|0;6|12',
'从两个相邻的整数中筛出偶数|4|把保留的元素乘以 2 后计入总和',
'希望在范围管道里只保留满足条件的元素，应当使用哪个适配器？|std::views::filter|std::views::transform|std::views::reverse|filter 对每项检查条件，只有判断为真的元素会进入下一步。transform 负责变换通过的数据。',
'范围视图一定拥有一份独立的源数据吗？|不一定|一定拥有|一定会先复制全部输入|有些视图借用已有数据。使用这类视图时，要保证它所引用的存储一直有效。',
'对序列 1、2 先筛选偶数，再将剩余的数翻倍，最终求和得到多少？|4|6|2|1 被筛去，2 保留下来并变为 4。如果先翻倍再筛偶数，就会得到 2 和 4，和为 6。',{
  reason: '创建视图时只描述要做的处理。真正遍历时才按需筛选并变换元素，因此通常不必为中间结果另外创建两个容器。这里的视图借用了已有数组。',
  pitfall: '引用底层数组的视图不能在该数组销毁后继续用于读取。还要留意先后顺序，若先将整数翻倍再筛偶数，两个数都会满足条件。',
  guide: '将判断偶数改为判断奇数，比较本次保留的元素。再试着交换两个适配器的顺序，分析结果为什么改变。',
  hint: '先在纸上划去两个整数中的奇数，再对保留的项做变换。交换顺序还成立吗？',
  method: '用 x 和 x + 1 构造一个数组。先筛出偶数，再把通过筛选的数翻倍。遍历视图并累加返回的值。',
  comment: '先从数组筛出偶数，在遍历时将其翻倍。',
  editWhy: '数组是 0 和 1，筛选后只剩 0。把 0 翻倍仍为 0。',
  walkthrough: ['x 为 3，数组中依次是 3 和 4。创建视图时还没有开始求和。','遍历期间，3 不符合偶数条件，被略过。4 通过筛选，再经过变换得到 8。','累加器只加上这一个结果，输出 8。']
});
chapter(25,'C++20 三路比较 <=>',[],'C.160 C.86',
'C++20 的 `<=>` 在一次比较中返回顺序关系。对这里的整数成员，结果可以小于、等于或大于 0。把比较结果保存在 `auto order` 中，然后分别检查 `order < 0` 和 `order > 0`。',
'int r = Seat{x} <=> Seat{5};','auto r = Seat{x} <=> Seat{5};','compare',
`struct Seat { int value; auto operator<=>(const Seat&) const=default; };`,
`auto order=Seat{x}<=>Seat{5};
std::cout << (order<0 ? -1 : order>0 ? 1 : 0);`,
'用 Seat 封装整数编号 x，通过三路比较与编号 5 比较。小于时输出 −1，相等时输出 0，大于时输出 1。','3|-1;5|0;9|1',
'按整数成员比较编号 3 和 5|less|比较结果小于 0，选中较小的分支',
'已知 auto r = Seat{3} <=> Seat{5}，要判断左侧是否更小，可以把 r 与什么比较？|0|类型名|字符串 "less"|比较类别对象定义了与 0 的比较。用 r < 0 就能判断左侧是否更小。',
'使用浮点数进行三路比较时，如果其中一项是 NaN，结果可能是什么？|无序|总是大于|总是相等|浮点数使用偏序。遇到 NaN 时，此时小于、等于和大于这三种判断都不成立。',
'一个不含基类的结构体依次声明 row、column 两个整数成员，并使用默认三路比较。优先比较哪一个？|先声明的 row|值更大的成员|最后被赋值的成员|默认三路比较按成员声明顺序进行。只有 row 相等时，column 才有机会决定结果。',{
  reason: '使用 `= default` 的三路比较会依次比较基类和成员。对于只有普通数据成员的类，先声明的成员先比较，只有前面的成员相等时才会检查下一项。',
  pitfall: '比较结果通常是比较类别对象，不能直接存进 int。本例的整数有确定的顺序。换成浮点数后，涉及 NaN 的比较还可能无序，不能把既不小于也不大于一概视作相等。',
  guide: '分别将 x 设为 3、5、9，记录小于、等于、大于 5 时程序输出的三个整数。',
  hint: '先将比较结果存成 auto，再根据它与零的关系输出对应的整数。',
  method: '为 Seat 使用默认的三路比较。将输入座位与基准座位 5 比较，按小于、大于、等于三种情况输出对应的整数。',
  comment: '先取得比较类别，再按它与零的关系选择输出。',
  editWhy: '两个座位编号都是 5，小于和大于两个条件均为假，输出 0。',
  walkthrough: ['创建编号分别为 3 和 5 的两个 Seat 对象。','默认三路比较按整数成员比较，3 小于 5，因此 order 表示小于关系。','判断 order < 0 为真，输出 −1。']
});
chapter(26,'C++20 consteval 与 constinit',[],'Con.5 ES.25',
'`consteval` 声明立即函数。普通调用必须能在编译时求值，因此可以把常量 3 传给 `seed`，不能把运行时才读到的整数当作这类调用的实参。`constinit` 则要求具有静态或线程存储期的变量完成静态初始化。',
'int result = seed(x); // x 在运行时才读入','constinit int count = seed(3); // 全局变量','',
`consteval int seed(int v){return v*2;}
constinit int count=seed(3);`,
`count+=x;
std::cout << count;`,
'定义一个立即函数，将常量 3 翻倍，作为全局计数器的初值。程序运行时给计数器加上 x，输出最后的值。','4|10;0|6;9|15',
'用常量 3 调用立即函数计算初值|6|程序运行时将输入值加到计数器',
'若希望函数的普通调用必须在编译时完成求值，应使用哪个关键字声明该函数？|consteval|constinit|inline|consteval 声明立即函数，普通立即调用必须产生常量表达式。constinit 约束的是变量初始化。',
'只用 constinit 修饰的全局 int 变量，初始化后一定不能改写吗？|仍可改写|一定不能改写|只能读取一次|constinit 约束初始化方式，未施加 const 限定时，后续仍可修改这个整数。',
'函数体里一个普通的自动局部 int 变量可以使用 constinit 吗？|不可以|可以|仅整数可以|constinit 要求变量具有静态或线程存储期。函数内部的 static 变量与普通自动局部变量不同。',{
  reason: '示例把“起始值如何得到”和“计数能否变化”分开。程序在编译时求出 `seed(3)`，之后仍可把输入值加到 `count`。如果还要禁止修改，就要另外施加只读约束。',
  pitfall: '`constinit` 没有把变量变成只读常量。普通的自动局部变量也不能使用它。判断这两个关键字时，先看它修饰的是函数还是变量。',
  guide: '把 `seed(3)` 改为 `seed(4)`，再尝试在 main 中调用 `seed(x)`。观察编译器为什么接受前者、拒绝后者。',
  hint: '先把必须在编译期完成的步骤移到计数器初始化处，再考虑运行时读到的 x。',
  method: '用立即函数将常量 3 翻倍，并以此初始化全局计数器。进入 main 后只用输入 x 更新计数，再输出结果。',
  comment: '初值在编译时确定，输入只影响运行时的累加。',
  editWhy: '初始值仍由 seed(3) 得到 6，运行时加上 0，计数器保持为 6。',
  walkthrough: ['编译时调用 seed(3)，得到常量 6。全局变量 count 用它完成静态初始化。','程序运行时读入 x = 4。count 允许修改，因此可以执行 count += x。','计数器从 6 变为 10，输出 10。']
});
chapter(27,'thread、mutex、condition_variable、atomic 与 future',[48,126,127,128,129,130,131,132,133,134,135,136,49,50,51,52,53,54,55,68],'CP.20 CP.42',
'`std::thread` 启动线程，`join` 等待线程结束。多个线程修改共享状态时，`mutex` 提供互斥，`lock_guard` 在作用域结束时自动解锁。条件变量搭配 `unique_lock`，等待时释放锁，返回前重新加锁并检查状态。',
'cv.wait(lock); // 唤醒后直接操作','cv.wait(lock, [&] { return ready; });','future mutex atomic condition_variable',
``,
`std::atomic<int> count{x};
std::promise<int> result;
auto value=result.get_future();
std::mutex m;
std::condition_variable cv;
bool ready=false;
{
    std::lock_guard lock(m);
    result.set_value(++count);
    ready=true;
}
cv.notify_one();
std::unique_lock lock(m);
cv.wait(lock,[&]{return ready;}); // 已就绪，不会阻塞
lock.unlock();
auto next=std::async(std::launch::deferred,[&]{return value.get()*2;});
std::cout << next.get();`,
'将计数器 x 加 1，通过 promise 交付结果。用 future 读回这个值并翻倍，输出最终结果。网页只检查计算结果，线程调度见本地实验。','3|8;0|2;7|16',
'递增计数、写入结果，再设置就绪标志|4|延迟任务取回已交付的结果并翻倍',
'调用 std::condition_variable::wait 等待时，通常需要传入哪种锁对象？|std::unique_lock<std::mutex>|std::lock_guard<std::mutex>|std::atomic<int>|等待时需要先释放互斥锁，让其他线程有机会改变状态，返回前再重新获取锁。unique_lock 支持这一过程。',
'收到条件变量的通知并重新获取互斥锁后，为什么还要检查谓词？|等待的条件可能已经不成立|为了保证按等待顺序执行|为了避免创建线程|其他线程可能先一步取走了可用数据，还可能发生虚假唤醒。应以当前受保护的状态为准。',
'已有相互关联的 promise 和 future，哪个操作负责把计算结果写入共享状态？|promise.set_value(...)|future.get()|thread.join()|set_value 写入结果并使共享状态就绪。get 等待并取回结果，join 等待线程结束。',{
  reason: '`promise` 负责交付结果，`future` 负责取回结果。`async` 也可以直接返回 future。网页中，写入和读取由同一线程按顺序执行，延迟任务在 `get()` 时才运行。要看线程间等待与通知，请使用本地实验。',
  pitfall: '`atomic` 能保护单次原子操作，不能让“先检查再修改”自动合并成一次操作。通知也不保证条件仍为真，要在同一把互斥锁保护下重新检查谓词。',
  guide: '先找出谁调用 `set_value`，再找出两个不同的 `get()` 各自取回什么值。网页中不要把等待放到唯一能写入结果的代码之前。',
  hint: '把发出结果和取回结果分别写在生产、消费两侧。延迟任务应该读取哪个 future？',
  method: '先用原子递增得到 x + 1，经 promise 写入共享状态，再设置就绪标志并发出通知。确认状态就绪后，让延迟任务读取该值、翻倍并返回，最后取出任务结果。',
  comment: '本例在单线程中先交付结果，再由延迟任务读取。',
  editWhy: '计数器先由 0 递增为 1，promise 交付 1，延迟任务读取并翻倍为 2。',
  walkthrough: ['计数器的初值是 3。原子前置递增得到 4，promise 将 4 写入共享状态。','ready 被设为真。网页中的等待操作检查到条件成立，直接返回，不发生阻塞。','调用 next.get() 时执行延迟任务，它从 value.get() 取回 4，再乘以 2，输出 8。']
});
chapter(28,'C++20 jthread、stop_token、semaphore、latch、barrier',[],'CP.25 CP.31',
'`std::jthread` 析构时若仍可连接，会先请求停止，再等待线程结束。工作函数通过 `std::stop_token` 查询请求。要限制同时工作的任务数，可以让每个任务开始前取得一个信号量许可，结束时归还。',
'while (true) work();','while (!token.stop_requested()) work();','stop_token semaphore latch barrier',
``,
`std::counting_semaphore<2> slots(2);
std::stop_source source;
auto token=source.get_token();
int active=0;
std::latch issued(x<2 ? x : 2);
while(active<x && active<2){
    slots.acquire();
    ++active;
    issued.count_down();
}
issued.wait(); // 已经归零
std::barrier<> phase(1); // 网页仅一个参与者
phase.arrive_and_wait();
source.request_stop();
if(token.stop_requested()) std::cout << x-active;
if(active) slots.release(active);`,
'有 x 个任务同时到达，只有两个可用许可。首批任务暂不归还许可，输出此时仍在等待的任务数。','5|3;0|0;2|0;1|0',
'两个可用许可分别分配给首批任务|已进入 2 个|从任务总数中减去已经进入的任务数',
'有一组线程要重复执行多轮计算，每轮结束都需要彼此等候，适合使用哪个工具？|std::barrier|std::latch|std::stop_token|barrier 可以在一轮完成后进入下一阶段。latch 的倒计数完成后不能重置为下一轮。',
'调用 jthread 的 request_stop() 会立即强制中断工作线程吗？|不会|一定会|只有主线程发出请求时会|停止采用协作方式。工作线程需要检查停止令牌，或使用能够响应停止请求的等待操作。',
'要限制同一时间最多有三个任务访问资源，最适合使用哪种工具？|带三个初始许可的 counting_semaphore|初值为 3 的 latch|保存一个整数的 future|任务进入时取得一个许可，离开时归还。可用许可耗尽后，后续任务必须等待。',{
  reason: '`std::latch` 适合一次性等待计数归零，例如等待两个任务都已进入。`std::barrier` 可以在多轮计算中反复使用，每一轮都等待本阶段的参与者到齐。',
  pitfall: '停止请求不会强行中断正在运行的任务。若线程卡在无法结束的等待中，只发请求仍然不能完成退出。网页只在一个线程里演示同步原语，多个工作线程的协作见本地程序。',
  guide: '把 x 设为 0、1、2、5，分别记录已进入的任务数和等待数。不要在唯一线程里尝试第三次获取尚未释放的许可。',
  hint: '可获得的许可数和实际到达的任务数，哪一个先限制进入数量？任务少于两个时也要成立。',
  method: '用信号量给出两个许可。循环次数不能超过任务数和许可数的较小者。初始这批任务就绪后，用任务总数减去已进入数，得到仍在等待的数量。',
  comment: '发放的许可数不超过任务数，也不超过可用许可数。',
  editWhy: '没有任务到达，不需要获取任何许可，latch 初始计数就是 0，等待任务数也为 0。',
  walkthrough: ['有 5 个任务和 2 个可用许可，active 初值是 0。','前两次获取许可成功，active 依次变为 1、2。锁存器归零后，当前阶段完成。','此时仍有 5 − 2 = 3 个任务尚未进入，输出 3。']
});
chapter(29,'C++20 协程：co_await、co_yield、co_return',[],'CP.51 CP.52',
'协程可以暂停后继续执行。编译器把需要保留的局部状态放进协程帧。`co_await` 根据等待对象的行为决定是否暂停，`co_yield` 通过 promise 交出一个中间值，`co_return` 结束协程并提交最终结果。',
'h.resume(); // 协程可能已到最终暂停点','if (h && !h.done()) h.resume();','coroutine exception',
`struct Task {
    struct promise_type;
    using Handle=std::coroutine_handle<promise_type>;
    struct promise_type {
        int value=0;
        Task get_return_object(){ return Task{Handle::from_promise(*this)}; }
        std::suspend_always initial_suspend() noexcept {return {};}
        std::suspend_always final_suspend() noexcept {return {};}
        std::suspend_always yield_value(int n){value=n; return {};}
        void return_value(int n){value=n;}
        void unhandled_exception(){std::terminate();}
    };
    Handle h;
    explicit Task(Handle p):h(p){}
    Task(const Task&)=delete;
    ~Task(){h.destroy();} // 唯一所有者回收帧
};
Task next(int x){
    co_await std::suspend_never{}; // 已就绪，不暂停
    co_yield ++x; // 交出当前值，暂停并保存 x
    co_return x+1;
}`,
`auto t=next(x);
while(!t.h.done()) t.h.resume();
std::cout << t.h.promise().value;`,
'协程从 x 开始。第一次恢复时交出 x + 1 并暂停，第二次恢复时在此基础上加 1 后结束，输出最终结果。','2|4;0|2;7|9',
'第一次恢复时递增 x，交出中间值并暂停|3|第二次恢复后在保留的 x 上加 1，得到最终值',
'在示例的协程中，co_yield ++x 的作用是什么？|交出中间值并暂停|创建一个新线程|立即销毁协程帧|本例的 yield_value 保存递增后的值并返回 suspend_always，下一次恢复会从这里继续。',
'这个协程已到达最终暂停点，done() 返回真。还能调用 resume() 吗？|不能|可以|还可以再调用一次|最终暂停点不能恢复。此时可以读取仍然存活的结果，最后由所有者销毁协程帧。',
'使用 co_await 是否一定会切换线程？|不一定|一定会|一定会启动新进程|是否暂停及后续调度取决于等待对象的行为。示例的 suspend_never 甚至不会让协程暂停。',{
  reason: '本例从暂停状态开始。第一次 `resume()` 遇到 `suspend_never` 时继续运行，直到交出中间值才暂停。第二次从暂停处向后执行，仍能读到第一次更新过的 x。',
  pitfall: '只有处于可恢复暂停状态的协程才允许恢复。示例的最终暂停保留了协程帧，所以能够检查 `done()` 并读取结果。句柄所属的 Task 负责最后销毁该帧。',
  guide: '把循环改成每次恢复后都打印 `t.h.promise().value`，比较第一次和第二次恢复的结果。不要对已完成的协程再调用 `resume()`。',
  hint: '跟踪第一次暂停时协程里保存的 x。第二次恢复从哪一行继续执行？',
  method: '首次恢复时递增 x，交出这个中间值并暂停。第二次恢复时把当前 x 再加 1 后返回。循环只恢复尚未完成的协程，最后输出保存在 promise 中的值。',
  comment: '先恢复到交出中间值的位置，再继续执行到最终暂停点。',
  editWhy: '第一次恢复时 x 从 0 变为 1，第二次返回 1 加 1。最终读取到 2。',
  walkthrough: ['用 2 创建协程。初始暂停使它暂时停在执行协程主体之前。','第一次恢复时，co_await 不暂停。递增 x 得到 3，co_yield 保存 3 并暂停。','第二次恢复时 x 仍为 3，co_return 存入 4。到达最终暂停点后读取结果，输出 4。']
});
chapter(30,'C++20 模块：export 与 import',[],'SF.1 I.1',
'模块接口用 `export module fare` 声明模块名。向外公开的声明标记 `export`，使用者通过 `import fare` 获得这些声明。未导出的辅助函数仍可供模块内部调用。',
'import fare;\n// main 中不能访问模块内部函数\nstd::cout << extra();','import fare;\n// main 中使用公开接口\nstd::cout << price(3);','',
`import fare;`,
`std::cout << price(x);`,
'导入题目提供的 fare 模块。它公开的 price 函数把基础票价 x 加 2。调用该函数并输出结果。','5|7;0|2;8|10',
'使用方把基础票价传给公开的 price 函数|5|模块内部计算附加费并加到基础票价上',
'模块接口中声明了 export module fare，调用者要使用导出的函数，应在主程序中写哪一条声明？|import fare;|export fare;|module import;|import 让调用者可以使用相应模块导出的声明。声明模块和使用模块承担不同的职责。',
'主程序使用 import fare 导入项目里定义的模块，通常先编译哪个单元？|fare 的模块接口单元|使用 fare 的主程序|直接进入链接阶段|编译主程序时，编译器需要知道模块公开了哪些实体，因此要先构建模块接口。',
'在模块接口文件中定义的所有函数，都会自动对导入者可见吗？|不会|都会|只取决于文件扩展名|需要显式导出公开声明。本例中 price 可以被主程序调用，extra 则只供模块内部使用。',{
  reason: '先编译接口单元，生成后续编译所需的模块信息。接着编译使用它的主程序，最后链接目标文件。网页为你执行这三步，可以对照接口文件和主程序阅读。',
  pitfall: '成功导入模块不代表能直接调用其中的所有函数。`price` 是公开接口，辅助函数 `extra` 留在模块内部，调用方不能直接依赖它。',
  guide: '在模块接口中把附加费从 2 改为 3，保持 main 里的调用不变。再尝试直接调用 `extra()`，观察可见性错误。',
  hint: '查看题目提供的模块接口，找出导出的函数名。主程序还需要自己实现加价逻辑吗？',
  method: '在使用方导入已提供的 fare 模块，把输入值传给公开的 price 函数。附加费由模块内部计算，不要在调用点再次加价。',
  comment: '只调用模块公开的 price 接口，附加费由模块内部计算。',
  editWhy: '基础票价改为 0，模块内部加价仍是 2，公开接口返回 2。',
  walkthrough: ['编译模块接口后，主程序导入 fare，能够调用它导出的 price。','基础票价为 5。调用 price(5) 时，模块内部的 extra() 返回 2。','模块把 5 和 2 相加，向主程序返回 7，最终输出 7。']
});
chapter(31,'C++23 expected、print、deducing this 与 mdspan',[],'F.20 SL.con.3',
'`std::expected<T, E>` 保存成功值或错误值，用 `std::unexpected` 构造错误分支。`std::mdspan` 给一段现有存储提供多维下标。`std::print` 按格式输出。成员函数的显式对象形参 `this Self&& self` 让编译器从调用对象推导 Self。',
'return view[row, 1]; // 没有验证行号','if (row < 0 || row >= 2)\n    return std::unexpected(-1);\nreturn view[row, 1];','expected print mdspan',
`struct Table {
    int cells[4]={2,4,6,8};
    template<class Self>
    std::expected<int,int> read(this Self&& self,int row){
        if(row<0 || row>=2) return std::unexpected(-1);
        // 行优先二维视图借用成员数组，按值返回查询结果
        std::mdspan view(self.cells,2,2);
        return view[row,1];
    }
};`,
`Table t;
auto result=t.read(x);
std::print("{}",result.value_or(-1));`,
'给定按行排列的 2×2 表格，第一行为 2、4，第二行为 6、8。下标从 0 开始，查询行下标 x、列下标 1 的元素。行号越界时输出 −1。','1|8;0|4;2|-1;9|-1',
'检查第 1 行有效，再计算第 1 列的线性偏移|3|从下标 3 读取第 4 个整数',
'函数返回 std::expected<int, int>，怎样明确表示一次查询失败？|返回 std::unexpected(错误码)|用 std::print 输出错误码|直接对错误码使用 std::move|这里成功值和错误码都是整数。unexpected 明确表示错误分支，直接返回一个整数会构造成功值。',
'std::mdspan 是否会自动延长底层普通数组的生命周期？|不会|会|只在二维时会|视图借用数组存储。数组失效后，即使 mdspan 对象仍存在，也不能再通过它读取数组。',
'C++23 显式对象形参 this Self&& self 应当写在非静态成员函数的什么位置？|第一个形参|返回类型的位置|形参列表的最后一个位置|显式对象形参必须放在形参列表最前面。调用时会从点号左侧的对象推导出相应的类型。',{
  reason: '表格按行连续存储，行列下标均从 0 开始。`view[row, 1]` 指第二列，在本例中的偏移是 `row * 2 + 1`。读到的整数按值返回，调用者不必继续持有视图。',
  pitfall: '`mdspan` 不负责维持底层数组的生命周期，也不能代替边界检查。访问前就要验证行号。`value_or(-1)` 返回约定的缺省值，若需要区分错误原因，还要读取错误分支。',
  guide: '分别把 x 改为 0 和 2，比较成功分支与错误分支。再将查询列从 1 改为 0，核对一维数组中的实际位置。',
  hint: '画一张两行两列的表，标明下标从 0 开始。哪些行号能在不访问越界位置的前提下用于查询？',
  method: '在显式对象成员函数中先校验行号，越界时返回错误。用 mdspan 将数组按两行两列访问，读取下标为 1 的列。调用者在查询失败时以 −1 代替，再用 print 输出。',
  comment: '检查行号后读取第二列。查询失败时输出约定的缺省值。',
  editWhy: '第 0 行第 1 列对应的线性下标是 1，数组下标 1 的元素是 4。',
  walkthrough: ['x 为 1，满足行下标范围。表格第 0 行是 2、4，第 1 行是 6、8。','要读的列下标为 1。按行存储时的线性偏移是 1 × 2 + 1 = 3，对应数组里的 8。','查询成功，expected 保存整数 8。value_or 不需要使用缺省值，输出 8。']
});

const chapterOf=new Map();
for(const c of chapters)for(const id of [c.id,...c.follow])chapterOf.set(id,c);
const nativeChapters=new Map();
// Reference builds use GCC 16 with its matching libstdc++.
function nativeExample(n,output,source,iface){
  const flags=n===31?'-std=c++23':'-std=c++20';
  const build=iface?'g++ -std=c++20 -fmodules -c fare.cpp\ng++ -std=c++20 -fmodules main.cpp fare.o -o demo':
    'g++ '+flags+' -pthread main.cpp -o demo';
  const files=iface?[['fare.cpp',iface]]:[];
  files.push(['main.cpp',source],['在同一目录编译运行',build+'\n./demo'],['预期输出',output]);
  nativeChapters.set(137+n,{interfaceCode:iface,native:'本地使用 GCC 16 与配套标准库运行以下完整语法。下方网页判题核对程序输出。',files});
}
nativeExample(9,'1',`#include <iostream>
#include <stdexcept>
int main(){
    int balance=1;
    try {
        // 先检查再提交，失败不会改变余额
        if(balance<2) throw std::runtime_error("insufficient");
        balance-=2;
    } catch(const std::runtime_error&){
        std::cout << balance;
    }
}`);
nativeExample(23,'8',`#include <concepts>
#include <iostream>
// 约束整数，并检查加法结果仍为 T
template<class T>
concept AddInt=std::integral<T> && requires(T a){ {a+a} -> std::same_as<T>; };
template<class T> requires AddInt<T>
T twice(T n){ return n+n; }
int main(){
    static_assert(!AddInt<double>); // 浮点不满足约束
    std::cout << twice(4);
}`);
nativeExample(24,'8',`#include <ranges>
#include <iostream>
int main(){
    int a[]={3,4};
    // 视图借用数组，遍历时筛选并变换
    auto values=a | std::views::filter([](int n){return n%2==0;})
                  | std::views::transform([](int n){return 2*n;});
    for(int v:values) std::cout << v;
}`);
nativeExample(25,'-1',`#include <compare>
#include <iostream>
struct Seat { int n; auto operator<=>(const Seat&) const=default; };
int main(){
    auto order=Seat{3}<=>Seat{5}; // 取得比较类别，与零比较
    std::cout << (order<0 ? -1 : order>0 ? 1 : 0);
}`);
nativeExample(26,'10',`#include <iostream>
consteval int seed(int x){return x*2;}
constinit int count=seed(3); // 静态初始化
int main(){ count+=4; std::cout << count; } // 仍可修改`);
nativeExample(27,'8',`#include <atomic>
#include <thread>
#include <mutex>
#include <condition_variable>
#include <future>
#include <iostream>
int main(){
    std::mutex m;
    std::condition_variable cv;
    bool ready=false;
    std::atomic<int> count{3};
    std::promise<int> result;
    auto value=result.get_future();
    std::thread worker([&]{
        std::unique_lock lock(m);
        cv.wait(lock,[&]{return ready;}); // 被唤醒后重新判断
        lock.unlock();
        result.set_value(++count);
    });
    { std::lock_guard lock(m); ready=true; }
    cv.notify_one();
    auto next=std::async(std::launch::async,[&]{return value.get()*2;});
    worker.join();
    std::cout << next.get();
}`);
nativeExample(28,'3',`#include <thread>
#include <stop_token>
#include <semaphore>
#include <latch>
#include <barrier>
#include <iostream>
#include <vector>
#include <atomic>
int main(){
    std::counting_semaphore<2> slots(2);
    std::latch entered(2);
    std::barrier<> phase(3); // 两个工作线程与主线程
    std::atomic<int> active{0};
    std::vector<std::jthread> workers;
    for(int i=0;i<2;++i) workers.emplace_back([&](std::stop_token stop){
        slots.acquire();
        ++active;
        entered.count_down();
        phase.arrive_and_wait(); // 等待主线程完成快照
        while(!stop.stop_requested()) std::this_thread::yield();
        --active;
        slots.release();
    });
    entered.wait();
    std::cout << 5-active.load(); // 五个任务中仍有三个待调度
    for(auto& w:workers) w.request_stop();
    phase.arrive_and_wait();
    // workers 先析构，自动等待线程结束
}`);
nativeExample(29,'4',`#include <coroutine>
#include <exception>
#include <iostream>
struct Task {
    struct promise_type;
    using Handle=std::coroutine_handle<promise_type>;
    struct promise_type {
        int value=0;
        Task get_return_object(){ return Task{Handle::from_promise(*this)}; }
        std::suspend_always initial_suspend() noexcept {return {};}
        std::suspend_always final_suspend() noexcept {return {};}
        std::suspend_always yield_value(int n){value=n; return {};}
        void return_value(int n){value=n;}
        void unhandled_exception(){std::terminate();}
    };
    Handle h;
    explicit Task(Handle p):h(p){}
    Task(const Task&)=delete;
    ~Task(){h.destroy();} // 唯一所有者回收帧
};
Task next(int x){
    co_await std::suspend_never{}; // 已就绪，不暂停
    co_yield ++x; // 交出当前值，暂停并保存 x
    co_return x+1;
}
int main(){
    auto t=next(2);
    while(!t.h.done()) t.h.resume();
    std::cout << t.h.promise().value;
}`);
nativeExample(30,'7',`#include <iostream>
import fare;
int main(){ std::cout << price(5); } // 仅调用导出的函数`,`export module fare;
int extra(){return 2;} // 内部实现
export int price(int x){return x+extra();}`);
nativeExample(31,'8',`#include <expected>
#include <print>
#include <mdspan>
struct Table {
    int cells[4]={2,4,6,8};
    template<class Self>
    std::expected<int,int> read(this Self&& self,int row){
        if(row<0 || row>=2) return std::unexpected(-1);
        // 行优先二维视图借用成员数组，按值返回查询结果
        std::mdspan view(self.cells,2,2);
        return view[row,1];
    }
};
int main(){
    Table t;
    auto result=t.read(1);
    std::print("{}",result.value_or(-1));
}`);
