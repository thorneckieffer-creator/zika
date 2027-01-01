/* The Library: search (the course's words, then the dictionary's: js/dict.js), its two views (the lessons of a book,
   the flat list of words under a filter), a lesson's sheet and a word's sheet, triage of a lesson of the older books,
   the confidence levels shared with Notion and their export, and which dialogue each word belongs to. How well a word is
   known is said by js/know.js: two squares on a row (R reading, W writing), two lines on a word's sheet. */

/* ---- LIBRARY ---- */
/* The page, top to bottom: the search; two views, Lessons (one row a lesson of the chosen book) and Words (the flat
   list, narrowed by the Filter sheet); under them the rows. A row is its text and one control (rule 3): a lesson's
   row opens the lesson's sheet (libLessonSheet, the one lesson sheet of the app: Today's bars and Catch-up's rows open
   it too), a word's row opens the word's sheet (libWordSheet), where everything a row's buttons did before v77 is.
   What the page remembers is kept while the app is open and no longer: its view, the Words view's filters (the state
   filter is libFilter, js/shell.js) and how many rows of the flat list are painted. */
var LIBV={view:'lessons',book:0,cat:'',pos:'',n:0};
var LIBS=null;            /* the sheet that is up ({k:'lesson',ln,by,ask} · {k:'word',wid,ask} · {k:'filter'}), to paint it again in place */
var LIBCAT={};            /* a kind of word's course words, as a set, by the kind's key */
const LIB_STATES=[['tracked','In deck'],['due','Due'],['untracked','Not started'],['hard','Hard list'],['fad','Fading'],['slip','Slipped'],['said','You said so'],['held','2 weeks or more'],['simp','Trad ≠ Simp']];
const LIB_HELP='<p><b>Lessons</b> lists the chosen book. A lesson’s ring is its characters, by reading or by writing, whichever Brain → Progress shows: the dark arc for those held for two weeks or more, the pale arc for those right at least once, plum for those you only marked. A character counts by the word that holds it best, so later lessons fill in before you reach them. Tap a lesson for its words and everything that can be done with it.</p>'
  +'<p><b>Words</b> is every word of the course in one list. <b>Filter</b> narrows it by book, state, kind of word and part of speech. The two squares beside a word are how long it has held, <b>R</b> reading and <b>W</b> writing: deeper is longer, fainter is fading, plum is a mark you made by hand. Tap a word for its sheet: both in words, the hard list, “I know this”, into or out of the deck, and its dictionary entry. Tap a character for that character’s entry, or press and hold a word for its quick entry.</p>'
  +'<p><b>Search</b> takes 字, pinyin with or without tones, or English. The course’s words come first (an exact 字, then pinyin, then meaning), then your class words and the dictionary.</p>';

function renderLib(){
  if(tri)return renderTriage();
  libEnsureChrome(); libSyncChrome(); renderLibResults();
}

/* ---------- a word's row, and its sheet ---------- */
/* the row: the word, its reading with where it stands beside it, its meaning, and the speaker as its one control. A
   tap opens the word's sheet, or (o.dict: a row inside a sheet) its dictionary entry; o.ln puts the lesson before the
   meaning; o.mark is said beside the two squares, and a word on the hard list says that it is. */
function libWordRow(w,o){
  o=o||{};
  return shRow({cls:'lib-w',on:o.dict?`dcOpenWord('${w.id}')`:`libWordSheet('${w.id}')`,
    mark:`<span class="zh" lang="zh-Hant">${dcZh(w.t)}</span>`,
    t:`<span class="lib-p">${tonePinyin(esc(w.p))}</span>${isHard(w.id)?`<span class="tag c1" title="${CONF[1].d}">${CONF[1].t}</span>`:''}${knTwo(w.id)}${o.mark||''}`,
    d:(o.ln?`<span class="lib-ln">${esc(lnLabel(w.l))}</span>`:'')+esc(w.m),
    ctl:spkBtn(w.id),r:''});
}
/* when a word comes next: the day it is written (a word on the ladder), or the day its card is due */
function libWordNext(id){
  const cs=MODES.map(m=>S.cards[cardId(id,m)]).filter(Boolean);
  if(!cs.length&&!tmHas(id))return 'not in the deck';
  if(tmOnLadder(id))return tmNextLine(id);
  const started=cs.filter(c=>c.st!==undefined);
  if(!started.length)return 'in the deck';
  const due=Math.min(...started.map(c=>c.due));
  return due<=Date.now()?'due now':'back '+fmtDay(due);
}
function libWordSheet(wid){
  if(!byId[wid])return;
  LIBS={k:'word',wid,ask:''};
  const m=shHost(); m.innerHTML=`<div class="modal-card lib-ws" data-peek>${libWordHtml()}</div>`; m.style.display='flex';
}
function libWordHtml(){
  const w=byId[LIBS.wid], id=w.id, st=wordStatus(id), mast=isKnown(id)&&MODES.some(m=>(S.cards[cardId(id,m)]||{}).mastAt);
  const b=(act,label,title,cls)=>`<button class="btn ghost${cls?' '+cls:''}" title="${title}" onclick="libWordAct('${act}')">${label}</button>`;
  const out=tmHas(id)&&tmSkips(w);   /* never asked (a name while names are off, EMBA): nothing to line up, mark or add; cards it was given can still go */
  const acts=LIBS.ask?`<div class="lib-ask"><div class="lib-aq">Remove this word’s cards and their progress?</div>
      <div class="sacts">${b('remove','Yes, remove them','its cards are deleted','warn')}${b('keep','No, keep them','nothing changes')}</div></div>`
    :out?`<div class="sacts"><button class="btn ghost" onclick="dcOpenWord('${id}')">Dictionary entry</button>${st?b('ask','Remove from the deck','its cards and their progress are deleted'):''}</div>`
    :`<div class="sacts"><button class="btn ghost" onclick="dcOpenWord('${id}')">Dictionary entry</button>
      ${b('hard',isHard(id)?'On the hard list · take it off':'Put on the hard list','the hard list is what the drills take first',isHard(id)?'on':'')}
      ${b('know','I know this ✓','skip learning it: it is asked in about three weeks. A mark proves nothing until then',isKnown(id)&&!mast?'on':'')}
      ${b('mast','I know this well ★','it is asked in about three months, with no paper reps. A mark proves nothing until then',mast?'on':'')}
      ${st?b('ask','Remove from the deck','its cards and their progress are deleted'):tmHas(id)?'':b('add','Add to the deck','make its cards')}</div>`;
  return `<div class="sheet-h"><b>Book ${bookOf(w.l)} · Lesson ${lnInBook(w.l)}${dlgTag(id)}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="lib-wh"><div class="lib-wz zh" lang="zh-Hant">${dcZh(w.t)}</div>
      <div class="lib-wi"><div class="row"><span class="pyline">${tonePinyin(esc(w.p))}</span>${spkBtn(id)}</div>
        <div class="row">${lvChipW(w)}${w.s?`<span class="tag simp">简 ${esc(w.s)}</span>`:''}</div></div></div>
    <div class="lib-wm">${esc(w.m)}</div>
    <div class="lib-kn">${st?knLines(id):''}</div><div class="lib-wn">${tmOnLadder(id)?tmDots(id):''}<span>${esc(libWordNext(id))}</span></div>${acts}`;
}
/* one of the word's actions: each changes the deck as the row's small buttons did before v77 */
function libWordAct(act){
  const id=LIBS&&LIBS.k==='word'&&LIBS.wid; if(!id)return;
  if(act==='ask'||act==='keep'){LIBS.ask=act==='ask'?'remove':'';libSheetPaint();return;}
  else if(act==='hard')toggleHard(id);
  else if(act==='mast')markMastered(id);
  else if(act==='know')markKnown(id);
  else if(act==='add')trackWord(id);
  else if(act==='remove')untrackWord(id);
  LIBS.ask=''; libSheetPaint(); shRepaint();
}
/* the sheet that is up, painted again where it is (its card keeps its element, so it does not slide in again) */
function libSheetPaint(){
  const c=document.querySelector('#shSheet .modal-card'); if(!c||!LIBS)return;
  if(LIBS.k==='word'&&c.classList.contains('lib-ws'))c.innerHTML=libWordHtml();
  else if(LIBS.k==='filter'&&c.classList.contains('lib-fs')||LIBS.k==='lesson'&&c.classList.contains('lib-ls')){
    const part=LIBS.k==='filter'?'.lib-fg':'.lib-wsl', was=c.querySelector(part), y=was?was.scrollTop:0;   /* what scrolls inside the sheet stays where it was */
    c.innerHTML=LIBS.k==='filter'?libFilterHtml():libLessonHtml(); const l=c.querySelector(part); if(l)l.scrollTop=y;
  }
}

