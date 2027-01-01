/* The sitting: the term's writes, one word at a time, in the Review tab, for as long as he chose (js/study.js: a number
   of minutes, of new characters, or until he stops). With both chosen (the default) a quarter of it goes to flashcards of
   the past lessons, five at a time, and Refresh alone is a sitting of those (js/refresh.js: TS.kind 'read'). What comes next is worked out from the schedule and the cards
   every time (tmNow, js/term.js), so nothing about it is stored: leaving and coming back goes on with the next word.
   The same sitting runs Catch-up's ladder (the crash course's words, tmCrashPlan) when it is started with 'crash';
   that one has no amount to reach. And it runs a round of practice, 'again' (js/again.js), whose words, in their order, are the round's.

   The order is fixed (tmNext): the words of the nearest 聽寫 or test first (due, then new; the new ones first on its
   eve), then the next date's, then everything with no date, then whatever was missed, until it is written right once.
   New words are shown five at a time, or three when they are hard, and those written from memory before the next.

   A card asks with the pinyin and the voice, and nothing else; the English is one tap away ("meaning"), and once it
   has been looked at the best the card can get is ~ Shaky. A word that shares its pinyin with another word met so far
   shows its shortest gloss as well, which caps nothing. The answer is the word with its stroke order and usage.
   Three grades, no intervals: 1 ✗ Missed, 2 ~ Shaky, 3 ✓ Wrote it. A new word is tried first: "Learn it" (1 or 2)
   asks it from memory once its batch is shown, "✓ Wrote it cold" (3) sends it three days out.

   Nothing on these screens counts what is left. When the amount is reached, or he taps Finish, or nothing is left, the
   end screen says what was done (SD.over: 'goal', 'stop', 'none') and offers the rest, one tap each. */

/* `page`: Refresh's start page is showing. how: 'see' or 'hear', typed: the pinyin he typed and what was off in it, draft: what is in its box before that (it outlives a repaint, a pause and another tab), rf: how
   many of a group of five flashcards are still to come, rg: how many groups since the last write (js/refresh.js) */
const TS={on:false,src:'day',page:'',cur:null,kind:'',how:'',typed:null,draft:'',rf:0,rg:0,revealed:false,peek:'',force:null,last:'',undo:[],n:0,right:0,t0:0,grade:0,spoke:'',party:0};

/* the plan the sitting runs: the term's, or Catch-up's ladder */
function tmSitPlan(){return TS.src==='crash'?tmCrashPlan():tmNow();}
/* Is there a term at all? Then the Review tab is the sitting; otherwise (a deck with no term lessons) it is the FSRS
   review. */
function tmSitWanted(){try{return tmM().lessons.length>0||tmOwn().length>0;}catch(e){return false;}}
/* `src`: 'crash', 'again', or the section of Review he asked for by name, 'write' or 'read' (`sc`: which words); without one, a
   session begun today goes on, and otherwise one begins as Start is set */
