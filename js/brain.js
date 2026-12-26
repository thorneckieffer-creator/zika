/* The Brain, four views since v77: Progress (three bars, the pace line, the characters he knows, and behind a tap the
   wall of tiles and the word types), Time-lapse, TOCFL (drawn by js/levels.js) and Families (sound families and the
   mastered shelf). Every bar, ring, count and day opens what stands behind it. */

/* ============ TIME-LAPSE SNAPSHOTS ============ */
function stageString(){return WORDS.map(w=>wordStage(w.id)).join('');}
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
    /* since v75 a count a day beside the stages: [met, can read, can write], by date, so that a day's place in the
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
let brainView='', brainGroup='stage', brainScope=1, brainWall='chars';
const STAGE_NAMES=['Not started','Learning','Young','Solid','Mastered'];
const STAGE_DESC=['not yet studied','in short-step drilling (first days)','memory holds < 3 weeks','memory holds 3–6 weeks','memory holds 6+ weeks'];
function wordCards(wid){return MODES.filter(m=>S.settings.modes[m]).map(m=>S.cards[cardId(wid,m)]).filter(Boolean);}
function wordStage(wid){
  const cards=wordCards(wid); if(!cards.length)return 0;
  const started=cards.filter(c=>c.st!==undefined);
  if(!started.length)return 0;
  if(started.length<cards.length||started.some(c=>c.st==='learn'||c.st==='relearn'))return 1;
  const minS=Math.min(...started.map(c=>c.S));
  if(minS<7)return 1; if(minS<21)return 2; if(minS<MASTER_S)return 3; return 4;
}
function wordMem(wid){ // current recall probability (weakest card)
  const started=wordCards(wid).filter(c=>c.st!==undefined&&c.st==='rev');
  if(!started.length)return null;
  return Math.min(...started.map(c=>retrievability(Math.max(0.01,(Date.now()-c.last)/DAY),c.S)));
}
function wordDueNow(wid){return wordCards(wid).some(c=>c.st!==undefined&&c.due<=Date.now());}
function wordMastAt(wid){
  const cards=wordCards(wid); if(!cards.length)return null;
  if(!cards.every(c=>c.mastAt))return null;
  return Math.max(...cards.map(c=>c.mastAt));
}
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
function fmtAgo(ts){const d=Math.floor((Date.now()-ts)/DAY);return d<=0?'today':d===1?'1d ago':d+'d ago';}
function fmtDueIn(c){
  if(!c||c.st===undefined)return 'not started';
  const ms=c.due-Date.now();
  if(ms<=0)return 'due now';
  if(ms<DAY)return 'due in '+Math.max(1,Math.round(ms/3600000))+'h';
  return 'due in '+Math.round(ms/DAY)+'d';
}
function stageCounts(items){const c=[0,0,0,0,0];items.forEach(i=>c[i.stage!==undefined?i.stage:wordStage(i.id)]++);return c;}
function tileTitle(label,stage,mem,due){
  let t=label+' · '+STAGE_NAMES[stage];
  if(mem!==null&&mem!==undefined)t+=' · memory now '+Math.round(mem*100)+'%';
  if(due)t+=' · due for review';
  return t;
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
  el.innerHTML=bar+(v==='time'?tlCard():v==='fam'?phoneticPanel()+brShelfCard():brProgress());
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
/* Three bars: Book 3's words, the Core 1000 and the TOCFL level he is working through, each split can write, can read,
   met, not yet (the TOCFL map's states, js/levels.js). A part of a bar opens its words; the name opens the bar's first
   part. Then his study over thirty days (js/study.js), its details behind one tap, the characters he knows, ring by ring, and the rows that open the wall and the
   word types. */
