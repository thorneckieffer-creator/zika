/* 短文, Stories: texts written from the words learned so far (data/readings.js), read with a tap for every word.
   Prefix rd*. Two kinds of text share the screen. The short stories of v43 to v110 are one paragraph, {t, en, zh, tr, own}.
   The longer pieces (v130) come after them in a lesson's list, because what he has read is kept by place
   (S.read['35:1'], a count): {t, en, k: its kind, zh and tr with a line break between paragraphs, own, g: [[pattern id,
   [[start, length], …]], …] where the patterns stand, x: the lesson's words in it that come apart (幫他的忙), lw: [[start,
   word id or ''], …] the places where the lesson's word is another than the cut would say, or none, q: [[question,
   its English, [four choices], the right one], …], y: [pattern id, what to say of his own]}.
   The data is loaded when the screen is first opened (rdLoad), as data/sentences.js is: it is too large for start-up. */

/* i: the piece open (-1 the list) · segs: its words · tap: the pieces he tapped, in order · sel: the one whose answer shows ·
   en: the paragraphs whose English shows · gr: the patterns are coloured · gs: the place of a pattern whose line shows ·
   ws: the lesson's words are listed · step: read, ask (qi: which question, ans: what he chose), end · add: {word id: goes on
   the hard list} · play: the paragraph being read aloud (-2 the whole, null none) */
const RD={ln:0,i:-1,segs:[],paras:[],gp:[],tap:[],sel:-1,en:new Set(),gr:false,gs:-1,ws:false,step:'read',qi:0,ans:[],ord:[],qen:false,add:{},added:false,play:null,y:0,hit:-1};
const RD_KIND={story:'Story',essay:'Essay',message:'Message',letter:'Letter',post:'Forum post',review:'A review',diary:'Diary',article:'Article',notice:'Notice',scene:'Scene',interview:'Interview',speech:'Speech',guide:'Guide',profile:'Profile',tale:'Tale'};
let RD_LOADING=null;
function rdReady(){return typeof READINGS!=='undefined'&&!!READINGS;}
function rdLoad(){
  if(rdReady())return Promise.resolve(true);
  if(RD_LOADING)return RD_LOADING;
  RD_LOADING=new Promise(res=>{
    const el=document.createElement('script'); el.src='data/readings.js?v='+APP_VERSION;
    el.onload=()=>res(rdReady()); el.onerror=()=>{RD_LOADING=null;el.remove();res(false);};
    document.head.appendChild(el);
  });
  return RD_LOADING;
}
function rdLessons(){return rdReady()?Object.keys(READINGS).map(Number).sort((a,b)=>a-b):[];}
function rdState(){S.read=S.read||{};return S.read;}
/* The course's words written t that a story of lesson ln may hold, earliest first. Two words can be written alike and
   read differently (種 zhǒng a kind, 種 zhòng to grow; 長 cháng, 長 zhǎng; 了 le, liǎo): the story cannot say which it
   means, so a tap shows one word for each reading. */
let RD_ALIKE=null;
function rdWords(t,ln){
  if(!RD_ALIKE){RD_ALIKE={};WORDS.forEach(w=>{const k=w.t.split(/（| \+ /)[0];(RD_ALIKE[k]=RD_ALIKE[k]||[]).push(w);});}
  return (RD_ALIKE[t]||[]).filter(w=>w.l<=ln).sort((a,b)=>a.l-b.l);
}
/* A passage cut into the longest words met by the story's lesson; a character that is no word by then is a piece of
   its own with no word ("a character you know from other words"), whatever a later lesson calls it. A piece's word (w)
   is the one the story's own lesson teaches when there is one, or else the earliest; ws holds w and then every word
   that brings a reading not shown yet (那 nà / nèi and 那 nà are one), when there is more than one.
   own (v108): the places where the word list would say the wrong thing (開 "to drive" in 開店, 早 "Good morning" in 早就),
   each [start, length, pinyin, meaning, 1 if it has an entry + 2 if no voice may say it] as tools/content/story-words.txt gives it: the piece has o
   there, and it keeps its word (w) only when that is one of the lesson's own.
   lw (v130): which word a piece is, where the cut cannot tell. tools/check_reading.py says it: [start, id] the piece
   that starts there is that word and no other (亂 the state verb, not the adverb; 化了妝 and each half of 受…歡迎 the
   lesson's 化妝 and 受歡迎; 分 under a line "marks" the 分 of Book 3 Lesson 1), [start, ''] none of the lesson's
   (我叫方小雨 in the lesson that teaches 叫 "to bark"). */
