/* One list of his mistakes (v117). Prefix ms*. Everything he gets wrong with a sentence, and what his teacher and his tutor correct:

     caught by the app   a wrong answer in 句子 (build, fill, say it in Chinese), 句型 Which pattern?, the grammar questions and
                         改一改 Fix it. Characters stay in Your slips, and 聽一聽 and 說一說 are about hearing and sound.
     typed by him        what I said, what they said, why, who (msAddSheet); what he types is in his deck and nowhere else.

   S.mis[id] = { at, la, l, d, n, k, w, r, e, y, o, p, g, t, v, x }
     at  when the row last changed (ms): of two copies of a deck the later row wins (js/merge.js)
     la  when the mistake was last made (ms) · l  that day · d  the first day · n  how often
     k   s 句子 · f which pattern · g a grammar question · x Fix it · o a sentence of his own (js/own.js) · m typed by him
     w   what he said ('' when the app does not know) · r  the right way, several with ／ between · e  the situation, or the English
     y   why · o  who said so: c his class teacher, t his tutor, o somebody else, a Claude · v [{o, r}]  what others of them said instead
     h   1 when he has changed the row himself: a drill that catches the same one again counts it and leaves his words alone
     p   the pattern it belongs to ('' none) · g  1 while that is only the app's guess · t  u used where it does not go, m left out ('' neither, or not known)
     x   the day it left the list; a row with nothing but at and x was taken off by him, and stays a while so that an older copy does
         not bring it back
   The id of a caught one is made from the question, so that two devices that caught the same one hold one row.

   How it comes back. First as it was: put it right. Seven days after he had it right, in a new situation: its pattern comes in the
   grammar minutes; without a pattern, it is asked as before. Right on two days a week or more apart, with nothing wrong in between, it
   leaves the list. What he answered is read from the record of study (js/study.js: 'm:<id>', and the days of its pattern,
   js/gramknow.js), so two devices' answers both count. A pattern with a mistake of these days comes first in the minutes.

   The first half touches neither the page nor the deck (tools/gram_sim.mjs runs it). */

/* ============ THE RULE ============ */
const MS_APART=7, MS_FRESH=3;       /* days between the two right ones; how long a mistake is fresh. One that has left is kept MG_MIS days (js/merge.js) */
const MS_ID=/^m:([0-9a-z]+)$/;
const msBare=s=>String(s||'').replace(/[^\p{L}\p{N}]/gu,'');
const msRights=r=>r.k==='o'?[r.r]:String(r.r||'').split(/\s*／\s*|\s+\/\s+/).filter(Boolean);   /* 他/她 and 24/7 are one, and so is what he pasted from Claude */
const msOpen=r=>!!r&&!r.x&&!!r.r;
/* every time a mistake was asked as it was: {id: [[ms, right]]} */
function msPuts(days){
  const out={};
  for(const day in (days||{})){
    const a=(days[day]||{}).a||{}, some={}; for(const d in a)if(String(a[d]||'').includes('~m:'))some[d]=String(a[d]).split(',').filter(x=>x.includes('~m:')).join(',');
    sdAnswers({a:some}).forEach(o=>{const m=MS_ID.exec(o.id);if(m)(out[m[1]]=out[m[1]]||[]).push([tmMs(day)+o.t*1000,+o.g>=3]);});
  }
  return out;
}
/* Where a mistake stands. puts: its own answers; pat: [[day, grade]], the days its pattern was asked (gkRead). A day with anything wrong in it
   is a wrong day; the first right one has to be the mistake itself, put right. → {f: the first right day since the last wrong one, g: the day it was had for good, m: the last wrong day, a: the last day it
   was asked as it was} */
function msState(r,puts,pat){
  const by={}, own={}, put=(d,ok)=>{by[d]=(by[d]===undefined||by[d])&&ok;}; let f='', g='', m=r.l, a='';
  (puts||[]).forEach(([at,ok])=>{if(at<r.la-999)return;const d=tmDay(at);put(d,ok);own[d]=1;if(d>a)a=d;});
  (pat||[]).forEach(([d,gr])=>{if(d>r.l&&gr)put(d,gr===3);});
  for(const d of Object.keys(by).sort()){if(!by[d]){f='';m=d;}else if(!f){if(own[d])f=d;}else if(tmNum(d)-tmNum(f)>=MS_APART){g=d;break;}}
  return {f,g,m,a};
}
/* how it comes today: 'p' put it right, 'n' in a new situation (can its pattern be asked?), '' not today. One he has just typed can
   be asked the same day: it was made in class, hours ago */
