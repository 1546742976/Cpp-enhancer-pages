// Clang reports a one-based UTF-8 byte position. Both Monaco and the module
// textarea use UTF-16, so a Chinese string before an error changes its column.
function compilerIssue(output,code,interfaceCode){
  const match=/^(main\.cpp|fare\.cppm):(\d+):(\d+): (?:fatal )?error: (.+)$/m.exec(output);
  if(!match)return null;
  const [,file,row,byte,message]=match;
  const source=file==='main.cpp'?code:interfaceCode;
  const line=Number(row);
  const text=source?.split('\n')[line-1];
  if(text===undefined||Number(byte)<1)return null;
  const prefix=new TextEncoder().encode(text).subarray(0,Number(byte)-1);
  return {file,line,column:new TextDecoder().decode(prefix).length+1,message};
}
function describeIssue(message){
  const identifier=/undeclared identifier '([^']+)'/.exec(message)?.[1];
  if(identifier){
    if(['cout','cin','endl','cerr'].includes(identifier))
      return '检查是否包含 <iostream>，并在 '+identifier+' 前写上 std::。';
    if(identifier==='std')return '检查程序开头是否包含所需的标准库头文件。使用 std::cin 或 std::cout 需要 <iostream>。';
    return '编译器在这里找不到 '+identifier+'。检查名称的拼写、大小写和声明所在的作用域。';
  }
  if(message.includes('file not found'))return '找不到头文件。核对 #include 中的名称。第三方库还需要对应的本地环境。';
  if(message.includes('unique_ptr')&&/deleted|copy/.test(message))
    return 'unique_ptr 不能拷贝。只读时可以传引用，确实要转移所有权时再用 std::move。';
  if(message.includes("expected ';'"))return '检查这一行或上一条语句的末尾是否漏了分号。';
  const bracket=/expected '([)}\]])'/.exec(message)?.[1];
  if(bracket)return '检查前面的括号是否成对，编译器在这里需要一个 '+bracket+'。';
  if(message.includes('expected expression'))return '这里需要一个表达式。检查运算符后面是否缺少值，或括号内是否少了参数。';
  if(message.includes('no matching function'))return '没有找到匹配的函数。检查参数个数、传入的类型和函数要求的类型。';
  if(message.includes('no member named'))return '检查成员名、对应的头文件和当前 C++ 标准。';
  if(message.includes('invalid operands'))return '运算符两侧的类型不匹配。先分别确认两个表达式的类型。';
  if(message.includes('redefinition of'))return '检查是否重复定义了同名的变量、类型或函数。';
  if(message.includes('cannot initialize')||message.includes('no viable conversion'))
    return '检查初始化时的类型。赋给变量的值需要能转换为这个变量的类型。';
  return '对照下面的 Clang 报错，先检查这一行和上一条语句。';
}

function clearCompilerHelp(demo){
  const panel=document.getElementById(demo?'demoIssue':'practiceIssue');
  if(panel.hidden)return;
  const target=demo?demoEditor:editor;
  if(target)monaco.editor.setModelMarkers(target.getModel(),'clang',[]);
  panel.hidden=true;
  panel.replaceChildren();
}
function showCompilerHelp(demo,output,code,interfaceCode){
  const issue=compilerIssue(output,code,interfaceCode);
  if(!issue)return;
  const {file,line,column,message}=issue;
  const target=demo?demoEditor:editor;
  const panel=document.getElementById(demo?'demoIssue':'practiceIssue');
  const moduleField=document.getElementById('moduleCode');
  panel.hidden=false;
  if(target.getValue()!==code||(demo&&interfaceCode!=null&&moduleField.value!==interfaceCode)){
    panel.textContent='代码在编译期间有改动。请重新运行，查看当前版本的结果。';
    return;
  }
  const hint=describeIssue(message);
  const link=document.createElement('button');
  link.type='button';
  link.textContent=file+' · 定位到第 '+line+' 行 ↗';
  link.title='跳到编辑器的第 '+line+' 行、第 '+column+' 列';
  const explanation=document.createElement('span');
  explanation.textContent=hint;
  panel.replaceChildren(link,explanation);
  if(file==='main.cpp'){
    const model=target.getModel();
    const end=model.getLineMaxColumn(line);
    const start=Math.min(column,Math.max(1,end-1));
    monaco.editor.setModelMarkers(model,'clang',[{
      severity:monaco.MarkerSeverity.Error,source:'Clang',
      message:hint+'\n'+message,startLineNumber:line,startColumn:start,
      endLineNumber:line,endColumn:Math.min(end,start+1)
    }]);
  }
  link.onclick=()=>{
    if(file==='fare.cppm'){
      const field=demo?moduleField:document.getElementById('practiceInterface');
      field.closest('details').open=true;
      field.scrollIntoView({block:'center'});
      if(demo){
        const offset=field.value.split('\n').slice(0,line-1).reduce((n,s)=>n+s.length+1,0)+column-1;
        field.focus({preventScroll:true});
        field.setSelectionRange(offset,offset);
      }
    }else{
      target.getDomNode().scrollIntoView({block:'center'});
      target.setPosition({lineNumber:line,column});
      target.revealPositionInCenter({lineNumber:line,column});
      target.focus();
    }
  };
}
