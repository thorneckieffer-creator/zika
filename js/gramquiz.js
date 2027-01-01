/* The grammar questions (v115). Prefix gq*. They ask whether a pattern may be used here, not what it looks like.

   Three kinds, all written by hand, none put together by the app:
     can   能不能說？ a situation and a sentence with the pattern: can he say it here? A "no" is good Chinese in the wrong
           situation, and says what to say there instead.
     fits  句型, a sentence with a gap and two to four real rivals (PAIRS, data/pairs.js; the drill of the same name is in
           js/grammar.js). The sentences where the rival is the right one are asked too: knowing where a pattern does not go
           is half of knowing it.
     say   說說看, a situation in English; he says or writes the sentence himself, sees two good ones, and marks his own.

   GRAMQ (data/gramq.js, loaded on demand: gqLoad) = {c: {pattern id: what has to be true before it can be said},
   q: {pattern id: [[kind y|n|s, situation, sentence, pinyin, why, the other sentence, its pinyin, lesson]]}}. For n the other
   sentence is what to say instead, for s the second good one. It is installed by tools/check_gramq.py from
   tools/content/gramq/. A pattern of the older books that has no questions of its own is asked through its pairs, and
   through the examples on its card as "say it".

   After an answer, always in this order: the sentence, the idea in plain words, the short pattern, the trap.
   An answer is kept in the record of study under its pattern, its kind and its sentence (gkAns); how long a pattern has held, and which
   comes next in "Grammar · 5 minutes", is read from there (js/gramknow.js). */
/* the round: {scope: [patterns], once: each pattern a single time (the mock test), five: the minutes (gkStart), from: where it goes back to,
   qs: [questions], i, ok, state: 'load' | 'ask' | 'show' (two good sentences, not marked yet) | 'done', chosen, undo: [what each answer changed]} */
let gq=null;
const GQ_KIND={can:'能不能說？ Can you say it?',fits:'句型 Which one fits?',say:'說說看 Say it',fix:'改一改 Put it right'};
const gqOwn=q=>q.k==='say'||q.k==='fix';   /* he makes the sentence himself and marks it */

/* ---------- the data, on demand ---------- */
function gqReady(){return typeof GRAMQ!=='undefined'&&!!GRAMQ&&!!GRAMQ.q;}
function gqLoad(){return lateData('data/gramq.js',gqReady);}
/* what has to be true before the pattern can be said; '' until the questions are here, or when none is written */
function gqCond(id){return gqReady()&&GRAMQ.c[id]||'';}
function gqName(p){return gramRowText(p).zh;}

/* ---------- choosing ---------- */
/* Everything that can be asked about a pattern, by kind, with no sentence past his own lesson (or the pattern's, when he has
   opened a later one himself). `yes`, for can and fits: is this pattern the one to use? */
function gqPool(p){
  const hi=Math.max(S.settings.curLesson||22,GP[p.id]?GP[p.id].l:0), out={can:[],fits:[],say:[]};
  ((gqReady()&&GRAMQ.q[p.id])||[]).forEach((x,i)=>{
    if(x[7]>hi)return;
    const k=x[0]==='s'?'say':'can'; out[k].push({k,p,key:p.id+'/'+i,yes:x[0]==='y',sit:x[1],zh:x[2],py:x[3],why:x[4],zh2:x[5],py2:x[6]});
  });
  PAIRS.forEach(w=>{
    if(!Object.values(w.pts||{}).includes(p.id))return;
    w.q.forEach((q,i)=>{if(q.l<=hi)out.fits.push({k:'fits',p,key:w.k+'/'+i,yes:wpPoint(w,q)===p.id,w,q,zh:wpFull(q)});});
  });
  if(!out.say.length)p.s.forEach((s,i)=>{if(s.en&&gqAskable(p,s.zh))out.say.push({k:'say',p,key:p.id+'/s'+i,sit:s.en,card:true,zh:s.zh,py:s.py||'',zh2:'',py2:''});});
  return out;
}
/* An example on an older card that can be asked for: a whole sentence (a list of words, "A → B" and "A = B" are notes), with the
   pattern in it (給我別的 stands on the card of 另外 as the other way to say it). What a card drills may be a form, 'V了' or 'QW+都':
   then its characters have to be there */
