/* 聽力 Listening (v73): the listening studio and TOCFL practice.

   The items are original, written at build time and checked by tools/check_listening.py into data/listening.js
   (LISTENING), which is loaded the first time a screen needs it, as data/sentences.js is. LISTENING = {items: [{id, k
   ('d' dialogue, 'p' passage, 'r' reading), t (an English title), l: [[speaker A/B/T, words cut with spaces, pinyin,
   English]], q: [[question, its English, [four choices], the right one]], L (a Book 3 lesson) or s ('l' listening, 'r'
   reading: a TOCFL practice set) and lv (its words' TBCL levels), n: [new word, pinyin, meaning]?, w: [TBCL words the
   course does not teach]? }]}.

   The studio is one screen: the text hidden, Play, the last line again, three speeds; the questions first, then the
   text line by line, the line being said lit, every word a door to its entry; the words tapped and "once more without
   the text" at the end. Two speakers have two voices: Kate for A where her clip exists (js/say.js), and the device's; without
   her, the device's two Taiwan voices, or one voice at two pitches. TOCFL practice is a tile of its own: twenty
   questions against the clock, a score, what was missed; a missed
   item's words go into My words under "from TOCFL practice". Neither moves anything on the writing ladder.
   S.ls = {done: {item id: [right, questions, day]}, toc: [{s, d, ok, n, sec}]} (the last thirty runs). */

/* ---------- the data, on demand ---------- */
let LS_LOADING=null;
function lsReady(){return typeof LISTENING!=='undefined'&&!!LISTENING&&Array.isArray(LISTENING.items);}
function lsLoad(){
  if(lsReady())return Promise.resolve(true);
  if(LS_LOADING)return LS_LOADING;
  LS_LOADING=new Promise(res=>{
    const el=document.createElement('script'); el.src='data/listening.js?v='+APP_VERSION;
    el.onload=()=>res(lsReady()); el.onerror=()=>{LS_LOADING=null;el.remove();res(false);};
    document.head.appendChild(el);
  });
  return LS_LOADING;
}
const lsItems=()=>lsReady()?LISTENING.items:[];
const lsItem=id=>lsItems().find(x=>x.id===id)||null;
const lsZh=line=>String(line[1]).replace(/ /g,'');
function lsState(){S.ls=S.ls||{};S.ls.done=S.ls.done||{};S.ls.toc=S.ls.toc||[];return S.ls;}
const LS_KIND={d:'對話 dialogue',p:'短文 passage',r:'閱讀 reading'};
const LS_RATES=[0.7,0.85,1];
const LS_FROM=31;                 /* Book 3 Lesson 1: the first with items of its own */
const LS_MOCK='https://tocfl.edu.tw/TW/';

/* ---------- speech: one line, a voice per speaker ---------- */
let LS={mode:'menu',id:null,i:0,last:0,playing:false,tok:0,rate:0.85,ans:[],upto:-1,text:false,tapped:[],once:false,back:''};
function lsVoices(){
  if(!VOICES.length)loadVoices();
  const a=pickVoice(), tw=VOICES.filter(v=>/zh[-_]TW|臺灣|台灣|Taiwan|國語/i.test(v.name+' '+v.lang)&&v!==a);
  return {a,b:tw.sort((x,y)=>rankVoice(y)-rankVoice(x))[0]||null};
}
/* say a text: o.rate, o.spk ('B' takes the second voice, or the first a little lower); cb when it ends or fails, o.cut when
   another sound took its place */
