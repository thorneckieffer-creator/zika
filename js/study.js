/* The record of his study (v92): how long, what was answered, and what his pace is. docs/study-data.md describes what
   is stored and the two CSV files it can be exported to. Prefix sd*.

   `S.study.days[day]`, by the study day that turns at 04:00, holds five things:
     s  the sessions: { s, e, dv, ch, o, t, nc, nw, w, a }: first and last moment (ms), the device, what was chosen
        ('m30' thirty minutes, 'c10' ten new characters, 'free' until he stops, '' for study begun outside Start), what it was over ('w' writes
        only, 'r' Refresh only, left out when both), the
        time studied by kind (ms, SD_KIND), new characters, new words, words written, answers
     a  the answers, one string a device: { '<device id>': 'token,token,…' } (sdTok), so that a term of them stays small
     o  the times words were started over, and whether that was taken back (tmOver, js/term.js)
     q  how a 聽寫 or a test went, and how many of its words were ready that morning (js/marks.js, whose head has the fields)
     p  time on paper, put in by hand: { at, dv, m (minutes), l (lesson), n (what it was), x: 1 when taken out again }
   Everything in it is only ever added to (an answer taken back is marked, an entry taken out is marked, and so is a start over), so two devices'
   copies are made one by keeping what either holds (mgStudy, js/merge.js). 200 days are kept, as in T.days.

   The first half touches neither the page nor the deck (tools/term_sim.mjs runs it); the second is the clock, the
   session and the screens that show them. */

/* ============ THE RULES ============ */
const SD_KEEP=200;
/* where time goes: the kinds of S.study.days[day].s[].t */
const SD_KIND={n:'New characters',m:'New words of characters you know',w:'Writing',p:'Practice',r:'Reading and Refresh',l:'Listening',s:'Sentences',g:'Grammar'};
/* the kinds of an answer, one letter each */
const SD_ANS={n:'learned',c:'written cold',p:'first write from memory',w:'write',a:'written again after a miss',r:'read',l:'listened',s:'sentence',g:'grammar',t:'tones',q:'a slip gone over',e:'written in class',o:'practice'};

/* ---------- one answer in a few letters ---------- */
/* time (seconds since the day began at 04:00, four letters of base 36) · kind · grade · word · '.' · seconds it took ·
   '.' · days since it was last right (left out when it never was) · '+' when it was written on the screen's pad.
   The grade is 1 missed, 2 shaky, 3 right, 4 easy, x taken back; for a word shown ('n') or written cold ('c') it is
   the number of its characters that were new, and for practice ('o', js/again.js) 0 says that the word was shown. A course word is its number in base 36, any other name follows a '~'. */
function sdTok(o){
  const id=/^w\d+$/.test(o.id)?(+o.id.slice(1)).toString(36):'~'+String(o.id||'').replace(/[.,+~]/g,'_');
  return Math.max(0,Math.min(1679615,o.t)).toString(36).padStart(4,'0')+o.k+o.g+id+'.'+Math.max(0,Math.round(o.s||0)).toString(36)+(o.gap>=0&&o.gap!==null?'.'+o.gap.toString(36):'')+(o.pad?'+':'');
}
const SD_TOK=/^([0-9a-z]{4})(.)(.)([^.]*)\.([0-9a-z]*)(?:\.([0-9a-z]+))?(\+)?$/;
function sdUntok(x){
  const m=SD_TOK.exec(x); if(!m)return null;
  return {t:parseInt(m[1],36),k:m[2],g:m[3],id:m[4][0]==='~'?m[4].slice(1):'w'+parseInt(m[4],36),s:parseInt(m[5]||'0',36),gap:m[6]===undefined?-1:parseInt(m[6],36),pad:!!m[7]};
}
/* the answers of one day, both devices together, in the order they were given; those taken back are left out */
function sdAnswers(rec){
  const out=[]; for(const dv in ((rec||{}).a||{}))String(rec.a[dv]||'').split(',').forEach(x=>{const o=x&&sdUntok(x);if(o&&o.g!=='x'){o.dv=dv;out.push(o);}});
  return out.sort((a,b)=>a.t-b.t);
}

/* an answer's own name in the record of any device, and whether it has been taken back there */
const sdName=(day,o)=>o.dv+' '+day+' '+mgTokKey(sdTok(Object.assign({},o,{gap:null})));
function sdIsOut(name){const [dv,day,key]=String(name).split(' ');return String((sdDay(day).a||{})[dv]||'').split(',').some(x=>x[5]==='x'&&mgTokKey(x)===key);}
/* was the word shown to him on that day, in practice or to be learned (before `at`, ms)? */
let SD_SHOWN=null;
function sdShown(id,day,at){
  const A=sdDay(day).a; if(!A)return false; const key=day+Object.values(A).join('|');
  if(!SD_SHOWN||SD_SHOWN.key!==key){const first={};sdAnswers({a:A}).forEach(o=>{if((o.k==='o'||o.k==='n')&&first[o.id]===undefined)first[o.id]=o.t;});SD_SHOWN={key,first};}
  const t=SD_SHOWN.first[id]; return t!==undefined&&(!at||tmMs(day)+t*1000<at);
}
/* for knNext (js/know.js), on a card that is not written: today when the word was shown today, so that reading it proves no gap */
const sdSeen=id=>sdShown(id,tmToday())?tmToday():'';

/* ---------- a day, added up ---------- */
const sdMsOf=x=>Object.values(x.t||{}).reduce((a,b)=>a+b,0);   /* a session's time */
/* {min: minutes studied, paper: minutes put in by hand, nc, nw, w, a, sess: sessions with an answer or a minute in them, t: ms by kind} */
function sdSum(rec){
  const o={min:0,paper:0,nc:0,nw:0,w:0,a:0,sess:0,t:{}}; let ms=0;
  ((rec||{}).s||[]).forEach(x=>{const mine=sdMsOf(x);for(const k in (x.t||{}))o.t[k]=(o.t[k]||0)+x.t[k];ms+=mine;if(mine>=60000||x.a)o.sess++;o.nc+=x.nc||0;o.nw+=x.nw||0;o.w+=x.w||0;o.a+=x.a||0;});
  ((rec||{}).p||[]).forEach(x=>{if(!x.x)o.paper+=x.m||0;});
  o.min=Math.round(ms/60000); return o;
}
/* minutes said as a person would: 35 min · 1 h · 4 h 10 min */
function sdDur(min){min=Math.round(min);const h=Math.floor(min/60),m=min%60;return (h?h+' h'+(m?' ':''):'')+(m||!h?m+' min':'');}

/* ---------- his pace ---------- */
/* Three kinds, kept apart: a new character (everything its word took on the day it was met, divided by the characters
   that were new in it), a new word made of characters he has met (the same, for the word), and a write of a word he
   knows. Each is his own once enough of them are timed; until then a figure to start from: his own six minutes a new
   character, a minute a new word, fifteen seconds a write. The slowest and the quickest tenth are left out. */
