/* Grammar: the Grammar tab (a lesson's patterns as rows that open in place, the lesson's sheet, the families) and 句型 Which
   pattern?. The questions are in js/gramquiz.js; how long a pattern has held, and "Grammar · 5 minutes", in js/gramknow.js. */

let gramLesson=1, gramOpen={};
/* what the drills counted before v116, with no dates: kept as it was and shown as "practised before", never as proof */
function gStat(id){return S.gram&&S.gram[id]||{n:0,ok:0};}
function tgtIn(p,zh){return p.tgt.find(t=>zh.includes(t));}
function gramPaint(){
  const el=document.getElementById('vGram');
  const top=owTop();   /* what he asked Claude about a moment ago (js/own.js) */
  if(gq)gqPaint(el);   /* a round of questions (js/gramquiz.js) */
  else if(gramView==='mis')msView(el);   /* what he got wrong (js/mistakes.js) */
  else if(gramView==='fam')gramFamView(el); else gramLessonView(el);   /* every pattern by family, or a lesson's patterns */
  if(top)el.insertAdjacentHTML('afterbegin',top);
}
let gramDay='';
function renderGram(){
  const d=tmToday(); if(gramDay&&gramDay!==d){gramOpen={};gqOld();} gramDay=d;   /* a card left open overnight is closed: read again, it is opened again, and the record knows */
  if(window.AUDS&&AUDS.length>1500)window.AUDS=[];
  gramPaint();
  partyIfDone('#vGram');
}

/* ---------- the tab while no quiz runs (v77) ----------
   Three views under a row of three buttons. Lessons: the lesson (a tap chooses another, "…" holds what else can be done
   to it), the one filled button, and a row for each pattern that opens in place to its pattern card, one at a time.
   Families: every pattern up to the learner's lesson, family by family. Mistakes: what he got wrong (js/mistakes.js). Which view shows, which row is open and
   whether a card shows all its sentences is the page's own memory: none of it is in the deck. */