/* ---------- a lesson's sheet: the one lesson sheet of the app ---------- */
/* Top to bottom: the lesson and its name; for a lesson of the term its dates; one line of counts; its words, a term
   lesson's by rung, an older lesson's by how long their writing has held (by 'crash': by the crash course's piles, as
   Catch-up counts them),
   each a row that opens the word's dictionary entry; then what can be done with the lesson. `ln` is the lesson's
   internal number and is never shown. A lesson whose words are not in the app yet says so. */
function libLessonSheet(ln,by){
  LIBS={k:'lesson',ln,by:by||'',ask:''};
  if(view==='lib'&&!tri&&document.getElementById('libChrome')&&ln<=MAX_LN&&bookOf(ln)!==libBook){libBook=bookOf(ln);libSyncChrome();renderLibResults();}
  const m=shHost(); m.innerHTML=`<div class="modal-card lib-ls">${libLessonHtml()}</div>`; m.style.display='flex';
}
/* a term lesson's dates, from the schedule, each said the way a person would */
function libTermDates(ln){
  const L=(tmGet().lessons||{})[ln]||{}, today=tmToday();
  const parts=[['聽寫 1',L.d1],['聽寫 2',L.d2],['workbook',L.wb],['test',L.test]].filter(x=>tmIsDay(x[1]));
  return parts.length?parts.map(x=>`<span>${x[0]} <b>${esc(tmWhen(x[1],today))}</b></span>`).join(''):'<span>no dates yet</span>';
}
/* the next of them still to come, for the lesson's row */
function libNextDate(ln){
  const L=(tmGet().lessons||{})[ln]||{}, today=tmToday();
  const next=[['聽寫 1',L.d1],['聽寫 2',L.d2],['workbook',L.wb],['test',L.test]].filter(x=>tmIsDay(x[1])&&x[1]>=today).sort((a,b)=>a[1]<b[1]?-1:a[1]>b[1]?1:0)[0];
  return next?next[0]+' '+tmWhen(next[1],today):'';
}
/* the lesson's words in groups, in the order they are listed */
function libLessonGroups(ln,by){
  const ws=(LESSON_WORDS[ln]||[]).filter(w=>S.settings.includeNames||!isName(w)), g={}, put=(k,w)=>{(g[k]=g[k]||[]).push(w);};
  let order;
  if(by==='crash'){
    const T=mtGet(), inIt=w=>!isName(w)&&!/[+＋]|number|noun/i.test(w.t);   /* the words the crash course sorts (catchLessonCounts) */
    ws.forEach(w=>{const r=T.res[w.id];put(!inIt(w)?'out':!r?'todo':r==='m'?'m':r==='r'||r==='l'?'w':'x',w);});
    order=[['x','✗ Can’t read it yet','miss'],['w','~ Reads it, can’t write it','mid'],['m','★ Wrote it','far'],['todo','Not sorted','none'],['out','Not in the crash course','none']];
  }else if((tmGet().lessons||{})[ln]){
    /* as Today's bar counts them (tmBar, js/term.js); a word with nothing to write (EMBA) is in no set, and says so */
    ws.forEach(w=>{const t=tmWordSt(w.id);put(tmSkips(w)?'out':!t?'none':t.g===1?'miss':t.r<=3?'early':'far',w);});
    order=[['miss','Last write missed','miss'],['early','First three writes','early'],['far','Past the first three','far'],['none','Not started','none'],['out','Not asked in writing','none']];
  }else{
    /* by its writing, the weakest first; a word on the hard list stands first of all */
    ws.forEach(w=>{const k=knGet(w.id,'w');put(isHard(w.id)?'hard':!k?tracked(w.id)?'new':'out':k.h?'said':k.x?'slip':'k'+Math.max(1,knLv(k)),w);});
    order=[['hard','On the hard list','miss'],['slip','Slipped','miss']].concat(KN_LV.slice(1).map((t,i)=>['k'+(i+1),t,'k'+(i+1)]),[['said','You said so','kh'],['new','In the deck, not started','none'],['out','Not in the deck','none']]);
  }
  return order.filter(o=>g[o[0]]).map(o=>({t:o[1],k:o[2],ws:g[o[0]]}));
}
/* how many of a lesson's words the crash course has still to sort; 0 for a lesson it does not cover */
function libCrashTodo(ln){
  const T=S.mtest; if(!T||!T.cc||ln<T.lo||ln>T.hi||(tmGet().lessons||{})[ln])return 0;
  return catchLessonCounts(ln).todo;
}
function libLessonHtml(){
  const ln=LIBS.ln, by=LIBS.by, term=!!(tmGet().lessons||{})[ln], all=LESSON_WORDS[ln]||[], gs=libLessonGroups(ln,by), chars=libCharSay(brTally(lessonChars(ln),knChars(knWay())));
  let sum;
  if(!all.length)sum='Its words are not in the app yet.';
  else if(by==='crash'){const c=catchLessonCounts(ln);sum=`${c.n} words · ${c.todo?c.todo+' not sorted · ':''}★ ${c.m} · ~ ${c.w} · ✗ ${c.x}${c.lad?' · '+c.lad+' on the ladder':''}`;}
  else if(term)sum=`${all.length} words · ${all.filter(w=>tmWordSt(w.id)).length} started${chars}`;
  else sum=`${all.length} words · ${all.filter(w=>tracked(w.id)).length} in deck${chars}`;
  const mark=w=>term||by==='crash'?undefined:(wordStatus(w.id)||{}).k==='due'?'<span class="tag due">due</span>':undefined;
  return `<div class="sheet-h"><b>Book ${bookOf(ln)} · Lesson ${lnInBook(ln)}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    ${LESSON_TITLES[ln]?`<div class="lib-lt">${esc(LESSON_TITLES[ln])}</div>`:''}
    ${term?`<div class="lib-dates">${libTermDates(ln)}<button class="gearb" type="button" onclick="shClose();setOpen('termCard')" title="settings for the term schedule" aria-label="settings for the term schedule">${SVG(ICON.set)}</button></div>${txLesson(ln)}`:''}
    <div class="lib-sum">${sum}</div>
    ${gs.length?`<div class="lib-wsl" data-peek>${gs.map(g=>`<div class="lib-g"><i class="${g.k}"></i>${g.t}<b>${g.ws.length}</b></div>`+g.ws.map(w=>libWordRow(w,{dict:1,mark:mark(w)})).join('')).join('')}</div>`:''}
    ${libLessonActs(ln)}`;
}
/* what can be done with the lesson. A term lesson's words come in by the schedule, so it has the rehearsal, "try it
   first" and "know it all"; an older lesson has a 聽寫 round, its crash-course test, the triage choices, "study" and
   "remove". What cannot be taken back is asked about here, in the sheet. */
