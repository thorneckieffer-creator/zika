/* The dictionary. One entry sheet for any character or word (dcOpen), put together from what the app holds:
   the course's words, characters and components, stroke order, the course's own phrases and sentences, My words,
   and assets/dict.txt (CC-CEDICT) for everything the course does not teach. A tap on a character anywhere
   opens its entry (dcZh makes the characters of a text tappable); the Library's search also looks in the
   dictionary (dcFind); My words fills pinyin and meanings from it (dcLook). */

/* ---- the word list (v62): CC-CEDICT, CC BY-SA 4.0, cut down by tools/build_dict.py to one line per word:
   字<TAB>pinyin<TAB>gloss[<TAB>pinyin<TAB>gloss …] — the first pair is the everyday reading (Taiwan's where it differs), the rest are other readings.
   The most common word is first (the Academy's frequency list, v126), and every list of the dictionary's words keeps that order. Its first line has
   the head #: each simplified character with what it stands for, for a search typed in simplified (dcTrad).
   7 MB, about 3 MB over the air: fetched the first time it is needed, then kept by the service worker with the other assets. ---- */
const DC={url:'assets/dict.txt?v=2',map:null,simp:null,wait:null,failed:false,warm:false,
  ix:null,ixWait:null};   /* ix: the same words by pinyin and by meaning, for the search (dcIndex) */
function dcLoad(){
  if(DC.map)return Promise.resolve(DC.map);
  if(!DC.wait)DC.wait=fetch(DC.url).then(r=>{if(!r.ok)throw new Error('dict '+r.status);return r.text();}).then(txt=>{
    const m=new Map(); let i=0;
    while(i<txt.length){const e=txt.indexOf('\n',i), end=e<0?txt.length:e, tab=txt.indexOf('\t',i); if(tab>i&&tab<end)m.set(txt.slice(i,tab),txt.slice(tab+1,end)); i=end+1;}
    const s=m.get('#')||''; m.delete('#'); DC.simp=new Map(s.slice(1).split(' ').map(x=>{const c=[...x];return [c[0],c.slice(1)];}));
    DC.map=m; DC.failed=false; return m;
  }).catch(()=>{DC.wait=null;DC.failed=true;return null;});   /* offline before the first fetch: the next call tries again */
  return DC.wait;
}
/* What he typed, as the dictionary may write it: a simplified character is every traditional one it stands for (发 is 發 and 髮), and itself
   where it is one too (里). As typed comes first where that is traditional. Nothing to change, or no dictionary yet: what he typed. */
function dcTrad(q){
  let out=['']; for(const c of String(q||'')){const o=DC.simp&&DC.simp.get(c)||[c]; out=out.flatMap(a=>o.map(x=>a+x)).slice(0,60);}
  return out.includes(q)?[q,...out.filter(x=>x!==q)]:out;
}
function dcEntry(t){
  const v=DC.map&&DC.map.get(t); if(!v)return null;
  const f=v.split('\t'), out=[]; for(let i=0;i+1<f.length;i+=2)out.push({p:f[i],m:f[i+1]});
  return out.length?out:null;
}
/* what the dictionary knows about a word or phrase: the word itself, or failing that its parts by longest match (pinyin only) */
function dcLook(t){
  t=String(t||'').trim(); if(!t||!DC.map)return null;
  const han=[...t].filter(ch=>/\p{Script=Han}/u.test(ch)), whole=dcEntry(t)||dcEntry(han.join(''));
  if(whole)return {p:whole[0].p,m:whole[0].m,alts:whole.slice(1),parts:null};
  const parts=[]; let i=0;
  while(i<han.length){
    let hit=null;
    for(let n=Math.min(6,han.length-i);n>=1&&!hit;n--){     /* a part the course teaches is read the course's way: 吧 ba, 得 de */
      const w=han.slice(i,i+n).join(''), cw=myCourseWord(w), e=cw?[{p:cw.p,m:cw.m}]:dcEntry(w); if(e)hit={t:w,n,p:e[0].p,m:e[0].m};}
    if(!hit)return null;
    parts.push(hit); i+=hit.n;
  }
  /* 一 and 不 between parts are written with the tone they are spoken with, as the course and the dictionary write them inside a word: 不 + 見 bú jiàn */
  parts.forEach((x,k)=>{
    const nx=parts[k+1], tn=nx?toneSeq(nx.p)[0]:0; if(!tn)return;
    if(x.t==='不'&&x.p==='bù'&&tn===4)x.p='bú';
    else if(x.t==='一'&&x.p==='yī'&&!(k&&/[第十初]$/.test(parts[k-1].t)))x.p=tn===4?'yí':tn<=3?'yì':x.p;
  });
  return parts.length?{p:parts.map(x=>x.p).join(' '),m:'',alts:[],parts}:null;
}
/* Have the dictionary on the device before it is wanted offline: once, a while after start-up, and only where a
   service worker will keep it (it stores every asset the page fetches). Nothing is parsed here. */
function dcWarm(){
  try{
    if(!('caches' in window)||!navigator.serviceWorker||!navigator.serviceWorker.controller||navigator.onLine===false||DC.map||DC.wait)return;
    caches.match(DC.url).then(hit=>{if(!hit)fetch(DC.url).catch(()=>{});}).catch(()=>{});
  }catch(e){}
}

/* ---- what the course itself holds, indexed once: its words by headword and by character, and every phrase and
   sentence it has (the usage phrases of each word, the examples of each grammar point) ---- */
