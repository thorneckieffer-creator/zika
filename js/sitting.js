/* The day's sitting: the term's writes, one word at a time, in the Review tab. The set itself is worked out from the
   schedule and the cards every time (tmNow, js/term.js), so nothing about a sitting is stored: leaving and coming
   back finds the next word that is still owed.

   The order is fixed (tmNext): the words first written in the last three days, older words due, today's new words,
   the first write from memory of each new word, then whatever was missed, until it is written right once.

   A card asks with the meaning, the pinyin and the voice; the answer is the word with its stroke order and usage.
   Three grades, no intervals: 1 ✗ Missed, 2 ~ Shaky, 3 ✓ Wrote it. A new word is tried first: "Learn it" (1 or 2)
   keeps it for the end of the sitting, "✓ Wrote it cold" (3) sends it three days out. */

const TS={on:false,cur:null,kind:'',revealed:false,force:null,last:'',undo:[],n:0,right:0,t0:0,grade:0,spoke:'',party:0};

/* is there a term set today (done or not)? Then the Review tab is the sitting; otherwise it is the FSRS review. */
function tmSitWanted(){try{const p=tmNow();return p.total>0||p.again.length>0;}catch(e){return false;}}
function tmSitStart(){
  TS.on=true; cur=null; rq=null; undoStack.length=0;
  TS.undo.length=0; TS.n=0; TS.right=0; TS.t0=Date.now(); TS.force=null; TS.last=''; TS.grade=0; TS.party=0;
  tmSitNext();
}
function tmSitNext(){
  const p=tmNow(); let n=TS.force; TS.force=null;
  if(!n){
    n=tmNext(p);
    /* a word missed again does not come straight back when another is waiting */
    if(n&&n.kind==='again'&&n.id===TS.last&&p.again.length>1)n={id:p.again[1].id,kind:'again'};
  }
  TS.cur=n?n.id:null; TS.kind=n?n.kind:''; TS.revealed=!!(n&&n.shown);
  tmSitRender();
}
function tmSitReveal(){if(!TS.cur||TS.revealed)return;TS.revealed=true;tmSitRender();}

/* everything one answer can change, so that undo is exact */
function tmSitSnap(){
  const cid=TS.cur+':prod', T=tmGet(), day=tmToday(), copy=o=>o===undefined?undefined:JSON.parse(JSON.stringify(o));
  TS.undo.push({id:TS.cur,kind:TS.kind,had:cid in S.cards,card:copy(S.cards[cid]),log:copy(S.log),hard:(S.hard||[]).slice(),day,rec:copy(T.days[day]),n:TS.n,right:TS.right});
  if(TS.undo.length>25)TS.undo.shift();
}
function tmSitUndo(){
  const u=TS.undo.pop(); if(!u)return;
  const cid=u.id+':prod', T=tmGet();
  if(u.had)S.cards[cid]=u.card; else delete S.cards[cid];
  S.log=u.log; S.hard=u.hard;
  if(u.rec)T.days[u.day]=u.rec; else delete T.days[u.day];
  TS.n=u.n; TS.right=u.right; QV++; save();
  TS.force={id:u.id,kind:u.kind,shown:true}; TS.grade=0; tmSitNext();
}
/* the keys and the swipes: 1 missed, 2 shaky, 3 wrote it; on a new word 1 and 2 learn it, 3 is a cold write */
function tmSitKey(g){
  if(!TS.cur||!TS.revealed)return;
  if(TS.kind==='new'){if(g===3)tmSitCold();else tmSitLearn();return;}
  if(TS.kind==='again'&&g===2)return;          /* a repeat is written right or it is not */
  tmSitGrade(g);
}
function tmSitAway(g){haptic(g===1?'again':'good');if(animOn()){const st=document.querySelector('#vRev .stage');if(st)st.classList.add(g===1?'swipe-left':'swipe-right');}}
function tmSitGrade(g){
  if(!TS.cur)return; tmSitAway(g); tmSitSnap();
  TS.n++; if(g===3)TS.right++; TS.grade=g; TS.last=TS.cur;
  tmDoGrade(TS.cur,g); tmSitNext();
}
function tmSitLearn(){if(!TS.cur)return;tmSitAway(3);tmSitSnap();TS.grade=0;TS.last=TS.cur;tmDoLearn(TS.cur);tmSitNext();}
function tmSitCold(){if(!TS.cur)return;tmSitAway(3);tmSitSnap();TS.n++;TS.right++;TS.grade=3;TS.last=TS.cur;tmDoCold(TS.cur);tmSitNext();}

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
function tmMins(writes,fresh){return Math.max(1,Math.round((writes*15+fresh*25)/60));}
function tmAbout(writes,fresh){const n=tmMins(writes,fresh);return 'about '+n+' minute'+(n===1?'':'s');}