function tmSitStart(src,sc){
  TS.on=true; TS.src=src==='crash'||src==='again'?src:'day'; if(TS.src!=='again'){LA.r=null;laKeep();} TS.page=''; TS.rf=TS.rg=0; TS.typed=null; cur=null; rq=null; undoStack.length=0;
  TS.undo.length=0; TS.n=0; TS.right=0; TS.t0=Date.now(); PD.fix=null; if(src)PD.sheet=null; TS.force=null; TS.last=''; TS.grade=0; TS.party=0; TS.peek='';
  if(TS.src==='day')sdStart(src,sc);
  tmSitNext();
}
/* Catch-up's ladder runs in the Review tab, as the day's set does */
function tmCrashStart(){CRASH_SIT=true;go('rev');}
let CRASH_SIT=false;
function tmSitNext(){
  const p=tmSitPlan(), day=TS.src==='day', again=TS.src==='again'; let n=TS.force; TS.force=null; pdEnd();
  if(!n&&!TS.revealed&&pdHere()&&pdInked(PD.sheet)&&PD.sheet.id===TS.cur&&(again?(laCard()||{}).id===TS.cur&&laCard().kind===TS.kind:tmStill(p,TS.cur,TS.kind)))n={id:TS.cur,kind:TS.kind,same:true};   /* a word he is writing on the screen stays, whatever another tab or another device did meanwhile */
  if(n){if(!again)SD.over=0;}
  else if(again)n=laCard();
  else if(!(day&&SD.over)){
    const goal=day?sdGoal():'';
    n=goal==='over'?null:day&&SD.live.o==='r'?rfNext(false,SD.live.sc):tmNext(p,goal==='drain');
    /* a word missed again does not come straight back when another is waiting */
    if(n&&n.kind==='again'&&n.id===TS.last&&p.again.length>1)n={id:p.again[1].id,kind:'again'};
    if(day&&goal!=='over'&&!SD.live.o&&rfTurn(n,p)){const r=rfNext(true);if(r){if(!TS.rf){TS.rf=RF_FIVE;TS.rg++;}n=r;}else TS.rf=0;}
    if(!n&&day)SD.over=goal?'goal':'none';
  }
  if(!n||n.id!==TS.cur||n.kind!=='read')TS.draft='';
  TS.cur=n?n.id:null; TS.kind=n?n.kind:''; TS.how=n&&n.how||'see'; TS.typed=n&&n.typed||null; TS.revealed=!!(n&&n.shown);
  if(SD.over)sdHold();                          /* closed here, the app opens on Start and not on Carry on */
  if(!(n&&(n.shown||n.same)))TS.peek='';                  /* a new card starts unpeeked; an undone one keeps what it had */
  tmSitRender();
}
function tmSitReveal(){
  if(!TS.cur||TS.revealed||SD.paused||PD.fix)return; sdTouch();
  const s=pdHere()&&pdSheet(), show=()=>{TS.revealed=true;tmSitRender();}; if(!s){show();return;}
  if(!s.res&&!PD.busy)pdCheck(s,()=>{if(PD.sheet!==s||s.id!==TS.cur||TS.revealed)return;if(pdAsk(s)>=0)tmSitRender();else show();});   /* written on the screen: checked first (js/pad.js) */
}
/* which of two look-alikes he wrote, answered: the next one, or the answer side */
function tmSitPick(c){const s=PD.sheet,i=pdAsk(s);if(i<0||SD.paused)return;sdTouch();pdPick(s,i,c);if(pdAsk(s)<0)TS.revealed=true;tmSitRender();}
/* the English, asked for on the front: the card can then get no better than ~ Shaky */
function tmSitPeek(){if(!TS.cur||TS.revealed||SD.paused||PD.fix||TS.kind==='read')return;pdEnd();sdTouch();TS.peek=TS.cur;tmSitRender();}
function tmSitCapped(){return !!TS.cur&&TS.peek===TS.cur;}

/* everything one answer can change, so that undo is exact */
function tmSitSnap(){
  const cid=TS.cur+(TS.kind==='read'?':rec':':prod'), deck=tmDeckOf(TS.cur), T=tmGet(), day=tmToday(), copy=o=>o===undefined?undefined:JSON.parse(JSON.stringify(o));
  TS.undo.push({id:TS.cur,cid,kind:TS.kind,how:TS.how,rf:TS.rf,rg:TS.rg,card:copy(deck[cid]),log:copy(S.log),hard:(S.hard||[]).slice(),day,rec:copy(T.days[day]),n:TS.n,right:TS.right,peek:TS.peek,sd:'',pad:PD.sheet,slip:copy(S.slip),la:TS.src==='again'?copy(LA.r):null});
  if(TS.undo.length>25)TS.undo.shift();
}
function tmSitUndo(){
  const u=TS.undo.pop(); if(!u)return;
  const cid=u.cid, deck=tmDeckOf(u.id), T=tmGet();
  mgBack(S,deck,cid,u.card);
  S.log=u.log; logKeep(dkey(new Date())); S.hard=u.hard; slBack(slRows(),u.slip,Date.now());
  T.days[u.day]=u.rec||{due:0,done:0,new:0,miss:0,rolled:0,fin:0,un:Date.now()};   /* the first of the day: as after marks taken back (js/marks.js), another copy's line does not bring it back */
  sdUndo(u.sd);
  PD.fix=null; PD.sheet=u.pad;
  if(u.la){LA.r=u.la;laKeep();}
  TS.n=u.n; TS.right=u.right; TS.rf=u.rf; TS.rg=u.rg; TS.peek=u.peek===u.id?u.id:''; QV++; save();
  TS.force={id:u.id,kind:u.kind,how:u.how,shown:true}; TS.grade=0; tmSitNext();
}
/* the keys and the swipes: 1 missed, 2 shaky, 3 wrote it; on a new word 1 and 2 learn it, 3 is a cold write. After
   "meaning" a 3 counts as a 2, and a new word can only be learned. */