function msHow(r,st,today,can){
  if(st.g||st.a===today)return '';
  if(!st.f)return st.m<today||r.k==='m'?'p':'';
  return tmNum(today)-tmNum(st.f)<MS_APART?'':can?'n':'p';
}
/* whose word goes first: his class teacher's, his tutor's, somebody else's, then what the app caught */
const msRank=r=>({c:0,t:1,o:2})[r.o]??3;
/* the words of a pattern's name, in their order, as what a sentence must hold: "對…來說" is 對, then 來說. A name with "/" or "vs" is either of
   two. A character that stands alone (才, 把, 上) is in too many sentences to say much, and counts half; 不到 is the pattern only before a number */
const MS_SHAPE=new Map(), MS_THEN={'g31-2':'(?=[\\d０-９一二兩三四五六七八九十百千半幾])'};
function msShape(id){
  if(!MS_SHAPE.has(id))MS_SHAPE.set(id,gqName(GP[id].p).replace(/（[^）]*）|\([^)]*\)/g,'…').split(/\s+(?:\/|／|vs|and)\s+/).map(a=>(a.match(/[㐀-鿿／]+/g)||[]).map(x=>x.replace(/([㐀-鿿])／([㐀-鿿])/g,'[$1$2]')))
    .map(a=>({n:a.reduce((n,x)=>n+(x.length>1||a.indexOf(x)!==a.lastIndexOf(x)?x.replace(/\[.*?\]/g,'一').length:.5),0),rx:new RegExp(a.join('.*')+(MS_THEN[id]||''))})).filter(a=>a.n>=(GP[id].l<16?3:2)));
  return MS_SHAPE.get(id);
}
/* Which pattern a mistake belongs to, the likeliest first: one whose words stand in one of the two sentences and not in the other (in what he
   said before what was right), one with more words before one with fewer, this book before the older ones. hi: his lesson */
function msGuess(w,r,hi){
  const out=[];
  for(const id in GP){
    const l=GP[id].l; if(l>hi)continue; let s=0;
    msShape(id).forEach(a=>{const x=a.rx.test(w), y=a.rx.test(r); if(x||y)s=Math.max(s,a.n+(x&&y?0:x?1.5:1.2));});
    if(s)out.push({id,s:s+(bookOf(l)===bookOf(hi)?.5:0)+l/1000});
  }
  return out.sort((x,y)=>y.s-x.s).map(x=>x.id);
}
/* lines pasted from a chat or from Notion: "wrong | right" or "wrong | right | why", a table's bars and its heading line allowed for. "?" as what he
   said: he does not know what it was. → {rows: [[wrong, right, why]], bad: lines of another form} */
function msParse(text){
  const rows=[], bad=[], han=/[㐀-鿿]/;
  String(text||'').split(/\n/).map(x=>x.trim()).filter(x=>x&&!/^[\s|｜:-]+$/.test(x)).forEach((x,i)=>{
    const f=x.replace(/^[|｜]\s*|\s*[|｜]$/g,'').split(/\s*[|｜\t]\s*|\s*(?:→|->)\s*/).map(y=>y.replace(/^\s*[✗✓×xX√]\s+/,'').trim());
    if(f.length>=2&&f[0]&&msBare(f[1])&&(han.test(f[1])||han.test(f[0])))rows.push([msBare(f[0])?f[0]:'',f[1],f.slice(2).filter(Boolean).join(' ')]);else if(i||f.length<2)bad.push(x);});
  return {rows,bad};
}
/* One more version of a mistake that is on the list already. His class teacher's is the right one; what the others said instead is kept beside
   it, each once, and so is a second reason */
function msAlso(r,x){
  const n=Object.assign({},r), has=(y,t)=>msBare(y.r).includes(msBare(t))&&msRights(y).some(z=>msBare(z)===msBare(t)), v=(r.v||[]).slice(); if(x.y&&!String(n.y||'').includes(x.y))n.y=(n.y?n.y+' · ':'')+x.y;
  if(has(r,x.r)){if(msRank(x)<msRank(r))n.o=x.o;return n;}
  if(msRank(x)<msRank(r)){v.unshift({o:r.o||'',r:r.r});n.r=x.r;n.o=x.o;n.k='m';}else v.push({o:x.o||'',r:x.r});
  n.v=v.filter((y,i)=>!has(n,y.r)&&v.findIndex(z=>msBare(z.r)===msBare(y.r))===i); if(!n.v.length)delete n.v;
  return n;
}

