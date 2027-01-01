/* Today. Top to bottom, and nothing else above the fold: the next 聽寫 or test, how much of it is ready, what is really
   in it and what his time gets him, with the one filled button, Start, and the amount he chose last on it; his study in
   one line and fourteen bars; what comes after; and the term lesson by lesson. Nothing here is a debt (v92): no total
   for the day, no count of what is left, no day marked missed. For the day he asks, "Everything waiting" is the first
   line behind the fold, with tonight's paper, the older books, statistics and the heatmap. The numbers come from the
   term (js/term.js) and the record of his study (js/study.js).
   Every number and bar answers a tap (v77): a day of the bars or the heatmap shows that day's record (homeDaySheet), a
   lesson's bar and the bar of the next set its lesson over Today (libLessonSheet, js/library.js), a figure of Progress
   what it counts (homeStatSheet). */

/* ---- PAPER PRACTICE ---- */
/* Tonight's paper: the day a word is learned it is written out in full (×writeTarget), the next day ×5, the third
   day once; a word missed today ×10. A word written cold, or marked ✓ or ★, is already owned and never appears. */
function paperList(){
  const d=new Date();d.setHours(0,0,0,0);const t0=d.getTime(), today=tmToday(), T=S.settings.writeTarget||20;
  const seen=new Set(),out=[];
  for(const cid in S.cards){
    if(!cid.endsWith(':prod'))continue;
    const c=S.cards[cid]; if(!c||c.st===undefined||c.o&&!c.t)continue;   /* `o`: started over, and not shown again yet */
    const wid=cid.split(':')[0], w=byId[wid];
    if(!w||seen.has(wid))continue;
    let tag='';
    if(c.t){                                             /* a term word, on the ladder */
      const t=c.t;
      if(t.f===today&&t.r<=1)tag=t.g===1||t.a===today?'again':'day 1';
      else if(t.l!==today)continue;
      else if(t.g===1||t.a===today)tag='again';
      else if(t.r<=3&&t.n===2)tag='day 2';
      else if(t.r<=3&&t.n===3)tag='day 3';
    }else{                                               /* a word of the older books, on FSRS */
      if(c.last<t0||c.known)continue;
      if(c.st==='relearn'||c.lapses>0&&c.st!=='rev')tag='again';
      else if((c.days||0)<=1)tag='day 1';
      else if((c.days||0)===2)tag='day 2';
      else if((c.days||0)===3)tag='day 3';
    }
    if(!tag)continue;
    seen.add(wid); out.push({w,tag,reps:tag==='again'?10:tag==='day 1'?T:tag==='day 2'?5:1});
  }
  const ord={'again':0,'day 1':1,'day 2':2,'day 3':3};
  return out.sort((a,b)=>ord[a.tag]-ord[b.tag]);
}
function printPaperSheet(){
  const list=paperList(); if(!list.length)return;
  const host=document.getElementById('printSheet');
  let html='<h1>字卡 · paper practice — '+dkey(new Date())+' · day 1 ×'+(S.settings.writeTarget||20)+' · day 2 ×5 · day 3 ×1</h1>';
  list.forEach(it=>{
    const chars=[...it.w.t.split('（')[0]].filter(ch=>/\p{Script=Han}/u.test(ch));
    chars.forEach((ch,ci)=>{
      let boxes='';
      for(let i=0;i<it.reps;i++)boxes+='<div class="pbox">'+(i===0?ch:'')+'</div>';
      html+='<div class="prow"><div class="plab">'+ch+' <span class="pm">'+it.tag+' ×'+it.reps+(ci===0?' · '+esc(it.w.p)+' · '+esc(it.w.m):'')+'</span></div><div class="pboxes">'+boxes+'</div></div>';
    });
  });
  host.innerHTML=html;
  window.print();
}
/* ---- TODAY ---- */
function renderHome(){
  const host=document.getElementById('vHome'); if(!host)return;
  const T=tmGet(), M=tmM(), today=tmToday(), ev=tmNextDated();
  host.innerHTML=homeHello()+dvErrLine()+homeLinkTop()+homeBackup()+'<div class="home-top">'+homeNext(T,M,today,ev)+'<div class="home-side">'+homeStudy(today)+homeComing(T,M,today,ev)+'</div>'+homeTerm(T,M,today)+'</div>'+homeFold();
  const f=host.querySelector('details.fold');
  if(f)f.addEventListener('toggle',()=>{try{store.setItem('zika_home_more',f.open?'1':'0');}catch(e){}});
  countUp(host);
}
/* the greeting, the date, and where class is */
function homeHello(){
  const ln=shLesson(), date=new Date(tmMs(tmToday())).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
  return `<div class="hello"><div><h1>${shGreeting()}</h1><div class="sub">${date}</div></div>
    <div class="hello-r"><button class="coursechip" onclick="shCourse()" title="change your book and lesson">Book ${bookOf(ln)} · Lesson ${lnInBook(ln)}<i>${esc(LESSON_TITLES[ln]||'')}</i>${SVG(ICON.down)}</button>${notionLink(ln)}</div></div>`;
}
/* no backup for a week: one line, here and on no other tab */
function homeBackup(){return bkReady&&bkStale()?`<div class="bk-line small" role="button" tabindex="0" onclick="setOpen('bkCard')">No backup in over a week<span class="link">Back up ›</span></div>`:'';}
/* 1. the next 聽寫 or test after today, and Start */
function homeNext(T,M,today,ev){
  const p=tmNow(), waits=p.left+p.again.length>0, now=tmEvents(T,M,today).filter(e=>e.day===today&&e.ids.length), next=tmNextSet(T,M,S.cards,today);
  let h='';
  if(ev){
    const rd=tmReady(S.cards,ev.ids,today), n=ev.ids.length, has=sdInSet(ev), s=k=>k===1?'':'s', name=bookOf(ev.l)===bookOf(shLesson())?'Lesson '+lnInBook(ev.l):'Book '+bookOf(ev.l)+' Lesson '+lnInBook(ev.l), when=tmWhen(ev.day,today);
    /* what is new in it; once every new character has been met there is nothing to say */
    const in_=has.chars&&has.got>=has.chars?'':!has.chars?`${has.old} word${s(has.old)}, all from characters you have met`:`${has.chars} new character${s(has.chars)}${has.got?` (${has.got} met)`:''}${has.old?` · ${has.old} word${s(has.old)} from old ones`:''}`, fact=sdFact(ev);
    h=`<div class="row spread next-h"><div class="hero-line">${ev.kind==='test'?name+' test':sdEvName(ev)+' · '+name} · ${when.charAt(0).toUpperCase()+when.slice(1)}</div><span class="link small" role="button" tabindex="0" onclick="${homeRehearse(ev)}">${homeMock(ev,today)?'Mock test':'Rehearse'} ›</span></div>
      <button type="button" class="next-bar" onclick="libLessonSheet(${ev.l})" aria-label="${rd} of ${n} ready; open the lesson’s words"><span class="sbar"><i style="width:${Math.round(100*rd/n)}%"></i></span><span class="next-n">${rd} of ${n} ready</span></button>
      ${in_?`<div class="small muted">${in_}</div>`:''}${fact?`<div class="small next-fact">${fact}</div>`:''}`;
  }else h=`<div class="hero-line">${waits?'No 聽寫 or test ahead':'Everything due today is written'}</div>`;
  /* one filled button: Start, with what he chose the last time; when nothing waits, the way to what else there is */
  const look=now.find(e=>txLookNow(e)), big=look?'btn big ghost':'btn big';      /* on the morning of a 聽寫 or a test its look is the filled one (js/marks.js) */
  const g=sdChoice(), start=sdOpen()?'Carry on':'Start · '+(g==='free'?'until I stop':sdChoiceName(g));
  const can=sdCan(waits), written=!waits&&ev?'<div class="small next-fact">Everything due today is written.</div>':'';
  const go=(can?`${written}<div class="row next-go"><button class="${big}" onclick="LA.r=null;go('rev')">${start}</button><span class="link small" role="button" tabindex="0" onclick="sdChange()">change</span></div>`
    :`${written}<div class="row next-go"><button class="${big}" onclick="LA.r=null;go('rev')">More, if you like</button>${waits?'<span class="link small" role="button" tabindex="0" onclick="sdChange()">change</span>':''}</div>`)+(!waits&&next?`<div class="next-open"><span class="link small" role="button" tabindex="0" onclick="tmOpenNext()">Open the next set now · ${esc(lnLabel(next.l))} ${tmSetName(next.k)}</span></div>`:'');
  /* one line of what else there is: the words of this 聽寫 as practice, or started over (js/again.js), the flashcards of the past lessons, the patterns that are due */
  const round=laOpen(), link=(t,js)=>`<span class="link small" role="button" tabindex="0" onclick="${js}">${t} ›</span>`;
  const links=[round?link('Carry on: '+round,"go('rev')"):ev?link('Learn again','homeAgain()'):'',rfAny()?link('Refresh','rfOpen()'):'',gkPts().length?link('Grammar','homeGram()'):''].filter(Boolean).join('');
  const rows=now.map(e=>txToday(e,today)).join('');   /* the morning look, or how it went (js/marks.js) */
  return `<div class="card hero today">${rows?`<div class="next-now">${rows}</div>`:''}<div class="hero-body">${h}${go}${links?`<div class="next-links">${links}</div>`:''}</div></div>`;
}
/* the minutes of grammar when something is due, else the tab, where any pattern can be drilled */
function homeGram(){gqLoad().then(()=>{if(view!=='home')return;if(gkDue())gkStart('home');else go('gram');});}
function homeAgain(){const x=laNextUp();laSheet(x.l,x.k);}
/* 2. his study: today, this week, the last fourteen days, a bar a day as tall as the day was long */
function homeStudy(today){
  const days=[]; for(let i=13;i>=0;i--){const day=tmAdd(today,-i), s=sdSum(sdDay(day));days.push({day,m:s.min+s.paper,on:sdStudied(day)});}
  const top=Math.max(30,...days.map(d=>d.m)), name=day=>new Date(tmMs(day)).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
  const bars=days.map(d=>{const tip=name(d.day)+' · '+(d.m?sdDur(d.m):d.on?(d.day<sdFrom()?'studied, before the clock was kept':'less than a minute'):'no study kept');
    return `<button type="button" class="${d.day===today?'now':''}" title="${tip}" aria-label="${tip}" onclick="homeDaySheet('${d.day}')">${d.m?`<i style="height:${Math.max(8,Math.round(100*d.m/top))}%"></i>`:d.on?'<i class="stub"></i>':''}</button>`;}).join('');
  return `<div class="card strip"><div class="row spread"><div class="lab" style="margin:0">My study</div><span class="small"><span class="link" role="button" tabindex="0" onclick="msAddSheet()">+ Mistake</span> · <span class="link" role="button" tabindex="0" onclick="sdPaperSheet()">+ Paper time</span></span></div>
    <div class="small mline">${sdLine()}</div><div class="mbars">${bars}</div><div class="row spread small muted mends"><span>${name(days[0].day)}</span><span>today</span></div>${homeWeek()}</div>`;
}
/* the week in a line, from Sunday noon to Monday noon (js/know.js counts it); it opens Brain → Progress */
function homeWeek(){
  const today=tmToday(), mon=knMonday(today), h=new Date().getHours();
  if(!(today===tmAdd(mon,6)&&(h>=12||h<4))&&!(today===mon&&h>=4&&h<12))return '';
  const t=brWeekH(); return t?`<div class="br-week small" role="button" tabindex="0" onclick="brGo('progress')">${t}</div>`:'';
}
/* 3. what is coming after that: the next three dated things */
function homeComing(T,M,today,next){
  /* the TOCFL dates join from 30 days out (js/levels.js) */
  const all=tmEvents(T,M,today).concat(lvEvents(today)).sort((a,b)=>a.day<b.day?-1:a.day>b.day?1:0);
  const ask=txAsk().filter(e=>e.day<today).map(e=>txRow(e,today)).join('');   /* how the last ones went, until he says */
  if(!all.length&&!ask)return `<div class="card coming"><div class="lab">Coming up</div><div class="small muted">No dates ahead in the term schedule. Put in your 聽寫 and test dates in <span class="link" onclick="setOpen('termCard')">Settings → Term schedule</span> and each set opens by itself, three days before.</div></div>`;
  const ev=all.filter(e=>!(next&&e.day===next.day&&e.kind===next.kind&&e.l===next.l)&&!(e.day===today&&e.ids&&e.ids.length)).slice(0,3);
  return ev.length||ask?`<div class="card coming">${ask}${ev.length?`<div class="lab${ask?' dlab':''}">Coming up</div>${ev.map(e=>homeEvRow(e,today)).join('')}`:''}</div>`:'';
}
/* What a dated thing opens: the 聽寫 rehearsal for its set; a lesson test from three days out, the mock test
   (js/rehearse.js); the final, every word of the term. */
