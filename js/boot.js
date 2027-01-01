/* Start-up. Every other file only defines; this one runs, once, when the page has loaded them all:

     bootLoad     whether this is a device with no deck yet, and where sync stood (the deck itself is read in js/core.js)
     bootMigrate  one-time changes to decks made by older versions, each behind its flag in S.settings
     bootMount    the parts of the page that are built by script (sync pill, the later tabs, icons)
     bootListen   keyboard, touch and page-lifecycle listeners
     bootStart    theme, the first paint, and what runs in the background (sync, the service worker, audio)

   The order inside each step is the order the versions added these lines in; where a line depends on another
   that is why. A new one-time migration goes at the end of bootMigrate with a new flag (CLAUDE.md, rule 3). */

function bootLoad(){
  /* the deck itself was read when js/core.js defined S (deckLoad): S is never an empty deck while a saved one exists */
  /* no deck of either kind: a device nobody has studied on */
  try{if(store.getItem(KEY)===null&&store.getItem('shida_b1_fsrs_v1')===null)bootFresh();}catch(e){}
  /* where sync stood when the app was last open */
  (function(){
    try{const m=JSON.parse(store.getItem(FB_META_KEY)||'{}');SYNC.at=m.at||0;SYNC.dirty=!!m.dirty;SYNC.remoteDev=m.remoteDev||'';SYNC.had=m.had;SYNC.rep=m.rep||0;SYNC.seen=m.seen||{};SYNC.mine=m.mine===undefined?!!m.dirty:!!m.mine;SYNC.clk=m.clk||m.at||0;SYNC.ahead=m.ahead||{};}catch(e){}
    SYNC.code=(store.getItem(FB_ROOM_KEY)||'').trim();
  })();
}

/* A device with no deck. Until v62 it ran every migration below, which handed a new learner the first learner's
   history: Book 2 Lesson 11, his exam, his name. Now it starts clean at Book 1 Lesson 1 with every migration marked
   as done, and bootStart opens the welcome sheet. `born` marks a deck made this way; it travels with the deck, so
   what is personal to the first learner (his name as the default, the links to his notes) is tied to decks without it. */
const BOOT_FLAGS=['_a2','_a3','_a4','_v11','_v18','_v22','_v25','_v26','_v28','_v30','_v31','_v38','_v69','_v70','_v71','_oldSpread'];
function bootFresh(){
  const s=S.settings;
  BOOT_FLAGS.forEach(f=>{s[f]=1;});
  Object.assign(s,{audioSpeed:0.9,haptics:true,theme:'auto',gramCards:true,newGramPerDay:4,oldCap:15,crashIntake:5,curLesson:1,born:Date.now(),welcome:1});
}