function tmSitKey(g){
  if(!TS.cur||!TS.revealed||SD.paused||PD.fix)return;
  if(TS.kind==='read'){rfKey(g);return;}
  if(TS.kind==='look'){laSeen();return;}
  const capped=tmSitCapped();
  if(TS.kind==='new'){if(g===3&&!capped)tmSitCold();else tmSitLearn();return;}
  if(capped&&g===3)g=2;
  if(TS.kind==='again'&&g===2&&!capped)return;   /* a repeat is written right or it is not; after "meaning" it stays owed */
  tmSitGrade(g);
}
function tmSitAway(g){haptic(g===1?'again':'good');if(animOn()){const st=document.querySelector('#vRev .stage');if(st)st.classList.add(g===1?'swipe-left':'swipe-right');}}
function tmSitGrade(g){
  if(!TS.cur)return; if(tmSitCapped()&&g===3)g=2; tmSitAway(g); tmSitSnap();
  const prac=TS.kind==='prac', first=prac&&(LA.r.w[TS.cur]||{}).ok===undefined;
  tmSitNote({pend:'p',again:'a',prac:'o'}[TS.kind]||'w',prac&&g===3&&!first?4:g); TS.n++; if(g===3)TS.right++; TS.grade=g; TS.last=TS.cur;
  if(!prac)tmDoGrade(TS.cur,g); if(TS.src==='again')laAnswer(LA.r,g); tmSitThen(g);
}
/* after an answer: a miss on the pad, and a new word to learn there, is written again first; then the next card */
function tmSitThen(g){if(TS.src==='again')laKeep();const s=pdOn()?PD.sheet:null;   /* written on paper after all: what is in the boxes is no answer */
  PD.sheet=null;if(s)pdKeepInk(s,g,TS.kind==='new'&&tmSitCapped());if(TS.cur&&TS.kind!=='new'){slWrote(TS.cur,g,s);save();}if(g===1&&TS.cur&&!(LA.r&&LA.r.cur&&LA.r.cur.look)&&pdFixStart(TS.cur,s))tmSitRender();else tmSitNext();}
/* the answer into the record of his study, before the card changes; its name is kept for the undo */
function tmSitNote(k,g){TS.rf=TS.rg=0;TS.undo[TS.undo.length-1].sd=sdAnswer(k,TS.cur,g,{b:k==='o'?'p':undefined,pad:pdHere()&&pdInked(PD.sheet)});}
function tmSitLearn(){if(!TS.cur)return;tmSitAway(3);tmSitSnap();tmSitNote('n',0);TS.grade=0;TS.last=TS.cur;tmDoLearn(TS.cur);if(TS.src==='again'){LA.r.w[TS.cur].mine=1;laAnswer(LA.r,1,1);}tmSitThen(1);}
function tmSitCold(){if(!TS.cur||tmSitCapped())return;tmSitAway(3);tmSitSnap();tmSitNote('c',3);TS.n++;TS.right++;TS.grade=3;TS.last=TS.cur;tmDoCold(TS.cur);if(TS.src==='again')laAnswer(LA.r,3);tmSitThen(3);}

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
  if(!t)return 'comes in its turn';
  if(t.r===0||t.d<=today)return t.l===today?'written today':'to write today';
  return 'next written '+tmWhen(t.d,today);
}
/* the question side of a write: the voice and the pinyin, the shortest gloss when the pinyin alone is ambiguous, and
   the English one tap away; `on`: the switch Paper · Screen */
function tmFront(w,peek,onPeek,on){
  const twin=tmHomophone(w);
  return `<div style="text-align:center;margin:2px 0">${spkBtn(w.id,1)}</div>
      <div class="pyline wfront">${tonePinyin(esc(w.p))}</div>
      ${twin&&!peek?`<div class="twin" title="another word you have met is said the same way: this is the one meant">${esc(twin)}</div>`:''}
      ${peek?`<div class="meaning peeked">${esc(w.m)}</div><div class="small muted">best grade now ~ Shaky</div>`:`<div><span class="link small" onclick="${onPeek}">meaning</span></div>`}
      ${window.usHint?usHint(w):''}${on||''}`;
}


/* The answer in two columns (an iPad on its side) is on screen whole, with its grades, before any scrolling. Where
   showing fewer usage phrases makes it so, it shows two, or one, and "N more" opens the rest; where one is still too many
   (貨比三家不吃虧: its phrases are whole sentences), none, and one line opens them all. Where even that does not help (the
   left column is the tall one) nothing is cut and the card scrolls under the held grades as before. It measures the layout (offsetTop, offsetHeight), not what is drawn: it runs when the stroke boxes
   arrive, in the middle of the card's flip, and a turning card is drawn shorter than it is. */