const homeMock=(e,today)=>e.kind==='test'&&rhMockOn(e.day,today,e.l);
function homeRehearse(e){return e.kind==='final'?`rhRun(tmM().lessons.reduce((a,Lm)=>a.concat(Lm.sets[0].ids,Lm.sets[1].ids),[]),'Final exam')`:`rhStartEvent('${e.day}','${e.kind}',${e.l})`;}
/* one dated thing as a row */
function homeEvRow(e,today){
  const mon=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], wds=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const d=new Date(tmNum(e.day)*86400000), n=tmNum(e.day)-tmNum(today);
  const date=`<div class="ev-d${n<=1?' soon':''}"><b>${n===0?'Today':n===1?'Tmrw':wds[d.getUTCDay()]}</b><span>${d.getUTCDate()} ${mon[d.getUTCMonth()]}</span></div>`;
  if(e.kind==='tocfl')return `<button class="ev go" onclick="brainView='tocfl';go('brain')" title="Brain → TOCFL">${date}<div class="ev-b"><b>${e.name}</b><div class="small muted">${e.sub}</div></div><span class="ev-r">TOCFL ›</span></button>`;
  if(e.kind==='wb')return `<div class="ev wb">${date}<div class="ev-b">Workbook · Book ${bookOf(e.l)} Lesson ${lnInBook(e.l)}</div></div>`;
  const name=sdEvName(e), L=e.l?' · Book '+bookOf(e.l)+' Lesson '+lnInBook(e.l):'';
  if(!e.ids.length)return `<div class="ev">${date}<div class="ev-b"><b>${name}${L}</b><div class="small muted">Its words are not in the app yet</div></div></div>`;
  const ready=tmReady(S.cards,e.ids,today), mock=homeMock(e,today);
  return `<button class="ev go" onclick="${homeRehearse(e)}" title="${mock?'a mock test: the lesson’s weakest words'+((GRAMMAR[e.l]||[]).length?', then its patterns':''):'聽寫 rehearsal for this set'}">${date}<div class="ev-b"><b>${name}${L}</b><div class="small muted">${ready} of ${e.ids.length} ready</div>
    <div class="sbar"><i style="width:${Math.round(100*ready/e.ids.length)}%"></i></div></div><span class="ev-r">${mock?'Mock test':'聽寫'} ›</span></button>`;
}
/* the lessons a sweep covers, book by book: "Book 3 Lessons 1–10", or "every lesson" for the final's */
function homeSwName(sw){
  if(sw.final)return 'every lesson, before the final';
  const a=bookOf(sw.lo), b=bookOf(sw.hi);
  return a===b?`Book ${a} Lessons ${lnInBook(sw.lo)}–${lnInBook(sw.hi)}`:`Book ${a} Lesson ${lnInBook(sw.lo)} to Book ${b} Lesson ${lnInBook(sw.hi)}`;
}
/* 4. the term: one bar a lesson */
function homeTerm(T,M,today){
  if(!M.lessons.length)return '';
  const live=shLesson(), sw=tmSweepOn(T,today);
  const bars=M.lessons.map(Lm=>{
    const b=tmBar(S.cards,Lm,sw), n=lnInBook(Lm.l), name='Book '+bookOf(Lm.l)+' Lesson '+n, pct=x=>b.n?(100*x/b.n).toFixed(1):0, started=b.n-b.none;
    const tip=(b.n?`${name}: ${b.far} beyond the first three writes · ${b.early} in them · ${b.miss} last written wrong · ${b.none} not started`:`${name}: not in the app yet`)+(b.sw>=0&&started?` · ${b.sw} of ${started} written since the sweep began`:'');
    /* in a sweep, a tick on the bar: how far up its started words the sweep has reached */
    const mark=b.sw>=0&&started?`<i class="swm${b.sw>=started?' full':''}" style="bottom:${(100*b.sw/b.n).toFixed(1)}%"></i>`:'';
    return `<button class="tbar${b.n?'':' empty'}${Lm.l===live?' live':''}" title="${tip}" aria-label="${tip}" onclick="libLessonSheet(${Lm.l})">
      <span class="tb"><i class="far" style="height:${pct(b.far)}%"></i><i class="early" style="height:${pct(b.early)}%"></i><i class="miss" style="height:${pct(b.miss)}%"></i>${mark}</span><span class="tn">${n}</span></button>`;
  }).join('');
  return `<div class="card term"><div class="row spread"><div class="lab" style="margin:0">${esc(T.name||'The term · Book '+bookOf(M.lessons[0].l))}</div><div class="small muted">${T.end?'to '+tmWhen(T.end,today):''}</div></div>
    <div class="tbars" style="grid-template-columns:repeat(${M.lessons.length},1fr)">${bars}</div>
    <div class="tlegend"><span><i class="far"></i>past the first three writes</span><span><i class="early"></i>first three</span><span><i class="miss"></i>last write missed</span><span><i class="none"></i>not started</span>${sw?`<span><i class="swk"></i>written since the sweep began (${tmWhen(sw.from,'1970-01-01')})</span>`:''}</div></div>`;
}
/* the fold: everything waiting, tonight's paper, the older books, My words, statistics, the heatmap */
function homeFold(){
  let open=false; try{open=store.getItem('zika_home_more')==='1';}catch(e){}
  return `<details class="fold"${open?' open':''}><summary>Everything else${SVG(ICON.down)}</summary>
    ${homeWaiting()}${homePaper()}${homeOlder()}${homeLinkCard()}${homeStats()}</details>`;
}
/* For the day he asks: what the schedule has waiting, counted whole. Only here, and never beside Start. */
function homeWaiting(){
  return `<div class="rwl card home-wait">${shRow({on:'homeWaitSheet()',t:'Everything waiting',d:'lesson by lesson, and the week ahead',r:'›'})}</div>`;
}
/* every word the plan would serve if there were no end to a day: to write (due, shown and not yet written, missed), and
   not started, from the sets that are open or past */
