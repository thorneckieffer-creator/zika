/* 口試 and the 口頭報告: three minutes on the lesson, with the patterns and words he means to use (v118). Prefix ex*. He picks them, ticks
   each off as he uses it, and hears himself afterwards. The recording is in the page's memory and nowhere else: it is never sent, and it
   is gone when he leaves. A full-screen drill (DRILL_SCREENS.exam, js/drills.js). */
const EX_TIME=180;
let EX={step:'pick',ln:0,g:new Set(),v:new Set(),used:new Set(),left:EX_TIME,clock:null};
const exPts=()=>GRAMMAR[EX.ln]||[], exWords=()=>WORDS.filter(w=>w.l===EX.ln&&!isName(w));
function exOpen(){drillMode='exam';dq=null;exLesson(EX.ln||shLesson());EX.step='pick';go('drill');}
function exExit(){exHalt();recDrop();drillMode=null;go('drill');}
/* another tab: what he said stops here, and the recording goes with the screen */
function exLeave(){if(EX.step==='talk')exStop();recDrop();}
/* another lesson starts with three patterns and five words drawn by chance, as the real one asks for at least */
function exLesson(ln){if(ln!==EX.ln){EX.ln=ln;exDraw();}else if(view==='drill')renderDrill();}
function exDraw(){EX.g=new Set(shuf(exPts()).slice(0,3).map(p=>p.id));EX.v=new Set(shuf(exWords()).slice(0,5).map(w=>w.id));if(view==='drill'&&drillMode==='exam')renderDrill();}
function exPick(k,id){const s=EX[k];if(s.has(id))s.delete(id);else s.add(id);const y=scrollY;renderDrill();window.scrollTo(0,y);}
function exUse(id){if(EX.used.has(id))EX.used.delete(id);else EX.used.add(id);const b=document.querySelector(`#vDrill [data-x="${id}"]`);if(b){b.classList.toggle('on',EX.used.has(id));b.setAttribute('aria-pressed',EX.used.has(id));}const s=document.querySelector('#vDrill .ex-say');if(s)s.textContent=exSaid();}
const exSaid=()=>{const t=EX_TIME-EX.left, n=EX.used.size;return `You spoke for ${exTime(t)}${t>=EX_TIME?', the full three minutes':''}${n?` and ticked ${n}`:''}.`;};
/* The clock and the recording start together and stop together: on Stop, when the time is up, and when he leaves the screen. Without the
   microphone the clock runs alone. */
function exGo(){
  if(!EX.g.size&&!EX.v.size){toast('Pick a pattern or a word first');return;}
  exHalt(); recDrop(); EX.step='talk'; EX.left=EX_TIME; EX.used=new Set(); const t=EX.run={};
  recStart().then(()=>{if(EX.run!==t||EX.step!=='talk'||drillMode!=='exam')return;
    EX.clock=setInterval(()=>{EX.left--;const el=document.getElementById('examClock');if(el)el.textContent=exTime(EX.left);if(EX.left%30===0)sdTouch();   /* he is talking, and touches nothing */
      if(EX.left<=0||!el||view!=='drill')exStop();},1000);renderDrill();});
  renderDrill(); window.scrollTo(0,0);
}
function exHalt(){if(EX.clock)clearInterval(EX.clock);EX.clock=null;EX.run=null;}
function exStop(){exHalt();EX.left=Math.max(0,EX.left);EX.step='done';if(recState&&recState.rec)recStop();else{if(!(recState&&recState.err))recDrop();if(view==='drill')renderDrill();}}   /* the microphone may still be on its way */
const exTime=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
function exRows(on){
  const chip=(k,id,zh,d)=>`<button type="button" class="ex-i${on?(EX.used.has(id)?' on':''):EX[k].has(id)?' on':''}" aria-pressed="${on?EX.used.has(id):EX[k].has(id)}" data-x="${id}" onclick="${on?`exUse('${id}')`:`exPick('${k}','${id}')`}"><span class="zh" lang="zh-Hant">${esc(zh)}</span>${d?`<small>${esc(d)}</small>`:''}</button>`;
  const g=exPts().filter(p=>!on||EX.g.has(p.id)), v=exWords().filter(w=>!on||EX.v.has(w.id));
  return `${g.length?`<div class="lab">Patterns</div><div class="ex-g">${g.map(p=>chip('g',p.id,gqName(p),gramRowText(p).en)).join('')}</div>`:''}${v.length?`<div class="lab">Words</div><div class="ex-g ex-v" data-peek>${v.map(w=>chip('v',w.id,dcHead(w.t))).join('')}</div>`:''}`;
}
function exRender(){
  const el=document.getElementById('vDrill'), L=Object.keys(GRAMMAR).map(Number).filter(l=>l<=Math.max(shLesson(),EX.ln)).sort((a,b)=>a-b), i=L.indexOf(EX.ln), step=(j,t)=>L[j]?`<button class="btn sm ghost" type="button" onclick="exLesson(${L[j]})" aria-label="${t}: ${esc(lnLabel(L[j]))}">${t==='before'?'‹':'›'}</button>`:'';
  const top=`<div class="rev-top"><span class="qtype">口試 Speaking exam</span><span class="qprog"><span class="link" role="button" tabindex="0" onclick="exExit()">${EX.step==='talk'?'exit':'← drills'}</span></span></div>`;
  const err=recState&&recState.err?`<div class="small ex-err">${esc(recState.err)} The clock runs without it.</div>`:'', name=`<b>${esc(lnLabel(EX.ln))}</b> <span class="muted small">${esc(LESSON_TITLES[EX.ln]||'')}</span>`;
  if(EX.step==='pick'){
    const a=shAbout('exam','口試 · Speaking exam','<p>Three minutes on the lesson’s topic, with at least three of its patterns and five of its words: the MTC’s oral format, and good for a 口頭報告, a talk you prepare. Pick what you want to use, tick each off while you talk, then listen to yourself. Press and hold a word for its entry. The recording stays on this device and is gone when you leave the screen.</p>');
    el.innerHTML=top+`<div class="card ex"><div class="row spread"><span>${step(i-1,'before')}</span><span class="ex-l">${name}${a.q}</span><span>${step(i+1,'after')}</span></div>${a.note}
      ${exRows(false)}</div><div class="qfoot wp-foot"><button class="btn ghost" onclick="exDraw()">Pick for me</button><button class="btn" onclick="exGo()">Start · 3 minutes</button></div>`; return;
  }
  if(EX.step==='talk'){
    el.innerHTML=top+`<div class="card ex"><div class="row spread ex-top"><span>${name}</span><span class="clock" id="examClock">${exTime(EX.left)}</span></div>${err}${exRows(true)}</div>
      <div class="qfoot wp-foot"><button class="btn rec-on" onclick="exStop()">■ Stop</button></div>`; return;
  }
  el.innerHTML=top+`<div class="card ex ex-done"><div class="row spread"><span>${name}</span></div><div class="ex-say">${exSaid()}</div>
    ${recState&&recState.url?`<audio controls src="${recState.url}"></audio>`:err||`<div class="small muted">${recState&&recState.rec?'…':'No recording.'}</div>`}${exRows(true)}</div>
    <div class="qfoot wp-foot"><button class="btn ghost" onclick="EX.step='pick';renderDrill()">Change the list</button><button class="btn" onclick="exGo()">Again</button></div>`;
}
DRILL_SCREENS.exam={start:exOpen,render:exRender};
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