const BR_SEG=[['w','can write'],['r','can read'],['m','met'],['g','not yet']];
function brBook3(){
  const b=BOOKS.find(x=>x.n===3); if(!b)return null;
  const [lo,hi]=bookRange(3), o={n:0,w:0,r:0,m:0,a:0,g:0};
  /* names are left out, and a word with no character to write (EMBA): it could never be written, and the bar never full */
  WORDS.forEach(w=>{if(w.l<lo||w.l>hi||isName(w)||tmNoHan(w))return;const s=lvState(w.id);o.n++;o[s===3?'w':s===2?'r':s===1?'m':'g']++;});
  return o;
}
/* the lowest TOCFL level not yet four-fifths read, or 5 */
function brLevel(){const L=lvLevels(5);for(let l=1;l<=5;l++){const o=L[l];if(o.n&&(o.w+o.r)<o.n*0.8)return {l,o};}return {l:5,o:L[5]};}
/* a stacked bar whose parts answer a tap: on(k) is the js a tap on part k runs. The colours are lvBar's. */
function brBar(o,segs,on,cls){
  const n=o.n||1;
  return `<span class="brseg${cls?' '+cls:''}">${segs.filter(([k])=>o[k]).map(([k,l,c,txt])=>`<button type="button" class="${c||'k'+k} growx" style="width:${(100*o[k]/n).toFixed(2)}%" title="${o[k]} ${l}" aria-label="${o[k]} ${l}" onclick="event.stopPropagation();${on(k)}">${txt||''}</button>`).join('')}</span>`;
}
function brBook3Open(k){
  const [lo,hi]=bookRange(3), P={w:[],r:[],m:[],g:[]};
  WORDS.forEach(w=>{if(w.l<lo||w.l>hi||isName(w)||tmNoHan(w))return;const s=lvState(w.id);P[s===3?'w':s===2?'r':s===1?'m':'g'].push(brWordRow(w,lnLabel(w.l)));});
  brList({t:'Book 3',on:k,parts:BR_SEG.map(([x,l])=>({k:x,l:brCap(l),rows:P[x]})),
    acts:`<button class="btn ghost" onclick="shClose();shOpenLesson(${lo})">Book 3 in the Library</button>`});
}
function brCoreOpen(k){
  const mine=lvMine(), P={w:[],r:[],m:[],g:[]};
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
    <button type="button" class="br-pace" onclick="brStudySheet()"><span>Pace</span><span><b>${brSecs(r.nc.s)}</b> a new character${r.nc.own?'':', a guess so far'}</span><span class="rw-r">›</span></button></div>`;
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
function brStudySheet(){
  const L=brStudyDays(BR_STUDY), today=tmToday(), r=sdPace(), dow=(new Date(tmNum(today)*86400000).getUTCDay()+6)%7, t={}; let paper=0;
  L.forEach(d=>{for(const k in d.s.t)t[k]=(t[k]||0)+d.s.t[k];paper+=d.s.paper;});
  const time=Object.keys(SD_KIND).map(k=>({t:SD_KIND[k],v:Math.round((t[k]||0)/60000)})).concat([{t:'On paper',v:paper}]).filter(x=>x.v>0).map(x=>Object.assign(x,{f:sdDur(x.v)}));
  /* eight weeks, Monday to Sunday: new characters, and the time one took where at least five were timed */
  const weeks=[]; for(let i=7;i>=0;i--){const a=tmAdd(today,-dow-7*i), b=tmAdd(a,6); let nc=0; for(let d=a;d<=b&&d<=today;d=tmAdd(d,1))nc+=sdSum(sdDay(d)).nc;
    const c=r.costs.nc.filter(x=>x.day>=a&&x.day<=b), n=c.reduce((q,x)=>q+x.c,0); weeks.push({t:+a.slice(8)+'/'+(+a.slice(5,7)),nc,s:n>=5?sdMean(c):0});}
  const say=(x,k,what)=>homeLine(what+(x.own?'':`<br><span class="small muted">a guess so far: ${x.n} of ${SD_MIN[k]} timed</span>`),brSecs(x.s));
  const cost=brCostly(8), H=brHours(), top=H.parts.slice().sort((a,b)=>b.ok/b.n-a.ok/a.n)[0], none='<div class="small muted">Nothing yet.</div>';
  const m=shHost();
  m.innerHTML=`<div class="modal-card br-sheet br-st"><div class="sheet-h"><b>My study</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="lab">Where the time went · ${BR_STUDY} days</div>${time.length?brBars(time):none}
    <div class="lab dlab">New characters a week</div>${weeks.some(w=>w.nc)?brCols(weeks.map(w=>({t:w.t,v:w.nc,f:w.nc||''}))):none}
    <div class="lab dlab">Your pace</div>${say(r.nc,'nc','A new character')}${say(r.mw,'mw','A new word of characters you know')}${say(r.w,'w','Writing a word you know')}
    ${r.by.map(x=>homeLine('<span class="muted">New characters '+x.t+'</span>',brSecs(x.s))).join('')}
    ${weeks.filter(w=>w.s).length>1?`<div class="small muted" style="margin:12px 0 4px">Minutes a new character took, week by week</div>${brCols(weeks.map(w=>({t:w.t,v:w.s,f:w.s?(w.s/60).toFixed(1):''})))}`:''}
    <div class="lab dlab">What cost the most minutes</div>${cost.length?`<div data-peek>${cost.map(x=>shRow({on:`dcOpen('${x.c}')`,cls:'br-w',t:`<span class="zh">${esc(x.c)}</span><i>${sdStrokes(x.c)} strokes</i>`,d:'in '+[...new Set(x.in.map(w=>w.t.split('（')[0]))].slice(0,3).map(t=>`<span class="zh">${esc(t)}</span>`).join(' · '),r:brSecs(x.s)})).join('')}</div>`:none}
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
    <div class="small muted br-foot">The rings, the wall, the word types and the mastered shelf show it.</div></div>`;
  m.style.display='flex';
}
function brScopeSet(v){brainScope=v;shClose();renderBrain();}
/* the characters of a lesson (its number), a book ('b3') or every book ('all'), each once */
function brCharsOf(k){
  const s=new Set(), add=(lo,hi)=>{for(let l=lo;l<=hi;l++)lessonChars(l).forEach(c=>s.add(c));};
  if(typeof k==='number')add(k,k); else if(k==='all')add(1,MAX_LN); else add(...bookRange(+String(k).slice(1)));
  return [...s];
}
function brTally(chars,csm){
  let known=0,learn=0; chars.forEach(c=>{const st=csm[c]||0;if(st>=3)known++;else if(st>=1)learn++;});
  const n=chars.length; return {n,known,learn,frac:n?known/n:0,lfrac:n?(known+learn)/n:0};
}
function brRings(){
  const csm=charStageMap(), all=brainScope==='all', key=all?'all':'b'+brainScope, tot=brTally(brCharsOf(key),csm);
  const a=shAbout('brainChars','Characters you know',`<p>A ring is a lesson (or a book, when every book is shown). Its dark arc is the characters that hold for three weeks or more; the pale arc is those met and still being learned.</p><p>A character counts once you know it in any word, so later lessons fill in before you reach them. Tap a ring for its characters.</p><p>The wall shows every character or word as a tile: a deeper colour is a stronger memory, and a red dot means it is waiting in your review queue. A character or word is mastered once every card of it holds ${MASTER_S} days or more.</p>`);
  const items=[];
  if(all)BOOKS.forEach(b=>{const m=brTally(brCharsOf('b'+b.n),csm);if(m.n)items.push({k:`'b${b.n}'`,n:'B'+b.n,m,tt:'Book '+b.n});});
  else{const [lo,hi]=bookRange(brainScope);for(let l=lo;l<=hi;l++){const m=lessonMastery(l,csm);if(m.n)items.push({k:l,n:lnInBook(l),m,tt:lnLabel(l)+(LESSON_TITLES[l]?' · '+LESSON_TITLES[l]:''),cur:(S.settings.curLesson||0)===l});}}
  const ring=x=>`<button type="button" class="br-ring${x.cur?' cur':''}${x.m.known?'':' none'}" onclick="brCharsOpen(${x.k})" title="${esc(x.tt)} · ${x.m.known} of ${x.m.n} characters known" aria-label="${esc(x.tt)}: ${x.m.known} of ${x.m.n} characters known">${ring2(x.m,40,4)}<span class="br-ring-n">${x.n}</span><span class="br-ring-p">${Math.round(x.m.frac*100)}%</span></button>`;
  return `<div class="card"><div class="br-h"><div class="lab">Characters you know${a.q}</div>${brScopeBtn()}</div>${a.note}
    <button type="button" class="br-count" onclick="brCharsOpen('${key}')"><span><b data-count="${tot.known}">0</b> of ${tot.n} · ${tot.n?Math.round(tot.frac*100):0}%</span><span class="rw-r">›</span></button>
    <div class="br-rings">${items.map(ring).join('')}</div></div>`;
}
/* the characters behind a ring or the count: known (three weeks or more), learning, not yet */
function brCharsOpen(k){
  const csm=charStageMap(), P={k:[],l:[],n:[]};
  brCharsOf(k).forEach(ch=>{const st=csm[ch]||0, i=COMPONENTS[ch]||{};
    P[st>=3?'k':st>=1?'l':'n'].push({mark:`<span class="tile s${st} zh br-tile">${esc(ch)}</span>`,p:i.p||'',m:(i.g||'').split(',')[0],on:`dcOpen('${ch}')`});});
  const ln=typeof k==='number'?k:0, name=ln?lnLabel(ln):k==='all'?'every book':'Book '+String(k).slice(1);
  brList({t:'Characters · '+name,parts:[{k:'k',l:'Known',rows:P.k},{k:'l',l:'Learning',rows:P.l},{k:'n',l:'Not yet',rows:P.n}],
    acts:ln?`<button class="btn ghost" onclick="shClose();shOpenLesson(${ln})">${lnLabel(ln)} in the Library</button>`:''});
}
function brProgress(){
  const a=shAbout('brainProgress','Progress',`<p>Three bars: the words of Book 3, the Core 1000 (Taiwan’s TBCL levels 1 to 3) and the TOCFL level you are working through, which is the lowest one not yet four-fifths read.</p><p>Each bar is split four ways. <b>Can write</b>: written from memory, well up the ladder. <b>Can read</b>: its reading card is in review, or it was written well. <b>Met</b>: a card of it has started, or class has reached its lesson. <b>Not yet</b>: the rest. Tap a part of a bar for its words.</p><p><b>Pace</b> is how long a new character takes you by the clock: everything it took on the day you met it, shown and first written. Tap it for where your time went.</p>`);
  const c=lvCoreMeter(), lv=brLevel(), b3=brBook3();
  const row=(name,o,fn)=>o&&o.n?`<div class="brbar" role="button" tabindex="0" onclick="${fn('')}"><span class="brbar-h"><b>${name}</b><span>${o.w} can write · ${o.r} can read · ${o.n}</span></span>${brBar(o,BR_SEG,fn)}</div>`:'';
  const q=k=>k?`'${k}'`:'';
  return `<div class="card brbars"><div class="lab">Progress${a.q}</div>${a.note}
    ${row('Book 3',b3,k=>`brBook3Open(${q(k)})`)}${row('Core 1000',c,k=>`brCoreOpen(${q(k)})`)}${row('TOCFL level '+lv.l,{...lv.o,g:lv.o.g+lv.o.a,a:0},k=>`lvLevelOpen(${lv.l},${k?q(k):'null'},1)`)}
    ${lvLegend(BR_SEG)}</div>${brStudy()}
  ${brRings()}
  <div class="rwl">${shRow({on:'brWall()',t:'The wall',d:'every character and word as a tile'})}${shRow({on:'brTypes()',t:'By word type',d:'nouns, verbs and the rest, a ring each'})}</div>`;
}

/* ============ THE WALL (a sheet since v77) ============ */
/* Every character or word of the scope as a tile in the colour of its stage, grouped by stage, lesson, script, word
   type or tone. A tile opens its dictionary entry; a part of the stage bar goes to that stage's tiles. brNarrow is on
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
  if(k==='scope')brainScope=v; else if(k==='show')brainWall=v; else if(k==='group')brainGroup=v; else if(k==='cat')brainCat=v;
  brWallPaint(); if(k==='scope'&&view==='brain')renderBrain();   /* the page behind shows the scope too */
}
function brWallStage(st){
  if(brainGroup!=='stage'){brainGroup='stage';brWallPaint();}
  const g=document.getElementById('brG'+st), c=g&&g.closest('.modal-card'); if(c)c.scrollTop+=g.getBoundingClientRect().top-c.getBoundingClientRect().top-8;
}
function brWallHtml(){
  const isChars=brainWall!=='words', what=isChars?'characters':'words';
  let items=isChars?charModel().sort((a,b)=>a.lesson-b.lesson||a.stage-b.stage)
    :studyWords().map(w=>({...w,stage:wordStage(w.id),due:wordDueNow(w.id),mem:wordMem(w.id)}));
  if(brainScope!=='all'){const [lo,hi]=bookRange(brainScope);items=items.filter(i=>{const l=isChars?i.lesson:i.l;return l>=lo&&l<=hi;});}
  const counts=stageCounts(items), total=items.length;
  const bar='<div class="stagebar">'+counts.map((n,i)=>({n,i})).filter(s=>s.n>0).map(s=>`<button type="button" class="s${s.i} growx" style="flex:${s.n}" title="${STAGE_NAMES[s.i]}: ${s.n}" aria-label="${STAGE_NAMES[s.i]}: ${s.n}" onclick="brWallStage(${s.i})">${s.n/total>.07?s.n:''}</button>`).join('')+'</div>'
    +'<div class="legend">'+counts.map((n,i)=>'<button type="button"'+(n?'':' disabled')+' onclick="brWallStage('+i+')"><span class="sw s'+i+'"></span>'+STAGE_NAMES[i]+' · '+n+'</button>').join('')+'<span><span class="sw due"></span>due now</span></div>';
  const groups=isChars?[['stage','Stage'],['lesson','Lesson'],['simp','Trad ≠ Simp']]:[['stage','Stage'],['lesson','Lesson'],['pos','Word type'],['tone','Tone']];
  if(!groups.some(g=>g[0]===brainGroup))brainGroup='stage';
  const seg=(cap,k,cur,list)=>'<div class="segbar"><span class="cap">'+cap+'</span>'+list.map(v=>'<button class="'+(cur===v[0]?'on':'')+'" aria-pressed="'+(cur===v[0])+'" onclick="brWallSet(\''+k+'\','+(typeof v[0]==='number'?v[0]:'\''+v[0]+'\'')+')">'+v[1]+'</button>').join('')+'</div>';
  const cat=brainCat&&WCATS.find(x=>x[0]===brainCat);
  const ctrl=(cat?shChips([{t:cat[1]+' only',off:"brWallSet('cat',null)"}]):'')
    +seg('Show','show',isChars?'chars':'words',[['chars','Characters'],['words','Words']])
    +seg('Scope','scope',brainScope,BOOKS.map(b=>[b.n,'Book '+b.n]).concat([['all','Everything']]))
    +seg('Group','group',brainGroup,groups);
  function tile(it){   /* a tile opens the dictionary entry of its character or word (js/dict.js) */
    if(isChars)return '<div class="tile zh s'+it.stage+'" title="'+esc(tileTitle(it.ch,it.stage,it.mem,it.due))+'" onclick="dcOpen(\''+it.ch+'\')">'+esc(it.ch)+(it.due?'<span class="dot"></span>':'')+'</div>';
    return '<div class="tile zh s'+it.stage+'" title="'+esc(tileTitle(it.t+' '+it.p,it.stage,it.mem,it.due))+'" onclick="dcOpenWord(\''+it.id+'\')">'+esc(it.t)+(it.due?'<span class="dot"></span>':'')+'</div>';
  }
  const wall=list=>'<div class="wall'+(isChars?'':' words')+'" data-peek>'+list.map(tile).join('')+'</div>';
  const grpHdr=(name,list,note,id)=>'<div class="grp"'+(id?' id="'+id+'"':'')+'><span>'+name+(note?' <span class="gn">· '+note+'</span>':'')+'</span><span class="gn">'+list.length+'</span></div>';
  let groupsHtml='';
  if(brainGroup==='stage'){
    [4,3,2,1,0].forEach(st=>{
      const list=items.filter(i=>i.stage===st);
      if(list.length)groupsHtml+=grpHdr(STAGE_NAMES[st],list,STAGE_DESC[st],'brG'+st)+wall(list);
    });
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
    <div class="br-hero"><b>${counts[4]}</b> of ${total} ${what} mastered · ${total-counts[0]} met so far</div>
    ${bar}${ctrl}${groupsHtml||`<div class="small muted">No ${what} here.</div>`}`;
}