function homeWaits(){
  const p=tmPlan(tmGet(),tmM(),S.cards,S.hard,tmToday(),1e6), L={};
  const add=(x,k)=>{const o=L[x.l]=L[x.l]||{w:0,n:0};o[k]++;};
  p.due.concat(p.pend,p.again).forEach(x=>add(x,'w')); p.fresh.forEach(x=>add(x,'n'));
  return L;
}
function homeWaitSheet(){
  const T=tmGet(), M=tmM(), today=tmToday(), L=homeWaits(), sw=tmNow().sweep, next=tmNextSet(T,M,S.cards,today), wd=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const rows=Object.keys(L).map(Number).sort((a,b)=>(a||1e3)-(b||1e3)).map(l=>shRow({on:l?`libLessonSheet(${l})`:"shClose();go('my')",t:l?lnLabel(l):'My words',d:[L[l].w?L[l].w+' to write':'',L[l].n?L[l].n+' not started':''].filter(Boolean).join(' · '),r:'›'})).join('');
  const fc=homeDue().slice(1).map(d=>d.n), top=Math.max(1,...fc);
  homeSheet('Everything waiting',`<div class="small muted" style="margin-bottom:12px">None of it has a day it is owed on. Start takes the nearest 聽寫 first.</div>
    ${rows?`<div>${rows}</div>`:'<div class="small muted">Nothing is waiting to be written.</div>'}
    ${sw?`<div class="small muted swline" style="margin-top:12px"><b>Review sweep</b> · ${esc(homeSwName(sw))} · ${tmWhen(sw.from,'1970-01-01')} to ${tmWhen(sw.to,'1970-01-01')}: ${sw.done} of ${sw.n} written since it began</div>`:''}
    <div class="lab dlab">Coming back over the next week</div>
    <div class="fc">${fc.map((v,i)=>{const day=tmAdd(today,i+1);return `<button type="button" class="bar" onclick="homeDueSheet(${i+1})" aria-label="${v} due ${tmWhen(day,today)}"><i class="growy" style="height:${Math.round(v/top*44)+2}px"></i><span>${wd[new Date(tmNum(day)*86400000).getUTCDay()]}</span><b>${v}</b></button>`;}).join('')}</div>
    <div class="dnote small">${next?`<span class="link" role="button" tabindex="0" onclick="shClose();tmOpenNext()">Open the next set now · ${esc(lnLabel(next.l))} ${tmSetName(next.k)}</span>`:'<span class="muted">Every set in the app is open.</span>'}</div>`);
}
function homePaper(){
  const pl=paperList(); if(!pl.length)return '';
  const a=shAbout('homePaper','Tonight’s paper list',`<p>Words learned today are written out in full, ×${S.settings.writeTarget}; yesterday’s come back ×5; the third day once. A word missed today is ×10.</p><p>✓ and ★ words never appear here. “Print 田字格 sheet” gives a sheet with the right number of boxes for each character.</p>`);
  return `<div class="card"><div class="row spread"><div class="lab" style="margin-bottom:0">Tonight's paper list · day 1 ×${S.settings.writeTarget} · day 2 ×5 · day 3 ×1${a.q}</div>
    <button class="btn sm ghost" onclick="printPaperSheet()">Print 田字格 sheet</button></div>${a.note?'<div style="margin-top:12px">'+a.note+'</div>':''}
    <div class="paper-chips" style="margin-top:12px">${pl.map(it=>`<div class="pchip"><span class="tag2">${it.tag} ×${it.reps}</span><span class="c zh">${esc(it.w.t.split('（')[0])}</span><span class="p">${esc(it.w.p)}</span></div>`).join('')}</div>
    </div>`;
}
/* what is outside the term: Catch-up (the older books, served only there), the crash course while it has words to sort,
   and My words */
