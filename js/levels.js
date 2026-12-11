/* Word levels (v71): where each word stands in Taiwan's official lists, the TOCFL map in Brain, the Core 1000, and
   categories. The data is written at build time by tools/import_levels.py (LEVELS: TBCL 2026, with the 八千詞 band of
   each course word) and tools/check_categories.py (CATEGORIES); nothing here calls a server. docs/content.md has the
   rules of the match, docs/decisions.md the choices (11 December 2026).

   A word's state, everywhere in this file: 0 not met · 1 met · 2 can read · 3 can write.
     course word: written well up the ladder (rung 4 or more, last write not a miss) → 3; its reading card in review,
       or a good write → 2; any card started, or its lesson reached in class (shLesson) → 1.
     My word (the Core 1000's gap words among them): its write card on the ladder as above → 3; a reading or
       listening card in review → 2; any card started → 1.
   The Core 1000 is TBCL levels 1 to 3. Its gap words (no course word) come into My words under the topic "Core
   1000" at `coreIntake` a day (default 5), most frequent first, once the day's set is done, as a reading card and a
   listening card: the TOCFL test has no handwriting. They are never in the day's set and never copy a course word.
   His class words (js/classwords.js) come in the same way, by the same function (lvIntake), at `classIntake` a day,
   and before them.
   Parts of speech (v74): the book's own labels, a second row of category chips with a card each; the label shows
   small beside the level chip (lvChipW) and opens its card. */

/* ---------- the lists ---------- */
/* LEVELS.L parsed once: rows (by their index, as CATEGORIES points at them), each form's row (the lowest level where a
   form is listed twice), and `list`: every word once. The list has some words twice (背 bèi and bēi, 得 dé and děi, at
   one level or two); everything that counts or lists words uses `list`, which keeps the first by level, a course
   word's row before a gap row, then the list's order. */
let LVX=null;
function lvIdx(){
  if(LVX)return LVX;
  const rows=[], form={}, mean=(typeof LEVELS!=='undefined'&&LEVELS.m)||{};
  ((typeof LEVELS!=='undefined'&&LEVELS.L)||[]).forEach((s,i)=>{
    const a=String(s).split('|'), r={i,f:a[0].split('／'),p:a[1]||'',lv:+a[2]||0,rk:+a[3]||1e9,cid:a[4]||'',m:mean[i]||''};
    rows.push(r); r.f.forEach(f=>{const o=form[f];if(!o||o.lv>r.lv)form[f]=r;});
  });
  const seen=new Set(), list=rows.filter(r=>r.lv>0).sort((a,b)=>a.lv-b.lv||(!a.cid)-(!b.cid)||a.i-b.i)
    .filter(r=>{if(r.f.some(f=>seen.has(f)))return false;r.f.forEach(f=>seen.add(f));return true;}).sort((a,b)=>a.i-b.i);
  LVX={rows,form,list}; return LVX;
}
const lvPlain=t=>String(t||'').split('（')[0].trim();
/* a course word's TBCL level (0: not in the list) and 八千詞 band (0: not in it) */
function lvCourse(id){const v=typeof LEVELS!=='undefined'&&LEVELS.w&&LEVELS.w[id];return v?{lv:v[0]||0,b:v[1]||0}:{lv:0,b:0};}
/* any word by its characters: its row in the TBCL list, or null */
function lvRow(t){return lvIdx().form[lvPlain(t)]||null;}
function lvOfText(t){const r=lvRow(t);return r?r.lv:0;}
const lvBand=lv=>lv<=0?0:lv<=2?1:lv<=4?2:3;
/* the chip: L1 … L7 in the colour of its band (1–2, 3–4, 5–7); a course word in neither list is "class" */
function lvChipOf(lv,b){
  if(lv)return `<span class="lvc b${lvBand(lv)}" title="TBCL level ${lv}${b?' · 八千詞 '+esc(LEVELS.e[b]||''):''}">L${lv}</span>`;
  if(b)return `<span class="lvc b0" title="not in TBCL · 八千詞 ${esc(LEVELS.e[b]||'')}">${esc(LEVELS.e[b]||'')}</span>`;
  return '<span class="lvc b0" title="class only: in neither official list">class</span>';
}
/* a word as the cards hold it: a course word by its id, one of My words by its characters (no chip when the list does not have it) */
function lvChipW(w){
  if(!w)return '';
  if(w.mine||!byId[w.id]){const lv=lvOfText(w.t);return (lv?lvChipOf(lv,0):'')+lvPosChip(w);}
  const c=lvCourse(w.id); return lvChipOf(c.lv,c.b)+lvPosChip(w);
}

