/* Settings and its panels, export and import. renderSet still builds the page in the steps the versions added
   (docs/roadmap.md: build Settings directly). */

/* ---- SETTINGS ---- */
function renderSet(){
    const s=S.settings;
  document.getElementById('vSet').innerHTML=`
  ${bkPanel()}
  <div class="card"><div class="lab">Card types</div>
    ${MODES.map(m=>`<div class="set-row"><div><b>${MODE_LABEL[m]}</b><div class="d">${m==='rec'?'see the 字 → recall meaning + pinyin + tones':'see the English → recall the 字, its pinyin and its tones'}</div></div>
      <button class="tgl ${s.modes[m]?'on':''}" onclick="S.settings.modes.${m}=!S.settings.modes.${m};save();renderSet();badge()"><i></i></button></div>`).join('')}
    <div class="set-row"><div><b>Include names</b><div class="d">people like 陳月美 — off by default</div></div>
      <button class="tgl ${s.includeNames?'on':''}" onclick="S.settings.includeNames=!S.settings.includeNames;save();renderSet();badge()"><i></i></button></div>
  </div>
  <div class="card"><div class="lab">Paper</div>
    <div class="set-row"><div><b>Day-1 paper reps</b><div class="d">boxes per new character on the 田字格 sheet; day 2 tapers to 5, day 3 to 1</div></div>
      <input type="number" min="1" max="100" value="${s.writeTarget}" onchange="S.settings.writeTarget=Math.max(1,parseInt(this.value)||20);save()"></div>
  </div>
  <div class="card"><div class="lab">Audio & strokes</div>
    <div class="set-row"><div><b>Audio source</b><div class="d">Taiwanese voice = your device's zh-TW voice (Google 國語（臺灣）in Chrome, 美佳 Mei-Jia on Apple). Recording = bundled neural audio — works offline but mainland-accented.</div></div>
      <select class="vsel" onchange="S.settings.audioSrc=this.value;save()">
        <option value="auto" ${(s.audioSrc||'auto')==='auto'?'selected':''}>Auto — Taiwanese voice when available</option>
        <option value="system" ${s.audioSrc==='system'?'selected':''}>Taiwanese system voice only</option>
        <option value="bundled" ${s.audioSrc==='bundled'?'selected':''}>Bundled recording (offline)</option>
      </select></div>
    <div class="set-row"><div><b>Pronunciation voice</b><div class="d">in Chrome, pick “Google 國語（臺灣）” — Google-quality Taiwanese female Mandarin</div></div>
      <div class="row"><select class="vsel" onchange="S.settings.voiceName=this.value;save()">
        <option value="">Auto — best available</option>
        ${VOICES.slice().sort((a,b)=>rankVoice(b)-rankVoice(a)).map(v=>`<option value="${esc(v.name)}" ${S.settings.voiceName===v.name?'selected':''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}
      </select><button class="btn ghost sm" onclick="speakText('歡迎你來臺灣')">Test</button></div></div>
    <div class="set-row"><div><b>Auto-play on reveal</b><div class="d">hear every word when the answer shows</div></div>
      <button class="tgl ${s.autoplayAudio?'on':''}" onclick="S.settings.autoplayAudio=!S.settings.autoplayAudio;save();renderSet()"><i></i></button></div>
    <div class="set-row"><div><b>Audio speed</b><div class="d">applies to both the Taiwanese voice and the bundled recordings</div></div>
      <div class="row"><input type="range" min="60" max="120" value="${Math.round((s.audioSpeed||0.9)*100)}" oninput="S.settings.audioSpeed=this.value/100;save();this.nextElementSibling.textContent=this.value+'%'"><b>${Math.round((s.audioSpeed||0.9)*100)}%</b></div></div>
    ${awRow()}
    <div class="set-row"><div><b>Stroke-order animations</b><div class="d">writing-card answers draw themselves stroke by stroke</div></div>
      <button class="tgl ${s.strokeAnim?'on':''}" onclick="S.settings.strokeAnim=!S.settings.strokeAnim;save();renderSet()"><i></i></button></div>
    <div class="set-row"><div><b>Pinyin under sentences</b><div class="d">tone-colored pinyin on grammar examples and drill answers</div></div>
      <button class="tgl ${s.showPy!==false?'on':''}" onclick="S.settings.showPy=S.settings.showPy===false?true:false;save();renderSet()"><i></i></button></div>
    <div class="set-row"><div><b>Character stories</b><div class="d">component breakdown (女＋馬＝媽) on card answers; full etymology in the Brain</div></div>
      <button class="tgl ${s.showComp!==false?'on':''}" onclick="S.settings.showComp=S.settings.showComp===false?true:false;save();renderSet()"><i></i></button></div>
    <div class="set-row"><div><b>Usage phrases</b><div class="d">short phrases and sentences that use the word, on card answers; tap one to hear it</div></div>
      <button class="tgl ${s.usageCards!==false?'on':''}" onclick="S.settings.usageCards=S.settings.usageCards===false?true:false;save();renderSet()"><i></i></button></div>
    <div class="set-row"><div><b>Sentence hint on write cards</b><div class="d">before you answer a write card, show its sentence with the word left blank (我下個月要＿到學校附近。)</div></div>
      <button class="tgl ${s.usageHint===true?'on':''}" onclick="S.settings.usageHint=S.settings.usageHint!==true;save();renderSet()"><i></i></button></div>
  </div>
  `;
  /* Confidence card first */
  try{ document.getElementById('vSet').insertAdjacentHTML('afterbegin',confPanel()); }catch(e){}
  /* Cloud sync card first, Look & feel card last */
  try{const v=document.getElementById('vSet');v.insertAdjacentHTML('afterbegin',syncPanel());v.insertAdjacentHTML('beforeend',polishPanel());}catch(e){}
  /* Grammar in the queue card last */
  try{document.getElementById('vSet').insertAdjacentHTML('beforeend',gramSetPanel());}catch(e){}
  /* Card strategy card after the second .card */
  try{const v=document.getElementById('vSet');const conf=v.querySelector('.card:nth-of-type(2)');(conf||v.firstElementChild).insertAdjacentHTML('afterend',cardStratPanel());}catch(e){}
  /* Leeches row, retention wording (helper: early return) */
  renderSetLeeches();
  /* keyboard hint line last */
  try{document.getElementById('vSet').insertAdjacentHTML('beforeend',`<div class="small muted" style="text-align:center;margin:4px 0 8px">Press <kbd>?</kbd> anywhere for keyboard shortcuts · look-up links on every card back: 萌典 · MDBG · Pleco · Skritter</div>`);}catch(e){}
  /* Audio source wording, Bundled voice row (helper: early return) */
  renderSetVoices();
  /* iPad / Term schedule / Offline cards first, drop the grammar card's own allowance row (it is in Card strategy), drop empty cards, order */
  try{
  const v=document.getElementById('vSet');
  v.insertAdjacentHTML('afterbegin',ipadPanel()+termPanel()+offlinePanel());
  [...v.querySelectorAll('.set-row')].forEach(r=>{const b=r.querySelector('b');if(b&&b.textContent.trim()==='New grammar cards per day'&&!r.closest('#stratCard'))r.remove();});
  /* cards with nothing left go too */
  [...v.querySelectorAll('.card')].forEach(c=>{if(c.id!=='termCard'&&!c.querySelector('.set-row')&&!c.querySelector('.istep')&&!c.querySelector('button')&&!c.querySelector('.confrow'))c.remove();});
}catch(e){}
  /* the sources the app stands on, and their licences */
  try{document.getElementById('vSet').insertAdjacentHTML('beforeend',`<div class="card" id="aboutCard"><div class="lab">About</div>
    <div class="small" style="line-height:1.55">
      <p style="margin:0 0 8px">${esc((typeof LEVELS!=='undefined'&&LEVELS.src)||'').replace(/https?:\/\/\S+?(?=,)/,'<a class="link" href="https://coct.naer.edu.tw/page.jsp?ID=41" target="_blank" rel="noopener">coct.naer.edu.tw</a>').replace('CC BY 4.0','<a class="link" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>')}</p>
      <p style="margin:0 0 8px">Dictionary: <a class="link" href="https://cc-cedict.org/wiki/" target="_blank" rel="noopener">CC-CEDICT</a> (CC BY-SA 4.0). Stroke order: <a class="link" href="https://hanziwriter.org/" target="_blank" rel="noopener">Hanzi Writer</a> and Make Me a Hanzi. Scheduling: FSRS-5.</p>
      <p style="margin:0" class="muted">Word lists follow <i>A Course in Contemporary Chinese</i> (NTNU MTC). A personal study tool, not affiliated with NTNU, the publisher or the TOCFL.</p></div></div>`);}catch(e){}
  /* version line last */
  try{
  document.getElementById('vSet').insertAdjacentHTML('beforeend',`<div class="small muted" style="text-align:center;margin:0 0 8px">字卡 v${APP_VERSION} · ${WORDS.length} words · ${BOOKS.length} books · this device: ${esc(DEVICE.name)}</div>`);
}catch(e){}
  /* Look rows, You card first */
  try{
  const v=document.getElementById('vSet'), ln=shLesson();
  const cards=[...v.querySelectorAll('.card')], look=cards.find(c=>/^Look & feel/.test(((c.querySelector('.lab')||{}).textContent||'').trim()));
  const a=ACCENTS[S.settings.accent]?S.settings.accent:'classic', z=S.settings.zhFont||'sans', pal=S.settings.palette==='clean'?'clean':'paper';
  const rows=`<div class="set-row"><div><b>Palette</b><div class="d">Paper is the warm original; Clean is neutral white and grey. Both have a day and a night side</div></div>
      <div class="seg">${Object.keys(PALETTES).map(k=>`<button class="${pal===k?'on':''}" onclick="shSetLook('palette','${k}')">${PALETTES[k]}</button>`).join('')}</div></div>
    <div class="set-row"><div><b>Accent colour</b><div class="d">buttons, links and the active tab. Classic is ink and tea green; follows you to your other devices</div></div>
      <div class="swatches">${Object.keys(ACCENTS).map(k=>`<button class="swatch${a===k?' on':''}" style="background:${ACCENTS[k]}" title="${k}" aria-label="${k}" onclick="shSetLook('accent','${k}')"></button>`).join('')}</div></div>
    <div class="set-row"><div><b>Character style</b><div class="d">the face study characters are shown in: a clean sans, the textbook’s 明體, or 楷體, which is closest to handwriting</div></div>
      <div class="seg">${Object.keys(ZH_FONTS).map(k=>`<button class="${z===k?'on':''}" onclick="shSetLook('zhFont','${k}')">${ZH_FONTS[k]}</button>`).join('')}</div></div>`;
  if(look)look.insertAdjacentHTML('beforeend',rows);
  v.insertAdjacentHTML('afterbegin',`<div class="card" id="youCard"><div class="lab">You</div>
    <div class="set-row"><div><b>${shName()?esc(shName()):'Your name'}</b><div class="d">Book ${bookOf(ln)} · Lesson ${lnInBook(ln)} · ${esc(LESSON_TITLES[ln]||'')}</div></div>
      <button class="btn sm ghost" onclick="shCourse()">Change</button></div>
    ${look?'':rows}</div>`);
}catch(e){console.error(e);}
  setGroups(document.getElementById('vSet'));
}
/* the page in its five groups (SET_GROUPS), each under its heading, the cards in the order the group lists them; the
   keyboard line and the version line stay last */
function setGroups(v){
  const cards=[...v.querySelectorAll(':scope > .card')], tails=[...v.children].filter(x=>!x.classList.contains('card'));
  const place=c=>{const l=c.querySelector('.lab');const t=l?l.textContent.trim():'';for(let g=0;g<SET_GROUPS.length;g++){const i=SET_GROUPS[g][1].findIndex(k=>t.startsWith(k));if(i>=0)return [g,i];}return [1,99];};
  const at=new Map(cards.map(c=>[c,place(c)]));
  cards.sort((a,b)=>at.get(a)[0]-at.get(b)[0]||at.get(a)[1]-at.get(b)[1]);
  let g=-1; cards.forEach(c=>{const p=at.get(c);if(p[0]!==g){g=p[0];v.insertAdjacentHTML('beforeend',`<h2 class="setgrp">${SET_GROUPS[g][0]}</h2>`);}v.appendChild(c);});
  tails.forEach(x=>v.appendChild(x));
}
/* a function of its own, so that its `if(!strat)return;` ends only this step */
function renderSetLeeches(){try{
  const v=document.getElementById('vSet'); const strat=[...v.querySelectorAll('.card')].find(c=>/Card strategy/.test(c.textContent)); if(!strat)return;
  const L=leechList();
  strat.insertAdjacentHTML('beforeend',`<div class="set-row"><div><b>Leeches</b><div class="d">A word missed 4 times goes to the hard list and tonight’s paper; missed 7 times it is parked here until you un-park it. ${L.length?'':'None parked.'}</div></div>
    <div class="row" style="gap:4px;flex-wrap:wrap;justify-content:flex-end">${L.map(c=>`<button class="btn ghost sm zh" onclick="leechUnpark('${c}')" title="un-park">${esc(byId[c.split(':')[0]].t)} ↩</button>`).join('')}</div></div>`);
}catch(e){}}
/* a function of its own, so that its `if(!sel)return;` ends only this step */
function renderSetVoices(){try{
  const sel=document.querySelector('#vSet select[onchange*="audioSrc"]'); if(!sel)return;
  sel.options[0].textContent='Auto — bundled Taiwan voice, system voice as fallback';
  sel.options[2].textContent='Bundled Taiwan voice only (offline)';
  const row=sel.closest('.set-row'), d=row.querySelector('.d');
  if(d)d.textContent='The bundled voices are Microsoft’s zh-TW neural voices, pre-rendered for every word and every character at a slightly slow pace — full tones, Taiwan readings (垃圾 lèsè). They work offline once stored on the device.';
  if(d)d.insertAdjacentHTML('beforeend',' <a href="voice.html" style="color:var(--blue);white-space:nowrap">Record your own voice ↗</a>');
  const voices=Object.keys(VOICE_PACKS).filter(v=>VOICE_OK[v]);
  if(voices.length>1)row.insertAdjacentHTML('beforebegin',`<div class="set-row"><div><b>Bundled voice</b><div class="d">Tap a voice to switch and hear a sample; the choice follows you to your other devices.</div></div>
    <div class="row" style="gap:4px;flex-wrap:wrap;justify-content:flex-end">${voices.map(v=>`<button class="btn sm ${voiceId()===v?'':'ghost'}" onclick="setVoice('${v}')">${VOICE_PACKS[v].name} · ${VOICE_PACKS[v].who}</button>`).join('')}</div></div>`);
}catch(e){}}
/* A manual export says when it was made and on which device (zika-progress-2026-12-14-iPhone.json), so that three
   devices' copies cannot be taken for one another. The automatic backup file is another thing and keeps its one
   name, zika-progress.json, always (js/backup.js): a nightly job of Thorne's finds it by that name. */
function exportName(){
  const dev=String(DEVICE.name||'').replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'').slice(0,30)||'device';
  return 'zika-progress-'+dkey(new Date())+'-'+dev+'.json';
}
function exportData(){
  const blob=new Blob([JSON.stringify(S,null,1)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download=exportName();a.click();
}
function importData(inp){
  const f=inp.files[0];if(!f)return;
  const r=new FileReader();
  r.onload=()=>{
    let p=null; try{p=JSON.parse(r.result);}catch(e){}
    if(!p||!p.cards||typeof p.cards!=='object'){alert('That file does not look like a progress export.');return;}
    const linked=typeof SYNC!=='undefined'&&SYNC.code;
    if(!confirm('Replace the progress on this device with this file?'+(linked?' Cloud sync is on, so every linked device will receive it too.':'')))return;
    const keep={}; LOCAL_SETTINGS.concat(STRICT_LOCAL).forEach(k=>{if(S.settings&&k in S.settings)keep[k]=S.settings[k];});
    p.settings=Object.assign({},S.settings,p.settings||{},keep);   /* anything the file lacks keeps this device's value */
    delete p._app; delete p._savedAt;
    S=p; DECK_EMPTY_OK=true; normalizeState(); undoStack.length=0; rq=null; cur=null; fbReplaced();
    save(); alert('Imported ✓'); renderSet(); badge();
  };
  r.readAsText(f);
}
function polishPanel(){
  const s=S.settings, th=s.theme||'auto';
  return `<div class="card"><div class="lab">Look & feel</div>
    <div class="set-row"><div><b>Appearance</b><div class="d">Auto follows the system's light/dark setting; the ☾ button in the header picks one explicitly.</div></div>
      <select class="vsel" onchange="S.settings.theme=this.value;save();applyTheme(this.value);if(view==='brain')renderBrain();">
        <option value="auto" ${th==='auto'?'selected':''}>Auto (system)</option><option value="light" ${th==='light'?'selected':''}>Day</option><option value="dark" ${th==='dark'?'selected':''}>Night</option>
      </select></div>
    <div class="set-row"><div><b>Haptics</b><div class="d">a tap on correct, a double tap on Again. Android and desktop browsers with vibration; iPadOS does not expose vibration to web apps.</div></div>
      <button class="tgl ${s.haptics!==false?'on':''}" onclick="S.settings.haptics=S.settings.haptics===false?true:false;save();renderSet();haptic('good')"><i></i></button></div>
    <div class="set-row"><div><b>Animations</b><div class="d">card reveals, grade flashes, confetti when a session ends</div></div>
      <button class="tgl ${s.anim!==false?'on':''}" onclick="S.settings.anim=S.settings.anim===false?true:false;save();renderSet()"><i></i></button></div>
  </div>`;
}
/* Card strategy: how the ladder works, in three lines, and the numbers that steer it: the day's ceiling, the older
   books' daily cap and the crash course's intake onto the ladder; then the grammar cards' allowance and FSRS's
   retention, which only the older books and the grammar cards use. */
function cardStratPanel(){
  const s=S.settings, T=tmGet();
  const row=(t,d,ctrl)=>`<div class="set-row"><div><b>${t}</b><div class="d">${d}</div></div>${ctrl}</div>`;
  const num=(k,min,max,def,label)=>`<input type="number" aria-label="${label}" min="${min}" max="${max}" value="${s[k]??def}" onchange="const v=parseInt(this.value);S.settings.${k}=Math.min(${max},Math.max(${min},isNaN(v)?${def}:v));save();badge()">`;
  return `<div class="card" id="stratCard"><div class="lab">Card strategy</div>
    <div class="strat3">
      <p><b>The ladder.</b> Every word of the term is written from its pinyin: ✓ moves it up a rung (1, 1, 1, 3, 7, 14, 28 days), ~ brings it back tomorrow, ✗ starts it again. A write anywhere in the app counts, once a day.</p>
      <p><b>The ceiling.</b> A day holds at most ${T.cap||TM_CAP} writes; the rest moves to tomorrow, a 聽寫 or a test next always first.</p>
      <p><b>The older books.</b> ${esc(tmOlderName())} stay on FSRS, ${oldCap()} a day in Catch-up, the most-forgotten first; the crash-course words you could not write join the ladder there, ${s.crashIntake??5} a day.</p>
    </div>
    ${row('Most writes in a day','the ceiling of the day’s set',`<input type="number" aria-label="Daily ceiling" min="20" max="400" value="${T.cap||TM_CAP}" onchange="tmSetNum('cap',this.value,20,400,${TM_CAP});renderSet()">`)}
    ${row('Older books a day',esc(tmOlderName())+' and the grammar cards, most-forgotten first; the rest waits for the next day',num('oldCap',0,200,15,'Older books a day'))}
    ${row('Crash-course words onto the ladder','a day, in Catch-up, once today’s set is done; 0 stops them',num('crashIntake',0,60,5,'Crash-course intake'))}
    ${row('Class words a day','words your teacher used in class beyond the textbook, into My words once today’s set is done, newest class first; read and listen, never in Today’s numbers; 0 stops them',num('classIntake',0,50,5,'Class words a day'))}
    ${row('Core 1000 words a day','words of TOCFL levels 1–3 the course does not teach, into My words once today’s set is done, most frequent first; read and listen, never written; 0 stops them',num('coreIntake',0,50,5,'Core 1000 words a day'))}
    ${row('New grammar cards a day','cloze cards; the Grammar tab decides which lessons are in',num('newGramPerDay',0,30,4,'New grammar cards a day'))}
    ${row('Desired retention','the older books and the grammar cards only; 85–90% is the sweet spot, 95% roughly doubles their load',`<div class="row"><input type="range" min="80" max="97" value="${Math.round((s.retention||0.9)*100)}" aria-label="Desired retention" onchange="S.settings.retention=this.value/100;save()" oninput="this.nextElementSibling.textContent=this.value+'%'"><b>${Math.round((s.retention||0.9)*100)}%</b></div>`)}
  </div>`;
}

/* ---- 2. preload ---- */
async function preloadOffline(btn){
  const say=t=>{if(btn)btn.textContent=t;const s=document.getElementById('preStat');if(s)s.textContent=t;};
  try{
    say('Loading voice pack…'); const ok=await loadPack(); if(!ok)throw new Error('voice pack');
    say('Loading stroke data…'); await loadStrokes(); await ensureHW();
    if('caches' in window){try{const c=await caches.open('zika-assets-v1'),f='assets/'+VOICE_PACKS[APACK_ID||'f'].file;await c.addAll([f+'.pack',f+'-index.json','assets/strokes.json?v=2','assets/hanzi-writer.min.js']);if(!(await c.match(DC.url)))await c.add(DC.url);}catch(e){}}
    S.settings.preloadedAt=Date.now(); save(); say('Ready offline ✓'); toast('Voice pack, strokes and dictionary are stored on this device');
  }catch(e){say('Could not preload — try on wifi');}
}
function offlinePanel(){
  const at=S.settings.preloadedAt;
  return `<div class="card" id="offlineCard"><div class="lab">Offline & audio</div>
    <div class="set-row"><div><b>Store the voice pack, strokes and dictionary on this device</b><div class="d">About 25 MB once, on Wi-Fi. After that every word and character speaks, stroke order plays and the dictionary opens with no connection — including on the MRT. Switching the bundled voice needs one more download. <span id="preStat">${at?'Ready offline ✓ · '+ago(at):'Not stored yet'}</span></div></div>
      <button class="btn sm ${at?'ghost':''}" onclick="preloadOffline(this)">${at?'Refresh':'Download now'}</button></div></div>`;
}
/* ---- 1. iPad card ---- */
function ipadPanel(){
  const linked=!!SYNC.code, ios=(typeof isIOS==='function')&&isIOS(), standalone=(typeof isStandalone==='function')&&isStandalone();
  const step=(n,t,d,done)=>`<div class="istep ${done?'done':''}"><span class="in">${done?'✓':n}</span><div><b>${t}</b><div class="small muted">${d}</div></div></div>`;
  if(!ios){ /* the Mac side */
    return `<div class="card" id="ipadCard"><div class="lab">Set up your iPhone or iPad</div>
      ${step(1,'Generate a sync code on this Mac','Settings → Cloud sync → Generate. The code is just a room name; the Mac’s deck becomes the shared one.',linked)}
      ${step(2,'Scan the QR code with the iPhone or iPad camera','It opens the app in Safari already linked to this deck. If it asks which copy wins, pick <b>Mac</b>.',false)}
      ${step(3,'Add it to the Home Screen','In Safari: Share ↑ → Add to Home Screen. The Home Screen app keeps its own storage — open it once and tap <b>Paste</b> (the code is copied for you).',false)}
      ${step(4,'Download the voice pack on that device','Settings → Offline & audio → Download now, on Wi-Fi. Then it works on the MRT.',false)}
      ${linked?`<div class="row" style="gap:12px;align-items:flex-start;margin-top:8px;flex-wrap:wrap"><div class="qrbox">${qrSvg(syncLink(),4)}</div><div class="small muted" style="flex:1;min-width:200px">Code <b style="font-size:var(--fs2);color:var(--ink)">${esc(SYNC.code)}</b><br>Point the camera here, or <span class="link" onclick="fbCopyLink()">copy the link</span> and AirDrop it.<br><br>Status: ${esc(SYNC_LABEL[SYNC.status]||SYNC.status)}${SYNC.remoteDev&&SYNC.remoteDev!==DEVICE.name?` · last write from <b>${esc(SYNC.remoteDev)}</b> ${esc(ago(SYNC.remoteAt))}`:''}</div></div>`:`<div class="row" style="gap:4px;margin-top:8px"><button class="btn sm" onclick="fbNewCode();renderSet()">Generate the code</button></div>`}
    </div>`;
  }
  /* the iPad side */
  const kind=guessDevice();
  return `<div class="card" id="ipadCard"><div class="lab">This ${esc(kind)}</div>
    ${step(1,'Linked to the shared deck',linked?'Code <b>'+esc(SYNC.code)+'</b> · '+esc(SYNC_LABEL[SYNC.status]||SYNC.status):'Scan the QR code on the Mac (Settings → Set up your iPhone or iPad), or paste the code below.',linked)}
    ${linked?'':`<div class="row" style="gap:4px;margin:4px 0 8px"><input id="ipadCodeInp" class="search" style="margin:0;width:160px;padding:8px 8px;font-size:var(--fs1)" placeholder="zika-xxxxxx" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="btn sm" onclick="fbSetCode(document.getElementById('ipadCodeInp').value)">Link</button><button class="btn ghost sm" onclick="fbPasteCode('ipadCodeInp')">Paste</button></div>`}
    ${step(2,'On the Home Screen',standalone?'You’re in the Home Screen app.':'In Safari: Share ↑ → Add to Home Screen. Open it from there; it keeps its own storage, so paste the code once more if it asks.',standalone)}
    ${step(3,'Voice pack stored for offline',S.settings.preloadedAt?'Ready ✓':'Settings → Offline & audio → Download now, on Wi-Fi.',!!S.settings.preloadedAt)}
    ${step(4,'Device name',DEVICE.name===kind?'Shows as '+esc(kind)+' on your other devices.':'Showing as '+esc(DEVICE.name)+' — set it to '+esc(kind)+' in Cloud sync → This device.',DEVICE.name===kind)}
  </div>`;
}
/* ---- the term schedule: a plain table of dates ---- */
function termPanel(){
  const T=tmGet(), M=tmM(), today=tmToday(), sw0=(T.sweeps||[])[0];
  /* a date is taken when the field is left (or Enter), never while it is being typed: Chrome reports a "change" after every
     key that happens to leave a whole date in the field */
  const date=(v,js,label)=>`<input type="date" class="tsd" aria-label="${label}" value="${tmIsDay(v)?v:''}" min="2000-01-01" max="2099-12-31" onblur="${js}" onkeydown="if(event.key==='Enter')this.blur()">`;
  const num=(v,min,max,js,label)=>`<input type="number" aria-label="${label}" min="${min}" max="${max}" value="${v}" onchange="${js}">`;
  const row=(t,d,ctrl)=>`<div class="set-row"><div><b>${t}</b><div class="d">${d}</div></div>${ctrl}</div>`;
  const last=M.lessons.length?M.lessons[M.lessons.length-1].l:0;
  const rows=M.lessons.map(Lm=>{
    const L=T.lessons[Lm.l]||{}, n=lnInBook(Lm.l), a=Lm.sets[0].ids.length, b=Lm.sets[1].ids.length, name='Book '+bookOf(Lm.l)+' Lesson '+n;
    const cell=(k,cap)=>`<label class="tsc"><span>${cap}</span>${date(L[k],`tmSetDate(${Lm.l},'${k}',this)`,name+' '+cap)}</label>`;
    return `<div class="tsrow${Lm.test&&Lm.test<today?' past':''}" id="tsr${Lm.l}">
      <div class="tsl"><b>${esc(lnLabel(Lm.l))}</b><span>${Lm.all?a+' + '+b+' words':'not in the app yet'}</span></div>
      ${cell('d1','聽寫 1')}${cell('d2','聽寫 2')}${cell('wb','Workbook')}${cell('test','Test')}
      <label class="tsc sp"><span>生詞一 is the first</span>${Lm.all?num(Lm.cut,0,Lm.all,`tmSetSplit(${Lm.l},this.value)`,name+' split')+(L.split!=null?` <span class="link small" onclick="tmSetSplit(${Lm.l},'')">the book’s</span>`:''):'<i class="small muted">—</i>'}</label>
    </div>`;
  }).join('');
  const off=(T.off||[]).map(o=>(o[0]===o[1]?tmWhen(o[0],'1970-01-01'):tmWhen(o[0],'1970-01-01')+' – '+tmWhen(o[1],'1970-01-01'))+(o[2]?' '+o[2]:'')).join(' · ');
  return `<div class="card" id="termCard" onfocusout="tmSetLeave()"><div class="lab">Term schedule</div>
    <div class="small muted" style="margin-bottom:4px">The dates your teacher gave. Each lesson has two word sets, each with its own 聽寫. A set opens by itself so many days before its 聽寫; the day before a 聽寫 or a test its words are written once more. Every date can be changed or left empty; a set with no date opens when you open it on Today.</div>
    ${row('Name','shown on Today',`<input class="myin tsn" aria-label="Term name" value="${esc(T.name||'').replace(/"/g,'&quot;')}" placeholder="Winter term" onchange="tmSetField('name',this.value)">`)}
    ${row('Starts and ends','the ladder runs through weekends and holidays until the last day',`<div class="row" style="gap:4px;flex-wrap:wrap;justify-content:flex-end">${date(T.start,"tmSetField('start',this)",'Term starts')}${date(T.end,"tmSetField('end',this)",'Term ends')}</div>`)}
    ${row('Final exam','optional; empty until there is a date. With one, the 14 days that end two days before it are a review sweep of every lesson, and nothing is scheduled after it',date(T.final,"tmSetField('final',this)",'Final exam'))}
    ${row('Review sweep',sw0&&sw0.from?`every word of ${esc(homeSwName(sw0))} met by then is written once more between these days (twice, five days apart, if it has been missed three times); the day’s ceiling rises for it if it has to`:'optional; a window of days in which every word met so far is written once more',`<div class="row" style="gap:4px;flex-wrap:wrap;justify-content:flex-end">${date(sw0&&sw0.from,"tmSetSweep('from',this)",'Review sweep first day')}${date(sw0&&sw0.to,"tmSetSweep('to',this)",'Review sweep last day')}</div>`)}
    ${row('TOCFL test','optional; first and last day. On Today from 30 days out, and in Brain → TOCFL',`<div class="row" style="gap:4px;flex-wrap:wrap;justify-content:flex-end">${date(T.tocfl,"tmSetField('tocfl',this)",'TOCFL test first day')}${date(T.tocfl2,"tmSetField('tocfl2',this)",'TOCFL test last day')}</div>`)}
    ${row('TOCFL registration','optional; opens and closes',`<div class="row" style="gap:4px;flex-wrap:wrap;justify-content:flex-end">${date(T.tocflReg,"tmSetField('tocflReg',this)",'TOCFL registration opens')}${date(T.tocflReg2,"tmSetField('tocflReg2',this)",'TOCFL registration closes')}</div>`)}
    ${row('A set opens','days before its 聽寫: its words are new over the first of them, and the last one is the eve',num(T.lead||TM_LEAD,1,7,"tmSetNum('lead',this.value,1,7,"+TM_LEAD+")",'Lead days'))}
    <div class="tsched">${rows}</div>
    ${off?`<div class="small muted" style="margin-top:8px">No class: ${esc(off)}. The writing goes on through them.</div>`:''}
    <div class="row" style="gap:8px;margin-top:12px;flex-wrap:wrap">
      <button class="btn sm ghost" onclick="tmAddLesson()">Add a lesson</button>
      ${last&&tmCanDrop(last)?`<button class="btn sm ghost" onclick="tmDropLesson()">Remove ${esc(lnLabel(last))}</button>`:''}
    </div></div>`;
}
/* Every change to the schedule: the live lesson follows it and the day's set is worked out again. The card is drawn
   again only once the cursor has left its fields (tmSetLeave), so that going from one date to the next does not take
   the field away from under the click. */
let TM_SET_DIRTY=false, TM_SET_T=0;
function tmEdited(l){
  try{tmFollow();}catch(e){} save(); tmDayRefresh(); badge(); TM_SET_DIRTY=true;
  if(l){const row=document.getElementById('tsr'+l),Lm=tmM().lessons.find(x=>x.l===l),sp=row&&row.querySelector('.tsl span');if(sp&&Lm&&Lm.all)sp.textContent=Lm.sets[0].ids.length+' + '+Lm.sets[1].ids.length+' words';}
  tmSetLeave();
}
/* a button of the card was pressed: nothing is being typed, so the card is drawn again at once */
function tmSetDrawn(){clearTimeout(TM_SET_T);TM_SET_DIRTY=false;if(view==='set')renderSet();}
function tmSetLeave(){
  clearTimeout(TM_SET_T);
  TM_SET_T=setTimeout(()=>{const a=document.activeElement;if(a&&a.tagName==='INPUT'&&a.closest&&a.closest('#termCard'))return;if(!TM_SET_DIRTY)return;TM_SET_DIRTY=false;if(view==='set')renderSet();},0);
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
  if(v===null){TM_SET_DIRTY=true;tmSetLeave();return;}       /* not a date: the field goes back to what is stored */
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
  sw[k]=v;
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
/* Settings in five groups, each a heading over its cards (docs/design.md); a card goes by the start of its title */
const SET_GROUPS=[
  ['You and the term',['You','Term schedule','Look & feel']],
  ['Study',['Card strategy','Card types','Grammar in the queue','Paper','Confidence · shared with Notion']],
  ['Sound',['Audio & strokes','Offline & audio']],
  ['Backup and sync',['Set up your iPhone or iPad','This iPhone','This iPad','Cloud sync','Backup']],
  ['About',['About']]];
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
