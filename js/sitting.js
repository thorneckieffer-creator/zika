/* The day's sitting: the term's writes, one word at a time, in the Review tab. The set itself is worked out from the
   schedule and the cards every time (tmNow, js/term.js), so nothing about a sitting is stored: leaving and coming
   back finds the next word that is still owed. The same sitting runs Catch-up's ladder (the crash course's words,
   tmCrashPlan) when it is started with 'crash'.

   The order is fixed (tmNext): the words of the nearest 聽寫 or test first (due, then new; the new ones first on its
   eve), then the next date's, then everything with no date, then whatever was missed, until it is written right once.
   New words are shown five at a time, and those five written from memory before the next is shown.

   A card asks with the pinyin and the voice, and nothing else; the English is one tap away ("meaning"), and once it
   has been looked at the best the card can get is ~ Shaky. A word that shares its pinyin with another word met so far
   shows its shortest gloss as well, which caps nothing. The answer is the word with its stroke order and usage.
   Three grades, no intervals: 1 ✗ Missed, 2 ~ Shaky, 3 ✓ Wrote it. A new word is tried first: "Learn it" (1 or 2)
   asks it from memory once five are learned, "✓ Wrote it cold" (3) sends it three days out. */

const TS={on:false,src:'day',cur:null,kind:'',revealed:false,peek:'',force:null,last:'',undo:[],n:0,right:0,t0:0,grade:0,spoke:'',party:0};

/* ---------- the sitting's clock (his real pace, v90) ----------
   Each sitting of the day's set is written into the term's record of its day (`S.term.days[day].sit`, a list), so
   that Today's time can come from his own pace (tmPace, js/term.js) once five sittings exist. One entry:
     { s, e, w, n, x, tw, tn, dv }   start and last answer (ms), writes answered, new words met, time away (ms) inside
                                      [s, e], the time on the writes and on the new words (ms; tw + tn = e - s - x), the
                                      device it was on (DEVICE.id; with s it is the entry's key, so a merge of two
                                      devices' copies keeps both and never doubles one: js/merge.js)
   Time away is the Review tab left, or the part of a pause without a touch or a key that is past what the card can take
   on paper: ten minutes on a new word being learned, three on any other. A page that was hidden is judged by the same
   pause: he writes on paper, and the phone locks itself meanwhile. A pause of thirty minutes or more, or the day
   turning, ends the sitting; the next answer starts a new one. No timer runs: a pause is measured at the next touch,
   so nothing is left ticking when no sitting is open. Only the day's set is timed, not Catch-up's ladder. */
const TP_LEARN=10*60000, TP_WRITE=3*60000, TP_GAP=30*60000;
const TP={on:false,day:'',s:0,last:0,mark:0,x:0,xs:0,w:0,n:0,tw:0,tn:0,away:0};
/* the sitting starts (or, after a short break on another tab, carries on) */
function tpOpen(){
  const now=Date.now();
  if(TP.on&&TP.day===tmToday()){if(TP.away){tpBack(now);return;}if(now-TP.last<TP_GAP)return;}
  tpFresh(now);
}
function tpFresh(now){Object.assign(TP,{on:true,day:tmToday(),s:now,last:now,mark:now,x:0,xs:0,w:0,n:0,tw:0,tn:0,away:0});}
function tpAdd(ms){if(ms>0){TP.x+=ms;TP.xs+=ms;}}
/* a touch or a key while the sitting is open: a pause past what the card can take is time away; a long one, or a new
   day, starts a new sitting */
