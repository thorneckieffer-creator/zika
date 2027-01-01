/* The day of a 聽寫 or a lesson test (v94). Prefix tx* (聽寫, tīngxiě).

   Before noon, the morning look: at most twelve words of that set, those most likely to go wrong (tmLook, js/term.js), run
   as the 聽寫 rehearsal. From noon, "How did 聽寫 1 go?": the set's words, he taps the ones marked wrong, and each mark is
   that day's write (tmWrite; tmMarked for a day gone by). A test asks only some of its words, so there he says which.

   It is kept with the day in the record of his study (js/study.js), S.study.days[day].q, only ever added to:
     { at, dv, l, k, n, rd: [ids] }            how many were ready that morning, kept before the day's first write
     { at, dv, l, k, n, w: [ids], r: [ids] }   what was marked wrong; r, for a test, what was right (else: all the others)
     { at, dv, l, k, skip: 1 }                 he does not want to be asked about this one
   with x: 1 on one taken back. k is d1, d2 or test, as in tmEvents. */

const TX={cur:null,marks:{},from:'',back:null,snap:''};
const TX_LOOK=12, TX_DAYS=7;      /* the words of a morning look; the days a result can wait where no test closes it */
const txKind=e=>e.kind==='d1'||e.kind==='d2'||e.kind==='test';
const txNoon=()=>{const h=new Date().getHours();return h>=12||h<TM_TURN;};

/* ---- what is kept ---- */
const txRows=(day,k,l)=>(sdDay(day).q||[]).filter(x=>!x.x&&x.k===k&&x.l===l);
const txRes=e=>txRows(e.day,e.kind,e.l).filter(x=>x.w||x.skip).pop()||null;      /* the last word on it */
const txReady=e=>txRows(e.day,e.kind,e.l).find(x=>x.rd)||null;                    /* the first: as it was that morning */
function txKeep(day,o){const rec=sdMine(day);(rec.q=rec.q||[]).push(Object.assign({at:Date.now(),dv:DEVICE.id},o));}
/* right and asked, of a result; and of the words that were ready that morning */
function txScore(e,x){
  const rd=txReady(e), asked=id=>!x.r||x.r.includes(id)||x.w.includes(id), of=rd?rd.rd.filter(asked):null;
  const n=x.r?x.r.length+x.w.length:x.n;
  return {n,ok:n-x.w.length,ready:of?of.length:-1,held:of?of.filter(id=>!x.w.includes(id)).length:0};
}
/* How many were ready, as it stood that morning: kept before the first answer of the day changes it (sdAnswer), and
   before a result is saved. A day whose words may have been written since cannot be known any more and stays open. */
function txSnap(){
  const today=tmToday(); if(TX.snap===today)return; TX.snap=today;
  txPast(tmAdd(today,-TX_DAYS),true).forEach(e=>{if(!txReady(e)&&!txRes(e)&&txStill(e.day))txKeep(e.day,{l:e.l,k:e.kind,n:e.ids.length,rd:e.ids.filter(id=>tmReadyOne(S.cards[id+':prod'],e.day))});});
}
/* nothing has been written, or started over, since that day began */
function txStill(day){
  const T=tmGet(), today=tmToday();
  for(let d=day;d<=today;d=tmAdd(d,1)){if(((T.days||{})[d]||{}).done||(sdDay(d).o||[]).length||sdAnswers(sdDay(d)).some(o=>'cpwae'.includes(o.k)))return false;}
  return true;
}
/* the dated things behind him, or of today once it is noon (`early`: today's at any hour), oldest first */
function txPast(from,early){
  const today=tmToday(); return tmEvents(tmGet(),tmM(),from).filter(e=>txKind(e)&&e.ids.length&&(e.day<today||e.day===today&&(early||txNoon())));
}
/* those Today asks about: a 聽寫 until its lesson's test is over, a test for a week; none he has answered or left out */
function txAsk(){
  const T=tmGet(), today=tmToday();
  return txPast(tmAdd(today,-60)).filter(e=>{const t=e.kind==='test'?'':(T.lessons[e.l]||{}).test, last=tmIsDay(t)&&t>=e.day?t:tmAdd(e.day,TX_DAYS);return today<=last&&!txRes(e);});
}

