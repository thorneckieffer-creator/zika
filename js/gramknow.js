/* How long he has held a pattern for, and which pattern comes next (v116). Prefix gk*.

   One record a pattern, by the rule the words have (js/know.js), in two halves that are never mixed:
     w  knows when to use it: 能不能說？ and 句型 (may it be said here, which of two fits)
     s  can say it: 說說看, a sentence of his own that he marked himself
   The record is not stored. It is read from the answers in S.study.days (sdAnswer, js/study.js), each of which names the
   pattern, the way it was asked and the sentence: 'g:g35-6/c1ab9'. So two devices that drilled the same pattern offline both
   count (the record of study is made one by keeping what either holds), an answer taken back is gone from here too, and
   a device on an older release keeps it all without knowing what it is. docs/decisions.md says why it is not on a card.

   The first half touches neither the page nor the deck (tools/gram_sim.mjs runs it). */

/* ============ THE RULE ============ */
/* the letter after the '/': c 能不能說？, f 句型, s 說說看, v a new pattern's card was shown to him, o he opened the card himself (neither is
   an answer) */
const GK_ID=/^g:([^/]+)\/([cfsvo])([0-9a-z]*)$/;
function gkHash(s){let h=5381;for(const c of String(s||''))h=(h*33^c.codePointAt(0))>>>0;return h.toString(36);}
function gkId(id,k,key){return 'g:'+id+'/'+k+(key?(parseInt(gkHash(key),36)%1679616).toString(36):'');}
/* the grammar answers of one day, oldest first: [{id, k, h: which sentence, g, t}] */
const GK_DAYS=new WeakMap();
function gkDay(rec){
  const a=rec&&rec.a; if(!a)return [];
  const was=GK_DAYS.get(a), dv=Object.keys(a); if(was&&was.n===dv.length&&dv.every(d=>was.a[d]===a[d]))return was.xs;
  const some={}; dv.forEach(d=>{const s=String(a[d]||'');if(s.includes('~g:'))some[d]=s.split(',').filter(x=>x.includes('~g:')).join(',');});
  const xs=sdAnswers({a:some}).map(o=>{const m=GK_ID.exec(o.id);return m?{id:m[1],k:m[2],h:m[3],g:+o.g,t:o.t}:null;}).filter(Boolean);
  GK_DAYS.set(a,{n:dv.length,a:Object.assign({},a),xs}); return xs;
}
/* One day of one half, as one grade: 1 missed · 2 shaky · 3 right · 0 nothing is proved.
   When to use it: two different sentences right, and none wrong. One alone is half a guess, so it only keeps what was there.
   Say it: the first of the day, and only when nothing had shown him the pattern that day: a sentence made a minute after
   reading two good ones is a copy. Said not to work, it counts at any time. */
function gkGrade(way,xs,seen){
  const bad=xs.some(x=>x.g<3);
  if(way==='s')return xs[0].g<3?1:seen?0:3;
  return xs[0].g<3?1:bad?2:new Set(xs.map(x=>x.h)).size>1?3:0;
}
/* the record after a day: `seen` is the last day his card was open before the first answer of this one (js/know.js).
   One right answer alone, on a day the pattern was due: he left in the middle. It is kept as f = {d: that day, g: the gap it came after}, the
   pattern comes back the next day, and when the second is right then, the gap he came through is that one. Not due, it only starts the wait again. */
function gkNext(k,way,g,day,seen){
  if(g){
    const f=k&&k.f, n=knNext(k,g,day,f&&!(seen>f.d)?f.d:seen); delete n.f;
    if(f&&g>=3&&f.g>n.p){n.p=f.g;if(knLv(n)>Math.max(2,knLv(k)))n.u=day;}
    return n;
  }
  if(way==='s')return k;
  const n=Object.assign({p:0,b:0,y:'',l:''},k);
  if(n.f)return n; if(n.l&&day>=gkDueDay(n)){n.f={d:day,g:Math.max(0,tmNum(day)-tmNum(seen>n.l?seen:n.l))};return n;}
  n.l=day; if(n.y&&!n.x)n.y=day; return n;
}
/* every pattern in the record: {id: {w, s: the two halves, or null, a: the day he met it ('' when he has only opened its card), d: the last
   day it was asked, v: the last day its card was open, q: {sentence: the last day it was asked}, n: [[day, grade of the first half]]}} */
