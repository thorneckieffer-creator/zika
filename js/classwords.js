/* His class words (v74): every word his teacher used in class beyond the textbook's list, from his class notes. The
   files are tools/content/class/B*-L*-words.txt (written by his consulting session), installed by
   tools/check_classwords.py into data/classwords.js, which is loaded when a screen needs it, not by the page.
   docs/content.md has the files, docs/decisions.md the choices (11 December 2026).

   One word, one record. A class word the course teaches is never copied: the course word shows a quiet "said in class"
   mark, with her meaning where it differs. The others are seen in the list "From class" (My words) from the first
   day, and become cards only when learned: a tap on Learn (one word, or a whole group of hers), or `classIntake` a
   day (default 5, 0 stops them), newest class day first, once the day's set is done. Learned, a word goes into My
   words under the topic "From class" with the id the data gives it (uc<lesson>-<its characters hashed>, starting with u as every My words id does: the same on
   every device, never from a counter), as a reading card that day and a listening card from the next: the Core 1000's
   way, shared (js/levels.js, lvIntake). It is never in Today's numbers. "Write it too" puts it on the writing ladder.
   A word he put in My words himself stays his: it shows the class mark and is never taken in a second time. */

const CW_TOPIC='tclass';
const CW={q:'',open:{},failed:false};   /* the list's search box, the lessons opened or closed by hand, and whether the data could not be fetched */
let CW_LOADING=null, CWX=null;
function cwReady(){return typeof CLASSWORDS!=='undefined'&&!!CLASSWORDS&&Array.isArray(CLASSWORDS.w);}
function cwLoad(){
  if(cwReady())return Promise.resolve(true);
  if(CW_LOADING)return CW_LOADING;
  CW_LOADING=new Promise(res=>{
    const el=document.createElement('script'); el.src='data/classwords.js?v='+APP_VERSION;
    el.onload=()=>res(cwReady()); el.onerror=()=>{CW_LOADING=null;el.remove();res(false);};
    document.head.appendChild(el);
  });
  return CW_LOADING;
}
/* the rows, once: {id, t, p, m, l (lesson), day (yyyy-mm-dd, or '' when it came with none), gi and g (her group: its number and its name), tw (Taiwan
   usage), cid (the course word, when it is one), pos, s (her sentences that hold it: indices into CLASSWORDS.s)} */
function cwIdx(){
  if(CWX)return CWX;
  if(!cwReady())return {list:[],byT:new Map(),byId:{}};
  const list=CLASSWORDS.w.map((a,i)=>({i,id:a[0],t:a[1],p:a[2],m:a[3],l:a[4],day:a[5],gi:a[6],g:CLASSWORDS.g[a[6]]||'',tw:!!a[7],cid:a[8]||'',pos:a[9]||'',s:a[10]||[]}));
  const byT=new Map(), byId={};
  list.forEach(r=>{byId[r.id]=r; if(!byT.has(lvPlain(r.t)))byT.set(lvPlain(r.t),r);});
  CWX={list,byT,byId}; return CWX;
}
/* a word by its characters (null until the data is here) */
const cwOf=t=>cwIdx().byT.get(lvPlain(t))||null;
const cwSent=i=>{const s=cwReady()&&CLASSWORDS.s[i];return s?{zh:s[0],py:s[1],en:s[2],src:s[3]}:null;};
/* the day she said it, the way the app writes a day */
function cwDay(day){if(!day)return 'no day given';try{return new Date(day+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});}catch(e){return day;}}
const cwShort=day=>day?(+day.slice(5,7))+'/'+(+day.slice(8)):'';
/* its id in My words: the class id once learned, or a word of his with the same characters (his own, or one he
   learned from this list before the course came to teach it: that word keeps the id it was learned under) */
function cwMine(r,mine){const d=myDeck();if(!r.cid&&d.w[r.id])return r.id;return (mine||lvMine())[lvPlain(r.t)]||'';}
/* where he stands with it: 0 seen in class · 1 met (taken in, or met in the course) · 2 can read · 3 can write; for
   a course word he also holds in My words, the better of the two */
