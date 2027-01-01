/* 句子 Sentences (v72): the sentence lab and the word pages.

   The sentences are original, written at build time and checked by tools/check_sentences.py into data/sentences.js
   (SENTENCES): three for every Book 3 word of Lessons 1–4 (short, middle, long), eight for every Book 3 grammar point,
   three for every Core 1000 word the course does not teach. The file is large and is not loaded at start-up: snLoad
   fetches it the first time a screen needs it (this drill, a dictionary entry, a Book 3 grammar point, the answer side
   of a card), and the service worker holds it with the rest of the release.

   SENTENCES = {s: [[words, pinyin, English, lesson, key, grammar id, other way?, its pinyin?]], w: {key: [index]},
   g: {grammar id: [index]}, p: {word id: {c: [搭配 chunks], v: [other word, the test]}}, t: {grammar id: the trap}}.
   `words` is the sentence cut into words with spaces (排一排 makes its tiles from them); key is a course word id, "c:" and
   a Core 1000 word, or "g:" and a grammar point.

   Since v73 the rows include the sentences of his class (tools/content/class/): a ninth field, 1 when the teacher said
   it or recast it (tagged 老師), 2 for a classmate's sentence she accepted; they come first in a round for their lesson,
   on their word's page and on their grammar point's card. SENTENCES.x holds her corrections, [what a student said,
   [what she changed it to, …], lesson, grammar id or '', why, 1 when the class notes name the pattern (v119; both only
   where they are there)], for 改一改 Fix it and the ✗ → ✓ list on a grammar card.

   The drill is one tile, five modes, rounds of ten: 排一排 build it, 填一填 fill it, 聽一聽 hear it and write it, 說一說 say it
   back, 翻一翻 say it in Chinese. A sentence is never shown before its lesson (shLesson), and a Core 1000 sentence only
   once its word is among My words. A round is logged per day in S.sn.log (sentences done, right first time); it moves
   nothing on the writing ladder, except that 聽一聽 counts as a write of its target word, as the 聽寫 drills do (tmWrite). */

/* ---------- the data, on demand ---------- */
let SN_LOADING=null, SNX=null;
function snReady(){return typeof SENTENCES!=='undefined'&&!!SENTENCES&&!!SENTENCES.s;}
function snLoad(){
  if(snReady())return Promise.resolve(true);
  if(SN_LOADING)return SN_LOADING;
  SN_LOADING=new Promise(res=>{
    const el=document.createElement('script'); el.src='data/sentences.js?v='+APP_VERSION;
    el.onload=()=>res(snReady()); el.onerror=()=>{SN_LOADING=null;el.remove();res(false);};
    document.head.appendChild(el);
  });
  return SN_LOADING;
}
/* every sentence as an object, made once */
function snIdx(){
  if(SNX)return SNX; if(!snReady())return null;
  const list=SENTENCES.s.map((r,i)=>{const seg=String(r[0]).split(' ');return {i,seg,zh:seg.join(''),py:r[1],en:r[2],L:r[3],key:r[4],g:r[5]||'',alt:r[6]||'',apy:r[7]||'',src:r[8]===1?'老師':r[8]===2?'同學':''};});
  const fix=(SENTENCES.x||[]).map((x,k)=>({i:'x'+k,fix:true,wrong:x[0],right:x[1],zh:x[1][0],seg:[x[1][0]],py:'',en:'',L:x[2],key:'x:'+x[0],g:x[3]||'',why:x[4]||'',cond:x[5]===1&&x[3]||'',alt:'',apy:'',src:'老師'}));
  SNX={list,fix}; return SNX;
}
const SN_WORD=/[㐀-鿿A-Za-z0-9]/;
/* the tiles of 排一排: the words, without punctuation */
function snTiles(s){return s.seg.filter(t=>SN_WORD.test(t));}
/* the word a sentence is for, as written in it ('' for a grammar point's sentence) */
function snTarget(s){
  if(s.key.startsWith('c:'))return s.key.slice(2);
  if(s.key.startsWith('g:'))return '';
  const w=byId[s.key]; return w?dcHead(w.t):'';
}
/* is it shown yet? its lesson reached; a Core 1000 sentence, its word among My words */
function snOk(s){
  if(s.key.startsWith('c:'))return !!lvMine()[s.key.slice(2)];
  return s.L<=shLesson();
}

/* ---------- choosing ---------- */
/* a word of this week: on the ladder at rungs 1 to 3; a word missed lately: on the hard list, or its last write a miss */
function snWeek(key){if(!byId[key])return false;const t=tmWordSt(key);return !!(t&&t.r>=1&&t.r<=3);}
function snMissed(key){if(!byId[key])return false;const t=tmWordSt(key);return (S.hard||[]).includes(key)||!!(t&&t.g===1);}
function snFits(s,mode){
  if(mode==='fix')return !!s.fix;
  if(mode==='build'){const n=snTiles(s).length;return n>=3&&n<=12;}
  if(mode==='fill'){const t=snTarget(s);return !!t&&s.zh.includes(t)&&t.length<s.zh.length-1;}
  return true;
}
/* the round's sentences: by tiers, one sentence a word before any word has two. Scope: 'week' (this week's words,
   then the ones missed lately, then the rest of the latest lesson that has sentences), a lesson number, 'core' (Core 1000 words of My
   words), 'today' (the words written today), 'g:<id>' (one grammar point). */