let DCI=null;
const dcHan=s=>[...String(s||'')].filter(ch=>/\p{Script=Han}/u.test(ch));
const dcHead=t=>usHeads({t:String(t||'')})[0];   /* 公共汽車（公車） → 公共汽車 · 女 + noun → 女 */
function dcIdx(){
  if(DCI)return DCI;
  const byT=new Map(), byCh=new Map(), sents=[], seen=new Set(), put=(m,k,v)=>{const a=m.get(k); if(a)a.push(v); else m.set(k,[v]);};
  WORDS.forEach(w=>{const h=dcHead(w.t); if(!h)return; put(byT,h,w); new Set(dcHan(h)).forEach(ch=>put(byCh,ch,w));});
  const add=(zh,py,en,l,full)=>{if(!zh||seen.has(zh))return; seen.add(zh); sents.push({zh,py:py||'',en:en||'',l,full});};
  WORDS.forEach(w=>usOf(w.id).forEach(p=>add(p[0],p[1],p[2],w.l,usIsSent(p[0]))));
  Object.keys(GRAMMAR).forEach(ln=>(GRAMMAR[ln]||[]).forEach(g=>(g.s||[]).forEach(s=>add(s.zh,s.py,s.en,+ln,true))));
  return DCI={byT,byCh,sents};
}
/* one reading per character of a word, taken from the word's own pinyin (睡覺 → shuì · jiào, not 覺's other reading); null when they do not line up */
function dcSyl(p,n){
  const out=[];
  for(const run of (String(p||'').split(/[\/,;(（]/)[0].match(/[A-Za-zÀ-ɏḿ'’]+/g)||[])){const s=pySplit(run,0); if(!s)return null; s.forEach(x=>out.push(x.text.replace(/['’]/g,'').toLowerCase()));}
  return out.length===n?out:null;
}
/* the course's phrases and sentences that contain t, best first: whole sentences before phrases, lessons the learner has reached
   before later ones, the earliest (simplest) first; for a character, a different word in each where the course allows */
function dcSents(t,single){
  const I=dcIdx(), cur=S.settings.curLesson||1, rank=s=>(s.full?0:2)+(s.l<=cur?0:1);
  const hit=I.sents.filter(s=>s.zh.includes(t)).sort((a,b)=>rank(a)-rank(b)||a.l-b.l||a.zh.length-b.zh.length);
  if(!single)return hit.slice(0,12);
  const heads=[...new Set((I.byCh.get(t)||[]).map(w=>dcHead(w.t)))].filter(h=>h.length>1).sort((a,b)=>b.length-a.length);
  const groups=new Map(); hit.forEach(s=>{const k=heads.find(h=>s.zh.includes(h))||t; if(!groups.has(k))groups.set(k,[]); groups.get(k).push(s);});
  const out=[]; let more=true;
  while(more&&out.length<12){more=false; for(const g of groups.values()){const s=g.shift(); if(!s)continue; out.push(s); more=true; if(out.length>=12)break;}}
  return out.sort((a,b)=>rank(a)-rank(b));
}
/* everything known about t before the dictionary is asked */
function dcModel(t){
  const I=dcIdx(), han=dcHan(t), single=[...t].length===1&&han.length===1;
  const cws=(I.byT.get(t)||[]).slice().sort((a,b)=>a.l-b.l);
  const comp=single?(COMPONENTS[t]||null):null;
  const d=myDeck(), myId=Object.keys(d.w).find(id=>d.w[id].t===t)||null, my=myId?d.w[myId]:null;
  const dict=dcEntry(t), bare=!cws.length&&!my&&!(comp&&(comp.p||comp.g));
  const look=bare&&!dict?dcLook(t):null;
  const p=cws.length?cws[0].p:my&&my.p?my.p:comp&&comp.p?comp.p:dict?dict[0].p:look?look.p:'';
  return {t,han,single,cws,comp,my,myId,dict,bare,p};
}

/* ---- tappable characters ---- */
/* A text with each of its characters a door to that character's entry. For an answer, never for a question. */
function dcZh(text){
  return [...String(text||'')].map(ch=>/\p{Script=Han}/u.test(ch)?'<span class="dcc" onclick="event.stopPropagation();dcOpen(\''+ch+'\')">'+ch+'</span>':esc(ch)).join('');
}

/* ---- the entry sheet ---- */
const DCV={stack:[],      /* the entries opened one from another; the last is on screen */
  at:[],                  /* how far down each of them was when the next was opened */
  links:[],sents:[],      /* what the rows of the entry on screen open and speak, by position */
  found:[],               /* the Library's dictionary results, by position */
  p:'',was:null};         /* the reading the speaker button says; where the focus was before the sheet opened */
const dcTop=()=>DCV.stack[DCV.stack.length-1]||'';
function dcHost(){let m=document.getElementById('dcSheet');if(!m){m=document.createElement('div');m.id='dcSheet';m.className='modal';
  document.body.appendChild(m);shGuard(m,dcClose);}return m;}
