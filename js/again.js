/* Learn again (v98): a set of words run again as often as he likes, and the words of a lesson started over. Prefix la*.

   Practice. He chooses the set (聽寫 1, 聽寫 2 or the whole lesson), the part (all, the first or the second half, or the ones he
   missed) and whether the words are shown first or asked first. They come five at a time, or three when they are hard (the
   sitting's own rule, TM_BATCH and TM_HARD): looked at and copied, then asked from memory. Right the first time, a word is
   done. Missed or shaky, it is shown again and must be right twice, with four other words in between each time: the next
   words of the round, or, when there are none, words of it that are done already.

   It runs in the sitting (js/sitting.js, TS.src 'again'), so the card, the pad, the grades, the keys, the swipes and "← back"
   are Review's. What it adds are two kinds of card: 'look' (the word, to copy) and 'prac' (asked, and graded, and no more).

   Practice changes nothing on the card of a word he has started. The answers go into the record of his study under a kind
   of their own ('o', js/study.js: 0 shown, 1 missed, 2 shaky, 3 right the first time, 4 right after that), the minutes under
   'p'. Two things are real: a word he has never started is started, as the day's set does it; and with "Ask me first" a word
   that is due today, and that he has not seen or written today, is today's write. A word shown here today proves no long
   gap today, written (tmSeen, js/term.js) or read (sdSeen, js/study.js), and Refresh leaves it out. A word of the books before the term is only ever practised.

   Start over (tmOver, js/term.js) is the other thing on the same sheet: the words are taught again as new ones.

   The first half touches neither the page nor the deck (tools/term_sim.mjs runs it). */

/* ============ THE ROUND ============ */
const LA_GAP=4, LA_TWICE=2;
/* ids in the order they are taught; ask: asked before they are shown; hard: {id: 1}. w[id] = {s: 'todo' · 'show' · 'ask' · 'wait'
   (missed: `need` more times right) · 'done', ok: was the first answer right}; seq: the words as they came past */
function laNew(ids,ask,hard){const w={};ids.forEach(id=>{w[id]={s:'todo'};});return {ids:ids.slice(),ask:ask?1:0,hard:hard||{},w,seq:[],cur:null};}
/* how many other words came past since this one */
function laSince(r,id){const i=r.seq.lastIndexOf(id);return i<0?Infinity:new Set(r.seq.slice(i+1)).size;}
/* the next words to begin: up to five, fewer once three of them are hard; one left over joins them */
function laBatch(r){
  const todo=r.ids.filter(id=>r.w[id].s==='todo'), out=[]; let h=0;
  for(const id of todo){out.push(id);if(r.hard[id])h++;if(out.length===TM_BATCH||h===TM_HARD)break;}
  if(todo.length===out.length+1)out.push(todo[out.length]); return out;
}
/* the next card, {id, look: 1 when it is shown and not asked}; null when the round is over */
function laNext(r){
  if(r.cur)return r.cur;
  const is=s=>r.ids.filter(id=>r.w[id].s===s), old=(a,b)=>r.seq.lastIndexOf(a)-r.seq.lastIndexOf(b), wait=is('wait').sort(old), gap=Math.min(LA_GAP,r.ids.length-1);
  const back=wait.find(id=>laSince(r,id)>=gap); if(back)return r.cur={id:back};
  let show=is('show'), ask=is('ask');
  if(!show.length&&!ask.length){const b=laBatch(r);b.forEach(id=>{r.w[id].s=r.ask?'ask':'show';});if(r.ask)ask=b;else show=b;}
  if(show.length)return r.cur={id:show[0],look:1};
  if(ask.length)return r.cur={id:ask[0]};
  if(!wait.length)return null;
  return r.cur={id:is('done').sort(old)[0]||wait[0]};      /* nothing new left to put between: a word that is done */
}
function laPast(r,id){if(r.seq[r.seq.length-1]!==id)r.seq.push(id);r.cur=null;}
/* the word on the card was looked at */
function laLooked(r){const id=r.cur.id;if(r.w[id].s==='show')r.w[id].s='ask';laPast(r,id);}
/* it was answered. `shown`: a miss that has been shown again already (a new word, learned on its own card) */
function laAnswer(r,g,shown){
  const id=r.cur.id, x=r.w[id]; if(x.ok===undefined)x.ok=g>=3?1:0; laPast(r,id);
  const over=x.s==='done';                         /* done already and only put between: missed, it is shown again, and stays done */
  if(g>=3){if(x.s!=='wait'||--x.need<=0){x.s='done';delete x.need;}return;}
  if(!over){x.s='wait';x.need=LA_TWICE;} if(!shown)r.cur={id,look:1};
}
const laDone=r=>r.ids.filter(id=>r.w[id].s==='done').length;
const laMiss=r=>r.ids.filter(id=>r.w[id].ok===0);
/* {n: asked, ok: right the first time} */
const laScore=r=>{const n=r.ids.filter(id=>r.w[id].ok!==undefined).length;return {n,ok:n-laMiss(r).length};};

