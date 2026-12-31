/* The Brain, four views since v77: Progress (what has held, lesson by lesson; the Core 1000 and TOCFL bars; his study;
   the characters ring by ring, and behind a tap the wall of tiles and the word types), Time-lapse, TOCFL (drawn by
   js/levels.js) and Families (sound families, and the shelf of the words held for two weeks or more). How well a word is
   known is said by js/know.js and by nothing here. Every bar, ring, count and day opens what stands behind it. */

/* ============ TIME-LAPSE SNAPSHOTS ============ */
/* A day of the record is a digit a word. Until v92 it was the stage the scheduler gave it; since v93 it is how long its
   WRITING has held: 0 not started, 1 just learned (or only read), 2 three days or a week, 3 two weeks, 4 a month, 5 only
   marked by hand. The days recorded before keep their digits, and the film says from which day the new ones are. */
function tlDigit(id){
  const w=knGet(id,'w'), r=knGet(id,'r'), l=knLv(w);
  return w&&!w.h?l>=5?4:l>=4?3:l>=2?2:1:r&&!r.h?1:w||r?5:0;
}
function stageString(){return WORDS.map(w=>tlDigit(w.id)).join('');}
/* S.hist is two lists side by side, the days (d) and each day's stages (s), oldest first, 180 days at most.
   Today's entry is found by its date. It is not always the last: with two devices a later day can already be
   there (a clock ahead, a deck taken from a device in another time zone), and writing to "the last one" would then
   put today's stages under that day's name, or add today a second time. A day that is not there yet goes in at
   its place by date.
   `quiet` is for the entry start-up adds by itself: it is stored on this device without the cloud push, so that
   merely opening the app never makes a device look as if it held unsent work */
function takeSnapshot(quiet){
  const write=quiet?saveLocal:save;
  try{
    if(!S.hist)S.hist={d:[],s:[]};
    const H=S.hist, today=dkey(new Date()), s=stageString(), i=H.d.lastIndexOf(today);
    /* since v75 a count a day beside the stages: [met, can read, can write, and since v93 marked by hand], by date, so that a day's place in the
       lists never matters; kept as long as the stages are */
    if(!H.c)H.c={};
    const c=tlCounts(), had=H.c[today], cc=!had||had.join()!==c.join();
    if(cc){H.c[today]=c;const keep=dkey(new Date(Date.now()-200*DAY));for(const k in H.c)if(k<keep)delete H.c[k];}
    if(i>=0){if(H.s[i]!==s||cc){H.s[i]=s;write();}return;}
    let at=H.d.length; while(at>0&&H.d[at-1]>today)at--;
    if(at===0&&H.d.length>=180)return;            /* older than everything kept: it would be the one dropped */
    H.d.splice(at,0,today);H.s.splice(at,0,s);
    if(H.d.length>180){H.d.shift();H.s.shift();}
    write();
  }catch(e){}
}

/* ---- BRAIN ---- */
/* Since v77 the Brain is four views under a row of four buttons: Progress, Time-lapse, TOCFL, Families. brainView is
   the view asked for (Today's TOCFL row sets it before it opens the tab); with none asked for, the tab opens on the one
   this device showed last (shUi('brainView')), and on a device that remembers none, on Progress. 'chars' and 'words',
   the two walls that were views until v76, are Progress now: the wall is a sheet there (brWall), and brainWall says
   which of the two it shows. */
let brainView='', brainGroup='level', brainScope=1, brainWall='chars';
function studyWords(){
  const ws=WORDS.filter(w=>!isName(w)||S.settings.includeNames);
  return (brainCat&&brNarrow)?ws.filter(w=>wordCat(w)===brainCat):ws;   /* in the Brain's wall, a chosen word type narrows everything */
}
function posGroup(w){
  if(isName(w))return 'Names';
  const p=w.pos;
  if(!p)return 'Proper nouns';
  if(/^Vs/.test(p))return 'Adjectives 形';
  if(/^V/.test(p))return 'Verbs 動';
  if(p==='N')return 'Nouns 名';
  if(p==='Adv')return 'Adverbs 副';
  if(p==='M')return 'Measure words 量';
  if(p==='Ptc')return 'Particles 助';
  if(p==='Det')return 'Determiners';
  if(p==='Prep')return 'Prepositions';
  if(p==='Conj')return 'Conjunctions';
  if(p==='Ph')return 'Phrases 語';
  return 'Other';
}
const BRAIN_VIEWS=[['progress','Progress'],['time','Time-lapse'],['tocfl','TOCFL'],['fam','Families']];
/* which view to draw, and the note of it this device keeps */
function brViewNow(){
  const ok=v=>BRAIN_VIEWS.some(x=>x[0]===v);
  if(brainView==='chars'||brainView==='words'){brainWall=brainView;brainView='progress';}
  if(!ok(brainView)){const was=shUi('brainView');brainView=ok(was)?was:'progress';}
  if(shUi('brainView')!==brainView)shUi('brainView',brainView);
  return brainView;
}
function brGo(v){brainView=v;if(view==='brain')renderBrain();else go('brain');}
function renderBrain(){
  const el=document.getElementById('vBrain'), v=brViewNow();
  takeSnapshot();
  const bar='<div class="seg wide br-views" role="tablist" aria-label="Brain views">'+BRAIN_VIEWS.map(x=>`<button role="tab" aria-selected="${v===x[0]}" class="${v===x[0]?'on':''}" onclick="brGo('${x[0]}')">${x[1]}</button>`).join('')+'</div>';
  if(v==='tocfl'){lvBrain(el,bar);return;}   /* the TOCFL map is drawn by js/levels.js */
  el.innerHTML=bar+(v==='time'?tlCard():v==='fam'?knWaySeg('renderBrain()')+phoneticPanel()+brShelfCard():brProgress());
  ringArm(el); countUp(el);
  if(v==='time')tlMount();   /* the grid is a canvas drawn for its width: only while its view is on the page */
}

/* ============ v77: WHAT A BAR, A RING OR A COUNT OPENS ============ */
/* One sheet for all of them: a title, the parts of the bar as a row of choices, each with its count, the words of the
   chosen part as rows (the word, its reading and meaning; a tap opens its dictionary entry, press and hold its quick
   entry), and under them where the bar leads. brList({t, sub, on, parts:[{k,l,rows}], acts}); a row is
   {zh, p, m, t, mark, on, tag}. Long parts show their first 120 rows and a button for the rest. */
let BRL=null;
const BR_LIM=120;
const brCap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function brWordRow(w,tag){return {zh:w.t,p:w.p,m:w.m,on:`dcOpenWord('${w.id}')`,tag};}
function brRowH(r){
  return shRow({on:r.on,mark:r.mark,cls:'br-w',t:(r.zh?`<span class="zh">${esc(r.zh)}</span>`:'')+(r.p?`<i>${tonePinyin(esc(r.p))}</i>`:'')+(r.t||''),d:esc(r.m||''),r:r.tag?esc(r.tag):''});
}
function brList(o){
  BRL=o; o.all=false;
  if(!o.parts.some(p=>p.k===o.on&&p.rows.length))o.on=(o.parts.find(p=>p.rows.length)||o.parts[0]||{}).k;
  brListPaint(true);
}
function brListPart(k){BRL.on=k;BRL.all=false;brListPaint();const c=document.querySelector('#shSheet .br-sheet');if(c)c.scrollTop=0;}
function brListPaint(open){
  const o=BRL, m=shHost(), part=o.parts.find(p=>p.k===o.on)||{rows:[]}, rows=o.all?part.rows:part.rows.slice(0,BR_LIM);
  const html=`<div class="sheet-h"><b>${o.t}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    ${o.sub?`<div class="small muted br-sub">${o.sub}</div>`:''}
    <div class="fopts br-parts">${o.parts.map(p=>`<button class="${p.k===o.on?'on':''}" aria-pressed="${p.k===o.on}"${p.rows.length?'':' disabled'} onclick="brListPart('${p.k}')">${esc(p.l)} · ${p.rows.length}</button>`).join('')}</div>
    <div class="br-list" data-peek>${rows.map(brRowH).join('')||'<div class="small muted">None.</div>'}</div>
    ${part.rows.length>rows.length?`<button class="btn sm ghost br-more" onclick="BRL.all=true;brListPaint()">Show all ${part.rows.length}</button>`:''}
    ${o.acts?`<div class="sacts">${o.acts}</div>`:''}`;
  const c=m.firstElementChild;
  if(!open&&c&&c.classList.contains('br-sheet'))c.innerHTML=html; else m.innerHTML=`<div class="modal-card br-sheet">${html}</div>`;
  m.style.display='flex';
}

/* ============ PROGRESS ============ */
/* First what has held (v93): the words proved for two weeks or more, reading and writing apart, a row a lesson of the
   term, and the week in a line. Then two bars, the Core 1000 and the TOCFL level he is working through, each split can
   write, can read, met, you said so, not yet (the TOCFL map's states, js/levels.js). A part of a bar opens its words; the
   name opens the bar's first part. Then his study over thirty days (js/study.js), its details behind one tap, the characters he knows, ring by ring, and the rows that open the wall and the
   word types. */
