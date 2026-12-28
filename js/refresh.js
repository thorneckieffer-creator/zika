/* Refresh (v93): the words of the past lessons as flashcards, reading only, no writing. Prefix rf*. A section of its own
   in Review beside Write, and, when he studies both, a quarter of his session in groups of five between the groups of new
   characters. It runs in the sitting (js/sitting.js, TS.kind 'read'), so the amount, Pause, Finish, undo and the record
   of his study are the sitting's.

   Two kinds of card, by turns: see it (the characters; he says the sound and the meaning) and hear it (the voice alone; he
   says the meaning). Three answers: 1 didn't know, 2 wrong sound or tone, 3 knew it. With "Type the pinyin" every card is
   see it, he types li3xiang3, and the app says which sound or tone was off and grades it.

   It uses the word's reading card (`:rec`) and the scheduler of the older books (rate, js/core.js), which the term's words
   had not used since v69. It never touches the write card: a right answer here moves nothing on the ladder and proves
   nothing about writing. But a word he cannot read he cannot write, so "didn't know" puts its writing first the next time
   he writes (`w` on the reading card, tmPlan in js/term.js).

   The first half touches neither the page nor the deck (tools/term_sim.mjs runs it). */

/* ============ THE RULES ============ */
const RF_CAP=14, RF_CAP2=28;   /* the longest a word waits, until it has held for two weeks and after */
const RF_FIVE=5, RF_MOST=8;    /* cards in a group; groups in a row between two groups of new characters */
/* the words Refresh is over: every set whose 聽寫 is behind; of a set with no date, the words he has written. `l`: of one
   lesson, and there every word he has written as well */
function rfPool(M,cards,today,l){
  const out=[]; M.lessons.forEach(L=>{if(l&&L.l!==l)return;L.sets.forEach(s=>s.ids.forEach(id=>{const t=tmOf(cards,id);if(s.D&&s.D<=today||t&&t.l&&(l||!s.D))out.push(id);}));}); return out;
}
/* how its reading stands now: a word answered with a sound off and never yet right has been tested, and is shaky */
function rfNow(k,today){const s=knNow(k,today);return s==='met'&&k.l?'shaky':s;}
/* The order: slipped; then faded or due, the most faded first (days since it was right against the gap it has proved); then
   never tested; then what is not due yet, the soonest first. Within each the lessons are mixed. A word read or written
   today, or gone over in a round of practice (js/again.js), is left out: it would prove nothing. [{id, k: its record, g: 0 to 3, by}] */
function rfOrder(ids,cards,today){
  const out=[]; ids.forEach(id=>{
    const c=cards[id+':rec'], k=knOf(c), t=tmOf(cards,id), s=rfNow(k,today); if(k&&k.l===today||t&&(t.l===today||t.f===today)||sdShown(id,today))return;
    const g=s==='slipped'?0:s==='new'||s==='said'||s==='met'?2:s!=='fresh'||tmDay(c.due)<=today?1:3;
    out.push({id,k,g,by:g===1?-knSince(k,today)/Math.max(1,k.p):g===3?c.due:0,h:tmHash(id)});
  });
  return out.sort((a,b)=>a.g-b.g||a.by-b.by||a.h-b.h);
}
/* {n, fade, slip, none: not tested yet} */
function rfTally(ids,cards,today){
  const o={n:ids.length,fade:0,slip:0,none:0};
  ids.forEach(id=>{const s=rfNow(knOf(cards[id+':rec']),today);if(s==='slipped')o.slip++;else if(s==='fading'||s==='shaky')o.fade++;else if(s!=='fresh')o.none++;}); return o;
}
/* days until a word read right comes back: the scheduler's own, held to the cap */
const rfWait=(days,k)=>Math.max(1,Math.min(days,knLv(k)>=KN_HELD?RF_CAP2:RF_CAP));

/* ---------- the pinyin he types ---------- */
/* syllables of what was typed, each {s: the letters, t: the tone, or -1 when none was given}. Tones as numbers after the
   syllable (5 or 0 for none) or as marks; v and u: for ü; spaces and apostrophes as he likes. `want`: the syllables asked
   for; the same letters in one run are cut where they are (pingan is ping an, not pin gan). null: not pinyin */