/* ---------- where a word stands ---------- */
function lvMyState(id){
  const c=myDeck().c, wr=c[id+':prod'], t=wr&&wr.t;
  if(t&&t.r>=4&&t.g!==1)return 3;
  if(['rec','lis'].some(m=>c[id+':'+m]&&c[id+':'+m].st==='rev'))return 2;
  if(['rec','lis','prod'].some(m=>c[id+':'+m]&&c[id+':'+m].st!==undefined))return 1;
  return 0;
}
function lvState(id){
  if(S.my&&S.my.w&&S.my.w[id])return lvMyState(id);
  const w=byId[id]; if(!w)return 0;
  const t=tmWordSt(id), rc=S.cards[id+':rec'];
  if(t&&t.r>=4&&t.g!==1)return 3;
  if((rc&&rc.st==='rev')||(t&&t.g>=2))return 2;
  if((rc&&rc.st!==undefined)||t||w.l<=shLesson())return 1;
  return 0;
}
const LV_ST=['not met','met','can read','can write'];
function lvStTag(s){return `<span class="lvst s${s}">${LV_ST[s]}</span>`;}
/* My words by their characters */
function lvMine(){const d=myDeck(), by={};for(const id in d.w)by[lvPlain(d.w[id].t)]=id;return by;}
/* a list entry as the learner holds it: {k:'w'|'r'|'m'|'a'|'g', id, mine} — written, read, met, ahead in the course
   (not met yet), gap (not in the course, and not yet learned through My words) */
function lvEntry(r,mine){
  if(r.cid&&byId[r.cid]){const s=lvState(r.cid);return {k:s===3?'w':s===2?'r':s===1?'m':'a',id:r.cid};}
  const my=r.f.map(f=>mine[f]).find(Boolean);
  if(my){const s=lvMyState(my);if(s)return {k:s===3?'w':s===2?'r':'m',id:my,mine:1};}
  return {k:'g',id:my||'',mine:my?1:0};
}
/* per level: the entries and how they stand */
function lvLevels(maxLv){
  const mine=lvMine(), out=[];
  for(let lv=1;lv<=maxLv;lv++)out[lv]={n:0,w:0,r:0,m:0,a:0,g:0};
  lvIdx().list.forEach(r=>{if(r.lv<1||r.lv>maxLv)return;const e=lvEntry(r,mine), o=out[r.lv];o.n++;o[e.k]++;});
  return out;
}
/* a stacked bar: written, read, met, ahead, gap */
const LV_SEG=[['w','can write'],['r','can read'],['m','met'],['a','ahead in the course'],['g','never met']];
function lvBar(o,segs){
  const n=o.n||1;
  return `<div class="lvbar">${(segs||LV_SEG).filter(([k])=>o[k]).map(([k,l])=>`<i class="k${k}" style="width:${(100*o[k]/n).toFixed(2)}%" title="${o[k]} ${l}"></i>`).join('')}</div>`;
}
function lvLegend(segs){return `<div class="lvleg">${(segs||LV_SEG).map(([k,l])=>`<span><i class="k${k}"></i>${l}</span>`).join('')}</div>`;}

/* ---------- the Core 1000 ---------- */
const LV_CORE_TOPIC='tcore';
/* its gap words, most frequent first */
function lvCoreGaps(){return lvIdx().list.filter(r=>r.lv>=1&&r.lv<=3&&!r.cid).sort((a,b)=>a.rk-b.rk||a.i-b.i);}
function lvCoreAll(){return lvIdx().list.filter(r=>r.lv>=1&&r.lv<=3);}
/* the meter: of the set, written, read, met, never met (ahead and gap together) */
function lvCoreMeter(){
  const mine=lvMine(), o={n:0,w:0,r:0,m:0,a:0,g:0};
  lvCoreAll().forEach(r=>{const e=lvEntry(r,mine);o.n++;o[e.k==='a'?'g':e.k]++;});
  return o;
}
function lvCoreTopic(){
  const d=myDeck(); let t=d.tp.find(x=>x.id===LV_CORE_TOPIC);
  if(!t){t={id:LV_CORE_TOPIC,n:'Core 1000'};d.tp.push(t);}
  return t;
}
/* the gap words still to come: not yet among My words by any of their forms */
function lvCoreWaiting(){const mine=lvMine();return lvCoreGaps().filter(r=>!r.f.some(f=>mine[f]));}
function lvCoreAdd(r){
  lvCoreTopic();
  const d=myDeck(), x=myAdd(r.f[0],r.p,r.m,[LV_CORE_TOPIC]); if(!x||x.dup)return false;
  Object.assign(d.w[x.id],{core:r.i,cd:tmToday(),cm:r.m}); return true;
}
/* The daily intake into My words, one function for both sources: his class words (js/classwords.js), then the Core
   1000. Once the day's set is done, each takes its own daily number of the words it still has to come, each word as
   a reading card that day and a listening card from the next (myModesOf, myQueue). A word counts against its source's
   number on the day it came in (cd), unless it came in by a tap (tap). Run when My words or Brain is drawn and when
   the day's set is finished; nothing comes in twice. Answers how many came in. */