/* ============ THE DECK ============ */
const msRows=()=>S.mis||(S.mis={});
let MSP={at:'',p:{}};
function msPutsNow(){const at=QV+' '+tmToday();if(MSP.at!==at)MSP={at,p:msPuts(sdDays())};return MSP.p;}
function msStateOf(id){const r=msRows()[id], k=r&&r.p&&gkRecs()[r.p];return msState(r,msPutsNow()[id],k?k.n:null);}
/* what is on the list, in its order: whose word goes first, then the latest made. [{id, r, st, how}] */
function msList(){
  const today=tmToday(), can=new Set(gkPts().map(p=>p.id)), out=[];
  for(const id in msRows()){const r=S.mis[id];if(!msOpen(r))continue;const st=msStateOf(id);if(!st.g)out.push({id,r,st,how:msHow(r,st,today,!!r.p&&can.has(r.p)&&!gkParked(r.p))});}
  return out.sort((a,b)=>msRank(a.r)-msRank(b.r)||b.r.la-a.r.la);
}
const msDue=()=>msList().filter(x=>x.how==='p');
/* for the grammar minutes: the patterns that come first (a mistake of these days that the pattern has not been asked about since, or one whose
   new situation is due), and those whose rule he has read today in putting one right */
function msPatterns(){
  const hot=new Set(), shut=new Set(), today=tmToday(), P=msPutsNow();
  for(const id in P){const r=msRows()[id];if(r&&r.p&&P[id].some(x=>tmDay(x[0])===today))shut.add(r.p);}
  msList().forEach(({r,how})=>{if(!r.p||shut.has(r.p))return;const k=gkRecs()[r.p];if(how==='n'||tmNum(today)-tmNum(r.l)<=MS_FRESH&&!(k&&k.d>r.l))hot.add(r.p);});
  return {hot,shut};
}
/* rows that have left, and what he took off, go after a while; one he has had right for good is marked with its day */
function msTidy(){
  const R=msRows(), today=tmToday(); for(const id in R){const r=R[id];
    if(!r.x){const g=r.r&&msStateOf(id).g;if(g)Object.assign(r,{x:g,at:Date.now()});}
    if(r.x&&tmNum(today)-tmNum(r.x)>MG_MIS)delete R[id];}
}
const msId=o=>'q'+gkHash([o.p||'',msBare(o.r),o.e||''].join('|'));
/* A wrong answer in a drill goes on the list; the same one again is the same row, and a sentence of 改一改 that he has typed himself is his row.
   What he or a teacher has put in a row stays as it is. → what msDrop needs when the answer is taken back */
function msCatch(o){
  if(!o||!msBare(o.r))return null;
  const R=msRows(), now=Date.now(), id=o.k==='x'&&msSame(o.w)||msId(o), r=R[id], was=r?JSON.parse(JSON.stringify(r)):null, on=msOpen(r)&&!msStateOf(id).g, n={};
  if(o.p===undefined){const p=msGuess(o.w||'',o.r,shLesson())[0];if(p)o=Object.assign({},o,{p,g:1});}
  for(const k in o)if(o[k])n[k]=o[k];
  R[id]=Object.assign(r&&r.r?r:n,on?{}:{d:tmToday()},r&&r.r&&!r.h&&!r.o&&n.w?{w:n.w}:{},{n:(on&&r.n||0)+1,la:now,l:tmToday(),at:now}); delete R[id].x; msTidy(); save(); return {id,was,at:now};
}
/* taken back: the row as it was; or, when it has changed since (another device's copy came in), one time less */
function msDrop(u){
  if(!u)return; const R=msRows(), r=R[u.id], now=Date.now();
  if(r&&r.r&&r.at!==u.at)Object.assign(r,{n:Math.max(1,(r.n||1)-1),at:now}); else R[u.id]=u.was?Object.assign(u.was,{at:now}):{at:now,x:tmToday()}; save();
}
/* the open row with this sentence in it, typed by him or corrected in class */
function msSame(w){const b=msBare(w), R=msRows();return b?Object.keys(R).find(i=>msOpen(R[i])&&R[i].k!=='s'&&R[i].w&&msBare(R[i].w)===b&&!msStateOf(i).g):'';}
/* was the pattern used where it does not go, or left out? Both sentences have it, or neither: it is about something else, the order perhaps */
function msKind(r){const p=r.p&&GP[r.p]&&GP[r.p].p; if(!p||!r.w)return '';const a=!!tgtIn(p,r.w), b=!!tgtIn(p,r.r);return a===b?'':a?'u':'m';}
/* what he typed. The same sentence again, or one his class teacher corrected already (改一改), is that one. → its id */
function msPut(w,r,y,o,p){
  const R=msRows(), now=Date.now(), today=tmToday(), x={k:'m',w,r,y,o}, b=msBare(w);
  let id=b?msSame(w):Object.keys(R).find(i=>msOpen(R[i])&&!R[i].w&&msBare(R[i].r)===msBare(r)&&!msStateOf(i).g), row;
  const hers=b&&o!=='c'&&snReady()&&snIdx().fix.find(f=>msBare(f.wrong)===b);
  if(id)row=Object.assign(msAlso(R[id],x),{n:(R[id].n||1)+1});
  else{
    row=hers?Object.assign(msAlso({k:'m',w,r:hers.right.join(' ／ '),o:'c',p:hers.cond,y:hers.why},x),{d:today,n:1}):Object.assign({d:today,n:1},x);
    for(let t=now;R[id='m'+t.toString(36)];t++);
  }
  if(p)Object.assign(row,{p,g:0}); else if(!row.p){const q=msGuess(w,r,shLesson())[0];if(q)Object.assign(row,{p:q,g:1});}
  if(!row.t)row.t=msKind(row);
  for(const k in row)if(!row[k])delete row[k];
  R[id]=Object.assign(row,{la:now,l:today,at:now}); return id;
}