function rfRead(typed,want){
  const low=x=>[...x.toLowerCase()].map(c=>PY_BASE[c]?PY_BASE[c][0]:c).join('').replace(/['’]/g,'');
  const x=String(typed||'').normalize('NFKC').toLowerCase().replace(/u:/g,'ü').replace(/v/g,'ü').replace(/([0-5])['’]/g,'$1 ').replace(/[\s\-·.,]+/g,' ').trim(), runs=x.match(/[^\d ]+[0-5]?/g)||[], out=[];
  for(const r of runs){
    const d=/[0-5]$/.test(r)?+r.slice(-1):-1, let_=d<0?r:r.slice(0,-1), one=want&&runs.length===1, syl=one&&low(let_)===want.join('')?rfCut(let_.replace(/['’]/g,''),want):pySplit(let_,one?want.length:0); if(!syl)return null;
    syl.forEach((y,i)=>{out.push({s:low(y.text),t:y.tone||(i===syl.length-1&&d>=0?d%5:-1)});});
  }
  return out.length?out:null;
}
function rfCut(x,want){let i=0;return want.map(w=>{const text=x.slice(i,i+=w.length), c=[...text].find(c=>toneMarks[c]);return {text,tone:c?toneMarks[c]:0};});}
/* What he typed against the reading (Taiwan's, as the course has it). `zh`: the word, for 不 and 一, which may be typed as
   they are said in it. Answers {g: the grade, off: [{i, w: the syllable as the course writes it, tone: right, sound: wrong…}]}.
   Every sound and tone right is 3; half of the sounds or more, 2; less, 1. A tone left out is a wrong one, unless the
   syllable has none. */
function rfCheck(typed,p,zh){
  const reads=String(p||'').split(/[\/;(（]/).slice(0,2).map(r=>(r.match(/[A-Za-zÀ-ɏḿ'’]+/g)||[]).flatMap(run=>pySplit(run,0)||[])).filter(r=>r.length), han=[...String(zh||'').split('（')[0]].filter(c=>/\p{Script=Han}/u.test(c));
  let best=null; reads.forEach((r,k)=>{
    if(k&&!/\//.test(p))return;   /* a second reading only where the course gives one */
    const wants=r.map(w=>rfRead(w.text)[0]), got=rfRead(typed,wants.map(w=>w.s))||[], off=[]; let sounds=0;
    r.forEach((w,i)=>{
      const want=wants[i], t=want.t<0?0:want.t, y=got[i], sound=!!y&&y.s===want.s, ch=han.length===r.length?han[i]:'';
      const tone=sound&&(y.t===t||(y.t<0&&t===0)||(ch==='不'&&(y.t===2||y.t===4))||(ch==='一'&&[1,2,4].includes(y.t)));
      if(sound)sounds++; if(!sound||!tone)off.push({i,w:w.text.replace(/['’]/g,''),ch,sound,y:y?y.s+(y.t>=0?y.t||5:''):'',t,yt:y?y.t:-1});
    });
    const n=r.length, extra=got.length>n, g=!off.length&&!extra?3:sounds*2>=n&&sounds>0?2:1; if(!best||g>best.g)best={g,off,extra,n};
  });
  return best||{g:1,off:[],n:0};
}
const RF_TONE=['no tone','1st tone','2nd tone','3rd tone','4th tone'];
/* "xiǎng is 3rd tone, you typed 4th" */
function rfSayOff(r,typed){
  if(!String(typed||'').trim())return 'Nothing typed.';
  if(!r.off.length)return r.extra?'There is a syllable too many.':'Sounds and tones right.';
  return r.off.map(o=>`${o.ch||''} ${o.w}`.trim()+(!o.sound?o.y?`: the sound, you typed ${o.y.replace(/\d$/,'')}`:': left out':` ${o.t?'is':'has'} ${RF_TONE[o.t]}, you ${o.yt<0?'gave no tone':o.yt===0?'typed no tone':'typed '+RF_TONE[o.yt].split(' ')[0]}`)).join(' · ');
}

/* ============ THE DECK'S REFRESH ============ */
/* `S.settings.rf`: what he chose the last time: sc 'all', 'fad' (fading only) or 'l33' (one lesson), g the amount, ty 1
   when he types the pinyin */
const RF={open:false,sc:''};   /* open: the Review tab is to open on Refresh's page */
const RF_AMT=[['m5','5 minutes'],['m10','10 minutes'],['free','Until I stop']];
function rfPref(){const r=S.settings.rf||{};return {sc:r.sc||'all',g:RF_AMT.some(x=>x[0]===r.g)?r.g:'m10',ty:r.ty?1:0};}
function rfPut(k,v){S.settings.rf=Object.assign(rfPref(),{[k]:v});save();}
const rfLessonOf=sc=>/^l\d+$/.test(sc)?+sc.slice(1):0;
function rfIds(sc){
  const today=tmToday(), l=rfLessonOf(sc||''), ids=rfPool(tmM(),S.cards,today,l);
  return sc==='fad'?ids.filter(id=>knFaded(rfNow(knOf(S.cards[id+':rec']),today))):ids;
}
/* "Book 3": the books its lessons are of */
function rfName(){const bs=[...new Set(rfPool(tmM(),S.cards,tmToday()).map(id=>bookOf(byId[id].l)))].sort();return bs.length?'Book'+(bs.length>1?'s ':' ')+bs.join(' and '):'';}
const rfAny=()=>rfPool(tmM(),S.cards,tmToday()).length>0;
/* the next card, or null. `sc`: the words the session is over, every past lesson by default. `worth`: in a session of both, only words that need it now (not one that is fresh and not due), and
   none whose writing is due today: seen first, it would be written with help, and the write is the better test */
function rfNext(worth,sc){
  const today=tmToday(), x=rfOrder(rfIds(sc||'all'),S.cards,today).filter(y=>!worth||rfWorth(y,today))[0]; if(!x)return null;
  const c=S.cards[x.id+':rec'], turn=x.g!==2&&c&&(c.reps||0)%2===1&&!rfPref().ty&&!tmHomophone(byId[x.id]);   /* the first time it is seen, then by turns; a word that sounds like another is never asked by ear */
  return {id:x.id,kind:'read',how:turn?'hear':'see'};
}
const rfWorth=(y,today)=>{const t=tmOf(S.cards,y.id);return y.g<3&&!(t&&(t.r===0||t.d<=today));};   /* it needs reading now, and its writing is not due */
/* the part of `min` minutes a day over `days` days that Refresh will take in sessions of both: a quarter, or on
   the last day less, when the words that need it do not fill that */
function rfPart(min,days){
  const today=tmToday(); if(days>1)return .25;
  return Math.min(.25,rfOrder(rfIds('all'),S.cards,today).filter(y=>rfWorth(y,today)).length*rfSecs()/Math.max(60,min*60));
}
/* In a session of both: is it Refresh's turn, with `n` the write that would come next? Between two groups of new characters,
   and after some writes, while less than a quarter of the session has gone to it; and when the writes have run out. */
function rfTurn(n,p){
  const L=SD.live; if(!L||L.ch[0]==='c'&&!n)return false;
  if(!n||TS.rf>0)return true;
  if(p.pend.some(x=>x.f===p.day)||TS.rg>=RF_MOST)return false;   /* never between a word shown and its first write, whatever is written in between */
  const all=sdMs(), r=(L.t.r||0)+(SD.k==='r'?SD.pend:0); return all>=60000&&r<all/4;
}
/* One answer on the reading card. A mark made by hand is no memory: the card starts afresh. Missed or off, it comes back
   tomorrow; right, when the scheduler says, never later than the cap. */
function rfRate(id,g){
  const cid=id+':rec', c0=S.cards[cid], today=tmToday();
  if(c0&&c0.known&&(c0.reps||0)<=1)S.cards[cid]=knKeep(c0,cid);
  rate(cid,g); const c=S.cards[cid]; delete c.mastAt; c.st='rev';
  c.due=tmMs(tmAdd(today,g<3?1:rfWait(nextIntervalDays(c.S),c.k)));
  if(g===1)c.w=today; else if(g===3)delete c.w;
  save();
}
function rfGrade(g){
  if(!TS.cur||TS.kind!=='read')return; const id=TS.cur; tmSitAway(g); tmSitSnap(); if(TS.rf>0)TS.rf--;
  TS.undo[TS.undo.length-1].sd=sdAnswer('r',id,g,{gap:knSince(knOf(S.cards[id+':rec']),tmToday())});
  TS.n++; if(g===3)TS.right++; TS.grade=g; TS.last=id; TS.typed=null; rfRate(id,g); tmSitNext();
}

/* ---------- the card ---------- */
function rfParts(w){
  const zh=esc(w.t.split('（')[0]), hear=TS.how==='hear', ty=rfPref().ty&&!hear, T=TS.typed, off=T?T.r.off:[];
  const front=(hear?`<div class="hint">listen, and say what it means</div><div class="rf-ear">${spkBtn(w.id,1)}</div>`
      :`<div class="hint">${ty?'type how it is said, with the tones, and think of the meaning':'say the sound and the meaning, then check'}</div><div class="bigzh zh">${zh}</div>`)
    +(ty?`<form class="rf-type" onsubmit="rfTyped(event)"><input id="rfPy" class="search" value="${esc(TS.draft)}" oninput="TS.draft=this.value" placeholder="li3xiang3" aria-label="the pinyin, with tone numbers" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"></form>`:'');
  const back=`<div class="rv-main"><div class="bigzh zh" style="font-size:56px">${dcZh(w.t)}</div>
      <div class="row" style="justify-content:center;gap:8px"><span class="pyline" style="font-size:var(--fs4)">${tonePinyin(esc(w.p))}</span>${spkBtn(w.id)}${awBtn(w.t,w.p)}</div>
      ${T?`<div class="rf-off${off.length?'':' ok'}">${esc(rfSayOff(T.r,T.x))}</div>`:''}
      <div class="meaning">${esc(w.m)}</div></div>`;
  const grades=T?`<div style="margin-top:16px"><button class="btn big rf-next" onclick="rfGrade(${T.r.g})">${T.r.g===3?'Right · next':'Next'}</button></div>
      <div class="small rf-alt">${T.r.g===3?'':`<span class="link" role="button" tabindex="0" onclick="rfGrade(3)">A slip of the finger: I knew it</span>`}${T.r.g===1?'':`<span class="link" role="button" tabindex="0" onclick="rfGrade(1)">I didn’t know the meaning</span>`}</div>`
    :`<div class="grades g3"><button data-sw="l" onclick="rfGrade(1)"><span class="g1">Didn’t know</span></button><button data-sw="u" onclick="rfGrade(2)"><span class="g2">Wrong sound or tone</span></button><button data-sw="r" onclick="rfGrade(3)"><span class="g3">Knew it</span></button></div>
      <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>1</kbd> didn’t know · <kbd>2</kbd> sound or tone · <kbd>3</kbd> knew it · <kbd>u</kbd> undo</div>
      <div class="small muted swh" style="text-align:center;margin-top:8px">or swipe the card: ← didn’t know · ↑ sound or tone · → knew it</div>`;
  return {tag:'Refresh',rec:1,where:esc(lnLabel(w.l))+' · '+esc(knSay(knOf(S.cards[w.id+':rec']),tmToday(),'r')),front,back,grades,
    show:ty?`<div style="margin-top:16px"><button class="btn big" onclick="rfTyped()">Check</button></div>`:`<div style="margin-top:16px"><button class="btn big" onclick="tmSitReveal()">Show answer</button></div><div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>space</kbd></div>`};
}
/* the keys and the swipes: with the pinyin typed the app has graded it, and any of them goes on */
function rfKey(g){rfGrade(TS.typed?TS.typed.r.g:g);}
function rfTyped(e){
  if(e)e.preventDefault(); if(!TS.cur||TS.revealed||SD.paused)return; const i=document.getElementById('rfPy'), x=i?i.value:'', w=tmW(TS.cur);
  TS.typed={x,r:rfCheck(x,w.p,w.t)}; if(i)i.blur(); tmSitReveal();
}
/* what a session read: "42 words refreshed, 35 known" */
function rfSaid(L){
  const xs=tmSitAnswers(L).filter(o=>o.k==='r'&&byId[o.id]), ok=xs.filter(o=>o.g==='3').length; return xs.length?`${xs.length} word${xs.length===1?'':'s'} refreshed, ${ok} known`:'';
}

/* ---------- the section's own page ---------- */
/* Write | Refresh: at the head of Review before the first card and after the last */
function rfSeg(on){return rfAny()?`<div class="seg wide rf-seg" role="tablist" aria-label="Review">${[['w','Write'],['r','Refresh']].map(([k,t])=>`<button role="tab" aria-selected="${on===k}" class="${on===k?'on':''}" onclick="${k==='r'?TS.page?'':'rfOpen()':on==='w'&&TS.cur?'':'rfToWrite()'}">${t}</button>`).join('')}</div>`:'';}
/* open it, on a scope when one is given (a lesson's sheet in Brain, the number that has faded) */
function rfOpen(sc){RF.open=true;RF.sc=sc||'';shClose();if(view==='rev')startReview();else go('rev');}
function rfShow(){
  RF.open=false; sdFlush(); SD.k=''; TS.on=true; TS.src='day'; TS.page='read'; TS.cur=null; TS.kind=''; TS.undo.length=0; TS.n=0; cur=null; rq=null; undoStack.length=0; sdHold(); tmSitRender();
}
function rfToWrite(){SD.over=0;tmSitStart('write');}
function rfPick(k,v){if(k==='sc')RF.sc=v;rfPut(k,v);tmSitRender();}
/* seconds a card takes him, once twenty are timed; eight until then */
function rfSecs(){const xs=[];for(const d in sdDays())sdAnswers(sdDay(d)).forEach(o=>{if(o.k==='r'&&o.s>0)xs.push({s:o.s,c:1});});return xs.length>=20?Math.max(2,sdMean(xs.slice(-200))):8;}
function rfPage(el){
  const P=rfPref(), today=tmToday(), all=rfPool(tmM(),S.cards,today), A=rfTally(all,S.cards,today), ls=[...new Set(all.map(id=>byId[id].l))].sort((a,b)=>a-b), l=rfLessonOf(RF.sc||P.sc);
  let sc=RF.sc||P.sc; if(sc!=='all'&&sc!=='fad'&&!rfIds(sc).length)sc='all'; if(l&&!ls.includes(l)&&sc!=='all')ls.push(l);
  const ids=rfIds(sc), can=rfOrder(ids,S.cards,today).length, sec=rfSecs(), n=x=>`<span class="n">${x}</span>`, opt=(k,v,t)=>`<button type="button" class="${(k==='sc'?sc:P[k])===v?'on':''}" aria-pressed="${(k==='sc'?sc:P[k])===v}" onclick="rfPick('${k}','${v}')">${t}</button>`;
  const say=[`${A.n} words`,A.fade?`${A.fade} fading`:'',A.slip?`${A.slip} slipped`:'',A.none?`${A.none} not tested yet`:''].filter(Boolean).join(' · ');
  const a=shAbout('refresh','Refresh',`<p>The words of every lesson whose 聽寫 has passed, as flashcards. Nothing is written: you see the characters and say the sound and the meaning, or hear the word and say what it means.</p>
    <p>First come the words that slipped, then the most faded, then the ones never tested. A word you knew comes back when it is about to fade, after 14 days at the latest, or 28 once it has held for two weeks. One you did not know comes back tomorrow, and its writing comes first the next time you write.</p>
    <p>Nothing here moves the writing ladder. <b>Fading</b>: longer since you got it right than it has ever held.</p>`);
  const min=P.g==='free'?0:+P.g.slice(1), about=min?`About ${Math.min(can,Math.round(min*60/sec))} words at ${Math.round(sec)} seconds each.`:`${can} word${can===1?'':'s'}, about ${sdDur(Math.max(1,can*sec/60))}.`;
  el.innerHTML=rfSeg('r')+`<div class="card rf-page"><div class="lab">${rfName()} so far${a.q}</div>${a.note}<div class="rf-say">${say}</div>
    <div class="lab dlab">Which words</div><div class="fopts">${opt('sc','all','All of '+rfName()+n(A.n))}${opt('sc','fad','Fading only'+n(A.fade+A.slip))}</div>
    <div class="fopts rf-ls">${ls.map(x=>opt('sc','l'+x,(rfName().includes('and')?'B'+bookOf(x)+' ':'')+'Lesson '+lnInBook(x))).join('')}</div>
    <div class="lab dlab">How long</div><div class="fopts">${RF_AMT.map(([k,t])=>opt('g',k,t)).join('')}</div>
    <div class="set-row rf-ty"><div><b>Type the pinyin</b><div class="d">li3xiang3: the app checks the sounds and the tones</div></div>${setTgl(P.ty,`rfPick('ty',${P.ty?0:1})`,'Type the pinyin')}</div>
    <button class="btn big" ${can?'':'disabled'} onclick="rfStart('${sc}')">Start</button>
    <div class="small muted rf-about">${can?about:ids.length?'You have been through these today.':sc==='fad'?'Nothing is fading.':'No words here yet.'}</div></div>`;
}
function rfStart(sc){RF.sc='';tmSitStart('read',sc);}
/* after a card is painted: the voice (the question of a hear-it card, or with the answer), the box for the pinyin, or the button under the app's own grade */
function rfSaySoon(w){
  const i=document.getElementById('rfPy'); if(i){i.setSelectionRange(i.value.length,i.value.length);i.focus({preventScroll:true});}
  else if(TS.typed){const b=document.querySelector('#vRev .rf-next');if(b)b.focus({preventScroll:true});}
  const at=w.id+'read'+TS.how+(TS.revealed?1:0)+TS.n; if(TS.spoke===at||!S.settings.autoplayAudio||TS.revealed===(TS.how==='hear'))return;
  TS.spoke=at; setTimeout(()=>{if(TS.cur===w.id&&view==='rev')speakWord(w.id);},TS.revealed?120:200);
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
