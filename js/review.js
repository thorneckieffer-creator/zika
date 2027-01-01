/* The FSRS review: everything outside the term (the older books' read cards), at most the day's
   cap (buildQueue, js/core.js). The session's queue, the card front and back, grading, undo, the progress line and
   the summary at the end. The Review tab opens the day's sitting instead (js/sitting.js) whenever there is a term;
   this one is reached by name only: Catch-up's "Review", and "Older books" at the end of a session. */

/* ---- REVIEW ---- */
let rq=null, cur=null, revealed=false, undoStack=[], lastGrade=0;
/* The Review tab. REV_OLD (the older books were asked for by name) and CRASH_SIT (Catch-up's ladder) are set by
   whoever starts it and used once. */
function startReview(){
  if(SIT_END){SIT_END=false;tmSitEnd();return;}
  if(CRASH_SIT){CRASH_SIT=false;REV_OLD=false;LA.r=null;tmSitStart('crash');return;}
  if(!REV_OLD&&LA.r&&laShow())return;            /* a round of practice is open (js/again.js) */
  if(!REV_OLD&&tmSitWanted()){if(RF.open)rfShow();else tmSitStart();return;}
  REV_OLD=false; LA.r=null; laKeep(); TS.on=false; TS.cur=null;
  sesReset(); undoStack.length=0; rq=buildQueue();
  nextCard();
}
function pickNext(){
  const now=Date.now();
  const learnDue=rq.learn.filter(cid=>S.cards[cid]&&S.cards[cid].st!==undefined&&S.cards[cid].due<=now);
  if(learnDue.length)return learnDue[0];
  if(rq.rev.length)return rq.rev[0];
  if(rq.learn.length)return rq.learn[0];
  return null;
}
function nextCard(){cur=pickNext();revealed=false;renderRev();if(!cur&&SES.n)haptic('done');}
/* the card, or the end of the session. Only read cards that have been graded before come here (queueWords, js/core.js) */
function renderRev(){
  const el=document.getElementById('vRev'); if(!cur){revEnd(el);return;}
  const w=wordOf(cur), c=S.cards[cur]||{}, run=SES.run, pop=run>=3&&run!==SES.lastRun, focus=document.body.classList.contains('focus'); SES.lastRun=run;
  /* the card slides in; the grade just given colours the edge of the next one for a beat */
  let cls=''; if(animOn()){cls=revealed?' flip-in':' slide-in'; if(lastGrade&&!revealed){cls+=lastGrade===1?' from-again':lastGrade===2?' from-hard':' from-good';lastGrade=0;}}
  const iv=g=>{const t=previewIv(c,cur,g), d=/^(\d+)d$/.exec(t); return d?t+' · '+fmtDay(Date.now()+d[1]*DAY):t;};   /* and the day it comes back */
  const front=`<div class="bigzh zh">${esc(w.t)}</div><div class="hint">meaning · pinyin · tones — say it aloud</div>`;
  const back=()=>`<div class="rv-main"><div class="bigzh zh" style="font-size:56px">${dcZh(w.t)}</div>
      ${w.pos?`<div class="pos">${lvPosHtml(w.pos)}</div>`:''}
      <div class="meaning">${esc(w.m)}</div>
      <div class="row" style="justify-content:center;gap:8px"><span class="pyline">${tonePinyin(esc(w.p))}</span>${spkBtn(w.id)}${tcMicBtn(w.id)}${awBtn(w.t,w.p)}${lvChipW(w)}</div>${snCollo(w)}
      ${w.s?`<div class="simpnote">简体 ${esc(w.s)}</div>`:''}
      ${compLines(w.t)}</div>
      ${usBlock(w)}${lookupRow(w.t)}`;
  el.innerHTML=`<div class="srow"><span class="small muted">${oldDoneToday()} today</span>${run>=3?`<span class="runchip ${pop?'pop':''}">${run} in a row${run>=10?' ✦':''}</span>`:''}<span class="small srow-r"><span class="link" role="button" tabindex="0" onclick="go('home')">exit</span><span class="link focuslink" onclick="document.body.classList.toggle('focus')" title="hide the header and tabs (f)">${focus?'exit focus':'focus'}</span></span></div>
  <div class="rev-top">
    <span class="mtag rec">${MODE_LABEL.rec}</span>
    <span>${undoStack.length?`<span class="link" onclick="doUndo()" title="step back through your last ${undoStack.length} answers">← back</span>`:''}</span>
  </div>
  <div class="stage${cls}">${revealed?back():front}</div>
  ${revealed?`<div class="grades">
      <button data-sw="l" onclick="grade(1)"><span class="g1">Again</span><span class="iv">${iv(1)}</span></button>
      <button data-sw="u" onclick="grade(2)"><span class="g2">Hard</span><span class="iv">${iv(2)}</span></button>
      <button data-sw="r" onclick="grade(3)"><span class="g3">Good</span><span class="iv">${iv(3)}</span></button>
      <button onclick="grade(4)"><span class="g4">Easy</span><span class="iv">${iv(4)}</span></button>
    </div>
    <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd></div>`
  :`<div style="margin-top:16px"><button class="btn big" onclick="reveal()">Show answer</button></div>
    <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>space</kbd></div>`}`;
  if(cls){const st=el.querySelector('.stage'); st.addEventListener('animationend',()=>st.classList.remove('slide-in','flip-in'),{once:true});}
  if(!revealed)shWarm(); else if(S.settings.autoplayAudio)setTimeout(()=>speakWord(w.id),120);
}
/* nothing more to ask: what the session was, or, when there was none, why nothing comes */
function revEnd(el){
  const n=SES.n, acc=n?Math.round((SES.g[3]+SES.g[4])/n*100):0, mins=Math.max(1,Math.round((Date.now()-SES.t0)/60000)), soon=dueCount(), next=nextDueText();
  const num=(v,t,suf)=>`<div><b data-count="${v}"${suf?` data-suf="${suf}"`:''}>0</b><span>${t}</span></div>`;
  el.innerHTML=!n?`<div class="card done">
      <div class="zhd zh">做得好</div>
      <div style="font-weight:600;font-size:var(--fs3);margin-bottom:4px">All caught up</div>
      <div class="muted small">0 cards this session. Nothing more from the older books today: they come at most ${oldCap()} a day.</div>
      <div style="margin-top:16px"><button class="btn ghost" onclick="go('home')">Back to Today</button></div>
    </div>`:`<div class="card done"><div class="zhd zh">${acc>=90?'太棒了':acc>=70?'做得好':'加油'}</div>
      <div style="font-weight:600;font-size:var(--fs3);margin-bottom:12px">${soon?'Session done':'All caught up'}</div>
      <div class="sum">
        ${num(n,'cards')}
        ${num(acc,'recalled','%')}
        ${num(mins,'min')}
        ${num(SES.best,'best run')}
      </div>
      <div class="hero-meta" style="justify-content:center;margin-top:12px">
        ${next?`<span class="chip">${esc(next)}</span>`:''}
        ${SES.g[1]?`<span class="chip warn">${SES.g[1]} to revisit</span>`:''}
      </div>
      <div class="row" style="justify-content:center;gap:8px;margin-top:20px">
        ${soon?`<button class="btn" onclick="revOld()">Keep going</button>`:''}
        <button class="btn ghost" onclick="go('home')">Back to Today</button>
      </div></div>`;
  if(n)countUp(el);
}
function reveal(){revealed=true;renderRev();}
/* One grade = one undo step. The snapshot holds everything a grade can touch, so undo is exact. */
function grade(g){
  lastGrade=g;haptic(g===1?'again':'good');
  if(animOn()){const st=document.querySelector('#vRev .stage');if(st){st.classList.add(g===1?'swipe-left':'swipe-right');}}
  if(!cur)return;
  const snap=o=>JSON.parse(JSON.stringify(o||{}));
  undoStack.push({cid:cur,card:snap(S.cards[cur]),log:snap(S.log),intro:snap(S.intro),hard:(S.hard||[]).slice(),pick:(S.pick||[]).slice(),ses:snap(SES),rq:snap(rq)});
  if(undoStack.length>25)undoStack.shift();
  undoStack[undoStack.length-1].sd=sdAnswer('r',cur.split(':')[0],g,{gap:knSince(knOf(S.cards[cur]),tmToday())});
  SES.n++; SES.g[g]=(SES.g[g]||0)+1;
  if(g>=3){SES.run++;if(SES.run>SES.best)SES.best=SES.run;} else SES.run=0;
  rate(cur,g);
  ['learn','rev'].forEach(k=>{const i=rq[k].indexOf(cur);if(i>-1)rq[k].splice(i,1);});
  const c=S.cards[cur];
  /* still in its learning steps → back into this session, unless the grade just parked it as a leech */
  if(!c.susp&&c.due<=Date.now()+15*MIN&&(c.st==='learn'||c.st==='relearn'))rq.learn.push(cur);
  nextCard();
}
function doUndo(){ // step back through as many cards as the stack holds
  const u=undoStack.pop(); if(!u)return; sdUndo(u.sd);
  mgBack(S,S.cards,u.cid,u.card);
  S.log=u.log;logKeep(dkey(new Date()));S.intro=u.intro;
  if(u.hard){S.hard=u.hard;S.pick=u.pick;}
  if(u.ses)Object.assign(SES,u.ses);
  rq=u.rq;   /* and the session's queue, so that the card is in it again */
  save();
  cur=u.cid;revealed=true;renderRev();
}

const SES={t0:0,n:0,g:[0,0,0,0,0],run:0,best:0,lastRun:0};
function sesReset(){SES.t0=Date.now();SES.n=0;SES.g=[0,0,0,0,0];SES.run=0;SES.best=0;SES.lastRun=0;}

/* the older books, asked for by name */
function revOld(){REV_OLD=true;go('rev');}
let REV_OLD=false;
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