function lsSay(text,o,cb){
  o=o||{}; ksHush(); if(!text){if(cb)cb();return;}
  const device=()=>lsDevice(text,o,cb);
  if(o.spk==='B'||!ksPlay(text,{rate:o.rate||LS.rate,end:cb,fail:device,cut:o.cut}))device();      /* Kate is speaker A and the passages, never B */
}
function lsDevice(text,o,cb){
  if(!window.speechSynthesis){if(cb)cb();return;}
  try{
    const u=new SpeechSynthesisUtterance(text), V=lsVoices(), v=o.spk==='B'&&V.b?V.b:V.a;
    if(v){u.voice=v;u.lang=v.lang;}else u.lang='zh-TW';
    if(o.spk==='B'&&!V.b)u.pitch=0.7;
    u.rate=o.rate||LS.rate;
    KS.cut=o.cut||null; const tok=KS.tok; let done=false; const end=()=>{if(done||tok!==KS.tok)return;done=true;KS.cut=null;if(cb)cb();};
    u.onend=end; u.onerror=end; speechSynthesis.speak(u);
  }catch(e){if(cb)cb();}
}
function lsStop(){LS.playing=false;LS.tok++;ksHush();}
/* play from line i to the end; the text, once shown, follows the voice */
function lsPlay(i){
  const it=lsItem(LS.id); if(!it)return;
  if(i===undefined)i=LS.i>=it.l.length-1&&!LS.playing?0:LS.i;
  if(ksOn())ksPrime();                       /* the tap that starts a dialogue whose first line is B's also lets A speak */
  LS.playing=true; const tok=++LS.tok;
  const cut=()=>{if(tok===LS.tok){LS.tok++;LS.playing=false;lsPaint();}};          /* a word was heard over it: Play goes on from this line */
  const step=k=>{
    if(tok!==LS.tok)return;
    if(k>=it.l.length){LS.playing=false;LS.i=0;if(LS.once){LS.once=false;LS.text=true;}lsPaint();return;}
    LS.i=k; LS.last=k; if(LS.text&&k>LS.upto)LS.upto=k; lsPaint();
    lsSay(lsZh(it.l[k]),{spk:it.l[k][0],cut},()=>{if(tok!==LS.tok)return;setTimeout(()=>step(k+1),it.k==='d'?450:650);});
  };
  step(i);
}
function lsToggle(){if(LS.playing){lsStop();lsPaint();}else lsPlay();}
function lsAgain(){const it=lsItem(LS.id);if(!it)return;lsStop();LS.i=LS.last;lsPaint();const tok=LS.tok;lsSay(lsZh(it.l[LS.last]),{spk:it.l[LS.last][0]},()=>{if(tok===LS.tok)lsPaint();});}
function lsLine(k){const it=lsItem(LS.id);if(!it)return;lsStop();LS.i=LS.last=k;lsPaint();lsSay(lsZh(it.l[k]),{spk:it.l[k][0]});}
function lsRate(r){LS.rate=r;lsPaint();}
/* the screen was locked or the app put away mid-item: the voice stops without saying so; take it up again at the line */
function lsWake(){if(document.visibilityState==='visible'&&LS.playing&&view==='drill'&&drillMode==='listen'){try{if(speechSynthesis.speaking||ksBusy())return;}catch(e){}lsPlay(LS.i);}}

/* ---------- the studio ---------- */
function lsOpen(){lsStop();drillMode='listen';dq=null;LS.mode='menu';LS.id=null;go('drill');lsLoad().then(()=>{if(view==='drill'&&drillMode==='listen')renderDrill();});}
function lsExit(){lsStop();const b=LS.back;LS.back='';LS.mode='menu';LS.id=null;drillMode=null;dq=null;shBackTo(b);}
/* one item at the end of a session, once a day: his lesson's next one not heard yet, else the latest lesson's before it, else
   the one heard longest ago */
