/* The Drill tab: the list of drills (DMODES), the full-screen ones that paint the tab themselves (DRILL_SCREENS),
   and the drills that live here: recognition, tones, dictation, speaking and recording, 口試, which-one and the
   reading sprint. Sentences (句子, five modes) are js/sentences.js. */

/* A miss in a drill, of a word that is not on the ladder (a word on it takes the miss as a write: tmWrite). It goes
   on the hard list, and a word of the older books missed in recognition has its read card marked missed. A hit
   never moves an FSRS card forward. */
function drillMiss(wid,mode){
  addHard(wid);
  const c=S.cards[cardId(wid,'rec')];
  if(mode==='rec'&&c&&c.st!==undefined&&!tmHas(wid))rate(cardId(wid,'rec'),1);
  save();
}

/* ---------- DRILL ---------- */
/* the drills, in the order their tiles are shown: [mode, name, what it is] */
const DMODES=[
  ['reh','聽寫 rehearsal','a set, as in class · hear it all, write it all, mark it'],
  ['slip','Your slips','the characters you write wrong · see what differs, then write them'],
  ['sn','句子 Sentences','排一排 · 填一填 · 聽一聽 · 說一說 · 翻一翻 · rounds of ten'],
  ['rec','認字 Recognition','see it · know it'],
  ['wp','句型 Which pattern?','他十點＿＿來 · 就 or 才？ · the test that decides'],
  ['dict','聽寫 Dictation','one word at a time · pinyin → write it'],
  ['tone','聲調 Tones','hear the pattern'],
  ['mtest','寫字測驗 Crash course','English + pinyin → write it · sort into six piles'],
  ['listen','聽力 Listening','dialogues and passages, lesson by lesson · questions first, then the text'],
  ['tocfl','TOCFL practice','listening and reading · timed sets of twenty · what you missed'],
  ['read','閱讀 Reading sprint','ten sentences, tap what you don’t know'],
  ['speak','口說 Speaking','say it · record it'],
  ['exam','口試 Speaking exam','three minutes on the lesson · pick patterns and words, tick them off, hear yourself'],
  ['tcoach','聲調教練 Tone coach','record yourself · see your tones drawn and judged'],
  ['story','短文 Stories','short readings from the words you know · tap for meanings'],
  ['usage','用法 Phrases','pick a lesson · say the phrase each word lives in']];
let drillMode=null, drillScope='lesson', drillLesson=21, dq=null, recState=null;

function drillWords(){
  /* a frequency tier */
  let pool;
  if(drillScope==='hard') pool=(S.hard||[]).map(id=>byId[id]).filter(Boolean);
  else if(drillScope==='due') pool=WORDS.filter(w=>MODES.some(m=>{const c=S.cards[cardId(w.id,m)];return c&&c.st!==undefined&&c.due<=Date.now();}));
  else if(drillScope==='deck') pool=WORDS.filter(w=>tracked(w.id));
  else if(drillScope==='cat'){const c=lvCat(drillCat),seen=new Set();pool=c?c.w.map(id=>byId[id]).filter(w=>w&&!seen.has(w.t)&&seen.add(w.t)):[];}   /* a category's class words, each once (js/levels.js) */
  else pool=WORDS.filter(w=>w.l===drillLesson);
  return pool.filter(drAsks);
}
/* a word the drills ask: not a name while names are off, and not a word with no character to write (EMBA, KTV) */
function drAsks(w){return tmHas(w.id)?!tmSkips(w):!tmNoHan(w)&&(S.settings.includeNames||!isName(w));}
function drillPoints(){
  if(drillScope==='lesson') return (GRAMMAR[drillLesson]||[]);
  let out=[]; for(let l=1;l<=MAX_LN;l++) out=out.concat(GRAMMAR[l]||[]);
  return out;
}