function dcIsOpen(){const m=document.getElementById('dcSheet');return !!m&&m.style.display==='flex';}
function dcOpen(t){
  t=dcHead(t); if(!t)return;
  if(!dcIsOpen()){DCV.stack=[];DCV.at=[];DCV.was=document.activeElement;}
  if(dcTop()!==t){if(DCV.stack.length)DCV.at[DCV.stack.length-1]=dcPlace(); DCV.stack.push(t);}
  if(DCV.stack.length>40){DCV.stack.shift();DCV.at.shift();}
  const m=dcHost(); if(m.nextElementSibling)document.body.appendChild(m);   /* the sheet opened last is in front (shFront) */
  dcRender();
}
function dcOpenWord(wid){const w=byId[wid]; if(w)dcOpen(w.t);}
function dcBack(){
  DCV.stack.pop(); if(!DCV.stack.length){dcClose();return;}
  dcRender(); dcTo(DCV.at[DCV.stack.length-1]);   /* to the example he came from */
}
/* Where he is in the entry on screen: the lists he has opened (the heading of each), and the first row in sight with its distance from
   the top. dcTo puts him back there in the entry painted again. A row, not a number of pixels: what stands above it is drawn a moment
   later (the strokes), so the row is held in its place until he moves the sheet himself. */
const dcRows=c=>[...c.querySelectorAll('.dc-w,.us-row,.sn-row,.dc-sense')].filter(r=>r.getClientRects().length), dcLabOf=d=>{const l=d.parentElement.querySelector('.dc-lab');return l?l.textContent:'';};
function dcPlace(){
  const c=dcHost().querySelector('.modal-card'); if(!c)return null;
  const y=c.getBoundingClientRect().top, r=dcRows(c).find(r=>r.getBoundingClientRect().top>=y);
  return {open:[...c.querySelectorAll('.dc-rest:not([hidden])')].map(dcLabOf),row:r?r.textContent:'',top:r?r.getBoundingClientRect().top-y:0,y:c.scrollTop};
}
function dcTo(at){
  const c=dcHost().querySelector('.modal-card'); if(!c||!at)return;
  c.querySelectorAll('.dc-rest').forEach(d=>{if(at.open.includes(dcLabOf(d)))dcUnfold(d);});
  const put=()=>{const r=at.row&&dcRows(c).find(r=>r.textContent===at.row); if(r)c.scrollTop+=r.getBoundingClientRect().top-c.getBoundingClientRect().top-at.top; else c.scrollTop=at.y;};
  put(); if(!at.y)return;
  const seen=new ResizeObserver(put), off=()=>{seen.disconnect(); ['pointerdown','touchstart','wheel','keydown'].forEach(e=>c.removeEventListener(e,off));};
  [...c.children].forEach(x=>seen.observe(x)); ['pointerdown','touchstart','wheel','keydown'].forEach(e=>c.addEventListener(e,off,{passive:true})); setTimeout(off,3000);
}
function dcClose(){
  const m=document.getElementById('dcSheet'); if(m){m.style.display='none';m.innerHTML='';}
  DCV.stack=[]; if(!LS.playing)ksHush();   /* a dialogue goes on under the sheet */
  const was=DCV.was; DCV.was=null; if(was&&was.isConnected&&was.focus)try{was.focus({preventScroll:true});}catch(e){}
}
function dcHear(){const t=dcTop(); if(t)playAudio(t,DCV.p||undefined);}
function dcSay(i){const s=DCV.sents[i]; if(s)ksSay(s.zh);}
const dcGo=t=>'dcOpen(DCV.links['+(DCV.links.push(t)-1)+'])';
function dcWordRow(x){
  return `<div class="dc-w" onclick="${dcGo(x.t)}"><b class="zh" lang="zh-Hant">${esc(x.t)}</b>${x.p?`<span class="p">${tonePinyin(esc(x.p))}</span>`:''}<span class="m">${esc(x.m||'')}</span>${x.l?`<span class="lnchip">${esc(lnLabel(x.l))}</span>`:''}</div>`;
}
/* a list that shows its first n rows and keeps the rest one tap away, without repainting the sheet */
function dcFold(rows,n){
  if(rows.length<=n)return rows.join('');
  return rows.slice(0,n).join('')+`<div class="dc-rest" hidden>${rows.slice(n).join('')}</div><div class="dc-morelink"><span class="link" onclick="dcUnfold(this.parentElement.previousElementSibling)">${rows.length-n} more</span></div>`;
}
function dcUnfold(d){const l=d.nextElementSibling; d.hidden=false; if(l&&l.classList.contains('dc-morelink'))l.remove();}
function dcSentRow(s,t){
  const k=s.zh.indexOf(t), i=DCV.sents.push(s)-1;
  const zh=k<0?dcZh(s.zh):dcZh(s.zh.slice(0,k))+'<b>'+dcZh(t)+'</b>'+dcZh(s.zh.slice(k+t.length));   /* a character opens its entry, the rest of the row says it */
  return `<div class="us-row dc-ex${s.full?' sent':''}" onclick="dcSay(${i})"><div><div class="us-zh zh" lang="zh-Hant">${zh}</div><div class="us-sub">${S.settings.showPy!==false&&s.py?`<span class="us-py">${tonePinyin(esc(s.py))}</span>`:''}<span>${esc(s.en)}</span></div></div><button class="spk" type="button" aria-label="say it" title="say it">${SPK_SVG}</button></div>`;
}
/* the My words line of an entry: its state there, or the button that adds it. Nothing for what the course teaches (a word, or a
   character of its words): that is studied in the course's own deck. */