function rdSegment(text,ln,own,lw){
  const out=[], at=new Map((own||[]).map(o=>[o[0],o])), is=new Map(lw||[]); let i=0;
  const put=s=>{if(is.has(i)){s.w=WORDS.find(x=>x.id===is.get(i))||null;delete s.ws;} out.push(s); i+=s.t.length;};
  while(i<text.length){
    const o=at.get(i);
    if(o){const t=text.substr(i,o[1]), all=rdWords(t,ln), me=all.find(x=>x.l===ln)||null;
      /* 兩種 in the lesson that teaches 種 zhòng "to plant": where the line gives another course word's reading, it is that word, not the lesson's */
      const py=o[2].toLowerCase().replace(/[\s'’]/g,''), has=x=>x.p.split('/').some(p=>p.toLowerCase().replace(/[\s'’]/g,'')===py);
      put({t,w:me&&!has(me)&&all.some(x=>x!==me&&has(x))?null:me,o:{p:o[2],m:o[3],e:!!(o[4]&1),q:!!(o[4]&2)}});continue;}
    let hit=null;
    for(let L=Math.min(5,text.length-i);L>=1;L--){const s=text.substr(i,L); if(rdWords(s,ln).length){hit=s;break;}}
    const every=EVERYDAY.find(x=>x.length>(hit||'').length&&x[0]!=='不'&&text.startsWith(x,i)); if(every)hit=null;   /* 女朋友, not 女 and 朋友 */
    if(hit){const all=rdWords(hit,ln), w=all.find(x=>x.l===ln)||all[0], seen=new Set();
      /* its glosses: the word itself, a word that brings another reading, and a second word of the story's own lesson (亂) */
      const ws=[w,...all.filter(x=>x!==w)].filter(x=>{const ps=x.p.split('/').map(p=>p.trim()), fresh=ps.some(p=>!seen.has(p)); ps.forEach(p=>seen.add(p)); return fresh||x.l===ln;});
      put({t:hit,w,ws:ws.length>1?ws:null});continue;}
    const all=EVERYDAY.find(x=>text.startsWith(x,i)); if(all){put({t:all,w:null});continue;}
    const ch=text[i]; put(/[㐀-鿿]/.test(ch)?{t:ch,w:null}:{t:ch,p:1});
  }
  return out;
}
function rdStart(){
  drillMode='story'; dq=null; RD.i=-1; RD.ln=0; go('drill');
  rdLoad().then(()=>{if(view==='drill'&&drillMode==='story')rdRender();});
}
/* the lesson the screen opens on: the Drill scope's, else his own, else the nearest one before it that has texts */
function rdPick(){
  const have=rdLessons(), want=drillScope==='lesson'?drillLesson:(S.settings.curLesson||have[0]);
  return have.includes(want)?want:(have.filter(l=>l<=want).pop()||have[0]);
}
const rdHan=t=>[...t].filter(c=>/[㐀-鿿]/.test(c)).length;
const rdKind=p=>p.k?RD_KIND[p.k]||'Text':'Short story';
/* the piece to read next in a lesson: the first not read yet; when all are read, the one read least */
function rdNext(ln){
  const L=READINGS[ln]||[], R=rdState(); let i=L.findIndex((p,k)=>!R[ln+':'+k]);
  if(i<0)L.forEach((p,k)=>{if(i<0||R[ln+':'+k]<R[ln+':'+i])i=k;});
  return i;
}
/* a text's sentences, for reading aloud: as the old stories were recorded, and what stands after the last full stop too */
const rdLines=t=>(t.match(/[^。！？\n]+(?:[。！？]+[」』）]?|$)/g)||[]).map(x=>x.trim()).filter(Boolean);
function rdOpen(i){
  const p=READINGS[RD.ln][i]; let at=0;
  Object.assign(RD,{i,segs:rdSegment(p.zh,RD.ln,p.own,p.lw),tap:[],sel:-1,en:new Set(),gr:false,gs:-1,ws:false,step:'read',qi:0,ans:[],qen:false,add:{},added:false,play:null,y:0,hit:-1});
  RD.paras=[[]]; RD.gp=[];
  /* the place of a pattern each piece stands in (-1: none); where two lie on each other the lesson's own is shown */
  const G=p.g||[], mine=k=>GP[G[k][0]]&&GP[G[k][0]].l===RD.ln;
  RD.segs.forEach((s,k)=>{
    if(s.t==='\n'){RD.paras.push([]);RD.gp.push(-1);at++;return;}
    RD.paras[RD.paras.length-1].push(k);
    const a=at, b=at+s.t.length; at=b; let hit=-1;
    if(!s.p)G.forEach((g,n)=>{if(g[1].some(x=>x[0]<b&&a<x[0]+x[1])&&(hit<0||(mine(n)&&!mine(hit))))hit=n;});
    RD.gp.push(hit);
  });
  RD.ord=(p.q||[]).map(q=>shuf(q[2].map((c,n)=>n)));
  ksOpen(RD.ln); rdRender(); window.scrollTo(0,0);
}
/* a tap on a word: its answer shows at the foot, and it is kept as one he looked at. A tap on it again puts the answer away.
   While the patterns are coloured, a tap on a coloured place says the pattern instead. */