function startDrill(mode){
  /* a full-screen drill mode (DRILL_SCREENS) starts itself */
  const x=DRILL_SCREENS[mode];if(x)return x.start();
  /* the tone coach lets go of the microphone; its own mode starts itself */
  tcRelease();if(mode==='tcoach')return tcStart();
  /* speech and the microphone never outlive the screen that started them */
  recKill();try{lsStop();}catch(e){}
  /* the writing test */
  if(mode==='mtest')return mtResume();
  /* the reading sprint */
  if(mode==='read')return startRead();
  /* rec / tone / dict / sent / speak: build the question list */
  drillMode=mode; dq=null; recState=null;
  const qs=[];
  if(mode==='rec'||mode==='tone'||mode==='dict'){
    let pool=drillWords();
    if(pool.length<2){renderDrill();return;}
    const N=Math.min(20,Math.max(6,pool.length));
    const order=shuf(pool).slice(0,N);
    for(const w of order){
      if(mode==='dict'){qs.push({mode:'dict',w});continue;}
      if(mode==='tone'){
        const seq=toneSeq(w.p); if(!seq.length||seq.every(t=>t===0)){continue;}
        const opts=new Set([seq.join('-')]);
        let guard=0;
        while(opts.size<4&&guard++<40){
          const alt=seq.map(t=>Math.random()<0.6?(1+Math.floor(Math.random()*4)):t);
          if(alt.join('-')!==seq.join('-'))opts.add(alt.join('-'));
        }
        qs.push({mode:'tone',w,correct:seq.join('-'),opts:shuf([...opts])});
        continue;
      }
      qs.push(drillRecQ(w));
    }
  } else if(mode==='speak'){
    const pts=drillPoints().filter(p=>p.s&&p.s.length);
    const lines=[];
    for(const p of pts) for(const s of p.s) lines.push({p,s});
    for(const L of shuf(lines).slice(0,12)) qs.push({mode:'speak',p:L.p,s:L.s});
  }
  dq={qs:shuf(qs),i:0,ok:0,state:'ask',chosen:null};
  renderDrill();
}
function drillAnswer(ok){
  const q=dq.qs[dq.i];
  if(!ok&&!q._requeued&&q.w)dq.qs.push(Object.assign({},q,{_requeued:true,_played:0}));   /* a miss comes back once at the end of the round */
  if(q.w)sdAnswer(q.mode==='tone'?'t':'r',q.w.id,ok?3:1);
  if(ok)dq.ok++; else q.bad=true;
  if(!ok&&q.w)drillMiss(q.w.id,'rec');
  dq.state='done';renderDrill();frTurned();
}
/* how he said a sentence himself: nothing new to read, so the next one */
function drillSaid(ok){if(ok)dq.ok++;else dq.qs[dq.i].bad=true;haptic(ok?'good':'again');drillNext();}
/* A 聽寫 question graded: 1 missed, 2 shaky, 3 wrote it. It is a write (tmWrite): a word on the ladder takes it as in
   the day's set. After "meaning" a 3 counts as a 2. A word not on the ladder: a miss goes on the hard list. A miss
   comes back once at the end of the round. He has seen the character, so the next word follows at once. */
function drillGrade(g){
  const q=dq&&dq.qs[dq.i]; if(!q||!q.w||dq.state!=='reveal')return;
  if(q.peek&&g===3)g=2;
  if(g===1&&!q._requeued)dq.qs.push(Object.assign({},q,{_requeued:true,_played:0,peek:0}));
  sdAnswer('w',q.w.id,g); if(g===3)dq.ok++; if(g===1)q.bad=true;
  slWrote(q.w.id,g); if(!tmWrite(q.w.id,g)&&g===1)drillMiss(q.w.id,'prod');
  haptic(g===1?'again':'good'); drillNext();
}
/* a question of 認字: the characters, the meaning or the sound, and four words to choose from, those of its lesson first */
function drillRecQ(w){
  const bank=WORDS.filter(w=>!isName(w));
  const kind=['c2m','m2c','a2c'][Math.floor(Math.random()*3)];
  const seenT=new Set([w.t]), seenM=new Set([w.m]);
  const distinct=list=>shuf(list).filter(x=>x.id!==w.id&&!seenT.has(x.t)&&!seenM.has(x.m)&&seenT.add(x.t)&&seenM.add(x.m));
  let distr=distinct(bank.filter(x=>x.l===w.l)).slice(0,3);
  if(distr.length<3)distr=distr.concat(distinct(bank).slice(0,3-distr.length));
  return {mode:'rec',kind,w,opts:shuf([w,...distr])};
}
/* a round over given words, straight to the first: Review's "extra writes" and a lesson's "try it first" (dict), the words before the
   crash course (rec). back: the tab it came from */
