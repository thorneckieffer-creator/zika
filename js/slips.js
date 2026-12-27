/* Your slips (v96): the characters he writes wrong, and how. Prefix sl*. The writing pad knows which stroke was left out
   and which character he wrote instead; paper knows only his ✗. It is offered at the end of a session, up to five
   characters, two minutes, and never comes by itself: he looks at the character beside the one he mixes it up with, or at
   the stroke he leaves out, in colour, covers it, and writes it (then the other) from memory. The dictionary says it in one
   line, "You usually leave out the last dot."

   S.slip[character] = { at, id, l, c: [days], m: {stroke: times}, w: {character: times}, x: times, p: days }
     at  when it last changed (ms): of two copies of a deck, the later row wins (js/merge.js)
     id  the word it was in · l  the day of the last slip · c  the days since then it was written right, at most two
     g   the day it was last gone over in a round: not offered again that day
     m   strokes left out, by their number in assets/strokes.json · w  what he wrote instead · x  a stroke too many
     p   days it was missed on paper, where nothing more is known
   Two right on two days and it is closed: it stays as { at, c } for a while, so that an older copy does not open it again.
   Only a write he called right is clean; ~ says nothing either way.

   It never moves a card: a write here is a write of a character, not of a word, and has a kind of its own in the record of
   his study (js/study.js), which no count of the day's words reads. The first half touches neither the page nor the deck (tools/term_sim.mjs runs it). */

/* ============ THE RULE ============ */
const SL_MOST=5, SL_CLEAN=2, SL_KEEP=60;       /* characters a round; right days that close one; days a closed one is kept */
const slSum=o=>Object.values(o||{}).reduce((a,n)=>a+n,0);
const slClosed=r=>(r.c||[]).length>=SL_CLEAN;
/* what can be shown: a slip the pad saw, or a character missed on paper on two days */
const slOpen=r=>!!r&&!slClosed(r)&&(slSum(r.m)+slSum(r.w)+(r.x||0)>0||(r.p||0)>=2);
/* the row after a wrong write. how: {w: the character he wrote} or {m: [strokes left out]} or {x: 1}, or {} when only the ✗ is
   known. A result put in later is of its own day: right days after it still count, and two of them have closed it (null) */
function slWrong(r,how,day,at,id){
  const c=r&&r.c?r.c.filter(d=>d>day):[]; if(c.length>=SL_CLEAN)return null;
  const n=!r||slClosed(r)?{}:JSON.parse(JSON.stringify(r)), up=(k,j)=>{(n[k]=n[k]||{})[j]=(n[k][j]||0)+1;}, again=n.l>=day; delete n.g;   /* a result put in for a day gone by may be of a miss that is counted already */
  if(how.w)up('w',how.w); else if(how.m&&how.m.length)how.m.forEach(j=>up('m',j)); else if(how.x)n.x=(n.x||0)+1; else if(!n.p||!again)n.p=(n.p||0)+1;
  return Object.assign(n,{at,id,l:n.l>day?n.l:day,c});
}
/* the row after a right one, or null when it changes nothing: one a day counts, and none from before the slip */
function slRight(r,day,at){
  if(!r||slClosed(r)||day<r.l||(r.c||[]).includes(day))return null;
  const c=(r.c||[]).concat(day).sort(); return c.length>=SL_CLEAN?{at,c}:Object.assign({},r,{at,c});
}
/* the characters of a round, the most often wrong first, then the latest; one gone over in a round today has had its turn,
   and one only written right today, when its word came back in the session, has not */
function slList(rows,today){
  const n=r=>slSum(r.w)*2+slSum(r.m)+(r.x||0)+(r.p||0); return Object.keys(rows||{}).filter(c=>slOpen(rows[c])&&!(today&&rows[c].g===today)).sort((a,b)=>n(rows[b])-n(rows[a])||rows[b].at-rows[a].at).slice(0,SL_MOST);
}
/* closed rows, and ones an undo emptied, are gone a while later */
function slTidy(rows,today){
  for(const c in rows){const r=rows[c], shut=slClosed(r), day=shut?r.c[r.c.length-1]:tmDay(r.at); if((shut||!r.p&&!r.x&&!r.m&&!r.w)&&tmNum(today)-tmNum(day)>SL_KEEP)delete rows[c];}
}
/* an undo: the rows as they were before (was), each with a later time, since a copy of the deck that already holds the row
   taken back would bring it back (js/merge.js); one that was not there stays, empty, for the same reason. only: these characters alone */