function cwState(r,mine){
  const id=cwMine(r,mine), ms=id?Math.max(1,lvMyState(id)):0;
  return r.cid?Math.max(lvState(r.cid),ms):ms;
}
function cwMeter(rows){
  const mine=lvMine(), o={n:rows.length,w:0,r:0,m:0,g:0};
  rows.forEach(r=>{o[['g','m','r','w'][cwState(r,mine)]]++;});
  return o;
}
const CW_SEG=[['w','can write'],['r','can read'],['m','met'],['g','seen in class']];
/* still to come in by the daily number: not a course word, not yet in My words by its id or its characters; newest
   class day first, then her order */
function cwWaiting(){
  if(!cwReady()){
    cwLoad().then(ok=>{if(ok&&lvIntake()){try{myBadge();}catch(e){} if(view==='my'&&MY.mode!=='study')renderMy();}});
    return [];
  }
  const mine=lvMine();
  return cwIdx().list.filter(r=>!r.cid&&!cwMine(r,mine)).sort((a,b)=>(b.day||'').localeCompare(a.day||'')||a.i-b.i);
}
function cwTopic(){
  const d=myDeck(); let t=d.tp.find(x=>x.id===CW_TOPIC);
  if(!t){t={id:CW_TOPIC,n:'From class'};d.tp.push(t);}
  return t;
}
/* one class word into My words: answers whether it came in */
function cwAdd(r,tap){
  if(!r||r.cid)return false;
  cwTopic();
  const d=myDeck(), x=myAdd(r.t,r.p,r.m,[CW_TOPIC],r.id); if(!x||x.dup)return false;
  Object.assign(d.w[x.id],{cls:r.l,cd:tmToday(),cm:r.m});
  if(tap)d.w[x.id].tap=1;   /* learned by a tap: it does not use up the day's number */
  return true;
}
function cwPaint(){myPaint();if(dcIsOpen())dcRender();}
function cwForget(ids){
  const d=myDeck();
  ids.forEach(id=>{delete d.w[id];for(const k in d.c)if(k.split(':')[0]===id)delete d.c[k];});
  save(); cwPaint();
}
/* Learn, on one word */
function cwLearn(id){
  const r=cwIdx().byId[id]; if(!cwAdd(r,true))return;
  save(); cwPaint();
  toast('Learning '+esc(r.t)+' · in My words, read today and heard from tomorrow',{action:'Undo',ms:7000,onAction:()=>cwForget([id])});
}
/* Learn, on a whole group of hers: every word of it still to come that the list shows */
function cwLearnGroup(l,day,g){
  const mine=lvMine(), rs=cwIdx().list.filter(r=>r.l===l&&r.day===day&&r.g===g&&!r.cid&&!cwMine(r,mine)&&cwHit(r,mine));
  const ids=rs.filter(r=>cwAdd(r,true)).map(r=>r.id); if(!ids.length)return;
  save(); cwPaint();
  toast('Learning '+ids.length+' word'+(ids.length===1?'':'s')+' of “'+esc(g)+'”',{action:'Undo',ms:7000,onAction:()=>cwForget(ids)});
}
/* Write it too: onto the writing ladder, learned first if it was not */
function cwWrite(id){
  const r=cwIdx().byId[id]; if(!r||r.cid)return;
  let my=cwMine(r); if(!my){if(!cwAdd(r,true))return;save();my=r.id;}
  myLadder(my); cwPaint();
}
const cwOpen=id=>{const r=cwIdx().byId[id];if(r)dcOpen(r.t);};
/* the class mark in the sheet of one of My words: a word of his own that she also used (a word learned from the list
   carries the topic "From class" instead) */
function cwMark(w){
  if(!w||w.cls||!cwReady())return '';
  const r=cwOf(w.t); if(!r||r.cid)return '';
  return ` <span class="cw-m" title="said in class · ${esc(cwDay(r.day))} · ${esc(r.g)}">class${r.day?' · '+cwShort(r.day):''}</span>`;
}

/* ---------- the list "From class", in My words ---------- */
/* a word of My words that the class list holds (it shows there, not in "My own"): by its id, or by its characters
   once the course teaches it and the list's row carries the course's id; before the list is here, any word that came from class */