const LV_INTAKE=[
  {set:'classIntake',is:w=>!!w.cls&&!w.tap,waiting:()=>cwWaiting(),add:r=>cwAdd(r)},
  {set:'coreIntake',is:w=>w.core!==undefined,waiting:()=>lvCoreWaiting(),add:r=>lvCoreAdd(r)}];
function lvIntake(){
  let left=1; try{left=tmLeft();}catch(e){} if(left)return 0;
  const d=myDeck(), today=tmToday(); let took=0;
  LV_INTAKE.forEach(src=>{
    const n=S.settings[src.set]??5; if(!n)return;
    let taken=0; for(const id in d.w)if(d.w[id].cd===today&&src.is(d.w[id]))taken++;
    if(taken<n)src.waiting().slice(0,n-taken).forEach(r=>{if(src.add(r))took++;});
  });
  if(took)save(); return took;
}
/* A Core 1000 word keeps the meaning it came in with (cm) until the learner edits it; when a release brings a better
   one (tools/content/core-glosses.txt), an unedited word takes it. Run at start-up (js/boot.js); answers whether
   anything changed. */
function lvCoreFresh(){
  const d=S.my&&S.my.w, rows=lvIdx().rows; if(!d)return false; let n=0;
  for(const id in d){const w=d[id], r=w.core!==undefined&&rows[w.core];
    if(r&&r.m&&w.cm!==undefined&&w.m===w.cm&&r.m!==w.m){w.m=r.m;w.cm=r.m;n++;}}
  return n>0;
}