const BR_SEG=[['w','can write'],['r','can read'],['m','met'],['s','you said so'],['g','not yet']];
/* ---- what has held ---- */
/* the week whose line is shown: this one so far, and until Monday noon the one that has just ended */
function brWeek(){
  const today=tmToday(), mon=knMonday(today);
  return today===mon&&new Date().getHours()<12?{from:tmAdd(mon,-7),to:tmAdd(mon,-1),t:'Last week'}:{from:mon,to:today,t:'This week'};
}
const brWeekH=()=>{const w=brWeek(), t=knWeekLine(w.from,w.to);return t?`<b>${w.t}</b> ${t}`:'';};
/* the words asked one way: every word of the course (a name only while names are on, a word with nothing to write only for
   reading), and his own */
function brAsked(way){
  return WORDS.filter(w=>(!isName(w)||S.settings.includeNames)&&!(way==='w'&&tmNoHan(w))).map(w=>w.id).concat(myIds());
}
/* the ones proved for two weeks or more, and how many of them have faded since */
function brHeld(way){
  const d=tmToday(), ids=brAsked(way).filter(id=>{const k=knGet(id,way);return !!k&&!k.x&&knLv(k)>=KN_HELD;});
  return {ids,old:ids.filter(id=>knNow(knGet(id,way),d)!=='fresh').length};
}
/* the lessons that get a row: the term's, up to the one he is in; outside a term, the book he is in up to there */
function brLessons(){
  const cur=shLesson(), T=Object.keys(tmGet().lessons||{}).map(Number).filter(l=>l<=cur), [lo]=bookRange(bookOf(cur)), out=[];
  if(T.length)return T.sort((a,b)=>a-b);
  for(let l=lo;l<=cur;l++)out.push(l); return out;
}
let brOlder=false;   /* the earlier lessons of the card, unfolded */
const brLessonIds=(l,way)=>(LESSON_WORDS[l]||[]).filter(w=>(!isName(w)||S.settings.includeNames)&&!(way==='w'&&tmNoHan(w))).map(w=>w.id);
/* while nothing has been proved for two weeks: how far the longest have come */
function brSoFar(way){
  const n=[0,0,0,0]; brAsked(way).forEach(id=>{const k=knGet(id,way);if(k&&!k.x)n[knLv(k)]++;});
  const l=n[3]?3:n[2]?2:0; return `<small>${l?n[l]+' at '+KN_LV[l]:'none proved yet'}</small>`;
}
function brHeldCard(){
  const a=shAbout('brainHeld','What has held',`<p>A word’s level is the longest gap after which you still got it right with no help: just learned, 3 days, 1 week, 2 weeks, 1 month. Reading (you see or hear it and know its sound and meaning) and writing are kept apart.</p>
    <p>The two numbers are the words proved for two weeks or more. They only grow by proof. A word fades by itself once it has been left for longer than the gap it has proved; it keeps its colour, fainter. A miss starts the level again and keeps the best it had.</p>
    <p>A mark you made by hand proves nothing: it is “you said so”, in a colour of its own, until the word is answered. A ★ in the crash course was one real write, so it counts as one.</p>
    <p>A row is a lesson, its words cut by level. Tap it for them, the weakest first.</p>`), d=tmToday(), H={r:brHeld('r'),w:brHeld('w')};
  const big=way=>`<button type="button" class="br-big" onclick="brShelfOpen('','${way}')"><b>${H[way].ids.length}</b><span>${KN_WAY[way]}${H[way].ids.length?H[way].old?`<small>${H[way].old} of them faded</small>`:'':brSoFar(way)}</span></button>`;
  const row=l=>{const bar=way=>{const o=knCount(brLessonIds(l,way).map(id=>knGet(id,way)),d);return `<span class="br-lb"><i>${way==='r'?'R':'W'}</i>${knBar(o)}</span>`;}, n=lnInBook(l);
    return `<button type="button" class="br-lrow" onclick="brLessonOpen(${l})" aria-label="${esc(lnLabel(l))}: its words, the weakest first"><b>L${n}</b><span class="br-lbs">${bar('r')}${bar('w')}</span><span class="rw-r">›</span></button>`;};
  const ls=brLessons(), old=ls.length>5?ls.slice(0,-4):[];   /* more than five rows and the page can be over two screens on the phone: the last four, the earlier ones under a line */
  return `<div class="card br-held"><div class="lab">Held two weeks or more${a.q}</div>${a.note}
    <div class="br-bigs">${big('r')}${big('w')}</div>
    ${ls.length?`<div class="br-lrows"><div class="small muted">Book ${[...new Set(ls.map(bookOf))].join(' and ')}, lesson by lesson: <b>R</b> reading, <b>W</b> writing</div>${old.length?`<details class="br-older"${brOlder?' open':''} ontoggle="brOlder=this.open"><summary class="link small">Lessons ${lnInBook(old[0])} to ${lnInBook(old[old.length-1])} ›</summary>${old.map(row).join('')}</details>`:''}${ls.slice(old.length).map(row).join('')}</div>${knLegend()}`:''}
    ${brWeekH()?`<div class="br-week small">${brWeekH()}</div>`:''}</div>`;
}
/* a lesson's words, the weakest first, by writing and by reading */
function brLessonOpen(l,way){
  const d=tmToday(), rows=x=>brLessonIds(l,x).map((id,i)=>({id,i,k:knGet(id,x)})).sort((a,b)=>knRank(a.k,d)-knRank(b.k,d)||knSince(b.k,d)-knSince(a.k,d)||a.i-b.i)
    .map(o=>Object.assign(brWordRow(byId[o.id],knTag(o.k,d,x)),{mark:`<i class="kn-sw ${knCls(o.k,d)}"></i>`}));
  const can=rfIds('l'+l).length;
  brList({t:lnLabel(l)+(LESSON_TITLES[l]?' · '+esc(LESSON_TITLES[l]):''),on:way||knWay(),parts:[{k:'r',l:'Read',rows:rows('r')},{k:'w',l:'Write',rows:rows('w')}],sub:'The weakest first.',
    acts:(can?`<button class="btn acc" onclick="shClose();rfOpen('l${l}')">Refresh these</button>`:'')+`<button class="btn ghost" onclick="shClose();shOpenLesson(${l})">In the Library</button>`});
}
/* the lowest TOCFL level with fewer than four in five of its words met, or 5 */
function brLevel(){const L=lvLevels(5);for(let l=1;l<=5;l++){const o=L[l];if(o.n&&lvMet(o)<o.n*0.8)return {l,o};}return {l:5,o:L[5]};}
/* a stacked bar whose parts answer a tap: on(k) is the js a tap on part k runs. The colours are lvBar's. */
function brBar(o,segs,on,cls){
  const n=o.n||1;
  return `<span class="brseg${cls?' '+cls:''}">${segs.filter(([k])=>o[k]).map(([k,l,c,txt])=>`<button type="button" class="${c||'k'+k} growx" style="width:${(100*o[k]/n).toFixed(2)}%" title="${o[k]} ${l}" aria-label="${o[k]} ${l}" onclick="event.stopPropagation();${on(k)}">${txt||''}</button>`).join('')}</span>`;
}
function brCoreOpen(k){
  const mine=lvMine(), P={w:[],r:[],m:[],s:[],g:[]};
  lvCoreAll().forEach(r=>{const e=lvEntry(r,mine);P[e.k==='a'?'g':e.k].push(lvRowOf(r,e,'L'+r.lv));});
  const waiting=lvCoreWaiting().length, has=myIds().some(id=>myDeck().w[id].core!==undefined);
  brList({t:'Core 1000 · TBCL levels 1–3',on:k,parts:BR_SEG.map(([x,l])=>({k:x,l:brCap(l),rows:P[x]})),
    sub:waiting?`${waiting} not taught in class are waiting; they join My words when you bring them in.`:'Every word not taught in class is in My words.',
    acts:`<button class="btn ghost" onclick="shClose();go('my');lvCoreShow()">Core 1000 in My words</button>`
      +(brainView==='tocfl'?'':`<button class="btn ghost" onclick="shClose();brGo('tocfl')">The TOCFL levels</button>`)});
}
/* ---- My study: minutes a day over thirty days, and one sheet with the rest (the numbers: js/study.js) ---- */
const BR_STUDY=30;
function brStudyDays(n){const out=[];for(let i=n-1;i>=0;i--){const day=tmAdd(tmToday(),-i), s=sdSum(sdDay(day));out.push({day,s,m:s.min+s.paper,on:sdStudied(day)});}return out;}
function brStudy(){
  const L=brStudyDays(BR_STUDY), sum=L.reduce((a,d)=>a+d.m,0), top=Math.max(30,...L.map(d=>d.m)), r=sdPace();
  const name=day=>new Date(tmMs(day)).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
  const bars=L.map(d=>{const tip=name(d.day)+' · '+(d.m?sdDur(d.m):d.on?(d.day<sdFrom()?'studied, before the clock was kept':'less than a minute'):'no study kept');
    return `<button type="button" title="${tip}" aria-label="${tip}" onclick="homeDaySheet('${d.day}')">${d.m?`<i style="height:${Math.max(6,Math.round(100*d.m/top))}%"></i>`:d.on?'<i class="stub"></i>':''}</button>`;}).join('');
  return `<div class="card br-study"><div class="br-h"><div class="lab">My study</div><span class="small muted"><b>${sdDur(sum)}</b> in ${BR_STUDY} days</span></div>
    <div class="mbars m30">${bars}</div><div class="row spread small muted mends"><span>${name(L[0].day)}</span><span>today</span></div>
    <button type="button" class="br-pace" onclick="brStudySheet()"><span>Pace</span><span><b>${brSecs(r.nc.s)}</b> a new character${r.nc.own?'':', a guess so far'}</span><span class="rw-r">›</span></button>${brShort()}</div>`;
}
/* seconds said shortly: 45 s · 6 min · 2 min 30 */
function brSecs(s){s=Math.round(s);if(s<60)return s+' s';const m=Math.floor(s/60), r=s%60;return s>=600||r<8?Math.round(s/60)+' min':m+' min '+r;}
/* the characters that took the most of his time since the clock was kept: every answer's seconds go to its word, and a
   word's are shared between the characters that were new in its lesson (all of them when none was) */