function libLessonActs(ln){
  const all=LESSON_WORDS[ln]||[], term=!!(tmGet().lessons||{})[ln], name='Book '+bookOf(ln)+' Lesson '+lnInBook(ln), nT=all.filter(w=>tracked(w.id)).length;
  const b=(js,label,title,cls)=>`<button class="btn ghost${cls?' '+cls:''}" onclick="${js}"${title?` title="${title}"`:''}>${label}</button>`;
  if(LIBS.ask){
    const q=LIBS.ask==='remove'?`Remove all ${name} cards and their progress?`
      :`Mark all of ${name} as already known? `+(term?'Each word skips its first three writes and is asked in three days.':'They skip learning and are checked again in about three weeks.');
    return `<div class="lib-ask"><div class="lib-aq">${q}</div><div class="sacts">${b(`libLessonDo('${LIBS.ask}')`,LIBS.ask==='remove'?'Yes, remove them':'Yes, I know them all','',LIBS.ask==='remove'?'warn':'')}${b("libLessonAsk('')",'No, leave it as it is')}</div></div>`;
  }
  const a=[], u=notionLesson(ln), notion=u?`<a class="btn ghost nl" href="${esc(u)}" target="_blank" rel="noopener">Notion ↗</a>`:'';
  const pair=(...x)=>{x=x.filter(Boolean);return x.length?`<div class="lib-pair">${x.join('')}</div>`:'';};   /* short ones side by side: more of the words show above them */
  const again=laWords(ln,0).length?b(`laSheet(${ln},libAgainSet(${ln}))`,'Learn again','a set of the lesson’s words run again, as often as you like'):'';
  if(all.length&&term){
    const fresh=all.filter(w=>!tmWordSt(w.id)&&!tmSkips(w)).length;
    a.push(pair(b(`shClose();rhLesson(${ln},0)`,'聽寫 rehearsal','hear the lesson’s words one by one, write them all, then mark them'),again));
    if(fresh)a.push(b(`shClose();libTryFirst(${ln})`,`Try it first · ${fresh} not started`,'write each word not started yet before you see it: written right, it skips its first three writes'));
    a.push(pair(b("libLessonAsk('know')",'Know it all','mark the whole lesson as already known'),notion));
  }else if(all.length){
    const todo=libCrashTodo(ln);
    a.push(pair(b(`shClose();drillScope='lesson';drillLesson=${ln};go('drill');startDrill('dict')`,'聽寫','a 聽寫 round of the lesson’s words'),again));
    if(todo)a.push(b(`shClose();mtResume();mtJump(${ln})`,`Crash-course test · ${todo} not sorted`,'sort the lesson’s words in the writing test'));
    a.push(pair(b(`libTriage(${ln},0)`,'Triage','step through this lesson word by word and sort it'),hasDlg(ln)&&b(`libTriage(${ln},1)`,'Triage 聽寫一','only the Dialogue I words: the 聽寫一 set'),hasDlg(ln)&&b(`libTriage(${ln},2)`,'Triage 聽寫二','only the Dialogue II words: the 聽寫二 set')));
    if(nT<all.length)a.push(pair(b("libLessonDo('study')",'Add to the deck','make the cards of every word of the lesson'),b("libLessonAsk('know')",'Know it all','mark the whole lesson as already known')));
    a.push(pair(nT&&b("libLessonAsk('remove')",'Remove','remove the lesson’s cards and their progress'),notion));
  }else a.push(notion);
  const h=a.filter(Boolean).join('');
  return h?`<div class="sacts">${h}</div>`:'';
}
/* which set of the lesson "Learn again" opens on: the one its next 聽寫 is on, else the whole lesson */
function libAgainSet(ln){const e=tmNextDated();return e&&e.l===ln&&/^d/.test(e.kind)?+e.kind[1]:0;}
function libLessonAsk(k){if(!LIBS||LIBS.k!=='lesson')return;LIBS.ask=k;libSheetPaint();}
function libLessonDo(k){
  if(!LIBS||LIBS.k!=='lesson')return; const ws=LESSON_WORDS[LIBS.ln]||[];
  if(k==='study')ws.forEach(w=>trackWord(w.id));
  else if(k==='know')ws.forEach(w=>markKnown(w.id));
  else if(k==='remove')ws.forEach(w=>untrackWord(w.id));
  LIBS.ask=''; libSheetPaint(); shRepaint();
}
function libTriage(ln,dlg){shClose();startTriage(ln,dlg);}
/* "try it first": each word of the lesson not started yet, written before it is shown. Written right it is a cold
   write (three days out); otherwise it is met today and written from memory in today's set (tmWrite). */
