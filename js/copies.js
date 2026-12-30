/* The copies of the deck this browser keeps (v99), apart from the deck itself. Prefix cp*.

   The deck stays in localStorage, which Safari holds to 5 MB at two bytes a character. The copies used to lie beside it
   there (one a day for three days, and two from before a change to every card) and were about to push it out. They are in
   IndexedDB now, where there is room for hundreds of times as much:

     day:2026-12-28   the deck as it was last kept on that day, at most every ten minutes; the newest fourteen stay
     pre:v69          the deck from before the ladder; pre:spread, from before the older books' spread. The first is kept.

     before:<time>    the deck a file or a copy was put in place of (deckReplace, js/settings.js); the newest three stay

   A device with a sync code also sees to one copy a day in its room (cpCloud*, the second half of this file).

   A copy counts as kept only once it has been read back and is the same, letter for letter (cpPut). Nothing waits for any
   of this: a browser whose IndexedDB does not answer has no copies, and the deck is stored as always.

   What still arrives in localStorage under the three old keys is brought over by cpMove, and an old key goes only when all
   it held has been read back: the copies of v98 and before, and the two copies made in the middle of start-up, which
   cannot wait for an answer (js/boot.js, tmWallDue in js/term.js).

   When the deck does not fit beside them (deckStore, js/core.js) it waits for the move, which takes a moment (cpWait). Only
   where IndexedDB does not answer do copies make way, one at a time and the one least missed first (cpFree). */

const CP_DAYS=14, CP_BEFORE=3, CP_SNAP='zika_snap_v1', CP_PRE={zika_pre_v69:'pre:v69',zika_pre_spread:'pre:spread'};
/* list: what is kept, newest first, [{id, at, n: characters}], null until it has been read. q: one thing at a time. held:
   {id: deck}, what cpFree took out of localStorage and is not in IndexedDB yet. kept: has the browser promised not to clear it.
   move: since when old keys are being brought over (0: not now); off: the last try failed; wait: since when the deck waits
   for that; did: he has answered something since the start; rush: the page is going, so it waits no longer */
const CP={db:null,q:Promise.resolve(),list:null,held:{},last:0,kept:null,rest:0,move:0,off:false,wait:0,rush:false,soon:false,did:false};

const CP_LATE=5000, CP_WAIT=3000;   /* ms: after so long IndexedDB is taken not to answer; so long the deck waits for a move */

/* ---------- the database: `meta` says what there is, `copy` holds it ---------- */
function cpDb(){
  return CP.db=CP.db||new Promise((ok,no)=>{
    const r=indexedDB.open('zika-copies',1); let late=false; const t=setTimeout(()=>{late=true;CP.db=null;no(new Error('IndexedDB does not answer'));},CP_LATE);
    r.onupgradeneeded=()=>{r.result.createObjectStore('meta',{keyPath:'id'});r.result.createObjectStore('copy');};
    r.onsuccess=()=>{clearTimeout(t);const db=r.result;if(late){db.close();return;}db.onversionchange=db.onclose=()=>{try{db.close();}catch(e){}CP.db=null;};ok(db);};
    r.onerror=()=>{clearTimeout(t);CP.db=null;no(r.error);};
  });
}
/* f(meta, copy) in one transaction; answers what the request it returns found, once the transaction is through */
async function cpTx(mode,f,again){
  try{
    const db=await cpDb(); return await new Promise((ok,no)=>{
      const t=db.transaction(['meta','copy'],mode), r=f(t.objectStore('meta'),t.objectStore('copy'));
      t.oncomplete=()=>ok(r&&r.result); t.onabort=t.onerror=()=>no(t.error||new Error('IndexedDB refused'));
    });
  }catch(e){CP.db=null;if(again)throw e;return cpTx(mode,f,true);}   /* Safari drops the connection of an app that was in the background: once more on a new one */
}
const cpGet=id=>cpTx('readonly',(m,c)=>c.get(id));
const cpDel=id=>cpTx('readwrite',(m,c)=>{m.delete(id);c.delete(id);});
async function cpPut(id,json,at){
  await cpTx('readwrite',(m,c)=>{m.put({id,at:at||Date.now(),n:json.length});c.put(json,id);});
  if(await cpGet(id)!==json){await cpDel(id);throw new Error('a copy of the deck did not read back the same');}   /* a bad one is not left to be taken for a good one */
}
async function cpRead(){CP.list=((await cpTx('readonly',m=>m.getAll()))||[]).sort((a,b)=>a.id<b.id?1:-1);cpPaint();return CP.list;}
/* one after the other; an error is kept for the report, and what comes after it still runs. Answers true when it went through */
function cpDo(f){return CP.q=CP.q.then(f).then(()=>true,e=>{dvErr('keeping a copy',e);return false;});}
function cpPaint(){dvPaint();const c=document.getElementById('copyCard');if(!c)return;const h=document.createElement('div'), open=[...c.querySelectorAll('details')].map(d=>d.open);h.innerHTML=cpPanel();h.querySelectorAll('details').forEach((d,i)=>{d.open=!!open[i];});c.replaceWith(h.firstElementChild);}