function brCostly(n){
  const word={}, ch={}; for(const day in sdDays())sdAnswers(sdDay(day)).forEach(o=>{if('npwac'.includes(o.k))word[o.id]=(word[o.id]||0)+o.s;});
  for(const id in word){const w=tmW(id); if(!w)continue; const own=w.l?sdOfLesson(w):[], cs=own.length?own:sdHan(w.t); cs.forEach(c=>{const x=ch[c]=ch[c]||{c,s:0,in:[]};x.s+=word[id]/cs.length;x.in.push(w);});}
  return Object.values(ch).filter(x=>x.s>=60).sort((a,b)=>b.s-a.s).slice(0,n);
}
/* when he does best: first writes of the day right, by the part of the day, from twenty sessions on */
const BR_PART=[['Morning',4,11],['Midday',11,14],['Afternoon',14,18],['Evening',18,22],['Night',22,28]];
function brHours(){
  const P=BR_PART.map(([t])=>({t,n:0,ok:0})); let sess=0;
  for(const day in sdDays()){sess+=sdSum(sdDay(day)).sess;sdAnswers(sdDay(day)).forEach(o=>{if(o.k!=='w'&&o.k!=='p')return;const h=4+o.t/3600, i=BR_PART.findIndex(x=>h>=x[1]&&h<x[2]);if(i<0)return;P[i].n++;if(+o.g>=3)P[i].ok++;});}
  return {sess,parts:P.filter(x=>x.n>=20)};
}
/* rows of a bar beside its name and its figure: [{t, v, f}] */
function brBars(rows){const top=Math.max(1,...rows.map(r=>r.v));return `<div class="hbars">${rows.map(r=>`<div><span>${r.t}</span><span class="hb"><i style="width:${(100*r.v/top).toFixed(1)}%"></i></span><b>${r.f}</b></div>`).join('')}</div>`;}
/* a column a week, its figure on it and the week's Monday under it: [{t, v, f}] */
function brCols(cols){const top=Math.max(1,...cols.map(c=>c.v));return `<div class="vbars">${cols.map(c=>`<div><b>${c.f}</b><span class="vb"><i style="height:${(100*c.v/top).toFixed(1)}%"></i></span><span>${c.t}</span></div>`).join('')}</div>`;}
/* the ladder's waits against his memory, in one line, once thirty answers say that one of them is too long; it changes nothing */
function brShort(waits){
  const s=knShort(waits||knWaits(sdDays())); if(!s)return '';
  return `<div class="small br-short">After about ${s.g} days without a word you wrote it right ${s.ok} of ${s.n} times. A write at ${s.add} days, between ${s.from} and ${s.g}, would catch it sooner. The ladder has not been changed.</div>`;
}
function brStudySheet(){
  const L=brStudyDays(BR_STUDY), today=tmToday(), r=sdPace(), dow=(new Date(tmNum(today)*86400000).getUTCDay()+6)%7, t={}; let paper=0;
  L.forEach(d=>{for(const k in d.s.t)t[k]=(t[k]||0)+d.s.t[k];paper+=d.s.paper;});
  const time=Object.keys(SD_KIND).map(k=>({t:SD_KIND[k],v:Math.round((t[k]||0)/60000)})).concat([{t:'On paper',v:paper}]).filter(x=>x.v>0).map(x=>Object.assign(x,{f:sdDur(x.v)}));
  /* eight weeks, Monday to Sunday: new characters, and the time one took where at least five were timed */
  const weeks=[]; for(let i=7;i>=0;i--){const a=tmAdd(today,-dow-7*i), b=tmAdd(a,6); let nc=0; for(let d=a;d<=b&&d<=today;d=tmAdd(d,1))nc+=sdSum(sdDay(d)).nc;
    const c=r.costs.nc.filter(x=>x.day>=a&&x.day<=b), n=c.reduce((q,x)=>q+x.c,0); weeks.push({t:+a.slice(8)+'/'+(+a.slice(5,7)),nc,s:n>=5?sdMean(c):0});}
  const say=(x,k,what)=>homeLine(what+(x.own?'':`<br><span class="small muted">a guess so far: ${x.n} of ${SD_MIN[k]} timed</span>`),brSecs(x.s));
  const cost=brCostly(8), waits=knWaits(sdDays()), H=brHours(), top=H.parts.slice().sort((a,b)=>b.ok/b.n-a.ok/a.n)[0], none='<div class="small muted">Nothing yet.</div>';
  const m=shHost();
  m.innerHTML=`<div class="modal-card br-sheet br-st"><div class="sheet-h"><b>My study</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="lab">Where the time went · ${BR_STUDY} days</div>${time.length?brBars(time):none}
    <div class="lab dlab">New characters a week</div>${weeks.some(w=>w.nc)?brCols(weeks.map(w=>({t:w.t,v:w.nc,f:w.nc||''}))):none}
    <div class="lab dlab">Your pace</div>${say(r.nc,'nc','A new character')}${say(r.mw,'mw','A new word of characters you know')}${say(r.w,'w','Writing a word you know')}
    ${r.by.map(x=>homeLine('<span class="muted">New characters '+x.t+'</span>',brSecs(x.s))).join('')}
    ${weeks.filter(w=>w.s).length>1?`<div class="small muted" style="margin:12px 0 4px">Minutes a new character took, week by week</div>${brCols(weeks.map(w=>({t:w.t,v:w.s,f:w.s?(w.s/60).toFixed(1):''})))}`:''}
    <div class="lab dlab">What cost the most minutes</div>${cost.length?`<div data-peek>${cost.map(x=>shRow({on:`dcOpen('${x.c}')`,cls:'br-w',t:`<span class="zh">${esc(x.c)}</span><i>${sdStrokes(x.c)} strokes</i>`,d:'in '+[...new Set(x.in.map(w=>w.t.split('（')[0]))].slice(0,3).map(t=>`<span class="zh">${esc(t)}</span>`).join(' · '),r:brSecs(x.s)})).join('')}</div>`:none}
    <div class="lab dlab">Still right after a gap</div>${waits.some(x=>x.n)?brBars(waits.filter(x=>x.n).map(x=>({t:'about '+x.g+' day'+(x.g===1?'':'s'),v:Math.round(100*x.ok/x.n),f:Math.round(100*x.ok/x.n)+'% of '+x.n})))+brShort(waits):none}
    <div class="tx-tab">${txTable()}</div>
    <div class="lab dlab">When you do best</div>${H.sess<20?`<div class="small muted">Said after 20 sessions: ${H.sess} so far.</div>`:H.parts.length<2?'<div class="small muted">Your sessions are all at one time of the day so far.</div>'
      :`<div class="small" style="margin-bottom:8px">${top.t}: ${Math.round(100*top.ok/top.n)}% of your writes are right.</div>`+brBars(H.parts.map(x=>({t:x.t,v:Math.round(100*x.ok/x.n),f:Math.round(100*x.ok/x.n)+'% of '+x.n})))}
    <div class="small muted br-foot">The clock has been kept since version 90, answer by answer since version 92. Time on paper counts in the minutes and never in the pace.</div></div>`;
  m.style.display='flex';
}
/* ---- the characters he knows, ring by ring (the Library's card until v76; its counting is still the Library's) ---- */
const brScopeName=()=>brainScope==='all'?'Everything':'Book '+brainScope;
function brScopeBtn(){return `<button type="button" class="btn sm ghost" onclick="brScopeSheet()" title="which book the rings, the wall and the shelf show">${brScopeName()} ›</button>`;}
function brScopeSheet(){
  const m=shHost(), opts=BOOKS.map(b=>[b.n,'Book '+b.n]).concat([['all','Everything']]);
  m.innerHTML=`<div class="modal-card"><div class="sheet-h"><b>Which book</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="fopts">${opts.map(v=>`<button class="${brainScope===v[0]?'on':''}" aria-pressed="${brainScope===v[0]}" onclick="brScopeSet(${typeof v[0]==='number'?v[0]:"'all'"})">${v[1]}</button>`).join('')}</div>
    <div class="small muted br-foot">The rings, the wall, the word types and the shelf show it.</div></div>`;
  m.style.display='flex';
}
function brScopeSet(v){brainScope=v;shClose();renderBrain();}
/* the characters of a lesson (its number), a book ('b3') or every book ('all'), each once */
function brCharsOf(k){
  const s=new Set(), add=(lo,hi)=>{for(let l=lo;l<=hi;l++)lessonChars(l).forEach(c=>s.add(c));};
  if(typeof k==='number')add(k,k); else if(k==='all')add(1,MAX_LN); else add(...bookRange(+String(k).slice(1)));
  return [...s];
}
/* some characters as a ring shows them (knTally): m is knChars' map, the way asked for or the one this device shows */
const brTally=(chars,m)=>knTally(chars.map(c=>m[c]));
const brRingSay=(o,way)=>`${KN_WAY[way]}: ${o.held} of ${o.n} characters held 2 weeks or more, ${o.right} right at least once${o.said?', '+o.said+' marked by hand':''}`;
function brRings(){
  const way=knWay(), map=knChars(way), all=brainScope==='all', key=all?'all':'b'+brainScope, tot=brTally(brCharsOf(key),map);
  const a=shAbout('brainChars','Characters you know',`<p>A ring is a lesson (or a book, when every book is shown), for reading or for writing. Its dark arc is the characters held for two weeks or more, the pale arc those you got right at least once, and the plum one those you only marked by hand. The figure under it is the share you got right at least once.</p><p>A character counts by the word that holds it best, so later lessons fill in before you reach them. Tap a ring for its characters.</p><p>The wall shows every character or word as a tile in the colour of its level: a deeper colour has held for longer, a fainter one has faded, and a red dot means it is due.</p>`);
  const items=[];
  if(all)BOOKS.forEach(b=>{const m=brTally(brCharsOf('b'+b.n),map);if(m.n)items.push({k:`'b${b.n}'`,n:'B'+b.n,m,tt:'Book '+b.n});});
  else{const [lo,hi]=bookRange(brainScope);for(let l=lo;l<=hi;l++){const m=brTally(brCharsOf(l),map);if(m.n)items.push({k:l,n:lnInBook(l),m,tt:lnLabel(l)+(LESSON_TITLES[l]?' · '+LESSON_TITLES[l]:''),cur:(S.settings.curLesson||0)===l});}}
  const ring=x=>`<button type="button" class="br-ring${x.cur?' cur':''}${x.m.right||x.m.said?'':' none'}" onclick="brCharsOpen(${x.k})" title="${esc(x.tt)} · ${brRingSay(x.m,way)}" aria-label="${esc(x.tt)} · ${brRingSay(x.m,way)}">${ring2(x.m,40,4)}<span class="br-ring-n">${x.n}</span><span class="br-ring-p">${Math.round(x.m.lfrac*100)}%</span></button>`;
  return `<div class="card"><div class="br-h"><div class="lab">Characters you know${a.q}</div>${brScopeBtn()}</div>${a.note}
    ${knWaySeg('renderBrain()')}
    <button type="button" class="br-count" onclick="brCharsOpen('${key}')"><span><b data-count="${tot.held}">0</b> held 2 weeks · <strong>${tot.right}</strong> right at least once · of ${tot.n}</span><span class="rw-r">›</span></button>
    <div class="br-rings">${items.map(ring).join('')}</div></div>`;
}
/* the characters behind a ring or the count: held two weeks or more, right at least once, marked by hand, not yet */
function brCharsOpen(k){
  const way=knWay(), map=knChars(way), d=tmToday(), P={h:[],r:[],s:[],n:[]};
  brCharsOf(k).forEach(ch=>{const r=map[ch], i=COMPONENTS[ch]||{};
    P[!r?'n':r.h?'s':r.y||r.b?knLv(r)>=KN_HELD?'h':'r':'n'].push({mark:`<span class="tile ${knCls(r,d)} zh br-tile">${esc(ch)}</span>`,p:i.p||'',m:(i.g||'').split(',')[0],on:`dcOpen('${ch}')`,tag:knTag(r,d,way)});});
  const ln=typeof k==='number'?k:0, name=ln?lnLabel(ln):k==='all'?'every book':'Book '+String(k).slice(1);
  brList({t:'Characters · '+name,sub:way==='r'?'By reading.':'By writing.',parts:[{k:'h',l:'2 weeks or more',rows:P.h},{k:'r',l:'Right at least once',rows:P.r},{k:'s',l:'You said so',rows:P.s},{k:'n',l:'Not yet',rows:P.n}],
    acts:ln?`<button class="btn ghost" onclick="shClose();shOpenLesson(${ln})">${lnLabel(ln)} in the Library</button>`:''});
}
function brProgress(){
  const a=shAbout('brainProgress','The Core 1000 and TOCFL',`<p>Two bars: the Core 1000 (Taiwan’s TBCL levels 1 to 3) and the TOCFL level you are working through, which is the lowest one with fewer than four in five of its words met.</p><p>Each bar is split. <b>Can write</b> and <b>can read</b>: still right after three days or more without the word, and not missed since. <b>Met</b>: it was asked at least once, or class has reached its lesson. <b>You said so</b>: marked by hand, and never tested. <b>Not yet</b>: the rest. Tap a part of a bar for its words.</p>`);
  const c=lvCoreMeter(), lv=brLevel();
  const row=(name,o,fn)=>o&&o.n?`<div class="brbar" role="button" tabindex="0" onclick="${fn('')}"><span class="brbar-h"><b>${name}</b><span>${o.w} can write · ${o.r} can read · ${o.n}</span></span>${brBar(o,BR_SEG,fn)}</div>`:'';
  const q=k=>k?`'${k}'`:'';
  return `${brHeldCard()}
  <div class="card brbars"><div class="lab">Core 1000 and TOCFL${a.q}</div>${a.note}
    ${row('Core 1000',c,k=>`brCoreOpen(${q(k)})`)}${row('TOCFL level '+lv.l,{...lv.o,g:lv.o.g+lv.o.a,a:0},k=>`lvLevelOpen(${lv.l},${k?q(k):'null'},1)`)}
    ${lvLegend(BR_SEG)}</div>${brStudy()}
  ${brRings()}
  <div class="rwl">${shRow({on:'brWall()',t:'The wall',d:'every character and word as a tile'})}${shRow({on:'brTypes()',t:'By word type',d:'nouns, verbs and the rest, a ring each'})}</div>`;
}