function snChoose(mode,scope,n){
  const X=snIdx(); if(!X)return [];
  const live=scope==='week'&&mode!=='fix'?snLive():shLesson(), tiers=[[],[],[],[]];
  const long=[];   /* a pattern of two clauses (就算…也, 這樣一來) has few sentences of twelve tiles or less: its round is filled with its shortest longer ones */
  for(const s of mode==='fix'?X.fix:X.list){
    if(!snOk(s))continue;
    if(!snFits(s,mode)){if(mode==='build'&&scope==='g:'+s.g&&snTiles(s).length>12)long.push(s);continue;}
    const core=s.key.startsWith('c:'); let t=-1;
    if(scope==='core'){if(core)t=0;}
    else if(String(scope).startsWith('g:')){if(s.g===scope.slice(2)||s.key===scope)t=0;}
    else if(core)continue;
    else if(scope==='today'){t=SN.today.has(s.key)?0:snWeek(s.key)?1:s.L===live?2:-1;}
    else if(scope==='week'&&mode!=='fix'){t=snWeek(s.key)?0:snMissed(s.key)?1:s.L===live?2:-1;}
    else if(s.L===+scope){t=snWeek(s.key)?0:snMissed(s.key)?1:2;}
    else if(mode==='fix'&&scope==='week'){t=s.L===live?0:2;}
    /* his teacher's sentences first, in a round for their lesson or their grammar point */
    if(t>=0)tiers[s.src&&scope!=='week'&&scope!=='today'?0:t+1].push(s);
  }
  /* 翻一翻 wants the sentences that have another way to say them first */
  const order=a=>{a=shuf(a);return mode==='tran'?a.filter(s=>s.alt).concat(a.filter(s=>!s.alt)):a;};
  const ts=tiers.map(order), out=[], keys=new Set();
  for(const tier of ts)for(const s of tier){if(out.length>=n)break;if(keys.has(s.key))continue;keys.add(s.key);out.push(s);}
  for(const tier of ts)for(const s of tier){if(out.length>=n)break;if(!out.includes(s))out.push(s);}
  long.sort((a,b)=>snTiles(a).length-snTiles(b).length);
  return out.concat(long.slice(0,n-out.length));
}
/* the lessons with sentences, up to the current one */
function snLessons(){const X=snIdx();if(!X)return [];const live=shLesson();return [...new Set(X.list.filter(s=>!s.key.startsWith('c:')&&s.L<=live).map(s=>s.L))].sort((a,b)=>a-b);}
/* the latest of them (0: none): a lesson's words can be in the app before its sentences are, and "the rest of the lesson" is then the one before's */
function snLive(){return snLessons().pop()||0;}

/* ---------- the day's log ---------- */
function snLogOf(day){const L=S.sn&&S.sn.log;return (L&&L[day])||{n:0,ok:0};}
function snLog(ok){
  S.sn=S.sn||{}; S.sn.log=S.sn.log||{};
  const d=dkey(new Date()), L=S.sn.log[d]=S.sn.log[d]||{n:0,ok:0}; L.n++; if(ok)L.ok++;
  const ks=Object.keys(S.sn.log).sort(); while(ks.length>120)delete S.sn.log[ks.shift()];
  save();
}

/* ---------- the drill ---------- */
const SN_MODES=[
  ['build','排一排','Build it','the English, the words in a jumble: tap them into order'],
  ['fill','填一填','Fill it','the sentence with its word blanked: choose it, or type it'],
  ['hear','聽一聽','Hear it, write it','the sentence is said: write it on paper, then check'],
  ['say','說一說','Say it back','hear it slowly, record yourself, play both'],
  ['tran','翻一翻','Say it in Chinese','the English alone: say it or write it, then two ways to say it'],
  ['fix','改一改','Fix it','what a student said in class: put it right, then see how the teacher put it']];
