/* The writing pad (v95). Prefix pd*. Instead of writing on paper and marking himself, he can write on the screen, with a
   finger or an Apple Pencil: one empty 田字格 a character, and js/marker.js looks at what he wrote. It is a way of writing
   the same card, not another drill: the sitting (js/sitting.js), the 聽寫 rehearsal and the mock test (js/rehearse.js)
   show it on their question side where the switch "Paper · Screen" says Screen. The switch belongs to this device (shUi),
   and Paper is what a device starts with.

   While he writes there is nothing to help him: no outline, no count, no snapping. Undo stroke, Clear, Check. After Check
   his ink stays, with the missing strokes in red and what does not belong struck out, one line says what is wrong, and
   the grade it comes to is chosen already. He changes it with one tap and his word is final; on a doubt nothing is
   chosen. A miss is then written again: the character plays once, he traces it, and writes it from memory.

   A sheet is one word's ink: {id, k (the kind of card), ch: its characters, ink: a list of lines for each, on a square of
   1000, res: what the marker says of each, once checked}. The one on the card lives in PD.sheet and is gone with the
   card; a rehearsal keeps one a word (RH.ink), stored at every step, so that a closed app costs the word on screen. */

const PD_INK='zika_ink', PD_RUN='zika_run', PD_KEEP=200;
/* live: the line being drawn. pen: a Pencil has been used since the app was opened, and touches on the boxes are the
   hand it is held in; penAt: when last. fix: the miss being written again. refs: every character as the marker reads it */
const PD={sheet:null,live:null,pen:false,penAt:0,fix:null,refs:null,busy:false};

const pdOn=()=>shUi('pad')==='screen';
const pdHan=t=>[...String(t||'').split('（')[0]].filter(c=>/\p{Script=Han}/u.test(c));
const pdInked=s=>!!s&&s.ink.some(x=>x.length>0);
/* `last`: the box of every line, in the order they were drawn, for Undo stroke; where that is not known, the boxes' own order */
const pdLast=s=>s.ink.flatMap((l,i)=>l.map(()=>i));
function pdNew(id,k){const w=tmW(id), ch=w?pdHan(w.t):[];return {id,k,ch,ink:ch.map(()=>[]),res:null,pick:{}};}
/* the sheet of the card on screen: the same one while the card is */
function pdSheet(){const s=PD.sheet;return s&&s.id===TS.cur&&s.k===TS.kind?s:PD.sheet=pdNew(TS.cur,TS.kind);}
/* does this card have the pad: a write, with a character to write */
const pdHere=()=>pdOn()&&TS.on&&!!TS.cur&&TS.kind!=='read'&&pdHan((tmW(TS.cur)||{}).t).length>0;
/* Paper · Screen */
function pdPut(on){
  pdEnd(); shUi('pad',on?'screen':null); if(on)loadStrokes(); else{if(!pdInked(PD.sheet))PD.sheet=null;PD.fix=null;const id=RH.ids[RH.i];if(RH.phase==='play'&&!pdInked(RH.ink[id]))delete RH.ink[id];}   /* a word he writes on paper after all is not an empty box */
  if(view==='set')renderSet(); else if(view==='rev'&&TS.on)tmSitRender(); else if(view==='drill'&&drillMode==='reh')rhRender(); else if(view==='drill'&&drillMode==='slip'){SL.s=null;slRender();}
}
function pdSwitch(){const s=pdOn();return `<div class="seg pd-sw" role="group" aria-label="write on">${[['Paper',0],['Screen',1]].map(([t,v])=>`<button type="button" class="${s===!!v?'on':''}" aria-pressed="${s===!!v}" onclick="pdPut(${v})">${t}</button>`).join('')}</div>`;}