function cwIs(id,w){return !!w&&!!w.cls&&(!cwReady()||!!cwIdx().byId[id]||!!cwOf(w.t));}
/* its row on the first view of My words: the count, where he stands, a thin bar; a tap opens the list */
function cwHomeRow(){
  if(!cwReady()){
    if(!CW.failed)cwLoad().then(ok=>{CW.failed=!ok;if(view==='my'&&MY.mode==='list')renderMy();});
    return shRow({on:'cwShow()',cls:'my-src my-class',t:'From class',d:CW.failed?'It needs a connection the first time it is opened':'Loading…'});
  }
  CW.failed=false;
  const rows=cwIdx().list; if(!rows.length)return '';
  const o=cwMeter(rows);
  return shRow({on:'cwShow()',cls:'my-src my-class',t:'From class · '+myNum(o.n),d:`${o.w} can write · ${o.r} can read · ${o.m} met`+myThin(o.m+o.r+o.w,o.n)});
}
function cwShow(){MY.mode='class';MY.tp=null;myFilterReset();CW.q='';renderMy();window.scrollTo(0,0);}
function cwRender(){
  const host=document.getElementById('vMy'); if(!host)return;
  const A=shAbout('myClass','From class',`<p>Every word your teacher used in class beyond the textbook, from your class notes: by lesson, then class day, then her groups.</p>
    <p>A word becomes a card only when it is learned: tap it and <b>Learn</b>, open a group and <b>Learn all</b>, or let the daily number bring them in once the day’s set is done, newest class first. Learned, it is read that day and heard from the next, and is never in Today’s numbers. <b>Write it too</b> puts it on the writing ladder. The gear opens the daily number; 0 stops them.</p>
    <p>A word the course teaches is never copied: it stays in the course, marked “said in class”.</p>
    <p>The bar, left to right: can write · can read · met · seen in class only. Tap a part of it, or a count, for those words.</p>`);
  const head=`<div class="my-head"><div><div class="small"><span class="link" role="button" tabindex="0" onclick="myBack()">← My words</span></div><h1>From class${A.q}${shGear('stratCard','class words a day')}</h1></div></div>${A.note}`;
  if(!cwReady()){
    host.innerHTML=head+'<div class="card"><div class="small muted">Loading the list…</div></div>';
    cwLoad().then(ok=>{if(view==='my'&&MY.mode==='class')ok?renderMy():host.innerHTML=head+'<div class="card"><div class="small muted">The list needs a connection the first time it is opened.</div></div>';});
    return;
  }
  const rows=cwIdx().list, o=cwMeter(rows), per=S.settings.classIntake??5;
  host.innerHTML=head+`<div class="card my-meter">${myBar(o,CW_SEG)}${myCounts(o,[[o.w,'can write',3],[o.r,'can read',2],[o.m,'met',1]])}
      <div class="small muted">${per?per+' a day come in, newest class first':'None come in by themselves: learn them here'}</div></div>
    <div class="my-tools"><input class="search" id="cwQ" placeholder="Search characters, pinyin, meaning or her group" value="${esc(CW.q).replace(/"/g,'&quot;')}" oninput="CW.q=this.value;cwListOnly()">
      <button class="btn sm ghost" onclick="myFilterSheet()">Filter</button></div>
    ${myFilterChips()}
    <div id="cwList">${cwList()}</div>`;
}
function cwListOnly(){const el=document.getElementById('cwList');if(el)el.innerHTML=cwList();}
/* a row the list shows: the search box, and in the list itself the filter (where it stands, kind of word, part of speech) */
function cwHit(r,mine){
  const f=CW.q.trim().toLowerCase(), plain=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  if(f&&!((r.t+' '+r.p+' '+r.m+' '+r.g).toLowerCase().includes(f)||plain(r.p).replace(/\s/g,'').includes(f.replace(/\s/g,''))))return false;
  if(MY.mode!=='class')return true;
  if(MY.st!==null&&cwState(r,mine)!==MY.st)return false;
  const cid=r.cid&&byId[r.cid]?r.cid:'';
  return [MY.kind,MY.pos].every(k=>{if(!k)return true;const c=lvCat(k);return !!c&&lvCatHolds(c,cid,[lvPlain(r.t)]);});
}
function cwShown(){const mine=lvMine();return cwIdx().list.filter(r=>cwHit(r,mine));}
const cwToLearn=(rows,mine)=>rows.filter(r=>!r.cid&&!cwMine(r,mine)).length;
/* what a search or a filter shows: the words that match, newest class first, CW_LIM at most */
const CW_LIM=150;
function cwFlat(mine){return cwIdx().list.filter(r=>cwHit(r,mine)).sort((a,b)=>b.l-a.l||(b.day||'').localeCompare(a.day||'')||a.i-b.i);}
/* Learn every word the search or the filter shows that is not learned yet: what "Learn all" under a search was */
function cwLearnShown(){
  const mine=lvMine(), ids=cwFlat(mine).slice(0,CW_LIM).filter(r=>!r.cid&&!cwMine(r,mine)).filter(r=>cwAdd(r,true)).map(r=>r.id); if(!ids.length)return;
  save(); cwPaint();
  toast('Learning '+ids.length+' word'+(ids.length===1?'':'s'),{action:'Undo',ms:7000,onAction:()=>cwForget(ids)});
}
/* With nothing typed and no filter: the lessons (newest first, the newest open), each a row that opens in place to her
   class days (newest first) and, under a day, her groups in her order, each a row that opens its sheet. With a search
   or a filter: the words that match, as rows, newest class first. */
