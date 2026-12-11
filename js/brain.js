/* The Brain: every word and character as a tile by how well it is known, the time-lapse of the deck, word types,
   and phonetic series. */

/* ============ TIME-LAPSE SNAPSHOTS ============ */
function stageString(){return WORDS.map(w=>wordStage(w.id)).join('');}
/* S.hist is two lists side by side, the days (d) and each day's stages (s), oldest first, 180 days at most.
   Today's entry is found by its date. It is not always the last: with two devices a later day can already be
   there (a clock ahead, a deck taken from a device in another time zone), and writing to "the last one" would then
   put today's stages under that day's name, or add today a second time. A day that is not there yet goes in at
   its place by date.
   `quiet` is for the entry start-up adds by itself: it is stored on this device without the cloud push, so that
   merely opening the app never makes a device look as if it held unsent work */
function takeSnapshot(quiet){
  const write=quiet?saveLocal:save;
  try{
    if(!S.hist)S.hist={d:[],s:[]};
    const H=S.hist, today=dkey(new Date()), s=stageString(), i=H.d.lastIndexOf(today);
    /* since v75 a count a day beside the stages: [met, can read, can write], by date, so that a day's place in the
       lists never matters; kept as long as the stages are */
    if(!H.c)H.c={};
    const c=tlCounts(), had=H.c[today], cc=!had||had.join()!==c.join();
    if(cc){H.c[today]=c;const keep=dkey(new Date(Date.now()-200*DAY));for(const k in H.c)if(k<keep)delete H.c[k];}
    if(i>=0){if(H.s[i]!==s||cc){H.s[i]=s;write();}return;}
    let at=H.d.length; while(at>0&&H.d[at-1]>today)at--;
    if(at===0&&H.d.length>=180)return;            /* older than everything kept: it would be the one dropped */
    H.d.splice(at,0,today);H.s.splice(at,0,s);
    if(H.d.length>180){H.d.shift();H.s.shift();}
    write();
  }catch(e){}
}

