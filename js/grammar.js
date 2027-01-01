/* Grammar: the Grammar tab (a lesson's patterns as rows that open in place, the lesson's sheet, the families) and its
   quiz, grammar points as cards in the review queue, and 句型 Which pattern?. */

/* ============ GRAMMAR DRILLS ============ */
let gramLesson=1, gq=null, gramOpen={};
const GPOOL=['嗎','呢','吧','的','得','都','也','很','不','沒','了','還是','或是','可以','會','能','想','要','先','再','就','比','跟','給','把','別','最','更','太','常','剛','已經','應該','打算','因為','所以','可是','不過','要是','一樣','每','只','又','從','到','在','離','當然','好像','需要','希望','一直','最好'];
const DICT=(()=>{const s=new Set(GPOOL);WORDS.forEach(w=>{const h=w.t.split('（')[0].replace(/[^㐀-鿿]/g,'');if(h)s.add(h);});return s;})();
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
        if(DICT.has(part.substr(i,L))){hit=part.substr(i,L);break;}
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
/* The tiles of "Build the sentence": whole words, never two words run together. A comma stays on the word before it, and so
   does a particle; a number and its measure word are one tile. */
function gramTiles(zh){
  const out=[]; let i=0; const t=zh.replace(/[。？！]$/,'');
  while(i<t.length){
    let hit=t[i]; for(let L=Math.min(5,t.length-i);L>=2;L--)if(DICT.has(t.substr(i,L))||EVERYDAY.includes(t.substr(i,L))){hit=t.substr(i,L);break;}
    if(/[A-Za-z0-9]/.test(hit))hit=t.slice(i).match(/^[A-Za-z0-9]+/)[0];
    i+=hit.length; const last=out[out.length-1]||'';
    if(out.length&&(/^[，、：；。？！」』”]$/.test(hit)||(/^[的了著過得地嗎呢吧們]$/.test(hit)&&!/[，、：；。？！]$/.test(last))
      ||(/^[個張塊杯支種輛件位本次天年號點分碗家句條隻]$/.test(hit)&&/[一二兩三四五六七八九十百千幾半這那每哪]$/.test(last))
      ||/[「『“]$/.test(last)))out[out.length-1]+=hit;
    else out.push(hit);
  }
  return out;
}
function gStat(id){return S.gram&&S.gram[id]?S.gram[id]:{n:0,ok:0};}
function gMark(id,ok){S.gram=S.gram||{};const g=S.gram[id]=S.gram[id]||{n:0,ok:0};g.n++;if(ok)g.ok++;save();}
function gDots(id){const g=gStat(id);const d=g.n===0?0:(g.ok/g.n>=0.8&&g.n>=6)?3:(g.ok/g.n>=0.6&&g.n>=3)?2:1;return '<span class="gdots">'+[1,2,3].map(i=>'<span class="gdot'+(i<=d?' on':'')+'"></span>').join('')+'</span>';}
function tgtIn(p,zh){return p.tgt.find(t=>zh.includes(t));}
/* question builders — each returns {type,p,html-parts...} */
function buildQuestion(p,type){
  const hasT=p.tgt&&p.tgt.length&&p.s.some(x=>tgtIn(p,x.zh));
  if(!hasT&&(type==='fib'||type==='mc'))type=(p.s.length>1?'build':'create');
  const sents=p.s.filter(s=>tgtIn(p,s.zh));
  let s=(type==='fib'||type==='mc')&&sents.length?sents[Math.floor(Math.random()*sents.length)]:p.s[Math.floor(Math.random()*p.s.length)];
  if(type==='fib'){
    const t=tgtIn(p,s.zh)||p.tgt[0];
    const opts=shuf([t,...sample(p.alt.concat(GPOOL),3,[t,...p.tgt])]);
    return {type,p,s,t,opts,blanked:s.zh.replace(t,'⬚')};
  }
  if(type==='mc'){
    const t=tgtIn(p,s.zh)||p.tgt[0];
    const altTok=(p.alt[0]&&!s.zh.includes(p.alt[0]))?p.alt[0]:sample(GPOOL,1,[t])[0];
    const c1=s.zh.replace(t,altTok);
    const c2=s.zh.replace(t,'');
    const segs=segZh(s.zh);
    let c3=s.zh;
    if(segs.length>2){const sw=shuf(segs.slice());c3=sw.join('')+(s.zh.match(/[。？！]$/)||[''])[0];if(c3===s.zh)c3=segs.slice().reverse().join('');}
    const opts=shuf([...new Set([s.zh,c1,c2,c3])].slice(0,4));
    return {type,p,s,opts,correct:s.zh};
  }
  if(type==='build'){
    const plain=p.s.filter(x=>!/[→✗（）()／　]/.test(x.zh));   /* a card's "A → B" or "A／B" is two forms side by side, not a sentence to put in order */
    if(!plain.length)return {type:'create',p,s};
    if(!plain.includes(s))s=plain[Math.floor(Math.random()*plain.length)];
    let chunks=gramTiles(s.zh);
    let sh=shuf(chunks);
    let guard=0; while(sh.join('')===chunks.join('')&&guard++<5)sh=shuf(chunks);
    return {type,p,s,chunks,shuffled:sh,picked:[]};
  }
  if(type==='finish'){
    const cut=Math.max(2,Math.floor(s.zh.length*0.45));
    return {type,p,s,head:s.zh.slice(0,cut)};
  }
  return {type:'create',p,s};
}
const GTYPES=[['fib','Fill in the blank'],['mc','Multiple choice'],['build','Build the sentence'],['finish','Finish the sentence'],['create','Create your own']];
function startGramQuiz(scope){ // scope: array of points
  const pts=(scope||[]).filter(p=>p.s&&p.s.length);
  if(!pts.length){toast('No grammar points for this lesson yet');return;}
  const qs=[];
  const types=GTYPES.map(t=>t[0]);
  const n=Math.min(12,Math.max(6,pts.length*2));
  for(let i=0;i<n;i++){
    const p=pts[i%pts.length];
    qs.push(buildQuestion(p,types[Math.floor(Math.random()*types.length)]));
  }
  gq={qs:shuf(qs),i:0,ok:0,state:'ask',chosen:null};
  renderGram();
}
function gramAnswer(ok){const q=gq.qs[gq.i];sdAnswer('g','g:'+q.p.id,ok?3:1);gMark(q.p.id,ok);if(ok)gq.ok++;gq.state='done';renderGram();}
function gramPick(idx){ // fib / mc click
  const q=gq.qs[gq.i];
  if(gq.state!=='ask')return;
  gq.chosen=idx;
  const ok=q.type==='fib'?q.opts[idx]===q.t:q.opts[idx]===q.correct;
  gramAnswer(ok);
}
function gramChunk(i){
  const q=gq.qs[gq.i]; if(gq.state!=='ask')return;
  if(q.picked.includes(i))return;
  q.picked.push(i);
  if(q.picked.length===q.shuffled.length){
    const built=q.picked.map(x=>q.shuffled[x]).join('');
    gramAnswer(built===q.chunks.join(''));
  } else renderGram();
}
function gramUnchunk(k){const q=gq.qs[gq.i];if(gq.state!=='ask')return;q.picked.splice(k,1);renderGram();}
function gramNext(){gq.i++;gq.state='ask';gq.chosen=null;renderGram();}
function gramPaint(){
  const el=document.getElementById('vGram');
  window.AUDS=window.AUDS||[];
  const aud=t=>{const i=AUDS.push(t)-1;return '<button class="spk" title="listen" onclick="event.stopPropagation();playAudio(AUDS['+i+'])">'+SPK_SVG+'</button>';};
  if(gq){ /* ---- quiz runner ---- */
    if(gq.i>=gq.qs.length){
      const pct=Math.round(gq.ok/gq.qs.length*100);
      el.innerHTML=`<div class="card done"><div class="zhd zh">${pct>=80?'太好了！':pct>=50?'不錯！':'加油！'}</div>
        <div style="font-weight:600;font-size:var(--fs3)">${gq.ok} / ${gq.qs.length} correct · ${pct}%</div>
        <div class="muted small" style="margin-top:4px">every answer moves the dots on the grammar points</div>
        <div class="qfoot" style="margin-top:16px"><button class="btn ghost" onclick="gq=null;renderGram()">Back to points</button><button class="btn" onclick="startGramQuiz(GRAMMAR[gramLesson]||[])">Drill again</button></div></div>`;
      return;
    }
    const q=gq.qs[gq.i], p=q.p, done=gq.state==='done';
    let body='';
    if(q.type==='fib'){
      body=`<div class="qzh zh">${esc(q.blanked).replace('⬚','<span class="blank">'+(done?esc(q.t):'&nbsp;&nbsp;')+'</span>')}</div>
      <div class="qen">${esc(q.s.en)}</div>
      <div class="opts">${q.opts.map((o,i)=>`<button class="zh ${done?(o===q.t?'right':(gq.chosen===i?'wrong':'')):''}" onclick="gramPick(${i})">${esc(o)}</button>`).join('')}</div>`;
    } else if(q.type==='mc'){
      body=`<div class="qen" style="font-size:var(--fs2);color:var(--ink)">Which one says: “${esc(q.s.en)}”</div>
      <div class="opts sm" style="grid-template-columns:1fr">${q.opts.map((o,i)=>`<button class="zh ${done?(o===q.correct?'right':(gq.chosen===i?'wrong':'')):''}" onclick="gramPick(${i})">${esc(o)}</button>`).join('')}</div>`;
    } else if(q.type==='build'){
      body=`<div class="qen">Build: “${esc(q.s.en)}”</div>
      <div class="answer-line">${q.picked.map((x,k)=>`<span class="zh" onclick="gramUnchunk(${k})">${esc(q.shuffled[x])}</span>`).join('')||'<span style="border:0;background:none;color:var(--mut2)">tap the pieces in order…</span>'}</div>
      <div class="chunks">${q.shuffled.map((c,i)=>`<button class="zh" ${q.picked.includes(i)?'disabled':''} onclick="gramChunk(${i})">${esc(c)}</button>`).join('')}</div>
      ${done?`<div class="qzh zh" style="font-size:var(--fs4)">${esc(q.s.zh)} ${aud(q.s.zh)}</div>${q.s.py?`<div class="py2">${tonePinyin(esc(q.s.py))}</div>`:''}`:''}`;
    } else if(q.type==='finish'){
      body=`<div class="qen">Finish it: “${esc(q.s.en)}”</div>
      <div class="qzh zh">${esc(q.head)}<span class="blank">…</span></div>
      ${done?`<div class="qzh zh" style="color:var(--acc)">${esc(q.s.zh)} ${aud(q.s.zh)}</div>`
      :gq.state==='reveal'?(q.mine?`<div class="small muted" style="text-align:center;margin:4px 0">yours: <span class="zh">${esc(q.head+q.mine)}</span></div>`:'')
      :`<textarea class="gtxt zh" id="gramInp" placeholder="say it aloud or type the rest…"></textarea>
        <div class="qfoot"><button class="btn" onclick="gq.qs[gq.i].mine=(document.getElementById('gramInp')||{}).value||'';gq.state='reveal';renderGram()">Reveal</button></div>`}
      ${gq.state==='reveal'?`<div class="qzh zh" style="color:var(--acc)">${esc(q.s.zh)} ${aud(q.s.zh)}</div>
        <div class="qfoot"><button class="btn ghost" onclick="gramAnswer(false)">Missed it</button><button class="btn" onclick="gramAnswer(true)">Got it ✓</button></div>`:''}`;
    } else { // create
      body=`<div class="qen" style="font-size:var(--fs2);color:var(--ink)">${esc(p.cy||(p.tgt&&p.tgt.length?'Write your own sentence using 「'+p.tgt[0]+'」':'Write your own sentence with this pattern'))}</div>
      ${p.tgt&&p.tgt.length?`<div class="qen">pattern: <b class="zh" style="color:var(--acc)">${p.tgt.map(esc).join(' / ')}</b></div>`:''}
      ${gq.state==='ask'?`<textarea class="gtxt zh" id="gramInp" placeholder="寫你自己的句子…"></textarea>
        <div class="qfoot"><button class="btn" onclick="gq.qs[gq.i].mine=(document.getElementById('gramInp')||{}).value||'';gq.state='reveal';renderGram()">Compare with model</button></div>`:''}
      ${gq.state==='reveal'?`${q.mine?`<div class="small muted" style="text-align:center;margin:4px 0">yours: <span class="zh">${esc(q.mine)}</span></div>`:''}<div class="gsent" style="justify-content:center"><span class="z zh">${esc(q.s.zh)}</span>${aud(q.s.zh)}</div><div class="qen">${esc(q.s.en)}</div>
        <div class="qfoot"><button class="btn ghost" onclick="gramAnswer(false)">Needs work</button><button class="btn" onclick="gramAnswer(true)">Mine works ✓</button></div>`:''}`;
    }
    el.innerHTML=`
    <div class="rev-top gq-top"><span class="qtype">${GTYPES.find(t=>t[0]===q.type)[1]}</span><span class="qprog"><span class="gq-what">${gq.i+1} / ${gq.qs.length} · ${esc(p.t)}</span><span class="gq-x">&nbsp;· <span class="link" onclick="gq=null;renderGram()">exit</span></span></span></div>
    <div class="qbox">${body}</div>
    ${done?`${(q.type==='fib'||q.type==='mc')&&q.s.py?`<div class="py2" style="text-align:center;margin-top:8px">${tonePinyin(esc(q.s.py))} ${aud(q.s.zh)}</div>`:''}<div class="qfoot wp-foot" style="margin-top:12px"><button class="btn" onclick="gramNext()">Next →</button></div>
    <div class="small muted" style="text-align:center;margin-top:8px">${esc(p.e)}</div>`:''}`;
    return;
  }
  /* ---- no quiz: a lesson's patterns, or every pattern by family ---- */
  if(gramView==='fam')gramFamView(el); else gramLessonView(el);
}
function renderGram(){
  if(window.AUDS&&AUDS.length>1500)window.AUDS=[];
  gramPaint();
  partyIfDone('#vGram');
}