/* a half of a list; the first has the odd word */
function laHalf(ids,k){const c=Math.ceil(ids.length/2);return k==='a'?ids.slice(0,c):k==='b'?ids.slice(c):ids.slice();}
/* The words of `ids` he missed: the last time each was asked for (written, marked in class, or the first time in a round of
   practice), it was not right. `days`: the record; `card(id)`: does its card say so, for a word the record does not know. */
function laMissed(ids,days,card){
  const left=new Set(ids), bad=new Set();
  for(const day of Object.keys(days||{}).sort().reverse()){
    if(!left.size)break; const got={};
    sdAnswers(days[day]).forEach(o=>{if(left.has(o.id)&&('cpwe'.includes(o.k)||o.k==='o'&&'123'.includes(o.g)))got[o.id]=o.k==='c'||+o.g>=3;});
    for(const id in got){left.delete(id);if(!got[id])bad.add(id);}
  }
  return ids.filter(id=>bad.has(id)||left.has(id)&&card(id));
}

/* The round is kept on this device as it stands, so that closing the app does not end it (until the day turns, as before). It
   is written before each card, and with no round open what was kept goes (laKeep). */
const LA_KEY='zika_again';
function laKeep(){
  const r=LA.r; try{if(r&&!r.over&&r.day===tmToday())store.setItem(LA_KEY,JSON.stringify({r,at:LA.at,from:LA.from}));else store.removeItem(LA_KEY);}catch(e){}
}
function laLoad(){   /* at start-up (js/boot.js) */
  let k=null; try{k=JSON.parse(store.getItem(LA_KEY)||'null');}catch(e){} const r=k&&k.r;
  if(r&&r.w&&Array.isArray(r.ids)&&r.day===tmToday()&&r.ids.every(id=>r.w[id]&&tmW(id))){LA.r=r;LA.at=k.at||'';LA.from=k.from==='rev'?'home':k.from||'home';}else laKeep();
}
/* "聽寫 1 · 4 of 12 words", or '' when no round is open */
const laOpen=()=>LA.r&&!LA.r.over&&LA.r.day===tmToday()&&!LA.r.fresh?`${LA.at} · ${laDone(LA.r)} of ${LA.r.ids.length} words`:'';