let SN={mode:'build',hard:false,scope:'week',today:new Set(),R:null,back:''};
function snOpen(){drillMode='sn';dq=null;SN.R=null;SN.back='';go('drill');snLoad().then(()=>{if(view==='drill'&&drillMode==='sn')renderDrill();});}
function snExit(){recKill();ksHush();const b=SN.back;SN.R=null;drillMode=null;dq=null;shBackTo(b);}
/* a round: from the menu, from a grammar point (Build 5), from Today (today's words) */
function snRun(mode,scope,n,title,back){
  snLoad().then(ok=>{
    if(!ok){toast('The sentences did not load: check the connection and try again');return;}
    SN.mode=mode; snBegin(mode,snChoose(mode,scope,n||10).map(s=>snQ(mode,s)),scope,title,back);
  });
}
function snBegin(mode,qs,scope,title,back){
  if(!qs.length){toast('No sentences for that yet');return;}
  recKill(); recState=null; SN.R={mode,qs,k:0,ok:0,title:title||'',scope}; if(back)SN.back=back; if(mode==='fix')gqLoad();   /* a pattern's condition, under her version */
  drillMode='sn'; dq=null; if(view!=='drill')go('drill'); else renderDrill();
}
function snStart(){snRun(SN.mode,SN.scope,10);}
function snGram(gid){const p=GP[gid]&&GP[gid].p;snRun('build','g:'+gid,5,'排一排 · '+(p?p.t.split(' · ')[0]:'a grammar point'),'gram');}
/* at the end of a session, once words have been written: which they were */
function snTodayIds(){
  const today=tmToday(), out=[];
  try{tmM().lessons.forEach(Lm=>Lm.sets.forEach(s=>s.ids.forEach(id=>{const t=tmWordSt(id);if(t&&(t.l===today||t.a===today))out.push(id);})));}catch(e){}
  return out;
}
/* two sentences with today's words, one filled in and one heard and written, each around another word */
function snTwoPick(){
  SN.today=new Set(snTodayIds());
  const a=snChoose('fill','today',1)[0], b=snChoose('hear','today',2).find(s=>!a||s.key!==a.key);
  return [a&&['fill',a],b&&['hear',b]].filter(Boolean);
}
/* whose words they are around: today's, or this week's when none of today's has a sentence yet */
const snTwoOf=two=>two.some(x=>SN.today.has(x[1].key))?'today’s words':'this week’s words';
/* what the end of a session says of them, '' when there is none to offer. Only the file can tell: while it is on its way
   nothing is offered, and the screen is drawn again when it is here */
function snTwoLine(){
  if(!snTodayIds().length)return '';
  if(!snReady()){snLoad().then(ok=>{if(ok)tmSitAgain();});return '';}
  const two=snTwoPick(); return two.length?snTwoOf(two):'';
}
function snTwo(){
  snLoad().then(ok=>{
    if(!ok){toast('The sentences did not load: check the connection and try again');return;}
    const two=snTwoPick(), of=snTwoOf(two);
    snBegin('two',two.map(([m,s])=>snQ(m,s)),'today',of[0].toUpperCase()+of.slice(1),'rev');
  });
}

/* one question */
function snQ(mode,s){
  const q={mode,s,state:'ask',first:true};
  if(mode==='build'){
    const words=snTiles(s), have=new Set(words), X=snIdx(), extra=[];
    const want=words.length>=6?2:1;
    for(const o of shuf(X.list.filter(x=>x.L===s.L&&x!==s)).slice(0,40)){
      for(const t of snTiles(o))if(!have.has(t)&&!extra.includes(t)&&t.length<=3){extra.push(t);break;}
      if(extra.length>=want)break;
    }
    q.words=words; q.tiles=shuf(words.concat(extra)); q.picked=[];
  }else if(mode==='fill'){
    const t=snTarget(s); q.t=t;
    const k=s.zh.indexOf(t); q.pre=s.zh.slice(0,k); q.post=s.zh.slice(k+t.length);
    const pool=s.key.startsWith('c:')?lvCoreGaps().map(r=>r.f[0]):WORDS.filter(w=>w.l===s.L&&!isName(w)).map(w=>dcHead(w.t));
    const can=l=>shuf([...new Set(l)].filter(x=>x&&x!==t&&!s.zh.includes(x))), far=x=>Math.abs(x.length-t.length);
    const others=can(pool).filter(x=>far(x)<=1).slice(0,3);
    /* four choices always: a phrase of seven characters (貨比三家不吃虧) has no word near its length in its lesson, so the
       nearest in length of the words met so far fill up */
    if(others.length<3)others.push(...can(pool.concat(WORDS.filter(w=>w.l<=s.L&&!isName(w)).map(w=>dcHead(w.t)))).filter(x=>!others.includes(x)&&/^[㐀-鿿]+$/.test(x)).sort((a,b)=>far(a)-far(b)).slice(0,3-others.length));
    q.opts=shuf([t,...others]);
  }
  return q;
}
const snCur=()=>SN.R&&SN.R.qs[SN.R.k];
function snSpeak(text,rate,cb){ksHeard(text);lsSay(text,{rate:rate||LS.rate},cb);}
function snHearIt(){const q=snCur();if(q)snSpeak(q.s.zh,Math.min(LS.rate,0.85));}
/* the end of a question: right first time or not; 聽一聽 writes its word */
function snMark(ok){
  const q=snCur(); if(!q||q.state==='done')return;
  const write=q.mode==='hear'&&!!byId[q.s.key]&&tmOnLadder(q.s.key);
  sdAnswer(write?'w':'s',q.s.key,ok?3:1,write?{b:'s'}:undefined); q.state='done'; q.ok=ok; if(ok)SN.R.ok++; else msCatch(msOfSn(q)); snLog(ok);   /* a write in the record, or an answer taken back on another device would take it along (tmReplay, js/term.js) */
  if(write){const b=JSON.stringify(tmWordSt(q.s.key));tmWrite(q.s.key,ok?3:1);if(ok)slWrote(q.s.key,3);if(JSON.stringify(tmWordSt(q.s.key))!==b)q.wrote=1;}
  haptic(ok?'good':'again'); renderDrill();
  if(q.mode==='build'||q.mode==='fill')setTimeout(()=>{if(snCur()===q)snHearIt();},200);
}
function snNext(){recKill();recState=null;ksHush();if(!SN.R)return;SN.R.k++;renderDrill();window.scrollTo(0,0);}
/* 排一排 */
function snTap(k){const q=snCur();if(!q||q.state!=='ask'||q.picked.includes(k))return;q.picked.push(k);renderDrill();
  /* the keyboard goes on to the next free tile, or to Check once the sentence has as many words as it needs */
  const b=(q.picked.length<q.words.length&&document.querySelector('#vDrill .sn-tiles button:not([disabled])'))||document.querySelector('#vDrill .sn-box .qfoot .btn');if(b)b.focus({preventScroll:true});}
