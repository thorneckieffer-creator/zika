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
   Nothing new is saved: an answer counts where the old drill's did (gMark, wpMark, js/grammar.js). */
let gq=null;   /* the round: {scope: [patterns], qs: [questions], i, ok, state: 'load' | 'ask' | 'show' (two good sentences, not marked yet) | 'done', chosen} */
const GQ_KIND={can:'能不能說？ Can you say it?',fits:'句型 Which one fits?',say:'說說看 Say it'};
const GQ_ASKED=new Set();   /* the questions he has had since the app was opened: the others come first */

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
    w.q.forEach((q,i)=>{if(q.l<=hi)out.fits.push({k:'fits',p,key:w.k+'/'+i,yes:wpPoint(w,q)===p.id,w,q,zh:q.pick?q.a:q.zh.replace('⬚',q.a===WP_NONE?'':q.a)});});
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
   sentence may be right in one situation and wrong in another, and the one would give the other away), one he has not had
   lately before one he has, and the yes or no the round is short of. */
function gqTake(pool,kinds,said,yes){
  for(const k of kinds){
    let a=pool[k].filter(x=>!said.has(gqBare(x.zh))&&!(x.zh2&&said.has(gqBare(x.zh2)))); if(!a.length)continue;
    const fresh=a.filter(x=>!GQ_ASKED.has(x.key)); if(fresh.length)a=fresh;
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
  let bag=pts.map(p=>{const s=gStat(p.id),r=s.n?s.ok/s.n:0;return {p,pool:gqPool(p),n:0,wt:!s.n?3:r<0.6?4:r<0.8?2:1};});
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
/* the choices of a pair stand in the pair's own order; whole sentences to choose from are mixed */
function gqSet(q){if(q.k==='fits')q.opts=q.q.pick?shuf(q.q.opts):(q.q.opts||q.w.opts);return q;}

/* ---------- a round ---------- */
/* The second tap of two is not an answer to what came under the finger. A mouse counts them (detail 2); a phone may not, so a tap within a third of
   a second of the page changing does not count either: nobody has read it by then. A key, or a click made by code, has no detail */
let GQ_AT=0;
const gqTwice=()=>{const e=window.event;return !!(e&&e.type==='click'&&e.detail&&(e.detail>1||performance.now()-GQ_AT<350));};
function gqDraw(){renderGram();GQ_AT=performance.now();}
function startGramQuiz(scope){   /* scope: an array of grammar points */
  if(gq&&gqTwice())return;
  const pts=(scope||[]).filter(p=>p&&GP[p.id]);
  if(!pts.length){toast('No grammar points for this lesson yet');return;}
  snLoad();   /* the trap, under an answer */
  if(!gqReady()){
    const g=gq={scope:pts,qs:[null],i:0,ok:0,state:'load',chosen:null}; renderGram();
    gqLoad().then(()=>{if(gq===g)gqBegin(pts);}); return;   /* without the file (a device that has lost it, offline) the pairs and the cards still give a round */
  }
  gqBegin(pts);
}
function gqBegin(pts){
  const r=gqRound(pts);
  if(!r.qs.length){gq=null;renderGram();toast('No questions for this pattern yet');return;}
  gq={scope:pts,qs:r.qs,said:r.said,i:0,ok:0,state:'ask',chosen:null};
  gqTurn();
}
function gqTurn(){const q=gq.qs[gq.i];if(q)GQ_ASKED.add(q.key);gqDraw();if(view==='gram')window.scrollTo(0,0);}   /* he may have left the tab while the questions were on their way */
function gqStop(){if(gqTwice())return;gq=null;renderGram();}
function gqNext(){if(gqTwice())return;gq.i++;gq.state='ask';gq.chosen=null;gqTurn();}
/* One answer. It is logged before it counts; a miss brings one more question on the same pattern at the end of the round,
   another one, since the same one would only ask what he remembers from a minute ago. */
function gqAnswer(ok){
  const q=gq.qs[gq.i], at=q.k==='fits'?wpPoint(q.w,q.q):q.p.id;
  sdAnswer('g','g:'+(at||q.w.k),ok?3:1);
  if(q.k==='fits')wpMark(q.w,q.q,ok); else gMark(q.p.id,ok);
  if(ok)gq.ok++; else q.bad=true;
  if(!ok&&!q.again){
    const x=gqTake(gqPool(q.p),q.k==='say'?['say','can','fits']:['can','fits','say'],gq.said,Math.random()<0.5);
    if(x)gq.qs.push(Object.assign(gqSet(x),{again:true}));
  }
  haptic(ok?'good':'again'); gq.state='done';
}
function gqPick(i){
  const q=gq&&gq.qs[gq.i]; if(!q||gq.state!=='ask'||gqTwice())return;
  if(q.k==='fits'&&!q.opts[i])return;
  gq.chosen=i; gqAnswer(q.k==='fits'?q.opts[i]===q.q.a:(i===0)===q.yes); gqDraw();
}
/* 說說看: what he wrote, if he wrote, stays beside the two good sentences; he marks it, and the next question comes */
function gqShow(){const q=gq&&gq.qs[gq.i];if(!q||gq.state!=='ask'||gqTwice())return;const el=document.getElementById('gqInp');q.mine=el?el.value.trim():'';gq.state='show';gqDraw();window.scrollTo(0,0);}
function gqMark(ok){if(!gq||gq.state!=='show'||gqTwice())return;gqAnswer(ok);gqNext();}
/* the keys: 1 to 4 choose, space or Enter goes on; on a sentence of his own 1 is "not yet" and 2 "mine works" */
function gqKey(e){
  const q=gq&&gq.qs[gq.i]; if(!q||gq.state==='load'||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
  const go=(e.code==='Space'||e.key==='Enter')&&!(e.target.closest&&e.target.closest('button,a,[role=button]')), n='1234'.indexOf(e.key);
  if(gq.state==='ask'&&q.k!=='say'&&n>=0&&n<(q.k==='can'?2:q.opts.length)){e.preventDefault();gqPick(n);}
  else if(gq.state==='ask'&&q.k==='say'&&go){e.preventDefault();gqShow();}
  else if(gq.state==='show'&&(n===0||n===1)){e.preventDefault();gqMark(n===1);}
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
function gqSay(q,show){
  const name=`<b class="zh" lang="zh-Hant">${esc(q.card&&tgtIn(q.p,q.zh)||gqName(q.p))}</b>`;   /* an older card's title may name two patterns; its sentence holds one */
  return `<div class="gq-sit">${q.card?'“'+esc(q.sit)+'”':esc(q.sit)}</div>
    ${!show?`<div class="qen">Say it with ${name}</div>
      <textarea class="gtxt zh" id="gqInp" lang="zh-Hant" placeholder="out loud, or write it here" oninput="gq.qs[gq.i].mine=this.value">${esc(q.mine||'')}</textarea>`
    :`${q.mine?`<div class="gq-mine"><span class="lab">Yours</span> <span class="zh">${esc(q.mine)}</span></div>`:''}
      <div class="gq-two">${gqLine(q.zh,q.py)}${q.zh2?gqLine(q.zh2,q.py2):''}</div>${gqRule(q.p.id)}
      ${akGram(q.p.id,{in:q.zh})}`}`;
}
function gqPaint(el){
  const g=gq, top=(t,at)=>`<div class="rev-top gq-top"><span class="qtype">${t}</span><span class="qprog"><span class="gq-what">${at}</span><span class="gq-x">&nbsp;· <span class="link" role="button" tabindex="0" onclick="gqStop()">exit</span></span></span></div>`;
  if(g.state==='load'){el.innerHTML=top('Grammar','')+'<div class="qbox"><div class="qen">Getting the questions…</div></div>';return;}
  if(g.i>=g.qs.length){gqEnd(el);return;}
  const q=g.qs[g.i], done=g.state==='done';
  const body=q.k==='can'?gqCan(q,done):q.k==='fits'?gqFits(q,done):gqSay(q,g.state==='show');
  const foot=done?`<button class="btn" onclick="gqNext()">Next →</button>`
    :q.k!=='say'?'':g.state==='ask'?`<button class="btn" onclick="gqShow()">Show ${q.card?'a good sentence':'two good sentences'}</button>`
    :`<button class="btn ghost" data-sw="l" onclick="gqMark(false)">Not yet</button><button class="btn" data-sw="r" onclick="gqMark(true)">Mine works ✓</button>`;
  el.innerHTML=top(GQ_KIND[q.k],`${g.i+1} / ${g.qs.length}${q.again?' · one more':''}`)+`<div class="qbox gq">${body}</div>${foot?`<div class="qfoot wp-foot">${foot}</div>`:''}`;
}
/* the round is over: how it went, and the patterns that went wrong with what has to be true for each; a tap opens its card */
function gqEnd(el){
  const g=gq, n=g.qs.length, pct=Math.round(g.ok/n*100), miss=[...new Set(g.qs.filter(q=>q.bad).map(q=>q.p))];
  const rows=miss.map(p=>{const l=GP[p.id].l;return shRow({on:`gq=null;gramJump(${l},${GRAMMAR[l].indexOf(p)})`,cls:'gq-again',t:`<span class="zh" lang="zh-Hant">${esc(gqName(p))}</span>`,d:esc(gqCond(p.id)||gramRowText(p).en)});}).join('');
  el.innerHTML=`<div class="card done"><div class="zhd zh">${pct>=80?'太好了！':pct>=50?'不錯！':'加油！'}</div>
    <div class="gq-sum">${g.ok} of ${n} right</div>
    ${rows?`<div class="lab gq-miss">Look at again</div><div class="rwl">${rows}</div>`:''}
    <div class="qfoot"><button class="btn ghost" onclick="gqStop()">Done</button><button class="btn" onclick="startGramQuiz(gq.scope)">Another round</button></div></div>`;
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
