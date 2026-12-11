/* Today. Top to bottom, and nothing else above the fold: what is coming (the next three dated things, with how many
   of their words are ready), today's set (the ring and the one filled button), yesterday when it was left
   unfinished, the last fourteen days, and the term lesson by lesson. Everything else (tonight's paper, the older
   books, statistics, the heatmap) is behind one fold at the bottom. The numbers come from the term (js/term.js). */

/* ---- PAPER PRACTICE ---- */
/* Tonight's paper: the day a word is learned it is written out in full (×writeTarget), the next day ×5, the third
   day once; a word missed today ×10. A word written cold, or marked ✓ or ★, is already owned and never appears. */
function paperList(){
  const d=new Date();d.setHours(0,0,0,0);const t0=d.getTime(), today=tmToday(), T=S.settings.writeTarget||20;
  const seen=new Set(),out=[];
  for(const cid in S.cards){
    if(!cid.endsWith(':prod'))continue;
    const c=S.cards[cid]; if(!c||c.st===undefined)continue;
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
  const T=tmGet(), M=tmM(), today=tmToday(), p=tmNow();
  host.innerHTML=homeHello()+homeLinkTop()+'<div class="home-top">'+homeComing(T,M,today)+homeSet(T,M,today,p)+'</div>'+homeYesterday(T,today,p)+homeStrip(T,today)+homeTerm(T,M,today)+homeFold();
  const f=host.querySelector('details.fold');
  if(f)f.addEventListener('toggle',()=>{try{store.setItem('zika_home_more',f.open?'1':'0');}catch(e){}});
  badge(); countUp(host); ringArm(host);
}
/* the greeting, the date, and where class is */
function homeHello(){
  const ln=shLesson(), date=new Date(tmMs(tmToday())).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
  return `<div class="hello"><div><h1>${shGreeting()}</h1><div class="sub">${date}</div></div>
    <div class="hello-r"><button class="coursechip" onclick="shCourse()" title="change your book and lesson">Book ${bookOf(ln)} · Lesson ${lnInBook(ln)}<i>${esc(LESSON_TITLES[ln]||'')}</i>${SVG(ICON.down)}</button>${notionLink(ln)}</div></div>`;
}
/* 1. what is coming: the next three dated things */
function homeComing(T,M,today){
  /* the TOCFL dates join from 30 days out (js/levels.js) */
  const ev=tmEvents(T,M,today).concat(lvEvents(today)).sort((a,b)=>a.day<b.day?-1:a.day>b.day?1:0).slice(0,3);
  if(!ev.length)return `<div class="card coming"><div class="lab">Coming up</div><div class="small muted">No dates ahead in the term schedule. Put in your 聽寫 and test dates in <span class="link" onclick="go('set');setTimeout(()=>{const c=document.getElementById('termCard');if(c)c.scrollIntoView({block:'start'});},40)">Settings → Term schedule</span> and each set opens by itself, three days before.</div></div>`;
  const mon=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], wds=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const rows=ev.map(e=>{
    const d=new Date(tmNum(e.day)*86400000), n=tmNum(e.day)-tmNum(today), when=tmWhen(e.day,today), cap=when.charAt(0).toUpperCase()+when.slice(1);
    const date=`<div class="ev-d${n<=1?' soon':''}"><b>${n===0?'Today':n===1?'Tmrw':wds[d.getUTCDay()]}</b><span>${d.getUTCDate()} ${mon[d.getUTCMonth()]}</span></div>`;
    if(e.kind==='tocfl')return `<button class="ev go" onclick="brainView='tocfl';go('brain')" title="Brain → TOCFL">${date}<div class="ev-b"><b>${e.name}</b><div class="small muted">${cap} · ${e.sub}</div></div><span class="ev-r">TOCFL ›</span></button>`;
    if(e.kind==='wb')return `<div class="ev wb">${date}<div class="ev-b">Workbook · Book ${bookOf(e.l)} Lesson ${lnInBook(e.l)} · due ${when}</div></div>`;
    const name=e.kind==='d1'?'聽寫 1':e.kind==='d2'?'聽寫 2':e.kind==='test'?'Lesson test':'Final exam', L=e.l?' · Book '+bookOf(e.l)+' Lesson '+lnInBook(e.l):'';
    if(!e.ids.length)return `<div class="ev">${date}<div class="ev-b"><b>${name}${L}</b><div class="small muted">${cap} · its words are not in the app yet</div></div></div>`;
    const ready=tmReady(S.cards,e.ids), go=e.kind==='final'?`rhRun(tmM().lessons.reduce((a,Lm)=>a.concat(Lm.sets[0].ids,Lm.sets[1].ids),[]),'Final exam')`:`rhStartEvent('${e.day}','${e.kind}',${e.l})`;
    /* a row opens the 聽寫 rehearsal for its set; a lesson test from three days out, the mock test (js/rehearse.js) */
    const mock=e.kind==='test'&&rhMockOn(e.day,today,e.l);
    return `<button class="ev go" onclick="${go}" title="${mock?'a mock test: the lesson’s weakest words, then its patterns':'聽寫 rehearsal for this set'}">${date}<div class="ev-b"><b>${name}${L}</b><div class="small muted">${cap} · ${e.ids.length} words · ${ready} ready</div>
      <div class="sbar"><i style="width:${Math.round(100*ready/e.ids.length)}%"></i></div></div><span class="ev-r">${mock?'Mock test':'聽寫'} ›</span></button>`;
  }).join('');
  return `<div class="card coming"><div class="lab">Coming up</div>${rows}</div>`;
}
/* 2. today's set: the ring, the one line, the one filled button */
function homeSet(T,M,today,p){
  /* a word missed today and still owed is not done yet: it counts among what is left, once */
  const left=p.left+p.again.length, total=p.total, done=p.done-p.again.length, fin=total>0&&left===0;
  const newLeft=p.fresh.length+p.pend.length, next=tmNextSet(T,M,S.cards,today);
  const tom=fin||!total?tmTomorrow():null;
  let line, sub='';
  if(fin){line='Done for today';sub=tom.total?`Tomorrow: ${tom.total} to write${tom.newTotal?' · '+tom.newTotal+' new':''} · ${tmAbout(tom.total,tom.newTotal)}`:'Nothing is due tomorrow';}
  else if(!total){line='Nothing to write today';sub=tom.total?`Tomorrow: ${tom.total} to write${tom.newTotal?' · '+tom.newTotal+' new':''}`:(next?'Open the next set to start':'Every word in the app is on its way');}
  else{line=`${left} to write${newLeft?' · '+newLeft+' new':''} · ${tmAbout(left,p.fresh.length)}`;sub=done?`${done} of ${total} done`:'';}
  const rolled=p.rolled?`<div class="small muted" style="margin-top:4px">${p.rolled} more moved to tomorrow: today stops at ${p.cap}. Nothing is lost.</div>`:'';
  const sw=p.sweep, swLine=sw?`<div class="small muted swline" style="margin-top:4px"><b>Review sweep</b> · ${esc(homeSwName(sw))} · ${tmWhen(sw.from,'1970-01-01')} to ${tmWhen(sw.to,'1970-01-01')}: ${sw.done} of ${sw.n} written since it began${sw.extra?` · ${sw.extra} of today’s are for it`:''}.${sw.cap?` Today goes to ${sw.cap} instead of ${p.cap} for it.`:''}</div>`:'';
  const open=next?`<span class="link small" onclick="tmOpenNext()">Open the next set now · ${esc(lnLabel(next.l))} ${tmSetName(next.k)}</span>`:`<span class="small muted">Every set in the app is open</span>`;
  return `<div class="card hero today">
    <div class="hero-ring">${ringSvg(total?done/total:0,92,8,fin?'full':'')}
      <div class="hero-n"><b data-count="${done}">0</b><span>${fin?'done':'of '+total}</span></div></div>
    <div class="hero-body">
      <div class="lab" style="margin-bottom:4px">Today’s set</div>
      <div class="hero-line">${line}</div>
      ${sub?`<div class="small muted" style="margin-top:4px">${sub}</div>`:''}${rolled}${swLine}
      ${left?`<div style="margin-top:12px"><button class="btn big" onclick="go('rev')">${done?'Keep going':'Start'}</button></div>`:''}
      <div style="margin-top:${left?10:12}px">${open}</div>
      ${fin&&snTodayIds().length?`<div style="margin-top:8px"><button class="btn sm ghost" onclick="snFromToday()">10 sentences · today’s words</button></div>`:''}
    </div></div>`;
}
/* the lessons a sweep covers, book by book: "Book 3 Lessons 1–10", or "every lesson" for the final's */
function homeSwName(sw){
  if(sw.final)return 'every lesson, before the final';
  const a=bookOf(sw.lo), b=bookOf(sw.hi);
  return a===b?`Book ${a} Lessons ${lnInBook(sw.lo)}–${lnInBook(sw.hi)}`:`Book ${a} Lesson ${lnInBook(sw.lo)} to Book ${b} Lesson ${lnInBook(sw.hi)}`;
}
/* 3. yesterday, when it was left unfinished; or how long it has been */
function homeYesterday(T,today,p){
  const y=T.days[tmAdd(today,-1)];
  if(y&&!y.fin&&y.due>y.done)return `<div class="yline">Yesterday ${y.done} of ${y.due}. The ${y.due-y.done} left ${y.due-y.done===1?'comes':'come'} back in today’s set.</div>`;
  if(y||!p.total)return '';
  const last=Object.keys(T.days).sort().pop();
  if(last&&last<tmAdd(today,-1))return `<div class="yline">Nothing written since ${tmWhen(last,today)}. What was due has come back once, as one day’s work.</div>`;
  return '';
}
/* 4. the last fourteen days: finished, part done, missed */
function homeStrip(T,today){
  const cells=tmStrip(T,today,14), streak=tmStreak(T,today), names={fin:'finished',part:'part done',miss:'missed',none:''};
  return `<div class="card strip"><div class="row spread"><div class="lab" style="margin:0">Last 14 days</div><div class="small muted">${streak?streak+'-day streak':'a day counts when its set is finished'}</div></div>
    <div class="days">${cells.map(c=>{const r=c.rec;return `<i class="d-${c.k}${c.day===today?' now':''}" title="${c.day.slice(5).replace('-','/')}${r?' · '+r.done+' of '+r.due:''}${names[c.k]?' · '+names[c.k]:''}"></i>`;}).join('')}</div></div>`;
}
/* 5. the term: one bar a lesson */
function homeTerm(T,M,today){
  if(!M.lessons.length)return '';
  const live=shLesson(), sw=tmSweepOn(T,today);
  const bars=M.lessons.map(Lm=>{
    const b=tmBar(S.cards,Lm,sw), n=lnInBook(Lm.l), name='Book '+bookOf(Lm.l)+' Lesson '+n, pct=x=>b.n?(100*x/b.n).toFixed(1):0, started=b.n-b.none;
    const tip=(b.n?`${name}: ${b.far} beyond the first three writes · ${b.early} in them · ${b.miss} last written wrong · ${b.none} not started`:`${name}: not in the app yet`)+(b.sw>=0&&started?` · ${b.sw} of ${started} written since the sweep began`:'');
    /* in a sweep, a tick on the bar: how far up its started words the sweep has reached */
    const mark=b.sw>=0&&started?`<i class="swm${b.sw>=started?' full':''}" style="bottom:${(100*b.sw/b.n).toFixed(1)}%"></i>`:'';
    return `<button class="tbar${b.n?'':' empty'}${Lm.l===live?' live':''}" title="${tip}" aria-label="${tip}" ${Lm.l<=MAX_LN?`onclick="shOpenLesson(${Lm.l})"`:'disabled'}>
      <span class="tb"><i class="far" style="height:${pct(b.far)}%"></i><i class="early" style="height:${pct(b.early)}%"></i><i class="miss" style="height:${pct(b.miss)}%"></i>${mark}</span><span class="tn">${n}</span></button>`;
  }).join('');
  return `<div class="card term"><div class="row spread"><div class="lab" style="margin:0">${esc(T.name||'The term · Book '+bookOf(M.lessons[0].l))}</div><div class="small muted">${T.end?'to '+tmWhen(T.end,today):''}</div></div>
    <div class="tbars" style="grid-template-columns:repeat(${M.lessons.length},1fr)">${bars}</div>
    <div class="tlegend"><span><i class="far"></i>past the first three writes</span><span><i class="early"></i>first three</span><span><i class="miss"></i>last write missed</span><span><i class="none"></i>not started</span>${sw?`<span><i class="swk"></i>written since the sweep began (${tmWhen(sw.from,'1970-01-01')})</span>`:''}</div></div>`;
}
/* the fold: tonight's paper, the older books, My words, statistics, the heatmap */
function homeFold(){
  let open=false; try{open=store.getItem('zika_home_more')==='1';}catch(e){}
  return `<details class="fold"${open?' open':''}><summary>Paper, older books and progress${SVG(ICON.down)}</summary>
    ${homePaper()}${homeOlder()}${homeLinkCard()}${homeStats()}</details>`;
}
function homePaper(){
  const pl=paperList(); if(!pl.length)return '';
  return `<div class="card"><div class="row spread"><div class="lab" style="margin-bottom:0">Tonight's paper list · day 1 ×${S.settings.writeTarget} · day 2 ×5 · day 3 ×1</div>
    <button class="btn sm ghost" onclick="printPaperSheet()">Print 田字格 sheet</button></div>
    <div class="paper-chips" style="margin-top:12px">${pl.map(it=>`<div class="pchip"><span class="tag2">${it.tag} ×${it.reps}</span><span class="c zh">${esc(it.w.t.split('（')[0])}</span><span class="p">${esc(it.w.p)}</span></div>`).join('')}</div>
    <div class="small muted" style="margin-top:8px">Words learned today get the full ×${S.settings.writeTarget}; yesterday's come back for a few; the third day once. A word missed today is ×10. ✓ and ★ words never appear here.</div>
    </div>`;
}
/* what is outside today's set: Catch-up (the older books, served only there), the crash course while it has words
   to sort, and My words */
