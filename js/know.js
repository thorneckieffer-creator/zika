/* How long he has known a word for (v93): one rule, and every screen that says how well a word is known asks it. Prefix kn*.

   Two things are kept for each word and never mixed: Read (its `:rec` card: he sees or hears it and knows the sound and
   the meaning) and Write (its `:prod` card: he hears it and writes it). The LEVEL is the longest gap after which he still
   got it right with no help: days between one answer and the next right one. Beside it, how it stands NOW: fresh while
   the days since it was last right are no more than the gap it has proved, fading after that (by itself, with no answer
   of his), slipped when the last answer was a miss (the level starts again, and the best it had is kept).

   What proves nothing: a mark he made by hand (✓, ★ in the Library), which stands as "you said you know it"; a shaky
   answer or a wrong tone, which neither proves nor takes away; an answer the same day as a miss. A ★ in the crash course
   was one real write, so it is one right answer on its day.

   The record is on the card itself, so it travels, merges and is undone with the card:
     k = { p: the gap proved, in days, since the last miss · b: the best before that miss · y: the day it was last right ·
           l: the day it was last answered · x: 1 while the last answer is a miss · u: the day its level (a week or more)
           was reached · e: 1 while y is only the first day it can have been: the write was before v93 }
   A card answered before v93, or since then by a device on an older release, has none, or an old one: knOf works it out
   from what the card does hold, and where the gap cannot be known it takes the lower level. Nothing is migrated.

   The first half touches neither the page nor the deck (tools/term_sim.mjs runs it). */

/* ============ THE RULE ============ */
const KN_GAPS=[3,7,14,28];
const KN_LV=['New','Just learned','3 days','1 week','2 weeks','1 month'];
const KN_HELD=4;                     /* from "2 weeks" on: the number worth watching */

/* The longest gap a ladder card certainly came through, when only its first and last days and the number of writing days are
   known. All of them were right when the rung counts them (one rung a day, or three more for a cold write): then the
   longest gap is no shorter than their average. In any other case it is not known, and counts as none. */
function knSpan(t,c){
  if(t.g!==3||c.lapses||!t.f||!(t.n>=2)||(t.r!==t.n&&t.r!==t.n+3))return 0;
  return Math.max(0,Math.ceil((tmNum(t.l)-tmNum(t.f)-(t.r===t.n?1:0))/(t.n-1)));   /* shown one day and first written the next: the first day may hold no write */
}
/* A card's record, or null when the word has not been started that way. `star`: its ★ was a write in the crash course.
   {h: 1} marked by hand and never tested; no `y`: met, and not right yet. */
function knOf(c,star){
  if(!c||(c.st===undefined&&!c.t&&!c.k)||(c.o&&!c.t))return null;   /* `o`: started over, and not shown again yet (tmOver, js/term.js) */
  const t=c.t, k=c.k, hand=!!c.known&&(t?!t.l:(c.reps||0)<=1), at=t?t.l||'':hand||!c.last?'':tmDay(c.last);   /* at: the day the scheduler last had an answer */
  if(k&&!(at&&at>(k.l||'')))return k;
  if(!at){
    if(hand&&star){const d=tmDay(c.last);return {p:0,b:0,y:d,l:d};}
    return hand?{h:1,p:0,b:0,y:'',l:''}:{p:0,b:0,y:'',l:t?t.f||'':''};
  }
  const n=Object.assign({p:0,b:0,y:'',l:''},k);   /* answered by a release that keeps no record: what that answer was is on the card, the gap before it is not */
  if(t?t.g===1:c.st==='relearn'){n.b=Math.max(n.b||0,n.p);n.p=0;n.x=1;delete n.u;}
  else if(t?t.g===3:c.st==='rev'){n.y=at;delete n.x;delete n.e;if(!k&&t)n.p=knSpan(t,c);}
  else if(!n.y&&t&&t.r>1&&t.f&&t.f<at){n.y=t.r>t.n?t.f:tmAdd(t.f,Math.min(t.r-1,tmNum(at)-tmNum(t.f)-1));n.e=1;}   /* shaky now, on a rung only a right write reaches: each is a day, so the last was no earlier than this */
  n.l=at; return n;
}
/* the record after an answer: g is 1 missed, 2 shaky (or a wrong sound or tone), 3 and 4 right. `seen`: the day
   the characters were last put in front of him, when that was not an answer (shown to be learned, or read in Refresh today):
   the gap is counted from the later of the two, since nothing he saw an hour ago was held for a week. */