function cwList(){
  const X=cwIdx(), mine=lvMine(), rows=X.list.filter(r=>cwHit(r,mine)); if(!rows.length)return '<div class="small muted my-none">No match.</div>';
  if(CW.q.trim()||myFilterOn()){
    const LIM=CW_LIM, by=cwFlat(mine), left=cwToLearn(by.slice(0,LIM),mine);
    return `<div class="small muted my-line">${myCountLine(rows.length,X.list.length)}${left?` · <span class="link" role="button" tabindex="0" onclick="cwLearnShown()">Learn the ${left} not learned yet</span>`:''}</div><div class="rwl" data-peek>${by.slice(0,LIM).map(r=>myRow(r.id,r.t,r.p,r.m)).join('')}</div>
      ${by.length>LIM?`<div class="small muted my-line">… and ${myNum(by.length-LIM)} more: narrow the search.</div>`:''}`;
  }
  const ls=[...new Set(rows.map(r=>r.l))].sort((a,b)=>b-a), newest=Math.max(...X.list.map(r=>r.l));
  return ls.map(l=>{
    const inL=rows.filter(r=>r.l===l), open=CW.open[l]??l===newest, left=cwToLearn(inL,mine);
    const top=shRow({cls:'cw-les',on:`CW.open[${l}]=${!open};cwListOnly()`,t:esc(lnLabel(l)),d:`${inL.length} word${inL.length===1?'':'s'}${left?' · '+left+' to learn':''}`,
      ctl:notionA(notionSec(l,'新詞')),r:`<span class="chev">${open?'▾':'▸'}</span>`});
    if(!open)return `<div class="rwl">${top}</div>`;
    const days=[...new Set(inL.map(r=>r.day))].sort((a,b)=>(b||'').localeCompare(a||''));
    return `<div class="rwl">${top}${days.map(day=>{
      const inD=inL.filter(r=>r.day===day), gs=[...new Set(inD.map(r=>r.gi))];
      return `<div class="cw-day">${esc(cwDay(day))}</div>`+gs.map(gi=>{
        const inG=inD.filter(r=>r.gi===gi), n=cwToLearn(inG,mine);
        return shRow({cls:'cw-grp',on:`cwGroupSheet(${l},'${day}',${gi})`,t:esc(inG[0].g),d:`${inG.length} word${inG.length===1?'':'s'}${n?' · '+n+' to learn':''}`});
      }).join('');
    }).join('')}</div>`;
  }).join('');
}
/* a group of hers, as a sheet: its words in her order, each a row that opens the word's sheet, and Learn all */
function cwGroupSheet(l,day,gi){
  const g=CLASSWORDS.g[gi]||'';
  MY.back={t:g,open:()=>cwGroupSheet(l,day,gi),y:0};
  mySheet('mwlist',()=>{
    const mine=lvMine(), inG=cwIdx().list.filter(r=>r.l===l&&r.day===day&&r.gi===gi&&cwHit(r,mine)), left=cwToLearn(inG,mine);
    if(!inG.length)return '';
    return `<div class="sheet-h"><b>${esc(g)}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
      <div class="small muted my-line">${esc(lnLabel(l))} · ${esc(cwDay(day))} · ${inG.length} word${inG.length===1?'':'s'}${left?' · '+left+' to learn':' · all learned or in the course'}</div>
      ${left?`<button class="btn big" type="button" onclick="cwLearnGroup(${l},'${day}',CLASSWORDS.g[${gi}])">Learn all · ${left}</button>`:''}
      <div class="mw-rows">${inG.map(r=>myRow(r.id,r.t,r.p,r.m,1)).join('')}</div>`;
  },true);
}
/* one of her sentences, said */
function cwSaySent(i){const s=cwSent(i);if(s)speakText(s.zh);}