function tmSitRender(){
  const el=document.getElementById('vRev'); if(!el)return;
  badge();
  const p=tmNow();
  if(!TS.cur){tmSitDone(el,p);return;}
  const w=byId[TS.cur], kind=TS.kind, left=p.left+p.again.length, done=p.done-p.again.length, frac=p.total?Math.min(1,done/p.total):0;   /* a miss still owed is left, not done */
  const tag=kind==='new'?'New · try it first':kind==='pend'?'New · from memory':kind==='again'?'Again · until right':'聽寫 · Write';
  const zh=w.t.split('（')[0];
  const front=`<div class="hint">${kind==='new'?'a new word: try to write it before you look':'listen, write it on paper, then check'}</div>
      <div style="text-align:center;margin:2px 0">${spkBtn(w.id,1)}</div>
      ${w.pos?`<div class="pos">${esc(w.pos)}</div>`:''}
      <div class="meaning" style="font-size:22px">${esc(w.m)}</div>
      <div class="pyline">${tonePinyin(esc(w.p))}</div>
      ${window.usHint?usHint(w):''}`;
  const back=`<div class="rv-main"><div class="bigzh zh" style="font-size:56px">${dcZh(w.t)}</div>
      ${S.settings.strokeAnim?`<div id="strokeHost" class="strokerow"></div>
      <div class="stroketools"><button class="btn sm ghost" onclick="playStrokes('strokeHost')">Replay strokes ▶</button></div>`:''}
      <div class="pos" style="text-align:center">${esc(w.m)}</div>
      <div class="row" style="justify-content:center;gap:9px"><span class="pyline" style="font-size:21px">${tonePinyin(esc(w.p))}</span>${spkBtn(w.id)}${tcMicBtn(w.id)}${awBtn(w.t,w.p)}</div>
      ${w.s?`<div class="simpnote">简体 ${esc(w.s)}</div>`:''}</div>
      <div class="ts-side">${compLines(w.t)}${window.usBlock?usBlock(w):''}</div>`;
  const grades=kind==='new'
    ?`<div class="grades g2"><button onclick="tmSitLearn()"><span class="g2">Learn it</span><span class="iv">copy it out · again at the end</span></button>
        <button onclick="tmSitCold()"><span class="g3">✓ Wrote it cold</span><span class="iv">back in 3 days</span></button></div>
      <div class="small muted kbh" style="text-align:center;margin-top:10px"><kbd>1</kbd> learn it · <kbd>3</kbd> wrote it</div>`
    :kind==='again'
    ?`<div class="grades g2"><button onclick="tmSitGrade(1)"><span class="g1">✗ Missed</span></button><button onclick="tmSitGrade(3)"><span class="g3">✓ Wrote it</span></button></div>
      <div class="small muted kbh" style="text-align:center;margin-top:10px"><kbd>1</kbd> missed · <kbd>3</kbd> wrote it</div>`
    :`<div class="grades g3"><button onclick="tmSitGrade(1)"><span class="g1">✗ Missed</span></button><button onclick="tmSitGrade(2)"><span class="g2">~ Shaky</span></button><button onclick="tmSitGrade(3)"><span class="g3">✓ Wrote it</span></button></div>
      <div class="small muted kbh" style="text-align:center;margin-top:10px"><kbd>1</kbd> missed · <kbd>2</kbd> shaky · <kbd>3</kbd> wrote it · <kbd>u</kbd> undo</div>`;
  el.innerHTML=`<div class="sbar"><i style="width:${Math.round(frac*100)}%"></i></div>
    <div class="srow"><span class="small muted">${done} done · ${left} left</span><span class="link small focuslink" onclick="document.body.classList.toggle('focus')" title="hide the header and tabs (f)">${document.body.classList.contains('focus')?'exit focus':'focus'}</span></div>
    <div class="rev-top ts-top">
      <span class="mtag prod">${tag}</span>
      <span>${TS.undo.length?`<span class="link" onclick="tmSitUndo()" title="take back the last answer (u)">← back</span> · `:''}${esc(lnLabel(w.l))}${kind==='again'?'':' · '+(kind==='new'||kind==='pend'?'new':esc(tmWordLine(w.id)))}</span>
    </div>
    <div class="stage${TS.revealed?' ts':''}">${TS.revealed?back:front}</div>
    ${TS.revealed?grades:`<div style="margin-top:16px"><button class="btn big" onclick="tmSitReveal()">Show answer</button></div>
      <div class="small muted kbh" style="text-align:center;margin-top:10px"><kbd>space</kbd></div>`}`;
  if(TS.revealed){
    if(S.settings.strokeAnim&&document.getElementById('strokeHost'))renderStrokes('strokeHost',zh,{});
    try{const st=el.querySelector('.stage');if(st&&!st.querySelector('.lookup'))st.insertAdjacentHTML('beforeend',lookupRow(w.t));}catch(e){}
  }else if(TS.spoke!==w.id+kind){
    TS.spoke=w.id+kind; if(S.settings.autoplayAudio)setTimeout(()=>{if(TS.cur===w.id&&view==='rev')speakWord(w.id);},200);
  }
  if(animOn()){const st=el.querySelector('.stage');if(st){st.classList.add(TS.revealed?'flip-in':'slide-in');
    if(TS.grade&&!TS.revealed){st.classList.add(TS.grade===1?'from-again':TS.grade===2?'from-hard':'from-good');TS.grade=0;}
    st.addEventListener('animationend',()=>st.classList.remove('slide-in','flip-in'),{once:true});}}
}

