/* The Catch-up tab: the books before the term (tmOlderName: Books 1 and 2 on Thorne's deck), and nothing of the term. Two things, each served only from here (and the first
   from Review's third offer): the older books' cards on FSRS, at most `oldCap` a day, most-forgotten first; and the
   crash course's words that could not be written, taken onto the writing ladder `crashIntake` a day once the day's
   set is done, and written here. Below them, the crash course lesson by lesson. */

/* what the tab's count says: the older books' cards ready today, and Catch-up's writes */
function catchCount(){let n=0;try{n=dueCount();}catch(e){}try{const p=tmCrashPlan();n+=p.left+p.again.length;}catch(e){}return n;}
function catchLessonCounts(ln){
  const T=mtGet(), words=WORDS.filter(w=>w.l===ln&&!isName(w)&&!/[+＋]|number|noun/i.test(w.t));
  const n={n:words.length,m:0,r:0,l:0,b:0,s:0,h:0,todo:0,lad:0};
  words.forEach(w=>{const r=T.res[w.id];if(r)n[r]++;else n.todo++;if(tmIsCrash(w.id))n.lad++;});
  n.w=n.r+n.l;n.x=n.b+n.s+n.h;return n;
}
function renderCatch(){
  const el=document.getElementById('vCatch'), T=mtGet(), old=dueCount(), cp=tmCrashPlan(), cl=cp.left+cp.again.length;
  const term=tmGet().lessons||{}, lessons=[];for(let l=T.lo;l<=T.hi;l++)if(!term[l])lessons.push(l);   /* a lesson of the term is Today's, not Catch-up's */
  const counts=lessons.map(catchLessonCounts), tot={n:0,m:0}, todo=counts.reduce((a,c)=>a+c.todo,0);   /* the ring counts the crash course outside the term only */
  counts.forEach(c=>{tot.n+=c.n;tot.m+=c.m;});
  const pl=paperList().filter(it=>it.w.l<=T.hi&&it.w.l>=T.lo&&!term[it.w.l]);
  const intake=S.settings.crashIntake??5;
  const ladLine=!cp.waiting&&!tmCrashIds().length?'No crash-course word is waiting'+(todo?': sort more in the test below.':'.')
    :`${cp.waiting} crash-course word${cp.waiting===1?'':'s'} you could not write ${cp.waiting===1?'is':'are'} waiting. ${intake?intake+' join the ladder a day,':'None join (Settings → Card strategy),'} once today’s set is done${cp.open?'':' — it is not done yet'}. They are never in today’s numbers.`;
  el.innerHTML=`
  <div class="card hero" style="padding:20px 24px">
    ${tot.n?`<div class="hero-ring">${ringSvg(tot.m/tot.n,112,9,'')}<div class="hero-n"><b data-count="${tot.m}">0</b><span>★ of ${tot.n}</span></div></div>`:''}
    <div class="hero-body"><div class="lab" style="margin-bottom:4px">追進度 · Catch-up · ${esc(tmOlderName())}</div>
      <div class="hero-line">${old?old+' card'+(old===1?'':'s')+' ready today':'Nothing from the older books today'}</div>
      <div class="small muted" style="margin-top:4px">At most ${oldCap()} a day, the most-forgotten first. Never part of today’s set.</div>
      ${old?`<div style="margin-top:12px"><button class="btn" onclick="revOld()">Review ${old}</button></div>`:''}
    </div>
  </div>
  <div class="card" id="crashLadder"><div class="row spread"><div><div class="lab" style="margin-bottom:4px">Onto the writing ladder</div>
      <div style="font-weight:600">${cl?cl+' to write'+(cp.fresh.length?' · '+cp.fresh.length+' new':''):cp.done?'Done for today · '+cp.done+' written':'Nothing to write now'}</div></div>
      ${cl?`<button class="btn${old?' ghost':''}" onclick="tmCrashStart()">Write ${cl}</button>`:''}</div>
    <div class="small muted" style="margin-top:8px">${ladLine}</div></div>
  <div class="card"><div class="row spread" style="margin-bottom:8px"><div class="lab" style="margin:0">The crash course, lesson by lesson</div><div class="small muted">★ wrote it · ~ reads it · ✗ can’t read it yet · grey = not sorted</div></div>
    ${lessons.length?'':'<div class="small muted">Every lesson of the crash course is in the term: its words come in Today’s set.</div>'}
    <div class="clist">${lessons.map((l,i)=>{const c=counts[i];const m={n:c.n,frac:c.n?c.m/c.n:0,lfrac:c.n?(c.n-c.todo)/c.n:0};
      return `<div class="crow ${c.todo===0&&c.w+c.x===0?'done':''}"><div class="lring">${ring2(m,44,4.5)}<span>${c.n?Math.round(c.m/c.n*100):0}<i>%</i></span></div>
        <div class="tier-b"><b>${esc(lnLabel(l))} · ${esc(LESSON_TITLES[l]||'')}</b><div class="small muted">${c.todo?`<b>${c.todo}</b> not sorted · `:''}★ ${c.m} · ~ ${c.w} · ✗ ${c.x}${c.lad?' · '+c.lad+' on the ladder':''}</div></div>
        <div class="tier-acts">${c.todo?`<button class="btn sm ghost" onclick="mtResume();mtJump(${l})">Test</button>`:''}<button class="btn sm ghost" onclick="drillScope='lesson';drillLesson=${l};go('drill');startDrill('dict')">聽寫</button>${notionLink(l)}</div></div>`;}).join('')}</div></div>
  ${pl.length?`<div class="card"><div class="row spread"><div class="lab" style="margin-bottom:0">Tonight’s paper · catch-up words</div><button class="btn sm ghost" onclick="printPaperSheet()">Print 田字格</button></div>
    <div class="paper-chips" style="margin-top:12px">${pl.map(it=>`<div class="pchip"><span class="tag2">${it.tag} ×${it.reps}</span><span class="c zh">${esc(it.w.t.split('（')[0])}</span><span class="p">${esc(it.w.p)}</span></div>`).join('')}</div></div>`:''}`;
  countUp(el); ringArm(el);
  renderCatchOwned();
}
/* a function of its own, so that its early return ends only this step */
function renderCatchOwned(){try{
  const el=document.getElementById('vCatch'),early=WORDS.filter(w=>w.l<=8&&!isName(w)),done=early.filter(w=>MODES.some(m=>(S.cards[cardId(w.id,m)]||{}).mastAt)).length;
  const first=el.querySelector('.card.hero'); if(!first)return;
  first.insertAdjacentHTML('afterend',`<div class="card"><div class="tier" style="border:0;padding:4px 0"><div class="lring">${ring2({n:early.length,frac:done/early.length,lfrac:done/early.length},44,4.5)}<span>${Math.round(done/early.length*100)}<i>%</i></span></div>
    <div class="tier-b"><b>B1 L1–L8 · already owned</b><div class="small muted">${done} of ${early.length} parked as mastered · they resurface in about three months as a check</div></div>
    <div class="tier-acts">${done<early.length?`<button class="btn sm ghost" onclick="mtOwnEarly()">Mark all mastered</button>`:''}</div></div></div>`);
  ringArm(el);
}catch(e){}}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