const SD_START={nc:360,mw:60,w:15}, SD_MIN={nc:10,mw:10,w:20}, SD_LAST={nc:60,mw:60,w:200};
/* what each cost, oldest first: nc and mw [{id, day, s, c}] (c: how many new characters), w [{id, day, s}] */
function sdCosts(days,from){
  const out={nc:[],mw:[],w:[]};
  Object.keys(days||{}).sort().forEach(day=>{
    if(from&&day<from)return; const met={};
    sdAnswers(days[day]).forEach(o=>{
      if(o.k==='n'){if(o.s>0)met[o.id]={id:o.id,day,s:o.s,c:+o.g||0,done:0};else delete met[o.id];}   /* 0: not timed (sdAnswer) */
      else if(o.k==='p'&&met[o.id]){met[o.id].s+=o.s;met[o.id].done=1;}
      else if(o.k==='w'&&o.s>0)out.w.push({id:o.id,day,s:o.s});
    });
    for(const id in met)if(met[id].done&&met[id].s>0)out[met[id].c?'nc':'mw'].push(met[id]);
  });
  return out;
}
/* seconds each, the outer tenths left out: [{s, c}] → Σs / Σc */
function sdMean(xs){
  const b=xs.slice().sort((p,q)=>p.s/(p.c||1)-q.s/(q.c||1)), cut=Math.floor(b.length/10), m=b.slice(cut,b.length-cut);
  const c=m.reduce((a,x)=>a+(x.c||1),0); return c?m.reduce((a,x)=>a+x.s,0)/c:0;
}
function sdPaceOf(costs){
  const one=k=>{const L=costs[k].slice(-SD_LAST[k]), n=L.reduce((a,x)=>a+(k==='nc'?x.c:1),0), own=n>=SD_MIN[k];return {n,own,s:own?sdMean(k==='nc'?L:L.map(x=>({s:x.s,c:1}))):SD_START[k]};};
  return {nc:one('nc'),mw:one('mw'),w:one('w')};
}
/* the same by how many strokes the new character has, for the groups with at least five timed */
const SD_STROKES=[[1,9,'under 10 strokes'],[10,14,'at 10 to 14'],[15,99,'at 15 or more']];
function sdPaceBy(costs,strokes){
  return SD_STROKES.map(([lo,hi,t])=>{const L=costs.nc.filter(x=>{const n=strokes(x.id);return n>=lo&&n<=hi;}).slice(-SD_LAST.nc), n=L.reduce((a,x)=>a+x.c,0);return {t,n,s:sdMean(L)};}).filter(x=>x.n>=5);
}

/* ---------- what his time gets him ---------- */
/* how many seconds until every word of `ids` is ready on `day` (written right on two different days, and still fresh
   then): r = sdPaceOf, chars(id) = how many of its characters are new */
function sdNeed(cards,ids,r,chars,day){
  let s=0; ids.forEach(id=>{
    const t=tmOf(cards,id);
    if(!t){const c=chars(id);s+=(c?c*r.nc.s:r.mw.s)+r.w.s;return;}
    if(tmReadyOne(cards[id+':prod'],day))return;
    s+=r.w.s*Math.max(1,2-(t.n||0));
  });
  return s;
}
/* The days from today to the eve of a dated set played forward on a copy of the cards, card by card, in the order the
   sitting asks them (tmNext: new words shown a few at a time and then written, so a day that ends in between leaves some
   shown and not written), every one written right. o = {min: minutes a day, or nc: new characters a day, used: seconds
   already studied today, usedNc: new characters already met today}. The day's plan is made once and its lists are worked
   down here, as the sitting would find them; it is made again only when they are empty. Answers how many words of the
   set would have been written by its day (on), and how many would be ready (rd). */
function sdPlay(T,M,cards,hard,today,ev,o,r,chars){
  const C={}; for(const k in cards)if(/:prod$/.test(k)&&M.of[k.slice(0,-5)])C[k]=JSON.parse(JSON.stringify(cards[k]));
  for(let n=tmNum(today);n<tmNum(ev.day);n++){
    const day=tmStr(n), now=tmMs(day)+12*3600000, first=day===today;
    let left=o.min?o.min*60-(first?o.used||0:0):Infinity, got=first?o.usedNc||0:0, p=null, did=1;
    while(left>0){
      if(!p){if(!did)break;p=tmPlanOn(T,M,C,hard,day);did=0;}
      const x=tmNext(p,!!o.nc&&got>=o.nc); if(!x){p=null;continue;}
      did=1; let g=null, it=null;
      if(x.kind==='again')it=p.again.splice(p.again.findIndex(z=>z.id===x.id),1)[0];
      else for(const y of p.groups){const L=y[x.kind==='new'?'fresh':x.kind], i=L.findIndex(z=>z.id===x.id);if(i>=0){g=y;it=L.splice(i,1)[0];break;}}
      if(x.kind==='new'){
        const c=chars(x.id); left-=Math.max(0,(c?c*r.nc.s:r.mw.s)-r.w.s); got+=c;
        tmLearn(C,x.id,day,now); g.pend.push(Object.assign(it,{kind:'pend',f:day})); g.asking=false;
      }else{
        left-=r.w.s; tmGrade(T,M,C,x.id,3,day,now); if(x.kind==='pend'&&it.f===day)g.asking=true;
      }
    }
  }
  return {rd:tmReady(C,ev.ids,ev.day),on:ev.ids.filter(id=>(tmOf(C,id)||{}).l).length};
}

/* ============ WHAT IS NEW IN A WORD ============ */
/* A character is new in the first set of the course that uses it (a person's name does not count: those are not
   written). Hard is a character of fifteen strokes or more as Taiwan writes it, or one with a part that no earlier
   lesson has used. Both are read off the course, so they are the same on every device and every day. */
let SD_FIRST=null;
const sdHan=s=>[...new Set([...String(s||'').split('（')[0]].filter(c=>/\p{Script=Han}/u.test(c)))];
function sdFirst(){
  if(SD_FIRST)return SD_FIRST; const ch={}, part={}, ex={};
  const of=c=>(COMPONENTS[c]||{}).d||[], down=(c,to,seen)=>{if(seen.has(c))return;seen.add(c);to(c);of(c).forEach(x=>down(x,to,seen));};
  WORDS.forEach(w=>{if(isName(w))return;const at=w.l*2+(dlgOf(w.id)===2?1:0);sdHan(w.t).forEach(c=>{if(ch[c]===undefined||at<ch[c])ch[c]=at;});});
  Object.keys(ch).sort((a,b)=>ch[a]-ch[b]).forEach(c=>{const l=ch[c]>>1;down(c,x=>{if(part[x]===undefined||l<part[x])part[x]=l;},new Set());of(c).forEach(x=>{if(x!==c)(ex[x]=ex[x]||[]).push(c);});});
  return SD_FIRST={ch,part,ex,hard:{}};
}
const sdStrokes=c=>(COMPONENTS[c]||{}).n||0;
/* the characters the course first uses in this word's lesson, and in its set */
function sdOfLesson(w){const F=sdFirst().ch;return sdHan(w.t).filter(c=>F[c]>>1===w.l);}
function sdHardChar(c,l){const P=sdFirst().part;return sdStrokes(c)>=15||((COMPONENTS[c]||{}).d||[]).some(x=>P[x]===l);}
function sdHard(w){
  if(!w||!w.l)return false; const H=sdFirst().hard; if(H[w.id]===undefined)H[w.id]=sdOfLesson(w).some(c=>sdHardChar(c,w.l));
  return H[w.id];
}
/* the characters he meets for the first time by learning this word now: new in its lesson, and in no other word of the
   lesson he has started. A word of My words: in no lesson so far and in none of the others started there. */