/* ---------- from the drills ---------- */
/* a grammar question: what he said is the sentence he let pass or chose */
function msOfGq(q,chosen){
  if(q.k==='can')return q.yes?{k:'g',p:q.p.id,t:'m',r:q.zh,e:q.sit,y:q.why}:{k:'g',p:q.p.id,t:'u',w:q.zh,r:q.zh2,e:q.sit,y:q.why};
  if(q.k==='say'&&q.fix)return owMis({w:q.mine,p:q.p.id,e:q.card?'':q.sit},q.fix);
  if(q.k==='say')return {k:'g',p:q.p.id,t:'m',w:q.mine,r:[q.zh,q.zh2].filter(Boolean).join(' ／ '),e:q.sit};
  return msOfPair(q.w,q.q,q.opts[chosen]);
}
/* between two patterns it is about the one he used where it does not go, when that one is a pattern of the course */
function msOfPair(w,q,mine){
  const used=w.pts&&w.pts[mine], at=used&&GP[used]?used:wpPoint(w,q), not=x=>x===WP_NONE?'':x;
  return {k:'f',p:at,t:at===used?'u':'m',w:q.pick?mine:q.zh.replace('⬚',not(mine)),r:wpFull(q),e:q.en,y:q.why};
}
/* 句子: the ones where he makes the sentence or chooses a word for it. His class's words are hers. A wrong word in the blank is about the pattern
   only when the blank is the pattern's own word: `p` empty says so, and then none is guessed (msCatch) */
function msOfSn(q){
  const s=q.s;
  if(q.mode==='fix')return {k:'x',o:'c',w:s.wrong,r:s.right.join(' ／ '),p:s.cond,y:s.why};   /* a pattern the notes name, and never the one guessed from the words */
  if(!['build','fill','tran'].includes(q.mode))return null;
  const p=s.g||(s.key.startsWith('g:')?s.key.slice(2):''), at=q.mode!=='fill'||p&&GP[p]&&(GP[p].p.tgt||[]).some(t=>t.includes(q.t)||(t.length>1?q.t.includes(t):q.t.endsWith(t)));   /* 當成 is V + 成, 成本 is not */
  return {k:'s',w:q.mode==='build'?q.mine.join(''):q.mode==='fill'?q.pre+q.chosen+q.post:q.mine,r:s.zh,e:s.en,p:at?p:''};
}

/* ============ THE PAGE ============ */
/* Grammar → Mistakes. open: the row that is open; all: a part shown whole; the sheet keeps what he has typed until it is saved */
let MS={open:'',all:{},who:''};
const MS_ASK=['c','t','o'];   /* whom he can name himself */
const MS_WHO={c:'class teacher',t:'tutor',o:'somebody else',a:'Claude'}, MS_SAYS={c:'Your class teacher says',t:'Your tutor says',o:'Somebody else says',a:'Claude says'}, MS_SRC={s:'句子',f:'句型',g:'grammar',x:'改一改',o:'說說看',m:''};
const msDayTxt=d=>new Date(tmMs(d)).toLocaleDateString('en-GB',{day:'numeric',month:'short'});
/* "只好 when there was a choice · 3 times": the pattern that goes wrong most, in plain words. The words are about using it where it does not go, so
   only those are counted with them */
