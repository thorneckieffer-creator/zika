/* Characters: components and etymology, the anatomy line on a card's answer side, links to look a word up
   elsewhere, and stroke order drawn with Hanzi Writer from assets/strokes.json. A tap on a character or one of
   its parts opens its dictionary entry (js/dict.js). */

/* ============ CHARACTER STORIES (components & etymology) ============ */
const BCHARS=(()=>{const s=new Set();WORDS.forEach(w=>{for(const ch of w.t)if(/\p{Script=Han}/u.test(ch))s.add(ch);});return [...s];})();
const CIDX=(()=>{const m={};BCHARS.forEach(ch=>{new Set((COMPONENTS[ch]||{}).d||[]).forEach(c=>{(m[c]=m[c]||[]).push(ch);});});return m;})();
const ETYPE={pictophonetic:'form + sound 形聲',ideographic:'meaning + meaning 會意',pictographic:'a picture 象形'};
function compChip(c){
  const i=COMPONENTS[c]||{};
  return '<span class="cchip zh" onclick="dcOpen(\''+c+'\')">'+esc(c)+'<i>'+(i.p?esc(i.p)+(i.g?' · ':''):'')+esc(i.g||'')+'</i></span>';
}
function charExpl(ch){ // one-line "why it looks this way"
  const e=COMPONENTS[ch]; if(!e)return'';
  if(e.t==='pictophonetic'&&(e.s||e.ph)){
    const sg=(COMPONENTS[e.s]||{}).g||e.h||'';
    const pp=(COMPONENTS[e.ph]||{}).p||'';
    return (e.s?e.s+(sg?' ('+sg+')':'')+' carries the meaning':'')+(e.ph?(e.s?' · ':'')+e.ph+(pp?' '+pp:'')+' lends the sound':'');
  }
  return e.h||'';
}
function charStoryHtml(ch){ // how a character is built, for its dictionary entry: its parts, why, its sound family, where else each part turns up
  const e=COMPONENTS[ch]; if(!e)return'';
  const kids=(e.d||[]).filter(c=>COMPONENTS[c]), to=c=>'<span class="link zh" onclick="dcOpen(\''+c+'\')">'+esc(c)+'</span>';
  let html='';
  if(kids.length)html+='<div class="row" style="gap:2px">'+kids.map(c=>compChip(c)).join('<span class="muted" style="margin:0 4px">＋</span>')+'<span class="muted" style="margin:0 4px">→</span><span class="cchip zh on" style="cursor:default">'+esc(ch)+'</span></div>';
  const ex=charExpl(ch);
  if(ex)html+='<div class="small" style="margin-top:8px;color:var(--mut)">'+esc(ex)+'</div>';
  if(e.ph){
    const fam=BCHARS.filter(c2=>c2!==ch&&(COMPONENTS[c2]||{}).ph===e.ph).slice(0,8);
    if(fam.length)html+='<div class="small" style="margin-top:8px"><span class="muted">same sound-family ('+esc(e.ph)+'):</span> '+fam.map(to).join(' ')+'</div>';
  }
  html+=(e.d||[]).map(c=>{
    const sibs=(CIDX[c]||[]).filter(x=>x!==ch).slice(0,8);
    return sibs.length?'<div class="small" style="margin-top:4px"><span class="muted">you\'ve met '+esc(c)+' in:</span> '+sibs.map(to).join(' ')+'</div>':'';
  }).join('');
  return html;
}
function compLines(word){return anatomyHtml(word);}