/* ---- BRAIN ---- */
let brainView='chars', brainGroup='stage', brainScope=1;
const STAGE_NAMES=['Not started','Learning','Young','Solid','Mastered'];
const STAGE_DESC=['not yet studied','in short-step drilling (first days)','memory holds < 3 weeks','memory holds 3–6 weeks','memory holds 6+ weeks'];
function wordCards(wid){return MODES.filter(m=>S.settings.modes[m]).map(m=>S.cards[cardId(wid,m)]).filter(Boolean);}
function wordStage(wid){
  const cards=wordCards(wid); if(!cards.length)return 0;
  const started=cards.filter(c=>c.st!==undefined);
  if(!started.length)return 0;
  if(started.length<cards.length||started.some(c=>c.st==='learn'||c.st==='relearn'))return 1;
  const minS=Math.min(...started.map(c=>c.S));
  if(minS<7)return 1; if(minS<21)return 2; if(minS<MASTER_S)return 3; return 4;
}
function wordMem(wid){ // current recall probability (weakest card)
  const started=wordCards(wid).filter(c=>c.st!==undefined&&c.st==='rev');
  if(!started.length)return null;
  return Math.min(...started.map(c=>retrievability(Math.max(0.01,(Date.now()-c.last)/DAY),c.S)));
}
function wordDueNow(wid){return wordCards(wid).some(c=>c.st!==undefined&&c.due<=Date.now());}
function wordMastAt(wid){
  const cards=wordCards(wid); if(!cards.length)return null;
  if(!cards.every(c=>c.mastAt))return null;
  return Math.max(...cards.map(c=>c.mastAt));
}
function studyWords(){
  const ws=WORDS.filter(w=>!isName(w)||S.settings.includeNames);
  return (brainCat&&renderBrain._in)?ws.filter(w=>wordCat(w)===brainCat):ws;   /* inside the Brain, a chosen word type narrows everything */
}
function posGroup(w){
  if(isName(w))return 'Names';
  const p=w.pos;
  if(!p)return 'Proper nouns';
  if(/^Vs/.test(p))return 'Adjectives 形';
  if(/^V/.test(p))return 'Verbs 動';
  if(p==='N')return 'Nouns 名';
  if(p==='Adv')return 'Adverbs 副';
  if(p==='M')return 'Measure words 量';
  if(p==='Ptc')return 'Particles 助';
  if(p==='Det')return 'Determiners';
  if(p==='Prep')return 'Prepositions';
  if(p==='Conj')return 'Conjunctions';
  if(p==='Ph')return 'Phrases 語';
  return 'Other';
}
function fmtAgo(ts){const d=Math.floor((Date.now()-ts)/DAY);return d<=0?'today':d===1?'1d ago':d+'d ago';}
function fmtDueIn(c){
  if(!c||c.st===undefined)return 'not started';
  const ms=c.due-Date.now();
  if(ms<=0)return 'due now';
  if(ms<DAY)return 'due in '+Math.max(1,Math.round(ms/3600000))+'h';
  return 'due in '+Math.round(ms/DAY)+'d';
}
function stageCounts(items){const c=[0,0,0,0,0];items.forEach(i=>c[i.stage!==undefined?i.stage:wordStage(i.id)]++);return c;}
function tileTitle(label,stage,mem,due){
  let t=label+' · '+STAGE_NAMES[stage];
  if(mem!==null&&mem!==undefined)t+=' · memory now '+Math.round(mem*100)+'%';
  if(due)t+=' · due for review';
  return t;
}
const BRAIN_VIEWS=[['chars','Characters'],['words','Words'],['tocfl','TOCFL']];
function brainViewBar(){return BRAIN_VIEWS.map(v=>'<button class="'+(brainView===v[0]?'on':'')+'" onclick="brainView=\''+v[0]+'\';renderBrain()">'+v[1]+'</button>').join('');}
function renderBrain(){
  renderBrain._in=true;try{
  const el=document.getElementById('vBrain');
  takeSnapshot();
  /* the TOCFL map (js/levels.js) has no scope or grouping of its own */
  if(brainView==='tocfl'){lvBrain(el,'<div class="segbar"><span class="cap">View</span>'+brainViewBar()+'</div>');return;}
  let chars=charModel().sort((a,b)=>a.lesson-b.lesson||a.stage-b.stage);
  let words=studyWords().map(w=>({...w,stage:wordStage(w.id),due:wordDueNow(w.id),mem:wordMem(w.id),mastAt:wordMastAt(w.id)}));
  if(brainScope!=='all'){
    const [lo,hi]=bookRange(brainScope);
    words=words.filter(w=>w.l>=lo&&w.l<=hi);
    chars=chars.filter(c=>c.lesson>=lo&&c.lesson<=hi);
  }
  const isChars=brainView==='chars';
  const items=isChars?chars:words;
  const counts=stageCounts(isChars?chars:words.map(w=>({stage:w.stage})));
  const total=items.length, mastered=counts[4];
  // ----- hero + stacked stage bar -----
  const totalSeen=total-counts[0];
  const segs=counts.map((n,i)=>({n,i})).filter(s=>s.n>0);
  const barHtml='<div class="stagebar">'+segs.map(s=>{
    const pct=s.n/total*100;
    return '<i class="s'+s.i+'" style="flex:'+s.n+'" title="'+STAGE_NAMES[s.i]+': '+s.n+'">'+(pct>7?s.n:'')+'</i>';
  }).join('')+'</div>'
  +'<div class="legend">'+counts.map((n,i)=>'<span><span class="sw s'+i+'"></span>'+STAGE_NAMES[i]+' · '+n+'</span>').join('')
  +'<span><span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--red);margin-right:4px;vertical-align:1px"></span>due now</span></div>';
  // ----- controls -----
  const groups=isChars?[['stage','Stage'],['lesson','Lesson'],['simp','Trad ≠ Simp']]:[['stage','Stage'],['lesson','Lesson'],['pos','Word type'],['tone','Tone']];
  if(!groups.some(g=>g[0]===brainGroup))brainGroup='stage';
  const catNote=brainCat?(c=>c?`<div class="catnote">Showing <b>${esc(c[1])}</b> ${c[2]} only</div>`:'')(WCATS.find(x=>x[0]===brainCat)):'';
  const ctrlHtml=catNote+'<div class="segbar"><span class="cap">Scope</span>'
    +BOOKS.map(b=>[b.n,'Book '+b.n]).concat([['all','Everything']]).map(v=>'<button class="'+(brainScope===v[0]?'on':'')+'" onclick="brainScope='+(typeof v[0]==='string'?'\'all\'':v[0])+';renderBrain()">'+v[1]+'</button>').join('')
    +'</div><div class="segbar"><span class="cap">View</span>'
    +brainViewBar()
    +'</div><div class="segbar"><span class="cap">Group</span>'
    +groups.map(g=>'<button class="'+(brainGroup===g[0]?'on':'')+'" onclick="brainGroup=\''+g[0]+'\';renderBrain()">'+g[1]+'</button>').join('')+'</div>';
  // ----- grouped walls -----
  function tile(it){   /* a tile opens the dictionary entry of its character or word (js/dict.js) */
    if(isChars)return '<div class="tile zh s'+it.stage+'" title="'+esc(tileTitle(it.ch,it.stage,it.mem,it.due))+'" onclick="dcOpen(\''+it.ch+'\')">'+esc(it.ch)+(it.due?'<span class="dot"></span>':'')+'</div>';
    return '<div class="tile zh s'+it.stage+'" title="'+esc(tileTitle(it.t+' '+it.p,it.stage,it.mem,it.due))+'" onclick="dcOpenWord(\''+it.id+'\')">'+esc(it.t)+(it.due?'<span class="dot"></span>':'')+'</div>';
  }
  function wall(list){return '<div class="wall'+(isChars?'':' words')+'">'+list.map(tile).join('')+'</div>';}
  let groupsHtml='';
  const grpHdr=(name,list,note)=>'<div class="grp"><span>'+name+(note?' <span class="gn">· '+note+'</span>':'')+'</span><span class="gn">'+list.length+'</span></div>';
  if(brainGroup==='stage'){
    [4,3,2,1,0].forEach(st=>{
      const list=items.filter(i=>i.stage===st);
      if(!list.length)return;
      groupsHtml+=grpHdr(STAGE_NAMES[st],list,STAGE_DESC[st])+wall(list);
    });
  } else if(brainGroup==='lesson'){
    for(let ln=1;ln<=MAX_LN;ln++){
      const list=isChars?items.filter(i=>i.lesson===ln):items.filter(i=>i.l===ln);
      if(!list.length)continue;
      groupsHtml+=grpHdr(lnLabel(ln),list,LESSON_TITLES[ln])+wall(list);
    }
  } else if(brainGroup==='simp'){
    const diff=items.filter(i=>SIMP_CHAR[i.ch]), same=items.filter(i=>!SIMP_CHAR[i.ch]);
    groupsHtml+=grpHdr('Different in simplified',diff,'your ongoing trad list')+wall(diff)+grpHdr('Same in both scripts',same,'')+wall(same);
  } else if(brainGroup==='pos'){
    const order=['Nouns 名','Verbs 動','Adjectives 形','Adverbs 副','Measure words 量','Particles 助','Phrases 語','Determiners','Prepositions','Conjunctions','Proper nouns','Names','Other'];
    const bins={}; items.forEach(w=>{const g=posGroup(w);(bins[g]=bins[g]||[]).push(w);});
    order.forEach(g=>{if(bins[g])groupsHtml+=grpHdr(g,bins[g],'')+wall(bins[g]);});
  } else if(brainGroup==='tone'){
    const names={1:'1st tone ˉ',2:'2nd tone ˊ',3:'3rd tone ˇ',4:'4th tone ˋ',0:'Neutral / other'};
    [1,2,3,4,0].forEach(t=>{
      const list=items.filter(w=>firstTone(w.p)===t);
      if(!list.length)return;
      groupsHtml+=grpHdr(names[t],list,'by first syllable')+wall(list);
    });
  }
  /* the page, top to bottom: the three bars, the time-lapse, the mastered shelf, the sound families, the word types,
     and the walls of tiles */
  el.innerHTML=`${brBars()}${tlCard()}${brShelf(words)}${phoneticPanel()}${catPanel()}
  <div class="card">
    <div class="hero-row">
      <div class="hero-big"><div class="n">${mastered}<span class="of"> / ${total}</span></div><div class="l">${isChars?'characters':'words'} mastered</div></div>
      <div class="hero-sub">${totalSeen} ${isChars?'characters':'words'} in your head so far · a ${isChars?'character':'word'} counts as mastered once every card holds ${MASTER_S}+ days</div>
    </div>
    ${barHtml}
    ${ctrlHtml}
    ${groupsHtml}
    <div class="small muted" style="margin-top:16px">Deeper teal = stronger memory. Tap any tile for its dictionary entry — red dot means it's waiting in your review queue.</div>
  </div>`;
  ringArm(el); tlMount();
  }finally{renderBrain._in=false;}
}