function msMost(L){
  const by={}; L.forEach(({r})=>{if(!r.p||!GP[r.p])return;const b=by[r.p]=by[r.p]||{n:0,u:0};b.n+=r.n||1;if(r.t==='u')b.u+=r.n||1;});
  const id=Object.keys(by).sort((a,b)=>by[b].n-by[a].n)[0]; if(!id||by[id].n<2)return '';
  const b=by[id], why=b.u>1&&b.u*2>=b.n&&gqReady()&&GRAMQ.m&&GRAMQ.m[id]; return `<b class="zh" lang="zh-Hant">${esc(gqName(GP[id].p))}</b>${why?' '+esc(why):''} · ${why?b.u:b.n} times`;
}
/* Ask Claude about it. What was said in class is his class's: of a correction from his class notes, and of a sentence of hers that he built or filled
   in, only the pattern goes along, as from the sentence itself (snAsk). Until the sentences are here nothing is taken for his */
function msClaude(r,p){
  const is=(x,y)=>!!y&&[].concat(x).some(z=>msBare(z)===msBare(y));
  const hers=r.k==='x'||(snReady()?snIdx().fix.some(f=>is(f.wrong,r.w)||is(f.right,r.r))||snIdx().list.some(s=>s.src&&is(s.zh,r.r)):r.k==='s'||r.o==='c');
  return hers&&!p?'':akHtml({t:p?p.t:msRights(r)[0],m:p?p.pat:'',l:p?GP[p.id].l:0,...(hers?{}:{mine:r.w,right:r.r})});
}
/* may its pattern be asked in a new situation? */
const msNew=r=>!!r.p&&!gkParked(r.p)&&gkPts().some(p=>p.id===r.p);
const msOthers=r=>(r.v||[]).map(v=>`<div><b>${MS_SAYS[v.o]||'The drill says'}</b> <span class="zh" lang="zh-Hant">${esc(v.r)}</span></div>`).join('');
function msView(el){
  if(!gqReady()||!snReady())Promise.all([gqLoad(),snLoad()]).then(ok=>{if(ok[0]&&ok[1]&&view==='gram'&&!gq&&gramView==='mis')renderGram();});
  const L=msList(), own=L.filter(x=>msRank(x.r)<3), app=L.filter(x=>msRank(x.r)>=3), most=msMost(L), gone=Object.keys(msRows()).filter(id=>S.mis[id].r&&(S.mis[id].x||msStateOf(id).g));
  const a=shAbout('gramMis','Your mistakes',`<p>Everything you get wrong with a sentence in 句子, 句型, the grammar questions and 改一改 comes here by itself, and what your teacher or your tutor corrects when you add it. Several at once: paste lines like <span class="zh">我很少吃早餐了 | 我不再吃早餐了</span>.</p>
    <p>Each one comes back in “Grammar · 5 minutes”, first as it was, a week later in a new situation that needs the same rule. Right on two days a week apart, it leaves the list.</p><p>Where your tutor says it another way than your class teacher, the class teacher’s is the right one here, and the other stands beside it.</p>`);
  const part=(k,t,l)=>{if(!l.length)return '';const n=MS.all[k]?l.length:12;return `<div class="lab gr-lab">${t}</div><div class="rwl ms-list" data-peek>${l.slice(0,n).map(msRow).join('')}</div>${l.length>n?`<button class="link gr-morel" type="button" onclick="MS.all.${k}=1;renderGram()">Show the rest ›</button>`:''}`;};
  el.innerHTML=gramViews()+`
  <div class="card gr-head ms-head">
    <div class="ms-most">${most||(L.length?'What you got wrong, until you have it.':'Nothing here yet. What you get wrong in a sentence comes here by itself; what was said in class you add.')}${a.q}</div>${a.note}
    <div class="row next-go gr-go">${L.length?'<button class="btn big" onclick="msStart()">Put them right</button><button class="btn ghost" onclick="msAddSheet()">+ Add a mistake</button>':'<button class="btn big" onclick="msAddSheet()">+ Add a mistake</button>'}</div>
  </div>
  ${part('own','From class and your tutor',own)}${part('app','From practice',app)}
  ${gone.length?(MS.all.gone?`<div class="lab gr-lab">Had for good</div><div class="rwl">${gone.sort((x,y)=>S.mis[y].at-S.mis[x].at).map(id=>shRow({t:`<span class="zh" lang="zh-Hant">${esc(S.mis[id].r)}</span>`,d:S.mis[id].w?`✗ <span class="zh">${esc(S.mis[id].w)}</span>`:''})).join('')}</div>`:`<button class="link gr-morel" type="button" onclick="MS.all.gone=1;renderGram()">Had for good ›</button>`):''}`;
}
function msRow({id,r,st}){
  const open=MS.open===id, n=r.p&&GP[r.p]?gqName(GP[r.p].p):'';
  return gramRw({on:`msToggle('${id}')`,cls:'gr-row ms-row'+(open?' open':''),t:`<span class="zh" lang="zh-Hant">${esc(r.r)}</span>`,
    d:`${r.w?`<span class="ms-w">✗ <span class="zh" lang="zh-Hant">${esc(r.w)}</span></span>`:esc(r.e||'')}${n?` · <span class="zh" lang="zh-Hant">${esc(n)}</span>`:''}`},'m'+id,open)+(open?msCard(id,r,st):'');
}
function msToggle(id){gramKeep('m'+id,()=>{MS.open=MS.open===id?'':id;});}
function msCard(id,r,st){
  const p=r.p&&GP[r.p]&&GP[r.p].p, today=tmToday(), next=st.f?tmAdd(st.f,MS_APART):'';
  const say=!st.f?'Comes back as it was: put it right.':`Right on ${msDayTxt(st.f)}. ${next>today?'From '+msDayTxt(next)+' it':'It'} comes ${msNew(r)?'in a new situation':'once more'}, and then leaves the list.`;
  return `<div class="gr-open ms-open">
    ${r.w?`<div class="zh sn-wrong">✗ ${esc(r.w)}</div>`:''}<div class="sn-right">${msRights(r).map(x=>`<div class="zh" lang="zh-Hant">✓ ${dcZh(x)} ${spkBtnText(x)}</div>`).join('')}</div>
    ${r.e?`<div class="small muted">${esc(r.e)}</div>`:''}${r.y?`<div class="gr-e">${esc(r.y)}</div>`:''}
    ${r.v?`<div class="notebox ov">${msOthers(r)}</div>`:''}
    ${p&&gqCond(p.id)?`<div class="gr-when"><b>What has to be true:</b> ${esc(gqCond(p.id))}</div>`:''}
    <div class="fchips"><button class="fchip ms-pat" type="button" onclick="msPatSheet('${id}')" aria-label="the pattern: ${esc(p?gqName(p):'none')}. Change it">${p?`<span class="zh">${esc(gqName(p))}</span>${r.g?' ?':''}`:'no pattern'}<i>change</i></button></div>
    <div class="small muted">${[r.o?MS_WHO[r.o]:'',MS_SRC[r.k]?`<span class="zh">${MS_SRC[r.k]}</span>`:'',msDayTxt(r.l)+(r.n>1?' · '+r.n+' times':'')].filter(Boolean).join(' · ')}<br>${say}</div>
    <div class="gr-acts"><button class="btn sm ghost" onclick="msStart(['${id}'])">Put it right</button><span class="link small" role="button" tabindex="0" onclick="msAddSheet('${id}')">edit</span><span class="link small" role="button" tabindex="0" onclick="msOff('${id}')">take it off</span></div>
    ${msClaude(r,p)}
  </div>`;
}
/* taken off by him: gone from the list at once, with a way back */
function msOff(id){const was=JSON.parse(JSON.stringify(msRows()[id]));S.mis[id]={at:Date.now(),x:tmToday()};MS.open='';save();renderGram();toast('Taken off the list',{action:'Undo',onAction:()=>{S.mis[id]=Object.assign(was,{at:Date.now()});save();shRepaint();}});}