function libTryFirst(ln){
  const ids=(LESSON_WORDS[ln]||[]).filter(w=>!tmSkips(w)&&!tmWordSt(w.id)).map(w=>w.id);
  drillRun('dict',ids,'Try it first · Book '+bookOf(ln)+' Lesson '+lnInBook(ln),'lib');
}

/* ---------- TRIAGE (the older books) ---------- */
let tri=null;
function startTriage(ln,dlg){
  const list=WORDS.filter(w=>w.l===ln&&(S.settings.includeNames||!isName(w))
    &&(!dlg||dlgOf(w.id)===dlg)).map(w=>w.id);
  tri={ln,dlg:dlg||0,list,i:0,n:{hard:0,learn:0,know:0,mast:0,skip:0}};
  if(view==='lib')renderLib(); else go('lib');   /* a lesson's sheet starts it from Today and Catch-up too */
}
function endTriage(){tri=null;renderLib();}
function triageBack(){if(tri&&tri.i>0){tri.i--;renderLib();}}
function triageAct(a){
  if(!tri)return;
  const wid=tri.list[tri.i];
  /* 'learn' takes a word off the hard list, and a card that was only marked by hand starts over as a new one */
  if(wid&&a==='learn'){ if(isHard(wid))S.hard=S.hard.filter(x=>x!==wid); MODES.forEach(m=>{const cid=cardId(wid,m), k=knOf(S.cards[cid],m==='prod'&&knStar(wid));if(k&&k.h)S.cards[cid]={};}); }
  if(!wid)return;
  tri.acts=tri.acts||{}; if(tri.acts[wid])tri.n[tri.acts[wid]]--; tri.acts[wid]=['hard','learn','know','mast'].includes(a)?a:'skip';
  if(a==='hard'){trackWord(wid);addHard(wid);S.pick=S.pick||[];if(!S.pick.includes(wid))S.pick.push(wid);tri.n.hard++;}
  else if(a==='learn'){trackWord(wid);tri.n.learn++;}
  else if(a==='know'){markKnown(wid);tri.n.know++;}
  else if(a==='mast'){markMastered(wid);tri.n.mast++;}
  else tri.n.skip++;
  save();tri.i++;renderLib();
}
function renderTriage(){
  const el=document.getElementById('vLib');
  const total=tri.list.length;
  if(tri.i>=total){
    el.innerHTML=`<div class="card done">
      <div class="zhd zh">分類完成</div>
      <div style="font-weight:600;font-size:var(--fs3);margin-bottom:4px">${lnLabel(tri.ln)} triaged</div>
      <div class="muted small">${tri.n.hard} hard · ${tri.n.learn} learning · ${tri.n.know} known · ${tri.n.mast} known well · ${tri.n.skip} skipped</div>
      <div class="qfoot" style="margin-top:16px">
        <button class="btn ghost" onclick="endTriage()">Back to Library</button>
        ${tri.n.hard?`<button class="btn" onclick="const l=tri.ln;endTriage();drillScope='hard';drillLesson=l;go('drill')">Drill the hard ones →</button>`:''}
      </div></div>`;
    return;
  }
  const w=byId[tri.list[tri.i]];
  const st=wordStatus(w.id);
  el.innerHTML=`
  <div class="rev-top">
    <span class="mtag rec">Triage · ${esc(lnLabel(tri.ln))}</span>
    <span>${tri.i+1} / ${total}${tri.i?` · <span class="link" onclick="triageBack()">← back</span>`:''} · <span class="link" onclick="endTriage()">exit</span></span>
  </div>
  <div class="prog" style="margin-bottom:12px;border-radius:var(--rs)"><i style="width:${Math.round(tri.i/total*100)}%"></i></div>
  <div class="stage" style="min-height:300px">
    <div class="bigzh zh">${dcZh(w.t)}</div>
    <div class="row" style="justify-content:center;gap:8px"><span class="pyline">${tonePinyin(esc(w.p))}</span>${spkBtn(w.id)}</div>
    ${w.pos?`<div class="pos">${lvPosHtml(w.pos)}</div>`:''}
    <div class="meaning">${esc(w.m)}</div>
    ${w.s?`<div class="simpnote">简体 ${esc(w.s)}</div>`:''}
    ${compLines(w.t)}
    ${st?`<div class="small muted">already in deck · ${esc(st.t)}</div>`:''}
  </div>
  <div class="tri-acts">
    <button class="tbn hard" onclick="triageAct('hard')"><b>1</b> Hard — drill it</button>
    <button class="tbn" onclick="triageAct('learn')"><b>2</b> Learning</button>
    <button class="tbn ok" onclick="triageAct('know')"><b>3</b> Know ✓</button>
    <button class="tbn ok" onclick="triageAct('mast')"><b>4</b> Know it well ★</button>
    <button class="tbn skip" onclick="triageAct('skip')"><b>5</b> Skip</button>
  </div>
  <div class="small muted kbh" style="text-align:center;margin-top:8px">keys <kbd>1</kbd>–<kbd>5</kbd> · <kbd>space</kbd> hear it again</div>`;
  if(S.settings.autoplayAudio)setTimeout(()=>speakWord(w.id),120);
}

var DLGSPLIT={}, DLG={};
(function(){for(const k in DLGMAP){const s=DLGMAP[k];DLGSPLIT[k]=(s.match(/1/g)||[]).length;
  WORDS.filter(w=>w.l===+k).forEach((w,i)=>{const d=+s[i];if(d)DLG[w.id]=d;});}})();
