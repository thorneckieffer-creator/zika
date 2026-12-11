/* 聽寫 rehearsal: the drill shaped like class. A set (or a lesson, or a list) is played one word at a time in a random
   order with nothing on the screen but the voice; the pinyin and then the meaning come only when asked for. The whole
   run is written on paper, and then every word is marked ✓ / ~ / ✗ on one screen. Each mark is a write (tmWrite,
   js/term.js): the first of the day moves the word's rung and takes it out of today's set, as in the sitting. A word
   whose meaning was looked at can get no better than ~. A word of the older books that is not on the ladder: a miss
   puts it on the hard list, a hit changes nothing.

   It is a full-screen drill (DRILL_SCREENS.reh), started from the Drill tab, from Today's "Coming up" rows, from a
   lesson in the Library and from the end of the day's set. Nothing about a run is stored. */

const RH={ids:[],i:0,phase:'pick',seen:{},marks:{},title:'',scope:null,k:0,back:'',saved:null};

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
function rhRun(ids,title,back){
  ids=ids.filter(id=>tmW(id)); if(!ids.length){toast('No words to rehearse');return;}
  RH.ids=shuf(ids); RH.i=0; RH.phase='play'; RH.seen={}; RH.marks={}; RH.title=title||'聽寫 rehearsal'; RH.back=back||view; RH.saved=null; RH.played='';
  drillMode='reh'; dq=null; go('drill');
}
/* one dated thing on Today: its set, or the whole lesson for a test */
function rhStartEvent(day,kind,l){
  const Lm=tmM().lessons.find(x=>x.l===l); if(!Lm)return;
  const k=kind==='d1'?1:kind==='d2'?2:0, ids=k?Lm.sets[k-1].ids:Lm.sets[0].ids.concat(Lm.sets[1].ids);
  rhRun(ids,(k?'聽寫 '+k:'Lesson test')+' · Book '+bookOf(l)+' Lesson '+lnInBook(l),view);
}
function rhLesson(l,k){
  const Lm=tmM().lessons.find(x=>x.l===l), ids=Lm?(k?Lm.sets[k-1].ids:Lm.sets[0].ids.concat(Lm.sets[1].ids)):(LESSON_WORDS[l]||[]).filter(w=>S.settings.includeNames||!isName(w)).map(w=>w.id);
  rhRun(ids,'聽寫 rehearsal · Book '+bookOf(l)+' Lesson '+lnInBook(l)+(k?' · '+tmSetName(k):''),view);
}
function rhGo(){
  const ids=rhPool(RH.k), name=drillScope==='lesson'?'Book '+bookOf(drillLesson)+' Lesson '+lnInBook(drillLesson)+(RH.k?' · '+tmSetName(RH.k):''):drillScope==='hard'?'your hard list':drillScope==='due'?'cards due now':drillScope==='cat'?lvCatName():'the whole deck';
  rhRun(drillScope==='lesson'?ids:shuf(ids).slice(0,40),'聽寫 rehearsal · '+name,'drill');
}
function rhSay(){const id=RH.ids[RH.i];if(id)speakWord(id);}
function rhShow(){const id=RH.ids[RH.i];if(!id)return;RH.seen[id]=Math.min(2,(RH.seen[id]||0)+1);rhRender();}
function rhStep(d){
  const n=RH.i+d; if(n<0)return;
  if(n>=RH.ids.length){RH.phase='mark';rhRender();window.scrollTo(0,0);return;}
  RH.i=n; rhRender();
}
function rhMark(id,g){
  if(g===3&&RH.seen[id]===2)g=2;
  RH.marks[id]=RH.marks[id]===g?0:g; if(!RH.marks[id])delete RH.marks[id];
  const row=document.querySelector('#vDrill .rh-row[data-id="'+id+'"]'); if(row)row.outerHTML=rhRow(id); rhCount();
}
function rhRest(){RH.ids.forEach(id=>{if(!RH.marks[id])RH.marks[id]=RH.seen[id]===2?2:3;});rhRender();}
function rhCount(){const n=Object.keys(RH.marks).length, b=document.getElementById('rhSave');if(b){b.textContent=n?'Save '+n+' mark'+(n===1?'':'s'):'Save';b.disabled=!n;}}
/* the marks become writes, each once */
function rhSave(){
  const c={1:0,2:0,3:0}, before=tmLeft();
  RH.ids.forEach(id=>{const g=RH.marks[id];if(!g)return;c[g]++;if(!tmWrite(id,g)&&g===1&&byId[id])drillMiss(id,'prod');});
  RH.saved={c,n:c[1]+c[2]+c[3],before,after:tmLeft()}; RH.phase='done'; save(); badge(); rhRender(); window.scrollTo(0,0);
}
function rhExit(){const b=RH.back;RH.phase='pick';drillMode=null;dq=null;if(b&&b!=='drill')go(b);else go('drill');}