/* ---------- a copy a day ---------- */
function snapshot(){
  if(!DECK_READY||DECK_HELD)return;
  const now=Date.now(); if(now-CP.last<600000)return; CP.last=now;
  if(cpOld().length||Object.keys(CP.held).length)cpMove();   /* what could not be brought over before */
  const day=tmToday(), json=JSON.stringify(S);   /* the study day, as everywhere: what is done at one in the morning is the evening's */
  cpDo(async()=>{await cpPut('day:'+day,json,now);for(const x of (await cpRead()).filter(x=>/^day:/.test(x.id)).slice(CP_DAYS))await cpDel(x.id);await cpRead();});
}
const cpDays=()=>(CP.list||[]).filter(x=>/^day:/.test(x.id));
/* the deck as it is, before another is put in its place. Answers whether it is kept */
function cpBefore(json){
  const now=Date.now();
  return cpDo(async()=>{await cpPut('before:'+now,json,now);for(const x of (await cpRead()).filter(x=>/^before:/.test(x.id)).slice(CP_BEFORE))await cpDel(x.id);await cpRead();});
}

/* ---------- out of localStorage ---------- */
const cpOld=()=>[CP_SNAP,...Object.keys(CP_PRE)].filter(k=>store.getItem(k)!==null);
/* what an old key holds, as [id, deck] pairs: of one that cannot be read, nothing (v98 wrote over it) */
function cpParts(key,raw){
  if(CP_PRE[key])return [[CP_PRE[key],raw]];
  try{return Object.entries(JSON.parse(raw)).filter(([,v])=>typeof v==='string').map(([day,json])=>['day:'+day,json]);}catch(e){return [];}
}
const cpSound=json=>{try{return !!JSON.parse(json).cards;}catch(e){return false;}};
/* One that is there already and is another was made later (a day), or is the first (pre:): it stands, if it can be read */
async function cpBring(id,json){
  const is=await cpGet(id); if(is===json||is!==undefined&&cpSound(is))return;
  await cpPut(id,json,/^day:/.test(id)?tmMs(id.slice(4)):0);
}
function cpMove(){
  if(cpOld().length)CP.move=CP.move||Date.now();
  return cpDo(async()=>{
    for(const key of cpOld()){
      const raw=store.getItem(key); for(const [id,json] of cpParts(key,raw))await cpBring(id,json);
      if(store.getItem(key)===raw)store.removeItem(key);
    }
    for(const id in CP.held){const json=CP.held[id];await cpBring(id,json);if(CP.held[id]===json)delete CP.held[id];}
    await cpRead();
  }).then(ok=>{CP.move=0;CP.rush=false;CP.off=!ok;if(CP.wait)saveLocal();if(!ok)cpBack();return ok;});
}
/* The deck as it is, kept before start-up changes every card of it. Nothing can wait for an answer there, so it goes beside
   the deck, or into memory when there is no room, and is brought over from either. */
function cpPre(key){
  const id=CP_PRE[key]; if(store.getItem(key)!==null||CP.held[id])return; const json=JSON.stringify(S);
  try{store.setItem(key,json);}catch(e){CP.held[id]=json;} cpMove();
}
/* The deck did not fit (deckStore, js/core.js). Is it to wait? While the copies beside it are being brought over, yes: a moment
   later there is room (cpMove stores it then), and if the app is closed before that, nothing is gone but what start-up itself
   put in the deck, which the next start puts in again. No longer than CP_WAIT, and not where IndexedDB has failed. */