function dcMine(M){
  if(M.my)return `<span class="small muted">In My words</span> ${myState(M.myId)}`;
  if(cwReady()&&cwOf(M.t)&&!cwOf(M.t).cid)return '';   /* a class word: its own Learn, in the class part (js/classwords.js) */
  if(M.cws.length||(M.single&&dcIdx().byCh.has(M.t)))return '';
  if(!M.dict&&!DC.map)return '';   /* nothing to save with it yet: the button comes with the dictionary */
  return `<button class="btn sm ghost" onclick="dcAdd()">Add to My words</button>`;
}
/* where he stands with it: how long he has read it and written it for (js/know.js), and when it comes next. A character that
   is no word of its own is read by the words it is in, the one that holds it best. */
function dcStanding(M){
  let ks=null, next='', due=false, first=0, simp='';
  if(M.cws.length){
    const w=M.cws.find(x=>tracked(x.id))||M.cws[0]; simp=w.s||'';
    if(tracked(w.id)||tmHas(w.id)){ks={r:knGet(w.id,'r'),w:knGet(w.id,'w')};next=libWordNext(w.id);due=knDue(w.id,'w')||knDue(w.id,'r');}
    if(tmHas(w.id)&&tmSkips(w)){ks=knGet(w.id,'r')?{r:knGet(w.id,'r')}:null;due=false;}   /* a name while names are off, a word with no character (EMBA): its writing is not asked, and the line says so */
  }
  if(M.single){
    const e=charModel('w').find(c=>c.ch===M.t);
    if(e){first=e.lesson; if(!M.cws.length&&knChars('w')[M.t]!==undefined)ks={r:knChars('r')[M.t],w:e.k};}
    simp=SIMP_CHAR[M.t]||simp;
  }
  if(!ks&&!simp&&!next&&!first)return '';
  const tags=(simp?`<span class="tag simp">简 ${esc(simp)}</span>`:'')+(due?'<span class="tag due">due now</span>':''), kv=(next&&!due?`<span>${esc(next)}</span>`:'')+(first?`<span>first met in <b>${esc(lnLabel(first))}</b></span>`:'');
  return (tags?`<div class="row dc-tags">${tags}</div>`:'')+(ks?`<div class="dc-kn">${!M.cws.length?'<div class="small muted">In the word that holds it best</div>':''}${knLinesOf(ks)}</div>`:'')+(kv?`<div class="kv">${kv}</div>`:'');
}
/* under the label: the rule that follows from it, in a sentence with the word (js/levels.js, pgRuleLine); the guide and
   the sentences arrive on demand, and the line is filled in when they do */