/* ---------- categories ---------- */
const lvCats=()=>(typeof CATEGORIES!=='undefined'&&CATEGORIES)||[];
const lvCat=k=>lvCats().find(c=>c.k===k)||null;
/* every word of a category, each once: course words, My words found by their characters, the Core 1000's gap words not yet among them */
function lvCatWords(c){
  const out=[], seen=new Set(), mine=lvMine(), rows=lvIdx().rows;
  (c.w||[]).forEach(id=>{const w=byId[id];if(!w||seen.has(w.t))return;seen.add(w.t);out.push({id,t:w.t,p:w.p,m:w.m,src:'course',st:lvState(id),chip:lvChipW(w)});});
  const d=myDeck();
  (c.f||[]).forEach(f=>{const id=mine[f];if(!id||seen.has(f))return;seen.add(f);const w=d.w[id];out.push({id,t:w.t,p:w.p,m:w.m,src:'my',st:lvMyState(id),chip:lvChipW({t:w.t,mine:1})});});
  /* his class words not yet in My words (once their list is here) */
  if(cwReady())(c.f||[]).forEach(f=>{const r=cwOf(f);if(!r||r.cid||seen.has(f))return;seen.add(f);out.push({id:'',t:r.t,p:r.p,m:r.m,src:'class',st:0,chip:lvChipW({t:r.t,mine:1})});});
  /* and My words under a topic of the category's name: how a learner fills a kind of word of his own (Golf) */
  const tp=(d.tp||[]).find(x=>String(x.n||'').trim().toLowerCase()===c.n.toLowerCase());
  if(tp)for(const id in d.w){const w=d.w[id], t=lvPlain(w.t);if(!(w.g||[]).includes(tp.id)||seen.has(t))continue;seen.add(t);out.push({id,t:w.t,p:w.p,m:w.m,src:'my',st:lvMyState(id),chip:lvChipW({t:w.t,mine:1})});}
  (c.g||[]).forEach(i=>{const r=rows[i];if(!r||r.f.some(f=>seen.has(f)))return;seen.add(r.f[0]);out.push({id:'',t:r.f[0],p:r.p,m:r.m,src:'gap',st:0,chip:lvChipOf(r.lv,0)});});
  return out;
}
function lvCatMeter(ws){const o={n:ws.length,w:0,r:0,m:0,a:0,g:0};ws.forEach(x=>{o[['g','m','r','w'][x.st]]++;});return o;}
const LV_CAT_SEG=[['w','can write'],['r','can read'],['m','met'],['g','not met']];
/* the row of category chips, in My words and the Library */
function lvCatBar(){
  const cs=lvCats(); if(!cs.length)return '';
  const row=(cap,list)=>list.length?`<div class="my-chips bar lvcats"><span class="cap">${cap}</span>${list.map(c=>`<button onclick="lvCatOpen('${c.k}')"${c.d?` title="${esc(c.d)}"`:''}>${esc(c.n)}</button>`).join('')}</div>`:'';
  return row('Kinds of word',cs.filter(c=>c.x!=='pos'))+row('Part of speech',cs.filter(c=>c.x==='pos'));
}
/* a category's sheet: its meter, every word with its state and level, and one button */
function lvCatOpen(k){
  const c=lvCat(k); if(!c)return;
  const ws=lvCatWords(c), o=lvCatMeter(ws), course=ws.filter(x=>x.src==='course').length, m=shHost(), pos=c.x==='pos';
  m.dataset.cat=k;
  if(!cwReady()&&(c.f||[]).length)cwLoad().then(ok=>{if(ok&&m.style.display==='flex'&&m.dataset.cat===k)lvCatOpen(k);});
  const row=x=>`<div class="lvrow" onclick="dcOpen('${esc(x.t).replace(/'/g,'')}')"><span class="zh">${esc(x.t)}</span><span class="py">${tonePinyin(esc(x.p||''))}</span><span class="mn">${esc(x.m||'')}</span>${x.chip}${lvStTag(x.st)}</div>`;
  m.innerHTML=`<div class="modal-card lvsheet">
    <div class="sheet-h"><b>${esc(c.n)}${pos?' · '+esc(c.d):''}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    ${pos?lvPosCard(c):''}
    ${ws.length?`${lvBar(o,LV_CAT_SEG)}<div class="small muted" style="margin:4px 0 8px">${ws.length} words · ${o.w+o.r+o.m} met · ${o.w+o.r} can read · ${o.w} can write · ${o.g} not met</div>`
      :`<div class="small muted" style="margin:0 0 8px">Empty for now. Words you put in My words under a topic called “${esc(c.n)}” show here.</div>`}
    <div class="lvlist">${ws.map(row).join('')}</div>
    ${course?`<button class="btn big" style="margin-top:12px" onclick="lvCatDrill('${c.k}')">${pos?'Drill this kind':'Drill this category'}</button>
      <div class="small muted" style="margin-top:4px;text-align:center">Its ${course} course word${course===1?'':'s'}: recognition first, then a 聽寫 rehearsal.</div>`:''}
    ${c.q?`<button class="btn ghost" style="margin-top:8px;width:100%" onclick="lvQuiz('${c.k}')">Which is right? · five</button>`:''}</div>`;
  m.style.display='flex';
}
/* ---------- parts of speech (v74) ---------- */
/* the book's label of a word: a course word's own (or the one tools/content/course-pos.txt gives it, through its
   category); otherwise the label of the class word or Core 1000 word with its characters; '' when there is none */
