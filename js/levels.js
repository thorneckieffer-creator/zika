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
function lvChipW(w,noPos){
  if(!w)return '';
  const pc=noPos?'':lvPosChip(w);
  if(w.mine||!byId[w.id]){const lv=lvOfText(w.t);return (lv?lvChipOf(lv,0):'')+pc;}
  const c=lvCourse(w.id); return lvChipOf(c.lv,c.b)+pc;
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
/* a list entry as the learner holds it: {k:'w'|'r'|'m'|'a'|'g', id, mine, my} — written, read, met, ahead in the
   course (not met yet), gap (not in the course, and not yet learned through My words). `my` is his word in My words
   with these characters, when he has one. A word he learned there before the course came to teach it (v79: 它 from
   the Core 1000, 期中考 from class) keeps that record: where he stands is the better of the two, and the entry is
   his word (`mine`) when that one is ahead. */
function lvEntry(r,mine){
  const my=r.f.map(f=>mine[f]).find(Boolean)||'', ms=my?lvMyState(my):0, kOf=s=>s===3?'w':s===2?'r':'m';
  if(r.cid&&byId[r.cid]){const s=lvState(r.cid);return ms>s?{k:kOf(ms),id:my,mine:1,my}:{k:s?kOf(s):'a',id:r.cid,my};}
  if(ms)return {k:kOf(ms),id:my,mine:1,my};
  return {k:'g',id:my,mine:my?1:0,my};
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
/* ---------- the list "Core 1000", in My words (v77) ---------- */
/* a word of My words that this list holds (it shows here, not in "My own"): one that came in from the Core 1000 and still has its characters */
let LVCF=null;
function lvCoreIs(w){
  if(!w||w.core===undefined)return false;
  if(!LVCF)LVCF=new Set(lvCoreAll().flatMap(r=>r.f));
  return LVCF.has(lvPlain(w.t));
}
/* its row on the first view of My words */
function lvCoreHomeRow(){
  const c=lvCoreMeter(); if(!c.n)return '';
  return shRow({on:'lvCoreShow()',cls:'my-src my-core',t:'Core 1000 · '+myNum(c.n),d:`${c.w} can write · ${c.r} can read · ${c.m} met`+myThin(c.w+c.r+c.m,c.n)});
}
const LVC={q:'',open:'',n:60};   /* the list's search box, the group that is open ('in', 'wait', 'course'), and how many of its rows show */
function lvCoreShow(){MY.mode='core';MY.tp=null;myFilterReset();LVC.q='';LVC.open='';LVC.n=60;renderMy();window.scrollTo(0,0);}
/* every word of the Core 1000 as the list holds it: {r: its row, e: how the learner holds it (lvEntry), st: 0 not met … 3 can write} */
function lvCoreRows(){const mine=lvMine();return lvCoreAll().map(r=>{const e=lvEntry(r,mine);return {r,e,st:{w:3,r:2,m:1,a:0,g:0}[e.k]};});}
const lvCoreCourse=x=>x.r.cid&&byId[x.r.cid]?byId[x.r.cid]:null;
/* a row the list shows: the search box, then the filter (where it stands, kind of word, part of speech) */
function lvCoreHit(x){
  const f=LVC.q.trim().toLowerCase(), c=lvCoreCourse(x);
  if(f){const p=c?c.p:x.r.p, plain=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/\s/g,'');
    if(!((x.r.f.join(' ')+' '+p+' '+(c?c.m:x.r.m)).toLowerCase().includes(f)||plain(p).includes(f.replace(/\s/g,''))))return false;}
  if(MY.st!==null&&x.st!==MY.st)return false;
  return [MY.kind,MY.pos].every(k=>{if(!k)return true;const cat=lvCat(k);return !!cat&&lvCatHolds(cat,c?x.r.cid:'',x.r.f);});
}
function lvCoreShown(){return lvCoreRows().filter(lvCoreHit);}
function lvCoreRender(host){
  const c=lvCoreMeter(), per=S.settings.coreIntake??5, waiting=lvCoreWaiting().length;
  const A=shAbout('myCore','The Core 1000',`<p>The Core 1000 is the words of TBCL levels 1 to 3, Taiwan’s official list for the first TOCFL bands. Most of them are taught in the course.</p>
    <p>Those the course does not teach come into My words by the daily number once the day’s set is done, most frequent first: a reading card that day and a listening card from the next. They have no writing card, as the TOCFL has no handwriting, and they are never in Today’s numbers. The gear opens the daily number; 0 stops them.</p>
    <p>The bar, left to right: can write · can read · met · not met. Tap a part of it, or a count, for those words.</p>`);
  host.innerHTML=`<div class="my-head"><div><div class="small"><span class="link" role="button" tabindex="0" onclick="myBack()">← My words</span></div><h1>Core 1000${A.q}${shGear('stratCard','Core 1000 words a day')}</h1></div></div>${A.note}
    <div class="card my-meter">${myBar(c,LV_CAT_SEG)}${myCounts(c,[[c.w,'can write',3],[c.r,'can read',2],[c.m,'met',1]])}
      <div class="small muted">${waiting?myNum(waiting)+' waiting · '+(per?per+' a day come in, most frequent first':'none come in by themselves'):'Every word not taught in class is in My words'}</div></div>
    <div class="my-tools"><input class="search" id="lvQ" placeholder="Search characters, pinyin or meaning" value="${esc(LVC.q).replace(/"/g,'&quot;')}" oninput="LVC.q=this.value;LVC.n=60;lvCoreListOnly()">
      <button class="btn sm ghost" onclick="myFilterSheet()">Filter</button></div>
    ${myFilterChips()}
    <div id="lvCoreList">${lvCoreList()}</div>`;
}
function lvCoreListOnly(){const el=document.getElementById('lvCoreList');if(el)el.innerHTML=lvCoreList();}
function lvCoreOpen(k){LVC.open=LVC.open===k?'':k;LVC.n=60;lvCoreListOnly();}
/* With nothing typed and no filter: three rows that open in place, what is in My words (newest first), what is
   waiting (in the order it will come in) and what the course teaches (by lesson). With a search or a filter: the
   words that match. A long list shows sixty rows and "Show more". */
function lvCoreList(){
  const all=lvCoreShown(), d=myDeck();
  const row=x=>{const c=lvCoreCourse(x);return myRow('#'+x.r.i,x.r.f[0],c?c.p:x.r.p,c?c.m:x.r.m);};
  const some=xs=>xs.slice(0,LVC.n).map(row).join('')+(xs.length>LVC.n?shRow({on:'LVC.n+=60;lvCoreListOnly()',cls:'my-more',t:'Show more',d:myNum(xs.length-LVC.n)+' more',r:''}):'');
  if(LVC.q.trim()||myFilterOn())
    return all.length?`<div class="small muted my-line">${myCountLine(all.length,lvCoreAll().length)}</div><div class="rwl" data-peek>${some(all)}</div>`:'<div class="small muted my-none">No match.</div>';
  /* a word that came into My words from this list stays under "In My words" when the course comes to teach it */
  const per=S.settings.coreIntake??5, at=x=>(d.w[x.e.my]||{}).at||0, inMy=x=>!!x.e.my&&(!lvCoreCourse(x)||lvCoreIs(d.w[x.e.my]));
  const G=[['in','In My words',all.filter(inMy).sort((a,b)=>at(b)-at(a)),'read, and heard from the day after; newest first'],
    ['wait','Waiting',all.filter(x=>!lvCoreCourse(x)&&!x.e.my).sort((a,b)=>a.r.rk-b.r.rk||a.r.i-b.r.i),per?per+' a day once the day’s set is done':'none come in: the daily number is 0'],
    ['course','Taught in the course',all.filter(x=>lvCoreCourse(x)&&!inMy(x)).sort((a,b)=>lvCoreCourse(a).l-lvCoreCourse(b).l||a.r.i-b.r.i),'by lesson']];
  return G.map(([k,t,xs,line])=>{const open=LVC.open===k;
    return `<div class="rwl"${open?' data-peek':''}>${shRow({cls:'lv-grp',on:`lvCoreOpen('${k}')`,t:t+' · '+myNum(xs.length),d:line,r:`<span class="chev">${open?'▾':'▸'}</span>`})}${open?(xs.length?some(xs):'<div class="small muted my-none">None yet.</div>'):''}</div>`;
  }).join('');
}

/* ---------- categories ---------- */
const lvCats=()=>(typeof CATEGORIES!=='undefined'&&CATEGORIES)||[];
const lvCat=k=>lvCats().find(c=>c.k===k)||null;
/* every word of a category, each once: course words, My words found by their characters, the Core 1000's gap words not yet among them */
function lvCatWords(c){
  const out=[], seen=new Set(), mine=lvMine(), rows=lvIdx().rows, np=c.x==='pos';   /* a label's own sheet does not repeat the label on each row */
  (c.w||[]).forEach(id=>{const w=byId[id];if(!w||seen.has(w.t))return;seen.add(w.t);const my=mine[lvPlain(w.t)];
    out.push({id,t:w.t,p:w.p,m:w.m,src:'course',st:Math.max(lvState(id),my?lvMyState(my):0),chip:lvChipW(w,np)});});
  const d=myDeck();
  (c.f||[]).forEach(f=>{const id=mine[f];if(!id||seen.has(f))return;seen.add(f);const w=d.w[id];out.push({id,t:w.t,p:w.p,m:w.m,src:'my',st:lvMyState(id),chip:lvChipW({t:w.t,mine:1},np)});});
  /* his class words not yet in My words (once their list is here) */
  if(cwReady())(c.f||[]).forEach(f=>{const r=cwOf(f);if(!r||r.cid||seen.has(f))return;seen.add(f);out.push({id:'',t:r.t,p:r.p,m:r.m,src:'class',st:0,chip:lvChipW({t:r.t,mine:1},np)});});
  /* and My words under a topic of the category's name: how a learner fills a kind of word of his own (Golf) */
  const tp=(d.tp||[]).find(x=>String(x.n||'').trim().toLowerCase()===c.n.toLowerCase());
  if(tp)for(const id in d.w){const w=d.w[id], t=lvPlain(w.t);if(!(w.g||[]).includes(tp.id)||seen.has(t))continue;seen.add(t);out.push({id,t:w.t,p:w.p,m:w.m,src:'my',st:lvMyState(id),chip:lvChipW({t:w.t,mine:1},np)});}
  (c.g||[]).forEach(i=>{const r=rows[i];if(!r||r.f.some(f=>seen.has(f)))return;seen.add(r.f[0]);out.push({id:'',t:r.f[0],p:r.p,m:r.m,src:'gap',st:0,chip:lvChipOf(r.lv,0)});});
  return out;
}
/* is a word of a category? a course word by its id; any other by its characters (forms: the ways it is written),
   against the category's own forms and its Core 1000 rows. What the filter of My words asks (js/my-words.js). */
const LVH={};
function lvCatHolds(c,cid,forms){
  const s=LVH[c.k]||(LVH[c.k]=(()=>{const rows=lvIdx().rows, f=new Set(c.f||[]);(c.g||[]).forEach(i=>{const r=rows[i];if(r)r.f.forEach(x=>f.add(x));});return {w:new Set(c.w||[]),f};})());
  return cid?s.w.has(cid):(forms||[]).some(x=>s.f.has(x));
}
function lvCatMeter(ws){const o={n:ws.length,w:0,r:0,m:0,a:0,g:0};ws.forEach(x=>{o[['g','m','r','w'][x.st]]++;});return o;}
const LV_CAT_SEG=[['w','can write'],['r','can read'],['m','met'],['g','not met']];
/* the row of category chips, in My words and the Library */
function lvCatBar(){
  const cs=lvCats(); if(!cs.length)return '';
  const row=(cap,list)=>list.length?`<div class="my-chips bar lvcats"><span class="cap">${cap}</span>${list.map(c=>`<button onclick="lvCatOpen('${c.k}')"${c.d?` title="${esc(c.d)}"`:''}>${lvCatHtml(c)}</button>`).join('')}</div>`:'';
  return row('Kinds of word',cs.filter(c=>c.x!=='pos'))+row('Part of speech',cs.filter(c=>c.x==='pos'));
}
/* a category's sheet: its meter, every word with its state and level, and one button */
function lvCatOpen(k){
  const c=lvCat(k); if(!c)return;
  const ws=lvCatWords(c), o=lvCatMeter(ws), course=ws.filter(x=>x.src==='course'&&drAsks(byId[x.id])).length, m=shFront(), pos=c.x==='pos';   /* the words its drill takes (drillWords) */
  m.dataset.cat=k;
  if(!cwReady()&&(c.f||[]).length)cwLoad().then(ok=>{if(ok&&m.style.display==='flex'&&m.dataset.cat===k)lvCatOpen(k);});
  const row=x=>`<div class="lvrow" onclick="dcOpen('${esc(x.t).replace(/'/g,'')}')"><span class="zh">${esc(x.t)}</span><span class="py">${tonePinyin(esc(x.p||''))}</span><span class="mn">${esc(x.m||'')}</span>${x.chip}${lvStTag(x.st)}</div>`;
  m.innerHTML=`<div class="modal-card lvsheet">
    <div class="sheet-h"><b>${pos?lvPosHtml(c.n):esc(c.n)}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    ${pos?`<div class="small muted lv-posd">${esc(c.d)} · <button type="button" class="link" onclick="pgOpen('${c.n}')">Its page in Parts of speech</button></div>${lvPosCard(c)}`:''}
    ${ws.length?`${lvBar(o,LV_CAT_SEG)}<div class="small muted" style="margin:4px 0 8px">${ws.length} words · ${o.w} can write · ${o.r} can read · ${o.m} met · ${o.g} not met</div>`
      :`<div class="small muted" style="margin:0 0 8px">Empty for now. Words you put in My words under a topic called “${esc(c.n)}” show here.</div>`}
    <div class="lvlist" data-peek>${ws.map(row).join('')}</div>
    ${course?`<button class="btn big" style="margin-top:12px" onclick="lvCatDrill('${c.k}')">${pos?'Drill this kind':'Drill this category'}</button>
      <div class="small muted" style="margin-top:4px;text-align:center">Its ${course} course word${course===1?'':'s'}: recognition first, then a 聽寫 rehearsal.</div>`:''}
    ${lvQuizItems(c).length?`<button class="btn ghost" style="margin-top:8px;width:100%" onclick="lvQuiz('${c.k}')">Which is right? · ${Math.min(5,lvQuizItems(c).length)}</button>`:''}</div>`;
  m.style.display='flex';
  if(pos&&!pgReady())pgLoad().then(ok=>{if(ok&&m.style.display==='flex'&&m.dataset.cat===k)lvCatOpen(k);});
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
  return `<span class="lvpos" role="button" tabindex="0" title="${esc(lvPosText(p,1))}: what kind of word · tap for its card" onclick="event.stopPropagation();lvCatOpen('pos-${p}')" onkeydown="if(event.key==='Enter'){event.stopPropagation();lvCatOpen('pos-${p}')}">${lvPosHtml(p)}</span>`;
}
/* ---------- parts of speech in plain English (v78, prompt 9 part 1) ----------
   The book's codes stay (his teacher and the book use them); the English name is the front door. How a label reads is
   S.settings.posShow: 'both' (the default, "Adjective · Vs"), 'en' or 'code' (Settings → Look & feel). */
const LV_POS_EN={N:'Noun',V:'Action verb',Vi:'Action verb, no object','V-sep':'Splitting verb',Vs:'Adjective','Vs-attr':'Adjective, only before a noun',
  'Vs-pred':'Adjective, only after the subject',Vst:'Feeling or state verb',Vp:'Change verb',Vpt:'Change verb with an object',Vaux:'Helper verb',
  Adv:'Adverb',Conj:'Linking word',Prep:'Preposition',M:'Measure word',Det:'Pointing word',Ptc:'Particle',Ph:'Set phrase',
  'Vp-sep':'Splitting change verb','Vs-sep':'Splitting adjective'};
const LV_POS_HINT={'V-sep':'a verb and its object in one word',Vst:'takes an object',Vp:'happens in an instant',Det:'this, that, every'};
/* the way English groups them; a group of one kind is a choice of its own, a group of several opens to its kinds */
const LV_POS_GROUPS=[['Nouns',['N']],['Verbs',['V','Vi','V-sep','Vst','Vp','Vpt','Vp-sep','Vaux']],['Adjectives',['Vs','Vs-attr','Vs-pred','Vs-sep']],
  ['Adverbs',['Adv']],['Small words',['Prep','Conj','M','Det','Ptc']],['Set phrases',['Ph']]];
const lvPosGroup=p=>Math.max(0,LV_POS_GROUPS.findIndex(g=>g[1].includes(p)));
function lvPosMode(){const m=S.settings.posShow;return m==='en'||m==='code'?m:'both';}
/* a label as text (both: always the two, for a title) and as the page shows it */
function lvPosText(p,both){
  const en=LV_POS_EN[p]; if(!p||!en)return p||'';
  const m=both?'both':lvPosMode(); return m==='code'?p:m==='en'?en:en+' · '+p;
}
function lvPosHtml(p){
  const en=LV_POS_EN[p]; if(!p||!en)return esc(p||'');
  const m=lvPosMode(); return m==='code'?esc(p):m==='en'?esc(en):`${esc(en)}<span class="posc"> · ${esc(p)}</span>`;
}
/* a category's name as shown: a label of the row "Part of speech" in English (its n is the book's code) */
const lvCatText=c=>c.x==='pos'?lvPosText(c.n):c.n;
const lvCatHtml=c=>c.x==='pos'?lvPosHtml(c.n):esc(c.n);
/* the Part of speech choices of a filter sheet. sel: the chosen key ('pos-Vs'); count(code); pick(code) and
   group(name): the JS a tap runs; open: the group shown open. Answers the row of groups and, under it, the kinds of
   the open group, each with its count. */
function lvPosPick(sel,count,pick,group,open){
  const on=sel?String(sel).slice(4):'', n={};
  const gs=LV_POS_GROUPS.map(([g,ks])=>({g,ks:ks.filter(k=>lvCat('pos-'+k)&&((n[k]=count(k))||on===k))})).filter(x=>x.ks.length);
  const og=gs.find(x=>x.ks.length>1&&(x.g===open||(!open&&x.ks.includes(on))));
  const b=(sel,js,t,c,ti)=>`<button type="button" class="${sel?'on':''}" aria-pressed="${!!sel}" onclick="${js}"${ti?` title="${esc(ti)}"`:''}>${t}${c!=null?`<span class="n">${c}</span>`:''}</button>`;
  const top=gs.map(x=>{const one=x.ks.length===1, tot=x.ks.reduce((a,k)=>a+(n[k]||0),0);
    return b(one?on===x.ks[0]:x.ks.includes(on),one?pick(x.ks[0]):group(og===x?'':x.g),esc(x.g)+(one?'':` ${og===x?'▾':'▸'}`),tot);}).join('');
  const kinds=og?`<div class="fopts pos-kinds" aria-label="${esc(og.g)}">${og.ks.map(k=>b(on===k,pick(k),lvPosHtml(k),n[k]||0,LV_POS_HINT[k])).join('')}</div>`:'';
  return top?`<div class="fopts">${top}</div>${kinds}`:'';
}

/* ---------- the guide: "Parts of speech" (data/posguide.js, on demand) ----------
   One sheet in two halves: how a Chinese sentence is built (four frames, their slots a tap from their kind's card)
   and a card for each label, in the groups' order. Opened from the filter of My words, from any label's card and
   from the top of Grammar. */
let PG_LOADING=null;
function pgReady(){return typeof POSGUIDE!=='undefined'&&!!POSGUIDE&&!!POSGUIDE.c;}
function pgLoad(){
  if(pgReady())return Promise.resolve(true);
  if(PG_LOADING)return PG_LOADING;
  PG_LOADING=new Promise(res=>{
    const el=document.createElement('script'); el.src='data/posguide.js?v='+APP_VERSION;
    el.onload=()=>res(pgReady()); el.onerror=()=>{PG_LOADING=null;el.remove();res(false);};
    document.head.appendChild(el);
  });
  return PG_LOADING;
}
const pgSay=zh=>`<button class="spk" type="button" title="hear it" aria-label="hear it" onclick="event.stopPropagation();snSpeak(${JSON.stringify(zh).replace(/"/g,'&quot;')})">${SPK_SVG}</button>`;
/* a sentence with its word marked: the target's characters, in order (a splitting word's halves apart) */
function pgMark(zh,tg){
  const cs=[...zh], hit=new Set(); let i=0;
  const at=zh.indexOf(tg);
  if(at>=0)return dcZh(zh.slice(0,at))+`<b class="hit dcc" onclick="event.stopPropagation();dcOpen(${JSON.stringify(tg).replace(/"/g,'&quot;')})">${esc(tg)}</b>`+dcZh(zh.slice(at+tg.length));
  for(const t of tg){while(i<cs.length&&cs[i]!==t)i++;if(i<cs.length)hit.add(i++);}
  return cs.map((c,k)=>{const h=dcZh(c);return hit.has(k)?`<b class="hit">${h}</b>`:h;}).join('');
}
function pgFrame(f){
  return `<div class="pg-frame"><div class="pg-ft">${esc(f.t)}</div><div class="small muted">${dcZh(f.s)}</div>
    ${f.say.map(x=>{const zh=x.seg.map(s=>s[0]).join('')+'。';
      return `<div class="pg-say"><div class="pg-slots">${x.seg.map(([w,slot,lab])=>`<span class="pg-slot g${lvPosGroup(lab)}"><span class="zh">${dcZh(w)}</span>
        <button type="button" class="pg-sl" onclick="pgGo('${lab}')" title="${esc(lvPosText(lab,1))}: its card">${esc(slot)}</button></span>`).join('')}${pgSay(zh)}</div>
        <div class="pg-en">${esc(x.en)}</div></div>`;}).join('')}
    ${f.w?`<div class="pg-x"><span class="bad">✗</span> <span class="zh">${dcZh(f.w)}</span></div>`:''}
    <div class="pg-note">${dcZh(f.n)}</div></div>`;
}
function pgCard(p){
  const c=POSGUIDE.c[p]; if(!c)return '';
  const cat=lvCat('pos-'+p), q=(cat&&cat.q||[]).length+(c.q||[]).length;
  return `<div class="pg-card" id="pg-${p}"><div class="pg-h"><b>${esc(LV_POS_EN[p]||p)}</b><span class="posc"> · ${esc(p)}</span>${LV_POS_HINT[p]?`<div class="small muted">${esc(LV_POS_HINT[p])}</div>`:''}</div>
    <div class="pg-ss">${c.s.map(([zh,py,en,tg])=>`<div class="pg-s"><div><span class="zh">${pgMark(zh,tg)}</span>${pgSay(zh)}</div><div class="pg-en">${esc(en)}</div></div>`).join('')}</div>
    <div class="pg-k">${dcZh(c.k)}</div>
    <div class="pg-p"><span class="lab">Pattern</span> ${dcZh(c.p)}</div>
    <div class="pg-trap">${c.x.map(([w,r])=>`<div><span class="bad">✗</span> <span class="zh">${dcZh(w)}</span> <span class="muted">→</span> <span class="good">✓</span> <span class="zh">${dcZh(r)}</span></div>`).join('')}
      <div class="pg-t"><span class="lab">Test</span> ${dcZh(c.t)}</div></div>
    <div class="pg-lu"><div>${dcZh(c.l)}</div><div>${dcZh(c.u)}</div></div>
    <div class="pg-acts">${cat?`<button class="btn sm ghost" type="button" onclick="lvCatOpen('pos-${p}')">Show me my words</button>`:''}${q?`<button class="btn sm ghost" type="button" onclick="pgTry('${p}')">Try ${Math.min(5,q)}</button>`:''}</div></div>`;
}
/* the guide, at the top or at a label's card */
function pgOpen(p){
  const m=shFront();
  if(!pgReady()){
    m.innerHTML='<div class="modal-card pg-sheet"><div class="sheet-h"><b>Parts of speech</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div><div class="small muted">Opening…</div></div>';
    m.style.display='flex';
    pgLoad().then(ok=>{if(m.style.display==='flex'&&m.querySelector('.pg-sheet')){if(ok)pgOpen(p);else m.querySelector('.small').textContent='The guide could not be loaded. Try again with a connection.';}});
    return;
  }
  const groups=LV_POS_GROUPS.map(([g,ks])=>{const cs=ks.filter(k=>POSGUIDE.c[k]);return cs.length?`<div class="pg-g">${esc(g)}</div>${cs.map(pgCard).join('')}`:'';}).join('');
  m.innerHTML=`<div class="modal-card pg-sheet"><div class="sheet-h"><b>Parts of speech</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="small muted pg-sub">The book's labels in plain English, and how the pieces make a sentence. Tap a slot for its kind; tap a character for its entry.</div>
    <div class="dc-lab">How a Chinese sentence is built</div>${POSGUIDE.f.map(pgFrame).join('')}
    <div class="dc-lab pg-kinds">What each kind is</div>${groups}</div>`;
  m.style.display='flex';
  if(p)pgGo(p);
}
function pgGo(p){
  const el=document.getElementById('pg-'+p), sc=el&&el.closest('.modal-card'); if(!el)return;
  sc.scrollTop=el.offsetTop-8; el.classList.remove('pg-on'); void el.offsetWidth; el.classList.add('pg-on');
}
/* Try 5: the label's "which is right?", with the guide's items; its end goes back to the card */
function pgTry(p){pgLoad().then(()=>lvQuiz('pos-'+p,1));}
/* the line under a word's label in its dictionary entry: the rule that follows from the label, in a sentence with that
   very word (one of the sentence lab's, the shortest; or the guide's own) */
function pgRuleLine(w,p){
  if(!pgReady()||!p)return '';
  const c=POSGUIDE.c[p]; if(!c||!c.r)return '';
  const t=String(w.t||'').split('（')[0];
  const g=c.s.find(s=>s[3]===t);
  let zh=g?g[0]:'';
  const I=!zh&&typeof snIdx==='function'&&snReady()?snIdx():null;
  if(I&&w.id&&!w.mine){const ss=I.list.filter(s=>s.key===w.id&&!s.src).sort((a,b)=>a.zh.length-b.zh.length);if(ss.length)zh=ss[0].zh;}
  return `<div class="dc-posline"><button type="button" class="link" onclick="pgOpen('${p}')">${esc(LV_POS_EN[p]||p)}</button>: ${dcZh(c.r)}.${zh?` <span class="zh">${pgMark(zh,t)}</span>`:''}</div>`;
}
/* its card: what it is, two words he knows, the rule, and the mistake the rule prevents */
function lvPosCard(c){
  return `<div class="lvposcard"><div><span class="k">You know</span>${String(c.e||'').split(/\s+/).filter(Boolean).map(t=>dcZh(t)).join(' · ')}</div>
    <div><span class="k">The rule</span>${dcZh(c.r||'')}</div><div class="trap"><span class="k">It prevents</span>${dcZh(c.t||'')}</div></div>`;
}
/* "which is right?": five of the label's items, two sentences each, one of them wrong. Nothing is stored. */
let LVQ=null;
/* its items: the label's own (categories.txt) and, for a part of speech, the guide's (once it is loaded) */
function lvQuizItems(c){return (c.q||[]).concat(c.x==='pos'&&pgReady()&&POSGUIDE.c[c.n]?POSGUIDE.c[c.n].q||[]:[]);}
function lvQuiz(k,fromGuide){
  const c=lvCat(k); if(!c||!lvQuizItems(c).length)return;
  const a=lvQuizItems(c).slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  const qs=a.slice(0,5).map(([a,b])=>({a,b,sw:Math.random()<.5}));
  LVQ={k,qs,i:0,pick:-1,ok:0,g:!!fromGuide}; lvQuizRender();
}
function lvQuizRender(){
  const c=lvCat(LVQ.k), m=shHost(); m.dataset.cat='';
  const head=`<div class="sheet-h"><b>Which is right? · ${lvCatHtml(c)}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>`;
  if(LVQ.i>=LVQ.qs.length){
    shCard(m,`${head}<div class="lvq-score">${LVQ.ok} / ${LVQ.qs.length}</div>
      <div class="small muted" style="text-align:center;margin-bottom:12px">${dcZh(c.r||'')}</div>
      <button class="btn big" onclick="lvQuiz('${c.k}',${LVQ.g?1:0})">${LVQ.qs.length<5?'Again':'Five more'}</button>
      <button class="btn ghost" style="margin-top:8px;width:100%" onclick="${LVQ.g?`pgOpen('${c.n}')`:`lvCatOpen('${c.k}')`}">Back to ${LVQ.g?'Parts of speech':lvCatHtml(c)}</button>`);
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
const lvCatName=()=>{const c=lvCat(drillCat);return c?lvCatText(c):'a category';};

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
/* the line at the top of Brain → TOCFL; its dates are set in Settings → Term schedule, which the gear opens */
function lvTopLine(){
  const D=lvDates(), today=tmToday(), gear=shGear('termCard','the TOCFL dates');
  if(!D.d)return `<div class="br-h lvtt"><div class="small muted">No TOCFL date in the term schedule.</div>${gear}</div>`;
  const left=tmNum(D.d)-tmNum(today);
  return `<div class="br-h lvtt"><b>TOCFL · listening and reading</b>${gear}</div>
    <div class="lvwhen"><b>${lvSpan(D.d,D.d2)}</b> · ${left>0?left+' day'+(left===1?'':'s')+' left':left===0?'today':'done'}</div>
    ${D.r?`<div class="small muted">Registration ${lvSpan(D.r,D.r2)}${today<D.r?' · opens in '+(tmNum(D.r)-tmNum(today))+' days':today<=D.r2?' · open now':''}</div>`:''}`;
}

/* ---------- Brain → TOCFL ---------- */
/* Since v77 one screen: the dates, the Core 1000, the five levels, Book 3's lessons by level, and a row for the kinds
   of word. Every bar is brBar (js/brain.js): a part of it opens its words in the Brain's sheet (brList), and so does
   its row. The explanations are behind "?". Opening the view still takes in the day's Core 1000 and class words
   (lvIntake), as it always did. */
function lvBrain(el,ctrl){
  const took=lvIntake(); if(took)try{myBadge();}catch(e){}
  const L=lvLevels(5), core=lvCoreMeter(), waiting=lvCoreWaiting().length;
  const a=shAbout('brainTocfl','TBCL levels 1–5',`<p>The levels of Taiwan’s official word list, which the TOCFL test is built on. The Core 1000 is levels 1 to 3.</p><p>A bar is split five ways: <b>can write</b>, <b>can read</b>, <b>met</b>, <b>ahead in the course</b> (a later lesson teaches it) and <b>never met</b> (the course does not). Tap a level, or a part of its bar, for the words.</p><p class="small muted">《TBCL華語文詞表2026修訂版》, 國家教育研究院, CC BY 4.0 (Settings → About).</p>`);
  const b=shAbout('brainLessons','Where my NTNU words fall',`<p>Each Book 3 lesson’s words by TBCL level, in three bands. “Class only” words are in neither official list. Tap a lesson, or a part of its bar, for its words.</p>`);
  const lvRowsH=[1,2,3,4,5].map(lv=>{const o=L[lv];
    return `<div class="lvlv" role="button" tabindex="0" onclick="lvLevelOpen(${lv})"><span class="lvn">L${lv}</span><span class="lvb">${brBar(o,LV_SEG,k=>`lvLevelOpen(${lv},'${k}')`)}<span class="small muted">${o.n} words · ${o.w} can write · ${o.r} can read · ${o.m} met</span></span></div>`;}).join('');
  /* Book 3's lessons, each a bar of its words by level: one line a lesson, so that twelve lessons still fit the screen */
  const b3=BOOKS.find(x=>x.n===3), lessons=[];
  if(b3)for(let l=b3.first;l<b3.first+b3.count;l++)if(LESSON_WORDS[l]&&LESSON_WORDS[l].length)lessons.push(l);
  const lsH=lessons.map(l=>{
    const ws=LESSON_WORDS[l].filter(w=>!isName(w)), by={n:ws.length||1};
    ws.forEach(w=>{const v=lvCourse(w.id).lv;by[v]=(by[v]||0)+1;});
    const segs=[1,2,3,4,5,6,7].map(v=>[v,'at level '+v,'b'+lvBand(v)+' lv'+v,by[v]/by.n>=.12?'L'+v:'']).concat([[0,'class only','b0',by[0]/by.n>=.2?'class':'']]);
    return `<div class="lvles" role="button" tabindex="0" onclick="lvLessonOpen(${l})"><span class="lvl">${esc(lnLabel(l))}</span>${brBar(by,segs,v=>`lvLessonOpen(${l},${v})`,'lvlev')}<span class="small muted" title="${ws.length} words, ${by[0]||0} of them class only">${ws.length}</span></div>`;
  }).join('');
  const cats=lvCats();
  el.innerHTML=ctrl+`
  <div class="card">${lvTopLine()}</div>
  <div class="card lvcore" role="button" tabindex="0" onclick="brCoreOpen()"><div class="br-h"><div class="lab">Core 1000 · TBCL levels 1–3</div>${shGear('stratCard','Core 1000 words a day')}</div>
    ${brBar(core,BR_SEG,k=>`brCoreOpen('${k}')`)}
    <div class="small muted">${core.n} words · ${core.w} can write · ${core.r} can read · ${core.m} met${waiting?' · '+waiting+' waiting':''}</div></div>
  <div class="card"><div class="lab">TBCL levels 1–5${a.q}</div>${a.note}${lvLegend()}<div class="lvlevels">${lvRowsH}</div></div>
  ${lsH?`<div class="card"><div class="lab">Where my NTNU words fall · Book 3${b.q}</div>${b.note}
    <div class="lvleg"><span><i class="b1"></i>L1–2</span><span><i class="b2"></i>L3–4</span><span><i class="b3"></i>L5–7</span><span><i class="b0"></i>class only</span></div>${lsH}</div>`:''}
  ${cats.length?`<div class="rwl">${shRow({on:'lvBrKinds()',t:'Kinds of word',d:cats.length+' kinds, each with its words, a bar and a drill'})}</div>`:''}`;
}
/* a list entry as a row of the Brain's words sheet (brList): the word as the list has it, the reading, the meaning
   (the course's or My words' own, else the list's, else the dictionary's once it is on the device), and where it is */
function lvRowOf(r,e,tag){
  const w=e.id?(e.mine?myDeck().w[e.id]:byId[e.id]):null, t=r.f[0], d=!w&&!r.m?dcEntry(t):null;
  return {zh:t,p:r.p||(w&&w.p)||'',m:(w&&w.m)||r.m||(d?d[0].m:''),on:`dcOpen('${esc(t).replace(/'/g,'')}')`,
    tag:tag!==undefined?tag:w?(e.mine?'My words':lnLabel(w.l)):''};
}
/* a level's words by where they stand: can write, can read, met, ahead in the course, never met */
function lvLevelLists(lv){
  const mine=lvMine(), P={w:[],r:[],m:[],a:[],g:[]};
  lvIdx().list.forEach(r=>{if(r.lv!==lv)return;const e=lvEntry(r,mine);P[e.k].push(lvRowOf(r,e));});
  return P;
}
/* the sheet of a level, on the part asked for. From the Brain's Progress bar (`bar`) it has that bar's four parts and
   name, its "not yet" being never met and ahead in the course together, so that each part opens what it counts; from
   Brain → TOCFL, the five parts of the level's row. */
function lvLevelOpen(lv,k,bar){
  const P=lvLevelLists(lv);
  const parts=bar?BR_SEG.map(([x,l])=>({k:x,l:brCap(l),rows:x==='g'?P.g.concat(P.a):P[x]})):LV_SEG.map(([x,l])=>({k:x,l:brCap(l),rows:P[x]}));
  brList({t:(bar?'TOCFL level ':'TBCL level ')+lv,on:k,parts,
    acts:brainView==='tocfl'?'':`<button class="btn ghost" onclick="shClose();brGo('tocfl')">The five levels</button>`});
}
/* a Book 3 lesson's words by level, each with where it stands */
function lvLessonOpen(l,v){
  const P={}; (LESSON_WORDS[l]||[]).filter(w=>!isName(w)).forEach(w=>{const x=lvCourse(w.id).lv;(P[x]=P[x]||[]).push({zh:w.t,p:w.p,m:w.m,on:`dcOpenWord('${w.id}')`,tag:LV_ST[lvState(w.id)]});});
  brList({t:lnLabel(l)+' · words by level',on:v===undefined?'':'l'+v,parts:[1,2,3,4,5,6,7,0].filter(x=>P[x]).map(x=>({k:'l'+x,l:x?'Level '+x:'Class only',rows:P[x]})),
    acts:`<button class="btn ghost" onclick="shClose();shOpenLesson(${l})">${lnLabel(l)} in the Library</button>`});
}
/* the kinds of word, a bar each; one opens its own sheet (lvCatOpen) */
function lvBrKinds(){
  const m=shHost();
  m.innerHTML=`<div class="modal-card br-sheet"><div class="sheet-h"><b>Kinds of word</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>${lvCats().map(c=>{const ws=lvCatWords(c), o=lvCatMeter(ws);
    return `<button class="lvcat" onclick="lvCatOpen('${c.k}')"><span class="lvl">${lvCatHtml(c)}</span><span class="lvb">${ws.length?lvBar(o,LV_CAT_SEG):'<span class="small muted">empty</span>'}</span><span class="small muted">${ws.length?o.w+o.r+o.m+' / '+ws.length:''}</span></button>`;}).join('')}</div>`;
  m.style.display='flex';
}

if(typeof zikaWhole==='function')zikaWhole();