function gkRead(days){
  const out={};
  Object.keys(days||{}).sort().forEach(day=>{
    const by={}; gkDay(days[day]).forEach(x=>{(by[x.id]=by[x.id]||[]).push(x);});
    for(const id in by){
      const o=out[id]=out[id]||{w:null,s:null,a:'',d:'',v:'',q:{},n:[]}, xs=by[id]; if(!o.a&&xs.some(x=>x.k!=='o'))o.a=day;
      [['w','cf'],['s','s']].forEach(([way,ks])=>{
        const mine=xs.filter(x=>ks.includes(x.k)); if(!mine.length)return;
        const first=xs.indexOf(mine[0]), seen=xs.slice(0,first).some(x=>!ks.includes(x.k));   /* his card, or a question of the other half: each shows the rule */
        const g=gkGrade(way,mine,seen); o[way]=gkNext(o[way],way,g,day,seen?day:o.v); if(way==='w')o.n.push([day,g]);
      });
      xs.forEach(x=>{if(x.k==='v'||x.k==='o')o.v=day;else{o.q[x.h]=day;o.d=day;}});
    }
  });
  return out;
}
/* the day a half is asked again: after 3 days, 7, 14 and 28, the next step once the last was come through; the next day after
   a miss, two days after a shaky one */
const GK_WAIT=[[3,3],[7,7],[14,14],[1e9,28]];
function gkWait(k){return k.f||k.x||!k.y?1:k.l>k.y?2:GK_WAIT.find(x=>k.p<x[0])[1];}
function gkDueDay(k){return k&&k.l?tmAdd(k.f?k.f.d:k.l,gkWait(k)):'';}
/* Say it waits until he has held for three days when it is used, and waits again while that has slipped */
function gkSayDay(r){return !r.w||r.w.p<KN_GAPS[0]||r.w.x?'':r.s?gkDueDay(r.s):tmAdd(r.w.l,1);}

/* ---------- what comes next ---------- */
const GK_NEW=3;                      /* new patterns a day, at most */
/* The visits of a day, in the order they come: [{id, way, fresh: not met before, show: its card first}].
   C = {recs (gkRead), today, pts: [{id, l}] every pattern that can be asked, oldest lesson first, cur: the lesson class is in, test: the lesson
   of the next dated test, from: the first lesson of this book, rivals: Set of older patterns that compete with this week's, parked: Set,
   hot: Set of those with a mistake of these days (js/mistakes.js), shut: Set of those whose rule he has read today}.
   First the hot ones. Then the lesson that is tested next, what is due and then what is new; then, on a day with nothing new yet,
   one pattern class has passed and he has not met here, or five minutes a day would never reach them (tools/gram_sim.mjs); then what is due
   elsewhere, the slipped first and after them the longest past their day; then the other new ones, the latest lesson first, and last the
   older ones that compete with this week's. One half of a pattern a day. `more`: he goes on after all that, so what is not due comes too, the
   nearest to its day first, and never one he has only just learned: asked every day, its gap would stay one day for ever. New ones are three
   a day however long he goes on. */
function gkPlan(C,more){
  const {recs,today}=C, due=[], news=[], rest=[], met=Object.values(recs).filter(r=>r.a===today).length, room=Math.max(0,GK_NEW-met);
  const late=d=>d&&d<=today?tmNum(today)-tmNum(d)+1:0;   /* 1 on its day, 0 before it */
  C.pts.forEach(p=>{
    if(C.parked&&C.parked.has(p.id)||C.shut&&C.shut.has(p.id))return; const r=recs[p.id], hot=!!C.hot&&C.hot.has(p.id);
    if(!r||!r.a){
      const old=p.l<C.from; if(!hot&&(old?!(C.rivals&&C.rivals.has(p.id)):p.l>C.cur&&p.l!==C.test))return;
      news.push({id:p.id,l:p.l,way:'w',hot,fresh:true,show:p.l>=C.cur,o:hot?-1:old?2:p.l===C.test?0:1}); return;
    }
    if(r.d===today)return;
    if(hot){due.push({id:p.id,l:p.l,way:'w',hot,x:true,late:1});return;}
    const k=r.w, w=k?late(gkDueDay(k)):1, s=late(gkSayDay(r)), x={id:p.id,l:p.l};
    if(w&&(!s||!k||k.x||!k.y||w>=s))due.push(Object.assign(x,{way:'w',x:!!k&&!!k.x,late:k?w/gkWait(k):1}));
    else if(s)due.push(Object.assign(x,{way:'s',x:!!r.s&&!!r.s.x,late:s/(r.s?gkWait(r.s):1)}));
    else{const near=[['w',k],['s',gkSayDay(r)&&r.s]].filter(h=>h[1]&&h[1].p>=KN_GAPS[0]).map(([way,h])=>({way,r:(tmNum(today)-tmNum(h.l))/gkWait(h)})).sort((a,b)=>b.r-a.r)[0];if(near)rest.push(Object.assign(x,near));}
  });
  due.sort((a,b)=>b.x-a.x||b.late-a.late||b.l-a.l); news.sort((a,b)=>a.o-b.o||b.l-a.l); rest.sort((a,b)=>b.r-a.r||b.l-a.l);
  const fresh=news.slice(0,room), part=a=>[a.filter(x=>!x.hot&&x.l===C.test),a.filter(x=>!x.hot&&x.l!==C.test)], first=due.concat(fresh).filter(x=>x.hot), [dt,dx]=part(due), [nt,nx]=part(fresh), one=met||nt.length?0:1;
  return [].concat(first,dt,nt,nx.slice(0,one),dx,nx.slice(one),more?rest:[]).map(x=>({id:x.id,way:x.way,fresh:!!x.fresh,show:!!x.show}));
}