/* defensive: the app's first render runs before this block executes, so these
   must never throw on undefined — otherwise the rest of the script dies. */
function dlgOf(wid){return (typeof DLG!=='undefined'&&DLG&&DLG[wid])||0;}
function hasDlg(ln){return !!(typeof DLGSPLIT!=='undefined'&&DLGSPLIT&&DLGSPLIT[ln]);}
function dlgWords(ln,d){if(!hasDlg(ln))return [];return WORDS.filter(w=>w.l===ln&&(S.settings.includeNames||!isName(w))&&dlgOf(w.id)===d);}
function dlgTag(wid){const d=dlgOf(wid);return d?`<span class="dtag d${d}">聽寫${d===1?'一':'二'}</span>`:'';}

var LIBIDX=null, libTimer=null, libComposing=false, libShowAll=false, libPaintTok=0;
var LIB_PAGE=18;          /* word rows a list opens with: the rest is behind "Show more" */
var LIB_SYNC=45;          /* rows painted synchronously */
var LIB_CHUNK=60;         /* rows appended per animation frame, and per "Show more" */
var LIB_DICT=20;          /* dictionary words shown under the course's own matches */

function libStrip(s){
  /* ā→a etc. so "lese"/"laji" both find 垃圾 and "nuli" finds 努力 */
  return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
}
/* Thorne learned mainland readings; he will type those. Taiwan reading stays
   primary everywhere in the UI — these are search aliases only. */
var READ_ALIAS={'垃圾':'laji','星期':'xingqi','法國':'faguo','網路':'wangluo','期':'qi',
  '和':'he','企業':'qiye','危險':'weixian'};
function buildLibIdx(){
  if(LIBIDX)return LIBIDX;
  LIBIDX=WORDS.map(w=>{
    const p=libStrip(w.p);
    const pn=p.replace(/[^a-z0-9]/g,'');
    const al=READ_ALIAS[w.t]||'';
    return {w, t:w.t, s:w.s||'', p, pn, alias:al, m:libStrip(w.m)};   /* s: as it is written in simplified, where that differs */
  });
  return LIBIDX;
}
function libWordStart(hay,q){
  let i=hay.indexOf(q);
  while(i>-1){ if(i===0||!/[a-z0-9]/.test(hay[i-1]))return true; i=hay.indexOf(q,i+1); }
  return false;
}
/* higher = better. 0 means no match. */
function libScore(e,q,qn){
  if(e.t===q)return 100;
  if(e.t.indexOf(q)===0)return 92;
  if(e.t.indexOf(q)>-1)return 84;
  let py=0, en=0;
  if(qn){
    if(e.pn===qn)py=76;
    else if(e.alias&&e.alias===qn)py=74;
    else if(e.pn.indexOf(qn)===0)py=68;
    else if(e.alias&&e.alias.indexOf(qn)===0)py=66;
    else if(e.p.indexOf(qn)>-1||e.pn.indexOf(qn)>-1)py=52;
  }
  /* an English word that is the whole gloss, or one of its senses, outranks a pinyin fragment:
     "he" should find 他 before every word whose pinyin merely contains "he" */
  if(e.m===q)en=72;
  else if(libSense(e.m,q))en=70;
  else if(e.m.indexOf(q)===0)en=40;
  else if(libWordStart(e.m,q))en=32;
  else if(e.m.indexOf(q)>-1)en=18;
  return Math.max(py,en);
}
/* true when q is one complete sense of a gloss: "to eat; to have a meal" → "eat" */
function libSense(m,q){
  return String(m).split(/[,;\/()]/).some(s=>s.trim().replace(/^(to|a|an|the) /,'')===q);
}
/* ---------- the filters of the Words view ---------- */
/* They count only where their chips show: in the Words view. A search from the Lessons view looks at every word. */
function libFiltered(){return LIBV.view==='words'&&(libFilter!=='all'||!!LIBV.book||!!LIBV.cat||!!LIBV.pos);}
function libCatHas(k,id){
  let s=LIBCAT[k]; if(!s){const c=lvCat(k); if(!c)return false; s=LIBCAT[k]=new Set(c.w||[]);}
  return s.has(id);
}
function libStateOk(w){
  const f=libFilter; if(f==='all')return true;
  if(f==='simp')return !!w.s;
  if(f==='hard')return isHard(w.id);
  if(['fad','slip','said','held'].includes(f)){   /* either way counts: reading or writing */
    const ks=['r','w'].map(x=>knGet(w.id,x)), d=tmToday(), now=ks.map(k=>knNow(k,d));
    return f==='fad'?now.some(s=>s==='fading'||s==='shaky'):f==='slip'?now.includes('slipped'):f==='said'?now.includes('said')&&!ks.some(k=>k&&!k.h):ks.some(k=>k&&!k.x&&knLv(k)>=KN_HELD);
  }
  const st=wordStatus(w.id);
  return f==='tracked'?!!st:f==='untracked'?!st:f==='due'?!!st&&st.k==='due':true;
}
function libPassesFilter(w){
  if(!S.settings.includeNames&&isName(w))return false;
  if(LIBV.view!=='words')return true;
  if(LIBV.book&&bookOf(w.l)!==LIBV.book)return false;
  if(LIBV.cat&&!libCatHas(LIBV.cat,w.id))return false;
  if(LIBV.pos&&!libCatHas(LIBV.pos,w.id))return false;
  return libStateOk(w);
}
function libMatches(q){
  const idx=buildLibIdx();
  const qq=libStrip(q).trim();
  const qn=qq.replace(/[^a-z0-9]/g,'');
  /* one Latin letter matches 80% of the dictionary as a substring, which is noise
     and slow. Demand a real match: 字, pinyin prefix, or start of a meaning word. */
  const floor=(qq.length===1&&/^[a-z0-9]$/.test(qq))?66:1;
  const hits=[];
  for(let k=0;k<idx.length;k++){
    const e=idx[k];
    const s=Math.max(libScore(e,qq,qn),e.s.includes(qq)?libScore({t:e.s,p:'',pn:'',m:''},qq,'')-3:0);   /* typed in simplified: just after what is written as he typed it */
    if(s<floor)continue;
    if(!libPassesFilter(e.w))continue;
    hits.push({w:e.w,s:s,k:k});
  }
  hits.sort((a,b)=>b.s-a.s || a.w.l-b.w.l || a.k-b.k);
  return hits;
}
/* the chosen filters, as the chips a tap takes away */
function libChips(){
  const out=[], st=LIB_STATES.find(x=>x[0]===libFilter);
  if(LIBV.book)out.push({t:'Book '+LIBV.book,off:"libFilterSet('book',0)"});
  if(st)out.push({t:st[1],off:"libFilterSet('st','all')"});
  [['cat',LIBV.cat],['pos',LIBV.pos]].forEach(([k,v])=>{const c=v&&lvCat(v);if(c)out.push({t:lvCatText(c),h:lvCatHtml(c),off:`libFilterSet('${k}','')`});});
  return out;
}
/* one choice in a group: choosing the one that is on takes it off */
function libFilterSet(k,v){
  if(k==='st')libFilter=libFilter===v?'all':v;
  else LIBV[k]=LIBV[k]===v?(k==='book'?0:''):v;
  LIBV.n=0; libShowAll=false; libSheetPaint(); libSyncChrome(); renderLibResults();
}
function libFilterClear(){libFilter='all';LIBV.book=0;LIBV.cat='';LIBV.pos='';LIBV.n=0;libShowAll=false;libSheetPaint();libSyncChrome();renderLibResults();}
function libFilterSheet(){
  LIBS={k:'filter'};
  const m=shHost(); m.innerHTML=`<div class="modal-card lib-fs">${libFilterHtml()}</div>`; m.style.display='flex';
}
function libFilterHtml(){
  const cs=lvCats(), n=WORDS.filter(libPassesFilter).length;
  const o=(on,js,t,ti)=>`<button class="${on?'on':''}" aria-pressed="${on?'true':'false'}" onclick="${js}"${ti?` title="${esc(ti)}"`:''}>${esc(t)}</button>`;
  const grp=(lab,h)=>h?`<div class="fgroup"><div class="lab">${lab}</div><div class="fopts">${h}</div></div>`:'';
  return `<div class="sheet-h"><b>Filter</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div><div class="lib-fg">
    ${grp('Book',o(!LIBV.book,"libFilterSet('book',0)",'All books')+BOOKS.map(b=>o(LIBV.book===b.n,`libFilterSet('book',${b.n})`,'Book '+b.n)).join(''))}
    ${grp('State',o(libFilter==='all',"libFilterSet('st','all')",'All')+LIB_STATES.map(s=>o(libFilter===s[0],`libFilterSet('st','${s[0]}')`,s[1])).join(''))}
    ${grp('Kind of word',cs.filter(c=>c.x!=='pos').map(c=>o(LIBV.cat===c.k,`libFilterSet('cat','${c.k}')`,c.n,c.d)).join(''))}
    ${(()=>{const h=lvPosPick(LIBV.pos,k=>{const c=lvCat('pos-'+k);return c?(c.w||[]).length:0;},k=>`libFilterSet('pos','pos-${k}')`,g=>`LIBV.posG='${g}';libSheetPaint()`,LIBV.posG);
      return h?`<div class="fgroup"><div class="lab">Part of speech · <button type="button" class="link" onclick="pgOpen()">what these are</button></div>${h}</div>`:'';})()}
    </div><button class="btn big" onclick="shClose()">Show ${n.toLocaleString('en')} word${n===1?'':'s'}</button>
    ${libFiltered()?`<div class="lib-clr"><span class="link" role="button" tabindex="0" onclick="libFilterClear()">Clear the filters</span></div>`:''}`;
}
/* a count of Settings' Confidence card answers a tap: the Words view on that level */