function homeOlder(){
  let n=0; try{n=catchCount();}catch(e){}
  const q=myQueue(), mine=myIds().length, ready=q.learn.length+q.rev.length+q.fresh.length;
  let crash='';
  try{if(!(S.settings.born&&!(S.mtest&&S.mtest.started))){const X=mtGet(),m=mtStats();
    if(m.n&&m.todo)crash=`<div class="orow"><div><b>寫字測驗 · Crash course</b><div class="small muted">${esc(lnLabel(X.lo))} → ${esc(lnLabel(X.hi))} · ${m.done} of ${m.n} sorted</div></div><button class="btn sm ghost" onclick="mtResume()">${m.done?'Continue':'Start'}</button></div>`;}}catch(e){}
  return `<div class="card older"><div class="lab">Outside the term</div>
    <div class="orow"><div><b>Catch-up · ${esc(tmOlderName())}</b><div class="small muted">${n?n+' ready today':'nothing ready today'} · at most ${oldCap()} cards a day</div></div><button class="btn sm ghost" onclick="go('catch')">Open</button></div>
    ${crash}
    <div class="orow"><div><b>My words</b><div class="small muted">${mine?mine+' word'+(mine===1?'':'s')+' outside class · '+ready+' ready':'words you meet outside class'}</div></div><button class="btn sm ghost" onclick="go('my')">${mine?'Open':'Add words'}</button></div>
  </div>`;
}
function homeStats(){
  const trackedWords=WORDS.filter(w=>tracked(w.id));
  const held=new Set(['r','w'].flatMap(x=>brHeld(x).ids)).size;
  const charSet=new Set(), tradDiff=new Set();
  trackedWords.forEach(w=>{ if(MODES.some(m=>(S.cards[cardId(w.id,m)]||{}).st!==undefined)){ [...w.t].forEach(ch=>{ if(/\p{Script=Han}/u.test(ch)){charSet.add(ch); if(SIMP_CHAR[ch])tradDiff.add(ch);} }); } });
  const a=weekCards(0), b=weekCards(1);
  const st=(k,n,l,cls)=>`<button type="button" class="stat${cls||''}" onclick="homeStatSheet('${k}')"><div class="n">${n}</div><div class="l">${l}</div></button>`;
  HOME_STAT={deck:trackedWords.length,chars:charSet.size,trad:tradDiff.size,held,week:a,last:b};
  return `<div class="card">
    <div class="lab">Progress</div>
    <div class="stats">
      ${st('deck',trackedWords.length+'<span class="d">/'+WORDS.length+'</span>','words in deck')}
      ${st('chars',charSet.size,'characters met')}
      ${st('trad',tradDiff.size,'trad ≠ simp')}
      ${st('held',held,'held 2 weeks')}
      ${st('week',a+'<span class="d"> / '+b+'</span>','this week / last',' wk')}
    </div>
    ${heatmapHtml()}
    <button type="button" class="link small howb" onclick="homeHow()">How this app works ›</button>
  </div>`;
}
/* how the app works, in a sheet: asked for, never shown unasked */
function homeHow(){
  HELP.homeHow={t:'How this app works',h:`
      <p><b>The term.</b> Your class schedule is in Settings → Term schedule: for each lesson a 聽寫 date for each of its two word sets, a workbook date and a lesson test. A set opens three days before its 聽寫: half its words are new the first day, the other half the second, and on the eve every word of the set is written once. The day before a lesson test, every word of the lesson is written once unless you wrote it right in the last two days. The words of the nearest 聽寫 or test are always asked first, new ones five at a time, or three when they are hard: shown, then those from memory.</p>
      <p><b>The ladder.</b> A term word has one card that counts: hear it and see its pinyin, write it on paper, check. The English is one tap away; after looking, ~ Shaky is the best you can give it. ✓ Wrote it moves it up a rung, ~ Shaky keeps the rung and brings it back tomorrow, ✗ Missed sends it to the first rung and asks again later in the session. The rungs are the days to wait: 1, 1, 1, 3, 7, 14, 28. A new word you can already write goes straight to the three-day rung.</p>
      <p><b>Every write counts once.</b> Write a word anywhere — the 聽寫 rehearsal, the 聽寫 drill, sentence dictation — and it is the same as writing it in Review: the first write of the day moves it, and Review does not ask it again that day. 認字 and the tones never move it.</p>
      <p><b>You choose how much.</b> Start runs for the time or the number of new characters you chose, and you can stop at any word. A word you do not reach waits for the next time, behind the words of the nearest 聽寫. Nothing is lost and no day is counted against you.</p>
      <p><b>Your study is timed.</b> The clock runs while you study, on paper too, and stops when you do; “+ Paper time” adds study away from the app. Your pace and where your time went are in Brain → Progress, and Settings → Backup exports all of it.</p>
      <p><b>Paper.</b> New characters follow a taper on real paper: the day you learn them ×${S.settings.writeTarget||20}, the next day ×5, the third day once. “Tonight's paper list” collects which characters are at which day and prints a 田字格 sheet with the right number of boxes.</p>
      <p><b>The older books.</b> Words from before this term stay on the old timing (FSRS), at most ${oldCap()} a day, the most-forgotten first. They are in Catch-up, and offered at the end of a session. The crash course’s words you could not write join the writing ladder there, at most ${S.settings.crashIntake??5} a day, when you write there.</p>
      <p><b>Grammar.</b> A pattern comes in when class reaches its lesson, three a day at most, and comes back after 3, 7, 14 and 28 days. “Grammar · 5 minutes” in the Grammar tab, or at the end of a session, asks whether it may be said here, which of two patterns fits, or for a sentence of your own.</p>
      <p><b>Mistakes.</b> A sentence you get wrong in a drill goes on one list, Grammar → Mistakes, and what was corrected in class you add there or with “+ Mistake” on Today. Each comes back in the grammar minutes: put right as it was, and a week later in a new situation. Right on two days a week apart, it leaves the list.</p>
      <p><b>Your own sentences.</b> After “Say it”, and on every pattern in Grammar, “Check mine” opens Claude with your sentence and the question written out. Paste the fixed sentence when you are back, or say it was right: it is kept under its pattern, and a fix goes on your mistakes.</p>`};
  shHelpOpen('homeHow');
}
/* what is coming due over the next week, day by day (0: today and whatever is overdue): how many, and of what. A term
   word counts once, by its write card, and by its day, which turns at 04:00, not by hours from now. */