/* ---- Today ---- */
/* the row of a thing dated today: the morning look until noon, then how it went */
function txToday(e,today){
  if(!txKind(e))return homeEvRow(e,today);
  const x=txRes(e); if(x&&x.w){const s=txScore(e,x);return txEv(e,today,txShort(e),`${s.ok} of ${s.n} right`,'See it');}
  if(txNoon())return x?'':txRow(e,today);
  const ids=tmLook(S.cards,e.ids,today,TX_LOOK), name=txShort(e);
  if(!ids.length)return `<div class="ev">${txDate(e.day,today)}<div class="ev-b"><b>${name}</b><div class="small muted">You are ready</div></div></div>`;
  if(txLookNow(e))return `<div class="ev">${txDate(e.day,today)}<div class="ev-b"><b>${name}</b><div class="small muted">${ids.length===1?'The word':`The ${ids.length} words`} most likely to go wrong</div></div></div><button type="button" class="btn big tx-look" onclick="txLook('${e.day}','${e.kind}',${e.l})">Morning look · ${txMin(ids.length)}</button>`;
  return `<button type="button" class="ev go" onclick="txLook('${e.day}','${e.kind}',${e.l})" title="the words most likely to go wrong, heard and written once">${txDate(e.day,today)}<div class="ev-b"><b>${name}</b><div class="small muted">${ids.length} more word${ids.length===1?'':'s'} · ${txMin(ids.length)}</div></div><span class="ev-r">Morning look ›</span></button>`;
}
/* before noon, until one of its words has been written today: then it is the thing to do now, and Today's filled button */
function txLookNow(e){
  const today=tmToday(); if(!txKind(e)||e.day!==today||txNoon()||txRes(e)||!tmLook(S.cards,e.ids,today,TX_LOOK).length)return false;
  const ids=new Set(e.ids); return !sdAnswers(sdDay(today)).some(o=>'wpca'.includes(o.k)&&ids.has(o.id));
}
const txMin=n=>{const m=Math.max(1,Math.round(n*25/60));return m+' minute'+(m===1?'':'s');};      /* a rehearsed word, written and marked: about 25 seconds */
const txOf=e=>' · Book '+bookOf(e.l)+' Lesson '+lnInBook(e.l);
const txShort=e=>(e.kind==='test'?'Test':sdEvName(e))+txOf(e);      /* in a row of Today, on one line */
function txDate(day,today){
  const d=new Date(tmMs(day)), f=o=>d.toLocaleDateString('en-GB',o);
  return `<div class="ev-d${day===today?' soon':''}"><b>${day===today?'Today':f({weekday:'short'})}</b><span>${f({day:'numeric',month:'short'})}</span></div>`;
}
function txEv(e,today,name,sub,go){return `<button type="button" class="ev go" onclick="txSheet('${e.day}','${e.kind}',${e.l})">${txDate(e.day,today)}<div class="ev-b"><b>${name}</b><div class="small muted">${sub}</div></div><span class="ev-r">${go} ›</span></button>`;}
const txName=e=>e.kind==='test'?'the lesson test':sdEvName(e);
function txRow(e,today){return txEv(e,today,`How did ${txName(e)} go?`,'Book '+bookOf(e.l)+' Lesson '+lnInBook(e.l)+' · '+e.ids.length+' words','Mark it');}
function txFind(day,k,l){return tmEvents(tmGet(),tmM(),day).find(e=>e.day===day&&e.kind===k&&e.l===l)||null;}
function txLook(day,k,l){
  const e=txFind(day,k,l), ids=e?tmLook(S.cards,e.ids,tmToday(),TX_LOOK):[]; if(!ids.length){renderHome();return;}
  rhRun(ids,'Morning look · '+sdEvName(e),'home');
}

