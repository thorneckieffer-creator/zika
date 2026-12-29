/* The FSRS review: everything outside the term (the older books' read cards, the grammar cards), at most the day's
   cap (buildQueue, js/core.js). The session's queue, the card front and back, grading, undo, the progress line and
   the summary at the end. The Review tab opens the day's sitting instead (js/sitting.js) whenever there is a term;
   this one is reached by name only: Catch-up's "Review", and "Older books" at the end of a session. */

/* ---- REVIEW ---- */
let rq=null, cur=null, revealed=false, undoStack=[], sessionN=0, hintShown=false;
/* The Review tab. REV_OLD (the older books were asked for by name) and CRASH_SIT (Catch-up's ladder) are set by
   whoever starts it and used once. */
function startReview(){
  if(SIT_END){SIT_END=false;tmSitEnd();return;}
  if(CRASH_SIT){CRASH_SIT=false;REV_OLD=false;LA.r=null;tmSitStart('crash');return;}
  if(!REV_OLD&&LA.r&&laShow())return;            /* a round of practice is open (js/again.js) */
  if(!REV_OLD&&tmSitWanted()){if(RF.open)rfShow();else tmSitStart();return;}
  REV_OLD=false; LA.r=null; laKeep(); TS.on=false; TS.cur=null;
  sesReset(); undoStack.length=0; rq=buildQueue(); sessionN=0;
  nextCard();
}
function pickNext(){
  const now=Date.now();
  const learnDue=rq.learn.filter(cid=>S.cards[cid]&&S.cards[cid].st!==undefined&&S.cards[cid].due<=now);
  if(learnDue.length)return learnDue[0];
  if(rq.rev.length)return rq.rev[0];
  if(rq.fresh.length)return rq.fresh[0];
  if(rq.learn.length)return rq.learn[0];
  return null;
}
function nextCard(){cur=pickNext();revealed=false;hintShown=false;renderRev();}
function renderRev(){
  /* grammar cards take the whole card; L1–L3 run only for the others */
  if(cur&&isGram(cur))renderGramCard();
  else{
    renderRevBase();
    renderRevMotion();
    renderRevSession();
  }
  renderRevDictation();
  /* grade buttons: the actual return date */
  try{
  document.querySelectorAll('#vRev .grades button .iv').forEach(el=>{const m=el.textContent.match(/^(\d+)d$/);if(m){el.textContent=m[1]+'d · '+fmtDay(Date.now()+(+m[1])*DAY);}});
}catch(e){}
  renderRevLookup();
  /* the way out, and the focus link */
  try{const row=document.querySelector('#vRev .srow');if(row&&!row.querySelector('.focuslink'))row.insertAdjacentHTML('beforeend',`<span class="small srow-r"><span class="link" role="button" tabindex="0" onclick="go('home')">exit</span><span class="link focuslink" onclick="document.body.classList.toggle('focus')" title="hide the header and tabs (f)">${document.body.classList.contains('focus')?'exit focus':'focus'}</span></span>`);}catch(e){}
}
function renderRevBase(){
  const el=document.getElementById('vRev');
  if(!cur){
    el.innerHTML=`<div class="card done">
      <div class="zhd zh">做得好</div>
      <div style="font-weight:600;font-size:var(--fs3);margin-bottom:4px">All caught up</div>
      <div class="muted small">${sessionN} card${sessionN===1?'':'s'} this session. Nothing more from the older books or the grammar cards today: they come at most ${oldCap()} a day.</div>
      <div style="margin-top:16px"><button class="btn ghost" onclick="go('home')">Back to Today</button></div>
    </div>`;return;
  }
  const w=wordOf(cur), m=modeOf(cur), c=S.cards[cur]||{};
  const isNew=c.st===undefined;
  let front='',back='';
  if(m==='rec'){
    front=`<div class="bigzh zh">${esc(w.t)}</div><div class="hint">meaning · pinyin · tones — say it aloud</div>`;
    back=`<div class="rv-main"><div class="bigzh zh" style="font-size:56px">${dcZh(w.t)}</div>
      ${w.pos?`<div class="pos">${lvPosHtml(w.pos)}</div>`:''}
      <div class="meaning">${esc(w.m)}</div>
      <div class="row" style="justify-content:center;gap:8px"><span class="pyline">${tonePinyin(esc(w.p))}</span>${spkBtn(w.id)}${tcMicBtn(w.id)}${awBtn(w.t,w.p)}${lvChipW(w)}</div>${snCollo(w)}
      ${w.s?`<div class="simpnote">简体 ${esc(w.s)}</div>`:''}
      ${compLines(w.t)}</div>
      ${window.usBlock?usBlock(w):''}`;
  } else {
    front=`${w.pos?`<div class="pos">${lvPosHtml(w.pos)}</div>`:''}
      <div class="meaning" style="font-size:var(--fs4)">${esc(w.m)}</div>
      ${hintShown?`<div class="pyline" style="font-size:var(--fs4)">${tonePinyin(esc(w.p))}</div>`:`<div class="hint"><span class="link" onclick="hintShown=true;renderRev()">show pinyin hint</span></div>`}
      ${window.usHint?usHint(w):''}
      <div class="hint">which 字? — say it aloud with the tones, then check</div>`;
    back=`<div class="rv-main"><div class="bigzh zh" style="font-size:56px">${dcZh(w.t)}</div>
      ${S.settings.strokeAnim?`<div id="strokeHost" class="strokerow">${strokeRoom(w.t.split('（')[0])}</div>
      <div class="stroketools"><button class="btn sm ghost" onclick="playStrokes('strokeHost')">Replay strokes ▶</button></div>`:''}
      <div class="pos" style="text-align:center">${esc(w.m)}</div>
      <div class="row" style="justify-content:center;gap:8px"><span class="pyline" style="font-size:var(--fs4)">${tonePinyin(esc(w.p))}</span>${spkBtn(w.id)}${tcMicBtn(w.id)}${awBtn(w.t,w.p)}${lvChipW(w)}</div>${snCollo(w)}
      ${w.s?`<div class="simpnote">简体 ${esc(w.s)}</div>`:''}
      ${compLines(w.t)}</div>
      ${window.usBlock?usBlock(w):''}`;
  }
  el.innerHTML=`
  <div class="rev-top">
    <span class="mtag ${m}">${MODE_LABEL[m]}</span>
    <span>${undoStack.length?`<span class="link" onclick="doUndo()" title="step back through your last ${undoStack.length} answers">← back</span>${isNew?' · ':''}`:''}${isNew?'<b style="color:var(--acc)">new</b> · <span class="link" onclick="skipKnown(\'k\')">know ✓</span> · <span class="link" onclick="skipKnown(\'m\')">know it well ★</span>':''}</span>
  </div>
  <div class="stage">${revealed?back:front}</div>
  ${revealed?`<div class="grades">
      <button data-sw="l" onclick="grade(1)"><span class="g1">Again</span><span class="iv">${previewIv(isNew?null:c,cur,1)}</span></button>
      <button data-sw="u" onclick="grade(2)"><span class="g2">Hard</span><span class="iv">${previewIv(isNew?null:c,cur,2)}</span></button>
      <button data-sw="r" onclick="grade(3)"><span class="g3">Good</span><span class="iv">${previewIv(isNew?null:c,cur,3)}</span></button>
      <button onclick="grade(4)"><span class="g4">Easy</span><span class="iv">${previewIv(isNew?null:c,cur,4)}</span></button>
    </div>
    <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd></div>`
  :`<div style="margin-top:16px"><button class="btn big" onclick="reveal()">Show answer</button></div>
    <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>space</kbd></div>`}`;
  if(!revealed)shWarm();
  if(revealed){
    if(S.settings.autoplayAudio)setTimeout(()=>speakWord(w.id),120);
    if(m==='prod'&&S.settings.strokeAnim&&document.getElementById('strokeHost')){
      renderStrokes('strokeHost',w.t.split('（')[0],{});
    }
  }
}
/* review: card slides in; the grade you just gave colours the edge of the next card for a beat */
function renderRevMotion(){
  const done=document.querySelector('#vRev .card.done'); if(done&&sessionN>0&&!done.dataset.party){done.dataset.party=1;haptic('done');}
  if(!animOn())return;const st=document.querySelector('#vRev .stage');if(!st)return;
  st.classList.add(revealed?'flip-in':'slide-in'); if(lastGrade&&!revealed){st.classList.add(lastGrade===1?'from-again':lastGrade===2?'from-hard':'from-good');lastGrade=0;}
  st.addEventListener('animationend',()=>st.classList.remove('slide-in','flip-in'),{once:true});
}
/* progress bar + run counter + session summary */
function renderRevSession(){try{
  const el=document.getElementById('vRev');
  if(cur){
    const run=SES.run, show=run>=3, pop=show&&run!==SES.lastRun; SES.lastRun=run;
    el.insertAdjacentHTML('afterbegin',`<div class="srow"><span class="small muted">${SES.n} done</span>${show?`<span class="runchip ${pop?'pop':''}">${run} in a row${run>=10?' ✦':''}</span>`:''}</div>`);
  } else if(SES.n>0){
    const done=el.querySelector('.card.done'); if(!done)return;
    const acc=Math.round((SES.g[3]+SES.g[4])/SES.n*100), mins=Math.max(1,Math.round((Date.now()-SES.t0)/60000));
    const q=buildQueue(), soon=q.learn.length+q.rev.length+q.fresh.length;
    done.innerHTML=`<div class="zhd zh">${acc>=90?'太棒了':acc>=70?'做得好':'加油'}</div>
      <div style="font-weight:600;font-size:var(--fs3);margin-bottom:12px">${soon?'Session done':'All caught up'}</div>
      <div class="sum">
        <div><b data-count="${SES.n}">0</b><span>cards</span></div>
        <div><b data-count="${acc}" data-suf="%">0</b><span>recalled</span></div>
        <div><b data-count="${mins}">0</b><span>min</span></div>
        <div><b data-count="${SES.best}">0</b><span>best run</span></div>
        ${SES.newN?`<div><b data-count="${SES.newN}">0</b><span>new words</span></div>`:''}
      </div>
      <div class="hero-meta" style="justify-content:center;margin-top:12px">
        ${nextDueText()?`<span class="chip">${esc(nextDueText())}</span>`:''}
        ${SES.g[1]?`<span class="chip warn">${SES.g[1]} to revisit</span>`:''}
      </div>
      <div class="row" style="justify-content:center;gap:8px;margin-top:20px">
        ${soon?`<button class="btn" onclick="revOld()">Keep going</button>`:''}
        <button class="btn ghost" onclick="go('home')">Back to Today</button>
      </div>`;
    countUp(done);
  }
}catch(e){}}
/* the production card: audio-first 聽寫 card */
function renderRevDictation(){
  try{
    if(!cur||isGram(cur)||modeOf(cur)!=='prod'||revealed||S.settings.prodAudio===false)return;
    const w=wordOf(cur), st=document.querySelector('#vRev .stage'); if(!w||!st)return;
    st.innerHTML=`<div class="hint">聽寫 · listen, then write it on paper</div>
      <div style="text-align:center;margin:4px 0"><button class="spk lg" onclick="speakWord('${w.id}')">${SPK_SVG}</button></div>
      ${w.pos?`<div class="pos">${lvPosHtml(w.pos)}</div>`:''}
      <div class="meaning" style="font-size:var(--fs4)">${esc(w.m)}</div>
      ${hintShown?`<div class="pyline" style="font-size:var(--fs4)">${tonePinyin(esc(w.p))}</div>`:`<div class="hint"><span class="link" onclick="hintShown=true;renderRev()">show pinyin</span></div>`}
      ${window.usHint?usHint(w):''}
      <div class="hint">which 字? write it, say the tones, then check</div>`;
    const tag=document.querySelector('#vRev .mtag.prod'); if(tag)tag.textContent='聽寫 · Write';
    if(!renderRev._spoke||renderRev._spoke!==cur){renderRev._spoke=cur;setTimeout(()=>speakWord(w.id),200);}
  }catch(e){}
}
/* card backs get the lookup row */
function renderRevLookup(){
  try{if(!cur||isGram(cur)||!revealed)return;const st=document.querySelector('#vRev .stage');if(st&&!st.querySelector('.lookup'))st.insertAdjacentHTML('beforeend',lookupRow(wordOf(cur).t));}catch(e){}
}
function reveal(){revealed=true;renderRev();}
function skipKnown(level){if(!cur)return;const wid=cur.split(':')[0];(level==='m'?markMastered:markKnown)(wid);['learn','rev','fresh'].forEach(k=>{rq[k]=rq[k].filter(cid=>cid.split(':')[0]!==wid);});nextCard();}
/* One grade = one undo step. The snapshot holds everything a grade can touch, so undo is exact. */
function grade(g){
  lastGrade=g;haptic(g===1?'again':'good');
  if(animOn()){const st=document.querySelector('#vRev .stage');if(st){st.classList.add(g===1?'swipe-left':'swipe-right');}}
  if(!cur)return;
  const snap=o=>JSON.parse(JSON.stringify(o||{}));
  undoStack.push({cid:cur,card:snap(S.cards[cur]),log:snap(S.log),intro:snap(S.intro),gintro:snap(S.gintro),hard:(S.hard||[]).slice(),pick:(S.pick||[]).slice(),ses:snap(SES),rq:snap(rq)});
  if(undoStack.length>25)undoStack.shift();
  undoStack[undoStack.length-1].sd=sdAnswer(isGram(cur)?'g':modeOf(cur)==='prod'?'w':'r',isGram(cur)?cur:cur.split(':')[0],g,{gap:knSince(knOf(S.cards[cur]),tmToday())});
  const was=S.cards[cur]; if(!was||was.st===undefined)SES.newN++;
  SES.n++; SES.g[g]=(SES.g[g]||0)+1;
  if(g>=3){SES.run++;if(SES.run>SES.best)SES.best=SES.run;} else SES.run=0;
  rate(cur,g);sessionN++;
  ['learn','rev','fresh'].forEach(k=>{const i=rq[k].indexOf(cur);if(i>-1)rq[k].splice(i,1);});
  const c=S.cards[cur];
  /* still in its learning steps → back into this session, unless the grade just parked it as a leech */
  if(!c.susp&&c.due<=Date.now()+15*MIN&&(c.st==='learn'||c.st==='relearn'))rq.learn.push(cur);
  nextCard();
}
function doUndo(){ // step back through as many cards as the stack holds
  const u=undoStack.pop(); if(!u)return; sdUndo(u.sd);
  mgBack(S,S.cards,u.cid,u.card);
  S.log=u.log;logKeep(dkey(new Date()));S.intro=u.intro;
  if(u.hard){S.gintro=u.gintro;S.hard=u.hard;S.pick=u.pick;}
  if(u.ses)Object.assign(SES,u.ses);
  rq=u.rq;   /* and the session's queue, so that the card is in it again */
  save();
  cur=u.cid;revealed=true;sessionN=Math.max(0,sessionN-1);renderRev();
}

/* review: card slides in; the grade you just gave colours the edge of the next card for a beat */
let lastGrade=0;

const SES={t0:0,n:0,g:[0,0,0,0,0],run:0,best:0,newN:0,lastRun:0};
function sesReset(){SES.t0=Date.now();SES.n=0;SES.g=[0,0,0,0,0];SES.run=0;SES.best=0;SES.newN=0;SES.lastRun=0;}

/* the older books and the grammar cards, asked for by name */
function revOld(){REV_OLD=true;go('rev');}
let REV_OLD=false;
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