/* ---------- the boxes ---------- */
/* `s`: a sheet. mode: 'write' he writes in it, 'back' what came of it, 'row' the same small, in a list */
function pdBoxes(s,mode,only){
  const at=only===undefined?s.ch.map((_,i)=>i):[only];
  return `<div class="pd pd-${mode}" data-n="${at.length}" data-id="${esc(s.id)}">${at.map(i=>`<div class="pd-box">${mode==='write'?'<div class="pd-under"></div>':''}<canvas data-i="${i}" role="img" aria-label="box ${i+1} of ${s.ch.length}"></canvas></div>`).join('')}</div>`;
}
const pdTools=()=>`<div class="pd-tools"><button class="btn sm ghost" type="button" data-pd="undo" onclick="pdUndo()">Undo stroke</button><button class="btn sm ghost" type="button" data-pd="clear" onclick="pdClear()">Clear</button></div><div class="pd-note small muted" aria-live="polite"></div>`;
/* the page he is on: another one may still hold boxes behind it */
const pdPage=()=>document.getElementById(view==='drill'?'vDrill':'vRev');
const pdAll=q=>[...pdPage().querySelectorAll(q)];
/* which sheet a canvas belongs to */
function pdOf(c){return c.closest('#vDrill')?drillMode==='slip'?SL.s:RH.ink[c.closest('.pd').dataset.id]:PD.fix&&c.closest('.pd-fix')?PD.fix.s:PD.sheet;}
/* The boxes he writes in are as large as fits with the buttons under them and nothing to scroll: side by side, two in a
   row on a phone (three for a word of five or more). Measured on the page as it is, with the boxes at nothing. */
function pdFit(root){
  (root||pdPage()).querySelectorAll('.pd').forEach(h=>{
    if(!h.isConnected||!h.getClientRects().length)return;
    const n=+h.dataset.n, small=innerWidth<701, gap=8; let size;
    const cols=h.classList.contains('pd-write')?Math.min(n,small?(n>4?3:2):n>8?5:4):Math.min(n,small?4:6), rows=Math.ceil(n/cols), W=(h.clientWidth-gap*(cols-1))/cols;
    if(h.classList.contains('pd-row'))size=56;
    else if(h.classList.contains('pd-back'))size=Math.min(W,h.closest('.tight')?72:innerHeight<900&&innerWidth>=900?112:140);
    else{
      h.style.setProperty('--pd','0px'); h.style.setProperty('--pdc',cols);
      const tabs=document.querySelector('.tabs'), foot=tabs&&getComputedStyle(tabs).position==='fixed'?tabs.offsetHeight:0;
      const go=pdAll('.pd-go')[0], fr=go&&h.closest('.fr'), end=go?go.getBoundingClientRect().bottom+scrollY:h.getBoundingClientRect().bottom+scrollY;
      const free=fr?go.getBoundingClientRect().top-h.closest('.stage').getBoundingClientRect().bottom:innerHeight-foot-end-12;   /* in the frame the button stands at the foot already: what is left is between it and the card */
      size=Math.max(84,Math.min(W,free/rows-gap*(rows-1)/rows,340));
    }
    size=Math.floor(size); h.style.setProperty('--pd',size+'px'); h.style.setProperty('--pdc',cols);
    const dpr=Math.min(3,window.devicePixelRatio||1);
    h.querySelectorAll('canvas').forEach(c=>{const px=Math.round(size*dpr);if(c.width!==px){c.width=c.height=px;}pdDraw(c);});
  });
}
function pdResize(){if(!pdAll('.pd').length)return;pdEnd();pdFit();if(PD.fix&&PD.fix.step==='trace')pdPlay(true);}