function snUntap(j){const q=snCur();if(!q||q.state!=='ask')return;q.picked.splice(j,1);renderDrill();}
function snBuildCheck(){
  const q=snCur(); if(!q)return;
  const mine=q.picked.map(k=>q.tiles[k]);
  q.mine=mine; q.marks=snInOrder(mine,q.words); snMark(mine.join('')===q.words.join('')&&mine.length===q.words.length);
}
/* which of my tiles are in the right order: the longest sequence they share with the sentence (an extra tile is
   wrong alone, and does not make every tile after it wrong) */
function snInOrder(a,b){
  const m=a.length,n=b.length,L=Array.from({length:m+1},()=>new Array(n+1).fill(0));
  for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--)L[i][j]=a[i]===b[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  const ok=new Array(m).fill(false);let i=0,j=0;
  while(i<m&&j<n){if(a[i]===b[j]){ok[i]=true;i++;j++;}else if(L[i+1][j]>=L[i][j+1])i++;else j++;}
  return ok;
}
/* 填一填 */
function snPick(o){const q=snCur();if(!q||q.state!=='ask')return;q.chosen=o;snMark(o===q.t);}
function snType(){
  const q=snCur(), i=document.getElementById('snIn'); if(!q||!i)return;
  const v=i.value.replace(/\s/g,''); if(!v){i.focus();return;}
  q.chosen=v; snMark(v===q.t);
}
/* 聽一聽, 翻一翻: shown, then marked */
function snShow(){const q=snCur();if(!q||q.state!=='ask')return;const i=document.getElementById('snMine');if(i)q.mine=i.value.trim();q.state='shown';renderDrill();}
/* 說一說: the model, then mine */
function snBoth(){const q=snCur();if(!q)return;snSpeak(q.s.zh,0.85,()=>setTimeout(recPlay,250));}

/* ---------- drawing it ---------- */
/* Ask Claude about the sentence's word or pattern (js/ask.js). A sentence from his class is his class's: only the word goes along */
function snAsk(q){
  const s=q.s, x=Object.assign(s.src?{}:{in:s.zh},!s.src&&!q.ok&&(q.mode==='fill'||q.mode==='build')?{mine:q.mode==='fill'?q.chosen:q.mine.join(''),right:q.mode==='fill'?q.t:s.zh}:{});
  if(byId[s.key])return akWord(byId[s.key],x); if(s.g)return akGram(s.g,x); if(s.key.startsWith('g:'))return akGram(s.key.slice(2),x);
  if(!/^cl?:/.test(s.key))return ''; const t=s.key.replace(/^cl?:/,''), w=tmW(lvMine()[t])||{}; return akHtml(Object.assign({t,p:w.p,m:w.m},x));   /* a word of the Core 1000, or one said in class */
}
const snSrc=s=>s&&s.src?`<span class="sn-src" title="${s.src==='老師'?'said in class by the teacher':'a classmate’s sentence the teacher accepted'}">${s.src}</span>`:'';
function snSentHtml(s){return `<div class="sn-model"><div class="zh sn-zh">${snSrc(s)}${dcZh(s.zh)} <button class="spk" title="hear it" onclick="snSpeak(${JSON.stringify(s.zh).replace(/"/g,'&quot;')})">${SPK_SVG}</button></div>
  ${S.settings.showPy!==false?`<div class="py2">${tonePinyin(esc(s.py))}</div>`:''}<div class="small muted">${esc(s.en)}</div></div>`;}
