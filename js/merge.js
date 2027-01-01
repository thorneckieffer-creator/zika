/* Two copies of one learner's deck made one (v76): the deck this device holds and another copy of it (the room's, or
   an older backup). Pure: nothing here reads S or touches the page, so tools/merge_deck.mjs runs this same code on
   files. The rules, one per kind of thing, are the ones the merge tool has used since November:
     cards          the later review wins, card by card (`last`); a card one side lacks is added; a card that is only
                    queued never replaces one that has been studied. The same for the cards of My words. A card that
                    holds an answer either side has taken back (`un`, mgBack) is out before they are compared (v94)
     the day's log  each device's own share of a day (`by`, js/core.js) is taken from the copy that heard from it last,
                    this device's from this copy, and the shares are added up: work done apart is counted once each (v87)
     other days     new words, the intake counters (not cintro, gone since v70), the term's day records: a day one side
                    lacks is added; a day both have keeps the larger count
     marks          writing-test marks: one this side lacks is added; its own are kept
     tallies        drills, grammar, phrases, stories, sentences, listening, the tone coach: the copy with more of it, key by key
     his study      (v92) the record of sessions, answers and time on paper (`study`, js/study.js): what either side holds,
                    each once. The sittings that v90 and v91 kept in a term day's record (`sit`) are moved into it first,
                    on either side, so a device still on them loses nothing
     hard list      the union, this side's order first
     the time-lapse days this side lacks are put in, in date order; the daily counts the same, by date
     what was seen  for each device, the latest of its copies either side holds (`seen`, js/sync.js)
     My words       a word or topic this side lacks is added (ids name the device since v67, so two devices' new words
                    never collide); a word both have keeps this side's
     the older books' spread  its due days belong together: where both copies have had it, the one that began earlier gives
                    them, where one has, that one, for every card whose last review is the same on both sides (v88)
     devices        the union of both copies' rows (js/devices.js), keyed by device id: the row written later wins
     slips          (v96) the same for the characters he writes wrong (js/slips.js), keyed by character
     mis            (v117) the same for his mistakes in sentences (js/mistakes.js), keyed by the mistake
     own            (v118) the same for his own sentences (js/own.js)
     settings, the term schedule  (v102) each setting and each lesson's dates by itself: the one changed later wins (`setAt`,
                    js/core.js); where neither copy knows when, this side's stays
     taken out      (v102) a word or a topic of My words deleted on either side is out of both (`my.gone`)
     everything else (the exam, the up-next list) stays this side's.
   What it cannot know: a thing deleted on the other side and not named (a lesson's grammar cards removed) comes back. Merging is therefore used only where both sides hold work the other lacks (js/sync.js). */
const MG_DAYS=['intro','gintro'];   /* (cintro was removed from the deck in v70: never brought back) */
const MG_TALLIES=['cf','gram','listen','us','read'];
function mgClone(x){return x===undefined?undefined:JSON.parse(JSON.stringify(x));}
function mgStudied(c){return !!c&&c.st!==undefined;}
/* An answer taken back is named, not dated over: `un` in a deck holds, card by card, the time of each answer that no longer
   counts and when it was taken back, {id: {last: when}}. A merge leaves out a card that holds such an answer, whichever
   copy it is in, so it goes from every device that had it, and any other answer, given earlier or later, stands. */
const MG_UN=60*864e5;                /* a name is kept for sixty days: a device away longer than that brings its answer back */
function mgVoid(un,id,c){return !!(c&&c.last&&((un||{})[id]||{})[c.last]);}
/* card `id` of `cards` (the deck's, or My words') as it was before the answer it holds now; `was` undefined: it had none */
function mgBack(deck,cards,id,was){
  const t=(cards[id]||{}).last, now=Date.now(); if(was)cards[id]=was; else delete cards[id]; if(!t||t===(was||{}).last)return;
  const un=deck.un=deck.un||{}; for(const i in un){for(const k in un[i])if(un[i][k]<now-MG_UN)delete un[i][k];if(!Object.keys(un[i]).length)delete un[i];}
  un[id]=Object.assign({},un[id],{[t]:now});
}
function mgUns(a,b){if(!b)return a;const o=mgClone(a||{});for(const id in b)o[id]=Object.assign({},b[id],o[id]);return o;}
function mgDayTotal(e){return !e?0:typeof e==='number'?e:(e.rev||0)+(e.new||0)+(e.done||0);}
/* the cards of `from` into `into`, the later review winning, an answer taken back on either side (`un`) losing to anything;
   `spare`: cards to put in only where nothing else is left (mgSince). R.back names the cards that lost such an answer on
   either side: a write that it had taken the place of is in the record of his study still (tmReplay, js/term.js) */