function drillRun(mode,ids,title,back){
  const ws=ids.map(id=>tmW(id)).filter(Boolean), qs=ws.map(w=>mode==='rec'?drillRecQ(w):{mode,w});
  if(!qs.length){toast('No words to write');return;}
  recKill(); drillMode=mode; dq={qs,i:0,ok:0,state:'ask',chosen:null,title:title||'',back}; go('drill');
}
function drillPick(i){
  if(!dq||dq.state!=='ask')return;
  const q=dq.qs[dq.i];dq.chosen=i;
  const ok=q.mode==='tone'?q.opts[i]===q.correct:q.opts[i].id===q.w.id;
  drillAnswer(ok);
}
function drillNext(){recDrop();dq.i++;dq.state='ask';dq.chosen=null;renderDrill();frTurned();window.scrollTo(0,0);}

/* recording */
let REC_ACTIVE=null, REC_N=0;   /* the one live MediaRecorder, tracked apart from recState so it can always be stopped; and how often it was told to stop, because
   the microphone may come long after it was asked for (the permission), when he has left */
async function recStart(){
  recKill(); const n=REC_N; let stream=null;
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(n!==REC_N){stream.getTracks().forEach(t=>t.stop());return;}
    const mr=new MediaRecorder(stream);const chunks=[];
    if(recState&&recState.url)URL.revokeObjectURL(recState.url);
    const mine={rec:mr,url:null};
    mr.ondataavailable=e=>chunks.push(e.data);
    mr.onstop=()=>{
      stream.getTracks().forEach(t=>t.stop());          /* release the microphone whatever happens next */
      if(REC_ACTIVE===mr)REC_ACTIVE=null;
      if(recState!==mine)return;                         /* the card moved on — this take belongs to nothing */
      recState={url:URL.createObjectURL(new Blob(chunks,{type:mr.mimeType||'audio/webm'})),rec:null};
      if(view==='drill')renderDrill();};
    recState=mine;REC_ACTIVE=mr;mr.start();renderDrill();
  }catch(e){if(stream)stream.getTracks().forEach(t=>t.stop());if(n!==REC_N)return;recState={err:'Mic unavailable — check the browser permission.'};renderDrill();}
}
function recStop(){if(recState&&recState.rec)recState.rec.stop();}
function recPlay(){if(recState&&recState.url)new Audio(recState.url).play().catch(()=>{});}

/* The Drill tab: the menu, or the drill that is open. A full-screen one (DRILL_SCREENS), the tone coach and the writing test paint
   themselves; a round of questions (dq) is drawn here, in the frame every round stands in (js/frame.js). */
function renderDrill(){
  const el=document.getElementById('vDrill'), x=DRILL_SCREENS[drillMode];
  if(drillMode&&dq){if(dq.i>=dq.qs.length)drillEnd(el);else drillAsk(el);return;}
  if(x&&!dq){x.render();return;}
  if(drillMode==='tcoach'&&TC.list.length){tcRender();return;}
  if(drillMode==='mtest'){mtRender();return;}
  drillMenu(el);
}
/* the menu: where the words come from, on one line that opens its sheet; the drills themselves are the tiles. Its fold ends with the
   tone summary and the map of tone pairs */