let gramView='lesson', gramMore=false, gramFam='';
function gramViews(){return `<div class="seg wide"><button class="${gramView==='lesson'?'on':''}" onclick="gramSetView('lesson')">Lessons</button><button class="${gramView==='fam'?'on':''}" onclick="gramSetView('fam')">Families</button><button class="${gramView==='mis'?'on':''}" onclick="gramSetView('mis')">Mistakes</button></div>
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
function gramToggle(i){const p=(GRAMMAR[gramLesson]||[])[i];if(p&&!gramOpen[i])gkOpened(p.id);gramKeep('p'+i,()=>{gramOpen=gramOpen[i]?{}:{[i]:true};gramMore=false;});}
function gramFamToggle(k){gramKeep('f'+k,()=>{gramFam=gramFam===k?'':k;});}
function gramShowMore(i){gramKeep('p'+i,()=>{gramMore=true;});}
function gramGo(ln){gramLesson=ln;gramOpen={};gramMore=false;gramView='lesson';shClose();renderGram();}
/* from a family: the pattern, opened in its own lesson */
function gramJump(ln,i){
  const p=(GRAMMAR[ln]||[])[i]; if(p)gkOpened(p.id);
  gramLesson=ln;gramOpen={[i]:true};gramMore=false;gramView='lesson';renderGram();
  const r=document.querySelector('#vGram .rw[data-k="p'+i+'"]'); if(r)try{r.scrollIntoView({block:'center'});r.focus({preventScroll:true});}catch(e){}
}
/* out of what comes by itself, or back in. The mark is on the pattern's old card, where it was kept before v116 */
function gramPark(id,on){const c=S.cards[gramCid(id)]=S.cards[gramCid(id)]||{};if(on)c.susp=1;else delete c.susp;save();renderGram();}

function gramLessonView(el){
  ksOpen(gramLesson); if(!gqReady())gqLoad().then(ok=>{if(ok&&view==='gram'&&!gq&&document.querySelector('#vGram .gr-open'))renderGram();});   /* a pattern's condition, and the questions for the first tap */
  const ln=gramLesson, pts=GRAMMAR[ln]||[], open=pts.findIndex((p,i)=>gramOpen[i]), rest=gqReady()&&!gkDue(true);   /* `rest`: every pattern he has met was asked today */
  const a=shAbout('gramLesson','Grammar, lesson by lesson',
    `<p>One row for each pattern of the lesson, with two squares: <b class="zh">用</b> you know when to use it, <b class="zh">說</b> you can say it yourself. They darken as they do for words: the longest time after which you still got it right, and fainter once it is longer ago than that.</p>
     <p>Tap a row to open it where it is: what has to be true before you can say it, the explanation, the pattern, the trap, model sentences, what the teacher corrected in class, Build 5, Notion, and a drill of that one pattern. One row is open at a time. Press and hold a Chinese word for its meaning.</p>
     <p><b>Grammar</b> brings the patterns back by itself: the lesson with the next test first, then what has slipped or is fading, at most three new ones a day. “Drill this lesson” asks about this lesson only, as often as you like. Both ask in three ways: can you say it here, which of two patterns fits, and say it yourself. The “…” beside the lesson holds its Which pattern? pairs and its Notion page.</p>`);
  el.innerHTML=gramViews()+`
  <div class="card gr-head">
    ${shRow({on:'gramPickSheet()',t:'Book '+bookOf(ln)+' · Lesson '+lnInBook(ln),d:pts.length+' pattern'+(pts.length===1?'':'s')+' · '+esc(LESSON_TITLES[ln]||''),
      ctl:`<button class="btn sm ghost gr-more" type="button" onclick="event.stopPropagation();gramLessonSheet()" title="more for this lesson" aria-label="more for this lesson">…</button>`})}
    ${rest?'<div class="small muted">Nothing more comes by itself today.</div>':`<div class="row next-go gr-go"><button class="btn big" onclick="gkStart()">${gkName(gkAmt())}</button><span class="link small" role="button" tabindex="0" onclick="gkSheet()">change</span></div>`}
    ${pts.length?`<button class="btn ${rest?'big':'ghost'} gr-drill" onclick="startGramQuiz(GRAMMAR[gramLesson]||[])">Drill this lesson</button>`:''}
  </div>
  <div class="lab gr-lab">Patterns${a.q}</div>${a.note}
  ${pts.length?`<div class="rwl gr-list" data-peek>${pts.map((p,i)=>gramRow(p,i,i===open)).join('')}</div>`
    :`<div class="small muted gr-none">No grammar points are written for Book ${bookOf(ln)} · Lesson ${lnInBook(ln)} yet. Tap the lesson above to choose another.</div>`}`;
}
function gramRow(p,i,open){
  const x=gramRowText(p);
  return gramRw({on:`gramToggle(${i})`,cls:'gr-row'+(open?' open':''),mark:gkTwo(p.id),t:`<span class="zh" lang="zh-Hant">${esc(x.zh)}</span>`,d:(gkParked(p.id)?'parked · ':'')+esc(x.en)},'p'+i,open)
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
  const ln=GP[p.id]?GP[p.id].l:gramLesson, g=gStat(p.id), off=gkParked(p.id);
  const sent=s=>`<div class="gsent"><span class="z zh" lang="zh-Hant">${esc(s.zh)}</span>${spkBtnText(s.zh)}<span class="e">${esc(s.en)}</span>${S.settings.showPy!==false&&s.py&&(gramMore||!s.k)?`<div class="py2">${tonePinyin(esc(s.py))}</div>`:''}</div>`;
  const kinds=gramKinds(p,sent), pat=snPatCard(p,kinds), shown=kinds?new Set(p.s.map(s=>s.k)).size:0;
  const first=kinds?p.s.length:/class="gsent"/.test(pat)?0:3, rest=kinds?p.s.length-shown+Math.max(0,snFromClass(p.id).length-1):p.s.length-first;
  return `<div class="gr-open">
    ${x.whole?'':`<div class="gr-t">${esc(p.t)}</div>`}
    ${gqCond(p.id)?`<div class="gr-when"><b>What has to be true:</b> ${esc(gqCond(p.id))}</div>`:''}
    <div class="gr-e">${esc(p.e)}</div>
    <div class="gr-st">${gkLines(p.id)}<div class="small muted">${g.n?`practised before: ${g.ok} of ${g.n} right · `:''}${off?'parked: it does not come by itself · ':''}<span class="link" role="button" tabindex="0" onclick="gramPark('${p.id}',${off?0:1})">${off?'un-park':'park'}</span>${p.src?' <span class="tag mtc">MTC</span>':''}</div></div>
    ${p.pat?`<div class="patline">${esc(p.pat)}</div>`:''}
    ${pat}
    ${kinds?'':p.s.slice(0,gramMore?p.s.length:first).map(sent).join('')}
    ${rest>0&&!gramMore?`<button class="link gr-morel" type="button" onclick="gramShowMore(${i})">${first?rest+' more':rest+' more example'+(rest>1?'s':'')} ›</button>`:''}
    ${owCard(p)}
    ${p.tw?`<div class="notebox tw"><b>Taiwan</b> ${esc(p.tw)}</div>`:''}
    ${p.ov?`<div class="notebox ov"><b>Overlap</b> ${esc(p.ov)}</div>`:''}
    ${p.fw?`<div class="notebox ov"><b>Later</b> ${esc(p.fw)}</div>`:''}
    <div class="gr-acts">${Object.values(gqPool(p)).some(a=>a.length)?`<button class="btn sm ghost" onclick="startGramQuiz([GP['${p.id}'].p])">Drill this pattern</button>`:''}${bookOf(ln)===3?`<span class="gnl">${notionA(notionGram(p.id,ln),notionSay(ln,p.id))}</span>`:''}</div>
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
    const pts=GRAMMAR[l]||[], held=gkHeldSay(gkHeld(pts));
    return shRow({on:`gramGo(${l})`,t:'Lesson '+lnInBook(l)+' · '+esc(LESSON_TITLES[l]||''),
      d:pts.length?pts.length+' pattern'+(pts.length===1?'':'s')+(held?' · '+held:''):'no grammar points yet',r:l===gramLesson?'✓':undefined});
  }).join('');
  gramSheet('gr-pick',`<div class="sheet-h"><b>Choose a lesson</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="seg wide">${BOOKS.map(b=>`<button class="${b.n===bk?'on':''}" onclick="gramPickSheet(${b.n})">${b.zh} Book ${b.n}</button>`).join('')}</div>
    ${rows}`);
}