function homeDue(){
  const out=[0,1,2,3,4,5,6].map(()=>({n:0,L:{},old:0})), now=Date.now(), today=tmNum(tmToday());
  for(const cid in S.cards){
    const c=S.cards[cid], wid=cid.split(':')[0]; if(!c||c.st===undefined||c.susp||wid==='g'||cid.endsWith(':rec')&&tmHas(wid))continue;   /* g: a grammar card from before v116, which nothing asks */
    const days=c.t?tmNum(c.t.d)-today:Math.floor((c.due-now)/DAY); if(days>=7)continue;
    const o=out[Math.max(0,days)], w=byId[wid]; o.n++;
    if(c.t&&w&&tmHas(wid))o.L[w.l]=(o.L[w.l]||0)+1; else o.old++;
  }
  return out;
}

/* ---- what a tap on a number or a bar of Today answers ---- */
let HOME_STAT={};
function homeSheet(title,body){
  const m=shHost();
  m.innerHTML=`<div class="modal-card" id="homeSheet" data-peek><div class="sheet-h"><b>${title}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>${body}</div>`;
  m.style.display='flex';
}
function homeLine(t,v){return `<div class="drow"><span>${t}</span><b>${v}</b></div>`;}
function homeDayName(day){return new Date(tmMs(day)).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});}
/* one day's record: how long he studied and on what, session by session, what he wrote and learned, and the words whose
   last write was that day (a word written again since shows on its later day) */