function homeOlder(){
  let n=0; try{n=catchCount();}catch(e){}
  const q=myQueue(), mine=myIds().length, ready=q.learn.length+q.rev.length+q.fresh.length;
  let crash='';
  try{if(!(S.settings.born&&!(S.mtest&&S.mtest.started))){const X=mtGet(),m=mtStats();
    if(m.n&&m.todo)crash=`<div class="orow"><div><b>寫字測驗 · Crash course</b><div class="small muted">${esc(lnLabel(X.lo))} → ${esc(lnLabel(X.hi))} · ${m.done} of ${m.n} sorted</div></div><button class="btn sm ghost" onclick="mtResume()">${m.done?'Continue':'Start'}</button></div>`;}}catch(e){}
  return `<div class="card older"><div class="lab">Outside today’s set</div>
    <div class="orow"><div><b>Catch-up · ${esc(tmOlderName())}</b><div class="small muted">${n?n+' ready today':'nothing ready today'} · at most ${oldCap()} cards a day, never part of today’s set</div></div><button class="btn sm ghost" onclick="go('catch')">Open</button></div>
    ${crash}
    <div class="orow"><div><b>My words</b><div class="small muted">${mine?mine+' word'+(mine===1?'':'s')+' outside class · '+ready+' ready':'words you meet outside class'}</div></div><button class="btn sm ghost" onclick="go('my')">${mine?'Open':'Add words'}</button></div>
  </div>`;
}
function homeStats(){
  const trackedWords=WORDS.filter(w=>tracked(w.id));
  const mature=Object.values(S.cards).filter(c=>c.st==='rev'&&c.S>=21).length;
  const charSet=new Set(), tradDiff=new Set();
  trackedWords.forEach(w=>{ if(MODES.some(m=>(S.cards[cardId(w.id,m)]||{}).st!==undefined)){ const tr=[...w.t], si=w.s?[...w.s]:null; tr.forEach((ch,i)=>{ if(/\p{Script=Han}/u.test(ch)){charSet.add(ch); if(si&&(si.length!==tr.length||si[i]!==ch))tradDiff.add(ch);} }); } });
  /* writes and reviews coming due over the next week: a term word counts once, by its write card */
  const fc=[0,0,0,0,0,0,0], now=Date.now();
  for(const cid in S.cards){const c=S.cards[cid];if(!c||c.st===undefined||c.susp)continue;if(cid.endsWith(':rec')&&tmHas(cid.split(':')[0]))continue;const days=c.t?tmNum(c.t.d)-tmNum(tmToday()):Math.floor((c.due-now)/DAY);if(days<0)fc[0]++;else if(days<7)fc[days]++;}   /* a term write is due by its day, which turns at 04:00, not by hours from now */
  const fmax=Math.max(1,...fc), names=['today','+1','+2','+3','+4','+5','+6'], a=weekCards(0), b=weekCards(1);
  return `<div class="card">
    <div class="lab">Progress</div>
    <div class="stats">
      <div class="stat"><div class="n">${trackedWords.length}<span class="d">/${WORDS.length}</span></div><div class="l">words in deck</div></div>
      <div class="stat"><div class="n">${charSet.size}</div><div class="l">characters met</div></div>
      <div class="stat"><div class="n">${tradDiff.size}</div><div class="l">trad ≠ simp</div></div>
      <div class="stat"><div class="n">${mature}</div><div class="l">solid cards</div></div>
      <div class="stat wk"><div class="n">${a}<span class="d"> / ${b}</span></div><div class="l">this week / last</div></div>
    </div>
    <div class="fc">${fc.map((v,i)=>`<div class="bar ${i===0?'t':''}"><i style="height:${Math.round(v/fmax*44)+2}px"></i><span>${names[i]}</span><b>${v}</b></div>`).join('')}</div>
    <div class="small muted" style="margin-top:4px;text-align:center">cards coming due over the next week</div>
    ${heatmapHtml()}
    <details class="guide"><summary>How this app works ›</summary><div class="gd">
      <p><b>The term.</b> Your class schedule is in Settings → Term schedule: for each lesson a 聽寫 date for each of its two word sets, a workbook date and a lesson test. A set opens three days before its 聽寫: half its words are new the first day, the other half the second, and on the eve every word of the set is written once. The day before a lesson test, every word of the lesson is written once unless you wrote it right in the last two days.</p>
      <p><b>The ladder.</b> A term word has one card that counts: hear it and see its pinyin, write it on paper, check. The English is one tap away; after looking, ~ Shaky is the best you can give it. ✓ Wrote it moves it up a rung, ~ Shaky keeps the rung and brings it back tomorrow, ✗ Missed sends it to the first rung and asks again at the end of the sitting. The rungs are the days to wait: 1, 1, 1, 3, 7, 14, 28. A new word you can already write goes straight to the three-day rung.</p>
      <p><b>Every write counts once.</b> Write a word anywhere — the 聽寫 rehearsal, the 聽寫 drill, sentence dictation — and it is the same as writing it in today’s set: the first write of the day moves it and takes it out of the set, so drilling makes today’s count go down. 認字 and the tones never move it.</p>
      <p><b>It never piles up.</b> Miss some days and what was due comes back once, as one day’s work. A day stops at the ceiling (Settings → Card strategy); what does not fit moves to tomorrow with nothing lost, the words with a 聽寫 or a test tomorrow always first.</p>
      <p><b>Paper.</b> New characters follow a taper on real paper: the day you learn them ×${S.settings.writeTarget||20}, the next day ×5, the third day once. “Tonight's paper list” collects which characters are at which day and prints a 田字格 sheet with the right number of boxes.</p>
      <p><b>The older books.</b> Words from before this term, and the grammar cards, stay on the old timing (FSRS), at most ${oldCap()} a day, the most-forgotten first. They are never part of today’s set: they are in Catch-up, and offered when the set is done. The crash course’s words you could not write join the writing ladder there, ${S.settings.crashIntake??5} a day.</p>
      <p><b>Grammar.</b> The Grammar tab holds the patterns for every lesson, each drilled five ways: fill-in-the-blank, multiple choice, build-the-sentence, finish-the-sentence, and create-your-own.</p>
    </div></details>
  </div>`;
}

