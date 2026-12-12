'use strict';
// Use the assessment question ID for storage and the teaching lesson ID for navigation.
const reviewCatalog=new Map();
for(const [lesson,topic] of topicSets){
  topic.items.forEach((q,i)=>reviewCatalog.set(q.id,{q,source:'本课自测 · '+topic.title+' · 第 '+(i+1)+' 题'}));
}
for(const unit of [...assessmentUnits,...legacyUnits,...[32,30,37,48].map(key=>["旧版 · 语法复习",[key]])]){
  const [label,ids]=unit;
  const examKey='theory-v1-exam='+moduleId(unit);
  examSets.get(moduleId(unit)).forEach((q,i)=>reviewCatalog.set(q.id,{q,examKey,source:moduleTitle(label)+' · 综合测试第 '+(i+1)+' 题'}));
}
legacyQuestions.forEach((q,i)=>reviewCatalog.set(q.id,{q,source:'经典理论自测 · 第 '+(i+1)+' 题'}));
const reviewTopic=id=>topicSets.get(id)?.title;
// Older quizzes retain the latest choice. An exam choice is only graded after submission.
// Only import missing entries, so revisiting an old result never undoes a successful redo.
function importSavedMistakes(){
  for(const {q,examKey} of reviewCatalog.values()){
    if(examKey && localStorage.getItem(examKey)!=='submitted')continue;
    if(localStorage.getItem(mistakePrefix+q.id)!==null)continue;
    const saved=localStorage.getItem('theory-v1-'+q.id);
    if(saved!==null && saved!==String(q.answer))recordChoice(q,saved,null);
  }
}
importSavedMistakes();