function sdNewChars(id){
  const w=tmW(id); if(!w)return [];
  if(w.mine){const F=sdFirst().ch, live=shLesson(), had=new Set(tmOwn().filter(x=>x!==id).flatMap(x=>sdHan((tmW(x)||{}).t)));return sdHan(w.t).filter(c=>!(F[c]>>1<=live)&&!had.has(c));}
  if(!tmHas(id))return [];
  const cs=sdOfLesson(w); if(!cs.length)return cs;
  const had=new Set(); (LESSON_WORDS[w.l]||[]).forEach(x=>{if(x.id!==id&&tmWordSt(x.id))sdHan(x.t).forEach(c=>had.add(c));});
  return cs.filter(c=>!had.has(c));
}
/* what is in a dated set: its new characters, how many of them are in a word he has started, and how many of its words
   hold none. For a lesson's test the whole lesson. */
function sdInSet(ev){
  const F=sdFirst().ch, lo=ev.l*2+(ev.kind==='d2'?1:0), hi=ev.l*2+(ev.kind==='d1'?0:1), all=new Set(), got=new Set(); let old=0;
  ev.ids.forEach(id=>{const w=tmW(id), cs=sdHan(w.t).filter(c=>F[c]>=lo&&F[c]<=hi);if(!cs.length)old++;const on=!!tmWordSt(id);cs.forEach(c=>{all.add(c);if(on)got.add(c);});});
  return {chars:all.size,got:got.size,old};
}
/* the parts of a hard word's new characters: the ones he knows plain, each with a character he knows it from, the new one marked */
function sdParts(w){
  const F=sdFirst(), cs=(w.mine?sdNewChars(w.id):sdOfLesson(w)).filter(c=>((COMPONENTS[c]||{}).d||[]).length);
  const lim=w.l||shLesson()+1;
  return cs.map(c=>`<div class="sd-parts"><b class="zh">${esc(c)}</b><span class="small muted">${sdStrokes(c)} strokes</span>${COMPONENTS[c].d.map(p=>{
    const known=F.part[p]<lim, from=known&&(F.ex[p]||[]).filter(x=>x!==c&&F.ch[x]>>1<lim)[0];
    return `<span class="sd-part${known?'':' new'}"><b class="zh">${esc(p)}</b><i>${known?(from?'in <span class="zh">'+esc(from)+'</span>':'known'):'new'}</i></span>`;}).join('')}</div>`).join('');
}

/* ============ THE CLOCK ============ */
/* No timer runs. At every touch or key the time since the last one is study if a study screen was showing: all of it up
   to ten minutes while a new word is being learned, up to three on any other card (he writes on paper, and the phone
   locks itself meanwhile). After a longer silence on a card that is written, the app asks once whether to count all of
   it or none; unanswered, the ten or three minutes stand. The app closed on such a card (a phone does it by itself) is
   a silence too: it is asked about when he opens it again, and nothing of it counts unless he says so. A silence of
   ninety minutes (thirty where nothing is written), or a new day, ends the session, and the next touch starts another
   (in the sitting, with the same amount). The time belongs to the next answer. */
const SD_LEARN=10*60000, SD_CARD=3*60000, SD_AWAY=30*60000, SD_LONG=90*60000, SD_LIVE='zika_session';
const SD={live:null,last:0,at:0,to:0,re:0,k:'',pend:0,paused:false,ask:null,over:0,out:'',back:{}};
/* `last`: the last touch of any kind. `at`: the last touch on a study screen; how long he is away is counted from it.
   `to`: where what counts ends, which is where a session ends that is not gone on with: that touch, or, after a silence
   longer than such a screen may take, the end of the part of it that stands. `re`: when he came back after one: a
   minute of looking and tapping (Finish, Pause, a tab) without an answer is not going on, and moves `to` by no more than
   those seconds.
   `out`: the word whose time is not known
   whole (left half way, or a silence taken out of it): its answer is kept with 0 seconds, which means not timed, and
   never enters his pace. `back`: what each answer taken back in this session took, by its kind and word: the answer
   given in its place gets those seconds too (0: that one was not timed, so neither is this one) */
const sdHand=k=>k==='n'||k==='m'||k==='w'||k==='p';   /* the kinds he writes on paper for */
/* which kind of study is on the screen now, '' when none is */
function sdScreen(){
  if(SD.paused)return '';
  if(view==='rev'){
    if(TS.on)return !TS.cur?'':TS.kind==='read'?'r':TS.src==='again'?laTime():TS.kind==='new'||TS.kind==='pend'?sdWordKind(TS.cur):'w';
    return cur?'r':'';
  }
  if(view==='gram')return 'g';   /* reading a grammar point is study too */
  if(view==='drill'&&drillMode==='reh'&&(RH.phase==='mark'||RH.phase==='ask'))return 'w';   /* checking what he wrote */
  if(view==='lib'||!bootBusy())return '';
  if(view==='my')return !MY.cur?'':/:prod$/.test(MY.cur)?'w':/:lis$/.test(MY.cur)?'l':'r';
  return {dict:'w',reh:'w',slip:'w',mtest:'w',sn:'s',usage:'s',speak:'s',wp:'g',listen:'l',tocfl:T.run&&T.run.s==='r'?'r':'l',tone:'l',tcoach:'l'}[drillMode]||'r';
}
/* a new word's time goes to the new characters when it holds one: as it was when the word was shown today, else as it is now */
function sdWordKind(id){
  const had=sdAnswers(sdDay(tmToday())).filter(o=>o.k==='n'&&o.id===id).pop();
  return (had?+had.g:sdNewChars(id).length)?'n':'m';
}
/* the days of the record, and one of them ({} when nothing is kept for it) */
function sdDays(){if(!S.study||!S.study.days)S.study={v:1,days:{}};return S.study.days;}
function sdDay(day){return sdDays()[day]||{};}
function sdMine(day){const D=sdDays();return D[day]=D[day]||{};}
const sdMs=()=>{const L=SD.live;return L?Object.values(L.t).reduce((a,x)=>a+x,0)+SD.pend:0;};