function snGramLine(s){
  const p=s.g&&GP[s.g]&&GP[s.g].p, n=s.src?notionA(p?notionGram(s.g,GP[s.g].l):notionLesson(s.L)):'';   /* hers: its heading in his Notion notes */
  return p||n?`<div class="small muted sn-g">${p?`pattern: <b>${esc(p.t)}</b>${p.pat?' · '+esc(p.pat):''}`:''}${n?' '+n:''}</div>`:'';
}
function snRender(){
  const el=document.getElementById('vDrill'); if(!el)return;
  if(!snReady()){el.innerHTML=`<div class="rev-top"><span class="mtag rec">句子 Sentences</span><span><span class="link" onclick="snExit()">← drills</span></span></div><div class="card"><div class="small muted">Loading the sentences…</div></div>`;return;}
  const R=SN.R;
  if(!R){snMenu(el);return;}
  if(R.k>=R.qs.length){snEnd(el);return;}
  const q=R.qs[R.k], s=q.s, M=SN_MODES.find(m=>m[0]===q.mode), done=q.state==='done';
  let body='';
  if(q.mode==='build'){
    const res=done?q.mine.map((t,j)=>`<span class="zh ${(q.marks?q.marks[j]:t===q.words[j])?'ok':'no'}">${esc(t)}</span>`).join(''):'';
    body=`<div class="qen sn-en">${esc(s.en)}</div>
      ${done?`<div class="answer-line sn-line">${res||'<span class="no">nothing</span>'}</div>${snSentHtml(s)}${snGramLine(s)}`
      :`<div class="answer-line sn-line">${q.picked.map((k,j)=>`<button class="zh" onclick="snUntap(${j})">${esc(q.tiles[k])}</button>`).join('')||'<span class="ph">tap the words in order…</span>'}</div>
      <div class="chunks sn-tiles">${q.tiles.map((t,k)=>`<button class="zh" ${q.picked.includes(k)?'disabled':''} onclick="snTap(${k})">${esc(t)}</button>`).join('')}</div>
      <div class="small muted" style="text-align:center;margin-top:8px">${q.tiles.length-q.words.length===1?'One word does not belong.':'Two words do not belong.'}</div>
      <div class="qfoot"><button class="btn big" ${q.picked.length?'':'disabled'} onclick="snBuildCheck()">Check</button></div>`}`;
  }else if(q.mode==='fill'){
    const blank=done?`<span class="blank ${q.ok?'ok':'no'}">${esc(q.t)}</span>`:'<span class="blank">&nbsp;&nbsp;&nbsp;</span>';
    body=`<div class="qzh zh sn-fill">${esc(q.pre)}${blank}${esc(q.post)}</div>${done?'':`<div class="qen">${esc(s.en)}</div>`}
      ${done?`${q.ok?'':`<div class="small" style="text-align:center;color:var(--red)">yours: <span class="zh">${esc(q.chosen||'')}</span></div>`}${snSentHtml(s)}${snGramLine(s)}`
      :SN.hard?`<div class="sn-type"><input id="snIn" class="zh" lang="zh-Hant" autocomplete="off" placeholder="type the word" onkeydown="if(event.key==='Enter'&&!event.isComposing)snType()"><button class="btn" onclick="snType()">Check</button></div>`
      :`<div class="opts">${q.opts.map((o,k)=>`<button class="zh" title="${k+1}" onclick="snPick(${JSON.stringify(o).replace(/"/g,'&quot;')})">${esc(o)}</button>`).join('')}</div>`}`;
  }else if(q.mode==='hear'){
    const w=byId[s.key], lad=w&&tmOnLadder(s.key), wt=lad&&tmWordSt(s.key), already=!!(wt&&wt.l===tmToday());
    body=`<div class="hint">listen, write the whole sentence on paper, then check</div>
      <div style="text-align:center;margin:4px 0"><button class="spk lg" onclick="snHearIt()" title="hear it again (space)">${SPK_SVG}</button></div>
      ${q.state==='ask'?`<div class="qfoot"><button class="btn big" onclick="snShow()">Show the sentence</button></div>`
      :`${snSentHtml(s)}${snGramLine(s)}${lad?`<div class="small muted" style="text-align:center">${done?(q.wrote?'counted as a write of':'written already today, not counted again:'):already?'written already today, so it will not count again:':'counts as a write of'} <span class="zh">${esc(dcHead(w.t))}</span></div>`:''}
        ${done?'':`<div class="qfoot"><button class="btn ghost" data-sw="l" onclick="snMark(false)">Missed characters ✗</button><button class="btn" data-sw="r" onclick="snMark(true)">All correct ✓</button></div>`}`}`;
    if(q.state==='ask'&&!q.played){q.played=1;setTimeout(()=>{if(snCur()===q&&view==='drill')snHearIt();},250);}
  }else if(q.mode==='say'){
    body=`${snSentHtml(s)}
      <div class="qfoot sn-rec">
        <button class="btn ghost" onclick="snSpeak(snCur().s.zh,0.85)">▶ Model</button>
        ${recState&&recState.rec?`<button class="btn rec-on" onclick="recStop()">■ Stop</button>`:`<button class="btn ghost" onclick="recStart()">● Record</button>`}
        ${recState&&recState.url?`<button class="btn ghost" onclick="recPlay()">▶ Mine</button><button class="btn ghost" onclick="snBoth()">▶ Both</button>`:''}
      </div>
      ${recState&&recState.err?`<div class="small" style="color:var(--red);text-align:center">${esc(recState.err)}</div>`:''}
      ${done?'':`<div class="qfoot"><button class="btn ghost" data-sw="l" onclick="snMark(false)">Rough</button><button class="btn" data-sw="r" onclick="snMark(true)">Clean ✓</button></div>`}`;
    if(!q.played){q.played=1;setTimeout(()=>{if(snCur()===q&&view==='drill')snSpeak(s.zh,0.85);},250);}
  }else if(q.mode==='fix'){
    body=`<div class="hint">said in class · put it right</div><div class="zh sn-wrong">✗ ${esc(s.wrong)}</div>
      ${q.state==='ask'?`<textarea id="snMine" class="gtxt zh" lang="zh-Hant" placeholder="say it right, or write it…"></textarea>
        <div class="qfoot"><button class="btn big" onclick="snShow()">Show how she put it</button></div>`
      :`${q.mine?`<div class="small muted" style="text-align:center">yours: <span class="zh">${esc(q.mine)}</span></div>`:''}
        <div class="sn-right">${s.right.map(r=>`<div class="zh">${snSrc(s)}✓ ${dcZh(r)} <button class="spk" title="hear it" onclick="snSpeak(${JSON.stringify(r).replace(/"/g,'&quot;')})">${SPK_SVG}</button></div>`).join('')}</div>${s.why?`<div class="sn-why">${esc(s.why)}</div>`:''}
        ${gqCond(s.cond)?`<div class="gr-when"><b>What has to be true:</b> ${esc(gqCond(s.cond))}</div>`:''}${snGramLine(s)}
        ${done?'':`<div class="qfoot"><button class="btn ghost" data-sw="l" onclick="snMark(false)">Not yet</button><button class="btn" data-sw="r" onclick="snMark(true)">I had it ✓</button></div>`}`}`;
  }else{
    body=`<div class="qen sn-en">${esc(s.en)}</div>
      ${q.state==='ask'?`<textarea id="snMine" class="gtxt zh" lang="zh-Hant" placeholder="say it aloud, or write it…"></textarea>
        <div class="qfoot"><button class="btn big" onclick="snShow()">Show two ways to say it</button></div>`
      :`${q.mine?`<div class="small muted" style="text-align:center">yours: <span class="zh">${esc(q.mine)}</span></div>`:''}${snSentHtml(s)}
        ${s.alt?`<div class="sn-alt"><div class="lab">another way</div>${snSentHtml({zh:s.alt,py:s.apy,en:''})}</div>`:''}${snGramLine(s)}
        ${done?'':`<div class="qfoot"><button class="btn ghost" data-sw="l" onclick="snMark(false)">Not yet</button><button class="btn" data-sw="r" onclick="snMark(true)">I had it ✓</button></div>`}`}`;
  }
  el.innerHTML=`<div class="sbar"><i style="width:${Math.round(100*R.k/R.qs.length)}%"></i></div>
    <div class="rev-top"><span class="mtag rec">${esc(M[1]+' · '+M[2])}</span><span>${R.k+1} / ${R.qs.length} · ${R.ok} right · <span class="link" onclick="snExit()">exit</span></span></div>
    <div class="qbox sn-box">${R.title?`<div class="small muted" style="text-align:center;margin-bottom:4px">${esc(R.title)}</div>`:''}${body}
      ${done?`<div class="qfoot"><button class="btn big" onclick="snNext()">${R.k+1<R.qs.length?'Next':'Finish'}</button></div>${snAsk(q)}`:''}</div>`;
  if(q.mode==='fill'&&SN.hard&&!done){const i=document.getElementById('snIn');if(i&&document.activeElement!==i)i.focus({preventScroll:true});}
}
function snMenu(el){
  const X=snIdx(), live=shLesson(), hasFix=X.fix.some(f=>f.L<=live);
  if(SN.mode==='fix'&&!hasFix)SN.mode='build';
  const today=snLogOf(dkey(new Date())), ls=SN.mode==='fix'?[...new Set(X.fix.filter(f=>f.L<=live).map(f=>f.L))].sort((a,b)=>a-b):snLessons(), core=SN.mode!=='fix'&&Object.values(myDeck().w).some(w=>w.core!==undefined);
  const scopes=[['week',SN.mode==='fix'?'All so far':'This week'],...ls.map(l=>[String(l),lnLabel(l)]),...(core?[['core','Core 1000']]:[])];
  if(!scopes.some(x=>x[0]===String(SN.scope)))SN.scope='week';
  const n=snChoose(SN.mode,SN.scope,10).length;
  el.innerHTML=`<div class="rev-top"><span class="mtag rec">句子 Sentences</span><span><span class="link" onclick="snExit()">← drills</span></span></div>
    <div class="card">
      <div class="lab">${hasFix?'Six':'Five'} ways with a sentence · rounds of ten</div>
      <div class="sn-modes">${SN_MODES.filter(m=>m[0]!=='fix'||hasFix).map(([k,zh,en,d])=>`<button class="sn-mode${SN.mode===k?' on':''}" onclick="SN.mode='${k}';renderDrill()"><b class="zh">${zh}</b><span><b>${en}</b><span class="small muted">${d}</span></span></button>`).join('')}</div>
      ${SN.mode==='fill'?`<div class="seg" style="margin:8px 0 0"><button class="${SN.hard?'':'on'}" onclick="SN.hard=false;renderDrill()">Easy · four choices</button><button class="${SN.hard?'on':''}" onclick="SN.hard=true;renderDrill()">Hard · type it</button></div>`:''}
      <div class="lab" style="margin-top:12px">Sentences from</div>
      <div class="filters sn-scope">${scopes.map(([k,t])=>`<button class="${String(SN.scope)===k?'on':''}" onclick="SN.scope='${k}';renderDrill()">${esc(t)}</button>`).join('')}</div>
      <div class="small muted" style="margin:8px 0 12px">${SN.mode==='fix'?'Her corrections from class: '+(SN.scope==='week'?'this lesson’s first, then the earlier ones.':'this lesson’s.'):SN.scope==='week'?'This week’s words first (on the ladder, rungs 1 to 3), then the ones you missed lately'+(snLive()?', then the rest of '+esc(lnLabel(snLive())):'')+'.':SN.scope==='core'?'The Core 1000 words in My words.':'This week’s words of the lesson first, then the ones you missed, then the rest.'} A sentence never comes before its lesson.</div>
      <button class="btn big" ${n?'':'disabled'} onclick="snStart()">${n?'Start · '+n+' sentence'+(n===1?'':'s'):'No sentences here yet'}</button>
      <div class="small muted" style="text-align:center;margin-top:8px">Today: ${today.n} sentence${today.n===1?'':'s'}${today.n?' · '+today.ok+' right first time':''}</div>
    </div>`;
}
function snEnd(el){
  const R=SN.R, t=snLogOf(dkey(new Date())), wrote=R.qs.filter(q=>q.wrote).length;
  el.innerHTML=`<div class="card done"><div class="zhd zh">${R.ok>=R.qs.length*0.8?'太好了！':R.ok>=R.qs.length/2?'不錯！':'加油！'}</div>
    <div style="font-weight:600;font-size:var(--fs3)">${R.ok} of ${R.qs.length} right first time</div>
    <div class="small muted" style="margin-top:4px">Today: ${t.n} sentences · ${t.ok} right first time${wrote?` · ${wrote} write${wrote===1?'':'s'} counted on the ladder`:''}</div>
    <div class="row" style="justify-content:center;gap:8px;margin-top:16px"><button class="btn ghost" onclick="snExit()">Done</button><button class="btn" onclick="${R.mode==='two'?'snTwo()':'snRun(SN.R.mode,SN.R.scope,SN.R.qs.length,SN.R.title)'}">${R.mode==='two'?'Two more':'Another round'}</button></div></div>`;
  partyIfDone('#vDrill');
}
/* keys: space hears it again in 聽一聽 and 說一說; Enter goes on once a question is done */
function snKey(e){
  if(view!=='drill'||drillMode!=='sn'||dq||!SN.R||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
  const tg=e.target;if(tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable))return;
  const q=snCur(); if(!q)return;
  if(e.code==='Space'&&(q.mode==='hear'||q.mode==='say')){e.preventDefault();e.stopImmediatePropagation();q.mode==='hear'?snHearIt():snSpeak(q.s.zh,0.85);}
  else if(q.mode==='fill'&&!SN.hard&&q.state==='ask'&&/^[1-4]$/.test(e.key)&&q.opts[+e.key-1]){e.preventDefault();e.stopImmediatePropagation();snPick(q.opts[+e.key-1]);}
  else if(e.key==='Enter'&&q.state==='done'){e.preventDefault();e.stopImmediatePropagation();snNext();}
}