function drillMenu(el){
  const tile=m=>`<button class="dcard" onclick="startDrill('${m[0]}')"><b>${m[1]}</b><span>${m[2]}</span></button>`;
  const a=shAbout('drillMenu','What a drill counts for',
    `<p>Every word you write and mark counts as its write for today, as in Review; 認字 and the tones never move it.</p>
     <p>The scope is where a drill takes its words and grammar points from: one lesson, your hard list, the cards due now, or the whole deck. Tap the line to change it.</p>`);
  el.innerHTML=`
    <div class="rwl dr-scope">${shRow({on:'drScopeSheet()',t:'Scope: '+esc(drScopeName(drillScope)),d:drScopeCount(drillScope),ctl:a.q})}</div>${a.note}
    <div class="card"><div class="dgrid top4">${DMODES.filter(m=>DRILL_TOP.includes(m[0])).map(tile).join('')}</div></div>
    <details class="guide fold-drills"${moreDrills?' open':''} ontoggle="moreDrills=this.open"><summary>More drills · one word at a time, tones, the crash course, listening, speaking, stories, 口試 ›</summary>
      <div class="dgrid">${DMODES.filter(m=>!DRILL_TOP.includes(m[0])).map(tile).join('')}</div>
      <div class="tc-panel">${tcPanel()}</div>
    </details>`;
}
/* out of a round, to where it was begun: the last screen of a session, a lesson in the Library, or the menu */
function drillExit(){recDrop();const b=dq&&dq.back;dq=null;drillMode=null;shBackTo(b);frTurned();}
/* one question: what is asked and its answer (body), and the one thing to press (foot) */
function drillAsk(el){
  const q=dq.qs[dq.i], done=dq.state==='done', m=DMODES.find(m=>m[0]===drillMode);
  const c=q.mode==='dict'?drillWrite(q):q.mode==='speak'?drillSpeak(q):q.mode==='read'?drillRead(q):{body:q.mode==='tone'?drillTone(q,done):drillRec(q,done)};
  el.innerHTML=frPage({p:(dq.i+(done?1:0))/dq.qs.length,kind:esc(dq.title||(m?m[1]:'Drill')),at:`${dq.i+1} / ${dq.qs.length}${q._requeued?' · again':''}`,exit:'drillExit()',cls:c.cls,body:c.body,foot:done?frBtn('Next →','drillNext()'):c.foot||''});
  if(q.mode==='dict'&&dq.state==='ask'&&!q._played){q._played=1;setTimeout(()=>speakWord(q.w.id),150);}
  drillAnswerFlash();
}
/* 認字: one of four, by the meaning, by the characters or by ear */
function drillRec(q,done){
  const w=q.w, mark=(o,i)=>!done?'':o.id===w.id?' right':dq.chosen===i?' wrong':'';   /* after the answer: the right choice, and the one taken if it was wrong */
  const zh=()=>`<div class="opts">${q.opts.map((o,i)=>`<button class="zh dr-zh${mark(o,i)}" onclick="drillPick(${i})">${esc(o.t)}</button>`).join('')}</div>`;
  const ask=q.kind==='c2m'?`<div class="bigzh zh">${esc(w.t)}</div><div class="hint">what does it mean?</div>
      <div class="opts sm dr-one">${q.opts.map((o,i)=>`<button class="${mark(o,i)}" onclick="drillPick(${i})">${esc(o.m)}</button>`).join('')}</div>`
    :q.kind==='m2c'?`<div class="meaning dr-m">${esc(w.m)}</div><div class="hint">which character?</div>${zh()}`
    :`<div class="hint">listen — which word is it?</div><div class="dr-spk"><button class="spk lg" onclick="speakWord('${w.id}')">${SPK_SVG}</button></div>${zh()}`;
  return ask+(done?`<div class="revealbox"><span class="zh dr-back">${dcZh(w.t)}</span> <span class="pyline dr-py">${tonePinyin(esc(w.p))}</span> ${spkBtn(w.id)}<div class="small muted">${esc(w.m)}</div>${compLines(w.t)}</div>`:'');
}
function drillTone(q,done){
  const w=q.w;
  return `<div class="bigzh zh dr-w">${esc(w.t)}</div><div class="small muted">${esc(w.m)}</div><div class="hint">which tone pattern?</div>
      <div class="opts">${q.opts.map((o,i)=>`<button class="tonebtn ${done?(o===q.correct?'right':(dq.chosen===i?'wrong':'')):''}" onclick="drillPick(${i})">${esc(toneLabel(o.split('-').map(Number)))}</button>`).join('')}</div>
      ${done?`<div class="revealbox"><span class="pyline dr-py">${tonePinyin(esc(w.p))}</span> ${spkBtn(w.id)}</div>`:''}`;
}
/* read a sentence of a pattern aloud, hear the model and himself, and say how it was: then the next one */
function drillSpeak(q){
  const s=q.s;
  return {body:`<div class="gp-head"><b>${esc(q.p.t)}</b></div><div class="qzh zh dr-s">${esc(s.zh)}</div>${s.py?`<div class="py2">${tonePinyin(esc(s.py))}</div>`:''}<div class="small muted">${esc(s.en)}</div>
      <div class="row sn-rec"><button class="btn ghost" onclick="playAudio('${esc(s.zh).replace(/'/g,"\\'")}')">▶ Model</button>
        ${recState&&recState.rec?`<button class="btn rec-on" onclick="recStop()">■ Stop</button>`:`<button class="btn ghost" onclick="recStart()">● Record</button>`}
        ${recState&&recState.url?`<button class="btn ghost" onclick="recPlay()">▶ Mine</button>`:''}</div>
      ${recState&&recState.err?`<div class="small dr-err">${esc(recState.err)}</div>`:''}`,foot:frMarks('Rough','Clean','drillSaid')};
}
/* 聽寫, a word: the voice and the pinyin (the same front as the day's set: js/sitting.js, tmFront), the meaning one tap away; then the
   character and the marks, three for a word on the ladder and two for any other. A mark brings the next word */