function mgCards(into,from,R,tag,un,spare,alt){
  for(const id in (from||{})){
    const oc=from[id], lc=into[id]; if(mgVoid(un,id,oc)||mgVoid(un,id,lc))R.back.push(tag+id); if(mgVoid(un,id,oc))continue;
    if(lc===undefined){into[id]=mgClone(oc);R.cardsAdded.push(tag+id);}
    else if(mgVoid(un,id,lc)||mgStudied(oc)&&(!mgStudied(lc)||(oc.last||0)>(lc.last||0))){mgAlt(alt,tag,un,id,lc);into[id]=mgClone(oc);R.cardsNewer.push(tag+id);}
    else if((oc.last||0)!==(lc.last||0))mgAlt(alt,tag,un,id,oc);   /* the same answer on both sides is no earlier one */
  }
  for(const id in (un||{}))if(mgVoid(un,id,into[id])){R.back.push(tag+id);if((spare||{})[id])into[id]=mgClone(spare[id]);else delete into[id];R.cardsNewer.push(tag+id);}
}
/* Of two copies of a card outside the ladder the later answer stands, and the earlier one is kept for a day (`alt` in the
   deck, by card): if the later is then taken back, the earlier comes back, which he gave and nobody took back. (A word on the
   ladder is put together again from the record of his study: tmReplay, js/term.js.) */
const MG_ALT=864e5;
function mgAlt(alt,tag,un,id,c){
  if(mgStudied(c)&&!c.t&&(c.last||0)>Date.now()-MG_ALT&&!mgVoid(un,id,c)&&(c.last||0)>((alt[tag+id]||{}).last||0))alt[tag+id]=mgClone(c);
}
function mgAlts(deck,R){
  const alt=deck.alt; if(!alt)return; const now=Date.now();
  for(const k in alt){const my=/^my:/.test(k), id=k.replace(/^my:/,''), cards=my?(deck.my||{}).c||{}:deck.cards, a=alt[k], c=cards[id];
    if((a.last||0)<now-MG_ALT||mgVoid(deck.un,id,a))delete alt[k];
    else if((a.last||0)>((c||{}).last||0)&&Object.keys((deck.un||{})[id]||{}).some(t=>+t>a.last)){cards[id]=a;delete alt[k];R.cardsNewer.push(k);}}
  if(!Object.keys(alt).length)delete deck.alt;
}
/* the settings that are the deck's, and the term's own (not its days), each as text by name. `local`: those of a device alone */
function mgSetFlat(d){
  const o={}, S_=d.settings||{}, T=d.term||{}, put=(k,v)=>{if(v!==undefined)o[k]=JSON.stringify(v);};
  for(const k in S_)if(k[0]!=='_'&&!MG_LOCAL.includes(k))put(k,S_[k]);
  for(const k in T)if(!['v','days','nj','lessons'].includes(k))put('t:'+k,T[k]); for(const l in (T.lessons||{}))put('l:'+l,T.lessons[l]);
  return o;
}
const MG_LOCAL=['voiceName','audioSrc','theme','lastBackup','bkName','autoBackup','haptics','_bkWarned','preloadedAt'];   /* LOCAL_SETTINGS and STRICT_LOCAL (js/core.js, which is not there when a tool runs this file) */
function mgSettings(live,old,R){
  const a=live.setAt||{}, b=old.setAt||{};
  for(const k in b){if(!((b[k]||0)>(a[k]||0)))continue;
    const [to,from,key]=k.startsWith('t:')?[live.term,old.term,k.slice(2)]:k.startsWith('l:')?[(live.term||{}).lessons,(old.term||{}).lessons,k.slice(2)]:[live.settings=live.settings||{},old.settings,k]; if(!to||!from||MG_LOCAL.includes(key))continue;
    if(JSON.stringify(to[key])!==JSON.stringify(from[key])){if(from[key]===undefined)delete to[key];else to[key]=mgClone(from[key]);R.settings.push(k);}
    (live.setAt=live.setAt||{})[k]=b[k];}
}
/* My words taken out: {id: when}, below zero when it was put back, by Undo or by learning it again; the later of the two
   sides says which. A class word and the topics "From class" and "Core 1000" have the same id every time, so a word put in
   later than it was taken out, on either side (`theirs`: the other side's words), stands, and so does its topic. */