/* ---------- drawing ---------- */
function pdLine(g,p){
  g.beginPath(); g.moveTo(p[0][0],p[0][1]);
  for(let i=1;i<p.length-1;i++)g.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);
  const e=p[p.length-1]; g.lineTo(e[0],e[1]); g.stroke();
}
const pdPen=c=>Math.max(26,3000/(c.clientWidth||100));   /* the width of the ink, on the square of 1000: never under 3 px */
/* one box: his ink, and once it is checked what is missing in red and what does not belong struck out */
function pdDraw(c){   /* a box he can write in shows his ink and nothing of the marking, also when it has been looked at already */
  const s=pdOf(c), i=+c.dataset.i, g=c.getContext('2d'); if(!s||!s.ink[i])return;
  const k=c.width/1000, r=!c.closest('.pd-write')&&s.res&&s.res[i], extra=r&&r.ok===false?r.extra:[]; g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,c.width,c.height);
  g.setTransform(k,0,0,k,0,0); g.lineCap=g.lineJoin='round'; g.lineWidth=pdPen(c);
  s.ink[i].forEach((p,q)=>{g.strokeStyle=cssVar(extra.includes(q)?'--mut2':r&&r.ok&&r.order&&r.order.i===q?'--acc':'--ink');pdLine(g,p);});
  if(!r||r.ok!==false)return;
  g.strokeStyle=g.fillStyle=cssVar('--red');
  extra.forEach(q=>{   /* a short bar across its middle */
    const p=s.ink[i][q], m=Math.floor(p.length/2), a=p[Math.max(0,m-2)], b=p[Math.min(p.length-1,m+2)], L=Math.hypot(b[0]-a[0],b[1]-a[1])||1, x=p[m][0], y=p[m][1], ux=(a[1]-b[1])/L*70, uy=(b[0]-a[0])/L*70;
    pdLine(g,[[x-ux,y-uy],[x+ux,y+uy]]);
  });
  const d=(STROKES||{})[s.ch[i]]; if(r.wrote||r.blank||!d||!r.missing.length)return;
  /* where the stroke would stand in what he wrote: the marker's fit, turned round */
  const [a,b,e,c1,d1,f]=r.A, det=a*d1-b*c1; if(!(Math.abs(det)>.02))return;
  g.transform(d1/det,-c1/det,-b/det,a/det,(b*f-d1*e)/det,(c1*e-a*f)/det); g.transform(1,0,0,-1,0,900);
  r.missing.forEach(j=>{if(d.strokes[j])g.fill(new Path2D(d.strokes[j]));});
}