/* ---- the lesson's "…": its "Which pattern?" pairs, its page in Notion ---- */
/* the pairs a lesson touches: one whose choice it makes real, or one of whose patterns it teaches */
function gramPairs(ln){return PAIRS.filter(p=>p.from===ln||p.to===ln||Object.values(p.pts||{}).some(id=>GP[id]&&GP[id].l===ln));}
function gramLessonSheet(){
  const ln=gramLesson, pts=GRAMMAR[ln]||[], s=k=>k===1?'':'s';
  /* a pair is offered once one of its sentences can be asked at his lesson; one that waits for a later lesson is counted, not listed */
  const cl=S.settings.curLesson||22, every=gramPairs(ln), ps=every.filter(x=>x.q.some(q=>q.l<=cl)), later=every.length-ps.length;
  const wait=later?`<div class="small muted gr-later">${later} ${ps.length?'more ':''}pair${s(later)} come${later===1?'s':''} with a later lesson.</div>`:'';
  const pairs=ps.length
    ?`<div class="wp-here">${ps.map(p=>shRow({on:`shClose();wpFrom('${p.k}')`,cls:'wrap',t:`<span class="zh" lang="zh-Hant">${esc(p.zh)}</span>`,d:esc(p.test)})).join('')}
      ${ps.length>1?`<div class="sacts"><button class="btn ghost" onclick="shClose();WP.mode='mine';wpBegin([${ps.map(p=>"'"+p.k+"'").join(',')}])">Practise all ${ps.length}</button></div>`:''}${wait}</div>`
    :wait||`<div class="small muted">No “Which pattern?” pair is written for ${esc(lnLabel(ln))} yet.</div>`;
  const nl=bookOf(ln)===3?notionLink(ln,notionSay(ln)):'';
  gramSheet('gr-less',`<div class="sheet-h"><b>Book ${bookOf(ln)} · Lesson ${lnInBook(ln)}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="small muted gr-sub">${esc(LESSON_TITLES[ln]||'')} · ${pts.length} pattern${s(pts.length)}</div>
    <div class="lab gr-sec">句型 Which pattern? · the pairs this lesson touches</div>
    <div data-peek>${pairs}</div>
    ${owSheet(ln)}
    ${nl?`<div class="gr-nl">${nl}</div>`:''}`);
}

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
function gramCid(id){return 'g:'+id;}
/* Settings: how long the grammar minutes run */
function gramSetPanel(){
  return `<div class="card" id="gramSetCard"><div class="lab">Grammar</div>
    ${setRow('How long','what the Grammar tab’s first button runs for',`<button class="btn ghost sm" onclick="gkSheet()">${RF_AMT.find(x=>x[0]===gkAmt())[1]}</button>`)}</div>`;}

