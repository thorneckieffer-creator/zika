/* His own sentences (v118). Prefix ow*. He learns by making them, and the app cannot tell whether one is right. So it writes the
   question out for Claude (Check mine: claude.ai in a new tab, as Ask Claude does; he presses send himself), takes what he brings
   back, and keeps the sentences that stand under their pattern. No key, no server, no cost (docs/costs.md has what checking inside
   the app would take).

   S.own[id] = { at, d, p, w, e, c, r, q, x }
     at  when the row last changed (ms): of two copies of a deck the later row wins (mgRows, js/merge.js)
     d   the day he made it · p  the pattern · w  what he said · e  the situation he had in mind, when a question gave one
     c   y it was right · f it was put right, and r is the fixed sentence · nothing: not checked
     q   when he asked Claude about it (ms), while he has not said what came back · x  the day it was taken off
   A sentence that was put right also goes on the list of his mistakes (js/mistakes.js). One he marked "Not yet" himself is not kept
   here: the page would show a wrong sentence beside the models. */
const OW_ASKED=12*3600000;   /* how long the page still asks what came back */
const owRows=()=>S.own||(S.own={});
const owOf=p=>Object.keys(owRows()).filter(id=>{const r=S.own[id];return r.p===p&&r.w&&!r.x;}).sort((a,b)=>S.own[b].d.localeCompare(S.own[a].d)||S.own[b].at-S.own[a].at);
const owLine=s=>String(s||'').replace(/\s*\n\s*/g,' ').trim();   /* one sentence, one line */
const owIsAsked=q=>!!(q.own&&(owRows()[q.own]||{}).q);   /* a round's question: is he waiting for what Claude said? */
const owCopyOf=r=>r?JSON.parse(JSON.stringify(r)):null;
/* kept under its pattern; the same sentence again is the same row. → its id */
function owPut(p,w,e){
  const R=owRows(), now=Date.now(), b=msBare(w); let id=owOf(p).find(i=>msBare(R[i].w)===b);
  if(id){R[id].at=now;if(e)R[id].e=e;}
  else{for(let t=now;R[id='o'+t.toString(36)];t++);R[id]={at:now,d:tmToday(),p,w:owLine(w)};if(e)R[id].e=e;}
  return id;
}
function owBack(u){if(u){owRows()[u.id]=u.was?Object.assign(u.was,{at:Date.now()}):{at:Date.now(),x:tmToday()};}}
/* the one he asked about last, while he has not said what came back: a phone may have closed the app while he was with Claude */
function owWaiting(){const R=owRows(), now=Date.now();return Object.keys(R).filter(id=>R[id].q&&R[id].w&&!R[id].x&&now-R[id].q<OW_ASKED).sort((a,b)=>R[b].q-R[a].q)[0]||'';}

/* ---------- the question ---------- */
function owText(o){
  const g=GP[o.p], p=g&&g.p, c=gqCond(o.p);
  return `I study 當代中文課程 at NTNU in Taipei, now Book ${bookOf(shLesson())} Lesson ${lnInBook(shLesson())}. I made a sentence with ${p?gqName(p):'this pattern'}${p?` (${p.pat?p.pat+'; ':''}Book ${bookOf(g.l)} Lesson ${lnInBook(g.l)})`:''}.${c?` What has to be true for it: ${c}`:''}${o.e?` The situation I had in mind: ${o.e}`:''}
My sentence: ${o.w}
1. Is it right in Taiwan${o.e?', in that situation':''}? 2. The smallest fix, as one sentence on a line of its own, so that I can copy it. 3. How a Taiwanese speaker would say it. 4. Why, in plain words. Use traditional characters, and give pinyin and meaning for words above my lesson.`;
}
/* The links under a sentence, or under the box it is written in: `w` the sentence, '' while nothing is written. They are links and not
   buttons, so that a phone with the Claude app can open it there */
function owLinks(o){
  const on=!!msBare(o.w);
  return `<span class="ak ow-ak"${on?'':' hidden'}><a class="link small" href="${akHref(owText(o))}" target="_blank" rel="noopener noreferrer" onclick="owAsked(this)" title="opens claude.ai with the question written out; you press send">Check mine ↗</a><button type="button" class="link small" onclick="akCopy(this);owAsked(this)">Copy the question</button></span>`;
}
/* the part of the page a sentence stands in: whose it is, for the two links and the box */
const owWrap=(o,html)=>`<div class="ow" data-p="${o.p}" data-e="${esc(o.e||'')}" data-w="${esc(o.w||'')}" data-id="${o.id||''}">${html}</div>`;
const owBoxHtml=(o,say,on)=>`<textarea class="gtxt zh ow-in" lang="zh-Hant" rows="2" maxlength="300" placeholder="${say}" aria-label="${say}" oninput="owTyped(this)${on?';'+on:''}">${esc(o.w||'')}</textarea>`;
function owTyped(t){
  const b=t.closest('.ow'), w=t.value.trim(), k=b.querySelector('.ow-ak'), on=!!msBare(w); b.dataset.w=w;
  if(k){k.hidden=!on;k.querySelector('a').href=akHref(owText({p:b.dataset.p,e:b.dataset.e,w}));}
  const s=b.querySelector('.ow-keep'); if(s){s.hidden=!on;msDraft('own:'+b.dataset.p,w?{w}:null);}   /* kept on the device until he keeps it or asks */
}
/* he went to ask: the sentence is stored before he leaves the page, and the page asks for the answer when he is back */
function owAsked(el){
  const b=el.closest('.ow'), D=b.dataset, id=D.id||owPut(D.p,D.w,D.e), r=owRows()[id]; r.q=r.at=Date.now(); if(!D.id)msDraft('own:'+D.p,null); OW.new=''; save();   /* what it was before (checked, or put right) stands until he says what came back */
  const q=gq&&gq.state==='show'&&gq.qs[gq.i]; if(q&&q.k==='say'&&q.p.id===D.p){q.own=id;q.mine=D.w;}
  setTimeout(shRepaint,60);   /* not inside the tap: the link has to open first */
}

