/* The one frame of a round (v121). Every drill stands in it, so that nothing has to be looked for twice: a thin line of
   progress at the top; what is asked, how far he is and the way out on one line; the question with its choices under it, and
   the answer under those, so that nothing above it moves; and the one thing to press at the foot of the screen, always in the
   same place. A round ends on one screen: how it went, what to look at again, Done and another round.
   A drill keeps its own questions and its own answers; it says what goes in here, and never where. */

/* ---------- a screen of a round ---------- */
/* o: {p: how far, 0 to 1 (left out: nothing to count; its line keeps its place), kind: what is asked, at: "3 / 12", back: js that takes the last answer back (backT: what it says it does), exit: js,
   exitT: what the way out is called where it is not "exit", body, cls: a class for the card, card: all its classes where it is a card of
   its own kind, foot: the buttons (frBtn), pad: a card he writes on, whose boxes take the height that is left (pdFit, js/pad.js)} */
function frPage(o){return `<div class="fr">${frTop(o)}<div class="${o.card||'qbox fr-box'}${o.cls?' '+o.cls:''}">${o.body}</div>${o.foot?`<div class="qfoot fr-foot${o.pad?' pd-go':''}">${o.foot}</div>`:''}</div>`;}
function frTop(o){
  const link=(t,js,why)=>`<span class="link" role="button" tabindex="0" onclick="${js}"${why?` title="${why}"`:''}>${t}</span>`;
  return `${o.exitT==='← drills'?'':`<div class="sbar${o.p==null?' fr-none':''}"><i style="width:${Math.round(100*Math.min(1,o.p||0))}%"></i></div>`}
    <div class="rev-top fr-top"><span class="qtype">${o.kind}</span><span class="qprog">${o.back?link('← back',o.back,o.backT||'take back the last answer (u)')+'&nbsp;·&nbsp;':''}${o.at?`<span class="fr-at">${o.at}</span>&nbsp;·&nbsp;`:''}${link(o.exitT||'exit',o.exit)}</span></div>`;
}
/* the top line of a drill's own menu, or of a page that is no round: the same line, and the way out where it always is */
const frHead=(kind,exit,at)=>frTop({kind,exit,at,exitT:'← drills'});
/* a button of the foot. o: {ghost, sw: the swipe that presses it (l, r), off: not yet, check: what it says while there is no ink to check
   (js/pad.js)} */
function frBtn(t,js,o){o=o||{};return `<button class="btn big${o.ghost?' ghost':''}"${o.sw?` data-sw="${o.sw}"`:''}${o.check?` data-check="${o.check}"`:''}${o.off?' disabled':''} onclick="${js}">${t}</button>`;}
/* the two ways to mark what only he can judge: the left one is the miss */
const frMarks=(no,yes,js)=>frBtn(no,js+'(false)',{ghost:1,sw:'l'})+frBtn(yes+' ✓',js+'(true)',{sw:'r'});

/* ---------- the end of a round ---------- */
/* o: {ok, n, sum: in place of "9 of 12 right", sub: one quiet line, back: js, label, rows: what to look at again (shRow), more: a line under
   them, done: js, again: js, againT: what it is called}. Four rows are in sight, the others a tap away */
const frCheer=(ok,n)=>ok>=n*.8?'太好了！':ok>=n*.5?'不錯！':'加油！';
function frEnd(o){
  return `<div class="card done sd-done fr-end">${frBack(o.back)}<div class="zhd zh">${frCheer(o.ok,o.n)}</div>
    <div class="fr-sum">${o.sum||`${o.ok} of ${o.n} right`}</div>${o.sub?`<div class="small muted">${o.sub}</div>`:''}${frRows(o.label,o.rows||[])}${o.more||''}
    <div class="qfoot">${o.again?frBtn('Done',o.done,{ghost:1})+frBtn(o.againT||'Another round',o.again):frBtn('Done',o.done)}</div></div>`;
}
const frBack=js=>js?`<div class="small sd-back"><span class="link" role="button" tabindex="0" onclick="${js}" title="take back the last answer (u)">← back</span></div>`:'';
function frRows(label,R){
  if(!R.length)return ''; const rest=R.slice(4);
  return `<div class="lab fr-lab">${label||'Look at again'}</div><div class="rwl fr-rows">${R.slice(0,4).join('')}</div>${rest.length?`<details class="fr-more"><summary class="link small">${rest.length} more</summary><div class="rwl fr-rows">${rest.join('')}</div></details>`:''}`;
}

/* a sentence in that list, shown whole; a tap says it */
const frLine=(zh,en)=>shRow({on:`snSpeak(${JSON.stringify(zh).replace(/"/g,'&quot;')},0.85)`,cls:'fr-long',t:`<span class="zh" lang="zh-Hant">${esc(zh)}</span>`,d:esc(en||''),r:SPK_SVG});

/* ---------- one tap is one tap ---------- */
/* The button that goes on stands where the one before it stood, so the second tap of two would press it too. It does not count: not
   within a third of a second of the page having changed (nobody has read it by then), and not as the second click of a mouse. It opens
   nothing under it either where the round has just been left (the whole page listens: js/boot.js). A key, or a click made by code, has
   no detail and always counts. */
let FR_AT=-1e9;
function frTurned(){FR_AT=performance.now();}
function frTap(e){
  const ago=performance.now()-FR_AT, second=e.detail>1&&(ago<700||!!e.target.closest('.fr .opts,.fr-foot'));
  if(e.detail&&(ago<350||second)){e.stopPropagation();e.preventDefault();}
}
/* and the second press of a mouse marks no words on the card that has just come */
function frPress(e){if(e.detail>1&&performance.now()-FR_AT<700)e.preventDefault();}
/* the keys of the foot, for a drill that has none of its own for them: Enter presses the one button there is, 1 and 2 the left and
   the right one of two. Enter on another button is that button's */
function frKey(e){
  const B=[...document.querySelectorAll('.fr-foot .btn')].filter(b=>b.getClientRects().length&&!b.disabled), b=B.length===1&&e.key==='Enter'?B[0]:B.length===2&&/^[12]$/.test(e.key)?B[+e.key-1]:null, on=e.target.closest&&e.target.closest('button,a,[role=button]');
  if(!b||e.key==='Enter'&&on&&!on.closest('.fr-foot'))return;
  e.preventDefault(); e.stopImmediatePropagation(); b.click();
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