const lsDue=()=>shLesson()>=LS_FROM&&!Object.values(lsState().done).some(x=>x[2]===tmToday());
function lsOne(){
  lsLoad().then(()=>{
    const D=lsState().done, live=shLesson(), L=lsItems().filter(x=>x.L<=live), it=L.filter(x=>!D[x.id]).sort((a,b)=>b.L-a.L)[0]||L.sort((a,b)=>String(D[a.id][2])<String(D[b.id][2])?-1:1)[0];
    if(!it){toast('No listening for your lesson yet');return;}
    LS.back='rev'; drillMode='listen'; dq=null; go('drill'); lsStart(it.id);
  });
}
function lsStart(id){
  const it=lsItem(id); if(!it)return;
  if(it.L)ksOpen(it.L); if(ksOn())ksPrime();
  lsStop(); Object.assign(LS,{mode:'item',id,i:0,last:0,ans:it.q.map(()=>-1),upto:-1,text:false,tapped:[],once:false});
  renderDrill(); window.scrollTo(0,0); setTimeout(()=>{if(LS.id===id&&view==='drill')lsPlay(0);},300);
}
function lsAnswer(qi,c){
  const it=lsItem(LS.id); if(!it||LS.ans[qi]>=0)return;
  LS.ans[qi]=c; sdAnswer('l','ls:'+it.id,c===it.q[qi][3]?3:1); haptic(c===it.q[qi][3]?'good':'again');
  if(LS.ans.every(a=>a>=0)){
    const ok=it.q.filter((q,k)=>LS.ans[k]===q[3]).length;
    lsState().done[it.id]=[ok,it.q.length,tmToday()]; save();
    LS.text=true; LS.upto=LS.playing?LS.i:-1;
  }
  renderDrill();
}
function lsShowAll(){const it=lsItem(LS.id);if(it){LS.text=true;LS.upto=it.l.length-1;renderDrill();}}
function lsOnce(){lsStop();LS.text=false;LS.once=true;renderDrill();window.scrollTo(0,0);lsPlay(0);}
function lsNextItem(){
  const it=lsItem(LS.id); if(!it)return;
  const sib=lsItems().filter(x=>x.L===it.L), k=sib.indexOf(it);
  if(k>=0&&k<sib.length-1)lsStart(sib[k+1].id); else {lsStop();LS.mode='menu';LS.id=null;renderDrill();}
}
/* a word of the text: its entry, and it is remembered for the end of the item */
function lsTap(t){if(!LS.tapped.includes(t)){LS.tapped.push(t);renderDrill();}dcOpen(t);}
function lsSave(t,btn){
  const g=myGuess(t), r=lvRow(t), x=myAdd(t,(r&&r.p)||g.p,(r&&r.m)||g.m); if(!x)return;
  if(!x.dup){save();}
  if(btn){btn.textContent=x.dup?'in My words':'added ✓';btn.disabled=true;}
}
const lsInMy=t=>Object.values(myDeck().w).some(w=>w.t===t);
const lsCourse=t=>WORDS.some(w=>dcHead(w.t)===t&&w.l<=shLesson());
function lsWordsHtml(line,k){
  return String(line[1]).split(' ').map(t=>/[㐀-鿿]/.test(t)?`<span class="lsw" onclick="event.stopPropagation();lsTap(${JSON.stringify(t).replace(/"/g,'&quot;')})">${esc(t)}</span>`:esc(t)).join('');
}
function lsTextHtml(it){
  const upto=LS.upto, py=S.settings.showPy!==false;
  return `<div class="ls-text">${it.l.map((line,k)=>k>upto?'':`<div class="ls-line${LS.playing&&LS.i===k?' on':''}${line[0]==='B'?' b':''}" data-k="${k}">
      ${it.k==='d'?`<span class="ls-spk">${line[0]}</span>`:''}
      <div class="ls-body"><div class="zh ls-zh">${lsWordsHtml(line,k)}</div>
        ${py?`<div class="py2">${tonePinyin(esc(line[2]))}</div>`:''}<div class="small muted">${esc(line[3])}</div>
        <div class="ls-acts"><button class="spk" title="hear this line" onclick="lsLine(${k})">${SPK_SVG}</button>${awBtn(lsZh(line),line[2],line[0]==='B'?'B':'k')}</div></div></div>`).join('')}
    ${upto<it.l.length-1?`<div class="small muted ls-more">${LS.playing?'the rest appears as it is said · ':upto<0?'▶ Play brings it in line by line · ':''}<span class="link" onclick="lsShowAll()">show all the text</span></div>`:''}</div>`;
}
/* the order a question's choices are shown in: shuffled, the same each time the question is drawn (from the item's id and
   the question's place), so the right one is not always where the file put it. Answers keep the file's numbering. */