function bootMigrate(){
  // one-time audio tune-up migrations
  if(!S.settings._a2){S.settings._a2=1;}
  if(!S.settings._a3){S.settings._a3=1;S.settings.audioSpeed=0.9;S.pick=S.pick||[];}
  S.pick=S.pick||[];
  // _a4: cards marked ✓ or ★ must never join the paper-practice list, and ★ rests ~3 months
  if(!S.settings._a4){
    S.settings._a4=1;
    try{for(const k in S.cards){const c=S.cards[k];
      if(c&&c.known){c.days=99;
        if(c.mastAt&&c.st==='rev'&&c.S<90){c.S=90;c.due=Math.max(c.due||0,(c.last||Date.now())+90*86400000);}
      }}}catch(e){dvErr('migrating',e);}
  }
  // the day a card came to rest for 45 days or more, for cards from before it was kept
  try{for(const k in S.cards){const c=S.cards[k];if(c&&c.st==='rev'&&c.S>=MASTER_S&&!c.mastAt)c.mastAt=c.last||Date.now();}}catch(e){}
  S.hard = S.hard || [];
  if(!S.settings.curLesson) S.settings.curLesson = 22; /* B2 L7 */
  if(!S.settings._v11){ S.settings._v11=1; saveLocal(); }
  S.pick = S.pick || [];
  if(!S.conf){ try{ S.conf=confSnapshot(); saveLocal(); }catch(e){dvErr('migrating',e);} }   /* a deck from before confidence levels: stored here, not pushed */
  if(!S.settings._v18){S.settings._v18=1; if(S.settings.haptics===undefined)S.settings.haptics=true; if(!S.settings.theme)S.settings.theme='auto'; try{save();}catch(e){}}
  /* v25: class frontier moved to B2 L8 on 9/21; L8 grammar now the eight textbook points */
  if(!S.settings._v25){S.settings._v25=1;if((S.settings.curLesson||0)<23)S.settings.curLesson=23;try{trackGram(23);}catch(e){dvErr('migrating',e);}try{save();}catch(e){}}
  /* migration: the current lesson and the one before it get cloze cards on first run */
  if(!S.settings._v22){S.settings._v22=1;if(S.settings.gramCards===undefined)S.settings.gramCards=true;if(!S.settings.newGramPerDay)S.settings.newGramPerDay=4;
    try{const cl=S.settings.curLesson||22;trackGram(cl);if(cl>1)trackGram(cl-1);}catch(e){dvErr('migrating',e);} try{save();}catch(e){}};
  if(!S.settings._v26){S.settings._v26=1;}   /* it set the write-card scope, which v70 removed */
  if(!S.settings._v28){S.settings._v28=1;if((S.settings.curLesson||0)<26)S.settings.curLesson=26;try{trackGram(26);}catch(e){dvErr('migrating',e);}try{save();}catch(e){}}
  if(!S.settings._v30){S.settings._v30=1;}   /* _v30 and _v31 set the old queue's limits, which v70 removed */
  if(!S.settings._v31){S.settings._v31=1;}
  normalizeState();
  /* v69, the term system: the schedule is seeded and every started write card of a term word is given its rung on
     the ladder (tmMigrate, js/term.js). Before anything is changed the whole deck is copied, as it stands, on this
     device, and the Brain's time-lapse takes its picture. No card of another book is touched. Stored
     here and not pushed: this is not work the learner did (a deck taken from an older device is read the same way
     without the flag, by tmDerive). */
  if(!S.settings._v69){
    try{cpPre('zika_pre_v69');}catch(e){dvErr('migrating',e);}   /* the first copy is the one that is kept (js/copies.js) */
    try{takeSnapshot(true);}catch(e){dvErr('migrating',e);}
    S.settings._v69=1;
    try{tmMigrate();}catch(e){console.error(e);dvErr('migrating',e);}
    saveLocal();
  }
  /* v70, everything counts once: the settings that no longer do anything are taken out of the deck (the old queue's
     limits and lanes, the write-card scope, the exam day, the separated siblings and their record, the dictation
     drill's order), and the two that replace them are set: the older books' daily cap and the crash course's intake
     onto the ladder. No card is touched. */
  if(!S.settings._v70){
    S.settings._v70=1;
    ['prodScope','examDay','newPerDay','newUnlimited','newCatchPerDay','maxRev','revUnlimited','burySib','dictHint','earlyDrill'].forEach(k=>{delete S.settings[k];});
    delete S.sib; delete S.cintro;
    if(S.settings.oldCap==null)S.settings.oldCap=15;
    if(S.settings.crashIntake==null)S.settings.crashIntake=5;
    saveLocal();
  }
  /* v71, once per deck: the TOCFL dates of May 2027 go into the term schedule (each can be changed or emptied in
     Settings → Term schedule), and the Core 1000's daily number is set. No card and no word is touched. */
  if(!S.settings._v71){
    S.settings._v71=1;
    const T=tmGet(); for(const k in LV_TOCFL)if(T[k]===undefined)T[k]=LV_TOCFL[k];
    if(S.settings.coreIntake==null)S.settings.coreIntake=5;
    saveLocal();
  }
  /* v74, once per deck: the class words' daily number is set. The class words themselves are read from
     data/classwords.js and enter My words one by one, only when learned: nothing in My words and no card is touched. */
  if(!S.settings._v74){
    S.settings._v74=1;
    if(S.settings.classIntake==null)S.settings.classIntake=5;
    saveLocal();
  }
  /* v84, once per deck: Kate is the voice (js/audio.js). It is the only thing changed; the other voices stay in Settings. */
  if(!S.settings._v84){
    S.settings._v84=1; S.settings.voicePack='k';
    saveLocal();
  }
  /* v76: Thorne's winter term gets its review sweep over 春假 (Lessons 1–10), as a new deck's winter term already has;
     and since Lessons 9 to 12 came in it ends on 12 February, not on the 14th. Not behind a flag but on what the deck
     holds, so that a deck taken from a device still on an older release gets it too: a sweep whose days he set
     himself, an emptied list, and a term that is not his teacher's are left alone. No card is touched. */
  try{if(tmSeedSweeps())saveLocal();}catch(e){dvErr('migrating',e);}
  /* v88: the older books' wall, spread once per deck, from the day this first runs (tmWallDue, js/term.js):
     overdue cards and the February and March heaps get due days with no day over the older books' number, none in a
     review sweep or the fortnight before a final. Only `due` changes, and only on the older books' read and grammar
     cards. The deck as it was is kept first (cpPre, js/copies.js). Stored here only: a save would mark this device as
     holding unsent work before it has heard the room, and a device that was behind would put its older settings and
     term dates over the others'. It goes with this device's next change; any other device spreads its own. */
  try{if(tmWallDue())saveLocal();}catch(e){console.error(e);dvErr('migrating',e);}
  try{if(tmFollow())saveLocal();}catch(e){dvErr('migrating',e);}   /* the live lesson follows the schedule */
  try{if(lvCoreFresh())saveLocal();}catch(e){dvErr('migrating',e);}   /* an unedited Core 1000 word takes a corrected meaning (js/levels.js) */
  /* ---------- who and where: name, book and lesson ---------- */
  /* Decks that existed before names were a setting belong to Thorne. Runs on every start (not behind a flag),
     so a deck adopted from a device that has not updated yet is named too. */
  if(S.settings.userName===undefined&&!S.settings.born&&Object.keys(S.cards||{}).length){S.settings.userName='Thorne';}
}