/* ============ v75: THE TIME-LAPSE ============ */
/* The deck from its first recorded day to today on one grid of tiles, a tile per course word in the book's order, as
   S.hist recorded it: a day with no record shows the last one before it, and nothing is drawn before the first.
   Under it, three lines: words met (from the same record), and from the day v75 began recording them, words read and
   words written (S.hist.c, a count per day; nothing is made up for the days before). A lighter line is the words met a
   month earlier. Markers are the term's 聽寫 and lesson tests. */
const TL={day:null,play:0,ws:null,raf:0};
/* the counts recorded for today: [met, can read, can write] over the course's words (names left out) */
function tlCounts(){
  let m=0,r=0,w=0;
  WORDS.forEach(x=>{if(isName(x))return;const s=lvState(x.id);if(s>=1)m++;if(s>=2)r++;if(s===3)w++;});
  return [m,r,w];
}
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
  const col=[0,1,2,3,4].map(k=>cssVar('--s'+k+'bg'));
  g.fillStyle=cssVar('--panel')||'#fff'; g.fillRect(0,0,W,H);
  const pad=Math.max(0.6,cell*0.12);
  ws.forEach((wi,k)=>{const st=s?+(s[wi]||0):0;g.fillStyle=col[st];const x=(k%cols)*cell,y=Math.floor(k/cols)*cell;g.fillRect(x+pad/2,y+pad/2,cell-pad,cell-pad);});
  g.restore();
  return {H,i};
}
/* the three lines (and the lighter one) as an SVG over the span; `n` is where the cursor stands */
function tlLines(sp,n){
  const H=sp.H, Wd=640, Hh=120, span=Math.max(1,sp.z-sp.a), x=d=>((d-sp.a)/span*Wd);
  const ws=tlWords(), met=H.d.map((d,i)=>[tmNum(d),ws.reduce((a,wi)=>a+(+(H.s[i][wi]||0)>=1?1:0),0)]);
  const C=H.c||{}, rec=Object.keys(C).sort().map(d=>[tmNum(d),C[d]]).filter(r=>r[0]>=sp.a&&r[0]<=sp.z);   /* never a point before the first record */
  const read=rec.map(r=>[r[0],r[1][1]]), wrote=rec.map(r=>[r[0],r[1][2]]);
  const ago=met.map(p=>[p[0]+30,p[1]]).filter(p=>p[0]<=sp.z);
  const top=Math.max(1,...met.map(p=>p[1]),...rec.map(r=>r[1][0]));
  const y=v=>Hh-6-v/top*(Hh-16);
  const path=(pts,cls)=>pts.length?`<polyline class="${cls}" points="${pts.map(p=>x(p[0]).toFixed(1)+','+y(p[1]).toFixed(1)).join(' ')}"/>`+(pts.length===1?`<circle class="${cls}" cx="${x(pts[0][0]).toFixed(1)}" cy="${y(pts[0][1]).toFixed(1)}" r="3"/>`:''):'';
  const marks=tlMarks().filter(m=>m[0]>=sp.a&&m[0]<=sp.z).map(m=>`<line class="tl-mk" x1="${x(m[0]).toFixed(1)}" x2="${x(m[0]).toFixed(1)}" y1="0" y2="${Hh}"/>`).join('');
  return `<svg class="tl-lines" viewBox="0 0 ${Wd} ${Hh}" preserveAspectRatio="none">${marks}${path(ago,'tl-ago')}${path(met,'tl-met')}${path(read,'tl-read')}${path(wrote,'tl-write')}<line class="tl-cur" id="tlCur" x1="${x(n).toFixed(1)}" x2="${x(n).toFixed(1)}" y1="0" y2="${Hh}"/></svg>`;
}
function tlCard(){
  const sp=tlSpan(), first=Object.keys((sp&&sp.H.c)||{}).sort()[0];
  const a=shAbout('brainTime','Time-lapse',`<p>The film runs from the first day the app recorded your deck to today. The grid has a tile for every course word, in the book’s order, in the colour of its stage that day; a day with no record shows the last one before it.</p><p>The chart under it: words met, can read and can write. Read and write are recorded a day at a time${first?' from '+tlDayLabel(tmNum(first)):''}; before that the record holds only what was met. The dashed line is the words met a month earlier, and the gold marks are the term’s 聽寫 and lesson tests.</p><p>Tap the chart for a day, and the date or the grid for that day’s words: those that moved up, those that fell back, and each stage.</p>`);
  if(!sp||sp.z-sp.a<1)return `<div class="card"><div class="lab">Time-lapse${a.q}</div>${a.note}<div class="small muted">The film starts tomorrow: each day the app is opened adds a frame.</div></div>`;
  const n=TL.day==null?sp.z:Math.max(sp.a,Math.min(sp.z,TL.day));
  const marks=tlMarks().filter(m=>m[0]>=sp.a&&m[0]<=sp.z), span=sp.z-sp.a;
  return `<div class="card tl" id="tlCard"><div class="br-h"><div class="lab">Time-lapse${a.q}</div><button class="btn ghost sm" onclick="tlSave()">Save as picture</button></div>${a.note}
    <div class="tl-head"><button class="tl-play" id="tlPlay" onclick="tlToggle()" aria-label="Play">${TL.play?'❚❚':'▶'}</button><button type="button" class="tl-day" onclick="tlDaySheet()" title="the words of this day"><b id="tlDate">${tlDayLabel(n)}</b><span class="muted" id="tlNote">${esc(tlNoteFor(n,sp))}</span><span class="rw-r">›</span></button></div>
    <canvas id="tlGrid" class="tl-grid" onclick="tlDaySheet()" title="the words of this day"></canvas>
    <div class="tl-track"><input type="range" id="tlScrub" min="${sp.a}" max="${sp.z}" value="${n}" oninput="tlGo(+this.value)" aria-label="Day">${marks.map(m=>`<i style="left:${((m[0]-sp.a)/span*100).toFixed(2)}%" title="${esc(m[1])}"></i>`).join('')}</div>
    <div class="tl-tap" onclick="tlTap(event)" title="tap a day">${tlLines(sp,n)}</div>
    <div class="tl-leg"><span><i class="tl-met"></i>met</span><span><i class="tl-read"></i>can read</span><span><i class="tl-write"></i>can write</span><span><i class="tl-ago"></i>met, a month before</span><span><i class="tl-mk"></i>聽寫 and tests</span></div>
  </div>`;
}
/* a tap on the chart: the day under the finger is shown on the grid, and its words open */
function tlTap(e){
  const sp=tlSpan(); if(!sp)return;
  const r=e.currentTarget.getBoundingClientRect(), n=Math.max(sp.a,Math.min(sp.z,Math.round(sp.a+(e.clientX-r.left)/Math.max(1,r.width)*(sp.z-sp.a))));
  tlGo(n); tlDaySheet(n);
}
/* the day behind a frame: what the record of that day holds (or the last one before it), the words that moved up or
   fell back since the record before, and the words of each stage */