/* ============ THE DECK'S GRAMMAR ============ */
/* read once a change: QV moves on every save */
let GK={at:'',r:{}};
function gkRecs(){const at=QV+' '+tmToday();if(GK.at!==at)GK={at,r:gkRead(sdDays())};return GK.r;}
/* one half of a pattern's record ('w' or 's'), or null when it has not been asked that way */
function gkGet(id,way){const r=gkRecs()[id];return r&&r[way]||null;}
/* a question's name in the record. The same sentence may be right in one situation and wrong in another, so the situation is in it */
const gkAns=q=>gkId(q.p.id,{can:'c',fits:'f',say:'s'}[q.k],(q.sit||'')+q.zh);
/* the last day a question was asked, on any device; '' when it never was */
function gkAsked(q){const r=gkRecs()[q.p.id];return r&&r.q[GK_ID.exec(gkAns(q))[3]]||'';}
/* he opened the pattern's own card: once a day it is written down, since a question answered after reading the rule proves no gap */
function gkOpened(id){const r=gkRecs()[id];return !r||r.v!==tmToday()?(gq?gqLog:sdAnswer)('o',gkId(id,'o'),0):'';}
/* taken out of what comes by itself ("parked", on the pattern's old card, where it has always been kept) */
function gkParked(id){const c=S.cards[gramCid(id)];return !!c&&!!c.susp&&!c.leech;}   /* `leech`: the old cloze card was set aside by itself after seven misses, not by him */

/* every pattern that has the two questions a visit needs, by lesson. Worked out again when the questions come or his lesson changes */
let GK_PTS={at:'',list:[]};
function gkPts(){
  const at=gqReady()+' '+S.settings.curLesson;
  if(GK_PTS.at!==at)GK_PTS={at,list:Object.values(GP).filter(g=>{const a=gqPool(g.p);return a.can.length+a.fits.length>1;}).map(g=>({id:g.p.id,l:g.l})).sort((a,b)=>a.l-b.l)};
  return GK_PTS.list;
}
/* the older books' patterns that stand in a pair with one of these lessons' */
function gkRivals(ls,from){
  const out=new Set(); PAIRS.forEach(w=>{const ids=Object.values(w.pts||{}).filter(id=>GP[id]);if(ids.some(id=>ls.includes(GP[id].l)))ids.forEach(id=>{if(GP[id].l<from)out.add(id);});}); return out;
}
function gkVisits(more){
  const today=tmToday(), cur=shLesson(), h=new Date().getHours(), ev=tmEvents(tmGet(),tmM(),h>=4&&h<12?today:tmAdd(today,1)).find(e=>e.kind==='test'),   /* until noon today's test is the next one */
    test=ev?ev.l:0, from=bookRange(bookOf(cur))[0], pts=gkPts();
  return gkPlan({recs:gkRecs(),today,pts,cur,test,from,rivals:gkRivals([cur,test],from),parked:new Set(pts.filter(p=>gkParked(p.id)).map(p=>p.id)),...msPatterns()},more);
}
/* at the end of a session: offered when something is due, and once: not when he has answered a visit or two's worth today */
function gkOffer(){
  if(!gqReady()){gqLoad().then(ok=>{if(ok)tmSitAgain();});return false;}
  return gkDay(sdDay(tmToday())).filter(x=>'cfs'.includes(x.k)).length<6&&gkDue();
}
/* is there a pattern, or a mistake of his own, that comes by itself today? `more`: or one that is not due, asked when nothing is */
const gkDue=more=>msDue().length>0||gkVisits(!!more).length>0;