let LVP=null;
function lvPosIdx(){
  if(LVP)return LVP;
  const id={}, form={}, rows=lvIdx().rows;
  lvCats().filter(c=>c.x==='pos').forEach(c=>{
    (c.w||[]).forEach(i=>{if(!id[i])id[i]=c.n;});
    (c.f||[]).forEach(f=>{if(!form[f])form[f]=c.n;});
    (c.g||[]).forEach(i=>{const r=rows[i];if(r)r.f.forEach(f=>{if(!form[f])form[f]=c.n;});});
  });
  LVP={id,form}; return LVP;
}
function lvPosOf(w){
  if(!w)return '';
  if(!w.mine&&w.id&&byId[w.id])return byId[w.id].pos||lvPosIdx().id[w.id]||'';
  return lvPosIdx().form[lvPlain(w.t)]||'';
}
/* the label, small, beside the level chip: a tap opens its card */
function lvPosChip(w){
  const p=lvPosOf(w); if(!p||!lvCat('pos-'+p))return '';
  return `<span class="lvpos" role="button" tabindex="0" title="${esc(p)}: what kind of word · tap for its card" onclick="event.stopPropagation();lvCatOpen('pos-${p}')" onkeydown="if(event.key==='Enter'){event.stopPropagation();lvCatOpen('pos-${p}')}">${esc(p)}</span>`;
}
/* its card: what it is, two words he knows, the rule, and the mistake the rule prevents */
function lvPosCard(c){
  return `<div class="lvposcard"><div><span class="k">You know</span>${String(c.e||'').split(/\s+/).filter(Boolean).map(t=>dcZh(t)).join(' · ')}</div>
    <div><span class="k">The rule</span>${dcZh(c.r||'')}</div><div class="trap"><span class="k">It prevents</span>${dcZh(c.t||'')}</div></div>`;
}
/* "which is right?": five of the label's items, two sentences each, one of them wrong. Nothing is stored. */
let LVQ=null;
function lvQuiz(k){
  const c=lvCat(k); if(!c||!c.q)return;
  const a=c.q.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  const qs=a.slice(0,5).map(([a,b])=>({a,b,sw:Math.random()<.5}));
  LVQ={k,qs,i:0,pick:-1,ok:0}; lvQuizRender();
}
function lvQuizRender(){
  const c=lvCat(LVQ.k), m=shHost(); m.dataset.cat='';
  const head=`<div class="sheet-h"><b>Which is right? · ${esc(c.n)}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>`;
  if(LVQ.i>=LVQ.qs.length){
    shCard(m,`${head}<div class="lvq-score">${LVQ.ok} / ${LVQ.qs.length}</div>
      <div class="small muted" style="text-align:center;margin-bottom:12px">${dcZh(c.r||'')}</div>
      <button class="btn big" onclick="lvQuiz('${c.k}')">Five more</button>
      <button class="btn ghost" style="margin-top:8px;width:100%" onclick="lvCatOpen('${c.k}')">Back to ${esc(c.n)}</button>`);
    m.style.display='flex'; return;
  }
  const q=LVQ.qs[LVQ.i], opts=q.sw?[q.b,q.a]:[q.a,q.b], done=LVQ.pick>=0, right=done&&opts[LVQ.pick]===q.a;
  shCard(m,`${head}<div class="small muted" style="margin-bottom:8px">${LVQ.i+1} of ${LVQ.qs.length} · one of them is wrong</div>
    <div class="lvq">${opts.map((o,i)=>`<button class="zh${done?(o===q.a?' right':LVQ.pick===i?' wrong':''):''}"${done?' disabled':''} onclick="lvQuizPick(${i})">${esc(o)}</button>`).join('')}</div>
    ${done?`<div class="why ${right?'ok':'bad'}"><b>${right?'✓':'✗'}</b> ${dcZh(c.r||'')}</div>
      <button class="btn big" style="margin-top:12px" onclick="LVQ.i++;LVQ.pick=-1;lvQuizRender()">${LVQ.i+1<LVQ.qs.length?'Next':'See how it went'}</button>`
      :`<div class="why hold" aria-hidden="true"><b>✓</b> ${dcZh(c.r||'')}</div><button class="btn big hold" style="margin-top:12px" tabindex="-1" aria-hidden="true">Next</button>`}`);
  m.style.display='flex';
}
function lvQuizPick(i){
  if(!LVQ||LVQ.pick>=0)return;
  const q=LVQ.qs[LVQ.i], opts=q.sw?[q.b,q.a]:[q.a,q.b]; LVQ.pick=i; if(opts[i]===q.a)LVQ.ok++;
  lvQuizRender();
}
/* recognition on the category's class words; its end offers the 聽寫 rehearsal of the same words (js/drills.js) */
let drillCat='';
function lvCatDrill(k){shClose();drillCat=k;drillScope='cat';dq=null;go('drill');startDrill('rec');}
const lvCatName=()=>{const c=lvCat(drillCat);return c?c.n:'a category';};

