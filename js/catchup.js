/* The Catch-up tab: the books before the term (tmOlderName: Books 1 and 2 on Thorne's deck), and nothing of the term. Two things, each served only from here (and the first
   from the end of a session): the older books' cards on FSRS, at most `oldCap` a day, most-forgotten first; and the
   crash course's words that could not be written, taken onto the writing ladder at most `crashIntake` a day, and
   written here. Below them, the crash course lesson by lesson.

   Since v77 the page is the top block (the count and its one button), three rows of one line each (the writing ladder,
   the lessons already owned, the crash course) with a fourth for tonight's paper when there is any, and a row a
   lesson. What a row explained or offered is in its sheet; a lesson's row opens the lesson's sheet (libLessonSheet,
   js/library.js) with its words by pile, its test, a 聽寫 round and its page in Notion. */

const CATCH_HELP='<p>One row for each lesson of the crash course that lies before the term. The ring fills with the words you wrote (★); its pale arc is every word sorted so far.</p>'
  +'<p>★ wrote it · ~ reads it, cannot write it yet · ✗ cannot read it yet. “Not sorted” words have not been through the writing test.</p>'
  +'<p>Tap a lesson for its words pile by pile, its test, a 聽寫 round of it and its page in Notion.</p>';

/* the older books' cards ready today, and Catch-up's writes: Today says it in its fold, no tab does (v92) */
function catchCount(){let n=0;try{n=dueCount();}catch(e){}try{const p=tmCrashPlan();n+=p.left+p.again.length;}catch(e){}return n;}
/* the words of a lesson the crash course sorts */
function catchWords(ln){return WORDS.filter(w=>w.l===ln&&!isName(w)&&!/[+＋]|number|noun/i.test(w.t));}
function catchLessonCounts(ln){
  const T=mtGet(), words=catchWords(ln);
  const n={n:words.length,m:0,r:0,l:0,b:0,s:0,h:0,todo:0,lad:0};
  words.forEach(w=>{const r=T.res[w.id];if(r)n[r]++;else n.todo++;if(tmIsCrash(w.id))n.lad++;});
  n.w=n.r+n.l;n.x=n.b+n.s+n.h;return n;
}
/* the crash course's lessons outside the term: a lesson of the term is Today's, not Catch-up's */
function catchLessons(){const T=mtGet(), term=tmGet().lessons||{}, out=[];for(let l=T.lo;l<=T.hi;l++)if(!term[l])out.push(l);return out;}
/* tonight's paper, the part of it that is Catch-up's */
function catchPaper(){const T=mtGet(), term=tmGet().lessons||{};return paperList().filter(it=>it.w.l<=T.hi&&it.w.l>=T.lo&&!term[it.w.l]);}
/* the lessons before the crash course's first (Book 1 Lessons 1–10 on his deck): how many of their words are marked known and parked, and
   the ones that are not: `seen`, which the older books' review asks when they are due, and `bare`, which nothing else in the app asks */