function bootMount(){
  shKbhInit();   /* the key line: hidden once a key has been used on this device (js/shell.js) */
  shHelpInit();  /* which explanations this device has already shown (js/shell.js) */
  (function mountSyncUI(){
    const mast=document.querySelector('.mast');
    if(mast&&!document.getElementById('syncPill')){
      const b=document.createElement('button'); b.id='syncPill'; b.className='syncpill'; b.dataset.state='off'; b.type='button';
      b.innerHTML='<i class="sdot"></i><span class="stxt"></span>'; b.title='Cloud sync';
      b.onclick=()=>setOpen('syncCard');
      mast.appendChild(b);
    }
    if(!document.getElementById('toastHost')){const t=document.createElement('div');t.id='toastHost';document.body.appendChild(t);}
    if(!document.getElementById('syncModal')){const m=document.createElement('div');m.id='syncModal';m.className='modal';document.body.appendChild(m);shGuard(m,null);}
    syncUI(SYNC.code?'connecting':'setup');
  })();
  /* tab + container */
  (function(){
    const tabs=document.querySelector('.tabs'); if(tabs&&!document.getElementById('tabCatch')){
      const b=document.createElement('button'); b.id='tabCatch'; b.innerHTML='Catch-up'; b.onclick=()=>go('catch');
      const drill=document.getElementById('tabDrill'); drill.insertAdjacentElement('afterend',b);
    }
    if(!document.getElementById('vCatch')){const d=document.createElement('div');d.id='vCatch';d.style.display='none';document.getElementById('vDrill').insertAdjacentElement('afterend',d);}
  })();
  /* version stamp */
  (function(){const el=document.getElementById('appVer');if(el)el.textContent='v'+APP_VERSION;})();
  (function(){
    const bar=document.querySelector('.tabs'); if(!bar||document.getElementById('tabMore'))return;
    ['tabGram','tabBrain','tabLib','tabSet'].forEach(id=>{const b=document.getElementById(id);if(b)b.classList.add('t2');});   /* the phone's bar: Today · Review · Drill · Catch-up · More */
    const m=document.createElement('button'); m.id='tabMore'; m.type='button'; m.textContent='More'; m.setAttribute('aria-label','more tabs');
    m.onclick=()=>bar.classList.toggle('more'); bar.appendChild(m);
    document.addEventListener('click',e=>{if(bar.classList.contains('more')&&!bar.contains(e.target))bar.classList.remove('more');});
  })();
  (function(){
    const rb=document.getElementById('refreshBtn'); if(rb)rb.innerHTML=SVG(ICON.refresh);
    const sb=document.getElementById('setBtn'); if(sb)sb.innerHTML=SVG(ICON.set);
    /* My words: its own tab (behind More on phones) and its own view */
    const tabs=document.querySelector('.tabs');
    if(tabs&&!document.getElementById('tabMy')){
      const b=document.createElement('button'); b.id='tabMy'; b.type='button'; b.className='t2';
      b.innerHTML='My words'; b.onclick=()=>shTab('my');
      (document.getElementById('tabLib')||tabs.lastElementChild).insertAdjacentElement('afterend',b);
      const v=document.createElement('div'); v.id='vMy'; v.style.display='none';
      document.getElementById('vSet').insertAdjacentElement('afterend',v);
    }
    shTabIcons();
  })();
  /* a11y micro-pass: icon-only buttons announce their title; Han text is tagged zh-Hant for screen readers and font selection */
  (function(){const mo=new MutationObserver(()=>{shQuiet();document.querySelectorAll('button[title]:not([aria-label]),a[title]:not([aria-label])').forEach(b=>{if(!b.textContent.trim()||/^[☾☀▶↻‹›←→✓✗★!＋−]+$/.test(b.textContent.trim()))b.setAttribute('aria-label',b.title);});document.querySelectorAll('.zh:not([lang])').forEach(el=>el.setAttribute('lang','zh-Hant'));});mo.observe(document.body,{childList:true,subtree:true});})();
}

/* a round, a story or a rehearsal is on screen and not at its end: a letter key does not leave it for another tab, and on
   a phone it has the screen to itself (shQuiet) */