const MG_GONE=400*864e5;
function mgGone(my,other,theirs){
  const g=my.gone=Object.assign({},my.gone); for(const id in (other||{}))if(Math.abs(other[id])>Math.abs(g[id]||0))g[id]=other[id];
  const at=id=>Math.max(((my.w||{})[id]||{}).at||0,((theirs||{})[id]||{}).at||0);
  for(const id in g){if(Math.abs(g[id])<Date.now()-MG_GONE){delete g[id];continue;} if(g[id]<0||!(my.w||{})[id]&&!Object.keys(my.c||{}).some(k=>k.split(':')[0]===id))continue;
    if(at(id)>g[id]){g[id]=-at(id);continue;} delete my.w[id]; for(const k in (my.c||{}))if(k.split(':')[0]===id)delete my.c[k];}
  if(Array.isArray(my.tp))my.tp=my.tp.filter(t=>{if(!(g[t.id]>0))return true;const n=Math.max(0,...Object.keys(my.w||{}).filter(id=>(my.w[id].g||[]).includes(t.id)).map(at));if(n>g[t.id]){g[t.id]=-n;return true;}return false;});
  if(!Object.keys(g).length)delete my.gone;
}
/* how much a tally holds: a count, {n, ok}, or [right, missed, …] */
function mgSize(x){return !x?0:typeof x==='number'?x:Array.isArray(x)?(+x[0]||0)+(+x[1]||0):+x.n||0;}
/* one day counted on two copies: `a` and `b` are the totals (arrays of the same length), `ab` and `bb` the shares by device.
   A device's share is taken from the copy that heard from it last (`seen`), and the device doing the merge from its own:
   an undo stays undone. What no share explains was counted before v87, or by a device still on it: the larger of the two,
   whole. Answers [totals, shares]. */
function mgShares(a,ab,b,bb,dev,aseen,bseen){
  ab=ab||{}; bb=bb||{}; aseen=aseen||{}; bseen=bseen||{};
  const by={}, sum=l=>l.reduce((t,x)=>t+(+x||0),0), rest=(l,m)=>l.map((n,i)=>Math.max(0,(+n||0)-sum(Object.values(m).map(x=>x[i]))));
  for(const d of new Set([...Object.keys(ab),...Object.keys(bb)])){
    const x=ab[d], y=bb[d], later=(aseen[d]||0)-(bseen[d]||0);
    by[d]=mgClone(!y?x:!x?y:d===dev||later>0||(!later&&sum(x)>=sum(y))?x:y);
  }
  const ra=rest(a,ab), rb=rest(b,bb), base=sum(rb)>sum(ra)?rb:ra;
  return [base.map((n,i)=>n+sum(Object.values(by).map(x=>x[i]))),by];
}
/* `live` is this side (kept, its own fields first), `other` the copy merged into it; neither is changed. `dev` is the id of
   the device doing it, whose own share of a day is taken from its own copy (an undo here stays undone). */