function catchOwned(){
  const early=WORDS.filter(w=>w.l<mtGet().lo&&!isName(w)), left=early.filter(w=>!MODES.some(m=>(S.cards[cardId(w.id,m)]||{}).mastAt));
  return {n:early.length,done:early.length-left.length,left,seen:left.filter(w=>oldAsks(w.id)),bare:left.filter(w=>!oldAsks(w.id)),t:early.length?lnLabel(1)+'–'+lnLabel(mtGet().lo-1).replace(/^B1 /,''):''};
}
function renderCatch(){
  const el=document.getElementById('vCatch'), old=dueCount(), cp=tmCrashPlan(), cl=cp.left+cp.again.length;
  const lessons=catchLessons(), counts=lessons.map(catchLessonCounts), tot={n:0,m:0}, todo=counts.reduce((a,c)=>a+c.todo,0);   /* the ring counts the crash course outside the term only */
  counts.forEach(c=>{tot.n+=c.n;tot.m+=c.m;});
  const pl=catchPaper(), own=catchOwned(), a=shAbout('catchCourse','The crash course, lesson by lesson',CATCH_HELP);
  const lad=cl?cl+' to write'+(cp.fresh.length?' · '+cp.fresh.length+' new':''):(cp.done?'Done for today · '+cp.done+' written':'Nothing to write now')+(cp.waiting?' · '+cp.waiting+' waiting':'');
  el.innerHTML=`
  <div class="card hero catch-hero">
    ${tot.n?`<div class="hero-ring" role="button" tabindex="0" onclick="catchPilesSheet()" title="the crash course, pile by pile" aria-label="${tot.m} of ${tot.n} crash-course words written: show them pile by pile">${ringSvg(tot.m/tot.n,112,9,'')}<div class="hero-n"><b data-count="${tot.m}">0</b><span>★ of ${tot.n}</span></div></div>`:''}
    <div class="hero-body"><div class="lab">追進度 · Catch-up · ${esc(tmOlderName())}${shGear('stratCard','the older books')}</div>
      <div class="hero-line"${old?' role="button" tabindex="0" onclick="catchReadySheet()" title="the cards behind the count"':''}>${old?old+' card'+(old===1?'':'s')+' ready today':'Nothing from the older books today'}</div>
      <div class="small muted">At most ${oldCap()} a day, the most-forgotten first.</div>
      ${old?`<button class="btn" onclick="revOld()">Review ${old}</button>`:''}
    </div>
  </div>
  <div class="rwl" id="catchRows">
    ${shRow({on:'catchLadderSheet()',t:'Onto the writing ladder',d:lad,ctl:cl?`<button class="btn sm${old?' ghost':''}" onclick="event.stopPropagation();tmCrashStart()">Write ${cl}</button>`:'',r:cl?'':undefined})}
    ${own.n?shRow({on:'catchOwnedSheet()',t:own.t+' · before the crash course',d:`${own.done} of ${own.n} marked known`,r:Math.round(own.done/own.n*100)+'%'}):''}
    ${lessons.length?shRow({on:'catchPilesSheet()',t:'The crash course',d:`★ ${tot.m} of ${tot.n} written${todo?' · '+todo+' not sorted':''}`})
      :shRow({t:'The crash course',d:'All of it is in the term: Review has its words.',r:''})}
    ${pl.length?shRow({on:'catchPaperSheet()',t:'Tonight’s paper · catch-up words',d:pl.length+' word'+(pl.length===1?'':'s')+' to write out by hand'}):''}
  </div>
  ${lessons.length?`<div class="lab catch-lab">Lesson by lesson${a.q}</div>${a.note}
  <div class="rwl" id="catchLessons">${lessons.map((l,i)=>{const c=counts[i], m={n:c.n,frac:c.n?c.m/c.n:0,lfrac:c.n?(c.n-c.todo)/c.n:0};
    return shRow({on:`libLessonSheet(${l},'crash')`,cls:'catch-l'+(c.todo===0&&c.w+c.x===0?' done':''),
      mark:`<span class="lib-ring sm" title="${c.m} of ${c.n} written">${ring2(m,36,4)}<span>${c.n?Math.round(c.m/c.n*100):0}</span></span>`,
      t:esc(lnLabel(l))+' · '+esc(LESSON_TITLES[l]||''),
      d:`${c.todo?`<b>${c.todo}</b> not sorted · `:''}★ ${c.m} · ~ ${c.w} · ✗ ${c.x}${c.lad?' · '+c.lad+' on the ladder':''}`});}).join('')}</div>`:''}`;
  countUp(el); ringArm(el);
}