function tmSitFit(){
  if(view!=='rev'||!matchMedia('(min-width:900px) and (max-height:900px)').matches)return;
  const st=document.querySelector('#vRev .stage.ts'), g=document.querySelector('#vRev .grades'); if(!st||!g)return;
  const box=st.querySelector('.us-box'), w=box&&byId[box.dataset.w], all=box&&box.outerHTML;
  let top=0; for(let e=st;e;e=e.offsetParent)top+=e.offsetTop;
  const room=innerHeight-top-parseFloat(getComputedStyle(g).marginTop)-g.offsetHeight-1, fits=()=>st.offsetHeight<=room;   /* 1: the sizes are whole pixels */
  if(fits())return;
  /* with his own strokes above it the left column is the tall one: there the 搭配 go, which the phrases beside them say as well, then his boxes get
     smaller (.tight), and for a word of six characters the line in large type goes: its stroke boxes stand right under it (.bare) */
  const mine=st.querySelector('.pd-back'), co=st.querySelector('.sn-collo');
  if(mine){if(co)co.remove();if(fits())return;st.classList.add('tight');pdFit();if(fits())return;st.classList.add('bare');if(fits())return;st.classList.remove('bare');}
  for(let n=w?box.querySelectorAll('.us-row').length-1:-1;n>=0;n--){
    st.querySelector('.us-box').outerHTML=usBlock(w,false,n);
    if(fits())return;
  }
  /* a hard new word also has its parts: there the phrases give way whole rather than push the buttons off the screen, and after them
     the breakdown, which for a word of five characters says the same parts again */
  if(st.querySelector('.sd-learn')){
    if(box)st.querySelector('.us-box').remove();
    const side=st.querySelector('.ts-side'); if(!fits()&&side)side.remove();
    return;
  }
  if(w)st.querySelector('.us-box').outerHTML=all;
}
/* A card's parts, for a write; rfParts (js/refresh.js) answers the same for a flashcard: tag and rec (the chip), where (the
   top line's right end), front, back, show (the button under the front) and grades (what is under the back). */
