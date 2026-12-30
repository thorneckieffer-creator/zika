/* The devices check and the one-tap report (v89, prompt 9 part 3). Thorne cannot watch Safari, the iPhone and the
   iPad for himself, so the deck says how each of them is doing, and one tap puts a plain-text summary on the clipboard.

     the devices   S.devs: one row per device that has saved this deck, keyed by its id (zika_device_id): its name, its
                   kind, the release it last ran, when it last saved and synced, how much storage it uses (`kb`), and what
                   was written and studied that day as it saw it. A row is written by its own device only (dvStamp on every save, dvSynced on every sync) and travels with the
                   deck; two copies are made one as a union, the row written later winning (mgDevs, js/merge.js), on
                   every path that replaces or merges the deck: taking the room's copy, a merge, Undo of a sync, Import,
                   a snapshot restored, Erase. A deck without the field has no rows yet: S.devs is made by the first save.
     sync events   what sync did on this device, in plain words, the last twenty kept (the last five shown), in
                   localStorage (zika_sync_events): never in the deck, never synced, never in a backup. Undo is offered
                   only on the one event the app can still undo (SYNC.revert, the deck before the last sync, kept for
                   this session).
     caught errors an error caught while saving, syncing, migrating or keeping a copy, the last five with their time, in localStorage
                   (zika_errors), device-local like the events; Today shows one quiet line until it is dismissed.
     the report    dvReport(): version, device, date, the day's work, the last seven days' records, the devices,
                   the sync events, the deck's flags and the errors. Never a card's contents, never the sync code. */

const DV_EV_KEY='zika_sync_events', DV_ERR_KEY='zika_errors';
const DV_T0=Date.now();   /* when this page started: an error after it was caught this session */
let DV_ERRS=null, DV_EVS=null;

/* ---- the devices ---- */
/* the rows of this deck, newest first, this device's on top; it runs what it runs, whatever its last save said */
function dvRows(){
  const all=S.devs&&typeof S.devs==='object'?S.devs:{};
  return Object.keys(all).filter(id=>all[id]&&typeof all[id]==='object').map(id=>Object.assign({id},all[id],id===DEVICE.id?{v:APP_VERSION,kb:Math.round(cpUsed()/1024)}:{}))
    .sort((a,b)=>(b.id===DEVICE.id)-(a.id===DEVICE.id)||(b.at||0)-(a.at||0));
}
/* this device's row, written on every save (js/core.js, saveNow): what it is, what it runs, today's work as it sees it */
function dvStamp(){
  const now=Date.now(), r=Object.assign({},(S.devs||{})[DEVICE.id]||{});
  r.n=DEVICE.name; r.k=guessDevice(); r.v=APP_VERSION; r.at=now; r.sv=now; r.kb=Math.round(cpUsed()/1024);
  try{const p=tmNow();r.day=p.day;r.done=p.done-p.again.length;r.min=sdSum(sdDay(p.day)).min;delete r.left;}catch(e){}
  S.devs=Object.assign({},S.devs||{}); S.devs[DEVICE.id]=r;
}
/* this device's row says it synced at `at` */
function dvSynced(at){
  const r=Object.assign({},(S.devs||{})[DEVICE.id]||{n:DEVICE.name,k:guessDevice(),v:APP_VERSION});
  r.sy=at; r.at=Math.max(Date.now(),r.at||0);
  S.devs=Object.assign({},S.devs||{}); S.devs[DEVICE.id]=r;
}
/* the deck was replaced by another copy (`before` is the rows the deck held until then): every row either held is kept */
function dvCarry(before){S.devs=mgDevs(S.devs,before);if(!Object.keys(S.devs).length)delete S.devs;}
/* one row in words: "v77 · saved 14:02 · synced 14:03 · today 12 written · 35 min" */
function dvLine(r){
  const today=tmToday(), bits=['v'+(r.v||'?')];
  bits.push(r.sv?'saved '+fmtT(r.sv):'not saved yet');
  bits.push(r.sy?'synced '+fmtT(r.sy):'not synced');
  if(/^\d{4}-\d\d-\d\d$/.test(r.day||''))bits.push((r.day===today?'today':tmWhen(r.day,today))+' '+(r.done||0)+' written'+(r.min?' · '+sdDur(r.min):''));
  if(r.kb)bits.push(cpMb(r.kb*1024).replace(' MB','')+' of '+CP_LIMIT/1048576+' MB used');
  return bits.join(' · ');
}
function dvOlder(r){return (r.v||0)<APP_VERSION;}