/* ---------- the pen ---------- */
function pdCanvas(s,i){return pdAll('.pd-write canvas').find(c=>+c.dataset.i===i&&pdOf(c)===s)||null;}
function pdDown(e){
  const c=e.target.closest&&e.target.closest('.pd-write canvas'); if(!c||SD.paused||PD.busy)return;
  const s=pdOf(c), i=+c.dataset.i, pen=e.pointerType==='pen'; if(!s||(PD.fix&&PD.fix.s===s&&PD.fix.step==='seen')||(e.pointerType==='mouse'&&e.button))return;
  e.preventDefault();
  if(pen){
    if(!PD.pen){PD.pen=true;s.ink=s.ink.map((x,j)=>{const y=x.filter(p=>!p.touch);if(y.length<x.length)pdStale(s,j);return y;});s.last=pdLast(s);pdAll('.pd-write canvas').forEach(pdDraw);}   /* what touched before the Pencil was the hand */
    PD.penAt=Date.now(); if(PD.live&&PD.live.touch){const o=PD.live.c;PD.live=null;pdDraw(o);} pdNote('');
  }else if(e.pointerType==='touch'&&PD.pen){if(Date.now()-PD.penAt>3000)pdNote('Touches are off while you use the Pencil. <span class="link" role="button" tabindex="0" onclick="pdFinger()">Use a finger</span>');return;}
  if(PD.live)return;   /* a second finger */
  const box=c.getBoundingClientRect(); s.res=null; if(PD.fix&&PD.fix.s===s)pdPlayStop();
  PD.live={id:e.pointerId,c,s,i,x:box.left,y:box.top,k:1000/(box.width||1),p:[],touch:e.pointerType==='touch'};
  try{c.setPointerCapture(e.pointerId);}catch(x){}
  const g=c.getContext('2d'); g.setTransform(c.width/1000,0,0,c.width/1000,0,0); g.lineCap=g.lineJoin='round'; g.lineWidth=pdPen(c); g.strokeStyle=cssVar('--ink'); PD.live.g=g;
  pdAdd([e]);
}
/* the points of one event drawn at once, without waiting for the next frame */
function pdAdd(evs){
  const L=PD.live, g=L.g; let q=L.p[L.p.length-1]; g.beginPath(); if(q)g.moveTo(q[0],q[1]);
  evs.forEach(e=>{const x=Math.max(-80,Math.min(1200,Math.round((e.clientX-L.x)*L.k))),y=Math.max(-80,Math.min(1200,Math.round((e.clientY-L.y)*L.k)));if(q&&Math.abs(x-q[0])+Math.abs(y-q[1])<3)return;if(!q)g.moveTo(x,y);g.lineTo(x,y);q=[x,y];L.p.push(q);});
  g.stroke();
}
function pdMove(e){
  const L=PD.live; if(!L||e.pointerId!==L.id)return; e.preventDefault(); if(e.pointerType==='pen')PD.penAt=Date.now();
  const all=e.getCoalescedEvents?e.getCoalescedEvents():[]; pdAdd(all.length?all:[e]);
}
function pdUp(e){if(PD.live&&(!e||e.pointerId===PD.live.id))pdEnd();}
/* the line is finished: kept when it is one. A phone call, a turned iPad and a repaint end it where it is */
function pdEnd(){
  const L=PD.live; if(!L)return; PD.live=null;
  let len=0; for(let i=1;i<L.p.length;i++)len+=Math.hypot(L.p[i][0]-L.p[i-1][0],L.p[i][1]-L.p[i-1][1]);
  if(len>=14){if(L.touch)L.p.touch=1;(L.s.ink[L.i]).push(L.p);pdStale(L.s,L.i);L.s.last=(L.s.last||[]).concat(L.i);}   /* a touch that moved nowhere is no stroke, for the marker either */
  const c=L.c.isConnected?L.c:pdCanvas(L.s,L.i); if(c)pdDraw(c); pdState();
}
function pdListen(){
  document.addEventListener('pointerdown',pdDown); document.addEventListener('pointermove',pdMove);
  document.addEventListener('pointerup',pdUp); document.addEventListener('pointercancel',pdUp);
  document.addEventListener('touchstart',e=>{if(e.target.closest&&e.target.closest('.pd-write .pd-box')&&e.cancelable)e.preventDefault();},{passive:false});   /* no loupe, no double tap */
  window.addEventListener('resize',pdResize);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){pdEnd();pdRunPut();}});
}
function pdFinger(){PD.pen=false;pdNote('');}
function pdNote(h){pdAll('.pd-note').forEach(n=>{if(n.innerHTML!==h)n.innerHTML=h;});}
/* the sheet he is writing on now */
function pdNow(){const c=pdAll('.pd-write canvas')[0];return c?pdOf(c):null;}
function pdUndo(){pdEnd();const s=pdNow();if(!s||!s.last||!s.last.length)return;const i=s.last[s.last.length-1];s.last=s.last.slice(0,-1);s.ink[i].pop();pdStale(s,i);pdPaint(s);}
function pdClear(){pdEnd();const s=pdNow();if(!s)return;s.ink=s.ink.map((_,i)=>{pdStale(s,i);return [];});s.last=[];pdPaint(s);}
/* the ink of a box changed: what was made of it, which of two look-alikes he said it was, and the mark he gave the word at the
   end of a rehearsal, no longer stand */
function pdStale(s,i){s.res=null;delete s.pick[i];if(RH.ink[s.id]===s){delete RH.said[s.id];delete RH.marks[s.id];}}
function pdPaint(s){pdAll('.pd-write canvas').forEach(c=>{if(pdOf(c)===s)pdDraw(c);});pdState();}
/* the buttons under the boxes, as the sheet stands */
function pdState(){
  const s=pdNow(); if(!s)return; const ink=pdInked(s);
  pdAll('[data-pd]').forEach(b=>{b.disabled=!ink;});
  const go=pdAll('.pd-go [data-check]')[0]; if(go)go.textContent=ink?'Check':go.dataset.check;
}