function dcPosLine(M,t){
  const w=M.cws.length?M.cws[0]:{t,mine:1}, p=lvPosOf(w); if(!p)return '';
  if(!pgReady()||(!snReady()&&!w.mine))Promise.all([pgLoad(),w.mine?true:snLoad()]).then(()=>{const el=document.getElementById('dcPos');if(el&&dcTop()===t)el.innerHTML=pgRuleLine(w,p);});
  return pgRuleLine(w,p);
}
function dcRender(){
  const t=dcTop(); if(!t)return;
  if(!usReady())usLoad().then(ok=>{if(!ok||dcTop()!==t)return;const at=dcPlace();dcRender();dcTo(at);});   /* its example phrases, with the page left where he has it */
  const m=dcHost(), M=dcModel(t), I=dcIdx(); DCV.links=[]; DCV.sents=[]; DCV.p=M.p;
  const names=w=>S.settings.includeNames||!isName(w);
  const n=[...t].length, size=n<=1?64:n<=2?50:n<=4?38:n<=7?28:22;
  /* meanings: the course's own first, each with its lesson; then My words; the dictionary's are filled in by dcFill */
  let senses=M.cws.map(w=>`<div class="dc-sense">${w.pos&&M.cws.length>1?`<span class="tag">${lvPosHtml(w.pos)}</span> `:''}${M.cws.some(x=>x.p!==M.p)?`<span class="dc-rp">${tonePinyin(esc(w.p))}</span> `:''}${w.t!==lvPlain(w.t)?`<span class="zh dc-full" lang="zh-Hant">${dcZh(w.t)}</span> `:''}${esc(w.m)}<span class="lnchip">${esc(lnLabel(w.l))}</span>${bookOf(w.l)===3?' '+notionA(notionSec(w.l,'生詞')):''}</div>`).join('');
  if(!M.cws.length&&M.comp&&M.comp.g)senses+=`<div class="dc-sense">${esc(M.comp.g)}</div>`;
  if(M.my&&!M.cws.length&&M.my.m)senses+=`<div class="dc-sense">${esc(M.my.m)}</div>`;
  if(!M.p&&!M.cws.length){const r=cwReady()&&cwOf(t);if(r&&r.p){M.p=r.p;DCV.p=r.p;}}   /* a class word the dictionary does not have */
  const mine=dcMine(M);
  const head=`<div class="dc-head"><div class="dc-big zh" lang="zh-Hant" style="font-size:${size}px">${M.single?esc(t):dcZh(t)}</div>
      <div class="dc-id"><div class="row" style="gap:8px">${M.p?`<span class="pyline dc-py">${tonePinyin(esc(M.p))}</span>`:''}<button class="spk" title="pronounce" onclick="dcHear()">${SPK_SVG}</button>${awBtn(t,M.p)}${M.cws.length?lvChipW(M.cws[0]):lvChipW({t,mine:1})}</div><div id="dcPos">${dcPosLine(M,t)}</div>${dcStanding(M)}</div></div>
    <div class="dc-senses">${senses}<div id="dcDefs">${M.bare&&!M.dict&&!DC.map?'<div class="small muted">Looking it up…</div>':''}</div></div>
    ${M.single?'<div id="dcSlip"></div>':''}${M.han.length?`<div id="dcMy" class="row dc-my">${mine}</div>`:''}`;
  /* a word: its characters, each one tap from its own entry */
  let charsSec='';
  if(!M.single&&M.han.length){
    const syl=dcSyl(M.p,M.han.length), uniq=M.han.filter((c,i,a)=>a.indexOf(c)===i);
    charsSec=`<div class="dc-sec"><div class="dc-lab">Its characters</div>${uniq.map(ch=>{const c=COMPONENTS[ch]||{}, d=(dcEntry(ch)||[{p:'',m:''}])[0];   /* the dictionary, for a character the course does not teach */
      return dcWordRow({t:ch,p:syl?syl[M.han.indexOf(ch)]:(c.p||d.p),m:c.g||d.m});}).join('')}${uniq.length>4?'<div class="small muted" style="padding:4px 8px 0">Tap a character for its stroke order.</div>':''}</div>`;
  }
  const uniqHan=M.han.filter((c,i,a)=>a.indexOf(c)===i), strokeN=uniqHan.length;
  const strokes=strokeN&&strokeN<=4?`<div class="dc-sec"><div class="dc-lab">Stroke order<span id="dcStrokeN"></span></div>
      <div id="dcStrokes" class="strokerow"></div><div id="dcStrokes-fb" class="small muted" style="display:none;text-align:center">No stroke data for ${strokeN>1?'these characters':'this character'}.</div>
      <div class="stroketools"><button class="btn sm ghost" onclick="playStrokes('dcStrokes')">Replay strokes ▶</button></div></div>`:'';
  let built='';
  if(M.single&&M.comp){const story=charStoryHtml(t); if(story)built=`<div class="dc-sec"><div class="dc-lab">How it is built${M.comp.t&&ETYPE[M.comp.t]?' · '+ETYPE[M.comp.t]:''}</div>${story}</div>`;}
  /* the course's words that use it: one row per word, under the lesson that first teaches it */
  const seen=new Set([t]), using=[];
  (M.single?(I.byCh.get(t)||[]):WORDS.filter(w=>dcHead(w.t).includes(t))).filter(names).slice().sort((a,b)=>a.l-b.l).forEach(w=>{const h=dcHead(w.t); if(seen.has(h))return; seen.add(h); using.push({t:h,p:w.p,m:w.m,l:w.l});});
  const usingSec=using.length?`<div class="dc-sec"><div class="dc-lab">${M.single?'Words with '+esc(t)+' in your course':'Course words that contain it'}</div>${dcFold(using.map(dcWordRow),6)}</div>`:'';
  const ss=dcSents(t,M.single);
  const sentSec=ss.length?`<div class="dc-sec"><div class="dc-lab">Examples</div>${dcFold(ss.map(s=>dcSentRow(s,t)),3)}</div>`:'';
  m.innerHTML=`<div class="modal-card dc-card" tabindex="-1" role="dialog" aria-label="Dictionary" data-peek>
    <div class="sheet-h"><div class="row" style="gap:8px;flex-wrap:nowrap">${DCV.stack.length>1?`<button class="xbtn" onclick="dcBack()" aria-label="back" title="back">‹</button>`:''}<b>Dictionary</b></div><button class="xbtn" onclick="dcClose()" aria-label="close">✕</button></div>
    ${head}<div id="dcClass"></div><div id="dcPage"></div>${M.single?strokes+built:charsSec+strokes}${sentSec}${usingSec}<div id="dcMore"></div>
    <div class="dc-sec">${M.han.length?lookupRow(t):''}<div id="dcAsk"></div></div>
    <div class="small muted dc-credit">Outside the course: <a class="link" href="https://cc-cedict.org/wiki/" target="_blank" rel="noopener">CC-CEDICT</a> (CC BY-SA 4.0)</div></div>`;
  m.style.display='flex';
  const card=m.firstElementChild; card.scrollTop=0; try{card.focus({preventScroll:true});}catch(e){}
  if(strokes){
    renderStrokes('dcStrokes',uniqHan.join(''),{still:!S.settings.strokeAnim});
    if(M.single)loadStrokes().then(d=>{const el=document.getElementById('dcStrokeN'), x=d&&d[t]; if(!el||dcTop()!==t||!x||!x.strokes)return;
      el.textContent=' · '+x.strokes.length+' stroke'+(x.strokes.length===1?'':'s')+(x.radStrokes&&x.radStrokes.length?' · radical in green':'');});
  }
  dcAsk(M); dcFill();
  snPageFill(M);   /* a course word's page: 搭配, 句子, 比一比 (js/sentences.js) */
  cwEntryFill(M);   /* said in class: the mark, her meaning, her sentences, Learn (js/classwords.js) */
}
/* two quiet parts of the entry: what he usually gets wrong in this character (js/slips.js), and the question for Claude (js/ask.js) */
function dcAsk(M){
  const a=document.getElementById('dcAsk'), s=document.getElementById('dcSlip'), c=M.cws[0];
  if(a)a.innerHTML=akHtml({t:M.t,p:M.p,m:c?c.m:M.my&&M.my.m||M.comp&&M.comp.g||M.dict&&M.dict[0].m||'',l:c&&c.l});
  if(s&&M.single&&(S.slip||{})[M.t])loadStrokes().then(()=>{if(dcTop()===M.t&&s.isConnected)s.innerHTML=slSay(M.t)?`<div class="dc-slip">${esc(slSay(M.t))}</div>`:'';});
}
/* A curse is found by a search for it and offered by nothing. By what the first meaning says: marked vulgar, an insult or a curse, or itself one */
const DC_RUDE=/\((vulgar|insult|curse)|^(\([^)]*\) )?\(derog|fuck|\b(bastard|bitch|cunt|slut|whore|nigger|asshole|goddamn|blowjob|shit)\b|\bdamn it\b|(^|[;)] )drop dead\b|\bto hell\b|\bwhat the hell\b/i;
/* the dictionary's part of the entry: its readings and meanings, and more words that contain this one. It is filled in when the
   dictionary is in memory; an entry that has nothing else to go on, or no reading, is painted again once it arrives. */