function lsOrder(id,qi,n){
  let h=2166136261; for(const ch of String(id)+':'+qi){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0;}
  const o=[...Array(n).keys()];
  for(let i=n-1;i>0;i--){h=Math.imul(h^(h>>>15),2246822507)>>>0;const j=h%(i+1);[o[i],o[j]]=[o[j],o[i]];}
  return o;
}
function lsQsHtml(it,test){
  return it.q.map((q,qi)=>{
    const a=test?T.run.ans[T.run.k][qi]:LS.ans[qi], done=!test&&a>=0;
    return `<div class="ls-q"><div class="zh ls-qzh">${qi+1}. ${esc(q[0])}</div>${test?'':`<div class="small muted">${esc(q[1])}</div>`}
      <div class="opts ls-opts">${lsOrder(it.id,qi,q[2].length).map((ci,pos)=>`<button class="zh${done&&ci===q[3]?' ok':''}${done&&ci===a&&a!==q[3]?' no':''}${test&&a===ci?' on':''}" ${done?'disabled':''} onclick="${test?`tcfPick(${qi},${ci})`:`lsAnswer(${qi},${ci})`}">${'ABCD'[pos]} · ${esc(q[2][ci])}</button>`).join('')}</div></div>`;
  }).join('');
}
function lsControls(it){
  return `<div class="ls-ctl">
    <button class="btn big" onclick="lsToggle()">${LS.playing?'Pause':'▶ Play'}</button>
    <button class="btn ghost" onclick="lsAgain()" title="the last line again (←)">↺ Line</button>
    <div class="seg ls-rate">${LS_RATES.map(r=>`<button class="${LS.rate===r?'on':''}" onclick="lsRate(${r})">${r===1?'1.0':r}×</button>`).join('')}</div></div>
    <div class="ls-dots">${it.l.map((l,k)=>`<i class="${k===LS.i&&LS.playing?'on':k<LS.i||(!LS.playing&&k<=LS.last&&LS.last)?'past':''}"></i>`).join('')}</div>`;
}
/* during play only the lit line and the dots change; a line not yet shown needs the whole screen */
function lsPaint(){
  if(view!=='drill'||drillMode!=='listen'||LS.mode!=='item')return;
  const it=lsItem(LS.id), box=document.querySelector('#vDrill .ls-text');
  if(!it)return;
  if(LS.text&&box&&box.querySelectorAll('.ls-line').length===Math.min(LS.upto,it.l.length-1)+1){
    box.querySelectorAll('.ls-line').forEach(el=>el.classList.toggle('on',LS.playing&&+el.dataset.k===LS.i));
    const c=document.querySelector('#vDrill .ls-ctlhost'); if(c)c.innerHTML=lsControls(it);
    return;
  }
  renderDrill();
}
function lsRender(){
  const el=document.getElementById('vDrill'); if(!el)return;
  const head=`<div class="rev-top"><span class="mtag rec">聽力 Listening</span><span><span class="link" onclick="lsExit()">← drills</span></span></div>`;
  if(!lsReady()){el.innerHTML=head+`<div class="card"><div class="small muted">Loading the listening…</div></div>`;return;}
  const it=LS.mode==='item'&&lsItem(LS.id);
  if(!it){lsMenu(el,head);return;}
  const all=LS.ans.every(a=>a>=0), ok=it.q.filter((q,k)=>LS.ans[k]===q[3]).length;
  const tapped=LS.tapped.filter(t=>!lsCourse(t));
  el.innerHTML=`<div class="rev-top"><span class="mtag rec">${esc(lnLabel(it.L))} · ${esc(LS_KIND[it.k])}</span><span><span class="link" onclick="lsStop();LS.mode='menu';LS.id=null;renderDrill()">← items</span> · <span class="link" onclick="lsExit()">exit</span></span></div>
    <div class="qbox ls-box">
      <div class="ls-title">${esc(it.t)}</div>
      <div class="ls-ctlhost">${lsControls(it)}</div>
      ${it.n?`<div class="ls-new"><span class="small muted">new word</span> <b class="zh">${esc(it.n[0])}</b> <span class="py2">${tonePinyin(esc(it.n[1]))}</span> <span class="small">${esc(it.n[2])}</span> ${lsInMy(it.n[0])?'<span class="small muted">in My words</span>':`<button class="link small" onclick="lsSave(${JSON.stringify(it.n[0]).replace(/"/g,'&quot;')},this)">+ My words</button>`}</div>`:''}
      ${LS.once?`<div class="hint">once more, without the text</div>`:''}
      ${all?`<div class="ls-score small">${ok} of ${it.q.length} right</div>`:`<div class="hint">listen, then answer · the text comes after</div>`}
      ${lsQsHtml(it,false)}
      ${LS.text&&!LS.once?lsTextHtml(it):''}
      ${all&&!LS.once?`<div class="ls-end">
        <div class="lab">Words you tapped</div>
        ${tapped.length?tapped.map(t=>`<div class="ls-tw"><span class="zh dcc" onclick="dcOpen(${JSON.stringify(t).replace(/"/g,'&quot;')})">${esc(t)}</span>${lsInMy(t)?'<span class="small muted">in My words</span>':`<button class="link small" onclick="lsSave(${JSON.stringify(t).replace(/"/g,'&quot;')},this)">+ My words</button>`}</div>`).join(''):`<div class="small muted">${LS.tapped.length?'Only words of the course so far.':'None. Tap a word in the text for its entry.'}</div>`}
        <div class="qfoot"><button class="btn ghost" onclick="lsOnce()">Hear it once more without the text</button><button class="btn ghost" onclick="lsNextItem()">Next item ›</button></div></div>`:''}
    </div>`;
}
function lsMenu(el,head){
  const live=shLesson(), done=lsState().done;
  const ls=[...new Set(lsItems().filter(x=>x.L&&x.L<=live).map(x=>x.L))].sort((a,b)=>b-a);
  el.innerHTML=head+`<div class="card ls-menu">
    <div class="small muted" style="margin-bottom:8px">Listen with the text hidden, answer the questions, then read it as it is said. Every word in the text opens its entry.</div>
    ${ls.length?ls.map(L=>`<div class="lab">${esc(lnLabel(L))}</div>${lsItems().filter(x=>x.L===L).map(x=>{const d=done[x.id];
      return `<button class="ls-row" onclick="lsStart('${x.id}')"><span class="zh">${x.k==='d'?'對話':'短文'}</span><span class="ls-rt">${esc(x.t)}</span><span class="small ${d&&d[0]===d[1]?'ok':'muted'}">${d?d[0]+'/'+d[1]:''}</span></button>`;}).join('')}`).join('')
      :`<div class="small muted">Listening starts with Book 3 Lesson 1.</div>`}
  </div>`;
}
function lsKey(e){
  if(view!=='drill'||dq||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
  if(drillMode!=='listen'||LS.mode!=='item'){if(drillMode==='tocfl')tcfKey(e);return;}
  const tg=e.target;if(tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable))return;
  if(dcIsOpen())return;
  if(e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();lsToggle();}
  else if(e.key==='ArrowLeft'){e.preventDefault();e.stopImmediatePropagation();lsAgain();}
}