/* ---- the sheet ---- */
/* the lesson's own results, on its sheet in the Library: any past one can be filled in, or seen, from there */
function txLesson(l){
  const list=txPast('1970-01-01').filter(e=>e.l===l); if(!list.length)return '';
  return `<div class="tx-lib">${list.map(e=>{const x=txRes(e), s=x&&x.w?txScore(e,x):null;
    return `<button type="button" class="link small" onclick="txSheet('${e.day}','${e.kind}',${l},'lib')">${s?`${sdEvName(e)}: ${s.ok} of ${s.n} right`:`How did ${txName(e)} go?`} ›</button>`;}).join('')}</div>`;
}
function txSheet(day,k,l,from){
  const e=txFind(day,k,l); if(!e)return;
  if(!TX.cur||TX.cur.day!==day||TX.cur.kind!==k||TX.cur.l!==l)TX.marks={};      /* the same one opened again keeps what was tapped */
  TX.cur=e; TX.from=from||''; txDraw();
}
/* what a word is marked: 1 wrong, 3 right, 0 not on the test */
function txMark(id,x){
  if(x)return x.w.includes(id)?1:x.r&&!x.r.includes(id)?0:3;
  return TX.marks[id]||(TX.cur.kind==='test'?0:3);
}
function txChip(id,x){
  const w=tmW(id), g=txMark(id,x), say=['not on the test','wrong','','right'][g];
  return `<button type="button" class="tx-c${g===1?' bad':g===3&&TX.cur.kind==='test'?' ok':''}" data-id="${id}"${x?' disabled':` onclick="txTap('${id}')"`} aria-label="${esc(w.t)}, ${say}" title="${esc(w.m)}"><span class="zh">${esc(w.t)}</span><span class="tx-p">${tonePinyin(esc(w.p))}</span><i>${g===1?'✗':g===3&&TX.cur.kind==='test'?'✓':''}</i></button>`;
}
function txDraw(){
  const e=TX.cur, x=txRes(e), done=x&&x.w?x:null, test=e.kind==='test', m=shHost(), when=new Date(tmMs(e.day)).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
  const how=done?'':test?`Tap a word once if it was marked wrong, twice if it was right. Leave out what was not on the test. <span class="link" role="button" tabindex="0" onclick="txRest()">The rest was right</span>`:'Tap the words that were marked wrong. The others count as written right that day.';
  m.innerHTML=`<div class="modal-card lib-ls tx"><div class="sheet-h"><b>${sdEvName(e)}${txOf(e)}</b><button class="xbtn" onclick="${TX.from==='lib'?`libLessonSheet(${e.l})`:'shClose()'}" aria-label="close">✕</button></div>
    <div class="small muted">${when}</div>${how?`<div class="small tx-how">${how}</div>`:''}
    <div class="tx-g">${e.ids.map(id=>txChip(id,done)).join('')}</div>
    <div class="tx-f"><span class="small" id="txN"></span>${done?(txBack()&&TX.back.at===done.at?'<button type="button" class="btn ghost" onclick="txUndo()">Undo</button>':'')
      :`<button type="button" class="link small" onclick="txSkip()">Don’t ask</button><button type="button" class="btn" id="txGo" onclick="txSave()">Save</button>`}</div></div>`;
  m.style.display='flex'; txCount(done);
}
function txCount(x){
  const ids=TX.cur.ids, n=x?txScore(TX.cur,x).n:ids.filter(id=>txMark(id)).length, ok=x?txScore(TX.cur,x).ok:ids.filter(id=>txMark(id)===3).length;
  const el=document.getElementById('txN'), go=document.getElementById('txGo'); if(el)el.innerHTML=n?`<b>${ok} of ${n}</b> right`:'Nothing marked yet'; if(go)go.disabled=!n;
}
function txTap(id){
  const test=TX.cur.kind==='test', g=txMark(id); TX.marks[id]=test?(g===0?1:g===1?3:0):g===1?3:1;
  const el=document.querySelector('.tx-c[data-id="'+id+'"]'); if(el){el.outerHTML=txChip(id);const b=document.querySelector('.tx-c[data-id="'+id+'"]');if(b)b.focus({preventScroll:true});} txCount();
}
function txRest(){TX.cur.ids.forEach(id=>{if(!TX.marks[id])TX.marks[id]=3;});txDraw();const b=document.getElementById('txGo');if(b)b.focus({preventScroll:true});}
function txLeave(){const l=TX.cur.l, lib=TX.from==='lib'; TX.cur=null; TX.marks={}; if(lib)libLessonSheet(l);else shClose(); if(view==='home')renderHome();}
function txSkip(){const e=TX.cur; txKeep(e.day,{l:e.l,k:e.kind,skip:1}); save(); txLeave();}