/* ============ THE WALL (a sheet since v77) ============ */
/* Every character or word of the scope as a tile in the colour of its level (js/know.js), for reading or for writing, grouped
   by level, lesson, script, word type or tone. A tile opens its dictionary entry; a part of the bar goes to its tiles. brNarrow is on
   while the wall is built: studyWords() then keeps to the word type chosen in "By word type" (brainCat). */
let brNarrow=false;
function brWall(v){if(v)brainWall=v;brWallPaint(true);}
function brWallPaint(open){
  let html=''; brNarrow=true; try{html=brWallHtml();}finally{brNarrow=false;}
  const m=shHost(), c=m.firstElementChild;
  if(!open&&c&&c.classList.contains('br-wall'))c.innerHTML=html; else m.innerHTML=`<div class="modal-card br-wall">${html}</div>`;
  m.style.display='flex';
}
function brWallSet(k,v){
  if(k==='scope')brainScope=v; else if(k==='show')brainWall=v; else if(k==='group')brainGroup=v; else if(k==='cat')brainCat=v; else if(k==='way')knWay(v);
  brWallPaint(); if((k==='scope'||k==='way')&&view==='brain')renderBrain();   /* the page behind shows both too */
}
function brWallLevel(st){
  if(brainGroup!=='level'){brainGroup='level';brWallPaint();}
  const g=document.getElementById('brG'+st), c=g&&g.closest('.modal-card'); if(c)c.scrollTop+=g.getBoundingClientRect().top-c.getBoundingClientRect().top-8;
}
/* the groups by level, the longest held first; what a hand mark says stands after them, and what is not started last */
const BR_GRP=[[5,'1 month','still right after 28 days: solid'],[4,'2 weeks','still right after 14 days'],[3,'1 week','still right after 7 days'],[2,'3 days','still right after 3 days'],[1,'Just learned','no gap of 3 days proved yet, or missed last time'],['h','You said so','marked by hand, not tested'],[0,'New','not started']];
const brGrpOf=k=>k&&k.h?'h':k?Math.max(1,knLv(k)):0;
function brWallHtml(){
  const isChars=brainWall!=='words', what=isChars?'characters':'words', way=knWay(), today=tmToday();
  let items=isChars?charModel(way).sort((a,b)=>a.lesson-b.lesson||knRank(a.k,today)-knRank(b.k,today))
    :studyWords().filter(w=>!(way==='w'&&tmNoHan(w))).map(w=>({...w,k:knGet(w.id,way),due:knDue(w.id,way)}));
  if(brainScope!=='all'){const [lo,hi]=bookRange(brainScope);items=items.filter(i=>{const l=isChars?i.lesson:i.l;return l>=lo&&l<=hi;});}
  const G=BR_GRP.map(([g,name,note])=>({g,name,note,c:g==='h'?'kh':'k'+g,list:items.filter(i=>brGrpOf(i.k)===g)})), total=items.length, on=g=>`brWallLevel(${g==='h'?"'h'":g})`;
  const bar='<div class="stagebar">'+G.filter(x=>x.list.length).map(x=>`<button type="button" class="${x.c} growx" style="flex:${x.list.length}" title="${x.name}: ${x.list.length}" aria-label="${x.name}: ${x.list.length}" onclick="${on(x.g)}">${x.list.length/total>.07?x.list.length:''}</button>`).join('')+'</div>'
    +'<div class="legend">'+G.map(x=>`<button type="button"${x.list.length?'':' disabled'} onclick="${on(x.g)}"><span class="sw ${x.c}"></span>${x.name} · ${x.list.length}</button>`).join('')+'<span><span class="sw k5 old"></span>fainter: fading</span><span><span class="sw due"></span>due now</span></div>';
  const groups=isChars?[['level','Level'],['lesson','Lesson'],['simp','Trad ≠ Simp']]:[['level','Level'],['lesson','Lesson'],['pos','Word type'],['tone','Tone']];
  if(!groups.some(g=>g[0]===brainGroup))brainGroup='level';
  const seg=(cap,k,cur,list)=>'<div class="segbar"><span class="cap">'+cap+'</span>'+list.map(v=>'<button class="'+(cur===v[0]?'on':'')+'" aria-pressed="'+(cur===v[0])+'" onclick="brWallSet(\''+k+'\','+(typeof v[0]==='number'?v[0]:'\''+v[0]+'\'')+')">'+v[1]+'</button>').join('')+'</div>';
  const cat=brainCat&&WCATS.find(x=>x[0]===brainCat);
  const ctrl=(cat?shChips([{t:cat[1]+' only',off:"brWallSet('cat',null)"}]):'')
    +seg('Show','show',isChars?'chars':'words',[['chars','Characters'],['words','Words']])
    +'<div class="segbar"><span class="cap">For</span>'+['r','w'].map(x=>'<button class="'+(way===x?'on':'')+'" aria-pressed="'+(way===x)+'" onclick="brWallSet(\'way\',\''+x+'\')">'+KN_WAY[x]+'</button>').join('')+'</div>'
    +seg('Scope','scope',brainScope,BOOKS.map(b=>[b.n,'Book '+b.n]).concat([['all','Everything']]))
    +seg('Group','group',brainGroup,groups);
  /* a tile opens the dictionary entry of its character or word (js/dict.js) */
  const tile=it=>`<div class="tile zh ${knCls(it.k,today)}" title="${esc((isChars?it.ch:it.t+' '+it.p)+' · '+KN_WAY[way]+': '+knSay(it.k,today,way)+(it.due?' · due':''))}" onclick="${isChars?`dcOpen('${it.ch}')`:`dcOpenWord('${it.id}')`}">${esc(isChars?it.ch:it.t)}${it.due?'<span class="dot"></span>':''}</div>`;
  const wall=list=>'<div class="wall'+(isChars?'':' words')+'" data-peek>'+list.map(tile).join('')+'</div>';
  const grpHdr=(name,list,note,id)=>'<div class="grp"'+(id?' id="'+id+'"':'')+'><span>'+name+(note?' <span class="gn">· '+note+'</span>':'')+'</span><span class="gn">'+list.length+'</span></div>';
  let groupsHtml='';
  if(brainGroup==='level'){
    G.forEach(x=>{if(x.list.length)groupsHtml+=grpHdr(x.name,x.list,x.note,'brG'+x.g)+wall(x.list);});
  } else if(brainGroup==='lesson'){
    for(let ln=1;ln<=MAX_LN;ln++){
      const list=isChars?items.filter(i=>i.lesson===ln):items.filter(i=>i.l===ln);
      if(list.length)groupsHtml+=grpHdr(lnLabel(ln),list,LESSON_TITLES[ln])+wall(list);
    }
  } else if(brainGroup==='simp'){
    const diff=items.filter(i=>SIMP_CHAR[i.ch]), same=items.filter(i=>!SIMP_CHAR[i.ch]);
    groupsHtml+=grpHdr('Different in simplified',diff,'your ongoing trad list')+wall(diff)+grpHdr('Same in both scripts',same,'')+wall(same);
  } else if(brainGroup==='pos'){
    const order=['Nouns 名','Verbs 動','Adjectives 形','Adverbs 副','Measure words 量','Particles 助','Phrases 語','Determiners','Prepositions','Conjunctions','Proper nouns','Names','Other'];
    const bins={}; items.forEach(w=>{const g=posGroup(w);(bins[g]=bins[g]||[]).push(w);});
    order.forEach(g=>{if(bins[g])groupsHtml+=grpHdr(g,bins[g],'')+wall(bins[g]);});
  } else if(brainGroup==='tone'){
    const names={1:'1st tone ˉ',2:'2nd tone ˊ',3:'3rd tone ˇ',4:'4th tone ˋ',0:'Neutral / other'};
    [1,2,3,4,0].forEach(t=>{
      const list=items.filter(w=>firstTone(w.p)===t);
      if(list.length)groupsHtml+=grpHdr(names[t],list,'by first syllable')+wall(list);
    });
  }
  return `<div class="sheet-h"><b>The wall</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="br-hero"><b>${G[0].list.length+G[1].list.length}</b> of ${total} ${what} held 2 weeks or more · ${KN_WAY[way].toLowerCase()}</div>
    ${bar}${ctrl}${groupsHtml||`<div class="small muted">No ${what} here.</div>`}`;
}