/* ---------- how it is said ---------- */
const GK_WAY={w:'When to use it',s:'Say it'}, GK_SQ={w:'用',s:'說'};
const GK_ANS={c:'grammar: can it be said here',f:'grammar: which one fits',s:'grammar: said himself',v:'grammar: shown',o:'grammar: card opened'};   /* in the answers he exports (sdCsv, js/study.js) */
function gkSay(k){
  const d=tmToday(), s=knNow(k,d), lv=knLv(k);
  return s==='new'?'not asked yet':s==='met'||s==='slipped'&&!k.b?'not right yet':s==='shaky'?(lv===1?'just learned':KN_LV[lv])+', shaky last time':knSay(k,d);
}
/* the two squares of a row, and the two lines of an open card */
function gkTwo(id){
  const d=tmToday(), old=gkParked(id)?' · parked':''; return `<span class="kn2 gk2">${['w','s'].map(x=>{const k=gkGet(id,x), t=GK_WAY[x]+': '+gkSay(k)+old;return `<i class="${knCls(k,d)}" role="img" title="${t}" aria-label="${t}">${GK_SQ[x]}</i>`;}).join('')}</span>`;
}
const gkLines=id=>['w','s'].map(x=>{const k=gkGet(id,x);return knLine(k,GK_WAY[x],gkSay(k));}).join('');
/* of some patterns, how many have held a week or more: {n, w, s} */
function gkHeld(ps){const o={n:ps.length,w:0,s:0};ps.forEach(p=>['w','s'].forEach(x=>{const k=gkGet(p.id,x);if(k&&!k.x&&knLv(k)>=3)o[x]++;}));return o;}
/* "held a week: 5 used right, 2 said"; nothing before the first of them */
function gkHeldSay(h){return h.w||h.s?`held a week: ${[h.w?h.w+' know when':'',h.s?h.s+' can say':''].filter(Boolean).join(' · ')}`:'';}

/* ---------- the minutes ---------- */
/* `S.settings.gm`: how long, as he chose the last time (the same three as Refresh) */
function gkAmt(){const g=S.settings.gm;return RF_AMT.some(x=>x[0]===g)?g:'m5';}
const gkName=g=>'Grammar · '+(g==='free'?'until I stop':RF_AMT.find(x=>x[0]===g)[1]);
function gkSheet(){
  gramSheet('gk-amt',`<div class="sheet-h"><b>Grammar: how long?</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="fopts">${RF_AMT.map(([g,t])=>`<button class="${g===gkAmt()?'on':''}" aria-pressed="${g===gkAmt()}" onclick="S.settings.gm='${g}';save();shClose();shRepaint()">${t}</button>`).join('')}</div>
    <div class="small muted br-foot">You can stop at any question, whatever you choose.</div>`);
}
/* start: `from` is where it goes back to at the end (gqStop) */
function gkStart(from){
  const five={min:gkAmt()==='free'?0:+gkAmt().slice(1),ms:0,more:false,had:new Set(),mis:[]};
  const g=gq={five,from,qs:[null],i:0,ok:0,state:'load',chosen:null,undo:[]};
  if(view!=='gram')go('gram'); else renderGram();
  Promise.all([gqLoad(),snLoad()]).then(()=>{if(gq===g)gkBegin(five,from);});   /* the sentences too: the first question may be a new pattern's card, and its trap is among them */
}
/* his mistakes that are due and have not been asked in this round: three in five minutes, six in ten */
const gkMis=F=>msDue().filter(x=>!gq.qs.some(q=>q&&q.k==='fix'&&q.id===x.id)).slice(0,F.min===5?3:F.min?6:20).map(x=>x.id);
function gkBegin(five,from){
  sdFlush(); five.mis=gkMis(five); five.more=!gkVisits(false).length;   /* nothing is due: what is not comes */
  gq={five,from,qs:[],wait:[],said:new Set(),yes:{can:0,fits:0},i:0,ok:0,state:'ask',chosen:null,undo:[]};
  gkFeed(); if(!gq.qs.length){gq=null;renderGram();toast(gkPts().length?'Nothing more comes by itself today. Drill this lesson asks any of them.':'No grammar to ask yet');return;}
  gqTurn();
}
/* The next question, when the ones here are used up. A visit to a pattern is two questions on when it is used, never side by side, or one sentence
   of his own; a new pattern of this week's lesson shows its card first. What belongs to a visit begun is asked even when the time is over. */