function gqAskable(p,zh){
  return /[。！？]$/.test(zh)&&!/[→✗（）()／=＝：]/.test(zh)&&p.tgt.some(t=>{const h=t.replace('句尾','').match(/[㐀-鿿]+/g);return !!h&&h.every(x=>zh.includes(x));});
}
const gqBare=zh=>String(zh||'').replace(/[，。、！？：；「」…\s]/g,'');
/* One more question on a pattern, of the kinds given in their order: none whose sentence has been in this round (the same
   sentence may be right in one situation and wrong in another, and the one would give the other away), the ones he has never had before those he
   has, the longest ago first, and the yes or no the round is short of. */
function gqTake(pool,kinds,said,yes){
  for(const k of kinds){
    let a=pool[k].filter(x=>!said.has(gqBare(x.zh))&&!(x.zh2&&said.has(gqBare(x.zh2)))); if(!a.length)continue;
    const day=new Map(a.map(x=>[x,gkAsked(x)])), old=[...day.values()].sort()[0]; a=a.filter(x=>day.get(x)===old);
    if(k!=='say'){const b=a.filter(x=>x.yes===yes);if(b.length)a=b;}
    const x=a[Math.floor(Math.random()*a.length)];
    said.add(gqBare(x.zh)); if(x.zh2)said.add(gqBare(x.zh2)); return x;
  }
  return null;
}
/* A round: twelve questions, or eight on one pattern. Every pattern of the scope comes once before any comes twice, the
   weaker ones first. The questions that ask come before the ones where he makes the sentence himself. */
function gqRound(pts){
  const one=pts.length===1, n=one?8:12, want=one?{can:4,fits:2,say:2}:{can:5,fits:4,say:3}, have={can:0,fits:0,say:0}, yes={can:0,fits:0}, said=new Set(), qs=[];
  let bag=pts.map(p=>{const k=gkGet(p.id,'w');return {p,pool:gqPool(p),n:0,wt:!k?3:k.x||!k.y?4:knLv(k)<3?2:1};});
  while(qs.length<n&&bag.length){
    const least=Math.min(...bag.map(x=>x.n)), now=bag.filter(x=>x.n===least); let r=Math.random()*now.reduce((a,x)=>a+x.wt,0), i=0;
    for(;i<now.length-1;i++){r-=now[i].wt;if(r<=0)break;}
    const it=now[i], kinds=shuf(['can','fits','say']).sort((a,b)=>(want[b]-have[b])-(want[a]-have[a]));
    let q=null; for(const k of kinds){q=gqTake(it.pool,[k],said,yes[k]<0||(!yes[k]&&Math.random()<0.5));if(q)break;}
    if(!q){bag=bag.filter(x=>x!==it);continue;}
    it.n++; have[q.k]++; if(q.k!=='say')yes[q.k]+=q.yes?1:-1; qs.push(gqSet(q));
  }
  const ask=shuf(qs.filter(q=>q.k!=='say')), say=qs.filter(q=>q.k==='say');
  if(!one)[ask,say].forEach(a=>{for(let i=1;i<a.length;i++)if(a[i].p===a[i-1].p){const j=a.findIndex((x,k)=>k>i&&x.p!==a[i].p);if(j>0)[a[i],a[j]]=[a[j],a[i]];}});
  return {qs:ask.concat(say),said};
}
/* every pattern once, in any order: the grammar half of a mock test */
function gqOnce(pts){
  const said=new Set(), yes={can:0,fits:0}, qs=[];
  shuf(pts).forEach(p=>{const pool=gqPool(p);for(const k of shuf(['can','fits']).concat('say')){const q=gqTake(pool,[k],said,yes[k]<0||(!yes[k]&&Math.random()<.5));if(q){if(k!=='say')yes[k]+=q.yes?1:-1;qs.push(gqSet(q));return;}}});
  return {qs,said};
}
/* the choices of a pair stand in the pair's own order; whole sentences to choose from are mixed */
function gqSet(q){if(q.k==='fits')q.opts=q.q.pick?shuf(q.q.opts):(q.q.opts||q.w.opts);return q;}

/* ---------- a round ---------- */
/* The second tap of two is not an answer to what came under the finger, and opens nothing there (gqTap, on the whole page: js/boot.js), also
   where the round has just been left: Done, exit, "Look at again". A mouse counts them (detail 2); a phone may not, so a tap within a third of
   a second of the page changing does not count either: nobody has read it by then. A key, or a click made by code, has no detail */
