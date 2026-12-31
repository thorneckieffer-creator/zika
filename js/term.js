/* The term: the class schedule (a 聽寫 date for each of a lesson's two word sets, a workbook date, a lesson test), the
   writing ladder that takes FSRS's place for the term's words, and the day's set that the two give. docs/term-system.md
   is the description in words.

   The first half of this file touches neither the page nor the deck: every function is given what it works on, so
   tools/term_sim.mjs and the release check run the app's own rules on a copy of a deck. The second half (from "THE
   DECK'S TERM") is the same rules applied to S.

   A term word is any word of a lesson in the schedule. Its write card (w123:prod) is the only card the term system
   schedules, and carries the ladder in `t`:
     r  the rung, 1–7 (0 = learned today, not yet written from memory)
     d  the day it is due, 'YYYY-MM-DD'          l  the day it was last written ('' = never)
     g  the last grade: 3 wrote it, 2 shaky, 1 missed (0 = none yet)
     n  on how many different days it has been written      f  the day it was first met ('' = before the ladder)
     a  the day it was missed and still has to be written right once more
     s  the day of its first write inside the review sweep running then (v76; see "the review sweep")
     y  the day it was last written right (v92; on a card from before, the last write tells when that was right)
   The card keeps the fields every other screen reads (st, S, due, last, reps, lapses, days), so the Library, the Brain
   and a device still on an older release go on working. A started write card with no `t` (marked ✓ or ★ by hand, or
   graded by a release before v69) is read as the rung its history amounts to (tmDerive). */

const TM_LADDER=[1,1,1,3,7,14,28];   /* days to wait after a write, by rung; the last one repeats until the term ends */
const TM_TOP=TM_LADDER.length;
const TM_TURN=4;                     /* the day turns at 04:00 local */
const TM_LEAD=3, TM_CAP=100, TM_BACK=8;         /* a set opens this many days before its 聽寫; the most writes the plan puts in a day; a missed word is asked again after this many others */
const TM_URGE='0';                    /* the group of the words he could not read (tmUrge) */
const TM_BATCH=5, TM_HARD=3;         /* new words shown before they are asked for from memory; hard ones, fewer (js/study.js: sdHard) */