/* ---------- the TOCFL dates (in the term schedule: tocfl, tocfl2, tocflReg, tocflReg2) ---------- */
const LV_TOCFL={tocfl:'2027-05-15',tocfl2:'2027-05-16',tocflReg:'2027-04-05',tocflReg2:'2027-04-16'};
function lvDay(s){return tmIsDay(s)?s:'';}
function lvDates(){const T=tmGet();return {d:lvDay(T.tocfl),d2:lvDay(T.tocfl2)||lvDay(T.tocfl),r:lvDay(T.tocflReg),r2:lvDay(T.tocflReg2)||lvDay(T.tocflReg)};}
function lvSpan(a,b){
  const mon=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], A=new Date(tmNum(a)*864e5), B=new Date(tmNum(b)*864e5);
  if(a===b)return A.getUTCDate()+' '+mon[A.getUTCMonth()];
  return A.getUTCMonth()===B.getUTCMonth()?A.getUTCDate()+'–'+B.getUTCDate()+' '+mon[A.getUTCMonth()]:A.getUTCDate()+' '+mon[A.getUTCMonth()]+' – '+B.getUTCDate()+' '+mon[B.getUTCMonth()];
}
/* for Today's "Coming up", from 30 days out: {day, kind:'tocfl', name, sub} */
function lvEvents(today){
  const D=lvDates(), out=[], near=day=>tmNum(day)-tmNum(today)<=30;
  if(D.r&&today<D.r&&near(D.r))out.push({day:D.r,kind:'tocfl',name:'TOCFL registration opens',sub:'open '+lvSpan(D.r,D.r2)});
  else if(D.r&&today>=D.r&&today<=D.r2)out.push({day:D.r2,kind:'tocfl',name:'TOCFL registration closes',sub:'open '+lvSpan(D.r,D.r2)});
  if(D.d&&today<=D.d2&&near(D.d))out.push({day:D.d,kind:'tocfl',name:'TOCFL test',sub:'listening and reading · '+lvSpan(D.d,D.d2)});
  return out;
}
/* the line at the top of Brain → TOCFL */
function lvTopLine(){
  const D=lvDates(), today=tmToday();
  if(!D.d)return '<div class="small muted">No TOCFL date in the term schedule (Settings → Term schedule).</div>';
  const left=tmNum(D.d)-tmNum(today);
  return `<div class="lvtop"><b>TOCFL · listening and reading · ${lvSpan(D.d,D.d2)}</b><span>${left>0?left+' day'+(left===1?'':'s')+' left':left===0?'today':'done'}</span></div>
    ${D.r?`<div class="small muted">Registration ${lvSpan(D.r,D.r2)}${today<D.r?' · opens in '+(tmNum(D.r)-tmNum(today))+' days':today<=D.r2?' · open now':''}</div>`:''}`;
}