function bootBusy(){
  if(view==='gram')return !!(gq&&gq.i<gq.qs.length);
  if(view==='lib')return !!tri&&tri.i<tri.list.length;
  if(view==='my')return MY.mode==='study'&&!!MY.cur;
  if(view!=='drill')return false;
  if(dq)return dq.i<dq.qs.length;
  switch(drillMode){
    case 'mtest':{const T=mtGet();return T.i<T.order.length;}
    case 'wp':return !!(WP.qs&&WP.i<WP.qs.length);
    case 'sn':return !!(SN.R&&SN.R.k<SN.R.qs.length);
    case 'listen':return LS.mode==='item';
    case 'tocfl':return !!(T.run&&!T.run.end);
    case 'usage':return UQ.scr==='quiz'&&!!UQ.q&&UQ.i<UQ.q.length;
    case 'story':return RD.i>=0;
    case 'reh':return RH.phase==='play'||RH.phase==='ask';
    case 'slip':return !!SL.step&&SL.step!=='end';
    case 'tcoach':return tcRound();
  }
  return false;
}

function bootListen(){
  /* The dictionary sheet lies over whatever was open, so while it is up no key reaches the screen under it (a 3 would grade the
     card behind it). This listener is the first on the page, so it is asked before every other; Esc closes the sheet. */
  document.addEventListener('keydown',e=>{
    /* Esc closes the phone's More row first, whatever round is under it */
    const more=e.key==='Escape'&&document.querySelector('.tabs.more'); if(more){e.stopImmediatePropagation();e.preventDefault();more.classList.remove('more');return;}
    if(!dcIsOpen()){
      /* a sheet or the key list over a card: the same rule. What is typed into a field of the sheet, or pressed on a part of it that has
         keys of its own, is let through; the tone coach in its sheet is asked for its own keys */
      const up=['keyHelp','shSheet'].map(id=>document.getElementById(id)).find(m=>m&&m.style.display==='flex'); if(!up)return;
      if(up.contains(e.target)&&e.target.closest('input,textarea,select,[onkeydown],[contenteditable]'))return;
      e.stopImmediatePropagation(); const help=up.id==='keyHelp';
      if(e.key==='Escape'||(help&&e.key==='?')){e.preventDefault();if(help)up.style.display='none';else if(!shAsking()){shClose();if(view==='my')renderMy();}return;}
      if(TC.host&&!help)tcKey(e);
      if(!e.defaultPrevented)shRowKey(e); if(!e.defaultPrevented&&!help)shSheetKey(e);
      if(!e.defaultPrevented&&!up.contains(e.target)&&e.key!=='Tab'&&!e.metaKey&&!e.ctrlKey&&!e.altKey)e.preventDefault();
      return;
    }
    /* the one sheet opened from inside the dictionary (the guide, a label's sheet: shFront) lies in front of it: the keys are that sheet's, Esc closes it */
    const front=document.getElementById('shSheet');
    if(front&&front.style.display==='flex'&&(document.getElementById('dcSheet').compareDocumentPosition(front)&4)){
      e.stopImmediatePropagation();   /* still nothing behind the two sheets hears it: a 3 would grade the card no one can see */
      if(e.key==='Escape'){e.preventDefault();if(!shAsking()){shClose();if(view==='my')renderMy();}return;}
      if(front.contains(e.target))shRowKey(e);
      if(!e.defaultPrevented)shSheetKey(e);   /* the Try quiz's 1–4 and Enter */
      if(!e.defaultPrevented&&!front.contains(e.target)&&e.key!=='Tab'&&!e.metaKey&&!e.ctrlKey&&!e.altKey)e.preventDefault();
      return;
    }
    e.stopImmediatePropagation();
    if(e.key==='Escape'){e.preventDefault();dcClose();return;}
    const sheet=document.getElementById('dcSheet');
    if(sheet.contains(e.target))shRowKey(e);   /* Enter or space on a label or a row of the entry is a tap on it */
    else if(e.key!=='Tab'&&!e.metaKey&&!e.ctrlKey&&!e.altKey)e.preventDefault();   /* nor does Enter press a button left focused behind the sheet */
  },true);
  document.addEventListener('keydown',shRowKey,true);   /* Enter or space on a row is a tap on it (js/shell.js) */
  document.addEventListener('keydown',e=>{
    if(view!=='rev'||!cur||TC.host)return; if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
    const tg=e.target;if(tg&&/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))return;
    const sheet=document.getElementById('shSheet');if(sheet&&sheet.style.display==='flex')return;
    if(e.code==='Space'&&!revealed){e.preventDefault();reveal();}
    else if(revealed&&['1','2','3','4'].includes(e.key)){grade(parseInt(e.key));}
  });
  /* the day's sitting: space shows the answer, 1 missed, 2 shaky, 3 wrote it, u takes the last answer back */
  document.addEventListener('keydown',e=>{
    if(view!=='rev'||!TS.on||TC.host)return; if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
    const tg=e.target;if(tg&&/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))return;
    const sheet=document.getElementById('shSheet');if(sheet&&sheet.style.display==='flex')return;
    if(e.key==='u'){e.preventDefault();tmSitUndo();return;}
    if(!TS.cur)return;
    if(PD.fix){if((e.code==='Space'||e.key==='Enter')&&!(tg&&tg.closest&&tg.closest('button,[role=button]'))){e.preventDefault();pdFixGo();}return;}
    if(e.code==='Space'&&!TS.revealed){e.preventDefault();tmSitReveal();}
    else if(TS.kind==='look'&&(e.code==='Space'||e.key==='Enter')){if(!(tg&&tg.closest&&tg.closest('button,[role=button]'))){e.preventDefault();laSeen();}}
    else if(TS.revealed&&(e.code==='Space'||e.key==='Enter')&&pdHere()){if(!(tg&&tg.closest&&tg.closest('button,[role=button]'))){e.preventDefault();pdTake();}}
    else if(e.key==='m'&&!TS.revealed){e.preventDefault();tmSitPeek();}
    else if(TS.revealed&&['1','2','3'].includes(e.key)){e.preventDefault();tmSitKey(+e.key);}
  });
  /* the study clock (js/study.js): a touch or a key on a study screen is study */
  ['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,e=>sdTouch(0,!!(e.target.closest&&e.target.closest('#sdAsk'))),{capture:true,passive:true}));
  /* ---------- keyboard ---------- */
  document.addEventListener('keydown',e=>{
    if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
    if(tri&&view==='lib'){
      const map={'1':'hard','2':'learn','3':'know','4':'mast','5':'skip'};
      if(map[e.key]){e.preventDefault();triageAct(map[e.key]);}
      else if(e.code==='Space'){e.preventDefault();const w=byId[tri.list[tri.i]];if(w)speakWord(w.id);}
      return;
    }
    if(view==='drill'&&dq&&dq.i<dq.qs.length){
      const q=dq.qs[dq.i];
      if(dq.state==='ask'&&q.opts&&['1','2','3','4'].includes(e.key)){e.preventDefault();drillPick(+e.key-1);}
      else if(dq.state==='ask'&&q.mode==='dict'&&e.code==='Space'){e.preventDefault();dq.state='reveal';renderDrill();}
      else if(dq.state==='done'&&(e.code==='Space'||e.key==='Enter')){e.preventDefault();drillNext();}
    }
  });
  /* the grammar questions (js/gramquiz.js) */
  document.addEventListener('keydown',e=>{if(view==='gram'&&gq&&!(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)))gqKey(e);});
  /* a session is kept as it stands whenever the app goes out of sight (js/study.js) */
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')sdHold();});
  window.addEventListener('pagehide',sdHold);
  /* flush on the way out */
  /* an answer the browser would not store (DECK_UNSTORED) is tried once more on the way out: there may be room by now */
  ['pagehide','beforeunload'].forEach(ev=>window.addEventListener(ev,()=>{if(DECK_UNSTORED||cpHurry())deckStore();clearTimeout(bkTimer);bkWrite();}));
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){if(DECK_UNSTORED||cpHurry())deckStore();clearTimeout(bkTimer);bkWrite();}});
  /* first real click of the session re-arms the file permission if Chrome dropped it */
  document.addEventListener('click',function armOnce(){
    if(bkHandle&&bkNeedPerm&&S.settings.autoBackup)bkGrant();
  },{capture:true,once:true});
  window.addEventListener('online',()=>{SYNC.online=true;if(!SYNC.fb)fbLoad();else if(SYNC.dirty)fbSchedulePush();});
  window.addEventListener('offline',()=>{SYNC.online=false;if(SYNC.status!=='off')syncUI('offline');});
  ['pagehide','beforeunload'].forEach(ev=>window.addEventListener(ev,()=>{if(SYNC.dirty&&SYNC.fb&&SYNC.code&&SYNC.uid&&!SYNC.pushing){clearTimeout(SYNC.timer);fbPush();}}));
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&SYNC.dirty){clearTimeout(SYNC.timer);fbPush();}});
  try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if((S.settings.theme||'auto')==='auto'){applyTheme('auto');if(view==='brain')renderBrain();}});}catch(e){}
  /* drill answers: green/red flash on the chosen option */
  document.addEventListener('click',e=>{const b=e.target.closest('.opts button');if(!b||!animOn())return;setTimeout(()=>{if(b.classList.contains('right')){b.classList.add('pop');haptic('good');}else if(b.classList.contains('wrong')){b.classList.add('shake');haptic('again');}},0);},true);
  /* a 聽寫 question: space shows the character, m the meaning (which caps the grade), 1 2 3 grade it */
  document.addEventListener('keydown',e=>{
    if(view!=='drill'||!dq||dq.i>=dq.qs.length||e.metaKey||e.ctrlKey||e.altKey)return; const q=dq.qs[dq.i]; if(q.mode!=='dict')return;
    const tg=e.target;if(tg&&/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))return;
    if(e.code==='Space'&&dq.state==='ask'){e.preventDefault();e.stopImmediatePropagation();dq.state='reveal';renderDrill();}
    else if(e.key==='m'&&dq.state==='ask'&&!q.peek){e.preventDefault();e.stopImmediatePropagation();q.peek=1;renderDrill();}
    else if(dq.state==='reveal'&&['1','2','3'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();if(e.key==='2'&&!tmOnLadder(q.w.id))return;drillGrade(+e.key);}
  },true);
  document.addEventListener('keydown',rhKey,true);   /* 聽寫 rehearsal (js/rehearse.js) */
  document.addEventListener('keydown',slKey,true);   /* Your slips (js/slips.js) */
  document.addEventListener('keydown',snKey,true);   /* 句子 Sentences (js/sentences.js) */
  document.addEventListener('keydown',lsKey,true);   /* 聽力 Listening, TOCFL practice (js/listen.js) */
  document.addEventListener('visibilitychange',lsWake);   /* the voice stopped while the screen was locked */
  document.addEventListener('keydown',e=>{if(view!=='drill'||drillMode!=='mtest'||dq)return;const T=mtGet();if(!T.order[T.i])return;
    if(e.code==='Space'&&!MT.revealed){e.preventDefault();e.stopImmediatePropagation();MT.revealed=true;mtRender();}
    else if(MT.revealed&&MT_GRADES[+e.key-1]){e.preventDefault();e.stopImmediatePropagation();mtMark(MT_GRADES[+e.key-1].r);}
  },true);
  document.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return; const tg=e.target; if(tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable))return;
    if(e.key==='?'){e.preventDefault();toggleKeyHelp();return;}
    if(e.key==='Escape'){if(document.body.classList.contains('focus')){document.body.classList.remove('focus');return;}}
    if(e.key==='f'&&view==='rev'){e.preventDefault();document.body.classList.toggle('focus');return;}
    if(e.defaultPrevented)return;                  /* a screen took the key for itself (m, the meaning, in the sitting) */
    const v=KEYMAP[e.key]; if(v&&!e.shiftKey){e.preventDefault();go(v);}
  });
  /* 句型 Which pattern?: 1–4 choose, Enter or Space goes on, Escape goes back to the pairs. A held key does nothing. */
  document.addEventListener('keydown',e=>{
    if(view!=='drill'||drillMode!=='wp'||!WP.qs||WP.i>=WP.qs.length||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
    const tg=e.target;if(tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable))return;
    const sheet=document.getElementById('shSheet');if(sheet&&sheet.style.display==='flex')return;
    if(document.querySelector('.tabs.more'))return;      /* the phone's More row is open over the question */
    const n='1234'.indexOf(e.key);
    if(n>=0&&WP.state==='ask'&&WP.qs[WP.i].opts[n]){e.preventDefault();e.stopImmediatePropagation();wpPick(n);}
    else if((e.key==='Enter'||e.code==='Space')&&WP.state==='done'){e.preventDefault();e.stopImmediatePropagation();wpNext();}
    else if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();wpHome();}
  },true);
  document.addEventListener('keydown',tcKey,true);   /* the tone coach (js/tone.js); before the map below, which keeps the letters it uses */
  /* keyboard map: never while a drill is running, never a no-op restart of the same view */
  document.addEventListener('keydown',e=>{ if(e.defaultPrevented)return; if(KEYMAP[e.key]&&!e.metaKey&&!e.ctrlKey&&!e.altKey){const tg=e.target;if(tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable))return; if(KEYMAP[e.key]===view||bootBusy())e.stopImmediatePropagation();} },true);
  spInit();   /* swipes on a card whose grade buttons show, and the tap that turns a review card (js/shell.js) */
  pkInit();   /* press and hold a Chinese word for its quick entry (js/dict.js) */
  document.addEventListener('keydown',e=>{if(view!=='rev'||!cur||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;const tg=e.target;if(tg&&/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))return;if(e.key==='u'){e.preventDefault();doUndo();}});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){checkForUpdate();tmDayTurn();if(SYNC.deaf)fbListen();}});
  /* pull down to refresh inside the Home Screen app, which has no reload button of its own */
  (function(){
    if(!isStandalone())return;
    const tip=document.createElement('div'); tip.id='ptr'; document.body.appendChild(tip);
    let y0=null,pull=0;
    const rest=()=>{tip.style.opacity=0;tip.style.transform='translate(-50%,0)';};
    document.addEventListener('touchstart',e=>{pull=0;y0=(window.scrollY<=0&&e.touches.length===1&&!e.target.closest('.modal,.tabs,.pd'))?e.touches[0].clientY:null;},{passive:true});
    document.addEventListener('touchmove',e=>{if(y0===null)return;pull=e.touches[0].clientY-y0;if(pull<=0||window.scrollY>0){rest();return;}
      tip.textContent=pull>110?'↻ release to refresh':'↓ pull to refresh';tip.style.opacity=Math.min(1,pull/110);tip.style.transform='translate(-50%,'+Math.min(56,pull/2.2)+'px)';},{passive:true});
    document.addEventListener('touchend',()=>{if(y0!==null&&pull>110&&window.scrollY<=0){tip.textContent='Refreshing…';appRefresh();}else rest();y0=null;},{passive:true});
  })();
  document.addEventListener('keydown',e=>{
    if(view!=='my'||MY.mode!=='study'||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
    const tg=e.target; if(tg&&/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))return;
    const sheet=document.getElementById('shSheet'); if(sheet&&sheet.style.display==='flex')return;
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();myStop();return;}
    if(!MY.cur)return;
    if(e.code==='Space'||e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();if(MY.shown)myGrade(3);else myReveal();return;}
    if(MY.shown&&/^[1-4]$/.test(e.key)){e.preventDefault();e.stopImmediatePropagation();myGrade(+e.key);}
  },true);
  pdListen();   /* the writing pad (js/pad.js) */
  window.addEventListener('resize',tlResize);   /* the time-lapse grid, drawn for its width (js/brain.js) */
  document.addEventListener('keydown',shSheetKey,true);   /* the quizzes in a sheet (js/shell.js) */
  window.addEventListener('keydown',shKbhSeen,true);      /* the key line, shown until a key is used (js/shell.js); on the window, so that no handler on the page can stop it first */
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){const s=document.getElementById('shSheet');if(s&&s.style.display==='flex'&&!shAsking()){shClose();if(view==='my')renderMy();}}});
  document.addEventListener('keydown',e=>{
    if(view!=='drill'||drillMode!=='usage'||UQ.scr!=='quiz'||!UQ.q||UQ.i>=UQ.q.length||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
    const tg=e.target; if(tg&&/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))return;
    const act=f=>{e.preventDefault();e.stopImmediatePropagation();f();};
    if(e.key==='Escape')return act(usHome);
    if(e.code==='Space'||e.key==='Enter')return act(()=>UQ.shown?usGrade(1):usShow());
    if(UQ.shown&&(e.key==='1'||e.key==='2'))return act(()=>usGrade(e.key==='2'?1:0));
  },true);
}

