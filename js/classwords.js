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
const CW={q:'',open:{}};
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
/* the rows, once: {id, t, p, m, l (lesson), day (yyyy-mm-dd, or '' when it came with none), g (her group), tw (Taiwan
   usage), cid (the course word, when it is one), pos, s (her sentences that hold it: indices into CLASSWORDS.s)} */
function cwIdx(){
  if(CWX)return CWX;
  if(!cwReady())return {list:[],byT:new Map(),byId:{}};
  const list=CLASSWORDS.w.map((a,i)=>({i,id:a[0],t:a[1],p:a[2],m:a[3],l:a[4],day:a[5],g:CLASSWORDS.g[a[6]]||'',tw:!!a[7],cid:a[8]||'',pos:a[9]||'',s:a[10]||[]}));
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
/* its id in My words: the class id once learned, or a word of his own with the same characters */
function cwMine(r,mine){if(r.cid)return '';const d=myDeck();if(d.w[r.id])return r.id;return (mine||lvMine())[lvPlain(r.t)]||'';}
/* where he stands with it: 0 seen in class · 1 met (taken in, or met in the course) · 2 can read · 3 can write */
function cwState(r,mine){
  if(r.cid)return lvState(r.cid);
  const id=cwMine(r,mine); return id?Math.max(1,lvMyState(id)):0;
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
function cwPaint(){
  try{myBadge();}catch(e){}
  if(view==='my'&&MY.mode!=='study')renderMy();
  if(dcIsOpen())dcRender();
}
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
/* Learn, on a whole group of hers: every word of it still to come that the list's search shows */
function cwLearnGroup(l,day,g){
  const mine=lvMine(), rs=cwIdx().list.filter(r=>r.l===l&&r.day===day&&r.g===g&&!r.cid&&!cwMine(r,mine)&&cwHit(r));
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
/* the class mark on a row of My words: a word of his own that she also used (a word learned from the list carries the
   topic "From class" instead) */
function cwMark(w){
  if(!w||w.cls||!cwReady())return '';
  const r=cwOf(w.t); if(!r||r.cid)return '';
  return ` <span class="cw-m" title="said in class · ${esc(cwDay(r.day))} · ${esc(r.g)}">class${r.day?' · '+cwShort(r.day):''}</span>`;
}

/* ---------- the list "From class", in My words ---------- */
/* the card at the top of My words that opens it */
function cwCard(){
  if(!cwReady()){
    cwLoad().then(ok=>{if(ok&&view==='my'&&MY.mode==='list')renderMy();});
    return '';
  }
  const rows=cwIdx().list; if(!rows.length)return '';
  const o=cwMeter(rows), per=S.settings.classIntake??5;
  return `<div class="card cw-card"><div class="row spread" style="gap:10px"><div style="min-width:0"><div class="lab" style="margin-bottom:2px">From class</div>
      <div class="small muted">${o.n} words your teacher used · ${o.m} met · ${o.r} can read · ${o.w} can write</div></div>
      <button class="btn ghost sm" onclick="cwShow()">Open the list</button></div>
    ${lvBar(o,CW_SEG)}<div class="small muted" style="margin-top:6px">${per?per+' a day come in once the day’s set is done, newest class first':'None come in by themselves: Learn them from the list'}</div></div>`;
}
function cwShow(){MY.mode='class';CW.q='';renderMy();window.scrollTo(0,0);}
function cwBack(){MY.mode='list';renderMy();window.scrollTo(0,0);}
function cwRender(){
  const host=document.getElementById('vMy'); if(!host)return;
  const head=`<div class="my-head"><div><div class="small"><span class="link" onclick="cwBack()">← My words</span></div><h1>From class</h1>
    <div class="sub">Every word your teacher used in class beyond the textbook, from your class notes.</div></div></div>`;
  if(!cwReady()){
    host.innerHTML=head+'<div class="card"><div class="small muted">Loading the list…</div></div>';
    cwLoad().then(ok=>{if(view==='my'&&MY.mode==='class')ok?cwRender():host.innerHTML=head+'<div class="card"><div class="small muted">The list needs a connection the first time it is opened.</div></div>';});
    return;
  }
  const rows=cwIdx().list, o=cwMeter(rows), per=S.settings.classIntake??5;
  host.innerHTML=head+`<div class="card">${lvBar(o,CW_SEG)}${lvLegend(CW_SEG)}
      <div class="small muted" style="margin:8px 0 4px">${o.n} words · ${o.g} seen in class only · ${o.m} met · ${o.r} can read · ${o.w} can write</div>
      <div class="set-row"><div><b>New class words a day</b><div class="d">into My words once the day’s set is done, newest class first: read that day, heard from the next. Never in Today’s numbers. 0 stops them.</div></div>
        <input type="number" min="0" max="50" aria-label="New class words a day" value="${per}" onchange="const v=parseInt(this.value);S.settings.classIntake=Math.max(0,Math.min(50,isNaN(v)?5:v));save();cwRender()"></div>
      <div class="small muted" style="margin-top:6px">A word the course teaches is never copied: it stays in the course, marked “said in class”.</div></div>
    <div class="card"><input class="search" id="cwQ" placeholder="Search characters, pinyin, meaning or her group" value="${esc(CW.q).replace(/"/g,'&quot;')}" oninput="CW.q=this.value;cwListOnly()">
      <div id="cwList">${cwList()}</div></div>`;
}
function cwListOnly(){const el=document.getElementById('cwList');if(el)el.innerHTML=cwList();}
/* lesson (newest first), then class day (newest first), then her groups in her order */
/* a row the list's search shows */
function cwHit(r){
  const f=CW.q.trim().toLowerCase(), plain=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  return !f||(r.t+' '+r.p+' '+r.m+' '+r.g).toLowerCase().includes(f)||plain(r.p).replace(/\s/g,'').includes(f.replace(/\s/g,''));
}
function cwList(){
  const f=CW.q.trim().toLowerCase(), rows=cwIdx().list.filter(cwHit); if(!rows.length)return '<div class="small muted" style="padding:10px 0">No match.</div>';
  const mine=lvMine(), ls=[...new Set(rows.map(r=>r.l))].sort((a,b)=>b-a), newest=Math.max(...cwIdx().list.map(r=>r.l));
  return ls.map(l=>{
    const inL=rows.filter(r=>r.l===l), open=!!f||(CW.open[l]??l===newest);
    const top=`<div class="cw-les" onclick="CW.open[${l}]=!${open};cwListOnly()"><b>${esc(lnLabel(l))}</b><span class="small muted">${inL.length} word${inL.length===1?'':'s'}</span>${notionA(notionSec(l,'新詞'))}<span class="chev">${open?'▾':'▸'}</span></div>`;
    if(!open)return top;
    const days=[...new Set(inL.map(r=>r.day))].sort((a,b)=>(b||'').localeCompare(a||''));
    return top+days.map(day=>{
      const inD=inL.filter(r=>r.day===day), gs=[...new Set(inD.map(r=>r.g))];
      return `<div class="cw-day">${esc(cwDay(day))}</div>`+gs.map(g=>{
        const inG=inD.filter(r=>r.g===g), left=inG.filter(r=>!r.cid&&!cwMine(r,mine)).length;
        return `<div class="cw-grp"><span>${esc(g)}</span>${left?`<span class="link" onclick="cwLearnGroup(${l},'${day}',CWX.list[${inG[0].i}].g)">Learn all · ${left}</span>`:''}</div>`
          +inG.map(r=>cwRow(r,mine)).join('');
      }).join('');
    }).join('');
  }).join('');
}
function cwRow(r,mine){
  const my=cwMine(r,mine), st=cwState(r,mine);
  let act;
  if(r.cid){const w=byId[r.cid];act=`<span class="tag">course · ${esc(lnLabel(w?w.l:r.l))}</span>${lvStTag(st)}`;}
  else if(my)act=`${myOnLadder(my)?tmDots(my):lvStTag(st)}<button class="wbtn${myOnLadder(my)?' on':''}" title="${myOnLadder(my)?'on the writing ladder · tap to take it off':'write it too: onto the writing ladder'}" aria-label="writing ladder" onclick="event.stopPropagation();myLadder('${my}');cwListOnly()">✍</button>`;
  else act=`<button class="btn sm ghost" onclick="event.stopPropagation();cwLearn('${r.id}')">Learn</button><button class="wbtn" title="write it too: learn it and put it on the writing ladder" aria-label="write it too" onclick="event.stopPropagation();cwWrite('${r.id}')">✍</button>`;
  return `<div class="my-row cw-row"><div class="tr">${dcZh(r.t)}</div>
    <div class="info dcl" onclick="cwOpen('${r.id}')" title="open its entry"><div class="py">${r.p?tonePinyin(esc(r.p)):''}${r.tw?' <span class="cw-tw" title="Taiwan usage">🇹🇼</span>':''} ${lvChipW(r.cid&&byId[r.cid]?byId[r.cid]:{t:r.t,mine:1})}</div><div class="mn">${esc(r.m)}</div></div>${act}</div>`;
}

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
    ${sentRows?`<div class="dc-lab" style="margin-top:10px">Her sentences</div>${sentRows}`:''}</div>`;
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
    <div class="small muted" style="margin-top:10px">Words your teacher used in class. Tap one for its entry.</div></div>`;
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