function homeDaySheet(day){
  if(!tmIsDay(day))return;
  const T=tmGet(), today=tmToday(), r=(T.days||{})[day], rec=sdDay(day), s=sdSum(rec), all=sdCount(day), ws=[];
  for(const cid in S.cards){if(!cid.endsWith(':prod'))continue;const t=(S.cards[cid]||{}).t;if(t&&t.l===day){const w=byId[cid.slice(0,-5)];if(w)ws.push({w,g:t.g});}}
  ws.sort((a,b)=>a.g-b.g);
  let h='';
  if(s.min||s.paper)h+=homeLine('Studied',sdDur(s.min+s.paper));
  Object.keys(SD_KIND).forEach(k=>{const m=Math.round((s.t[k]||0)/60000);if(m)h+=homeLine('<span class="muted">'+SD_KIND[k]+'</span>',sdDur(m));});
  (rec.p||[]).forEach(x=>{if(!x.x)h+=homeLine('<span class="muted">On paper'+(x.l?' · '+esc(lnLabel(x.l)):'')+(x.n?' · '+esc(x.n):'')+'</span>',sdDur(x.m));});
  txPast(day).filter(e=>e.day===day).forEach(e=>{const x=txRes(e);if(x&&x.w){const o=txScore(e,x);h+=homeLine(sdEvName(e)+' in class',o.ok+' of '+o.n+' right');}});
  const wr=Math.max(s.w,(r||{}).done||0), nw=Math.max(s.nw,(r||{}).new||0);
  if(wr)h+=homeLine('Words written',wr);
  if(s.nc)h+=homeLine('New characters',s.nc);
  if(nw)h+=homeLine('New words',nw);
  if(all.log)h+=homeLine('Cards graded in all',all.n+(all.log.new?' · '+all.log.new+' new':''));
  else if(all.n>wr)h+=homeLine('Answers in all',all.n);
  if(s.sess)h+=`<div class="lab dlab">Sessions · ${s.sess}</div>`+(rec.s||[]).filter(x=>x.a||sdMsOf(x)>=60000).map(x=>homeLine('<span class="muted">'+sdClock(x.s).slice(11,16)+' to '+sdClock(x.e).slice(11,16)+' · '+esc(sdDevice(x.dv))+'</span>',sdDur(sdMsOf(x)/60000))).join('');
  if(!h)h=`<div class="small muted">${day>today?'Not here yet.':'No study is kept for this day.'}</div>`;
  if(ws.length)h+=`<div class="lab dlab">Last written this day · ${ws.length}</div><div class="dws">${ws.map(x=>`<span class="dw g${x.g}"><i>${x.g===1?'✗':x.g===2?'~':'✓'}</i><span class="zh">${dcZh(x.w.t.split('（')[0])}</span></span>`).join('')}</div>`;
  homeSheet(homeDayName(day),h);
}
/* what is due on one of the next six days: the term's writes lesson by lesson, then the older books */
function homeDueSheet(i){
  const d=homeDue()[i]; if(!d)return; const day=tmAdd(tmToday(),i);
  let h=Object.keys(d.L).map(Number).sort((a,b)=>a-b).map(l=>homeLine('Book '+bookOf(l)+' · Lesson '+lnInBook(l),d.L[l]+' to write')).join('');
  if(d.old)h+=homeLine(esc(tmOlderName()),d.old+' card'+(d.old===1?'':'s'));
  if(!d.n)h='<div class="small muted">Nothing is due this day yet.</div>';
  else h+=`<div class="small muted dnote">As things stand today: every write between now and then moves it.</div>`;
  homeSheet('Due '+homeDayName(day)+' · '+d.n,h);
}
/* a figure of Progress: what it counts, and where its detail is */
function homeStatSheet(k){
  const n=HOME_STAT, to=(js,t)=>`<div class="sacts"><button class="btn ghost" onclick="shClose();${js}">${t}</button></div>`;
  const X={
    deck:['Words in deck',`<p><b>${n.deck}</b> of the course’s ${WORDS.length} words are in your deck: the words of the lessons you have added.</p>`,to("go('lib')",'Open the Library')],
    chars:['Characters met',`<p><b>${n.chars}</b> different characters are in the words you have started.</p>`,to("go('brain')",'Open Brain')],
    trad:['Trad ≠ simp',`<p><b>${n.trad}</b> of the characters you have met are written differently in simplified Chinese.</p>`,''],
    held:['Held 2 weeks or more',`<p><b>${n.held}</b> words you still read or wrote right after two weeks or more without them. Marks made by hand are not counted.</p>`,to("brGo('progress')",'Open Brain → Progress')],
    week:['This week / last',`<p><b>${n.week}</b> cards graded since Monday; <b>${n.last}</b> in the whole of last week.</p>`,'']}[k];
  if(X)homeSheet(X[0],'<div class="helpb">'+X[1]+'</div>'+X[2]);
}