/* Each mark is that day's write, once: a word written right in the app the same day moves no further. On the day itself
   it goes the way of every other write (tmWrite); on a day gone by, tmMarked. Undo, until the day
   turns and also after the app was closed (TX_BACK, this device), puts back each card that has not been answered since (one that
   another device's undo put together out of these marks is put back too: tmSettle, js/term.js), takes off the day's counts and the hard list what the marks put on them, and marks the answers and the result as taken back. */
const TX_BACK='zika_marks_undo', txFlat=o=>o===undefined?'':JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort((a,b)=>a[0]<b[0]?-1:1)):v);   /* the cloud gives a card's fields back in another order */
function txBack(){
  if(!TX.back)try{TX.back=JSON.parse(store.getItem(TX_BACK)||'null');}catch(e){}
  if(TX.back&&TX.back.day!==tmToday()){TX.back=null;try{store.removeItem(TX_BACK);}catch(e){}} return TX.back;
}
function txSave(){
  const e=TX.cur, today=tmToday(), T=tmGet(), M=tmM(), D=e.day, test=e.kind==='test', w=[], r=[], copy=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x));
  TX.snap=''; txSnap();
  const b={at:0,day:today,on:D,was:{},now:{},toks:[],hard:[],slip:copy(S.slip||{}),k:dkey(new Date()),rev:0,nw:0}, hard=new Set(S.hard||[]), n0=S.log[b.k]||{}, r0=n0.rev||0, w0=n0.new||0;
  e.ids.forEach(id=>{
    const g=txMark(id), cid=id+':prod'; if(!g)return; (g===1?w:r).push(id);
    b.was[cid]=copy(S.cards[cid]); b.toks.push(sdClass(D,id,g));
    if(D===today)tmWrite(id,g); else if(tmMarked(T,M,S.cards,id,g,D,today,Date.now()))addHard(id);
    b.now[cid]=txFlat(S.cards[cid]); slWrote(id,g,null,D);
  });
  b.slipNow={}; for(const c in (S.slip||{}))if(txFlat(S.slip[c])!==txFlat(b.slip[c]))b.slipNow[c]=txFlat(S.slip[c]);
  QV++; tmDayRefresh();
  txKeep(D,Object.assign({l:e.l,k:e.kind,n:e.ids.length,w},test?{r}:{})); b.at=txRes(e).at; b.hard=(S.hard||[]).filter(id=>!hard.has(id)); const n1=S.log[b.k]||{}; b.rev=(n1.rev||0)-r0; b.nw=(n1.new||0)-w0;
  TX.back=b; try{store.setItem(TX_BACK,JSON.stringify(b));}catch(x){} save(); txLeave();
  toast(`${r.length} of ${r.length+w.length} right${w.length?` · ${w.length===1?'the other comes':'the others come'} back`:''}`,{action:'Undo',onAction:txUndo,ms:9000});
}
function txUndo(){
  const b=txBack(), T=tmGet(), kept=new Set(); if(!b){shClose();toast('Its day is over: the result stands');return;} TX.back=null; try{store.removeItem(TX_BACK);}catch(e){}
  b.toks.forEach(n=>sdEdit(n,x=>{x.g='x';}));
  const mine=new Set(b.toks.map(n=>DEVICE.id+' '+n));
  for(const cid in b.now){
    const id=cid.split(':')[0], c=S.cards[cid], was=txFlat(b.was[cid]), same=was===b.now[cid]; if(same&&txFlat(c)===was)continue;
    if(txFlat(c)===b.now[cid]){mgBack(S,S.cards,cid,b.was[cid]);if(tmReplay(id))kept.add(id);continue;}
    const at=same?0:JSON.parse(b.now[cid]).last;
    /* written again since, on top of the mark: the card goes back to what it was before the mark, and what he wrote since is put in again */
    if(at&&c&&c.t&&!c.o&&!c.rp&&c.last>at&&sdAnswers(sdDay(tmDay(c.last))).some(o=>o.id===id&&'ncpwa'.includes(o.k)&&Math.abs(tmMs(tmDay(c.last))+o.t*1000-c.last)<2000)){
      mgBack(S,S.cards,cid,b.was[cid]); S.un[cid]=Object.assign({},S.un[cid],{[at]:Date.now()}); if(tmReplay(id))kept.add(id); const n=S.cards[cid]; if(mgVoid(S.un,cid,n))n.last++; continue;   /* the write, put in again, is not the one that went with the mark: a copy that has that one takes this */
    }
    if(!(c&&c.rp&&c.rp.n.some(n=>mine.has(n))))kept.add(id);      /* one answered since keeps its answer */
    if(same)continue;
    if(at&&at!==(c||{}).last)S.un=Object.assign({},S.un,{[cid]:Object.assign({},(S.un||{})[cid],{[at]:Date.now()})});   /* a device out of reach may hold the marked card still */
    for(let o=c&&c.o;o;o=(o.w||{}).o)if(txFlat(o.w)===b.now[cid]){o.w=b.was[cid];break;}      /* started over since: what is under it */
  }
  tmSettle();
  S.hard=(S.hard||[]).filter(id=>!b.hard.includes(id)||kept.has(id));
  logTake(b.k,b.rev,b.nw);
  slBack(slRows(),b.slip,Date.now(),Object.keys(b.slipNow).filter(c=>txFlat((S.slip||{})[c])===b.slipNow[c]));
  const x=(sdDay(b.on).q||[]).find(q=>q.at===b.at&&q.dv===DEVICE.id&&q.w); if(x)x.x=1;
  QV++; if((T.days||{})[b.day]){T.days[b.day].un=Date.now();tmDayRefresh();}
  save(); shClose(); if(view==='home')renderHome(); toast('Taken back');
}