function tmSitWrite(w){
  const kind=TS.kind, capped=tmSitCapped(), crash=TS.src==='crash', again=TS.src==='again', look=kind==='look', fresh=look&&laFresh(w.id);
  const tag=look?(fresh?'New':'Practice')+' · look and copy':kind==='prac'?'Practice · Write':again&&kind==='due'?'Today’s write':kind==='new'?'New · try it first':kind==='pend'?'New · from memory':kind==='again'?'Again · until right':crash?'Catch-up · Write':'聽寫 · Write';
  const zh=w.t.split('（')[0], where=w.mine?'My words':esc(lnLabel(w.l));
  const pad=pdHere(), sheet=pad?pdSheet():null, ask=TS.revealed?-1:pdAsk(sheet), can=pdHan(w.t).length>0;
  const hint=kind==='new'?'a new word: try to write it before you look':pad?'':'listen, write it on paper, then check', top=(hint?`<div class="hint">${hint}</div>`:'')+tmFront(w,capped,'tmSitPeek()',can?pdSwitch():'');
  const front=ask>=0?pdAskHtml(sheet,ask,'tmSitPick'):pad?`<div class="pd-head">${top}</div>${pdBoxes(sheet,'write')}${pdTools()}`:top;
  /* a hard new word: its parts first, the ones he knows from other characters plain and the new one marked, and how to learn it */
  const parts=(kind==='new'||fresh)&&(w.mine||sdHard(w))?sdParts(w):'';
  const back=`${parts?`<div class="sd-learn">${parts}<div class="small">Trace it once. Cover it. Write it from memory.</div></div>`:''}<div class="rv-main">${pad&&sheet.res?pdBoxes(sheet,'back')+pdSay(sheet):''}<div class="bigzh zh" style="font-size:56px">${w.mine?esc(w.t):dcZh(w.t)}</div>
      ${S.settings.strokeAnim?`<div id="strokeHost" class="strokerow">${strokeRoom(zh)}</div>
      <div class="stroketools"><button class="btn sm ghost" onclick="playStrokes('strokeHost')">Replay strokes ▶</button></div>`:''}
      <div class="pos" style="text-align:center">${esc(w.m)}</div>
      <div class="row" style="justify-content:center;gap:8px"><span class="pyline" style="font-size:var(--fs4)">${tonePinyin(esc(w.p))}</span>${spkBtn(w.id)}${tcMicBtn(w.id)}${awBtn(w.t,w.p)}${lvChipW(w)}</div>${snCollo(w)}
      ${w.s?`<div class="simpnote">简体 ${esc(w.s)}</div>`:''}</div>
      <div class="ts-side">${compLines(w.t)}${window.usBlock&&!w.mine?usBlock(w):''}</div>`;
  const cap=capped?`<div class="small muted" style="text-align:center;margin-top:8px">You looked at the meaning: ~ Shaky is the best this card can get.</div>`:'';
  const grades=look
    ?`<div class="grades g1w"><button data-sw="r" onclick="laSeen()"><span class="g3">${pdHere()?'Copy it':'Copied'}</span><span class="iv">asked from memory a few words later</span></button></div>
      <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>space</kbd></div>`
    :kind==='new'
    ?(capped?`<div class="grades g1w"><button data-sw="l" onclick="tmSitLearn()"><span class="g2">Learn it</span><span class="iv">asked from memory a few words later</span></button></div>
      <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>1</kbd> learn it</div>`
      :`<div class="grades g2"><button data-sw="l" onclick="tmSitLearn()"><span class="g2">Learn it</span> <span class="iv">asked from memory a few words later</span></button>
        <button data-sw="r" onclick="tmSitCold()"><span class="g3">✓ Wrote it cold</span><span class="iv">back in 3 days</span></button></div>
      <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>1</kbd> learn it · <kbd>3</kbd> wrote it</div>`)
    :kind==='again'
    ?`<div class="grades g2"><button data-sw="l" onclick="tmSitGrade(1)"><span class="g1">✗ Missed</span></button>${capped?`<button data-sw="u" onclick="tmSitGrade(2)"><span class="g2">~ Shaky</span></button>`:`<button data-sw="r" onclick="tmSitGrade(3)"><span class="g3">✓ Wrote it</span></button>`}</div>
      <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>1</kbd> missed · <kbd>${capped?2:3}</kbd> ${capped?'shaky':'wrote it'}</div>`
    :`<div class="grades ${capped?'g2':'g3'}"><button data-sw="l" onclick="tmSitGrade(1)"><span class="g1">✗ Missed</span></button><button data-sw="u" onclick="tmSitGrade(2)"><span class="g2">~ Shaky</span></button>${capped?'':`<button data-sw="r" onclick="tmSitGrade(3)"><span class="g3">✓ Wrote it</span></button>`}</div>
      <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>1</kbd> missed · <kbd>2</kbd> shaky${capped?'':' · <kbd>3</kbd> wrote it'} · <kbd>u</kbd> undo</div>
      <div class="small muted swh" style="text-align:center;margin-top:8px">or swipe the card: ← missed · ↑ shaky${capped?'':' · → wrote it'}</div>`;
  return {tag,pad:pad&&!TS.revealed&&ask<0,where:where+(kind==='again'||kind==='prac'||look&&!fresh?'':' · '+(kind==='new'||kind==='pend'||fresh?'new':esc(tmWordLine(w.id)))),front,back,grades:grades+cap,
    show:ask>=0?'':`<div class="pd-go" style="margin-top:16px"><button class="btn big" data-check="Show answer" onclick="tmSitReveal()">Show answer</button></div>
      <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>space</kbd> · <kbd>m</kbd> meaning</div>`};
}
function tmSitRender(){
  const el=document.getElementById('vRev'); if(!el)return; pdEnd();   /* a line being drawn ends here */
  if(TS.page){rfPage(el);return;}
  const p=tmSitPlan(), crash=TS.src==='crash', again=TS.src==='again';
  if(!TS.cur){(crash?tmCrashDone:again?laEnd:tmSitDone)(el,p);return;}
  const w=tmW(TS.cur), kind=TS.kind, read=kind==='read';
  if(!w){TS.cur=null;tmSitRender();return;}
  const go=again?laLine():crash?{frac:0,line:p.done?p.done+' written today':''}:sdProgress();
  const head=`<div class="sbar${go.frac||kind==='new'||crash?'':' none'}"><i style="width:${Math.round(go.frac*100)}%"></i></div>
    <div class="ts-head"><div class="srow"><span class="small muted sd-line">${go.line}</span><span class="small srow-r">${TS.undo.length&&!SD.paused?`<span class="link" role="button" tabindex="0" onclick="tmSitUndo()" title="take back the last answer (u)">← back</span>`:''}<span class="link" role="button" tabindex="0" onclick="sdPause(${SD.paused?0:1})">${SD.paused?'Go on':'Pause'}</span>${crash?'':`<span class="link" role="button" tabindex="0" onclick="${again?'laFinish()':'tmSitFinish()'}">Finish</span>`}<span class="link focuslink" onclick="document.body.classList.toggle('focus')" title="hide the header and tabs (f)">${document.body.classList.contains('focus')?'exit focus':'focus'}</span></span></div>`;
  if(SD.paused){
    el.innerHTML=head+`</div><div class="stage sd-paused"><div class="zhd zh">休息</div><div class="small muted">The clock is stopped.</div><button class="btn" onclick="sdPause(0)">Go on</button></div>`;
    return;
  }
  const x=read?rfParts(w):tmSitWrite(w);
  el.innerHTML=(!crash&&!again&&!TS.n&&!TS.undo.length?rfSeg(read&&SD.live&&SD.live.o==='r'?'r':'w'):'')+head+`
    <div class="rev-top ts-top">
      <span class="mtag ${read?'rec':'prod'}">${PD.fix?'Write it again':x.tag}</span>
      <span class="ts-where">${x.where}</span>
    </div></div>
    ${PD.fix?pdFixHtml():`<div class="stage${TS.revealed&&!read?' ts':x.pad?' pd-stage':''}">${TS.revealed?x.back:x.front}</div>
    ${TS.revealed?x.grades:x.show}`}`;
  shQuiet(); pdMount(el); pdSuggest(el);
  if(PD.fix)return;
  const say=()=>{if(TS.spoke===w.id+kind)return;TS.spoke=w.id+kind; if(S.settings.autoplayAudio)setTimeout(()=>{if(TS.cur===w.id&&view==='rev')speakWord(w.id);},200);};
  if(read)rfSaySoon(w);
  else if(TS.revealed){
    if(S.settings.strokeAnim&&document.getElementById('strokeHost'))renderStrokes('strokeHost',w.t.split('（')[0],{});
    try{const st=el.querySelector('.stage');if(st&&!st.querySelector('.lookup'))st.insertAdjacentHTML('beforeend',lookupRow(w.t));}catch(e){}
    if(S.settings.strokeAnim)ensureHW().then(tmSitFit); else tmSitFit(); if(kind==='look')say();   /* once the stroke boxes are in: renderStrokes asked first, so they are */
  }else say();
  if(!TS.revealed)shWarm();
  if(animOn()){const st=el.querySelector('.stage');if(st){st.classList.add(TS.revealed?'flip-in':'slide-in');
    if(TS.grade&&!TS.revealed){st.classList.add(TS.grade===1?'from-again':TS.grade===2?'from-hard':'from-good');TS.grade=0;}
    st.addEventListener('animationend',()=>st.classList.remove('slide-in','flip-in'),{once:true});}}
}