/* ============ v75: THE TIME-LAPSE ============ */
/* The deck from its first recorded day to today on one grid of tiles, a tile per course word in the book's order, as
   S.hist recorded it: a day with no record shows the last one before it, and nothing is drawn before the first. Since v93
   a day's digits say how long each word's writing has held (tlDigit); the days before it keep the stages they were given,
   in their own colours and under their own names, and the lines for read and written stop there and start again.
   Under it, three lines: words met (from the same record), and from the day v75 began recording them, words read and
   words written (S.hist.c, a count per day; nothing is made up for the days before). A lighter line is the words met a
   month earlier. Markers are the term's 聽寫 and lesson tests. */
const TL={day:null,play:0,ws:null,raf:0};
/* the counts recorded for today: [met, can read, can write, only marked by hand] over the course's words (names left out).
   The fourth is what tells a day counted by proof (since v93) from one counted by the scheduler's stages. */
function tlCounts(){
  let m=0,r=0,w=0,h=0;
  WORDS.forEach(x=>{if(isName(x))return;const s=lvState(x.id);if(s>=1)m++;if(s===1)h++;if(s>=3)r++;if(s===4)w++;});
  return [m,r,w,h];
}
const tlProved=(H,day)=>((H.c||{})[day]||[]).length>3;
/* the names and the colours of a day's digits, by proof and by the stages of the days before v93 */
const TL_NAME=[['Not started','Learning','Under 3 weeks','3 to 6 weeks','6 weeks or ★'],['Not started','Just learned','3 days or a week','2 weeks','1 month','You said so']];
const TL_COL=[['--s0bg','--s1bg','--s2bg','--s3bg','--s4bg'],['--s0bg','--k1','--k3','--k4','--k5','--kh']];
const tlRise=k=>k===5?.5:k;   /* a word marked by hand stands below one answered once */
const tlSay=C=>C?` · ${C[1]} can read · ${C[2]} can write${C[3]?` · ${C[3]} you said so`:''}`:'';
/* the first day counted by proof, as a day number, or 0 */
function tlTurn(H){const d=Object.keys(H.c||{}).filter(x=>tlProved(H,x)).sort()[0];return d?tmNum(d):0;}
/* the days the film runs over, as day numbers; the snapshot to show on each */
function tlSpan(){
  const H=S.hist||{d:[],s:[]};
  if(!H.d.length)return null;
  const a=tmNum(H.d[0]), z=Math.max(tmNum(H.d[H.d.length-1]),tmNum(dkey(new Date())));
  return {a,z,H};
}
function tlSnapAt(sp,n){   /* index of the last record on or before day n, or -1 */
  const H=sp.H; let i=-1; for(let k=0;k<H.d.length;k++){if(tmNum(H.d[k])<=n)i=k;else break;} return i;
}
/* the words of the grid, in WORDS order: their index in a record */
function tlWords(){if(TL.ws)return TL.ws;const ws=[];WORDS.forEach((w,i)=>{if(!isName(w))ws.push(i);});return TL.ws=ws;}
/* the term's markers: each 聽寫 and lesson test, as [day number, short label] */
function tlMarks(){
  const out=[]; let M; try{M=tmM();}catch(e){return out;}
  (M.lessons||[]).forEach(L=>{
    L.sets.forEach(s=>{if(s.D)out.push([tmNum(s.D),'聽寫 '+s.k+' · '+lnLabel(L.l)]);});
    if(L.test)out.push([tmNum(L.test),'Lesson test · '+lnLabel(L.l)]);
  });
  return out;
}
function tlDayLabel(n){const d=new Date(n*86400000);return d.getUTCDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getUTCMonth()]+' '+d.getUTCFullYear();}
function tlCols(n,width){return Math.max(20,Math.min(80,Math.floor(width/7)));}
/* draw the grid of day n on a canvas; the colours are the stage colours of the page's palette */
function tlDraw(cv,sp,n,opts){
  const o=opts||{}, ws=tlWords(), i=tlSnapAt(sp,n), s=i>=0?sp.H.s[i]:'';
  const W=o.w||cv.clientWidth||360, cols=tlCols(ws.length,W), cell=W/cols, rows=Math.ceil(ws.length/cols), H=Math.ceil(rows*cell);
  const dpr=o.dpr||window.devicePixelRatio||1;
  if(!o.ctx){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.height=H+'px';}
  const g=o.ctx||cv.getContext('2d'); g.save(); if(!o.ctx)g.scale(dpr,dpr); if(o.y)g.translate(o.x||0,o.y);
  const col=TL_COL[i>=0&&tlProved(sp.H,sp.H.d[i])?1:0].map(k=>cssVar(k));
  g.fillStyle=cssVar('--panel')||'#fff'; g.fillRect(0,0,W,H);
  const pad=Math.max(0.6,cell*0.12);
  ws.forEach((wi,k)=>{const st=s?+(s[wi]||0):0;g.fillStyle=col[st]||col[0];const x=(k%cols)*cell,y=Math.floor(k/cols)*cell;g.fillRect(x+pad/2,y+pad/2,cell-pad,cell-pad);});
  g.restore();
  return {H,i};
}
/* the three lines (and the lighter one) as an SVG over the span; `n` is where the cursor stands */
function tlLines(sp,n){
  const H=sp.H, Wd=640, Hh=120, span=Math.max(1,sp.z-sp.a), x=d=>((d-sp.a)/span*Wd);
  const ws=tlWords(), met=H.d.map((d,i)=>[tmNum(d),ws.reduce((a,wi)=>a+(+(H.s[i][wi]||0)>=1?1:0),0)]);
  const C=H.c||{}, rec=Object.keys(C).sort().map(d=>[tmNum(d),C[d]]).filter(r=>r[0]>=sp.a&&r[0]<=sp.z);   /* never a point before the first record */
  const halves=[rec.filter(r=>r[1].length<4),rec.filter(r=>r[1].length>3)], lines=(k,cls)=>halves.map(h=>path(h.map(r=>[r[0],r[1][k]]),cls)).join('');   /* counted differently before v93: never joined up */
  const ago=met.map(p=>[p[0]+30,p[1]]).filter(p=>p[0]<=sp.z);
  const top=Math.max(1,...met.map(p=>p[1]),...rec.map(r=>r[1][0]));
  const y=v=>Hh-6-v/top*(Hh-16);
  const path=(pts,cls)=>pts.length?`<polyline class="${cls}" points="${pts.map(p=>x(p[0]).toFixed(1)+','+y(p[1]).toFixed(1)).join(' ')}"/>`+(pts.length===1?`<circle class="${cls}" cx="${x(pts[0][0]).toFixed(1)}" cy="${y(pts[0][1]).toFixed(1)}" r="3"/>`:''):'';
  const marks=tlMarks().filter(m=>m[0]>=sp.a&&m[0]<=sp.z).map(m=>`<line class="tl-mk" x1="${x(m[0]).toFixed(1)}" x2="${x(m[0]).toFixed(1)}" y1="0" y2="${Hh}"/>`).join('');
  return `<svg class="tl-lines" viewBox="0 0 ${Wd} ${Hh}" preserveAspectRatio="none">${marks}${path(ago,'tl-ago')}${path(met,'tl-met')}${lines(1,'tl-read')}${lines(2,'tl-write')}<line class="tl-cur" id="tlCur" x1="${x(n).toFixed(1)}" x2="${x(n).toFixed(1)}" y1="0" y2="${Hh}"/></svg>`;
}
function tlCard(){
  const sp=tlSpan(), first=Object.keys((sp&&sp.H.c)||{}).sort()[0], turn=sp?tlTurn(sp.H):0;
  const a=shAbout('brainTime','Time-lapse',`<p>The film runs from the first day the app recorded your deck to today. The grid has a tile for every course word, in the book’s order, in the colour it had that day; a day with no record shows the last one before it.</p>${turn?`<p>From ${tlDayLabel(turn)} a tile says how long you have proved you can write the word. Before that day it is the stage the scheduler gave it, where a mark by hand counted like a word you knew, so the colours and the two lower lines start again there.</p>`:''}<p>The chart under it: words met, can read and can write. Read and write are recorded a day at a time${first?' from '+tlDayLabel(tmNum(first)):''}; before that the record holds only what was met. The dashed line is the words met a month earlier, and the gold marks are the term’s 聽寫 and lesson tests.</p><p>Tap the chart for a day, and the date or the grid for that day’s words: those that moved up, those that fell back, and each level.</p>`);
  if(!sp||sp.z-sp.a<1)return `<div class="card"><div class="lab">Time-lapse${a.q}</div>${a.note}<div class="small muted">The film starts tomorrow: each day the app is opened adds a frame.</div></div>`;
  const n=TL.day==null?sp.z:Math.max(sp.a,Math.min(sp.z,TL.day));
  const marks=tlMarks().filter(m=>m[0]>=sp.a&&m[0]<=sp.z), span=sp.z-sp.a;
  return `<div class="card tl" id="tlCard"><div class="br-h"><div class="lab">Time-lapse${a.q}</div><button class="btn ghost sm" onclick="tlSave()">Save as picture</button></div>${a.note}
    <div class="tl-head"><button class="tl-play" id="tlPlay" onclick="tlToggle()" aria-label="Play">${TL.play?'❚❚':'▶'}</button><button type="button" class="tl-day" onclick="tlDaySheet()" title="the words of this day"><b id="tlDate">${tlDayLabel(n)}</b><span class="muted" id="tlNote">${esc(tlNoteFor(n,sp))}</span><span class="rw-r">›</span></button></div>
    <canvas id="tlGrid" class="tl-grid" onclick="tlDaySheet()" title="the words of this day"></canvas>
    <div class="lvleg tl-key" id="tlKey">${tlKey(n,sp)}</div>
    <div class="tl-track"><input type="range" id="tlScrub" min="${sp.a}" max="${sp.z}" value="${n}" oninput="tlGo(+this.value)" aria-label="Day">${marks.map(m=>`<i style="left:${((m[0]-sp.a)/span*100).toFixed(2)}%" title="${esc(m[1])}"></i>`).join('')}</div>
    <div class="tl-tap" onclick="tlTap(event)" title="tap a day">${tlLines(sp,n)}</div>
    <div class="tl-leg"><span><i class="tl-met"></i>met</span><span><i class="tl-read"></i>can read</span><span><i class="tl-write"></i>can write</span><span><i class="tl-ago"></i>met, a month before</span><span><i class="tl-mk"></i>聽寫 and tests</span></div>
  </div>`;
}
/* what the tiles' colours say on day n */
function tlKey(n,sp){
  const i=tlSnapAt(sp,n), p=i>=0&&tlProved(sp.H,sp.H.d[i])?1:0;
  return TL_NAME[p].map((t,k)=>`<span><i style="background:var(${TL_COL[p][k]})"></i>${t}</span>`).slice(1).join('');
}
/* a tap on the chart: the day under the finger is shown on the grid, and its words open */
function tlTap(e){
  const sp=tlSpan(); if(!sp)return;
  const r=e.currentTarget.getBoundingClientRect(), n=Math.max(sp.a,Math.min(sp.z,Math.round(sp.a+(e.clientX-r.left)/Math.max(1,r.width)*(sp.z-sp.a))));
  tlGo(n); tlDaySheet(n);
}
/* the day behind a frame: what the record of that day holds (or the last one before it), the words that moved up or
   fell back since the record before (unless the two were counted differently), and the words of each level */