/* the end of the day's set: what was done, what tomorrow holds, and the way to the older books */
function tmSitDone(el,p){
  const T=tmGet(), M=tmM(), today=tmToday(), tom=tmTomorrow(), ev=tmEvents(T,M,tmAdd(today,1))[0];
  let old=0; try{old=dueCount();}catch(e){}
  const evLine=ev?tmEventLine(ev,today):'';
  el.innerHTML=`<div class="card done">
    <div class="zhd zh">${p.missed?'做得好':'太棒了'}</div>
    <div style="font-weight:600;font-size:16px;margin-bottom:14px">Done for today</div>
    <div class="sum">
      <div><b data-count="${p.done}">0</b><span>written</span></div>
      ${p.newDone?`<div><b data-count="${p.newDone}">0</b><span>new words</span></div>`:''}
      ${p.missed?`<div><b data-count="${p.missed}">0</b><span>missed</span></div>`:''}
      <div><b data-count="${tom.total}">0</b><span>tomorrow</span></div>
    </div>
    <div class="small muted" style="margin-top:14px">${tom.total?`Tomorrow: ${tom.total} to write${tom.newTotal?', '+tom.newTotal+' of them new':''}, ${tmAbout(tom.total,tom.newTotal)}.`:'Nothing is due tomorrow.'}${p.rolled?` ${p.rolled} more moved to tomorrow, over today’s limit of ${p.cap}.`:''}${evLine?'<br>Next: '+evLine+'.':''}</div>
    <div class="row" style="justify-content:center;gap:8px;margin-top:20px;flex-wrap:wrap">
      <button class="btn" onclick="go('home')">Back to Today</button>
      ${old?`<button class="btn ghost" onclick="revOld()">Older books &amp; grammar · ${old}</button>`:''}
    </div></div>`;
  countUp(el);
  if(TS.n>0&&!TS.party){TS.party=1;if(animOn())confetti();haptic('done');}
}
/* one dated thing as a line: "聽寫 2 · Book 3 Lesson 3 · Wednesday · 37 words · 19 ready" */
function tmEventLine(e,today){
  const when=tmWhen(e.day,today), L=e.l?'Book '+bookOf(e.l)+' Lesson '+lnInBook(e.l):'';
  if(e.kind==='wb')return 'Workbook · '+L+' · due '+when;
  const name=e.kind==='d1'?'聽寫 1':e.kind==='d2'?'聽寫 2':e.kind==='test'?'Lesson test':'Final exam';
  if(!e.ids.length)return name+(L?' · '+L:'')+' · '+when+' · its words are not in the app yet';
  return name+(L?' · '+L:'')+' · '+when+' · '+e.ids.length+' words · '+tmReady(S.cards,e.ids)+' ready';
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