function dcFill(){
  const t=dcTop(), defs=document.getElementById('dcDefs'), more=document.getElementById('dcMore'); if(!t||!defs||!more)return;
  if(!DC.map){
    const M0=dcModel(t), bare=M0.bare;
    dcLoad().then(map=>{
      if(!dcIsOpen()||dcTop()!==t)return;
      /* the head and the character rows need the dictionary too when there is no reading yet (a word of My words saved without one) or a character the course does not teach */
      if(map){if(bare||!M0.p||(!M0.single&&M0.han.some(ch=>!COMPONENTS[ch])))dcRender(); else dcFill();}
      else if(bare)defs.innerHTML='<div class="small muted">The full dictionary needs a connection the first time it is used. After that it works offline.</div>';
    });
    return;
  }
  const M=dcModel(t), flat=s=>libStrip(s).replace(/[^a-z]/g,''), own=M.cws.length||(M.comp&&M.comp.g)||(M.my&&M.my.m);
  const mine=document.getElementById('dcMy'); if(mine)mine.innerHTML=dcMine(M);   /* the button waits for the dictionary: it saves the reading and meaning from it */
  if(M.dict&&!own)dcAsk(M);
  if(M.dict)defs.innerHTML=(own?'<div class="dc-lab" style="margin:8px 0 2px">In the dictionary</div>':'')
    +M.dict.map(x=>`<div class="dc-sense">${M.dict.length>1||flat(x.p)!==flat(M.p)?`<span class="dc-rp">${tonePinyin(esc(x.p))}</span> `:''}${esc(x.m)}</div>`).join('');
  else defs.innerHTML=M.bare?`<div class="small muted">${M.han.length?'Not in the dictionary as one word.':'Not in the dictionary.'}</div>`:'';
  if(!M.han.length){more.innerHTML='';return;}
  const I=dcIdx(), rows=[];   /* the thirty most common */
  for(const k of DC.map.keys()){ if(k===t||k.indexOf(t)<0||I.byT.has(k))continue; const e=dcEntry(k)||[{p:'',m:''}]; if(DC_RUDE.test(e[0].m))continue; rows.push(dcWordRow({t:k,p:e[0].p,m:e[0].m})); if(rows.length>=30)break; }
  more.innerHTML=rows.length?`<div class="dc-sec"><div class="dc-lab">${M.single?'More words with '+esc(t):'Longer words and phrases'} · from the dictionary</div>${dcFold(rows,5)}</div>`:'';
}
/* a word the course does not teach goes into My words with the reading and meaning the entry shows */
function dcAdd(){
  const t=dcTop(); if(!t)return;
  const g=myGuess(t), r=myAdd(t,g.p,g.m); if(!r)return;
  const paint=()=>{if(view==='my'){if(MY.mode!=='study')renderMy();}else if(view==='brain'||view==='lib'||view==='home')shRepaint();   /* the counts on the page behind follow at once */
    if(dcIsOpen()&&dcTop()===t){const box=document.getElementById('dcMy'); if(box)box.innerHTML=dcMine(dcModel(t));}};
  if(r.dup){paint();return;}
  save(); paint();
  toast('Added '+esc(t)+' to My words',{action:'Undo',ms:7000,onAction:()=>{const d=myDeck(); myGone(r.id,1); delete d.w[r.id]; for(const k in d.c)if(k.split(':')[0]===r.id)delete d.c[k]; save(); paint();}});
}

/* ---- the search (the Library's box): the dictionary by pinyin without tones and by meaning. Built once, in slices
   so that typing never waits for it; a search by characters needs only the word list. ---- */
function dcIndex(){
  if(DC.ix)return Promise.resolve(DC.ix);
  if(!DC.ixWait)DC.ixWait=dcLoad().then(map=>{
    if(!map){DC.ixWait=null;return null;}
    return new Promise(res=>{
      const t=[], pn=[], gl=[], it=map.entries();
      const step=()=>{
        for(let n=0;n<15000;n++){
          const r=it.next(); if(r.done){DC.ix={t,pn,m:gl};res(DC.ix);return;}
          const v=r.value[1], a=v.indexOf('\t');
          t.push(r.value[0]); pn.push(libStrip(v.slice(0,a)).replace(/[^a-z0-9]/g,'')); gl.push(v.slice(a+1).replace(/\t/g,'; ').toLowerCase());
        }
        setTimeout(step,0);
      };
      step();
    });
  });
  return DC.ixWait;
}
/* The dictionary's words for a search, without the ones the course teaches (the Library lists those itself): the word itself, then the most
   common. By characters, what holds them as he typed them comes before what holds them read as simplified; by pinyin or meaning only a
   real match counts (libScore), a whole reading or one whole sense before the start of a reading. */