/* ---- a device that is not linked to the deck yet ---- */
/* a learner who came in through the welcome sheet and finished it is not asked again here: sync is in Settings */
function homeUnlinkedQuiet(){return !!S.settings.born&&!S.settings.welcome;}
function homeUnlinked(){return !SYNC.code&&!homeUnlinkedQuiet();}
/* an empty device is asked for its sync code before anything else; one with a deck is asked in the fold */
function homeLinkTop(){return homeUnlinked()&&localEmpty()?homeLinkHtml(true):'';}
function homeLinkCard(){return homeUnlinked()&&!localEmpty()?homeLinkHtml(false):'';}
function homeLinkHtml(first){
  if((typeof isIOS==='function')&&isIOS())return ipadPanel();
  return `<div class="card linkcard" id="linkCard"><div class="lab">☁️ Cloud sync is off on this ${esc(DEVICE.name)}</div>
    <div style="font-size:var(--fs2);margin-bottom:8px">${first
      ?'Nothing has been studied on this device yet. Type the sync code from your Mac (Settings → Cloud sync on the Mac) and tap <b>Link</b> — your whole deck comes across.'
      :'Your progress lives only on this device. Already linked another device? Type its code and tap <b>Link</b>. First device? Tap <b>Generate</b> — then link the other one from Settings → Cloud sync.'}</div>
    <div class="row" style="gap:4px;flex-wrap:wrap">
      <input id="homeCodeInp" class="search" style="margin:0;width:160px;padding:8px 8px;font-size:var(--fs1)" placeholder="the code" autocapitalize="off" autocorrect="off" spellcheck="false">
      <button class="btn sm ghost" onclick="fbSetCode(document.getElementById('homeCodeInp').value);setTimeout(()=>go('home'),50)">Link</button>
      <button class="btn ghost sm" onclick="fbPasteCode(document.getElementById('homeCodeInp'))">Paste</button>
      ${first?'':`<button class="btn ghost sm" onclick="fbNewCode();setOpen('syncCard')">Generate</button>`}
    </div></div>`;
}