function tpTouch(now){
  if(!TP.on||TP.away)return;
  if(!(TS.on&&TS.src==='day')){TP.away=TP.last;return;}   /* Review went on to the older books: away since the last touch */
  now=now||Date.now(); const gap=now-TP.last;
  if(gap>=TP_GAP||tmToday()!==TP.day){tpFresh(now);return;}
  tpAdd(gap-(TS.kind==='new'?TP_LEARN:TP_WRITE));
  TP.last=now;
}
/* the Review tab left: away from here on */
function tpLeave(){if(!TP.on||TP.away)return;const now=Date.now();tpTouch(now);if(!TP.away)TP.away=now;}
function tpBack(now){
  if(!TP.on||!TP.away)return;
  now=now||Date.now(); const gap=now-TP.away; TP.away=0;
  if(gap>=TP_GAP||tmToday()!==TP.day){tpFresh(now);return;}
  tpAdd(gap); TP.last=now;
}
/* one answer: a write ('w') or a new word met ('n'); the time since the last answer, less the time away, is its */
function tpStep(k){
  if(!TP.on||TS.src!=='day')return;
  const now=Date.now(); if(TP.away)tpBack(now); tpTouch(now);
  const dur=Math.max(0,now-TP.mark-TP.xs);
  if(k==='n'){TP.n++;TP.tn+=dur;}else{TP.w++;TP.tw+=dur;}
  TP.mark=now; TP.xs=0; tpPut(now);
}
/* an answer taken back: it no longer counts, though the time it took stays (the next answer is the same card) */
function tpUndo(k,key){
  if(!key)return;                                /* an answer in Catch-up's ladder: never timed, and the record just put back has the sitting as it was */
  if(!TP.on||key!==tpKey())return tpPut();
  if(k==='n'){if(TP.n>0)TP.n--;}else if(TP.w>0)TP.w--;
  tpPut();
}
function tpKey(){return DEVICE.id+'@'+TP.s;}
/* the sitting into its day's record, found by its key (an undo or a merge may have put the list back as it was) */
function tpPut(e){
  if(!TP.on||TP.w+TP.n===0)return;
  const T=tmGet(), rec=T.days[TP.day]=T.days[TP.day]||{}, list=rec.sit=Array.isArray(rec.sit)?rec.sit:[];
  const i=list.findIndex(x=>x.dv===DEVICE.id&&x.s===TP.s), prev=i>=0?list[i]:null;
  const ent={s:TP.s,e:e||(prev?prev.e:TP.mark),w:TP.w,n:TP.n,x:TP.x,tw:TP.tw,tn:TP.tn,dv:DEVICE.id};
  if(i>=0)list[i]=ent; else list.push(ent);
}

/* the plan the sitting runs: the day's set, or Catch-up's ladder */
function tmSitPlan(){return TS.src==='crash'?tmCrashPlan():tmNow();}
/* Is there a term at all? Then the Review tab is the sitting, with the day's set or, when it is done or empty, the
   three things to do next; otherwise (a deck with no term lessons) it is the FSRS review. */
function tmSitWanted(){try{return tmM().lessons.length>0||tmOwn().length>0;}catch(e){return false;}}
function tmSitStart(src){
  TS.on=true; TS.src=src==='crash'?'crash':'day'; cur=null; rq=null; undoStack.length=0;
  TS.undo.length=0; TS.n=0; TS.right=0; TS.t0=Date.now(); TS.force=null; TS.last=''; TS.grade=0; TS.party=0; TS.peek='';
  if(TS.src==='day')tpOpen(); else tpLeave();
  tmSitNext();
}
/* Catch-up's ladder runs in the Review tab, as the day's set does */
function tmCrashStart(){CRASH_SIT=true;go('rev');}
let CRASH_SIT=false;
function tmSitNext(){
  const p=tmSitPlan(); let n=TS.force; TS.force=null;
  if(!n){
    n=tmNext(p);
    /* a word missed again does not come straight back when another is waiting */
    if(n&&n.kind==='again'&&n.id===TS.last&&p.again.length>1)n={id:p.again[1].id,kind:'again'};
  }
  TS.cur=n?n.id:null; TS.kind=n?n.kind:''; TS.revealed=!!(n&&n.shown);
  if(!(n&&n.shown))TS.peek='';                  /* a new card starts unpeeked; an undone one keeps what it had */
  tmSitRender();
}
function tmSitReveal(){if(!TS.cur||TS.revealed)return;tpTouch();TS.revealed=true;tmSitRender();}
/* the English, asked for on the front: the card can then get no better than ~ Shaky */
function tmSitPeek(){if(!TS.cur||TS.revealed)return;tpTouch();TS.peek=TS.cur;tmSitRender();}
function tmSitCapped(){return !!TS.cur&&TS.peek===TS.cur;}