function knNext(k,g,today,seen){
  const n=Object.assign({p:0,b:0,y:'',l:''},k), gap=n.l?Math.max(0,tmNum(today)-tmNum(seen>n.l?seen:n.l)):0, was=knLv(k); delete n.h;
  if(g===1){n.b=Math.max(n.b||0,n.p);n.p=0;n.x=1;delete n.u;}
  else if(g>=3&&!(n.x&&n.l===today)){n.p=Math.max(n.p,gap);n.y=today;delete n.x;delete n.e;}
  n.l=today; if(knLv(n)>Math.max(2,was))n.u=today;
  return n;
}
const knLvOf=p=>p>=28?5:p>=14?4:p>=7?3:p>=3?2:1;
/* 0 new, or only marked by hand · 1 just learned (or met) · 2 three days · 3 a week · 4 two weeks · 5 a month */
function knLv(k){return !k||k.h?0:knLvOf(k.p);}
/* days since it was last right; -1 when it never was, or when that day is not known (`e`) */
const knSince=(k,today)=>k&&k.y&&!k.e?Math.max(0,tmNum(today)-tmNum(k.y)):-1;
/* 'new' · 'said' · 'met' · 'slipped' · 'shaky' (right before, not the last time) · 'fresh' · 'fading' */
function knNow(k,today){
  if(!k)return 'new'; if(k.h)return 'said'; if(k.x)return 'slipped'; if(!k.y)return 'met'; if(k.l>k.y)return 'shaky';
  return knSince(k,today)<=Math.max(1,k.p)?'fresh':'fading';
}
const knFaded=s=>s==='fading'||s==='shaky'||s==='slipped';
/* weakest first: slipped, new and met, marked by hand, then level by level, the faded before the fresh */
function knRank(k,today){const s=knNow(k,today);return s==='slipped'?0:s==='new'?1:s==='met'?2:s==='said'?3:4+knLv(k)*2+(s==='fresh'?1:0);}
/* "1 week, fading" · "just learned · best: 2 weeks" · "you said you know it · not tested" */
function knSay(k,today,way){
  const s=knNow(k,today), lv=knLv(k), name=lv===1?'just learned':KN_LV[lv], best=k&&knLvOf(k.b||0)>Math.max(1,lv)?' · best: '+KN_LV[knLvOf(k.b)]:'';
  return s==='new'?way==='r'?'not tested yet':'not started':s==='said'?'you said you know it · not tested':s==='met'?way==='r'?'seen, not right yet':'met, not written right yet'
    :s==='slipped'?'slipped'+best:s==='shaky'?name+(way==='r'?', sound or tone off last time':', shaky last time')+best:name+(s==='fading'?', fading':'')+best;
}
/* how the records of some words fall: {n, lv: [per level {f: fresh, o: faded}], said, none} */
function knCount(ks,today){
  const o={n:0,lv:[0,1,2,3,4,5].map(()=>({f:0,o:0})),said:0,none:0};
  ks.forEach(k=>{o.n++;const s=knNow(k,today);if(s==='new')o.none++;else if(s==='said')o.said++;else o.lv[knLv(k)][s==='fresh'?'f':'o']++;});
  return o;
}
const knHeld=o=>o.lv.slice(KN_HELD).reduce((a,x)=>a+x.f+x.o,0);

/* ---------- the ladder's waits against his memory ---------- */
/* How often a write was right after about 1, 3, 7, 14 and 28 days without one, from the answers themselves: each write
   against the last time the word was written or shown (in practice too). {g: the gap, n, ok}. Words whose earlier write is not in the
   record are left out, since how long ago it was cannot be known. */
const KN_WAITS=[[1,1,1],[3,2,4],[7,5,10],[14,11,20],[28,21,60]];
function knWaits(days){
  const out=KN_WAITS.map(([g])=>({g,n:0,ok:0})), last={};
  Object.keys(days||{}).sort().forEach(day=>sdAnswers(days[day]).forEach(o=>{
    if(!'npwaceo'.includes(o.k))return;
    const d=last[o.id]; last[o.id]=day; if((o.k!=='w'&&o.k!=='e')||!d||d===day)return;
    const gap=tmNum(day)-tmNum(d), i=KN_WAITS.findIndex(x=>gap>=x[1]&&gap<=x[2]); if(i<0)return;
    out[i].n++; if(+o.g>=3)out[i].ok++;
  }));
  return out;
}
/* a wait he comes back from too seldom, and the step that would go in between: thirty answers at it, and fewer than eight in ten right */
function knShort(waits){
  const i=waits.findIndex(x=>x.n>=30&&x.ok/x.n<.8); if(i<1)return null;
  const a=waits[i-1].g, x=waits[i]; return {g:x.g,n:x.n,ok:x.ok,add:Math.round((a+x.g)/2),from:a};
}