/* ---------- chrome: built once, never rebuilt while typing ---------- */
function libEnsureChrome(){
  const el=document.getElementById('vLib');
  if(document.getElementById('libChrome'))return;
  el.innerHTML=`<div id="libChrome">
    <div class="searchwrap">
      <input id="libQ" class="search" placeholder="Search 字 · pinyin · meaning" aria-label="search the course and the dictionary: 字, pinyin or meaning"
             autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(libSearch).replace(/"/g,'&quot;')}">
      <button id="libQx" class="searchx" title="clear" aria-label="clear the search" style="display:${libSearch?'':'none'}">✕</button>
    </div>
    <div class="seg wide" id="libViews"><button data-v="lessons" onclick="libSetView('lessons')">Lessons</button><button data-v="words" onclick="libSetView('words')">Words</button></div>
    <div id="libBar"></div></div><div id="libResults"></div>`;
  const inp=document.getElementById('libQ');
  inp.addEventListener('compositionstart',()=>{libComposing=true;});
  inp.addEventListener('compositionend',()=>{libComposing=false;libQueue(inp.value);});
  inp.addEventListener('input',()=>{ if(!libComposing) libQueue(inp.value); });
  inp.addEventListener('keydown',e=>{ if(e.key==='Escape'){inp.value='';libQueue('');} });
  document.getElementById('libQx').addEventListener('click',()=>{
    inp.value=''; libQueue(''); inp.focus();
  });
}
/* the views' buttons, and under them the one control of the view: the book of the Lessons view, the Filter of the
   Words view with the chosen filters beside it */