function cpWait(){
  if(CP.off||CP.rush||!cpOld().length)return false; if(!CP.move)cpMove(); if(Date.now()-CP.move>=CP_WAIT)return false;
  if(!CP.wait){CP.wait=Date.now();setTimeout(()=>{if(CP.wait)saveLocal();},CP_WAIT);} return true;
}
/* The page is going and the deck still waits: with an answer of his in it, or after the first moments, it is stored at any
   price (js/boot.js). */
function cpHurry(){if(!CP.wait||!CP.did&&Date.now()-CP.wait<400)return false;return CP.rush=true;}
/* No waiting, or none that helped: one copy makes way, into memory, and from there to IndexedDB when it answers. First the two
   from before a change, then the oldest day. Answers whether there was one. */
function cpFree(){
  const key=[...Object.keys(CP_PRE),CP_SNAP].find(k=>store.getItem(k)!==null); if(!key)return false;
  const raw=store.getItem(key), parts=cpParts(key,raw).sort((a,b)=>a[0]<b[0]?-1:1), one=parts.shift(); if(one)CP.held[one[0]]=one[1];
  if(parts.length)store.setItem(key,JSON.stringify(Object.fromEntries(parts.map(([id,json])=>[id.slice(4),json]))));else store.removeItem(key);
  if(!CP.soon){CP.soon=true;Promise.resolve().then(()=>{CP.soon=false;cpMove();});}
  return true;
}
/* no IndexedDB: what is in memory goes back beside the deck, as much as fits */
function cpBack(){
  for(const id of Object.keys(CP.held).sort().reverse()){
    const key=Object.keys(CP_PRE).find(k=>CP_PRE[k]===id)||CP_SNAP, json=CP.held[id];
    try{store.setItem(key,key===CP_SNAP?JSON.stringify(Object.assign({[id.slice(4)]:json},Object.fromEntries(cpParts(key,store.getItem(key)||'{}').map(([d,j])=>[d.slice(4),j])))):json);delete CP.held[id];}catch(e){}
  }
}

/* ---------- how much there is, and whether it stays ---------- */
const CP_LIMIT=5*1024*1024;   /* Safari's, the smallest of the browsers he uses */
/* bytes in localStorage as Safari counts them. The deck is measured as it is stored (DECK_LEN); the rest once at the start
   and after a move, since it hardly changes */
function cpRest(){let n=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);n+=k.length+(k===KEY?0:localStorage.getItem(k).length);}}catch(e){}return CP.rest=n;}
const cpUsed=()=>2*(DECK_LEN+(CP.rest||cpRest()));
const cpMb=b=>(b/1048576).toFixed(1)+' MB';
function cpLine(){const n=cpDays().length;return cpMb(cpUsed())+' of the '+cpMb(CP_LIMIT)+' Safari allows'+(CP.list?' · '+(n===1?'one daily copy':n+' daily copies')+' kept apart from it':'');}
/* Once on a device, after the first answer given there: the browser is asked not to clear this storage when it runs short
   of room (Safari and Chrome decide by themselves and ask nobody). */
const CP_ASKED='zika_persist';
function cpAsk(){
  CP.did=true;
  try{
    if(store.getItem(CP_ASKED)!==null||!navigator.storage||!navigator.storage.persist)return; store.setItem(CP_ASKED,'asked');
    navigator.storage.persist().then(y=>{CP.kept=!!y;store.setItem(CP_ASKED,y?'yes':'no');dvPaint();},()=>{});
  }catch(e){}
}
/* at start-up (js/boot.js): the old keys, then the list, then today's copy */
function cpStart(){
  cpMove().then(cpRest); snapshot();
  try{if(navigator.storage&&navigator.storage.persisted)navigator.storage.persisted().then(y=>{CP.kept=!!y;dvPaint();},()=>{});}catch(e){}
}

/* ---------- a copy a day in the room ----------
   rooms/<code>/copies/<day> holds the deck, rooms/<code>/copies_list/<day> a line about it: {at, device, v, bytes}, with the
   server's time. The first sync of a study day makes them, on whichever device that is: the deck as it stands before that
   day's work. Every device listens to the list, so the others see that the day has its copy.
   Written once. Two devices opened together both find the day without a copy, and what a device sent over a bad line can
   arrive minutes later: so the copy is written on the condition that there is none (cpOnce), and the room itself refuses it
   when there is one. A condition can be put on one place only, so the line follows the copy, a moment later; a copy whose
   line never came gets it at the next sync, from whichever device.
   All of it goes by plain requests (cpHttp), not through the SDK, which waits without a word when there is no connection,
   does hours later what was asked of it then, and has one line for everything: a sync would wait behind a copy. A request
   fails at once, or after its time.
   The day is told by the server's clock, so a device whose own is wrong neither dates a copy wrong nor takes old ones away.
   Nothing waits for it: it begins two seconds after a sync that went through, when nothing is left to send. */