function rdTap(i){
  const s=RD.segs[i]; if(!s||s.p)return;
  RD.hit=i;
  if(RD.gr&&RD.gp[i]>=0){RD.gs=RD.gs===RD.gp[i]?-1:RD.gp[i];RD.sel=-1;rdRender();rdClear();return;}
  RD.gs=-1;
  if(RD.sel===i){RD.sel=-1;rdRender();return;}
  RD.sel=i; if(!RD.tap.includes(i))RD.tap.push(i); rdRender(); rdClear();
}
/* the answer lies at the foot of the screen, over the text: the word it answers is moved up out from under it.
   Only the tap itself does this (and the way back from a pattern's card): a later redraw with the card still open
   (English, the list of words) leaves the page where he has scrolled it */
function rdClear(){
  const f=document.querySelector('#vDrill .rd-foot'), h=document.getElementById('rdHit'); if(!f||!h)return;
  const d=h.getBoundingClientRect().bottom+8-f.getBoundingClientRect().top; if(d>0)window.scrollBy(0,d);
}
function rdEn(k){if(k<0){const all=RD.en.size<RD.paras.length;RD.en=new Set(all?RD.paras.map((x,n)=>n):[]);}else if(RD.en.has(k))RD.en.delete(k);else RD.en.add(k);rdRender();
  /* the English of one paragraph, opened while an answer lies at the foot: moved up from under it, as far as the paragraph's own top allows */
  const e=k>=0&&RD.en.has(k)&&document.querySelectorAll('#vDrill .rd-p')[k], f=document.querySelector('#vDrill .rd-foot');
  if(e&&f){const r=e.getBoundingClientRect(), d=r.bottom+8-f.getBoundingClientRect().top; if(d>0)window.scrollBy(0,Math.min(d,Math.max(0,r.top-56)));}
}
function rdGram(){RD.gr=!RD.gr;RD.gs=-1;RD.sel=-1;rdRender();}
/* ▶ on a paragraph (k) or on the whole (-2): a sentence at a time, Kate's line where she has it (js/say.js). A second tap stops it. */
function rdListen(k){
  const p=READINGS[RD.ln][RD.i]; if(!p)return; k=k===undefined?-2:k;
  if(RD.play===k){rdQuiet();return;}
  const ps=p.zh.split('\n'); RD.play=k; rdPlayMark();
  ksRead(rdLines(k<0?ps.join('\n'):ps[k]),()=>{RD.play=null;rdPlayMark();});
}
function rdQuiet(){ksHush();RD.play=null;rdPlayMark();}
function rdPlayMark(){document.querySelectorAll('#vDrill [data-rdp]').forEach(b=>{const on=+b.dataset.rdp===RD.play;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});}
/* out of a piece: to the list; out of the list: to the drills */
function rdOut(){rdQuiet();if(RD.i<0){drillMode=null;renderDrill();}else{RD.i=-1;rdRender();}frTurned();window.scrollTo(0,0);}
/* the end of the text: its questions if it has any, else what he tapped, else it is simply read */
function rdOn(){
  const p=READINGS[RD.ln][RD.i]; rdQuiet(); RD.sel=-1; RD.gs=-1;
  if(p.q&&p.q.length&&RD.ans.length<p.q.length){RD.step='ask';RD.qi=RD.ans.length;RD.qen=false;}
  else if((p.q&&p.q.length)||p.y||rdTapped().length)rdToEnd();
  else{rdDone();return;}
  rdRender(); frTurned(); window.scrollTo(0,0);
}
function rdToEnd(){RD.step='end';RD.add={};rdTapped().forEach(w=>{RD.add[w.id]=w.l===RD.ln&&!isHard(w.id);});}
function rdBack(){RD.step='read';rdRender();frTurned();window.scrollTo(0,0);}
/* an answer to a question: said on the choice itself, and kept in the study record as something read (js/study.js) */
function rdAnswer(c){
  const p=READINGS[RD.ln][RD.i], q=p.q[RD.qi]; if(!q||RD.ans[RD.qi]!==undefined)return;
  sdAnswer('r','rd:'+RD.ln+':'+RD.i,c===q[3]?3:1); haptic(c===q[3]?'good':'again');
  RD.ans[RD.qi]=c; rdRender(); frTurned();
}
function rdAskNext(){
  const p=READINGS[RD.ln][RD.i]; if(RD.ans[RD.qi]===undefined)return;
  if(RD.qi+1<p.q.length){RD.qi++;RD.qen=false;}else rdToEnd();
  rdRender(); frTurned(); window.scrollTo(0,0);
}
/* the course words he tapped, each once, in the order of the taps */
function rdTapped(){const seen=new Set();return RD.tap.map(i=>RD.segs[i]&&RD.segs[i].w).filter(w=>w&&!seen.has(w.id)&&seen.add(w.id));}
function rdTick(id){RD.add[id]=!RD.add[id];rdRender();}
/* nothing goes on the hard list until he says so: in a long text he taps many words only to look */
function rdAdd(){
  const ids=Object.keys(RD.add).filter(id=>RD.add[id]&&!isHard(id)); if(!ids.length)return;
  /* nothing on the screen moves: the button says "Added ✓" where it stood and the ticks go grey. No toast (on a phone it
     lay over Done), and no note on the rows just added (it made a row a line taller, and the button went down under his finger) */
  ids.forEach(addHard); save(); RD.added=true; rdRender();
}
function rdDone(){
  const R=rdState(), k=RD.ln+':'+RD.i; R[k]=(R[k]||0)+1;
  save(); rdQuiet(); RD.i=-1; rdRender(); frTurned(); window.scrollTo(0,0);
}
/* keys on the Mac: 1 to 4 (or A to D) choose, Enter goes on, Escape puts the answer to a tap away */
function rdKey(e){
  if(view!=='drill'||drillMode!=='story'||dq||RD.i<0||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
  const tg=e.target; if(tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable))return;
  if(dcIsOpen())return;
  const hit=f=>{e.preventDefault();e.stopImmediatePropagation();f();};
  if(RD.step==='ask'){
    const n='1234'.indexOf(e.key)>=0?'1234'.indexOf(e.key):'abcd'.indexOf(e.key.toLowerCase());
    if(n>=0&&e.key.length===1&&RD.ans[RD.qi]===undefined)hit(()=>rdAnswer(RD.ord[RD.qi][n]));
    else if(e.key==='Enter'&&RD.ans[RD.qi]!==undefined)hit(rdAskNext);
  }else if(RD.step==='end'&&e.key==='Enter')hit(rdDone);
  else if(RD.step==='read'&&e.key==='Escape'&&(RD.sel>=0||RD.gs>=0))hit(()=>{RD.sel=-1;RD.gs=-1;rdRender();});
}
/* what a tap on a word says */
function rdGloss(sel){
  const one=w=>`<span class="pyline">${tonePinyin(esc(w.p))}</span> ${spkBtn(w.id)}<div>${esc(w.m)} <span class="small muted">· ${esc(lnLabel(w.l))}</span></div>`;
  const whole=t=>`<b class="zh dcc rd-gw" onclick="dcOpen('${t}')">${esc(t)}</b>`, entry=t=>`<span class="link small rd-entry" onclick="dcOpen('${t}')">its entry ›</span>`;
  /* a piece that means something else here than in the word list. Its speaker: the word's own clip when that is the reading; a lone character with another reading has none, nor has a piece marked so (得看 děi kàn): a voice would guess */
  const here=o=>{const w=rdWords(sel.t,RD.ln).find(x=>x.p===o.p); return `${o.e?entry(sel.t)+whole(sel.t):`<b class="zh rd-gw">${dcZh(sel.t)}</b>`} <span class="pyline">${tonePinyin(esc(o.p))}</span> ${w?spkBtn(w.id):sel.t.length>1&&!o.q?spkBtnText(sel.t):''}<div>${esc(o.m)} <span class="small muted">· here${sel.w?' · '+esc(lnLabel(sel.w.l)):''}</span></div>`;};
  return sel.o?here(sel.o)
    :sel.w?`<b class="zh rd-gw">${dcZh(sel.ws||sel.w.t.includes(' + ')?sel.t:sel.w.t.split('（')[0])}</b> `+(sel.ws||[sel.w]).map(one).join('')   /* a half of a word that comes apart (歡迎 of 受…歡迎) is headed by the whole word */
    :sel.t.length>1?`${entry(sel.t)}${whole(sel.t)} <span class="small muted">an everyday word, not in the course's word lists</span>`
    :`<b class="zh rd-gw">${dcZh(sel.t)}</b> <span class="small muted">a character you know from other words</span>`;
}
/* to a pattern's card on the Grammar tab; the piece stays open, and the Drill tab comes back to the line he was on */
function rdCard(l,i){RD.y=window.scrollY||1;rdQuiet();go('gram');gramJump(l,i);}
/* what a tap on a coloured place says: the idea in one line, the short pattern, and the way to its card */
function rdPat(n){
  const p=READINGS[RD.ln][RD.i], id=p.g[n][0], g=GP[id]; if(!g)return '';
  /* the points of Books 1 and 2 are titled "下 — Enough Space To" or "Questions with 嗎" and have no short pattern:
     their one line of explanation is the idea, and their first example stands where the pattern would */
  const t=String(g.p.t).split(/ · | — /), i=GRAMMAR[g.l].indexOf(g.p), e=g.p.e||'', ex=(g.p.s||[])[0];
  const idea=t.slice(1).join(' · ')||(e.length<=140&&e!==t[0]?e:'');
  return `<span class="link small rd-entry" onclick="rdCard(${g.l},${i})">its card ›</span><b class="zh rd-gt">${esc(t[0])}</b>
    <div>${idea?esc(idea)+' ':''}<span class="small muted">${idea?'· ':''}${esc(lnLabel(g.l))}</span></div>${g.p.pat?`<div class="patline">${esc(g.p.pat)}</div>`:ex?`<div class="patline"><span class="zh">${esc(ex.zh)}</span> ${esc(ex.en||'')}</div>`:''}`;
}
function rdRender(){
  const el=document.getElementById('vDrill'); if(!el||drillMode!=='story')return;
  if(!rdReady()){
    el.innerHTML=frHead('短文 Stories','rdOut()')+'<div class="card"><div class="small muted" id="rdWait">Opening the stories…</div></div>';
    rdLoad().then(ok=>{const w=document.getElementById('rdWait'); if(ok){if(view==='drill'&&drillMode==='story')rdRender();}else if(w)w.textContent='The stories are not on this device yet. Open the app once with a connection.';});
    return;
  }
  const have=rdLessons(); if(!RD.ln||!have.includes(RD.ln))RD.ln=rdPick();
  const list=READINGS[RD.ln]||[], R=rdState(), p=RD.i>=0?list[RD.i]:null;
  if(!p){rdHome(el,have,list,R);return;}
  if(RD.step==='ask'){rdAsk(el,p);return;}
  if(RD.step==='end'){rdEnd(el,p);return;}
  const sel=RD.sel>=0?RD.segs[RD.sel]:null, ps=p.tr.split('\n'), G=p.g||[], own=n=>GP[G[n][0]]&&GP[G[n][0]].l===RD.ln;
  const word=i=>{const s=RD.segs[i], g=RD.gr?RD.gp[i]:-1; return s.p?esc(s.t):`<span class="rd-w${RD.tap.includes(i)?' unk':''}${RD.sel===i?' sel':''}${s.w&&s.w.l===RD.ln?' new':''}${g>=0?(own(g)?' g':' g old')+(RD.gs===g?' gon':''):''}"${RD.hit===i&&(RD.sel===i||g>=0&&RD.gs===g)?' id="rdHit"':''} onclick="rdTap(${i})">${esc(s.t)}</span>`;};
  const mine=[...new Map(RD.segs.filter(s=>s.w&&s.w.l===RD.ln).map(s=>[s.w.id,s.w]).concat((p.x||[]).map(id=>[id,byId[id]]).filter(x=>x[1]))).values()];   /* p.x: the lesson's words in it that no one piece of the text shows (幫他的忙, 百分之五); each word once */
  const foot=RD.gs>=0?rdPat(RD.gs):sel?rdGloss(sel):'';
  const next=p.q&&p.q.length?(RD.ans.length>=p.q.length?'Go on':'Questions'):p.y||rdTapped().length?'Go on':'Done';
  el.innerHTML='<div class="rd-read">'+rdPage({body:`
      <div class="rd-title zh">${esc(p.t)}</div><div class="small muted rd-sub">${esc(p.en)}</div>
      <div class="rd-tools"><button class="btn ghost sm" data-rdp="-2" aria-pressed="false" onclick="rdListen(-2)">▶ Listen</button><button class="btn ghost sm" aria-pressed="${RD.en.size>=RD.paras.length}" onclick="rdEn(-1)">${RD.en.size>=RD.paras.length?'Hide':'Show'} English</button>${G.length?`<button class="btn ghost sm${RD.gr?' on':''}" aria-pressed="${RD.gr}" onclick="rdGram()">Grammar</button>`:''}</div>
      ${mine.length?`<button class="rd-fold" type="button" aria-expanded="${RD.ws}" onclick="RD.ws=!RD.ws;rdRender()">This lesson's words in it <b>${mine.length}</b><i>${RD.ws?'▾':'›'}</i></button>
        ${RD.ws?`<div class="rd-wl" data-peek>${mine.map(w=>`<div class="rd-wr"><b class="zh dcc" onclick="dcOpenWord('${w.id}')">${esc(w.t)}</b><span class="pyline">${tonePinyin(esc(w.p))}</span>${spkBtn(w.id)}<span class="rd-wm">${esc(w.m)}</span></div>`).join('')}</div>`:''}`:''}
      ${RD.gr?`<div class="small muted rd-key"><span class="rd-w g">this lesson's patterns</span> · <span class="rd-w g old">earlier ones</span> · tap one</div>`:''}
      <div class="rd-text zh" lang="zh-Hant">${RD.paras.map((seg,k)=>`<div class="rd-p${RD.en.has(k)?' en':''}"><p>${seg.map(word).join('')}<span class="rd-marks"><button type="button" class="rd-m" data-rdp="${k}" aria-pressed="false" title="read this paragraph aloud" onclick="rdListen(${k})">▶</button><button type="button" class="rd-m${RD.en.has(k)?' on':''}" aria-pressed="${RD.en.has(k)}" title="this paragraph in English" onclick="rdEn(${k})">EN</button></span></p>${RD.en.has(k)?`<div class="rd-en" lang="en">${esc(ps[k]||'')}</div>`:''}</div>`).join('')}</div>
      <div class="small muted rd-hint">Tap a word for its reading and meaning · underlined: this lesson's words</div>
      ${foot?`<div class="rd-gloss rd-foot" aria-live="polite">${foot}</div>`:''}`,foot:frBtn(next,'rdOn()')})+'</div>';
  rdPlayMark();
  /* back from a pattern's card: the tab change (go) sends the page to its top after this is drawn, so the place is put back once more when it has finished */
  if(RD.y){const y=RD.y;RD.y=0;window.scrollTo(0,y);queueMicrotask(()=>{if(view==='drill'&&drillMode==='story'&&RD.i>=0&&RD.step==='read'){window.scrollTo(0,y);rdClear();}});}
}
/* a screen of a piece in the frame (js/frame.js). The text itself is read from top to bottom, so there the button stands after it, and
   the foot of the screen is the answer's (.rd-read, css/app.css); the questions and the end have it where every round has it */
function rdPage(o){const p=READINGS[RD.ln][RD.i];return frPage({kind:'短文 '+rdKind(p),at:esc(lnLabel(RD.ln)),exit:'rdOut()',card:'stage rd-stage',...o});}
/* the list: the next piece of the lesson and one button; under it the lesson's pieces, and the other lessons by book */
function rdHome(el,have,list,R){
  const n=rdNext(RD.ln), p=list[n], read=k=>R[RD.ln+':'+k];
  const books=BOOKS.map(b=>({b,ls:have.filter(l=>bookOf(l)===b.n)})).filter(x=>x.ls.length);
  el.innerHTML=frHead('短文 Stories','rdOut()',esc(lnLabel(RD.ln)))+`<div class="card rd-next">
      <div class="lab">${esc(lnLabel(RD.ln))} · ${esc(LESSON_TITLES[RD.ln]||'')}</div>
      ${p?`<div class="rd-title zh">${esc(p.t)}</div><div class="small muted rd-sub">${esc(p.en)} · ${rdKind(p)} · ${rdHan(p.zh)} characters${read(n)?' · read '+read(n)+'×':''}</div>
      <div class="row rd-go-on"><button class="btn big" onclick="rdOpen(${n})">Read</button></div>`:'<div class="small muted">Nothing is written for this lesson yet.</div>'}</div>
    ${list.length>1?`<div class="card"><div class="lab">This lesson</div>
      ${list.map((x,i)=>`<div class="rd-item" role="button" tabindex="0" onclick="rdOpen(${i})" onkeydown="if(event.key==='Enter')rdOpen(${i})"><div><b class="zh">${esc(x.t)}</b><div class="small muted">${esc(x.en)} · ${rdKind(x)} · ${rdHan(x.zh)} characters</div></div><span class="rd-go">${read(i)?'✓ read '+read(i)+'×':'›'}</span></div>`).join('')}</div>`:''}
    <div class="card"><div class="lab">Other lessons</div>
      ${books.map(x=>`<div class="rd-bk"><span class="small muted">Book ${x.b.n}</span><div class="rd-lessons">${x.ls.map(l=>`<button class="${l===RD.ln?'on':''}" aria-pressed="${l===RD.ln}" title="${esc(lnLabel(l))}" onclick="RD.ln=${l};rdRender()">${lnInBook(l)}</button>`).join('')}</div></div>`).join('')}</div>`;
}
/* a question: four choices in a mixed order; right or wrong is said on the choice, and the text is one tap away */
function rdAsk(el,p){
  const q=p.q[RD.qi], a=RD.ans[RD.qi], done=a!==undefined;
  el.innerHTML=rdPage({p:(RD.qi+(done?1:0))/p.q.length,at:`${RD.qi+1} / ${p.q.length}`,cls:'rd-ask',body:`
      <div class="small muted rd-sub"><span class="zh">${esc(p.t)}</span></div>
      <div class="rd-q zh" lang="zh-Hant">${esc(q[0])} <button type="button" class="rd-m${RD.qen?' on':''}" aria-pressed="${RD.qen}" title="the question in English" onclick="RD.qen=!RD.qen;rdRender()">EN</button></div>
      ${RD.qen?`<div class="rd-en" lang="en">${esc(q[1])}</div>`:''}
      <div class="opts ls-opts">${RD.ord[RD.qi].map((c,pos)=>`<button class="zh${done&&c===q[3]?' ok':''}${done&&c===a&&a!==q[3]?' no':''}" ${done?'disabled':''} onclick="rdAnswer(${c})">${'ABCD'[pos]} · ${esc(q[2][c])}</button>`).join('')}</div>
      <div class="rd-alt"><button type="button" class="link small" onclick="rdBack()">‹ Back to the text</button></div>`,foot:done?frBtn(RD.qi+1<p.q.length?'Next →':'Go on','rdAskNext()'):''});
}
/* the end: how the questions went, a line to say something of his own, the words he tapped, and Done */
function rdEnd(el,p){
  const ok=(p.q||[]).filter((q,k)=>RD.ans[k]===q[3]).length, ws=rdTapped(), n=ws.filter(w=>RD.add[w.id]&&!isHard(w.id)).length, y=p.y&&GP[p.y[0]];
  el.innerHTML=rdPage({cls:'rd-end',body:`
      <div class="rd-title zh">${esc(p.t)}</div>
      ${p.q&&p.q.length?`<div class="small muted rd-sub">${ok} of ${p.q.length} questions right</div>${frRows('',p.q.filter((q,k)=>RD.ans[k]!==q[3]).map(q=>shRow({on:'rdBack()',cls:'fr-long',t:`<span class="zh" lang="zh-Hant">${esc(q[0])}</span>`,d:`<span class="zh" lang="zh-Hant">✓ ${esc(q[2][q[3]])}</span>`})))}`:''}
      ${y?`<div class="rd-turn"><div class="lab">Your turn</div><div class="rd-yt">${esc(p.y[1])}</div>
        <div class="small muted">Two or three sentences, out loud or on paper. Nothing is marked.</div>${akGram(p.y[0])}</div>`:''}
      ${ws.length?`<div class="rd-tapd"><div class="lab">Words you tapped</div>
        ${ws.map(w=>{const hard=isHard(w.id);return `<label class="rd-tw"><input type="checkbox" ${hard||RD.add[w.id]?'checked':''} ${hard?'disabled':''} onchange="rdTick('${w.id}')"><span class="rd-tx"><b class="zh">${esc(w.t)}</b> <span class="pyline">${tonePinyin(esc(w.p))}</span> <span class="rd-wm">${esc(w.m)}</span>${hard&&!RD.add[w.id]?' <span class="tag">on the hard list</span>':''}</span></label>`;}).join('')}
        <div class="row rd-addrow"><button class="btn ghost sm" ${n?'':'disabled'} onclick="rdAdd()">${n?`Add ${n} to the hard list`:RD.added?'Added ✓':'Nothing ticked'}</button></div></div>`:''}
      <div class="rd-alt"><button type="button" class="link small" onclick="rdBack()">‹ Back to the text</button></div>`,foot:frBtn('Done','rdDone()')});
}
DRILL_SCREENS.story={start:rdStart,render:rdRender};
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