function rhRow(id){
  const w=tmW(id), g=RH.marks[id]||0, peek=RH.seen[id]===2;
  return `<div class="rh-row" data-id="${id}"><span class="rh-n">${RH.ids.indexOf(id)+1}</span>
    <div class="rh-w"><span class="zh">${w.mine?esc(w.t):dcZh(w.t)}</span><span class="pyline">${tonePinyin(esc(w.p))}</span><span class="small muted">${esc(w.m)}</span></div>
    <div class="rh-g">${[[1,'✗','g1'],[2,'~','g2'],[3,'✓','g3']].map(([v,t,k])=>`<button class="${k}${g===v?' on':''}"${v===3&&peek?' disabled title="you looked at the meaning: ~ is the best"':''} aria-label="${['','missed','shaky','wrote it'][v]}" onclick="rhMark('${id}',${v})">${t}</button>`).join('')}</div></div>`;
}
function rhRender(){
  const el=document.getElementById('vDrill'); if(!el)return;
  if(RH.phase==='pick'){
    const lesson=drillScope==='lesson', Lm=lesson&&tmM().lessons.find(x=>x.l===drillLesson), n=rhPool(RH.k).length;
    el.innerHTML=`<div class="rev-top"><span class="mtag prod">聽寫 rehearsal</span><span><span class="link" onclick="rhExit()">← drills</span></span></div>
    <div class="card"><div class="lab">${lesson?'Book '+bookOf(drillLesson)+' Lesson '+lnInBook(drillLesson)+' · '+esc(LESSON_TITLES[drillLesson]||''):'From '+(drillScope==='hard'?'your hard list':drillScope==='due'?'cards due now':drillScope==='cat'?esc(lvCatName()):'the whole deck')}</div>
      ${Lm?`<div class="seg" style="margin:4px 0 12px">${[[1,tmSetName(1)+' · '+Lm.sets[0].ids.length],[2,tmSetName(2)+' · '+Lm.sets[1].ids.length],[0,'Whole lesson · '+Lm.n]].map(([k,t])=>`<button class="${RH.k===k?'on':''}" onclick="RH.k=${k};rhRender()">${t}</button>`).join('')}</div>`:''}
      <div class="small muted" style="margin-bottom:12px">Each word is only heard, in a random order. Write the whole run on paper; ask for the pinyin, then the meaning, only if you need them. At the end you mark each word ✓ ~ ✗ on one screen, and each mark counts as that word’s write for today.</div>
      <button class="btn big" ${n?'':'disabled'} onclick="rhGo()">Start · ${n} word${n===1?'':'s'}</button></div>`;
    return;
  }
  if(RH.phase==='play'){
    const id=RH.ids[RH.i], w=tmW(id), seen=RH.seen[id]||0, twin=seen?tmHomophone(w):'';
    el.innerHTML=`<div class="sbar"><i style="width:${Math.round(100*RH.i/RH.ids.length)}%"></i></div>
    <div class="rev-top"><span class="mtag prod">${esc(RH.title)}</span><span>${RH.i+1} / ${RH.ids.length} · <span class="link" onclick="rhExit()">exit</span></span></div>
    <div class="stage rh-stage">
      <div class="rh-num">${RH.i+1}</div>
      <div style="text-align:center"><button class="spk lg" onclick="rhSay()" title="hear it again (space)">${SPK_SVG}</button></div>
      ${seen>=1?`<div class="pyline wfront">${tonePinyin(esc(w.p))}</div>${twin&&seen<2?`<div class="twin" title="another word you have met is said the same way: this is the one meant">${esc(twin)}</div>`:''}`:''}
      ${seen>=2?`<div class="meaning peeked">${esc(w.m)}</div>`:''}
      ${seen<2?`<div><span class="link small" onclick="rhShow()">${seen?'meaning':'pinyin'}</span></div>`:''}
    </div>
    <div class="row" style="gap:8px;margin-top:16px">${RH.i?`<button class="btn ghost" onclick="rhStep(-1)">←</button>`:''}<button class="btn big" style="flex:1" onclick="rhStep(1)">${RH.i+1<RH.ids.length?'Next':'Done · mark them'}</button></div>
    <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>space</kbd> again · <kbd>p</kbd> pinyin, then meaning · <kbd>→</kbd> next · <kbd>←</kbd> back</div>`;
    if(RH.played!==id+':'+RH.i){RH.played=id+':'+RH.i;setTimeout(()=>{if(RH.phase==='play'&&RH.ids[RH.i]===id&&view==='drill')rhSay();},150);}
    return;
  }
  if(RH.phase==='mark'){
    el.innerHTML=`<div class="rev-top"><span class="mtag prod">${esc(RH.title)}</span><span><span class="link" onclick="RH.phase='play';RH.i=RH.ids.length-1;rhRender()">← back to the words</span></span></div>
    <div class="card"><div class="row spread" style="margin-bottom:4px"><div class="lab" style="margin:0">Mark what you wrote</div><span class="link small" onclick="rhRest()">the rest ✓</span></div>
      <div class="small muted" style="margin-bottom:8px">✓ wrote it · ~ shaky · ✗ missed. A word left unmarked is not counted.</div>
      <div class="rh-list">${RH.ids.map(rhRow).join('')}</div>
      <button class="btn big" id="rhSave" style="margin-top:12px" onclick="rhSave()">Save</button></div>`;
    rhCount();
    return;
  }
  const s=RH.saved||{c:{1:0,2:0,3:0},n:0,before:0,after:0};
  el.innerHTML=`<div class="card done"><div class="zhd zh">${s.c[1]?'加油':'太好了'}</div>
    <div style="font-weight:600;font-size:var(--fs3);margin-bottom:12px">${s.n} written</div>
    <div class="sum"><div><b>${s.c[3]}</b><span>✓ wrote it</span></div><div><b>${s.c[2]}</b><span>~ shaky</span></div><div><b>${s.c[1]}</b><span>✗ missed</span></div></div>
    <div class="small muted" style="margin-top:12px">${s.before!==s.after?`Today’s set: ${s.before} left before, ${s.after} now.`:`Today’s set: ${s.after} left.`} A miss comes back at the end of today’s set, as it would there.</div>
    <div class="row" style="justify-content:center;gap:8px;margin-top:16px"><button class="btn" onclick="rhExit()">Done</button><button class="btn ghost" onclick="rhRun(RH.ids,RH.title,RH.back)">Again</button></div></div>`;
}
/* keys while a run is playing: space hears it again, p shows the pinyin then the meaning, the arrows move */
function rhKey(e){
  if(view!=='drill'||drillMode!=='reh'||dq||RH.phase!=='play'||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
  const tg=e.target;if(tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable))return;
  if(document.querySelector('.tabs.more'))return;
  if(e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();rhSay();}
  else if(e.key==='p'||e.key==='m'){e.preventDefault();e.stopImmediatePropagation();rhShow();}
  else if(e.key==='ArrowRight'||e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();rhStep(1);}
  else if(e.key==='ArrowLeft'){e.preventDefault();e.stopImmediatePropagation();rhStep(-1);}
}
DRILL_SCREENS.reh={start:rhOpen,render:rhRender};   /* 聽寫 rehearsal (js/drills.js) */
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