/* ---------- the marker ---------- */
function pdRefs(){
  if(PD.refs)return PD.refs; const R={}; for(const c in STROKES||{})R[c]=mkRef(STROKES[c].medians);
  if(Object.keys(R).length)PD.refs=R; return R;
}
function pdJudge(ch,ink){const R=pdRefs();return !ink.length?{ok:false,blank:true,missing:[],extra:[],why:'',wrote:'',ask:null}:!R[ch]?{ok:null,missing:[],extra:[],why:'none',wrote:'',ask:null}:mkJudge(ink,ch,R,1000);}
const pdLook=s=>{s.res=s.ch.map((c,i)=>pdJudge(c,s.ink[i]));Object.entries(s.pick).forEach(([i,c])=>pdPick(s,+i,c));};   /* asked once */
/* every character of the sheet judged; `then` once it is */
function pdCheck(s,then){
  pdEnd(); if(s.res){then();return;} PD.busy=true;
  loadStrokes().then(()=>pdLook(s)).finally(()=>{PD.busy=false;then();});
}
/* the first character the lines do for more than one of: he is asked which one he wrote, before the answer is shown */
const pdAsk=s=>s&&s.res?s.res.findIndex(r=>r.ask):-1;
function pdAskHtml(s,i,pick){
  return `<div class="pd-ask"><div class="hint">Which one did you write?</div>${pdBoxes(s,'back',i)}
    <div class="pd-pick">${s.res[i].ask.slice().sort().map(c=>`<button type="button" class="zh" onclick="${pick}('${c}')">${esc(c)}</button>`).join('')}</div>
    <div><span class="link small" role="button" tabindex="0" onclick="${pick}('')">neither, or not sure</span></div></div>`;
}
function pdPick(s,i,c){
  const r=s.res[i]; if(!r||!r.ask)return; r.ask=null; r.said=c||'?'; s.pick[i]=c;
  if(!c)r.why='which'; else{r.ok=c===s.ch[i];r.wrote=r.ok?'':c;r.why='';}
}
/* the grade it comes to: 3 every stroke is there and nothing more, 1 something is wrong, 0 a doubt. The order of the
   strokes is said and lowers nothing */
function pdGrade(s){return !s||!s.res?0:s.res.some(r=>r.ok===false)?1:s.res.every(r=>r.ok)?3:0;}
const PD_NTH=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
function pdWhy(ch,r){
  const n=(k,t)=>(k===1?'one stroke':k+' strokes')+' '+t, z=c=>`<b class="zh">${esc(c)}</b>`;
  if(r.blank)return 'nothing written';
  if(r.wrote)return `you wrote ${z(r.wrote)}, this word has ${z(ch)}`;
  if(r.ok===false)return [r.missing.length?n(r.missing.length,'missing'):'',r.extra.length?n(r.extra.length,'too many'):''].filter(Boolean).join(', ');
  if(r.ok===null)return 'not sure: '+({joined:'some strokes run together',split:'a stroke looks drawn in two',place:'a stroke is off its place',length:'a stroke looks too long or too short',none:'the app has no strokes for it',which:'it could be another character'}[r.why]||'please mark it yourself');
  return r.order?`right, but in Taiwan the ${r.order.name} comes ${PD_NTH[r.order.at]||r.order.at+1+'th'}`:'';
}
/* one line for each character with something to say; one for the word when there is nothing (`row`: in a list, none) */
function pdSay(s,row){
  if(!s||!s.res||(row&&pdGrade(s)===3&&!s.res.some(r=>r.order)))return ''; if(s.res.every(r=>r.blank))return '<div class="pd-say small">Nothing written.</div>';
  const L=s.ch.map((c,i)=>[c,pdWhy(c,s.res[i]),s.res[i]]).filter(x=>x[1]);
  return `<div class="pd-say small">${L.length?L.map(([c,t,r])=>`<div${r.ok===false?' class="no"':''}><b class="zh">${esc(c)}</b>: ${t}</div>`).join(''):'<div class="yes">Every stroke is there.</div>'}</div>`;
}
/* the suggestion on the grade buttons: chosen, for one tap or Enter to take */
function pdSuggest(el){
  if(!pdHere()||!TS.revealed||PD.fix)return; const g=pdSuggested(); if(!g)return;
  const b=el.querySelector('.grades [data-sw="'+(g===3?'r':g===2?'u':'l')+'"]'); if(b){b.classList.add('on');b.setAttribute('aria-pressed','true');}
}
/* a word whose meaning he looked at can get no better than ~, and a new one is then learned */
function pdSuggested(){const g=pdGrade(PD.sheet);return g===3&&tmSitCapped()?(TS.kind==='new'?1:2):g;}
function pdTake(){const b=document.querySelector('#vRev .grades button.on');if(b)b.click();return !!b;}