/* ---------- the word page, in the dictionary ---------- */
/* For a course word with a page: 搭配 (the chunks it turns up in), 句子 (its sentences, each with a speaker), 比一比 (its
   nearest confusable and the test that decides), and what the word brings with it in Taiwan, where there is something to tell. Filled in once the sentences are loaded. */
/* The pages of an entry: one for each of its course words he has met that has one, in the book's order (亂 the adverb
   and 亂 the adjective of one lesson; 理想 of two lessons); before he has met any, the last one's. */
function snPagesOf(cws){
  if(!snReady())return [];
  const live=shLesson(), has=cws.filter(w=>SENTENCES.p[w.id]||SENTENCES.w[w.id]), met=has.filter(w=>w.l<=live);
  return (met.length?met:has.slice(-1)).map(w=>({w,p:SENTENCES.p[w.id]||{},ss:(SENTENCES.w[w.id]||[]).map(i=>snIdx().list[i]).filter(s=>s.L<=live).sort((a,b)=>!!b.src-!!a.src)}));
}
/* which: the course has the word more than once (方便 the state, 方便 the verb), so the page says whose it is, by its part
   of speech and its meaning, even when the other one has no page */
function snPageHtml(P,which){
  const head=dcHead(P.w.t), out=[];
  if(which)out.push(`<div class="dc-sec sn-whose">${P.w.pos?`<span class="tag">${lvPosHtml(P.w.pos)}</span> `:''}${esc(P.w.m)}</div>`);
  if(P.p.c&&P.p.c.length)out.push(`<div class="dc-sec"><div class="dc-lab">搭配 · what it goes with</div><div class="sn-col">${P.p.c.map(c=>`<span>${dcZh(c)}</span>`).join('')}</div></div>`);
  if(P.ss.length)out.push(`<div class="dc-sec"><div class="dc-lab">句子 · tap ▶ to hear</div>${P.ss.map(s=>`<div class="sn-row"><button class="spk" title="hear it" onclick="snSpeak(${JSON.stringify(s.zh).replace(/"/g,'&quot;')})">${SPK_SVG}</button><div><div class="zh">${snSrc(s)}${dcZh(s.zh)}</div><div class="us-sub">${S.settings.showPy!==false?`<span class="us-py">${tonePinyin(esc(s.py))}</span>`:''}<span>${esc(s.en)}</span></div></div></div>`).join('')}</div>`);
  if(P.p.v)out.push(`<div class="dc-sec"><div class="dc-lab">比一比</div><div class="sn-cmp"><b class="zh">${esc(head)}</b> or <b class="zh">${dcZh(P.p.v[0])}</b>? ${esc(P.p.v[1])}</div></div>`);
  if(P.p.n)out.push(`<div class="notebox tw"><b>Taiwan</b> ${esc(P.p.n)}</div>`);
  return out.join('');
}
function snPageFill(M){
  const host=document.getElementById('dcPage'); if(!host||!M.cws.length)return;
  if(!snReady()){snLoad().then(ok=>{if(ok&&dcTop()===M.t)snPageFill(M);});return;}
  const Ps=snPagesOf(M.cws); host.innerHTML=Ps.map(P=>snPageHtml(P,M.cws.length>1)).join('');
}
/* the answer side of a card: the 搭配 line only, the rest one tap away */
function snCollo(w){
  if(!w||w.mine||!byId[w.id])return '';
  if(!snReady()){snLoad();return '';}
  const p=SENTENCES.p[w.id]; if(!p||!p.c||!p.c.length)return '';
  return `<div class="sn-collo"><span class="zh">${p.c.slice(0,4).map(c=>dcZh(c)).join(' · ')}</span> <span class="link small" onclick="event.stopPropagation();dcOpenWord('${w.id}')">more ›</span></div>`;
}

