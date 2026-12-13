// Frames describe a worked example. The editable program below runs independently.
const filmEl=id=>document.getElementById(id);
// The notebook imports the question bank without mounting the player.
const filmAnimator=filmEl('lessonFilm')?createFilmAnimator(filmEl):null;
let filmLesson, film, filmStep=0, filmTimer, checkpoint, asking=false, paused=false;
let filmRate=1,answerEnd;
function syncFilmControls(){
  if(!film)return;
  const last=filmStep===film.frames.length-1;
  const play=filmEl('filmPlay');
  play.disabled=asking;
  play.textContent=asking?'先预测':last?'重播':filmTimer?'暂停':paused?'继续':'播放';
  play.dataset.playing=String(Boolean(filmTimer));
  filmEl('filmPrev').disabled=filmStep===0&&!asking;
  filmEl('filmReplay').disabled=filmStep===0&&(filmLesson===320||asking);
  filmEl('filmNext').disabled=asking||last;
  const extra=film.frames[filmStep].extension;
  const count=extra?film.frames.length-film.mainCount:film.mainCount;
  const index=extra?filmStep-film.mainCount:filmStep;
  filmEl('filmPosition').textContent=(asking?'等待预测 · ':extra?'延伸推演 · ':'步骤 ')+(index+1)+' / '+count;
  const pace=filmEl('filmPace');
  pace.hidden=film.frames.length<7;
  pace.textContent=filmRate+'×';
  pace.setAttribute('aria-label','播放速度 '+filmRate+' 倍，点击切换');
  filmEl('filmFinish').hidden=answerEnd===undefined||filmStep>=answerEnd;
  if(!asking&&!filmTimer&&!paused&&filmStep+1===film.mainCount&&!last)play.textContent='延伸推演';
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
        source:'知识点动画',choices:alternatives,answer:alternatives.indexOf(correct)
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
    if(q)q.source+=' · 预测 '+(i+1);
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
function paintFrame(animate){
  filmAnimator.stop();
  const frame=film.frames[filmStep];
  paintStudySteps(filmLesson,filmStep,film.frames.length,null,frame,animate);
  const boundary=filmStep+1===film.mainCount&&film.mainCount<film.frames.length;
  filmEl('filmOperation').textContent=(frame.extension?'延伸推演 · ':'')+frame.action+
    (boundary?' 示例已结束，可继续「延伸推演」做预测题。':'');
  if(filmStep===film.mainCount-1||filmStep===film.frames.length-1||filmStep===answerEnd)pauseFilm();
  else syncFilmControls();
  filmAnimator.draw(film,filmLesson,filmStep,animate);
}
function runFilm(){
  clearInterval(filmTimer);
  filmTimer=setInterval(advanceFilm,(filmLesson===320?2400:1850)/filmRate);
  syncFilmControls();
}
function replayFilmStep(group=false){
  if(!filmStep){
    if(asking||filmLesson===320)return;
    pauseFilm();paintFrame(true);
    return;
  }
  pauseFilm();
  const step=group&&checkpoint?film.groups[checkpoint.step].start:filmStep;
  filmStep=step-1;
  paintFrame(false);
  filmStep=step;
  paintFrame(true);
  if(group&&step<answerEnd)runFilm();
}
function endQuestion(){
  asking=false;
  answerEnd=undefined;
  filmEl('filmQuestion').hidden=true;
  filmEl('filmFeedback').textContent='';
}
function advanceFilm(){
  if(asking||filmStep>=film.frames.length-1)return;
  if(answerEnd!==undefined&&filmStep<answerEnd){
    filmStep++;
    paintFrame(true);
    return;
  }
  endQuestion();
  checkpoint=filmQuestions.get(filmLesson)?.find(q=>film.groups[q.step].start===filmStep+1);
  if(checkpoint){
    asking=true;
    pauseFilm();
    filmEl('filmPrompt').textContent=checkpoint.prompt;
    filmEl('filmQuestion').hidden=false;
    filmEl('filmAnswers').replaceChildren(...checkpoint.choices.map((value,index)=>{
      const button=document.createElement('button');
      button.type='button';button.textContent=value;
      button.onclick=()=>{
        if(!asking||!answerAnimationQuestion(checkpoint,index))return;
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
  const group=film.groups[checkpoint.step];
  answerEnd=group.end;
  filmStep=animate?group.start:group.end;
  paintFrame(animate);
  const right=index===checkpoint.answer;
  const previous=!animate&&!right?mistakeFor(checkpoint):null;
  const picked=previous?.wrong===index?previous.wrongText:checkpoint.choices[index];
  filmEl('filmFeedback').textContent=(right?'答对了。':'你选了「'+picked+'」，正确答案是「'+checkpoint.correct+'」。')+
    checkpoint.why+(right?'':' 这一步已记入错题本。');
  if(filmStep<answerEnd)runFilm();
}
let filmEntry;
function selectFilm(id){
  filmEntry?.disconnect();
  pauseFilm();endQuestion();filmAnimator.stop();
  film=buildExecutionTrace(id);
  filmEl('lessonFilm').hidden=!film;
  filmLesson=id;
  checkpoint=undefined;
  if(!film)return;
  filmStep=0;
  filmAnimator.reset(film,id);
  paintFrame(false);
  if(filmEntry)filmEntry.observe(filmEl('filmBoard'));
}
function retryFilmQuestion(question,savedAnswer){
  checkpoint=filmQuestions.get(filmLesson)?.find(q=>q.id===question.id);
  if(!film||!checkpoint)return false;
  pauseFilm();endQuestion();
  filmStep=film.groups[checkpoint.step].start-1;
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
      if(filmStep===0&&!asking&&!filmEl('lessonFilm').hidden){
        if(filmLesson===320)filmAnimator.introduce();
        else paintFrame(true);
      }
    },{threshold:.35});
  }
  filmEl('filmNext').onclick=()=>{pauseFilm();advanceFilm();};
  filmEl('filmPrev').onclick=()=>{
    pauseFilm();
    if(!asking)filmStep=Math.max(0,filmStep-1);
    endQuestion();paintFrame(false);
  };
  filmEl('filmReplay').onclick=()=>replayFilmStep();
  filmEl('filmFinish').onclick=()=>{
    if(answerEnd===undefined)return;
    pauseFilm();
    filmStep=answerEnd;
    paintFrame(false);
  };
  filmEl('filmPace').onclick=()=>{
    filmRate=filmRate===1?1.5:filmRate===1.5?2:1;
    filmAnimator.rate(filmRate);
    if(filmTimer)runFilm();
    else syncFilmControls();
  };
  filmEl('filmPlay').onclick=()=>{
    if(filmTimer){pauseFilm(true);return;}
    const resuming=paused;
    paused=false;
    if(filmStep===film.frames.length-1){filmStep=0;endQuestion();paintFrame(false);}
    runFilm();
    if(resuming)filmAnimator.resume();
    else advanceFilm();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&filmTimer)pauseFilm();});
  window.addEventListener('pagehide',()=>{pauseFilm();filmAnimator.stop();});
}