/* ---- the sync events ---- */
function dvEvents(){
  if(!DV_EVS){try{DV_EVS=JSON.parse(store.getItem(DV_EV_KEY)||'[]');}catch(e){DV_EVS=[];}if(!Array.isArray(DV_EVS))DV_EVS=[];}
  return DV_EVS;
}
/* `k` the kind (took, merge, kept, sent, undo, failed), `t` the words. A push right after a push is one line, counted.
   Answers the event's time, its name for Undo. */
function dvEvent(k,t){
  try{
    const L=dvEvents(), at=Date.now();
    if(k==='sent'&&L[0]&&L[0].k==='sent'){L[0].at=at;L[0].n=(L[0].n||1)+1;}
    else{L.unshift({at,k,t:dvScrub(t)});if(L.length>20)L.length=20;}
    try{store.setItem(DV_EV_KEY,JSON.stringify(L));}catch(e){}
    dvPaint();
    return at;
  }catch(e){return 0;}
}
/* the copy of another device in words: "the iPad’s copy" */
function dvTheirs(name){return 'the '+String(name||'other device')+'’s copy';}
function dvEvText(e){return e.t+(e.n>1?' · '+e.n+' times, the last at '+fmtT(e.at):'');}
function dvCanUndo(e){return !!(SYNC.revert&&SYNC.revert.ev&&SYNC.revert.ev===e.at);}

/* ---- the caught errors ---- */
function dvErrs(){
  if(!DV_ERRS){try{DV_ERRS=JSON.parse(store.getItem(DV_ERR_KEY)||'[]');}catch(e){DV_ERRS=[];}if(!Array.isArray(DV_ERRS))DV_ERRS=[];}
  return DV_ERRS;
}
/* An error one of the app's own try/catch sites caught while saving, syncing or migrating (`area`). It changes nothing
   the app does: it is kept for the report and Today says so. Not being connected is not an error (nor is it for the room's copy of the day). Never throws. */
function dvErr(area,e){
  try{
    let msg=String((e&&(e.name&&e.message?e.name+': '+e.message:e.message))||e||'unknown');
    if((area==='syncing'||area===CP_AREA)&&(!navigator.onLine||/network|offline|failed to fetch|timed? ?out|unavailable/i.test(msg)))return;
    const st=e&&e.stack?String(e.stack).split('\n').slice(1).find(l=>/\bat\b|@/.test(l)&&!/dvErr/.test(l)):'';
    const L=dvErrs(); L.unshift({at:Date.now(),area,msg:dvScrub(msg).slice(0,200),where:dvScrub((st||'').trim()).slice(0,120)});
    if(L.length>5)L.length=5;
    dvErrStore();
    setTimeout(()=>{try{dvErrPaint();}catch(e3){}},0);
  }catch(e4){}
}
/* the newest error not yet dismissed, or null */
function dvErrOpen(){return dvErrs().find(x=>!x.seen)||null;}
function dvErrStore(){try{store.setItem(DV_ERR_KEY,JSON.stringify(dvErrs()));}catch(e){}}   /* storage may be what failed: the list is still kept in memory, and written again once the deck can be (deckStore) */
function dvErrDismiss(){dvErrs().forEach(x=>{x.seen=1;});dvErrStore();dvErrPaint();}
/* Today's quiet line */
function dvErrLine(){
  const x=dvErrOpen(); if(!x)return '';
  return `<div class="yline dverr" id="dvErrLine"><span>Something went wrong while ${esc(x.area)}. <span class="link" role="button" tabindex="0" onclick="dvCopyReport()">Copy a report</span></span><button class="xbtn" type="button" onclick="dvErrDismiss()" aria-label="dismiss">✕</button></div>`;
}
/* the line comes and goes on Today without Today being drawn again */
function dvErrPaint(){
  const host=document.getElementById('vHome'), old=document.getElementById('dvErrLine'), h=dvErrLine();
  if(old){if(h)old.outerHTML=h;else old.remove();return;}
  if(!h||!host)return; const hello=host.querySelector(':scope > .hello'); if(hello)hello.insertAdjacentHTML('afterend',h);
}