function mgDecks(liveIn,other,dev){
  const live=mgClone(liveIn), old=other||{}, R={cardsAdded:[],cardsNewer:[],back:[],cardsKept:0,days:{},marks:[],tallies:{},hard:[],hist:[],myWords:[],termDays:[],study:[],rows:0,spread:0,settings:[]};
  delete live._app; delete live._savedAt;
  const un=mgUns(live.un,old.un); if(un)live.un=un;
  R.cardsKept=mgKept(live.cards,old.cards,un)+mgKept(live.my&&live.my.c,old.my&&old.my.c,un);
  live.cards=live.cards||{}; live.alt=mgClone(live.alt||{}); for(const k in (old.alt||{}))if((old.alt[k].last||0)>((live.alt[k]||{}).last||0))live.alt[k]=mgClone(old.alt[k]); mgCards(live.cards,old.cards,R,'',un,old.spare,live.alt);
  if(old.log){
    live.log=live.log||{};
    for(const day in old.log){const e=old.log[day]||{}, had=live.log[day];
      if(had===undefined){live.log[day]=mgClone(e);(R.days[day]=R.days[day]||[]).push('log added');continue;}
      const [n,by]=mgShares([had.rev,had.new],had.by,[e.rev,e.new],e.by,dev,liveIn.seen,old.seen), was=mgDayTotal(had);
      had.rev=n[0]; had.new=n[1]; if(Object.keys(by).length)had.by=by;
      if(mgDayTotal(had)!==was)(R.days[day]=R.days[day]||[]).push('log '+was+' → '+mgDayTotal(had));}
  }
  if(old.seen){live.seen=live.seen||{};for(const d in old.seen)live.seen[d]=Math.max(live.seen[d]||0,old.seen[d]||0);}
  for(const f of MG_DAYS){
    const o=old[f]; if(!o)continue; live[f]=live[f]||{};
    for(const day in o){const e=o[day], had=live[f][day];
      if(had===undefined||mgDayTotal(e)>mgDayTotal(had)){live[f][day]=mgClone(e);(R.days[day]=R.days[day]||[]).push(f+(had===undefined?' added':' '+mgDayTotal(had)+' → '+mgDayTotal(e)));}}
  }
  mgSitsOut(live); const theirs=mgSitsOut(old.term||old.study?{term:mgClone(old.term),study:mgClone(old.study)}:{});
  if(theirs.study){const m=mgStudy(live.study,theirs.study);if(m!==live.study){R.study=mgStudyNew(live.study,m);live.study=m;}}
  if(theirs.term&&theirs.term.days&&live.term){
    live.term.days=live.term.days||{};
    for(const day in theirs.term.days){const e=theirs.term.days[day], had=live.term.days[day];
      if(had===undefined||(e.un||0)>(had.un||0)||((e.un||0)===(had.un||0)&&(e.done||0)>(had.done||0))){live.term.days[day]=e;R.termDays.push(day);}
      /* un: something was taken back from it (js/marks.js, js/sitting.js). That line stands, and `o` keeps what the other said the day held, for the words the other wrote (tmDayRefresh, js/term.js) */
      if(had&&(e.un||had.un)){const top=(i,k)=>Math.max(had[k]||0,e[k]||0,(had.o||[])[i]||0,(e.o||[])[i]||0);live.term.days[day]=Object.assign({},live.term.days[day],{o:[top(0,'due'),top(1,'rolled')]});}}
  }
  if(old.mtest&&old.mtest.res){
    live.mtest=live.mtest||{}; live.mtest.res=live.mtest.res||{};
    for(const id in old.mtest.res)if(live.mtest.res[id]===undefined){live.mtest.res[id]=mgClone(old.mtest.res[id]);R.marks.push(id);}
  }
  for(const f of MG_TALLIES){
    if(!old[f])continue; live[f]=live[f]||{};
    for(const k in old[f])if(live[f][k]===undefined||mgSize(old[f][k])>mgSize(live[f][k])){live[f][k]=mgClone(old[f][k]);R.tallies[f]=(R.tallies[f]||0)+1;}
  }
  if(old.sn&&old.sn.log){live.sn=live.sn||{};live.sn.log=live.sn.log||{};for(const d in old.sn.log)if(mgSize(old.sn.log[d])>mgSize(live.sn.log[d]))live.sn.log[d]=mgClone(old.sn.log[d]);}
  if(old.ls){live.ls=live.ls||{};const L=live.ls;L.done=L.done||{};for(const id in (old.ls.done||{}))if(L.done[id]===undefined)L.done[id]=mgClone(old.ls.done[id]);
    const runs=(L.toc||[]).slice(), key=x=>JSON.stringify(x), have=new Set(runs.map(key));for(const x of (old.ls.toc||[]))if(!have.has(key(x)))runs.push(mgClone(x));
    L.toc=runs.sort((a,b)=>String(a.d)<String(b.d)?-1:String(a.d)>String(b.d)?1:0).slice(-30);}
  for(const f of ['tone','vp'])if(old[f]&&(!live[f]||((old[f].v||0)===(live[f].v||0)&&mgSize(old[f])>mgSize(live[f]))||(old[f].v||0)>(live[f].v||0)))live[f]=mgClone(old[f]);
  if(Array.isArray(old.hard)){live.hard=live.hard||[];for(const id of old.hard)if(!live.hard.includes(id)){live.hard.push(id);R.hard.push(id);}}
  if(old.hist&&Array.isArray(old.hist.d)&&Array.isArray(old.hist.s)){
    live.hist=live.hist&&Array.isArray(live.hist.d)?live.hist:{d:[],s:[]};
    const rows=live.hist.d.map((d,i)=>[d,live.hist.s[i]]);
    old.hist.d.forEach((d,i)=>{if(!live.hist.d.includes(d)){rows.push([d,old.hist.s[i]]);R.hist.push(d);}});
    rows.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
    live.hist.d=rows.map(r=>r[0]); live.hist.s=rows.map(r=>r[1]);
    if(old.hist.c){live.hist.c=live.hist.c||{};for(const d in old.hist.c)if(!live.hist.c[d])live.hist.c[d]=mgClone(old.hist.c[d]);}
  }
  /* the older books' spread (js/term.js): its mark is the day it began. Two devices that spread the same deck on different
     days, apart, gave some cards different days; the earlier spread's stand, on both, so that they agree again. The days of
     the other copy are taken for every read or grammar card whose last review is the same on both sides, and the mark. */
  const sp=(old.settings||{})._oldSpread;
  const mine=(live.settings||{})._oldSpread;
  if(sp&&(!mine||String(sp)<String(mine))){
    for(const id in live.cards){const a=live.cards[id], b=(old.cards||{})[id];
      if(/:rec$|^g:/.test(id)&&mgStudied(a)&&mgStudied(b)&&(a.last||0)===(b.last||0)&&a.due!==b.due){a.due=b.due;R.spread++;}}
    live.settings=live.settings||{}; live.settings._oldSpread=sp;
  }
  if(old.my){
    live.my=live.my||{};
    if(old.my.w){live.my.w=live.my.w||{};for(const id in old.my.w)if(live.my.w[id]===undefined){live.my.w[id]=mgClone(old.my.w[id]);R.myWords.push(id);}}
    if(Array.isArray(old.my.tp)){if(!Array.isArray(live.my.tp))live.my.tp=[];for(const t of old.my.tp)if(!live.my.tp.some(x=>x.id===t.id))live.my.tp.push(mgClone(t));}
    for(const f of ['n','tn'])if((old.my[f]||0)>(live.my[f]||0))live.my[f]=old.my[f];
    if(old.my.intro){live.my.intro=live.my.intro||{};for(const d in old.my.intro)if((old.my.intro[d]||0)>(live.my.intro[d]||0))live.my.intro[d]=old.my.intro[d];}
    if(old.my.log){live.my.log=live.my.log||{};for(const d in old.my.log){
      const [n,by]=mgShares([live.my.log[d]],(live.my.by||{})[d],[old.my.log[d]],(old.my.by||{})[d],dev,liveIn.seen,old.seen);
      live.my.log[d]=n[0]; if(Object.keys(by).length){live.my.by=live.my.by||{};live.my.by[d]=by;}}}
    if(old.my.c){live.my.c=live.my.c||{};mgCards(live.my.c,old.my.c,R,'my:',un,old.my.spare,live.alt);}
    if(live.my.gone||old.my.gone)mgGone(live.my,old.my.gone,old.my.w); R.myWords=R.myWords.filter(id=>live.my.w[id]);
  }
  mgAlts(live,R); mgSettings(live,old,R);
  if(live.devs||old.devs)live.devs=mgDevs(live.devs,old.devs);
  if(live.slip||old.slip)live.slip=mgDevs(live.slip,old.slip);   /* a row a character, the later one wins */
  R.rows=mgRows(live,old);   /* a row a mistake, a row a sentence of his own */
  return {deck:live,report:R};
}
/* how many studied cards this side holds that the other lacks, or has studied later: what this side brings */
function mgKept(mine,other,un){
  let n=0; mine=mine||{}; other=other||{};
  for(const id in mine){const x=mine[id], y=other[id]; if(mgStudied(x)&&!mgVoid(un,id,x)&&(!mgStudied(y)||mgVoid(un,id,y)||(x.last||0)>(y.last||0)))n++;}
  return n;
}
/* two copies' device rows made one (js/devices.js): every device either holds, the row written later winning; a tie
   keeps the first's */