/* ============ v75: THE BRAIN OPENS ON THREE BARS ============ */
/* Book 3's words, the Core 1000 and the TOCFL level he is working through, each one bar: can write, can read, met, not
   yet. The bar and its colours are the TOCFL map's own (lvBar, js/levels.js); a tap opens what the bar is about. */
function brBook3(){
  const b=BOOKS.find(x=>x.n===3); if(!b)return null;
  const [lo,hi]=bookRange(3), o={n:0,w:0,r:0,m:0,a:0,g:0};
  WORDS.forEach(w=>{if(w.l<lo||w.l>hi||isName(w))return;const s=lvState(w.id);o.n++;o[s===3?'w':s===2?'r':s===1?'m':'g']++;});
  return o;
}
/* the lowest TOCFL level not yet four-fifths read, or 5 */
function brLevel(){const L=lvLevels(5);for(let l=1;l<=5;l++){const o=L[l];if(o.n&&(o.w+o.r)<o.n*0.8)return {l,o};}return {l:5,o:L[5]};}
function brBars(){
  const segs=[['w','can write'],['r','can read'],['m','met'],['g','not yet']];
  const row=(name,o,go)=>o&&o.n?`<button class="brbar" onclick="${go}"><span class="brbar-h"><b>${name}</b><span>${o.w} write · ${o.w+o.r} read · ${o.n}</span></span>${lvBar(o,segs)}</button>`:'';
  const c=lvCoreMeter(), lv=brLevel(), b3=brBook3();
  return `<div class="card brbars">${row('Book 3',b3,`shOpenLesson(${bookRange(3)[0]})`)}${row('Core 1000',c,`go('my')`)}${row('TOCFL level '+lv.l,{...lv.o,g:lv.o.g+lv.o.a,a:0},`brainView='tocfl';lvOpenLv=${lv.l};renderBrain()`)}${lvLegend(segs)}</div>`;
}