let GQ_AT=-1e9;
function gqTap(e){
  const ago=performance.now()-GQ_AT, second=e.detail>1&&(ago<700||gq&&view==='gram'&&!!e.target.closest('#vGram'));
  if(e.detail&&(ago<350||second)){e.stopPropagation();e.preventDefault();}
}
function gqDraw(){gq.day=tmToday();gq.at=Date.now();renderGram();if(view==='gram')GQ_AT=performance.now();}   /* not when the questions came after he went to another tab: nothing has changed under his finger there */
/* a round of another day, half an hour or more after its last question: it is over. What he answered is saved */
function gqOld(){if(gq&&gq.at&&gq.day!==tmToday()&&Date.now()-gq.at>1800000)gq=null;}
function startGramQuiz(scope,o){   /* scope: an array of grammar points; o: {once, from} */
  const pts=(scope||[]).filter(p=>p&&GP[p.id]); o=o||{};
  if(!pts.length){toast('No grammar points for this lesson yet');return;}
  snLoad();   /* the trap, under an answer */
  if(!gqReady()){
    const g=gq={scope:pts,from:o.from,qs:[null],i:0,ok:0,state:'load',chosen:null,undo:[]}; if(view!=='gram')go('gram');else renderGram();
    gqLoad().then(()=>{if(gq===g)gqBegin(pts,o,true);}); return;   /* without the file (a device that has lost it, offline) the pairs and the cards still give a round */
  }
  gqBegin(pts,o);
}
function gqBegin(pts,o,late){
  const r=o.once?gqOnce(pts):gqRound(pts);
  if(!r.qs.length){gq=null;renderGram();toast('No questions for this pattern yet');return;}
  gq={scope:pts,once:o.once,from:o.from,qs:r.qs,said:r.said,i:0,ok:0,state:'ask',chosen:null,undo:[]};
  if(view!=='gram'&&!late)go('gram');
  gqTurn();
}
function gqTurn(){gqDraw();if(view==='gram')window.scrollTo(0,0);}   /* he may have left the tab while the questions were on their way */
/* out of the round, to where it was begun: the last screen of a session, another tab, or the Grammar tab itself */
function gqStop(){const to=gq&&gq.from;gq=null;if(to)shBackTo(to);else renderGram();GQ_AT=performance.now();}
function gqAgain(l,i){gq=null;gramJump(l,i);GQ_AT=performance.now();}
function gqNext(){gq.i++;gq.state='ask';gq.chosen=null;if(gq.five)gkFeed();gqTurn();}
/* into the record of study, its seconds into the minutes he chose */
function gqLog(k,id,g,o){const F=gq.five, L=SD.live, t=L?L.t.g||0:0, name=sdAnswer(k,id,g,o);if(F)F.ms+=Math.max(0,(SD.live.t.g||0)-(SD.live===L?t:0));return name;}
/* One answer. A miss brings one more question on the same pattern later in the round, another one, since the same one would only
   ask what he remembers from a minute ago; in the minutes, the second question of the visit is that one when it has not been asked. */
