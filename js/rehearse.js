/* 聽寫 rehearsal: the drill shaped like class. A set (or a lesson, or a list) is played one word at a time in a random
   order with nothing on the screen but the voice; the pinyin and then the meaning come only when asked for. The whole
   run is written on paper, and then every word is marked ✓ / ~ / ✗ on one screen. Each mark is a write (tmWrite,
   js/term.js): the first of the day moves the word's rung and takes it out of Review for today, as in the sitting. A word
   whose meaning was looked at can get no better than ~. A word of the older books that is not on the ladder: a miss
   puts it on the hard list, a hit changes nothing.

   Written on the screen instead (v95, js/pad.js), a run asks and shows nothing more than on paper: everything is looked at
   at the end, where each word has its ink and the mark it comes to is chosen already. Such a run is kept in this browser
   until it is saved or the day ends, and started again it goes on where it was.

   It is a full-screen drill (DRILL_SCREENS.reh), started from the Drill tab, from Today's "Coming up" rows, from a
   lesson in the Library and from the end of a session. Nothing about a run on paper is stored.

   The mock test (v76) is a run of the same shape for a lesson whose test is three days away or less: its 25 weakest
   words (lowest rung, most misses, longest since written right), each shown by its pinyin and English and written
   cold, with no voice; marked the same way; then a list of what was missed and the lesson's Which pattern? sentences. */

/* ink: one sheet a word written on the screen (js/pad.js). said: the mark the marker chose for it, which stands until he changes it */
const RH={ids:[],i:0,phase:'pick',seen:{},marks:{},title:'',scope:null,k:0,back:'',saved:null,mock:null,ink:{},said:{}};
const RH_MOCK=25, RH_MOCK_DAYS=3;