/* ---------- days ---------- */
/* A day is 'YYYY-MM-DD': the local date four hours ago, so that an evening that runs past midnight is still that day. */
function tmDay(ms){const d=new Date((ms==null?Date.now():ms)-TM_TURN*3600000);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function tmNum(day){const p=String(day).split('-');return Math.round(Date.UTC(+p[0],+p[1]-1,+p[2])/86400000);}     /* a day as a count of days, for arithmetic */
function tmStr(n){const d=new Date(n*86400000);return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0');}
function tmAdd(day,n){return tmStr(tmNum(day)+n);}
function tmMs(day){const p=String(day).split('-');return new Date(+p[0],+p[1]-1,+p[2],TM_TURN).getTime();}        /* the moment the day begins */
function tmIsDay(s){return /^\d{4}-\d{2}-\d{2}$/.test(s||'');}

/* ---------- the schedule ---------- */
/* Thorne's term, as his teacher's 進度表 gives it: Book 3, twelve lessons, 1 December 2026 to 26 February 2027. Each row is
   聽寫 1, 聽寫 2, workbook due, lesson test. Every date can be changed in Settings → Term schedule. The 進度表 lists no
   final exam. `first` is the lesson number Book 3 starts at. */
const TM_WINTER=[
  ['2026-12-03','2026-12-04','2026-12-07','2026-12-08'],['2026-12-09','2026-12-10','2026-12-11','2026-12-14'],
  ['2026-12-15','2026-12-16','2026-12-17','2026-12-18'],['2026-12-21','2026-12-22','2026-12-23','2026-12-24'],
  ['2026-12-29','2026-12-30','2026-12-31','2027-01-04'],['2027-01-05','2027-01-06','2027-01-07','2027-01-08'],
  ['2027-01-12','2027-01-13','2027-01-14','2027-01-15'],['2027-01-18','2027-01-19','2027-01-20','2027-01-21'],
  ['2027-01-22','2027-01-25','2027-01-26','2027-01-27'],['2027-01-28','2027-01-29','2027-02-01','2027-02-02'],
  ['2027-02-15','2027-02-16','2027-02-17','2027-02-18'],['2027-02-22','2027-02-23','2027-02-24','2027-02-25']];
function tmWinter(first){
  const lessons={};TM_WINTER.forEach((r,i)=>{lessons[first+i]={d1:r[0],d2:r[1],wb:r[2],test:r[3]};});
  return {v:1,name:'Winter term · Book 3',start:'2026-12-01',end:'2027-02-26',final:'',lead:TM_LEAD,
    off:[['2026-12-25','2026-12-25',''],['2027-01-01','2027-01-01',''],['2027-02-04','2027-02-10','春假']],lessons,days:{},sweeps:tmWinterSweeps(first)};
}
/* 春假 and the days around it (3 to 12 February), before Lesson 11's sets open: every word of Lessons 1–10 written once
   more (the review sweep, below) */
function tmWinterSweeps(first){return [{from:'2027-02-03',to:'2027-02-12',lo:first,hi:first+9}];}
/* the sweep put into Thorne's term when it has none yet, and ended on the 12th where it is still the one v76 put there,
   which ran to the 14th, on top of the days Lesson 11's words come in (js/boot.js); answers whether it changed anything.
   A sweep with `own` is one whose days he set himself (tmSetSweep) and stays as he left it. */
function tmSeedSweeps(){
  const T=tmGet(), b=BOOKS.find(x=>x.n===3);
  if(!b||(T.lessons[b.first]||{}).d1!==TM_WINTER[0][0])return false;
  const now=tmWinterSweeps(b.first), s=(T.sweeps||[])[0];
  if(T.sweeps!==undefined&&!(s&&T.sweeps.length===1&&!s.own&&s.from===now[0].from&&s.to==='2027-02-14'&&s.lo===now[0].lo&&s.hi===now[0].hi))return false;
  T.sweeps=now; return true;
}
/* a term with no dates, for a learner whose class is not Thorne's: the lessons from `from` to `to`, each set opened by hand */
function tmBlank(from,to){const lessons={};for(let l=from;l<=to;l++)lessons[l]={};return {v:1,name:'',start:'',end:'',final:'',lead:TM_LEAD,off:[],lessons,days:{}};}

/* The schedule joined to the course: for each lesson its two sets with their words, in the book's order.
   env = {words(l) → the lesson's words, dlg(id) → 1 or 2 as the book files the word (0 = it does not say), skip(w),
   hard(w) → a word with a hard new character (left out: none is)}.
   A lesson's split is the book's unless the learner moved it (`split`: the first so many words are 生詞一). */
function tmModel(T,env){
  const M={lessons:[],of:{},hv:{}};
  Object.keys(T.lessons||{}).map(Number).sort((a,b)=>a-b).forEach(l=>{
    const L=T.lessons[l]||{}, all=env.words(l)||[], mapped=all.some(w=>env.dlg(w.id));
    const cut=L.split!=null?L.split:mapped?null:Math.ceil(all.length/2);
    const sets=[{k:1,l,ids:[],D:tmIsDay(L.d1)?L.d1:'',o:L.o1||''},{k:2,l,ids:[],D:tmIsDay(L.d2)?L.d2:'',o:L.o2||''}];
    all.forEach((w,i)=>{if(env.skip(w))return;const k=cut!=null?(i<cut?1:2):(env.dlg(w.id)===2?2:1);M.of[w.id]={l,k,i:sets[k-1].ids.length};if(env.hard&&env.hard(w))M.hv[w.id]=1;sets[k-1].ids.push(w.id);});
    M.lessons.push({l,sets,test:tmIsDay(L.test)?L.test:'',wb:tmIsDay(L.wb)?L.wb:'',n:sets[0].ids.length+sets[1].ids.length,all:all.length,
      cut:cut!=null?cut:all.filter(w=>env.dlg(w.id)!==2).length});
  });
  return M;
}

/* ---------- the ladder ---------- */
/* What a started write card with no ladder state amounts to. Marked by hand and never written: ✓ Know is a claim the
   next write checks in three days (rung 4), ★ in two weeks (rung 6). Graded by FSRS before v69: the rung
   whose wait is nearest the interval it had reached, due no later than that rung would have set. */
function tmDerive(c){
  const last=tmDay(c.last||0);
  if(c.known){const r=(c.mastAt||(c.S||0)>=60)?6:4;return {r,d:tmAdd(last,TM_LADDER[r-1]),l:'',g:0,n:0,f:''};}
  const n=Math.max(1,Math.min(c.days||1,c.reps||1));
  if(c.st!=='rev')return {r:1,d:last,l:last,g:1,n,f:n<=1?last:''};
  const iv=Math.max(1,Math.round(((c.due||0)-(c.last||0))/86400000));
  const r=iv<=1?Math.min(3,n):iv<=4?4:iv<=10?5:iv<=20?6:7, d0=tmAdd(last,TM_LADDER[r-1]), d1=tmDay(c.due||0);
  return {r,d:d1<d0?d1:d0,l:last,g:3,n,f:n<=1?last:''};
}
/* a word's place on the ladder, or null when it has not been started */
function tmSt(c){if(!c)return null;if(c.t)return c.t;if(c.st===undefined||c.o)return null;return tmDerive(c);}   /* `o`: he started it over (tmOver), and it has not been shown again */
function tmOf(cards,wid){return tmSt(cards[wid+':prod']);}
/* he could not read the word (`w` on its reading card, js/refresh.js): its writing comes first, until it has been written */
function tmUrge(cards,wid,t){const c=cards[wid+':rec'], p=cards[wid+':prod'];return !!(c&&c.w&&!(t&&t.l>=c.w)&&!(p&&p.o&&tmDay(p.o.at)>=c.w));}   /* started over since: it comes in its turn */

/* How many writes a day is already expected to hold: the words due that day, and what the schedule will add (a set's
   new words and their next three days, the pass on the eve of a 聽寫 or a test). An estimate, used only to choose
   between neighbouring days. */
function tmLoad(T,M,cards,today){
  const lead=T.lead||TM_LEAD, P=Math.max(1,lead-1), by={};
  const add=(day,n)=>{by[day]=(by[day]||0)+n;};
  M.lessons.forEach(Lm=>{
    Lm.sets.forEach(s=>{
      let un=0; s.ids.forEach(id=>{const t=tmOf(cards,id);if(!t)un++;else add(t.d,1);});
      if(!s.D)return;
      if(s.D<=today){                                       /* its 聽寫 is behind, its test ahead: what is unstarted comes day by day up to the eve */
        if(!un||!(Lm.test&&Lm.test>today))return;
        const days=Math.max(1,tmNum(Lm.test)-1-tmNum(today));
        for(let j=1;j<days;j++)for(let k=0;k<4;k++)add(tmAdd(today,j+k),un/days);
        return;
      }
      const eve=tmAdd(s.D,-1); add(eve,s.ids.length);
      if(!un)return; const O=tmAdd(s.D,-lead);
      for(let j=0;j<P;j++)for(let k=0;k<4;k++){const day=tmAdd(O,j+k);if(day>today&&day<eve)add(day,un/P);}
    });
    if(Lm.test&&Lm.test>today)add(tmAdd(Lm.test,-1),Lm.n);
  });
  return day=>by[day]||0;
}
/* The day a write on a rung of 7 days or more comes back. It is the rung's own day unless that day is already at the
   ceiling; then the lightest day within two either side, never today, and never on or past a 聽寫, a test or the
   final that the rung's own day came before. */
function tmSpread(T,M,cards,wid,nominal,today){
  const cap=TM_CAP, load=tmLoad(T,M,cards,today);
  if(load(nominal)<cap)return nominal;
  const w=M.of[wid], Lm=w&&M.lessons.find(x=>x.l===w.l);
  const stop=[w&&Lm.sets[w.k-1].D,Lm&&Lm.test,T.final].filter(e=>e&&e>nominal).sort()[0]||'';
  let best=nominal, bl=load(nominal);
  [1,-1,2,-2].forEach(k=>{const day=tmAdd(nominal,k);if(day<=today||(stop&&day>=stop))return;const n=load(day);if(n<bl-0.5){bl=n;best=day;}});
  return best;
}

/* One write, graded: 3 wrote it (up a rung), 2 shaky (same rung, back tomorrow), 1 missed (the first rung, back
   tomorrow, and once more at the end of this sitting). The repeat of a miss moves nothing: written right (3) it is
   let go, anything else and it stays. A word met today for the first time (rung 0) lands on rung 1 whatever the grade.
   Answers {repeat, first, miss4}. */
function tmGrade(T,M,cards,wid,g,today,now){
  const cid=wid+':prod', was=tmOf(cards,wid); let c=cards[cid]; const kn=knNext(knOf(c,knStar(wid)),g,today,tmSeen(cards,wid,today,now));   /* how long the word had held, read off the card as it was (js/know.js) */
  if(!c||c.st===undefined)c=cards[cid]=Object.assign(c||{},{st:'rev',S:1,D:5,due:0,last:now,reps:0,lapses:0,days:0});
  const t=c.t||(c.t=Object.assign({},was||{r:0,d:today,l:'',g:0,n:0,f:today}));
  c.reps=(c.reps||0)+1; c.last=now; delete c.rp; if(c.o&&tmDay(c.o.at)<tmAdd(today,-TM_KEEP_O))delete c.o;   /* what the card was before (tmSettle) is kept no longer than it can be wanted */
  if(t.a===today&&t.l===today){if(g===3)delete t.a;return {repeat:true};}
  c.k=kn;
  const first=t.r===0, tomorrow=tmAdd(today,1);        /* new = met today (or left half-met) and now written from memory; a word marked by hand and written for the first time is a write, not a new word */
  if(t.l!==today){t.n=(t.n||0)+1;c.days=t.n;}
  const sw=tmSweepOn(T,today); if(sw&&!(t.s&&t.s>=sw.from))t.s=today;   /* its first write in the sweep */
  const early=t.d>today&&tmUrge(cards,wid,t);
  delete t.a;
  if(t.r===0){t.r=1;t.d=tomorrow;if(g===1)t.a=today;}
  else if(g===3&&early){}                              /* asked before its day because he could not read it: it was in front of him a moment ago, so it keeps its rung and its day */
  else if(g===3){t.r=Math.min(TM_TOP,t.r+1);const d=tmAdd(today,TM_LADDER[t.r-1]);t.d=t.r>=5?tmSpread(T,M,cards,wid,d,today):d;}
  else if(g===2){t.d=tomorrow;}
  else {t.r=1;t.d=tomorrow;t.a=today;}
  if(g===1)c.lapses=(c.lapses||0)+1;
  t.g=g; t.l=today;
  c.st='rev'; c.S=TM_LADDER[t.r-1]; c.due=tmMs(t.d); delete c.known; delete c.mastAt;
  return {first,miss4:g===1&&c.lapses===4};
}
/* The day the characters of a word were last in front of him other than by writing them: read today, on Refresh's card or
   an older book's, shown today in a round of practice (js/again.js; `at`: before that moment), or shown to be learned and
   not yet written. The gap a write proves is counted from there (knNext). */
function tmSeen(cards,wid,today,at){
  const rc=cards[wid+':rec'], t=tmOf(cards,wid); return rc&&rc.k&&rc.k.l===today||sdShown(wid,today,at)?today:t&&t.r===0?t.f:'';
}
/* a new word, looked at and copied out: it waits at rung 0 for its first write from memory, a few cards later (tmNext) */
function tmLearn(cards,wid,today,now){
  const cid=wid+':prod';
  cards[cid]=Object.assign(cards[cid]||{},{st:'rev',S:1,D:5,due:tmMs(today),last:now,reps:0,lapses:0,days:0,t:{r:0,d:today,l:'',g:0,n:0,f:today}});
}
/* a new word written right before it was shown: it skips the three daily writes and comes back in three days */
function tmCold(cards,wid,today,now){
  const cid=wid+':prod', d=tmAdd(today,TM_LADDER[3]), c=cards[cid]||{}, k=knNext(c.o&&!c.t?c.k:knOf(cards[cid]),3,today,tmSeen(cards,wid,today,now));   /* a word the crash course sorted lately may have a record: it was held since then */
  cards[cid]=Object.assign(cards[cid]||{},{k,st:'rev',S:TM_LADDER[3],D:5,due:tmMs(d),last:now,reps:1,lapses:0,days:1,t:{r:4,d,l:today,g:3,n:1,f:today}});
}

/* The teacher's mark (3 right, 1 wrong) on a word written in class on `day`, a day gone by (js/marks.js). Not written in
   the app since, it is that day's write, as if it had been marked then: what has come due meanwhile is due now. Never
   started, it is started that day, as tmWrite does it. Written since: right changes nothing, because what he wrote later
   says more; wrong, and the word was not there when it counted, so its level starts again and its rung is no higher than
   the second. Answers whether it was the fourth miss.
   The card's time is noon of that day (or its last answer's, when that is later) and a thousandth of a second for every
   minute until the mark was put in: a write another device made after the class is the later one when the two meet
   (js/merge.js), and of two marks the second. `mk` is when it was put in. */
function tmMarked(T,M,cards,wid,g,day,today,now){
  const cid=wid+':prod', was=tmOf(cards,wid), at=Math.min(now,Math.max(tmMs(day)+8*3600000,(cards[cid]||{}).last||0)+Math.ceil((now-tmMs(day))/1000)), put=r=>{cards[cid].mk=now;return r;};
  if(!was||(!was.n&&was.r===0)){if(g===3)tmCold(cards,wid,day,at);else tmLearn(cards,wid,day,at);return put(false);}
  if(was.l<=day){
    if(was.l===day&&(g===3?was.a!==day:was.a===day))return false;      /* written in the app that day: as tmWrite has it */
    return put(!!tmGrade(T,M,cards,wid,g,day,at).miss4);
  }
  if(g===3)return false;
  const c=cards[cid], t=c.t||(c.t=Object.assign({},was)), k=Object.assign({},knOf(c,knStar(wid)));
  if(t.g!==1){t.r=Math.min(t.r,2);const d=tmAdd(t.l,TM_LADDER[1]);if(d<t.d)t.d=d;}
  k.b=Math.max(k.b||0,k.p||0);k.p=0;delete k.u;delete k.h;c.k=k;
  c.lapses=(c.lapses||0)+1;c.last=at;c.S=TM_LADDER[Math.max(1,t.r)-1];c.due=tmMs(t.d);delete c.known;delete c.mastAt;
  return put(c.lapses===4);
}
/* The words of a set most likely to go wrong this morning, at most `most`: missed the last time, then shaky, then never
   written; then those written on one day only; then those whose last right write is further back than they have ever held.
   A word written right today is left alone. */
function tmLook(cards,ids,today,most){
  const rank=id=>{
    const c=cards[id+':prod'], t=tmSt(c), s=knNow(knOf(c),today); if(t&&t.l===today&&t.g===3)return 9;
    return !t||!t.n?2:t.g===1||s==='slipped'?0:t.g===2||s==='shaky'?1:t.n<2?3:s==='fresh'?9:4;
  };
  return ids.map((id,i)=>({id,i,r:rank(id)})).filter(x=>x.r<9).sort((a,b)=>a.r-b.r||a.i-b.i).slice(0,most).map(x=>x.id);
}

/* ---------- the review sweep ---------- */
/* A sweep is a window of days in which every term word started so far, of the lessons it covers, is written at least
   once; a word with three misses or more in its history (`lapses`), twice, at least five days apart. A write that was
   due anyway counts. The schedule keeps them in T.sweeps, [{from, to, lo, hi}] with lo and hi the lessons as
   T.lessons numbers them; with a final exam date a second one is made, the fourteen days that end two days before the
   exam, over every lesson. Sweeps do not overlap; the first that holds a day is the one that runs. */
const TM_SW_GAP=5, TM_SW_HARD=3;
function tmSweeps(T){
  const out=(T.sweeps||[]).filter(s=>s&&tmIsDay(s.from)&&tmIsDay(s.to)&&s.from<=s.to).map(s=>({from:s.from,to:s.to,lo:s.lo,hi:s.hi}));
  const ls=Object.keys(T.lessons||{}).map(Number);
  if(tmIsDay(T.final)&&ls.length)out.push({from:tmAdd(T.final,-15),to:tmAdd(T.final,-2),lo:Math.min(...ls),hi:Math.max(...ls),final:1});
  return out;
}
function tmSweepOn(T,today){if(tmIsDay(T.final)&&today>T.final)return null;return tmSweeps(T).find(s=>s.from<=today&&today<=s.to)||null;}   /* nothing runs after the final */
function tmSwIn(sw,l){return !!sw&&l>=sw.lo&&l<=sw.hi;}
function tmSwHard(c){return ((c&&c.lapses)||0)>=TM_SW_HARD;}
/* what a started word still owes the sweep on `today`: 0 nothing, 1 its write, 2 its second write (a hard word, five
   days after the first), 3 a second write that cannot come yet */
function tmSwOwes(sw,t,c,today){
  if(!(t.l&&t.l>=sw.from))return 1;
  if(!tmSwHard(c))return 0;
  const s=t.s&&t.s>=sw.from?t.s:t.l;
  if(t.l>s&&tmNum(t.l)-tmNum(s)>=TM_SW_GAP)return 0;
  return tmNum(today)-tmNum(s)>=TM_SW_GAP?2:3;
}

/* ---------- the older books' wall, spread (v88) ---------- */
/* The older books' cards (FSRS, at most `oldCap` a day, js/core.js) are given new due days once, so that from the
   first day of the spread no day holds more than the daily number: the overdue first, most forgotten first, from that
   day on; then every day that holds too many sends the rest back to the latest day before it with room, and only if
   there is none, on to the first day after it with room. No card lands inside a review sweep or in the fourteen days
   before a final exam (the exam's day too). Only the due moves (to the start of its day, 04:00): stability,
   difficulty and history stay as they are, so the next review grades the card as FSRS would on the day it is seen.
   The first day is the day it runs, and the deck keeps it as the mark: a release that waits a week before it is live
   leaves no pile behind. For a given first day the answer depends on the cards and the deck alone; two devices that
   spread the same deck on different days before they meet keep the earlier one's days (mgDecks, js/merge.js). A day
   already in order is never touched, so running it again changes nothing. docs/term-system.md has the table. */
const TM_WALL_OPEN='2026-12-26';   /* not on a clock from before this was written */
/* the days no older-book card may land on */
function tmWallShut(T){
  const out=tmSweeps(T).map(s=>[s.from,s.to]);
  if(tmIsDay(T.final))out.push([tmAdd(T.final,-14),T.final]);
  return day=>out.some(([a,b])=>a<=day&&day<=b);
}
/* items: [{id, day (when it falls due), r (how likely it is still remembered on the first day: 0 for a card in its
   learning steps)}]; o: {from, cap, shut(day), load(day): cards that are not moved but use the day's number}.
   Answers {id: day} for the cards that move. */
function tmWall(items,o){
  if(!(o.cap>0))return {};   /* a number of 0 serves nothing: there is no day to spread them to */
  const used={}, room=d=>!o.shut(d)&&(used[d]||0)<Math.max(0,o.cap-(o.load?o.load(d):0));
  const byId=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0, over=[], ahead=[], on={};
  items.forEach(x=>{if(x.day<o.from)over.push(x);else if(o.shut(x.day))ahead.push(x);else(on[x.day]=on[x.day]||[]).push(x);});
  /* a day keeps as many of its own as it has room for, the best remembered; the rest are pulled forward */
  Object.keys(on).sort().forEach(d=>{on[d].sort((a,b)=>b.r-a.r||byId(a,b)).forEach(x=>{if(room(d))used[d]=(used[d]||0)+1;else ahead.push(x);});});
  over.sort((a,b)=>a.r-b.r||(a.day<b.day?-1:a.day>b.day?1:0)||byId(a,b));
  ahead.sort((a,b)=>(a.day<b.day?-1:a.day>b.day?1:0)||a.r-b.r||byId(a,b));
  const out={}, put=(x,d)=>{used[d]=(used[d]||0)+1;out[x.id]=d;};
  over.concat(ahead).forEach(x=>{
    const t=x.day<o.from?o.from:x.day;
    for(let d=t;d>=o.from;d=tmAdd(d,-1))if(room(d))return put(x,d);
    for(let d=tmAdd(t,1),i=0;i<4000;d=tmAdd(d,1),i++)if(room(d))return put(x,d);
  });
  return out;
}
/* Which cards the older books' number serves (queueWords and queueGrammar, js/core.js): the read cards of words
   outside the term, names only when they are studied, and the grammar cards of lessons before the term (`old`). The
   older books' write cards are served by nothing since v70 and are left alone; so is every card of the term's lessons,
   and every card of My words (they live in S.my.c, never in the cards given here). A grammar card of the term's
   lessons is not moved but uses the number (`fixed`). o = {word(id), gramLesson(id), isName(w), names, gram}. */
function tmWallKinds(T,o){
  const gl=cid=>o.gramLesson(cid.slice(2))||0, gram=cid=>cid.slice(0,2)==='g:';
  return {
    old:(cid,c)=>{
      if(c.t)return false;
      if(gram(cid))return !!o.gram&&!!gl(cid)&&!T.lessons[gl(cid)];
      if(cid.slice(-4)!==':rec')return false;
      const w=o.word(cid.split(':')[0]); return !!w&&!!w.l&&!T.lessons[w.l]&&(!!o.names||!o.isName(w));
    },
    fixed:cid=>gram(cid)&&!!o.gram&&!!gl(cid)&&!!T.lessons[gl(cid)]};
}
/* The spread worked out on a deck. env = tmWallKinds(…) and {recall(card, ms) → how likely it is remembered at that
   moment (FSRS), cap, from, done}, `from` the first day, `done` the older-book cards already graded on it. Answers {cid: day} for every older-book card whose due must change: the ones that move to
   another day, and the ones that stay on their day but fall due later in it, which are given its start (04:00), so
   that a day's cards are all there in the morning and Review's count does not grow through the day. */
function tmWallPlan(T,cards,env){
  const from=env.from, at=tmMs(from), items=[], load={[from]:env.done||0};   /* what is already done that day used the number */
  for(const cid in cards){
    const c=cards[cid]; if(!c||c.st===undefined||c.susp)continue;
    if(env.old(cid,c))items.push({id:cid,day:tmDay(c.due||0),r:c.st==='rev'?env.recall(c,at):0});
    else if(env.fixed&&env.fixed(cid,c)){const d=tmDay(c.due||0);if(d>=from)load[d]=(load[d]||0)+1;}
  }
  const out=tmWall(items,{from,cap:env.cap,shut:tmWallShut(T),load:d=>load[d]||0});
  if(env.cap>0)items.forEach(x=>{if(!out[x.id]&&cards[x.id].due!==tmMs(x.day))out[x.id]=x.day;});
  return out;
}

/* ---------- the day's set ---------- */
/* a stable shuffle: the same order all day, a different one tomorrow */
function tmHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}

/* What is owed on `today`, from the schedule and the cards alone, so that leaving and coming back finds the same set.
     due    words to write: on the ladder and due (once, however many days were skipped), or in the pass on the eve of
            their 聽寫 or their lesson's test
     pend   new words looked at today (or left half-met on an earlier day) and not yet written from memory
     fresh  new words to meet today
     again  words missed today that have not been written right since
   How much of it he does is his to choose (js/study.js); the plan only says what comes next. It holds at most `cap`
   writes a day (TM_CAP; the tests give smaller ones), a ceiling no screen shows, so that a long absence does not come
   back as one day. What does not fit rolls to tomorrow with nothing lost; it is chosen in this order:
   聽寫 or test tomorrow; the first three rungs and the new words of a set with a date still ahead; then the rest; and
   within each of those the lesson whose test is nearest, then the longest overdue. A write on a rung of 7 days or
   more that is less than two days late gives way first. New words of sets whose dates are all behind (the backlog)
   come last, and only as many as today and each of the next three days have room for, a third of it at a time.
   During a review sweep the words it still wants today come on top of all that (hard words first, then lesson by
   lesson from the first), so many a day that the window's days share them evenly; the day's ceiling rises for them
   if it has to (`sweep.cap`). After the final exam no term word is scheduled. */
function tmPlan(T,M,cards,hard,today,most,more){
  const cap=most||TM_CAP, lead=T.lead||TM_LEAD, P=Math.max(1,lead-1), N=tmNum(today), tomorrow=tmAdd(today,1);
  const items=[], again=[], backlog=[], met={}, at=[]; let done=0, newDone=0, missed=0, bStarted=0, bDone=0;
  const isHard=id=>!!(hard&&hard.indexOf(id)>=0);
  const sw=tmSweepOn(T,today), swPool=[], swSecond=[]; let swN=0, swDone=0;
  const ended=tmIsDay(T.final)&&today>T.final;
  /* a word of the learner's own put on the ladder (My words): written on the same rungs, with no set and no date */
  (M.own||[]).forEach((id,i)=>{
    const t=tmOf(cards,id); if(!t)return;
    const it={id,l:0,k:0,i,r:t.r,f:t.f||'',testIn:1e9,ev:'',at:(cards[id+':prod']||{}).last||0};
    tmMetNote(met,'',t,cards[id+':prod'],today);
    if(t.l===today||t.f===today)at.push(it.at);
    if(t.l===today){done++;if(t.f===today)newDone++;if(t.g===1||t.a===today)missed++;if(t.a===today)again.push(it);return;}
    if(t.r===0){items.push(Object.assign(it,{kind:'pend',tier:2,over:0,slack:0,b:0}));return;}
    if(t.d>today)return;
    const over=Math.max(0,N-tmNum(t.d));
    items.push(Object.assign(it,{kind:'due',tier:t.r<=3?2:3,over,slack:(t.r>=5&&over<2)?1:0,eve:0}));
  });
  (ended?[]:M.lessons).forEach(Lm=>{
    const swOn=tmSwIn(sw,Lm.l);
    const testAhead=!!(Lm.test&&Lm.test>today), testIn=testAhead?tmNum(Lm.test)-N:1e9, testEve=Lm.test===tomorrow;
    Lm.sets.forEach(s=>{
      const dEve=s.D===tomorrow, un=[]; let started=0, startedToday=0;
      const behind=!!s.D&&s.D<=today&&!testEve&&!testAhead;   /* nothing dated is ahead of this set any more */
      const ev=s.D>today?s.D:testAhead?Lm.test:'';            /* the next date its words are for: its 聽寫, then the lesson test */
      const ids=tmMix(s.ids,M.hv||{});
      ids.forEach((id,i)=>{
        const t=tmOf(cards,id), ug=tmUrge(cards,id,t)&&!dEve, grp=ug?TM_URGE:ev;
        if(!t&&ug&&s.D&&s.D<=today){items.push({id,l:Lm.l,k:s.k,i,kind:'new',tier:2,testIn,ev,ug,grp,over:0,slack:0,r:-1,f:'',hv:(M.hv||{})[id]||0});return;}
        if(!t){un.push(id);return;}
        started++; if(t.f===today){startedToday++;if(behind){bStarted++;if(t.l===today)bDone++;}}
        const it={id,l:Lm.l,k:s.k,i,r:t.r,f:t.f||'',testIn,ev,ug,grp,hv:(M.hv||{})[id]||0,at:(cards[id+':prod']||{}).last||0};
        tmMetNote(met,grp,t,cards[id+':prod'],today);
        const owes=swOn?tmSwOwes(sw,t,cards[id+':prod'],today):0;
        if(swOn){swN++;if(t.l&&t.l>=sw.from)swDone++;if(owes===1||owes===2)it.sw=owes;}
        if(t.l===today||t.f===today)at.push(it.at);
        if(t.l===today){done++;if(t.f===today)newDone++;if(t.g===1||t.a===today)missed++;if(t.a===today)again.push(it);return;}
        if(t.r===0){items.push(Object.assign(it,{kind:'pend',tier:2,over:0,slack:0,b:behind&&t.f===today?1:0}));return;}
        const eve=dEve||(testEve&&!(t.g===3&&t.l&&tmNum(t.l)>=N-2));
        if(!eve&&!ug&&t.d>today){if(it.sw===1)swPool.push(Object.assign(it,{hard:tmSwHard(cards[id+':prod'])?1:0}));else if(it.sw===2)swSecond.push(it);return;}
        const over=Math.max(0,N-tmNum(t.d));
        items.push(Object.assign(it,{kind:'due',tier:eve?1:t.r<=3?2:3,over,slack:(!eve&&t.r>=5&&over<2)?1:0,eve:eve?1:0}));
      });
      if(!un.length)return;
      const paced=from=>{const i=N-tmNum(from);return i<0?0:Math.max(0,Math.ceil(s.ids.length*Math.min(i+1,P)/P)-started);};
      let want=0, tier=2;
      if(s.D&&s.D>today){                                   /* its 聽寫 is ahead: half and half, then the eve */
        const O0=tmAdd(s.D,-lead), O=s.o&&s.o<O0?s.o:O0;
        if(dEve){want=un.length;tier=1;} else want=paced(O);
      }else if(s.D){                                        /* its 聽寫 has passed: the set is simply open */
        if(testEve){want=un.length;tier=1;}
        else if(testAhead)want=Math.max(0,Math.ceil((un.length+startedToday)/Math.max(1,tmNum(Lm.test)-1-N))-startedToday);
        else{un.forEach(id=>backlog.push({id,l:Lm.l,k:s.k,i:ids.indexOf(id),kind:'new',tier:4,testIn,ev,over:0,slack:0,r:-1,f:'',hv:(M.hv||{})[id]||0,hard:isHard(id)?1:0}));return;}
      }else if(s.o)want=paced(s.o);                          /* no date at all: opened by hand, half and half */
      un.slice(0,want).forEach(id=>items.push({id,l:Lm.l,k:s.k,i:ids.indexOf(id),kind:'new',tier,testIn,ev,over:0,slack:0,r:-1,f:'',hv:(M.hv||{})[id]||0}));
    });
  });
  /* The backlog. A word started today is written today and on each of the next three days, so the room for it is the
     least room of those four days: today's from the set itself, the others from what is already due then, what the
     schedule will add, and what today's own writes bring back. A third of that room a day keeps the flow even. */
  const load=tmLoad(T,M,cards,today), back=[0,0,0,0];
  items.forEach(x=>{if(x.b)return;const r=x.r;if(r<=2)back[1]++;if(r<=1)back[2]++;if(r<=0||r===3)back[3]++;});
  let spare=cap-(done+items.length-bStarted);
  for(let j=1;j<=3;j++)spare=Math.min(spare,cap-(load(tmAdd(today,j))-(j===1?bDone:0)+back[j]));
  const quota=Math.max(0,Math.floor(spare/3)-bStarted);
  backlog.sort((a,b)=>b.hard-a.hard||a.l-b.l||a.k-b.k||a.i-b.i);
  /* What stays in the day when it is over the ceiling, first to last: a word shown today and not written yet (it is never
     left like that); one of the nearest date's shown on a day before; a 聽寫 or a test tomorrow, its words never written first; the nearest date's words on the first three
     rungs and its new ones, then the other dates'; the nearest date's on the longer rungs; and only then the words with
     no date ahead. So an older word goes to tomorrow before one of the nearest 聽寫 does. */
  const near=items.reduce((m,x)=>x.ev&&(!m||x.ev<m)?x.ev:m,'');
  const rank=x=>x.kind==='pend'&&x.f===today?0:x.ug?1.1:x.kind==='pend'&&x.ev&&x.ev===near?.5:x.tier===1||!x.ev?x.tier:x.tier===2?(x.ev===near?1.2:1.4):x.ev===near?1.6:x.tier;
  const order=(a,b)=>rank(a)-rank(b)||a.testIn-b.testIn||a.slack-b.slack||((a.kind==='new')-(b.kind==='new'))*(a.tier===1?-1:1)||b.over-a.over||a.l-b.l||a.k-b.k||a.i-b.i;
  const all=items.sort(order).concat(backlog.slice(0,quota)), room=Math.max(items.filter(x=>x.kind==='pend'&&x.f===today).length,cap+(more||0)-done), served=all.slice(0,room);
  /* the sweep's words on top: today's share of the window, less what today's set writes for it anyway */
  let swExtra=[], swInfo=null;
  if(sw){
    const days=tmNum(sw.to)-tmNum(sw.from)+1, j=N-tmNum(sw.from), target=Math.ceil(swN*(j+1)/days);
    const planned=served.filter(x=>x.sw===1).length, want=Math.max(0,target-swDone-planned);
    swPool.sort((a,b)=>b.hard-a.hard||a.l-b.l||a.k-b.k||a.i-b.i);
    swExtra=swPool.slice(0,want).concat(swSecond).map(x=>Object.assign(x,{kind:'due',tier:3,over:0,slack:0,eve:0}));
    const need=done+served.length+swExtra.length;
    swInfo={from:sw.from,to:sw.to,lo:sw.lo,hi:sw.hi,final:sw.final?1:0,n:swN,done:swDone,extra:swExtra.length,cap:need>cap?need:0};
  }
  served.push(...swExtra);
  const h=x=>tmHash(x.id+today), F=N-3;
  const recent=x=>x.f&&x.f<today&&tmNum(x.f)>=F;
  /* The set in the order it is asked in: one group for each date ahead (a 聽寫, a lesson test), the nearest first, and
     last everything that has no date. A word he could not read in Refresh is in a group of its own, asked before every
     date but tomorrow's. tmNext walks the groups; the three lists are the same words end to end. */
  const key=x=>x.grp||x.ev||'', first=ev=>ev===tomorrow?0:ev===TM_URGE?1:ev?2:3;
  const groupOf=ev=>{
    const xs=served.filter(x=>key(x)===ev), due=xs.filter(x=>x.kind==='due');
    return {ev,asking:tmAsking(met[ev]),
      due:due.filter(recent).sort((a,b)=>(a.f<b.f?1:a.f>b.f?-1:0)||h(a)-h(b)).concat(due.filter(x=>!recent(x)).sort((a,b)=>a.tier-b.tier||h(a)-h(b))),
      fresh:xs.filter(x=>x.kind==='new').sort((a,b)=>a.tier-b.tier||a.testIn-b.testIn||(b.hard||0)-(a.hard||0)||a.l-b.l||a.k-b.k||a.i-b.i),
      pend:xs.filter(x=>x.kind==='pend').sort((a,b)=>(a.f<b.f?-1:a.f>b.f?1:0)||a.at-b.at||a.l-b.l||a.k-b.k||a.i-b.i)};   /* asked in the order they were shown */
  };
  const groups=[...new Set(served.map(key))].sort((a,b)=>first(a)-first(b)||(a<b?-1:a>b?1:0)).map(groupOf);
  const plan={day:today,cap,more:more||0,groups,
    due:groups.flatMap(g=>g.due),fresh:groups.flatMap(g=>g.fresh),pend:groups.flatMap(g=>g.pend),
    again:tmAgain(again,at).sort((a,b)=>h(a)-h(b)),
    done,newDone,missed,rolled:all.length-(served.length-swExtra.length),sweep:swInfo};
  plan.left=plan.due.length+plan.fresh.length+plan.pend.length;      /* words still to finish today */
  plan.total=done+plan.left;
  plan.newTotal=newDone+plan.fresh.length+plan.pend.filter(x=>x.f===today).length;
  return plan;
}
/* A set's words in the order they are taught: the hard ones (`hv`, js/study.js) spread evenly among the others, both in the
   book's order, so that hard ones never come in a run while the set has easier ones to put between them. Worked out on
   the whole set, learned or not: on what is left, the next hard one would step back each time an easy one was learned. */
function tmMix(ids,hv){
  const h=ids.filter(x=>hv[x]), e=ids.filter(x=>!hv[x]), out=[]; if(!h.length||!e.length)return ids;
  let i=0, j=0; for(let k=0;k<ids.length;k++)out.push(j>=e.length||(i<h.length&&Math.floor((i+.5)*ids.length/h.length)<=k)?h[i++]:e[j++]);
  return out;
}
/* Showing or asking? Nothing is stored for it: of a group's words met today and not written cold, the last thing done
   says so. A first write later than the last word shown means that the asking has begun, and it goes on until none waits. */
function tmMetNote(met,ev,t,c,today){
  if(t.f!==today||t.r>1)return;
  const m=met[ev]=met[ev]||{shown:0,asked:0}, k=t.r===0?'shown':'asked'; m[k]=Math.max(m[k],(c&&c.last)||0);
}
function tmAsking(m){return !!m&&m.asked>m.shown;}
/* how many other words came after each one missed (`at`: when each word of today was last answered) */
function tmAgain(again,at){again.forEach(x=>{x.since=at.filter(v=>v>x.at).length;});return again;}
/* The next card of the sitting. The plan's groups are walked in order, the nearest 聽寫 or test first, everything with no
   date last, then the misses again until they are written right. A miss does not wait for that end, which a session of
   thirty minutes never reaches: once TM_BACK other words have come after it, it is the next one asked. Inside a group: what is due (the words first written
   in the last three days first, yesterday's at the head), then its new words; on the eve of its date the new words come
   first, since a word never written is the one that cannot be missed. New words are shown and asked by turns: once
   TM_BATCH are waiting, or TM_HARD hard ones, they are written from memory, all of them, before the next is shown (a
   last one left over joins them: alone it would be asked the moment after it was shown). A word met on an earlier day and never written comes
   before either. So a sitting stopped at any point leaves few words shown and not written. With `drain` nothing more is
   shown or brought up: only the words shown today and not written yet are left (a session that has had the number of new
   characters he chose). */
function tmNext(plan,drain){
  if(drain){const p=(plan.groups||[plan]).flatMap(g=>g.pend).find(x=>x.f===plan.day);return p?{id:p.id,kind:'pend'}:null;}
  const back=plan.again.filter(x=>x.since>=TM_BACK).sort((a,b)=>b.since-a.since)[0];
  if(back)return {id:back.id,kind:'again'};
  for(const g of plan.groups||[plan]){
    const n=g.ev&&g.ev===tmAdd(plan.day,1)?tmNextNew(g,plan.day)||tmNextDue(g,plan.day):tmNextDue(g,plan.day)||tmNextNew(g,plan.day);
    if(n)return n;
  }
  return plan.again.length?{id:plan.again[0].id,kind:'again'}:null;
}
function tmNextDue(g,day){const x=g.due[0];return x?{id:x.id,kind:'due',eve:x.eve,recent:!!(x.f&&tmNum(x.f)>=tmNum(day)-3)}:null;}
function tmNextNew(g,day){
  const p=g.pend[0], x=g.fresh[0];
  const n=g.pend.length, full=n===TM_BATCH||g.pend.filter(y=>y.hv).length>=TM_HARD;
  if(p&&(!x||p.f<day||g.asking||n>TM_BATCH||(full&&g.fresh.length>1)))return {id:p.id,kind:'pend'};
  return x?{id:x.id,kind:'new'}:null;
}

/* is this word still asked in this way, wherever in the plan it stands? (a word he is in the middle of writing) */
const tmStill=(p,id,kind)=>(kind==='again'?p.again:(p.groups||[p]).flatMap(g=>g[kind==='new'?'fresh':kind]||[])).some(x=>x.id===id);

/* ---------- what is coming ---------- */
/* every dated thing from `today` on, soonest first: {day, kind:'d1'|'d2'|'wb'|'test'|'final', l, ids} */
function tmEvents(T,M,today){
  const out=[];
  M.lessons.forEach(Lm=>{
    Lm.sets.forEach(s=>{if(s.D&&s.D>=today)out.push({day:s.D,kind:'d'+s.k,l:Lm.l,ids:s.ids,ord:s.k});});
    if(Lm.wb&&Lm.wb>=today)out.push({day:Lm.wb,kind:'wb',l:Lm.l,ids:[],ord:3});
    if(Lm.test&&Lm.test>=today)out.push({day:Lm.test,kind:'test',l:Lm.l,ids:Lm.sets[0].ids.concat(Lm.sets[1].ids),ord:4});
  });
  if(tmIsDay(T.final)&&T.final>=today)out.push({day:T.final,kind:'final',l:0,ids:M.lessons.reduce((a,Lm)=>a.concat(Lm.sets[0].ids,Lm.sets[1].ids),[]),ord:5});
  return out.sort((a,b)=>(a.day<b.day?-1:a.day>b.day?1:0)||a.l-b.l||a.ord-b.ord);
}
/* ready for a test on `day`: the last write was right, it has been written on at least two different days, and on that
   day it is still fresh, no longer since the last right write than the gap the word has proved (js/know.js) */
function tmReady(cards,ids,day){let n=0;ids.forEach(id=>{if(tmReadyOne(cards[id+':prod'],day))n++;});return n;}
function tmReadyOne(c,day){const t=tmSt(c);return !!t&&t.g===3&&t.n>=2&&knNow(knOf(c),day)==='fresh';}
/* a lesson's words by where they stand: not started, on the first three rungs, beyond, and (of the started) last written wrong */
function tmBar(cards,Lm,sw){
  const b={n:0,none:0,early:0,far:0,miss:0,sw:-1};
  if(tmSwIn(sw,Lm.l))b.sw=0;            /* in a sweep: how many have been written since it began */
  Lm.sets.forEach(s=>s.ids.forEach(id=>{b.n++;const t=tmOf(cards,id);if(!t)b.none++;else if(t.g===1)b.miss++;else if(t.r<=3)b.early++;else b.far++;if(t&&b.sw>=0&&t.l&&t.l>=sw.from)b.sw++;}));
  return b;
}
/* the lesson class is on: the last one whose first set has opened by the schedule (`lead` days before its 聽寫 1) */
function tmLive(T,today){
  const lead=T.lead||TM_LEAD; let live=0;
  Object.keys(T.lessons||{}).map(Number).sort((a,b)=>a-b).forEach(l=>{const d=T.lessons[l].d1;if(tmIsDay(d)&&tmAdd(d,-lead)<=today)live=l;});
  return live;
}
/* the next set that is not open yet and has words in the app: what "Open the next set now" opens */
function tmNextSet(T,M,cards,today){
  const lead=T.lead||TM_LEAD;
  for(const Lm of M.lessons)for(const s of Lm.sets){
    if(!s.ids.length||s.o)continue;
    if(s.D?tmAdd(s.D,-lead)>today:true){if(s.ids.some(id=>!tmOf(cards,id)))return s;}
  }
  return null;
}

/* ---------- a term played forward ---------- */
/* Every day from `from` to `to` on a copy of the cards, by a learner who does each day's whole set and writes every
   word right. `skip` names days on which nothing is done. Answers one row a day: {day, writes, fresh, rolled}. */
function tmForecast(T,M,cards,hard,from,to,skip,most){
  const C={}; for(const k in cards)if(/:prod$/.test(k)&&M.of[k.slice(0,-5)])C[k]=JSON.parse(JSON.stringify(cards[k]));
  const rows=[];
  for(let n=tmNum(from);n<=tmNum(to);n++){
    const day=tmStr(n), now=tmMs(day)+12*3600000, p=tmPlan(T,M,C,hard,day,most);
    const row={day,writes:p.total,fresh:p.newTotal,rolled:p.rolled,eve:p.due.filter(x=>x.eve).length};
    if(!(skip&&skip.indexOf(day)>=0)){
      p.due.forEach(x=>tmGrade(T,M,C,x.id,3,day,now));
      p.fresh.forEach(x=>{tmLearn(C,x.id,day,now);tmGrade(T,M,C,x.id,3,day,now);});
      p.pend.forEach(x=>tmGrade(T,M,C,x.id,3,day,now));
    }else row.skipped=1;
    rows.push(row);
  }
  return {rows,cards:C};
}

/* ============ THE DECK'S TERM ============ */
/* S.term, made the first time it is wanted: a deck taken over from a device still on an older release has none.
   Decks from before the clean first run are Thorne's and get his teacher's schedule; a deck made by the welcome sheet
   gets its own book from the lesson it started on, with no dates. */
function tmGet(){
  if(!S.term||!S.term.lessons){
    if(S.settings.born){const ln=shLesson();S.term=tmBlank(ln,bookRange(bookOf(ln))[1]);}
    else{const b=BOOKS.find(x=>x.n===3);S.term=b?tmWinter(b.first):tmBlank(1,0);}
  }
  if(!S.term.days)S.term.days={};
  if(!S.term.since)S.term.since=tmToday();      /* the day the term began on this deck: days before it are not "missed" */
  return S.term;
}
/* A word of the term that is never asked: a person's name (unless Settings includes names), and a word whose headword
   has no Chinese character to write (EMBA（高級管理人員工商管理碩士）). It is in no set, no rehearsal and no drill; it
   stays in the Library, the dictionary and Brain. tools/term_sim.mjs has the same rule. */
function tmNoHan(w){return !/[㐀-鿿]/.test(String(w.t).split('（')[0]);}
function tmSkips(w){return (!S.settings.includeNames&&isName(w))||tmNoHan(w);}
function tmEnv(){return {words:l=>LESSON_WORDS[l]||[],dlg:dlgOf,skip:tmSkips,hard:sdHard};}
function tmM(){const M=tmModel(tmGet(),tmEnv());M.own=tmOwn();return M;}

/* ---------- words on the ladder that are not the term's ---------- */
/* Two kinds, and nothing else: a word of the learner's own (My words) put on the ladder, which is written in the day's
   set like a term word; and a word of the older books the crash course could not write, taken in from Catch-up, which
   is written there and never counts in Today's numbers. Either is on the ladder when its write card has `t`. A My
   words card lives in S.my.c, a course word's in S.cards: tmDeckOf says which. */
function tmIsMine(id){return /^u/.test(id)&&!!(S.my&&S.my.w&&S.my.w[id]);}
function tmDeckOf(id){return tmIsMine(id)?myDeck().c:S.cards;}
function tmOwn(){const d=S.my;if(!d||!d.w||!d.c)return [];return Object.keys(d.w).filter(id=>d.c[id+':prod']&&d.c[id+':prod'].t);}
/* the cards the day's set is worked out from: the course's, and any My words on the ladder beside them */
function tmCards(){const own=tmOwn();if(!own.length)return S.cards;const c=Object.assign({},S.cards),d=myDeck();own.forEach(id=>{c[id+':prod']=d.c[id+':prod'];});return c;}
/* a word as the sitting and the drills show it: the course's, or one of My words in the same shape (lesson 0) */
function tmW(id){const w=byId[id];if(w)return w;const m=S.my&&S.my.w&&S.my.w[id];return m?{id,t:m.t,p:m.p||'',m:m.m||'',l:0,mine:1}:null;}
function tmOnLadder(id){if(tmHas(id))return true;const c=tmDeckOf(id)[id+':prod'];return !!(c&&c.t&&(c.t.c||!byId[id]));}
/* a crash-course word of the older books on the ladder (never in the day's set) */
function tmIsCrash(id){return !!byId[id]&&!tmHas(id)&&!!((S.cards[id+':prod']||{}).t||{}).c;}
function tmToday(){return tmDay(Date.now());}
/* is this word the term's? */
function tmHas(wid){const w=byId[wid];return !!(w&&tmGet().lessons[w.l]);}
function tmWordSt(wid){return tmOf(tmDeckOf(wid),wid);}
/* today's set; kept until the deck changes (QV) or the day turns */
let TM_KEPT=null;
/* The ceiling shapes a day and never ends one: before the last of what it let in is asked, there is room for another
   hundred if that much is due. How far he goes is his. (Words
   of past lessons he has not started stay at their few a day: each one started comes back on the next three.) */
function tmPlanOn(T,M,cards,hard,day){
  const p=tmPlan(T,M,cards,hard,day);
  return p.left>=TM_BACK||!p.rolled?p:tmPlan(T,M,cards,hard,day,0,p.done-p.cap+TM_CAP);
}
function tmNow(){
  const day=tmToday();
  if(TM_KEPT&&TM_KEPT.v===QV&&TM_KEPT.day===day)return TM_KEPT.p;
  const p=tmPlanOn(tmGet(),tmM(),tmCards(),S.hard,day); TM_KEPT={v:QV,day,p}; return p;
}

/* The day's line in the term's own record, beside S.log: how much the plan held, done, new, missed and rolled. No screen
   shows what was left of it; the nightly job reads it (tmDigest). */
function tmLine(p){
  /* the day's own set is what the ceiling let in; past it, it is done, and what he adds is no debt */
  const own=p.more?Math.max(p.cap,p.done):p.total;
  return {due:own,done:p.done,new:p.newDone,miss:p.missed,rolled:p.rolled,fin:(p.more?p.done>=p.cap:p.left+p.again.length===0)?1:0};
}
function tmRecord(){
  const T=tmGet(), p=tmNow(), had=T.days[p.day]||{}, un=had.un, L=un&&!p.done?{due:0,done:0,new:0,miss:0,rolled:0,fin:0}:tmLine(p);
  if((sdDay(p.day).o||[]).length){L.due+=Math.max(0,(had.done||0)-L.done);for(const k of ['done','new','miss'])L[k]=Math.max(L[k],had[k]||0);}   /* words started over today were written today all the same */
  T.days[p.day]=Object.assign(L,un?{un}:{});   /* un: marks were taken back from it (js/marks.js), and with nothing else written it is a day without a write */
  const keep=tmAdd(p.day,-200); for(const k in T.days)if(k<keep)delete T.days[k];
  T.nj=tmDigest(T,tmM(),tmCards(),p.day,d=>sdSum(sdDay(d)));
}
/* For the nightly Notion job, which reads the backup file: the term's record of the last fourteen days and the next
   three dated things with how many of their words are ready. Since v92 each day also says how long he studied (`min`,
   `paper` for time put in by hand) and how many new characters he met (`nc`): sum(day) is js/study.js, sdSum. Written
   with every day's record (tmRecord); its shape is in docs/term-system.md ("For the nightly Notion job"). */
function tmDigest(T,M,cards,today,sum){
  const days=[]; for(let i=13;i>=0;i--){
    const day=tmAdd(today,-i), r=(T.days||{})[day], s=sum(day), d=r&&(r.due||r.done)?{day,due:r.due,done:r.done,new:r.new,miss:r.miss,rolled:r.rolled,fin:r.fin?1:0}:{day,none:1};
    if(s.min||s.paper||s.nc)Object.assign(d,{min:s.min,paper:s.paper,nc:s.nc}); days.push(d);}
  const names={d1:'聽寫 1',d2:'聽寫 2',test:'Lesson test',final:'Final exam'};
  const next=tmEvents(T,M,today).filter(e=>names[e.kind]).slice(0,3).map(e=>({day:e.day,kind:e.kind,
    what:names[e.kind]+(e.l?' · Book '+bookOf(e.l)+' Lesson '+lnInBook(e.l):''),book:e.l?bookOf(e.l):0,lesson:e.l?lnInBook(e.l):0,words:e.ids.length,ready:tmReady(cards,e.ids,today)}));
  return {v:1,at:today,days,next};
}
/* The plan changed without a word being written (a set opened by hand, a date moved): today's line, if the day has
   one or a merge brought a word written today, is brought up to date, so that a day shown as finished is not left
   finished with words newly owed. The line of a day gone by from which marks were taken back wins in a merge whatever
   the other copy had written (mgDecks): it holds at least the words the record of his study has for that day. */
function tmDayRefresh(){
  const T=tmGet(), today=tmToday(), L=(T.days||{})[today]||{}; if(!T.days)return; if(L.done||L.un||tmNow().done)tmRecord();
  for(let d=tmAdd(today,-7);d<today;d=tmAdd(d,1)){const x=T.days[d];if(!x||!x.un)continue;
    const A=sdAnswers(sdDay(d)).filter(o=>'cpwa'.includes(o.k)&&tmHas(o.id)), n=f=>new Set(A.filter(f).map(o=>o.id)).size, done=n(()=>1), o=x.o||[0,0];
    if(done>x.done){x.done=done;x.due=Math.max(x.due||0,o[0],done);x.rolled=Math.max(x.rolled||0,o[1]);x.new=Math.max(x.new||0,n(a=>'cp'.includes(a.k)));x.miss=Math.max(x.miss||0,n(a=>a.g==='1'));if(x.done>=x.due)x.fin=1;}}
}
/* every graded card still counts in S.log, which the heatmap and the nightly Notion job read */
function tmCount(isNew){logCount(isNew);}   /* js/core.js */

/* the three things a sitting does to a word; each ends in one save */
function tmDoGrade(wid,g){
  const T=tmGet(), r=tmGrade(T,tmM(),tmDeckOf(wid),wid,g,tmToday(),Date.now());
  tmCount(!!r.first);
  if(r.miss4&&byId[wid]){addHard(wid);toast('4th miss on '+esc(byId[wid].t)+' — on the hard list and tonight’s paper');}
  QV++; tmRecord(); save(); return r;
}
function tmDoLearn(wid){tmLearn(tmDeckOf(wid),wid,tmToday(),Date.now());tmCrashTag(wid);QV++;tmRecord();save();}
function tmDoCold(wid){tmCold(tmDeckOf(wid),wid,tmToday(),Date.now());tmCrashTag(wid);tmCount(true);QV++;tmRecord();save();}
/* A word of the older books that starts on the ladder came in through Catch-up's intake (the only way it can): its
   rung carries `c:1`. That mark, and nothing else, makes it a crash-course word on the ladder: a write card of the
   older books can hold a rung from an older release (the welcome sheet's "I know the earlier lessons" while the term
   still covered that book), and such a rung means nothing now. */
/* what lies before the term, by name: "Books 1 and 2" on Thorne's deck, "Book 1 and Book 2 to Lesson 6" for a learner
   whose term starts at Book 2 Lesson 7. The older books are this, wherever Catch-up and Settings name them. */
function tmOlderName(){
  const ls=Object.keys(tmGet().lessons||{}).map(Number); if(!ls.length)return 'the older books';
  const L0=Math.min(...ls), full=BOOKS.filter(b=>b.first+b.count-1<L0).map(b=>b.n), part=BOOKS.find(b=>b.first<L0&&L0<b.first+b.count), out=[];
  if(full.length)out.push(full.length===1?'Book '+full[0]:'Books '+full.slice(0,-1).join(', ')+' and '+full[full.length-1]);
  if(part)out.push('Book '+part.n+' to Lesson '+(L0-part.first));
  return out.join(' and ')||'nothing before the term';
}
function tmCrashTag(wid){if(byId[wid]&&!tmHas(wid)){const c=S.cards[wid+':prod'];if(c&&c.t)c.t.c=1;}}

/* One word, one record. A word on the ladder written from a prompt and graded anywhere (the 聽寫 drill and its
   rehearsal, sentence dictation where it is the target, the writing test, "try it first") is the same event as in the
   day's set: the first graded write of the day moves its rung and takes it out of today's set; later ones that day
   change nothing, unless one is a miss, which drops it as in the set (and a miss owed again is let go when it is
   written right). A word not started yet: written right it is a cold write and goes to the three-day rung; anything
   else and it is met today, its first write from memory owed in today's set. 認字, 聲調 and the tone coach never come
   here. Answers whether the ladder took the write. */
function tmWrite(wid,g){
  if(!tmOnLadder(wid))return false;
  const t=tmWordSt(wid), today=tmToday();
  if(!t){if(g===3)tmDoCold(wid);else tmDoLearn(wid);}
  else if(t.l===today){if(g===1&&t.a!==today)tmDoGrade(wid,1);else if(g===3&&t.a===today)tmDoGrade(wid,3);}
  else tmDoGrade(wid,g);
  return true;
}

/* The answers that the record of his study holds of a word since the one its card holds, put in again, each as it was taken
   at the time (tmWrite, tmMarked). An answer that is taken back may have stood in the place of a write that another device
   made before it (the later one wins when two copies meet, js/merge.js): that write counts as if the other had never been.
   A teacher's mark put in again this way can itself be taken back later, on the device that made it, which knows the card
   only as it left it: so the card names the marks it rests on and holds what it was without them, `rp` {n, w} (tmSettle).
   What he wrote of a word while it was started over, and that has been taken back, was an answer to a new word: it stays in
   the record and moves nothing. Answers whether one of them was a fourth miss. */
function tmReplay(id){
  const T=tmGet(), M=tmM(), cards=tmDeckOf(id), today=tmToday(), cid=id+':prod', first=tmAdd(today,-7), from=Math.floor(((cards[cid]||{}).last||0)/1000)*1000, d0=from?tmDay(from):first;
  const base=mgClone(cards[cid]), rests=[], off=tmOvers(id).filter(r=>r.x); let miss4=false;
  for(let d=d0>first?d0:first;d<=today;d=tmAdd(d,1))sdAnswers(sdDay(d)).forEach(o=>{
    const at=tmMs(d)+o.t*1000, g=o.k==='c'?3:+o.g, t=tmOf(cards,id); if(o.id!==id||at<=from)return;
    if(o.k==='e'){if(tmMarked(T,M,cards,id,g,d,today,Date.now()))miss4=true;rests.push(sdName(d,o));return;}
    if(!'ncpwa'.includes(o.k)||off.some(r=>at>=r.at-1000&&at<=r.x))return;
    if(!t){if(g===3)tmCold(cards,id,d,at);else tmLearn(cards,id,d,at);}
    else if(o.k!=='n'&&(t.l!==d||(g===1&&t.a!==d)||(g===3&&t.a===d))){if(tmGrade(T,M,cards,id,g,d,at).miss4)miss4=true;}
  });
  if(rests.length&&cards[cid]&&cards[cid].last!==(base||{}).last)cards[cid].rp=base?{n:rests,w:base}:{n:rests};
  return miss4;
}

/* ---------- start over (v98) ---------- */
/* Words he has started are taught again as new ones, because he asked for it (js/again.js). The card is not deleted: a
   deleted card loses to any copy of itself on another device. It becomes a card answered now that has no rung, with
   `o` {at, dv, w}: when, on which device, and the whole card as it was. The schedule finds it not started (tmSt) and
   brings it in as it brings any new word; the best it ever held stays in its record (js/know.js), and every answer
   stays in the record of his study.
   What was done is a row in the day's record too, S.study.days[day].o: {at, dv, l: lesson, k: which set (1, 2, 0 both), p:
   which part, w: the words, x: when it was taken back}, so that a device that hears of it later can still do it, or undo
   it (tmSettle). Undo is for the same day: each card is again exactly what it was. */
const TM_KEEP_O=7, TM_FAR='2099-12-31';   /* a card started over falls due by no clock: the schedule brings it in */
/* the rows of the last days that hold this word (or all of them), oldest first */
function tmOvers(id){
  const out=[], today=tmToday(); for(let d=tmAdd(today,-TM_KEEP_O);d<=today;d=tmAdd(d,1))(sdDay(d).o||[]).forEach(r=>{if(!id||r.w.includes(id))out.push(r);});
  return out.sort((a,b)=>a.at-b.at);
}
function tmOverCard(was,r){
  const c=mgClone(was), k=knOf(was)||{}, w=mgClone(was); if(w.o&&tmDay(w.o.at)<tmAdd(tmDay(r.at),-TM_KEEP_O))delete w.o;
  ['t','known','mastAt','mk','rp','susp','leech'].forEach(x=>{delete c[x];});
  return Object.assign(c,{st:'rev',S:1,D:5,due:tmMs(TM_FAR),last:Math.max(r.at,(was.last||0)+1),reps:0,lapses:0,days:0,k:{p:0,b:Math.max(k.b||0,k.p||0),y:'',l:''},o:{at:r.at,dv:r.dv,w}});
}
/* the words of `ids` it would touch: the term's, started, and asked at all */
function tmOverIds(ids){return ids.filter(id=>tmHas(id)&&byId[id]&&!tmSkips(byId[id])&&!!tmOf(S.cards,id));}
function tmOver(ids,at){
  const w=tmOverIds(ids); if(!w.length)return null; txSnap(); const r={at:Date.now(),dv:DEVICE.id,l:at.l,k:at.k,p:at.p,w}, rec=sdMine(tmToday());
  tmDayRefresh(); (rec.o=rec.o||[]).push(r); w.forEach(id=>{S.cards[id+':prod']=tmOverCard(S.cards[id+':prod'],r);});
  QV++; tmDayRefresh(); save(); return r;
}
/* the last one of today that is still standing and holds any of these words */
function tmOverToday(ids){return tmOvers().filter(r=>!r.x&&tmDay(r.at)===tmToday()&&r.w.some(id=>ids.includes(id))).pop()||null;}
function tmOverBack(at,dv){
  const r=(sdDay(tmToday()).o||[]).find(x=>x.at===at&&x.dv===dv&&!x.x); if(!r)return false;
  r.x=Date.now(); tmSettle(); QV++; tmDayRefresh(); save(); return true;
}
/* What the cards rest on, held against the record: a card started over, or put together out of a teacher's mark, after that
   was taken back (here or on another device) is what it was before, with whatever else he wrote of the word since. And a
   word of a row that stands is started over here too, if what this device holds of it is from before. Answers the words
   that changed. */
function tmSettle(){
  const all=tmOvers(), row=o=>all.find(r=>r.at===o.at&&r.dv===o.dv), out=c=>!!(c.rp&&c.rp.n.some(sdIsOut)||c.o&&(row(c.o)||{}).x), done=[];
  const under=c=>{
    while(c&&out(c))c=c.rp&&c.rp.n.some(sdIsOut)?c.rp.w:c.o.w;
    if(c&&c.o&&c.o.w){const w=under(c.o.w);if(w!==c.o.w)c=Object.assign({},c,{o:Object.assign({},c.o,{w})});}
    return c;
  };
  for(const cid of Object.keys(S.cards)){
    const c=S.cards[cid]; if(!c||!c.o&&!c.rp)continue; const w=under(c); if(w===c)continue;
    if(!out(c)){S.cards[cid]=w;continue;}            /* only what lies under a card that stands */
    const id=cid.split(':')[0]; mgBack(S,S.cards,cid,w&&mgClone(w)); tmReplay(id); done.push(id);
  }
  all.filter(r=>!r.x).forEach(r=>r.w.forEach(id=>{const cid=id+':prod', c=S.cards[cid];if(c&&tmHas(id)&&(c.last||0)<r.at&&tmSt(c)){S.cards[cid]=tmOverCard(c,r);done.push(id);}}));
  if(done.length)QV++; return done;
}

/* ---------- the crash course's words, onto the ladder from Catch-up ---------- */
/* The words the crash course sorted below ★ wait here until they are taken in: the hard list first, then lesson by
   lesson. They join at the intake set in Settings (crashIntake, 5 a day, 0 allowed), when he starts Catch-up's writes
   himself (there, or offered at the end of a session), and are written there, on the same ladder. */
function tmCrashWaiting(){
  const T=S.mtest; if(!T)return [];
  const res=Object.assign({},T.was&&T.was.res,T.res), out=[];
  for(const id in res){if(res[id]==='m'||!byId[id]||tmHas(id))continue;const c=S.cards[id+':prod'];if(c&&c.t&&c.t.c)continue;if(!S.settings.includeNames&&isName(byId[id]))continue;out.push(id);}
  return out.sort((a,b)=>isHard(b)-isHard(a)||byId[a].l-byId[b].l||parseInt(a.slice(1))-parseInt(b.slice(1)));
}
function tmCrashIds(){const out=[];for(const k in S.cards){if(!k.endsWith(':prod'))continue;const c=S.cards[k];if(!c||!c.t||!c.t.c)continue;const id=k.slice(0,-5);if(byId[id]&&!tmHas(id))out.push(id);}return out;}
/* Catch-up's ladder for today, in the day's set's shape so that the sitting can run it */
function tmCrashPlan(){
  const today=tmToday(), cards=S.cards, ids=tmCrashIds(), due=[], pend=[], again=[], at=[]; let done=0, newDone=0, missed=0;
  ids.forEach((id,i)=>{
    const t=cards[id+':prod'].t, it={id,l:byId[id].l,k:0,i,r:t.r,f:t.f||'',testIn:1e9,tier:2,over:0,slack:0,at:cards[id+':prod'].last||0};
    if(t.l===today||t.f===today)at.push(it.at);
    if(t.l===today){done++;if(t.f===today)newDone++;if(t.g===1||t.a===today)missed++;if(t.a===today)again.push(it);return;}
    if(t.r===0){pend.push(Object.assign(it,{kind:'pend'}));return;}
    if(t.d<=today)due.push(Object.assign(it,{kind:'due',over:tmNum(today)-tmNum(t.d)}));
  });
  const taken=ids.filter(id=>cards[id+':prod'].t.f===today).length;
  const room=Math.max(0,(S.settings.crashIntake??5)-taken);
  const fresh=tmCrashWaiting().slice(0,room).map((id,i)=>({id,l:byId[id].l,k:0,i,kind:'new',tier:2,testIn:1e9,over:0,slack:0,r:-1,f:''}));
  const h=x=>tmHash(x.id+today);
  const met={}; ids.forEach(id=>tmMetNote(met,'',cards[id+':prod'].t,cards[id+':prod'],today));
  const plan={day:today,cap:9999,crash:1,asking:tmAsking(met['']),due:due.sort((a,b)=>b.over-a.over||h(a)-h(b)),fresh,pend,again:tmAgain(again,at).sort((a,b)=>h(a)-h(b)),done,newDone,missed,rolled:0,waiting:tmCrashWaiting().length};
  plan.left=plan.due.length+plan.fresh.length+plan.pend.length; plan.total=done+plan.left; plan.newTotal=newDone+fresh.length;
  return plan;
}

/* ---------- small things the screens ask ---------- */
/* Two words with the same pinyin cannot be told apart by the pinyin alone. When a word shares its exact pinyin with
   another word met so far (a course word up to the lesson class is on, or one started), the write card's front adds
   its shortest English gloss. Tones count; spaces and case do not. Since v79 the other word may be written the same
   too, when it is on the ladder as well: the book lists 成功 in two lessons and 亂 twice in one, each a word of its
   own with a card of its own, and the front says which of the two this card is. A word written like one of the older
   books (叫 "to bark" beside 叫 "to be called") has one card on the ladder and needs no telling apart. */
const TM_PY=(()=>{const m={};WORDS.forEach(w=>{const k=tmPyKey(w.p);(m[k]=m[k]||[]).push(w.id);});return m;})();
function tmPyKey(p){return String(p||'').toLowerCase().replace(/[\s'’·\-]/g,'');}
function tmHomophone(w){
  if(!w||!w.p)return '';
  const live=shLesson(), zh=String(w.t).split('（')[0];
  const twin=(TM_PY[tmPyKey(w.p)]||[]).some(id=>{if(id===w.id)return false;const x=byId[id];if(!x||tmSkips(x))return false;
    if(String(x.t).split('（')[0]===zh&&!tmOnLadder(id))return false;return x.l<=live||tracked(id);});
  if(!twin)return '';
  /* a long aside in brackets goes ("to wear (items other than …)" → "to wear"), a short one stays ("to make (friends)");
     then the shortest sense, never a scrap such as "i.e.". "or" parts a sense of three words or fewer ("he or she"),
     never a longer one: "arbitrarily, without rhyme or reason" is not "reason" */
  const gl=String(w.m||'').replace(/\s*\([^)]{18,}\)/g,'').split(/[;,，；/]/)
    .flatMap(x=>x.trim().split(/\s+/).length<=3?x.split(/ or /):[x])
    .map(x=>x.trim()).filter(x=>x&&!/^(i\.e\.|e\.g\.|etc\.?)$/i.test(x)).sort((a,b)=>a.length-b.length)[0];
  return gl||lvPosText(w.pos)||'';
}
/* the twenty words of the term (and My words on the ladder) that stand weakest: last written wrong first, then the
   lowest rung, the most misses, the longest since a write */
function tmWeakest(n){
  const M=tmM(), ids=[];
  M.lessons.forEach(Lm=>Lm.sets.forEach(s=>s.ids.forEach(id=>ids.push(id)))); (M.own||[]).forEach(id=>ids.push(id));
  const rows=ids.map(id=>({id,t:tmWordSt(id),c:tmDeckOf(id)[id+':prod']||{}})).filter(x=>x.t&&x.t.r>0);
  rows.sort((a,b)=>(b.t.g===1)-(a.t.g===1)||a.t.r-b.t.r||(b.c.lapses||0)-(a.c.lapses||0)||(a.t.l<b.t.l?-1:a.t.l>b.t.l?1:0));
  return rows.slice(0,n||20).map(x=>x.id);
}
/* the lesson whose test is nearest from today (or the lesson class is on, when no test is ahead) */
function tmNearestTest(){const e=tmEvents(tmGet(),tmM(),tmToday()).find(x=>x.kind==='test'&&x.ids.length);return e?e.l:shLesson();}
/* the next dated set ahead with words in the app: what Review's first offer rehearses */
function tmNextDated(){return tmEvents(tmGet(),tmM(),tmAdd(tmToday(),1)).find(x=>(x.kind==='d1'||x.kind==='d2'||x.kind==='test')&&x.ids.length)||null;}

/* open a set today, ahead of the schedule */
function tmOpen(l,k){const T=tmGet(),L=T.lessons[l];if(!L)return;L['o'+k]=tmToday();save();tmDayRefresh();}
function tmOpenNext(){
  const T=tmGet(), s=tmNextSet(T,tmM(),S.cards,tmToday()); if(!s)return;
  tmOpen(s.l,s.k); if(view==='home')renderHome();
  toast(esc(lnLabel(s.l))+' · 生詞'+(s.k===1?'一':'二')+' is open',{action:'Undo',onAction:()=>{delete tmGet().lessons[s.l]['o'+s.k];save();tmDayRefresh();if(view==='home')renderHome();}});
}

/* The live lesson follows the schedule: when the schedule moves on to a lesson, so does `curLesson`. A lesson chosen
   by hand in "Where you are" holds until the schedule next moves. Stored quietly: it is not work the learner did. */
/* `hand`: he moved a date. When the calendar moved it the change is dated from the day that lesson began, the same on every
   device: a lesson he chooses later stands, whichever device follows the calendar last (stAuto, js/core.js). */
function tmFollow(hand){
  const T=tmGet(), live=tmLive(T,tmToday()); if(!live||T.live===live)return false;
  const was=S.settings.curLesson;
  T.live=live; S.settings.curLesson=Math.min(MAX_LN,live); if(!hand)['curLesson','t:live'].forEach(k=>stAuto(k,tmMs(tmAdd(T.lessons[live].d1,-(T.lead||TM_LEAD))))); try{drillLesson=S.settings.curLesson;}catch(e){}
  try{if(gramLesson===was)gramLesson=S.settings.curLesson;}catch(e){}   /* Grammar goes along, unless he had turned to another lesson */
  return true;
}

/* the day has turned while the app was open (04:00), or it has come back to the front: the live lesson and the
   screen catch up */
let TM_SEEN='';
function tmDayTurn(){
  const day=tmToday(); if(TM_SEEN===day)return; const first=!TM_SEEN; TM_SEEN=day; if(first)return;
  try{if(tmFollow())saveLocal();}catch(e){}
  if(view==='home')renderHome(); else if(view==='rev'&&TS.on){if(TS.page)tmSitRender();else tmSitNext();} else if(view==='gram'&&!gq)renderGram();
}

/* a term word marked ✓ or ★ by hand (the Library, triage): its write card is given the rung the mark amounts to at once */
function tmMark(wid){if(!tmHas(wid))return;const c=S.cards[wid+':prod'];if(!c||c.st===undefined)return;c.t=tmDerive(c);c.due=tmMs(c.t.d);}

/* ---------- the move to the ladder (v69) ---------- */
/* Once per deck, behind `_v69` in js/boot.js: the term is seeded and every term word whose write card was already
   started gets the rung its history amounts to, written down so that it no longer depends on how tmDerive reads it.
   Nothing else is touched: no card of another book, no read card, no id. Answers the words it moved. */
function tmMigrate(){
  const M=tmM(), moved=[];
  M.lessons.forEach(Lm=>Lm.sets.forEach(s=>s.ids.forEach(id=>{
    const c=S.cards[id+':prod']; if(!c||c.st===undefined||c.t)return;
    c.t=tmDerive(c); c.due=tmMs(c.t.d); moved.push(id);
  })));
  tmFollow();
  return moved;
}

/* ---------- the older books' wall, spread (v88) ---------- */
/* the rules of the first half, given this deck: its words, its grammar, its settings, FSRS */
function tmWallEnv(from){
  const T=tmGet();
  return Object.assign(tmWallKinds(T,{word:id=>byId[id],gramLesson:id=>(GP[id]||{}).l,isName,names:!!S.settings.includeNames,gram:S.settings.gramCards!==false}),
    {from:from||tmToday(),cap:oldCap(),done:!from||from===tmToday()?oldDoneToday():0,recall:(c,ms)=>retrievability(Math.max(0.01,(ms-(c.last||0))/DAY),c.S||0.01)});
}
/* the spread applied to this deck: each card in the plan gets the first moment of its day, and nothing else changes */
function tmWallRun(from){
  const env=tmWallEnv(from), plan=tmWallPlan(tmGet(),S.cards,env);
  for(const cid in plan)S.cards[cid].due=tmMs(plan[cid]);
  S.settings._oldSpread=env.from; QV++;
  return Object.keys(plan).length;
}
/* Once per deck (js/boot.js, and when a deck that has not had it arrives by sync or by
   Import): the deck as it was is kept on this device first (cpPre, js/copies.js; the first copy is the one kept).
   Answers whether it ran; the caller saves. */
function tmWallDue(){
  if(S.settings._oldSpread||tmToday()<TM_WALL_OPEN||!(oldCap()>0))return false;   /* a number of 0 leaves it for the day there is one */
  try{cpPre('zika_pre_spread');}catch(e){}
  tmWallRun();
  return true;
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