/* ---- by family (Grammar tab → Families) ---- */
/* every pattern up to the learner's lesson, family by family: {f, pts:[{p, l, i: its place in its lesson}]} */
function gramFams(){
  const cl=S.settings.curLesson||22;
  return GFAM.map(f=>{const pts=[];for(let l=1;l<=cl;l++)(GRAMMAR[l]||[]).forEach((p,i)=>{if(famOf(p)===f.k)pts.push({p,l,i});});return {f,pts};}).filter(r=>r.pts.length);
}
/* A row for each family: its name, how many of its patterns have held a week, and a dot for each pattern (when to use it). A tap opens
   it in place: what can be done with the whole family, then its patterns, each a tap away from its own lesson. */
function gramFamView(el){
  const rows=gramFams(), cfk=wpReached(), cl=S.settings.curLesson||22, day=tmToday();
  const a=shAbout('gramFam','Patterns by family',
    `<p>Every pattern up to your lesson, grouped by family, one dot for each: how long you have known when to use it, darker the longer, fainter while it is fading.</p>
     <p>Tap a family for its patterns, and a pattern to open it in its own lesson. A family can be drilled as a whole and, once your lesson has reached the pair that belongs to it, practised in Which pattern?. The explanations live in Notion.</p>`);
  el.innerHTML=gramViews()+`
  <div class="gr-famh"><div class="lab gr-lab">By family · up to ${esc(lnLabel(cl))}${a.q}</div><a class="nlink" href="${NOTION.index}" target="_blank" rel="noopener">Grammar Index ↗</a></div>${a.note}
  <div class="rwl gr-list" data-peek>${rows.map(r=>{
    const held=gkHeldSay(gkHeld(r.pts.map(x=>x.p))), open=gramFam===r.f.k;
    return gramRw({on:`gramFamToggle('${r.f.k}')`,cls:'gr-row gr-fam'+(open?' open':''),t:esc(r.f.t),
      d:`${r.pts.length} pattern${r.pts.length===1?'':'s'}${held?' · '+held:''}<span class="gr-strip">${r.pts.map(x=>`<i class="${knCls(gkGet(x.p.id,'w'),day)}"></i>`).join('')}</span>`},'f'+r.f.k,open)
      +(open?`<div class="gr-open">
        <div class="gr-acts"><button class="btn sm ghost" onclick="startGramQuiz(famPoints('${r.f.k}'))">Drill the family</button>${cfk.includes(famPair(r.f.k))?`<button class="btn sm ghost" onclick="wpFrom('${famPair(r.f.k)}')">Which one?</button>`:''}</div>
        ${r.pts.map(x=>{const t=gramRowText(x.p);return shRow({on:`gramJump(${x.l},${x.i})`,mark:gkTwo(x.p.id),t:`<span class="zh" lang="zh-Hant">${esc(t.zh)}</span>`,d:esc(t.en),r:esc(lnLabel(x.l))});}).join('')}
      </div>`:'');}).join('')}</div>`;
}
function famPoints(k){const cl=S.settings.curLesson||22,out=[];for(let l=1;l<=cl;l++)(GRAMMAR[l]||[]).forEach(p=>{if(famOf(p)===k)out.push(p);});return out;}