function slBack(rows,was,at,only){
  for(const c of only||Object.keys(rows)){const w=(was||{})[c]; if(JSON.stringify(rows[c])!==JSON.stringify(w))rows[c]=w?Object.assign({},w,{at}):{at,c:[]};}
}
/* the one thing most often wrong: {w: character}, {m: stroke} or null, and how often */
function slMost(r){
  const top=o=>Object.keys(o||{}).sort((a,b)=>o[b]-o[a])[0], w=top(r.w), m=top(r.m); if(w===undefined&&m===undefined)return null;
  return w!==undefined&&(m===undefined||r.w[w]>=r.m[m])?{w,n:r.w[w]}:{m:+m,n:r.m[m]};
}
const SL_NTH=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
/* "the last dot", "the second horizontal", "the vertical": a stroke by its shape and its place among those of its shape */
function slStroke(medians,j){
  const names=mkRef(medians).map(x=>mkName(x.p)), n=names[j], same=names.map((x,i)=>x===n?i:-1).filter(i=>i>=0), k=same.indexOf(j); if(k<0)return '';
  return 'the '+(same.length===1?'':k===same.length-1?'last ':(SL_NTH[k]||k+1+'th')+' ')+n;
}
/* the strokes by which two characters differ: those of each that the other has not; where both have the same ones (未 末),
   the two or so whose length is furthest apart. {a: [], b: []} */
function slDiff(ma,mb){
  const A=mkRef(ma), B=mkRef(mb), ink=mb.map(m=>m.map(([x,y])=>[x,900-y])), r=mkCheck(ink,A,1000,true); let a=r.missing, b=r.extra;
  if(!a.length&&!b.length){
    const M=mkLay(B.map(x=>x.p),A), W=(R,j)=>R[j].len/R.reduce((s,x)=>s+x.len,0), d=M.pairs.map(x=>({x,d:Math.abs(Math.log(W(B,x.i)/W(A,x.j)))})).sort((p,q)=>q.d-p.d);
    const most=d.filter(o=>o.d>.15&&o.d>d[0].d*.6).slice(0,2); a=most.map(o=>o.x.j); b=most.map(o=>o.x.i);
  }
  return a.length>A.length*.7&&b.length>B.length*.7?{a:[],b:[]}:{a,b};      /* two characters with nothing in common: no part to point at */
}

/* ============ THE DECK ============ */
const slRows=()=>S.slip||(S.slip={});
/* A graded write of a word, wherever it was made (s: its sheet when it was on the pad, js/pad.js). His own grade is the last
   word: right is right for every character of it, whatever the marker said, and wrong is never clean. Where the marker saw
   what was wrong in one character, the others are not blamed. */
function slWrote(id,g,s,day){
  const w=tmW(id); if(!w)return; const D=day||tmToday(), at=Date.now(), rows=slRows(), put=(c,r)=>{if(r)rows[c]=r;}, ok=c=>put(c,slRight(rows[c],D,at)), no=(c,how)=>put(c,slWrong(rows[c],how,D,at,id));
  if(s&&s.res&&pdInked(s)){
    const seen=s.res.some(r=>r.ok===false), own=slHan(w);
    [...new Set(s.ch)].forEach(c=>{
      const bad=s.res.find((r,i)=>s.ch[i]===c&&r.ok===false&&!r.blank);
      if(g===3)ok(c); else if(bad)no(c,bad.wrote?{w:bad.wrote}:bad.missing.length?{m:bad.missing}:{x:1}); else if(g===1&&!seen&&own.includes(c))no(c,{});
    });
  }
  else if(g===3)slHan(w,true).forEach(ok); else if(g===1&&!s)slHan(w).forEach(c=>no(c,{}));
  slTidy(rows,D);
}
/* the characters of a word a ✗ on paper is about: those its lesson teaches, since 行 was not what went wrong in 流行; all of them where it teaches none */
function slHan(w,all){
  const cs=[...new Set(pdHan(w.t))]; if(all||!w.l)return cs;
  const own=cs.filter(c=>Math.min(...(dcIdx().byCh.get(c)||[]).map(x=>x.l))===w.l); return own.length?own:cs;
}
/* the line of a character's dictionary entry, or '' */
function slSay(ch){
  const r=(S.slip||{})[ch]; if(!slOpen(r))return ''; const t=slMost(r), d=(STROKES||{})[ch];
  if(t&&t.w)return t.n>1?`You often write ${t.w} for it.`:`You wrote ${t.w} for it last time.`;
  if(t&&d&&d.medians[t.m])return t.n>1?`You usually leave out ${slStroke(d.medians,t.m)}.`:`You left out ${slStroke(d.medians,t.m)} last time.`;
  return r.x?'You gave it a stroke too many.':r.p?`You missed it on ${r.p} days.`:'';
}