function mgDevs(a,b){
  const out={};
  for(const src of [a,b]){if(!src||typeof src!=='object')continue;
    for(const id in src){const r=src[id]; if(!r||typeof r!=='object')continue; if(!out[id]||(r.at||0)>(out[id].at||0))out[id]=mgClone(r);}}
  return out;
}
/* His mistakes (js/mistakes.js) and his own sentences (js/own.js): what he typed is nowhere else. Every row of `other` that the deck
   lacks, or holds an older form of, goes into it, but one that was taken off so long ago that it may have been cleared away there. How
   many went in? */
const MG_TYPED=['mis','own'], MG_MIS=60;
function mgRows(deck,other){
  let n=0; for(const k of MG_TYPED)for(const id in (other[k]||{})){
    const r=other[k][id], y=(deck[k]||{})[id]; if(!r||typeof r!=='object'||y&&(y.at||0)>=(r.at||0)||k==='mis'&&r.x&&tmNum(tmToday())-tmNum(r.x)>MG_MIS)continue;
    (deck[k]=deck[k]||{})[id]=mgClone(r);n++;}
  return n;
}
/* ---- the record of his study ---- */
/* The sittings v90 and v91 kept in the term's day records become sessions of the study record, on the deck given. What
   is left behind is the rest of the day's record. Answers the deck. */