function tlDaySheet(n){
  const sp=tlSpan(); if(!sp)return;
  if(TL.play)tlToggle();
  if(n==null)n=TL.day==null?sp.z:TL.day;
  const H=sp.H, i=tlSnapAt(sp,n), s=i>=0?H.s[i]:'', prev=i>0?H.s[i-1]:'', C=(H.c||{})[tmStr(n)], mk=tlMarks().filter(x=>x[0]===n).map(x=>x[1]);
  const up=[], down=[], by=[[],[],[],[],[]];
  tlWords().forEach(wi=>{
    const w=WORDS[wi], b=s?+(s[wi]||0):0, a=prev?+(prev[wi]||0):0;
    by[b].push(brWordRow(w,lnLabel(w.l)));
    if(i>0&&b>a)up.push(brWordRow(w,'→ '+STAGE_NAMES[b])); else if(i>0&&b<a)down.push(brWordRow(w,'→ '+STAGE_NAMES[b]));
  });
  const met=by[1].length+by[2].length+by[3].length+by[4].length, own=i>=0&&tmNum(H.d[i])===n;
  const sub=[mk.map(x=>esc(x)).join(' · '),i<0?'Not recorded yet.':met+' words met'+(C?' · '+C[1]+' can read · '+C[2]+' can write':''),
    i>=0&&!own?'No record this day: this is '+tlDayLabel(tmNum(H.d[i]))+', the last one before it.':'',
    i>0?'Moved since '+tlDayLabel(tmNum(H.d[i-1]))+', the record before.':''].filter(Boolean).join('<br>');
  brList({t:tlDayLabel(n),sub,parts:[{k:'up',l:'Moved up',rows:up},{k:'down',l:'Fell back',rows:down}].concat([4,3,2,1,0].map(st=>({k:'s'+st,l:STAGE_NAMES[st],rows:by[st]})))});
}
function tlNoteFor(n,sp){
  const m=tlMarks().find(x=>x[0]===n); if(m)return ' · '+m[1];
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
  g.fillText(met+' words met'+(C?' · '+C[1]+' can read · '+C[2]+' can write':''),24,74);
  tlDraw(cv,sp,n,{ctx:g,w:W-48,x:24,y:head});
  cv.toBlob(b=>{
    if(!b)return; const name='zika-'+tmStr(n)+'.png', f=new File([b],name,{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(()=>{});return;}
    const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);
  },'image/png');
}

