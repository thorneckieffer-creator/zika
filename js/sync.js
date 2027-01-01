/* Cloud sync (Firebase Realtime Database). Devices that share a sync code share one deck: every save writes the
   whole state to rooms/<code>/study_state, and a device takes the newest copy. When both copies hold work the other
   lacks (this device has changes it never sent, or the copy that came is behind this one: a device pushed an old deck)
   they are made one card by card (js/merge.js) and the result is sent back, so no day of writes is lost to a sync. A
   device that has never synced is still asked which copy to keep. localStorage stays the working copy, so the app is
   the same offline. What other users need: docs/multi-user.md. */

/* ---- 1. config ---- */
/* The web-app config from the Firebase console → Project settings → Your apps. It only names the project; the rules protect it. */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCIf0BwaqeRpraxEafWvQfGD1go06E1UKk",
  authDomain: "zika-sync.firebaseapp.com",
  databaseURL: "https://zika-sync-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "zika-sync",
  storageBucket: "zika-sync.firebasestorage.app",
  messagingSenderId: "804757392175",
  appId: "1:804757392175:web:6b37530a09b58e9317efda"
};
const FB_ROOM_KEY='zika_sync_code', FB_META_KEY='zika_sync_meta';
const FB_SDK='https://www.gstatic.com/firebasejs/10.12.0/';
/* ---- 3. sync state ---- */
const SYNC={status:'off',code:'',at:0,remoteAt:0,remoteDev:'',dirty:false,timer:null,fb:null,unsub:null,uid:null,
  online:navigator.onLine,lastErr:'',pushing:false,again:false,revert:null,applying:false,first:true,deaf:false,retry:0,log:[],okTimer:null,quietTimer:null};
function syncMetaSave(){try{store.setItem(FB_META_KEY,JSON.stringify({at:SYNC.at,dirty:SYNC.dirty,remoteDev:SYNC.remoteDev,had:SYNC.had,rep:SYNC.rep||0,seen:SYNC.seen,mine:SYNC.mine?1:0,clk:SYNC.clk||0,ahead:SYNC.ahead||{}}));}catch(e){}}
/* The learner replaced this device's deck on purpose (Import, a snapshot restored, Erase all progress, Undo of a sync):
   the next push says so, and a device that receives it takes it whole, even when it is behind that device's own copy.
   Without the mark another device would read a deliberate step back as a roll-back and merge its later work back in. */
function fbReplaced(){SYNC.rep=Date.now();syncMetaSave();}
/* SYNC.had remembers whether the deck this device last sent or took had cards in it: true, false (a new learner who has
   none yet, or a deck erased on purpose), or undefined on a device linked before this was kept, which counts as true. */
function syncSaw(){if(Object.keys(S.cards||{}).length)SYNC.had=true;else if(DECK_EMPTY_OK||SYNC.had===undefined)SYNC.had=false;}
/* the copies that went into this deck, and all this device has ever taken in: the later of the two for each device */
function syncSeen(){
  S.seen=S.seen||{}; SYNC.seen=SYNC.seen||{};
  for(const d of new Set([...Object.keys(S.seen),...Object.keys(SYNC.seen)]))S.seen[d]=SYNC.seen[d]=Math.max(S.seen[d]||0,SYNC.seen[d]||0);
}
/* the moment, by this device's own clock, after which work found here was done here and has not been sent (SYNC.clk), and
   what the other devices' clocks date later than that (SYNC.ahead). Work kept through a replaced deck is still to be sent. */
function syncStep(kept){const now=Date.now();SYNC.ahead=mgAhead(S,now);if(!kept)SYNC.clk=now;if(SYNC.revert&&!SYNC.revert.ahead){SYNC.revert.when=now;SYNC.revert.ahead=SYNC.ahead;}}
/* what he typed or pasted, as a code: out of a whole link (syncLink) the code alone, out of any other address nothing */
function normCode(c){
  c=String(c||''); const m=/sync=([a-z0-9-]+)/i.exec(c); if(m)c=m[1]; else if(/:\/\/|github\.io/i.test(c))return '';
  return c.toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,40);
}
function fbPath(){return 'rooms/'+SYNC.code+'/study_state';}
function fbLogLocal(kind,extra){SYNC.log.unshift({at:Date.now(),kind,extra:extra||''});if(SYNC.log.length>40)SYNC.log.pop();}

/* the blob we write: the full state as JSON (Firebase drops empty objects and
   coerces numeric keys, so the state itself travels as a string) plus readable mirrors */