function mgSitsOut(deck){
  const D=((deck||{}).term||{}).days; if(!D)return deck;
  for(const day in D){const l=(D[day]||{}).sit; if(l===undefined)continue; delete D[day].sit; if(!Array.isArray(l)||!l.length)continue;
    const s=l.filter(x=>x&&x.s).map(x=>({s:x.s,e:x.e||x.s,dv:x.dv||'',ch:'',t:Object.assign({},x.tn?{m:x.tn}:{},x.tw?{w:x.tw}:{}),nc:0,nw:x.n||0,w:x.w||0,a:(x.w||0)+(x.n||0)}));
    deck.study=mgStudy(deck.study,{v:1,days:{[day]:{s}}});}
  return deck;
}
/* what makes an answer, a session and an entry on paper itself, whichever copy it is read from */
function mgTokKey(x){const i=x.indexOf('.');return x.slice(0,5)+x.slice(6,i<0?undefined:i);}   /* its second, its kind and its word (sdTok, js/study.js) */
function mgSessKey(x){return (x&&x.dv||'')+'@'+(x&&x.s||0);}
function mgPaperKey(x){return (x&&x.dv||'')+'@'+(x&&x.at||0);}
function mgMarkKey(x){return mgPaperKey(x)+' '+(x&&x.l)+(x&&x.k)+(x&&x.rd?' ready':'');}   /* a result, or how many were ready (js/marks.js) */
/* Two copies of the record made one: `a` itself when `b` brings nothing it lacks, so that merging a copy in again changes
   nothing. A session both have keeps the copy that ran later; an answer both have, the one taken back, else the longer;
   an entry on paper, a result of a 聽寫, or a start over, taken out on either side stays out. */