/* ---- the report ---- */
/* nothing that names the room: the sync code, a path into it, a link carrying it */
function dvScrub(t){
  t=String(t||''); const c=typeof SYNC!=='undefined'&&SYNC.code;
  if(c)t=t.replace(new RegExp(c.replace(/[^A-Za-z0-9-]/g,'\\$&'),'gi'),'(code)');
  return t.replace(/rooms\/[^\/\s"']+/g,'rooms/(code)').replace(/sync=[A-Za-z0-9-]+/g,'sync=(code)').replace(/\bzika-[a-z0-9]{6}\b(?!-)/gi,'(code)').replace(/\b(?=[a-z]*[2-9])[2-9a-hjkmnp-z]{20}\b/g,'(code)').replace(/\b(?:[2-9a-hjkmnp-z]{5} ){3}[2-9a-hjkmnp-z]{5}\b/g,'(code)').split(location.origin).join('');
}
function dvReport(){
  const out=[], now=Date.now(), today=tmToday(), add=s=>out.push(s);
  add('字卡 report · v'+APP_VERSION+' · '+dkey(new Date(now))+' '+fmtT(now).slice(-5));
  let tz=''; try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
  add('This device: '+DEVICE.name+' ('+guessDevice()+', id '+DEVICE.id+')'+(isStandalone()?' · Home Screen app':' · in the browser')+(navigator.onLine?' · online':' · offline')+(tz?' · '+tz:''));
  add('Browser: '+navigator.userAgent);
  add('');
  try{
    const p=tmNow(), left=p.left+p.again.length, done=p.done-p.again.length;
    add('Today ('+today+'): '+sdSum(sdDay(today)).min+' min studied · '+done+' written · '+left+' waiting'+(p.fresh.length+p.pend.length?' · '+(p.fresh.length+p.pend.length)+' new':'')+(p.again.length?' · '+p.again.length+' missed, owed again':'')+(p.rolled?' · '+p.rolled+' more behind them':''));
  }catch(e){add('Today ('+today+'): the plan could not be worked out ('+dvScrub(e&&e.message||e)+')');}
  try{add('Older books: '+dueCount()+' waiting today');}catch(e){}
  add('');
  add('Last 7 days (the term’s record and the clock):');
  const T=tmGet();
  for(let i=6;i>=0;i--){const d=tmAdd(today,-i), r=(T.days||{})[d];
    const g=(S.log||{})[dkey(new Date(tmMs(d)))]||null;   /* and the cards graded that day anywhere in the app (S.log) */
    add('  '+d+'  '+(r&&(r.due||r.done)?'planned '+(r.due||0)+' · written '+(r.done||0)+' · new '+(r.new||0)+' · missed '+(r.miss||0):'no record')+(x=>x.min||x.paper?' · '+x.min+' min'+(x.paper?' and '+x.paper+' on paper':''):'')(sdSum(sdDay(d)))+(g?' · graded '+((g.rev||0)+(g.new||0)):''));}
  add('');
  add('Devices:');
  const rows=dvRows(); if(!rows.length)add('  none yet (a device appears once it has saved)');
  rows.forEach(r=>add('  '+(r.n||r.k||'?')+(r.k&&r.k!==r.n?' ('+r.k+')':'')+(r.id===DEVICE.id?' · this device':'')+(dvOlder(r)?' · OLDER VERSION':'')+' · '+dvLine(r)));
  add('');
  add('Sync: '+(SYNC.code?'linked (code not shown)':'not linked')+' · '+(SYNC_LABEL[SYNC.status]||SYNC.status)+(SYNC.at?' · last sync '+fmtT(SYNC.at):'')+(SYNC.dirty?' · unsent changes':' · nothing unsent')+(SYNC.remoteDev?' · room’s copy from '+SYNC.remoteDev+(SYNC.remoteAt?' '+fmtT(SYNC.remoteAt):''):''));
  add('Last sync events:');
  const ev=dvEvents().slice(0,5); if(!ev.length)add('  none on this device');
  ev.forEach(e=>add('  '+fmtT(e.at)+' · '+dvEvText(e)));
  add('');
  const fl=Object.keys(S.settings||{}).filter(k=>/^_/.test(k)).sort();
  add('Flags: '+(fl.length?fl.map(k=>S.settings[k]===1||S.settings[k]===true?k:k+'='+JSON.stringify(S.settings[k])).join(' '):'none'));
  let size=0; try{size=(store.getItem(KEY)||'').length;}catch(e){}
  add('Storage: '+cpLine()+(CP.kept===null?'':CP.kept?' · the browser has promised to keep it':' · the browser may clear it when it runs short of room'));
  add('Deck: '+Object.keys(S.cards||{}).length+' cards · '+Math.round(size/1024)+' KB stored'+(DECK_UNSTORED?' · NOT SAVED since '+fmtT(DECK_UNSTORED):'')+(DECK_HELD?' · an empty deck was refused':''));
  add('');
  const er=dvErrs(); add('Errors caught (saving, syncing, migrating):'); if(!er.length)add('  none');
  er.forEach(x=>add('  '+fmtT(x.at)+' · '+x.area+(x.at>=DV_T0?' · this session':'')+' · '+x.msg+(x.where?' · '+x.where:'')));
  return dvScrub(out.join('\n'));
}
/* one tap: the report on the clipboard; where the browser will not allow it, in a sheet to copy by hand */
function dvCopyReport(){
  const t=dvReport();
  const shown=()=>{const m=shHost();m.innerHTML=`<div class="modal-card"><div class="sheet-h"><b>Report</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="small muted">Select it all and copy it.</div><textarea class="gtxt dvrep" readonly>${esc(t)}</textarea></div>`;m.style.display='flex';
    const a=m.querySelector('textarea');try{a.focus();a.select();}catch(e){}};
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(()=>toast('Report copied · paste it to whoever is helping'),shown);
    else shown();
  }catch(e){shown();}
  return t;
}

/* ---- Settings → Backup and sync → Devices ---- */
function dvPanel(){
  const a=shAbout('setDevices','Devices',`<p>Every device that has opened this deck has a row: the name it goes by, the release it last ran, when it last saved and synced, and what was written and studied on it on its last day. A device on an older release than this one is marked: open the app there with a connection and it updates; the mark goes with the next thing saved there. <b>MB used</b> is how much of the 5 MB that Safari allows a site the deck and its settings take on that device; the daily copies are kept apart and do not count.</p>
    <p><b>Sync events</b> are what sync did on this device. <b>Undo</b> shows on the last one while it can still be taken back.</p>
    <p><b>Copy a report</b> puts a short summary on the clipboard to paste to whoever is helping: versions, today’s numbers, the last week, these devices, sync, and any error caught. Never a card or the sync code.</p>`);
  const rows=dvRows().map(r=>shRow({cls:dvOlder(r)?'dvold':'',t:esc(r.n||r.k||'?')+(r.id===DEVICE.id?' <span class="dvme">this device</span>':'')+(dvOlder(r)?' <span class="dvtag">older version</span>':''),d:esc(dvLine(r)),r:''})).join('');
  const ev=dvEvents().slice(0,5).map(e=>shRow({t:esc(dvEvText(e)),d:esc(fmtT(e.at)+' · '+ago(e.at)),r:'',ctl:dvCanUndo(e)?`<button class="btn ghost sm" type="button" onclick="fbRevert()">Undo</button>`:''})).join('');
  return `<div class="card dvcard" id="dvCard"><div class="lab">Devices${a.q}</div>${a.note}
    <div class="rwl" id="dvRows">${rows||shRow({t:'Only this one so far',d:'a device appears here once it has saved this deck',r:''})}</div>
    <div class="lab dvlab">Sync events on this device</div>
    <div class="rwl" id="dvEvents">${ev||shRow({t:'None yet',d:SYNC.code?'what sync does shows here':'this device is not linked',r:''})}</div>
    <div class="set-row"><div><b>Copy a report</b><div class="d">versions, today’s numbers, the last week, these devices, sync and any error; no card, no sync code</div></div>
      <button class="btn ghost sm" type="button" onclick="dvCopyReport()">Copy</button></div>
  </div>`;
}
/* the card follows what sync just did, while it is on screen */
function dvPaint(){
  try{const c=document.getElementById('dvCard');if(!c)return;const h=document.createElement('div');h.innerHTML=dvPanel();const n=h.firstElementChild;if(n)c.replaceWith(n);}catch(e){}
}

if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