function tlDaySheet(n){
  const sp=tlSpan(); if(!sp)return;
  if(TL.play)tlToggle();
  if(n==null)n=TL.day==null?sp.z:TL.day;
  const H=sp.H, i=tlSnapAt(sp,n), s=i>=0?H.s[i]:'', prev=i>0?H.s[i-1]:'', C=(H.c||{})[tmStr(n)], mk=tlMarks().filter(x=>x[0]===n).map(x=>x[1]);
  const up=[], down=[], p=i>=0&&tlProved(H,H.d[i])?1:0, same=i>0&&!!tlProved(H,H.d[i-1])===!!p, NM=TL_NAME[p], by=NM.map(()=>[]);
  tlWords().forEach(wi=>{
    const w=WORDS[wi], b=s?+(s[wi]||0):0, a=prev?+(prev[wi]||0):0;
    (by[b]||by[0]).push(brWordRow(w,lnLabel(w.l)));
    if(same&&tlRise(b)>tlRise(a))up.push(brWordRow(w,'→ '+NM[b])); else if(same&&tlRise(b)<tlRise(a))down.push(brWordRow(w,'→ '+NM[b]));
  });
  const met=by.slice(1).reduce((q,x)=>q+x.length,0), own=i>=0&&tmNum(H.d[i])===n;
  const sub=[mk.map(x=>esc(x)).join(' · '),i<0?'Not recorded yet.':met+' words met'+tlSay(C),
    i>=0&&!own?'No record this day: this is '+tlDayLabel(tmNum(H.d[i]))+', the last one before it.':'',
    same?'Moved since '+tlDayLabel(tmNum(H.d[i-1]))+', the record before.':i>0?'From this day a word stands by how long you have proved you can write it, so nothing is compared with the day before.':''].filter(Boolean).join('<br>');
  brList({t:tlDayLabel(n),sub,parts:(same?[{k:'up',l:'Moved up',rows:up},{k:'down',l:'Fell back',rows:down}]:[]).concat((p?[4,3,2,1,5,0]:[4,3,2,1,0]).map(k=>({k:'s'+k,l:NM[k],rows:by[k]})))});
}
function tlNoteFor(n,sp){
  const m=tlMarks().find(x=>x[0]===n); if(m)return ' · '+m[1];
  if(n===tlTurn(sp.H)&&n>sp.a)return ' · from here, what you have proved';
  return tlSnapAt(sp,n)<0?' · not recorded yet':'';
}
/* the grid is drawn for its width: drawn again when the window changes (an iPad turning). The canvas is on the page
   only while the Time-lapse view is (renderBrain), so in the other views there is nothing to draw and tlMount returns. */