const CPC={list:null,off:0,t:null,wait:0,busy:false,again:false,err:false,lost:0,unsub:[]}, CP_CLOUD='zika_room_copy', CP_AREA='keeping the day’s copy';
const CP_KEEP=14, CP_WEEKS=8;   /* a copy a day for so many days, then one a week for so many weeks */
const CP_ASK=20000, CP_FETCH=60000, CP_SEND=120000;   /* ms: the wait for a small answer, for a whole copy, and for one to be sent */
function cpCloudRef(p){return SYNC.fb.ref(SYNC.fb.db,'rooms/'+SYNC.code+'/'+p);}
/* a request to the room, over after `ms`: reads `path` (`ask`: how), or does what `o` says. e.status: the room answered, and said no */
async function cpHttp(path,ms,o,ask=''){
  const c=new AbortController(), t=setTimeout(()=>c.abort(),ms), over=new Promise((ok,no)=>c.signal.addEventListener('abort',()=>no(new Error('the room does not answer'))));
  const go=async()=>{
    const code=SYNC.code, key=await SYNC.fb.auth.currentUser.getIdToken();
    const r=await fetch(FIREBASE_CONFIG.databaseURL+'/rooms/'+encodeURIComponent(code)+path+'.json?auth='+key+ask,Object.assign({cache:'no-store',signal:c.signal},o));
    if(!r.ok)throw Object.assign(new Error('the room said no ('+r.status+')'),{status:r.status}); return o?null:r.json();
  };
  try{return await Promise.race([go(),over]);}finally{clearTimeout(t);}
}
/* `v` at `path`, if nothing is there; what is there stands (412) */
function cpOnce(path,v,ms){return cpHttp(path,ms,{method:'PUT',headers:{'if-match':'null_etag'},body:JSON.stringify(v)}).catch(e=>{if(e.status!==412)throw e;});}
const cpCloudDay=()=>tmDay(Date.now()+CPC.off);
function cpCloudStop(){CPC.unsub.forEach(f=>{try{f();}catch(e){}});CPC.unsub=[];CPC.list=null;CPC.err=CPC.again=false;CPC.wait=0;clearTimeout(CPC.t);}
function cpCloudListen(){   /* once the room has said what it holds (fbListen, js/sync.js) */
  const f=SYNC.fb;
  CPC.unsub=[f.onValue(f.ref(f.db,'.info/serverTimeOffset'),s=>{CPC.off=+s.val()||0;}),
    f.onValue(cpCloudRef('copies_list'),s=>{CPC.list=s.val()||{};CPC.err=false;const last=cpCloudDays()[0];try{if(last)store.setItem(CP_CLOUD,String(CPC.list[last].at||0));else store.removeItem(CP_CLOUD);}catch(e){}cpPaint();cpCloudSoon();},e=>{CPC.err=true;dvErr(CP_AREA,e);cpPaint();})];
}
const cpCloudDays=()=>Object.keys(CPC.list||{}).filter(tmIsDay).sort().reverse();
/* a sync went through (syncUI, js/sync.js), or the list arrived. One that goes through while this is at work is looked at after it */
function cpCloudSoon(){
  if(CPC.busy){CPC.again=true;return;}
  if(!CPC.list||!SYNC.code||SYNC.status!=='ok'||CPC.list[cpCloudDay()]||Date.now()<CPC.wait)return;
  clearTimeout(CPC.t); CPC.t=setTimeout(cpCloudWrite,2000);
}
/* nothing here is unsent, and there is a deck: one with nothing in it is never the day's copy */
const cpCloudClean=()=>!!SYNC.fb&&!!SYNC.code&&SYNC.status==='ok'&&!SYNC.dirty&&!SYNC.pushing&&DECK_READY&&!DECK_HELD&&!!Object.keys(S.cards||{}).length;
async function cpCloudWrite(){
  if(CPC.busy||!cpCloudClean())return;   /* the next sync asks again */
  CPC.busy=true;
  try{
    const day=cpCloudDay(), code=SYNC.code, ask=k=>cpHttp('/copies/'+day+'/'+k,CP_ASK);
    if(!await ask('at')){
      /* Connected is not yet synced: a device that comes back says "synced" before the room's deck has reached it, and its own may
         be days old. So the room is asked which deck it holds, and only that one is copied. If it is another, it is on its way
         here, and its arrival is a sync that asks again. */
      const holds=await cpHttp('/study_state/synced_at',CP_ASK); if(!holds||holds!==SYNC.remoteAt||SYNC.code!==code||!cpCloudClean())return;
      const json=JSON.stringify(S);
      try{await cpOnce('/copies/'+day,{json,device_id:DEVICE.id,at:{'.sv':'timestamp'},device:DEVICE.name,v:APP_VERSION,bytes:json.length},CP_SEND);}
      catch(e){if(SYNC.code!==code||!await ask('at'))throw e;}   /* refused, or no answer, and the day has its copy all the same */
    }
    if(!await cpCloudLine(day,code))return; CPC.lost=0;
    /* an earlier day whose line never came, because the app was closed in between and nobody synced again that day: it gets it now, or it would never be seen nor taken away */
    const lined=cpCloudDays().concat(day); for(const d of Object.keys(await cpHttp('/copies',CP_ASK,null,'&shallow=true')||{}))if(tmIsDay(d)&&!lined.includes(d)&&await cpCloudLine(d,code))lined.push(d);
    const keep=cpKeep(lined,day), gone={}; for(const d of lined)if(!keep.has(d)){gone['copies/'+d]=null;gone['copies_list/'+d]=null;}
    if(SYNC.code===code&&Object.keys(gone).length)await cpHttp('',CP_ASK,{method:'PATCH',body:JSON.stringify(gone)});
  }catch(e){   /* the room said no: not again for ten minutes. A connection that went is no fault of anything: again after one, and told only at the third time in a row */
    const no=e.status||/denied/i.test(e.message); CPC.wait=Date.now()+(no?600000:60000); if(no||++CPC.lost===3)dvErr(CP_AREA,e);
  }
  finally{CPC.busy=false;if(CPC.again){CPC.again=false;cpCloudSoon();}}
}
/* the line about a day's copy, from what the room holds of it. Answers whether there is a copy */
async function cpCloudLine(day,code){
  const [at,device,v,bytes]=await Promise.all(['at','device','v','bytes'].map(k=>cpHttp('/copies/'+day+'/'+k,CP_ASK))); if(!at||SYNC.code!==code)return false;
  await cpOnce('/copies_list/'+day,{at,device:device||'',v:v||0,bytes:bytes||0},CP_ASK); return SYNC.code===code;
}
/* which of these days' copies stay: the last fourteen days, then the first of each week for eight weeks. The first, so that
   the choice made while a week goes by is the one that holds when it is over. */