function drillWrite(q){
  const w=q.w, lad=tmOnLadder(w.id), hint='<div class="hint">聽寫 — listen, write it on paper, then check</div>';
  if(dq.state==='ask')return {body:hint+tmFront(w,!!q.peek,'drillPeek()'),foot:frBtn('Show the character','drillShow()')};
  const g=(n,sw,t)=>`<button data-sw="${sw}" onclick="drillGrade(${n})"><span class="g${n}">${t}</span></button>`;
  return {body:`${hint}<div class="bigzh zh dr-w">${w.mine?esc(w.t):dcZh(w.t)}</div>
      <div class="row dr-row"><span class="pyline">${tonePinyin(esc(w.p))}</span>${spkBtn(w.id)}${w.mine?'':awBtn(w.t,w.p)}${lvChipW(w)}</div>
      <div class="meaning">${esc(w.m)}</div>${w.s?`<div class="simpnote">简体 ${esc(w.s)}</div>`:''}${compLines(w.t)}
      ${q.peek&&lad?'<div class="small muted">You looked at the meaning: ~ Shaky is the best this write can get.</div>':''}`,
    foot:lad?`<div class="grades ${q.peek?'g2':'g3'}">${g(1,'l','✗ Missed')}${g(2,'u','~ Shaky')}${q.peek?'':g(3,'r','✓ Wrote it')}</div>`
      :frBtn('Missed it ✗','drillGrade(1)',{ghost:1,sw:'l'})+frBtn('Wrote it right ✓','drillGrade(3)',{sw:'r'})};
}
function drillPeek(){dq.qs[dq.i].peek=1;renderDrill();}
function drillShow(){dq.state='reveal';renderDrill();frTurned();window.scrollTo(0,0);}
/* the end: what was missed, each once (a tap opens a word's entry and says a sentence), and another round of the same */
function drillEnd(el){
  const miss=[...new Map(dq.qs.filter(q=>q.bad&&q.w).map(q=>[q.w.id,q.w])).values()], said=dq.qs.filter(q=>q.bad&&!q.w&&q.s), cat=drillScope==='cat'&&drillMode==='rec'&&!dq.title, n=dq.qs.length;
  el.innerHTML=frEnd({ok:dq.ok,n,sub:drillMode==='dict'?'Each write counted as today’s write of its word, as in Review.'+(miss.some(w=>!tmOnLadder(w.id))?' A missed word outside the term is on your hard list.':''):miss.length?'The words you missed are on your hard list.':'',
    rows:miss.map(w=>shRow({on:`dcOpen('${esc(w.t.split('（')[0])}')`,t:`<span class="zh" lang="zh-Hant">${esc(w.t.split('（')[0])}</span> <span class="pyline">${tonePinyin(esc(w.p))}</span>`,d:esc(w.m)})).concat(said.map(q=>frLine(q.s.zh,q.s.en))),
    done:'drillExit()',again:cat?`dq=null;startDrill('reh')`:dq.title?'':`startDrill('${drillMode}')`,againT:cat?`聽寫 rehearsal · ${esc(lvCatName())}`:''});
  if(!dq.party){dq.party=1;partyIfDone('#vDrill');}   /* once a round: not again each time the tab is opened on its score */
}
/* answer flash, applied after the re-render, where the buttons actually are */
function drillAnswerFlash(){
  if(!dq||dq.state!=='done'||!animOn())return;const r=document.querySelector('#vDrill .opts button.right'), w=document.querySelector('#vDrill .opts button.wrong');if(r)r.classList.add('pop');if(w)w.classList.add('shake');
}

