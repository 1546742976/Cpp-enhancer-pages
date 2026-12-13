// Frames describe a worked example. The editable program below runs independently.
const filmEl=id=>document.getElementById(id);
// The notebook imports the question bank without mounting the player.
const filmAnimator=filmEl('lessonFilm')?createFilmAnimator(filmEl):null;
let filmLesson, film, filmGraph, filmStep=0, filmTimer, checkpoint, asking=false, paused=false;
function syncFilmControls(){
  if(!film)return;
  const last=filmStep===film.frames.length-1;
  const play=filmEl('filmPlay');
  play.disabled=asking;
  play.textContent=asking?'先预测':last?'重播':filmTimer?'暂停':paused?'继续':'播放';
  play.dataset.playing=String(Boolean(filmTimer));
  filmEl('filmPrev').disabled=filmStep===0&&!asking;
  filmEl('filmReplay').disabled=filmStep===0;
  filmEl('filmNext').disabled=asking||last;
  filmEl('filmPosition').textContent=(asking?'等待预测 · ':'步骤 ')+(filmStep+1)+' / '+film.frames.length;
}
function pauseFilm(freeze=false){
  clearInterval(filmTimer);
  filmTimer=undefined;
  if(freeze)filmAnimator.pause();
  else if(paused)filmAnimator.resume();
  paused=freeze;
  syncFilmControls();
}
function makeCheckpoint(lesson,{fields,frames,cue},step,laneIndex){
  // Prefer the last changed result lane over an input lane. Earlier values in
  // that same lane make alternatives meaningful for numbers and sequences alike.
  for(let lane=laneIndex ?? fields.length;lane>0;lane--){
    const history=[...new Set(frames.map(frame=>frame[lane]))];
    if(history.length<2)continue;
    for(let i=step ?? frames.length-1;i>0;i--){
      const correct=frames[i][lane];
      if(correct===frames[i-1][lane])continue;
      const alternatives=[frames[i-1][lane],...history.filter(v=>v!==correct&&v!==frames[i-1][lane])].slice(0,2);
      alternatives.splice((i+lane)% (alternatives.length+1),0,correct);
      const label=fields[lane-1];
      return {
        id:'film-'+lesson+'-'+i,lessonIds:[lesson],step:i,label,before:frames[i-1][lane],correct,
        why:frames[i][0].replace(/[。！]$/,'')+'。',
        prompt:cue.replace(/[。？！]$/,'')+'。此时「'+label+'」是什么？',
        source:'知识点动画 · 第 '+(i+1)+' 步',choices:alternatives,answer:alternatives.indexOf(correct)
      };
    }
  }
}
const filmQuestions=new Map();
for(const [lesson,story] of visualLessons){
  const questions=story.checks
    ? story.checks.map(([step,lane,cue])=>makeCheckpoint(lesson,{...story,cue},step,lane))
    : [makeCheckpoint(lesson,story)];
  if(story.outputs && questions.at(-1)){
    const q=questions.at(-1);
    const alternatives=[...new Set(story.outputs)];
    if(Number.isFinite(Number(q.correct)))alternatives.push(String(Number(q.correct)+1),String(Number(q.correct)-1));
    q.choices=[...new Set(alternatives)].filter(v=>v!==q.correct).slice(0,2);
    if(!q.choices.length)q.choices.push('没有输出');
    q.answer=lesson%(q.choices.length+1);
    q.choices.splice(q.answer,0,q.correct);
  }
  // Historical records stored an option index. Rebuild the original positions
  // first, then replace distractors in place without moving the answer key.
  for(const [i,q] of questions.entries()){
    const prediction=story.predictions?.[i];
    if(!prediction||!q)continue;
    const [prompt,why,...alternatives]=prediction;
    q.prompt=prompt;
    q.why=why;
    if(alternatives.length){
      q.legacyChoices=q.choices;
      q.choices=alternatives;
      q.choices.splice(q.answer,0,q.correct);
    }
  }
  filmQuestions.set(lesson,questions.filter(Boolean));
}
function getFilmReviewQuestions(){
  return [...filmQuestions.values()].flat();
}
function graphPart(tag,attrs,content){
  const part=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [key,value] of Object.entries(attrs))part.setAttribute(key,value);
  if(content!==undefined)part.textContent=content;
  return part;
}
function buildFilmGraph(){
  const svg=filmEl('filmGraph');
  svg.toggleAttribute('hidden',!filmGraph);
  svg.replaceChildren();
  if(!filmGraph)return;
  const {nodes,edges,undirected}=filmGraph;
  const positions={2:[[95,54],[265,54]],3:[[45,55],[180,21],[308,77]],4:[[27,52],[137,23],[195,86],[332,52]],5:[[27,52],[125,26],[195,84],[268,26],[332,82]]}[nodes.length];
  const marker=graphPart('marker',{id:'filmArrow',viewBox:'0 0 8 8',refX:7,refY:4,markerWidth:5,markerHeight:5,orient:'auto'});
  marker.append(graphPart('path',{d:'M0 0 L8 4 L0 8',fill:'#8499ab'}));
  const defs=graphPart('defs',{});defs.append(marker);svg.append(defs);
  for(const [from,to,weight] of edges){
    const [x,y]=positions[from],[tx,ty]=positions[to],dx=tx-x,dy=ty-y,len=Math.hypot(dx,dy);
    const line=graphPart('line',{x1:x+dx/len*20,y1:y+dy/len*20,x2:tx-dx/len*21,y2:ty-dy/len*21,stroke:'#8499ab','stroke-width':2});
    if(!undirected)line.setAttribute('marker-end','url(#filmArrow)');
    svg.append(line);
    if(weight)svg.append(graphPart('text',{x:(x+tx)/2-5,y:(y+ty)/2-4,class:'film-weight'},weight));
  }
  nodes.forEach((name,i)=>{
    const [x,y]=positions[i],g=graphPart('g',{'data-vertex':i});
    g.append(graphPart('circle',{cx:x,cy:y,r:19}),graphPart('text',{x,y:y+5},name));svg.append(g);
  });
  svg.setAttribute('aria-label',edges.map(([a,b,w])=>nodes[a]+(undirected?'—':'→')+nodes[b]+(w?' 权重 '+w:'')).join('，'));
}
function paintFrame(animate){
  const frame=film.frames[filmStep];
  if(filmGraph){
    filmEl('filmGraph').querySelectorAll('g[data-vertex]').forEach((node,i)=>node.classList.toggle('active',filmGraph.active[filmStep].includes(i)));
  }
  if(typeof paintStudySteps==='function')paintStudySteps(filmLesson,filmStep,film.frames.length);
  filmEl('filmOperation').textContent=filmLesson===320&&filmStep===0?'进入 main，准备创建变量 x。':frame[0];
  if(filmStep===film.frames.length-1)pauseFilm();
  else syncFilmControls();
  filmAnimator.draw(film,filmLesson,filmStep,animate);
}
function replayFilmStep(){
  if(!filmStep)return;
  pauseFilm();
  filmStep--;
  paintFrame(false);
  filmStep++;
  paintFrame(true);
}
function endQuestion(){
  asking=false;
  filmEl('filmQuestion').hidden=true;
  filmEl('filmFeedback').textContent='';
}
function advanceFilm(){
  if(asking||filmStep>=film.frames.length-1)return;
  endQuestion();
  checkpoint=filmQuestions.get(filmLesson)?.find(q=>q.step===filmStep+1);
  if(checkpoint){
    asking=true;
    pauseFilm();
    filmEl('filmPrompt').textContent=checkpoint.prompt;
    filmEl('filmQuestion').hidden=false;
    filmEl('filmAnswers').replaceChildren(...checkpoint.choices.map((value,index)=>{
      const button=document.createElement('button');
      button.type='button';button.textContent=value;
      button.onclick=()=>{
        if(!asking)return;
        if(!answerAnimationQuestion(checkpoint,index))return;
        showFilmAnswer(index,true);
        const focus=animationRound?filmEl('roundNext'):(filmEl('filmNext').disabled?filmEl('filmPlay'):filmEl('filmNext'));
        focus.focus({preventScroll:true});
      };
      return button;
    }));
    filmAnimator.prompt();
    return;
  }
  filmStep++;paintFrame(true);
}
function showFilmAnswer(index,animate){
  endQuestion();
  filmStep=checkpoint.step;
  paintFrame(animate);
  const right=index===checkpoint.answer;
  const previous=!animate&&!right?mistakeFor(checkpoint):null;
  const picked=previous?.wrong===index?previous.wrongText:checkpoint.choices[index];
  filmEl('filmFeedback').textContent=(right?'答对了。':'你选了「'+picked+'」，正确答案是「'+checkpoint.correct+'」。')+
    checkpoint.why+(right?'':' 这一步已记入错题本。');
}
let filmEntry;
function selectFilm(id){
  filmEntry?.disconnect();
  pauseFilm();endQuestion();filmAnimator.stop();
  film=visualLessons.get(id);filmGraph=filmGraphs[id];
  filmEl('lessonFilm').hidden=!film;
  filmLesson=id;
  checkpoint=undefined;
  if(!film)return;
  filmStep=0;
  buildFilmGraph();
  filmAnimator.reset(film,id);
  paintFrame(false);
  if(filmEntry)filmEntry.observe(filmEl('filmBoard'));
}
function retryFilmQuestion(question,savedAnswer){
  checkpoint=filmQuestions.get(filmLesson)?.find(q=>q.id===question.id);
  if(!film || !checkpoint)return false;
  pauseFilm();endQuestion();
  filmStep=checkpoint.step-1;
  paintFrame(false);
  if(Number.isInteger(savedAnswer))showFilmAnswer(savedAnswer,false);
  else advanceFilm();
  return true;
}
if(filmEl('lessonFilm')){
  if('IntersectionObserver' in window){
    filmEntry=new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.isIntersecting))return;
      filmEntry.disconnect();
      if(filmStep===0&&!asking&&!filmEl('lessonFilm').hidden)filmAnimator.introduce();
    },{threshold:.35});
  }
  filmEl('filmNext').onclick=()=>{pauseFilm();advanceFilm();};
  filmEl('filmPrev').onclick=()=>{
    pauseFilm();
    if(!asking)filmStep=Math.max(0,filmStep-1);
    endQuestion();paintFrame(false);
  };
  filmEl('filmReplay').onclick=replayFilmStep;
  filmEl('filmPlay').onclick=()=>{
    if(filmTimer){pauseFilm(true);return;}
    const resuming=paused;
    paused=false;
    if(filmStep===film.frames.length-1){filmStep=0;endQuestion();paintFrame(false);}
    filmTimer=setInterval(advanceFilm,2400);
    if(resuming){filmAnimator.resume();syncFilmControls();}
    else advanceFilm();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&filmTimer)pauseFilm();});
  window.addEventListener('pagehide',()=>{pauseFilm();filmAnimator.stop();});
}