/* ---- + Add a mistake ---- */
/* Two boxes are enough. What is typed is kept on the device until it is saved, a new one and a change to an old one each by itself: a phone may
   close the app between two sentences. {'': the new one, id: a change} */
const MS_DRAFT='zika_mistake_draft';
function msDraft(id,v){
  let D={}; try{D=JSON.parse(store.getItem(MS_DRAFT)||'{}')||{};if(v===undefined)return D[id]||null;if(v)D[id]=v;else delete D[id];if(Object.keys(D).length)store.setItem(MS_DRAFT,JSON.stringify(D));else store.removeItem(MS_DRAFT);}catch(e){} return null;
}
function msAddSheet(id){
  const r=id&&msRows()[id], x=msDraft(id||'')||(r?{w:r.w,r:r.r,y:r.y,o:r.o}:{}); MS.who=x.o||(r?'':S.settings.msWho||'c'); MS.edit=id||'';
  snLoad();   /* her corrections, to know one that is there already */
  gramSheet('ms-add',`<div class="sheet-h"><b>${r?'The mistake':'Add a mistake'}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <label class="lab" for="msW">What I said</label><textarea id="msW" class="gtxt zh" lang="zh-Hant" rows="2" oninput="msTyped()">${esc(x.w||'')}</textarea>
    <div id="msTwo"><label class="lab" for="msR">What they said</label><textarea id="msR" class="gtxt zh" lang="zh-Hant" rows="2" oninput="msTyped()">${esc(x.r||'')}</textarea>
    <label class="lab" for="msY">Why <span class="muted">· may stay empty</span></label><input id="msY" class="gtxt" type="text" autocomplete="off" value="${esc(x.y||'')}" oninput="msTyped()"></div>
    <div class="seg wide ms-who">${MS_ASK.map(k=>`<button type="button" class="${k===MS.who?'on':''}" aria-pressed="${k===MS.who}" onclick="msWho('${k}')">${k==='c'?'Class teacher':k==='t'?'Tutor':'Other'}</button>`).join('')}</div>
    <div class="small muted" id="msSay"></div>
    <div class="sacts"><button class="btn big" id="msSave" onclick="msSave()">Save</button></div>`);
  msTyped(1); const w=document.getElementById('msW'); if(w&&!r)w.focus({preventScroll:true});
}
function msWho(k){MS.who=k;document.querySelectorAll('.ms-who button').forEach((b,i)=>{const on=MS_ASK[i]===k;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});msTyped();}
const msField=i=>{const e=document.getElementById(i);return e?e.value.trim():'';};
/* lines of several in the first box, when nothing is in the others */
const msMany=(w,r,y)=>!MS.edit&&!r&&!y&&/[|｜\t→]|->/.test(w)?msParse(w):null;
/* may it be saved? The right one is needed, and something for what he said: "?" when he does not know, nothing when the row never had it */
const msEnough=(w,r)=>!!msBare(r)&&!!(w||MS.edit&&!(msRows()[MS.edit]||{}).w);
/* as he types: one mistake, or a paste of several; what is missing; the draft. `shown`: the sheet has just opened, nothing is typed yet */
function msTyped(shown){
  const w=msField('msW'), r=msField('msR'), y=msField('msY'), many=msMany(w,r,y), b=document.getElementById('msSave'), say=document.getElementById('msSay'), n=many&&many.rows.length; if(!b)return;
  ['msW','msR'].forEach(i=>{const e=document.getElementById(i);e.style.height='auto';e.style.height=Math.min(e.scrollHeight+2,220)+'px';});   /* a paste of lines is seen whole */
  document.getElementById('msTwo').style.display=n?'none':''; b.disabled=n?false:!msEnough(w,r); b.textContent=n>1?'Save all '+n:'Save';
  say.textContent=many&&many.bad.length?`Not in the form “wrong | right”, and left out: ${many.bad.slice(0,3).join(' · ')}${many.bad.length>3?` and ${many.bad.length-3} more`:''}`:'';
  if(!shown)msDraft(MS.edit,w||r||y?{w,r,y,o:MS.who}:null);
}
function msSave(){
  const w=msField('msW'), r=msField('msR'), y=msField('msY'), o=MS.who, id=MS.edit, many=(msMany(w,r,y)||{rows:[]}).rows; if(!many.length&&!msEnough(w,r))return;
  let last='';
  if(id){
    const R=msRows()[id], w1=msBare(w)?w:'', same=(R.w||'')===w1&&R.r===r; Object.assign(R,{w:w1,r,y,o,h:1,at:Date.now()});
    if(!same){if(R.g||!R.p){const q=msGuess(w1,r,shLesson())[0];delete R.p;if(q)Object.assign(R,{p:q,g:1});}R.t=msKind(R);}
    for(const k in R)if(!R[k])delete R[k]; last=id;
  }
  else{S.settings.msWho=o;(many.length?many:[[msBare(w)?w:'',r,y]]).forEach(x=>{last=msPut(x[0],x[1],x[2]||'',o);});}
  msDraft(id,null);
  save(); shClose(); const p=msRows()[last].p; toast(many.length>1?many.length+' mistakes saved':'Saved'+(p&&GP[p]?' · '+gqName(GP[p].p):'')); shRepaint();
}