/* ---- My study: ready against right ---- */
const TX_SHOW=9;
function txTable(all){
  const list=txPast('1970-01-01').map(e=>({e,x:txRes(e)})).filter(o=>o.x&&o.x.w).map(o=>Object.assign(o,txScore(o.e,o.x))).reverse(); if(!list.length)return '';
  const rows=(all?list:list.slice(0,TX_SHOW)).map(o=>`<tr><td><button type="button" class="link" onclick="txSheet('${o.e.day}','${o.e.kind}',${o.e.l})">B${bookOf(o.e.l)} L${lnInBook(o.e.l)} ${o.e.kind==='test'?'test':sdEvName(o.e)}</button></td><td>${o.ready<0?'–':o.ready+' of '+o.n}</td><td><b>${o.ok}</b> of ${o.n}</td></tr>`).join('');
  return `<div class="lab dlab">Ready, and right in class</div><table class="tx-t"><thead><tr><th></th><th>Ready that morning</th><th>Right</th></tr></thead><tbody>${rows}</tbody></table>${list.length>TX_SHOW&&!all?`<button type="button" class="link small" onclick="this.parentNode.innerHTML=txTable(true)">Show all ${list.length}</button>`:''}${txFair(list)}`;
}
/* after three of them: does "ready" mean what it says? of the words that were ready that morning, how many were right */
function txFair(list){
  const L=list.filter(o=>o.ready>=0); if(L.length<3)return '';
  const n=L.reduce((a,o)=>a+o.ready,0), ok=L.reduce((a,o)=>a+o.held,0), un=L.reduce((a,o)=>a+o.n-o.ready,0), uk=L.reduce((a,o)=>a+o.ok-o.held,0); if(n<10)return '';
  const p=ok/n, say=p>=.9?'“Ready” has held':p>=.75?'“Ready” is a little generous':'“Ready” is too generous';
  return `<div class="small tx-fair">${say}: ${ok} of ${n} ready words were right.${p>=.75&&un>=10&&uk/un>=.8?` It is strict, too: so were ${uk} of the ${un} that were not ready.`:''}</div>`;
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