/* ============ v75: THE MASTERED SHELF, BY LESSON ============ */
/* ★ words (every card mastered), lesson by lesson, each with the day a write last proved it (a write in the day's set or
   the older books, or ★ in the crash course); a word marked ★ by hand and never written since says "claimed". Since
   v77 the shelf is in the Families view, a row per lesson, and its words are in the row's sheet. */
function brProven(id){
  const c=S.cards[id+':prod']; if(!c)return null;
  const t=tmSt(c); if(t&&t.l)return t.l;
  /* ★ in the crash course is a write from memory too: the card was marked on the day it was written */
  if(S.mtest&&S.mtest.res&&S.mtest.res[id]==='m'&&c.last)return tmDay(c.last);
  if(!c.known&&c.last&&(c.reps||0)>0)return tmDay(c.last);
  if(c.known&&(c.reps||0)>1&&c.last)return tmDay(c.last);
  return null;
}
/* the ★ words of the scope by lesson, newest lesson first */
function brShelfBy(){
  let ws=studyWords(), n=0; const by={};
  if(brainScope!=='all'){const [lo,hi]=bookRange(brainScope);ws=ws.filter(w=>w.l>=lo&&w.l<=hi);}
  ws.forEach(w=>{if(wordMastAt(w.id)||wordStage(w.id)===4){(by[w.l]=by[w.l]||[]).push(w);n++;}});
  return {by,n,ls:Object.keys(by).map(Number).sort((a,b)=>b-a)};
}
/* on the page: the two newest lessons, a row each; a row opens its words, the last row the whole shelf */
function brShelfCard(){
  const a=shAbout('brainShelf','Mastered shelf',`<p>The ★ words: every card of the word holds ${MASTER_S} days or more. They stand by lesson, newest first.</p><p>In a lesson’s sheet each word carries the day a write last proved it. A word marked ★ by hand and not written since says “claimed”.</p>`);
  const sh=brShelfBy(), head=`<div class="br-h"><div class="lab">Mastered shelf${sh.n?' · '+sh.n:''}${a.q}</div>${brScopeBtn()}</div>${a.note}`, SHOW=2;
  if(!sh.n)return `<div class="card">${head}<div class="small muted">Nothing mastered yet in ${brainScope==='all'?'any book':brScopeName()}.</div></div>`;
  return `<div class="card" data-peek>${head}${sh.ls.slice(0,SHOW).map(l=>shRow({on:`brShelfOpen(${l})`,t:lnLabel(l)+(LESSON_TITLES[l]?' · '+esc(LESSON_TITLES[l]):''),d:`<span class="zh">${sh.by[l].slice(0,10).map(w=>esc(w.t)).join(' ')}</span>`,r:String(sh.by[l].length)})).join('')}
    ${sh.ls.length>SHOW?shRow({on:'brShelfOpen()',t:'The whole shelf',d:`${sh.n} words in ${sh.ls.length} lessons`}):''}</div>`;
}
/* a lesson's shelf, or with no lesson the whole shelf of the scope: each word with the day a write last proved it */
function brShelfOpen(l){
  const sh=brShelfBy(), ls=l?[l].filter(x=>sh.by[x]):sh.ls, m=shHost(); let claimed=0;
  const body=ls.map(x=>`<div class="dc-lab">${lnLabel(x)}${LESSON_TITLES[x]?' · '+esc(LESSON_TITLES[x]):''} · ${sh.by[x].length}</div><div class="shchips" data-peek>${sh.by[x].map(w=>{const d=brProven(w.id);if(!d)claimed++;
    return `<button type="button" class="shchip${d?'':' claimed'}" onclick="dcOpenWord('${w.id}')"><b class="zh">${esc(w.t)}</b><i>${d?tlShort(d):'claimed'}</i></button>`;}).join('')}</div>`).join('');
  m.innerHTML=`<div class="modal-card br-sheet"><div class="sheet-h"><b>Mastered shelf · ${l?lnLabel(l):brScopeName()}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="small muted br-sub">The date is the last write that proved it${claimed?`; ${claimed} marked ★ by hand and not written since ${claimed===1?'says':'say'} “claimed”`:''}.</div>${body||'<div class="small muted">Nothing here yet.</div>'}</div>`;
  m.style.display='flex';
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
  const [lo,hi]=brainScope==='all'?[1,MAX_LN]:bookRange(brainScope);
  const ws=WORDS.filter(w=>(!isName(w)||S.settings.includeNames)&&w.l>=lo&&w.l<=hi);
  const bins={}; ws.forEach(w=>{const k=wordCat(w);(bins[k]=bins[k]||[]).push(w);});
  const tiles=WCATS.filter(c=>bins[c[0]]).map(c=>{
    const list=bins[c[0]]; let known=0,learn=0;
    list.forEach(w=>{const st=wordStage(w.id); if(st>=3)known++; else if(st>=1)learn++;});
    const m={n:list.length,frac:known/list.length,lfrac:(known+learn)/list.length};
    return `<button type="button" class="ctile ${brainCat===c[0]?'on':''} ${known?'':'none'}" onclick="brainCat='${c[0]}';brWall('words')" aria-label="${esc(c[1])}: ${known} of ${list.length} known">
      ${ring2(m,46,5)}<span class="ct-b"><b>${esc(c[1])}</b><span class="zh">${c[2]}</span><span class="ct-n">${known}<i>/${list.length}</i></span></span></button>`;
  }).join('');
  const m=shHost();
  m.innerHTML=`<div class="modal-card br-sheet"><div class="sheet-h"><b>By word type · ${brScopeName()}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="small muted br-sub">Known of all, in ${brainScope==='all'?'every book':brScopeName()}. A type opens the wall on its words.</div><div class="cgrid">${tiles}</div></div>`;
  m.style.display='flex'; ringArm(m);
}