/* ---- 句型 "which pattern?": pairs of patterns that both look as if they fit (data/pairs.js, installed by
   tools/check_pairs.py from tools/content/pairs.txt). A sentence with a blank and the pair as the choices; the answer
   side gives the test that decides it and the same frame with each choice used correctly. A tally is kept per pair
   in S.cf; the answer itself is in the record of study, under the grammar point the right answer belongs to (gkId, js/gramknow.js). ---- */
const WP={mode:'mine',book:1,lo:1,hi:1,qs:null,i:0,ok:0,state:'ask',chosen:null,ks:null};
const WP_NONE='∅';      /* the choice "nothing goes here" */
function wpStat(k){return (S.cf||{})[k]||{n:0,ok:0};}
function wpLevel(k){const s=wpStat(k);if(!s.n)return 0;const r=s.ok/s.n;return s.n<4?1:r>=0.9?4:r>=0.75?3:r>=0.6?2:1;}
/* the grammar point a sentence's right answer belongs to */
function wpPoint(p,q){return p.pts&&(p.pts[q.a]||p.pts['*'])||'';}
function wpMark(p,ok){S.cf=S.cf||{};const s=S.cf[p.k]=S.cf[p.k]||{n:0,ok:0};s.n++;if(ok)s.ok++;s.last=Date.now();save();}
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
/* from the Grammar tab: the pair of a family, held to the learner's own lesson whatever range the drill was left on */
function wpFrom(k){WP.mode='mine';wpBegin([k]);}
function wpReached(){const cl=S.settings.curLesson||22;return PAIRS.filter(p=>p.to<=cl&&p.q.some(q=>q.l<=cl)).map(p=>p.k);}
function wpPick(i){
  const it=WP.qs&&WP.qs[WP.i];if(!it||WP.state!=='ask'||!it.opts[i])return;
  const ok=it.opts[i]===it.q.a;
  /* a miss comes back once at the end of the round */
  if(!ok&&!it.again)WP.qs.push({p:it.p,q:it.q,opts:it.q.pick?shuf(it.q.opts):it.opts,again:true});
  WP.chosen=i;WP.state='done';if(ok)WP.ok++; else msCatch(msOfPair(it.p,it.q,it.opts[i]));
  const at=wpPoint(it.p,it.q); sdAnswer('g',at?gkId(at,'f',wpFull(it.q)):'g:'+it.p.k,ok?3:1,{gap:at?knSince(gkGet(at,'w'),tmToday()):-1}); wpMark(it.p,ok);haptic(ok?'good':'again');wpRender();
}
function wpNext(){if(!WP.qs||WP.state!=='done')return;WP.i++;WP.state='ask';WP.chosen=null;wpRender();window.scrollTo(0,0);}
function wpHome(){WP.qs=null;wpRender();window.scrollTo(0,0);}
function wpStop(){WP.qs=null;drillMode=null;renderDrill();}
/* the sentence with its blank filled: what the question is called in the record, here and in js/gramquiz.js */
const wpFull=q=>q.pick?q.a:q.zh.replace('⬚',q.a===WP_NONE?'':q.a);
const wpSay=o=>o===WP_NONE?'nothing, no word goes there':o;   /* the same, for the question to Claude */
function wpOpt(o){return o===WP_NONE?'∅ nothing':esc(o);}
/* One sentence and its choices, before and after the answer: this drill's and the grammar questions' (js/gramquiz.js). `pick`:
   the name of the function a choice calls with its place. */