/* `as`: the session it goes on from (the same kind, the same words), or {o, sc} (js/refresh.js) */
function sdBegin(ch,at,as){
  const o=as&&as.o||'', sc=as&&as.sc||''; sdEnd(); const now=at||Date.now();
  SD.live={s:now,e:now,day:tmToday(),dv:DEVICE.id,ch:ch||'',t:{},nc:0,nw:0,w:0,a:0,f:{ms:0,nc:0},r0:sdReady()};
  if(o)SD.live.o=o; if(sc)SD.live.sc=sc;
  SD.k=''; SD.pend=0; SD.at=SD.to=now; SD.re=0; SD.over=0; SD.paused=false; SD.back={}; sdAskShow(null);
}
/* the session closed: what is in it is stored already, but for the time since the last answer */
function sdEnd(quiet){if(!SD.live)return;sdFlush(quiet);SD.live=null;SD.k='';SD.paused=false;sdAskShow(null);if(!quiet)try{store.removeItem(SD_LIVE);}catch(e){}}
/* the deck is another one now (Reset, Import, Restore): the session open on the old one is not carried into it */
function sdDrop(){SD.live=null;SD.k='';SD.pend=0;SD.paused=false;sdAskShow(null);try{store.removeItem(SD_LIVE);}catch(e){}}
/* time that no answer has taken goes to the kind of screen it was spent on (`quiet`: into the record, not yet stored) */
function sdFlush(quiet){
  const L=SD.live; if(!L||!(SD.pend>0)||!SD.k)return;
  if(SD.pend<3000&&!L.a&&!Object.keys(L.t).length){SD.pend=0;return;}   /* a page looked at for a moment is no session */
  if(SD.pend>5000&&TS.on&&TS.cur)SD.out=TS.cur;
  if(SD.ask&&!SD.ask.tok)SD.ask.put=1;            /* the silence asked about is in the session now */
  L.t[SD.k]=(L.t[SD.k]||0)+SD.pend; SD.pend=0; L.e=Math.max(L.e,SD.to); sdPut(); if(!quiet)save();
}
/* `quiet`: the touch is on the question itself, which must not be changed under the finger */
function sdTouch(now,quiet){
  now=now||Date.now(); const k=sdScreen(), was=SD.last||now, gap=Math.max(0,now-was); SD.last=now;
  if(!k)return;
  const most=view==='rev'&&TS.on&&(TS.kind==='new'||TS.kind==='look')?SD_LEARN:SD_CARD, hand=sdHand(k), L=SD.live;
  const over=(L?now-SD.at:gap)>=(hand?SD_LONG:SD_AWAY);   /* two hours in the Library are away from study too */
  if(L&&quiet&&(over||L.day!==tmToday())){SD.last=was;return;}   /* the question is answered first, in the session it is about; the next touch starts another */
  if(!L||L.day!==tmToday()||over){
    if(L&&!over&&SD.k===k){SD.pend+=Math.min(gap,most);SD.to=was+Math.min(gap,most);}   /* the day turned while he was on this card: the time is the old day's */
    const first=!L&&!over;   /* no session yet, and the time since the last touch was spent on this screen */
    {const same=L&&view==='rev'&&TS.on;sdBegin(same?L.ch:'',first?was:now,same?L:null);} if(!first&&TS.on&&TS.cur)SD.out=TS.cur; SD.k=k;
    if(!first)return;
  }else if(SD.k&&SD.k!==k)sdFlush();
  const no=SD.to; SD.k=k; SD.at=now; SD.pend+=Math.min(gap,most);
  if(gap>most){SD.to=was+most;SD.re=now;}
  else if(now-SD.re>=60000)SD.to=now;
  else{const q=SD.ask;if(q&&q.to===SD.to){q.to+=gap;q.no+=gap;q.yes+=gap;}SD.to+=gap;}   /* back, and not yet going on: the seconds of it lie at the end of what counts */
  if(hand&&gap>most&&!quiet)sdAskShow(sdSilence(gap,most,TS.on&&TS.cur||'',no));
}
/* a study screen left for another tab */
function sdLeave(){sdFlush();SD.k='';SD.paused=false;sdHold();}
/* "Were you still studying?": every minute of the silence, or none of it. {gap, kept: how much of it stands meanwhile, k:
   the kind of time, id: the word, tok: the answer given since, which has the time already, put: 1 when the time went into
   the session without an answer, f: where the amount he chose was counted from, e: where the session ended when it was
   asked, to: where what counts ends meanwhile, no and yes: where it ends with each answer}. It is corrected wherever it
   is. The question comes and goes a moment after the touch that caused it, above the page and not on it: that touch does
   what it was meant to do. Its own buttons take it away at once. */
function sdSilence(gap,kept,id,no){const L=SD.live;return {gap,kept,k:SD.k,id,tok:'',put:0,f:L.f.ms,e:L.e,to:SD.to,no,yes:Date.now()};}
function sdAskShow(a,now){SD.ask=a;if(now)sdAskDraw();else setTimeout(sdAskDraw,400);}
function sdAskDraw(){
  const a=SD.ask; let el=document.getElementById('sdAsk');
  if(!a){if(el)el.remove();return;}
  if(!el){el=document.createElement('div');el.id='sdAsk';el.className='sd-ask';el.setAttribute('role','status');const v=document.getElementById('vHome');v.parentNode.insertBefore(el,v);}
  el.innerHTML=`<span>Were you still studying?</span><span class="sd-ask-b"><button class="btn sm ghost" onclick="sdAskSay(1)">Count ${Math.round(a.gap/60000)} minutes</button><button class="btn sm ghost" onclick="sdAskSay(0)">Leave it out</button></span>`;
}
function sdAskSay(yes){
  const a=SD.ask, L=SD.live; if(!a)return; sdAskShow(null,1); if(!L)return;
  const d=yes?a.gap-a.kept:-a.kept;
  if(L.f.ms!==a.f)L.f.ms=Math.max(0,L.f.ms+d);   /* Keep going was tapped since: it counts from after the silence */
  L.x=(L.x||0)+1;                                /* put right: in a merge it wins over the copies sent before (mgStudy) */
  if(SD.to===a.to){SD.to=yes?a.yes:a.no;L.e=Math.max(a.e,SD.to);if(yes)SD.at=Math.max(SD.at,a.yes);else if(!sdScreen())SD.at=a.no;}   /* nothing studied since: the session ends where the silence began, or where it ended, and he is away from there on */
  if(a.tok||a.put){
    L.t[a.k]=Math.max(0,(L.t[a.k]||0)+d); if(a.tok)sdEdit(a.tok,o=>{o.s=yes&&o.s?Math.max(0,o.s+Math.round(d/1000)):0;}); sdPut(); save();
  }else{
    SD.pend=Math.max(0,SD.pend+d); if(!yes)SD.out=a.id;
    if(!SD.paused&&!sdScreen()){SD.k=SD.k||a.k;sdFlush();}   /* asked away from the card: it goes in now */
  }
  if(view==='home'||view==='brain')shRepaint();
  else if(view==='rev'&&TS.on&&!TS.cur){if(SD.over==='goal'&&!sdGoal()){SD.over=0;tmSitNext();}else tmSitRender();}   /* the last screen says the minutes; with them left out the amount may not be reached */
}
/* back after Pause or on the last screen: the same session, or another with the same amount when he was away for ninety minutes */
function sdBack(){const L=SD.live, now=Date.now(), gone=!!L&&now-SD.at>=SD_LONG;if(gone){sdBegin(L.ch,0,L);if(TS.on&&TS.cur)SD.out=TS.cur;}SD.last=SD.at=SD.re=now;return gone;}
function sdPause(on){
  if(on){sdTouch();SD.paused=true;sdHold();}else{SD.paused=false;sdBack();}
  if(view==='rev'&&TS.on)tmSitRender();
}

/* ---------- the record written ---------- */
/* One answer. k: SD_ANS; id: the word (or 'g:…' for a grammar point); g: 1 to 4. o: {b: the kind of time it belongs to,
   when the screen does not say, gap: days since it was last right, when that is known, run: many are marked at once at
   the end of a run (the rehearsal, a TOCFL set): the time is the session's, and none of them is timed; nor is a word
   written inside a dictated sentence (b 's'), or his pace would be a sentence's, pad: written on
   the screen}. Call it before the card changes:
   what was new in a word, and how long ago it was right, are read from the card as it was. Answers the name of the
   record, for sdUndo. */