/* everything one answer can change, so that undo is exact */
function tmSitSnap(){
  const cid=TS.cur+':prod', deck=tmDeckOf(TS.cur), T=tmGet(), day=tmToday(), copy=o=>o===undefined?undefined:JSON.parse(JSON.stringify(o));
  TS.undo.push({id:TS.cur,kind:TS.kind,had:cid in deck,card:copy(deck[cid]),log:copy(S.log),hard:(S.hard||[]).slice(),day,rec:copy(T.days[day]),n:TS.n,right:TS.right,peek:TS.peek,tp:TS.src==='day'?tpKey():''});   /* the ladder is not timed: its undo takes nothing off the sitting */
  if(TS.undo.length>25)TS.undo.shift();
}
function tmSitUndo(){
  const u=TS.undo.pop(); if(!u)return;
  const cid=u.id+':prod', deck=tmDeckOf(u.id), T=tmGet();
  if(u.had)deck[cid]=u.card; else delete deck[cid];
  S.log=u.log; S.hard=u.hard;
  if(u.rec)T.days[u.day]=u.rec; else delete T.days[u.day];
  tpUndo(u.kind==='new'?'n':'w',u.tp);   /* the sitting's own count, which the record just put back has lost */
  TS.n=u.n; TS.right=u.right; TS.peek=u.peek===u.id?u.id:''; QV++; save();
  TS.force={id:u.id,kind:u.kind,shown:true}; TS.grade=0; tmSitNext();
}
/* the keys and the swipes: 1 missed, 2 shaky, 3 wrote it; on a new word 1 and 2 learn it, 3 is a cold write. After
   "meaning" a 3 counts as a 2, and a new word can only be learned. */
function tmSitKey(g){
  if(!TS.cur||!TS.revealed)return;
  const capped=tmSitCapped();
  if(TS.kind==='new'){if(g===3&&!capped)tmSitCold();else tmSitLearn();return;}
  if(capped&&g===3)g=2;
  if(TS.kind==='again'&&g===2&&!capped)return;   /* a repeat is written right or it is not; after "meaning" it stays owed */
  tmSitGrade(g);
}
function tmSitAway(g){haptic(g===1?'again':'good');if(animOn()){const st=document.querySelector('#vRev .stage');if(st)st.classList.add(g===1?'swipe-left':'swipe-right');}}
function tmSitGrade(g){
  if(!TS.cur)return; if(tmSitCapped()&&g===3)g=2; tmSitAway(g); tmSitSnap();
  TS.n++; if(g===3)TS.right++; TS.grade=g; TS.last=TS.cur;
  tpStep('w'); tmDoGrade(TS.cur,g); tmSitNext();
}
function tmSitLearn(){if(!TS.cur)return;tmSitAway(3);tmSitSnap();TS.grade=0;TS.last=TS.cur;tpStep('n');tmDoLearn(TS.cur);tmSitNext();}
function tmSitCold(){if(!TS.cur||tmSitCapped())return;tmSitAway(3);tmSitSnap();TS.n++;TS.right++;TS.grade=3;TS.last=TS.cur;tpStep('n');tmDoCold(TS.cur);tmSitNext();}