/* ============ v75: THE TIME-LAPSE ============ */
/* The deck from its first recorded day to today on one grid of tiles, a tile per course word in the book's order, as
   S.hist recorded it: a day with no record shows the last one before it, and nothing is drawn before the first.
   Under it, three lines: words met (from the same record), and from the day v75 began recording them, words read and
   words written (S.hist.c, a count per day; nothing is made up for the days before). A lighter line is the words met a
   month earlier. Markers are the term's 聽寫 and lesson tests. */
const TL={day:null,play:0,ws:null,raf:0};
/* the counts recorded for today: [met, can read, can write] over the course's words (names left out) */
function tlCounts(){
  let m=0,r=0,w=0;
  WORDS.forEach(x=>{if(isName(x))return;const s=lvState(x.id);if(s>=1)m++;if(s>=2)r++;if(s===3)w++;});
  return [m,r,w];
}
/* the days the film runs over, as day numbers; the snapshot to show on each */
function tlSpan(){
  const H=S.hist||{d:[],s:[]};
  if(!H.d.length)return null;
  const a=tmNum(H.d[0]), z=Math.max(tmNum(H.d[H.d.length-1]),tmNum(dkey(new Date())));
  return {a,z,H};
}
function tlSnapAt(sp,n){   /* index of the last record on or before day n, or -1 */
  const H=sp.H; let i=-1; for(let k=0;k<H.d.length;k++){if(tmNum(H.d[k])<=n)i=k;else break;} return i;
}
/* the words of the grid, in WORDS order: their index in a record */
function tlWords(){if(TL.ws)return TL.ws;const ws=[];WORDS.forEach((w,i)=>{if(!isName(w))ws.push(i);});return TL.ws=ws;}
/* the term's markers: each 聽寫 and lesson test, as [day number, short label] */
function tlMarks(){
  const out=[]; let M; try{M=tmM();}catch(e){return out;}
  (M.lessons||[]).forEach(L=>{
    L.sets.forEach(s=>{if(s.D)out.push([tmNum(s.D),'聽寫 '+s.k+' · '+lnLabel(L.l)]);});
    if(L.test)out.push([tmNum(L.test),'Lesson test · '+lnLabel(L.l)]);
  });
  return out;
}
function tlDayLabel(n){const d=new Date(n*86400000);return d.getUTCDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getUTCMonth()]+' '+d.getUTCFullYear();}
function tlCols(n,width){return Math.max(20,Math.min(80,Math.floor(width/7)));}
/* draw the grid of day n on a canvas; the colours are the stage colours of the page's palette */
function tlDraw(cv,sp,n,opts){
  const o=opts||{}, ws=tlWords(), i=tlSnapAt(sp,n), s=i>=0?sp.H.s[i]:'';
  const W=o.w||cv.clientWidth||360, cols=tlCols(ws.length,W), cell=W/cols, rows=Math.ceil(ws.length/cols), H=Math.ceil(rows*cell);
  const dpr=o.dpr||window.devicePixelRatio||1;
  if(!o.ctx){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.height=H+'px';}
  const g=o.ctx||cv.getContext('2d'); g.save(); if(!o.ctx)g.scale(dpr,dpr); if(o.y)g.translate(o.x||0,o.y);
  const col=[0,1,2,3,4].map(k=>cssVar('--s'+k+'bg'));
  g.fillStyle=cssVar('--panel')||'#fff'; g.fillRect(0,0,W,H);
  const pad=Math.max(0.6,cell*0.12);
  ws.forEach((wi,k)=>{const st=s?+(s[wi]||0):0;g.fillStyle=col[st];const x=(k%cols)*cell,y=Math.floor(k/cols)*cell;g.fillRect(x+pad/2,y+pad/2,cell-pad,cell-pad);});
  g.restore();
  return {H,i};
}
/* the three lines (and the lighter one) as an SVG over the span; `n` is where the cursor stands */
function tlLines(sp,n){
  const H=sp.H, Wd=640, Hh=120, span=Math.max(1,sp.z-sp.a), x=d=>((d-sp.a)/span*Wd);
  const ws=tlWords(), met=H.d.map((d,i)=>[tmNum(d),ws.reduce((a,wi)=>a+(+(H.s[i][wi]||0)>=1?1:0),0)]);
  const C=H.c||{}, rec=Object.keys(C).sort().map(d=>[tmNum(d),C[d]]).filter(r=>r[0]>=sp.a&&r[0]<=sp.z);   /* never a point before the first record */
  const read=rec.map(r=>[r[0],r[1][1]]), wrote=rec.map(r=>[r[0],r[1][2]]);
  const ago=met.map(p=>[p[0]+30,p[1]]).filter(p=>p[0]<=sp.z);
  const top=Math.max(1,...met.map(p=>p[1]),...rec.map(r=>r[1][0]));
  const y=v=>Hh-6-v/top*(Hh-16);
  const path=(pts,cls)=>pts.length?`<polyline class="${cls}" points="${pts.map(p=>x(p[0]).toFixed(1)+','+y(p[1]).toFixed(1)).join(' ')}"/>`+(pts.length===1?`<circle class="${cls}" cx="${x(pts[0][0]).toFixed(1)}" cy="${y(pts[0][1]).toFixed(1)}" r="3"/>`:''):'';
  const marks=tlMarks().filter(m=>m[0]>=sp.a&&m[0]<=sp.z).map(m=>`<line class="tl-mk" x1="${x(m[0]).toFixed(1)}" x2="${x(m[0]).toFixed(1)}" y1="0" y2="${Hh}"/>`).join('');
  return `<svg class="tl-lines" viewBox="0 0 ${Wd} ${Hh}" preserveAspectRatio="none">${marks}${path(ago,'tl-ago')}${path(met,'tl-met')}${path(read,'tl-read')}${path(wrote,'tl-write')}<line class="tl-cur" id="tlCur" x1="${x(n).toFixed(1)}" x2="${x(n).toFixed(1)}" y1="0" y2="${Hh}"/></svg>`;
}
function tlCard(){
  const sp=tlSpan();
  if(!sp||sp.z-sp.a<1)return `<div class="card"><div class="lab">Time-lapse</div><div class="small muted">The film starts with the first day the app recorded your deck. Come back tomorrow: each day you open the app adds a frame.</div></div>`;
  const n=TL.day==null?sp.z:Math.max(sp.a,Math.min(sp.z,TL.day)), C=(sp.H.c||{})[tmStr(n)];
  const marks=tlMarks().filter(m=>m[0]>=sp.a&&m[0]<=sp.z), span=sp.z-sp.a;
  return `<div class="card tl" id="tlCard"><div class="row spread"><div class="lab" style="margin:0">Time-lapse</div><button class="btn ghost sm" onclick="tlSave()">Save as picture</button></div>
    <div class="tl-head"><button class="tl-play" id="tlPlay" onclick="tlToggle()" aria-label="Play">${TL.play?'❚❚':'▶'}</button><div><b id="tlDate">${tlDayLabel(n)}</b><span class="muted" id="tlNote">${esc(tlNoteFor(n,sp))}</span></div></div>
    <canvas id="tlGrid" class="tl-grid"></canvas>
    <div class="tl-track"><input type="range" id="tlScrub" min="${sp.a}" max="${sp.z}" value="${n}" oninput="tlGo(+this.value)" aria-label="Day">${marks.map(m=>`<i style="left:${((m[0]-sp.a)/span*100).toFixed(2)}%" title="${esc(m[1])}"></i>`).join('')}</div>
    ${tlLines(sp,n)}
    <div class="tl-leg"><span><i class="tl-met"></i>met</span><span><i class="tl-read"></i>can read</span><span><i class="tl-write"></i>can write</span><span><i class="tl-ago"></i>met, a month before</span><span><i class="tl-mk"></i>聽寫 and tests</span></div>
    ${Object.keys(sp.H.c||{}).length<2?`<div class="small muted">Read and write are recorded from ${tlDayLabel(tmNum(Object.keys(sp.H.c||{}).sort()[0]||dkey(new Date())))}; before that the record holds only what was met.</div>`:''}
  </div>`;
}
function tlNoteFor(n,sp){
  const m=tlMarks().find(x=>x[0]===n); if(m)return ' · '+m[1];
  return tlSnapAt(sp,n)<0?' · not recorded yet':'';
}
/* the grid is drawn for its width: drawn again when the window changes (an iPad turning) */
let TL_RS=0;
function tlResize(){clearTimeout(TL_RS);TL_RS=setTimeout(()=>{if(view==='brain')tlMount();},120);}
/* after the card is on the page: draw the frame */
function tlMount(){const cv=document.getElementById('tlGrid'),sp=tlSpan();if(!cv||!sp)return;tlDraw(cv,sp,TL.day==null?sp.z:TL.day);}
function tlGo(n){
  const sp=tlSpan(); if(!sp)return; n=Math.max(sp.a,Math.min(sp.z,n)); TL.day=n===sp.z?null:n;
  const cv=document.getElementById('tlGrid'); if(cv)tlDraw(cv,sp,n);
  const d=document.getElementById('tlDate'); if(d)d.textContent=tlDayLabel(n);
  const t=document.getElementById('tlNote'); if(t)t.textContent=tlNoteFor(n,sp);
  const s=document.getElementById('tlScrub'); if(s&&+s.value!==n)s.value=n;
  const c=document.getElementById('tlCur'); if(c){const x=((n-sp.a)/Math.max(1,sp.z-sp.a)*640).toFixed(1);c.setAttribute('x1',x);c.setAttribute('x2',x);}
}
function tlToggle(){
  const sp=tlSpan(); if(!sp)return;
  TL.play=!TL.play; const b=document.getElementById('tlPlay'); if(b)b.textContent=TL.play?'❚❚':'▶';
  if(!TL.play){cancelAnimationFrame(TL.raf);return;}
  let n=TL.day==null||TL.day>=sp.z?sp.a:TL.day, last=0;
  const step=ts=>{
    if(!TL.play||!document.getElementById('tlGrid')){TL.play=0;return;}
    if(ts-last>=70){last=ts;tlGo(n);n++;if(n>sp.z){TL.play=0;const b2=document.getElementById('tlPlay');if(b2)b2.textContent='▶';return;}}
    TL.raf=requestAnimationFrame(step);
  };
  TL.raf=requestAnimationFrame(step);
}
/* the frame as a picture: the date, the counts and the grid */
function tlSave(){
  const sp=tlSpan(); if(!sp)return;
  const n=TL.day==null?sp.z:TL.day, W=720, head=96, cv=document.createElement('canvas'), dpr=2;
  const cols=tlCols(tlWords().length,W), rows=Math.ceil(tlWords().length/cols), H=head+Math.ceil(rows*W/cols)+24;
  cv.width=W*dpr; cv.height=H*dpr; const g=cv.getContext('2d'); g.scale(dpr,dpr);
  g.fillStyle=cssVar('--panel')||'#fff'; g.fillRect(0,0,W,H);
  g.fillStyle=cssVar('--ink')||'#000'; g.font='600 26px '+(cssVar('--ui')||'sans-serif'); g.fillText('字卡 · '+tlDayLabel(n),24,44);
  const i=tlSnapAt(sp,n), s=i>=0?sp.H.s[i]:'', met=s?tlWords().filter(wi=>+(s[wi]||0)>=1).length:0, C=(sp.H.c||{})[tmStr(n)];
  g.font='16px '+(cssVar('--ui')||'sans-serif'); g.fillStyle=cssVar('--mut')||'#666';
  g.fillText(met+' words met'+(C?' · '+C[1]+' can read · '+C[2]+' can write':''),24,74);
  tlDraw(cv,sp,n,{ctx:g,w:W-48,x:24,y:head});
  cv.toBlob(b=>{
    if(!b)return; const name='zika-'+tmStr(n)+'.png', f=new File([b],name,{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(()=>{});return;}
    const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);
  },'image/png');
}