/* ---------- the rows' sheets ---------- */
/* a headed list of words in a sheet: the first `n`, the rest one tap away; each opens its dictionary entry */
function catchList(title,ws,n){
  return ws.length?`<div class="lib-g">${title}<b>${ws.length}</b></div>`+dcFold(ws.map(w=>libWordRow(w,{dict:1,ln:1})),n||30):'';
}
function catchSheet(cls,html){
  const m=shHost(), c=m.firstElementChild;
  if(m.style.display==='flex'&&c&&c.classList.contains(cls))c.innerHTML=html;   /* the same sheet, turned to another of its pages */
  else m.innerHTML=`<div class="modal-card ${cls}" data-peek>${html}</div>`;
  m.style.display='flex';
}
const catchHead=(t,back)=>`<div class="sheet-h"><div class="row catch-hd">${back?`<button class="xbtn" onclick="${back}" aria-label="back" title="back">‹</button>`:''}<b>${t}</b></div><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>`;
/* the count of the top block: the cards that are ready today, in the order they are served */
function catchReadySheet(){
  const q=buildQueue(), ids=q.learn.concat(q.rev);
  const row=cid=>{
    const w=wordOf(cid); return w?libWordRow(w,{dict:1,ln:1}):'';
  };
  catchSheet('catch-r',catchHead('Ready today · '+ids.length)+`<div class="lib-sum">At most ${oldCap()} a day, the most-forgotten first.</div>${dcFold(ids.map(row),30)}
    ${ids.length?`<div class="sacts"><button class="btn ghost" onclick="shClose();revOld()">Review ${ids.length}</button></div>`:''}`);
}
/* the writing ladder: what the row's line stands for, the words behind its counts, and its button */
function catchLadderSheet(){
  const cp=tmCrashPlan(), cl=cp.left+cp.again.length, intake=S.settings.crashIntake??5, todo=catchLessons().map(catchLessonCounts).reduce((a,c)=>a+c.todo,0);
  const line=!cp.waiting&&!tmCrashIds().length?'No crash-course word is waiting'+(todo?': sort more in a lesson’s test.':'.')
    :`${cp.waiting} crash-course word${cp.waiting===1?'':'s'} you could not write ${cp.waiting===1?'is':'are'} waiting. ${intake?'At most '+intake+' join the ladder a day, when you write here.':'None join (Settings → Card strategy).'}`;
  const now=cp.due.concat(cp.pend,cp.fresh,cp.again).map(x=>byId[x.id]).filter(Boolean), taken=new Set(now.map(w=>w.id));
  const wait=tmCrashWaiting().filter(id=>!taken.has(id)).map(id=>byId[id]).filter(Boolean);
  catchSheet('catch-d',catchHead('Onto the writing ladder')+`<div class="helpb"><p>${line}</p></div>
    ${catchList('To write now',now)}${catchList('Waiting to join',wait)}
    <div class="sacts">${cl?`<button class="btn ghost" onclick="shClose();tmCrashStart()">Write ${cl}</button>`:''}<button class="btn ghost" onclick="shClose();setOpen('stratCard')">How many join a day · Settings</button></div>`);
}
function catchOwnedSheet(){
  const o=catchOwned(), a=o.seen.length, b=o.bare.length;
  const on=oldCap(), rest=a&&b?`The review of the older books asks ${a} of the others when they are due. The other ${b} ${b===1?'is':'are'} asked nowhere until you mark them.`:a?'The review of the older books asks the others when they are due.':'The others are asked nowhere until you mark them.';
  catchSheet('catch-o',catchHead(o.t+' · before the crash course')+`<div class="helpb"><p>${o.done} of these ${o.n} words are marked known and parked. ${on?'They are asked again after about three months, and only then is any of them proved.':'While “Older books a day” is 0 (Settings → Study), none of these words is asked.'}</p>${on&&o.left.length?`<p>${rest}</p>`:''}</div>
    ${catchList('Asked nowhere',o.bare,12)}${catchList(on?'In the review of the older books':'Waiting for the review of the older books',o.seen,12)}
    ${o.left.length?`<div class="sacts" id="catchOwnActs"><button class="btn ghost" onclick="catchOwnTry()">認字 · try ${Math.min(20,b||a)} of them</button><button class="btn ghost" onclick="catchOwnAsk()">Mark all as known</button></div>`:''}`);
}
/* do I know them? a round of 認字 on up to twenty that are not parked, of those asked nowhere where there are any: a miss goes on the hard list, as in every round */
function catchOwnTry(){const o=catchOwned();shClose();drillRun('rec',shuf((o.bare.length?o.bare:o.left).map(w=>w.id)).slice(0,20),'認字 · before the crash course','catch');}
/* Mark all as known asks in the sheet before it parks the words for three months */
function catchOwnAsk(){
  const a=document.getElementById('catchOwnActs'), n=catchOwned().left.length; if(!a)return;
  a.innerHTML=`<div class="small">Mark the ${n} word${n===1?'':'s'} not parked as known? They leave the queue and come back in about three months.</div>
    <button class="btn ghost" onclick="shClose();mtOwnEarly()">Yes, mark ${n} known</button><button class="btn ghost" onclick="catchOwnedSheet()">No</button>`;
}
/* the crash course outside the term, pile by pile; with a pile, that pile's words */
function catchPilesSheet(pile){
  const T=mtGet(), ws=catchLessons().flatMap(catchWords), of=r=>ws.filter(w=>(T.res[w.id]||'todo')===r);
  const piles=MT_GRADES.slice().reverse().map(g=>({r:g.r,t:g.t,d:g.iv})).concat([{r:'todo',t:'Not sorted',d:'not through the writing test yet'}]);
  const p=pile&&piles.find(x=>x.r===pile);
  if(p){catchSheet('catch-p',catchHead(esc(p.t),'catchPilesSheet()')+catchList('In this pile',of(p.r),40));return;}
  const todo=of('todo').length;
  catchSheet('catch-p',catchHead('The crash course · '+ws.length+' words')+piles.map(x=>{const n=of(x.r).length;return shRow({on:n?`catchPilesSheet('${x.r}')`:'',t:esc(x.t),d:esc(x.d),r:String(n)});}).join('')
    +(todo?`<div class="sacts"><button class="btn ghost" onclick="shClose();mtResume()">Continue the test · ${todo} not sorted</button></div>`:''));
}
function catchPaperSheet(){
  const pl=catchPaper();
  catchSheet('catch-w',catchHead('Tonight’s paper · catch-up words')+`<div class="paper-chips">${pl.map(it=>`<div class="pchip"><span class="tag2">${it.tag} ×${it.reps}</span><span class="c zh">${dcZh(it.w.t.split('（')[0])}</span><span class="p">${esc(it.w.p)}</span></div>`).join('')}</div>
    <div class="sacts"><button class="btn ghost" onclick="printPaperSheet()">Print 田字格</button></div>`);
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