/* the words a run can take from the Drill tab's scope: a term lesson's set, the whole lesson, or the drill's list */
function rhPool(k){
  if(drillScope==='lesson'){
    const Lm=tmM().lessons.find(x=>x.l===drillLesson);
    if(Lm){if(k===1||k===2)return Lm.sets[k-1].ids.slice();return Lm.sets[0].ids.concat(Lm.sets[1].ids);}
  }
  return drillWords().map(w=>w.id);
}
/* from the Drill tab: the chooser, on the set whose 聽寫 is next */
function rhOpen(){
  drillMode='reh'; dq=null; RH.phase='pick'; RH.back='drill';
  const Lm=drillScope==='lesson'&&tmM().lessons.find(x=>x.l===drillLesson), today=tmToday();
  RH.k=Lm?(Lm.sets.find(s=>s.D&&s.D>=today&&s.ids.length)||{k:0}).k:0;
  go('drill');
}
/* a run over given words, straight to the first one */
function rhRun(ids,title,back,mock){
  ids=ids.filter(id=>tmW(id)); if(!ids.length){toast('No words to rehearse');return;}
  if(rhKept(title,[ids,title,back,mock]))return;
  RH.ink={}; RH.said={}; pdEnd(); RH.ids=shuf(ids); RH.i=0; RH.phase='play'; RH.seen={}; RH.marks={}; RH.title=title||'聽寫 rehearsal'; RH.back=back||view; RH.saved=null; RH.played=''; RH.mock=mock||null;
  drillMode='reh'; dq=null; go('drill');
}
/* a run of today with ink in it, left half way (another tab, a closed app): the same one started again goes on */
function rhKept(title,asked){
  const r=pdRunGet(); if(!r||(title!==undefined&&(title||'聽寫 rehearsal')!==r.title))return false;
  pdEnd(); Object.assign(RH,{ids:r.ids,i:Math.min(r.i,r.ids.length-1),phase:'play',seen:r.seen||{},marks:r.marks||{},said:r.said||{},title:r.title,back:r.back||view,saved:null,played:'',mock:r.mock||null,k:r.k||0,ink:{}});
  for(const id in r.ink){const s=pdNew(id,'w'), ink=pdUnpack(r.ink[id]);s.ink=s.ch.map((_,i)=>ink[i]||[]);s.pick=(r.pick||{})[id]||{};s.last=((r.last||{})[id]||'').split(',').filter(Boolean).map(Number);if(s.last.length!==pdLast(s).length)s.last=pdLast(s);RH.ink[id]=s;}
  drillMode='reh'; dq=null; if(r.end)rhToMark(true); else go('drill');
  toast('Going on with the words you wrote',{action:'Start again',onAction:()=>{const x=asked||[RH.ids.slice(),RH.title,RH.back,RH.mock];pdRunDrop();rhRun(...x);},ms:8000});
  return true;
}
/* the sheet of the word on screen, when it is written on the screen */
function rhSheet(id){const w=tmW(id);return pdOn()&&w&&pdHan(w.t).length?RH.ink[id]=RH.ink[id]||pdNew(id,'w'):null;}
/* one dated thing on Today: its set, or the whole lesson for a test */
function rhStartEvent(day,kind,l){
  const Lm=tmM().lessons.find(x=>x.l===l); if(!Lm)return;
  if(kind==='test'&&rhMockOn(day,tmToday(),l)){rhMock(l);return;}
  const k=kind==='d1'?1:kind==='d2'?2:0, ids=k?Lm.sets[k-1].ids:Lm.sets[0].ids.concat(Lm.sets[1].ids);
  rhRun(ids,rhTitle({day,kind,l}),view);
}
/* a lesson test is close enough for the mock test */
function rhMockDue(day,today){const n=tmNum(day)-tmNum(today);return n>=0&&n<=RH_MOCK_DAYS;}
/* …and the lesson has words written already: until then its test line opens the whole lesson's rehearsal, as before */
function rhMockOn(day,today,l){return rhMockDue(day,today)&&rhMockIds(l).length>0;}
/* the lesson's weakest words: the lowest rung, then the most misses, then the longest since a write marked right */
function rhMockIds(l){
  const Lm=tmM().lessons.find(x=>x.l===l); if(!Lm)return [];
  const since=t=>t.g===3&&t.l?t.l:'';
  return Lm.sets[0].ids.concat(Lm.sets[1].ids).map(id=>({id,t:tmWordSt(id),c:tmDeckOf(id)[id+':prod']||{}})).filter(x=>x.t&&x.t.r>0)
    .sort((a,b)=>a.t.r-b.t.r||(b.c.lapses||0)-(a.c.lapses||0)||(since(a.t)<since(b.t)?-1:since(a.t)>since(b.t)?1:0)||(a.id<b.id?-1:1))
    .slice(0,RH_MOCK).map(x=>x.id);
}
const rhMockName=l=>'Mock test · Book '+bookOf(l)+' Lesson '+lnInBook(l);
/* what the rehearsal of a dated thing is called, and whether it has been written through on this device today: then the end of a session does not put it first again */
function rhTitle(e){return e.kind==='test'&&rhMockOn(e.day,tmToday(),e.l)?rhMockName(e.l):(e.kind==='d1'?'聽寫 1':e.kind==='d2'?'聽寫 2':'Lesson test')+' · Book '+bookOf(e.l)+' Lesson '+lnInBook(e.l);}
const RH_DID='zika_rehearsed';
function rhDids(){try{const x=JSON.parse(store.getItem(RH_DID)||'{}');return x.d===tmToday()?x.t:[];}catch(e){return [];}}
const rhDid=t=>rhDids().includes(t);
function rhMock(l){
  const ids=rhMockIds(l); if(!ids.length){toast('None of this lesson’s words has been written yet');return;}
  rhRun(ids,rhMockName(l),view,{l});
}
function rhLesson(l,k){
  const Lm=tmM().lessons.find(x=>x.l===l), ids=Lm?(k?Lm.sets[k-1].ids:Lm.sets[0].ids.concat(Lm.sets[1].ids)):(LESSON_WORDS[l]||[]).filter(w=>S.settings.includeNames||!isName(w)).map(w=>w.id);
  rhRun(ids,'聽寫 rehearsal · Book '+bookOf(l)+' Lesson '+lnInBook(l)+(k?' · '+tmSetName(k):''),view);
}
function rhGo(){
  const ids=rhPool(RH.k), name=drillScope==='lesson'?'Book '+bookOf(drillLesson)+' Lesson '+lnInBook(drillLesson)+(RH.k?' · '+tmSetName(RH.k):''):drillScope==='hard'?'your hard list':drillScope==='due'?'cards due now':drillScope==='cat'?lvCatName():'the whole deck';
  rhRun(drillScope==='lesson'?ids:shuf(ids).slice(0,40),'聽寫 rehearsal · '+name,'drill');
}
function rhSay(){const id=RH.ids[RH.i];if(id&&!RH.mock)speakWord(id);}
function rhShow(){const id=RH.ids[RH.i];if(!id)return;RH.seen[id]=Math.min(2,(RH.seen[id]||0)+1);rhRender();}
function rhStep(d){
  const n=RH.i+d, s=RH.ink[RH.ids[RH.i]]; if(n<0||PD.busy)return;
  pdEnd(); if(n>=RH.ids.length){rhToMark();return;}
  RH.i=n; pdRunPut(); rhRender(); if(s&&!s.res&&pdInked(s)&&STROKES)setTimeout(()=>{if(!s.res&&!PD.live)pdLook(s);},60);   /* looked at now, while the next word is read out, and said at the end */
}
/* the end of the run: what was written on the screen is looked at, he is asked about look-alikes, and then every word is marked */
function rhToMark(open){   /* `open`: from a page outside the rehearsal */
  const L=RH.ids.map(id=>RH.ink[id]).filter(Boolean), next=()=>{
    const s=L.find(x=>!x.res); if(s){pdCheck(s,()=>s.res?next():show());return;}
    show();
  }, show=()=>{
    if(RH.phase!=='ask')return;   /* left while it was being looked at: it is kept, and goes on from there */
    RH.phase=L.some(s=>pdAsk(s)>=0)?'ask':'mark'; if(RH.phase==='mark')rhSuggest(); pdRunPut();
    if(view==='drill')rhRender(); else if(open)go('drill'); else return; window.scrollTo(0,0);
  };
  RH.phase='ask'; pdEnd(); next();
}
function rhAsked(){return RH.ids.map(id=>RH.ink[id]).find(s=>pdAsk(s)>=0);}
function rhPick(c){const s=rhAsked();if(!s)return;pdPick(s,pdAsk(s),c);if(!rhAsked()){RH.phase='mark';rhSuggest();}pdRunPut();rhRender();}
/* the mark each word written on the screen comes to, where he has not said otherwise */
function rhSuggest(){
  RH.ids.forEach(id=>{const s=RH.ink[id]; if(!s)return; let g=pdGrade(s); if(g===3&&RH.seen[id]===2)g=2; if(RH.said[id]===g)return;   /* said before: what he made of it stands, also when he took it off */
    if(!RH.marks[id]||RH.marks[id]===RH.said[id]){if(g)RH.marks[id]=g;else delete RH.marks[id];} RH.said[id]=g;});
}
function rhMark(id,g){
  if(g===3&&RH.seen[id]===2)g=2;
  RH.marks[id]=RH.marks[id]===g?0:g; if(!RH.marks[id])delete RH.marks[id];
  const at=()=>document.querySelector('#vDrill .rh-row[data-id="'+id+'"]'); if(at()){at().outerHTML=rhRow(id);pdFit(at());} rhCount(); pdRunPut();
}
function rhRest(){RH.ids.forEach(id=>{if(!RH.marks[id])RH.marks[id]=RH.seen[id]===2?2:3;});pdRunPut();rhRender();}
function rhCount(){const n=Object.keys(RH.marks).length, b=document.getElementById('rhSave');if(b){b.textContent=n?'Save '+n+' mark'+(n===1?'':'s'):'Save';b.disabled=!n;}}
/* the marks become writes, each once */
function rhSave(){
  const c={1:0,2:0,3:0};
  RH.ids.forEach(id=>{const g=RH.marks[id];if(!g)return;c[g]++;const s=RH.ink[id];sdAnswer('w',id,g,{b:'w',run:1,pad:pdInked(s)});if(s)pdKeepInk(s,g);slWrote(id,g,s);if(!tmWrite(id,g)&&g===1&&byId[id])drillMiss(id,'prod');});
  try{store.setItem(RH_DID,JSON.stringify({d:tmToday(),t:[...new Set([...rhDids(),RH.title])]}));}catch(e){}
  RH.saved={c,n:c[1]+c[2]+c[3]}; RH.phase='done'; RH.ink={}; if((pdRunGet()||{}).title===RH.title)pdRunDrop(); save(); rhRender(); window.scrollTo(0,0);
}
function rhExit(){pdEnd();pdRunPut();const b=RH.back;RH.phase='pick';drillMode=null;dq=null;shBackTo(b);}