function mgStudy(a,b){
  if(!b||!b.days||!Object.keys(b.days).length)return a; if(!a||!a.days)return mgClone(b);
  let out=null; const day=d=>{out=out||{v:a.v||1,days:Object.assign({},a.days)};if(out.days[d]===a.days[d])out.days[d]=Object.assign({},a.days[d]);return out.days[d];};
  const rows=(x,y,key,wins)=>{
    if(!Array.isArray(y)||!y.length)return x; const L=Array.isArray(x)?x.slice():[], at={}; let ch=0; L.forEach((r,i)=>{at[key(r)]=i;});
    y.forEach(r=>{const i=at[key(r)];if(i===undefined){at[key(r)]=L.length;L.push(mgClone(r));ch=1;}else if(wins(r,L[i])){L[i]=mgClone(r);ch=1;}});
    return ch?L.sort((p,q)=>(p.s||p.at||0)-(q.s||q.at||0)||(key(p)<key(q)?-1:key(p)>key(q)?1:0)):x;};
  const secs=x=>parseInt(x.split('.')[1]||'0',36)||0;
  for(const d in b.days){
    const x=a.days[d]||{}, y=b.days[d]||{};
    const s=rows(x.s,y.s,mgSessKey,(r,o)=>((r.x||0)-(o.x||0)||(r.e||0)-(o.e||0)||(r.a||0)-(o.a||0))>0);   /* only its own device changes a session: the copy put right more often is the later one, then the one that ends later */
    const p=rows(x.p,y.p,mgPaperKey,(r,o)=>!!r.x&&!o.x);
    const q=rows(x.q,y.q,mgMarkKey,(r,o)=>!!r.x&&!o.x);
    const v=rows(x.o,y.o,mgPaperKey,(r,o)=>!!r.x&&(!o.x||r.x<o.x));   /* words started over: taken back on either side, and on both, the earlier time */
    if(s!==x.s)day(d).s=s; if(p!==x.p)day(d).p=p; if(q!==x.q)day(d).q=q; if(v!==x.o)day(d).o=v;
    for(const dv in (y.a||{})){
      const mine=(x.a||{})[dv]||'', his=y.a[dv]||''; if(!his||his===mine)continue;
      const m=new Map(mine.split(',').filter(Boolean).map(t=>[mgTokKey(t),t])); let ch=0;
      his.split(',').forEach(t=>{if(!t)return;const k=mgTokKey(t),o=m.get(k);if(o===undefined||(o!==t&&o[5]!=='x'&&(t[5]==='x'||(secs(o)>0&&(!secs(t)||secs(t)>secs(o)))))){m.set(k,t);ch=1;}});
      if(ch){const r=day(d);r.a=Object.assign({},r.a,{[dv]:[...m.values()].sort((p,q)=>p<q?-1:p>q?1:0).join(',')});}
    }
  }
  return out||a;
}
/* the days of the record that a merge changed */
function mgStudyNew(a,m){return Object.keys(m.days).filter(d=>!a||!a.days||a.days[d]!==m.days[d]);}
/* what the other copy brought, in a few words, or '' when it brought nothing this side lacked */
function mgSays(R){
  const n=R.cardsAdded.length+R.cardsNewer.length, d=Object.keys(R.days).length+R.termDays.length+R.study.length;
  const bits=[]; if(n)bits.push(n+' card'+(n===1?'':'s')); if(R.myWords.length)bits.push(R.myWords.length+' of My words'); if(d&&!n)bits.push('its day records'); if(R.settings.length&&!bits.length)bits.push('its settings');
  return bits.join(' · ');
}
/* was `other` made without work that is in `mine`? Each copy names, for every device, the latest of its copies that went
   into it (`seen`). One that names an older copy of any device than this one holds, or none, was made without that work,
   however late it was saved: a phone that was out of reach. It must be so for every device, not this one alone: the work
   of a third device would be dropped here and then vouched for. A deck from before v87 names nothing: a copy without
   `seen` was never near one that has it. */
function mgLacks(mine,other){const a=mine.seen||{}, b=other.seen||{};return Object.keys(a).some(d=>(a[d]||0)>(b[d]||0));}
/* when what a card holds was put in on this clock: `mk` where that is not its last answer's time, on a mark for a day gone
   by (tmMarked, js/term.js) */
function mgDone(c){return Math.max(c.last||0,c.mk||0);}
const mgUnAt=x=>Math.max(0,...Object.values(x||{}));                 /* and when an answer of a card was last taken back */
/* the part of `mine` that `late(time, name)` says was done here since some moment, as a copy to merge into a deck put back
   on purpose (Import, a snapshot, Erase, Undo of a sync): the cards reviewed since, the words of My words added since or
   with such a card, this device's own share of the days' counts from `day` on, its own study recorded after that moment,
   and the answers it took back since (with the card as it was before, for a deck that holds only the answer: `spare`). The
   rest is the replacer's to say. */