let TL_RS=0;
function tlResize(){clearTimeout(TL_RS);TL_RS=setTimeout(()=>{if(view==='brain')tlMount();},120);}
/* after the card is on the page: draw the frame */
function tlMount(){const cv=document.getElementById('tlGrid'),sp=tlSpan();if(!cv||!sp)return;tlDraw(cv,sp,TL.day==null?sp.z:TL.day);}
function tlGo(n){
  const sp=tlSpan(); if(!sp)return; n=Math.max(sp.a,Math.min(sp.z,n)); TL.day=n===sp.z?null:n;
  const cv=document.getElementById('tlGrid'); if(cv)tlDraw(cv,sp,n);
  const d=document.getElementById('tlDate'); if(d)d.textContent=tlDayLabel(n);
  const t=document.getElementById('tlNote'); if(t)t.textContent=tlNoteFor(n,sp);
  const ky=document.getElementById('tlKey'); if(ky)ky.innerHTML=tlKey(n,sp);
  const s=document.getElementById('tlScrub'); if(s&&+s.value!==n)s.value=n;
  const c=document.getElementById('tlCur'); if(c){const x=((n-sp.a)/Math.max(1,sp.z-sp.a)*640).toFixed(1);c.setAttribute('x1',x);c.setAttribute('x2',x);}
}
function tlToggle(){
  const sp=tlSpan(); if(!sp)return;
  TL.play=!TL.play; const b=document.getElementById('tlPlay'); if(b)b.textContent=TL.play?'❚❚':'▶';
  if(!TL.play){cancelAnimationFrame(TL.raf);return;}
  let n=TL.day==null||TL.day>=sp.z?sp.a:TL.day, last=0;
  const step=ts=>{
    if(!TL.play||!document.getElementById('tlGrid')){TL.play=0;return;}
    if(ts-last>=70){last=ts;tlGo(n);n++;if(n>sp.z){TL.play=0;const b2=document.getElementById('tlPlay');if(b2)b2.textContent='▶';return;}}
    TL.raf=requestAnimationFrame(step);
  };
  TL.raf=requestAnimationFrame(step);
}
/* the frame as a picture: the date, the counts and the grid */
function tlSave(){
  const sp=tlSpan(); if(!sp)return;
  const n=TL.day==null?sp.z:TL.day, W=720, head=96, cv=document.createElement('canvas'), dpr=2;
  const cols=tlCols(tlWords().length,W), rows=Math.ceil(tlWords().length/cols), H=head+Math.ceil(rows*W/cols)+24;
  cv.width=W*dpr; cv.height=H*dpr; const g=cv.getContext('2d'); g.scale(dpr,dpr);
  g.fillStyle=cssVar('--panel')||'#fff'; g.fillRect(0,0,W,H);
  g.fillStyle=cssVar('--ink')||'#000'; g.font='600 26px '+(cssVar('--ui')||'sans-serif'); g.fillText('字卡 · '+tlDayLabel(n),24,44);
  const i=tlSnapAt(sp,n), s=i>=0?sp.H.s[i]:'', met=s?tlWords().filter(wi=>+(s[wi]||0)>=1).length:0, C=(sp.H.c||{})[tmStr(n)];
  g.font='16px '+(cssVar('--ui')||'sans-serif'); g.fillStyle=cssVar('--mut')||'#666';
  g.fillText(met+' words met'+tlSay(C),24,74);
  tlDraw(cv,sp,n,{ctx:g,w:W-48,x:24,y:head});
  cv.toBlob(b=>{
    if(!b)return; const name='zika-'+tmStr(n)+'.png', f=new File([b],name,{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(()=>{});return;}
    const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);
  },'image/png');
}

/* ============ THE SHELF: HELD TWO WEEKS OR MORE, BY LESSON (v75; by proof since v93) ============ */
/* Lesson by lesson, newest first, the words proved for two weeks or more, by reading or by writing, each with its level,
   paler when it has faded. Under them the words that wait for proof: marked by hand, or written once in the crash course. */