/* he stops here: the same screen as when the amount is reached */
function tmSitFinish(){if(TS.typed)rfGrade(TS.typed.r.g);pdEnd();PD.fix=null;sdTouch();sdFlush();SD.over='stop';TS.cur=null;TS.kind='';sdHold();tmSitRender();}
function tmSitMore(){sdMore();tmSitNext();}
function tmSitLeave(){PD.fix=null;sdEnd();SD.over=0;TS.on=false;TS.page='';go('home');}
/* back from what the last screen offers: the last screen again, and not a new session, which the Review tab would begin. What
   he did meanwhile is his latest answer now, so "← back" has nothing to take back */
let SIT_END=false;
function tmSitBack(){if(SD.live&&SD.over){SIT_END=true;go('rev');}else go('home');}
function tmSitEnd(){TS.on=true;TS.src='day';TS.page='';TS.cur=null;TS.kind='';TS.revealed=false;TS.undo.length=0;cur=null;rq=null;undoStack.length=0;tmSitRender();}
/* the answers of a session, open or just finished, on this device */
function tmSitAnswers(L){const D=tmMs(L.day);return sdAnswers(sdDay(L.day)).filter(o=>o.dv===L.dv&&D+o.t*1000>=L.s-1000);}
/* what has now held for two weeks or a month, said once, on the last screen of the session it happened in */
function tmSitUp(L){
  const by={}, today=tmToday(); tmSitAnswers(L).forEach(o=>{
    const way=o.k==='r'?'r':'w', w=tmW(o.id); if(!w||!'rwpc'.includes(o.k)||+o.g<3)return; const k=knGet(o.id,way), lv=knLv(k);
    if(k&&k.u===today&&lv>=KN_HELD){const at=way+lv;(by[at]=by[at]||new Set()).add(w.t.split('（')[0]);}});
  return Object.keys(by).sort().map(at=>{const xs=[...by[at]], n=xs.length;return `<span class="zh">${xs.slice(0,4).map(esc).join('、')}</span>${n>4?` and ${n-4} more`:''}: ${at[0]==='r'?'read':'written'} right after ${at[1]==='5'?'a month':'2 weeks'}`;});
}
/* "32 minutes · 6 new characters · 14 words written · 生詞一 went from 9 to 15 ready": what the session did, and nothing it
   did not. A word is ready once it has been written right on two days, so on a set's first day the words written once
   are said instead. */