/* ============ v75: THE MASTERED SHELF, BY LESSON ============ */
/* ★ words (every card mastered), lesson by lesson, each with the day a write last proved it (a write in the day's set or
   the older books, or ★ in the crash course); a word marked ★ by hand and never written since says "claimed". */
function brProven(id){
  const c=S.cards[id+':prod']; if(!c)return null;
  const t=tmSt(c); if(t&&t.l)return t.l;
  /* ★ in the crash course is a write from memory too: the card was marked on the day it was written */
  if(S.mtest&&S.mtest.res&&S.mtest.res[id]==='m'&&c.last)return tmDay(c.last);
  if(!c.known&&c.last&&(c.reps||0)>0)return tmDay(c.last);
  if(c.known&&(c.reps||0)>1&&c.last)return tmDay(c.last);
  return null;
}
function brShelf(words){
  const shelf=words.filter(w=>w.mastAt||w.stage===4);
  if(!shelf.length)return `<div class="card"><div class="lab">Mastered shelf</div><div class="small muted">Nothing mastered yet: a word joins the shelf once every card holds ${MASTER_S}+ days.</div></div>`;
  const by={}; shelf.forEach(w=>{(by[w.l]=by[w.l]||[]).push(w);});
  const ls=Object.keys(by).map(Number).sort((a,b)=>b-a);
  let claimed=0;
  const rows=ls.map(l=>{
    const chips=by[l].map(w=>{const d=brProven(w.id);if(!d)claimed++;return `<span class="shchip${d?'':' claimed'}" onclick="dcOpenWord('${w.id}')"><b class="zh">${esc(w.t)}</b><i>${d?tlShort(d):'claimed'}</i></span>`;}).join('');
    return `<details class="shrow"${l===ls[0]?' open':''}><summary><span>${lnLabel(l)}</span><span class="muted">${by[l].length}</span></summary><div class="shchips">${chips}</div></details>`;
  }).join('');
  return `<div class="card"><div class="lab">Mastered shelf · ${shelf.length}</div><div class="small muted">The date is the last time a write proved it${claimed?`; ${claimed===1?'one word marked ★ by hand and not written since says':claimed+' marked ★ by hand and not written since say'} “claimed”`:''}.</div>${rows}</div>`;
}
function tlShort(day){const p=day.split('-');return (+p[2])+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+p[1]-1];}