function bootStart(){
  try{myMark();}catch(e){}   /* js/my-words.js: the ids this browser has given out */
  if(window.speechSynthesis){loadVoices();try{speechSynthesis.onvoiceschanged=loadVoices;}catch(e){}}
  Object.keys(VOICE_PACKS).filter(v=>v!=='f'&&!VOICE_PACKS[v].unbuilt).forEach(v=>{
    fetch('assets/'+VOICE_PACKS[v].file+'-index.json').then(r=>{VOICE_OK[v]=r.ok;}).catch(()=>{VOICE_OK[v]=false;})
      .then(()=>{try{if(VOICE_OK[v]&&view==='set')renderSet();}catch(e){}});
  });
  window.addEventListener('online',voiceRetry);   /* js/audio.js */
  /* restore the handle on load */
  (async()=>{
    const h=await bkGet();
    if(h){ bkHandle=h;
      try{ const p=h.queryPermission?await h.queryPermission({mode:'readwrite'}):'granted';
           if(p==='granted'){bkWrite();} else {bkNeedPerm=true;} }catch(e){bkNeedPerm=true;}
    }
    cpStart();   /* the copies of the deck this browser keeps (js/copies.js) */
    bkReady=true; if(view==='home'&&bkStale())renderHome();   /* the reminder, if no backup is a week old (homeBackup) */
  })();
  takeSnapshot(true);
  swStart();
  /* periodic safety net: anything still dirty goes up every 30 s */
  setInterval(()=>{if(SYNC.dirty&&SYNC.fb&&SYNC.code&&!SYNC.pushing)fbSchedulePush();},30000);
  applyTheme(S.settings.theme||'auto');
  /* 口試 exam clock fades green → amber → red as the three minutes run out */
  setInterval(()=>{const el=document.getElementById('examClock');if(!el||!examP)return;const f=Math.max(0,Math.min(1,examP.left/180));
    const hue=Math.round(f*120); el.style.color=`hsl(${hue} 60% ${curTheme()==='dark'?'62%':'36%'})`; el.classList.toggle('urgent',examP.started&&examP.left<=15&&examP.left>0);},250);
  /* boot */
  fbLoad();
  /* ---- 1. #sync=<code> on load ---- */
  (function linkFromHash(){
    const m=(location.hash||'').match(/sync=([A-Za-z0-9-]+)/); if(!m)return;
    const c=normCode(decodeURIComponent(m[1]));
    try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}
    if(!c||c.length<6)return;
    if(SYNC.code===c){toast('Already linked to this code');return;}
    fbSetCode(c);
    setTimeout(()=>{
      toast('☁️ Linked — pulling your progress…',{ms:4500});
      if(isIOS()&&!isStandalone())setTimeout(showInstallHint,1800);
    },300);
  })();
  /* ---- 1. audio ---- */
  /* warm the pack early so the first card doesn't wait */
  setTimeout(()=>{try{loadPack();}catch(e){}},1500);
  setTimeout(ksStart,6000);   /* the current lesson's sentences, on the device before they are wanted offline (js/say.js) */
  /* the dictionary: on the device before it is wanted offline (js/dict.js) */
  setTimeout(dcWarm,9000);
  try{store.removeItem('zika_fb_config');}catch(e){}   /* a database of one's own could be pasted in until v101 */
  try{store.removeItem('zika_moe_v1');}catch(e){}   /* what the 萌典 button fetched, kept until v64; the dictionary entry replaced it */
  tmDayTurn();   /* notes which day the app started on */
  sdLoad();      /* a session the app was closed in goes on (js/study.js) */
  laLoad();      /* and so does a round of practice (js/again.js) */
  /* each tab opens where the term is: Drill on the lesson whose test is nearest, Grammar on the lesson class is on,
     the Brain, the Library and the pattern pairs on its book */
  try{drillLesson=tmNearestTest();}catch(e){drillLesson=S.settings.curLesson||drillLesson;}
  try{gramLesson=shLesson();brainScope=libBook=WP.book=bookOf(shLesson());}catch(e){}
  try{tabsSync();tabIntoView();if(view==='set')renderSet();}catch(e){}
  /* ---------- start ---------- */
  try{shLook();if(view==='home')renderHome();else if(view==='set')renderSet();}catch(e){console.error(e);}
}

