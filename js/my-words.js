/* My words: a personal deck for words outside the course, kept apart from it, with topics, pinyin and meaning
   filled in from the dictionary (js/dict.js), and its own study sitting. Always reach the deck through myDeck(). */

const MY={mode:'list',cur:null,shown:false,done:0,q:'',edit:null,tab:'one',
  tp:null,      /* the topic the list "My own" is filtered to: null = none, a topic id, or '-' = words with no topic */
  kind:null,pos:null,   /* the filter's kind of word and part of speech, in whichever list is showing: a category's key (js/levels.js) */
  st:null,      /* and, in From class and the Core 1000, where a word stands: 0 not met … 3 can write */
  sheet:null,   /* the html of the sheet of My words that is open, as a function (mySheet) */
  back:null,    /* the sheet a word's sheet was opened from: {t: its name, open(), y: its scroll} */
  sel:[],       /* topics ticked in the add / edit sheet */
  auto:{p:'',m:''},   /* what the sheet last filled into Pinyin and Meaning by itself: a field still holding it follows the characters, one you typed in is left alone */
  scope:null};  /* the filter the running study session was started with */
/* The topics a deck starts with: parts of life, not parts of speech. Every device seeds the same ids in the same order, so two that seed apart still agree. */
const MY_TOPICS=['Food & drink','Getting around','Shopping & money','Home & daily life','School & study','Work','People & family','Health & body','Feelings & opinions','Free time','Travel & places','Slang & set phrases'];
/* Ids. A word made before v67 is u<n> and a topic t<n>, from one counter each that only goes up (d.n, d.tn). Since v67 a
   new one carries the device too: u<device>-<n>, t<device>-<n> (uk3j9x2a-12). Two devices that are apart can then never
   give one id to two different words (docs/sync.md). The counters go on counting, so a device never reuses its own.
   Ids already in a deck stay exactly as they are, for ever; the twelve starting topics are t1 to t12 on every device on
   purpose. An id is only ever compared whole. Nothing reads a number out of one except myIdN, which knows both forms. */
/* the device's part of an id: DEVICE.id (js/core.js) is up to eight of 0-9 and a-z as the app makes it; whatever else a
   stored value might hold is left out, so that an id is always safe inside an id and inside an onclick */
function myDev(){return String(DEVICE.id||'').replace(/[^0-9A-Za-z]/g,'')||'0';}
const myNewId=(kind,n)=>kind+myDev()+'-'+n;
/* The next id. The counter is in the deck, so an older backup imported here brings a lower one back; this browser keeps
   its own high-water mark beside it (shUi), and no id it ever gave out is given to a second word. */
function myFreshId(kind){
  const d=myDeck(), f=kind==='u'?'n':'tn', n=Math.max(d[f],+shUi('my_'+f)||0);
  d[f]=n+1; shUi('my_'+f,n+1); return myNewId(kind,n);
}
/* start-up: what this deck has counted so far, before anything can replace it */
function myMark(){if(!S.my)return;const d=myDeck();for(const f of ['n','tn'])if(d[f]>(+shUi('my_'+f)||0)&&d[f]>1)shUi('my_'+f,d[f]);}
const myIdN=id=>{const m=/(\d+)$/.exec(String(id));return m?+m[1]:0;};
function myDeck(){
  if(!S.my||typeof S.my!=='object')S.my={n:1,w:{},c:{},intro:{},log:{}};
  const d=S.my; d.w=d.w||{}; d.c=d.c||{}; d.intro=d.intro||{}; d.log=d.log||{}; d.n=d.n||1;
  if(!Array.isArray(d.tp))d.tp=MY_TOPICS.map((n,i)=>({id:'t'+(i+1),n}));
  if(!d.tn)d.tn=1+d.tp.reduce((m,t)=>Math.max(m,myIdN(t.id)),MY_TOPICS.length);
  return d;
}
const myIds=()=>Object.keys(myDeck().w);
const myModes=()=>myDeck().both?['rec','prod']:['rec'];
/* a Core 1000 word (js/levels.js) or a class word (js/classwords.js) has a reading card and a listening card, and no
   writing card unless it is put on the ladder: the TOCFL test has no handwriting */
const myIntook=w=>!!w&&(w.core!==undefined||!!w.cls);
const myModesOf=w=>myIntook(w)?['rec','lis']:myModes();
const myWord=cid=>myDeck().w[cid.split(':')[0]];
/* id: a word with an id of its own, the same on every device (a class word's, js/classwords.js); otherwise a new one */
function myAdd(t,p,m,g,fixed){
  t=String(t||'').trim(); if(!t)return null;
  const d=myDeck(); for(const id in d.w)if(d.w[id].t===t)return {id,dup:true};
  if(fixed&&d.w[fixed])return {id:fixed,dup:true};
  const id=fixed||myFreshId('u'); if(fixed)myGone(id,-1); d.w[id]={t,p:String(p||'').trim(),m:String(m||'').trim(),at:Date.now()}; myTag(d.w[id],g);
  return {id};
}
/* A word or a topic taken out is named, with the time, or another device's copy would bring it back (mgGone, js/merge.js).
   way 1: taken out; 0: put back by Undo; -1: put in anew, which matters only where it was once taken out */