function fbPayload(at){
  const json=JSON.stringify(S);
  const conf={}; try{const w=(S.conf&&S.conf.words)||{};for(const k in w)conf[k.replace(/[.#$\[\]\/]/g,'_')]=w[k];}catch(e){}
  let due=0,started=0; try{const q=buildQueue();due=q.learn.length+q.rev.length;started=Object.values(S.cards).filter(c=>c.st!==undefined).length;}catch(e){}
  return {v:18,json,device:DEVICE.name,device_id:DEVICE.id,synced_at:at,bytes:json.length,replace:SYNC.rep||0,
    conf,hard_list:(S.hard||[]).slice(),summary:{cards:Object.keys(S.cards).length,started,due,streak:streakCount()}};
}

/* ---- 4. SDK loading (module script injected at runtime; retried when we come back online) ---- */
let fbLoading=false;
function fbLoad(){
  if(SYNC.fb||fbLoading)return; if(!SYNC.code){syncUI('setup');return;}   /* a device with no code asks Firebase for nothing */
  if(window.__fbSDK){fbBoot();return;}
  fbLoading=true; syncUI('connecting');
  const s=document.createElement('script'); s.type='module';
  s.textContent=`import{initializeApp}from'${FB_SDK}firebase-app.js';
import{getDatabase,ref,set,get,onValue,push,serverTimestamp}from'${FB_SDK}firebase-database.js';
import{getAuth,signInAnonymously,onAuthStateChanged}from'${FB_SDK}firebase-auth.js';
window.__fbSDK={initializeApp,getDatabase,ref,set,get,onValue,push,serverTimestamp,getAuth,signInAnonymously,onAuthStateChanged};
window.fbBoot();`;
  s.onerror=()=>{fbLoading=false;SYNC.lastErr='Could not load the Firebase SDK';syncUI(navigator.onLine?'error':'offline');};
  document.head.appendChild(s);
  /* a module import failure does not fire onerror on the tag — poll instead */
  setTimeout(()=>{if(!window.__fbSDK&&fbLoading){fbLoading=false;SYNC.lastErr='Firebase SDK did not load (offline?)';syncUI(navigator.onLine?'error':'offline');}},8000);
}

window.fbBoot=async function(){
  fbLoading=false;
  const sdk=window.__fbSDK; if(!sdk||SYNC.fb)return;
  try{
    const app=sdk.initializeApp(FIREBASE_CONFIG), db=sdk.getDatabase(app), auth=sdk.getAuth(app);
    SYNC.fb=Object.assign({},sdk,{app,db,auth});
    syncUI('connecting');
    sdk.onAuthStateChanged(auth,u=>{if(u&&!SYNC.uid){SYNC.uid=u.uid;fbLogLocal('auth',u.uid.slice(0,6));fbStart();}});
    sdk.onValue(sdk.ref(db,'.info/connected'),s=>{
      const on=!!s.val(); SYNC.online=on;
      if(!on){if(SYNC.status!=='off')syncUI('offline');}
      else{ if(SYNC.status==='offline')syncUI(!SYNC.code?'setup':SYNC.deaf?'error':SYNC.first?'connecting':SYNC.dirty?'syncing':'ok'); if(SYNC.deaf)fbListen(); else if(SYNC.dirty&&SYNC.code)fbSchedulePush(); }
    });
    await sdk.signInAnonymously(auth);
  }catch(e){SYNC.lastErr=String(e&&e.message||e);fbLogLocal('error',SYNC.lastErr);dvErr('syncing',e);syncUI('error');}
};
function fbStart(){
  if(!SYNC.fb||!SYNC.uid)return;
  if(!SYNC.code){syncUI('setup');return;}
  fbListen();
}
function fbListen(){
  if(SYNC.unsub){try{SYNC.unsub();}catch(e){}SYNC.unsub=null;}
  cpCloudStop(); const f=SYNC.fb; SYNC.first=true; if(!SYNC.deaf)syncUI('connecting');
  SYNC.unsub=f.onValue(f.ref(f.db,fbPath()),snap=>{
    const r=snap.val(); if(SYNC.deaf){SYNC.deaf=false;syncUI('connecting');}
    if(SYNC.first){SYNC.first=false;cpCloudListen();fbInitial(r);} else fbOnRemote(r);   /* the copies the room keeps (js/copies.js), once it has answered */
  },err=>{   /* the room refuses, and this listener is over: the error stays on screen until a later one is answered (fbPush, or the connection coming back, starts it) */
    SYNC.lastErr=String(err&&err.message||err); if(!SYNC.deaf){fbLogLocal('error',SYNC.lastErr);dvErr('syncing',err);} SYNC.deaf=SYNC.first=true; syncUI('error'); cpPaint();
  });
}

/* ---- 5. reconcile ---- */
/* a deck this one has met: this device is among those that went into it, or its last writer went into this one. Two such
   decks are one learner's, so a device that joins a new room (the code was changed) merges and is asked nothing. */
function fbKin(r){
  let p=null; try{p=JSON.parse(r.json);}catch(e){} if(!p)return false; const met=(x,id)=>!!(((x.seen||{})[id])||((x.devs||{})[id]));
  return met(p,DEVICE.id)||!!r.device_id&&met(S,r.device_id);
}
function fbInitial(r){
  fbLogLocal('connect',r?(r.device+' @ '+fmtT(r.synced_at)):'empty');
  if(!r||!r.json){ if(!localEmpty())fbPush(); else {syncUI('ok');} return; }
  const ours=r.device_id===DEVICE.id;
  if(ours){ if(SYNC.dirty){SYNC.remoteAt=Math.max(SYNC.remoteAt||0,r.synced_at||0);fbPush();}   /* dated after the room's copy, which another device's faster clock may have dated */
     else {SYNC.remoteAt=r.synced_at;SYNC.remoteDev=r.device;syncUI('ok');} return; }
  /* a deck put back here on purpose and not sent yet, and the room holds only what this device had before that: it goes */
  if(SYNC.rep&&SYNC.dirty&&SYNC.at&&(r.synced_at||0)<=SYNC.at){ SYNC.remoteAt=Math.max(SYNC.remoteAt||0,r.synced_at||0); fbPush(); return; }
  /* another device wrote since we last synced */
  if(localEmpty()||(!SYNC.dirty&&SYNC.at>0)){ fbAdopt(r,'quiet'); return; }
  /* both sides hold something: this device has unsynced work (the two are merged), or it has never synced (asked) */
  if(SYNC.at||fbKin(r))fbAdopt(r,'merge'); else fbConflict(r);
}
function fbOnRemote(r){
  if(!r||!r.json)return;
  if(r.device_id===DEVICE.id){SYNC.remoteAt=r.synced_at;SYNC.remoteDev=r.device;if(!SYNC.dirty)syncUI('ok');return;}
  /* the other device saved while this one has unsent changes: the two are merged and the result sent */
  fbAdopt(r,SYNC.dirty?'merge':'live');
}
function fbAdopt(r,how){
  let p=null; try{p=JSON.parse(r.json);}catch(e){}
  if(p)mgSitsOut(p);   /* a device still on v90 or v91 keeps its sittings in the term's days */
  if(!p||!p.cards){SYNC.lastErr='Cloud state unreadable';dvErr('syncing',new Error('the room’s copy from '+(r.device||'another device')+' could not be read'));syncUI('error');try{shLook();}catch(e){}return;}
  /* merged instead of taken: a clash with unsent work here, or a copy behind this one (a later review here of a card
     both hold). Taking the cloud's copy by hand (Settings, the first-sync question) always takes it whole. */
  const replaced=r.replace&&(r.synced_at||0)>(SYNC.at||0); let kept=false;   /* one already taken is a copy like any other */
  /* the same work on both sides, and nothing done here since: nothing is
     merged and nothing is sent, or devices that meet would answer each other for ever. Of two such copies the later one
     stands in the room, so it stands here. */
  const even=!replaced&&!mgLacks(p,S)&&!mgLacks(S,p)&&mgSame(S,p);
  if(how==='merge'&&!SYNC.mine&&!replaced&&(even||(!SYNC.sending&&!mgLacks(S,p)&&!mgRolledBack(S,p)))){
    if(SYNC.sending&&(r.synced_at||0)<SYNC.sending)return;
    clearTimeout(SYNC.timer); SYNC.again=false; how='quiet';
  }
  if(how!=='manual'&&!replaced&&!localEmpty()&&(how==='merge'||mgRolledBack(S,p)||mgLacks(S,p))){fbMerge(r,p,how==='merge'?'clash':'behind');return;}
  /* a deck replaced on purpose is taken, and what this device did after that moment, or has not sent yet, is put into it */
  if(how!=='manual'&&replaced&&!localEmpty()){
    /* its own clock says when; a time of this device's is held against it only when the deck was put back without some copy
       this one has: work the other device knew, and took out, stays out however fast a clock runs */
    const rep=r.replace>1&&mgLacks(S,p)?r.replace:Infinity, clk=SYNC.clk||0, ahead=SYNC.ahead||{};
    const m=mgDecks(p,mgSince(S,(t,id)=>t>rep||(t>clk&&ahead[id]!==t),dkey(new Date(Math.min(rep,clk))),DEVICE.id),''), R=m.report;
    if(R.cardsAdded.length+R.cardsNewer.length+R.myWords.length+R.study.length+R.rows){p=m.deck;kept=true;}
  }
  /* the record of his study is only ever added to, so what this device holds of it and the room's copy lacks goes in: a
     copy made by a device that did not know the record yet (before v92) has dropped it */
  if(how!=='manual'&&!replaced&&!localEmpty()){const st=mgStudy(p.study,S.study);if(st&&st!==p.study){p.study=st;kept=true;} if(mgRows(p,S))kept=true;}   /* and his mistakes and sentences the same: a release that does not know them drops the ones it gets in a merge */
  const before=JSON.stringify(S), devs0=S.devs, keep=voiceKeep(p), prevFlags={}; for(const k in (S.settings||{}))if(/^_/.test(k))prevFlags[k]=S.settings[k];
  delete prevFlags._oldSpread;   /* the older books' spread is a fact about the cards that came, not about this device: a copy that has not had it gets it below */
  LOCAL_SETTINGS.forEach(k=>{if(S.settings&&k in S.settings)keep[k]=S.settings[k];});
  const own=strictLocalGet();
  const undo0=SYNC.revert; if(!(even&&undo0))SYNC.revert={json:before,dev:r.device,at:r.synced_at,when:Date.now()};   /* a copy with the same work leaves the Undo of the sync before it */
  SYNC.applying=true;
  try{
    S=p; S.settings=Object.assign({},S.settings||{},keep,prevFlags); strictLocalPut(own); S.settings.modes=Object.assign({rec:true,prod:true},S.settings.modes||{});
    S.pick=S.pick||[]; S.hard=S.hard||[]; S.log=S.log||{}; S.intro=S.intro||{}; S.hist=S.hist||{d:[],s:[]};
    dvCarry(devs0); dvSynced(Date.now());   /* every device row either copy held; this one took the room's copy now */
    DECK_EMPTY_OK=true;   /* the cloud's copy was chosen, by this device being empty or by the learner: it is stored whatever it holds */
    deckStore();
    try{bkQueue();}catch(e){}
    SYNC.at=r.synced_at; SYNC.remoteAt=r.synced_at; SYNC.remoteDev=r.device; SYNC.dirty=false; SYNC.clash=null; SYNC.seen=Object.assign({},S.seen); SYNC.mine=false; syncStep(kept); syncSaw(); syncMetaSave();
  }finally{SYNC.applying=false;}
  if(kept){QV++;try{tmDayRefresh();}catch(e){}save();}   /* the room gets the replaced deck with this device's work in it */
  try{if(tmWallDue())save();}catch(e){}   /* the same days any device gives these cards (js/term.js), sent back to the room */
  fbLogLocal('pull',r.device+' @ '+fmtT(r.synced_at));
  if(!(even&&undo0))SYNC.revert.ev=dvEvent('took','Took '+dvTheirs(r.device)+(how==='manual'?' (by hand)':''));
  syncUI('ok');
  rerenderAfterSync();
  if(how!=='quiet')toast(`↓ synced from ${esc(r.device)} · ${fmtT(r.synced_at)}`,{action:'Undo',onAction:fbRevert,ms:6000});
  else toast(`↓ synced from ${esc(r.device)}`,{ms:2500});
  try{shLook();}catch(e){}   /* the adopted deck may carry another palette, accent or character face */
}
/* Both copies made one (js/merge.js): this device's deck is the base, so its settings and schedule stay; the other
   copy's later reviews, days, marks and words come in. The result is stored and sent like any change, and the deck as
   it was just before is kept for one Undo. */
function fbMerge(r,p,why){
  const before=JSON.stringify(S), m=mgDecks(S,p,DEVICE.id), says=mgSays(m.report), R=m.report, there=R.cardsAdded.length+R.cardsNewer.length;
  if(says||!SYNC.revert)SYNC.revert={json:before,dev:r.device,at:r.synced_at,when:Date.now()};   /* a merge that brought nothing leaves the Undo of the one before it */
  S=m.deck; S.pick=S.pick||[]; S.hard=S.hard||[]; S.log=S.log||{}; S.intro=S.intro||{}; S.hist=S.hist||{d:[],s:[]};
  try{tmWallDue();}catch(e){}   /* neither copy had the older books' spread: the merged deck gets it before it is sent */
  try{tmSettle();}catch(e){dvErr('settling a merge',e);}   /* a start over, or a teacher's mark, taken back or made on the other side (js/term.js) */
  try{new Set(R.back.filter(c=>/:prod$/.test(c)).map(c=>c.replace(/^my:|:prod$/g,''))).forEach(id=>{if(tmOnLadder(id))tmReplay(id);});}catch(e){}   /* an answer taken back leaves the word as the other writes of it have it */
  SYNC.remoteAt=Math.max(SYNC.remoteAt||0,r.synced_at||0); SYNC.remoteDev=r.device; SYNC.clash=null;
  fbLogLocal('merge',r.device+' @ '+fmtT(r.synced_at)+(says?' · '+says:'')+(why==='behind'?' · theirs was behind':''));
  QV++; try{tmDayRefresh();}catch(e){}   /* the term's line for today counts both devices' words */
  const ev=says||why==='behind'||!SYNC.revert.ev?dvEvent('merge','Merged with '+dvTheirs(r.device)+': '+there+' card'+(there===1?'':'s')+' from there, '+R.cardsKept+' from here'+(R.myWords.length?' · '+R.myWords.length+' of My words from there':'')+(why==='behind'?' · theirs was behind':'')):0;
  if(ev&&(says||!SYNC.revert.ev))SYNC.revert.ev=ev;
  syncStep(true);
  if(R.settings.length)try{shLook();}catch(e){}   /* a look chosen on the other device */
  const mine=SYNC.mine; save(); SYNC.mine=mine;   /* stored, marked unsent and pushed: the room gets the merged deck, under the names it has: a merge is not new work */
  rerenderAfterSync();
  const msg=why==='behind'
    ?`${esc(r.device)} sent an older copy · this ${esc(DEVICE.name)}’s later work is kept${says?' · '+says+' came in':''}`
    :`Merged with ${esc(r.device)}’s changes${says?' · '+says+' came in':''}`;
  toast(msg,says?{action:'Undo',onAction:fbRevert,ms:7000}:{ms:4000});
}
function fbRevert(){
  const rv=SYNC.revert; if(!rv)return;
  let p=null; const ahead=rv.ahead||{};
  try{p=mgDecks(JSON.parse(rv.json),mgSince(S,(t,id)=>t>rv.when&&ahead[id]!==t,dkey(new Date(rv.when)),DEVICE.id),'').deck;}catch(e){return;}   /* the sync is undone, not the work done here since */
  const keep=voiceKeep(p), own=strictLocalGet(), devs0=S.devs; LOCAL_SETTINGS.forEach(k=>{if(S.settings&&k in S.settings)keep[k]=S.settings[k];});
  S=p; DECK_EMPTY_OK=true; S.settings=Object.assign({},S.settings||{},keep); strictLocalPut(own); dvCarry(devs0); SYNC.revert=null; fbReplaced();
  try{tmWallDue();}catch(e){}   /* the deck that came back may be one from before the older books' spread */
  QV++; try{tmDayRefresh();}catch(e){}
  dvEvent('undo',rv.what?'Took that back ('+rv.what+'): the deck from before it is here again':rv.kept?'Took that back: '+dvTheirs(rv.dev)+' is here now, and goes to the room':'Undid the last sync: this '+DEVICE.name+'’s copy from before it is back, and goes to the room');
  save(); rerenderAfterSync(); toast(rv.what?'Taken back: the deck from before is here again':'Reverted — this device\'s version is now the cloud version');
}
/* a device joining a room for the first time with a deck of its own: which of the two decks both use is the learner's
   choice (merging two unrelated decks could join two learners' progress) */
function fbConflict(r){
  const host=document.getElementById('syncModal'); if(!host)return;
  const mine=DEVICE.name, theirs=r.device||'the other device';
  const msg=`The cloud already holds <b>${esc(theirs)}</b>'s progress (saved ${fmtT(r.synced_at)}), and this <b>${esc(mine)}</b> has its own. Which one should both devices use from now on?`;
  SYNC.blocked=true;
  host.innerHTML=`<div class="modal-card mid">
    <div class="lab">Sync conflict</div>
    <div style="font-size:var(--fs2);margin-bottom:12px">${msg}</div>
    <div class="row" style="gap:8px;flex-wrap:wrap">
      <button class="btn" id="cfUse">Use ${esc(theirs)}'s version</button>
      <button class="btn ghost" id="cfKeep">Keep ${esc(mine)}'s version</button>
    </div>
    <div class="small muted" style="margin-top:8px">Whichever you pick becomes the cloud copy. The other is kept for one Undo in Settings → Cloud sync.</div>
  </div>`;
  host.style.display='flex';
  document.getElementById('cfUse').onclick=()=>{SYNC.blocked=false;host.style.display='none';fbAdopt(r,'manual');};
  document.getElementById('cfKeep').onclick=()=>{SYNC.blocked=false;host.style.display='none';SYNC.revert={json:r.json,dev:r.device,at:r.synced_at,when:Date.now(),ahead:{},kept:true};SYNC.revert.ev=dvEvent('kept','Kept this '+mine+'’s copy over '+dvTheirs(theirs));SYNC.remoteAt=r.synced_at;
    /* chosen over the room's copy: the others take it, they do not merge theirs into it. It names the copies it was chosen
       over, so that nobody reads it as made without them */
    try{const over=JSON.parse(r.json).seen||{};SYNC.seen=SYNC.seen||{};for(const d in over)SYNC.seen[d]=Math.max(SYNC.seen[d]||0,over[d]||0);}catch(e){}
    fbReplaced();fbPush();};
}

/* ---- 6. push ---- */
function fbSchedulePush(){
  if(SYNC.blocked)return;   /* no cloud writes while the conflict dialog is open */
  if(!SYNC.fb||!SYNC.code||!SYNC.uid)return;
  clearTimeout(SYNC.timer); SYNC.timer=setTimeout(fbPush,700); if(!SYNC.deaf)syncUI('syncing');
}
async function fbPush(){
  if(SYNC.blocked)return; if(SYNC.first){if(SYNC.deaf)fbListen();return;}   /* nor before the room has said what it holds (fbListen): then what is unsent goes, or is merged with that */
  /* a page that has not started, or whose empty deck was refused, sends nothing; nor does an empty deck from a device
     that has synced before, unless the learner erased or replaced the deck here */
  if(!DECK_READY||DECK_HELD)return;
  if(!DECK_EMPTY_OK&&SYNC.had!==false&&(SYNC.at||SYNC.remoteAt)&&!Object.keys(S.cards||{}).length)return;
  clearTimeout(SYNC.timer);
  if(!SYNC.fb||!SYNC.code||!SYNC.uid)return;
  if(SYNC.pushing){SYNC.again=true;return;}
  SYNC.pushing=true; syncUI('syncing');
  const at=Math.max(Date.now(),(SYNC.remoteAt||0)+1,((SYNC.seen||{})[DEVICE.id]||0)+1);   /* later than the room's copy and than this device's own last one, whatever its clock says */
  /* a copy that holds work done here since the last one names itself among those that went into it (S.seen), and is stored so before it is sent: closed in between,
     this device must still know that it sent it (js/merge.js, mgLacks). What this device has seen is also kept beside the
     deck (SYNC.seen): a backup put in its place knows less, and the others would read it as a copy that missed their work */
  syncSeen(); if(SYNC.mine||!S.seen[DEVICE.id])S.seen[DEVICE.id]=SYNC.seen[DEVICE.id]=at; SYNC.mine=false; SYNC.sending=at; const clk=Date.now(); deckStore(); syncMetaSave();
  const f=SYNC.fb, code=SYNC.code, devs0=S.devs; dvSynced(at);
  const p=fbPayload(at), gen0=SYNC.gen||0; S.devs=devs0;   /* the copy sent says this device synced at `at`; the deck here says so once it has arrived (with no connection it neither arrives nor fails) */
  try{
    await f.set(f.ref(f.db,fbPath()),p); if(SYNC.code!==code)return;   /* the code was changed meanwhile: that room is behind us */
    SYNC.at=at; SYNC.remoteAt=at; SYNC.remoteDev=DEVICE.name; SYNC.dirty=(SYNC.gen||0)!==gen0; SYNC.retry=0; if(p.replace&&p.replace===SYNC.rep)SYNC.rep=0; SYNC.clk=clk; for(const k in (SYNC.ahead||{}))if(SYNC.ahead[k]<=clk)delete SYNC.ahead[k]; syncSaw(); syncMetaSave(); if(SYNC.dirty)SYNC.again=true;
    dvSynced(at); deckStore();   /* this device's row, synced now, kept here too (not a change to send) */
    fbLogLocal('push',Math.round(p.bytes/1024)+' KB');
    dvEvent('sent','Sent this '+DEVICE.name+'’s copy');
    try{f.push(f.ref(f.db,'rooms/'+SYNC.code+'/sync_log'),{device:DEVICE.name,device_id:DEVICE.id,at,bytes:p.bytes,due:p.summary.due});}catch(e){}
    fbPruneLog();
    syncUI('ok');
  }catch(e){
    if(SYNC.code!==code)return;
    SYNC.lastErr=String(e&&e.message||e); fbLogLocal('error',SYNC.lastErr);
    if(/PERMISSION_DENIED|permission/i.test(SYNC.lastErr)){
      /* the rules rejected an older write — someone else is ahead; pull and ask */
      try{const snap=await f.get(f.ref(f.db,fbPath()));const r=snap.val();if(r&&r.json&&r.device_id!==DEVICE.id){fbAdopt(r,'merge');}else syncUI('error');}catch(e2){dvErr('syncing',e2);syncUI('error');}
    } else {
      dvErr('syncing',e);
      syncUI(SYNC.online?'error':'offline');
      SYNC.retry=Math.min(30000,Math.max(1000,SYNC.retry*2||1000));
      setTimeout(()=>{if(SYNC.dirty)fbSchedulePush();},SYNC.retry);
    }
  }finally{
    SYNC.pushing=false; SYNC.sending=0;
    if(SYNC.again){SYNC.again=false;fbSchedulePush();}
  }
}
/* the sync log is a diagnostic trail, not history: once per session it is trimmed to its last 50 entries */
async function fbPruneLog(){
  if(SYNC.pruned||!SYNC.fb||!SYNC.code)return; SYNC.pruned=true;
  try{
    const f=SYNC.fb, ref=f.ref(f.db,'rooms/'+SYNC.code+'/sync_log'), v=(await f.get(ref)).val(); if(!v)return;
    const keys=Object.keys(v).sort(); if(keys.length<=60)return;
    const keep={}; keys.slice(-50).forEach(k=>{keep[k]=v[k];});
    await f.set(ref,keep); fbLogLocal('trim',(keys.length-50)+' old log entries');
  }catch(e){}
}

/* ---- 7. sync code (the "room" both devices share) ---- */
function fbSetCode(c){
  c=normCode(c);
  if(!c){alert('Enter the sync code shown on your other device, or generate one.');return;}
  if(c.length<6){alert('Make the code at least 6 characters.');return;}
  clearTimeout(SYNC.timer); SYNC.code=c; SYNC.first=true; SYNC.deaf=false; store.setItem(FB_ROOM_KEY,c); store.removeItem(CP_CLOUD);   /* the last copy it knew of was the other room's */
  SYNC.at=0; SYNC.remoteAt=0; SYNC.remoteDev=''; SYNC.dirty=!localEmpty(); syncMetaSave();
  fbLogLocal('code',c);
  if(SYNC.fb&&SYNC.uid)fbListen(); else fbLoad();
  renderSet();
}
/* a code is all that stands between the deck and anybody else, so nobody may guess one: twenty characters from the
   browser's own source of secrets, out of 31 that cannot be taken for one another when typed (no 0 o, 1 i l) */
const FB_ABC='23456789abcdefghjkmnpqrstuvwxyz';
function fbMakeCode(){
  let c=''; const top=256-256%FB_ABC.length;
  while(c.length<20)for(const b of crypto.getRandomValues(new Uint8Array(32)))if(b<top&&c.length<20)c+=FB_ABC[b%FB_ABC.length];
  return c;
}
const fbShow=c=>c.length===20?c.match(/.{5}/g).join(' '):c;   /* in fives, to be read off and typed; the spaces are dropped again (normCode) */
function fbNewCode(){fbSetCode(fbMakeCode());}
/* The deck moves to a room of a new name; the old room is left exactly as it is, and the other devices stay in it until each
   is given the new code (they merge what they have: fbKin). */
async function fbChangeCode(){
  const ready=()=>SYNC.status==='ok'&&!SYNC.dirty||(toast('Wait until this device is synced, then change the code'),false);
  if(!ready()||!await shAsk('Change the sync code?','This device moves to a new code now, with your deck. Each other device stays on the old code until you give it the new one.','Make a new code','Change nothing')||!ready())return;
  fbNewCode(); dvEvent('code','Changed the sync code. Give each other device the new one'); toast('New code made. Now give it to your other devices',{ms:5000});
  const q=document.getElementById('linkRow'); if(q&&q.scrollIntoView)q.scrollIntoView({block:'center'});
}
function fbUnlink(){
  if(!confirm('Stop syncing this device? Progress stays on the device; the cloud copy is untouched.'))return;
  if(SYNC.unsub){try{SYNC.unsub();}catch(e){}SYNC.unsub=null;}
  cpCloudStop(); clearTimeout(SYNC.timer); SYNC.first=true; SYNC.deaf=false; SYNC.code=''; store.removeItem(FB_ROOM_KEY); store.removeItem(CP_CLOUD); SYNC.at=0; SYNC.dirty=false; syncMetaSave(); syncUI('setup'); renderSet();
}
async function fbPullNow(){
  if(!SYNC.fb||!SYNC.code)return;
  try{const snap=await SYNC.fb.get(SYNC.fb.ref(SYNC.fb.db,fbPath()));const r=snap.val();if(r&&r.json)fbAdopt(r,'manual');else toast('Nothing in the cloud yet');}catch(e){SYNC.lastErr=String(e&&e.message||e);dvErr('syncing',e);syncUI('error');renderSet();}
}
function fbCopyCode(){const t=SYNC.code;if(!t)return;if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(()=>toast('Code copied'),()=>prompt('Copy this:',t));else prompt('Copy this:',t);}

/* ---- 8. sync indicator + toasts + modal ---- */
const SYNC_LABEL={off:'not syncing',setup:'needs a sync code',connecting:'connecting…',syncing:'syncing…',ok:'synced',offline:'offline — will sync when back',error:'sync error'};
function syncUI(st){
  SYNC.status=st;
  const pill=document.getElementById('syncPill'); if(!pill)return;
  pill.dataset.state=st; pill.classList.remove('quiet');
  const txt=pill.querySelector('.stxt'); if(txt)txt.textContent=DEVICE.name;
  pill.title=DEVICE.name+' · '+SYNC_LABEL[st]+(SYNC.at?' · last sync '+ago(SYNC.at):'')+(SYNC.lastErr&&st==='error'?' · '+SYNC.lastErr:'');
  clearTimeout(SYNC.okTimer); clearTimeout(SYNC.quietTimer);
  if(st==='ok')cpCloudSoon();   /* the first sync of a day keeps a copy (js/copies.js) */
  if(st==='ok'){ SYNC.quietTimer=setTimeout(()=>{pill.classList.add('quiet');},3000); }
  const el=document.getElementById('syncStatusLine'); if(el)el.innerHTML=syncStatusHtml(); document.querySelectorAll('.syncst').forEach(e=>{e.textContent=SYNC_LABEL[st]||st;});
  if(st==='ok'||st==='error'||st==='offline'){const l=document.getElementById('syncLogBox');if(l)l.innerHTML=syncLogHtml();}
}
function syncStatusHtml(){
  const st=SYNC.status;
  const dot=`<i class="sdot inline" data-state="${st}"></i>`;
  let s=`${dot} <b>${esc(SYNC_LABEL[st]||st)}</b>`;
  if(SYNC.at)s+=` · last sync ${esc(ago(SYNC.at))} (${esc(fmtT(SYNC.at))})`;
  if(SYNC.remoteDev&&SYNC.remoteDev!==DEVICE.name&&SYNC.remoteAt)s+=` · cloud copy from <b>${esc(SYNC.remoteDev)}</b> ${esc(fmtT(SYNC.remoteAt))}`;
  if(SYNC.dirty&&st!=='syncing')s+=` · <span style="color:var(--amber)">unsent changes</span>`;
  if(st==='error'&&SYNC.lastErr)s+=`<div class="small" style="color:var(--red);margin-top:4px">${esc(SYNC.lastErr)}</div>`;
  return s;
}
function syncLogHtml(){return SYNC.log.length?SYNC.log.slice(0,12).map(l=>`<div>${esc(fmtT(l.at))} · ${esc(l.kind)}${l.extra?' · '+esc(l.extra):''}</div>`).join(''):'<div class="muted">nothing yet</div>';}

/* ---- 9. settings card ---- */
function syncPanel(){
  const dev=DEVICE.name;
  let h=`<div class="card" id="syncCard"><div class="lab">Cloud sync</div>
    <div id="syncStatusLine" class="small" style="margin-bottom:12px">${syncStatusHtml()}</div>
    <div class="set-row"><div><b>Sync code</b><div class="d">${SYNC.code?`Every device on <b>${esc(fbShow(SYNC.code))}</b> shares one deck. Anyone who has the code can read it, so keep it to yourself.`:'Generate a code here, then give it to the other device. Anyone who has the code can read the deck, so keep it to yourself.'}</div></div>
        <div class="row" style="gap:4px">
          <input id="syncCodeInp" class="search" style="margin:0;width:210px;max-width:100%;padding:8px 8px;font-size:var(--fs1)" value="${esc(SYNC.code)}" placeholder="the code" autocapitalize="off" autocorrect="off" spellcheck="false">
          ${SYNC.code?`<button class="btn ghost sm" onclick="fbCopyCode()">Copy</button><button class="btn ghost sm" onclick="fbSetCode(document.getElementById('syncCodeInp').value)">Use this code</button><button class="btn ghost sm" onclick="fbUnlink()">Unlink</button>`
          :`<button class="btn sm" onclick="fbSetCode(document.getElementById('syncCodeInp').value)">Link</button><button class="btn ghost sm" onclick="fbNewCode()">Generate</button>`}
        </div></div>
      ${SYNC.code?`<div class="set-row"><div><b>Change the sync code</b><div class="d">If somebody else may have seen it. This device moves to a new code with your deck, then you give the new one to each of your other devices. What is under the old code stays there.</div></div>
        <button class="btn ghost sm" onclick="fbChangeCode()">Change the sync code</button></div>`:''}
      <div class="set-row"><div><b>This device</b><div class="d">the badge other devices see when this one saves</div></div>
        <select class="vsel" onchange="DEVICE.name=this.value;syncUI(SYNC.status);renderSet()">
          ${['Mac','iPad','iPhone','PC','Android','Web'].map(n=>`<option ${dev===n?'selected':''}>${n}</option>`).join('')}
        </select></div>
      <div class="set-row"><div><b>Now</b><div class="d">Push sends this device's state up; Pull replaces it with the cloud copy${SYNC.revert?(SYNC.revert.what?`; Undo takes back the last change (${esc(SYNC.revert.what)}, ${esc(fmtT(SYNC.revert.at))})`:`; Undo restores what was here before the last pull (from ${esc(SYNC.revert.dev)}, ${esc(fmtT(SYNC.revert.at))})`):''}.</div></div>
        <div class="row" style="gap:4px"><button class="btn ghost sm" onclick="SYNC.dirty=true;fbPush()" ${SYNC.code?'':'disabled'}>Push</button><button class="btn ghost sm" onclick="fbPullNow()" ${SYNC.code?'':'disabled'}>Pull</button>${SYNC.revert?`<button class="btn ghost sm" onclick="fbRevert()">${SYNC.revert.what?'Undo':'Undo pull'}</button>`:''}</div></div>
      <details class="guide"><summary>Sync log ›</summary><div id="syncLogBox" class="gd small" style="font-variant-numeric:tabular-nums">${syncLogHtml()}</div></details>
  </div>`;
  let add='';
  if(SYNC.code){
    add=`<div class="set-row linkrow" id="linkRow"><div><b>Link another device</b>
        <div class="d">On an iPhone or iPad: point the Camera at this code, tap the link, and the app opens already linked.
        Then <b>Share ↑ → Add to Home Screen</b>. The home-screen app keeps its own storage, so open it once and type or paste <b>${esc(fbShow(SYNC.code))}</b> when it asks — after that it stays linked. A device that is linked already: Settings → Cloud sync, paste the new code there, <b>Use this code</b>.</div>
        <div class="row" style="gap:4px;margin-top:8px"><button class="btn ghost sm" onclick="fbCopyLink()">Copy link</button></div></div>
        <div class="qrbox" title="${esc(syncLink())}">${qrSvg(syncLink(),4)}</div></div>`;
  }else{
    add=`<div class="set-row"><div><b>Start here</b><div class="d">First device: tap <b>Generate</b>. Every other device: type that same code and tap <b>Link</b> — or open the link the first device shows.</div></div></div>`;
  }
  return h.replace(/(<details class="guide"><summary>Sync log)/,add+'$1');
}

/* =====================================================   v28 — one-scan device linking (Mac ⇄ iPad)
   1. A sync link: <app url>#sync=<code>. Opening it links the
      device to that code automatically, then the hash is removed.
   2. Settings → Cloud sync shows the link as a QR code + Copy link,
      with the iPad steps written next to it.
   3. Today shows a "Cloud sync is off" card with an inline code box
      whenever this device has no code (covers the iPad home-screen
      app, which keeps its own storage separate from Safari).
   4. iPad/iPhone Safari gets the Add to Home Screen hint once.
   ============================================================ */
/* a device that has never reviewed anything counts as empty, even though the
   app seeds a few unstarted cards on first open — so a fresh iPad adopts the
   Mac's deck quietly instead of asking which copy should win */
function syncLink(code){return location.origin+location.pathname.replace(/index\.html$/,'')+'#sync='+encodeURIComponent(code||SYNC.code);}
function qrSvg(text,cell){
  try{const q=window.qrcode(0,'M');q.addData(text);q.make();
    return q.createSvgTag({cellSize:cell||4,margin:2,scalable:true}).replace('<svg ','<svg class="qrsvg" ');}
  catch(e){return '';}
}
function fbCopyLink(){
  const t=syncLink(); if(!SYNC.code)return;
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(()=>toast('Link copied — open it on the other device'),()=>prompt('Copy this link:',t));
  else prompt('Copy this link:',t);
}
function fbPasteCode(el){
  if(navigator.clipboard&&navigator.clipboard.readText)navigator.clipboard.readText().then(t=>{el.value=normCode(t);}).catch(()=>el.focus());
  else el.focus();
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