/* The app does not start with a piece missing: every step below would run, the missing one would be skipped quietly,
   and what is left could still be driven from the keyboard and save a grade. Two ways of knowing:
   - index.html has already seen a file fail to arrive or fail to run, and is saying so over the page (window.zikaFailed);
   - every script reports when it has run to its last line (zikaWhole), each data file leaves its tables, the QR
     library its name and the stylesheet its last rule. A file cut off between two statements raises no error; it
     is caught here, by what it did not say. */
function bootLost(){
  const got=window.zikaGot||{};
  for(const s of document.scripts){const src=s.getAttribute('src')||''; if(/^js\//.test(src)&&!/^js\/boot\.js/.test(src)&&!got[src])return src.split('?')[0];}
  const data=[['data/course.js',typeof BOOKS!=='undefined'&&typeof LESSON_TITLES!=='undefined'&&typeof DLGMAP!=='undefined'],['data/words.js',typeof WORDS!=='undefined'],
    ['data/grammar.js',typeof GRAMMAR!=='undefined'],['data/components.js',typeof COMPONENTS!=='undefined'],['data/readings.js',typeof READINGS!=='undefined'],['data/pairs.js',typeof PAIRS!=='undefined'],['data/levels.js',typeof LEVELS!=='undefined'],['data/categories.js',typeof CATEGORIES!=='undefined']];
  for(const [f,whole] of data)if(!whole)return f;
  if(typeof qrcode==='undefined')return 'assets/qrcode.min.js';
  /* the stylesheet's last rule sets this; a stylesheet that arrived empty or cut short has not got that far. Where
     the browser will not say (no computed style), nothing is concluded. */
  try{const cs=getComputedStyle(document.documentElement); if(cs&&cs.getPropertyValue('--zika-css-whole').trim()!=='1')return 'css/app.css';}catch(e){}
  return '';
}
{const lost=bootLost(); if(lost&&!window.zikaFailed&&window.zikaFail)window.zikaFail('A file did not arrive whole ('+lost+'). Check the connection.');}
if(!window.zikaFailed){
  try{
    bootLoad();
    stBase(); DECK_READY=true;   /* from here the deck may be written: nothing a half-loaded page does can reach storage or the cloud (js/core.js, deckStore) */
    bootMigrate(); bootMount(); bootListen(); bootStart();
    /* a new learner is asked two things; a device being linked to an existing deck is not */
    if(S.settings.welcome&&!SYNC.code)shWelcome();
    window.zikaStarted=true;   /* index.html shows a message if this line is never reached */
  }catch(e){DECK_READY=false; throw e;}   /* start-up stopped part-way: the deck is closed again, and index.html says so when the page has loaded */
}