/* a date said the way a person would: today, tomorrow, Wednesday, Mon 4 Jan */
function tmWhen(day,today){
  today=today||tmToday(); const n=tmNum(day)-tmNum(today), d=new Date(tmNum(day)*86400000), wd=d.getUTCDay();
  const names=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], mon=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return n===0?'today':n===1?'tomorrow':n===-1?'yesterday':(n>1&&n<7)?names[wd]:names[wd].slice(0,3)+' '+d.getUTCDate()+' '+mon[d.getUTCMonth()];
}
function tmSetName(k){return '生詞'+(k===1?'一':'二');}
/* where a word stands, in a few words: for the sitting's top line and the Library's rows */
function tmWordLine(wid){
  const t=tmWordSt(wid), today=tmToday();
  if(!t)return 'not started';
  if(t.r===0)return 'met today';
  return 'rung '+t.r+' of '+TM_TOP+(t.d<=today?' · due':' · back '+tmWhen(t.d,today));
}
/* the rung as seven dots, the ones reached filled; a last write missed shows in the miss colour */
function tmDots(wid){
  const t=tmWordSt(wid); if(!t)return '';
  let h=''; for(let i=1;i<=TM_TOP;i++)h+='<i'+(i<=t.r?' class="on"':'')+'></i>';
  return `<span class="rdots${t.g===1?' miss':''}" title="${esc(tmWordLine(wid))}" aria-label="${esc(tmWordLine(wid))}">${h}</span>`;
}
/* the day a word is next written, as the Library says it */
function tmNextLine(wid){
  const t=tmWordSt(wid), today=tmToday();
  if(byId[wid]&&tmHas(wid)&&tmSkips(byId[wid]))return 'not asked in writing';   /* a name with names off, or a word with no character (EMBA) */
  if(!t)return 'not started';
  if(t.r===0||t.d<=today)return t.l===today?'written today':'to write today';
  return 'next written '+tmWhen(t.d,today);
}
/* the time a number of writes and new words takes: at his own pace once five sittings exist (tmRate, js/term.js) */
function tmMins(writes,fresh,r){r=r||tmRate();return Math.max(1,Math.round((writes*r.w+fresh*r.n)/60));}
function tmAbout(writes,fresh){const r=tmRate(), n=tmMins(writes,fresh,r);return 'about '+n+' minute'+(n===1?'':'s')+(r.own?' at your pace':' (an estimate)');}
/* the question side of a write: the voice and the pinyin, the shortest gloss when the pinyin alone is ambiguous, and
   the English one tap away */
function tmFront(w,peek,onPeek){
  const twin=tmHomophone(w);
  return `<div style="text-align:center;margin:2px 0">${spkBtn(w.id,1)}</div>
      <div class="pyline wfront">${tonePinyin(esc(w.p))}</div>
      ${twin&&!peek?`<div class="twin" title="another word you have met is said the same way: this is the one meant">${esc(twin)}</div>`:''}
      ${peek?`<div class="meaning peeked">${esc(w.m)}</div><div class="small muted">best grade now ~ Shaky</div>`:`<div><span class="link small" onclick="${onPeek}">meaning</span></div>`}
      ${window.usHint?usHint(w):''}`;
}


/* The answer in two columns (an iPad on its side) is on screen whole, with its grades, before any scrolling. Where
   showing fewer usage phrases makes it so, it shows two, or one, and "N more" opens the rest. Where it does not (the
   left column is the tall one, or one phrase is still too many) nothing is cut and the card scrolls under the held
   grades as before. It measures the layout (offsetTop, offsetHeight), not what is drawn: it runs when the stroke boxes
   arrive, in the middle of the card's flip, and a turning card is drawn shorter than it is. */