function gqAnswer(ok){
  const g=gq, q=g.qs[g.i], F=g.five, cf=q.k==='fits'?wpStat(q.w.k):null;
  const u={q,i:g.i,ok:g.ok,qs:g.qs.slice(),said:new Set(g.said),cf:cf&&Object.assign({},cf)}; if(F)Object.assign(u,{wait:g.wait.slice(),ms:F.ms,all:F.all,had:new Set(F.had),more:F.more,fmis:F.mis&&F.mis.slice()}); g.undo.push(u);
  if(q.k==='fix')u.sd=gqLog('g','m:'+q.id,ok?3:1);   /* one of his mistakes (js/mistakes.js) */
  else{u.sd=gqLog('g',gkAns(q),ok?3:1,{gap:knSince(gkGet(q.p.id,q.k==='say'?'s':'w'),tmToday())});if(!ok)u.mis=msCatch(msOfGq(q,g.chosen));}
  if(q.k==='fits'){wpMark(q.w,ok);const at=wpPoint(q.w,q.q);if(at&&at!==q.p.id)u.op=gkOpened(at);}   /* the rule under the answer may be another pattern's: he has read it */
  if(q.k==='say')u.own=owMark(q,ok);   /* what he wrote is kept (js/own.js) */
  if(ok)g.ok++; else q.bad=true;
  if(!ok&&q.k!=='fix'&&!q.again&&!g.once){
    if(F){if(q.k!=='say'&&!g.wait.some(x=>x.p===q.p))g.wait.push({p:q.p,at:g.qs.length+2,again:true});}
    else{const x=gqTake(gqPool(q.p),q.k==='say'?['say','can','fits']:['can','fits','say'],g.said,Math.random()<0.5);if(x)g.qs.push(Object.assign(gqSet(x),{again:true}));}
  }
  haptic(ok?'good':'again'); g.state='done';
}
/* the last answer taken back, here and in the record; as many as the round has */
function gqBack(){
  const g=gq, u=g&&g.undo.pop(); if(!u)return; delete u.q.bad;
  Object.assign(g,{i:u.i,ok:u.ok,qs:u.qs,said:u.said,state:gqOwn(u.q)?'show':'ask',chosen:null}); if(g.five){g.wait=u.wait;Object.assign(g.five,{ms:u.ms,all:u.all,had:u.had,more:u.more,mis:u.fmis});}
  if(u.cf){if(u.cf.n)S.cf[u.q.w.k]=u.cf;else delete S.cf[u.q.w.k];}
  msDrop(u.mis); owBack(u.own); delete u.q.res; delete u.q.fix; sdUndo(u.sd); if(u.op)sdUndo(u.op); gqTurn();
}
/* a new pattern's card, read */
function gqRead(){const q=gq&&gq.qs[gq.i];if(!q||q.k!=='card')return;gqLog('o',gkId(q.p.id,'v'),0);gqNext();}
function gqPick(i){
  const q=gq&&gq.qs[gq.i]; if(!q||gq.state!=='ask')return;
  if(q.k==='fits'&&!q.opts[i])return;
  gq.chosen=i; gqAnswer(q.k==='fits'?q.opts[i]===q.q.a:(i===0)===q.yes); gqDraw();
}
/* 說說看: what he wrote, if he wrote, stays beside the two good sentences; he marks it, and the next question comes */
function gqShow(){const q=gq&&gq.qs[gq.i];if(!q||gq.state!=='ask')return;const el=document.getElementById('gqInp');q.mine=el?el.value.trim():'';q.late=q.k==='say'&&!q.mine;gq.state='show';if(q.k==='fix'&&q.p)gkOpened(q.p.id);gqDraw();window.scrollTo(0,0);}   /* under his mistake stands the rule: what he answers on it after that proves no gap */
function gqMark(ok){if(!gq||gq.state!=='show')return;gqAnswer(ok);gqNext();}
/* the keys: 1 to 4 choose, space or Enter goes on; on a sentence of his own 1 is "not yet" and 2 "mine works" */
function gqKey(e){
  const q=gq&&gq.qs[gq.i]; if(!gq||gq.state==='load'||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
  if(!q){if(e.key==='u'){e.preventDefault();gqBack();}return;}
  const go=(e.code==='Space'||e.key==='Enter')&&!(e.target.closest&&e.target.closest('button,a,[role=button]')), n='1234'.indexOf(e.key);
  if(e.key==='u'){e.preventDefault();gqBack();}
  else if(q.k==='card'){if(go){e.preventDefault();gqRead();}}
  else if(gq.state==='ask'&&!gqOwn(q)&&n>=0&&n<(q.k==='can'?2:q.opts.length)){e.preventDefault();gqPick(n);}
  else if(gq.state==='ask'&&gqOwn(q)&&go){e.preventDefault();gqShow();}
  else if(gq.state==='show'&&(n===0||n===1)&&!owIsAsked(q)){e.preventDefault();gqMark(n===1);}
  else if(gq.state==='done'&&go){e.preventDefault();gqNext();}
}

/* ---------- the page ---------- */
/* a sentence on the answer side: its characters open the dictionary, its speaker, its pinyin */
function gqLine(zh,py,cls){return `<div class="gq-line ${cls||''}"><div class="qzh zh" lang="zh-Hant">${dcZh(zh)} ${spkBtnText(zh)}</div>${py?`<div class="py2">${tonePinyin(esc(py))}</div>`:''}</div>`;}
/* the idea, the short pattern, the trap. `idea`: a pair's test, when the question was between two patterns */
function gqRule(id,idea){
  const p=GP[id]?GP[id].p:null, c=idea||(p?gqCond(id)||p.e:''), trap=p&&snReady()&&SENTENCES.t&&SENTENCES.t[id];
  return `<div class="gq-rule"><div>${idea||!p||c.startsWith(gqName(p))?'':`<b class="zh">${esc(gqName(p))}</b> `}${esc(c)}</div>${p&&p.pat?`<div class="patline">${esc(p.pat)}</div>`:''}${trap?`<div class="notebox trap"><b>The trap</b> ${esc(trap)}</div>`:''}</div>`;
}
function gqWhy(ok,why){return `<div class="why ${ok?'ok':'bad'}"><b>${ok?'✓':'✗'}</b> ${esc(why)}</div>`;}
function gqCan(q,done){
  const right=done&&(gq.chosen===0)===q.yes, cls=i=>!done?'':(i===0)===q.yes?'right':gq.chosen===i?'wrong':'';
  return `<div class="gq-sit">${esc(q.sit)}</div>
    ${done&&q.yes?gqLine(q.zh,q.py):`<div class="qzh zh" lang="zh-Hant">${done?dcZh(q.zh):esc(q.zh)}</div>`}
    <div class="opts gq-yn"><button class="${cls(0)}" onclick="gqPick(0)"><span class="zh">能說</span> Yes</button><button class="${cls(1)}" onclick="gqPick(1)"><span class="zh">不能說</span> No</button></div>
    ${done?`${q.yes?'':`<div class="gq-inst"><div class="lab">Say this instead</div>${gqLine(q.zh2,q.py2)}</div>`}${gqWhy(right,q.why)}${gqRule(q.p.id)}
      ${akGram(q.p.id,{in:q.zh+' — '+q.sit,mine:right?'':gq.chosen===0?'that it can be said here':'that it cannot be said here',right:q.yes?'fine here':'not right here; '+q.zh2})}`:''}`;
}
function gqFits(q,done){
  const right=done&&q.opts[gq.chosen]===q.q.a, at=wpPoint(q.w,q.q);
  return wpFace(q.w,q.q,q.opts,done,gq.chosen,'gqPick')
    +(done?`${gqWhy(right,q.q.why)}${gqRule(at,q.w.test)}
      ${akHtml({t:q.w.zh,m:'which one fits?',l:q.q.l,in:q.q.pick?q.q.en:`${q.q.zh.replace('⬚','＿')} (${q.q.en})`,mine:right?'':wpSay(q.opts[gq.chosen]),right:wpSay(q.q.a)})}`:'');
}
/* where he writes his sentence, if he writes it, and the same above the good ones */
const gqBox=q=>`<textarea class="gtxt zh" id="gqInp" lang="zh-Hant" placeholder="out loud, or write it here" oninput="gq.qs[gq.i].mine=this.value">${esc(q.mine||'')}</textarea>`;
const gqMine=q=>q.mine?`<div class="gq-mine"><span class="lab">Yours</span> <span class="zh">${esc(q.mine)}</span></div>`:'';
function gqSay(q,show){
  const name=`<b class="zh" lang="zh-Hant">${esc(q.card&&tgtIn(q.p,q.zh)||gqName(q.p))}</b>`;   /* an older card's title may name two patterns; its sentence holds one */
  return `<div class="gq-sit">${q.card?'“'+esc(q.sit)+'”':esc(q.sit)}</div>
    ${!show?`<div class="qen">Say it with ${name}</div>
      ${gqBox(q)}`
    :`${q.late&&!owIsAsked(q)?'':gqMine(q)}${owQuiz(q)}
      <div class="gq-two">${gqLine(q.zh,q.py)}${q.zh2?gqLine(q.zh2,q.py2):''}</div>${gqRule(q.p.id)}
      ${q.mine?'':akGram(q.p.id,{in:q.zh})}`}`;
}
/* a pattern of this week's lesson, the first time it comes: what has to be true, its form, two sentences, the trap */
function gqCard(p){
  return `<div class="gq-sit"><b class="zh gq-new" lang="zh-Hant">${esc(gqName(p))}</b></div>
    <div class="gq-two">${p.s.filter(s=>s.py&&!/[→✗]/.test(s.zh)).slice(0,2).map(s=>gqLine(s.zh,s.py)+`<div class="small muted gq-en">${esc(s.en)}</div>`).join('')}</div>${gqRule(p.id)}`;
}
function gqPaint(el){
  const g=gq, F=g.five, back=g.undo.length?'<span class="link" role="button" tabindex="0" onclick="gqBack()" title="take back the last answer (u)">← back</span>&nbsp;·&nbsp;':'';
  const top=(t,at)=>`<div class="rev-top gq-top"><span class="qtype">${t}</span><span class="qprog"><span class="gq-x">${back}</span><span class="gq-what">${at}</span><span class="gq-x">&nbsp;· <span class="link" role="button" tabindex="0" onclick="gqStop()">exit</span></span></span></div>`;
  if(g.state==='load'){el.innerHTML=top('Grammar','')+'<div class="qbox"><div class="qen">Getting the questions…</div></div>';return;}
  if(g.i>=g.qs.length){if(F)gkEnd(el);else gqEnd(el);return;}
  const q=g.qs[g.i], done=g.state==='done', at=F?`${Math.floor(F.ms/60000)}${F.min?' of '+F.min:''} min`:`${g.i+1} / ${g.qs.length}`;
  if(q.k==='card'){el.innerHTML=top('新句型 New pattern',at)+`<div class="qbox gq">${gqCard(q.p)}</div><div class="qfoot wp-foot"><button class="btn" onclick="gqRead()">Next →</button></div>`;return;}
  const body=q.k==='can'?gqCan(q,done):q.k==='fits'?gqFits(q,done):q.k==='fix'?msAsk(q,g.state==='show'):gqSay(q,g.state==='show');
  const foot=done?`<button class="btn" onclick="gqNext()">Next →</button>`
    :!gqOwn(q)?'':g.state==='ask'?`<button class="btn" onclick="gqShow()">Show ${q.k==='fix'?'the right one':q.card?'a good sentence':'two good sentences'}</button>`
    :owIsAsked(q)?''   /* what Claude said is the mark (js/own.js) */
    :`<button class="btn ghost" data-sw="l" onclick="gqMark(false)">Not yet</button><button class="btn" data-sw="r" onclick="gqMark(true)">Mine works ✓</button>`;
  el.innerHTML=top(GQ_KIND[q.k],at+(q.again?' · one more':''))+`<div class="qbox gq">${body}</div>${foot?`<div class="qfoot wp-foot">${foot}</div>`:''}`;
}
/* the patterns that went wrong, with what has to be true for each; a tap opens its card */
function gqMissed(){
  const rows=[...new Set(gq.qs.filter(q=>q.bad&&q.p).map(q=>q.p))].map(p=>{const l=GP[p.id].l;return shRow({on:`gqAgain(${l},${GRAMMAR[l].indexOf(p)})`,cls:'gq-again',t:`<span class="zh" lang="zh-Hant">${esc(gqName(p))}</span>`,d:esc(gqCond(p.id)||gramRowText(p).en)});}).join('');
  return rows?`<div class="lab gq-miss">Look at again</div><div class="rwl">${rows}</div>`:'';
}
/* the round is over */
const gqCheer=(ok,n)=>ok>=n*.8?'太好了！':ok>=n*.5?'不錯！':'加油！';
const gqBackLink=g=>g.undo.length?'<div class="small sd-back"><span class="link" role="button" tabindex="0" onclick="gqBack()" title="take back the last answer (u)">← back</span></div>':'';
function gqEnd(el){
  const g=gq, n=g.qs.length;
  el.innerHTML=`<div class="card done sd-done">${gqBackLink(g)}<div class="zhd zh">${gqCheer(g.ok,n)}</div>
    <div class="gq-sum">${g.ok} of ${n} right</div>
    ${gqMissed()}
    <div class="qfoot">${g.once?'<button class="btn" onclick="gqStop()">Done</button>':'<button class="btn ghost" onclick="gqStop()">Done</button><button class="btn" onclick="startGramQuiz(gq.scope,{from:gq.from})">Another round</button>'}</div></div>`;
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