/* ---------- in the dictionary's entry ---------- */
/* the class part of an entry: for a class word of its own, what she said, when, her sentences, Learn and Write it too;
   for a course word she used, the quiet mark and her meaning where it differs */
function cwEntryHtml(M){
  const r=cwOf(M.t); if(!r)return '';
  const link=notionA(r.cid?'':notionSec(r.l,'新詞'));
  const sents=r.s.map(cwSent).filter(Boolean);
  const sentRows=sents.map(s=>{const i=DCV.sents.push(s)-1;return `<div class="us-row sent" onclick="dcSay(${i})" title="tap to hear it"><div class="us-zh zh" lang="zh-Hant">${esc(s.zh)}</div><div class="us-sub">${S.settings.showPy!==false&&s.py?`<span class="us-py">${tonePinyin(esc(s.py))}</span>`:''}<span>${esc(s.en)}</span></div></div>`;}).join('');
  if(r.cid){
    const w=byId[r.cid], same=w&&String(w.m).trim().toLowerCase()===String(r.m).trim().toLowerCase();
    return `<div class="cw-mark small muted">said in class · ${esc(cwShort(r.day)||lnLabel(r.l))}${!same&&r.m?` · <span class="cw-her">her meaning: ${esc(r.m)}</span>`:''}${r.tw?' · 🇹🇼':''}</div>`
      +(sentRows?`<div class="dc-sec"><div class="dc-lab">Her sentences</div>${sentRows}</div>`:'');
  }
  const my=cwMine(r);
  const acts=my?`<button class="btn sm ghost" onclick="myLadder('${my}');dcRender()">${myOnLadder(my)?'Off the writing ladder':'Write it too'}</button>`
    :`<button class="btn sm ghost" onclick="cwLearn('${r.id}')">Learn</button><button class="btn sm ghost" onclick="cwWrite('${r.id}')">Write it too</button>`;
  return `<div class="dc-sec cw-sec"><div class="dc-lab">From class · ${esc(lnLabel(r.l))} · ${esc(cwDay(r.day))} · ${esc(r.g)}${link}</div>
    <div class="dc-sense">${r.tw?'<span class="cw-tw" title="Taiwan usage">🇹🇼</span> ':''}${esc(r.m)}</div>
    <div class="row dc-my">${acts}</div>
    ${sentRows?`<div class="dc-lab" style="margin-top:8px">Her sentences</div>${sentRows}`:''}</div>`;
}
/* painted after the entry, once the list is here */
function cwEntryFill(M){
  const host=document.getElementById('dcClass'); if(!host)return;
  if(!cwReady()){cwLoad().then(ok=>{if(ok&&dcIsOpen()&&dcTop()===M.t)dcRender();});return;}
  host.innerHTML=cwEntryHtml(M);
}

/* ---------- in the Library's search ---------- */
function cwFind(q,max){
  q=String(q||'').trim().toLowerCase(); if(!q||!cwReady())return [];
  const plain=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const qn=plain(q), han=/\p{Script=Han}/u.test(q);
  return cwIdx().list.filter(r=>!r.cid&&(han?r.t.includes(q):(qn&&plain(r.p).startsWith(qn))||r.m.toLowerCase().includes(q))).slice(0,max||12);
}
function cwFindHtml(q){
  const rs=cwFind(q,12); if(!rs.length)return '';
  return `<div class="card"><div class="lab">From class</div><div class="wl">${rs.map(r=>`<div class="wrow dc-row" onclick="cwOpen('${r.id}')"><div class="tr zh">${esc(r.t)}</div>
      <div class="info"><div class="py">${tonePinyin(esc(r.p))}${r.tw?' 🇹🇼':''}</div><div class="mn">${esc(r.m)}</div></div></div>`).join('')}</div>
    <div class="small muted" style="margin-top:8px">Words your teacher used in class. Tap one for its entry.</div></div>`;
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