function myGone(id,way){
  const d=myDeck(); if(way<0&&!((d.gone||{})[id]>0))return; const g=d.gone=d.gone||{};
  const n=Math.max(Date.now(),Math.abs(g[id]||0)+1,((d.w[id]||{}).at||0)+1); g[id]=way>0?n:-n;
}
/* ---- topics ---- */
const myTopic=id=>myDeck().tp.find(t=>t.id===id)||null;
function myTopicsOf(w){const d=myDeck();return ((w&&w.g)||[]).map(id=>d.tp.find(t=>t.id===id)).filter(Boolean);}
function myInTopic(w,f){if(!f)return true;const ts=myTopicsOf(w);return f==='-'?!ts.length:ts.some(t=>t.id===f);}
function myTag(w,ids){if(ids&&ids.length)w.g=[...new Set(ids)];else delete w.g;}
const myScopeName=f=>f==='-'?'No topic':f?(myTopic(f)||{}).n||'':'';
function myTopicAdd(name){
  name=String(name||'').replace(/\s+/g,' ').trim().slice(0,30); if(!name)return null;
  const d=myDeck(), had=d.tp.find(t=>t.n.toLowerCase()===name.toLowerCase()); if(had)return had.id;
  const id=myFreshId('t'); d.tp.push({id,n:name}); return id;
}
function myTopicCounts(){
  const d=myDeck(), c={'-':0};
  for(const id in d.w){const ts=myTopicsOf(d.w[id]); if(!ts.length)c['-']++; ts.forEach(t=>{c[t.id]=(c[t.id]||0)+1;});}
  return c;
}
function myTopicPills(w,skip){const ts=myTopicsOf(w).filter(t=>t.id!==skip);return ts.length?'<div class="tp">'+ts.map(t=>'<span>'+esc(t.n)+'</span>').join('')+'</div>':'';}   /* skip: the topic the list is already filtered to */
/* The best guess at a word's pinyin and meaning: the course's own if it teaches the word, then the dictionary, then (pinyin only) character by character. */
function myCourseWord(t){return WORDS.find(w=>w.t===t||String(w.t).split('（')[0]===t)||null;}
function myGuess(t){
  t=String(t||'').trim(); const none={p:'',m:'',alts:[],parts:null,src:''}; if(!t)return none;
  const cw=myCourseWord(t); if(cw)return {p:cw.p,m:cw.m,alts:[],parts:null,src:'course'};
  const d=dcLook(t); if(d)return Object.assign(d,{src:'dict'});
  const out=[]; for(const ch of t){ if(!/\p{Script=Han}/u.test(ch))continue; const c=COMPONENTS[ch]; if(!c||!c.p)return none; out.push(String(c.p).split(/[,;/ ]/)[0]); }
  return out.length?{p:out.join(''),m:'',alts:[],parts:null,src:'chars'}:none;
}
const myMissing=()=>{const d=myDeck();return myIds().filter(id=>!d.w[id].p||!d.w[id].m);};
/* words added before the dictionary, or while it could not be reached */
function myFillMissing(){
  toast('Looking them up…');
  dcLoad().then(()=>{
    const d=myDeck(), was={}; let n=0;
    for(const id of myMissing()){const w=d.w[id], g=myGuess(w.t), p=w.p||g.p, m=w.m||g.m; if(p!==w.p||m!==w.m){was[id]={p:w.p,m:w.m};w.p=p;w.m=m;n++;}}
    if(!n){toast(DC.map?'The dictionary has nothing more for those words':'The dictionary could not be reached. It needs a connection the first time.');return;}
    save(); if(view==='my'&&MY.mode!=='study')renderMy();
    toast('Filled in '+n+' word'+(n===1?'':'s'),{action:'Undo',ms:7000,onAction:()=>{const dd=myDeck();for(const id in was)if(dd.w[id])Object.assign(dd.w[id],was[id]);save();if(view==='my'&&MY.mode!=='study')renderMy();}});
  });
}
function myQueue(f){   /* f: a topic filter as in MY.tp; the daily allowance of new cards is the deck's, whatever the filter */
  const d=myDeck(), now=Date.now(), learn=[], rev=[], fresh=[], ahead=[], core=[], cls=[];
  for(const id in d.w){ if(f&&!myInTopic(d.w[id],f))continue; for(const m of myModesOf(d.w[id])){
    const cid=id+':'+m, c=d.c[cid];
    if(c&&c.t)continue;                              /* a write card on the ladder is the day's set's (js/term.js) */
    if(!c||c.st===undefined){
      /* a Core 1000 word's listening card waits for the day after it came in, so its first hearing is not answered from the reading card just seen */
      if(myIntook(d.w[id])){if(m==='lis'&&!(tmToday()>(d.w[id].cd||'')))continue;(d.w[id].cls?cls:core).push(cid);}
      else fresh.push(cid);
      continue;
    }
    if(c.due<=now)(c.st==='rev'?rev:learn).push(cid); else if(c.st!=='rev')ahead.push(cid);
  }}
  const by=(a,b)=>d.c[a].due-d.c[b].due; learn.sort(by); rev.sort(by); ahead.sort(by);
  const left=Math.max(0,(d.perDay??10)-(d.intro[dkey(new Date())]||0));
  /* class words and the Core 1000's came in a few at a tap (lvTake), so their new cards are not held
     back by this one; class words first */
  return {learn,rev,fresh:cls.concat(core,fresh.slice(0,left)),waiting:cls.length+core.length+fresh.length,ahead};
}
function myRate(cid,g){
  const d=myDeck(), now=Date.now(), today=dkey(new Date()); let c=d.c[cid]; const kn=knNext(knOf(c),g,tmToday());   /* js/know.js */
  const sched=days=>{c.due=now+fuzz(days)*DAY;c.days=(c.days||0)+1;};
  if(!c||c.st===undefined){
    if(!myIntook(myWord(cid)))d.intro[today]=(d.intro[today]||0)+1;   /* a Core 1000 or class card does not use up the deck's own new cards */
    c=d.c[cid]={st:'learn',S:initS(g),D:initD(g),due:0,last:now,reps:1,lapses:0,days:0};
    if(g===1)c.due=now+MIN; else if(g===2)c.due=now+5*MIN; else if(g===3)c.due=now+10*MIN; else{c.st='rev';sched(nextIntervalDays(c.S));}
  }else if(c.st==='learn'||c.st==='relearn'){
    c.reps++;c.last=now;c.S=stabShort(c.S,g);c.D=updD(c.D,g);
    if(g===1)c.due=now+MIN; else if(g===2)c.due=now+5*MIN; else{c.st='rev';sched(Math.max(1,nextIntervalDays(c.S)));}
  }else{
    const t=Math.max(0.01,(now-c.last)/DAY), r=retrievability(t,c.S), d0=c.D;
    c.D=updD(d0,g);c.reps++;c.last=now;
    if(g===1){c.lapses++;c.S=stabForget(c.S,d0,r);c.st='relearn';c.due=now+5*MIN;}
    else{c.S=stabRecall(c.S,d0,r,g);sched(nextIntervalDays(c.S));}
  }
  c.k=kn;
  d.log[today]=(d.log[today]||0)+1; d.by=d.by||{};
  const own=d.by[today]=d.by[today]||{}; own[DEVICE.id]=[((own[DEVICE.id]||[0])[0]||0)+1];   /* this device's share of the day, as in logCount (js/core.js) */
  for(const k of ['intro','log','by']){const ks=Object.keys(d[k]).sort(); while(ks.length>120)delete d[k][ks.shift()];}
  save();
}
function myState(id){
  const d=myDeck(), c=d.c[id+':rec'], now=Date.now();
  if(!c||c.st===undefined)return '<span class="tag">new</span>';
  if(c.due<=now)return '<span class="tag due">due</span>';
  if(c.st!=='rev')return '<span class="tag">learning</span>';
  const days=Math.max(1,Math.round((c.due-now)/DAY));
  return '<span class="tag ok">in '+days+'d</span>';
}
function mySpk(id){return '<button class="spk" title="pronounce" onclick="event.stopPropagation();mySay(\''+id+'\')">'+SPK_SVG+'</button>';}
function mySay(id){const w=myDeck().w[id], o=w||myItem(id);if(o)playAudio(w?w.t:lvPlain(o.t),o.p||undefined);}   /* id: a word of My words, or any key myItem knows */

/* ---- the tab (v77): a first view of one block and three rows; the three lists; a word's sheet; the filter ---- */
/* MY.mode: 'list' the first view · 'own' the words he added himself · 'class' From class (js/classwords.js) ·
   'core' the Core 1000 (js/levels.js) · 'study' the sitting. A list shows a word as one row (myRow): the word, its
   pinyin, its meaning and the speaker. Everything else that can be done to it is in its sheet (myWordSheet). */
const myNum=n=>Number(n||0).toLocaleString('en-US');
function renderMy(){
  const host=document.getElementById('vMy'); if(!host)return;
  if(MY.mode==='study'){myStudyRender();return;}
  if(MY.mode==='class'){cwRender();mySheetSync();return;}   /* the list "From class" (js/classwords.js) */
  /* a topic asked for from outside the list (a study session of one topic that ended, Brain's "Core 1000 in My words") opens the list that holds it */
  if(MY.mode==='list'&&MY.tp){
    if(MY.tp===LV_CORE_TOPIC){MY.tp=null;lvCoreShow();return;}
    MY.mode='own';
  }
  const d=myDeck();
  if(MY.tp&&!myIds().some(id=>myInTopic(d.w[id],MY.tp)))MY.tp=null;      /* the last word left that topic */
  /* have the dictionary on the device before it is needed offline; once it is here the line about gaps counts only what it can fill */
  if(!DC.map&&!DC.wait&&!DC.warm&&navigator.onLine!==false){DC.warm=true;setTimeout(()=>dcLoad().then(m=>{
    DC.warm=false; const sh=document.getElementById('shSheet'), at=document.activeElement;
    if(m&&view==='my'&&MY.mode==='own'&&!(sh&&sh.style.display==='flex')&&!(at&&at.id==='myQ'))renderMy();}),1200);}
  if(MY.mode==='core')lvCoreRender(host); else if(MY.mode==='own')myOwnRender(host); else myHomeRender(host);
  mySheetSync();
}
/* back to the first view, from any of the three lists */
function myBack(){MY.mode='list';MY.tp=null;myFilterReset();renderMy();window.scrollTo(0,0);}
function myFilterReset(){MY.kind=null;MY.pos=null;MY.st=null;}
/* a thin bar under a row's line: how much of the list is met */
const myThin=(a,n)=>`<span class="rw-bar"><i class="growx" style="width:${n?(100*a/n).toFixed(1):0}%"></i></span>`;