/* ---- the pattern of a mistake ---- */
function msPatSheet(id){
  const r=msRows()[id], g=msGuess(r.w||'',r.r,shLesson()).slice(0,4), row=p=>{const x=GP[p];return shRow({on:`msPat('${id}','${p}')`,t:`<span class="zh" lang="zh-Hant">${esc(gqName(x.p))}</span>`,d:esc(gramRowText(x.p).en)+' · '+esc(lnLabel(x.l)),r:p===r.p?'✓':''});};
  const all=Object.keys(GP).filter(p=>GP[p].l<=shLesson()&&!g.includes(p)).sort((a,b)=>GP[b].l-GP[a].l);
  gramSheet('ms-pick',`<div class="sheet-h"><b>Which pattern is it about?</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <input id="msFind" class="gtxt" type="search" placeholder="find a pattern" aria-label="find a pattern" autocomplete="off" oninput="msFind(this.value)">
    ${shRow({on:`msPat('${id}','')`,t:'No pattern',d:'a word, or something else',r:r.p?'':'✓'})}${g.map(row).join('')}<div class="lab gr-lab">Every pattern up to your lesson</div><div id="msAll">${all.map(row).join('')}</div>`);
}
function msFind(v){const q=v.trim().toLowerCase();document.querySelectorAll('.ms-pick .rw').forEach(e=>{e.style.display=!q||e.textContent.toLowerCase().includes(q)?'':'none';});}
function msPat(id,p){const r=msRows()[id];if(p)r.p=p;else delete r.p;delete r.g;r.h=1;r.t=msKind(r);if(!r.t)delete r.t;r.at=Date.now();save();shClose();renderGram();}