function gkFeed(){
  const g=gq, F=g.five, n=g.qs.length; if(g.i<n)return;
  let j=g.wait.findIndex(x=>x.at<=n);
  if(j<0&&!(F.min&&F.ms>=F.min*60000)){
    while(F.mis.length){const id=F.mis.shift(), r=msRows()[id];if(msOpen(r)){g.qs.push(msQ({id,r}));return;}}
    let v=gkVisits(F.more).find(x=>!F.had.has(x.id)); if(!v&&!F.min&&!F.more){F.more=true;v=gkVisits(true).find(x=>!F.had.has(x.id));}
    if(v){
      F.had.add(v.id); const p=GP[v.id].p;
      if(v.show){g.qs.push({k:'card',p});g.wait.push({p,at:n+2},{p,at:n+5});return;}
      if(v.way==='w')g.wait.push({p,at:n+3});
      const q=gkTake(p,v.way==='s'?['say']:shuf(['can','fits'])); if(q){g.qs.push(q);return;}
      g.wait=g.wait.filter(x=>x.p!==p); return gkFeed();
    }
  }
  if(j<0&&g.wait.length)j=0; if(j<0)return;
  const w=g.wait.splice(j,1)[0], q=gkTake(w.p,shuf(['can','fits'])); if(!q)return gkFeed();
  if(w.again)q.again=true; g.qs.push(q);
}
function gkTake(p,kinds){const g=gq, pool=gqPool(p);for(const k of kinds){const q=gqTake(pool,[k],g.said,g.yes[k]<0||(!g.yes[k]&&Math.random()<.5));if(q){if(k!=='say')g.yes[k]+=q.yes?1:-1;return gqSet(q);}}return null;}
/* after the end: the same amount once more */
function gkMore(){const F=gq.five;F.all=(F.all||0)+F.ms;F.ms=0;F.mis=gkMis(F);if(!gkVisits(F.more).some(x=>!F.had.has(x.id)))F.more=true;gq.state='ask';gkFeed();gqTurn();}
/* the last screen: what was asked, what has now held longer, and what went wrong with what has to be true for it */
function gkEnd(el){
  const g=gq, F=g.five, asked=g.qs.filter(q=>q.k!=='card'), put=asked.filter(q=>q.k==='fix'&&!q.bad).length, ps=[...new Set(asked.filter(q=>q.k!=='fix').map(q=>q.p))], today=tmToday(), m=Math.round(((F.all||0)+F.ms)/60000), s=n=>n===1?'':'s';
  const up=[]; ps.forEach(p=>['w','s'].forEach(x=>{const k=gkGet(p.id,x);if(k&&k.u===today&&!k.x)up.push(`<span><span class="zh">${esc(gqName(p))}</span>: ${x==='w'?'used':'said'} right after ${KN_LV[knLv(k)].replace(/^1 (week|month)$/,'a $1')}</span>`);}));
  const can=gkMis(F).length>0||(F.more?gkVisits(true).some(x=>!F.had.has(x.id)):gkVisits(true).length>0);
  el.innerHTML=`<div class="card done sd-done">${gqBackLink(g)}
    <div class="zhd zh">${asked.length?gqCheer(g.ok,asked.length):'做得好'}</div>
    <div class="sd-said"><span>${m?m+' minute'+s(m):'less than a minute'}</span>${put?`<span>${put} mistake${s(put)} put right</span>`:''}${ps.length?`<span>${ps.length} pattern${s(ps.length)}</span>`:''}<span>${g.ok} of ${asked.length} right</span></div>
    ${up.length?`<div class="sd-up">${up.join('')}</div>`:''}${gqMissed()}
    <div class="row sd-two">${can?'<button class="btn ghost" onclick="gkMore()">Keep going</button>':''}<button class="btn" onclick="gqStop()">Done</button></div></div>`;
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