/* ---------- a miss, written again ---------- */
/* {id, ch: the characters to do, i, step: 'trace' over the outline, 'write' from memory, 'seen' what came of it, s: its
   sheet of one box}. It changes no grade; its time is the word's. */
function pdFixStart(id,s){
  if(!pdOn())return false; const w=tmW(id), all=[...new Set(pdHan(w&&w.t))], res=s&&s.id===id?s.res:null;
  const bad=res?all.filter(c=>s.ch.some((x,i)=>x===c&&res[i].ok!==true)):[], ch=(bad.length?bad:all).filter(c=>(STROKES||{})[c]); if(!ch.length)return false;
  PD.fix={id,ch,i:0,step:'',s:null}; pdFixStep('trace'); return true;
}
function pdFixStep(step){const F=PD.fix;F.step=step;if(step!=='seen')F.s={id:F.id,k:'fix',ch:[F.ch[F.i]],ink:[[]],res:null,pick:{}};}
function pdFixGo(){
  const F=PD.fix; if(!F||PD.busy)return; pdEnd();
  if(F.step==='trace'){pdFixStep('write');tmSitRender();}
  else if(F.step==='write')pdCheck(F.s,()=>{if(PD.fix!==F)return;const r=F.s.res[0];if(r.ask){r.ask=null;r.ok=true;}pdFixStep('seen');tmSitRender();});
  else if(F.i+1<F.ch.length){F.i++;pdFixStep('trace');tmSitRender();}
  else pdFixEnd();
}
function pdFixAgain(){if(!PD.fix)return;pdFixStep('trace');tmSitRender();}
function pdFixEnd(){PD.fix=null;pdEnd();sdTouch();sdAlso((TS.undo[TS.undo.length-1]||{}).sd);tmSitNext();}
function pdFixHtml(){
  const F=PD.fix, w=tmW(F.id), c=F.ch[F.i], many=F.ch.length>1?` · ${F.i+1} of ${F.ch.length}`:'', seen=F.step==='seen', bad=seen&&F.s.res[0].ok!==true;
  return `<div class="stage pd-stage pd-fix"><div class="hint">${F.step==='trace'?`Watch <b class="zh">${esc(c)}</b> once, then trace it`:seen?'What you wrote':'Now from memory'}${many}</div>
    ${F.step==='trace'?'':`<div class="pyline">${tonePinyin(esc(w.p))}</div>`}
    ${pdBoxes(F.s,seen?'back':'write')}${seen?pdSay(F.s):pdTools()}</div>
    <div class="pd-go"><button class="btn big" type="button" onclick="pdFixGo()">${F.step==='trace'?'Now from memory':seen?(F.i+1<F.ch.length?'Next character':'Go on'):'Check'}</button>
    <div class="pd-skip small">${bad?'<span class="link" role="button" tabindex="0" onclick="pdFixAgain()">once more</span> · ':''}<span class="link" role="button" tabindex="0" onclick="pdFixEnd()">skip</span></div></div>`;
}
/* the character plays once under the box, in Taiwan's order, and leaves its outline to trace */
function pdPlay(still){
  const F=PD.fix, u=document.querySelector('#vRev .pd-fix .pd-under'); if(!F||!u)return; u.id='pdPlay';
  renderStrokes('pdPlay',F.ch[F.i],{size:u.clientWidth||102,still,done:()=>setTimeout(()=>{if(PD.fix===F&&F.step==='trace')pdPlayStop();},500)});
  if(still)ensureHW().then(pdPlayStop);
}
function pdPlayStop(){(STROKE_W.pdPlay||[]).forEach(w=>{try{w.hideCharacter({duration:0});}catch(e){}});}

/* what the pad does once its page is drawn */
function pdMount(root){
  if(!root.querySelector('.pd'))return; pdFit(root); pdState(); if(PD.fix&&PD.fix.step==='trace'&&root.querySelector('.pd-fix'))pdPlay();
}