/* ---- Sound families (Brain → Families) ---- */
/* the families with a character met: every character of the course under each sound part, most met first */
function phSeries(){
  const csm=charStageMap(), met=new Set(Object.keys(csm));
  const series={}; BCHARS.forEach(ch=>{const c=COMPONENTS[ch];if(c&&c.ph)(series[c.ph]=series[c.ph]||[]).push(ch);});
  return {csm,rows:Object.entries(series).map(([ph,chs])=>({ph,chs,met:chs.filter(c=>met.has(c)).length})).filter(r=>r.chs.length>=2&&r.met>=1).sort((a,b)=>b.met-a.met||b.chs.length-a.chs.length)};
}
/* on the page those with the most met: at most 24 families and 140 tiles (a phone's page stays under two screens
   whichever families lead); the rest are behind the last row */
function phoneticPanel(){
  const a=shAbout('brainFam','Sound families · 聲旁',`<p>Characters that share a sound part usually share a sound. Know one, and the rest come cheap.</p><p>Each group is a family: its sound part, then the course’s characters with it, coloured by how well you know them; the grey ones you have not met yet. Tap a sound part for its family and a drill on its readings, and a character for its dictionary entry.</p>`);
  const F=phSeries(), csm=F.csm, rows=[]; let tiles=0;
  for(const r of F.rows){tiles+=r.chs.length+1;if(rows.length&&(rows.length>=24||tiles>140))break;rows.push(r);}
  if(!rows.length)return `<div class="card"><div class="lab">Sound families · 聲旁${a.q}</div>${a.note}<div class="small muted">None yet: a family shows once one of its characters is met.</div></div>`;
  return `<div class="card"><div class="lab">Sound families · 聲旁${a.q}</div>${a.note}
    <div class="phgrid" data-peek>${rows.map(r=>`<div class="ph"><button class="ph-k zh" onclick="phOpen('${esc(r.ph)}')" title="the ${esc(r.ph)} family: its readings, and a drill">${esc(r.ph)}</button>${r.chs.map(ch=>`<span class="tile s${csm[ch]||0} zh ph-t" title="${esc(ch)}${COMPONENTS[ch]&&COMPONENTS[ch].p?' '+esc(COMPONENTS[ch].p):''}" onclick="dcOpen('${esc(ch)}')">${esc(ch)}</span>`).join('')}</div>`).join('')}</div>
    ${F.rows.length>rows.length?shRow({on:'brFamAll()',t:`All ${F.rows.length} families`,d:'every sound part with a character you have met'}):''}</div>`;
}
function brFamAll(){
  const F=phSeries(), m=shHost();
  m.innerHTML=`<div class="modal-card br-sheet"><div class="sheet-h"><b>Sound families · ${F.rows.length}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="br-list" data-peek>${F.rows.map(r=>shRow({on:`phOpen('${esc(r.ph)}')`,cls:'br-w',mark:`<span class="tile s0 zh br-tile">${esc(r.ph)}</span>`,
      t:`<span class="zh">${r.chs.map(c=>esc(c)).join(' ')}</span>`,d:`${(COMPONENTS[r.ph]||{}).p?tonePinyin(esc(COMPONENTS[r.ph].p))+' · ':''}${r.met} of ${r.chs.length} met`,r:''})).join('')}</div></div>`;
  m.style.display='flex';
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