/* ---- 6. Reading sprint ---- */
/* A sentence in the pieces he taps: the longest word he has, else single characters run together. Small words that are no entry of their own are named here. */
const SEG_SMALL=['嗎','呢','吧','的','得','都','也','很','不','沒','了','還是','或是','可以','會','能','想','要','先','再','就','比','跟','給','把','別','最','更','太','常','剛','已經','應該','打算','因為','所以','可是','不過','要是','一樣','每','只','又','從','到','在','離','當然','好像','需要','希望','一直','最好'];
const SEG_WORDS=(()=>{const s=new Set(SEG_SMALL);WORDS.forEach(w=>{const h=w.t.split('（')[0].replace(/[^㐀-鿿]/g,'');if(h)s.add(h);});return s;})();
function segZh(zh){
  const clean=zh.replace(/[。？！]/g,'');
  const parts=clean.split(/(，)/).filter(Boolean);
  const out=[];
  for(const part of parts){
    if(part==='，'){out.push('，');continue;}
    let i=0;
    while(i<part.length){
      let hit=null;
      for(let L=Math.min(5,part.length-i);L>=2;L--){
        if(SEG_WORDS.has(part.substr(i,L))){hit=part.substr(i,L);break;}
      }
      if(hit){out.push(hit);i+=hit.length;}
      else{out.push(part[i]);i++;}
    }
  }
  // merge lone singles with a neighbor to keep chips meaningful
  const merged=[];
  for(const c of out){
    if(c.length===1&&c!=='，'&&merged.length&&merged[merged.length-1].length===1&&merged[merged.length-1]!=='，')merged[merged.length-1]+=c;
    else merged.push(c);
  }
  return merged;
}
const WORD_BY_T=(()=>{const m={};WORDS.forEach(w=>{const k=w.t.split('（')[0];if(!m[k]||w.l<m[k].l)m[k]=w;});return m;})();
function readPool(){const cl=S.settings.curLesson||22, lo=Math.max(1,cl-4);const out=[];for(let l=lo;l<=cl;l++)(GRAMMAR[l]||[]).forEach(p=>p.s.forEach(s=>{if(s.zh.length>=8)out.push({p,s,l,wt:l===cl?3:l===cl-1?2:1});}));return out;}
function startRead(){const pool=readPool();const qs=[];let bag=pool.slice();while(qs.length<10&&bag.length){const tot=bag.reduce((a,x)=>a+x.wt,0);let r=Math.random()*tot,i=0;for(;i<bag.length;i++){r-=bag[i].wt;if(r<=0)break;}const it=bag[i];bag.splice(i,1);qs.push({mode:'read',p:it.p,s:it.s,l:it.l,segs:segZh(it.s.zh),unk:new Set()});}
  drillMode='read';dq={qs,i:0,ok:0,state:'ask',chosen:null};go('drill');}
