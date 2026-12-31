/* Settings (v77): a list of five groups, each a row that opens its own page, and a search box on top that finds a
   setting by any word of its name. A page is built directly from its cards, in the order its group lists them
   (SET_GROUPS); nothing is moved about after it is drawn. Export and import are here too. */

/* ---- SETTINGS ---- */
const SET={g:null,q:'',hit:null};   /* the group whose page is open (null: the list) · what the search box holds · the card and row to show */
const SET_GROUPS=[
  {t:'You and the term',d:'Your name and lesson · the term schedule · look and feel',cards:['setYouCard','termPanel','polishPanel']},
  {t:'Study',d:'The ladder and its numbers · card types · My words · grammar · paper and screen',cards:['cardStratPanel','setTypesCard','setHanded','gramSetPanel','setPaperCard','setPadCard','confPanel']},
  {t:'Sound',d:'Voice, speed and strokes · the offline pack',cards:['setAudioCard','offlinePanel']},
  {t:'Backup and sync',d:'Your devices and a report · copies of your deck · cloud sync · the backup file',cards:['dvPanel','cpPanel','ipadPanel','syncPanel','bkPanel']},
  {t:'About',d:'Sources and licences',cards:['setAboutCard']}];
function setCards(g){return SET_GROUPS[g].cards.map(f=>{try{return typeof window[f]==='function'?window[f]():'';}catch(e){console.error(e);return '';}}).join('');}
/* the same cards built only to be read (the search, the gear): an explanation they would show for the first time has
   not been shown, so it is not counted as read */
function setScan(g){const up=[...HELP_UP],h=setCards(g);HELP_UP.clear();up.forEach(k=>HELP_UP.add(k));return h;}
function renderSet(){
  const v=document.getElementById('vSet'); if(!v)return;
  if(SET.g==null||!SET_GROUPS[SET.g]){
    SET.g=null;
    v.innerHTML=`<div class="hello"><div><h1>Settings</h1></div></div>
      <div class="searchwrap"><input id="setFind" class="search" type="search" placeholder="Find a setting" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Find a setting" value="${esc(SET.q).replace(/"/g,'&quot;')}" oninput="setFind(this.value)"></div>
      <div id="setList">${setListHtml()}</div>
      <div class="small muted settail">Press <kbd>?</kbd> anywhere for keyboard shortcuts</div>
      <div class="small muted settail">字卡 v${APP_VERSION} · ${WORDS.length} words · ${BOOKS.length} books · this device: ${esc(DEVICE.name)}</div>`;
    return;
  }
  const G=SET_GROUPS[SET.g];
  v.innerHTML=`<div class="setback"><button class="link" type="button" onclick="setGroup(null)">‹ Settings</button></div><h2 class="setgrp">${G.t}</h2>${setCards(SET.g)}`;
  if(SET.hit){const [ci,ri]=SET.hit; SET.hit=null; setShow([...v.querySelectorAll(':scope > .card')][ci],ri);}
}
/* the list: the five groups, or what the search box found */
function setListHtml(){
  const q=SET.q.trim().toLowerCase();
  if(!q)return '<div class="rwl">'+SET_GROUPS.map((G,i)=>shRow({on:`setGroup(${i})`,t:G.t,d:G.d})).join('')+'</div>';
  const hits=setSearch(q);
  if(!hits.length)return '<div class="small muted settail">No setting has “'+esc(SET.q.trim())+'” in its name.</div>';
  return '<div class="rwl">'+hits.slice(0,30).map(h=>shRow({on:`setGoto(${h.g},${h.c},${h.r})`,t:esc(h.name),d:esc(SET_GROUPS[h.g].t+(h.title&&h.title!==h.name?' › '+h.title:''))})).join('')+'</div>';
}
function setGroup(g){SET.g=g;SET.hit=null;renderSet();window.scrollTo(0,0);}
function setFind(v){SET.q=v;const el=document.getElementById('setList');if(el)el.innerHTML=setListHtml();}
/* every setting by name: each card and each of its rows, with the group and card it is in. Whole words of the name
   first, then names that only hold the letters, then what the line under the name says. */
function setSearch(q){
  const words=q.split(/\s+/).filter(Boolean), out=[], box=document.createElement('div');
  SET_GROUPS.forEach((G,g)=>{
    box.innerHTML=setScan(g);
    [...box.querySelectorAll(':scope > .card')].forEach((card,c)=>{
      const lab=card.querySelector('.lab'), title=lab?(lab.firstChild&&lab.firstChild.nodeType===3?lab.firstChild.textContent:lab.textContent).trim():'';
      const add=(name,desc,r)=>{
        const n=(name+' '+title).toLowerCase(), d=String(desc||'').toLowerCase();
        const rank=words.every(w=>n.split(/[^\p{L}\p{N}]+/u).includes(w))?0:words.every(w=>n.includes(w))?1:words.every(w=>(n+' '+d).includes(w))?2:-1;
        if(rank>=0)out.push({g,c,r,name,title,rank});
      };
      if(title)add(title,'',-1);
      [...card.querySelectorAll('.set-row, .rw')].forEach((row,r)=>{const b=row.querySelector('b'), d=row.querySelector('.d'); if(b&&b.textContent.trim())add(b.textContent.trim(),d?d.textContent:'',r);});
    });
  });
  return out.sort((a,b)=>a.rank-b.rank);
}
function setGoto(g,c,r){SET.g=g;SET.hit=[c,r];renderSet();}
/* bring a card, or one of its rows, into view and mark it for a moment */
function setShow(card,r){
  if(!card)return; const row=r>=0?[...card.querySelectorAll('.set-row, .rw')][r]:null, el=row||card;
  if(row)try{el.scrollIntoView({block:'center'});}catch(e){} else shScrollTop(el);
  el.classList.add('sethit'); setTimeout(()=>el.classList.remove('sethit'),1600);
}
/* open Settings at the card (or the row) with this id: the gear on a block's heading (js/shell.js, shGear) */
function setOpen(id){
  const g=SET_GROUPS.findIndex((G,i)=>setScan(i).includes('id="'+id+'"'));
  SET.g=g<0?null:g; SET.hit=null;
  try{shClose();}catch(e){}                       /* a gear inside a sheet: the sheet goes */
  if(view!=='set')go('set'); else renderSet();
  const el=document.getElementById(id); if(!el){window.scrollTo(0,0);return;}
  if(el.classList.contains('card'))shScrollTop(el); else try{el.scrollIntoView({block:'center'});}catch(e){}
  if(!el.classList.contains('card')){el.classList.add('sethit');setTimeout(()=>el.classList.remove('sethit'),1600);}
}
/* The settings a content page handed over (rule 4: no stepper, switch or number box on a content page). Each is a
   card built by its own area's file and shown under Study; a gear on the page's block opens Settings at it. */