function tmSitSaid(){
  const L=SD.live; if(!L)return []; const min=Math.round(sdMs()/60000), was=L.r0, now=sdReady(), s=n=>n===1?'':'s';
  const out=[min?`${min} minute${s(min)}`:'less than a minute']; if(L.nc)out.push(`${L.nc} new character${s(L.nc)}`); if(L.w)out.push(`${L.w} word${s(L.w)} written`); const rf=rfSaid(L); if(rf)out.push(rf);
  if(was&&now&&was.day===now.day&&was.kind===now.kind&&was.l===now.l){
    const name=now.kind==='test'?'Lesson '+lnInBook(now.l):tmSetName(now.kind==='d1'?1:2);
    if(now.rd>was.rd)out.push(`${name} went from ${was.rd} to ${now.rd} ready`); else if(now.on>was.on)out.push(`${name}: ${now.on} of ${now.n} written at least once`); else if(L.w&&now.rd)out.push(`${name}: ${now.rd} of ${now.n} ready`);
  }
  return out;
}
/* The end of a session, however it ended: what was done, go on or done, and under it what else there is. None of it
   comes by itself: the 聽寫 rehearsal for the next dated set, extra writes for the weakest twenty words, the older
   books' cards, and new words from outside the lessons (his class words, the Core 1000, the crash course's). */
/* the end of a session once more, when a file one of its offers asked for is here: only while it is that screen that is up
   (the older books' cards are in the Review tab too, with no session on) */
function tmSitAgain(){if(view==='rev'&&TS.on&&!TS.cur&&!TS.page)tmSitRender();}
function tmSitDone(el,p){
  const today=tmToday(), ev=tmNextDated(), weak=tmWeakest(20), said=tmSitSaid(), L=SD.live, read=!!L&&L.o==='r', left=p.left+p.again.length>0, more=read?!!rfNext(false,L.sc):left, up=L?tmSitUp(L):[], did=TS.n>0||!!SD.live&&(SD.live.a>0||sdMs()>=30000);
  let old=0; try{old=dueCount();}catch(e){}
  const slips=slN(), two=snTwoLine(), la=laWords(laNextUp().l,0).length?laNextUp():null;
  const offer=(t,d,js,go)=>`<div class="orow"><div><b>${t}</b><div class="small muted">${d}</div></div><button class="btn sm ghost" onclick="${js}">${go||'Start'}</button></div>`;
  const evName=ev?sdEvName(ev)+' · Book '+bookOf(ev.l)+' Lesson '+lnInBook(ev.l):'';
  const F=rfAny()&&!read?rfTally(rfIds('all'),S.cards,today):null;
  const offers=[read&&left?offer('Write','new words and the writes that are due',`tmSitStart('write')`):'',
    gkOffer()?offer('Grammar','patterns, the next test’s lesson first · '+gkName(gkAmt()).split(' · ')[1],`gkStart('rev')`):'',
    F&&rfNext(true)?offer('Refresh',`flashcards of the past lessons, ${F.fade+F.slip?F.fade+F.slip+' of '+F.n+' words fading':F.n+' words'}`,'rfOpen()'):'',
    slips?offer('Your slips',`${slips} character${slips===1?'':'s'} you write wrong · ${slMin(slips)}`,'slStart()'):'',
    two?offer('Two sentences',`with ${two} · 1 minute`,'snTwo()'):'',
    lsDue()?offer('One listening','a short dialogue or passage · 1 minute','lsOne()'):'',
    ev?(ev.kind==='test'&&rhMockOn(ev.day,today,ev.l)
      ?offer('Mock test',`${evName} · ${tmWhen(ev.day,today)} · ${(n=>n===1?'its one written word':'the '+n+' weakest words')(rhMockIds(ev.l).length)}${(GRAMMAR[ev.l]||[]).length?', then the lesson’s patterns':''}`,`rhStartEvent('${ev.day}','${ev.kind}',${ev.l})`)
      :offer('聽寫 rehearsal',`${evName} · ${tmWhen(ev.day,today)} · ${ev.ids.length} words`,`rhStartEvent('${ev.day}','${ev.kind}',${ev.l})`)):'',
    weak.length?offer('Extra writes',`the ${weak.length} weakest words of the term, written once more`,`drillRun('dict',tmWeakest(20),'Extra writes · the weakest ${weak.length}','rev')`):'',
    old?offer('Older books',`${old} flashcard${old===1?'':'s'} from before this term, the most forgotten first`,'revOld()'):'',tmSitNewWords()].filter(Boolean);
  if(la)offers.splice(read&&left?1:0,0,offer('Learn again',`the words of ${la.k?'聽寫 '+la.k+' · ':''}Lesson ${lnInBook(la.l)}, as often as you like`,'homeAgain()','Choose'));
  const reh=ev?offers.findIndex(x=>/>(Mock test|聽寫 rehearsal)</.test(x)):-1, did1=reh>=0&&rhDid(rhTitle(ev)); if(did1)offers.push(offers.splice(reh,1)[0]); else if(reh>0&&tmNum(ev.day)-tmNum(today)<=1)offers.unshift(offers.splice(reh,1)[0]);   /* the day before, its rehearsal is the first of them; done today already, the last */
  const gram=offers.findIndex(x=>/>Grammar</.test(x)); if(gram>2)offers.splice(2,0,offers.splice(gram,1)[0]);   /* whatever comes before it, Grammar is among the three in sight */
  const first=offers.slice(0,offers.length>4?3:4).join(''), rest=offers.slice(offers.length>4?3:4);
  const unfolded=!!el.querySelector('.offers-more[open]');   /* drawn again (a file came, words were taken): "N more" stays as he left it */
  el.innerHTML=rfSeg(read?'r':'w')+`<div class="card done sd-done">
    ${TS.undo.length?`<div class="small sd-back"><span class="link" role="button" tabindex="0" onclick="tmSitUndo()" title="take back the last answer (u)">← back</span></div>`:''}
    <div class="zhd zh">${did?'做得好':'今天'}</div>
    ${did||!more?`<div class="sd-said">${did?said.map(x=>`<span>${x}</span>`).join(''):read?'You have been through these today.':'Nothing is due to be written now.'}</div>`:''}
    ${did&&up.length?`<div class="sd-up">${up.map(x=>`<span>${x}</span>`).join('')}</div>`:''}
    ${did&&!more&&read?'<div class="small muted">You have been through all of these today.</div>':did&&!more?'<div class="small muted">Everything due today is written.</div>':''}
    <div class="row sd-two">${more?'<button class="btn" onclick="tmSitMore()">Keep going</button><button class="btn ghost" onclick="tmSitLeave()">Done</button>':'<button class="btn" onclick="tmSitLeave()">Done</button>'}</div>
    </div>
    ${first?`<div class="card offers"><div class="lab">More, if you like</div>${first}${rest.length?`<details class="offers-more"${unfolded?' open':''}><summary class="link small">${rest.length} more</summary>${rest.join('')}</details>`:''}</div>`:''}`;
  if(TS.n>0&&!TS.party){TS.party=1;haptic('done');}
}
/* new words from outside the lessons, a few at a tap: class words and the Core 1000's go to My words, the crash course's
   to Catch-up's writes. A number set to 0 in Settings takes its button away. */