function sdAnswer(k,id,g,o){
  o=o||{}; txSnap(); sdTouch(); cpAsk(); const now=Date.now();
  if(!SD.live)sdBegin('',now);
  const L=SD.live, word=k==='n'||k==='c', nc=word?sdNewChars(id).length:0;
  const b=o.b||(word?(nc?'n':'m'):k==='p'?sdWordKind(id):k==='w'||k==='a'?'w':SD.k||{r:'r',l:'l',t:'l',s:'s',g:'g'}[k]);
  const ms=SD.pend, ref=(word?'n':k)+id, was=SD.back[ref], whole=!o.run&&o.b!=='s'&&SD.out!==id&&was!==0; SD.pend=0; SD.k=b; SD.out='';
  L.t[b]=(L.t[b]||0)+ms; if(k!=='o'||+g)L.a++; if(word){L.nw++;L.nc+=nc;} if(k==='p'||k==='w'||k==='c')L.w++;
  L.e=SD.at=SD.to=now; SD.re=0; L.day=tmToday();
  const rec=sdMine(L.day), A=rec.a=rec.a||{}, keys=new Set(String(A[DEVICE.id]||'').split(',').map(mgTokKey));
  const gap=o.gap!==undefined?o.gap:word?-1:knSince(knGet(id,'w'),tmToday());
  const it={t:Math.floor((now-tmMs(L.day))/1000),k,g:word?Math.min(9,nc):g,id,s:whole?ms/1000+(was||0):0,gap:gap>=0?gap:null,pad:!!o.pad};
  let tok=sdTok(it); while(keys.has(mgTokKey(tok))){it.t++;tok=sdTok(it);}   /* the same word again within the second, after an undo */
  A[DEVICE.id]=A[DEVICE.id]?A[DEVICE.id]+','+tok:tok;
  const name=L.day+' '+mgTokKey(tok);
  if(SD.ask&&!SD.ask.tok&&!SD.ask.put){SD.ask.tok=name;SD.ask.k=b;}
  delete SD.back[ref]; sdPut(); save(); return name;   /* stored by itself: a drill that changes no card has nothing else to save (save() writes once a tap) */
}
/* A write in class with the teacher's mark on it (js/marks.js): an answer like any other, but of no session, and with no
   time, since the clock did not see it. On a day gone by it stands at noon. Answers its name, for sdEdit. */
function sdClass(day,id,g){
  const today=tmToday(), k=knGet(id,'w'), gap=k&&k.y&&k.y<=day?knSince(k,day):null, rec=sdMine(day), A=rec.a=rec.a||{};
  const it={t:day===today?Math.floor((Date.now()-tmMs(day))/1000):8*3600,k:'e',g,id,s:0,gap}, keys=new Set(String(A[DEVICE.id]||'').split(',').map(mgTokKey));
  let tok=sdTok(it); while(keys.has(mgTokKey(tok))){it.t++;tok=sdTok(it);}   /* saved again after an undo */
  A[DEVICE.id]=A[DEVICE.id]?A[DEVICE.id]+','+tok:tok; return day+' '+mgTokKey(tok);
}
/* change one answer of this device's in place */
function sdEdit(name,f){
  const [day,key]=String(name).split(' '), A=sdDay(day).a; if(!A||!A[DEVICE.id])return null; let got=null;
  A[DEVICE.id]=A[DEVICE.id].split(',').map(x=>{if(got||mgTokKey(x)!==key)return x;const o=sdUntok(x);if(!o)return x;got=Object.assign({},o);if(o.gap<0)o.gap=null;f(o);return sdTok(o);}).join(',');
  return got;
}
/* time spent on a word after its answer (a miss traced and written again on the pad) is that answer's */
function sdAlso(name){
  const L=SD.live, ms=SD.pend; if(!L||!name||!SD.k||!(ms>0))return;
  L.t[SD.k]=(L.t[SD.k]||0)+ms; SD.pend=0; L.e=Math.max(L.e,SD.to); sdEdit(name,o=>{if(o.s)o.s+=Math.round(ms/1000);}); sdPut(); save();
}
/* an answer taken back: marked, and no longer counted in its session, open or closed; the time it took stays */
function sdUndo(name){
  if(!name)return; const o=sdEdit(name,x=>{x.g='x';}), day=String(name).split(' ')[0]; if(!o||o.g==='x')return;
  SD.back[(o.k==='c'?'n':o.k)+o.id]=SD.ask&&SD.ask.tok===name?0:o.s;
  const at=tmMs(day)+o.t*1000, L=SD.live, open=!!L&&at>=L.s-1000, x=open?L:(sdDay(day).s||[]).filter(y=>y.dv===DEVICE.id&&at>=y.s-1000).pop();
  if(x){x.x=(x.x||0)+1; if(o.k!=='o'||+o.g)x.a--; if(o.k==='n'||o.k==='c'){x.nw--;x.nc-=+o.g||0;} if(o.k==='p'||o.k==='w'||o.k==='c')x.w--;}
  if(open)sdPut(); save();
}
/* the session into its day's list (found by its device and start: a merge or an undo may have put the list back) */
function sdPut(){
  const L=SD.live; if(!L)return; const rec=sdMine(tmDay(L.s)), list=rec.s=Array.isArray(rec.s)?rec.s:[];
  const i=list.findIndex(x=>x.dv===L.dv&&x.s===L.s), t={}; for(const k in L.t)if(L.t[k])t[k]=Math.round(L.t[k]);
  const ent={s:L.s,e:L.e,dv:L.dv,ch:L.ch,t,nc:L.nc,nw:L.nw,w:L.w,a:L.a}; if(L.o)ent.o=L.o; if(L.x)ent.x=L.x;
  if(i<0&&!L.a&&!Object.keys(t).length)return;            /* nothing in it yet */
  if(i>=0)list[i]=ent; else list.push(ent);
  const D=sdDays(), keep=tmAdd(tmToday(),-SD_KEEP); for(const d in D)if(d<keep)delete D[d];
  sdHold();
}
/* the open session, kept on this device so that a reload or a closed app goes on with it: time on a word half learned
   with it. At start-up nothing may be saved before the room has been heard (js/boot.js), so an old one is closed quietly:
   its last minutes go into the record in memory and are stored with the next change. */