/* ============ THE DECK'S WORDS ============ */
/* ★ in the crash course: he wrote the word. (The card says it was marked, and the test that the mark was a write.) */
function knStar(id){return typeof S==='object'&&!!S&&!!S.mtest&&mtOf(id)==='m';}
/* a word's record, 'r' or 'w'; a word of My words is read by its reading card or, when that has not come, its listening card */
function knGet(id,way){
  const c=tmDeckOf(id);
  return way==='w'?knOf(c[id+':prod'],knStar(id)):knOf(c[id+':rec'])||(byId[id]?null:knOf(c[id+':lis']));
}
/* what a word leaves behind on a card that a mark by hand replaces: the mark takes nothing away that was proved */
function knKeep(c,id){const k=c&&(c.o&&!c.t?c.k:knOf(c,/:prod$/.test(id)&&knStar(id.slice(0,-5))));return k&&!k.h&&(k.y||k.b)?{k}:{};}
/* which of the two Brain's wall and rings show: this device remembers it */
function knWay(v){if(v)shUi('knWay',v);return shUi('knWay')==='r'?'r':'w';}
const KN_WAY={r:'Read',w:'Write'};
function knWaySeg(js){const w=knWay();return `<div class="seg kn-way" role="group" aria-label="Read or Write">${['r','w'].map(x=>`<button class="${w===x?'on':''}" aria-pressed="${w===x}" onclick="knWay('${x}');${js}">${KN_WAY[x]}</button>`).join('')}</div>`;}
/* the one level that may be called solid: a month, by writing (or by reading, for a word that is not written) */
const knSolid=id=>{const k=knGet(id,'w')||knGet(id,'r');return !!k&&!k.x&&knLv(k)>=5;};
/* the class of a tile, a square or a part of a bar: k0 new · k1 to k5 the levels · kh marked by hand · ` old` faded */
function knCls(k,today){const s=knNow(k,today);return s==='said'?'kh':'k'+knLv(k)+(s==='fresh'||s==='new'?'':' old');}
/* the two squares beside a word, R and W; nothing for a word not started either way */
function knTwo(id){
  const d=tmToday(); return !knGet(id,'r')&&!knGet(id,'w')?'':`<span class="kn2">${['r','w'].map(x=>{const k=knGet(id,x);return `<i class="${knCls(k,d)}" title="${KN_WAY[x]}: ${esc(knSay(k,d,x))}">${x==='r'?'R':'W'}</i>`;}).join('')}</span>`;
}
/* the same in words, a line each, with the day it was last right */
/* `ks` holds the ways that are asked: {r, w}, or only {r} for a word with nothing to write */
const knLines=id=>knLinesOf({r:knGet(id,'r'),w:knGet(id,'w')});
function knLinesOf(ks){const d=tmToday();return ['r','w'].filter(x=>x in ks).map(x=>knLine(ks[x],KN_WAY[x],knSay(ks[x],d,x))).join('');}
/* one of them, for a pattern too (js/gramknow.js) */
function knLine(k,name,say){
  const d=tmToday(), n=knSince(k,d);
  return `<div class="kn-line"><i class="kn-sw ${knCls(k,d)}"></i><b>${name}</b><span>${esc(say)}${n>=0&&!k.e?`<small> · last right ${n===0?'today':n===1?'yesterday':n+' days ago'}</small>`:''}</span></div>`;
}
/* a bar cut by level, the longest held first, faded parts paler: on(part) is the js a tap runs, or nothing */
function knParts(o){
  const out=[]; for(let l=5;l>=1;l--){if(o.lv[l].f)out.push({c:'k'+l,n:o.lv[l].f,t:KN_LV[l]});if(o.lv[l].o)out.push({c:'k'+l+' old',n:o.lv[l].o,t:KN_LV[l]+', fading'});}
  if(o.said)out.push({c:'kh',n:o.said,t:'you said you know it'}); if(o.none)out.push({c:'k0',n:o.none,t:'not started'}); return out;
}
function knBar(o){return `<span class="kn-bar" aria-hidden="true">${knParts(o).map(p=>`<i class="${p.c}" style="flex:${p.n}" title="${p.n} ${p.t}"></i>`).join('')}</span>`;}
function knLegend(){return `<div class="lvleg kn-leg">${KN_LV.slice(1).map((t,i)=>`<span><i class="k${i+1}"></i>${i?t:'just learned'}</span>`).join('')}<span><i class="k5 old"></i>fainter: fading</span><span><i class="kh"></i>you said so</span></div>`;}
/* the same, short enough for the end of a row */
function knTag(k,today,way){
  const s=knNow(k,today); return s==='new'?way==='r'?'not tested':'not started':s==='said'?'you said so':s==='met'?'not right yet':s==='slipped'?'slipped':KN_LV[knLv(k)].toLowerCase()+(s==='fresh'?'':', fading');
}
/* is the word due that way today? */
function knDue(id,way){const c=tmDeckOf(id)[id+(way==='w'?':prod':':rec')];return !!c&&c.st!==undefined&&c.due<=Date.now();}
/* the record a word is best known by, for one that stands for several (a character and its words) */
function knBest(ks){
  const d=tmToday(), val=k=>{const s=knNow(k,d);return s==='new'?-1:s==='said'?1.5:knLv(k)*2+(s==='fresh'?1:0);};
  let b=null, v=-1; ks.forEach(k=>{const x=val(k);if(x>v){v=x;b=k;}}); return b;
}
/* every character of the started words → the record of the word that holds it best. Kept until the deck changes. */
let KN_CH={};
function knChars(way){
  const at=QV+tmToday()+S.settings.includeNames; if(KN_CH.at!==at)KN_CH={at}; if(KN_CH[way])return KN_CH[way];
  const m={}, seen=new Set();
  for(const cid in S.cards){
    const c=S.cards[cid], w=byId[cid.split(':')[0]]; if(!c||(c.st===undefined&&!c.k)||!w||seen.has(w.id))continue; seen.add(w.id);
    const k=knGet(w.id,way); new Set(w.t).forEach(ch=>{if(/\p{Script=Han}/u.test(ch))(m[ch]=m[ch]||[]).push(k);});
  }
  for(const ch in m)m[ch]=knBest(m[ch]); return KN_CH[way]=m;
}
/* some words or characters as a ring shows them: {n, held: two weeks or more, right: right at least once, said: only marked by hand} */
function knTally(ks){
  const o={n:ks.length,held:0,right:0,said:0}; ks.forEach(k=>{if(!k)return;if(k.h)o.said++;else if(k.y||k.b){o.right++;if(knLv(k)>=KN_HELD)o.held++;}});
  const f=x=>o.n?x/o.n:0; return Object.assign(o,{frac:f(o.held),lfrac:f(o.right),sfrac:o.said?f(o.right+o.said):0});
}
/* ---------- the week ---------- */
/* words whose level went up to a week or more since `from` (up to `to`), and words he had right before and missed: read or written */
function knWeek(from,to){
  const up=[], ids=new Set(); let slip=0;
  const see=(id,way)=>{const k=knGet(id,way);if(k&&k.u&&k.u>=from&&k.u<=to&&knLv(k)>=3)up.push({id,way,lv:knLv(k)});};
  WORDS.forEach(w=>{see(w.id,'r');see(w.id,'w');}); if(S.my&&S.my.w)Object.keys(S.my.w).forEach(id=>{see(id,'r');see(id,'w');});
  const was=new Set(); for(let n=tmNum(from);n<=tmNum(to);n++)sdAnswers(sdDay(tmStr(n))).forEach(o=>{const k=o.k==='e'?'w':o.k;if((k==='w'||k==='r')&&o.g==='1'&&o.gap>=0&&!was.has(k+o.id)){was.add(k+o.id);slip++;ids.add(o.id);}});
  return {up,slip,ids:[...ids]};
}
/* "4 h 10 min studied · 11 new characters · 23 words reached 1 week or more · 6 slipped"; nothing for a week with nothing in it */
function knWeekLine(from,to){
  let min=0,nc=0; for(let n=tmNum(from);n<=tmNum(to);n++){const s=sdSum(sdDay(tmStr(n)));min+=s.min+s.paper;nc+=s.nc;}
  const w=knWeek(from,to), n=new Set(w.up.map(x=>x.id)).size, s=x=>x===1?'':'s'; if(!min&&!nc&&!n&&!w.slip)return '';
  return `${sdDur(min)} studied · ${nc} new character${s(nc)} · ${n} word${s(n)} reached 1 week or more · ${w.slip} slipped`;
}
/* the Monday of a day's week */
const knMonday=day=>tmAdd(day,-((new Date(tmNum(day)*86400000).getUTCDay()+6)%7));
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