function cpKeep(days,today){
  const keep=new Set(), weeks={}, week=d=>Math.floor((tmNum(d)+3)/7);
  for(const d of [...days].sort()){const n=tmNum(today)-tmNum(d);if(n<CP_KEEP)keep.add(d);else if(n<CP_KEEP+7*CP_WEEKS&&!weeks[week(d)]){weeks[week(d)]=1;keep.add(d);}}
  return keep;
}

/* ---------- Settings: the copies, each to save as a file or to put back ----------
   `id` is a copy of this browser's (day:, before:) or of the room (room:<day>). A row opens a sheet with the two buttons. What
   a tap asked for is done only while its sheet is still open: a copy that arrives later replaces nothing. */
async function cpDeck(id){
  const json=/^room:/.test(id)?await cpHttp('/copies/'+id.slice(5)+'/json',CP_FETCH):await cpGet(id);
  let p=null; try{p=JSON.parse(json||'null');}catch(e){} if(!p||!p.cards)throw Object.assign(new Error('that copy could not be read'),{status:1}); return p;
}
/* the day of a copy in words. One dated after today (kept past midnight by a release before v105, or this device's clock is behind) is called by its date */
const cpWhen=d=>tmWhen(d,d>tmToday()?'2000-01-01':'');
const cpName=id=>/^before:/.test(id)?'the deck from before '+fmtT(+id.slice(7)):'the copy of '+cpWhen(id.replace(/^\w+:/,''));
function cpOpen(id,d){
  const m=shHost(), name=cpName(id);
  m.innerHTML=`<div class="modal-card" id="cpSheet"><div class="sheet-h"><b>${esc(name.charAt(0).toUpperCase()+name.slice(1))}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <p class="small muted">${/^room:/.test(id)?'In the cloud':'On this device'} · ${esc(d)}</p>
    <p class="small">Putting it back replaces the deck in the app${SYNC.code?', and every linked device takes it, with what was studied there since':''}. The deck of now is kept first, and you can undo it.</p>
    <div class="cpb"><button class="btn" type="button" onclick="cpPutBack('${id}')">Put this back</button><button class="btn ghost" type="button" onclick="cpSave('${id}')">Save as a file</button></div>
    <p class="small muted" id="cpSay" role="status"></p></div>`; m.style.display='flex';
}
/* the deck of the copy whose sheet is open, or null: it could not be had, which the sheet says, or the sheet was closed meanwhile */
async function cpAsked(id){
  const c=document.getElementById('cpSheet'), say=t=>{c.querySelector('#cpSay').textContent=t;}; if(!c||c.dataset.busy)return null; c.dataset.busy='1';
  if(/^room:/.test(id))say('Getting the copy…');
  try{const p=await cpDeck(id);if(!c.isConnected)return null;shClose();return p;}
  catch(e){delete c.dataset.busy;say(e.status||!/^room:/.test(id)?'That copy could not be read.':'That needs a connection. Nothing was changed.');return null;}
}
async function cpSave(id){const p=await cpAsked(id);if(p)exportDeck(p,'zika-progress-'+(/^before:/.test(id)?dkey(new Date(+id.slice(7)))+'-before':id.replace(/^\w+:/,'')+'-copy')+'.json');}
async function cpPutBack(id){const p=await cpAsked(id);if(p)await deckReplace(p,'Put back '+cpName(id));}
function cpRow(id,t,d){return shRow({cls:'cprow',t:esc(t),d:esc(d),on:`cpOpen('${id}',this.querySelector('.d').textContent)`});}
function cpPanel(){
  const cap=t=>t.charAt(0).toUpperCase()+t.slice(1), hm=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');};
  const rooms=cpCloudDays().map(d=>{const x=CPC.list[d];return cpRow('room:'+d,cap(cpWhen(d)),[x.at?hm(x.at):'',x.device?'from the '+x.device:'',x.bytes?cpMb(x.bytes):''].filter(Boolean).join(' · '));});
  const mine=(CP.list||[]).filter(x=>/^before:/.test(x.id)).map(x=>cpRow(x.id,'Before a deck was put in its place',fmtT(x.at)+' · '+cpMb(x.n))).concat(cpDays().map(x=>cpRow(x.id,cap(cpWhen(x.id.slice(4))),(x.at>tmMs(x.id.slice(4))?hm(x.at)+' · ':'')+cpMb(x.n))));
  const last=cpCloudDays()[0], a=shAbout('setCopies','Copies of your deck',`<p><b>In the cloud</b>: the first sync of a day, on any of your devices, keeps a copy of the deck as it is then. Nothing for you to do. Fourteen days stay, then one a week for eight weeks.</p><p><b>On this device</b>: the deck as it was at the end of each of the last fourteen days the app was open here.</p><p>Tap a copy to save it as a file or to put it back. Putting one back keeps the deck of now first, and Undo brings it back.</p>`);
  const fold=(l,n,t)=>l.length<=n?l.join(''):l.slice(0,n).join('')+`<details class="cpmore"><summary>${t(l.length-n)}</summary>${l.slice(n).join('')}</details>`;
  return `<div class="card" id="copyCard"><div class="lab">Copies of your deck${a.q}</div>${a.note}
    <div class="set-row"><div><b>Last backup</b><div class="d">${!SYNC.code?'This device is not linked, so no copy goes to the cloud. Link it in Cloud sync.':last?`In the cloud: ${esc(cpWhen(last))} at ${hm(CPC.list[last].at)}, from the ${esc(CPC.list[last].device||'other device')}`:CPC.err||SYNC.deaf?'The list of copies could not be read: the room said no.':CPC.list?'None yet. The first goes with the next sync.':'The list comes with the connection.'}</div></div></div>
    ${rooms.length?`<div class="lab dvlab">In the cloud</div><div class="cpl">${fold(rooms,2,n=>n+' earlier')}</div>`:''}
    <div class="lab dvlab">On this device</div><div class="cpl">${mine.length?fold(mine,1,n=>n+' earlier'):'<span class="small muted">none yet</span>'}</div>
  </div>`;
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