function tmSitNewWords(){
  const n=k=>S.settings[k]??5, b=[], crash=Math.min(n('crashIntake'),tmCrashWaiting().length);
  LV_INTAKE.forEach(x=>{const k=Math.min(n(x.set),x.waiting().length);if(k)b.push(`<button class="btn sm ghost" onclick="tmSitTake('${x.set}')">${k} ${x.name}</button>`);});
  if(crash)b.push(`<button class="btn sm ghost" onclick="tmCrashStart()">${crash} crash-course words</button>`);
  return b.length?`<div class="orow sd-new"><div><b>New words from outside the lessons</b><div class="small muted">they wait until you ask for them</div></div><div class="row">${b.join('')}</div></div>`:'';
}
function tmSitTake(k){
  const x=LV_INTAKE.find(y=>y.set===k), n=lvTake(k); if(!n)return;
  toast(`${n} ${x.name} are in My words`,{action:'Open',onAction:()=>go('my')}); tmSitRender();
}
/* the end of Catch-up's writes */
function tmCrashDone(el,p){
  el.innerHTML=`<div class="card done">
    <div class="zhd zh">${p.done?'做得好':'追進度'}</div>
    <div style="font-weight:600;font-size:var(--fs3);margin-bottom:4px">${p.done?'Catch-up writes done':'Nothing to write in Catch-up now'}</div>
    <div class="small muted">${p.done?p.done+' written today. ':''}${!p.waiting?'Every crash-course word is on its way.':(S.settings.crashIntake??5)?`${S.settings.crashIntake??5} more of the crash course’s words can join tomorrow.`:'None join while “Crash-course words to the ladder” is 0 in Settings.'}</div>
    <div style="margin-top:16px"><button class="btn" onclick="go('catch')">Back to Catch-up</button></div></div>`;
  countUp(el);
  if(TS.n>0&&!TS.party){TS.party=1;haptic('done');}
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