/* ---- Brain: word-type categories ---- */
const WCATS=[
  ['noun','Nouns','名詞',p=>p==='N'],
  ['verb','Action verbs','動作動詞',p=>/^(V|Vi|V-sep|Vpt)$/.test(p)],
  ['state','State verbs · adjectives','狀態動詞',p=>/^Vs/.test(p)||p==='Vst'],
  ['proc','Process verbs','變化動詞',p=>/^Vp/.test(p)],
  ['aux','Auxiliary verbs','助動詞',p=>p==='Vaux'],
  ['adv','Adverbs','副詞',p=>p==='Adv'],
  ['m','Measure words','量詞',p=>p==='M'],
  ['ptc','Particles','助詞',p=>p==='Ptc'],
  ['prep','Prepositions','介詞',p=>p==='Prep'],
  ['conj','Conjunctions','連詞',p=>p==='Conj'],
  ['det','Determiners','限定詞',p=>p==='Det'],
  ['ph','Phrases','短語',p=>p==='Ph'],
  ['name','Names & places','專有名詞',p=>true]];
function wordCat(w){ if(isName(w)||!w.pos)return 'name'; for(const c of WCATS){if(c[3](w.pos))return c[0];} return 'name'; }
let brainCat=null;
function catPanel(){
  const [lo,hi]=brainScope==='all'?[1,MAX_LN]:bookRange(brainScope);
  const ws=WORDS.filter(w=>(!isName(w)||S.settings.includeNames)&&w.l>=lo&&w.l<=hi);
  const bins={}; ws.forEach(w=>{const k=wordCat(w);(bins[k]=bins[k]||[]).push(w);});
  const tiles=WCATS.filter(c=>bins[c[0]]).map(c=>{
    const list=bins[c[0]]; let known=0,learn=0;
    list.forEach(w=>{const st=wordStage(w.id); if(st>=3)known++; else if(st>=1)learn++;});
    const m={n:list.length,frac:known/list.length,lfrac:(known+learn)/list.length};
    const on=brainCat===c[0];
    return `<div class="ctile ${on?'on':''} ${known?'':'none'}" onclick="brainCat=brainCat==='${c[0]}'?null:'${c[0]}';renderBrain()">
      ${ring2(m,46,5)}<div class="ct-b"><b>${esc(c[1])}</b><span class="zh">${c[2]}</span><span class="ct-n">${known}<i>/${list.length}</i></span></div></div>`;
  }).join('');
  return `<div class="card"><div class="row spread" style="margin-bottom:8px"><div class="lab" style="margin:0">By word type${brainCat?' · <span class="link" onclick="brainCat=null;renderBrain()">show all</span>':''}</div><div class="small muted">tap a type to focus the walls on it</div></div>
    <div class="cgrid">${tiles}</div></div>`;
}