/* ---- put them right: a round of its own ---- */
/* ids: these; without them, what is due: as it was, or after a week two questions on its pattern in new situations; when nothing is, the ten that
   come first */
function msStart(ids,from){
  snLoad(); gqLoad().then(()=>{
    const all=msList(), due=ids?[]:all.filter(x=>x.how).slice(0,10), L=ids?ids.map(id=>({id,r:msRows()[id]})).filter(x=>msOpen(x.r)):due.length?due:all.slice(0,10), said=new Set(), pats=new Set(), first=[], then=[];
    L.forEach(x=>{
      if(x.how!=='n'||!due.length){first.push(msQ(x));return;} if(pats.has(x.r.p))return; pats.add(x.r.p);
      const pool=gqPool(GP[x.r.p].p), two=[gqTake(pool,['can','fits'],said,false),gqTake(pool,['fits','can'],said,true)]; if(two[0]&&two[1]){first.push(gqSet(two[0]));then.push(gqSet(two[1]));}else first.push(msQ(x));
    });
    if(!first.length){toast('Nothing to put right');return;}
    gq={scope:[],once:true,from,qs:first.concat(then),said,i:0,ok:0,state:'ask',chosen:null,undo:[]};if(view!=='gram')go('gram');gqTurn();
  });
}
const msQ=({id,r})=>({k:'fix',id,r,p:r.p&&GP[r.p]?GP[r.p].p:null});
/* the question, drawn by gqPaint (js/gramquiz.js): what he said, then how it is said */
function msAsk(q,show){
  const r=q.r, who=r.o?(r.o==='c'?'Your teacher':r.o==='t'?'Your tutor':r.o==='a'?'Claude':'They'):'';
  return `${r.e?`<div class="gq-sit">${esc(r.e)}</div>`:''}${r.w?`<div class="zh sn-wrong" lang="zh-Hant">✗ ${esc(r.w)}</div>`:''}
    ${!show?`<div class="qen">${r.w?'Put it right':q.p?`Say it with <b class="zh" lang="zh-Hant">${esc(gqName(q.p))}</b>`:'Say it'}</div>${gqBox(q)}`
    :`${gqMine(q)}<div class="gq-two">${who?`<div class="lab">${who} said</div>`:''}${msRights(r).map(x=>gqLine(x,'')).join('')}</div>
      ${r.y?`<div class="gr-e ms-y">${esc(r.y)}</div>`:''}${r.v?`<div class="small muted">${msOthers(r)}</div>`:''}${q.p?gqRule(q.p.id):''}
      ${msClaude(r,q.p)}`}`;
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