function dcFind(q,max){
  const ix=DC.ix; q=String(q||'').trim(); if(!ix||!q)return [];
  const I=dcIdx(), han=/\p{Script=Han}/u.test(q), qs=han?dcTrad(q):[], qq=libStrip(q), qn=qq.replace(/[^a-z0-9]/g,''), e={t:'',p:'',pn:'',alias:'',m:''}, hits=[];
  for(let k=0;k<ix.t.length;k++){   /* k: how common it is, the lower the more */
    const t=ix.t[k]; let r=0;
    if(han){if(!qs.includes(t)){const i=qs.findIndex(x=>t.includes(x)); if(i<0)continue; r=i?2:1;}}
    else{
      const pn=ix.pn[k], m=ix.m[k]; if(!(qn&&pn.indexOf(qn)===0)&&m.indexOf(qq)<0)continue;
      e.t=t; e.p=e.pn=pn; e.m=m; const s=libScore(e,qq,qn); if(s<66)continue; r=s>=70?1:2;
    }
    if(!I.byT.has(t))hits.push({k,r});
  }
  return hits.sort((a,b)=>a.r-b.r||a.k-b.k).slice(0,max).map(h=>{const t=ix.t[h.k], d=dcEntry(t)||[{p:'',m:''}];return {t,p:d[0].p,m:d[0].m};});
}
/* ---- the quick entry (v77): press and hold a Chinese word, or hover it with Option held ---- */
/* Where: on the tappable characters (dcZh) and inside anything marked data-peek (a list of words, an answer, a
   sentence that is not a question); never inside data-nopeek. What: the longest word around the character under the
   finger that the course, My words or the dictionary knows; its pinyin, meaning, level, part of speech, a speaker
   and "open". Let go and it closes; let go over the speaker or "open" and that is pressed. */