const SET_HANDED=['mySetPanel','brSetPanel','libSetPanel','drSetPanel'];
function setHanded(){return SET_HANDED.map(f=>{try{return typeof window[f]==='function'?window[f]():'';}catch(e){return '';}}).join('');}

/* ---- the cards ---- */
function setRow(t,d,ctrl,id){return `<div class="set-row"${id?` id="${id}"`:''}><div><b>${t}</b><div class="d">${d}</div></div>${ctrl}</div>`;}
function setTgl(on,js,label){return `<button class="tgl ${on?'on':''}" aria-label="${label}" aria-pressed="${on?'true':'false'}" onclick="${js}"><i></i></button>`;}
function setYouCard(){
  const ln=shLesson();
  return `<div class="card" id="youCard"><div class="lab">You</div>
    ${setRow(shName()?esc(shName()):'Your name',`Book ${bookOf(ln)} · Lesson ${lnInBook(ln)} · ${esc(LESSON_TITLES[ln]||'')}`,`<button class="btn sm ghost" onclick="shCourse()">Change</button>`)}</div>`;
}
function setTypesCard(){
  const s=S.settings;
  return `<div class="card" id="typesCard"><div class="lab">Card types</div>
    ${MODES.map(m=>setRow(MODE_LABEL[m],m==='rec'?'see the 字 → recall meaning, pinyin and tones':'see the English → recall the 字, its pinyin and tones',setTgl(s.modes[m],`S.settings.modes.${m}=!S.settings.modes.${m};save();renderSet();`,MODE_LABEL[m]))).join('')}
    ${setRow('Include names','people like 陳月美; off by default',setTgl(s.includeNames,'S.settings.includeNames=!S.settings.includeNames;save();renderSet();','Include names'))}
  </div>`;
}
function setPaperCard(){
  return `<div class="card" id="paperCard"><div class="lab">Paper</div>
    ${setRow('Day-1 paper reps','boxes per new character on the 田字格 sheet; day 2 is 5, day 3 is 1',`<input type="number" aria-label="Day-1 paper reps" min="1" max="100" value="${S.settings.writeTarget}" onchange="S.settings.writeTarget=Math.max(1,parseInt(this.value)||20);save()">`)}
  </div>`;
}
function setPadCard(){
  const n=pdInkGet().length, a=shAbout('setPad','Writing on the screen',`<p>The question side of a write has a switch, <b>Paper · Screen</b>. On the screen you write in empty boxes with a finger or an Apple Pencil, and what you wrote is compared stroke by stroke with the Ministry of Education’s.</p>
    <p>The grade it comes to is chosen for you and one tap changes it. When it is not sure it says so and chooses none. The order of the strokes is mentioned and never costs a grade.</p>
    <p><b>Copy for tuning</b> puts on the clipboard the words where you gave another grade than it chose, or where it was not sure: the word, both grades and your ink. It is kept on this device only, the last ${PD_KEEP}, and its limits can be set from it.</p>`);
  return `<div class="card" id="padCard"><div class="lab">Writing on the screen${a.q}</div>${a.note}
    ${setRow('Write on','the switch on every write card; for this device',pdSwitch())}
    ${setRow('Ink you marked otherwise',n?`${n} word${n===1?'':'s'}, on this device only`:'none yet; kept when you change the grade it chose',`<button class="btn sm ghost" ${n?'':'disabled'} onclick="pdCopy()">Copy for tuning</button>`)}
  </div>`;
}
function setAudioCard(){
  const s=S.settings, voices=Object.keys(VOICE_PACKS).filter(v=>VOICE_OK[v]), sp=Math.round((s.audioSpeed||0.9)*100);
  const a=shAbout('setAudio','Audio and strokes',`<p><b>The bundled voices</b> were recorded ahead, word by word and character by character, with full tones and Taiwan readings (垃圾 lèsè). Kate is a Taiwanese voice from ElevenLabs and has nearly every word; the newest lessons wait for her next recording. 曉臻 and 雲哲 are Microsoft’s, a little slower, and lack many of Book 3’s words. They work offline once stored on the device (Offline and audio, below).</p>
    <p><b>The system voice</b> is your device’s own zh-TW voice: Google 國語（臺灣）in Chrome, 美佳 Mei-Jia on Apple devices. It reads anything the bundled voice has no clip for.</p>
    <p><b>Phrases and sentences</b> are said by Kate where they have been recorded, a lesson at a time, starting with Book 3. In a dialogue she is speaker A, and your device’s voice is B. The other lessons, and any word she has not recorded, are said by the system voice.</p>
    <p><b>Sounds wrong</b> lists what you marked on a card’s answer side or in a dictionary entry: the word, or the phrase or sentence you had just tapped to hear. For a line you heard somewhere else, use the button in its row below. It is kept on this device only. “Copy list” gives one line each: the word or the line, its pinyin, the voice, the date.</p>
    <p><a class="link" href="voice.html">Record your own voice ↗</a></p>`);
  return `<div class="card" id="audioCard"><div class="lab">Audio & strokes${a.q}</div>${a.note}
    ${voices.length>1?setRow('Bundled voice','tap one to switch and hear it; it follows you to your other devices',`<div class="row setbtns">${voices.map(v=>`<button class="btn sm ${voiceId()===v?'':'ghost'}" onclick="setVoice('${v}')">${VOICE_PACKS[v].name} · ${VOICE_PACKS[v].who}</button>`).join('')}</div>`):''}
    ${setRow('Audio source','the bundled Taiwan voice, or your device’s own',`<select class="vsel" aria-label="Audio source" onchange="S.settings.audioSrc=this.value;save()">
        <option value="auto" ${(s.audioSrc||'auto')==='auto'?'selected':''}>Auto — bundled Taiwan voice, system voice as fallback</option>
        <option value="system" ${s.audioSrc==='system'?'selected':''}>Taiwanese system voice only</option>
        <option value="bundled" ${s.audioSrc==='bundled'?'selected':''}>Bundled Taiwan voice only (offline)</option>
      </select>`)}
    ${setRow('Pronunciation voice','the system voice; in Chrome pick “Google 國語（臺灣）”',`<div class="row"><select class="vsel" aria-label="Pronunciation voice" onchange="S.settings.voiceName=this.value;save()">
        <option value="">Auto — best available</option>
        ${VOICES.slice().sort((x,y)=>rankVoice(y)-rankVoice(x)).map(v=>`<option value="${esc(v.name)}" ${s.voiceName===v.name?'selected':''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}
      </select><button class="btn ghost sm" onclick="speakText('歡迎你來臺灣')">Test</button></div>`)}
    ${setRow('Auto-play on reveal','hear every word when the answer shows',setTgl(s.autoplayAudio,'S.settings.autoplayAudio=!S.settings.autoplayAudio;save();renderSet()','Auto-play on reveal'))}
    ${setRow('Audio speed','both the Taiwan voice and the bundled recordings',`<div class="row"><input type="range" aria-label="Audio speed" min="60" max="120" value="${sp}" oninput="S.settings.audioSpeed=this.value/100;save();this.nextElementSibling.textContent=this.value+'%'"><b>${sp}%</b></div>`)}
    ${awRow()}
    ${ksMissRow()}
    ${setRow('Stroke-order animations','write-card answers draw themselves stroke by stroke',setTgl(s.strokeAnim,'S.settings.strokeAnim=!S.settings.strokeAnim;save();renderSet()','Stroke-order animations'))}
    ${setRow('Pinyin under sentences','tone-coloured pinyin on grammar examples and drill answers',setTgl(s.showPy!==false,'S.settings.showPy=S.settings.showPy===false?true:false;save();renderSet()','Pinyin under sentences'))}
    ${setRow('Character stories','the parts of a character (女＋馬＝媽) on card answers',setTgl(s.showComp!==false,'S.settings.showComp=S.settings.showComp===false?true:false;save();renderSet()','Character stories'))}
    ${setRow('Usage phrases','short phrases that use the word, on card answers; tap one to hear it',setTgl(s.usageCards!==false,'S.settings.usageCards=S.settings.usageCards===false?true:false;save();renderSet()','Usage phrases'))}
    ${setRow('Sentence hint on write cards','before you answer, its sentence with the word left blank',setTgl(s.usageHint===true,'S.settings.usageHint=S.settings.usageHint!==true;save();renderSet()','Sentence hint on write cards'))}
  </div>`;
}
/* the sources the app stands on, and their licences */
function setAboutCard(){
  return `<div class="card" id="aboutCard"><div class="lab">About</div>
    <div class="small aboutb">
      <p>${esc((typeof LEVELS!=='undefined'&&LEVELS.src)||'').replace(/https?:\/\/\S+?(?=,)/,'<a class="link" href="https://coct.naer.edu.tw/page.jsp?ID=41" target="_blank" rel="noopener">coct.naer.edu.tw</a>').replace('CC BY 4.0','<a class="link" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>')}</p>
      <p>Dictionary: <a class="link" href="https://cc-cedict.org/wiki/" target="_blank" rel="noopener">CC-CEDICT</a> (CC BY-SA 4.0). Scheduling: FSRS-5.</p>
      <p>Stroke order: 中華民國教育部 <a class="link" href="https://stroke-order.learningweb.moe.edu.tw/" target="_blank" rel="noopener">《國字標準字體筆順學習網》</a>, Taiwan’s Ministry of Education (<a class="link" href="https://creativecommons.org/licenses/by-nc-nd/3.0/tw/" target="_blank" rel="noopener">CC BY-NC-ND 3.0 TW</a>), drawn with <a class="link" href="https://hanziwriter.org/" target="_blank" rel="noopener">Hanzi Writer</a>. The parts of a character: Make Me a Hanzi.</p>
      <p class="muted">Word lists follow <i>A Course in Contemporary Chinese</i> (NTNU MTC). A personal study tool, not affiliated with NTNU, the publisher or the TOCFL.</p>
      <p class="muted">Look-up links on every card’s answer side: 萌典 · MDBG · Pleco · Skritter.</p></div></div>`;
}
/* A manual export says when it was made and on which device (zika-progress-2026-12-14-iPhone.json), so that three
   devices' copies cannot be taken for one another. The automatic backup file is another thing and keeps its one
   name, zika-progress.json, always (js/backup.js): a nightly job of Thorne's finds it by that name. */
function exportName(){
  const dev=String(DEVICE.name||'').replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'').slice(0,30)||'device';
  return 'zika-progress-'+dkey(new Date())+'-'+dev+'.json';
}
function exportDeck(deck,name){
  const blob=new Blob([JSON.stringify(deck,null,1)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download=name;a.click();
}
function exportData(){exportDeck(S,exportName());}
/* Another deck in place of this one, on purpose: a file, or a copy that was kept (js/copies.js). The deck of now is kept first,
   and Undo brings it back (SYNC.revert, js/sync.js). `what` says it in words. Answers whether it was done. */
async function deckReplace(p,what){
  const slow=setTimeout(()=>toast('Keeping the deck of now first…'),600), kept=await Promise.race([cpBefore(JSON.stringify(S)),new Promise(ok=>setTimeout(()=>ok(false),6000))]); clearTimeout(slow);
  if(!kept&&!await deckAsFile())return false;
  const before=JSON.stringify(S), now=Date.now(), devs0=S.devs, own=strictLocalGet(), keep=voiceKeep(p); LOCAL_SETTINGS.forEach(k=>{if(S.settings&&k in S.settings)keep[k]=S.settings[k];});
  const spread=!!(p.settings||{})._oldSpread;
  p.settings=Object.assign({},S.settings,p.settings||{},keep);   /* anything the deck lacks keeps this device's value */
  if(!spread)delete p.settings._oldSpread;                         /* but not the older books' spread: it belongs to the cards, and a deck without it gets it here */
  delete p._app; delete p._savedAt; p.devs=mgDevs(p.devs,devs0);   /* the devices either copy knows (js/devices.js) */
  S=p; strictLocalPut(own);   /* "stored on this device" is never the file's to say */
  DECK_EMPTY_OK=true; normalizeState(); try{tmWallDue();}catch(e){} undoStack.length=0; rq=null; cur=null; sdDrop(); fbReplaced();
  SYNC.revert={json:before,what,at:now,when:now,ahead:mgAhead(S,now)}; SYNC.revert.ev=dvEvent('put',what);
  save(); if(view==='set')renderSet(); else go(view); toast(esc(what),{action:'Undo',onAction:fbRevert,ms:8000}); return true;
}
/* this browser cannot keep the deck of now (js/copies.js needs IndexedDB): it goes into a file first, or nothing changes */
function deckAsFile(){
  return new Promise(ok=>{
    const m=shHost(), done=y=>{shClose();if(y)exportData();ok(y);};
    m.innerHTML=`<div class="modal-card mid"><div class="sheet-h"><b>Save the deck of now first?</b></div><p class="small">This browser could not keep a copy of it. Save it as a file, and then the other deck takes its place.</p>
      <div class="cpb"><button class="btn" type="button">Save it and go on</button><button class="btn ghost" type="button">Change nothing</button></div></div>`; m.style.display='flex';
    const b=m.querySelectorAll('.cpb button'); b[0].onclick=()=>done(true); b[1].onclick=()=>done(false);
  });
}
function importData(inp){
  const f=inp.files[0];if(!f)return;
  const r=new FileReader();
  r.onload=async()=>{
    let p=null; try{p=JSON.parse(r.result);}catch(e){}
    if(!p||!p.cards||typeof p.cards!=='object'){alert('That file does not look like a progress export.');return;}
    const linked=typeof SYNC!=='undefined'&&SYNC.code;
    if(!confirm('Replace the progress on this device with this file?'+(linked?' Cloud sync is on, so every linked device will receive it too.':'')))return;
    await deckReplace(p,'Imported a file');
  };
  r.readAsText(f);
}
function polishPanel(){
  const s=S.settings, th=s.theme||'auto', acc=ACCENTS[s.accent]?s.accent:'classic', z=s.zhFont||'sans', pal=s.palette==='clean'?'clean':'paper';
  return `<div class="card" id="lookCard"><div class="lab">Look & feel</div>
    ${setRow('Appearance','Auto follows the device; the ☾ button in the top bar picks one',`<select class="vsel" aria-label="Appearance" onchange="S.settings.theme=this.value;save();applyTheme(this.value);if(view==='brain')renderBrain();">
        <option value="auto" ${th==='auto'?'selected':''}>Auto (system)</option><option value="light" ${th==='light'?'selected':''}>Day</option><option value="dark" ${th==='dark'?'selected':''}>Night</option>
      </select>`)}
    ${setRow('Haptics','a tap on correct, a double tap on Again; Android and desktop only',setTgl(s.haptics!==false,"S.settings.haptics=S.settings.haptics===false?true:false;save();renderSet();haptic('good')",'Haptics'))}
    ${setRow('Animations','a card turning, a ring filling',setTgl(s.anim!==false,'S.settings.anim=S.settings.anim===false?true:false;save();shLook();renderSet()','Animations'))}
    ${setRow('Palette','Paper is the warm original; Clean is white and grey',`<div class="seg">${Object.keys(PALETTES).map(k=>`<button class="${pal===k?'on':''}" onclick="shSetLook('palette','${k}')">${PALETTES[k]}</button>`).join('')}</div>`)}
    ${setRow('Accent colour','buttons, links and the active tab; follows you to your other devices',`<div class="swatches">${Object.keys(ACCENTS).map(k=>`<button class="swatch${acc===k?' on':''}" style="background:${ACCENTS[k]}" title="${k}" aria-label="${k}" onclick="shSetLook('accent','${k}')"></button>`).join('')}</div>`)}
    ${setRow('Character style','the face study characters are shown in; 楷體 is closest to handwriting',`<div class="seg">${Object.keys(ZH_FONTS).map(k=>`<button class="${z===k?'on':''}" onclick="shSetLook('zhFont','${k}')">${ZH_FONTS[k]}</button>`).join('')}</div>`)}
    ${setRow('Parts of speech','how a word’s label reads: “Adjective · Vs”, “Adjective” or “Vs”',`<div class="seg" role="group" aria-label="Parts of speech">${[['both','Both'],['en','English'],['code','The book’s code']].map(([k,t])=>`<button class="${lvPosMode()===k?'on':''}" aria-pressed="${lvPosMode()===k}" onclick="S.settings.posShow='${k}';save();renderSet()">${t}</button>`).join('')}</div>`,'posShowRow')}
  </div>`;
}
/* Card strategy: how the ladder works, in three lines, and the numbers that steer it: his last amount (js/study.js), the
   older books' daily cap, and how many new words from outside the lessons come in at a time; then the grammar cards' allowance and FSRS's
   retention, which only the older books and the grammar cards use. */
function cardStratPanel(){
  const s=S.settings, L=leechList();
  const num=(k,min,max,def,label,blur='')=>`<input type="number" aria-label="${label}" min="${min}" max="${max}" value="${s[k]??def}" onchange="const v=parseInt(this.value);S.settings.${k}=Math.min(${max},Math.max(${min},isNaN(v)?${def}:v));save();"${blur?` onblur="${blur}"`:''}>`;
  const a=shAbout('setStrat','Card strategy',`<p><b>The ladder.</b> Every word of the term is written from its pinyin: ✓ moves it up a rung (1, 1, 1, 3, 7, 14, 28 days), ~ brings it back tomorrow, ✗ starts it again. A write anywhere in the app counts, once a day.</p>
      <p><b>Your amount.</b> You choose how long to study, or how many new characters. The words of the nearest 聽寫 or test always come first, and a word you do not reach is never lost.</p>
      <p><b>The older books.</b> ${esc(tmOlderName())} stay on FSRS, ${oldCap()} a day in Catch-up, the most-forgotten first; the crash-course words you could not write join the ladder there, at most ${s.crashIntake??5} a day.</p>
      <p><b>Class words and the Core 1000</b> come into My words when you ask for them, at the end of a session or in their lists: read and listen, no writing.</p>
      <p><b>Desired retention</b> steers the older books and the grammar cards only: 85–90% is the sweet spot, 95% roughly doubles their load.</p>
      <p><b>Leeches.</b> A word missed 4 times goes to the hard list and tonight’s paper; missed 7 times it is parked until you un-park it.</p>`);
  return `<div class="card" id="stratCard"><div class="lab">Card strategy${a.q}</div>${a.note}
    ${setRow('Your amount','what Start is set to; “change” beside it asks the same',`<button class="btn ghost sm" onclick="sdChange()">${sdChoiceName(sdChoice())}</button>`)}
    ${setRow('Older books a day',esc(tmOlderName())+' and the grammar cards, most-forgotten first',num('oldCap',0,200,15,'Older books a day','if(tmWallDue())save()')   /* on leaving the box: its arrows pass through 1, 2, 3 on the way to the number he means */)}
    ${setRow('Crash-course words onto the ladder','at most this many a day, when you write in Catch-up; 0 stops them',num('crashIntake',0,60,5,'Crash-course intake'))}
    ${setRow('Class words at a time','what one tap brings into My words, newest class first; 0 takes the button away',num('classIntake',0,50,5,'Class words at a time'))}
    ${setRow('Core 1000 words at a time','what one tap brings in: TOCFL levels 1–3 the course does not teach, most frequent first; 0 takes the button away',num('coreIntake',0,50,5,'Core 1000 words at a time'))}
    ${setRow('New grammar cards a day','cloze cards; the Grammar tab decides which lessons are in',num('newGramPerDay',0,30,4,'New grammar cards a day'))}
    ${setRow('Desired retention','the older books and the grammar cards only',`<div class="row"><input type="range" min="80" max="97" value="${Math.round((s.retention||0.9)*100)}" aria-label="Desired retention" onchange="S.settings.retention=this.value/100;save()" oninput="this.nextElementSibling.textContent=this.value+'%'"><b>${Math.round((s.retention||0.9)*100)}%</b></div>`)}
    ${setRow('Leeches',L.length?'parked after 7 misses; tap one to un-park it':'none parked',`<div class="row setbtns">${L.map(c=>`<button class="btn ghost sm zh" onclick="leechUnpark('${c}')" title="un-park">${esc(byId[c.split(':')[0]].t)} ↩</button>`).join('')}</div>`)}
  </div>`;
}

/* ---- 2. preload ---- */
async function preloadOffline(btn){
  const say=t=>{if(btn)btn.textContent=t;const s=document.getElementById('preStat');if(s)s.textContent=t;};
  try{
    say('Loading voice pack…'); voiceRetry(); const ok=await loadPack(); if(!ok||APACKP.fell)throw new Error('voice pack');
    say('Loading stroke data…'); await loadStrokes(); await ensureHW();
    if('caches' in window){const c=await caches.open('zika-assets-v1'),f='assets/'+VOICE_PACKS[APACK_ID||'f'].file;await c.addAll([f+'.pack',f+'-index.json',STROKES_URL,'assets/hanzi-writer.min.js']);if(!(await c.match(DC.url)))await c.add(DC.url);packRetire(APACK_ID);}
    S.settings.preloadedAt=Date.now(); save(); say('Ready offline ✓'); toast('Voice pack, strokes and dictionary are stored on this device');
  }catch(e){say('Could not preload — try on wifi');}
}
function offlinePanel(){
  const at=S.settings.preloadedAt;
  return `<div class="card" id="offlineCard"><div class="lab">Offline & audio</div>
    <div class="set-row"><div><b>Store the voice pack, strokes and dictionary on this device</b><div class="d">about ${VOICE_PACKS[voiceId()].mb+11} MB once, on Wi-Fi; then everything speaks and opens with no connection · <span id="preStat">${at?'Ready offline ✓ · '+ago(at):'Not stored yet'}</span></div></div>
      <button class="btn sm ${at?'ghost':''}" onclick="preloadOffline(this)">${at?'Refresh':'Download now'}</button></div>
    ${ksRows()}</div>`;
}
/* ---- 1. iPad card ---- */
function ipadPanel(){
  const linked=!!SYNC.code, ios=(typeof isIOS==='function')&&isIOS(), standalone=(typeof isStandalone==='function')&&isStandalone();
  const step=(n,t,d,done)=>`<div class="istep ${done?'done':''}"><span class="in">${done?'✓':n}</span><div><b>${t}</b><div class="small muted">${d}</div></div></div>`;
  if(!ios){ /* the Mac side */
    return `<div class="card" id="ipadCard"><div class="lab">Set up your iPhone or iPad</div>
      ${step(1,'Generate a sync code on this Mac','Settings → Cloud sync → Generate. Keep the code to yourself; the Mac’s deck becomes the shared one.',linked)}
      ${step(2,'Scan the QR code with the iPhone or iPad camera','It opens the app in Safari already linked to this deck. If it asks which copy wins, pick <b>Mac</b>.',false)}
      ${step(3,'Add it to the Home Screen','In Safari: Share ↑ → Add to Home Screen. The Home Screen app keeps its own storage — open it once and tap <b>Paste</b> (the code is copied for you).',false)}
      ${step(4,'Download the voice pack on that device','Settings → Offline & audio → Download now, on Wi-Fi. Then it works on the MRT.',false)}
      ${linked?`<div class="row" style="gap:12px;align-items:flex-start;margin-top:8px;flex-wrap:wrap"><div class="qrbox">${qrSvg(syncLink(),4)}</div><div class="small muted" style="flex:1;min-width:200px">Code <b style="font-size:var(--fs2);color:var(--ink)">${esc(fbShow(SYNC.code))}</b><br>Point the camera here, or <span class="link" onclick="fbCopyLink()">copy the link</span> and AirDrop it.<br><br>Status: <span class="syncst">${esc(SYNC_LABEL[SYNC.status]||SYNC.status)}</span>${SYNC.remoteDev&&SYNC.remoteDev!==DEVICE.name?` · last write from <b>${esc(SYNC.remoteDev)}</b> ${esc(ago(SYNC.remoteAt))}`:''}</div></div>`:`<div class="row" style="gap:4px;margin-top:8px"><button class="btn sm" onclick="fbNewCode();renderSet()">Generate the code</button></div>`}
    </div>`;
  }
  /* the iPad side */
  const kind=guessDevice();
  return `<div class="card" id="ipadCard"><div class="lab">This ${esc(kind)}</div>
    ${step(1,'Linked to the shared deck',linked?'Code <b>'+esc(fbShow(SYNC.code))+'</b> · <span class="syncst">'+esc(SYNC_LABEL[SYNC.status]||SYNC.status)+'</span>':'Scan the QR code on the Mac (Settings → Set up your iPhone or iPad), or paste the code below.',linked)}
    ${linked?'':`<div class="row" style="gap:4px;margin:4px 0 8px"><input class="search ipad-code" style="margin:0;width:160px;padding:8px 8px;font-size:var(--fs1)" placeholder="the code" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="btn sm" onclick="fbSetCode(this.closest('.row').querySelector('input').value)">Link</button><button class="btn ghost sm" onclick="fbPasteCode(this.closest('.row').querySelector('input'))">Paste</button></div>`}
    ${step(2,'On the Home Screen',standalone?'You’re in the Home Screen app.':'In Safari: Share ↑ → Add to Home Screen. Open it from there; it keeps its own storage, so paste the code once more if it asks.',standalone)}
    ${step(3,'Voice pack stored for offline',S.settings.preloadedAt?'Ready ✓':'Settings → Offline & audio → Download now, on Wi-Fi.',!!S.settings.preloadedAt)}
    ${step(4,'Device name',DEVICE.name===kind?'Shows as '+esc(kind)+' on your other devices.':'Showing as '+esc(DEVICE.name)+' — set it to '+esc(kind)+' in Cloud sync → This device.',DEVICE.name===kind)}
  </div>`;
}
/* ---- the term schedule: its own settings, then one row a lesson; a lesson's dates are edited in its sheet ---- */
/* a date is taken when the field is left (or Enter), never while it is being typed: Chrome reports a "change" after every
   key that happens to leave a whole date in the field */
function tmDateIn(v,js,label){return `<input type="date" class="tsd" aria-label="${label}" value="${tmIsDay(v)?v:''}" min="2000-01-01" max="2099-12-31" onblur="${js}" onkeydown="if(event.key==='Enter')this.blur()">`;}
const TM_MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function tmShortDay(d){return tmIsDay(d)?(+d.slice(8))+' '+TM_MON[+d.slice(5,7)-1]:'';}
/* "聽寫 15–16 Dec · test 18 Dec": a lesson's dates in one line */
function tmLessonLine(L){
  const a=tmIsDay(L.d1)?L.d1:'', b=tmIsDay(L.d2)?L.d2:'', out=[];
  if(a&&b)out.push('聽寫 '+(a.slice(0,7)===b.slice(0,7)?(+a.slice(8))+'–'+tmShortDay(b):tmShortDay(a)+' – '+tmShortDay(b)));
  else if(a||b)out.push('聽寫 '+tmShortDay(a||b));
  if(tmIsDay(L.test))out.push('test '+tmShortDay(L.test));
  return out.join(' · ')||'no dates yet';
}
function termPanel(){
  const T=tmGet(), M=tmM(), today=tmToday(), sw0=(T.sweeps||[])[0];
  const num=(v,min,max,js,label)=>`<input type="number" aria-label="${label}" min="${min}" max="${max}" value="${v}" onchange="${js}">`;
  const two=(x,y)=>`<div class="row setbtns">${x}${y}</div>`;
  const last=M.lessons.length?M.lessons[M.lessons.length-1].l:0;
  const a=shAbout('setTerm','Term schedule',`<p>The dates your teacher gave. Each lesson has two word sets, each with its own 聽寫.</p>
    <p>A set opens by itself so many days before its 聽寫; the day before a 聽寫 or a test its words are written once more.</p>
    <p>Every date can be changed or left empty; a set with no date opens when you open it on Today.</p>
    <p><b>Final exam.</b> With a date, the 14 days that end two days before it are a review sweep of every lesson, and nothing is scheduled after it.</p>
    <p><b>Review sweep.</b> A window of days in which every word met so far is written once more (twice, five days apart, if it has been missed three times).</p>`);
  const rows=M.lessons.map(Lm=>{
    const L=T.lessons[Lm.l]||{}, n1=Lm.sets[0].ids.length, n2=Lm.sets[1].ids.length;
    return shRow({on:`tmLessonSheet(${Lm.l})`,cls:Lm.test&&Lm.test<today?'past':'',t:esc(lnLabel(Lm.l))+' · '+esc(tmLessonLine(L)),
      d:(Lm.all?n1+' + '+n2+' words':'not in the app yet')+(tmIsDay(L.wb)?' · workbook '+tmShortDay(L.wb):'')});
  }).join('');
  const off=(T.off||[]).map(o=>(o[0]===o[1]?tmWhen(o[0],'1970-01-01'):tmWhen(o[0],'1970-01-01')+' – '+tmWhen(o[1],'1970-01-01'))+(o[2]?' '+o[2]:'')).join(' · ');
  return `<div class="card" id="termCard" onfocusout="tmSetLeave()"><div class="lab">Term schedule${a.q}</div>${a.note}
    ${setRow('Name','shown on Today',`<input class="myin tsn" aria-label="Term name" value="${esc(T.name||'').replace(/"/g,'&quot;')}" placeholder="Winter term" onchange="tmSetField('name',this.value)">`)}
    ${setRow('Starts and ends','the ladder runs through weekends and holidays',two(tmDateIn(T.start,"tmSetField('start',this)",'Term starts'),tmDateIn(T.end,"tmSetField('end',this)",'Term ends')))}
    ${setRow('Final exam','optional; empty until there is a date',tmDateIn(T.final,"tmSetField('final',this)",'Final exam'))}
    ${setRow('Review sweep',sw0&&sw0.from?esc(homeSwName(sw0))+', every word written once more':'optional; first and last day',two(tmDateIn(sw0&&sw0.from,"tmSetSweep('from',this)",'Review sweep first day'),tmDateIn(sw0&&sw0.to,"tmSetSweep('to',this)",'Review sweep last day')))}
    ${setRow('TOCFL test','optional; first and last day',two(tmDateIn(T.tocfl,"tmSetField('tocfl',this)",'TOCFL test first day'),tmDateIn(T.tocfl2,"tmSetField('tocfl2',this)",'TOCFL test last day')))}
    ${setRow('TOCFL registration','optional; opens and closes',two(tmDateIn(T.tocflReg,"tmSetField('tocflReg',this)",'TOCFL registration opens'),tmDateIn(T.tocflReg2,"tmSetField('tocflReg2',this)",'TOCFL registration closes')))}
    ${setRow('A set opens','days before its 聽寫',num(T.lead||TM_LEAD,1,7,"tmSetNum('lead',this.value,1,7,"+TM_LEAD+")",'Lead days'))}
    <div class="lab tslab">Lessons · tap one for its dates</div>
    <div class="tsl">${rows}</div>
    ${off?`<div class="small muted tsoff">No class: ${esc(off)}. The writing goes on through them.</div>`:''}
    <div class="row tsacts">
      <button class="btn sm ghost" onclick="tmAddLesson()">Add a lesson</button>
      ${last&&tmCanDrop(last)?`<button class="btn sm ghost" onclick="tmDropLesson()">Remove ${esc(lnLabel(last))}</button>`:''}
    </div></div>`;
}
/* one lesson's dates, in a sheet: its two 聽寫, the workbook, the test, and where 生詞一 ends */
function tmLessonSheet(l){
  const T=tmGet(), L=T.lessons[l], Lm=tmM().lessons.find(x=>x.l===l); if(!L||!Lm)return;
  const m=shHost(), name='Book '+bookOf(l)+' Lesson '+lnInBook(l);
  const f=(k,cap)=>`<div class="frow"><label>${cap}</label>${tmDateIn(L[k],`tmSetDate(${l},'${k}',this)`,name+' '+cap)}</div>`;
  const html=`<div class="sheet-h"><b>Book ${bookOf(l)} · Lesson ${lnInBook(l)}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="small muted tsname">${esc(LESSON_TITLES[l]||'')}${Lm.all?' · '+Lm.sets[0].ids.length+' + '+Lm.sets[1].ids.length+' words':' · not in the app yet'}</div>
    ${f('d1','聽寫 1')}${f('d2','聽寫 2')}${f('wb','Workbook')}${f('test','Test')}
    ${Lm.all?`<div class="frow"><label>生詞一 is the first</label><div class="row"><input type="number" aria-label="${name} split" min="0" max="${Lm.all}" value="${Lm.cut}" onchange="tmSetSplit(${l},this.value)"><span class="small muted">of the ${Lm.all}, names included</span>${L.split!=null?` <span class="link small" onclick="tmSetSplit(${l},'')">the book’s</span>`:''}</div></div>`:''}
    <button class="btn big" onclick="shClose()">Done</button>`;
  const c=m.firstElementChild;
  if(m.style.display==='flex'&&c&&c.id==='tmLsCard'&&c.dataset.l===String(l))c.innerHTML=html;
  else{m.innerHTML=`<div class="modal-card" id="tmLsCard" data-l="${l}">${html}</div>`;m.style.display='flex';}
}
/* Every change to the schedule: the live lesson follows it and the day's set is worked out again. The card is drawn
   again only once the cursor has left its fields (tmSetLeave), so that going from one date to the next does not take
   the field away from under the click. */
let TM_SET_DIRTY=false, TM_SET_T=0;
function tmEdited(l){
  try{tmFollow(1);}catch(e){} save(); tmDayRefresh(); TM_SET_DIRTY=true;
  if(l&&document.getElementById('tmLsCard'))tmLessonSheet(l);     /* the split moved: its sheet shows the new counts */
  tmSetLeave();
}
/* a button of the card was pressed: nothing is being typed, so the card is drawn again at once */
function tmSetDrawn(){clearTimeout(TM_SET_T);TM_SET_DIRTY=false;if(view==='set')renderSet();}
function tmSetLeave(){
  clearTimeout(TM_SET_T);
  TM_SET_T=setTimeout(()=>{const a=document.activeElement;if(a&&a.tagName==='INPUT'&&a.closest&&a.closest('#termCard'))return;if(!TM_SET_DIRTY)return;TM_SET_DIRTY=false;if(view==='set'){const y=window.scrollY;renderSet();window.scrollTo(0,y);}},0);
}
/* What a date field holds when it is left: a day, '' when it was emptied, or null when it should be left as it was (a
   date typed half-way, or a year no term is in). `x` is the field, or the day itself as text. */
function tmFieldDay(x){
  if(typeof x==='string'||x==null)return tmIsDay(x)?x:'';
  const v=x.value||''; if(!v)return x.validity&&x.validity.badInput?null:'';
  return tmIsDay(v)&&v>='2000-01-01'&&v<='2099-12-31'?v:null;
}
function tmSetDate(l,k,x){
  const L=tmGet().lessons[l];if(!L)return; const v=tmFieldDay(x);
  if(v===null){if(x&&x.tagName)x.value=tmIsDay(L[k])?L[k]:'';return;}       /* not a date: the field goes back to what is stored */
  if((L[k]||'')===v)return;
  if(v)L[k]=v;else delete L[k]; tmEdited();
}
function tmSetField(k,x){
  const T=tmGet();
  if(k==='name'){const n=String(x||'').trim().slice(0,60);if(n===(T.name||''))return;T.name=n;tmEdited();return;}
  const v=tmFieldDay(x); if(v===null){TM_SET_DIRTY=true;tmSetLeave();return;}
  if((T[k]||'')===v)return; T[k]=v; tmEdited();
}
/* the review sweep's first or last day. A new sweep covers the lessons whose test comes before its first day (every
   lesson, if none does); emptying both days takes it away. */
function tmSetSweep(k,x){
  const T=tmGet(), v=tmFieldDay(x); if(v===null){TM_SET_DIRTY=true;tmSetLeave();return;}
  const sw=(T.sweeps||[])[0]||{from:'',to:''}; if((sw[k]||'')===v)return;
  sw[k]=v; sw.own=1;                     /* his own days now: start-up leaves them alone (tmSeedSweeps) */
  const ls=Object.keys(T.lessons||{}).map(Number).sort((a,b)=>a-b);
  if(sw.lo==null&&ls.length){const before=ls.filter(l=>tmIsDay(T.lessons[l].test)&&sw.from&&T.lessons[l].test<sw.from);sw.lo=ls[0];sw.hi=before.length?before[before.length-1]:ls[ls.length-1];}
  T.sweeps=sw.from||sw.to?[sw]:[];
  tmEdited();
}
function tmSetNum(k,v,min,max,def){const n=parseInt(v);tmGet()[k]=Math.min(max,Math.max(min,isNaN(n)?def:n));tmEdited();}
/* the split point: the first so many of the lesson's words are 生詞一; empty gives the book's own split back */
function tmSetSplit(l,v){const L=tmGet().lessons[l];if(!L)return;const n=parseInt(v);if(v===''||isNaN(n))delete L.split;else L.split=Math.max(0,n);tmEdited(l);}
/* a lesson with no date and no word started can leave the schedule again */
function tmCanDrop(l){const L=tmGet().lessons[l]||{};if(['d1','d2','wb','test'].some(k=>tmIsDay(L[k])))return false;return !(LESSON_WORDS[l]||[]).some(w=>tmWordSt(w.id));}
function tmAddLesson(){const T=tmGet(),ks=Object.keys(T.lessons).map(Number);const l=ks.length?Math.max(...ks)+1:shLesson();T.lessons[l]={};tmEdited();tmSetDrawn();}
function tmDropLesson(){const T=tmGet(),ks=Object.keys(T.lessons).map(Number);if(!ks.length)return;const l=Math.max(...ks);if(!tmCanDrop(l))return;delete T.lessons[l];tmEdited();tmSetDrawn();}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
