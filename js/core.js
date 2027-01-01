/* The core: the app's version, books and lessons, storage, the state S and how it is saved, FSRS-5, cards and
   modes, the queue of what is ready to study, the hard list and leeches. No screen is painted here. */

const APP_VERSION=115;   /* keep in step with VERSION in sw.js — tools/check.mjs verifies it */
/* ============ DATA ============ */
const byId = {}; WORDS.forEach(w=>byId[w.id]=w);
const isName = w => /^a (woman|man) from/.test(w.m)||/name of a (girl|boy|man|woman)|, a (man|woman) from/.test(w.m);
const MAX_LN=BOOKS[BOOKS.length-1].first+BOOKS[BOOKS.length-1].count-1;
const bookAt=ln=>BOOKS.find(b=>ln>=b.first&&ln<b.first+b.count)||BOOKS[BOOKS.length-1];
const bookOf=ln=>bookAt(ln).n;
const bookRange=n=>{const b=BOOKS.find(x=>x.n===n)||BOOKS[0];return [b.first,b.first+b.count-1];};
const lessonsOf=n=>{const [a,z]=bookRange(n);return Array.from({length:z-a+1},(_,i)=>a+i);};
const lnInBook=ln=>ln-bookAt(ln).first+1;
const lnLabel=ln=>'B'+bookOf(ln)+' L'+lnInBook(ln);
const lnShort=ln=>(bookOf(ln)===1?'':bookAt(ln).zh)+lnInBook(ln);
/* Lessons are always chosen book by book: pick the book, then the lesson inside it.
   `js` runs with `v` = the chosen lesson (the internal lesson index never reaches the screen). */
function lessonPick(cur,js,has){
  const b=bookAt(cur);
  return '<span class="lpick"><select class="vsel" aria-label="Book" onchange="{const v=bookRange(+this.value)[0];'+js+'}">'
    +BOOKS.map(x=>'<option value="'+x.n+'"'+(x.n===b.n?' selected':'')+'>Book '+x.n+'</option>').join('')+'</select>'
    +'<select class="vsel" aria-label="Lesson" onchange="{const v=+this.value;'+js+'}">'
    +lessonsOf(b.n).filter(l=>!has||l===cur||has(l)).map(l=>'<option value="'+l+'"'+(l===cur?' selected':'')+'>Lesson '+lnInBook(l)+'</option>').join('')+'</select></span>';
}
const bookButtons=(cur,onclick)=>BOOKS.map(b=>'<button class="'+(cur===b.n?'on':'')+'" data-bk="'+b.n+'"'+(onclick?' onclick="'+onclick(b)+'"':'')+'>'+b.zh+' Book '+b.n+'</button>').join('');

/* ============ SAFE STORAGE ============ */
const store = (()=>{try{const t='__t';localStorage.setItem(t,'1');localStorage.removeItem(t);return localStorage;}catch(e){try{if(localStorage.length)return localStorage;}catch(e2){}   /* full to the last character is not switched off: the deck is there to be read, and room is made (js/copies.js) */
  document.addEventListener('DOMContentLoaded',()=>{document.getElementById('storageBanner').style.display='block'});const m={};return{getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>{delete m[k]}}}})();
const KEY='shida_b1_fsrs_v2';

/* ============ THIS DEVICE ============ */
/* Who this device is: an id made once and kept in this browser's storage (zika_device_id), and a name the learner can
   change in Settings (zika_device); until one is chosen, a guess from what the browser says it is. */
const DEVICE_KEY='zika_device';
function guessDevice(){
  const ua=navigator.userAgent;
  const ipad=/iPad/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(ipad)return 'iPad'; if(/iPhone/.test(ua))return 'iPhone'; if(/Macintosh/.test(ua))return 'Mac';
  if(/Android/.test(ua))return 'Android'; if(/Windows/.test(ua))return 'PC'; return 'Web';
}
const DEVICE={
  id:(()=>{let id=store.getItem(DEVICE_KEY+'_id');if(!id){id=Math.random().toString(36).slice(2,10);try{store.setItem(DEVICE_KEY+'_id',id);}catch(e){}}return id;})(),
  get name(){return store.getItem(DEVICE_KEY)||guessDevice();},
  set name(v){if(v)store.setItem(DEVICE_KEY,v);else store.removeItem(DEVICE_KEY);}
};