/* ============ THE SHEET ============ */
/* r: the round. from: the screen it was started from. at: the round's name, at its top. pick: what the sheet has chosen */
const LA={r:null,from:'home',at:'',pick:null};
const LA_SETS=[[1,'聽寫 1'],[2,'聽寫 2'],[0,'Whole lesson']], LA_PARTS=[['all','All'],['a','First half'],['b','Second half'],['miss','The ones I missed']];
const laTerm=l=>!!(tmGet().lessons||{})[l];
/* a lesson's words by set, in the book's order: the term's split, and for an older lesson the same rule */
function laWords(l,k){
  const M=laTerm(l)?tmM():tmModel({lessons:{[l]:{}}},tmEnv()), Lm=M.lessons.find(x=>x.l===l); if(!Lm)return [];
  return k?Lm.sets[k-1].ids:Lm.sets[0].ids.concat(Lm.sets[1].ids);
}
function laPart(l,k,p){
  const ids=laWords(l,k); if(p!=='miss')return laHalf(ids,p);
  return laMissed(ids,sdDays(),id=>{const t=laTerm(l)?tmWordSt(id):null, x=knGet(id,'w');return t?t.g===1||t.g===2:!!(x&&x.x);});
}
/* from Today and from the end of a session: the words of the next 聽寫 or test, or the lesson he is on */
function laNextUp(){const e=tmNextDated();return e&&e.l?{l:e.l,k:e.kind==='d1'?1:e.kind==='d2'?2:0}:{l:shLesson(),k:0};}
function laSheet(l,k){LA.pick={l,k:k||0,p:'all',ask:0,over:0};const m=shHost();m.innerHTML=`<div class="modal-card la">${laHtml()}</div>`;m.style.display='flex';}
function laPick(k,v){const P=LA.pick;if(!P)return;P[k]=v;if(k==='k'&&P.p==='miss'&&!laPart(P.l,P.k,'miss').length)P.p='all';if(k!=='over')P.over=0;laPaint();}
function laPaint(){const c=document.querySelector('#shSheet .modal-card.la');if(c&&LA.pick)c.innerHTML=laHtml();}
function laHtml(){
  const P=LA.pick, term=laTerm(P.l), ids=laPart(P.l,P.k,P.p), n=ids.length, s=n===1?'':'s', zh=id=>`<span class="zh">${esc(tmW(id).t.split('（')[0])}</span>`;
  const pick=(key,list)=>`<div class="fopts">${list.map(([v,t,c])=>`<button type="button" class="${P[key]===v?'on':''}" aria-pressed="${P[key]===v}" onclick="laPick('${key}',${typeof v==='number'?v:`'${v}'`})">${t}${c===undefined?'':`<span class="n">${c}</span>`}</button>`).join('')}</div>`;
  const sets=LA_SETS.filter(([k])=>laWords(P.l,k).length), parts=LA_PARTS.map(([p,t])=>[p,t,laPart(P.l,P.k,p).length]).filter(x=>x[2]);
  const head=`<div class="sheet-h"><b>Learn again</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div><div class="small muted la-at">${esc(lnLabel(P.l))}</div>
    ${pick('k',sets)}<div class="la-g">${pick('p',parts)}</div>`;
  const say=`<div class="small muted la-say">${n===1?zh(ids[0]):n+' words, '+zh(ids[0])+' to '+zh(ids[n-1])}</div>`, old=term?tmOverIds(ids).length:0, was=term?tmOverToday(ids):null;
  if(P.over)return `${head}${say}<div class="lib-ask"><div class="lib-aq">Teach ${old===1?'this word':'these '+old+' words'} again as new${old<n?`? The other ${n-old===1?'one has':n-old+' have'} not been started.`:'?'}</div>
    <div class="small muted">They come back as new words over the next days, from your next session on. What you have done stays in your record, and until the day is over you can undo it.</div>
    <div class="sacts"><button class="btn ghost" onclick="laOver()">Yes, start over</button><button class="btn ghost" onclick="laPick('over',0)">No, leave them</button></div></div>`;
  return `${head}${say}${pick('ask',[[0,'Show me first'],[1,'Ask me first']])}
    <button class="btn big la-go" onclick="laGo()">Start · ${n} word${s}</button>
    ${was?`<div class="la-over small">Started over today: ${was.w.length} word${was.w.length===1?'':'s'} <span class="link" role="button" tabindex="0" onclick="laUnover(${was.at},'${esc(was.dv)}')">Undo</span></div>`:''}
    ${old?`<div class="la-over"><span class="link small" role="button" tabindex="0" onclick="laPick('over',1)">Start over</span></div>`:''}`;
}

/* ============ PRACTICE ============ */
function laName(P){return (P.k?LA_SETS.find(x=>x[0]===P.k)[1]:'Lesson '+lnInBook(P.l))+(P.p==='all'?'':P.p==='a'?', first half':P.p==='b'?', second half':', the ones you missed');}
function laGo(){const P=LA.pick, ids=P?laPart(P.l,P.k,P.p):[];if(!ids.length)return;LA.at=laName(P);LA.from=view==='rev'?'rev':view;shClose();laRun(ids,P.ask);}
/* a round over these words, in the order they are taught: the hard ones spread among the others (tmMix) */
function laRun(ids,ask){
  const hv={}; ids.forEach(id=>{if(sdHard(byId[id]))hv[id]=1;});
  LA.r=laNew(tmMix(ids,hv),ask,hv); LA.r.day=tmToday(); LA.r.fresh=1; go('rev');
}
/* The Review tab while a round is open is the round: he may have been in the dictionary or in another tab. Answers whether it was. */
function laShow(){
  const r=LA.r; if(!r||r.over||r.day!==tmToday()){LA.r=null;return false;}
  if(r.fresh){delete r.fresh;tmSitStart('again');}else{TS.on=true;TS.src='again';TS.page='';TS.undo.length=0;cur=null;rq=null;undoStack.length=0;tmSitNext();}
  return true;
}
/* The card for the sitting: which kind it is depends on what the word's own card says now. What he started in this round is
   written from memory as any new word is; with "Ask me first" the first time a word is asked can be today's write. */