/* the mock test's other half: every pattern of the lesson once, and then back to where the test was begun */
function rhGrammar(l){const b=RH.back;pdEnd();pdRunPut();RH.phase='pick';RH.mock=null;drillMode=null;dq=null;startGramQuiz(GRAMMAR[l],{once:true,from:b||'home'});}

function rhRow(id){
  const w=tmW(id), g=RH.marks[id]||0, peek=RH.seen[id]===2;
  return `<div class="rh-row" data-id="${id}"><span class="rh-n">${RH.ids.indexOf(id)+1}</span>
    <div class="rh-w"><span class="zh">${w.mine?esc(w.t):dcZh(w.t)}</span><span class="pyline">${tonePinyin(esc(w.p))}</span><span class="small muted">${esc(w.m)}</span></div>
    <div class="rh-g">${[[1,'✗','g1'],[2,'~','g2'],[3,'✓','g3']].map(([v,t,k])=>`<button class="${k}${g===v?' on':''}"${v===3&&peek?' disabled title="you looked at the meaning: ~ is the best"':''} aria-label="${['','missed','shaky','wrote it'][v]}" onclick="rhMark('${id}',${v})">${t}</button>`).join('')}</div>${RH.ink[id]?`<div class="rh-ink">${pdBoxes(RH.ink[id],'row')}${pdSay(RH.ink[id],1)}</div>`:''}</div>`;
}
function rhRender(){
  const el=document.getElementById('vDrill'); if(!el)return;
  if(RH.phase==='pick'){
    const kept=pdRunGet(), lesson=drillScope==='lesson', Lm=lesson&&tmM().lessons.find(x=>x.l===drillLesson), n=rhPool(RH.k).length;
    el.innerHTML=`<div class="rev-top"><span class="mtag prod">聽寫 rehearsal</span><span><span class="link" onclick="rhExit()">← drills</span></span></div>
    <div class="card"><div class="lab">${lesson?'Book '+bookOf(drillLesson)+' Lesson '+lnInBook(drillLesson)+' · '+esc(LESSON_TITLES[drillLesson]||''):'From '+(drillScope==='hard'?'your hard list':drillScope==='due'?'cards due now':drillScope==='cat'?esc(lvCatName()):'the whole deck')}</div>
      ${Lm?`<div class="seg" style="margin:4px 0 12px">${[[1,tmSetName(1)+' · '+Lm.sets[0].ids.length],[2,tmSetName(2)+' · '+Lm.sets[1].ids.length],[0,'Whole lesson · '+Lm.n]].map(([k,t])=>`<button class="${RH.k===k?'on':''}" onclick="RH.k=${k};rhRender()">${t}</button>`).join('')}</div>`:''}
      <div class="small muted" style="margin-bottom:12px">Each word is only heard, in a random order. Write the whole run on paper or on the screen; ask for the pinyin, then the meaning, only if you need them. At the end you mark each word ✓ ~ ✗ on one screen, and each mark counts as that word’s write for today.</div>
      ${kept?`<div class="row spread rh-kept"><span class="small">${esc(kept.title)}, written on the screen${kept.end?'':`, at word ${kept.i+1} of ${kept.ids.length}`}</span><button class="btn sm ghost" onclick="rhKept()">Go on</button></div>`:''}
      <button class="btn big" ${n?'':'disabled'} onclick="rhGo()">Start · ${n} word${n===1?'':'s'}</button></div>`;
    return;
  }
  if(RH.phase==='play'&&RH.mock){
    const id=RH.ids[RH.i], w=tmW(id), sh=rhSheet(id);
    el.innerHTML=`<div class="sbar"><i style="width:${Math.round(100*RH.i/RH.ids.length)}%"></i></div>
    <div class="rev-top"><span class="mtag prod">${esc(RH.title)}</span><span>${RH.i+1} / ${RH.ids.length} · <span class="link" onclick="rhExit()">exit</span></span></div>
    <div class="stage rh-stage${sh?' pd-stage':''}">
      <div class="rh-num">${RH.i+1}</div>
      <div class="pyline wfront">${tonePinyin(esc(w.p))}</div>
      <div class="meaning">${esc(w.m)}</div>
      ${sh?'':'<div class="small muted">Write it from memory.</div>'}
      ${pdSwitch()}${sh?pdBoxes(sh,'write')+pdTools():''}
    </div>
    <div class="row pd-go" style="gap:8px;margin-top:16px">${RH.i?`<button class="btn ghost" onclick="rhStep(-1)">←</button>`:''}<button class="btn big" style="flex:1" onclick="rhStep(1)">${RH.i+1<RH.ids.length?'Next':'Done · mark them'}</button></div>
    <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>→</kbd> next · <kbd>←</kbd> back</div>`;
    pdMount(el); return;
  }
  if(RH.phase==='play'){
    const id=RH.ids[RH.i], w=tmW(id), seen=RH.seen[id]||0, twin=seen?tmHomophone(w):'', sh=rhSheet(id);
    el.innerHTML=`<div class="sbar"><i style="width:${Math.round(100*RH.i/RH.ids.length)}%"></i></div>
    <div class="rev-top"><span class="mtag prod">${esc(RH.title)}</span><span>${RH.i+1} / ${RH.ids.length} · <span class="link" onclick="rhExit()">exit</span></span></div>
    <div class="stage rh-stage${sh?' pd-stage':''}">${sh?'<div class="pd-head">':''}
      <div class="rh-num">${RH.i+1}</div>
      <div style="text-align:center"><button class="spk lg" onclick="rhSay()" title="hear it again (space)">${SPK_SVG}</button></div>
      ${seen>=1?`<div class="pyline wfront">${tonePinyin(esc(w.p))}</div>${twin&&seen<2?`<div class="twin" title="another word you have met is said the same way: this is the one meant">${esc(twin)}</div>`:''}`:''}
      ${seen>=2?`<div class="meaning peeked">${esc(w.m)}</div>`:''}
      ${seen<2?`<div><span class="link small" onclick="rhShow()">${seen?'meaning':'pinyin'}</span></div>`:''}
      ${pdSwitch()}${sh?`</div>${pdBoxes(sh,'write')}${pdTools()}`:''}
    </div>
    <div class="row pd-go" style="gap:8px;margin-top:16px">${RH.i?`<button class="btn ghost" onclick="rhStep(-1)">←</button>`:''}<button class="btn big" style="flex:1" onclick="rhStep(1)">${RH.i+1<RH.ids.length?'Next':'Done · mark them'}</button></div>
    <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>space</kbd> again · <kbd>p</kbd> pinyin, then meaning · <kbd>→</kbd> next · <kbd>←</kbd> back</div>`;
    if(RH.played!==id+':'+RH.i){RH.played=id+':'+RH.i;setTimeout(()=>{if(RH.phase==='play'&&RH.ids[RH.i]===id&&view==='drill')rhSay();},150);}
    pdMount(el); return;
  }
  if(RH.phase==='ask'){
    const s=rhAsked(); el.innerHTML=`<div class="rev-top"><span class="mtag prod">${esc(RH.title)}</span><span><span class="link" onclick="rhExit()">exit</span></span></div>
    <div class="stage rh-stage pd-stage">${s?pdAskHtml(s,pdAsk(s),'rhPick'):'<div class="small muted">Looking at what you wrote…</div>'}</div>`;
    pdMount(el); return;
  }
  if(RH.phase==='mark'){
    el.innerHTML=`<div class="rev-top"><span class="mtag prod">${esc(RH.title)}</span><span><span class="link" onclick="RH.phase='play';RH.i=RH.ids.length-1;rhRender()">← back to the words</span></span></div>
    <div class="card"><div class="row spread" style="margin-bottom:4px"><div class="lab" style="margin:0">Mark what you wrote</div><span class="link small" onclick="rhRest()">the rest ✓</span></div>
      <div class="small muted" style="margin-bottom:8px">✓ wrote it · ~ shaky · ✗ missed. A word left unmarked is not counted.${RH.ids.some(id=>RH.ink[id])?' What you wrote on the screen is marked already, and one tap changes it.':''}</div>
      <div class="rh-list">${RH.ids.map(rhRow).join('')}</div>
      <button class="btn big" id="rhSave" style="margin-top:12px" onclick="rhSave()">Save</button></div>`;
    rhCount(); pdFit(el);
    return;
  }
  const s=RH.saved||{c:{1:0,2:0,3:0},n:0,before:0,after:0};
  if(RH.mock){el.innerHTML=rhMockDone(s);return;}
  el.innerHTML=`<div class="card done"><div class="zhd zh">${s.c[1]?'加油':'太好了'}</div>
    <div style="font-weight:600;font-size:var(--fs3);margin-bottom:12px">${s.n} written</div>
    <div class="sum"><div><b>${s.c[3]}</b><span>✓ wrote it</span></div><div><b>${s.c[2]}</b><span>~ shaky</span></div><div><b>${s.c[1]}</b><span>✗ missed</span></div></div>
    <div class="small muted" style="margin-top:12px">A miss comes back in Review, until it is written right.</div>
    <div class="row" style="justify-content:center;gap:8px;margin-top:16px"><button class="btn" onclick="rhExit()">Done</button><button class="btn ghost" onclick="rhRun(RH.ids,RH.title,RH.back)">Again</button></div></div>`;
}
/* the mock test's result: the score, what was missed and what was shaky, and the lesson's patterns to go on with */
function rhMockDone(s){
  const l=RH.mock.l, miss=RH.ids.filter(id=>RH.marks[id]===1), shaky=RH.ids.filter(id=>RH.marks[id]===2), pats=(GRAMMAR[l]||[]).length;
  const list=(ids,cap)=>ids.length?`<div class="lab" style="margin-top:12px">${cap} · ${ids.length}</div><div class="rh-list">${ids.map(id=>{const w=tmW(id);return `<div class="rh-row"><div class="rh-w"><span class="zh">${w.mine?esc(w.t):dcZh(w.t)}</span><span class="pyline">${tonePinyin(esc(w.p))}</span><span class="small muted">${esc(w.m)}</span></div></div>`;}).join('')}</div>`:'';
  return `<div class="card"><div class="lab">${esc(RH.title)}</div>
    <div class="sum"><div><b>${s.c[3]}</b><span>✓ wrote it</span></div><div><b>${s.c[2]}</b><span>~ shaky</span></div><div><b>${s.c[1]}</b><span>✗ missed</span></div></div>
    ${!miss.length&&!shaky.length?`<div class="small muted" style="margin-top:12px">${s.n?'Nothing missed.':'Nothing was marked.'}</div>`:''}
    ${list(miss,'Missed')}${list(shaky,'Shaky')}
    <div class="small muted" style="margin-top:12px">Each mark was that word’s write for today: a miss is back in Review and on the first rungs, as always.</div>
    <div class="row" style="gap:8px;margin-top:16px;flex-wrap:wrap">${pats?`<button class="btn" onclick="rhGrammar(${l})">Grammar · ${pats} pattern${pats===1?'':'s'}</button><button class="btn ghost" onclick="rhExit()">Done</button>`:`<button class="btn" onclick="rhExit()">Done</button>`}</div></div>`;
}
/* keys while a run is playing: space hears it again, p shows the pinyin then the meaning, the arrows move */
function rhKey(e){
  if(view!=='drill'||drillMode!=='reh'||dq||RH.phase!=='play'||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
  const tg=e.target;if(tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable))return;
  if(document.querySelector('.tabs.more'))return;
  if(RH.mock&&(e.code==='Space'||e.key==='p'||e.key==='m')){e.preventDefault();e.stopImmediatePropagation();return;}   /* nothing to hear or show in a mock test, and the keys go nowhere else */
  if(e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();rhSay();}
  else if(e.key==='p'||e.key==='m'){e.preventDefault();e.stopImmediatePropagation();rhShow();}
  else if(e.key==='ArrowRight'||e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();rhStep(1);}
  else if(e.key==='ArrowLeft'){e.preventDefault();e.stopImmediatePropagation();rhStep(-1);}
}
DRILL_SCREENS.reh={start:rhOpen,render:rhRender};   /* 聽寫 rehearsal (js/drills.js) */
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