/* ---- the first view ---- */
/* the block with what is ready and the one filled button; f: a topic (the list "My own" filtered to it), or nothing */
function myNowCard(f){
  const q=myQueue(f), name=myScopeName(f), ready=q.learn.length+q.rev.length+q.fresh.length, more=q.waiting-q.fresh.length, arg=f?`'${f}'`:'';
  return `<div class="card my-now"><div class="my-ready"><div><div class="lab">Ready now${name?' · '+esc(name):''}${shGear('mySetCard','My words')}</div>
      <div class="small muted">${q.rev.length} due · ${q.learn.length} learning · ${q.fresh.length} new${more>0?' ('+more+' more waiting)':''}</div></div>
      <button class="my-n" type="button" onclick="myReadySheet(${arg})" title="the words behind this number" aria-label="${ready} ready now: show the words">${ready}</button></div>
    <button class="btn big" ${ready||q.ahead.length?'':'disabled'} onclick="myStart(${arg})">${ready?'Study'+(name?' '+esc(name):''):q.ahead.length?'Keep going · '+q.ahead.length+' still learning':'All caught up'}</button></div>`;
}
function myHomeRender(host){
  const A=shAbout('myHome','My words',`<p>Your own deck for words outside the textbook. It is scheduled like the course and kept apart from it: nothing here is asked in Review.</p>
    <p><b>From class</b> is every word your teacher used in class beyond the textbook, from your class notes. <b>Core 1000</b> is Taiwan’s official list for the first TOCFL levels. <b>My own</b> is what you add yourself: a word from a menu, a sign, a show or a friend.</p>
    <p>Class words and Core 1000 words come in when you ask for them, from their lists or at the end of a session. The gear sets how many new cards of your own start each day, and whether they are also asked from the meaning back to the characters.</p>`);
  const own=myOwnIds(), s={w:0,r:0,m:0,s:0,g:0}; own.forEach(id=>{s[LV_K[lvState(id)]]++;});
  const now=myIds().length?myNowCard()
    :`<div class="card my-now"><div class="lab">Nothing to study yet</div><div class="small muted my-line">Add a word of your own, or learn one from class.</div>
      <button class="btn big" onclick="myOpenAdd()">Add your first word</button></div>`;
  host.innerHTML=`<div class="my-head"><h1>My words${A.q}</h1><button class="btn sm ghost" onclick="myOpenAdd()">+ Add</button></div>${A.note}
    ${now}
    <div class="rwl my-srcs">${cwHomeRow()}${lvCoreHomeRow()}${shRow({on:'myOwnShow()',cls:'my-src my-own',t:'My own · '+myNum(own.length),
      d:(own.length?lvSay(s):'words you meet outside class')+myThin(lvMet(s),own.length)})}</div>`;
}