/* ============ THE ROUND ============ */
/* step: 'look', 'write', 'ask' (which of two he wrote), 'seen'. ch: the character and the one he mixes it up with; k: which
   of them is being written */
const SL={list:[],i:0,ch:[],k:0,step:'',s:null,ok:0,back:''};
const slN=()=>slList(S.slip,tmToday()).length;
/* the whole round's time: a look and one or two writes, about 25 seconds a character */
const slMin=n=>{const m=Math.max(1,Math.round(n*25/60));return m+' minute'+(m===1?'':'s');};
function slStart(){
  let list=slList(S.slip,tmToday()); if(!list.length)list=slList(S.slip); if(!list.length)   /* asked for from the Drill menu, the same ones again */
   {toast('No slips to go over');if(view==='drill'){drillMode=null;renderDrill();}return;}
  dcLoad().then(()=>{if(drillMode==='slip'&&SL.step==='look')slRender();});   /* the meaning of a character the course does not teach */
  loadStrokes().then(()=>{Object.assign(SL,{list,i:0,ok:0,back:view==='rev'?'rev':'drill'});drillMode='slip';dq=null;slItem();if(view==='drill')renderDrill();else go('drill');});
}
function slItem(){
  const c=SL.list[SL.i], r=c&&(S.slip||{})[c], t=r&&slMost(r); SL.ch=c?[c].concat(t&&t.w?[t.w]:[]):[]; SL.k=0; SL.s=null; SL.step=c?'look':'end';
}
function slExit(){pdEnd();SL.s=null;SL.step='';drillMode=null;dq=null;shBackTo(SL.back);}
/* the word a character is asked in: the one it went wrong in, else the first of the course that he has reached */
function slWord(ch){
  const r=(S.slip||{})[ch], w=r&&r.id&&tmW(r.id); if(w&&pdHan(w.t).includes(ch))return w;
  const L=(dcIdx().byCh.get(ch)||[]).slice().sort((a,b)=>a.l-b.l); return L.find(x=>pdHan(x.t).length>1)||L[0]||null;
}
/* the meanings of the breakdowns stop at 28 letters, some in the middle of a word: the last piece goes */
const slCut=g=>g&&g.length>27&&g.includes(',')?g.slice(0,g.lastIndexOf(',')):g;
/* its reading in that word, its meaning, and the word */
function slAbout(ch){
  const w=slWord(ch), han=w?pdHan(w.t):[], syl=w&&dcSyl(w.p,han.length), c=COMPONENTS[ch]||{}, d=(dcEntry(ch)||[{p:'',m:''}])[0];
  return {w,p:syl?syl[han.indexOf(ch)]:han.length===1&&w?w.p:c.p||d.p,m:slCut(c.g)||d.m||(w?w.m:'')};
}
/* the character as the Ministry draws it, some of its strokes in colour */
function slTile(ch,on,bare){
  const d=(STROKES||{})[ch], a=slAbout(ch), svg=d?`<svg viewBox="0 0 1000 1000" role="img" aria-label="${esc(ch)}"><g transform="translate(0,900) scale(1,-1)">${d.strokes.map((p,j)=>`<path d="${p}"${on.includes(j)?' class="on"':''}/>`).join('')}</g></svg>`:`<span class="bigzh zh">${esc(ch)}</span>`;
  return `<div class="sl-t"><button type="button" class="sl-zi" onclick="dcOpen('${esc(ch)}')" title="its entry in the dictionary">${svg}</button>${bare?'':`<div class="pyline">${tonePinyin(esc(a.p||''))}</div><div class="small muted">${esc(a.m)}</div>${a.w&&pdHan(a.w.t).length>1?`<div class="small"><span class="zh">${dcZh(a.w.t.split('（')[0])}</span></div>`:''}`}</div>`;
}
const slCur=()=>SL.ch[SL.k];
function slGo(){
  if(PD.busy)return; pdEnd(); sdTouch();
  if(SL.step==='look')SL.step='write';
  else if(SL.step==='write'){
    const s=pdOn()?SL.s:null; if(!s||!pdInked(s)){SL.step='seen';}
    else{pdCheck(s,()=>{if(SL.s!==s||SL.step!=='write')return;SL.step=pdAsk(s)>=0?'ask':'seen';slRender();});return;}
  }
  slRender();
}
function slPick(c){const s=SL.s;if(!s||SL.step!=='ask')return;sdTouch();pdPick(s,pdAsk(s),c);SL.step='seen';slRender();}
/* 1 missed, 3 right: his word, as on every card. The answer goes into the record of his study before the row changes */
function slGrade(g){
  if(SL.step!=='seen')return; const ch=slCur(), s=SL.s, r=(S.slip||{})[ch], today=tmToday(), at=Date.now(), rows=slRows();
  if(SL.k===0&&r&&r.id)sdAnswer('q',r.id,g,{b:'w',gap:-1,pad:pdInked(s)});
  const x=s&&pdInked(s)&&s.res&&s.res[0], how=x&&x.ok===false?x.wrote?{w:x.wrote}:x.missing.length?{m:x.missing}:{x:1}:{}, n=g===3?slRight(r,today,at):slWrong(r,how,today,at,(r&&r.id)||(slWord(ch)||{}).id||'');
  if(n&&(g===3||x||SL.k===0))rows[ch]=n; if(SL.k===0&&slOpen(rows[ch]))rows[ch]=Object.assign({},rows[ch],{at,g:today}); if(s&&x)pdKeepInk(Object.assign({},s,{id:(slWord(ch)||{}).id}),g);
  if(SL.k===0&&g===3)SL.ok++; save(); haptic(g===3?'good':'again'); SL.s=null;
  if(SL.k+1<SL.ch.length){SL.k++;SL.step='write';} else {SL.i++;slItem();}
  slRender(); window.scrollTo(0,0);
}
/* the hint over the two characters, or over the one */
function slWhy(){
  const c=SL.list[SL.i], t=slSay(c); return SL.ch.length>1?`You wrote <b class="zh">${esc(SL.ch[1])}</b> for <b class="zh">${esc(c)}</b>.${(STROKES||{})[c]&&(STROKES||{})[SL.ch[1]]?' What differs is in colour.':''}`:esc(t);
}
function slRender(){
  const el=document.getElementById('vDrill'); if(!el||drillMode!=='slip')return; if(!SL.step){slStart();return;}
  const n=SL.list.length;
  if(SL.step==='end'){
    const left=Object.values(S.slip||{}).some(slOpen); el.innerHTML=`<div class="card done"><div class="zhd zh">${SL.ok===n?'太好了':'加油'}</div>
      <div style="font-weight:600;font-size:var(--fs3)">${SL.ok} of ${n} written right</div>
      <div class="small muted" style="margin-top:4px">A character leaves the list when it is written right on two days${left?'':'. Nothing is left on it'}.</div>
      <div class="row" style="justify-content:center;margin-top:16px"><button class="btn" onclick="slExit()">Done</button></div></div>`; if(SL.ok===n)partyIfDone('#vDrill'); return;
  }
  const c=SL.list[SL.i], ch=slCur(), D=STROKES||{}, top=`<div class="sbar"><i style="width:${Math.round(100*SL.i/n)}%"></i></div>
    <div class="rev-top"><span class="mtag prod">Your slips</span><span>${SL.i+1} / ${n} · <span class="link" role="button" tabindex="0" onclick="slExit()">exit</span></span></div>`;
  if(SL.step==='look'){
    const r=(S.slip||{})[c]||{}, t=slMost(r), d=SL.ch.length>1&&D[c]&&D[SL.ch[1]]?slDiff(D[c].medians,D[SL.ch[1]].medians):{a:t&&t.m!==undefined?[t.m]:[],b:[]};
    el.innerHTML=top+`<div class="stage"><div class="hint">${slWhy()}</div><div class="sl-two">${slTile(c,d.a)}${SL.ch.length>1?slTile(SL.ch[1],d.b):''}</div>${SL.ch.length>1||(t&&t.m!==undefined)?'':compLines(c)}</div>
      <div class="pd-go" style="margin-top:16px"><button class="btn big" type="button" onclick="slGo()">Cover ${SL.ch.length>1?'them':'it'} and write</button></div>`; return;
  }
  if(SL.step==='ask'){el.innerHTML=top+`<div class="stage pd-stage">${pdAskHtml(SL.s,pdAsk(SL.s),'slPick')}</div>`;pdMount(el);return;}
  const a=slAbout(ch), pad=pdOn()&&!!D[ch], seen=SL.step==='seen', word=a.w&&pdHan(a.w.t).length>1?a.w.t.split('（')[0].split(ch).map(esc).join('＿'):'';
  if(pad&&!SL.s)SL.s={id:'slip',k:'slip',ch:[ch],ink:[[]],res:null,pick:{}};
  const s=pad?SL.s:null, g=s&&seen&&pdInked(s)?pdGrade(s):0, why=s&&seen&&pdInked(s)?pdSay(s):'';
  el.innerHTML=top+`<div class="stage${pad?' pd-stage':''}">${pad&&!seen?'<div class="pd-head">':''}${seen?'':'<div class="hint">From memory</div>'}<div class="pyline">${tonePinyin(esc(a.p||''))}</div>
      <div class="meaning">${esc(a.m)}</div>${word?`<div class="zh sl-w">${seen?dcZh(a.w.t.split('（')[0]):word}</div>`:''}${seen?'':pdSwitch()}${pad&&!seen?'</div>':''}
      ${seen?`<div class="sl-two">${s&&pdInked(s)?`<div class="sl-t">${pdBoxes(s,'back')}</div>`:''}${slTile(ch,[],true)}</div>${why}`:s?pdBoxes(s,'write')+pdTools():'<div class="small muted">Write it on paper.</div>'}</div>
    ${seen?`<div class="grades g2 pd-go"><button data-sw="l" class="${g===1?'on':''}" aria-pressed="${g===1}" onclick="slGrade(1)"><span class="g1">Missed</span></button><button data-sw="r" class="${g===3?'on':''}" aria-pressed="${g===3}" onclick="slGrade(3)"><span class="g3">Right</span></button></div>`
      :`<div class="pd-go" style="margin-top:16px"><button class="btn big" type="button" data-check="Show it" onclick="slGo()">Show it</button></div>`}`;
  pdMount(el);
}
/* keys: space or Enter goes on, or takes the mark the pad chose; 1 missed, 3 right */
function slKey(e){
  if(view!=='drill'||drillMode!=='slip'||e.repeat||e.metaKey||e.ctrlKey||e.altKey||!SL.step||SL.step==='end')return; const tg=e.target, go_=e.code==='Space'||e.key==='Enter';
  if(go_&&tg&&tg.closest&&tg.closest('button,[role=button]'))return;
  if(SL.step==='seen'){const b=document.querySelector('#vDrill .grades button.on'), g=e.key==='1'?1:e.key==='3'||e.key==='2'?3:go_&&b?(b.dataset.sw==='r'?3:1):0;if(g){e.preventDefault();e.stopImmediatePropagation();slGrade(g);}}
  else if(go_&&SL.step!=='ask'){e.preventDefault();e.stopImmediatePropagation();slGo();}
}
DRILL_SCREENS.slip={start:slStart,render:slRender};   /* Your slips (js/drills.js) */
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