/* ============ STROKE ORDER (Hanzi Writer) ============ */
let HWPromise=null;
function ensureHW(){
  if(window.HanziWriter)return Promise.resolve(true);
  if(HWPromise)return HWPromise;
  HWPromise=new Promise(res=>{
    const tryLoad=srcs=>{
      if(!srcs.length)return res(false);
      const s=document.createElement('script'); s.src=srcs[0];
      s.onload=()=>res(!!window.HanziWriter); s.onerror=()=>tryLoad(srcs.slice(1));
      document.head.appendChild(s);
    };
    tryLoad(['assets/hanzi-writer.min.js','https://cdn.jsdelivr.net/npm/hanzi-writer@3.5/dist/hanzi-writer.min.js','https://cdnjs.cloudflare.com/ajax/libs/hanzi-writer/3.5.0/hanzi-writer.min.js']);
  });
  return HWPromise;
}
/* The strokes are Taiwan's: the Ministry of Education's own data, kept unchanged as its licence asks. Which of them are
   the radical is a file of our own (tools/radicals.py), put beside them here, in memory only, for the colour. */
const STROKES_URL='assets/strokes.json?v=5', RADICALS_URL='assets/radicals.json?v=3';   /* bump ?v= whenever a file changes, here and in sw.js */
let STROKES=null,STROKESP=null;
function loadStrokes(){
  if(STROKES)return Promise.resolve(STROKES);
  if(STROKESP)return STROKESP;
  const file=u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.json()});
  STROKESP=Promise.all([file(STROKES_URL),file(RADICALS_URL).catch(()=>({}))])
    .then(([d,rad])=>{for(const c in rad)if(d[c])d[c]=Object.assign({radStrokes:rad[c]},d[c]);STROKES=d;return d;}).catch(()=>{STROKES={};return STROKES;});
  return STROKESP;
}
function strokeDataLoader(char,onComplete,onErr){
  loadStrokes().then(d=>{
    if(d[char]){onComplete(d[char]);return;}
    fetch('https://cdn.jsdelivr.net/npm/taiwan-strokes@1.0.0/data/'+encodeURIComponent(char)+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(onComplete).catch(()=>onErr&&onErr());
  });
}
const STROKE_W={};   /* host id → the writers drawn in it, so that one set of boxes (a card) is not replayed by another (the dictionary sheet over it) */
/* the boxes, empty: they take their room at once, so that nothing under them moves when the strokes arrive */
function strokeRoom(text){return [...text].filter(ch=>/\p{Script=Han}/u.test(ch)).map(()=>'<div class="strokebox"></div>').join('');}
function renderStrokes(hostId,text,opts){   /* opts.still: draw the finished characters and wait for Replay. opts.done: called once they have played */
  opts=opts||{};
  const host=document.getElementById(hostId); if(!host)return;
  const chars=[...text].filter(ch=>/\p{Script=Han}/u.test(ch));
  if(!chars.length)return;
  const none=()=>{   /* no library or no stroke data: the boxes and their Replay button go, and the note for that host shows if it has one */
    host.style.display='none';
    const t=host.parentElement&&host.parentElement.querySelector('.stroketools'); if(t)t.style.display='none';
    const fb=document.getElementById(hostId+'-fb'); if(fb)fb.style.display='';
  };
  ensureHW().then(ok=>{
    if(!host.isConnected)return;
    if(!ok){none();return;}
    host.innerHTML=chars.map((c,i)=>'<div class="strokebox" id="'+hostId+'-c'+i+'"></div>').join('');
    const ws=STROKE_W[hostId]=[];
    const size=opts.size||102;
    chars.forEach((ch,i)=>{
      try{
        const wtr=HanziWriter.create(hostId+'-c'+i,ch,{
          width:size,height:size,padding:6,
          strokeColor:cssVar('--ink')||'#1d1c1a',outlineColor:cssVar('--line2')||'#e3dfd8',radicalColor:cssVar('--acc')||'#0e7266',
          strokeAnimationSpeed:1.05,delayBetweenStrokes:110,delayBetweenLoops:2500,
          showCharacter:!!opts.still,showOutline:true,
          charDataLoader:(c,onC)=>strokeDataLoader(c,onC,()=>{const b=document.getElementById(hostId+'-c'+i);if(b)b.style.display='none';})
        });
        ws.push(wtr);
      }catch(e){}
    });
    if(!opts.still)playStrokes(hostId,opts.done);
    setTimeout(()=>{if(host.isConnected&&!host.querySelector('svg path'))none();},3500);   /* no stroke data ever arrived */
  });
}
function playStrokes(hostId,done){
  const ws=(STROKE_W[hostId]||[]).slice(); if(!ws.length)return;
  const next=i=>{ if(i>=ws.length){if(done)done();return;} try{ws[i].animateCharacter({onComplete:()=>setTimeout(()=>next(i+1),260)});}catch(e){next(i+1);} };
  ws.forEach(w=>{try{w.hideCharacter({duration:0})}catch(e){}});
  next(0);
}
/* A character's simplified form is read off the words it is in. A few words are only spelt with another character in China
   (想像 → 想象, where 像 itself stays 像): they say nothing about the character. tools/check.mjs finds a new one. */
const SIMP_SPELT=['計畫','想像','倒楣'];
const SIMP_CHAR={}; WORDS.forEach(w=>{if(w.s&&w.s.length===w.t.length&&!SIMP_SPELT.includes(w.t)){for(let i=0;i<w.t.length;i++){if(w.t[i]!==w.s[i])SIMP_CHAR[w.t[i]]=w.s[i];}}});
/* every character of the words studied: {ch, words, lesson: the first, k: the record of the word that holds it best (js/know.js), due} */
function charModel(way){
  const map=new Map(), rec=knChars(way);
  studyWords().forEach(w=>{
    const due=knDue(w.id,way);
    for(const ch of w.t){
      if(!/\p{Script=Han}/u.test(ch))continue;
      if(!map.has(ch))map.set(ch,{ch,words:[],k:rec[ch]||null,due:false,lesson:99});
      const e=map.get(ch);
      e.words.push(w.id); e.lesson=Math.min(e.lesson,w.l); if(due)e.due=true;
    }
  });
  return [...map.values()];
}
function lookupLinks(text){
  const t=String(text).split('（')[0].trim(); if(!t)return '';
  const enc=encodeURIComponent(t), mobile=(typeof isIOS==='function'&&isIOS())||isAndroidUA();
  const a=(href,label,title)=>`<a class="lk" href="${href}" target="_blank" rel="noopener" title="${title||''}" onclick="event.stopPropagation()">${label}</a>`;
  return `<div class="lookup"><span class="lk-cap">look up</span>
    ${a('https://www.moedict.tw/'+enc,'萌典','教育部國語辭典 — Taiwan, traditional, stroke order')}
    ${a('https://www.mdbg.net/chinese/dictionary?page=worddict&wdrst=1&wdqb='+enc,'MDBG','CC-CEDICT with character decomposition')}
    ${mobile?a('plecoapi://x-callback-url/s?q='+enc,'Pleco','opens the Pleco app'):''}
    <a class="lk" href="https://skritter.com/" target="_blank" rel="noopener" title="copies the word, then opens Skritter — paste it into Add Words" onclick="event.stopPropagation();try{navigator.clipboard&&navigator.clipboard.writeText('${t.replace(/'/g,'')}');toast('${t.replace(/'/g,'')} copied — paste it into Skritter');}catch(e){}">Skritter</a>
  </div>`;
}
function lookupRow(text){
  const h=lookupLinks(text); const t=String(text).split('（')[0]; const ch=[...t].find(c=>/\p{Script=Han}/u.test(c)); if(!ch)return h;
  return h.replace('</div>',`<a class="lk" href="https://hanziyuan.net/#${encodeURIComponent(ch)}" target="_blank" rel="noopener" title="Chinese Etymology — oracle bone to modern form" onclick="event.stopPropagation()">字源</a></div>`);
}
/* ---- C. anatomy: meaning part + sound part, with the sound part's own reading ---- */
function anatomyHtml(word){
  if(S.settings.showComp===false)return '';
  const chars=[...String(word).split('（')[0]].filter((c,i,a)=>/\p{Script=Han}/u.test(c)&&a.indexOf(c)===i);     /* a character said twice (慢慢來) is taken apart once */
  const rows=chars.map(ch=>{
    const e=COMPONENTS[ch]||{};
    const part=c=>{const i=COMPONENTS[c]||{};const role=c===e.s?'meaning':c===e.ph?'sound':'';return `<span class="apart ${role}" onclick="event.stopPropagation();dcOpen('${c}')" title="${c} in the dictionary"><b class="zh">${esc(c)}</b><i>${esc(i.p||'')}${i.g?(i.p?' · ':'')+esc(i.g.split(',')[0]):''}</i>${role?`<u>${role}</u>`:''}</span>`;};
        return `<div class="arow"><span class="ahead zh" onclick="event.stopPropagation();dcOpen('${ch}')" title="${ch} in the dictionary">${esc(ch)}<i>${esc(e.p||'')}</i></span>${(e.d||[]).length?(e.d.map(part).join('<span class="aplus">＋</span>')):'<span class="small muted">single-part character</span>'}
      ${e.t&&ETYPE[e.t]?`<span class="atype">${esc(ETYPE[e.t])}</span>`:''}<button class="infobtn" onclick="event.stopPropagation();dcOpen('${ch}')" title="${ch} in the dictionary: strokes, parts, words, examples">ⓘ</button>
      ${phLine(ch)}</div>`;
  });
  return rows.length?`<div class="anatomy">${rows.join('')}</div>`:'';
}

/* ============ v75: SOUND FAMILIES WHERE THEY HELP ============ */
/* A family is the course's characters that share a sound part (COMPONENTS[ch].ph). The answer side of a card shows a
   character's sound part and its siblings, the ones already met lit; a tap opens the family as a sheet, and from there
   a short drill: a character of the family, which reading? Nothing is stored. */
const phMet=()=>knChars(knWay());   /* the characters of the words started, each with the record that holds it best (js/know.js) */
function phFam(ph){return BCHARS.filter(c=>(COMPONENTS[c]||{}).ph===ph);}
/* the line under a character on an answer side: the sound part, then the siblings, met ones first and lit */
function phLine(ch){
  const e=COMPONENTS[ch]||{}; if(!e.ph)return '';
  const met=phMet(), sib=phFam(e.ph).filter(c=>c!==ch).sort((a,b)=>(met[b]!==undefined)-(met[a]!==undefined));
  if(!sib.length)return '';
  const pp=(COMPONENTS[e.ph]||{}).p||'';
  return `<span class="afam" onclick="event.stopPropagation();phOpen('${e.ph}')" title="the ${e.ph} family"><span class="muted">sound part</span> <b class="zh">${esc(e.ph)}</b>${pp?`<i>${tonePinyin(esc(pp))}</i>`:''} <span class="muted">→</span> ${sib.slice(0,8).map(c=>`<b class="zh${met[c]!==undefined?' lit':''}">${esc(c)}</b>`).join(' ')}${sib.length>8?' <span class="muted">+'+(sib.length-8)+'</span>':''}</span>`;
}
function phOpen(ph){
  const fam=phFam(ph), met=phMet(), m=shHost(), pp=(COMPONENTS[ph]||{}).p||'';
  const known=fam.filter(c=>met[c]!==undefined);
  m.innerHTML=`<div class="modal-card lvsheet"><div class="sheet-h"><b><span class="zh">${esc(ph)}</span> family${pp?' · '+tonePinyin(esc(pp)):''}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="small muted" style="margin-bottom:8px">${fam.length} characters of the course share this sound part; ${known.length} met so far.</div>
    <div class="phlist" data-peek>${fam.map(c=>{const i=COMPONENTS[c]||{};return `<div class="lvrow" onclick="dcOpen('${c}')"><span class="zh tile ${knCls(met[c],tmToday())}">${esc(c)}</span><span class="py">${tonePinyin(esc(i.p||''))}</span><span class="mn">${esc((i.g||'').split(',')[0])}</span></div>`;}).join('')}</div>
    ${phReadings(fam).length>=2?`<button class="btn ghost" style="margin-top:12px;width:100%" onclick="phDrill('${ph}')">Which reading? · ${Math.min(10,fam.length)}</button>`:''}</div>`;
  m.style.display='flex';
}
/* the family's different readings (toneless syllable + tone, as written) */
function phReadings(fam){return [...new Set(fam.map(c=>(COMPONENTS[c]||{}).p).filter(Boolean))];}
let PHQ=null;
function phDrill(ph){
  const fam=phFam(ph).filter(c=>(COMPONENTS[c]||{}).p), met=phMet(), rs=phReadings(fam);
  const pool=fam.slice().sort((a,b)=>(met[b]!==undefined)-(met[a]!==undefined)||Math.random()-.5).slice(0,10);
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
  PHQ={ph,qs:pool.map(c=>{const right=COMPONENTS[c].p, others=rs.filter(r=>r!==right);for(let i=others.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[others[i],others[j]]=[others[j],others[i]];}
    const opts=[right,...others.slice(0,3)];for(let i=opts.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[opts[i],opts[j]]=[opts[j],opts[i]];}return {c,right,opts};}),i:0,pick:-1,ok:0};
  phDrillRender();
}
function phDrillRender(){
  const m=shHost(), Q=PHQ, head=`<div class="sheet-h"><b><span class="zh">${esc(Q.ph)}</span> family · which reading?</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>`;
  const line=`<div class="qline"><i style="width:${(100*Q.i/Q.qs.length).toFixed(1)}%"></i></div>`;
  if(Q.i>=Q.qs.length){
    shCard(m,`${head}${line}<div class="lvq-score">${Q.ok} / ${Q.qs.length}</div>
      <button class="btn big" onclick="phDrill('${Q.ph}')">Again</button><button class="btn ghost" style="margin-top:8px;width:100%" onclick="phOpen('${Q.ph}')">Back to the family</button>`);
    m.style.display='flex'; return;
  }
  const q=Q.qs[Q.i], done=Q.pick>=0;
  shCard(m,`${head}${line}<div class="small muted">${Q.i+1} of ${Q.qs.length}</div>
    <div class="phq zh">${esc(q.c)}</div>
    <div class="lvq">${q.opts.map((o,i)=>`<button class="${done?(o===q.right?'right':Q.pick===i?'wrong':''):''}"${done?' disabled':''} onclick="phPick(${i})">${tonePinyin(esc(o))}</button>`).join('')}</div>
    ${done?`<div class="why ${q.opts[Q.pick]===q.right?'ok':'bad'}"><b>${q.opts[Q.pick]===q.right?'✓':'✗'}</b> ${dcZh(q.c)} ${tonePinyin(esc(q.right))} · ${esc(((COMPONENTS[q.c]||{}).g||'').split(',')[0])}</div>
      <button class="btn big" style="margin-top:12px" onclick="PHQ.i++;PHQ.pick=-1;phDrillRender()">${Q.i+1<Q.qs.length?'Next':'See how it went'}</button>`
      :`<div class="why hold" aria-hidden="true"><b>✓</b> ${dcZh(q.c)} ${tonePinyin(esc(q.right))} · ${esc(((COMPONENTS[q.c]||{}).g||'').split(',')[0])}</div><button class="btn big hold" style="margin-top:12px" tabindex="-1" aria-hidden="true">Next</button>`}`);
  m.style.display='flex';
}
function phPick(i){if(!PHQ||PHQ.pick>=0)return;const q=PHQ.qs[PHQ.i];PHQ.pick=i;if(q.opts[i]===q.right)PHQ.ok++;phDrillRender();}

if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