function tmSitFit(){
  if(view!=='rev'||!matchMedia('(min-width:900px) and (max-height:900px)').matches)return;
  const st=document.querySelector('#vRev .stage.ts'), g=document.querySelector('#vRev .grades'), box=st&&st.querySelector('.us-box'), w=box&&byId[box.dataset.w];
  if(!w||!g)return;
  let top=0; for(let e=st;e;e=e.offsetParent)top+=e.offsetTop;
  const room=innerHeight-top-parseFloat(getComputedStyle(g).marginTop)-g.offsetHeight-1, all=box.outerHTML;   /* 1: the sizes are whole pixels */
  if(st.offsetHeight<=room)return;
  for(let n=box.querySelectorAll('.us-row').length-1;n>=1;n--){
    st.querySelector('.us-box').outerHTML=usBlock(w,false,n);
    if(st.offsetHeight<=room)return;
  }
  st.querySelector('.us-box').outerHTML=all;
}
function tmSitRender(){
  const el=document.getElementById('vRev'); if(!el)return;
  badge();
  const p=tmSitPlan();
  if(!TS.cur){(TS.src==='crash'?tmCrashDone:tmSitDone)(el,p);return;}
  const w=tmW(TS.cur), kind=TS.kind, left=p.left+p.again.length, done=p.done-p.again.length, frac=p.total?Math.min(1,done/p.total):0;   /* a miss still owed is left, not done */
  if(!w){TS.cur=null;tmSitRender();return;}
  const capped=tmSitCapped(), crash=TS.src==='crash';
  const tag=kind==='new'?'New · try it first':kind==='pend'?'New · from memory':kind==='again'?'Again · until right':crash?'Catch-up · Write':'聽寫 · Write';
  const zh=w.t.split('（')[0], where=w.mine?'My words':esc(lnLabel(w.l));
  const front=`<div class="hint">${kind==='new'?'a new word: try to write it before you look':'listen, write it on paper, then check'}</div>`+tmFront(w,capped,'tmSitPeek()');
  const back=`<div class="rv-main"><div class="bigzh zh" style="font-size:56px">${w.mine?esc(w.t):dcZh(w.t)}</div>
      ${S.settings.strokeAnim?`<div id="strokeHost" class="strokerow"></div>
      <div class="stroketools"><button class="btn sm ghost" onclick="playStrokes('strokeHost')">Replay strokes ▶</button></div>`:''}
      <div class="pos" style="text-align:center">${esc(w.m)}</div>
      <div class="row" style="justify-content:center;gap:8px"><span class="pyline" style="font-size:var(--fs4)">${tonePinyin(esc(w.p))}</span>${spkBtn(w.id)}${tcMicBtn(w.id)}${awBtn(w.t,w.p)}${lvChipW(w)}</div>${snCollo(w)}
      ${w.s?`<div class="simpnote">简体 ${esc(w.s)}</div>`:''}</div>
      <div class="ts-side">${compLines(w.t)}${window.usBlock&&!w.mine?usBlock(w):''}</div>`;
  const cap=capped?`<div class="small muted" style="text-align:center;margin-top:8px">You looked at the meaning: ~ Shaky is the best this card can get.</div>`:'';
  const grades=kind==='new'
    ?(capped?`<div class="grades g1w"><button data-sw="l" onclick="tmSitLearn()"><span class="g2">Learn it</span><span class="iv">copy it out · asked again soon</span></button></div>
      <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>1</kbd> learn it</div>`
      :`<div class="grades g2"><button data-sw="l" onclick="tmSitLearn()"><span class="g2">Learn it</span><span class="iv">copy it out · asked again soon</span></button>
        <button data-sw="r" onclick="tmSitCold()"><span class="g3">✓ Wrote it cold</span><span class="iv">back in 3 days</span></button></div>
      <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>1</kbd> learn it · <kbd>3</kbd> wrote it</div>`)
    :kind==='again'
    ?`<div class="grades g2"><button data-sw="l" onclick="tmSitGrade(1)"><span class="g1">✗ Missed</span></button>${capped?`<button data-sw="u" onclick="tmSitGrade(2)"><span class="g2">~ Shaky</span></button>`:`<button data-sw="r" onclick="tmSitGrade(3)"><span class="g3">✓ Wrote it</span></button>`}</div>
      <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>1</kbd> missed · <kbd>${capped?2:3}</kbd> ${capped?'shaky':'wrote it'}</div>`
    :`<div class="grades ${capped?'g2':'g3'}"><button data-sw="l" onclick="tmSitGrade(1)"><span class="g1">✗ Missed</span></button><button data-sw="u" onclick="tmSitGrade(2)"><span class="g2">~ Shaky</span></button>${capped?'':`<button data-sw="r" onclick="tmSitGrade(3)"><span class="g3">✓ Wrote it</span></button>`}</div>
      <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>1</kbd> missed · <kbd>2</kbd> shaky${capped?'':' · <kbd>3</kbd> wrote it'} · <kbd>u</kbd> undo</div>
      <div class="small muted swh" style="text-align:center;margin-top:8px">or swipe the card: ← missed · ↑ shaky${capped?'':' · → wrote it'}</div>`;
  el.innerHTML=`<div class="sbar"><i style="width:${Math.round(frac*100)}%"></i></div>
    <div class="srow"><span class="small muted">${done} done · ${left} left</span><span class="link small focuslink" onclick="document.body.classList.toggle('focus')" title="hide the header and tabs (f)">${document.body.classList.contains('focus')?'exit focus':'focus'}</span></div>
    <div class="rev-top ts-top">
      <span class="mtag prod">${tag}</span>
      <span>${TS.undo.length?`<span class="link" onclick="tmSitUndo()" title="take back the last answer (u)">← back</span> · `:''}${where}${kind==='again'?'':' · '+(kind==='new'||kind==='pend'?'new':esc(tmWordLine(w.id)))}</span>
    </div>
    <div class="stage${TS.revealed?' ts':''}">${TS.revealed?back:front}</div>
    ${TS.revealed?grades+cap:`<div style="margin-top:16px"><button class="btn big" onclick="tmSitReveal()">Show answer</button></div>
      <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>space</kbd> · <kbd>m</kbd> meaning</div>`}`;
  if(TS.revealed){
    if(S.settings.strokeAnim&&document.getElementById('strokeHost'))renderStrokes('strokeHost',zh,{});
    try{const st=el.querySelector('.stage');if(st&&!st.querySelector('.lookup'))st.insertAdjacentHTML('beforeend',lookupRow(w.t));}catch(e){}
    if(S.settings.strokeAnim)ensureHW().then(tmSitFit); else tmSitFit();   /* once the stroke boxes are in: renderStrokes asked first, so they are */
  }else if(TS.spoke!==w.id+kind){
    TS.spoke=w.id+kind; if(S.settings.autoplayAudio)setTimeout(()=>{if(TS.cur===w.id&&view==='rev')speakWord(w.id);},200);
  }
  if(animOn()){const st=el.querySelector('.stage');if(st){st.classList.add(TS.revealed?'flip-in':'slide-in');
    if(TS.grade&&!TS.revealed){st.classList.add(TS.grade===1?'from-again':TS.grade===2?'from-hard':'from-good');TS.grade=0;}
    st.addEventListener('animationend',()=>st.classList.remove('slide-in','flip-in'),{once:true});}}
}