/* ============ STATE ============ */
let DECK_LEN=0;   /* the stored deck's length in characters (js/copies.js, cpUsed) */
let S = {cards:{}, settings:{retention:0.9, modes:{rec:true,prod:true}, includeNames:false, ghost:true, writeTarget:20, autoplayAudio:true, speechRate:0.85, voiceName:'', strokeAnim:true}, log:{}, intro:{}, hist:{d:[],s:[]} };
/* The saved deck is read here, the moment S exists, and not at start-up: the page's buttons work as soon as their
   script has loaded, so a tap in the gap before js/boot.js runs must never find (and then save) an empty deck.
   Cards are "w123:rec" / "w123:prod" / "g:n22-1" -> {st:'learn'|'rev'|'relearn', S, D, due, last, reps, lapses, days, known, susp}. */
function deckLoad(){
  try{
    const raw=store.getItem(KEY);
    if(raw){DECK_LEN=raw.length; const p=JSON.parse(raw); S={...S,...p, settings:{...S.settings,...(p.settings||{}), modes:{rec:true,prod:true,...((p.settings||{}).modes||{})}}};}
    else{
      const old=store.getItem('shida_b1_fsrs_v1');
      if(old){ // migrate v1 (hw/mean/pin) -> v2 (rec/prod)
        const p=JSON.parse(old);
        const cards={};
        for(const cid in (p.cards||{})){
          const parts=cid.split(':'), wid=parts[0], m=parts[1], c=p.cards[cid];
          if(m==='mean')cards[wid+':rec']=c;
          else if(m==='hw')cards[wid+':prod']=c;
          else if(m==='pin'){const k=wid+':prod'; if(!cards[k]||cards[k].st===undefined)cards[k]=(cards[k]&&cards[k].st!==undefined)?cards[k]:c;}
        }
        S.cards=cards; S.log=p.log||{}; S.intro={};
        const os=p.settings||{};
        S.settings.retention=os.retention||0.9;
        S.settings.includeNames=!!os.includeNames;
        S.settings.ghost=os.ghost!==false;
        store.setItem(KEY,JSON.stringify(S));   /* stored at once under the current key; nothing else is running yet */
      }
    }
  }catch(e){}
}
deckLoad();
/* The one place the deck is written to this device. Two refusals protect it from a page that is not really running:
   - nothing is written before start-up has loaded and migrated the deck (DECK_READY, set in js/boot.js);
   - a deck with no cards never replaces a stored one that has cards, unless the learner asked for exactly that
     (erase, import, restore, taking the cloud's copy: each sets DECK_EMPTY_OK). DECK_HELD says it was refused,
     and while it is set nothing goes to the cloud or the backup file either.
   A third way of not being stored is not the app's doing: the browser refuses the write (its storage is full, or has
   been switched off under the page). The deck in memory is then ahead of the one on the device and would be lost
   with the page, so it is said on screen (shSaveWarn, js/shell.js) from the first write that fails (DECK_UNSTORED, the
   time of it) until one succeeds. It answers true only when the deck is on the device. */