function mgSince(mine,late,day,dev){
  const cards=c=>{const o={};for(const id in (c||{}))if(mgStudied(c[id])&&late(mgDone(c[id]),id))o[id]=c[id];return o;}, my=mine.my||{}, un={};
  const out={seen:mine.seen||{},cards:cards(mine.cards),log:{},my:{w:{},c:cards(my.c),log:{},by:{},n:my.n,tn:my.tn}};
  const held=new Set(Object.keys(out.my.c).map(id=>id.slice(0,id.lastIndexOf(':'))));
  for(const d in (mine.log||{})){const s=(mine.log[d].by||{})[dev];if(d>=day&&s)out.log[d]={rev:s[0]||0,new:s[1]||0,by:{[dev]:s}};}
  for(const id in (my.w||{}))if(late(my.w[id].at||0,'w:'+id)||held.has(id))out.my.w[id]=my.w[id];
  for(const d in (my.by||{})){const s=my.by[d][dev];if(d>=day&&s){out.my.log[d]=s[0]||0;out.my.by[d]={[dev]:s};}}
  for(const id in (my.gone||{}))if(late(Math.abs(my.gone[id]),'gone:'+id))(out.my.gone=out.my.gone||{})[id]=my.gone[id];
  for(const k of ['slip',...MG_TYPED]){const o={}, m=mine[k]||{};for(const c in m)if(late(m[c].at||0,''))o[c]=m[c];if(Object.keys(o).length)out[k]=o;}
  /* an answer's line holds its second, its card the millisecond: of the second in which `late` begins, the card says */
  const at_=Object.values(out.cards).concat(Object.values(out.my.c)).map(mgDone), after=at=>late(at,'')||late(at+999,'')&&at_.some(t=>t>=at&&t<at+1100);
  const st=((mine.study||{}).days)||{}, own={};
  for(const d in st){
    const s=(st[d].s||[]).filter(x=>x.dv===dev&&late(x.e||0,'')), p=(st[d].p||[]).filter(x=>x.dv===dev&&late(x.at||0,'')), q=(st[d].q||[]).filter(x=>x.dv===dev&&late(x.at||0,'')), v=(st[d].o||[]).filter(x=>late(x.x||0,'')||x.dv===dev&&late(x.at||0,''));   /* a start over taken back here, whoever made it */
    const a=String((st[d].a||{})[dev]||'').split(',').filter(t=>t&&(t[4]==='e'&&q.length||after(tmMs(d)+parseInt(t.slice(0,4),36)*1000))).join(',');   /* the marks of a result go with it: their time is that day's noon */
    if(s.length||p.length||q.length||v.length||a)own[d]=Object.assign({},s.length?{s}:{},a?{a:{[dev]:a}}:{},p.length?{p}:{},q.length?{q}:{},v.length?{o:v}:{});
  }
  out.study={v:1,days:own};
  for(const id in (mine.un||{}))if(late(mgUnAt(mine.un[id]),'un:'+id))un[id]=mine.un[id];
  if(Object.keys(un).length){const spare=c=>{const o={};for(const id in un)if((c||{})[id])o[id]=c[id];return o;};out.un=un;out.spare=spare(mine.cards);out.my.spare=spare(my.c);}
  return out;
}
/* the same work in both: every card, word and day count (settings are not work) */
function mgSame(a,b){
  const same=(x,y,f)=>{x=x||{};y=y||{};const k=Object.keys(x);return k.length===Object.keys(y).length&&k.every(i=>i in y&&f(x[i],y[i]));};
  const card=(x,y)=>x.last===y.last&&x.st===y.st&&x.reps===y.reps&&x.due===y.due, m=a.my||{}, n=b.my||{};
  return same(a.cards,b.cards,card)&&same(m.c,n.c,card)&&same(m.w,n.w,()=>true)&&same(m.gone,n.gone,(x,y)=>x===y)&&same(a.un,b.un,(x,y)=>same(x,y,()=>true))&&same(m.log,n.log,(x,y)=>x===y)&&same(a.log,b.log,(x,y)=>mgDayTotal(x)===mgDayTotal(y));
}
/* what in a deck is dated later than `now`, this device's clock: {name: time}. Another device's clock may run ahead of
   this one, and its work must not be taken for work done here afterwards. */
function mgAhead(deck,now){
  const o={}, my=deck.my||{};
  for(const c of [deck.cards,my.c])for(const id in (c||{}))if(mgDone(c[id])>now)o[id]=mgDone(c[id]);
  for(const id in (my.w||{}))if((my.w[id].at||0)>now)o['w:'+id]=my.w[id].at;
  for(const id in (my.gone||{}))if(Math.abs(my.gone[id])>now)o['gone:'+id]=Math.abs(my.gone[id]);
  for(const id in (deck.un||{}))if(mgUnAt(deck.un[id])>now)o['un:'+id]=mgUnAt(deck.un[id]);
  return o;
}
/* is `other` older than `mine`: does `mine` hold a later review of a card both have? (A card only `mine` has proves
   nothing: the other side may have taken it out on purpose.) Or an answer that this side has taken back, and it does not
   know of that? That is a roll-back: a device pushed an old copy. */
function mgRolledBack(mine,other){
  const pairs=[[mine.cards||{},other.cards||{}],[(mine.my&&mine.my.c)||{},(other.my&&other.my.c)||{}]];
  for(const [a,b] of pairs){
    for(const id in a){const x=a[id],y=b[id];if(mgStudied(x)&&mgStudied(y)&&(x.last||0)>(y.last||0)&&!mgVoid(other.un,id,x))return true;}
    for(const id in (mine.un||{}))if(mgVoid(mine.un,id,b[id])&&!mgVoid(other.un,id,b[id]))return true;
  }
  return false;
}

if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