/* ---------- TOCFL practice ---------- */
/* Twenty questions from one set, item by item, against the clock (the test's pace: about seventy seconds a question).
   Listening plays each item once, as the test does, with one more hearing allowed; reading shows the text. */
let T={s:'l',run:null};
const TCF_N=20, TCF_SEC=72;
function tcfOpen(){lsStop();drillMode='tocfl';dq=null;T.run=null;go('drill');lsLoad().then(()=>{if(view==='drill'&&drillMode==='tocfl')renderDrill();});}
function tcfExit(){lsStop();tcfTick(false);T.run=null;drillMode=null;dq=null;go('drill');}
function tcfStart(s){
  const pool=shuf(lsItems().filter(x=>x.s===s)), items=[]; let n=0;
  for(const it of pool){if(n>=TCF_N)break;const take=Math.min(it.q.length,TCF_N-n);items.push({id:it.id,q:take});n+=take;}
  if(!n){toast('No practice items yet');return;}
  T.s=s; T.run={s,items,k:0,ans:items.map(x=>Array(x.q).fill(-1)),t0:Date.now(),sec:n*TCF_SEC,plays:items.map(()=>0),end:null,saved:0};
  renderDrill(); tcfTick(true); if(s==='l')setTimeout(tcfPlay,300);
}
let TCF_TIMER=null;
function tcfTick(on){
  clearInterval(TCF_TIMER); TCF_TIMER=null;
  if(on)TCF_TIMER=setInterval(()=>{
    const R=T.run; if(!R||R.end||view!=='drill'||drillMode!=='tocfl'){tcfTick(false);return;}
    const el=document.getElementById('tcfClock'); const left=R.sec-Math.floor((Date.now()-R.t0)/1000);
    if(left<=0){tcfFinish();return;}
    if(el)el.textContent=tcfMMSS(left);
  },1000);
}
const tcfMMSS=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function tcfCur(){const R=T.run;return R&&!R.end&&R.items[R.k]?lsItem(R.items[R.k].id):null;}
function tcfPlay(){
  const R=T.run, it=tcfCur(); if(!it||it.s!=='l'||R.plays[R.k]>=2)return;
  R.plays[R.k]++; const tok=++LS.tok; LS.playing=true; tcfPaintPlay();
  const step=k=>{if(tok!==LS.tok)return;if(k>=it.l.length){LS.playing=false;tcfPaintPlay();return;}
    lsSay(lsZh(it.l[k]),{spk:it.l[k][0],rate:1,cut:()=>{if(tok===LS.tok){LS.tok++;LS.playing=false;tcfPaintPlay();}}},()=>{if(tok===LS.tok)setTimeout(()=>step(k+1),400);});};
  step(0);
}
function tcfPaintPlay(){const b=document.getElementById('tcfPlay');if(!b)return;const R=T.run,left=2-R.plays[R.k];b.disabled=LS.playing||left<=0;b.textContent=LS.playing?'playing…':left>0?(R.plays[R.k]?'▶ Once more':'▶ Play'):'heard twice';}
function tcfPick(qi,ci){const R=T.run;if(!R||R.end)return;R.ans[R.k][qi]=ci;renderDrill();}
function tcfNext(){
  const R=T.run; if(!R)return; lsStop();
  if(R.k<R.items.length-1){R.k++;renderDrill();window.scrollTo(0,0);if(R.s==='l')setTimeout(tcfPlay,300);}
  else tcfFinish();
}
function tcfFinish(){
  const R=T.run; if(!R||R.end)return; lsStop(); tcfTick(false);
  R.items.forEach((x,i)=>{const it=lsItem(x.id);for(let q=0;q<x.q;q++)if(R.ans[i][q]>=0)sdAnswer(R.s==='l'?'l':'r','ls:'+x.id,R.ans[i][q]===it.q[q][3]?3:1,{run:1});});   /* before the run is over, or its time would be no session's */
  R.end=Date.now(); let ok=0, n=0; const missed=[], words=[];
  /* an unanswered question counts as missed in the score, but only a question answered wrong sends its item's words to
     My words: an item never reached (end now, the clock) adds nothing */
  R.items.forEach((x,i)=>{const it=lsItem(x.id);let wrong=false;for(let q=0;q<x.q;q++){n++;const a=R.ans[i][q];if(a===it.q[q][3])ok++;else{missed.push([i,q]);if(a>=0)wrong=true;}}
    if(wrong)(it.w||[]).forEach(t=>{if(!words.includes(t))words.push(t);});});
  /* under "from TOCFL practice", with the list's reading and meaning, else the dictionary's (filled in once it is here) */
  let topic=null; const added=[];
  for(const t of words){if(lsInMy(t))continue;topic=topic||myTopicAdd('from TOCFL practice');const r=lvRow(t),g=myGuess(t);const x=myAdd(t,(r&&r.p)||g.p,(r&&r.m)||g.m,[topic]);if(x&&!x.dup){R.saved++;added.push(x.id);}}
  const gaps=added.filter(id=>{const w=myDeck().w[id];return w&&(!w.p||!w.m);});
  if(gaps.length)dcLoad().then(map=>{if(!map)return;const d=myDeck();let k=0;gaps.forEach(id=>{const w=d.w[id];if(!w)return;const g=myGuess(w.t);if(!w.p&&g.p){w.p=g.p;k++;}if(!w.m&&g.m){w.m=g.m;k++;}});if(k)save();});
  R.ok=ok; R.n=n; R.missed=missed;
  const st=lsState(); st.toc.push({s:R.s,d:dkey(new Date()),ok,n,sec:Math.min(R.sec,Math.round((R.end-R.t0)/1000))}); while(st.toc.length>30)st.toc.shift();
  save(); renderDrill(); window.scrollTo(0,0);
}
function tcfRender(){
  const el=document.getElementById('vDrill'); if(!el)return;
  const head=`<div class="rev-top"><span class="mtag rec">TOCFL practice</span><span><span class="link" onclick="tcfExit()">← drills</span></span></div>`;
  if(!lsReady()){el.innerHTML=head+`<div class="card"><div class="small muted">Loading…</div></div>`;return;}
  const R=T.run;
  if(!R){
    const past=lsState().toc.slice(-6).reverse(), cnt=s=>lsItems().filter(x=>x.s===s).length;
    el.innerHTML=head+`<div class="card tcf-menu">
      <div class="tcf-pick">
        <button class="tcf-set" onclick="tcfStart('l')" ${cnt('l')?'':'disabled'}><b class="zh">聽力</b><span><b>Listening</b><span class="small muted">20 questions · ${Math.round(TCF_N*TCF_SEC/60)} min · each item heard once, one more hearing if you need it</span></span></button>
        <button class="tcf-set" onclick="tcfStart('r')" ${cnt('r')?'':'disabled'}><b class="zh">閱讀</b><span><b>Reading</b><span class="small muted">20 questions · ${Math.round(TCF_N*TCF_SEC/60)} min · signs, notices, messages, short articles</span></span></button>
      </div>
      <div class="small muted tcf-note">Shaped like the test, at TBCL levels 2 to 3. It is not the adaptive TOCFL and does not predict your level: for that, take <a class="link" href="${LS_MOCK}" target="_blank" rel="noopener">SC-TOP’s official mock tests ↗</a>.</div>
      ${past.length?`<div class="lab" style="margin-top:12px">Your last sets</div>${past.map(p=>`<div class="tcf-past small"><span>${p.s==='l'?'Listening':'Reading'}</span><span>${esc(new Date(p.d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'}))}</span><b>${p.ok} / ${p.n}</b><span class="muted">${tcfMMSS(p.sec)}</span></div>`).join('')}`:''}
    </div>`;
    return;
  }
  if(R.end){tcfEnd(el,head);return;}
  if(!TCF_TIMER)tcfTick(true);     /* back from another tab: the clock has kept time, its display starts again */
  const it=tcfCur(), x=R.items[R.k], view_={...it,q:it.q.slice(0,x.q)}, left=R.sec-Math.floor((Date.now()-R.t0)/1000);
  const before=R.items.slice(0,R.k).reduce((a,y)=>a+y.q,0), answered=R.ans[R.k].every(a=>a>=0);
  el.innerHTML=`<div class="sbar"><i style="width:${Math.round(100*before/TCF_N)}%"></i></div>
    <div class="rev-top"><span class="mtag rec">${R.s==='l'?'聽力 Listening':'閱讀 Reading'} · ${before+1}–${before+x.q} / ${TCF_N}</span><span><b id="tcfClock">${tcfMMSS(Math.max(0,left))}</b> · <span class="link" onclick="tcfFinish()">end now</span></span></div>
    <div class="qbox ls-box">
      ${R.s==='l'?`<div class="ls-ctl"><button id="tcfPlay" class="btn ghost" onclick="tcfPlay()">▶ Play</button></div>`
        :`<div class="tcf-text zh">${it.l.map(l=>esc(lsZh(l))).join('<br>')}</div>`}
      ${lsQsHtml(view_,true)}
      <div class="qfoot"><button class="btn big" ${answered?'':'disabled'} onclick="tcfNext()">${R.k<R.items.length-1?'Next':'Finish'}</button></div>
    </div>`;
  if(R.s==='l')tcfPaintPlay();
}
function tcfEnd(el,head){
  const R=T.run;
  el.innerHTML=head+`<div class="card done"><div class="zhd zh">${R.ok>=R.n*0.8?'太好了！':R.ok>=R.n*0.6?'不錯！':'加油！'}</div>
    <div style="font-weight:600;font-size:var(--fs3)">${R.ok} of ${R.n} · ${tcfMMSS(Math.min(R.sec,Math.round((R.end-R.t0)/1000)))}</div>
    ${R.saved?`<div class="small muted" style="margin-top:4px">${R.saved} word${R.saved===1?'':'s'} from what you missed put in My words · from TOCFL practice</div>`:''}
    <div class="row" style="justify-content:center;gap:8px;margin-top:12px"><button class="btn ghost" onclick="T.run=null;renderDrill()">Done</button><button class="btn" onclick="tcfStart('${R.s}')">Another set</button></div></div>
    ${R.missed.length?`<div class="card"><div class="lab">What you missed</div>${R.missed.map(([i,q])=>{const it=lsItem(R.items[i].id),Q=it.q[q],a=R.ans[i][q];
      return `<div class="tcf-miss"><div class="small muted">${esc(it.t)}</div><div class="zh tcf-mt">${it.l.map(l=>dcZh(lsZh(l))).join('<br>')}</div>
        <div class="zh">${esc(Q[0])}</div><div class="small"><span class="no">${a>=0?'yours: '+esc(Q[2][a]):'not answered'}</span> · <span class="ok">${esc(Q[2][Q[3]])}</span></div><div class="small muted">${esc(Q[1])}</div></div>`;}).join('')}</div>`:''}`;
  partyIfDone('#vDrill');
}
function tcfKey(e){
  const R=T.run; if(!R||R.end||R.s!=='l')return;
  const tg=e.target;if(tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable))return;
  if(e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();tcfPlay();}
}

DRILL_SCREENS.listen={start:lsOpen,render:lsRender};   /* 聽力 Listening (js/drills.js) */
DRILL_SCREENS.tocfl={start:tcfOpen,render:tcfRender};  /* TOCFL practice */
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