const PK={t:0,on:false,word:'',x:0,y:0,el:null,alt:false,eat:0};
function pkOk(el){return !!el&&!!el.closest&&!!el.closest('.dcc,[data-peek]')&&!el.closest('[data-nopeek],input,textarea,select,#dcPeek');}
/* the text around a point and the place of the character under it: the run of tappable characters, or the text node */
function pkTextAt(el,x,y){
  const c=el.closest('.dcc');
  if(c&&c.parentNode){let a=c,b=c,i=0,s=c.textContent;
    while(a.previousSibling&&a.previousSibling.nodeType===1&&a.previousSibling.classList.contains('dcc')){a=a.previousSibling;s=a.textContent+s;i+=[...a.textContent].length;}
    while(b.nextSibling&&b.nextSibling.nodeType===1&&b.nextSibling.classList.contains('dcc')){b=b.nextSibling;s+=b.textContent;}
    return {s:[...s],i};}
  let node=null,off=0;
  try{if(document.caretRangeFromPoint){const r=document.caretRangeFromPoint(x,y);if(r){node=r.startContainer;off=r.startOffset;}}
    else if(document.caretPositionFromPoint){const r=document.caretPositionFromPoint(x,y);if(r){node=r.offsetNode;off=r.offset;}}}catch(e){}
  if(!node||node.nodeType!==3||!pkOk(node.parentElement))return null;
  const txt=node.textContent, han=ch=>/\p{Script=Han}/u.test(ch||'');
  /* the caret sits between two characters: the one under the finger is the nearer of the two that is Chinese */
  let k=han(txt[off])?off:han(txt[off-1])?off-1:-1; if(k<0)return null;
  try{const r=document.createRange();r.setStart(node,k);r.setEnd(node,k+1);const b=r.getBoundingClientRect();if(x<b.left-2&&han(txt[k-1]))k--;else if(x>b.right+2&&han(txt[k+1]))k++;}catch(e){}
  return {s:[...txt],i:[...txt.slice(0,k)].length};
}
function pkKnown(t){return !!(myCourseWord(t)||dcEntry(t)||(typeof cwReady==='function'&&cwReady()&&cwOf(t))||Object.values(myDeck().w).some(w=>w.t===t));}
function pkWordAt(s,i){
  if(!s||!/\p{Script=Han}/u.test(s[i]||''))return '';
  for(let n=Math.min(6,s.length);n>1;n--)for(let a=Math.max(0,i-n+1);a<=i&&a+n<=s.length;a++){const t=s.slice(a,a+n).join('');if(/^\p{Script=Han}+$/u.test(t)&&pkKnown(t))return t;}
  return s[i];
}
function pkHost(){let h=document.getElementById('dcPeek');if(!h){h=document.createElement('div');h.id='dcPeek';h.setAttribute('role','tooltip');document.body.appendChild(h);}return h;}
function pkShow(word,x,y){
  if(!word)return; PK.on=true; PK.word=word; PK.x=x; PK.y=y;
  const paint=()=>{
    if(!PK.on||PK.word!==word)return;
    const M=dcModel(word), cw=M.cws[0]||null, look=!cw&&!M.my&&!M.dict?dcLook(word):null;
    const cl=!cw&&cwReady()?cwOf(word):null;      /* a word from his class: her pinyin and meaning, before the dictionary's */
    const m=cw?cw.m:M.my&&M.my.m?M.my.m:cl&&cl.m?cl.m:M.dict?M.dict[0].m:look&&look.m?look.m:M.comp&&M.comp.g?M.comp.g:'';
    const p=M.p||(cl&&cl.p)||(look?look.p:''), W=cw?cw:{t:word,mine:1};
    const h=pkHost();
    h.innerHTML=`<div class="pk-t"><b class="zh" lang="zh-Hant">${esc(word)}</b><span class="pk-p">${p?tonePinyin(esc(p)):''}</span></div>
      <div class="pk-m">${m?esc(m):'<span class="muted">'+(DC.map||DC.failed?'not in the dictionary':'looking it up…')+'</span>'}</div>
      <div class="pk-f"><span class="pk-c">${lvChipW(W)}</span><button class="spk" type="button" data-pk="say" title="pronounce" aria-label="pronounce">${SPK_SVG}</button><button class="btn sm ghost" type="button" data-pk="open">Open ›</button></div>`;
    h.querySelectorAll('.lvpos').forEach(e=>{e.removeAttribute('onclick');e.removeAttribute('role');e.removeAttribute('tabindex');});
    h.style.display='block';
    const r=h.getBoundingClientRect(), W2=window.innerWidth, left=Math.max(8,Math.min(W2-r.width-8,x-r.width/2)), top=y-r.height-22;
    h.style.left=left+'px'; h.style.top=(top<8?Math.min(window.innerHeight-r.height-8,y+28):top)+'px';
  };
  paint(); if(!DC.map&&!DC.failed)dcLoad().then(paint).catch(()=>{});
}
function pkHide(){PK.on=false;PK.word='';const h=document.getElementById('dcPeek');if(h)h.style.display='none';document.querySelectorAll('.pk-hot').forEach(e=>e.classList.remove('pk-hot'));}
function pkAct(el){
  const b=el&&el.closest&&el.closest('[data-pk]'), w=PK.word, M=w?dcModel(w):null; if(!b||!w)return false;
  if(b.dataset.pk==='say')playAudio(w,(M&&M.p)||undefined); else{pkHide();dcOpen(w);}
  return true;
}
/* touch: hold still for a moment and the entry shows; while it shows the finger can slide onto its two buttons */
function pkStart(e){
  clearTimeout(PK.t); if(PK.on)pkHide(); if(e.touches.length!==1||!pkOk(e.target))return;
  const x=e.touches[0].clientX, y=e.touches[0].clientY, el=e.target; PK.x=x; PK.y=y;
  PK.t=setTimeout(()=>{const at=pkTextAt(el,x,y), w=at?pkWordAt(at.s,at.i):''; if(!w)return; SP.on=false; haptic('good'); pkShow(w,x,y);},380);
}
function pkMove(e){
  const t=e.touches[0]; if(!t)return;
  if(!PK.on){if(Math.abs(t.clientX-PK.x)>8||Math.abs(t.clientY-PK.y)>8)clearTimeout(PK.t);return;}
  if(e.cancelable)e.preventDefault();
  const over=document.elementFromPoint(t.clientX,t.clientY), b=over&&over.closest&&over.closest('[data-pk]');
  document.querySelectorAll('.pk-hot').forEach(x=>{if(x!==b)x.classList.remove('pk-hot');}); if(b)b.classList.add('pk-hot');
}
function pkEnd(e){
  clearTimeout(PK.t); if(!PK.on)return;
  const t=e.changedTouches&&e.changedTouches[0], over=t&&e.type==='touchend'?document.elementFromPoint(t.clientX,t.clientY):null;
  if(e.cancelable)e.preventDefault();          /* the hold was not a tap: no click follows it */
  PK.eat=Date.now();
  pkAct(over); pkHide();
}
/* the Mac: hover a word with Option held; the entry stays while Option is down, so its buttons can be clicked */
function pkHover(e){
  if(!e.altKey){if(PK.alt){PK.alt=false;pkHide();}return;}
  if(e.target.closest&&e.target.closest('#dcPeek'))return;
  if(!pkOk(e.target)){return;}
  const at=pkTextAt(e.target,e.clientX,e.clientY), w=at?pkWordAt(at.s,at.i):''; if(!w||(PK.on&&PK.word===w))return;
  PK.alt=true; pkShow(w,e.clientX,e.clientY);
}
function pkInit(){
  document.addEventListener('touchstart',pkStart,{passive:true});
  document.addEventListener('touchmove',pkMove,{passive:false});
  document.addEventListener('touchend',pkEnd,{passive:false}); document.addEventListener('touchcancel',pkEnd,{passive:false});
  document.addEventListener('mousemove',pkHover,{passive:true});
  document.addEventListener('keyup',e=>{if(e.key==='Alt'&&PK.alt){PK.alt=false;pkHide();}});
  document.addEventListener('click',e=>{
    if(Date.now()-PK.eat<500){e.stopPropagation();e.preventDefault();PK.eat=0;return;}     /* the click a browser still sends after a hold */
    if(PK.on&&e.target.closest&&e.target.closest('#dcPeek')){e.stopPropagation();pkAct(e.target);}
  },true);
  window.addEventListener('scroll',()=>{if(PK.on&&!PK.alt)pkHide();},{passive:true});
  document.addEventListener('contextmenu',e=>{if(PK.on||(pkOk(e.target)&&('ontouchstart' in window)))e.preventDefault();});   /* the hold is ours on a touch screen, not the copy menu's */
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