function wpFace(p,q,opts,done,chosen,pick){
  const ans=q.a===WP_NONE?'':q.a; let zh='';
  if(!q.pick){const [a,b]=q.zh.split('⬚');zh=done?dcZh(a)+(ans?'<span class="blank">'+dcZh(ans)+'</span>':'')+dcZh(b||''):esc(a)+'<span class="blank">&nbsp;&nbsp;&nbsp;</span>'+esc(b||'');}
  return `${q.pick?`<div class="qen" style="font-size:var(--fs2);color:var(--ink)">Which one fits: “${esc(q.en)}”${done?' '+spkBtnText(q.a):''}</div>`:`<div class="qzh zh">${zh}${done?' '+spkBtnText(q.zh.replace('⬚',ans)):''}</div><div class="qen">${esc(q.en)}</div>`}
    <div class="opts ${q.pick?'sm':''}" ${q.pick?'style="grid-template-columns:1fr"':''}>${opts.map((o,i)=>`<button class="zh ${done?(o===q.a?'right':(chosen===i?'wrong':'')):''}" onclick="${pick}(${i})">${done&&q.pick?dcZh(o):wpOpt(o)}</button>`).join('')}</div>`;
}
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
  const it=WP.qs[WP.i], p=it.p, q=it.q, done=WP.state==='done', right=done&&it.opts[WP.chosen]===q.a;
  /* every choice's line, or with more than three choices the right one, the one picked and one more, in the pair's order */
  let sides=p.side;
  if(done&&sides.length>3){const keep=[...new Set([q.a,it.opts[WP.chosen]])];sides.forEach(x=>{if(keep.length<3&&!keep.includes(x[0]))keep.push(x[0]);});sides=sides.filter(x=>keep.includes(x[0])).slice(0,3);}
  el.innerHTML=top(esc(p.zh),(WP.i+1)+' / '+WP.qs.length+(it.again?' · again':''))+`
  <div class="qbox wp">
    ${wpFace(p,q,it.opts,done,WP.chosen,'wpPick')}
    ${done?`<div class="why ${right?'ok':'bad'}"><b>${right?'✓':'✗'}</b> ${esc(q.why)}</div>
    <div class="wp-test"><div class="lab">The test</div>${esc(p.test)}${p.pts&&p.pts[q.a]&&GP[p.pts[q.a]]?' '+notionA(notionGram(p.pts[q.a],GP[p.pts[q.a]].l)):''}</div>
    <div class="wp-side">${sides.map(s=>`<div class="wp-row${s[0]===q.a?' on':''}"><b class="zh">${wpOpt(s[0])}</b><span class="z zh">${dcZh(s[1])}</span><span class="e">${esc(s[2])}</span></div>`).join('')}</div>
    ${akHtml({t:p.zh,m:'which one fits?',l:q.l,in:q.pick?q.en:`${q.zh.replace('⬚','＿')} (${q.en})`,mine:right?'':wpSay(it.opts[WP.chosen]),right:wpSay(q.a)})}`:''}
  </div>
  <div class="qfoot wp-foot" style="margin-top:12px">${done?`<button class="btn" onclick="wpNext()">Next →</button>`:''}<button class="btn ghost sm" onclick="wpHome()">Stop</button></div>`;
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