function sdHold(){try{if(SD.live)store.setItem(SD_LIVE,JSON.stringify({live:SD.live,last:SD.last,at:SD.at,to:SD.to,k:SD.k||sdScreen(),pend:SD.pend,on:sdScreen()?1:0,id:TS.on&&TS.cur||'',over:SD.over,ask:SD.ask}));}catch(e){}}
function sdLoad(){
  const now=Date.now(); let h=null; try{h=JSON.parse(store.getItem(SD_LIVE)||'null');}catch(e){}
  if(h&&h.live&&h.live.dv===DEVICE.id){
    SD.live=h.live; SD.last=h.last||now; SD.at=h.at||SD.last; SD.to=h.to||SD.at; SD.k=h.k||''; SD.pend=h.pend||0; SD.over=h.over||0; sdPut();   /* what Today showed the last time is in the record again, if it was closed before anything was saved */
    const gap=Math.max(0,now-SD.last);   /* a clock set back takes no minutes away */
    if(h.live.day!==tmToday()||now-SD.at>=SD_LONG)sdEnd(true);
    else if(h.on&&SD.k&&gap<=SD_CARD){SD.pend+=gap;SD.last=SD.at=SD.to=now;SD.out=h.id||'';sdFlush(true);}   /* as long as any card may take */
    else if(h.on&&sdHand(SD.k)){SD.out=h.id||'';sdAskShow(sdSilence(gap,0,SD.out,SD.to));}
    if(gap>SD_CARD)SD.re=now;
    if(SD.live&&!SD.ask&&h.ask)sdAskShow(h.ask);   /* closed again without an answer: it is asked again */
  }
  SD.last=now;
}

/* ============ HIS AMOUNT ============ */
/* What he chose the last time (`S.settings.goal`): minutes, new characters, or until he stops. It is remembered and
   never set for him; thirty minutes stands on the button until he has chosen once. */
const SD_CHOICES=[['m10','10 minutes'],['m20','20 minutes'],['m30','30 minutes'],['m45','45 minutes'],['m60','60 minutes'],['c5','5 new characters'],['c10','10 new characters'],['c15','15 new characters'],['free','Until I stop']];
function sdChoice(){const g=S.settings.goal;return SD_CHOICES.some(x=>x[0]===g)&&!(g[0]==='c'&&sdWhat()==='read')?g:'m30';}   /* Refresh has no new characters to count */
/* what Start studies (`S.settings.what`, js/refresh.js): new words, writes and a quarter of Refresh (the default), writes only, or
   Refresh only. Before the first 聽寫 is behind there is nothing to refresh, and it is writes only. */
const SD_WHAT=[['both','Both'],['write','Write only'],['read','Refresh only']];
function sdWhat(){const w=S.settings.what;return !rfAny()?'write':w==='write'||w==='read'?w:'both';}
const sdChoiceName=g=>(SD_CHOICES.find(x=>x[0]===g)||SD_CHOICES[2])[1];
/* a session begun with Start and not finished: Start goes on with it */
function sdOpen(){const L=SD.live;return !!(L&&L.ch&&!SD.over&&L.day===tmToday()&&Date.now()-SD.at<SD_LONG);}
/* the sitting starts: a session begun today with Start goes on, otherwise a new one with the last choice. `src` is 'write' or
   'read' when he asked for that section of Review by name; `sc`: which words Refresh is over */
function sdStart(src,sc){
  if(sdOpen()&&src!=='read'&&!(src==='write'&&SD.live.o==='r')){SD.last=SD.at=SD.re=Date.now();SD.paused=false;if(sdGoal()==='over')sdMore();return;}   /* his minutes ran out on the card he left open: Carry on is another round of them */
  const w=sdWhat(), o=src==='read'||!src&&w==='read'?'r':w==='both'?'':'w';
  sdBegin(src==='read'?rfPref().g:sdChoice(),0,{o,sc:o==='r'?sc||'all':''}); SD.last=Date.now();
}
/* does Start bring a card? The same choice as sdStart's: the open session as it is, or a new one with what he chose.
   `waits`: is there a write today */
function sdCan(waits){
  const L=sdOpen()?SD.live:null, w=sdWhat(), o=L?L.o:w==='read'?'r':w==='both'?'':'w';
  return o==='r'?!!rfNext(false,L&&L.sc):waits||!o&&(L?L.ch:sdChoice())[0]!=='c'&&!!rfNext(true);
}
/* '' go on; 'drain' the characters chosen are met: write the ones shown, show no more; 'over' the time is up */
function sdGoal(){
  const L=SD.live; if(!L||!L.ch||L.ch==='free')return ''; const n=+L.ch.slice(1);
  if(L.ch[0]==='m')return sdMs()-L.f.ms>=n*60000?'over':'';
  return L.nc-L.f.nc>=n?'drain':'';
}
/* the same amount again, from here */
function sdMore(){const L=SD.live;if(!L)return;if(!sdBack())L.f={ms:sdMs(),nc:L.nc};SD.over=0;sdHold();}
/* how far the session is: {frac, line}; the line is empty while he learns a new word against the clock */
function sdProgress(){
  const L=SD.live; if(!L)return {frac:0,line:''}; const n=+L.ch.slice(1), min=Math.floor((sdMs()-L.f.ms)/60000), nc=L.nc-L.f.nc;
  if(L.ch[0]==='c')return {frac:Math.min(1,nc/n),line:`${Math.min(n,nc)} of ${n} new characters`};
  if(TS.kind==='new')return {frac:0,line:''};
  if(L.ch[0]==='m')return {frac:Math.min(1,min/n),line:`${Math.min(n,min)} of ${n} minutes`};
  return {frac:0,line:sdDur(Math.floor(sdMs()/60000))};
}
function sdChange(){
  const now=sdChoice(), of=k=>SD_CHOICES.filter(x=>x[0][0]===k).map(([g,t])=>`<button class="${g===now?'on':''}" aria-pressed="${g===now}" onclick="sdChoose('${g}')">${k==='f'?t:t.split(' ')[0]}</button>`).join('');
  const m=shHost();
  const w=sdWhat(), what=rfAny()?`<div class="lab">What</div><div class="fopts">${SD_WHAT.map(([k,t])=>`<button class="${k===w?'on':''}" aria-pressed="${k===w}" onclick="sdPick('${k}')">${t}</button>`).join('')}</div>
    <div class="small muted sd-what">${w==='both'?'New words and writing, with a quarter of the time on Refresh: flashcards of the past lessons.':w==='write'?'New words and writing.':'Flashcards of the past lessons, no writing.'}</div>`:'';
  m.innerHTML=`<div class="modal-card"><div class="sheet-h"><b>${what?'What, and how much?':'How much?'}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    ${what}<div class="lab${what?' dlab':''}">Minutes</div><div class="fopts">${of('m')}</div>${w==='read'?'':`<div class="lab dlab">New characters</div><div class="fopts">${of('c')}</div>`}<div class="fopts" style="margin-top:12px">${of('f')}</div>
    <div class="small muted br-foot">You can stop at any word, whatever you choose.</div></div>`;
  m.style.display='flex';
}
/* A choice made while a session is open is that session's too; one that is over stays over, and Start begins one with it. */
function sdChoose(g){
  S.settings.goal=g; if(sdOpen()&&!(SD.live.o==='r'&&g[0]==='c')){SD.live.ch=g;sdPut();}
  save(); shClose();
  if(view==='home')renderHome(); else if(view==='rev'&&TS.on)tmSitRender(); else if(view==='set')renderSet();
}
function sdPick(w){
  S.settings.what=w; const L=SD.live;
  if(sdOpen()){if(w==='both')delete L.o;else L.o=w==='read'?'r':'w';if(w==='read'){L.sc='all';if(L.ch[0]==='c')L.ch=sdChoice();}sdPut();}
  save(); sdChange(); if(view==='home')renderHome();
}