/* ---------- what came back ---------- */
/* Save the fix is the filled button only where it answers the question of a round; on the page the round's own start is */
function owAnswerBox(id){
  const t=(msDraft('fix:'+id)||{}).w||'';
  return `<div class="ow-box"><textarea class="gtxt zh" id="owFix" lang="zh-Hant" rows="2" maxlength="600" placeholder="Paste the fixed sentence" aria-label="Paste the fixed sentence" oninput="document.getElementById('owSave').disabled=!msBare(this.value);msDraft('fix:${id}',this.value?{w:this.value}:null)">${esc(t)}</textarea>
    <div class="row ow-two"><button class="btn ghost" type="button" onclick="owRight('${id}')">It was right ✓</button><button class="btn${owAsking(id)?'':' ghost'}" type="button" id="owSave"${msBare(t)?'':' disabled'} onclick="owFixed('${id}')">Save the fix</button></div>
    <div class="small"><span class="link" role="button" tabindex="0" onclick="owLater('${id}')">not now</span></div></div>`;
}
/* in a round these are the answer to the question too */
const owAsking=id=>{const q=gq&&gq.state==='show'&&gq.qs[gq.i];return q&&q.own===id?q:null;};
function owRight(id){
  const r=owRows()[id], q=owAsking(id); if(!r)return;
  if(q){q.res='y';gqMark(true);return;}
  owSet(id,'y'); save(); shRepaint(); toast(GP[r.p]?'Kept under '+esc(gqName(GP[r.p].p)):'Kept');
}
function owFixed(id){
  const r=owRows()[id], q=owAsking(id), e=document.getElementById('owFix'), v=owLine(e&&e.value); if(!r||!msBare(v))return;
  if(msBare(v)===msBare(r.w)){owRight(id);return;}   /* the same sentence came back: it was right */
  if(q){q.res='f';q.fix=v;gqMark(false);return;}
  owSet(id,'f',v); msCatch(owMis(r,v)); save(); shRepaint(); toast('Kept, and on your mistakes');
}
function owLater(id){const r=owRows()[id];if(!r)return;msDraft('fix:'+id,null);delete r.q;r.at=Date.now();save();shRepaint();}
/* what came back. Without `c` nothing did: a sentence that was checked or put right before stays so, whatever he thinks of it today */
function owSet(id,c,fix){const r=owRows()[id];msDraft('fix:'+id,null);delete r.q;if(c){r.c=c;delete r.r;if(fix)r.r=fix;}r.at=Date.now();}
/* his sentence and the fix, for the list of his mistakes. The pattern he was practising is only a guess: the fix may be about something else */
function owMis(r,fix){const g=msGuess(r.w,fix,shLesson())[0];return {k:'o',o:'a',w:r.w,r:fix,e:r.e,p:g||r.p,g:1};}
/* the end of a 說說看 question: what he wrote is kept when it works, or with its fix. → what gqBack (js/gramquiz.js) needs */
function owMark(q,ok){
  const w=(q.mine||'').trim(); if(!msBare(w)||!ok&&!q.fix&&!q.own)return null;
  const had=q.own||owOf(q.p.id).find(i=>msBare(S.own[i].w)===msBare(w)), was=owCopyOf(owRows()[had]), id=had||owPut(q.p.id,w,q.card?'':q.sit);
  if(ok)owSet(id,q.res||''); else if(q.fix)owSet(id,'f',q.fix); else if(owRows()[id].c)owSet(id,''); else owRows()[id]={at:Date.now(),x:tmToday()};
  return {id,was};
}