/* ---------- the tab while no quiz runs (v77) ----------
   Two views under a row of two buttons. Lessons: the lesson (a tap chooses another, "…" holds what else can be done
   to it), the one filled button, and a row for each pattern that opens in place to its pattern card, one at a time.
   Families: every pattern up to the learner's lesson, family by family. Which view shows, which row is open and
   whether a card shows all its sentences is the page's own memory: none of it is in the deck. */
let gramView='lesson', gramMore=false, gramFam='';
function gramViews(){return `<div class="seg wide"><button class="${gramView==='lesson'?'on':''}" onclick="gramSetView('lesson')">Lessons</button><button class="${gramView==='fam'?'on':''}" onclick="gramSetView('fam')">Families</button></div>
  <div class="pg-door"><button type="button" class="link" onclick="pgOpen()">Parts of speech</button> · what each kind of word does, and how they make a sentence</div>`;}
function gramSetView(v){gramView=v;renderGram();}
/* What a row says: the pattern's Chinese, and a few words of English. Both are cut from the point's own title
   ("幸虧… · fortunately, luckily", "會 — learned ability"); a title that is all English ("Measure words 樓 and 棟")
   stands as the English under the words the point drills, and one that is all Chinese takes the start of its
   explanation. Nothing is written here that the point does not already say. */