/* ---- a device that is not linked to the deck yet ---- */
/* a learner who came in through the welcome sheet and finished it is not asked again here: sync is in Settings */
function homeUnlinkedQuiet(){return !!S.settings.born&&!S.settings.welcome;}
function homeUnlinked(){return !!fbConfig()&&!SYNC.code&&!homeUnlinkedQuiet();}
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
      <input id="homeCodeInp" class="search" style="margin:0;width:160px;padding:8px 8px;font-size:var(--fs1)" placeholder="zika-xxxxxx" autocapitalize="off" autocorrect="off" spellcheck="false">
      <button class="btn sm ghost" onclick="fbSetCode(document.getElementById('homeCodeInp').value);setTimeout(()=>go('home'),50)">Link</button>
      <button class="btn ghost sm" onclick="fbPasteCode('homeCodeInp')">Paste</button>
      ${first?'':`<button class="btn ghost sm" onclick="fbNewCode();go('set');setTimeout(()=>{const c=document.getElementById('syncCard');if(c)c.scrollIntoView({behavior:'smooth',block:'start'});},60)">Generate</button>`}
    </div></div>`;
}

/* ---- the heatmap, and the study-day streak the room's summary carries ---- */
function streakCount(){let n=0;const d=new Date();if(!S.log[dkey(d)])d.setDate(d.getDate()-1);while(S.log[dkey(d)]&&(S.log[dkey(d)].rev+S.log[dkey(d)].new)>0){n++;d.setDate(d.getDate()-1);}return n;}
function heatmapHtml(){
  const weeks=16, today=new Date(); today.setHours(0,0,0,0);
  const start=new Date(today); start.setDate(start.getDate()-(weeks*7-1)-today.getDay());
  let cells='', total=0, days=0, best=0;
  const d=new Date(start);
  while(d<=today){
    const k=dkey(d), l=S.log[k], n=l?(l.rev||0)+(l.new||0):0;
    if(n){total+=n;days++;best=Math.max(best,n);}
    const lv=n===0?0:n<15?1:n<40?2:n<90?3:4;
    cells+=`<i class="hm${lv}" title="${k} · ${n} card${n===1?'':'s'}"></i>`;
    d.setDate(d.getDate()+1);
  }
  return `<div class="heat"><div class="row spread" style="margin-bottom:8px"><div class="lab" style="margin:0">Last ${weeks} weeks</div><div class="small muted">${days} study days · ${total} cards</div></div>
    <div class="hmgrid">${cells}</div></div>`;
}
function nextDueText(){
  const now=Date.now(); let next=Infinity;
  for(const cid in S.cards){const c=S.cards[cid];if(!c||c.st===undefined||c.susp||!S.settings.modes[modeOf(cid)])continue;if(c.due>now&&c.due<next)next=c.due;}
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