function brShelfBy(way,all){
  const inScope=id=>{const w=byId[id];if(all||brainScope==='all')return true;if(!w)return false;const [lo,hi]=bookRange(brainScope);return w.l>=lo&&w.l<=hi;};
  const by={}, ids=brHeld(way).ids.filter(inScope), hand=[], once=[];
  ids.forEach(id=>{const l=byId[id]?byId[id].l:0;(by[l]=by[l]||[]).push(id);});
  brAsked(way).filter(inScope).forEach(id=>{const k=knGet(id,way);if(!k)return;if(k.h)hand.push(id);else if(way==='w'&&knStar(id)&&!k.p&&!k.b&&!k.x&&k.l===k.y)once.push(id);});
  return {by,n:ids.length,ls:Object.keys(by).map(Number).sort((a,b)=>b-a),hand,once,wait:hand.length+once.length};
}
const brShelfName=l=>l?lnLabel(l)+(LESSON_TITLES[l]?' · '+esc(LESSON_TITLES[l]):''):'My words';
/* on the page: the two newest lessons, a row each; a row opens its words, the last rows the whole shelf and what waits */
function brShelfCard(){
  const a=shAbout('brainShelf','Held 2 weeks or more',`<p>The words you still got right after two weeks or more without them, by lesson, newest first. They get here by proof only. A fainter one has been left for longer than the gap it has proved.</p><p><b>Waiting for proof</b>: the words you marked by hand and have never been asked, and those you wrote once in the crash course and not since. The next right answer after a gap of days gives each one its level.</p>`);
  const way=knWay(), sh=brShelfBy(way), SHOW=2;
  return `<div class="card" data-peek><div class="br-h"><div class="lab">Held 2 weeks or more${sh.n?' · '+sh.n:''}${a.q}</div>${brScopeBtn()}</div>${a.note}
    ${sh.n?'':`<div class="small muted">Nothing in ${brainScope==='all'?'any book':brScopeName()} has been proved for two weeks yet.</div>`}
    ${sh.ls.slice(0,SHOW).map(l=>shRow({on:`brShelfOpen(${l})`,t:brShelfName(l),d:`<span class="zh">${sh.by[l].slice(0,10).map(id=>esc(tmW(id).t)).join(' ')}</span>`,r:String(sh.by[l].length)})).join('')}
    ${sh.ls.length>SHOW?shRow({on:'brShelfOpen()',t:'The whole shelf',d:`${sh.n} words in ${sh.ls.length} lessons`}):''}
    ${sh.wait?shRow({on:'brWaitOpen()',t:'Waiting for proof',d:`${sh.wait} word${sh.wait===1?'':'s'} you marked${way==='w'?' or wrote once':''}`}):''}</div>`;
}
/* a lesson's shelf; with no lesson the whole shelf of the scope, or, asked for one way (the two numbers of Progress), of every book */
function brShelfOpen(l,way){
  const all=!l&&!!way, w=way||knWay(), d=tmToday(), sh=brShelfBy(w,all), ls=l?[l].filter(x=>sh.by[x]):sh.ls, m=shHost();
  const body=ls.map(x=>`<div class="dc-lab">${brShelfName(x)} · ${sh.by[x].length}</div><div class="shchips" data-peek>${sh.by[x].map(id=>{const k=knGet(id,w), old=knNow(k,d)!=='fresh';
    return `<button type="button" class="shchip${old?' faded':''}" onclick="dcOpenWord('${id}')"><b class="zh">${esc(tmW(id).t)}</b><i>${knTag(k,d,w)}</i></button>`;}).join('')}</div>`).join('');
  m.innerHTML=`<div class="modal-card br-sheet"><div class="sheet-h"><b>${KN_WAY[w]}, 2 weeks or more · ${l?lnLabel(l):all?'every book':brScopeName()}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    ${body||'<div class="small muted">Nothing here yet: a word comes here when you get it right after two weeks without it.</div>'}
    ${!l&&sh.wait?`<div class="sacts"><button class="btn ghost" onclick="brWaitOpen('${w}',${all})">Waiting for proof · ${sh.wait}</button></div>`:''}</div>`;
  m.style.display='flex';
}
/* the words only marked, and the ones written once */
function brWaitOpen(way,all){
  const w=way||knWay(), sh=brShelfBy(w,all), rows=ids=>ids.map(id=>brWordRow(tmW(id),byId[id]?lnLabel(byId[id].l):'My words'));
  brList({t:'Waiting for proof',sub:`${KN_WAY[w]}. A right answer after a gap of days gives a word its level.`,parts:[{k:'h',l:'You said you know it',rows:rows(sh.hand)}].concat(w==='w'?[{k:'o',l:'Written once, in the crash course',rows:rows(sh.once)}]:[])});
}
function tlShort(day){const p=day.split('-');return (+p[2])+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+p[1]-1];}

/* ---- Brain: word-type categories ---- */
const WCATS=[
  ['noun','Nouns','名詞',p=>p==='N'],
  ['verb','Action verbs','動作動詞',p=>/^(V|Vi|V-sep|Vpt)$/.test(p)],
  ['state','State verbs · adjectives','狀態動詞',p=>/^Vs/.test(p)||p==='Vst'],
  ['proc','Process verbs','變化動詞',p=>/^Vp/.test(p)],
  ['aux','Auxiliary verbs','助動詞',p=>p==='Vaux'],
  ['adv','Adverbs','副詞',p=>p==='Adv'],
  ['m','Measure words','量詞',p=>p==='M'],
  ['ptc','Particles','助詞',p=>p==='Ptc'],
  ['prep','Prepositions','介詞',p=>p==='Prep'],
  ['conj','Conjunctions','連詞',p=>p==='Conj'],
  ['det','Determiners','限定詞',p=>p==='Det'],
  ['ph','Phrases','短語',p=>p==='Ph'],
  ['name','Names & places','專有名詞',p=>true]];
function wordCat(w){ if(isName(w)||!w.pos)return 'name'; for(const c of WCATS){if(c[3](w.pos))return c[0];} return 'name'; }
/* the word types of the scope, a ring each, as a sheet (Progress → By word type); a type opens the wall on its words */
let brainCat=null;
function brTypes(){
  const [lo,hi]=brainScope==='all'?[1,MAX_LN]:bookRange(brainScope), way=knWay();
  const ws=WORDS.filter(w=>(!isName(w)||S.settings.includeNames)&&w.l>=lo&&w.l<=hi);
  const bins={}; ws.forEach(w=>{const k=wordCat(w);(bins[k]=bins[k]||[]).push(w);});
  const tiles=WCATS.filter(c=>bins[c[0]]).map(c=>{
    const list=bins[c[0]], m=knTally(list.map(w=>knGet(w.id,way)));
    return `<button type="button" class="ctile ${brainCat===c[0]?'on':''} ${m.right||m.said?'':'none'}" onclick="brainCat='${c[0]}';brWall('words')" aria-label="${esc(c[1])}: ${m.held} of ${m.n} words held 2 weeks or more, ${m.right} right at least once">
      ${ring2(m,46,5)}<span class="ct-b"><b>${esc(c[1])}</b><span class="zh">${c[2]}</span><span class="ct-n">${m.right}<i>/${m.n}</i></span></span></button>`;
  }).join('');
  const m=shHost();
  m.innerHTML=`<div class="modal-card br-sheet"><div class="sheet-h"><b>By word type · ${brScopeName()}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="small muted br-sub">${KN_WAY[way]}: right at least once, of all in ${brainScope==='all'?'every book':brScopeName()}; the dark arc has held for two weeks. A type opens the wall on its words.</div><div class="cgrid">${tiles}</div></div>`;
  m.style.display='flex'; ringArm(m);
}

/* ---- Sound families (Brain → Families) ---- */
/* the families with a character met: every character of the course under each sound part, most met first */
function phSeries(){
  const map=knChars(knWay()), met=new Set(Object.keys(map));
  const series={}; BCHARS.forEach(ch=>{const c=COMPONENTS[ch];if(c&&c.ph)(series[c.ph]=series[c.ph]||[]).push(ch);});
  return {map,rows:Object.entries(series).map(([ph,chs])=>({ph,chs,met:chs.filter(c=>met.has(c)).length})).filter(r=>r.chs.length>=2&&r.met>=1).sort((a,b)=>b.met-a.met||b.chs.length-a.chs.length)};
}
/* on the page those with the most met: at most 24 families and 140 tiles (a phone's page stays under two screens
   whichever families lead); the rest are behind the last row */
function phoneticPanel(){
  const a=shAbout('brainFam','Sound families · 聲旁',`<p>Characters that share a sound part usually share a sound. Know one, and the rest come cheap.</p><p>Each group is a family: its sound part, then the course’s characters with it, in the colour of the level each has reached, by reading or by writing; the grey ones are not started. Tap a sound part for its family and a drill on its readings, and a character for its dictionary entry.</p>`);
  const F=phSeries(), today=tmToday(), rows=[]; let tiles=0;
  for(const r of F.rows){tiles+=r.chs.length+1;if(rows.length&&(rows.length>=24||tiles>140))break;rows.push(r);}
  if(!rows.length)return `<div class="card"><div class="lab">Sound families · 聲旁${a.q}</div>${a.note}<div class="small muted">None yet: a family shows once one of its characters is met.</div></div>`;
  return `<div class="card"><div class="lab">Sound families · 聲旁${a.q}</div>${a.note}
    <div class="phgrid" data-peek>${rows.map(r=>`<div class="ph"><button class="ph-k zh" onclick="phOpen('${esc(r.ph)}')" title="the ${esc(r.ph)} family: its readings, and a drill">${esc(r.ph)}</button>${r.chs.map(ch=>`<span class="tile ${knCls(F.map[ch],today)} zh ph-t" title="${esc(ch)}${COMPONENTS[ch]&&COMPONENTS[ch].p?' '+esc(COMPONENTS[ch].p):''}" onclick="dcOpen('${esc(ch)}')">${esc(ch)}</span>`).join('')}</div>`).join('')}</div>
    ${F.rows.length>rows.length?shRow({on:'brFamAll()',t:`All ${F.rows.length} families`,d:'every sound part with a character you have met'}):''}</div>`;
}
function brFamAll(){
  const F=phSeries(), m=shHost();
  m.innerHTML=`<div class="modal-card br-sheet"><div class="sheet-h"><b>Sound families · ${F.rows.length}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="br-list" data-peek>${F.rows.map(r=>shRow({on:`phOpen('${esc(r.ph)}')`,cls:'br-w',mark:`<span class="tile k0 zh br-tile">${esc(r.ph)}</span>`,
      t:`<span class="zh">${r.chs.map(c=>esc(c)).join(' ')}</span>`,d:`${(COMPONENTS[r.ph]||{}).p?tonePinyin(esc(COMPONENTS[r.ph].p))+' · ':''}${r.met} of ${r.chs.length} met`,r:''})).join('')}</div></div>`;
  m.style.display='flex';
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