/* ---------- Brain → TOCFL ---------- */
let lvOpenLv=0;
function lvBrain(el,ctrl){
  const took=lvIntake(); if(took)try{myBadge();}catch(e){}
  const L=lvLevels(5), core=lvCoreMeter(), waiting=lvCoreWaiting().length, per=S.settings.coreIntake??5;
  const lvRowsH=[1,2,3,4,5].map(lv=>{const o=L[lv];
    return `<button class="lvlv${lvOpenLv===lv?' on':''}" onclick="lvOpenLv=lvOpenLv===${lv}?0:${lv};renderBrain()" aria-expanded="${lvOpenLv===lv}">
      <span class="lvn">L${lv}</span><span class="lvb">${lvBar(o)}<span class="small muted">${o.n} words · ${o.w+o.r+o.m} met · ${o.w+o.r} can read · ${o.w} can write · ${o.a} ahead · ${o.g} never met</span></span></button>
      ${lvOpenLv===lv?lvLevelLists(lv):''}`;}).join('');
  /* Book 3's lessons, each a bar of its words by level */
  const b3=BOOKS.find(b=>b.n===3), lessons=[];
  if(b3)for(let l=b3.first;l<b3.first+b3.count;l++)if(LESSON_WORDS[l]&&LESSON_WORDS[l].length)lessons.push(l);
  const lsH=lessons.map(l=>{
    const ws=LESSON_WORDS[l].filter(w=>!isName(w)), by=[0,0,0,0,0,0,0,0];
    ws.forEach(w=>{by[lvCourse(w.id).lv]++;});
    const segs=[1,2,3,4,5,6,7].filter(v=>by[v]).map(v=>`<i class="b${lvBand(v)} lv${v}" style="width:${(100*by[v]/ws.length).toFixed(2)}%" title="L${v}: ${by[v]}">${by[v]/ws.length>=.12?'L'+v:''}</i>`).join('')
      +(by[0]?`<i class="b0" style="width:${(100*by[0]/ws.length).toFixed(2)}%" title="class only: ${by[0]}">${by[0]/ws.length>=.16?'class':''}</i>`:'');
    return `<div class="lvles"><span class="lvl">${esc(lnLabel(l))}</span><span class="lvb"><span class="lvbar lvlev">${segs}</span><span class="small muted">${ws.length} words · ${by[0]} class only</span></span></div>`;
  }).join('');
  el.innerHTML=ctrl+`
  <div class="card">${lvTopLine()}</div>
  <div class="card"><div class="lab">Core 1000 · TBCL levels 1–3</div>
    ${lvBar(core,LV_CAT_SEG)}
    <div class="row spread" style="margin-top:4px;gap:8px;flex-wrap:wrap"><span class="small muted">${core.n} words · ${core.w+core.r+core.m} met · ${core.w+core.r} can read · ${core.w} can write · ${core.g} never met</span>
      <span class="small muted">${waiting?waiting+' not taught in class are waiting · '+(per?per+' a day join My words once today’s set is done':'none join (Settings → Card strategy)'):'every word not taught in class is in My words'}</span></div>
    ${myIds().some(id=>myDeck().w[id].core!==undefined)?`<div style="margin-top:8px"><button class="btn sm ghost" onclick="MY.tp='${LV_CORE_TOPIC}';go('my')">Core 1000 in My words</button></div>`:''}</div>
  <div class="card"><div class="lab">TBCL levels 1–5 · tap one for its words</div>${lvLegend()}<div class="lvlevels">${lvRowsH}</div></div>
  ${lsH?`<div class="card"><div class="lab">Where my NTNU words fall · Book 3</div>
    <div class="lvleg"><span><i class="b1"></i>L1–2</span><span><i class="b2"></i>L3–4</span><span><i class="b3"></i>L5–7</span><span><i class="b0"></i>class only</span></div>${lsH}</div>`:''}
  <div class="card"><div class="lab">Kinds of word</div>${lvCats().map(c=>{const ws=lvCatWords(c), o=lvCatMeter(ws);
    return `<button class="lvcat" onclick="lvCatOpen('${c.k}')"><span class="lvl">${esc(c.n)}</span><span class="lvb">${ws.length?lvBar(o,LV_CAT_SEG):'<span class="small muted">empty</span>'}</span><span class="small muted">${ws.length?o.w+o.r+o.m+' / '+ws.length:''}</span></button>`;}).join('')}</div>
  <div class="small muted" style="margin:4px 2px 12px">Levels: 《TBCL華語文詞表2026修訂版》, 國家教育研究院, CC BY 4.0 (Settings → About).</div>`;
}
/* a level's words: mine (with the lesson and the state) and those not met yet */
function lvLevelLists(lv){
  const mine=lvMine(), have=[], not=[];
  lvIdx().list.forEach(r=>{if(r.lv!==lv)return;const e=lvEntry(r,mine);(e.k==='a'||e.k==='g'?not:have).push({r,e});});
  const name=x=>esc(x.r.f[0]);
  const hv=have.map(x=>{const w=x.e.mine?myDeck().w[x.e.id]:byId[x.e.id], where=x.e.mine?'My words':esc(lnLabel(w.l)), s={w:3,r:2,m:1}[x.e.k];
    return `<div class="lvrow" onclick="dcOpen('${name(x)}')"><span class="zh">${name(x)}</span><span class="py">${tonePinyin(esc(x.r.p))}</span><span class="mn">${where}</span>${lvStTag(s)}</div>`;}).join('');
  const LIM=240, nt=not.slice(0,LIM).map(x=>`<span class="lvz zh${x.e.k==='a'?' ahead':''}" onclick="dcOpen('${name(x)}')" title="${x.e.k==='a'?'in a later lesson':'not in the course'}">${name(x)}</span>`).join('');
  return `<div class="lvopen"><div class="dc-lab">Mine · ${have.length}</div><div class="lvlist">${hv||'<div class="small muted">None yet.</div>'}</div>
    <div class="dc-lab" style="margin-top:8px">Not met yet · ${not.length}</div><div class="lvzs">${nt}${not.length>LIM?`<span class="small muted"> … and ${not.length-LIM} more</span>`:''}</div></div>`;
}

if(typeof zikaWhole==='function')zikaWhole();