/* ---------- where they show ---------- */
let OW={new:'',all:''};   /* the pattern whose empty box is open; the one whose sentences are all shown */
/* under his sentence, on the answer side of 說說看. One he only said out loud he can write down here */
function owQuiz(q){
  if(q.card&&!GP[q.p.id])return ''; if(owIsAsked(q))return owAnswerBox(q.own);
  const o={p:q.p.id,e:q.card?'':q.sit,w:q.mine||'',id:q.own||''}, was=q.mine&&owOf(q.p.id).map(id=>S.own[id]).find(r=>r.c==='f'&&msBare(r.w)===msBare(q.mine));
  return (was?`<div class="small">This one was put right before: <span class="zh" lang="zh-Hant">${esc(was.r)}</span></div>`:'')+owWrap(o,(!q.late?'':owBoxHtml(o,'write yours, to have it checked','gq.qs[gq.i].mine=this.value'))+owLinks(o));
}
/* on the pattern's card, after the models */
function owCard(p){
  const ids=owOf(p.id), wait=owWaiting(), n=OW.all===p.id||ids.indexOf(wait)>2?ids.length:3, day=d=>msDayTxt(d), draft=(msDraft('own:'+p.id)||{}).w||'';
  const row=id=>{const r=S.own[id], z=r.c==='f'?r.r:r.w;
    return `<div class="gsent"><span class="z zh" lang="zh-Hant">${dcZh(z)}</span>${spkBtnText(z)}<span class="e">${r.c==='f'?`<span class="ms-w">✗ <span class="zh" lang="zh-Hant">${esc(r.w)}</span></span> · `:''}${day(r.d)}${r.c==='y'?' · checked ✓':r.c==='f'?'':' · not checked'} · <span class="link" role="button" tabindex="0" onclick="owOff('${id}')">take it off</span></span></div>${id===wait?owAnswerBox(id):r.c?'':owWrap({p:r.p,e:r.e,w:r.w,id},owLinks(r))}`;};
  const box=OW.new===p.id||draft?owWrap({p:p.id,w:draft},owBoxHtml({w:draft},'one of your own, with '+gqName(p))+`<div class="row ow-two"><button class="btn sm ghost ow-keep" type="button"${msBare(draft)?'':' hidden'} onclick="owKeep(this)">Keep it</button>${owLinks({p:p.id,w:draft})}</div>`)
    :`<button class="link gr-morel" type="button" onclick="owNew('${p.id}')">+ Write one of mine</button>`;
  return `<div class="ow-card">${ids.length?`<div class="dc-lab">My sentences</div>${ids.slice(0,n).map(row).join('')}${ids.length>n?`<button class="link gr-morel" type="button" onclick="OW.all='${p.id}';renderGram()">${ids.length-n} more ›</button>`:''}`:''}${box}</div>`;
}
function owNew(p){OW.new=p;renderGram();const t=document.querySelector('.ow-card .ow-in');if(t)t.focus({preventScroll:true});}
function owKeep(b){const D=b.closest('.ow').dataset;if(!msBare(D.w))return;owPut(D.p,D.w,'');msDraft('own:'+D.p,null);OW.new='';save();renderGram();}
function owOff(id){const was=owCopyOf(owRows()[id]);S.own[id]={at:Date.now(),x:tmToday()};save();renderGram();toast('Taken off',{action:'Undo',onAction:()=>{S.own[id]=Object.assign(was,{at:Date.now()});save();shRepaint();}});}
/* at the top of the Grammar tab when he is back from Claude and the sentence's own place is not on the screen */
function owTop(){
  const id=owWaiting(); if(!id||gq)return ''; const r=S.own[id], g=GP[r.p]; if(gramView==='lesson'&&g&&g.l===gramLesson&&gramOpen[GRAMMAR[g.l].indexOf(g.p)])return '';
  return `<div class="card ow-top"><div class="small muted">You asked Claude about</div><div class="zh ow-q" lang="zh-Hant">${esc(r.w)}</div>${owAnswerBox(id)}</div>`;
}
/* a lesson's worth, as Notion takes it when it is pasted */
function owLesson(ln){return (GRAMMAR[ln]||[]).map(p=>({p,ids:owOf(p.id)})).filter(x=>x.ids.length);}
function owNotion(ln){
  const L=owLesson(ln), day=r=>`(${msDayTxt(r.d)})`;
  return `**Book ${bookOf(ln)} Lesson ${lnInBook(ln)} · my sentences**\n`+L.map(x=>`\n**${gqName(x.p)}**\n`+x.ids.slice().reverse().map(id=>{const r=S.own[id];return r.c==='f'?`- ✗ ${r.w} → ✓ ${r.r} ${day(r)}`:`- ${r.c==='y'?'✓ ':''}${r.w} ${day(r)}`;}).join('\n')+'\n').join('');
}
function owNotionCopy(ln){const t=owNotion(ln), by=()=>prompt('Copy this:',t);if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(()=>toast('Copied: paste it into Notion'),by);else by();}
function owSheet(ln){const n=owLesson(ln).reduce((a,x)=>a+x.ids.length,0);return n?`<div class="lab gr-sec">My sentences</div><div class="row spread ow-sheet"><span class="small">${n} of your own in this lesson</span><button class="btn sm ghost" type="button" onclick="owNotionCopy(${ln})">Copy for Notion</button></div>`:'';}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