/* ---- the list "My own" ---- */
/* a word he added himself: not one the Core 1000's list holds, nor one the class list holds (those show there) */
function myOwn(id){const w=myDeck().w[id];return !!w&&!lvCoreIs(w)&&!cwIs(id,w);}
const myOwnIds=()=>myIds().filter(myOwn);
function myOwnShow(){MY.mode='own';MY.q='';MY.tp=null;myFilterReset();renderMy();window.scrollTo(0,0);}
/* is a word of My words of this kind (or part of speech)? by its characters, or by a topic of the kind's own name */
function myOfCat(w,k){
  if(!k)return true; const c=lvCat(k); if(!c)return false;
  if(lvCatHolds(c,'',[lvPlain(w.t)]))return true;
  const tp=myDeck().tp.find(x=>String(x.n||'').trim().toLowerCase()===c.n.toLowerCase());
  return !!tp&&(w.g||[]).includes(tp.id);
}
/* what the list is drawn from: his own words, or, with a topic chosen, every word of that topic */
function myBase(){const d=myDeck();return MY.tp?myIds().filter(id=>myInTopic(d.w[id],MY.tp)):myOwnIds();}
/* the words the list shows: of those, the kind, the part of speech and the search box; newest first */
function myShown(){
  const d=myDeck(), f=MY.q.trim().toLowerCase(), plain=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  return myBase().filter(id=>myOfCat(d.w[id],MY.kind)&&myOfCat(d.w[id],MY.pos)).sort((a,b)=>d.w[b].at-d.w[a].at).filter(id=>{
    if(!f)return true; const w=d.w[id];
    return (w.t+' '+w.p+' '+w.m+' '+myTopicsOf(w).map(t=>t.n).join(' ')).toLowerCase().includes(f)||plain(w.p).includes(f);});
}
function myOwnRender(host){
  const d=myDeck(), own=myOwnIds(), ids=myShown(), base=myBase();
  const A=shAbout('myOwn','My own',`<p>The words you added yourself. Each comes back on the same schedule as your class words, without touching the course deck.</p>
    <p>Tap a word for its sheet: put it on the writing ladder, edit it and its topics, see its strokes, open it in the dictionary, delete it.</p>
    <p><b>Filter</b> narrows the list by topic, kind of word or part of speech. With a topic chosen, the list is every word of that topic and <b>Study</b> studies that topic alone.</p>`);
  /* words with a gap; once the dictionary is in memory, only those it can do something for */
  const gaps=myMissing().filter(id=>{if(!DC.map)return true;const w=d.w[id],g=myGuess(w.t);return (!w.p&&g.p)||(!w.m&&g.m);}).length;
  const head=`<div class="my-head"><div><div class="small"><span class="link" role="button" tabindex="0" onclick="myBack()">← My words</span></div><h1>My own${A.q}</h1></div>
    <button class="btn sm ghost" onclick="myOpenAdd()">+ Add</button></div>${A.note}`;
  if(!own.length&&!myFilterOn()&&!MY.q){
    host.innerHTML=head+`<div class="card my-empty"><div class="big">生詞</div><div class="my-empty-t">Nothing here yet</div>
      <div class="small muted my-line">Words from a menu, a sign, a show or a friend.</div>
      <button class="btn" onclick="myOpenAdd()">Add your first word</button></div>`;
    return;
  }
  host.innerHTML=head+`<div class="my-tools">${base.length>6||MY.q?`<input class="search" id="myQ" placeholder="Search characters, pinyin, meaning or topic" value="${esc(MY.q).replace(/"/g,'&quot;')}" oninput="MY.q=this.value;myListOnly()">`:''}
      <button class="btn sm ghost" onclick="myFilterSheet()">Filter</button></div>
    ${myFilterChips()}
    ${MY.tp?myNowCard(MY.tp):''}
    <div class="small muted my-line"><span id="myCount">${myCountLine(ids.length,base.length)}</span>${gaps?` · ${gaps} lack pinyin or a meaning · <span class="link" role="button" tabindex="0" onclick="myFillMissing()">Fill them in</span>`:''}</div>
    <div id="myList" data-peek>${myRows(ids)}</div>`;
}
const myCountLine=(n,of)=>(n<of?myNum(n)+' of ':'')+myNum(of)+' word'+(of===1?'':'s');
/* the filter's choices: a second tap on the one chosen takes it away */
function mySetTopic(f){MY.tp=f||null;renderMy();}
function mySetKind(k){MY.kind=k&&MY.kind!==k?k:null;renderMy();}
function mySetPos(k){MY.pos=k&&MY.pos!==k?k:null;renderMy();}
function mySetSt(n){MY.st=n===null||n===undefined||MY.st===n?null:n;renderMy();}
/* one row of any list of My words: k is the word's key (myItem); sub: the row is in a sheet, and its own sheet has a way back */
function myRow(k,t,p,m,sub){
  return shRow({cls:'mw',on:`myWordSheet('${k}'${sub?',1':''})`,r:'',ctl:mySpk(k),
    t:`<span class="zh" lang="zh-Hant">${esc(lvPlain(t))}</span>${p?`<span class="py">${tonePinyin(esc(p))}</span>`:''}`,d:esc(m)||'no meaning yet'});
}
function myRows(ids){
  const d=myDeck();
  if(!ids.length)return '<div class="small muted my-none">No match.</div>';
  return '<div class="rwl">'+ids.map(id=>{const w=d.w[id];return myRow(id,w.t,w.p,w.m);}).join('')+'</div>';
}
function myListOnly(){
  const el=document.getElementById('myList'); if(!el)return;
  const ids=myShown(), n=document.getElementById('myCount'); el.innerHTML=myRows(ids);
  if(n)n.textContent=myCountLine(ids.length,myBase().length);
}
/* A word of my own put on the writing ladder: its write card (S.my.c, id:prod) is met today and joins Review,
   then the same rungs as a class word's. Taken off, the card goes, with an Undo. */
function myOnLadder(id){const c=myDeck().c[id+':prod'];return !!(c&&c.t);}
function myLadder(id){
  const d=myDeck(), w=d.w[id], cid=id+':prod'; if(!w)return;
  if(!w.p){toast('Give it its pinyin first: the write card asks with it');return;}
  if(myOnLadder(id)){const was=d.c[cid];delete d.c[cid];save();myPaint();
    toast('Off the ladder: '+esc(w.t),{action:'Undo',onAction:()=>{d.c[cid]=was;save();myPaint();}});return;}
  tmDoLearn(id); myPaint();
  toast('On the ladder: '+esc(w.t)+' · written in Review');
}
/* after something was done to a word: the counts, the list behind, and the sheet that is open */
function myPaint(){
  if(view==='my'&&MY.mode!=='study')renderMy(); else mySheetSync();
}

/* ---- a word's sheet, and the sheets of My words that follow what is done from them ---- */
/* A sheet opened with its html as a function is painted again in place (so it does not slide in a second time, and
   keeps its scroll) whenever the page behind it is. peek: its words answer a press and hold. */
function mySheet(cls,html,peek){
  const h=html(); if(!h)return; MY.sheet=html;
  const m=shHost(), c=m.firstElementChild, cn='modal-card mysheet '+cls;
  if(m.style.display==='flex'&&c&&c.classList.contains('mysheet')){c.className=cn;c.innerHTML=h;c.scrollTop=0;}
  else m.innerHTML=`<div class="${cn}">${h}</div>`;
  const card=m.firstElementChild; if(peek)card.setAttribute('data-peek','');else card.removeAttribute('data-peek');
  m.style.display='flex';
}
function mySheetSync(){
  const m=document.getElementById('shSheet'), c=m&&m.style.display==='flex'&&m.firstElementChild;
  if(!c||!c.classList.contains('mysheet')||!MY.sheet)return;
  const h=MY.sheet(); if(h)c.innerHTML=h; else shClose();
}
/* A word as the lists hold it, by its key: an id of My words; a class word's id (its id in My words too, once it is
   learned; a course word's own id when the course teaches it); or '#' and its row in the TBCL list (a Core 1000
   word). Answers {k, t, p, m, my: its id in My words or '', cid: the course word it is or '', cw: its row in the
   class list or null, row: its row in the TBCL list or null}; null when there is no such word any more. */
function myItem(k){
  k=String(k||''); const d=myDeck(), o={k,t:'',p:'',m:'',my:'',cid:'',cw:null,row:null};
  if(k[0]==='#'){
    const r=lvIdx().rows[+k.slice(1)]; if(!r)return null; o.row=r;
    const mine=lvMine(); o.my=r.f.map(f=>mine[f]).find(Boolean)||'';
    if(r.cid&&byId[r.cid]){o.cid=r.cid;Object.assign(o,{t:r.f[0],p:byId[r.cid].p,m:byId[r.cid].m});}
    else Object.assign(o,{t:r.f[0],p:r.p,m:r.m});
  }else{
    const r=cwReady()?cwIdx().byId[k]:null;
    if(r){o.cw=r;Object.assign(o,{t:r.t,p:r.p,m:r.m}); if(r.cid&&byId[r.cid])o.cid=r.cid; o.my=cwMine(r);}
    else if(d.w[k]){o.my=k;
      /* a word learned from class or the Core 1000 that the course now teaches: its sheet shows both records */
      const w=d.w[k], src=w.cls?(cwReady()?cwOf(w.t):null):w.core!==undefined?lvRow(w.t):null;
      if(src&&src.cid&&byId[src.cid])o.cid=src.cid;}
    else if(byId[k]){o.cid=k;Object.assign(o,{t:lvPlain(byId[k].t),p:byId[k].p,m:byId[k].m});}
    else return null;
  }
  const w=o.my?d.w[o.my]:null; if(w)Object.assign(o,{t:w.t,p:w.p,m:w.m||(o.cid?o.m:'')});   /* his own copy is the one he edits; where it has no meaning and the course teaches the word, the course's */
  if(!o.cw&&cwReady())o.cw=cwOf(o.t);
  if(!o.row)o.row=lvRow(o.t);
  return o;
}
/* sub: opened from a row inside another sheet (a class group, the ready list), which MY.back knows how to open again */
function myWordSheet(k,sub){
  if(sub){const c=document.querySelector('#shSheet .mysheet'); if(MY.back&&c)MY.back.y=c.scrollTop;} else MY.back=null;
  mySheet('mwsheet',()=>myWordHtml(k),true);
}
function myBackSheet(){
  const b=MY.back; if(!b)return; b.open();
  const c=document.querySelector('#shSheet .mysheet'); if(c)c.scrollTop=b.y||0;
}
function myWordHtml(k){
  const o=myItem(k); if(!o)return '';
  const d=myDeck(), w=o.my?d.w[o.my]:null, c=o.cid?byId[o.cid]:null, r=o.cw, lad=!!w&&myOnLadder(o.my);
  const core=!!o.row&&o.row.lv>=1&&o.row.lv<=3, b=MY.back;
  /* where it stands */
  let st;
  const mine=()=>{const s=lvState(o.my);return `<span class="tag">in My words</span>${lad?tmDots(o.my):myState(o.my)}${s>=3?lvStTag(s):''}`;};
  if(c)st=`<span class="tag">course · ${esc(lnLabel(c.l))}</span>${lvStTag(lvState(o.cid))}${w?' '+mine():''}`;
  else if(w)st=mine();
  else if(r)st='<span class="tag">seen in class · not learned yet</span>';
  else st='<span class="tag">not in My words yet</span>';
  const her=c&&r&&r.m&&String(c.m).trim().toLowerCase()!==String(r.m).trim().toLowerCase()?(o.m===r.m?'in the book: '+esc(c.m):'her meaning: '+esc(r.m)):'';
  const from=r?`<div class="small muted mw-from">Said in class · ${esc(lnLabel(r.l))} · ${esc(cwDay(r.day))} · ${esc(r.g)}${r.tw?' · <span class="cw-tw" title="Taiwan usage">🇹🇼 Taiwan usage</span>':''}${her?' · '+her:''} ${notionA(r.cid?'':notionSec(r.l,'新詞'))}</div>`:'';
  const sents=r?r.s.map(i=>({i,s:cwSent(i)})).filter(x=>x.s):[];
  const act=(t,js,cls,title)=>`<button class="btn ghost${cls?' '+cls:''}" type="button" onclick="${js}"${title?` title="${title}"`:''}>${t}</button>`;
  const acts=[];
  if(!c&&!w&&r)acts.push(act('Learn',`cwLearn('${r.id}')`,'','into My words: read today, heard from tomorrow'),act('Write it too',`cwWrite('${r.id}')`,'','learn it and put it on the writing ladder'));
  if(w){
    /* a Core 1000 word has no write card unless it was put on the ladder: the TOCFL has no handwriting */
    if(lad||w.core===undefined)acts.push(act(lad?'Take it off the writing ladder':w.cls?'Write it too':'Put it on the writing ladder',`myLadder('${o.my}')`,'',lad?'its write card goes, with an Undo':'written in Review, then on the same schedule as a class word'));
    acts.push(act('Edit · topics',`myOpenAdd('${o.my}')`));
  }
  acts.push(act('Strokes',`myStrokes('${k}')`),act('Open in the dictionary',`myDict('${k}')`));
  if(w)acts.push(act('Delete',`myDelete('${o.my}')`,'my-del'));
  return `${b?`<div class="small mw-back"><span class="link" role="button" tabindex="0" onclick="myBackSheet()">‹ ${esc(b.t)}</span></div>`:''}
    <div class="sheet-h"><div class="mw-zh zh" lang="zh-Hant">${dcZh(lvPlain(o.t))}</div><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="mw-py">${o.p?`<span class="pyline">${tonePinyin(esc(o.p))}</span>`:'<span class="muted">no pinyin</span>'}${mySpk(k)}${lvChipW(c||{t:o.t,mine:1})}${core&&!c?'<span class="tag">Core 1000</span>':''}</div>
    <div class="mw-mn">${esc(o.m)||'<span class="muted">no meaning yet</span>'}</div>
    <div class="mw-st">${st}${w?cwMark(w):''}</div>${w?myTopicPills(w):''}${from}
    ${sents.length?`<div class="dc-sec"><div class="dc-lab">Her sentences</div>${sents.map(x=>`<div class="us-row sent" role="button" tabindex="0" onclick="cwSaySent(${x.i})" title="tap to hear it"><div class="us-zh zh" lang="zh-Hant">${esc(x.s.zh)}</div><div class="us-sub">${S.settings.showPy!==false&&x.s.py?`<span class="us-py">${tonePinyin(esc(x.s.py))}</span>`:''}<span>${esc(x.s.en)}</span></div></div>`).join('')}</div>`:''}
    <div id="myStrokeHost" class="strokerow"></div>
    <div class="sacts">${acts.join('')}</div>`;
}
function myDict(k){const o=myItem(k);if(o)dcOpen(lvPlain(o.t));}
/* the words behind the number: what is ready now, as Study would take it */
function myReadySheet(f){
  MY.back={t:'Ready now',open:()=>myReadySheet(f),y:0};
  mySheet('mwlist',()=>{
    const q=myQueue(f), d=myDeck(), name=myScopeName(f);
    const sec=(lab,cids)=>{const ids=[...new Set(cids.map(c=>c.split(':')[0]))].filter(id=>d.w[id]);
      return ids.length?`<div class="dc-lab">${lab} · ${cids.length} card${cids.length===1?'':'s'}</div><div class="mw-rows">${ids.map(id=>myRow(id,d.w[id].t,d.w[id].p,d.w[id].m,1)).join('')}</div>`:'';};
    const body=sec('Due',q.rev)+sec('Learning',q.learn)+sec('New',q.fresh), more=q.waiting-q.fresh.length;
    return `<div class="sheet-h"><b>Ready now${name?' · '+esc(name):''}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
      ${body||`<div class="small muted my-line">${q.ahead.length?q.ahead.length+' still learning, not due yet.':'Nothing is ready.'}${more>0?' '+more+' new waiting for another day.':''}</div>`}`;
  },true);
}

/* ---- the filter: one sheet for topics (My own), where a word stands (From class, the Core 1000), kinds of word and parts of speech ---- */
/* the words of the list that is showing, before any filter, each as {cid, f: its forms, w: its word in My words or null} */
function myUniverse(){
  const d=myDeck();
  if(MY.mode==='class')return cwIdx().list.map(r=>({cid:r.cid,f:[lvPlain(r.t)],w:null}));
  if(MY.mode==='core')return lvCoreAll().map(r=>({cid:r.cid&&byId[r.cid]?r.cid:'',f:r.f,w:null}));
  return myOwnIds().map(id=>({cid:'',f:[lvPlain(d.w[id].t)],w:d.w[id]}));
}
const myStNames=()=>MY.mode==='class'?['seen in class only',...LV_ST.slice(1)]:LV_ST;
function myFilterOn(){return !!(MY.kind||MY.pos||(MY.mode==='own'?MY.tp:MY.st!==null));}
function myFilterClear(){if(MY.mode==='own')MY.tp=null;myFilterReset();renderMy();}
function myFilterSheet(){mySheet('myfilter',myFilterHtml,false);}
function myFilterHtml(){
  const d=myDeck(), U=myUniverse(), own=MY.mode==='own';
  const opt=(on,js,t,title)=>`<button type="button" class="${on?'on':''}" aria-pressed="${!!on}" onclick="${js}"${title?` title="${esc(title)}"`:''}>${t}</button>`;
  const grp=(lab,opts,more)=>opts.length||more?`<div class="fgroup"><div class="lab">${lab}</div>${opts.length?`<div class="fopts">${opts.join('')}</div>`:''}${more||''}</div>`:'';
  const cats=x=>lvCats().filter(c=>(c.x==='pos')===x&&((x?MY.pos:MY.kind)===c.k||U.some(u=>u.w?myOfCat(u.w,c.k):lvCatHolds(c,u.cid,u.f))));
  const door=k=>{const c=k&&lvCat(k);return c?`<div class="small muted my-line">${esc(lvCatText(c))}${c.d?' · '+esc(c.d):''} · <span class="link" role="button" tabindex="0" onclick="lvCatOpen('${c.k}')">its sheet and drill</span></div>`:'';};
  let first='';
  if(own){
    const c=myTopicCounts(), used=d.tp.filter(t=>c[t.id]), none=myOwnIds().filter(id=>!myTopicsOf(d.w[id]).length).length;
    first=grp('Topic',used.map(t=>opt(MY.tp===t.id,`mySetTopic('${MY.tp===t.id?'':t.id}')`,esc(t.n)+`<span class="n">${c[t.id]}</span>`))
        .concat(none?[opt(MY.tp==='-',`mySetTopic('${MY.tp==='-'?'':'-'}')`,'No topic'+`<span class="n">${none}</span>`)]:[]),
      `<div class="small muted my-line">${used.length?'':'Sort words by the part of life they belong to, in a word’s Edit. '}<span class="link" role="button" tabindex="0" onclick="myTopicsSheet()">Edit topics</span></div>`);
  }else first=grp('Where it stands',[0,1,2,3,4].map(n=>opt(MY.st===n,`mySetSt(${n})`,myStNames()[n])));
  const n=MY.mode==='class'?cwShown().length:MY.mode==='core'?lvCoreShown().length:myShown().length;
  return `<div class="sheet-h"><b>Filter</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    ${first}
    ${grp('Kind of word',cats(false).map(c=>opt(MY.kind===c.k,`mySetKind('${c.k}')`,esc(c.n))),door(MY.kind))}
    ${(()=>{const cs=cats(true), n={};cs.forEach(c=>{n[c.n]=U.filter(u=>u.w?myOfCat(u.w,c.k):lvCatHolds(c,u.cid,u.f)).length;});
      const h=lvPosPick(MY.pos,k=>n[k]||0,k=>`mySetPos('pos-${k}')`,g=>`MY.posG='${g}';mySheetSync()`,MY.posG);
      return h?`<div class="fgroup"><div class="lab">Part of speech · <button type="button" class="link" onclick="pgOpen()">what these are</button></div>${h}${door(MY.pos)}</div>`:'';})()}
    <div class="sacts"><button class="btn" type="button" onclick="shClose()">Show ${myNum(n)} word${n===1?'':'s'}</button>${myFilterOn()?'<button class="btn ghost" type="button" onclick="myFilterClear()">Clear the filter</button>':''}</div>`;
}
/* the chosen filters, on the page: each a chip a tap takes away, and the door to a kind's own sheet (its card, its drill) */
function myFilterChips(){
  const out=[], own=MY.mode==='own';
  if(own&&MY.tp)out.push({t:myScopeName(MY.tp),off:"mySetTopic('')"});
  if(!own&&MY.st!==null)out.push({t:myStNames()[MY.st],off:'mySetSt(null)'});
  [MY.kind,MY.pos].forEach((k,i)=>{const c=k&&lvCat(k);if(c)out.push({t:lvCatText(c),h:lvCatHtml(c),off:i?"mySetPos('')":"mySetKind('')"});});
  const door=[MY.kind,MY.pos].map(k=>k&&lvCat(k)).filter(Boolean).map(c=>`<span class="link" role="button" tabindex="0" onclick="lvCatOpen('${c.k}')">${esc(lvCatText(c))}: its sheet and drill</span>`).join(' · ')+(MY.pos?` · <span class="link" role="button" tabindex="0" onclick="pgOpen('${String(MY.pos).slice(4)}')">in Parts of speech</span>`:'');
  return shChips(out)+(door?`<div class="small muted my-line">${door}</div>`:'');
}
/* a stacked bar whose parts answer a tap: each filters the list to the words that stand there (o and segs as lvBar takes them) */
function myBar(o,segs){
  const n=o.n||1, st=k=>Math.max(0,LV_K.indexOf(k));
  return `<div class="lvbar my-bar">${segs.filter(([k])=>o[k]).map(([k,l])=>`<i class="k${k} growx${MY.st===st(k)?' on':''}" role="button" tabindex="0" style="width:${(100*o[k]/n).toFixed(2)}%" title="${o[k]} ${l}: show them" aria-label="${o[k]} ${l}: show them" onclick="mySetSt(${st(k)})"></i>`).join('')}</div>`;
}
/* the counts under it, each one a tap too: parts are [count, its name, the state it filters to]. One line: a count of
   nothing is left out, and with all four there the last is said by the bar alone on a phone */
function myCounts(o,parts){
  parts=parts.filter(([n])=>n);
  return `<div class="small muted my-counts">${myNum(o.n)} words${parts.map(([n,l,st],i)=>`<span class="${i>2?'mw-more':''}"> · <span class="mw-c${MY.st===st?' on':''}" role="button" tabindex="0" onclick="mySetSt(${st})">${myNum(n)} ${l}</span></span>`).join('')}</div>`;
}

/* ---- Settings → My words (rule 4: the two settings that stood on the page) ---- */
function mySetPanel(){
  const d=myDeck();
  return `<div class="card" id="mySetCard"><div class="lab">My words</div>
    <div class="set-row"><div><b>New cards a day</b><div class="d">how many new cards of your own words start each day; class words and the Core 1000 have their own numbers in Card strategy</div></div>
      <input type="number" min="0" max="100" aria-label="New cards a day in My words" value="${d.perDay??10}" onchange="const v=parseInt(this.value);myDeck().perDay=Math.max(0,isNaN(v)?10:v);save();renderSet()"></div>
    <div class="set-row"><div><b>Both directions</b><div class="d">also ask your own words from the meaning back to the characters, to write on paper</div></div>
      <button class="tgl${d.both?' on':''}" aria-label="both directions" onclick="myDeck().both=!myDeck().both;save();renderSet()"><i></i></button></div></div>`;
}

/* ---- add / edit ---- */
function myOpenAdd(id){
  MY.edit=id||null; if(id)MY.tab='one';
  const w=id?myDeck().w[id]:null;
  MY.sel=w?myTopicsOf(w).map(t=>t.id):(MY.tp&&MY.tp!=='-'?[MY.tp]:[]);   /* a new word starts in the topic being looked at */
  MY.auto={p:'',m:''};
  myAddRender();
}
/* the topic chips of the add / edit sheet. Ticking one changes MY.sel and the chip, never the sheet, so nothing typed is lost. */
function myChips(){
  return myDeck().tp.map(t=>`<button type="button" class="${MY.sel.includes(t.id)?'on':''}" aria-pressed="${MY.sel.includes(t.id)}" onclick="myPick(this,'${t.id}')">${esc(t.n)}</button>`).join('')
    +'<button type="button" class="add" onclick="myNewTopic(this)">+ New topic</button>';
}
function myPick(el,id){const i=MY.sel.indexOf(id); if(i<0)MY.sel.push(id); else MY.sel.splice(i,1); el.classList.toggle('on',i<0); el.setAttribute('aria-pressed',i<0);}
function myNewTopic(btn){
  const inp=document.createElement('input'); inp.className='myin'; inp.maxLength=30; inp.placeholder='Topic name'; inp.autocomplete='off'; inp.setAttribute('aria-label','new topic');
  const done=()=>{
    const id=myTopicAdd(inp.value); if(id){if(!MY.sel.includes(id))MY.sel.push(id);save();}
    const box=document.getElementById('myChips'); if(box)box.innerHTML=myChips();
  };
  inp.onkeydown=e=>{
    if(e.key==='Enter'){e.preventDefault();inp.onblur=null;done();}
    else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();inp.value='';inp.blur();}
  };
  inp.onblur=done; btn.replaceWith(inp); inp.focus();
}
function myAddRender(){
  const m=shHost(), d=myDeck(), w=MY.edit?d.w[MY.edit]:null, q=s=>esc(s||'').replace(/"/g,'&quot;');
  const one=`<div class="frow"><label for="myT">Characters</label><input id="myT" class="myin zh" lang="zh-Hant" autocomplete="off" autocapitalize="off" value="${w?q(w.t):''}" placeholder="珍珠奶茶" oninput="myHint(event)" oncompositionend="myHint()" onblur="myFill()"></div>
    <div id="myHintBox"></div>
    <div class="frow"><label for="myP">Pinyin</label><input id="myP" class="myin" autocomplete="off" autocapitalize="off" spellcheck="false" value="${w?q(w.p):''}" placeholder="zhēnzhū nǎichá"></div>
    <div class="frow"><label for="myM">Meaning</label><input id="myM" class="myin" autocomplete="off" value="${w?q(w.m):''}" placeholder="bubble tea" onkeydown="if(event.key==='Enter'){event.preventDefault();mySaveOne();}"></div>
    <div class="frow"><label>Topics</label><div class="my-chips" id="myChips">${myChips()}</div></div>
    <div class="row" style="gap:8px"><button class="btn" style="flex:1" onclick="mySaveOne()">${w?'Save':'Add'}</button>
      ${w?`<button class="btn ghost" style="color:var(--red)" onclick="myDelete('${MY.edit}')">Delete</button>`:''}</div>`;
  const many=`<div class="frow"><label for="myBulk">One word per line: characters, pinyin, meaning</label>
      <textarea id="myBulk" class="myin" lang="zh-Hant" spellcheck="false" placeholder="珍珠奶茶, zhēnzhū nǎichá, bubble tea&#10;悠遊卡, EasyCard&#10;夜市"></textarea></div>
    <div class="small muted" style="margin:-4px 0 12px">Commas, tabs or semicolons all work. Pinyin and meaning are optional: what you leave out is filled in from the dictionary.</div>
    <div class="frow"><label>Topics for every word in the list</label><div class="my-chips" id="myChips">${myChips()}</div></div>
    <button class="btn" style="width:100%" onclick="mySaveMany()">Add all</button>`;
  m.innerHTML=`<div class="modal-card">
    <div class="sheet-h"><b>${w?'Edit word':'Add to My words'}</b><button class="xbtn" onclick="shClose();renderMy()" aria-label="close">✕</button></div>
    ${w?'':`<div class="seg" style="margin-bottom:12px"><button class="${MY.tab==='one'?'on':''}" onclick="MY.tab='one';myAddRender()">One word</button><button class="${MY.tab==='many'?'on':''}" onclick="MY.tab='many';myAddRender()">Paste a list</button></div>`}
    ${w||MY.tab==='one'?one:many}
    <div class="small muted" style="margin-top:12px;text-align:center">Pinyin and meanings from <a class="link" href="https://cc-cedict.org/wiki/" target="_blank" rel="noopener">CC-CEDICT</a> (CC BY-SA 4.0)</div></div>`;
  m.style.display='flex';
  myHint(); if(!DC.map)dcLoad().then(()=>myHint());
  const first=document.getElementById(w||MY.tab==='one'?'myT':'myBulk'); if(first&&!w)try{first.focus();}catch(e){}
}
/* Pinyin and Meaning follow the characters as they are typed. A field is filled only while it is empty or still holds what was filled in
   last time (MY.auto), so anything typed by hand stays. */
function myFill(){
  const g=id=>document.getElementById(id), T=g('myT'), P=g('myP'), M=g('myM'); if(!T||!P||!M)return;
  const a=MY.auto, x=myGuess(T.value);
  if(!P.value.trim()||P.value===a.p){P.value=x.p;a.p=x.p;}
  if(!M.value.trim()||M.value===a.m){M.value=x.m;a.m=x.m;}
  const eg=!T.value.trim(); P.placeholder=eg?'zhēnzhū nǎichá':''; M.placeholder=eg?'bubble tea':'';   /* the example belongs to the empty form, not to a word being typed */
}
function myHint(e){
  if(e&&e.isComposing)return;                      /* an input method still composing: wait for the characters */
  const T=document.getElementById('myT'), box=document.getElementById('myHintBox'); if(!T||!box)return;
  myFill();
  const t=T.value.trim(), d=myDeck(), cw=myCourseWord(t);
  const dup=Object.keys(d.w).find(id=>d.w[id].t===t&&id!==MY.edit);
  let h='';
  if(dup)h='Already in My words.';
  else if(cw)h='This is a course word (Book '+bookOf(cw.l)+' · Lesson '+lnInBook(cw.l)+'): '+esc(cw.m)+'. You can still add it here.';
  else if(/\p{Script=Han}/u.test(t)){
    const g=myGuess(t);
    if(!DC.map)h=DC.failed?'The dictionary could not be reached, so nothing is looked up. It needs a connection the first time.':'Looking it up…';
    else if(g.src==='dict'&&g.parts&&g.parts.length>1)h='Not in the dictionary as one word, so the pinyin is put together from its parts and the meaning is yours to write: '
      +g.parts.map(x=>'<span class="zh">'+esc(x.t)+'</span> '+esc(x.p)+' <i>'+esc(x.m.split('; ')[0])+'</i>').join(' · ');
    else if(g.src==='dict'&&g.alts.length)h='Also read '+g.alts.map((x,i)=>'<button type="button" class="my-alt" onclick="myUseAlt('+i+')"><b>'+esc(x.p)+'</b> '+esc(x.m)+'</button>').join('');
    else if(g.src!=='dict')h='Not in the dictionary. Type the pinyin and the meaning yourself.';
  }
  box.innerHTML=h?'<div class="my-hint">'+h+'</div>':'';
}
/* take another reading the dictionary lists for these characters. (The characters' blur only fills, it never repaints the hint box:
   a tap on one of these buttons begins with that blur, and a repaint would remove the button before the tap lands.) */
function myUseAlt(i){
  const g=id=>document.getElementById(id), T=g('myT'), P=g('myP'), M=g('myM'); if(!T||!P||!M)return;
  const x=myGuess(T.value).alts[i]; if(!x)return;
  P.value=x.p; M.value=x.m; MY.auto={p:x.p,m:x.m};
}
function mySaveOne(){
  const g=id=>((document.getElementById(id)||{}).value||'').trim(), t=g('myT');
  if(!t){toast('Type the characters first');return;}
  if((!g('myP')||!g('myM'))&&!DC.map&&!DC.failed){toast('Looking it up…');dcLoad().then(()=>{myFill();mySaveOne();});return;}   /* saved before the dictionary arrived */
  let p=g('myP'); const m=g('myM');
  if(!p)p=myGuess(t).p;
  const d=myDeck();
  if(MY.edit&&d.w[MY.edit]){
    Object.assign(d.w[MY.edit],{t,p,m}); myTag(d.w[MY.edit],MY.sel); save(); shClose(); renderMy(); toast('Saved'); return;
  }
  const r=myAdd(t,p,m,MY.sel);
  if(r&&r.dup){toast('“'+esc(t)+'” is already in My words');return;}
  save(); toast('Added '+esc(t));
  ['myT','myP','myM'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';}); MY.auto={p:'',m:''}; myHint();
  const el=document.getElementById('myT'); if(el)el.focus();
  if(view==='my')renderMyKeepSheet();
}
function renderMyKeepSheet(){const host=document.getElementById('vMy');if(host&&MY.mode!=='study'){const keep=document.activeElement;renderMy();try{if(keep&&keep.focus)keep.focus();}catch(e){}}}
const MY_PY=/^[a-zāáǎàēéěèīíǐìōóǒòūúǔùüǖǘǚǜ\s'’·\-0-5]+$/i;
function myParse(text){
  const out=[];
  String(text||'').split(/\n/).forEach(line=>{
    line=line.trim(); if(!line)return;
    let parts=line.split(/\t|[;；|｜]|[,，]/).map(s=>s.trim()).filter(Boolean);
    if(parts.length===1){const mm=line.match(/^([^\sA-Za-z]+)\s+(.+)$/); if(mm)parts=[mm[1],mm[2]];}
    const t=parts[0]; if(!t||!/\p{Script=Han}/u.test(t))return;
    let p='', m='';
    if(parts.length>=3){p=parts[1];m=parts.slice(2).join(', ');if(!MY_PY.test(p)){m=parts.slice(1).join(', ');p='';}}
    else if(parts.length===2){if(MY_PY.test(parts[1])&&/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ1-5]/i.test(parts[1]))p=parts[1];else m=parts[1];}
    const x=myGuess(t); out.push({t,p:p||x.p,m:m||x.m});
  });
  return out;
}
function mySaveMany(){
  if(!DC.map&&!DC.failed){toast('Looking them up…');dcLoad().then(mySaveMany);return;}
  const rows=myParse((document.getElementById('myBulk')||{}).value); if(!rows.length){toast('Nothing to add yet: one word per line, characters first');return;}
  const d=myDeck(); let added=0, dup=0;
  rows.forEach(r=>{
    const x=myAdd(r.t,r.p,r.m,MY.sel); if(!x)return;
    if(x.dup){dup++; if(MY.sel.length)myTag(d.w[x.id],(d.w[x.id].g||[]).concat(MY.sel));}   /* a word already in the deck joins the topics too */
    else added++;
  });
  save(); shClose(); if(view==='my')renderMy();
  toast('Added '+added+' word'+(added===1?'':'s')+(dup?' · '+dup+' already there':''));
}
function myDelete(id){
  const d=myDeck(), w=d.w[id]; if(!w)return;
  const cards={}; for(const k in d.c)if(k.split(':')[0]===id){cards[k]=d.c[k];delete d.c[k];}
  myGone(id,1); delete d.w[id]; save(); shClose(); renderMy();
  toast('Deleted '+esc(w.t),{action:'Undo',ms:7000,onAction:()=>{const dd=myDeck();dd.w[id]=w;Object.assign(dd.c,cards);myGone(id,0);save();renderMy();}});
}

/* ---- the topic editor: rename, delete, add ---- */
function myTopicsSheet(){
  const m=shHost(), d=myDeck(), c=myTopicCounts(), q=s=>esc(s||'').replace(/"/g,'&quot;');
  m.innerHTML=`<div class="modal-card">
    <div class="sheet-h"><b>Topics</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="small muted" style="margin:-4px 0 12px">The parts of life your words belong to. A word can sit in more than one: choose them when you add a word, or in its Edit.</div>
    <div class="my-tlist">${d.tp.map(t=>`<div class="my-trow"><input class="myin" maxlength="30" value="${q(t.n)}" aria-label="topic name" autocomplete="off" onchange="myTopicRename('${t.id}',this.value)">
      <span class="n">${c[t.id]||0}</span><button class="wbtn" title="delete topic" aria-label="delete topic" onclick="myTopicDelete('${t.id}')">✕</button></div>`).join('')||'<div class="small muted" style="padding:4px 0 8px">No topics yet.</div>'}</div>
    <div class="row" style="gap:8px;margin-top:12px;flex-wrap:nowrap"><input id="myNewT" class="myin" maxlength="30" placeholder="New topic" autocomplete="off" aria-label="new topic" onkeydown="if(event.key==='Enter'){event.preventDefault();myTopicNew();}"><button class="btn" style="flex:none" onclick="myTopicNew()">Add</button></div></div>`;
  m.style.display='flex';
}
/* after a change to the topics: repaint the list behind the sheet, and the sheet if it is the one open */
function myTopicsRefresh(){
  if(view==='my'&&MY.mode!=='study')renderMy();
  const s=document.getElementById('shSheet'); if(s&&s.style.display==='flex'&&s.querySelector('.my-tlist'))myTopicsSheet();
}
function myTopicRename(id,v){
  const d=myDeck(), t=myTopic(id); if(!t)return;
  v=String(v||'').replace(/\s+/g,' ').trim().slice(0,30);
  const clash=v&&d.tp.find(x=>x.id!==id&&x.n.toLowerCase()===v.toLowerCase());
  if(clash)toast('There is already a topic called “'+esc(clash.n)+'”');
  else if(v&&v!==t.n){t.n=v;save();}
  myTopicsRefresh();
}
function myTopicNew(){
  const el=document.getElementById('myNewT'), v=el?el.value:'', n=myDeck().tp.length, id=myTopicAdd(v);
  if(!id){if(el)el.focus();return;}
  if(myDeck().tp.length===n)toast('“'+esc(myTopic(id).n)+'” is already a topic'); else save();
  myTopicsRefresh();
  const again=document.getElementById('myNewT'), list=document.querySelector('#shSheet .my-tlist');
  if(list)list.scrollTop=list.scrollHeight; if(again)again.focus();
}
function myTopicDelete(id){
  const d=myDeck(), at=d.tp.findIndex(t=>t.id===id); if(at<0)return;
  const t=d.tp[at], had=[];
  d.tp.splice(at,1); myGone(id,1);
  for(const k in d.w){const w=d.w[k]; if(w.g&&w.g.includes(id)){had.push(k);myTag(w,w.g.filter(x=>x!==id));}}
  if(MY.tp===id)MY.tp=null;
  save(); myTopicsRefresh();
  toast('Deleted “'+esc(t.n)+'”'+(had.length?' · its '+(had.length===1?'word stays':had.length+' words stay')+' in My words':''),{action:'Undo',ms:7000,onAction:()=>{
    const dd=myDeck(); if(!dd.tp.some(x=>x.id===id))dd.tp.splice(Math.min(at,dd.tp.length),0,t); myGone(id,0);
    had.forEach(k=>{const w=dd.w[k]; if(w)myTag(w,(w.g||[]).concat(id));});
    save(); myTopicsRefresh();}});
}

/* ---- study ---- */
function myNext(){
  const q=myQueue(MY.scope);
  MY.cur=q.learn[0]||q.rev[0]||q.fresh[0]||q.ahead[0]||null; MY.shown=false;
}
function myStart(f){MY.mode='study';MY.done=0;MY.scope=f||null;myNext();renderMy();}
function myStop(){MY.mode='list';MY.cur=null;renderMy();if(view==='home')renderHome();}
function myReveal(){
  if(!MY.cur||MY.shown)return; MY.shown=true; myStudyRender();
  const w=myWord(MY.cur); if(w&&S.settings.autoplayAudio!==false&&MY.cur.endsWith(':rec'))playAudio(w.t,w.p||undefined);
}
function myGrade(g){
  if(!MY.cur||!MY.shown)return; try{haptic(g===1?'bad':'ok');}catch(e){}
  {const id=MY.cur.split(':')[0];sdAnswer(/:prod$/.test(MY.cur)?'w':/:lis$/.test(MY.cur)?'l':'r',id,g,{gap:knSince(knOf(myDeck().c[MY.cur]),tmToday())});}
  myRate(MY.cur,g); MY.done++; myNext(); myStudyRender(); 
}
function myStudyRender(){
  const host=document.getElementById('vMy'); if(!host)return;
  const q=myQueue(MY.scope), name=myScopeName(MY.scope);
  const top=`<div class="my-top"><span class="link" onclick="myStop()">← My words</span><span>${name?esc(name)+' · ':''}${MY.done} done</span></div>`;
  if(!MY.cur||!myWord(MY.cur)){
    /* a topic that is finished is not a dead end: the rest of the deck is one button away */
    const rest=name?(r=>r.learn.length+r.rev.length+r.fresh.length)(myQueue()):0;
    host.innerHTML=top+`<div class="stage"><div class="done"><div class="zhd zh">做完了</div><div style="font-weight:600;font-size:var(--fs3)">${name?esc(name)+' is':'My words are'} done for now</div>
      <div class="small muted" style="margin-top:4px">${MY.done} card${MY.done===1?'':'s'} this session</div></div></div>
      <div class="row" style="gap:8px;margin-top:12px">${rest?`<button class="btn" style="flex:1" onclick="myStart()">Study the rest · ${rest}</button><button class="btn ghost" onclick="myStop()">My words</button>`
        :`<button class="btn" style="flex:1" onclick="myStop()">Back to My words</button><button class="btn ghost" onclick="go('home')">Today</button>`}</div>`;
    return;
  }
  const w=myWord(MY.cur), id=MY.cur.split(':')[0], prod=MY.cur.endsWith(':prod'), lis=MY.cur.endsWith(':lis'), c=myDeck().c[MY.cur];
  const len=[...w.t].length, size=len<=2?78:len<=4?60:len<=6?44:32;
  const zh=`<div class="bigzh" style="font-size:${size}px">${MY.shown?dcZh(w.t):esc(w.t)}</div>`;   /* the answer side's characters open the dictionary */
  const py=w.p?`<div class="pyline">${tonePinyin(esc(w.p))}</div>`:'';
  const mean=`<div class="meaning" style="font-family:inherit">${esc(w.m)||'<span class="muted">no meaning yet</span>'}</div>`;
  const front=prod?`${mean}${py}<div class="hint">write it on paper, then check</div>`
    :lis?`<div class="row" style="justify-content:center;margin:16px 0 8px"><button class="spk big" title="hear it again" onclick="event.stopPropagation();mySay('${id}')">${SPK_SVG}</button></div><div class="hint">listen · recall the word and its meaning</div>`
    :`${zh}<div class="hint">say it and recall the meaning</div>`;
  const back=prod?`${zh}${py}${mean}`:`${zh}${py}${mean}`;
  const tag=`<div class="mtag ${prod?'prod':'rec'}" style="margin-bottom:4px">${prod?'Write':lis?'Listen':'Recognise'} · ${w.core!==undefined?'Core 1000':'My words'}${!c||c.st===undefined?' · new':''}</div>`;
  if(lis&&!MY.shown&&MY.said!==MY.cur){MY.said=MY.cur;playAudio(w.t,w.p||undefined);}   /* a listening card says its word once, as it is shown */
  host.innerHTML=top+`<div class="stage" ${MY.shown?'':'onclick="myReveal()" style="cursor:pointer"'}>${tag}${MY.shown?back+myTopicPills(w):front}
      ${MY.shown?`<div class="row" style="justify-content:center;gap:8px">${mySpk(id)}<button class="btn sm ghost" onclick="event.stopPropagation();myStrokes('${id}')">Strokes</button><button class="btn sm ghost" onclick="event.stopPropagation();MY.mode='list';myOpenAdd('${id}')">Edit</button></div><div id="myStrokeHost" class="strokerow"></div>`:''}</div>
    ${MY.shown?`<div class="grades">${[[1,'Again'],[2,'Hard'],[3,'Good'],[4,'Easy']].map(([g,l])=>`<button class="g${g}"${g<4?` data-sw="${'lur'[g-1]}"`:''} onclick="myGrade(${g})">${l}<span class="iv">${previewIv(c,'x:rec',g)}</span></button>`).join('')}</div>`
      :`<button class="btn big" style="margin-top:12px" onclick="myReveal()">Show answer</button>`}
    <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>space</kbd> show · <kbd>1</kbd>–<kbd>4</kbd> grade · <kbd>esc</kbd> stop</div>`;
}
function myStrokes(id){const w=myDeck().w[id], o=w||myItem(id);if(!o)return;try{renderStrokes('myStrokeHost',w?w.t:lvPlain(o.t),{});}catch(e){}}   /* id: a word of My words, or any key myItem knows */
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
