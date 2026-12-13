// Execution of the unmodified examples. A longer exercise, a different input or
// an alternative branch belongs to a separate prediction (traceLesson.extension).
(()=>{
  // The examples using << value << " " leave a space after the last element too.
  function printLoop(line,name,values,source,prefix=''){
    let out=prefix;
    return values.map((value,i)=>{
      out+=value+' ';
      const flow=name+'>out';
      return [line,'依次输出 '+name+' 的值 '+value+' 和一个空格。',{[name]:value,out},
        source?[source+'['+i+']>'+name,flow]:flow];
    });
  }
  const copyGrid=rows=>rows.map(row=>[...row]);

  // 数组、字符串、双指针与哈希表
  traceLesson(0,
    [[6,'先记录目前的最大值。',{first:4}],
     [7,'第二大不同值是 1。',{second:1}],
     [8,'准备把新值 7 与最大值比较。',{value:7}]],
    [[9,'7 大于 4，进入更新分支。',{},['value','first']],
     [11,'在覆盖 first 之前，把旧值 4 留给 second。',{second:4},'first>second']],
    [[12,'把新的最大值写入 first。',{first:7},'value>first'],
     [14,'依次输出最大的两个不同值。',{out:true},['first>out','second>out']]]
  );

  traceLesson.extension(1,
    [[7,'两段序列都已升序排列。',{'array:left':[2,8],'array:right':[3,5]}],
     [8,'两个下标分别指向各自的首项。',{i:0,j:0},['i>left[0]','j>right[0]']]],
    [[10,'2 ≤ 3，只求值问号后的左侧分支。',{},['left[0]','right[0]']],
     [10,'用 i 的旧值 0 取得 2，随后 i 增为 1。',{next:2,i:1},'left[0]>next'],
     [11,'示例只取一项，再输出更新后的两个下标。',{out:true},['next>out','i>out','j>out']]]
  );

  traceLesson(2,
    [[7,'从左往右读取数组，保持非零元素的相对顺序。',{'array:a':[0,5,0,2]}],
     [8,'write 指向下一个可写位置。',{write:0}],
     [9,'首项是 0，跳过写入。',{x:0},'a[0]>x']],
    [[9,'先把第二项复制到 x。',{x:5},'a[1]>x'],
     [9,'写入 a[0]，写下标加一，原位置的 5 还在。',{'array:a':[5,5,0,2],write:1},'x>a[0]']],
    [[9,'a[2] 是 0，写下标保持为 1。',{x:0},'a[2]>x'],
     [9,'最后读到 2。',{x:2},'a[3]>x'],
     [9,'把 2 紧跟在 5 后面。',{'array:a':[5,2,0,2],write:2},'x>a[1]']],
    [[11,'从 write 开始补零。a[2] 已是 0，写下标仍要前进。',{x:null,write:3},'a[2]'],
     [11,'清掉 a[3] 中旧的 2。',{'array:a':[5,2,0,0],write:4},'a[3]'],
     [11,'write 等于数组长度，结束补零。',{},'write'],
     ...printLoop(12,'x',[5,2,0,0],'a')]
  );

  traceLesson(3,
    [[7,'结果容器初始为空。',{'array:kept':[]}]],
    [[8,'先读取第一个元素。',{x:2}],
     [10,'容器为空，短路跳过 back()，直接追加。',{'array:kept':[2]},'x>kept[0]']],
    [[8,'再次读到 2。',{x:2}],
     [10,'新值等于末项，跳过。',{},['x','kept[0]']]],
    [[8,'接下来读到 4。',{x:4}],
     [10,'4 不等于末项 2，追加到结果末尾。',{'array:kept':[2,4]},'x>kept[1]']],
    [[8,'最后一个元素也是 4。',{x:4}],
     [10,'末项已经是 4，不再追加。',{},['x','kept[1]']],
     ...printLoop(12,'x',[2,4],'kept')]
  );

  traceLesson(4,
    [[7,'p[0] 表示还没有读入元素时的和。',{'array:p':[0]}]],
    [[9,'把 4 加到空前缀上。',{x:4,'array:p':[0,4]},['p[0]>p[1]','x>p[1]']],
     [9,'再加上 −2，前缀和从 4 降到 2。',{x:-2,'array:p':[0,4,2]},['p[1]>p[2]','x>p[2]']]],
    [[9,'把 7 加到上一个前缀和 2 上。',{x:7,'array:p':[0,4,2,9]},['p[2]>p[3]','x>p[3]']],
     ...printLoop(10,'v',[0,4,2,9],'p')],
    [[11,'查询原数组下标 1 到 2，两端都包含。',{v:null,x:null,left:1,right:2}],
     [12,'p[3] 包含前三项，减去 p[1] 就去掉了第一项。',{out:true},['p[3]>out','p[1]>out']]]
  );

  traceLesson.extension(5,
    [[7,'用无符号字符保存大写 A 和小写 a。',{left:'A',right:'a'}],
     [8,'a 是字母，isalnum 的非零结果转成 true，输出 1。',{out:'1 '},'right>out']],
    [[10,'tolower 对两个字符都返回小写 a 的字符值，原变量不变。',{},['left','right']],
     [10,'两个返回值相等，比较结果输出为 1。',{out:true},['left>out','right>out']]]
  );

  {
    const count=Array(26).fill(0);
    function letter(c,delta){
      const i=c.charCodeAt(0)-97;
      count[i]+=delta;
      return [delta>0?9:11,'字符 '+c+' 对应下标 '+i+'，计数'+(delta>0?'加':'减')+'一。',
        {c,'array:count':[...count]},'c>count['+i+']'];
    }
    traceLesson(6,
      [[8,'26 个字母各有一个计数槽，初值全为 0。',{'array:count':[...count]}],
       ...[...'abc'].map(c=>letter(c,1))],
      [letter('c',-1)],
      [letter('a',-1)],
      [letter('b',-1),
       [12,'第二个词恰好抵消第一个词，输出前三格。',{c:null,out:true},['count[0]>out','count[1]>out','count[2]>out']]]
    );
  }

  traceLesson(7,
    [[7,'先用整个 cart 作为候选前缀。',{'string:prefix':'cart'}]],
    [[8,'取出第一个待比较的单词。',{'string:word':'car'}],
     [9,'从两串的首字符开始。',{i:0}],
     ...[...'car'].map((c,i)=>[10,'两边都是 '+c+'，匹配长度增加一。',{i:i+1},['prefix['+i+']','word['+i+']']]),
     [10,'word 已结束，短路跳过字符访问。',{},'i'],
     [12,'把候选前缀截到长度 3。',{'string:prefix':'car'},'i>prefix']],
    [[8,'换成下一个单词 cat。',{'string:word':'cat',i:null}],
     [9,'新一轮从下标 0 开始。',{i:0}],
     ...[...'ca'].map((c,i)=>[10,'两边的 '+c+' 仍然相同。',{i:i+1},['prefix['+i+']','word['+i+']']]),
     [10,'下标 2 处是 r 和 t，停止匹配。',{},['prefix[2]','word[2]']],
     [12,'按匹配长度 2 截短前缀。',{'string:prefix':'ca'},'i>prefix'],
     [14,'所有单词都已比较，输出 ca。',{i:null,'string:word':null,out:true},'prefix>out']]
  );

  {
    const text='cakea',vowels='aeiou';
    function check(i){
      const c=text[i];
      return [9,'在元音表中'+(vowels.includes(c)?'找到 ':'找不到 ')+c+'，返回 '+(vowels.includes(c)?'true':'false')+'。',
        {c},'text['+i+']>c'];
    }
    function slide(i,afterDrop,afterAdd){
      return [
        [16,'右端移到下标 '+i+'，准备滑动一格。',{i,k:null}],
        [17,'先检查移出窗口的字符 '+text[i-2]+'。',{},'text['+(i-2)+']'],
        check(i-2),
        [17,'扣除移出字符的贡献，剩 '+afterDrop+' 个元音。',{c:null,count:afterDrop},'text['+(i-2)+']>count'],
        [18,'再检查右端的新字符 '+text[i]+'。',{},'text['+i+']'],
        check(i),
        [18,'加入新字符的贡献，当前窗口为 '+text.slice(i-1,i+1)+'。',{c:null,count:afterAdd},'text['+i+']>count'],
        [19,afterAdd>1?'两个字符都是元音，刷新最大值。':'和此前的最大值相同。',{best:afterAdd},'count>best']
      ];
    }
    traceLesson(8,
      [[8,'在 cakea 中寻找元音最多的定长窗口。',{'string:text':text,'string:vowels':vowels}],
       [9,'定义判断函数，按引用读取元音表。',{},'vowels'],
       [10,'窗口长度固定为 2。',{k:2}],
       [11,'窗口非空且不超过文本长度，可以继续。',{},['k','text']],
       [13,'第一个窗口尚未计数。',{count:0}],
       [14,'先看下标 0 处的 c。',{i:0}],check(0),
       [14,'c 贡献 0，再看下标 1 处的 a。',{c:null,i:1},'text[0]>count'],check(1),
       [14,'a 贡献 1，完成第一个窗口 ca。',{c:null,count:1},'text[1]>count'],
       [15,'用首个窗口的计数初始化最大值。',{i:null,best:1},'count>best']],
      slide(2,1,1),slide(3,0,1),
      [...slide(4,1,2),[21,'最后一个窗口 ea 贡献了最大值 2。',{i:null,out:true},'best>out']]
    );
  }

  traceLesson.extension(9,
    [[7,'当前窗口从下标 2 开始，这个字符上次出现在下标 0。',{left:2,old:0}],
     [9,'若只按上次出现的位置计算，新起点是 0 + 1。',{},'old']],
    [[9,'取 max(2, 1)，避免把左端退到窗口外。',{left:2},['old>left','left']],
     [10,'输出更新后的左端下标。',{out:true},'left>out']]
  );


  traceLesson(10,
    [[6,'进入主函数，示例从第一个数已经登记的位置开始。',{'call:调用栈':['main']}]],
    [[7,'表中预先保存了数值 5 对应的下标 0。',{'map:seen':{5:0}}],
     [8,'现在处理下标 1 的另一个 5。',{target:10,current:5}]],
    [[10,'需要的补数是 10 − 5，find 指向已有条目。',{'ref:it':'seen.5'},['target>it','current>it']],
     [11,'迭代器有效，先输出旧下标，再输出当前下标 1。',{out:true},'seen.5>out']]
  );

  traceLesson(11,
    [[8,'保存原顺序，第二次扫描还要用到。',{'array:values':[8,7,8,2]}],
     [9,'创建空频数表。',{'map:count':{}}],
     [10,'8 第一次出现，从 0 加到 1。',{x:8,'map:count':{8:1}},'values[0]>count.8'],
     [10,'给 7 新建一个计数。',{x:7,'map:count':{8:1,7:1}},'values[1]>count.7']],
    [[10,'第二次遇到 8，原有计数加一。',{x:8,'map:count':{8:2,7:1}},'values[2]>count.8'],
     [10,'加入末项 2，完成第一遍统计。',{x:2,'map:count':{8:2,7:1,2:1}},'values[3]>count.2']],
    [[12,'按 values 的原顺序重查。8 出现两次，不输出。',{x:8},['values[0]>x','count.8']]],
    [[12,'7 只出现一次，命中第一个唯一元素。',{x:7},['values[1]>x','count.7']],
     [12,'输出 7，break 结束循环，后面的 2 不再检查。',{out:true},'x>out']]
  );

  traceLesson(12,
    [[8,'空栈用来存放还没配对的左括号。',{'stack:pending':[]}]],
    [[9,'读取第一个字符。',{c:'('}],
     [10,'它是左圆括号。',{},'c'],
     [11,'压入栈底。',{'stack:pending':['(']},'c>pending[0]'],
     [12,'直接开始下一次循环。',{}]],
    [[9,'接着读取左方括号。',{c:'['}],
     [10,'仍然是左括号。',{},'c'],
     [11,'压到圆括号上方，成为新的栈顶。',{'stack:pending':['(','[']},'c>pending[1]'],
     [12,'继续读取下一字符。',{}]],
    [[9,'读到右圆括号。',{c:')'}],
     [10,'不是左括号，跳过压栈分支。',{},'c'],
     [15,'右圆括号需要匹配左圆括号。',{required:'('},'c>required'],
     [16,'栈非空，但栈顶是左方括号，类型不同。',{},['pending[1]','required']],
     [17,'输出 0 表示配对失败。',{out:true}],
     [18,'立即返回，不再读取最后的右方括号。',{}]]
  );

  traceLesson(13,
    [[8,'前两天同温，第 2 天更暖。',{'array:temp':[20,20,23]}],
     [9,'栈中保存等待升温的日期下标。',{'stack:waiting':[]}],
     [10,'先放入第 0 天。',{'stack:waiting':[0]},'temp[0]']],
    [[10,'第 1 天也要等待，将下标 1 放在栈顶。',{'stack:waiting':[0,1]},'temp[1]']],
    [[12,'23 高于栈顶下标 1 对应的 20。',{},['temp[2]','waiting[1]>temp[1]']],
     [13,'第 1 天等了 2 − 1 天。',{out:'1 '},'waiting[1]>out'],
     [14,'移除已经结算的下标 1。',{'stack:waiting':[0]}]],
    [[12,'第 0 天也比第 2 天凉。',{},['temp[2]','waiting[0]>temp[0]']],
     [13,'第 0 天等了 2 − 0 天。',{out:'1 2 '},'waiting[0]>out'],
     [14,'移除下标 0。',{'stack:waiting':[]}],
     [12,'栈已空，短路跳过 top()。',{},'waiting']]
  );

  traceLesson(14,
    [[7,'队首是最早的时间戳。',{'deque:times':[999,1000,4000]}],
     [8,'以当前时刻 4000 为右端，回看 3000 个时间单位。',{now:4000}]],
    [[10,'999 小于下界 1000，删除队首。',{'deque:times':[1000,4000]},'now>times']],
    [[10,'1000 等于下界，严格小于不成立，停止删除。',{},['times[0]','now']],
     [11,'输出队列中保留的两个请求的数量。',{out:true},'times>out']]
  );

  traceLesson(15,
    [[10,'每个元素依次保存姓名和分数。',{'array:a':['Bo · 8','Ada · 8','Cy · 9']}]],
    [[11,'把比较规则传给 sort，下面用两对元素说明规则。',{}],
     [13,'例如比较 Cy 和 Bo，分数 9 大于 8，Cy 在前。',{},['a[2]','a[0]']]],
    [[13,'Ada 和 Bo 同为 8 分，分数不足以决定顺序。',{},['a[1]','a[0]']],
     [14,'比较姓名，Ada 的字典序更靠前。',{},['a[1]','a[0]']],
     [11,'排序完成，原容器中的顺序已更新。',{'array:a':['Cy · 9','Ada · 8','Bo · 8']}],
     ...['Cy','Ada','Bo'].map((name,i)=>[16,'读取当前选手的 first，输出姓名 '+name+'。',
       {'ref:item':'a['+i+']',out:['Cy ','Cy Ada ','Cy Ada Bo '][i]},'item>out'])]
  );

  traceLesson.extension(16,
    [[7,'当前右端是 5，下一段是闭区间 [2, 3]。',{end:5,nextLeft:2,nextRight:3}],
     [9,'2 ≤ 5，下一段与当前段重叠。',{},['nextLeft','end']]],
    [[9,'比较两个右端。下一段完全被包含，右端不能缩小。',{},['end','nextRight']],
     [9,'输出较大的右端 5，未对 end 赋值。',{out:true},'end>out']]
  );

  traceLesson(17,
    [[8,'在已排序的数组中查找第一个不小于 2 的数。',{'array:a':[1,3,3,6]}]],
    [[10,'以二分实现为例，[0,4) 的中点值 3 达标，先保留下标 2。',{'ref:候选':'a[2]'},'a[2]']],
    [[10,'继续看 [0,2)，下标 1 也达标，候选位置左移。',{'ref:候选':'a[1]'},'a[1]']],
    [[10,'a[0] 小于 2。查找结束，返回指向第一个 3 的迭代器。',{'ref:候选':null,'ref:it':'a[1]'},['a[0]','a[1]>it']],
     [11,'迭代器距起点一个位置。',{out:'1 '},'it>out'],
     [12,'没有到达末尾，可以解引用并输出 3。',{out:true},'a[1]>out']]
  );

  traceLesson(18,
    [[8,'有序数组中间有两个相同的数。',{'array:a':[1,4,4,7]}],
     [9,'把 4 作为查找目标。',{key:4}]],
    [[10,'第一个不小于 4 的元素位于下标 1。',{'ref:lo':'a[1]'},['key','a[1]>lo']]],
    [[12,'第一个严格大于 4 的元素位于下标 3。',{'ref:hi':'a[3]'},['key','a[3]>hi']]],
    [[13,'先输出两个边界相对数组起点的距离。',{out:'1 3 '},['lo>out','hi>out']],
     [13,'半开区间 [1,3) 的长度等于 hi − lo。',{out:true},['lo>out','hi>out']]]
  );

  traceLesson.extension(19,
    [[6,'每天最多装 4 个重量单位，从第 1 天的空载开始。',{cap:4,days:1,load:0}]],
    ...[2,3,4].map((w,i)=>{
      const before=[0,2,3][i];
      return [
        [7,'按给定顺序取重量为 '+w+' 的包裹。',{w}],
        [9,before+' + '+w+(i?' 超过 4，另开一天，载重清零。':' 没有超过 4，今天能装下。'),
          i?{days:i+1,load:0}:{},['cap','w']],
        [10,'装入这个包裹，今天的载重为 '+w+'。',{load:w},'w>load']
      ];
    }),
    [[12,'这次只检验容量 4，需要 3 天。',{w:null,out:true},'days>out']]
  );


  // 遍历。函数实参的求值顺序不固定，递归采用一种合法次序。
  {
    const tree=active=>({nodes:['root','leaf'],edges:[[0,1]],directed:true,active});
    const root='height(root)',leaf='height(leaf)',nil='height(nullptr)';
    traceLesson(20,
      [[8,'根的左孩子是 leaf，其他孩子指针都是空指针。',{'tree:树':tree([])}],
       [9,'定义递归函数，self 用于调用自身。',{}],
       [14,'从根开始调用 height。',{'call:调用栈':[root],'ref:p':'树[0]','tree:树':tree([0])}],
       [11,'根非空，要计算两个子树的高度。',{},'p'],
       [12,'两个实参的先后并不固定，这里先进入左子树。',{'call:调用栈':[root,leaf],'ref:p':'树[1]','tree:树':tree([1])}],
       [11,'leaf 也是实际节点。',{},'p'],
       [12,'先检查 leaf 的左孩子。',{'call:调用栈':[root,leaf,nil],'ref:p':'nullptr'}],
       [11,'空指针命中递归出口，返回 0。',{左高:0},'p>左高']],
      [[12,'再检查 leaf 的右孩子，它也为空。',{'call:调用栈':[root,leaf,nil],'ref:p':'nullptr'}],
       [11,'右子树同样返回 0。',{右高:0},'p>右高'],
       [12,'回到 leaf，1 + max(0, 0) 等于 1。',{'call:调用栈':[root,leaf],'ref:p':'树[1]',返回值:1},['左高>返回值','右高>返回值']]],
      [[12,'根接收左子树的高度，再访问右孩子。',{'tree:树':tree([0]),'call:调用栈':[root,nil],'ref:p':'nullptr',左高:1,右高:null,返回值:null}],
       [11,'根的右孩子为空，返回 0。',{右高:0},'p>右高'],
       [12,'根自身占一层，1 + max(1, 0) 等于 2。',{'call:调用栈':[root],'ref:p':'树[0]',返回值:2},['左高>返回值','右高>返回值']],
       [14,'递归结束，输出树高。',{'call:调用栈':[],'ref:p':null,out:true},'返回值>out']]
    );
  }

  traceLesson.extension(21,
    [[7,'把根节点 1 放进队列。',{'queue:q':[1]}],
     [9,'记住本层开始时的长度，之后不再修改 layer。',{layer:1},'q>layer']],
    [[10,'i 从 0 开始，本层只有一个节点。',{i:0},['i','layer']],
     [11,'先输出队首节点 1。',{out:'1 '},'q[0]>out'],
     [11,'把刚输出的节点移出队列。',{'queue:q':[]}],
     [12,'按顺序加入孩子 2 和 3。',{'queue:q':[2,3]}]],
    [[10,'i 增至 1，已经等于 layer，本层结束。',{i:1},['i','layer']],
     [14,'这里只输出下一层的节点数，不继续弹出节点。',{i:null,out:true},'q>out']]
  );

  traceLesson.extension(22,
    [[6,'当前节点值为 5，目标还差 5。',{remaining:5,value:5}],
     [7,'当前节点仍有孩子。',{hasChild:true}]],
    [[8,'扣掉当前节点的值后，剩余目标为 0。',{remaining:0},'value>remaining'],
     [10,'!hasChild 为假，&& 短路，不能在非叶节点确认成功。',{out:true},'hasChild>out']]
  );

  // 23 与 78 的邻接方向不同。入队前先改格子，队列仅保存待展开的坐标。
  function flood(name,cells,dr,dc,whileLine,fill){
    const groups=[],q=[[0,0]],gridKey='grid:'+name;
    const label=([r,c])=>'('+r+', '+c+')';
    while(q.length){
      const [row,col]=q.shift(),here=name+'['+row+','+col+']';
      const beats=[
        [whileLine,'队列非空，继续搜索。',{},'q'],
        [whileLine+1,'把队首坐标复制到 row 和 col。',{'object:当前位置':{row,col},'object:邻格':null},['q[0]>当前位置.row','q[0]>当前位置.col']],
        [whileLine+2,'弹出队首，坐标副本仍可使用。',{'queue:q':q.map(label)},here]
      ];
      for(let d=0;d<4;d++){
        const nr=row+dr[d],nc=col+dc[d],cell=name+'['+nr+','+nc+']';
        const side=dr[d]?(dr[d]>0?'下':'上'):(dc[d]>0?'右':'左');
        const next='向'+side+'看 '+label([nr,nc]);
        if(cells[nr]?.[nc]===undefined){
          beats.push([whileLine+5,next+'，越界，跳过访问。',{'object:邻格':{d,nr,nc}},here]);
        }else if(cells[nr][nc]!==1){
          beats.push([whileLine+6,next+'，值为 '+cells[nr][nc]+'，无需入队。',{'object:邻格':{d,nr,nc}},cell]);
        }else{
          beats.push([whileLine+3,'轮到向'+side+'的方向。',{'object:邻格':{d}},here],
            [whileLine+4,next+'，计算相邻坐标。',{'object:邻格':{d,nr,nc}},['当前位置.row>邻格.nr','当前位置.col>邻格.nc']],
            [whileLine+5,'坐标在网格内，可以检查该格。',{},cell],
            [whileLine+6,'格子值为 1，满足扩展条件。',{},cell]);
          cells[nr][nc]=fill;
          q.push([nr,nc]);
          beats.push([whileLine+7,fill?'立即染成 9，避免重复处理。':'立即标成 0，其他方向就不会重复发现它。',{[gridKey]:copyGrid(cells)},cell],
            [whileLine+8,'把这个坐标放在队尾。',{'queue:q':q.map(label)},cell+'>q['+(q.length-1)+']']);
        }
      }
      groups.push(beats);
    }
    groups.at(-1).push([whileLine,'待访问队列为空，搜索结束。',{'object:当前位置':null,'object:邻格':null},'q']);
    return groups;
  }
  {
    const grid=[[1,0],[1,1]],dr=[1,-1,0,0],dc=[0,0,1,-1];
    const start=[
      [10,'字符 1 表示陆地，0 表示水。',{'grid:grid':copyGrid(grid)}],
      [11,'网格有两行两列，尚未发现岛屿。',{rows:2,cols:2,islands:0}],
      [12,'四个方向按下、上、右、左的顺序检查。',{'array:dr':dr,'array:dc':dc}]
    ];
    grid[0][0]=0;
    const mark=[
      [13,'从第一行开始扫描。',{r:0,rows:null,cols:null,'array:dr':null,'array:dc':null}],
      [14,'检查第一列。',{c:0},'grid[0,0]'],
      [15,'左上角是未访问过的陆地。',{},'grid[0,0]'],
      [16,'从这里启动一次搜索，岛屿数加一。',{islands:1},'grid[0,0]>islands'],
      [17,'创建空队列。',{'queue:q':[]}],
      [18,'将起点标为已访问。',{'grid:grid':copyGrid(grid)},'grid[0,0]'],
      [19,'起点入队。',{'queue:q':['(0, 0)'],r:null,c:null},'grid[0,0]>q[0]']
    ];
    const [first,second,last]=flood('grid',grid,dr,dc,20,0);
    traceLesson(23,start,mark,first,
      [...second,...last,
       [14,'继续扫描第一行的下一列。',{r:0,c:1,'queue:q':null}],
       [15,'这里本来就是水。',{},'grid[0,1]'],
       [13,'切换到第二行。',{r:1,c:null}],
       [14,'从第一列重新检查。',{c:0}],
       [15,'左下角已被上次搜索标记。',{},'grid[1,0]'],
       [14,'继续检查第二列。',{c:1}],
       [15,'右下角也已标记，不再增加计数。',{},'grid[1,1]'],
       [33,'扫描结束，只有一片相连的陆地。',{r:null,c:null,out:true},'islands>out']]
    );
  }

  {
    const edges=[[1,2],[3],[3],[]],dist=Array(4).fill(-1),q=[];
    const graph=active=>({nodes:['0','1','2','3'],directed:true,edges:[[0,1],[0,2],[1,3],[2,3]],active});
    const start=[
      [8,'邻接表记录每个节点可以直接到达的下一站。',{'graph:edges':graph([])}],
      [9,'距离为 −1 表示尚未访问。',{'array:dist':[...dist],'queue:q':[]}],
      [10,'起点到自身的距离为 0，先把起点入队。',{'array:dist':[0,-1,-1,-1],'queue:q':[0],'graph:edges':graph([0])},'dist[0]>q[0]']
    ];
    dist[0]=0;q.push(0);
    function expand(){
      const u=q.shift();
      const beats=[
        [11,'取出队首继续向外扩展。',{},'q[0]'],
        [12,'节点 '+u+' 出队。',{u,'queue:q':[...q],'graph:edges':graph([u]),v:null},'edges['+u+']>u']
      ];
      for(const v of edges[u]){
        const old=dist[v],at='dist['+v+']';
        beats.push([13,'从 '+u+' 查看邻居 '+v+(old<0?'，它还没有距离。':'，它已经到达过，直接跳过。'),
          {v,'graph:edges':graph([u,v])},at]);
        if(old>=0)continue;
        dist[v]=dist[u]+1;q.push(v);
        beats.push([15,'沿一条边多走一步，写入距离 '+dist[v]+' 并把 '+v+' 入队。',
          {'array:dist':[...dist],'queue:q':[...q]},['dist['+u+']>'+at, 'v>q['+(q.length-1)+']']]);
      }
      if(!edges[u].length)beats.push([13,'这个节点没有出边。',{},'edges['+u+']']);
      return beats;
    }
    traceLesson(24,start,expand(),expand(),[...expand(),...expand(),
      [11,'队列为空，搜索结束。',{u:null,v:null},'q'],
      [18,'读取终点 3 的距离。',{out:true},'dist[3]>out']]);
  }

  traceLesson(25,
    [[6,'第 0 阶和第 1 阶都只有一种走法。',{prev:1,current:1}]],
    ...[[1,1],[1,2],[2,3]].map(([a,b],i)=>[
      [7,'开始计算第 '+(i+2)+' 阶。',{n:i+2,next:null}],
      [9,'合并最后走一步或两步的方案，得到 '+a+' + '+b+' = '+(a+b)+'。',{next:a+b},['prev>next','current>next']],
      [10,'保存上一阶的方案数，再把新结果移入 current。',{prev:b,current:a+b},['current>prev','next>current']],
      [11,'输出这一阶的方案数。',{out:['2 ','2 3 ','2 3 5 '][i]},'current>out']
    ])
  );

  traceLesson(26,
    [[7,'上方累计 8，左方累计 5，当前格代价为 4。',{fromTop:8,fromLeft:5,cell:4}]],
    [[9,'先比较上方和左方的累计值，进入本格的代价对两条路相同。',{},['fromTop','fromLeft']]],
    [[9,'min 选中左方的 5，再加本格代价 4。',{},['fromLeft','cell']],
     [9,'输出最小累计代价。',{out:true},['fromLeft>out','cell>out']]]
  );

  traceLesson(27,
    [[7,'还没考虑任何房屋，两个历史最优值都为 0。',{twoBack:0,previous:0}]],
    ...[[4,0,0],[1,0,4],[4,4,4]].map(([value,a,b],i)=>{
      const best=Math.max(b,a+value);
      return [
        [8,'考虑第 '+(i+1)+' 间屋子的金额。',{value,best:null}],
        [10,'跳过能保留 '+b+'，选中可得 '+a+' + '+value+'，取较大值。',{best},['previous>best','twoBack>best','value>best']],
        [11,'先保存上一轮的 previous，再更新本轮最优值。',{twoBack:b,previous:best},['previous>twoBack','best>previous']],
        [12,'输出截至这间屋子的最优值。',{out:['4 ','4 4 ','4 4 8 '][i]},'best>out']
      ];
    })
  );

  traceLesson(28,
    [[10,'用有序映射按词统计次数。',{'map:freq':{}}],
     [11,'第一次遇到 red。',{word:'red','map:freq':{red:1}},'word>freq.red'],
     [11,'第一次遇到 blue。',{word:'blue','map:freq':{blue:1,red:1}},'word>freq.blue']],
    [[11,'再次遇到 blue。',{word:'blue','map:freq':{blue:2,red:1}},'word>freq.blue'],
     [11,'red 的次数也增加到 2。',{word:'red','map:freq':{blue:2,red:2}},'word>freq.red'],
     [12,'准备把两个词按频数排序。',{word:null,'array:words':['red','blue']}]],
    [[13,'比较器通过引用访问同一张频数表。',{},'freq'],
     [15,'两个频数相同，不能按次数决定先后。',{},['freq.blue','freq.red']],
     [16,'按字典序比较，blue 排在 red 前。',{},['words[0]','words[1]']],
     [13,'sort 完成原地排序。',{'array:words':['blue','red']}],
     [18,'先输出序列首项 blue。',{'ref:word':'words[0]',out:'blue '},'words[0]>out'],
     [18,'再输出第二项 red。',{'ref:word':'words[1]',out:'blue red '},'words[1]>out']]
  );

  traceLesson(29,
    [[8,'还需要两个 a 和一个 b。',{'map:need':{a:2,b:1}}],
     [9,'按出现次数统计，共缺三个词。',{missing:3}]],
    ...['a','b','a'].map((word,i)=>[
      [10,'把 '+word+' 加入窗口。',{word}],
      [12,'这个词还有缺口，总缺口减一。',{missing:2-i},'need.'+word+'>missing'],
      [13,'同步扣减 '+word+' 的需求量。',{'map:need':[{a:1,b:1},{a:1,b:0},{a:0,b:0}][i]},'word>need.'+word],
      [13,'输出当前还缺少的总次数。',{out:['2 ','2 1 ','2 1 0 '][i]},'missing>out']
    ])
  );


  // 类、对象和函数调用。调用栈只展开要观察的用户函数。
  traceLesson(30,
    [[13,'用实参 2 和 5 构造 first。',{a:2,b:5,'call:调用栈':['main','Point(2, 5)']}],
     [10,'初始化列表分别给 x 和 y 赋初值。',{'object:first':{x:2,y:5}},['a>first.x','b>first.y']]],
    [[13,'第一个构造函数返回，再构造 second。',{a:8,b:1,'call:调用栈':['main','Point(8, 1)']}],
     [10,'初始化第二个对象自己的成员，first 不变。',{'object:second':{x:8,y:1}},['a>second.x','b>second.y']]],
    [[14,'先通过 first 调用只读成员函数。',{a:null,b:null,'ref:this':'first','call:调用栈':['main','first.print()']}],
     [11,'读取 first 的两个成员。',{out:'2 5 '},['first.x>out','first.y>out']],
     [14,'第二次调用中，this 改为指向 second。',{'ref:this':'second','call:调用栈':['main','second.print()']}],
     [11,'成员函数相同，读到的是第二个点的坐标。',{out:'2 5 8 1 '},['second.x>out','second.y>out']]]
  );

  traceLesson(31,
    [[6,'类的静态成员由所有实例共享，初值为 0。',{live:0}]],
    [[15,'进入 main，开始构造外层对象 a。',{a:'构造中'}],
     [7,'执行默认构造函数，共享计数加一。',{a:'存活',live:1},'a>live'],
     [15,'第一次读取静态成员。',{out:'1 '},'live>out']],
    [[16,'进入花括号内的作用域，创建 b。',{b:'构造中'}],
     [7,'又一次默认构造，a 与 b 同时存活。',{b:'存活',live:2},'b>live'],
     [16,'还在内层作用域，输出 2。',{out:'1 2 '},'live>out']],
    [[11,'离开内层，b 的析构函数先执行，计数减一。',{b:'析构中',live:1},'b>live'],
     [17,'只剩 a，第三次输出 1。',{b:null,out:true},'live>out'],
     [11,'main 结束时才析构 a。计数回到 0，没有新输出。',{a:'析构中',live:0},'a>live'],
     [18,'所有局部 Point 都已销毁。',{a:null}]]
  );

  traceLesson(32,
    [[9,'整数字面量 2 的类型是 int。',{实参:2}]],
    [[5,'精确匹配 show(int)，向流写入 int 和空格。',{'call:调用栈':['main','show(int)'],out:'int '},'实参>out']],
    [[11,'第二次使用浮点字面量 2.0，类型是 double。',{实参:'2.0','call:调用栈':['main']}],
     [6,'改为调用 show(double)。',{'call:调用栈':['main','show(double)'],out:'int double '},'实参>out']]
  );

  traceLesson(33,
    [[12,'执行 Item a，开始创建第一个对象。',{a:'构造中'}],
     [7,'默认构造函数输出 new。',{a:'存活',out:'new '},'a>out']],
    [[12,'Item b=a 是初始化，此时还没有现成的 b。',{b:'构造中'},'a>b'],
     [9,'调用拷贝构造函数，输出 copy。',{b:'存活',out:'new copy '},'a>b']],
    [[12,'现在两者已存在，再执行 b=a。',{'ref:this':'b'},['a','b']],
     [10,'调用拷贝赋值运算符，输出 assign，返回 b 的引用。',{out:'new copy assign '},['a>b','this']]]
  );

  traceLesson(34,
    [[11,'按成员声明顺序初始化两个点。',{'object:a':{x:2,y:-1},'object:b':{x:0,y:4}}]],
    [[12,'a 是调用对象，形参 rhs 取得 b 的副本。',{'ref:this':'a','object:rhs':{x:0,y:4}},'b>rhs']],
    [[9,'分别相加，横坐标为 2 + 0，纵坐标为 −1 + 4。',{'object:sum':{x:2,y:3}},['a.x>sum.x','rhs.x>sum.x','a.y>sum.y','rhs.y>sum.y']],
     [13,'先输出原来的 a.x，再输出新点的两个分量。',{'ref:this':null,'object:rhs':null,out:true},['a.x>out','sum.x>out','sum.y>out']]]
  );

  traceLesson(35,
    [[11,'创建 Box 实例。',{'object:box':{w:'?',h:'?'}}],
     [10,'按成员默认初值设置宽和高。',{'object:box':{w:2,h:3}}]],
    [[13,'基类引用 shape 绑定到现有的 box，没有复制对象。',{'ref:shape':'box'},'box>shape']],
    [[14,'通过基类引用调用虚函数，按实际类型进入 Box 的重写版本。',{'call:调用栈':['main','Box::area()'],'ref:this':'box'},'shape>this']],
    [[10,'从当前对象读取宽和高，返回两者的乘积。',{返回值:6},['box.w>返回值','box.h>返回值']],
     [14,'调用结束，输出面积。',{'call:调用栈':['main'],'ref:this':null,out:true},'返回值>out'],
     [7,'离开 main，销毁 Box 的派生部分后执行基类析构。',{'ref:shape':null,'object:box':null,'call:调用栈':['main','~Shape()'],返回值:null}]]
  );

  traceLesson.extension(36,
    [[10,'第一次调用的两个实参都是整数，推导 T 为 int。',{T:'int',a:4,b:7}],
     [6,'4 < 7 成立，返回 b。',{返回值:7},'b>返回值'],
     [10,'先输出整数结果和分隔空格。',{a:null,b:null,out:'7 '},'返回值>out']],
    [[10,'第二次调用的两个实参都是 double。',{T:'double',a:1.5,b:2.5,返回值:null}],
     [6,'1.5 < 2.5 成立，再次选择 b。',{返回值:2.5},'b>返回值'],
     [10,'输出浮点结果，本例的两个调用都能完成类型推导。',{a:null,b:null,out:true},'返回值>out']]
  );

  traceLesson(37,
    [[15,'构造计数器 c。',{'object:c':{value:'?'}}],
     [7,'成员 value 的初值为 3。',{'object:c':{value:3}}],
     [15,'调用计数器的 compare。',{},'c'],
     [8,'进入成员函数，this 指向 c。',{'ref:this':'c'},'c>this'],
     [9,'live 捕获 this 指针，以后通过它访问原对象。',{'ref:live':'c'},'this>live'],
     [11,'snapshot 捕获 *this，保留此时的对象副本。',{'object:snapshot':{value:3}},'c>snapshot']],
    [[12,'通过当前对象把 value 改为 6，副本没有变化。',{'object:c':{value:6}},'this>c.value']],
    [[9,'调用 live，沿捕获的指针读到 6。',{返回值:6},'c.value>返回值'],
     [12,'先输出原对象的值。',{out:'6 '},'返回值>out'],
     [11,'再调用 snapshot，读出副本中的 3。',{返回值:3},'snapshot.value>返回值'],
     [12,'把第二次调用的结果接在后面。',{out:true},'返回值>out']]
  );

  traceLesson.extension(38,
    [[8,'初始化三个元素，两个 5 都应保留。',{'array:a':[5,2,5]}],
     [10,'比较器在 x > y 时返回真，5 应排在 2 前。',{},['a[1]','a[2]']]],
    [[10,'sort 按这一规则将数组排为降序。',{'array:a':[5,5,2]}],
     ...printLoop(11,'x',[5,5,2],'a')]
  );

  traceLesson(39,
    [[12,'x 和 y 是调用者的两个实际变量。',{x:1,y:9}]],
    [[13,'把两个变量传给 swapValues。',{'call:调用栈':['main','swapValues(x, y)']}],
     [7,'引用形参直接绑定到实参。',{'ref:a':'x','ref:b':'y'},['x>a','y>b']]],
    [[8,'交换 a 和 b 引用的两个值，绑定关系不变。',{x:9,y:1},['a','b','x','y']],
     [14,'函数返回后，主函数读到的值已经交换。',{'call:调用栈':['main'],'ref:a':null,'ref:b':null,out:true},['x>out','y>out']]]
  );

  // 容器的大小、访问次序与失效
  traceLesson(43,
    [[7,'先创建一个没有元素的 vector。',{'array:a':[],size:0}]],
    [[7,'reserve 只预留空间，保证容量至少为 4。',{capacity:'≥ 4'},'a'],
     [8,'保存预留后的实际容量，具体数值由实现决定。',{oldCapacity:'≥ 4'},'capacity>oldCapacity'],
     [9,'尚未插入元素，输出大小 0。',{out:'0 '},'size>out']],
    [[11,'在已有空间内插入第一个元素，容量无需改变。',{'array:a':[7],size:1},'a[0]>size'],
     [12,'输出新大小和容量比较的结果，两者都为 1。',{out:true},['size>out','capacity>out','oldCapacity>out']]]
  );

  {
    // 堆展示满足堆序的一种布局，front / top 的取值与内部等价布局无关。
    const keys=['queue:fifo','stack:lifo','heap:large','heap:small'];
    const orders=[[4,1,3],[3,1,4],[4,3,1],[1,3,4]];
    const init=keys.map((key,i)=>[10+i,'创建空的'+['队列','栈','大顶堆','小顶堆'][i]+'。',{[key]:[]}]);
    const pushed=[4,1,3].map((x,i)=>{
      const order=[4,1,3].slice(0,i+1);
      return [
        [14,'取下一个要插入的数 '+x+'。',{x}],
        [15,'从队尾加入，最先进入的仍在队首。',{'queue:fifo':[...order]},'x>fifo['+i+']'],
        [16,'把新元素压在栈顶。',{'stack:lifo':[...order]},'x>lifo['+i+']'],
        [17,'大顶堆调整后，堆顶保持为 4。',{'heap:large':[...order]},'x>large['+i+']'],
        [18,'小顶堆让最小的元素位于堆顶。',{'heap:small':i?[1,4,3].slice(0,i+1):[4]},'x>small['+(i===1?0:i)+']']
      ];
    });
    const drain=[];
    let out='';
    keys.forEach((key,i)=>{
      const name=key.split(':')[1],line=21+2*i;
      for(const [j,value] of orders[i].entries()){
        const index=i===1?2-j:0;
        out+=value+' ';
        drain.push([line,'读出'+['队首','栈顶','最大值','最小值'][i]+' '+value+'。',{x:null,out},name+'['+index+']>out']);
        const left=orders[i].slice(j+1);
        drain.push([line,'弹出刚输出的元素。',{[key]:i===1?left.reverse():left}]);
      }
      if(i<3){
        out+='\n';
        drain.push([line+1,'这一行输出完毕，换行。',{out}]);
      }
    });
    traceLesson(44,[...init,...pushed[0]],pushed[1],[...pushed[2],...drain]);
  }

  traceLesson(45,
    [[8,'准备一个空栈，先假定括号串合法。',{'stack:open':[],valid:true}]],
    [[9,'读取外层左括号。',{c:'('}],
     [10,'压入第一个左括号。',{'stack:open':['(']},'c>open[0]'],
     [9,'读取内层左括号。',{c:'('}],
     [10,'新的左括号成为栈顶。',{'stack:open':['(','(']},'c>open[1]']],
    ...[1,0].map(n=>[
      [9,'读到'+(n?'第一个':'第二个')+'右括号。',{c:')'}],
      [10,'当前字符不是左括号。',{},'c'],
      [12,'栈非空，有左括号可以匹配。',{},'open['+n+']'],
      [13,n?'弹掉内层左括号，完成第一对。':'弹掉外层左括号，完成第二对。',{'stack:open':n?['(']:[]}],
      ...(!n?[[15,'扫描结束，valid 为真且栈为空，输出 1。',{c:null,out:true},['open>out','valid>out']]]:[])
    ])
  );

  traceLesson(46,
    [[8,'创建按键升序排列的映射。',{'map:count':{}}],
     [9,'pear 首次出现，计数从 0 加到 1。',{word:'pear','map:count':{pear:1}},'word>count.pear']],
    [[9,'加入 apple。按键顺序，它在 pear 前面。',{word:'apple','map:count':{apple:1,pear:1}},'word>count.apple']],
    [[9,'再次读到 pear，更新原来的计数。',{word:'pear','map:count':{apple:1,pear:2}},'word>count.pear'],
     [11,'遍历的第一项是 apple 和它的频数。',{word:null,'object:entry':{first:'apple',second:1},out:'apple 1 '},['count.apple>entry.second','entry>out']],
     [11,'接着输出 pear 和它的频数。',{'object:entry':{first:'pear',second:2},out:'apple 1 pear 2 '},['count.pear>entry.second','entry>out']]]
  );

  traceLesson(47,
    [[7,'两个偶数连续出现。',{'array:a':[2,4,7]}],
     [8,'从首项开始检查。',{'ref:it':'a[0]'}]],
    [[10,'2 是偶数，删除它。erase 返回的新迭代器指向补上来的 4。',{'array:a':[4,7],'ref:it':'a[0]'},'a[0]>it']],
    [[8,'还未到达 end，不提前递增 it。',{},'it'],
     [10,'4 也是偶数，删除后 it 指向 7。',{'array:a':[7],'ref:it':'a[0]'},'a[0]>it']],
    [[8,'当前迭代器仍可解引用。',{},'it'],
     [10,'7 除以 2 有余数，不删除。',{},'a[0]'],
     [11,'手动递增，抵达尾后位置。',{'ref:it':'end'}],
     [8,'it 等于 end，先退出再遍历。',{},'it'],
     [13,'输出唯一保留的元素。',{'ref:it':null,x:7,out:'7 '},'a[0]>out']]
  );


  // 以下并发练习用顺序程序检查事件日志或模拟调度，不创建实际线程。
  {
    function read(x,want){
      const target=x<=2?'nextA':'nextB';
      return [
        [7,'从日志中取出 '+x+'。',{x,'ref:next':null}],
        [9,'按编号选择来源，next 成为 '+target+' 的别名。',{'ref:next':target},target+'>next'],
        [10,'实际值和期待值都是 '+want+'，ok 保持为真。',{},['x','next']],
        [11,'通过引用递增 '+target+'，另一条序列不动。',{['thread:'+target]:want+1},'next>'+target]
      ];
    }
    traceLesson(48,
      [[6,'A 从 1 开始，B 从 3 开始，先假定日志合法。',{'thread:nextA':1,'thread:nextB':3,ok:true}]],
      read(3,3),read(1,1),
      [...read(4,4),...read(2,2),
       [13,'两个来源各自的顺序都正确。',{x:null,'ref:next':null,out:true},'ok>out']]
    );
  }

  traceLesson(49,
    [[6,'把共享计数的初值设为 0。',{count:0}]],
    [[8,'先保存 A 读取的值。',{'thread:readA':0},'count>readA'],
     [8,'写回前 B 也读到同一个 0。',{'thread:readB':0},'count>readB']],
    [[9,'模拟 A 将自己的旧值加一后写回。',{count:1},'readA>count']],
    [[10,'B 仍用之前读到的 0 计算，写回的也是 1。',{count:1},'readB>count'],
     [11,'两次写回只增加了一次计数。',{out:true},'count>out']]
  );

  traceLesson.extension(50,
    [[6,'用读者数和写者标记描述当前锁状态。',{readers:2,'lock:writer':false}]],
    [[7,'没有写者独占，允许增加读者。',{canRead:true},'writer>canRead'],
     [9,'写者还要求读者数为 0，当前不满足。',{canWrite:false},['writer>canWrite','readers>canWrite']],
     [10,'分别输出允许读、允许写的判断结果。',{out:true},['canRead>out','canWrite>out']]]
  );

  traceLesson(51,
    [[8,'任务完成顺序与编号顺序不同。',{'array:ids':[2,1,0]}]],
    [[10,'升序排列，便于逐项核验。',{'array:ids':[0,1,2]}],
     [11,'先假设每个编号恰好出现一次。',{ok:true}],
     [12,'第 0 格是 0，未发现异常。',{i:0},'ids[0]']],
    [[12,'第 1 格是 1，编号相符。',{i:1},'ids[1]'],
     [12,'第 2 格是 2，仍然相符。',{i:2},'ids[2]'],
     [13,'检查结束，输出 true 对应的 1。',{i:null,out:true},'ok>out']]
  );

  traceLesson(52,
    [[8,'截止时刻为 7，−1 表示尚未就绪。',{deadline:7,readyAt:-1}],
     [9,'按顺序给出两次检查的时间和条件值。',{'array:events':['(3, false)','(7, true)']}]],
    [[10,'复制第一次事件。',{'object:e':{first:3,second:false}},'events[0]>e'],
     [12,'时刻 3 未超时，但条件是假，继续检查。',{},['e.first','deadline','e.second']]],
    [[10,'复制截止时刻的事件。',{'object:e':{first:7,second:true}},'events[1]>e'],
     [12,'7 ≤ 7 成立且条件为真，记录时间后 break。',{readyAt:7},'e.first>readyAt'],
     [14,'输出首次就绪的时间。',{'object:e':null,out:true},'readyAt>out']]
  );

  traceLesson(53,
    [[7,'设置达标线，恰好等于 0.5 也算达标。',{threshold:0.5}],
     [8,'按任务编号预留两个整数槽，初值都是 0。',{'array:results':[0,0]}]],
    [[10,'任务 1 先完成。0.4 未达标，明确写入 0。',{'array:results':[0,0]},'threshold>results[1]']],
    [[11,'任务 0 后完成。0.5 达标，写入 1。',{'array:results':[1,0]},'threshold>results[0]']],
    printLoop(12,'r',[1,0],'results')
  );

  traceLesson(54,
    [[8,'先按任务总数创建两个 long long 槽位。',{'array:results':[0,0]}]],
    [[9,'第一个返回的是任务 1，参数为 4。',{'object:job':{first:1,second:4}}],
     [11,'从 1LL 开始做长整型乘法，把 4 的平方写进下标 1。',{'array:results':[0,16]},'job.second>results[1]']],
    [[9,'任务 0 随后返回，参数是 −2。',{'object:job':{first:0,second:-2}}],
     [11,'两个负数相乘得到正数 4，写进下标 0。',{'array:results':[4,16]},'job.second>results[0]'],
     ...printLoop(13,'x',[4,16],'results')]
  );

  traceLesson(55,
    [[7,'按任务编号设置四个独立的计数槽。',{'array:count':[0,0,0,0]}]],
    [[8,'登记 A 领取的任务 0。',{id:0,'array:count':[1,0,0,0]},'id>count[0]'],
     [8,'登记 A 领取的任务 2。',{id:2,'array:count':[1,0,1,0]},'id>count[2]']],
    [[10,'登记 B 领取的任务 1。',{id:1,'array:count':[1,1,1,0]},'id>count[1]'],
     [10,'B 又领了任务 2，对应槽增加到 2，任务 3 仍为 0。',{id:2,'array:count':[1,1,2,0]},'id>count[2]'],
     ...printLoop(11,'hits',[1,1,2,0],'count')]
  );

  traceLesson.extension(57,
    [[9,'在 main 中创建派生类对象。',{'object:child':{value:'?'}}],
     [6,'先初始化基类子对象的受保护成员。',{'object:child':{value:4}},'child.value']],
    [[9,'main 通过公开的 read 调用访问数据。',{'ref:this':'child'}],
     [8,'派生类成员函数可以读取本对象继承的 value。',{返回值:4},'child.value>返回值'],
     [9,'调用返回，输出读取结果。',{'ref:this':null,out:true},'返回值>out']]
  );

  traceLesson.extension(58,
    [[5,'声明 f 接受一个 int，返回 int。',{声明:'int f(int)'}],
     [7,'签名与声明一致，这一行给同一个函数提供定义。',{},'声明']],
    [[10,'从 main 调用 f，实参是 2。',{x:2,'call:调用栈':['main','f(2)']}],
     [7,'形参 x 加一，返回 3。',{返回值:3},'x>返回值'],
     [10,'回到调用处，把返回值写入输出流。',{x:null,'call:调用栈':['main'],out:true},'返回值>out']]
  );

  traceLesson(59,
    [[6,'外部整数 x 的初值为 5。',{x:5}],
     [8,'按值捕获，在闭包中保存一份独立的 x。',{'object:add':{x:5}},'x>add.x']],
    [[9,'先调用 add()。',{},'add'],
     [8,'mutable 允许修改捕获的副本。加二后返回 7。',{'object:add':{x:7}},'add.x']],
    [[9,'先输出闭包返回的值。',{out:'7 '},'add.x>out'],
     [9,'再读取外部的 x，它仍然是 5。',{out:true},'x>out']]
  );

  traceLesson(60,
    [[10,'右值引用绑定到临时整数 3，它的寿命延长到 r 的作用域末尾。',{临时整数:3,'ref:r':'临时整数'}]],
    [[12,'直接使用具名的 r，表达式是左值。',{实参:'左值'},'r>实参'],
     [6,'选择 int& 版本，输出 L。',{out:'L '},'实参>out']],
    [[12,'move(r) 得到将亡值，未改变整数本身。',{实参:'将亡值'},'r>实参'],
     [7,'选择 int&& 版本，输出 R。',{out:'L R '},'实参>out']]
  );

  traceLesson(64,
    [[7,'创建空的有序映射。',{'map:counts':{}}]],
    [[8,'find 查找 7，找不到时返回 end，返回值被丢弃。',{},'counts'],
     [8,'查找不插入新键，大小为 0。',{out:'0 '},'counts>out']],
    [[10,'下标访问创建键 7，对应整数值初始化为 0。',{'map:counts':{7:0}},'counts.7'],
     [10,'现在有一条记录。',{out:true},'counts>out']]
  );

  {
    const graph=active=>({nodes:['0','1','2'],edges:[[0,1],[1,2]],directed:true,active});
    traceLesson(65,
      [[8,'两条有向边记录获取锁的先后约束。',{'graph:edges':graph([])}],
       [9,'给出各锁入度，初始化就绪队列。',{'array:degree':[0,1,1],'queue:ready':[]}],
       [10,'节点 0 没有前驱，先入队。',{i:0,'queue:ready':[0]},'degree[0]>ready[0]'],
       [10,'节点 1 仍有前驱。',{i:1},'degree[1]'],
       [10,'节点 2 也有前驱。',{i:2},'degree[2]'],
       [11,'移除数量从 0 开始。',{i:null,removed:0}]],
      ...[0,1,2].map(u=>[
        [12,'队首有一个入度为 0 的节点。',{u:null,v:null},'ready[0]'],
        [13,'移除节点 '+u+'，累计数量加一。',{u,'graph:edges':graph([u]),'queue:ready':[],removed:u+1},'u>removed'],
        ...(u<2?[[15,'后继 '+(u+1)+' 的入度降到 0，加入队尾。',{v:u+1,'array:degree':u?[0,0,0]:[0,0,1],'queue:ready':[u+1]},'degree['+(u+1)+']>ready[0]']]:
          [[15,'节点 2 没有后继。',{},'edges[2]'],
           [12,'就绪队列为空，结束处理。',{u:null},'ready'],
           [17,'三个节点都被移除，输出移除数 3。',{out:true},'removed>out']])
      ])
    );
  }

  traceLesson.extension(66,
    [[6,'清空高于阈值、低于阈值的两个计数器。',{high:0,low:0}]],
    ...[0.4,0.5,0.8].map(score=>[
      [7,'读取分数 '+score+'。',{score}],
      [9,score===0.5?'两个严格比较都为假，本次不增加计数。':score<0.5?'只有 score < 0.5 成立，low 加一。':'只有 score > 0.5 成立，high 加一。',
        {high:score>0.5?1:0,low:1},['score>high','score>low']]
    ]),
    [[11,'输出高分数目和低分数目。这段示例不执行排序。',{score:null,out:true},['high>out','low>out']]]
  );

  traceLesson(67,
    [[10,'调用处写的是整数 3 和浮点数 2.5，类型不同。',{实参1:3,实参2:2.5}]],
    [[10,'显式指定 T 为 double，整数 3 转为 3.0 后传递。',{T:'double',a:'3.0',b:2.5},['实参1>a','实参2>b']]],
    [[6,'3.0 < 2.5 为假，选择 a。',{实参1:null,实参2:null,返回值:3},'a>返回值'],
     [10,'默认浮点格式省略末尾的 .0。',{a:null,b:null,out:true},'返回值>out']]
  );

  traceLesson.extension(68,
    [[6,'给定对象寿命 [1,8) 和借用区间 [3,8)。',{birth:1,end:8,startUse:3,endUse:8}],
     [8,'起点不早于出生，终点不晚于寿命末尾，区间被覆盖。',{covered:true},['birth>covered','startUse>covered','endUse>covered','end>covered']]],
    [[9,'本次模型没有同步保护。',{'lock:synchronized':false}],
     [10,'先输出寿命检查结果。',{birth:null,end:null,startUse:null,endUse:null,out:'1 '},'covered>out'],
     [10,'再同时检查寿命和同步，结果为假。',{out:true},['covered>out','synchronized>out']]]
  );


  // 经典习题：逐个读数，保持迄今的最值、计数或位状态。
  {
    let low=8,best=0,out='0';
    const days=[3,6,2,9].map(today=>{
      const profit=today-low;
      best=Math.max(best,profit);
      low=Math.min(low,today);
      out+=' '+best;
      return [
        [9,'读到今天的股价 '+today+'。',{today}],
        [11,'按此前最低价买入，今天卖出的利润是 '+profit+'，和历史最佳取较大值。',{best},['today>best','low>best']],
        [12,'把今天计入可买入的日期，最低价为 '+low+'。',{low},'today>low'],
        [13,'在空格后输出目前的最高利润。',{out},'best>out']
      ];
    });
    traceLesson(69,
      [[7,'第一天的买价是 8，还没有利润。',{low:8,best:0}],
       [8,'先输出第一天的结果。',{out:'0'},'best>out']],...days);
  }

  {
    const numbers=[6,3,6,8,8],bits=x=>x.toString(2).padStart(4,'0');
    let result=0,out='';
    const steps=numbers.map((x,i)=>{
      const prev=bits(result);
      result^=x;
      out+=result+' ';
      return [
        [8,'取出 '+x+'，低四位为 '+bits(x)+'。',{x},'numbers['+i+']>x'],
        [9,prev+' 与 '+bits(x)+' 逐位异或，不同位得 1。',{result,'bits:低四位':bits(result)},['x>result','result>低四位']],
        [10,'按十进制输出当前结果。',{out},'result>out']
      ];
    });
    traceLesson(70,
      [[6,'用 0 开始累积异或。',{result:0,'bits:低四位':'0000'}],
       [7,'两个 6 不相邻，两个 8 相邻。',{'array:numbers':numbers}]],
      steps[0],steps[1],steps[2],[...steps[3],...steps[4]]);
  }

  {
    const scores=[2,1,2,4,2],seen=Array(11).fill(0);
    const init=[
      [6,'把分数 0 到 10 的出现次数都置零。',{'array:seen':[...seen]}],
      [7,'从左到右处理五条鱼。',{'array:scores':scores}]
    ];
    let out='';
    const fish=scores.map((score,k)=>{
      let lower=0;
      const beats=[
        [8,'当前鱼的评分为 '+score+'。',{score,lower:null},'scores['+k+']>score'],
        [9,'清空这条鱼左侧的低分计数。',{lower}]
      ];
      for(let i=0;i<score;i++){
        lower+=seen[i];
        beats.push([11,'分数 '+i+' 小于 '+score+'，累加已有的 '+seen[i]+' 条。',{i,lower},'seen['+i+']>lower']);
      }
      out+=lower+' ';
      beats.push([12,'同分不计入，输出 '+lower+'。',{i:null,out},'lower>out']);
      seen[score]++;
      beats.push([13,'把当前鱼登记到对应分数，供右侧的鱼查询。',{'array:seen':[...seen]},'score>seen['+score+']']);
      return beats;
    });
    traceLesson(71,[...init,...fish[0]],...fish.slice(1));
  }

  {
    let yesterday=2,run=1,best=1;
    const days=[4,4,5,7,1,3].map(today=>{
      const up=today>yesterday;
      run=up?run+1:1;
      best=Math.max(best,run);
      yesterday=today;
      return [
        [8,'读入下一天的温度 '+today+'。',{today}],
        [9,up?'严格升温，连续天数加一。':'没有严格升温，进入 else。',up?{run}:{},up?['today>run','yesterday>run']:['today','yesterday']],
        ...(up?[]:[[10,'从今天重新计算，段长重置为 1。',{run}]]),
        [11,'比较当前段和历史最长段，保留较长的天数。',{best},'run>best'],
        [12,'为下一轮保存今天的温度。',{yesterday},'today>yesterday']
      ];
    });
    traceLesson(72,
      [[7,'首日温度是 2，当前段和最长段都只有一天。',{yesterday:2,run:1,best:1}]],
      days[0],days[1],[...days[2],...days[3]],
      [...days[4],...days[5],[14,'遍历完毕，最长连续升温段有三天。',{today:null,out:true},'best>out']]);
  }

  traceLesson(73,
    [[7,'创建空的有序集合。',{'set:values':[]}],
     [8,'插入第一个不重复的数。',{'set:values':[12]}]],
    [[9,'插入 4 和 7，按从小到大的遍历顺序展示。',{'set:values':[4,7,12]}]],
    [[10,'4 和 12 都已存在，元素数量不变。',{},['values[0]','values[2]']]],
    [[11,'1 比当前所有元素都小，遍历时首先遇到它。',{'set:values':[1,4,7,12]},'values[0]'],
     ...printLoop(12,'x',[1,4,7,12],'values')]
  );

  {
    const seen={a:false,b:false,c:false};
    let count=0,out='';
    const init=[
      [7,'128 个标记初始均为假，这里只展示会访问的字符。',{'map:seen':{...seen}}],
      [8,'不同字符数从 0 开始。',{count}]
    ];
    const chars=[...'cabca'].map(c=>{
      const cell='seen.'+c;
      const beats=[
        [9,'按字节遍历，遇到字符 '+c+'。',{c}],
        [11,seen[c]?'这个字符已出现，跳过计数。':'这个字符还没有出现过。',{},'c>'+cell]
      ];
      if(!seen[c]){
        seen[c]=true;
        beats.push([12,'将 '+c+' 的标记置为真。',{'map:seen':{...seen}},cell],
          [13,'种类数加一。',{count:++count},cell+'>count']);
      }
      out+=count+' ';
      beats.push([15,'输出目前见过的不同字符数。',{out},'count>out']);
      return beats;
    });
    traceLesson(74,[...init,...chars[0]],[...chars[1],...chars[2]],[...chars[3],...chars[4]]);
  }

  traceLesson.extension(75,
    [[6,'从一对相邻的数 1 和 2 出发。',{a:1,b:2}]],
    [[8,'先把两项之和保存在 next，避免覆盖旧值。',{next:3},['a>next','b>next']],
     [8,'旧的后一项成为新的前一项。',{a:2},'b>a'],
     [8,'把刚保存的和写入 b。',{b:3},'next>b'],
     [9,'本次只滚动一次，输出新的一对。',{out:true},['a>out','b>out']]]
  );

  traceLesson.extension(76,
    [[7,'在有序数组的左闭右开区间 [0,4) 中查找 6。',{'array:a':[2,4,8,13],key:6,lo:0,hi:4}],
     [8,'取中点下标 2。',{mid:2},['lo>mid','hi>mid']]],
    [[10,'中点值 8 不小于 6，进入 else。',{},['mid>a[2]','key']],
     [10,'把右边界缩到 mid，保留左侧区间。',{hi:2},'mid>hi'],
     [11,'示例只做一次比较，输出更新后的两个边界。',{out:true},['lo>out','hi>out']]]
  );

  traceLesson.extension(77,
    [[7,'已知上一个结尾的最大和与历史最优都是 4。',{ending:4,best:4}],
     [7,'新加入的数为负一。',{x:-1}]],
    [[9,'重开只能得到 −1，接在前段后得到 3，选择续接。',{ending:3},['x>ending']],
     [10,'先输出以当前元素结尾的最大和。',{out:'3 '},'ending>out'],
     [10,'历史最佳 4 更大，把比较结果直接送到输出流。',{out:true},['ending>out','best>out']]]
  );


  function printGrid(line,name,rows,source){
    const beats=[];
    let out='';
    rows.forEach((row,r)=>{
      beats.push([line,'用常量引用遍历第 '+(r+1)+' 行。',{行号:r},source+'['+r+',0]']);
      row.forEach((value,c)=>{
        out+=value+' ';
        beats.push([line+1,'输出当前格子和空格。',{[name]:value,out},[source+'['+r+','+c+']>'+name,name+'>out']]);
      });
      out+='\n';
      beats.push([line+2,'这一行结束，换行。',{[name]:null,out}]);
    });
    return beats;
  }
  {
    const image=[[1,1,0],[0,1,1]],dr=[0,0,1,-1],dc=[1,-1,0,0];
    const start=[
      [9,'载入 2 行 3 列的像素值。',{'grid:image':copyGrid(image)}],
      [10,'保存起点原色 1，目标颜色是 9。',{original:1,color:9},'image[0,0]>original'],
      [11,'读取边界，合法行号是 0、1，列号是 0、1、2。',{rows:2,cols:3}],
      [12,'本例依次向右、左、下、上检查。',{rows:null,cols:null,'array:dr':dr,'array:dc':dc}],
      [13,'创建空的先进先出队列。',{'queue:q':[]}]
    ];
    image[0][0]=9;
    const mark=[
      [14,'新旧颜色不同，进入染色分支。',{'array:dr':null,'array:dc':null},['original','color']],
      [15,'先染起点，以后不会再次将它入队。',{'grid:image':copyGrid(image)},'color>image[0,0]'],
      [16,'将起点放在队首。',{'queue:q':['(0, 0)']},'image[0,0]>q[0]']
    ];
    const [first,second,third,last]=flood('image',image,dr,dc,18,9);
    const print=printGrid(29,'pixel',image,'image');
    Object.assign(print[0][2],{original:null,color:null,'queue:q':null});
    traceLesson(78,start,mark,first,second,[...third,...last,...print]);
  }

  traceLesson.extension(79,
    [[8,'固定锯片高度 6，累计木材量从 0 开始。',{h:6,sum:0}]],
    [[10,'树高 3，低于锯片，只能贡献 0。',{x:3,sum:0},['x>sum','h>sum']],
     [10,'树高 8，贡献 8 − 6 = 2。',{x:8,sum:2},['x>sum','h>sum']],
     [10,'树高 10，再贡献 4，合计 6。',{x:10,sum:6},['x>sum','h>sum']],
     [11,'这里输出的是锯出的总量。',{x:null,out:true},'sum>out']]
  );

  {
    const best=Array(6).fill(0);
    let out='';
    const init=[
      [8,'用下标表示可用时间，所有预算的初始价值均为零。',{'array:best':[...best]}],
      [9,'定义按引用更新 best 的函数，调用时再执行循环。',{},'best']
    ];
    function take(line,time,value){
      const beats=[
        [line,'传入一株药材，耗时 '+time+'，价值 '+value+'。',{time,value}],
        [9,'函数捕获原来的 best，沿用此前所有药材的结果。',{},'best']
      ];
      for(let t=5;t>=time;t--){
        const old=best[t],idx=t-time,alt=best[idx]+value;
        best[t]=Math.max(old,alt);
        beats.push([11,'倒序考虑预算 '+t+'，扣除耗时后剩下 '+idx+'。',{t},'time'],
          [12,'不采得 '+old+'，采下得 '+best[idx]+' + '+value+' = '+alt+'，保留 '+best[t]+'。',
            {'array:best':[...best]},['best['+idx+']>best['+t+']','value>best['+t+']']]);
      }
      const printed=printLoop(14,'x',best,'best',out);
      printed[0][2].t=null;
      out=printed.at(-1)[2].out+'\n';
      beats.push(...printed,[15,'换行，完成本次调用。',{x:null,out}]);
      return beats;
    }
    const first=take(17,2,4),second=take(18,3,5),third=take(19,4,8);
    traceLesson(80,init,first,second.slice(0,4),second.slice(4),third);
  }

  traceLesson.extension(81,
    [[8,'金额 3 已经能用一枚硬币凑出。',{dp3:1}],
     [8,'金额 2 需要两枚硬币。',{dp2:2}]],
    [[10,'比较两种补法，加一枚 3 得 2 枚，加一枚 4 得 3 枚。',{'array:候选':[2,3]},['dp3>候选[0]','dp2>候选[1]']],
     [10,'输出较少的用币数。',{out:true},'候选[0]>out']]
  );

  traceLesson.extension(82,
    [[9,'从下标为 (0, 0) 的格子出发。',{row:0,col:0}]],
    [[11,'沿行方向前进两格。',{y:2},'row>y'],
     [11,'沿列方向前进一格。',{x:1},'col>x'],
     [12,'行坐标 2 小于 3，继续检查列坐标。',{},'y'],
     [12,'列坐标 1 也小于 3，本次落点在棋盘内，输出真值 1。',{out:true},['x>out','y>out']]]
  );

  {
    const a=[[1,2,3],[6,5,4]],length=[[1,1,1],[1,1,1]],order=[0,1,2,5,4,3];
    const dr=[0,0,1,-1],dc=[1,-1,0,0];
    const init=[
      [8,'上排值递增，下排从右向左递增。',{'grid:a':a}],
      [9,'每个格子单独构成一条长度为 1 的路径。',{'grid:length':copyGrid(length)}],
      [10,'按行给六个格子编号。',{'array:order':[0,1,2,3,4,5]}],
      [12,'只对格子编号排序，原矩阵保持不动。',{},'order'],
      [13,'比较时把两个编号还原成行列，再比较格子的值。',{},'a'],
      [12,'排序完成，按格子值从小到大处理。',{'array:order':order},'a>order'],
      [15,'每次依次检查右、左、下、上四个邻格。',{'array:dr':dr,'array:dc':dc}]
    ];
    const cells=order.map((i,k)=>{
      const r=Math.floor(i/3),c=i%3,here='['+r+','+c+']';
      const beats=[
        [16,'按值的顺序取出编号 '+i+'。',{'array:dr':null,'array:dc':null,'object:当前位置':{i},'object:邻格':null},'order['+k+']>当前位置.i'],
        [17,'编号除以 3 得行号，余数是列号，当前值为 '+a[r][c]+'。',{'object:当前位置':{i,r,c}},'当前位置.i>a'+here]
      ];
      for(let d=0;d<4;d++){
        const nr=r+dr[d],nc=c+dc[d],from='['+nr+','+nc+']';
        const neighbor=a[nr]?.[nc],patch={'object:邻格':{d,nr,nc}};
        const side=['右','左','下','上'][d];
        if(neighbor===undefined){
          beats.push([20,'向'+side+'越界，跳过该方向。',patch,'a'+here]);
        }else if(neighbor>=a[r][c]){
          beats.push([21,side+'方的 '+neighbor+' 不小于 '+a[r][c]+'，不能作为前驱。',patch,['a'+from,'a'+here]]);
        }else{
          const old=length[r][c],extend=length[nr][nc]+1;
          length[r][c]=Math.max(old,extend);
          beats.push([18,'轮到向'+side+'检查。',{'object:邻格':{d}},'a'+here],
            [19,'计算相邻格的行列下标。',patch,['当前位置.r>邻格.nr','当前位置.c>邻格.nc']],
            [20,'邻格位于矩阵内。',{},'a'+from],
            [21,neighbor+' 小于 '+a[r][c]+'，可以接到这条路径后面。',{},['a'+from,'a'+here]],
            [22,'比较已有长度 '+old+' 和延伸后的 '+extend+'，取 '+length[r][c]+'。',{'grid:length':copyGrid(length)},'length'+from+'>length'+here]);
        }
      }
      return beats;
    });
    const print=printGrid(25,'n',length,'length');
    Object.assign(print[0][2],{'object:当前位置':null,'object:邻格':null,'array:order':null});
    traceLesson(83,init,cells.slice(0,3).flat(),cells[3],[...cells[4],...cells[5],...print]);
  }

  traceLesson.extension(84,
    [[8,'胃口为 2，手里有尺寸为 3 的饼干。',{appetite:2,biscuit:3}],
     [8,'还没有孩子拿到饼干。',{matched:0}]],
    [[10,'3 ≥ 2，这块饼干符合要求。',{},['biscuit','appetite']],
     [10,'满足的孩子数加一。',{matched:1},['biscuit>matched','appetite>matched']],
     [11,'本次只匹配一对，输出 1。',{out:true},'matched>out']]
  );


  // 并查集、回溯和贪心
  {
    const parent=[0,1,2,3,4];
    let out='';
    const init=[
      [8,'每个点的父节点都是自己，0 号位保留。',{'array:parent':[...parent]}],
      [9,'定义 root，沿父指针一直走到根。',{},'parent'],
      [13,'定义 join，稍后只修改根的父节点。',{},'parent'],
      [16,'定义 ask，稍后比较两个点的根。',{},'parent']
    ];
    function visit(line,x,y,join){
      const name=join?'join':'ask',call=name+'('+x+', '+y+')';
      const stack=['main',call],at=join?14:17,roots={};
      const beats=[
        [line,'调用 '+call+'。',{'call:调用栈':stack,'object:根':null}],
        [at-1,join?'赋值先求右侧 root(y)，再求左侧下标。':'比较的两次查根互不影响，这里先看左侧。',{'object:参数':{x,y}}]
      ];
      for(const arg of join?['y','x']:['x','y']){
        let node=arg==='x'?x:y;
        beats.push([9,'进入 root，局部参数 x 的初值为 '+node+'。',{'call:调用栈':[...stack,'root('+node+')'],x:node},'参数.'+arg+'>x']);
        while(parent[node]!==node){
          const from=node;
          node=parent[node];
          beats.push([10,'父节点不同，沿父指针从 '+from+' 走到 '+node+'。',{x:node},'parent['+from+']>x']);
        }
        roots[arg]=node;
        beats.push([10,'根的父节点指向自身，退出循环。',{},['x','parent['+node+']']],
          [11,'返回根编号 '+node+'。',{'object:根':{...roots}},'x>根.'+arg],
          [at,'回到 '+name+'，保留这次查根的结果。',{'call:调用栈':[...stack],x:null},'根.'+arg]);
      }
      if(join){
        parent[roots.x]=roots.y;
        beats.push([14,'把根 '+roots.x+' 挂到根 '+roots.y+' 下，不改动其他父指针。',{'array:parent':[...parent]},'根.y>parent['+roots.x+']']);
      }else{
        const same=roots.x===roots.y;
        out+=same?'Y ':'N ';
        beats.push([17,same?'根相同，输出 Y。':'根不同，输出 N。',{out},['根.x>out','根.y>out']]);
      }
      return beats;
    }
    traceLesson(85,init,visit(19,1,2,false),
      [...visit(20,1,2,true),...visit(21,2,3,true)],
      [...visit(22,1,3,false),...visit(23,3,4,false)]);
  }

  {
    const path=[],stack=['main'];
    let out='',group=0;
    const groups=[[
      [7,'候选范围是 1 到 4。',{n:4}],
      [8,'用空路径保存当前选择。',{'array:path':[]}],
      [9,'定义递归函数，所有层共享同一条 path。',{},'path'],
      [20,'首次调用从 1 开始选择。',{'call:调用栈':[...stack]}]
    ],[],[],[],[]];
    function search(start){
      stack.push('search('+start+')');
      groups[group].push([9,'进入新一层，从 '+start+' 起尝试。',{start,x:null,'call:调用栈':[...stack]}],
        [10,'路径长度为 '+path.length+(path.length===2?'，已经凑齐两个数。':'，还可以继续选。'),{},'path']);
      if(path.length===2){
        out+=path.join('')+' ';
        groups[group].push([11,'按照路径顺序输出 '+path.join('')+' 和空格。',{out},['path[0]>out','path[1]>out']]);
        stack.pop();
        groups[group].push([12,'到达递归出口，返回选择第二个数的那层。',{'call:调用栈':[...stack],start:path[0]+1,x:path[1]}]);
        return;
      }
      for(let x=start;x<=4;x++){
        if(!path.length)group=x===1?1:4;
        else if(path[0]===1)group=x===2?2:3;
        groups[group].push([14,'本层选择候选 '+x+'。',{start,x}]);
        path.push(x);
        groups[group].push([15,'把 '+x+' 加在路径末尾。',{'array:path':[...path]},'x>path['+(path.length-1)+']'],
          [16,'只从 '+(x+1)+' 开始向后选，避免重复组合。',{},'x']);
        search(x+1);
        if(group===2)group=3;
        if(path.length===1&&x===1)group=4;
        path.pop();
        groups[group].push([17,'回到当前层，撤销选择 '+x+'。',{'array:path':[...path],start,x,'call:调用栈':[...stack]},'path']);
      }
      groups[group].push([14,start>4?'起始值已经大于 4，没有下一项可选。':'候选已用完，结束本层搜索。',{x:5},['x','n']]);
      stack.pop();
    }
    search(1);
    groups[4].push([20,'最外层搜索返回，所有选择已撤销。',{x:null,start:null,'call:调用栈':[...stack]},'path']);
    traceLesson(86,...groups);
  }

  {
    // Ascending order is one legal min-heap layout, not a library storage guarantee.
    const q=[],init=[[9,'建立小顶堆，堆顶始终是当前最轻的一堆。',{'heap:q':[]}]];
    for(const w of [2,3,7,9]){
      q.push(w);
      init.push([10,'放入重量 '+w+'，图示为一种合法堆形。',{w,'heap:q':[...q]},'w>q['+(q.length-1)+']']);
    }
    let total=0,out='';
    init.push([11,'累计合并代价从 0 开始。',{w:null,total}]);
    const rounds=[];
    while(q.length>1){
      const a=q.shift();
      const beats=[
        [12,'堆里至少有两项，还能合并。',{a:null,b:null,merged:null},'q'],
        [13,'读出最小的重量 '+a+'。',{a},'q[0]>a'],
        [14,'弹出第一项，新的最小值来到堆顶。',{'heap:q':[...q]},'q[0]']
      ];
      const b=q.shift(),merged=a+b;
      beats.push([15,'读出第二个重量 '+b+'。',{b},'q[0]>b'],
        [16,'弹出第二项。',{'heap:q':[...q]}],
        [17,'两堆合成一堆，重量为 '+merged+'。',{merged},['a>merged','b>merged']]);
      q.push(merged);
      q.sort((a,b)=>a-b);
      total+=merged;
      out+=total+' ';
      beats.push([18,'让合并后的新堆参加下次比较。',{'heap:q':[...q]},'merged>q['+q.indexOf(merged)+']'],
        [19,'累计代价加上本次的 '+merged+'。',{total},'merged>total'],
        [20,'输出当前累计代价。',{out},'total>out']);
      rounds.push(beats);
    }
    rounds.at(-1).push([12,'只剩一堆，合并结束。',{a:null,b:null,merged:null},'q']);
    traceLesson(87,init,...rounds);
  }

  traceLesson.extension(88,
    [[7,'当前前缀已经用了一个左括号。',{left:1}],
     [7,'也已用掉一个右括号。',{right:1}]],
    [[9,'右括号数没有严格小于左括号数。',{},['right','left']],
     [9,'此时继续加右括号会失配，条件为假，输出 0。',{out:true},['right>out','left>out']]]
  );

  traceLesson.extension(89,
    [[8,'已有代表元表，下标 0 为保留项。',{'array:representative':[0,1,1,1]}]],
    [[10,'检查边的两个端点，点 1 的代表元是 1。',{},'representative[1]'],
     [10,'点 3 的代表元同样是 1。',{},'representative[3]'],
     [10,'两端已连通，加入这条边会形成环，输出 1。',{out:true},['representative[1]>out','representative[3]>out']]]
  );


  {
    const events=[],init=[
      [9,'为开始和结束事件创建空序列。',{'array:events':[]}],
      [10,'定义 add，每场活动对应一增一减两个事件。',{},'events']
    ];
    const display=()=>events.map(([time,change])=>'('+time+','+(change===1?'+1':'−1')+')');
    for(const [k,[start,end]] of [[1,4],[2,5],[4,6],[4,7]].entries()){
      init.push([14+k,'登记活动区间 ['+start+','+end+')。',{start,end}]);
      events.push([start,1]);
      init.push([11,'在开场时增加一名主持人。',{'array:events':display()},'start>events['+(events.length-1)+']']);
      events.push([end,-1]);
      init.push([12,'在结束时释放一名主持人。',{'array:events':display()},'end>events['+(events.length-1)+']']);
    }
    events.sort(([a,x],[b,y])=>a-b||x-y);
    let busy=0,peak=0;
    init.push([19,'按时刻、变动量排序，同一时刻先处理 −1。',{start:null,end:null,'array:events':display()},'events'],
      [20,'当前占用和历史峰值都从 0 开始。',{busy,peak}]);
    const sweep=events.map(([time,change],i)=>{
      busy+=change;
      peak=Math.max(peak,busy);
      return [
        [21,'时刻 '+time+(change===1?' 有一场开始。':' 有一场结束。'),{time,change},['events['+i+']>time','events['+i+']>change']],
        [22,'更新当前占用为 '+busy+'。',{busy},'change>busy'],
        [23,'更新峰值，至今最多同时进行 '+peak+' 场。',{peak},'busy>peak']
      ];
    });
    traceLesson(90,init,[...sweep[0],...sweep[1]],sweep[2],
      [...sweep.slice(3).flat(),[25,'活动全部结束，按峰值配备三名主持人。',{time:null,change:null,out:true},'peak>out']]);
  }

  traceLesson.extension(91,
    [[8,'按数字有序存放余量，1 有一份，2 有两份。',{'map:stock':{1:1,2:2}}],
     [9,'选走一个 2，库存中还剩一个 2。',{'map:stock':{1:1,2:1}},'stock.2']],
    [[10,'取出第一对键值，库存非零。',{'object:entry':{first:1,second:1}},'stock.1>entry.second'],
     [10,'输出第一个可选数字。',{out:'1 '},'entry.first>out'],
     [10,'取出第二对键值，库存也非零。',{'object:entry':{first:2,second:1}},'stock.2>entry.second'],
     [10,'输出另一个可选数字。',{out:'1 2 '},'entry.first>out']]
  );

  traceLesson.extension(92,
    [[8,'x 相对于 y 的偏移是 1。',{xy:1}],
     [8,'y 相对于 z 的偏移也是 1。',{yz:1}]],
    [[10,'沿关系链相加，得到 1 + 1 = 2。',{偏移和:2},['xy>偏移和','yz>偏移和']],
     [10,'按三种关系取模，输出 x 对 z 的偏移 2。',{out:true},'偏移和>out']]
  );

  traceLesson.extension(93,
    [[8,'当前点距起点 0 步。',{current:0}],
     [8,'邻点距离为 −1，表示尚未访问。',{neighbor:-1}]],
    [[10,'邻点的距离为负，允许首次写入。',{},'neighbor'],
     [10,'走过一条边，距离增加一步。',{neighbor:1},'current>neighbor'],
     [11,'输出新发现的邻点距离。',{out:true},'neighbor>out']]
  );

  // 图、最短路和生成树
  {
    const next=[[1,2],[],[3],[]],degree=[0,0,0,0],ready=[];
    const graph=active=>({nodes:['0','1','2','3'],edges:[[0,1],[0,2],[2,3]],directed:true,active});
    const init=[
      [9,'箭头从先修课指向后续课程。',{'graph:next':graph([])}],
      [10,'各门课的入度先设成 0。',{'array:degree':[...degree]}]
    ];
    next.forEach((courses,u)=>{
      init.push([11,'遍历 '+u+' 号课指向的后续课程。',{'graph:next':graph([u])},'next['+u+']']);
      for(const v of courses){
        degree[v]++;
        init.push([12,v+' 号课多一门先修课，入度加一。',{v,'array:degree':[...degree]},'next['+v+']>degree['+v+']']);
      }
    });
    init.push([14,'创建待选课程队列。',{v:null,'queue:ready':[],'graph:next':graph([])}]);
    for(let i=0;i<4;i++){
      init.push([15,'查看 '+i+' 号课的入度。',{i},'i>degree['+i+']']);
      if(degree[i]===0){
        ready.push(i);
        init.push([16,'没有未修的先修课，立即入队。',{'queue:ready':[...ready]},'i>ready[0]']);
      }else{
        init.push([16,'入度非零，暂时不能入队。',{},'degree['+i+']']);
      }
    }
    let done=0,out='';
    init.push([17,'已完成门数从 0 开始。',{i:null,done}]);
    const rounds=[];
    while(ready.length){
      const u=ready.shift();
      out+=u+' ';
      const beats=[
        [18,'还有可选课程，继续处理。',{'object:课程':null},'ready'],
        [19,'取出队首的课程编号 '+u+'。',{'object:课程':{u},'graph:next':graph([u])},'ready[0]>课程.u'],
        [20,'从队首移除这门课。',{'queue:ready':[...ready]}],
        [21,'把当前编号接到修课顺序末尾。',{out},'课程.u>out'],
        [22,'已完成门数加一。',{done:++done}],
        [23,next[u].length?'沿出边检查这门课解锁的后续课。':'没有后续课，返回队列。',{},'next['+u+']']
      ];
      for(const v of next[u]){
        degree[v]--;
        beats.push([23,'下一门受影响的课是 '+v+' 号。',{'object:课程':{u,v},'graph:next':graph([u,v])},'next['+v+']>课程.v'],
          [24,'先将入度减一，得到 '+degree[v]+'。',{'array:degree':[...degree]},'课程.v>degree['+v+']']);
        if(degree[v]===0){
          ready.push(v);
          beats.push([24,'入度刚好变为 0，把它排到队尾。',{'queue:ready':[...ready]},'课程.v>ready['+(ready.length-1)+']']);
        }
      }
      rounds.push(beats);
    }
    traceLesson(94,init,rounds[0],[...rounds[1],...rounds[2]],
      [...rounds[3],
       [18,'已无待修课程，退出循环。',{'object:课程':null,'graph:next':graph([])},'ready'],
       [27,'完成数等于总门数，条件为假，无需输出 CYCLE。',{},'done']]);
  }

  traceLesson.extension(95,
    [[9,'用小顶堆保存当前可以选择的点。',{'heap:ready':[]}],
     [10,'先把 4 放入空堆。',{'heap:ready':[4]},'ready[0]']],
    [[10,'再放入 2，较小的编号位于堆顶。',{'heap:ready':[2,4]},'ready[0]'],
     [11,'只读取并输出堆顶，不弹出。',{out:true},'ready[0]>out']]
  );

  traceLesson.extension(96,
    [[11,'到目标点的原距离为 8。',{old:8}],
     [11,'到中间点的距离为 2，最后一段边权为 1。',{via:2,w:1}]],
    [[13,'经过中间点的距离为 2 + 1 = 3。',{候选:3},['via>候选','w>候选']],
     [13,'比较原距离与候选距离，输出较小值。',{out:true},['old>out','候选>out']]]
  );


  {
    const edges=[[],[[4,4]],[[1,5],[3,1]],[[1,2]],[]],arcs=[];
    const graph=active=>({nodes:['1','2','3','4'],edges:copyGrid(arcs),directed:true,active:active.map(n=>n-1)});
    const inf=1000000,dist=Array(5).fill(inf),q=[];
    const showDist=()=>dist.map(n=>n===inf?'∞':n);
    const showHeap=()=>q.map(([now,u])=>'('+now+', '+u+')');
    const init=[[12,'建立邻接表，图上显示编号 1 到 4，保留下标 0。',{'graph:edges':graph([])}]];
    for(const [i,u] of [2,3,1].entries()){
      for(const [v,cost] of edges[u])arcs.push([u-1,v-1,cost]);
      init.push([13+i,'登记从 '+u+' 出发的有向边，边上的数字是耗时。',{'graph:edges':graph([u])},'edges['+(u-1)+']']);
    }
    init.push([16,'用一百万代表尚未到达，图表中记作 ∞。',{inf}],
      [17,'距离表用节点编号索引，初始均为 ∞。',{'array:dist':showDist()},'inf>dist']);
    dist[2]=0;
    q.push([0,2]);
    init.push([18,'信号在时刻 0 到达起点 2。',{'array:dist':showDist(),'graph:edges':graph([2])},'edges[1]>dist[2]'],
      [19,'定义按到达时刻优先的小顶堆。',{'heap:q':[]}],
      [20,'入堆时先写时刻，再写节点编号。',{'heap:q':showHeap()},'dist[2]>q[0]']);
    const rounds=[];
    while(q.length){
      const [now,u]=q.shift();
      const beats=[
        [21,'堆非空，继续取出最早的记录。',{'object:邻边':null,'object:堆顶':null},'q'],
        [22,'读到时刻 '+now+'、节点 '+u+'。',{'object:堆顶':{now,u},'graph:edges':graph([u])},['q[0]>堆顶.now','q[0]>堆顶.u']],
        [23,'取走堆顶条目。',{'heap:q':showHeap()}]
      ];
      rounds.push(beats);
      if(now!==dist[u]){
        beats.push([24,'该点已有更早的到达时刻 '+dist[u]+'，这是旧条目，直接跳过。',{},['堆顶.now','dist['+u+']']]);
        continue;
      }
      beats.push([24,'取出的时刻与当前最短距离一致。',{},['堆顶.now','dist['+u+']']]);
      if(!edges[u].length)beats.push([25,'节点 '+u+' 没有出边，结束本轮。',{},'edges['+(u-1)+']']);
      for(const [v,cost] of edges[u]){
        const old=dist[v]===inf?'∞':dist[v],next=now+cost;
        beats.push([25,'检查 '+u+' → '+v+'，边权为 '+cost+'。',{'object:邻边':{v,cost},'graph:edges':graph([u,v])},'edges['+(v-1)+']>邻边.v'],
          [26,'候选 '+now+' + '+cost+' = '+next+' 小于 '+old+'，可以提前到达。',{},['堆顶.now','邻边.cost','dist['+v+']']]);
        dist[v]=next;
        q.push([next,v]);
        q.sort(([a,x],[b,y])=>a-b||x-y);
        const i=q.findIndex(([t,n])=>t===next&&n===v);
        beats.push([27,'更新 '+v+' 号点的最短到达时间。',{'array:dist':showDist()},['堆顶.now>dist['+v+']','邻边.cost>dist['+v+']']],
          [28,'将新记录放入堆，旧记录留到弹出时再判断。',{'heap:q':showHeap()},'dist['+v+']>q['+i+']']);
      }
    }
    let out='';
    const print=[[21,'堆为空，所有可达点的最短时间已经确定。',{'object:堆顶':null,'object:邻边':null,'graph:edges':graph([])},'q']];
    for(let i=1;i<=4;i++){
      out+=dist[i]+' ';
      print.push([31,'依次输出 '+i+' 号点的到达时间。',{i,out},'dist['+i+']>out']);
    }
    print.push([32,'跳过保留的下标 0，最后到达的是 4 号点。',{i:null,latest:7},'dist[4]>latest'],
      [33,'没有不可达点，换行并输出全网耗时。',{out:out+'\n7'},'latest>out']);
    traceLesson(97,init,rounds[0],rounds[1],[...rounds.slice(2).flat(),...print]);
  }

  traceLesson.extension(98,
    [[9,'村 1 和村 2 已连通，村 3 单独成组。',{'array:group':[0,1,1,3]}]],
    [[11,'查看候选道路的一端，村 2 属于组 1。',{},'group[2]'],
     [11,'另一端村 3 属于组 3。',{},'group[3]'],
     [11,'组号不同，可以用这条边合并两个分量，输出 1。',{out:true},['group[2]>out','group[3]>out']]]
  );

  traceLesson.extension(99,
    [[9,'开始时四个顶点各成一组。',{vertices:4}],
     [9,'已经接纳两条连接不同分量的边。',{accepted:2}]],
    [[11,'每接纳一条树边，连通分量减少一个。',{},['vertices','accepted']],
     [11,'输出剩余分量数 4 − 2 = 2。',{out:true},['vertices>out','accepted>out']]]
  );

  traceLesson.extension(100,
    [[8,'两个前置任务分别在时刻 3 和 5 完成。',{a:3,b:5}],
     [8,'要计算的任务本身用时 2。',{duration:2}]],
    [[10,'必须等待所有前置任务完成，最早开工时刻为 5。',{最早开工:5},['a>最早开工','b>最早开工']],
     [10,'再加本任务的时长，最早在时刻 7 完工。',{out:true},['最早开工>out','duration>out']]]
  );

  {
    const x=[0,2,2,5],y=[0,0,3,3],names=['A','B','C','D'];
    const best=Array(4).fill(1000000),used=Array(4).fill(false);
    const show=()=>best.map(v=>v===1000000?'∞':v);
    const init=[
      [9,'同一下标的横纵坐标组成一个点，依次为 A、B、C、D。',{'array:x':x,'array:y':y}],
      [10,'用一百万表示接入费用未知，表中记作 ∞。',{'array:best':show()}],
      [11,'四个点都还没加入树。',{'array:used':[...used]}]
    ];
    best[0]=0;
    let total=0,out='';
    init.push([12,'指定 A 为起点，接入费用为零。',{'array:best':show()},'best[0]'],
      [13,'累计费用从零开始。',{total}]);
    const rounds=[];
    for(let step=0;step<4;step++){
      let u=-1;
      const beats=[
        [14,'开始第 '+(step+1)+' 轮，选择一个新点。',{'object:本轮':{step}}],
        [15,'用 −1 表示还没有候选点。',{'object:本轮':{step,u}}],
        [16,'依次扫描四个点的接入费用。',{},'best']
      ];
      for(let i=0;i<4;i++){
        const chosen=!used[i]&&(u<0||best[i]<best[u]);
        const msg=used[i]?'已入树，跳过。':chosen?'成为当前候选。':'的费用不比当前候选低。';
        if(chosen)u=i;
        beats.push([17,names[i]+msg,{'object:本轮':{step,i,u}},used[i]?'used['+i+']':['best['+i+']','本轮.u']]);
      }
      used[u]=true;
      total+=best[u];
      out+=total+' ';
      beats.push([18,'选中 '+names[u]+'，将它标成已入树。',{'object:本轮':{step,u},'array:used':[...used]},'本轮.u>used['+u+']'],
        [19,'加上该点的接入费用 '+best[u]+'，累计 '+total+'。',{total},'best['+u+']>total'],
        [20,'输出本轮的累计费用。',{out},'total>out'],
        [21,'检查从 '+names[u]+' 接入其他点的费用。',{},'本轮.u']);
      for(let v=0;v<4;v++){
        if(used[v]){
          beats.push([22,names[v]+' 已在树中，跳过。',{'object:本轮':{step,u,v}},'used['+v+']']);
          continue;
        }
        const dx=Math.abs(x[u]-x[v]),dy=Math.abs(y[u]-y[v]),cost=dx+dy;
        const old=best[v];
        best[v]=Math.min(old,cost);
        beats.push([23,names[u]+' 到 '+names[v]+' 的曼哈顿距离为 '+dx+' + '+dy+' = '+cost+'。',{'object:本轮':{step,u,v,cost}},['x['+u+']','x['+v+']','y['+u+']','y['+v+']']],
          [24,'比较单条边的费用，'+names[v]+' 的最低接入费用变为 '+best[v]+'。',{'array:best':show()},'本轮.cost>best['+v+']']);
      }
      rounds.push(beats);
    }
    traceLesson(101,[...init,...rounds[0]],...rounds.slice(1));
  }

  // 动态规划
  {
    const a=[3,1,2,2,4],dp=Array(a.length).fill(1);
    let best=0,out='';
    const init=[
      [8,'数组里有两个相等的 2。',{'array:a':a}],
      [9,'每个元素独立成序列时长度都是 1。',{'array:dp':[...dp]}],
      [10,'尚未检查任何结尾，最长长度暂记为 0。',{best}]
    ];
    const steps=a.map((value,i)=>{
      const beats=[
        [11,'考虑以第 '+(i+1)+' 项 '+value+' 为结尾的子序列。',{i},'i>a['+i+']'],
        [12,i?'从下标 0 开始检查左侧元素。':'左侧没有元素，内层循环不执行。',{j:0},['i','j']]
      ];
      for(let j=0;j<i;j++){
        const smaller=a[j]<value;
        beats.push([13,a[j]+(smaller?' 小于 ':' 不小于 ')+value+(smaller?'，可以接在它后面。':'，跳过。'),{j},['a['+j+']','a['+i+']']]);
        if(smaller){
          dp[i]=Math.max(dp[i],dp[j]+1);
          beats.push([14,'候选长度为 '+(dp[j]+1)+'，保留的长度是 '+dp[i]+'。',{'array:dp':[...dp]},'dp['+j+']>dp['+i+']']);
        }
      }
      best=Math.max(best,dp[i]);
      out+=dp[i]+' ';
      beats.push([17,'比较当前结尾和之前的最优长度。',{j:null,best},'dp['+i+']>best'],
        [18,'输出以该元素为结尾的最长长度。',{out},'dp['+i+']>out']);
      return beats;
    });
    traceLesson(102,[...init,...steps[0]],steps[1],[...steps[2],...steps[3]],
      [...steps[4],[20,'所有结尾都已比较，换行并输出最大长度。',{i:null,out:out+'\n'+best},'best>out']]);
  }

  traceLesson.extension(103,
    [[9,'当前要比较的源字符是 a，目标字符是 u。',{source:'a',target:'u'}],
     [11,'从上方格子转移，删除代价为 1 + 1。',{removeCost:2}],
     [11,'从左方格子转移，插入代价也是 1 + 1。',{insertCost:2}]],
    [[12,'字符不同，左上方的 0 加一次替换，代价为 1。',{diagonalCost:1},['source>diagonalCost','target>diagonalCost']],
     [13,'取三个候选值中的最小值。',{out:true},['removeCost>out','insertCost>out','diagonalCost>out']]]
  );

  {
    const a='ab',b='ac',dp=Array.from({length:3},()=>[0,0,0]);
    const rows=[[
      [9,'源串为 ab，目标串为 ac。',{'string:a':a,'string:b':b}],
      [10,'前缀长度从 0 算起，含空前缀共三行三列。',{'grid:dp':copyGrid(dp)}]
    ]];
    for(let i=1;i<=2;i++){
      const beats=[[11,'处理左串长度为 '+i+' 的前缀。',{i,j:null},'a['+(i-1)+']']];
      for(let j=1;j<=2;j++){
        const here='dp['+i+','+j+']',up='dp['+(i-1)+','+j+']',left='dp['+i+','+(j-1)+']';
        beats.push([12,'右串的前缀长度为 '+j+'。',{j},'b['+(j-1)+']']);
        if(a[i-1]===b[j-1]){
          dp[i][j]=dp[i-1][j-1]+1;
          beats.push([14,'两个字符都是 a，沿左上方转移并加一。',{'grid:dp':copyGrid(dp)},['a[0]','b[0]','dp[0,0]>'+here]]);
        }else{
          dp[i][j]=Math.max(dp[i-1][j],dp[i][j-1]);
          beats.push([14,a[i-1]+' 和 '+b[j-1]+' 不匹配，转到 else。',{},['a['+(i-1)+']','b['+(j-1)+']']],
            [15,'比较上方和左方，保留较大的长度 '+dp[i][j]+'。',{'grid:dp':copyGrid(dp)},[up+'>'+here,left+'>'+here]]);
        }
      }
      rows.push(beats);
    }
    rows[2].push([18,'右下格记录两个完整字符串的最长公共子序列长度。',{i:null,j:null,out:true},'dp[2,2]>out']);
    traceLesson.extension(104,...rows);
  }


  traceLesson(105,
    [[9,'整根木棍长 6，切点在位置 2 和 4。',{length:6}]],
    [[11,'先看在位置 2 下第一刀的方案，第一刀按整段长度收费。',{},'length']],
    [[11,'剩下的切点 4 位于右段，第二刀的段长是 6 − 2。',{右段长度:4},'length>右段长度']],
    [[11,'合计两刀的成本，保存第一种方案的结果。',{cutAtTwo:10},['length>cutAtTwo','右段长度>cutAtTwo']],
     [12,'若先在位置 4 切开，第二刀切长为 4 的左段，成本同样是 10。',{cutAtFour:10},'length>cutAtFour'],
     [13,'比较两种切法，输出最小总成本。',{out:true},['cutAtTwo>out','cutAtFour>out']]]
  );

  {
    const best=Array(8).fill(0);
    let out='';
    const init=[
      [8,'下标是容量 0 到 7，初始都没有物品可放。',{'array:best':[...best]}],
      [9,'定义 add，每次调用处理同一种物品的有限库存。',{},'best']
    ];
    function add(line,value,weight,stock){
      const old=[...best];
      const beats=[
        [line,'加入一批物品，单件价值 '+value+'、重量 '+weight+'，至多 '+stock+' 件。',{'object:本批':{value,weight,stock},'array:old':null}],
        [10,'先复制旧表，本轮所有候选都从旧表取值。',{'array:old':old},'best>old']
      ];
      for(let c=0;c<=7;c++){
        beats.push([11,'处理容量 '+c+'，不拿本批物品时沿用旧值。',{'object:枚举':{c},candidate:null},'best['+c+']']);
        if(c<weight)beats.push([12,'一件也放不下，跳过枚举。',{},['枚举.c','本批.weight']]);
        for(let k=1;k<=stock&&k*weight<=c;k++){
          const idx=c-k*weight,candidate=old[idx]+k*value;
          beats.push([12,'试拿 '+k+' 件，库存足够且能放下。',{'object:枚举':{c,k},candidate:null},['本批.stock','枚举.k']],
            [13,'从旧容量 '+idx+' 的 '+old[idx]+' 加上本批价值 '+(k*value)+'。',{candidate},['old['+idx+']>candidate','本批.value>candidate']]);
          const prev=best[c];
          best[c]=Math.max(prev,candidate);
          beats.push([14,'比较 '+prev+' 和 '+candidate+'，容量 '+c+' 保留 '+best[c]+'。',{'array:best':[...best]},'candidate>best['+c+']']);
        }
      }
      out+=best[4]+' '+best[7]+'\n';
      beats.push([17,'输出容量 4 和 7 的最优值，再换行。',{'object:枚举':null,candidate:null,out},['best[4]>out','best[7]>out']]);
      return beats;
    }
    traceLesson(106,init,add(19,3,2,2),add(20,5,3,1));
  }

  traceLesson(107,
    [[8,'上司出席时快乐值为 5，缺席的方案从 0 开始。',{take:5,skip:0}]],
    [[9,'第一位下属是快乐值为 4 的叶子。',{child:4}],
     [11,'上司缺席时可以选这名下属，出席方案保持原值。',{skip:4},'child>skip']],
    [[9,'第二位下属的快乐值是 3。',{child:3}],
     [11,'上司缺席时可以同时选两名下属，累加到 7。',{skip:7},'child>skip'],
     [13,'比较上司出席与缺席两种方案，输出较大值。',{child:null,out:true},['take>out','skip>out']]]
  );

  traceLesson.extension(108,
    [[7,'现有掩码为 1，只展示与本例有关的低两位。',{'bits:mask':'01',x:2}],
     [8,'将 1 左移一位，得到数字 2 对应的位。',{'bits:bit':'10'},'x>bit']],
    [[9,'按位与得到 00，说明 2 还没被选中，先输出 0。',{'bits:交集':'00',out:'0 '},['mask>交集','bit>交集','交集>out']],
     [9,'按位或得到 11，按十进制输出 3，原 mask 不变。',{'bits:并集':'11',out:true},['mask>并集','bit>并集','并集>out']]]
  );

  traceLesson.extension(109,
    [[6,'前一位为 1，合法选择的数量为零。',{last:1,choices:0}]],
    [[7,'先试着补 0。',{bit:0}],
     [8,'1 和 0 不构成连续的两个 1。',{},['last','bit']],
     [9,'合法选择数加一。',{choices:1}]],
    [[7,'再试着补 1。',{bit:1}],
     [8,'这次两位都是 1，直接跳过计数。',{},['last','bit']],
     [11,'前一位为 1 时，下一位只有一种合法选择。',{bit:null,out:true},'choices>out']]
  );

  traceLesson.extension(110,
    [[7,'全树有 4 个点，要移入的子树含 3 个点。',{n:4,size:3}],
     [7,'原先从父节点出发的距离和为 5。',{fromParent:5}]],
    [[9,'子树内的三个点各近一步，先减 3。',{减后:2},['fromParent>减后','size>减后']],
     [9,'子树外还剩一个点，它会远一步。',{树外点数:1},['n>树外点数','size>树外点数']],
     [9,'加回树外增加的距离，输出新距离和 3。',{out:true},['减后>out','树外点数>out']]]
  );

  traceLesson.extension(111,
    [[8,'从给定位置出发，有两种走法仍在棋盘内。',{legalMoves:2}],
     [9,'走之前在棋盘内的概率是 1。',{probability:1}]],
    [[11,'设置定点格式，保留小数点后六位。',{小数位:6}],
     [11,'八个方向等概率，一步后仍在棋盘内的概率是 2/8。',{out:true},['probability>out','legalMoves>out']]]
  );

  // 工程演示只跟随网页中的标准 C++ 小示例，不模拟真实库的运行日志。
  traceLesson.extension(112,
    [[7,'用字符串表示这条依赖的作用范围。',{'string:scope':'PUBLIC'}]],
    [[9,'本例检查当前目标自身是否使用此依赖。',{},'scope'],
     [9,'PUBLIC 与 INTERFACE 不同，条件成立。',{当前目标使用:true},'scope>当前目标使用'],
     [9,'输出布尔值 1，这里没有执行实际的 CMake 构建。',{out:true},'当前目标使用>out']]
  );

  traceLesson.extension(113,
    [[6,'取一个亮度为 100 的灰度值。',{value:100}],
     [6,'分割阈值也设为 100。',{threshold:100}]],
    [[8,'严格大于才算前景，等于阈值时条件为假。',{前景:false},['value>前景','threshold>前景']],
     [8,'三目表达式选中背景值 0，输出这一个像素的结果。',{out:true},'前景>out']]
  );

  traceLesson(114,
    [[6,'旋转前，给定点的横坐标为 2。',{x:2}],
     [6,'原纵坐标为 3。',{y:3}]],
    [[8,'将逆时针旋转 90° 的公式展开，先取原纵坐标的相反数。',{新横坐标:-3},'y>新横坐标'],
     [8,'输出旋转后的横坐标和空格。',{out:'-3 '},'新横坐标>out']],
    [[8,'新纵坐标就是原横坐标，直接输出 x。',{out:true},'x>out']]
  );

  traceLesson(115,
    [[7,'用双端队列表示消息缓存，初始化列表从 10 开始。',{'array:初值':[10]}]],
    [[7,'下一项是 20，按初值顺序构造出两条记录。',{'array:初值':[10,20],'deque:samples':[10,20]},['初值[0]>samples[0]','初值[1]>samples[1]']]],
    [[8,'先把新消息 30 放在队尾，此刻有三条记录。',{'array:初值':null,'deque:samples':[10,20,30]},'samples[2]'],
     [10,'显式移除最旧的 10，保留最近两条消息。',{'deque:samples':[20,30]},'samples[0]'],
     [11,'读取当前队首，输出 20。',{out:true},'samples[0]>out']]
  );

  traceLesson.extension(116,
    [[7,'用字符串 0 表示这次收到的距离反馈。',{event:'0'}],
     [9,'初始任务状态是 RUNNING。',{status:'RUNNING'}]],
    [[10,'事件不是明确的成功结果，跳过状态赋值。',{},['event','status']],
     [11,'此例没有收到最终结果，输出 RUNNING。',{out:true},'status>out']]
  );
})();