/* ---- the heatmap, and the study-day streak the room's summary carries ---- */
function streakCount(){let n=0;const d=new Date();if(!S.log[dkey(d)])d.setDate(d.getDate()-1);while(S.log[dkey(d)]&&(S.log[dkey(d)].rev+S.log[dkey(d)].new)>0){n++;d.setDate(d.getDate()-1);}return n;}
function heatmapHtml(){
  const weeks=16, from=sdFrom(), today=new Date(tmToday()+'T00:00');
  const start=new Date(today); start.setDate(start.getDate()-(weeks*7-1)-today.getDay());
  let cells='', total=0, days=0;
  const d=new Date(start);
  while(d<=today){
    const k=dkey(d), n=sdCount(k,from).n, on=n>0||sdStudied(k);   /* as the sheet it opens; a day of paper alone is a day of study */
    if(on){total+=n;days++;}
    const lv=!on?0:n<15?1:n<40?2:n<90?3:4;
    cells+=`<i class="hm${lv}" title="${k} · ${n||!on?n+' answer'+(n===1?'':'s'):'studied'}" onclick="homeDaySheet('${k}')"></i>`;
    d.setDate(d.getDate()+1);
  }
  return `<div class="heat"><div class="row spread" style="margin-bottom:8px"><div class="lab" style="margin:0">Last ${weeks} weeks</div><div class="small muted">${days} study days · ${total} answers</div></div>
    <div class="hmgrid">${cells}</div></div>`;
}
function nextDueText(){
  const now=Date.now(); let next=Infinity;
  for(const cid in S.cards){const c=S.cards[cid];if(!c||c.st===undefined||c.susp||c.t||modeOf(cid)!=='rec'||tmHas(cid.split(':')[0]))continue;if(c.due>now&&c.due<next)next=c.due;}
  if(!isFinite(next))return '';
  const d=new Date(next), today=dkey(new Date())===dkey(d);
  const tm=new Date(new Date().getTime()+86400000);
  const m=Math.round((next-now)/60000);
  if(m<60)return 'next card in '+m+' min';
  if(today)return 'next cards at '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  if(dkey(tm)===dkey(d))return 'next cards tomorrow';
  return 'next cards '+dkey(d).slice(5).replace('-','/');
}

/* ---- this week and last, in graded cards ---- */
function weekCards(offset){const d=new Date();d.setHours(0,0,0,0);const dow=(d.getDay()+6)%7;const start=new Date(d);start.setDate(d.getDate()-dow-7*offset);let n=0;for(let i=0;i<7;i++){const k=dkey(new Date(start.getTime()+i*DAY));const l=S.log[k];if(l)n+=(l.rev||0)+(l.new||0);}return n;}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