function gramRowText(p){
  const m=/^(.+?)\s+[·—]\s+(.+)$/.exec(p.t), han=/[㐀-鿿]/;
  let zh, en;
  if(m&&han.test(m[1])){zh=m[1];en=m[2];}
  else if(/[A-Za-z]{2,}/.test(p.t.replace(/\b(vs|and|or)\b/g,''))&&p.tgt&&p.tgt.length){zh=p.tgt.join(' · ');en=p.t;}
  else{zh=p.t;en=p.e||'';}
  const w=en.split(/\s+/).filter(Boolean), cut=w.length>6;
  return {zh,en:cut?w.slice(0,5).join(' ').replace(/[\s,;:·—+(（]+$/,'')+' …':en,whole:!cut&&!!m&&han.test(m[1])};
}
/* the mark of a pattern's state: its grasp as a dot, on the scale the review heat uses; dashed while its card is parked */
function gramDot(id){
  const lv=gramGrasp(id), c=S.cards[gramCid(id)], tip=GRASP_T[lv]+(c?(c.susp?' · parked':''):' · no cloze card');
  return `<i class="gr-dot s${lv}${c&&c.susp?' pk':''}" role="img" title="${tip}" aria-label="${tip}"></i>`;
}
/* a row that opens in place says so to a screen reader, and can be found again after the list is painted */
function gramRw(o,key,open){return shRow(o).replace('role="button"',`role="button" aria-expanded="${!!open}" data-k="${key}"`);}
/* open or close a row and paint: the row stays where the finger (or the focus) is, whatever closed above it */
function gramKeep(key,change){
  const find=()=>document.querySelector('#vGram .rw[data-k="'+key+'"]'), was=find(), y=was?was.getBoundingClientRect().top:0;
  change(); renderGram();
  const now=find(); if(!now)return;
  if(was)window.scrollBy(0,now.getBoundingClientRect().top-y);
  try{now.focus({preventScroll:true});}catch(e){}
}
function gramToggle(i){gramKeep('p'+i,()=>{gramOpen=gramOpen[i]?{}:{[i]:true};gramMore=false;});}
function gramFamToggle(k){gramKeep('f'+k,()=>{gramFam=gramFam===k?'':k;});}
function gramShowMore(i){gramKeep('p'+i,()=>{gramMore=true;});}
function gramGo(ln){gramLesson=ln;gramOpen={};gramMore=false;gramView='lesson';shClose();renderGram();}
/* from a family: the pattern, opened in its own lesson */
function gramJump(ln,i){
  gramLesson=ln;gramOpen={[i]:true};gramMore=false;gramView='lesson';renderGram();
  const r=document.querySelector('#vGram .rw[data-k="p'+i+'"]'); if(r)try{r.scrollIntoView({block:'center'});r.focus({preventScroll:true});}catch(e){}
}
function gramUnpark(id){const c=S.cards[gramCid(id)];if(c)delete c.susp;save();renderGram();}

function gramLessonView(el){
  ksOpen(gramLesson);
  const ln=gramLesson, pts=GRAMMAR[ln]||[], open=pts.findIndex((p,i)=>gramOpen[i]);
  const a=shAbout('gramLesson','Grammar, lesson by lesson',
    `<p>One row for each pattern of the lesson: its Chinese, a few words of English, and a dot that darkens as you hold it better (not started, shaky, getting there, holding, holding well). The dot comes from the pattern’s cloze card and from your answers in the drills and in Which pattern?.</p>
     <p>Tap a row to open it where it is: the explanation, the pattern, the trap, model sentences, what the teacher corrected in class, Build 5, Notion, and a drill of that one pattern. One row is open at a time. Press and hold a Chinese word for its meaning.</p>
     <p>“Drill this lesson” mixes five kinds of exercise (fill in the blank, multiple choice, build, finish, create your own); every answer counts toward the pattern’s three dots. The “…” beside the lesson holds the rest: cloze cards for the review queue, its Which pattern? pairs, its Notion page.</p>`);
  el.innerHTML=gramViews()+`
  <div class="card gr-head">
    ${shRow({on:'gramPickSheet()',t:'Book '+bookOf(ln)+' · Lesson '+lnInBook(ln),d:pts.length+' pattern'+(pts.length===1?'':'s')+' · '+esc(LESSON_TITLES[ln]||''),
      ctl:`<button class="btn sm ghost gr-more" type="button" onclick="event.stopPropagation();gramLessonSheet()" title="more for this lesson" aria-label="more for this lesson">…</button>`})}
    ${pts.length?`<button class="btn big" onclick="startGramQuiz(GRAMMAR[gramLesson]||[])">Drill this lesson</button>`:''}
  </div>
  <div class="lab gr-lab">Patterns${a.q}</div>${a.note}
  ${pts.length?`<div class="rwl gr-list" data-peek>${pts.map((p,i)=>gramRow(p,i,i===open)).join('')}</div>`
    :`<div class="small muted gr-none">No grammar points are written for Book ${bookOf(ln)} · Lesson ${lnInBook(ln)} yet. Tap the lesson above to choose another.</div>`}`;
}
function gramRow(p,i,open){
  const x=gramRowText(p), c=S.cards[gramCid(p.id)];
  return gramRw({on:`gramToggle(${i})`,cls:'gr-row'+(open?' open':''),mark:gramDot(p.id),t:`<span class="zh" lang="zh-Hant">${esc(x.zh)}</span>`,d:(c&&c.susp?'parked · ':'')+esc(x.en)},'p'+i,open)
    +(open?gramCard(p,i,x):'');
}
/* The sentences of a point that has them sorted by what they show (Book 3): everyday use, the negative or the question,
   one with an earlier pattern in it. One of each, the rest and all the pinyin with "more"; '' for a point whose sentences
   are one plain list. */
const GRAM_KINDS=['u','n','m'];
function gramKinds(p,sent){
  if(!p.s.some(s=>s.k))return '';
  const lab=(k,a)=>{
    if(k==='u')return 'Everyday';
    if(k==='n'){const q=a.filter(s=>/？$/.test(s.zh)).length; return !q?'Negative':q===a.length?'Question':'Negative and question';}
    const w=GP[a[0].w]; return 'With '+(w?`<span class="zh">${esc(gramRowText(w.p).zh)}</span> · ${esc(lnLabel(w.l))}`:'an earlier pattern');
  };
  return GRAM_KINDS.map(k=>{
    const all=p.s.filter(s=>s.k===k), a=gramMore?all:all.slice(0,1);
    return a.length?`<div class="dc-lab">${lab(k,a)}</div>${a.map(sent).join('')}`:'';
  }).join('');
}
/* The pattern card, under its row: everything the point has. Three sentences show (a Book 3 point's three models
   where it has them, else its first three examples); the rest come with "more". */
function gramCard(p,i,x){
  const ln=GP[p.id]?GP[p.id].l:gramLesson, lv=gramGrasp(p.id), c=S.cards[gramCid(p.id)], g=gStat(p.id);
  const sent=s=>`<div class="gsent"><span class="z zh" lang="zh-Hant">${esc(s.zh)}</span>${spkBtnText(s.zh)}<span class="e">${esc(s.en)}</span>${S.settings.showPy!==false&&s.py&&(gramMore||!s.k)?`<div class="py2">${tonePinyin(esc(s.py))}</div>`:''}</div>`;
  const kinds=gramKinds(p,sent), pat=snPatCard(p,kinds), shown=kinds?new Set(p.s.map(s=>s.k)).size:0;
  const first=kinds?p.s.length:/class="gsent"/.test(pat)?0:3, rest=kinds?p.s.length-shown+Math.max(0,snFromClass(p.id).length-1):p.s.length-first;
  return `<div class="gr-open">
    ${x.whole?'':`<div class="gr-t">${esc(p.t)}</div>`}
    <div class="gr-e">${esc(p.e)}</div>
    <div class="gr-st"><span class="grasp s${lv}">${GRASP_T[lv]}</span><span class="small muted">${c?(c.susp?'cloze card parked':'cloze card in the queue'):'no cloze card'}${g.n?` · drills ${g.ok} of ${g.n} right`:''}</span>${gDots(p.id)}${p.src?'<span class="tag mtc">MTC</span>':''}
      ${c&&c.susp?`<button class="btn sm ghost" onclick="gramUnpark('${p.id}')">Un-park</button>`:''}</div>
    ${p.pat?`<div class="patline">${esc(p.pat)}</div>`:''}
    ${pat}
    ${kinds?'':p.s.slice(0,gramMore?p.s.length:first).map(sent).join('')}
    ${rest>0&&!gramMore?`<button class="link gr-morel" type="button" onclick="gramShowMore(${i})">${first?rest+' more':rest+' more example'+(rest>1?'s':'')} ›</button>`:''}
    ${p.tw?`<div class="notebox tw"><b>Taiwan</b> ${esc(p.tw)}</div>`:''}
    ${p.ov?`<div class="notebox ov"><b>Overlap</b> ${esc(p.ov)}</div>`:''}
    ${p.fw?`<div class="notebox ov"><b>Later</b> ${esc(p.fw)}</div>`:''}
    <div class="gr-acts"><button class="btn sm ghost" onclick="startGramQuiz([GP['${p.id}'].p])">Drill this pattern</button>${bookOf(ln)===3?`<span class="gnl">${notionA(notionGram(p.id,ln),notionSay(ln,p.id))}</span>`:''}</div>
    ${akGram(p.id)}
  </div>`;
}

/* ---- the lesson chooser: one line on the page, the books and their lessons in a sheet ---- */
/* a sheet of this page: painted again while it is up without sliding in again (the card's own class says whose it is) */
function gramSheet(cls,html){
  const m=shHost(), c=m.style.display==='flex'?m.querySelector('.modal-card.'+cls):null;
  if(c)c.innerHTML=html; else{m.innerHTML=`<div class="modal-card ${cls}">${html}</div>`;m.style.display='flex';}
}
function gramPickSheet(bk){
  bk=bk||bookOf(gramLesson);
  const rows=lessonsOf(bk).map(l=>{
    const pts=GRAMMAR[l]||[], lv=pts.map(p=>gramGrasp(p.id)), solid=lv.filter(v=>v>=3).length, shaky=lv.filter(v=>v===1).length;
    return shRow({on:`gramGo(${l})`,t:'Lesson '+lnInBook(l)+' · '+esc(LESSON_TITLES[l]||''),
      d:pts.length?pts.length+' pattern'+(pts.length===1?'':'s')+' · '+solid+' holding'+(shaky?' · '+shaky+' shaky':''):'no grammar points yet',r:l===gramLesson?'✓':undefined});
  }).join('');
  gramSheet('gr-pick',`<div class="sheet-h"><b>Choose a lesson</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="seg wide">${BOOKS.map(b=>`<button class="${b.n===bk?'on':''}" onclick="gramPickSheet(${b.n})">${b.zh} Book ${b.n}</button>`).join('')}</div>
    ${rows}`);
}

/* ---- the lesson's "…": cloze cards for the review queue, its "Which pattern?" pairs, its page in Notion ---- */
/* the pairs a lesson touches: one whose choice it makes real, or one of whose patterns it teaches */
function gramPairs(ln){return PAIRS.filter(p=>p.from===ln||p.to===ln||Object.values(p.pts||{}).some(id=>GP[id]&&GP[id].l===ln));}
function gramLessonSheet(ask){
  const ln=gramLesson, pts=GRAMMAR[ln]||[], n=gramTrackedCount(ln), tot=gramClozableCount(ln), s=k=>k===1?'':'s';
  /* a pair is offered once one of its sentences can be asked at his lesson; one that waits for a later lesson is counted, not listed */
  const cl=S.settings.curLesson||22, every=gramPairs(ln), ps=every.filter(x=>x.q.some(q=>q.l<=cl)), later=every.length-ps.length;
  const wait=later?`<div class="small muted gr-later">${later} ${ps.length?'more ':''}pair${s(later)} come${later===1?'s':''} with a later lesson.</div>`:'';
  const cards=ask==='rm'&&n
    ?`<div class="gr-ask">Remove this lesson’s ${n} grammar card${s(n)} and ${n===1?'its':'their'} progress?</div>
      <div class="sacts"><button class="btn ghost" onclick="gramUntrack()">Remove ${n===1?'it':'them'}</button><button class="btn ghost" onclick="gramLessonSheet()">Keep ${n===1?'it':'them'}</button></div>`
    :`<div class="small muted">${n} of ${tot} pattern${s(tot)} in the review queue as cloze cards</div>
      ${n<tot||n?`<div class="sacts">${n<tot?`<button class="btn ghost" onclick="gramTrack()">Add ${tot-n} cloze card${s(tot-n)}</button>`:''}${n?`<button class="btn ghost" onclick="gramLessonSheet('rm')">Remove ${n===1?'the cloze card':'the '+n+' cloze cards'}</button>`:''}</div>`:''}`;
  const pairs=ps.length
    ?`<div class="wp-here">${ps.map(p=>shRow({on:`shClose();wpFrom('${p.k}')`,cls:'wrap',t:`<span class="zh" lang="zh-Hant">${esc(p.zh)}</span>`,d:esc(p.test)})).join('')}
      ${ps.length>1?`<div class="sacts"><button class="btn ghost" onclick="shClose();WP.mode='mine';wpBegin([${ps.map(p=>"'"+p.k+"'").join(',')}])">Practise all ${ps.length}</button></div>`:''}${wait}</div>`
    :wait||`<div class="small muted">No “Which pattern?” pair is written for ${esc(lnLabel(ln))} yet.</div>`;
  const nl=bookOf(ln)===3?notionLink(ln,notionSay(ln)):'';
  gramSheet('gr-less',`<div class="sheet-h"><b>Book ${bookOf(ln)} · Lesson ${lnInBook(ln)}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="small muted gr-sub">${esc(LESSON_TITLES[ln]||'')} · ${pts.length} pattern${s(pts.length)}</div>
    <div class="lab gr-sec">Cloze cards<button class="gearb" type="button" onclick="shClose();setOpen('gramSetCard')" title="settings for grammar cards" aria-label="settings for grammar cards">${SVG(ICON.set)}</button></div>
    ${cards}
    <div class="lab gr-sec">句型 Which pattern? · the pairs this lesson touches</div>
    <div data-peek>${pairs}</div>
    ${nl?`<div class="gr-nl">${nl}</div>`:''}`);
}
function gramTrack(){trackGram(gramLesson);renderGram();gramLessonSheet();}
function gramUntrack(){untrackGram(gramLesson);renderGram();gramLessonSheet();}

/* ---- grammar families, in the order the Grammar Index tells the story ---- */
const GFAM=[
  {k:'q',   t:'Asking · 嗎 · 呢 · 是不是 · QW+都', zh:'問句', m:p=>/^(嗎|呢|是不是|都|什麼都|誰都|哪裡都)$/.test(p.tgt[0]||'')||/嗎|呢|是不是|QW/.test(p.t)},
  {k:'neg', t:'Negation · 不 · 沒', zh:'不／沒', m:p=>p.tgt.some(t=>/^(不|沒|沒有|不是)$/.test(t))||/不 vs 沒|不／沒|不\/沒/.test(p.t)},
  {k:'modal',t:'Modals · 能 · 會 · 可以', zh:'能／會／可以', m:p=>p.tgt.some(t=>/^(能|會|可以|應該|得)$/.test(t))},
  {k:'ba',  t:'把 · fronting the object', zh:'把', m:p=>p.tgt.includes('把')||/把/.test(p.t)},
  {k:'zai', t:'在 · 到 · 著 · 正在', zh:'在／到', m:p=>p.tgt.some(t=>/^(在|到|著|正在|V在|V到)$/.test(t))||/在|到/.test(p.t)&&!/現在/.test(p.t)},
  {k:'le',  t:'了 · six jobs, one character', zh:'了', m:p=>p.tgt.some(t=>/了/.test(t))||/了/.test(p.t)},
  {k:'time',t:'Time order · 以後 · 以前 · 的時候 · 先…再', zh:'時間', m:p=>p.tgt.some(t=>/^(以後|以前|的時候|先|再|然後|一邊|有時候)$/.test(t))||/duration|Time-When|時候|以後|以前/.test(p.t)},
  {k:'jiucai',t:'就 · 才 · 一…就', zh:'就／才', m:p=>p.tgt.some(t=>/^(就|才|一…就)$/.test(t))||/就|才/.test(p.t)},
  {k:'cmp', t:'Comparison · 比 · 比較 · 跟…一樣 · 更 · 差不多', zh:'比較', m:p=>p.tgt.some(t=>/^(比|比較|一樣|更|沒有|差不多|最)$/.test(t))||/比|一樣|compar/i.test(p.t)},
  {k:'dian',t:'一點 · 有一點 · 一點也不 · 多／少 V', zh:'一點', m:p=>p.tgt.some(t=>/一點|多|少/.test(t))&&!/多久|多少/.test(p.t)},
  {k:'redup',t:'Reduplication · VV · VV看 · AABB · ABAB', zh:'重疊', m:p=>/VV|AABB|ABAB|reduplic|V（一）V|一下/i.test(p.t)},
  {k:'laiqu',t:'來／去 · directions · 過', zh:'來／去', m:p=>p.tgt.some(t=>/^(來|去|過|出來|進去|過來|過去|往)$/.test(t))||/direction|來／去|來\/去|方向/i.test(p.t)},
  {k:'cause',t:'Cause & purpose · 因為 · 為了 · 要不然 · 如果 · 雖然', zh:'因果', m:p=>p.tgt.some(t=>/^(因為|所以|為了|要不然|如果|要是|雖然|可是|但是|而且)$/.test(t))},
  {k:'de',  t:'的 · 得 · 地 · clause + 的 + N', zh:'的／得／地', m:p=>p.tgt.some(t=>/^(的|得|地)$/.test(t))||/的|得/.test(p.t)&&!/覺得/.test(p.t)},
  {k:'m',   t:'Measure words & numbers', zh:'量詞', m:p=>/measure|量|個|張|塊|杯|支|種|輛|件|位/i.test(p.t)}
];
/* the Which pattern? pair that belongs to a family: the one with its name, but for two names that mean something else in
   each list (the pair `time` is 又…又／一邊…一邊, the pair `q` is 還是／或是) */
const FAM_PAIR={time:'when',q:''};
function famPair(k){return k in FAM_PAIR?FAM_PAIR[k]:k;}
function famOf(p){for(const f of GFAM){try{if(f.m(p))return f.k;}catch(e){}}return 'other';}

const GP={}; for(const l in GRAMMAR){GRAMMAR[l].forEach(p=>{GP[p.id]={p,l:+l};});}
function isGram(cid){return typeof cid==='string'&&cid.slice(0,2)==='g:';}
function gramClozable(p){return !!(p.tgt&&p.tgt.length&&p.s&&p.s.some(x=>tgtIn(p,x.zh)));}
function gramCid(id){return 'g:'+id;}
function gramTrackedCount(ln){return (GRAMMAR[ln]||[]).filter(p=>S.cards[gramCid(p.id)]).length;}
function gramClozableCount(ln){return (GRAMMAR[ln]||[]).filter(gramClozable).length;}
function trackGram(ln){let n=0;(GRAMMAR[ln]||[]).forEach(p=>{if(gramClozable(p)&&!S.cards[gramCid(p.id)]){S.cards[gramCid(p.id)]={};n++;}});save();return n;}
function untrackGram(ln){(GRAMMAR[ln]||[]).forEach(p=>{delete S.cards[gramCid(p.id)];});save();}
function gramStage(id){const c=S.cards[gramCid(id)];if(!c||c.st===undefined)return 0;if(c.st!=='rev'||c.S<7)return 1;if(c.S<21)return 2;if(c.S<MASTER_S)return 3;return 4;}
/* grasp: 0 not started · 1 shaky · 2 getting there · 3 holding · 4 holding well — the cloze card's memory, checked against quiz + Which-one history */
const GRASP_T=['not started','shaky','getting there','holding','holding well'];
function gramGrasp(id){
  const st=gramStage(id), q=gStat(id);
  let lv=st;
  if(q.n>=3){const r=q.ok/q.n; if(r>=0.8&&q.n>=6)lv=Math.max(lv,3); else if(r>=0.6)lv=Math.max(lv,2); else if(r<0.5)lv=Math.min(lv||1,1); else lv=Math.max(lv,1);}
  const p=GP[id]&&GP[id].p; if(p){const f=famOf(p), cf=(S.cf||{})[famPair(f)]; if(cf&&cf.n>=4&&cf.ok/cf.n<0.6)lv=Math.min(lv,1);}
  return lv;
}

function gramSentence(p,c){const sents=p.s.filter(x=>tgtIn(p,x.zh));const i=((c&&c.reps)||0)%Math.max(1,sents.length);return sents[i]||p.s[0];}
function gramBlank(p,s){const t=tgtIn(p,s.zh)||p.tgt[0];return {t,html:esc(s.zh).split(esc(t)).join('<span class="blank">'+'&nbsp;'.repeat(Math.max(2,t.length*2))+'</span>')};}
function renderGramCard(){
  const el=document.getElementById('vRev'), id=cur.slice(2), gp=GP[id]; if(!gp)return nextCard();
  const p=gp.p, c=S.cards[cur]||{}, isNew=c.st===undefined, s=gramSentence(p,c), b=gramBlank(p,s);
  const shown=s.zh.split(b.t).map(dcZh).join('<b class="hit">'+dcZh(b.t)+'</b>');
  const front=`<div class="qtype" style="margin-bottom:4px">語法 · ${esc(lnLabel(gp.l))}</div>
    <div class="bigzh zh cloze">${b.html}</div>
    <div class="meaning">${esc(s.en)}</div>
    <div class="hint">what fills the blank? say the whole sentence aloud</div>`;
  const back=`<div class="qtype" style="margin-bottom:4px">語法 · ${esc(lnLabel(gp.l))}</div>
    <div class="bigzh zh cloze">${shown}</div>
    ${s.py?`<div class="pyline" style="font-size:var(--fs3)">${tonePinyin(esc(s.py))}</div>`:''}
    <div class="meaning">${esc(s.en)}</div>
    <div class="gcard-pt"><b>${esc(p.t)}</b>${p.pat?`<div class="patline" style="margin:4px auto 0">${esc(p.pat)}</div>`:''}
      <div class="row" style="justify-content:center;gap:8px;margin-top:8px">${spkBtnText(s.zh)}${notionA(notionGram(gp.id,gp.l))}</div></div>`;
  el.innerHTML=`<div class="srow"><span class="small muted">${SES.n} done</span>${SES.run>=3?`<span class="runchip">${SES.run} in a row</span>`:''}</div>
    <div class="rev-top"><span class="mtag gram">Grammar · 造句</span>
      <span>${undoStack.length?`<span class="link" onclick="doUndo()">← back</span> · `:''}${isNew?'<b style="color:var(--acc)">new</b> · ':''}<span class="link" onclick="gramSuspend()" title="take this pattern out of the queue">skip pattern</span></span></div>
    <div class="stage gstage">${revealed?back:front}</div>
    ${revealed?`<div class="grades">
      <button data-sw="l" onclick="grade(1)"><span class="g1">Again</span><span class="iv">${previewIv(isNew?null:c,cur,1)}</span></button>
      <button data-sw="u" onclick="grade(2)"><span class="g2">Hard</span><span class="iv">${previewIv(isNew?null:c,cur,2)}</span></button>
      <button data-sw="r" onclick="grade(3)"><span class="g3">Good</span><span class="iv">${previewIv(isNew?null:c,cur,3)}</span></button>
      <button onclick="grade(4)"><span class="g4">Easy</span><span class="iv">${previewIv(isNew?null:c,cur,4)}</span></button></div>
    <div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd></div>`
    :`<div style="margin-top:16px"><button class="btn big" onclick="reveal()">Show answer</button></div><div class="small muted kbh" style="text-align:center;margin-top:8px"><kbd>space</kbd></div>`}`;
  if(animOn()){const st=el.querySelector('.stage');st.classList.add(revealed?'flip-in':'slide-in');if(lastGrade&&!revealed){st.classList.add(lastGrade===1?'from-again':lastGrade===2?'from-hard':'from-good');lastGrade=0;}st.addEventListener('animationend',()=>st.classList.remove('slide-in','flip-in'),{once:true});}
  if(revealed&&S.settings.autoplayAudio)setTimeout(()=>playAudio(s.zh),150);
}
function gramSuspend(){if(!cur||!isGram(cur))return;const c=S.cards[cur];if(c)c.susp=1;save();['learn','rev','fresh'].forEach(k=>{rq[k]=rq[k].filter(x=>x!==cur);});toast('Pattern parked — un-park it in the Grammar tab');nextCard();}
/* Settings: grammar cards */
function gramSetPanel(){const s=S.settings,n=Object.keys(S.cards).filter(isGram).length;
  return `<div class="card" id="gramSetCard"><div class="lab">Grammar in the queue</div>
    <div class="set-row"><div><b>Cloze cards</b><div class="d">a tracked grammar point is a fill-the-blank card on the older books’ timing · ${n} in the deck</div></div>
      <button class="tgl ${s.gramCards!==false?'on':''}" aria-label="Cloze cards" aria-pressed="${s.gramCards!==false?'true':'false'}" onclick="S.settings.gramCards=S.settings.gramCards===false?true:false;save();renderSet();"><i></i></button></div></div>`;}

/* ---- 3. Grasp by family (Grammar tab → Families) ---- */
/* every pattern up to the learner's lesson, family by family: {f, pts:[{p, l, i: its place in its lesson}]} */
function gramFams(){
  const cl=S.settings.curLesson||22;
  return GFAM.map(f=>{const pts=[];for(let l=1;l<=cl;l++)(GRAMMAR[l]||[]).forEach((p,i)=>{if(famOf(p)===f.k)pts.push({p,l,i});});return {f,pts};}).filter(r=>r.pts.length);
}
/* A row for each family: its name, how many of its patterns are holding, and a square for each pattern. A tap opens
   it in place: what can be done with the whole family, then its patterns, each a tap away from its own lesson. */
function gramFamView(el){
  const rows=gramFams(), cfk=wpReached(), cl=S.settings.curLesson||22;
  const a=shAbout('gramFam','Grasp by family',
    `<p>Every pattern up to your lesson, grouped by family, one square for each: pale for not started and shaky, darker as it holds and then holds well.</p>
     <p>Tap a family for its patterns, and a pattern to open it in its own lesson. A family can be drilled as a whole, its patterns added to the review queue as cloze cards, and, once your lesson has reached the pair that belongs to it, practised in Which pattern?. The explanations live in Notion.</p>`);
  el.innerHTML=gramViews()+`
  <div class="gr-famh"><div class="lab gr-lab">Grasp by family · up to ${esc(lnLabel(cl))}${a.q}</div><a class="nlink" href="${NOTION.index}" target="_blank" rel="noopener">Grammar Index ↗</a></div>${a.note}
  <div class="rwl gr-list" data-peek>${rows.map(r=>{
    const lv=r.pts.map(x=>gramGrasp(x.p.id)), solid=lv.filter(v=>v>=3).length, shaky=lv.filter(v=>v===1).length, none=lv.filter(v=>v===0).length, open=gramFam===r.f.k;
    return gramRw({on:`gramFamToggle('${r.f.k}')`,cls:'gr-row gr-fam'+(open?' open':''),t:esc(r.f.t),
      d:`${solid}/${r.pts.length} holding${shaky?` · <span class="gr-shaky">${shaky} shaky</span>`:''}${none?` · ${none} untouched`:''}<span class="gr-strip">${lv.map(v=>`<i class="s${v}"></i>`).join('')}</span>`},'f'+r.f.k,open)
      +(open?`<div class="gr-open">
        <div class="gr-acts"><button class="btn sm ghost" onclick="startGramQuiz(famPoints('${r.f.k}'))">Drill the family</button>${cfk.includes(famPair(r.f.k))?`<button class="btn sm ghost" onclick="wpFrom('${famPair(r.f.k)}')">Which one?</button>`:''}<button class="btn sm ghost" onclick="trackGramIds(famPoints('${r.f.k}').map(p=>p.id))" title="add these patterns as cloze cards">Add cloze cards</button></div>
        ${r.pts.map(x=>{const t=gramRowText(x.p);return shRow({on:`gramJump(${x.l},${x.i})`,mark:gramDot(x.p.id),t:`<span class="zh" lang="zh-Hant">${esc(t.zh)}</span>`,d:esc(t.en),r:esc(lnLabel(x.l))});}).join('')}
      </div>`:'');}).join('')}</div>`;
}
function famPoints(k){const cl=S.settings.curLesson||22,out=[];for(let l=1;l<=cl;l++)(GRAMMAR[l]||[]).forEach(p=>{if(famOf(p)===k)out.push(p);});return out;}
function trackGramIds(ids){let n=0;ids.forEach(id=>{const gp=GP[id];if(gp&&gramClozable(gp.p)&&!S.cards[gramCid(id)]){S.cards[gramCid(id)]={};n++;}});save();toast(n?n+' cloze card'+(n>1?'s':'')+' added':'already in the deck');renderGram();}

/* ---- 句型 "which pattern?": pairs of patterns that both look as if they fit (data/pairs.js, installed by
   tools/check_pairs.py from tools/content/pairs.txt). A sentence with a blank and the pair as the choices; the answer
   side gives the test that decides it and the same frame with each choice used correctly. A tally is kept per pair
   in S.cf, and the grammar point the right answer belongs to gets its own (gMark), so the deck gains no field. ---- */
const WP={mode:'mine',book:1,lo:1,hi:1,qs:null,i:0,ok:0,state:'ask',chosen:null,ks:null};
const WP_NONE='∅';      /* the choice "nothing goes here" */
function wpStat(k){return (S.cf||{})[k]||{n:0,ok:0};}
function wpLevel(k){const s=wpStat(k);if(!s.n)return 0;const r=s.ok/s.n;return s.n<4?1:r>=0.9?4:r>=0.75?3:r>=0.6?2:1;}
function wpMark(p,q,ok){
  S.cf=S.cf||{};const s=S.cf[p.k]=S.cf[p.k]||{n:0,ok:0};s.n++;if(ok)s.ok++;s.last=Date.now();
  const id=p.pts&&(p.pts[q.a]||p.pts['*']);
  if(id&&GP[id])gMark(id,ok);else save();
}
/* the lessons in scope: up to the learner's own, one book, or a range chosen book by book */
function wpRange(){
  if(WP.mode==='book')return bookRange(WP.book);
  if(WP.mode==='range')return [WP.lo,Math.max(WP.lo,WP.hi)];
  return [1,S.settings.curLesson||22];
}
/* a pair is in scope when the lesson that makes it a real choice is; a sentence, when all its characters have been met */
function wpPairs(){const [lo,hi]=wpRange();return PAIRS.filter(p=>p.to>=lo&&p.to<=hi).map(p=>({p,qs:p.q.filter(q=>q.l<=hi)})).filter(x=>x.qs.length);}
function wpSet(mode,a,b){
  WP.mode=mode;
  if(mode==='book')WP.book=a;
  if(mode==='range'){if(a)WP.lo=a;if(b)WP.hi=b;if(WP.hi<WP.lo)WP.hi=WP.lo;}
  wpRender();
}
function wpStart(){
  try{tcRelease();recKill();lsStop();}catch(e){}
  drillMode='wp';dq=null;WP.qs=null;go('drill');
}
/* a round: one pair (up to eight of its sentences) or a mixed twelve, the weaker pairs more often */
function wpBegin(ks,given){
  /* named pairs or every pair in scope; either way no sentence past the last lesson in scope (or the pairs given) */
  const hi=wpRange()[1], pool=given||(ks?PAIRS.filter(p=>ks.includes(p.k)).map(p=>({p,qs:p.q.filter(q=>q.l<=hi)})):wpPairs());
  const items=[];
  pool.forEach(x=>{const lv=wpLevel(x.p.k),wt=lv===0?3:lv===1?4:lv===2?2:1;x.qs.forEach(q=>items.push({p:x.p,q,wt}));});
  if(!items.length){toast('No pairs in these lessons yet');return;}
  const n=ks&&ks.length===1?Math.min(8,items.length):Math.min(12,items.length), out=[];let bag=items.slice();
  while(out.length<n&&bag.length){const tot=bag.reduce((a,x)=>a+x.wt,0);let r=Math.random()*tot,i=0;for(;i<bag.length-1;i++){r-=bag[i].wt;if(r<=0)break;}out.push(bag[i]);bag.splice(i,1);}
  out.forEach(it=>{it.opts=it.q.pick?shuf(it.q.opts):(it.q.opts||it.p.opts);});
  drillMode='wp';dq=null;WP.ks=ks||null;WP.qs=out;WP.i=0;WP.ok=0;WP.state='ask';WP.chosen=null;
  if(view!=='drill')go('drill');else wpRender();
  window.scrollTo(0,0);
}
function wpGo(k){wpBegin([k]);}
/* one lesson's sentences, of every pair that has some there: the end of the mock test (js/rehearse.js) */
function wpLessonPool(l){return PAIRS.map(p=>({p,qs:p.q.filter(q=>q.l===l)})).filter(x=>x.qs.length);}
function wpLessonCount(l){return Math.min(12,wpLessonPool(l).reduce((a,x)=>a+x.qs.length,0));}
function wpLesson(l){const pool=wpLessonPool(l);if(!pool.length){toast('No pattern sentences in this lesson yet');return;}drillMode='wp';dq=null;wpBegin(null,pool);}
/* from the Grammar tab: the pair of a family, held to the learner's own lesson whatever range the drill was left on */
function wpFrom(k){WP.mode='mine';wpBegin([k]);}
function wpReached(){const cl=S.settings.curLesson||22;return PAIRS.filter(p=>p.to<=cl&&p.q.some(q=>q.l<=cl)).map(p=>p.k);}
function wpPick(i){
  const it=WP.qs&&WP.qs[WP.i];if(!it||WP.state!=='ask'||!it.opts[i])return;
  const ok=it.opts[i]===it.q.a;
  /* a miss comes back once at the end of the round */
  if(!ok&&!it.again)WP.qs.push({p:it.p,q:it.q,opts:it.q.pick?shuf(it.q.opts):it.opts,again:true});
  WP.chosen=i;WP.state='done';if(ok)WP.ok++;
  sdAnswer('g','g:'+((it.p.pts||{})[it.q.a]||it.p.k),ok?3:1); wpMark(it.p,it.q,ok);haptic(ok?'good':'again');wpRender();
}
function wpNext(){if(!WP.qs||WP.state!=='done')return;WP.i++;WP.state='ask';WP.chosen=null;wpRender();window.scrollTo(0,0);}
function wpHome(){WP.qs=null;wpRender();window.scrollTo(0,0);}
function wpStop(){WP.qs=null;drillMode=null;renderDrill();}
const wpSay=o=>o===WP_NONE?'nothing, no word goes there':o;   /* the same, for the question to Claude */
function wpOpt(o){return o===WP_NONE?'∅ nothing':esc(o);}
function wpRender(){
  const el=document.getElementById('vDrill');if(!el||drillMode!=='wp')return;
  const top=(l,r)=>`<div class="rev-top"><span class="qtype">句型 · Which pattern?${l?' · '+l:''}</span><span class="row" style="gap:8px"><span class="qprog">${r}</span></span></div>`;
  /* ---- the pairs ---- */
  if(!WP.qs){
    const [lo,hi]=wpRange(), list=wpPairs(), later=PAIRS.filter(p=>p.to>hi).length;
    el.innerHTML=top('',list.length+' pair'+(list.length===1?'':'s'))+`
    <div class="segbar"><span class="cap">Lessons</span>
      <button class="${WP.mode==='mine'?'on':''}" onclick="wpSet('mine')">Up to ${esc(lnLabel(S.settings.curLesson||22))}</button>
      ${BOOKS.filter(b=>PAIRS.some(p=>bookOf(p.to)===b.n)).map(b=>`<button class="${WP.mode==='book'&&WP.book===b.n?'on':''}" onclick="wpSet('book',${b.n})">Book ${b.n}</button>`).join('')}
      <button class="${WP.mode==='range'?'on':''}" onclick="wpSet('range',${lo},${hi})">From … to …</button>
      ${WP.mode==='range'?lessonPick(WP.lo,"wpSet('range',v,0)")+'<span class="small muted">to</span>'+lessonPick(WP.hi,"wpSet('range',0,v)"):''}
    </div>
    <div class="card"><div class="row spread" style="margin-bottom:4px"><div><div class="lab" style="margin:0">Pick a pair</div><div class="small muted">Both look as if they fit. One test decides. The weaker pairs come up more often.</div></div>${list.length?`<button class="btn sm" onclick="wpBegin(null)">Mixed set · ${Math.min(12,list.reduce((a,x)=>a+x.qs.length,0))}</button>`:''}</div>
      ${list.length?`<div class="cfgrid">${list.map(x=>{const lv=wpLevel(x.p.k),s=wpStat(x.p.k);return `<button class="cftile s${lv}" onclick="wpGo('${x.p.k}')"><b class="zh">${esc(x.p.zh)}</b><span>Book ${bookOf(x.p.to)} · Lesson ${lnInBook(x.p.to)}</span><i>${s.n?Math.round(s.ok/s.n*100)+'% · '+s.n:'new'}</i></button>`;}).join('')}</div>`
        :`<div class="small muted" style="margin-top:8px">No pair becomes a real choice in these lessons. Try a wider range.</div>`}
      ${later&&WP.mode==='mine'?`<div class="small muted" style="margin-top:12px">${later} more pair${later===1?'':'s'} come with later lessons.</div>`:''}
    </div>
    <div class="qfoot"><button class="btn ghost sm" onclick="wpStop()">← All drills</button></div>`;
    return;
  }
  /* ---- the round is over ---- */
  if(WP.i>=WP.qs.length){
    const n=WP.qs.length, pct=Math.round(WP.ok/n*100), by={};
    WP.qs.forEach(it=>{const b=by[it.p.k]=by[it.p.k]||{p:it.p,n:0};b.n++;});
    const missed=[...new Set(WP.qs.filter(it=>it.again).map(it=>it.p))];
    el.innerHTML=`<div class="card done"><div class="zhd zh">${pct>=80?'太好了！':pct>=50?'不錯！':'加油！'}</div>
      <div style="font-weight:600;font-size:var(--fs3)">${WP.ok} / ${n} · ${pct}%</div>
      ${missed.length?`<div class="wp-side" style="margin-top:12px">${missed.map(p=>`<div class="wp-row"><b class="zh">${esc(p.zh)}</b><span class="e" style="font-size:var(--fs2);color:var(--ink)">${esc(p.test)}</span></div>`).join('')}</div>`:''}
      <div class="qfoot" style="margin-top:12px"><button class="btn" onclick="wpBegin(WP.ks)">Again</button><button class="btn ghost" onclick="wpHome()">Pairs</button></div></div>`;
    partyIfDone('#vDrill');
    return;
  }
  /* ---- one sentence ---- */
  const it=WP.qs[WP.i], p=it.p, q=it.q, done=WP.state==='done', pick=!!q.pick, right=done&&it.opts[WP.chosen]===q.a;
  window.AUDS=window.AUDS||[];
  const aud=t=>{const i=AUDS.push(t)-1;return '<button class="spk" title="listen" onclick="event.stopPropagation();playAudio(AUDS['+i+'])">'+SPK_SVG+'</button>';};
  const ans=q.a===WP_NONE?'':q.a;
  /* every choice's line, or with more than three choices the right one, the one picked and one more, in the pair's order */
  let sides=p.side;
  if(done&&sides.length>3){const keep=[...new Set([q.a,it.opts[WP.chosen]])];sides.forEach(x=>{if(keep.length<3&&!keep.includes(x[0]))keep.push(x[0]);});sides=sides.filter(x=>keep.includes(x[0])).slice(0,3);}
  let zh='';
  if(!pick){const [a,b]=q.zh.split('⬚');zh=done?dcZh(a)+(ans?'<span class="blank">'+dcZh(ans)+'</span>':'')+dcZh(b||''):esc(a)+'<span class="blank">&nbsp;&nbsp;&nbsp;</span>'+esc(b||'');}
  el.innerHTML=top(esc(p.zh),(WP.i+1)+' / '+WP.qs.length+(it.again?' · again':''))+`
  <div class="qbox wp">
    ${pick?`<div class="qen" style="font-size:var(--fs2);color:var(--ink)">Which one says: “${esc(q.en)}”${done?' '+aud(q.a):''}</div>`:`<div class="qzh zh">${zh}${done?' '+aud(q.zh.replace('⬚',ans)):''}</div><div class="qen">${esc(q.en)}</div>`}
    <div class="opts ${pick?'sm':''}" ${pick?'style="grid-template-columns:1fr"':''}>${it.opts.map((o,i)=>`<button class="zh ${done?(o===q.a?'right':(WP.chosen===i?'wrong':'')):''}" onclick="wpPick(${i})">${done&&pick?dcZh(o):wpOpt(o)}</button>`).join('')}</div>
    ${done?`<div class="why ${right?'ok':'bad'}"><b>${right?'✓':'✗'}</b> ${esc(q.why)}</div>
    <div class="wp-test"><div class="lab">The test</div>${esc(p.test)}${p.pts&&p.pts[q.a]&&GP[p.pts[q.a]]?' '+notionA(notionGram(p.pts[q.a],GP[p.pts[q.a]].l)):''}</div>
    <div class="wp-side">${sides.map(s=>`<div class="wp-row${s[0]===q.a?' on':''}"><b class="zh">${wpOpt(s[0])}</b><span class="z zh">${dcZh(s[1])}</span><span class="e">${esc(s[2])}</span></div>`).join('')}</div>
    ${akHtml({t:p.zh,m:'which one fits?',l:q.l,in:pick?q.en:`${q.zh.replace('⬚','＿')} (${q.en})`,mine:right?'':wpSay(it.opts[WP.chosen]),right:wpSay(q.a)})}`:''}
  </div>
  <div class="qfoot wp-foot" style="margin-top:12px">${done?`<button class="btn" onclick="wpNext()">Next →</button>`:''}<button class="btn ghost sm" onclick="wpHome()">Stop</button></div>`;
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