/* ---- 7. Phonetic series (Brain) ---- */
function phoneticPanel(){
  const csm=charStageMap(); const met=new Set(Object.keys(csm));
  const series={}; BCHARS.forEach(ch=>{const c=COMPONENTS[ch];if(c&&c.ph)(series[c.ph]=series[c.ph]||[]).push(ch);});
  const rows=Object.entries(series).map(([ph,chs])=>({ph,chs,met:chs.filter(c=>met.has(c)).length})).filter(r=>r.chs.length>=2&&r.met>=1).sort((a,b)=>b.met-a.met||b.chs.length-a.chs.length).slice(0,24);
  if(!rows.length)return '';
  return `<div class="card"><div class="lab">Sound families · 聲旁</div><div class="small muted" style="margin-bottom:8px">Characters that share a phonetic component usually share a sound. Know one, and the rest come cheap; the grey ones you have not met yet. Tap a sound part for its family and a drill on its readings.</div>
    <div class="phgrid">${rows.map(r=>`<div class="ph"><button class="ph-k zh" onclick="phOpen('${esc(r.ph)}')" title="the ${esc(r.ph)} family: its readings, and a drill">${esc(r.ph)}</button>${r.chs.map(ch=>`<span class="tile s${csm[ch]||0} zh ph-t" title="${esc(ch)}${COMPONENTS[ch]&&COMPONENTS[ch].p?' '+esc(COMPONENTS[ch].p):''}" onclick="dcOpen('${esc(ch)}')">${esc(ch)}</span>`).join('')}</div>`).join('')}</div></div>`;
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