/* ============ WHAT THE SCREENS SAY ============ */
let SD_PACE=null;
/* his pace, kept until the deck changes: {nc, mw, w} (sdPaceOf), by: by strokes, costs */
function sdPace(){
  if(SD_PACE&&SD_PACE.v===QV)return SD_PACE.p;
  const costs=sdCosts(sdDays()), p=sdPaceOf(costs); p.costs=costs; p.by=sdPaceBy(costs,id=>{const w=tmW(id);return w?Math.max(0,...sdOfLesson(w).map(sdStrokes)):0;});
  SD_PACE={v:QV,p}; return p;
}
/* the next dated set or test after today, and how it stands: {ev, n, rd: ready, on: started} */
function sdReady(){
  let ev=null; try{ev=tmNextDated();}catch(e){} if(!ev)return null;
  return {day:ev.day,kind:ev.kind,l:ev.l,n:ev.ids.length,rd:tmReady(S.cards,ev.ids,tmToday()),on:ev.ids.filter(id=>{const t=tmWordSt(id);return t&&t.l;}).length};
}
function sdEvName(e){return e.kind==='d1'?'聽寫 1':e.kind==='d2'?'聽寫 2':e.kind==='test'?'Lesson test':'Final exam';}
/* how many new characters each word brings when the words are learned one after the other: asked word by word, in that order */
const sdCharsNext=()=>{const used=new Set();return id=>{const w=tmW(id);if(!w||!w.l)return 0;const cs=sdNewChars(id).filter(c=>!used.has(c));cs.forEach(c=>used.add(c));return cs.length;};};
/* "About 1 h 10 min more at your pace. 30 minutes a day gets you to 26 of 33 ready by Tuesday." With too little time for a
   second day's write, what gets written is said, and how much of it is ready. Kept until the deck or the choice changes. */
let SD_FACT=null;
function sdFact(ev){
  const today=tmToday(), g=sdChoice(), at=[QV,today,g,sdWhat(),ev.day,ev.kind].join(); if(SD_FACT&&SD_FACT.at===at)return SD_FACT.h;
  const r=sdPace(), T=tmGet(), M=tmM(), need=sdNeed(S.cards,ev.ids,r,sdCharsNext(),ev.day), sum=sdSum(sdDay(today)); let h='';
  if(need>0){
    const near=tmNum(ev.day)-tmNum(today)<=21;   /* further off than three weeks, what a day's amount gets is not worth working out */
    const guess=!(r.nc.own||r.w.own&&!sdInSet(ev).chars), amt=g==='free'?sdUsual():+g.slice(1);
    const o=sdToward(g,amt,ev), got=near&&o?sdPlay(T,M,S.cards,S.hard,today,ev,o,r,sdCharsNext()):null, n=ev.ids.length, by=tmWhen(ev.day,today);
    /* the bar over it says how many are ready today. A word written three days ago is not any more on the day itself, so the amount may get fewer
       ready by then: no such number is said, only one that adds to the bar. When all of them are ready now, the time is what keeps them so */
    const ready=tmReady(S.cards,ev.ids,today), on=ev.ids.filter(id=>(tmOf(S.cards,id)||{}).l).length, all=k=>k===n?'all '+n:k+' of '+n;
    const gets=!got||!got.on||ready===n?'':got.rd>=got.on||got.on===on&&got.rd>ready?`gets you to ${all(got.rd)} ready by ${by}`:got.on>on?`gets ${all(got.on)} written by ${by}${got.rd>ready?', '+got.rd+' of them ready':''}`:'';
    /* what is left of today's amount covers it: then that is the one number there is to know */
    const now=got&&got.rd===n&&o.min&&Math.round(need/60)<=Math.round((o.min*60-o.used)/60);
    /* the time is what is left until the day, not one evening's: with days between, it says so */
    const far=tmNum(ev.day)-tmNum(today)>1, more=`About ${sdDur(Math.max(1,need/60))} more at your pace${guess?' (a guess so far)':''}`, span=far?`, between now and ${by},`:'';
    h=`${more}${ready===n?`${span} keeps all ${n} ready${far?'':' for '+by}.`:now?`${span} gets all ${n} ready${far?'':' by '+by}.`:`.${gets?` ${amt} ${g[0]==='c'?'new characters':'minutes'} a day ${gets}.`:''}`}`;
  }
  SD_FACT={at,h}; return h;
}
/* the part of a day's amount that goes to writing, for sdPlay: new characters as chosen, or minutes less Refresh's part;
   null when he has chosen Refresh alone */
function sdToward(g,amt,ev){
  const w=sdWhat(), today=tmToday(), sum=sdSum(sdDay(today)); if(w==='read')return null; if(g[0]==='c')return {nc:amt,usedNc:sum.nc};
  const part=w==='both'?1-rfPart(amt,tmNum(ev.day)-tmNum(today)):1; return {min:amt*part,used:sum.min*60*part};
}
/* what he usually does on a day he studies, over the last fourteen; thirty minutes until three such days are kept */
function sdUsual(){const xs=[];for(let i=1;i<=14;i++){const m=sdSum(sdDay(tmAdd(tmToday(),-i))).min;if(m>0)xs.push(m);}return xs.length<3?30:Math.max(5,Math.round(xs.reduce((a,x)=>a+x,0)/xs.length/5)*5);}
/* the first day whose answers are in the record (v92). Before it the day's tally in S.log says whether he studied; from it
   on the record alone does, because the tally's days turn at midnight and these at 04:00 */
const sdFrom=()=>{const D=sdDays();return Object.keys(D).filter(d=>D[d].a).sort()[0]||'9';};
/* what a day's answers are counted from: the record from its first day on, the older count of graded cards before it, and
   on the first day itself, when a morning may have been studied before the record began, whichever holds more: {n, log} */
function sdCount(day,from=sdFrom()){const a=sdSum(sdDay(day)).a, l=day<=from&&S.log[day], n=l?(l.rev||0)+(l.new||0):0;return n>a?{n,log:l}:{n:a,log:null};}
/* did he study that day? */
function sdStudied(day){const s=sdSum(sdDay(day));return s.min+s.paper>0||sdCount(day).n>0;}
/* "Today 35 min · week 4 h 10 min · 9 of 14 days", one line on a phone; time on paper is in it */
function sdLine(){
  const today=tmToday(), of=d=>{const s=sdSum(sdDay(d));return s.min+s.paper;}, dow=(new Date(tmNum(today)*86400000).getUTCDay()+6)%7;
  let wk=0, n=0; for(let i=0;i<=dow;i++)wk+=of(tmAdd(today,-i)); for(let i=0;i<14;i++)if(sdStudied(tmAdd(today,-i)))n++;
  return `Today ${sdDur(of(today))} · week ${sdDur(wk)} · ${n} of 14 days`;
}