function laCard(){
  const r=LA.r, n=r&&!r.over?laNext(r):null; laKeep(); if(!n)return null; const id=n.id;
  if(n.look)return {id,kind:'look',shown:true};
  const t=tmWordSt(id), x=r.w[id]; if(!tmHas(id))return {id,kind:'prac'};
  if(!t)return {id,kind:'new'};
  if(x.mine&&t.r===0)return {id,kind:'pend'};
  return {id,kind:r.ask&&x.ok===undefined&&laDue(id,t)?t.r===0?'pend':'due':'prac'};
}
function laDue(id,t){
  const day=tmToday(); if(t.l===day||tmSeen(S.cards,id,day)===day)return false;
  const p=tmNow(); return t.d<=day||tmStill(p,id,'due')||tmStill(p,id,'pend');
}
/* the word on a 'look' card is new to him, or was until this round showed it */
const laFresh=id=>{const t=tmWordSt(id);return tmHas(id)&&(!t||!!LA.r.w[id].mine&&!t.l);};
/* which kind of time the card on screen takes (sdScreen, js/study.js) */
function laTime(){const k=TS.kind, id=TS.cur;return k==='new'||k==='pend'||k==='look'&&laFresh(id)?sdWordKind(id):k==='due'?'w':'p';}
/* looked at and copied: the next card. On the pad each character is traced and written first (js/pad.js) */
function laSeen(){
  if(!TS.cur||TS.kind!=='look'||SD.paused||PD.fix)return; const id=TS.cur, isNew=tmHas(id)&&!tmWordSt(id);
  tmSitAway(3); tmSitSnap(); tmSitNote(isNew?'n':'o',0); TS.grade=0; TS.last=id; if(isNew){tmDoLearn(id);LA.r.w[id].mine=1;}
  laLooked(LA.r); laKeep(); PD.sheet=null; if(pdFixStart(id,null))tmSitRender(); else tmSitNext();
}
const laLine=()=>({frac:laDone(LA.r)/LA.r.ids.length,line:`${laDone(LA.r)} of ${LA.r.ids.length} words`});
/* he stops here: the same last screen, over the words that were asked */
function laFinish(){pdEnd();PD.fix=null;sdTouch();sdFlush();TS.cur=null;TS.kind='';if(!laScore(LA.r).n){laLeave();return;}LA.r.cur=null;LA.r.over=1;tmSitRender();}
function laEnd(el){
  const r=LA.r, s=laScore(r), miss=laMiss(r).length; r.over=1; laKeep();
  el.innerHTML=`<div class="card done sd-done">
    ${TS.undo.length?`<div class="small sd-back"><span class="link" role="button" tabindex="0" onclick="tmSitUndo()" title="take back the last answer (u)">← back</span></div>`:''}
    <div class="zhd zh">${miss?'再來一次':'做得好'}</div>
    <div class="sd-said"><span>${s.ok} of ${s.n} right the first time</span></div>
    <div class="small muted">${LA.at}</div>
    <div class="row sd-two la-two"><button class="btn ghost" onclick="laAgain(0)">Again</button>${miss?`<button class="btn ghost" onclick="laAgain(1)">Only the ones I missed</button>`:''}<button class="btn" onclick="laLeave()">Done</button></div></div>`;
  if(TS.n>0&&!TS.party){TS.party=1;haptic('done');}
}
function laAgain(miss){const r=LA.r;laRun(miss?laMiss(r):r.ids,r.ask);}
/* back to where it was started: the last screen of a session, Today, the Library */
function laLeave(){const b=LA.from;LA.r=null;laKeep();PD.fix=null;TS.on=false;TS.src='day';TS.cur=null;TS.kind='';TS.undo.length=0;shBackTo(b);}

/* ============ START OVER ============ */
/* It begins with his next session, so the one that is open ends here; and nothing answered before it can be taken back over it */
function laOver(){
  const P=LA.pick, r=P&&tmOver(laPart(P.l,P.k,P.p),{l:P.l,k:P.k,p:P.p}); if(!r)return;
  laClear(); toast(`${r.w.length} word${r.w.length===1?' starts':'s start'} over from your next session`,{action:'Undo',onAction:()=>laUnover(r.at,r.dv),ms:9000});
}
function laClear(){
  sdEnd(); SD.over=0; LA.r=null; laKeep(); TS.on=false; TS.cur=null; TS.kind=''; TS.undo.length=0; PD.fix=null; PD.sheet=null;
  shClose(); if(view==='rev')go('home'); else shRepaint();
}
function laUnover(at,dv){
  const ok=tmOverBack(at,dv); if(!ok&&!tmOvers().some(r=>r.at===at&&r.x)){shClose();toast('Its day is over: the words stay started over');return;}
  laClear(); toast('Taken back');
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