/* The end of the day's set, or a day with nothing to write: what was done, and the three things to do next, in this
   order and nothing else: 聽寫 rehearsal for the next dated set, extra writes for the weakest twenty words, the older
   books' cards (at most the day's cap). */
function tmSitDone(el,p){
  const today=tmToday(), tom=tmTomorrow(), ev=tmNextDated(), weak=tmWeakest(20);
  let old=0; try{old=dueCount();}catch(e){}
  try{if(lvIntake())myBadge();}catch(e){}   /* class words and the Core 1000's come in once the day's set is done (js/levels.js); they wait in My words */
  const fin=p.total>0;
  const offer=(t,d,js,on)=>`<div class="orow"><div><b>${t}</b><div class="small muted">${d}</div></div><button class="btn sm${on?'':' ghost'}" onclick="${js}">${on?'Start':'Open'}</button></div>`;
  const evName=ev?(ev.kind==='test'?'Lesson test':ev.kind==='d1'?'聽寫 1':'聽寫 2')+' · Book '+bookOf(ev.l)+' Lesson '+lnInBook(ev.l):'';
  const offers=[
    ev?(ev.kind==='test'&&rhMockOn(ev.day,today,ev.l)
      ?offer('Mock test',`${evName} · ${tmWhen(ev.day,today)} · ${(n=>n===1?'its one written word':'the '+n+' weakest words')(rhMockIds(ev.l).length)}, then the lesson’s patterns`,`rhStartEvent('${ev.day}','${ev.kind}',${ev.l})`,true)
      :offer('聽寫 rehearsal',`${evName} · ${tmWhen(ev.day,today)} · ${ev.ids.length} words`,`rhStartEvent('${ev.day}','${ev.kind}',${ev.l})`,true)):'',
    weak.length?offer('Extra writes',`the ${weak.length} weakest words of the term, written once more`,`drillDictRun(tmWeakest(20),'Extra writes · the weakest ${weak.length}')`,!ev):'',
    old?offer('Older books',tmWallLine(),'revOld()',!ev&&!weak.length):''].join('');
  el.innerHTML=`<div class="card done">
    <div class="zhd zh">${!fin?'今天':p.missed?'做得好':'太棒了'}</div>
    <div style="font-weight:600;font-size:var(--fs3);margin-bottom:12px">${fin?'Done for today':'Nothing to write today'}</div>
    ${fin?`<div class="sum">
      <div><b data-count="${p.done}">0</b><span>written</span></div>
      ${p.newDone?`<div><b data-count="${p.newDone}">0</b><span>new words</span></div>`:''}
      ${p.missed?`<div><b data-count="${p.missed}">0</b><span>missed</span></div>`:''}
      <div><b data-count="${tom.total}">0</b><span>tomorrow</span></div>
    </div>`:''}
    <div class="small muted" style="margin-top:12px">${tom.total?`Tomorrow: ${tom.total} to write${tom.newTotal?', '+tom.newTotal+' of them new':''}, ${tmAbout(tom.total,tom.newTotal)}.`:'Nothing is due tomorrow.'}${p.rolled?` ${p.rolled} more moved to tomorrow, over today’s limit of ${p.cap}.`:''}</div>
    </div>
    ${offers?`<div class="card offers"><div class="lab">Next, if you have time</div>${offers}</div>`:''}`;
  countUp(el);
  if(TS.n>0&&!TS.party){TS.party=1;if(animOn())confetti();haptic('done');}
}
/* Review's line for the older books: how many today's number still serves, any held back by it, and, once the wall
   is spread (tmWallDue, js/term.js), that the rest wait on later days, never more than the number a day */
function tmWallLine(){
  const o=tmWallToday(), more=Math.max(0,o.waiting-o.today);
  if(!o.spread)return `${o.today} ready · at most ${o.cap} a day, most-forgotten first`;
  return `${o.today} waiting today`+(more?` · ${more} more held over to the next days`:'')+` · the rest are spread over the days ahead, at most ${o.cap} a day`;
}
/* the end of Catch-up's ladder for today */
function tmCrashDone(el,p){
  el.innerHTML=`<div class="card done">
    <div class="zhd zh">${p.done?'做得好':'追進度'}</div>
    <div style="font-weight:600;font-size:var(--fs3);margin-bottom:4px">${p.done?'Catch-up writes done':'Nothing to write in Catch-up now'}</div>
    <div class="small muted">${p.done?p.done+' written today. ':''}${p.waiting?(p.open?p.waiting+' crash-course words still wait; '+(S.settings.crashIntake??5)+' join a day.':'New ones join once today’s set is done.'):'No crash-course word is waiting.'}</div>
    <div style="margin-top:16px"><button class="btn" onclick="go('catch')">Back to Catch-up</button></div></div>`;
  countUp(el);
  if(TS.n>0&&!TS.party){TS.party=1;if(animOn())confetti();haptic('done');}
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