function readTap(i){const q=dq.qs[dq.i];if(dq.state!=='ask')return;if(q.unk.has(i))q.unk.delete(i);else q.unk.add(i);renderDrill();}
function readMark(ok){const q=dq.qs[dq.i];if(ok)dq.ok++;else q.bad=true;q.unk.forEach(i=>{const w=WORD_BY_T[q.segs[i]];if(w){addHard(w.id);}});if(q.unk.size)toast(q.unk.size+' word'+(q.unk.size>1?'s':'')+' → hard list');haptic(ok?'good':'again');drillNext();}
function drillRead(q){
  const ask=dq.state==='ask';
  return {body:`<div class="readline">${q.segs.map((c,i)=>c==='，'?'<span class="pun">，</span>':`<button class="seg zh ${q.unk.has(i)?'unk':''} ${WORD_BY_T[c]?'':'nw'}" onclick="readTap(${i})">${esc(c)}</button>`).join('')}</div>
    ${ask?'<div class="qen">read it aloud · tap any word you don’t know · then reveal</div>':`<div class="qen dr-en">${esc(q.s.en)}</div>${q.s.py?`<div class="py2">${tonePinyin(esc(q.s.py))} ${spkBtnText(q.s.zh)}</div>`:''}<div class="small muted">${esc(lnLabel(q.l))} · pattern: <b>${esc(q.p.t)}</b> ${notionLink(q.l)}</div>`}`,
    foot:ask?frBtn('Reveal','drillShow()'):frMarks('Didn’t get it','Understood','readMark')};
}

/* the recording too is let go, and not only the microphone */
function recDrop(){recKill();if(recState&&recState.url)URL.revokeObjectURL(recState.url);recState=null;}
function recKill(){REC_N++;try{if(REC_ACTIVE&&REC_ACTIVE.state!=='inactive')REC_ACTIVE.stop();}catch(e){}}
/* ---- the menu: four drills on top, the rest in one fold ---- */
const DRILL_TOP=['reh','sn','rec','wp'];
let moreDrills=false;
/* ---- the scope (v77): one line on the menu, its choices in a sheet ---- */
function drScopeName(s){return s==='lesson'?'Book '+bookOf(drillLesson)+' · Lesson '+lnInBook(drillLesson):s==='hard'?'My hard list':s==='due'?'Due now':s==='cat'?lvCatName():'Whole deck';}
/* what a scope holds, in the words of the line: worked out as the drills themselves would (drillWords, drillPoints) */
function drScopeCount(s){
  const was=drillScope; let n=0,g=0;
  try{drillScope=s;n=drillWords().length;g=drillPoints().length;}finally{drillScope=was;}
  return n+' word'+(n===1?'':'s')+' · '+g+' grammar point'+(g===1?'':'s');
}
/* The sheet: a row for each place the words can come from (a tap chooses it and closes the sheet), and under
   "A lesson" its book and lesson, which change the line on the page at once and leave the sheet up. */
function drScopeSheet(){
  const row=(s,t,d)=>shRow({on:`drScopeSet('${s}')`,t,d:(d?d+' · ':'')+drScopeCount(s),r:drillScope===s?'✓':''});
  gramSheet('dr-scope-s',`<div class="sheet-h"><b>Scope</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="small muted dr-sub">Where a drill takes its words and grammar points from.</div>
    ${row('lesson','A lesson',esc(drScopeName('lesson')))}
    <div class="dr-pick">${lessonPick(drillLesson,'drScopeLesson(v)')}</div>
    ${row('hard','My hard list')}${row('due','Due now')}${row('deck','Whole deck')}${lvCat(drillCat)?row('cat',esc(lvCatName()),'a category'):''}
    <div class="sacts"><button class="btn ghost" onclick="shClose()">Done</button></div>`);
}
function drScopeSet(s){drillScope=s;dq=null;shClose();renderDrill();}
function drScopeLesson(v){drillScope='lesson';drillLesson=v;dq=null;renderDrill();drScopeSheet();}

/* Full-screen drill modes register here instead of wrapping startDrill / renderDrill again:
   DRILL_SCREENS[mode] = {start, render}. start() sets drillMode and calls go('drill'); render() paints #vDrill while dq is null. */
const DRILL_SCREENS={};
DRILL_SCREENS.wp={start:wpStart,render:wpRender};   /* 句型 Which pattern? (js/grammar.js) */
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