/* ---------- time on paper, put in by hand ---------- */
let SDP={m:30,l:0,d:0,n:''};
function sdPaperSheet(){SDP={m:30,l:shLesson(),d:0,n:''};sdPaperDraw();}
function sdPaperDraw(){
  const m=shHost(), today=tmToday(), day=tmAdd(today,-SDP.d), list=(sdDay(day).p||[]).filter(x=>!x.x), pick=(k,v,t)=>`<button class="${SDP[k]===v?'on':''}" aria-pressed="${SDP[k]===v}" ${k==='m'?`data-m="${v}" onclick="sdPaperMin(${v},1)"`:`onclick="SDP.${k}=${v};sdPaperKeep();sdPaperDraw()"`}>${t}</button>`;
  m.innerHTML=`<div class="modal-card" id="sdPaper"><div class="sheet-h"><b>Time on paper</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="small muted" style="margin-bottom:12px">Study away from the app. It counts in your minutes and never in your pace.</div>
    <div class="fopts">${pick('d',0,'Today')}${pick('d',1,'Yesterday')}</div>
    <div class="fopts" style="margin-top:12px">${[15,30,45,60,90].map(x=>pick('m',x,x+' min')).join('')}<input type="number" class="search sd-min" aria-label="minutes" min="1" max="600" id="sdPaperM" value="${SDP.m||''}" oninput="sdPaperMin(+this.value)"></div>
    <div class="row" style="gap:8px;margin-top:12px">${lessonPick(SDP.l,'SDP.l=v;sdPaperKeep();sdPaperDraw()')}<input class="search sd-note" id="sdPaperN" maxlength="60" placeholder="what it was" value="${esc(SDP.n).replace(/"/g,'&quot;')}"></div>
    <button class="btn big" id="sdPaperB" style="margin-top:12px" onclick="sdPaperAdd()"></button>
    ${list.length?`<div class="lab dlab">${SDP.d?'Yesterday':'Today'}</div>${list.map(x=>`<div class="drow"><span>${sdDur(x.m)} · ${esc(x.l?lnLabel(x.l):'')}${x.n?' · '+esc(x.n):''}</span><button class="xbtn" aria-label="take it out" onclick="sdPaperOut('${day}',${x.at})">✕</button></div>`).join('')}`:''}</div>`;
  m.style.display='flex'; sdPaperMin(SDP.m);
}
/* the minutes, typed or chosen: the sheet stays as it is under the finger, only the button and the choices follow */
function sdPaperMin(v,put){
  const n=SDP.m=Math.max(0,Math.min(600,Math.round(v)||0)), b=document.getElementById('sdPaperB'), i=document.getElementById('sdPaperM');
  if(v>600)i.value=n; b.textContent=n?`Add ${n} minute${n===1?'':'s'}`:'Add'; b.disabled=!n; if(put)i.value=n;
  document.querySelectorAll('#sdPaper [data-m]').forEach(x=>{const on=+x.dataset.m===n;x.className=on?'on':'';x.setAttribute('aria-pressed',on);});
}
function sdPaperKeep(){const n=document.getElementById('sdPaperN');if(n)SDP.n=n.value;}   /* what is typed outlives a redraw */
function sdPaperAdd(){
  sdPaperKeep(); if(!SDP.m)return; const day=tmAdd(tmToday(),-SDP.d), rec=sdMine(day), list=rec.p=rec.p||[];
  list.push({at:Date.now(),dv:DEVICE.id,m:SDP.m,l:SDP.l,n:SDP.n.trim()}); tmDayRefresh(); save(); shClose(); toast(sdDur(SDP.m)+' on paper added'); if(view==='home')renderHome();
}
function sdPaperOut(day,at){const list=sdDay(day).p||[], i=list.findIndex(x=>x.at===at);if(i<0)return;list[i]={at,dv:list[i].dv,x:1};tmDayRefresh();save();sdPaperKeep();sdPaperDraw();if(view==='home')renderHome();}

/* ---------- two CSV files ---------- */
/* a note that begins like a formula (= + - @) is given an apostrophe in front, or a spreadsheet would work it out */
const sdCell=v=>{let s=String(v??'');if(typeof v==='string'&&/^[=+\-@\t\r]/.test(s))s="'"+s;return /[",\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;};
const sdClock=ms=>{const d=new Date(ms), p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds());};
const sdDevice=id=>id===DEVICE.id?DEVICE.name:((S.devs||{})[id]||{}).n||id;
function sdExport(){
  const day=tmToday(), files=sdCsv().map((t,i)=>new File([t],`zika-${i?'answers':'sessions'}-${day}.csv`,{type:'text/csv'}));
  /* an app on the Home Screen cannot save a download: there the two go through the share sheet */
  if(isIOS()&&navigator.canShare&&navigator.canShare({files})){navigator.share({files}).catch(()=>{});return;}
  files.forEach((f,i)=>setTimeout(()=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);},i*400));   /* one after the other: a browser asks about two at once */
  toast('Two files: your sessions and your answers');
}
function sdCsv(){
  const D=sdDays(), ses=[['day','start','end','device','chosen','minutes','new_characters_min','new_words_min','writing_min','practice_min','reading_min','listening_min','sentences_min','grammar_min','paper_min','new_characters','new_words','words_written','answers','lesson','note','what']];
  const ans=[['day','time','device','word','pinyin','book','lesson','kind','grade','right','seconds','days_since_right','new_characters','strokes','on']], m1=x=>x?(x/60000).toFixed(1):'';
  Object.keys(D).sort().forEach(day=>{
    (D[day].s||[]).forEach(x=>{const t=x.t||{};ses.push([day,sdClock(x.s),sdClock(x.e),sdDevice(x.dv),x.ch||'',m1(sdMsOf(x)),m1(t.n),m1(t.m),m1(t.w),m1(t.p),m1(t.r),m1(t.l),m1(t.s),m1(t.g),'',x.nc,x.nw,x.w,x.a,'','',x.ch?x.o==='r'?'refresh':x.o==='w'?'write':'both':'']);});
    (D[day].p||[]).forEach(x=>{if(!x.x)ses.push([day,sdClock(x.at),'',sdDevice(x.dv),'','','','','','','','','','',x.m,'','','','',x.l?lnLabel(x.l):'',x.n||'','']);});
    sdAnswers(D[day]).forEach(o=>{
      const w=tmW(o.id), gk=/^g:/.test(o.id)&&GK_ID.exec(o.id), mi=/^m:/.test(o.id)&&(S.mis||{})[o.id.slice(2)], gp=/^g:/.test(o.id)&&GP[gk?gk[1]:o.id.slice(2)], word=o.k==='n'||o.k==='c', l=w&&w.l||gp&&gp.l||0;
      ans.push([day,sdClock(tmMs(day)+o.t*1000),sdDevice(o.dv),w?w.t:gp?gp.p.t:mi&&mi.r||o.id,w?w.p:'',l?bookOf(l):'',l?lnInBook(l):'',/^m:/.test(o.id)?'a mistake put right':gk?GK_ANS[gk[2]]:o.k==='o'&&o.g==='0'?'shown in practice':SD_ANS[o.k]||o.k,word||o.g==='0'?'':o.g,o.k==='n'||o.g==='0'&&o.k==='o'?'':o.k==='c'||+o.g>=3?1:0,o.s,o.gap>=0?o.gap:'',word?o.g:'',w?sdHan(w.t).reduce((a,c)=>a+sdStrokes(c),0)||'':'','ncpwao'.includes(o.k)&&!gp?(o.pad?'screen':'paper'):'']);});
  });
  return [ses,ans].map(rows=>'\ufeff'+rows.map(r=>r.map(sdCell).join(',')).join('\r\n')+'\r\n');   /* the mark at the front makes a spreadsheet read the characters */
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