/* ---------- ink kept on this device ---------- */
/* A line in few letters: only the points it cannot do without (within 6 of a thousand), each as two pairs of base 36.
   Lines are joined by ',' and characters by '|'. */
function pdThin(p){
  const keep=new Set([0,p.length-1]), go=(a,b)=>{let m=0,at=-1;const dx=p[b][0]-p[a][0],dy=p[b][1]-p[a][1],L=Math.hypot(dx,dy);for(let i=a+1;i<b;i++){const d=L?Math.abs((p[i][0]-p[a][0])*dy-(p[i][1]-p[a][1])*dx)/L:Math.hypot(p[i][0]-p[a][0],p[i][1]-p[a][1]);if(d>m){m=d;at=i;}}if(m>6){keep.add(at);go(a,at);go(at,b);}};
  go(0,p.length-1); return p.filter((_,i)=>keep.has(i));
}
const pdPack=ink=>ink.map(x=>x.map(p=>pdThin(p).map(q=>q.map(v=>Math.max(0,Math.min(1295,v+80)).toString(36).padStart(2,'0')).join('')).join('')).join(',')).join('|');
const pdUnpack=t=>String(t).split('|').map(x=>x.split(',').filter(Boolean).map(p=>(p.match(/.{4}/g)||[]).map(q=>[parseInt(q.slice(0,2),36)-80,parseInt(q.slice(2),36)-80])));
function pdInkGet(){try{const x=JSON.parse(store.getItem(PD_INK)||'[]');return Array.isArray(x)?x:[];}catch(e){return [];}}
/* what he marked otherwise than the marker did, or where it was not sure: the last 200, for setting its limits by his hand */
function pdKeepInk(s,g,took){   /* took: the app itself suggested no better, because he had looked at the meaning */
  const said=pdGrade(s); if(!pdInked(s)||!s.res||said===g||(said===3&&(g===2||took)))return;
  const w=tmW(s.id), L=pdInkGet(); L.push({d:tmToday(),w:w?w.t:'',c:s.ch.join(''),said,g,why:s.res.map(r=>r.why||(r.wrote?'='+r.wrote:r.ok===false?'-'+r.missing.length+'+'+r.extra.length:'')).join('|'),ink:pdPack(s.ink)});
  try{store.setItem(PD_INK,JSON.stringify(L.slice(-PD_KEEP)));}catch(e){}
}
function pdCopy(){
  const L=pdInkGet(), t=JSON.stringify({app:APP_VERSION,square:1000,off:80,ink:L}), n=L.length;
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(()=>toast(n+' piece'+(n===1?'':'s')+' of ink copied'),()=>prompt('Copy this:',t)); else prompt('Copy this:',t);
}

/* ---------- a rehearsal written on the screen ---------- */
/* The run is stored with its ink while it has any, in this browser, for the day: started again, it goes on where it was,
   with the marks he gave and which of two look-alikes he said he wrote. */
function pdRunPut(){
  const has=Object.values(RH.ink).some(pdInked); if(!has||!['play','ask','mark'].includes(RH.phase)||drillMode!=='reh')return;
  const ink={}, pick={}, last={}; for(const id in RH.ink){ink[id]=pdPack(RH.ink[id].ink);last[id]=(RH.ink[id].last||[]).join();if(Object.keys(RH.ink[id].pick).length)pick[id]=RH.ink[id].pick;}
  try{store.setItem(PD_RUN,JSON.stringify({day:tmToday(),ids:RH.ids,i:RH.i,end:RH.phase!=='play'?1:0,seen:RH.seen,title:RH.title,back:RH.back,mock:RH.mock,k:RH.k,marks:RH.marks,said:RH.said,pick,last,ink}));}catch(e){}
}
function pdRunGet(){
  try{const r=JSON.parse(store.getItem(PD_RUN)||'null');return r&&r.day===tmToday()&&Array.isArray(r.ids)&&r.ids.length&&r.ids.every(id=>tmW(id))?r:null;}catch(e){return null;}
}
function pdRunDrop(){try{store.removeItem(PD_RUN);}catch(e){}}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