let DECK_READY=false, DECK_EMPTY_OK=false, DECK_HELD=false, DECK_UNSTORED=0;
function deckStore(){
  if(!DECK_READY)return false;
  try{
    if(!DECK_EMPTY_OK&&!Object.keys(S.cards||{}).length){const old=store.getItem(KEY);if(old&&/"cards":\{"/.test(old)){DECK_HELD=true;return false;}}
    const json=JSON.stringify(S);
    for(;;)try{store.setItem(KEY,json);break;}catch(e){if(cpWait())return false;if(!cpFree())throw e;}   /* no room: the copies beside the deck are on their way out, or make way one by one (js/copies.js) */
    DECK_LEN=json.length; DECK_HELD=false; CP.wait=0;
  }catch(e){
    if(!DECK_UNSTORED){DECK_UNSTORED=Date.now();try{shSaveWarn();}catch(e2){}dvErr('saving',e);}   /* kept for the report once, not on every write that fails after it */
    return false;
  }
  if(DECK_UNSTORED){DECK_UNSTORED=0;try{shSaveWarn();dvErrStore();}catch(e){}}
  return true;
}
const MASTER_S=45; // days of stability from which a card of the older books counts as parked (mastAt, Catch-up's "already owned")
/* Every change to S ends in save(). Many changes in one tick make one write (saveNow): the state is stored, the
   backup file and the cloud push are queued, and whatever cached a view of the deck is told it is stale. */
let savePending=false;
function save(){
  QV++;                                       /* whatever was worked out from the deck (the queue, the day's set) is out of date now, not a tick later */
  if(!DECK_READY)return;                      /* start-up has not loaded the deck yet: nothing to save, nothing to send */
  SYNC.mine=true;                             /* work of this device's own: its next copy takes a new name (S.seen, js/sync.js) */
  SYNC.gen=(SYNC.gen||0)+1;                  /* a push that began before this change must not clear the dirty mark */
  if(savePending)return; savePending=true;
  queueMicrotask(()=>{savePending=false;try{saveNow();}catch(e){dvErr('saving',e);}});
}
/* store the deck on this device and queue the backup file; nothing else */
function saveLocal(){if(deckStore())bkQueue();}
function saveNow(){
  if(DECK_READY)try{stNote();}catch(e){dvErr('saving',e);}
  if(DECK_READY)try{dvStamp();}catch(e){dvErr('saving',e);}   /* this device's row in the deck (js/devices.js), with today's set before the queue below is dropped */
  QV++;                                       /* the cached queue is out of date */
  try{S.conf=confSnapshot();}catch(e){dvErr('saving',e);}       /* the confidence snapshot travels with every copy of the deck */
  if(!DECK_READY)return;
  deckStore();
  if(DECK_HELD)return;                        /* an empty deck was refused: it does not go to the backup or the cloud either */
  bkQueue();
  if(SYNC.applying)return;                    /* taking the cloud's copy is not a change made here */
  SYNC.dirty=true;syncMetaSave();fbSchedulePush();
}

/* Settings that belong to this device and not to the deck. When a deck arrives from somewhere else (another device's
   copy, an imported file) these keep the value the device already has. New ones are added here (CLAUDE.md, rule 4). */
const LOCAL_SETTINGS=['voiceName','audioSrc','theme','lastBackup','bkName','autoBackup','haptics','_bkWarned'];   /* kept when this device has a value */
const STRICT_LOCAL=['preloadedAt'];   /* facts about this device only: never inherited from another one */
/* When each setting was last changed by hand, {name: ms} in S.setAt, so that of two copies the later change of each stands
   (mgSettings, js/merge.js). Settings are changed in fifty places, so they are compared here, at every save, with what they were
   at the last one. A deck put in this one's place (a sync, an import, an undo) is a new starting point and no change of his. */
let ST_WAS=null, ST_OF=null;
function stBase(){ST_WAS=mgSetFlat(S);ST_OF=S;}
function stNote(){
  if(ST_OF!==S||!ST_WAS){stBase();return;} const now=mgSetFlat(S), at=Date.now();
  for(const k of new Set([...Object.keys(now),...Object.keys(ST_WAS)]))if(now[k]!==ST_WAS[k])(S.setAt=S.setAt||{})[k]=at; ST_WAS=now;
}
/* a setting the calendar changed, dated `at` (tmFollow, js/term.js) */
function stAuto(k,at){(S.setAt=S.setAt||{})[k]=at;if(ST_OF===S&&ST_WAS)ST_WAS[k]=mgSetFlat(S)[k];}
function strictLocalGet(){const own={};STRICT_LOCAL.forEach(k=>{if(S.settings&&k in S.settings)own[k]=S.settings[k];});return own;}
function strictLocalPut(own){STRICT_LOCAL.forEach(k=>{if(k in own)S.settings[k]=own[k];else delete S.settings[k];});}

/* ============ FSRS-5 ============ */
const W=[0.40255,1.18385,3.173,15.69105,7.1949,0.5345,1.4604,0.0046,1.54575,0.1192,1.01925,1.9395,0.11,0.29605,2.2698,0.2315,2.9898,0.51655,0.6621];
const DECAY=-0.5, FACTOR=19/81, DAY=86400000, MIN=60000;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const retrievability=(t,s)=>Math.pow(1+FACTOR*t/s,DECAY);
function nextIntervalDays(s){const r=S.settings.retention;return clamp(Math.round(s/FACTOR*(Math.pow(r,1/DECAY)-1)),1,365);}
const initS=g=>W[g-1];
const initD=g=>clamp(W[4]-Math.exp(W[5]*(g-1))+1,1,10);
function updD(d,g){let nd=d-W[6]*(g-3)*((10-d)/9);nd=W[7]*initD(4)+(1-W[7])*nd;return clamp(nd,1,10);}
function stabRecall(s,d,r,g){const hard=g===2?W[15]:1, easy=g===4?W[16]:1;return s*(Math.exp(W[8])*(11-d)*Math.pow(s,-W[9])*(Math.exp(W[10]*(1-r))-1)*hard*easy+1);}
function stabForget(s,d,r){return Math.min(s, W[11]*Math.pow(d,-W[12])*(Math.pow(s+1,W[13])-1)*Math.exp(W[14]*(1-r)));}
function stabShort(s,g){return s*Math.exp(W[17]*(g-3+W[18]));}
function fuzz(days){if(days<3)return days;const f=days*0.05;return Math.round(days+(Math.random()*2-1)*f);}
function previewIv(c,cid,g){
  const now=Date.now();
  const fmt=d=>d+'d';
  if(!c||c.st===undefined){
    if(g===1)return'1m'; if(g===2)return'5m'; if(g===3)return'10m';
    return fmt(nextIntervalDays(initS(4)));
  }
  if(c.st==='learn'||c.st==='relearn'){
    if(g===1)return'1m'; if(g===2)return'5m';
    return fmt(Math.max(1,nextIntervalDays(stabShort(c.S,g))));
  }
  const t=Math.max(0.01,(now-c.last)/DAY), r=retrievability(t,c.S);
  if(g===1)return'5m';
  return fmt(nextIntervalDays(stabRecall(c.S,c.D,r,g)));
}
function wordStartedBefore(wid){return MODES.some(m=>{const c=S.cards[cardId(wid,m)];return c&&c.st!==undefined;});}
/* One answer on one card: `g` is 1 Again, 2 Hard, 3 Good, 4 Easy. Updates the card (FSRS-5), the day's counts,
   and which daily allowance a newly started word was taken from. A word of the term is graded here by Refresh only, and only
   its reading card (rfRate, js/refresh.js): it uses up no allowance and is never parked. Its write card is on the ladder
   (tmGrade, js/term.js). */
/* One answer on the day's tally. `by` keeps each device's own share, [reviews, new], so that two devices that studied the
   same day apart can be added up when they meet (js/merge.js): the larger of two totals would drop the other's work. */
function logCount(isNew){
  const k=dkey(new Date()), e=S.log[k]=S.log[k]||{rev:0,new:0}; e.by=e.by||{};
  const own=e.by[DEVICE.id]=e.by[DEVICE.id]||[0,0]; e[isNew?'new':'rev']=(e[isNew?'new':'rev']||0)+1; own[isNew?1:0]++;
}
/* an answer taken back: this device's share of day `k` stays in the count though it came to nothing, or another copy's older
   share of it would be put back in (mgShares, js/merge.js) */
function logKeep(k){const e=S.log[k]=S.log[k]||{rev:0,new:0};e.by=e.by||{};e.by[DEVICE.id]=e.by[DEVICE.id]||[0,0];}
/* an answer taken back: rev reviews and nw new ones off this device's count for that day, whatever was added since */
function logTake(k,rev,nw){logKeep(k);const L=S.log[k],own=L.by[DEVICE.id];L.rev=Math.max(0,(L.rev||0)-rev);L.new=Math.max(0,(L.new||0)-nw);own[0]=Math.max(0,own[0]-rev);own[1]=Math.max(0,own[1]-nw);}
function rate(cid,g){
  const now=Date.now(), today=dkey(new Date()), gram=isGram(cid);
  const fresh=!S.cards[cid]||S.cards[cid].st===undefined, introBefore=S.intro[today]||0;

  let c=S.cards[cid]; const kn=knNext(knOf(c),g,tmToday(),sdSeen(cid.split(':')[0])), term=!gram&&tmHas(cid.split(':')[0]);   /* kn: how long it had held (js/know.js) */
  const schedule=(days)=>{c.due=now+fuzz(days)*DAY;c.days=(c.days||0)+1;};
  if(fresh){
    const wid=cid.split(':')[0];
    if(!term&&!wordStartedBefore(wid)){S.intro[today]=(S.intro[today]||0)+1;if(S.pick)S.pick=S.pick.filter(x=>x!==wid);}
    c={st:'learn',S:initS(g),D:initD(g),due:0,last:now,reps:1,lapses:0,days:0};
    S.cards[cid]=c;
    logCount(!term);
    if(g===1)c.due=now+1*MIN; else if(g===2)c.due=now+5*MIN; else if(g===3)c.due=now+10*MIN;
    else {c.st='rev'; schedule(nextIntervalDays(c.S));}
  } else if(c.st==='learn'||c.st==='relearn'){
    logCount(false);
    c.reps++;c.last=now;c.S=stabShort(c.S,g);c.D=updD(c.D,g);
    if(g===1)c.due=now+1*MIN; else if(g===2)c.due=now+5*MIN;
    else {c.st='rev'; schedule(Math.max(1,nextIntervalDays(c.S)));}
  } else {
    logCount(false);
    const t=Math.max(0.01,(now-c.last)/DAY), r=retrievability(t,c.S);
    const d0=c.D;            /* FSRS-5: the new stability uses the difficulty the card had going in */
    c.D=updD(d0,g); c.reps++; c.last=now;
    if(g===1){c.lapses++;c.S=stabForget(c.S,d0,r);c.st='relearn';c.due=now+5*MIN;}
    else {c.S=stabRecall(c.S,d0,r,g);schedule(nextIntervalDays(c.S));}
  }
  c.k=kn;
  if(!term)c.rd=today;   /* the day it was last graded here: what the older books' daily cap counts (oldDoneToday); Undo restores the card without it */
  /* the day a card came to rest for 45 days or more: Catch-up counts it as parked */
  if(c.st==='rev'&&c.S>=MASTER_S){if(!c.mastAt)c.mastAt=now;}
  else if(c.mastAt){delete c.mastAt;}
  save();

  /* a grammar card is not a word: it counts against the grammar allowance, never the word one */
  if(gram){S.intro[today]=introBefore;if(fresh){S.gintro=S.gintro||{};S.gintro[today]=(S.gintro[today]||0)+1;}save();}
  /* leeches: the 4th miss puts the word on the hard list, the 7th parks the card until it is un-parked in Settings */
  if(!gram&&g===1)try{
    const wid=cid.split(':')[0];
    if(c.lapses===LEECH_TAG){addHard(wid);toast('4th miss on '+esc(byId[wid].t)+' — on the hard list and tonight’s paper');}
    if(c.lapses>=LEECH_PARK&&!c.susp&&!term){c.susp=1;c.leech=1;save();addHard(wid);toast('Leech parked: '+esc(byId[wid].t)+' · un-park it in Settings → Card strategy',{ms:6000});
      if(rq){['learn','rev','fresh'].forEach(k=>{rq[k]=rq[k].filter(x=>x!==cid);});}}
  }catch(e){}
}

/* ============ CARDS / MODES ============ */
const MODES=['rec','prod'];
const MODE_LABEL={rec:'Recognize · 認字',prod:'Write · 聽寫'};
function cardId(wid,m){return wid+':'+m;}
function wordOf(cid){return byId[cid.split(':')[0]];}
function modeOf(cid){return cid.split(':')[1];}
function tracked(wid){return MODES.some(m=>S.cards[cardId(wid,m)]);}
function trackWord(wid){MODES.forEach(m=>{if(S.settings.modes[m]&&!S.cards[cardId(wid,m)])S.cards[cardId(wid,m)]={};});save();}
function untrackWord(wid){MODES.forEach(m=>{delete S.cards[cardId(wid,m)];});save();}
function markKnown(wid){ // "I already know this" — skip learning, verify in ~3 weeks
  if(isHard(wid))S.hard=S.hard.filter(x=>x!==wid);
  if(S.pick)S.pick=S.pick.filter(x=>x!==wid);
  MODES.forEach(m=>{
    if(!S.settings.modes[m])return;
    const k=cardId(wid,m), c=S.cards[k];
    if(c&&c.st==='rev'&&c.S>=21)return;
    S.cards[k]={st:'rev',S:21,D:4,due:Date.now()+fuzz(21)*DAY,last:Date.now(),reps:1,lapses:0,days:99,known:1,...knKeep(c,k)};   /* a mark proves nothing, and takes nothing proved away */
    if(m==='prod')tmMark(wid);
  });
  save();
}
function markMastered(wid){ // "I know this well" (★): asked again in ~3 months, NO paper reps. A mark, not a proof (js/know.js)
  if(isHard(wid))S.hard=S.hard.filter(x=>x!==wid);
  if(S.pick)S.pick=S.pick.filter(x=>x!==wid);
  MODES.forEach(m=>{
    if(!S.settings.modes[m])return;
    const k=cardId(wid,m); S.cards[k]={st:'rev',S:90,D:3,due:Date.now()+fuzz(90)*DAY,last:Date.now(),reps:1,lapses:0,days:99,known:1,mastAt:Date.now(),...knKeep(S.cards[k],k)};
    if(m==='prod')tmMark(wid);
  });
  save();
}
function isKnown(wid){return MODES.some(m=>(S.cards[cardId(wid,m)]||{}).known);}
function wordStatus(wid){
  if(tmHas(wid)){                                  /* a term word stands where its write card is on the ladder */
    const t=tmWordSt(wid); if(!t)return tracked(wid)?{k:'new',t:'queued'}:null;
    return t.d<=tmToday()?{k:'due',t:'due'}:knSolid(wid)?{k:'mat',t:'solid'}:{k:'ok',t:'learning'};
  }
  let states=MODES.map(m=>S.cards[cardId(wid,m)]).filter(Boolean);
  if(!states.length)return null;
  const real=states.filter(c=>c.st!==undefined);
  if(!real.length)return{k:'new',t:'queued'};
  if(real.some(c=>c.due<=Date.now()))return{k:'due',t:'due'};
  if(knSolid(wid))return{k:'mat',t:'solid'};
  return{k:'ok',t:'learning'};
}
function dkey(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
/* nothing has been studied here: no started card, no hard list, no day with a review in it */
function localEmpty(){
  if(Object.values(S.cards||{}).some(c=>c&&c.st!==undefined))return false;
  if((S.hard||[]).length)return false;
  return !Object.keys(S.log||{}).some(k=>((S.log[k]||{}).rev||0)+((S.log[k]||{}).new||0)>0);
}

/* ============ QUEUE ============ */
/* What FSRS has ready now: {learn, rev, fresh}, each a list of card ids in the order they are served. This is the
   queue of everything outside the term: the older books' read cards and the grammar cards. No card of a term word is
   in it (their writes are the day's set, js/term.js), no write card of the older books (they are written only when
   the crash course's words are taken onto the ladder in Catch-up), and no card on the ladder. It comes at most
   `oldCap` cards a day (15), most-forgotten first; a card already begun today always finishes its steps. Built in
   steps (words, grammar cards, the day's cap) and kept for 400 ms, because one paint asks for it several times. `QV`
   moves on every save, which drops the kept copy. */
let QV=0, QCACHE=null;
function buildQueue(){
  const now=Date.now();
  if(QCACHE&&QCACHE.v===QV&&now-QCACHE.t<400){const q=QCACHE.q;return {learn:q.learn.slice(),rev:q.rev.slice(),fresh:q.fresh.slice()};}
  const q=queueCap(queueGrammar(queueWords()));
  QCACHE={v:QV,t:now,q:{learn:q.learn.slice(),rev:q.rev.slice(),fresh:q.fresh.slice()}};
  return q;
}
/* the older books' read cards that are due: learning steps and reviews */
function queueWords(){
  const now=Date.now(), learn=[], rev=[];
  for(const cid in S.cards){
    const c=S.cards[cid], w=wordOf(cid); if(!w||!c||c.susp||c.st===undefined||c.t)continue;
    if(modeOf(cid)!=='rec'||tmHas(w.id))continue;        /* a write card of the older books is not scheduled; the term's words are the day's set */
    if(!S.settings.includeNames&&isName(w))continue;
    if(!S.settings.modes.rec)continue;
    if(c.due<=now)(c.st==='rev'?rev:learn).push(cid);
  }
  return {learn,rev,fresh:[]};
}
/* grammar cards ride along with the word cards */
function queueGrammar(q){
  if(S.settings.gramCards===false)return q;
  const now=Date.now(), today=dkey(new Date());
  const fresh=[],learn=[],rev=[];
  for(const cid in S.cards){
    if(!isGram(cid))continue; const c=S.cards[cid]; if(!c||c.susp||!GP[cid.slice(2)])continue;
    if(c.st===undefined){fresh.push(cid);continue;}
    if(c.due<=now)(c.st==='rev'?rev:learn).push(cid);
  }
  fresh.sort((a,b)=>GP[b.slice(2)].l-GP[a.slice(2)].l);     /* the latest lesson's patterns first */
  const allow=Math.max(0,(S.settings.newGramPerDay??4)-((S.gintro||{})[today]||0));
  q.learn=q.learn.concat(learn); q.rev=q.rev.concat(rev); q.fresh=q.fresh.concat(fresh.slice(0,allow));
  return q;
}
/* The day's cap. A card begun today (a learning step, a miss being relearned) always finishes; what is left of the
   cap is filled from what is due, the card most likely forgotten first, then from the new grammar cards. Cards that
   do not fit wait, due, for a later day: an overdue pile or a wall of cards due together comes a cap at a time. */
function queueCap(q){
  const now=Date.now(), t0=new Date(); t0.setHours(0,0,0,0);
  const today=dkey(t0), begun=cid=>S.cards[cid].rd===today;   /* a card graded today and coming back finishes, outside the cap */
  const R=cid=>{const c=S.cards[cid];return c.st==='rev'?retrievability(Math.max(0.01,(now-c.last)/DAY),c.S):0;};
  const going=q.learn.filter(begun).sort((a,b)=>S.cards[a].due-S.cards[b].due);
  const room=Math.max(0,oldCap()-oldDoneToday());
  const waiting=q.learn.filter(c=>!begun(c)).concat(q.rev).sort((a,b)=>R(a)-R(b)||S.cards[a].due-S.cards[b].due);
  const take=waiting.slice(0,room), fresh=q.fresh.slice(0,Math.max(0,room-take.length));
  return {learn:going.concat(take.filter(c=>S.cards[c].st!=='rev')),rev:take.filter(c=>S.cards[c].st==='rev'),fresh};
}
function oldCap(){const n=S.settings.oldCap;return n==null?15:Math.max(0,n);}
/* how many cards outside the term and the ladder have been graded today: what the cap counts. Only a grade counts
   (rate() stamps the day on the card): marking a word known, sorting it in the crash course or "Know it all" do not. */
function oldDoneToday(){
  const today=dkey(new Date()); let n=0;
  for(const cid in S.cards){const c=S.cards[cid];if(!c||c.rd!==today||c.t)continue;if(isGram(cid)){n++;continue;}const w=wordOf(cid);if(w&&!tmHas(w.id))n++;}
  return n;
}
function dueCount(){const q=buildQueue();return q.learn.length+q.rev.length+q.fresh.length;}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
/* A data file that is too large, or too seldom needed, for start-up: asked for once, by whoever needs it first. `ready` says
   whether its table is here. Resolves to true or false; after a failure, or half a file, the next call asks again. */
const LATE={};
function lateData(file,ready){
  if(ready())return Promise.resolve(true);
  return LATE[file]=LATE[file]||new Promise(res=>{
    const el=document.createElement('script'); el.src=file+'?v='+APP_VERSION;
    const done=()=>{const ok=ready();if(!ok){delete LATE[file];el.remove();}res(ok);}; el.onload=el.onerror=done;
    document.head.appendChild(el);
  });
}

function isHard(wid){return (S.hard||[]).includes(wid);}
function addHard(wid){S.hard=S.hard||[];if(!S.hard.includes(wid))S.hard.push(wid);if(!tracked(wid)&&!tmHas(wid))trackWord(wid);save();}   /* a term word needs no card made for it: its set brings it in */
function dropHard(wid){S.hard=(S.hard||[]).filter(x=>x!==wid);save();}
function toggleHard(wid){isHard(wid)?dropHard(wid):addHard(wid);}

/* lesson buckets, built once — replaces 60 full WORDS scans per render */
var LESSON_WORDS={};
(function(){for(const w of WORDS){(LESSON_WORDS[w.l]=LESSON_WORDS[w.l]||[]).push(w);}})();

/* ---- 1. leeches ---- */
const LEECH_TAG=4, LEECH_PARK=7;
function leechList(){return Object.keys(S.cards).filter(c=>S.cards[c]&&S.cards[c].leech&&S.cards[c].susp);}
function leechUnpark(cid){const c=S.cards[cid];if(!c)return;delete c.susp;delete c.leech;c.lapses=Math.min(c.lapses||0,2);save();renderSet();}

function fmtDay(ms){const d=new Date(ms),t=new Date();t.setHours(0,0,0,0);const dd=Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-t)/DAY);const wd=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()];return dd<=0?'today':dd===1?'tomorrow':dd<7?wd:(wd+' '+(d.getMonth()+1)+'/'+d.getDate());}
/* a moment as text: the clock time (with the date when it is not today), and how long ago */
function fmtT(t){if(!t)return '—';const d=new Date(t);const today=dkey(new Date())===dkey(d);return (today?'':dkey(d)+' ')+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');}
function ago(t){if(!t)return 'never';const s=Math.floor((Date.now()-t)/1000);if(s<8)return 'just now';if(s<60)return s+' s ago';if(s<3600)return Math.round(s/60)+' min ago';if(s<86400)return Math.round(s/3600)+' h ago';return Math.round(s/86400)+' d ago';}

/* one state shape, whatever path loaded it (import, snapshot restore, cloud adopt) */
function normalizeState(){
  S.settings=S.settings||{}; S.settings.modes=Object.assign({rec:true,prod:true},S.settings.modes||{});
  if(!S.settings.retention)S.settings.retention=0.9; if(!S.settings.writeTarget)S.settings.writeTarget=20;
  S.cards=S.cards||{}; S.pick=S.pick||[]; S.hard=S.hard||[]; S.log=S.log||{}; S.intro=S.intro||{}; S.hist=S.hist||{d:[],s:[]}; S.cf=S.cf||{}; S.gram=S.gram||{};
  mgSitsOut(S);   /* the sittings v90 and v91 timed become sessions of the study record (v92). Not behind a flag but on what the deck holds: one from a device still on them may bring more */
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
