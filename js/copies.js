/* The copies of the deck this browser keeps (v99), apart from the deck itself. Prefix cp*.

   The deck stays in localStorage, which Safari holds to 5 MB at two bytes a character. The copies used to lie beside it
   there (one a day for three days, and two from before a change to every card) and were about to push it out. They are in
   IndexedDB now, where there is room for hundreds of times as much:

     day:2026-12-28   the deck as it was last kept on that day, at most every ten minutes; the newest fourteen stay
     pre:v69          the deck from before the ladder; pre:spread, from before the older books' spread. The first is kept.

   A copy counts as kept only once it has been read back and is the same, letter for letter (cpPut). Nothing waits for any
   of this: a browser whose IndexedDB does not answer has no copies, and the deck is stored as always.

   What still arrives in localStorage under the three old keys is brought over by cpMove, and an old key goes only when all
   it held has been read back: the copies of v98 and before, and the two copies made in the middle of start-up, which
   cannot wait for an answer (js/boot.js, tmWallDue in js/term.js).

   When the deck does not fit beside them (deckStore, js/core.js) it waits for the move, which takes a moment (cpWait). Only
   where IndexedDB does not answer do copies make way, one at a time and the one least missed first (cpRoom). */

const CP_DAYS=14, CP_SNAP='zika_snap_v1', CP_PRE={zika_pre_v69:'pre:v69',zika_pre_spread:'pre:spread'};
/* list: what is kept, newest first, [{id, at, n: characters}], null until it has been read. q: one thing at a time. held:
   {id: deck}, what cpRoom took out of localStorage and is not in IndexedDB yet. kept: has the browser promised not to clear it.
   move: since when old keys are being brought over (0: not now); off: the last try failed; wait: since when the deck waits
   for that; rush: the page is going, so it waits no longer */
const CP={db:null,q:Promise.resolve(),list:null,held:{},last:0,kept:null,rest:0,move:0,off:false,wait:0,rush:false,soon:false};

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
function cpPaint(){dvPaint();const h=document.getElementById('snapRow');if(h)h.innerHTML=snapButtons();}

/* ---------- a copy a day ---------- */
function snapshot(){
  if(!DECK_READY||DECK_HELD)return;
  const now=Date.now(); if(now-CP.last<600000)return; CP.last=now;
  if(cpOld().length||Object.keys(CP.held).length)cpMove();   /* what could not be brought over before */
  const day=dkey(new Date()), json=JSON.stringify(S);
  cpDo(async()=>{await cpPut('day:'+day,json,now);for(const x of (await cpRead()).filter(x=>/^day:/.test(x.id)).slice(CP_DAYS))await cpDel(x.id);await cpRead();});
}
const snapList=()=>(CP.list||[]).filter(x=>/^day:/.test(x.id)).map(x=>x.id.slice(4));
function snapButtons(){const l=snapList();return l.length?l.map(k=>`<button class="btn ghost sm" onclick="snapRestore('${k}')">${k.slice(5)}</button>`).join(''):'<span class="small muted">none yet</span>';}
async function snapRestore(k){
  try{
    const json=await cpGet('day:'+k); if(!json)return;
    if(!confirm('Restore your progress as it was on '+k+'? This replaces what is in this browser now.'))return;
    const p=JSON.parse(json); p.settings=Object.assign({},p.settings||{},voiceKeep(p));
    const devs0=S.devs; S=p;DECK_EMPTY_OK=true;normalizeState(); dvCarry(devs0); try{tmWallDue();}catch(e){} undoStack.length=0; rq=null; cur=null; sdDrop(); fbReplaced(); save(); alert('Restored '+k); renderSet();
  }catch(e){alert('Could not restore that snapshot.');}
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
/* The page is going and the deck still waits: after the first moments there may be an answer of his in it, and then it is
   stored at any price (js/boot.js). */
function cpHurry(){if(!CP.wait||Date.now()-CP.wait<400)return false;return CP.rush=true;}
/* No waiting, or none that helped: one copy makes way, into memory, and from there to IndexedDB when it answers. First the two
   from before a change, then the oldest day. Answers whether there was one. */
function cpRoom(){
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
function cpLine(){const n=snapList().length;return cpMb(cpUsed())+' of the '+cpMb(CP_LIMIT)+' Safari allows'+(CP.list?' · '+(n===1?'one daily copy':n+' daily copies')+' kept apart from it':'');}
/* Once on a device, after the first answer given there: the browser is asked not to clear this storage when it runs short
   of room (Safari and Chrome decide by themselves and ask nobody). */
const CP_ASKED='zika_persist';
function cpAsk(){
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
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