function libSyncChrome(){
  const c=document.getElementById('libChrome'); if(!c)return;
  c.querySelectorAll('#libViews button').forEach(b=>{const on=b.dataset.v===LIBV.view;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');});
  const a=shAbout('libPage','The Library',LIB_HELP);
  document.getElementById('libBar').innerHTML=`<div class="lib-bar">${LIBV.view==='words'
    ?`<button class="btn sm ghost" onclick="libFilterSheet()">Filter</button>${shChips(libChips())}`
    :`<div class="seg" role="group" aria-label="Book">${bookButtons(libBook,b=>'libSetBook('+b.n+')')}</div>`}<span class="lib-q">${a.q}</span></div>${a.note}`;
  const x=document.getElementById('libQx'); if(x)x.style.display=libSearch?'':'none';
  const inp=document.getElementById('libQ');
  if(inp&&inp.value!==libSearch&&document.activeElement!==inp)inp.value=libSearch;
}
function libSetView(v){LIBV.view=v;LIBV.n=0;libShowAll=false;libSyncChrome();renderLibResults();}
function libSetBook(n){libBook=n;libSyncChrome();renderLibResults();}
function libMore(){LIBV.n=(LIBV.n||LIB_PAGE)+LIB_CHUNK;renderLibResults();}
function libQueue(v){
  libSearch=v; libShowAll=false;
  const x=document.getElementById('libQx'); if(x)x.style.display=v?'':'none';
  clearTimeout(libTimer);
  libTimer=setTimeout(renderLibResults,90);
}

/* ---------- results ---------- */
/* what is under the chrome: a search's matches, or the view's rows */
function renderLibResults(){
  const box=document.getElementById('libResults'); if(!box)return;
  const keepScroll=window.scrollY;                 /* the rows are painted again after a sheet's action: don't jump */
  requestAnimationFrame(()=>{if(Math.abs(window.scrollY-keepScroll)>4)window.scrollTo(0,keepScroll);});
  const tok=++libPaintTok;                     /* cancels any in-flight chunked paint */
  const q=libSearch.trim();
  if(q)libSearchPaint(box,q,tok);
  else if(LIBV.view==='words')libWordsPaint(box,tok);
  else libLessonsPaint(box);
}
/* word rows into a list: the first ones now, the rest across frames so that a keystroke never blocks */
function libRowsPaint(rows,ws,cap,tok,o){
  const first=Math.min(cap,LIB_SYNC);
  rows.innerHTML=ws.slice(0,first).map(w=>libWordRow(w,o)).join('');
  if(cap<=first)return;
  let i=first;
  const step=()=>{
    if(tok!==libPaintTok)return;
    const end=Math.min(i+LIB_CHUNK,cap);
    rows.insertAdjacentHTML('beforeend',ws.slice(i,end).map(w=>libWordRow(w,o)).join(''));
    i=end;
    if(i<cap)requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function libSearchPaint(box,q,tok){
  const hits=libMatches(q), filt=libFiltered();
  if(!hits.length){
    box.innerHTML=`<div class="card lib-none">No course word matches <b>${esc(q)}</b>${filt?' among the filtered words':''}.${filt?` <span class="link" role="button" tabindex="0" onclick="libFilterClear()">Search all words instead</span>`:''}</div><div id="libDict"></div>`;
    libDictPaint(q,tok);
    return;
  }
  const cap=libShowAll?hits.length:Math.min(hits.length,LIB_PAGE);
  box.innerHTML=`<div class="lab lib-cnt">${hits.length} match${hits.length===1?'':'es'}${hits.length>cap?' · the '+cap+' closest':''}</div>
    <div class="rwl" id="libRows" data-peek></div>
    ${hits.length>cap?`<button class="btn ghost lib-more" onclick="libShowAll=true;renderLibResults()">Show all ${hits.length}</button>`:''}
    <div id="libDict"></div>`;
  libDictPaint(q,tok);
  libRowsPaint(document.getElementById('libRows'),hits.map(h=>h.w),cap,tok,{ln:1});
}
/* the Words view: every word of the course that passes the filters, in the course's order, a page at a time */
function libWordsPaint(box,tok){
  const ws=WORDS.filter(libPassesFilter), cap=Math.min(ws.length,LIBV.n||LIB_PAGE), kinds=[LIBV.cat,LIBV.pos].map(k=>k&&lvCat(k)).filter(Boolean);
  box.innerHTML=`<div class="lab lib-cnt">${ws.length.toLocaleString('en')} word${ws.length===1?'':'s'}</div>
    ${kinds.length?`<div class="rwl">${kinds.map(c=>shRow({on:`lvCatOpen('${c.k}')`,t:esc(lvCatText(c)),d:'the whole kind: its words outside the course too, its meter, a drill'})).join('')}</div>`:''}
    ${ws.length?'<div class="rwl" id="libRows" data-peek></div>':`<div class="card lib-none">No word of the course passes these filters. <span class="link" role="button" tabindex="0" onclick="libFilterClear()">Clear the filters</span></div>`}
    ${ws.length>cap?`<button class="btn ghost lib-more" onclick="libMore()">Show ${Math.min(LIB_CHUNK,ws.length-cap)} more of ${(ws.length-cap).toLocaleString('en')}</button>`:''}`;
  if(ws.length)libRowsPaint(document.getElementById('libRows'),ws,cap,tok,{ln:1});
}
/* the lessons of the chosen book; the last book's list goes on through the lessons the term schedule has and the app
   has no words for yet */
function libLessonList(){
  const [a,z]=bookRange(libBook), out=[]; for(let l=a;l<=z;l++)out.push(l);
  if(libBook===BOOKS[BOOKS.length-1].n)Object.keys(tmGet().lessons||{}).map(Number).filter(l=>l>z).sort((x,y)=>x-y).forEach(l=>out.push(l));
  return out;
}
/* a lesson's one line of counts: a term lesson's next date and how many words are started; an older lesson's words in the deck and characters known */
function libLessonLine(ln,m){
  const all=LESSON_WORDS[ln]||[], term=!!(tmGet().lessons||{})[ln], next=term?libNextDate(ln):'';
  if(!all.length)return esc((next?next+' · ':'')+'not in the app yet');
  if(term)return esc((next?next+' · ':'')+all.filter(w=>tmWordSt(w.id)).length+' of '+all.length+' started');
  return `${all.filter(w=>tracked(w.id)).length} of ${all.length} in deck${libCharSay(m)}`;
}
/* a lesson's characters in a few words, by the way Brain shows (knWay) */
function libCharSay(m){return m.n?` · ${m.right} of ${m.n} 字 ${knWay()==='r'?'read':'written'} right`:'';}
function libLessonsPaint(box){
  const map=knChars(knWay()), cur=S.settings.curLesson||0;
  box.innerHTML=`<div class="rwl" id="libLessons">${libLessonList().map(ln=>{
    const m=brTally(lessonChars(ln),map);
    return shRow({on:`libLessonSheet(${ln})`,cls:cur===ln?'cur':'',
      mark:`<span class="lib-ring" title="${brRingSay(m,knWay())}">${ring2(m,40,4)}<span>${m.n?Math.round(m.lfrac*100):'–'}</span></span>`,
      t:esc(lnLabel(ln))+(LESSON_TITLES[ln]?' · '+esc(LESSON_TITLES[ln]):''),d:libLessonLine(ln,m)});
  }).join('')}</div>`;
  ringArm(box);
}
/* under the course's own matches: the same search in the dictionary, for the words the course does not teach. It is painted when
   the dictionary is in memory (the first search fetches it), and only for the search still on screen. */
function libDictPaint(q,tok){
  const box=document.getElementById('libDict'); if(!box||libFiltered())return;
  const paint=()=>{
    if(tok!==libPaintTok||!box.isConnected)return;
    DCV.found=dcFind(q,LIB_DICT);
    box.innerHTML=cwFindHtml(q)+(DCV.found.length?`<div class="card"><div class="lab">From the dictionary</div>
      <div class="wl" data-peek>${DCV.found.map((x,i)=>`<div class="wrow dc-row" role="button" tabindex="0" onclick="dcOpen(DCV.found[${i}].t)"><div class="tr zh">${esc(x.t)}</div>
        <div class="info"><div class="py">${tonePinyin(esc(x.p))}</div><div class="mn">${esc(x.m)}</div></div></div>`).join('')}</div>
      <div class="small muted lib-src">Words outside the course, from CC-CEDICT. Tap one for its entry.</div></div>`:'');
  };
  if(!cwReady())cwLoad().then(ok=>{if(ok&&DC.ix)paint();});   /* his class words are searched too (js/classwords.js) */
  if(DC.ix){paint();return;}
  box.innerHTML='<div class="small muted lib-wait">Looking in the dictionary…</div>';
  dcIndex().then(ix=>{if(ix)paint(); else if(tok===libPaintTok&&box.isConnected)box.innerHTML='<div class="small muted lib-wait">The dictionary could not be reached, so only the course was searched. It needs a connection the first time.</div>';});
}

/* The Confidence column of his Notion table has four levels, in Notion's own words, and hears of a word from here: the hard
   list is 1; then its writing, once that has started, otherwise its reading (js/know.js). A mark by hand is a 3 until the
   word is answered. */
const CONF=[null,
  {t:'Hard',     c:'c1', d:'on the hard list'},
  {t:'Learning', c:'c2', d:'in the deck, not yet right after three days'},
  {t:'Know',     c:'c3', d:'right after three days or a week; or marked by hand'},
  {t:'Mastered', c:'c4', d:'right after two weeks or more'}];
function confOf(wid){
  if(isHard(wid))return 1;
  const k=knGet(wid,'w')||knGet(wid,'r'); if(!k)return tracked(wid)?2:0;
  if(k.h||(knStar(wid)&&!k.p&&!k.b&&!k.x&&k.l===k.y))return 3;   /* marked, or ★ in the crash course and not asked since */
  return k.x?2:knLv(k)>=KN_HELD?4:knLv(k)>=2?3:2;
}
function confCounts(ln){
  const n=[0,0,0,0,0];
  for(const w of WORDS){ if(ln&&w.l!==ln)continue; if(!S.settings.includeNames&&isName(w))continue; n[confOf(w.id)]++; }
  return n;
}
function confSnapshot(){
  const words={};
  for(const w of WORDS){ const l=confOf(w.id); if(l) words[w.t+'|'+lnLabel(w.l)]=l; }
  return {v:1, at:new Date().toISOString(), scale:{1:'Hard',2:'Learning',3:'Know',4:'Mastered'}, words};
}
/* the sync file: just the levels */
function confText(){ return JSON.stringify(confSnapshot()); }
function confCopy(){
  const t=confText();
  const done=()=>toast('Copied. Paste it to Claude to update the Notion Confidence column.');
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,()=>prompt('Copy this:',t));}
  else prompt('Copy this:',t);
}
function confDownload(){
  const blob=new Blob([confText()],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download='zika-notion-sync-'+dkey(new Date())+'.json';a.click();
}
/* the words behind a level of the card */
function confOpen(l){
  const P=[[],[],[],[],[]]; WORDS.forEach(w=>{if(S.settings.includeNames||!isName(w))P[confOf(w.id)].push(brWordRow(w,lnLabel(w.l)));});
  brList({t:'Confidence, as Notion hears it',on:'c'+l,parts:[1,2,3,4].map(i=>({k:'c'+i,l:CONF[i].t,rows:P[i]})),sub:CONF.slice(1).map(c=>`<b>${c.t}</b>: ${c.d}`).join('<br>')});
}
/* Settings' card (js/settings.js shows it). A count answers a tap with its words. */
function confPanel(){
  const n=confCounts(), a=shAbout('setConf','Confidence, shared with Notion','<p>The same four levels as the <b>Confidence</b> column of the Notion Characters table. The names are the column’s own. They come from how long you have been able to write a word (or read it, while its writing has not started): right after three days or a week is Know, after two weeks or more Mastered, and a miss goes back to Learning. A mark you made by hand is Know until the word is answered. Hard always wins while a word is on the hard list.</p><p>Your automatic backup file carries these levels, so Claude can read it and update Notion. The sync file is just the levels, keyed by word and lesson: copy or download it and hand it to Claude to update Notion right now.</p>');
  return `<div class="card" id="confCard"><div class="lab">Confidence · shared with Notion${a.q}</div>${a.note}
    <div class="confrow">${[1,2,3,4].map(l=>`<div class="stat" role="button" tabindex="0" onclick="confOpen(${l})" title="these words"><div class="n">${n[l]}</div><div class="l"><span class="tag ${CONF[l].c}">${l} · ${CONF[l].t}</span></div></div>`).join('')}</div>
    <div class="set-row"><div><b>Sync file</b><div class="d">The levels, to hand to Claude for Notion.</div></div>
      <div class="row"><button class="btn ghost sm" onclick="confCopy()">Copy</button><button class="btn ghost sm" onclick="confDownload()">Download</button></div></div>
  </div>`;
}

function lessonChars(ln){const set=new Set();(LESSON_WORDS[ln]||[]).forEach(w=>{if(!S.settings.includeNames&&isName(w))return;for(const ch of w.t)if(/\p{Script=Han}/u.test(ch))set.add(ch);});return [...set];}
/* a ring with up to three arcs, each drawn over the one before: marked by hand (sfrac), right at least once (lfrac), held (frac) */
function ring2(m,size,stroke){
  const r=(size-stroke)/2, C=2*Math.PI*r;
  const arc=(f,cls)=>`<circle class="${cls}" cx="${size/2}" cy="${size/2}" r="${r}" stroke-width="${stroke}" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-off="${C*(1-Math.max(0,Math.min(1,f)))}"/>`;
  return `<svg class="ring r2 ${m.frac>=0.999&&m.n?'full':''}" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle class="bg" cx="${size/2}" cy="${size/2}" r="${r}" stroke-width="${stroke}"/>${m.sfrac?arc(m.sfrac,'fg said'):''}${arc(m.lfrac,'fg soft')}${arc(m.frac,'fg')}</svg>`;
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