/* ---------- the pattern card, in Grammar ---------- */
/* a point's sentences from his class, up to three, once the sentences are loaded and his lesson has reached them; first
   those that hold the pattern itself (幸虧 before 還好, which the teacher gave beside it) */
function snFromClass(id){
  if(!snReady())return [];
  const key=GP[id]?GP[id].p.t.split(' · ')[0].match(/\p{Script=Han}+/gu)||[]:[], holds=s=>key.filter(k=>s.zh.includes(k)).length;
  return (SENTENCES.g[id]||[]).map(i=>snIdx().list[i]).filter(s=>s.src&&snOk(s)).sort((a,b)=>holds(b)-holds(a)).slice(0,3);
}
/* A Book 3 point, inside the row Grammar opens (gramCard, js/grammar.js): its trap in one line, three model sentences,
   Build 5 (排一排 on its sentences), and what the teacher corrected in class with 改一改. Its spacing is the stylesheet's.
   kinds: the point's own sentences, sorted by what they show; then only the class's stand before them, one until "more". */
function snPatCard(p,kinds){
  if(!snReady()){snLoad().then(ok=>{if(ok&&view==='gram'&&!gq)renderGram();});return kinds;}
  const ids=SENTENCES.g[p.id]||[], trap=SENTENCES.t&&SENTENCES.t[p.id], fx=snIdx().fix.filter(f=>f.g===p.id&&snOk(f));
  if(!ids.length&&!trap&&!fx.length)return kinds;
  const all=ids.map(i=>snIdx().list[i]).filter(snOk), ss=kinds?snFromClass(p.id).slice(0,gramMore?3:1):all.slice().sort((a,b)=>!!b.src-!!a.src).slice(0,3), head=p.t.split(' · ')[0];
  return `<div class="sn-pat">${trap?`<div class="notebox trap"><b>The trap</b> ${esc(trap)}</div>`:''}
    ${ss.length?`<div class="dc-lab">${kinds?'From class':'Three models'}</div>${ss.map(s=>`<div class="gsent"><span class="z zh">${snSrc(s)}${esc(s.zh)}</span><button class="spk" onclick="event.stopPropagation();snSpeak(${JSON.stringify(s.zh).replace(/"/g,'&quot;')})">${SPK_SVG}</button><span class="e">${esc(s.en)}</span></div>`).join('')}`:''}${kinds}
    ${all.length?`<button class="btn sm ghost" onclick="event.stopPropagation();snGram('${p.id}')">Build 5 · 排一排</button>`:''}
    ${fx.length?`<div class="dc-lab">Corrected in class</div><div class="sn-fixes">${fx.map(f=>`<div><span class="no zh">✗ ${esc(f.wrong)}</span> → <span class="ok zh">✓ ${esc(f.right.join(' ／ '))}</span>${f.why?`<div class="muted">${esc(f.why)}</div>`:''}</div>`).join('')}</div>
    <button class="btn sm ghost" onclick="event.stopPropagation();snRun('fix','g:${p.id}',${Math.min(fx.length,10)},${JSON.stringify('改一改 · '+head).replace(/"/g,'&quot;')},'gram')">改一改 · Fix it</button>`:''}</div>`;
}

DRILL_SCREENS.sn={start:snOpen,render:snRender};   /* 句子 Sentences (js/drills.js) */
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
