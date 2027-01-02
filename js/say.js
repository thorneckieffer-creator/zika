/* Kate says the sentences: the lines longer than a word, a pack a lesson (docs/voice.md, "Sentences in her voice").

   KATELINES (data/katelines.js) names each lesson's pack, its size and, in 32 bits a line, which lines it holds, so that a
   line is known to have a clip before anything is loaded. assets/kate-s/<lesson>-<hash>.pack is one file: four bytes (how
   long the index is), the index {line: [where, how long]}, the clips. The name changes with what is in it.

   Everything that plays a line goes through here: `playAudio` (js/audio.js), which looks for the exact line, then the
   word's clip, then the device's voice; `ksSay`, for a phrase or a sentence; `lsSay` (js/listen.js), with a speed, a
   speaker and what comes next. A pack is fetched when a line of it is played, when a screen of its lesson opens (ksOpen),
   and for the current lesson by itself; it is kept in the browser's file cache beside the voice packs, never in
   localStorage. If it is not here within a second the device's voice says the line and the pack is ready for the next. */

const KS_CACHE='zika-assets-v1', KS_DIR='assets/kate-s/', KS_MAX=3, KS_WAIT=1000;
const KS={tok:0,mem:new Map(),busy:{},stored:new Set(),map:null,a:null,url:'',ok:false,on:false,cut:null,timer:0,last:null,said:{},looked:false,getting:false};

/* the exact line, only the spaces out: 行不行 and 行不行？ are two clips. The same key in tools/voice_say.py. */
const ksKey=t=>String(t||'').replace(/\s/g,'');
function ksHash(t){let h=0x811c9dc5;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),0x01000193)>>>0;return h;}
/* hash → the lessons whose packs hold the line */
function ksMap(){
  if(KS.map)return KS.map; const M=KS.map=new Map();
  for(const l in KATELINES){
    const b=atob(KATELINES[l].h);
    for(let i=0;i<b.length;i+=4){const h=(b.charCodeAt(i)|b.charCodeAt(i+1)<<8|b.charCodeAt(i+2)<<16|b.charCodeAt(i+3)<<24)>>>0;const x=M.get(h);if(x)x.push(l);else M.set(h,[l]);}
  }
  return M;
}
const ksOn=()=>voiceId()==='k'&&(S.settings.audioSrc||'auto')!=='system';
/* the pack to take a line from: one in memory, else one on the device, else the first; '' when Kate does not say it */
function ksFind(text){
  const L=ksMap().get(ksHash(ksKey(text)))||[];
  return L.find(l=>KS.mem.has(l))||L.find(l=>KS.stored.has(l))||L[0]||'';
}
const ksHas=text=>ksOn()&&!!ksFind(text);
const ksLesson=ln=>'B'+bookOf(ln)+'-L'+String(lnInBook(ln)).padStart(2,'0');
const ksUrl=l=>KS_DIR+KATELINES[l].f+'.pack';

/* ---------- the packs ---------- */
/* one lesson's pack, from the device or the network, whole or not at all; stored on the way */
function ksFetch(l){
  if(KS.busy[l])return KS.busy[l];
  const u=ksUrl(l), whole=b=>b&&b.size===KATELINES[l].b?b:null, open=()=>window.caches?caches.open(KS_CACHE).catch(()=>null):Promise.resolve(null);
  return KS.busy[l]=(async()=>{
    const c=await open(), kept=async()=>{const h=c&&await c.match(u), x=h&&whole(await h.blob()); if(h&&!x)await c.delete(u); return x;};
    const get=async()=>{const r=await fetch(u); if(!r.ok)throw new Error(u+' '+r.status); return r;};
    let b=await kept();
    /* straight from the network into the store, and read back from there. Not by way of a blob, which WebKit can fail to
       store at this size ("Blob loading failed"), nor of raw bytes or a clone, which pile up in the page's memory */
    if(!b&&c){const r=await get(); b=await c.put(u,r).then(kept).catch(()=>null);}
    if(!b)b=whole(await (await get()).blob());   /* no store, or no room in it: said from memory */
    if(!b)throw new Error(u+' came short');
    if(c&&await c.match(u)){
      KS.stored.add(l); ksTell();
      for(const q of await c.keys())if(q.url.includes('/'+KS_DIR+l+'-')&&!q.url.endsWith(u))await c.delete(q);   /* the lesson's earlier edition */
    }
    return b;
  })().finally(()=>{delete KS.busy[l];});
}
/* a lesson's pack ready to play from: {blob, at (where the clips start), ix}; null when it cannot be had. At most
   KS_MAX are kept, the ones used last. */
function ksLoad(l){
  let p=KS.mem.get(l);
  if(p)KS.mem.delete(l);
  else p=ksFetch(l).then(async b=>{
    const n=new DataView(await b.slice(0,4).arrayBuffer()).getUint32(0,true);
    return {blob:b,at:4+n,ix:JSON.parse(await b.slice(4,4+n).text())};
  }).catch(()=>{KS.mem.delete(l);return null;});
  KS.mem.set(l,p);
  for(const k of KS.mem.keys()){if(KS.mem.size<=KS_MAX)break;KS.mem.delete(k);}
  return p;
}
/* a screen of this lesson is open: its pack is on the way before the first tap */
function ksOpen(ln){const l=ksLesson(ln);if(KATELINES[l]&&ksOn())ksLoad(l);}
/* the current lesson's pack, and the one of his own words, are kept on the device by themselves */
async function ksStart(){
  await ksLook(); if(!ksOn()||!S.settings.curLesson)return;
  for(const l of [ksLesson(shLesson()),'MINE'])if(KATELINES[l])await ksFetch(l).catch(()=>{});   /* a stored one too: a copy that is not whole is fetched again */
}
/* which packs this device holds */
async function ksLook(){
  if(!window.caches)return;
  try{const urls=(await (await caches.open(KS_CACHE)).keys()).map(q=>q.url); KS.stored=new Set(Object.keys(KATELINES).filter(l=>urls.some(u=>u.endsWith(ksUrl(l)))));}catch(e){}
  ksTell();
}
/* the rows in Settings, if they are on screen, say what is stored now */
function ksTell(){
  if(KS.getting||!document.querySelector('[id^=ksBook]'))return;
  const t=document.createElement('div'); t.innerHTML=ksRows();
  for(const n of [...t.children]){const o=n.id&&document.getElementById(n.id);if(o&&o.innerHTML!==n.innerHTML)o.innerHTML=n.innerHTML;}
}

/* ---------- playing ---------- */
/* whatever is being said stops, and what was about to be said is not; a line that something waited for says it was cut short */
function ksHush(){
  const cut=KS.cut; KS.cut=null; KS.tok++; KS.on=false; clearTimeout(KS.timer);
  if(KS.a)try{KS.a.pause();}catch(e){}
  if(curAudio){try{curAudio.pause();}catch(e){} curAudio=null;}
  try{speechSynthesis.cancel();}catch(e){}
  if(cut)cut();
}
/* One Audio for every line. An iPhone lets a page play only from a tap, or from an Audio that a tap has started before:
   a moment of silence, played in the tap itself, opens it for a line that comes after a download, or after another line. */
function ksPrime(){
  if(!KS.a)KS.a=new Audio();
  if(KS.ok||KS.on)return;
  try{KS.a.src='data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACA'+'gICA'.repeat(133);const p=KS.a.play();if(p)p.then(()=>{KS.ok=true;},()=>{});}catch(e){}
}
/* Play the line if Kate says it: false when she does not, and nothing has happened. `o.rate`; `o.end` when it has been said;
   `o.fail` when her clip is not here within a second: the caller says it another way. Once another sound, or ksHush, has
   taken its place neither is called, but `o.cut` is. */
function ksPlay(text,o){
  const k=ksKey(text), l=ksOn()?ksFind(k):''; if(!l)return false;
  ksHush(); const tok=KS.tok; let over=false;
  const mine=()=>tok===KS.tok&&!over, fail=()=>{if(!mine())return;over=true;KS.on=false;KS.cut=null;clearTimeout(KS.timer);KS.said[k]='system';o.fail();};
  ksPrime(); KS.on=true; KS.cut=o.cut||null; KS.timer=setTimeout(fail,KS_WAIT);
  ksLoad(l).then(m=>{
    if(!mine())return; const at=m&&m.ix[k]; if(!at){fail();return;}
    clearTimeout(KS.timer); if(KS.url)URL.revokeObjectURL(KS.url);
    const a=KS.a, s=m.at+at[0]; a.src=KS.url=URL.createObjectURL(m.blob.slice(s,s+at[1],'audio/mpeg'));
    a.defaultPlaybackRate=a.playbackRate=Math.max(0.5,Math.min(1.3,o.rate||audioSpeed()));
    a.onended=()=>{if(!mine())return;over=true;KS.on=false;KS.cut=null;if(o.end)o.end();};
    a.onerror=fail; KS.said[k]=ksVoiceOf(l);
    const p=a.play(); if(p)p.then(()=>{KS.ok=true;},fail);
  });
  return true;
}
/* a phrase or a sentence, tapped: her clip of the line, or of the word when it is only a word, else the device's voice */
function ksSay(text){
  const k=ksKey(text); if(!k)return;
  if(audioKey(k)===k){playAudio(k);ksHeard(k);return;}
  ksHush(); ksHeard(k); if(!ksPlay(k,{fail:()=>speakText(text)}))speakText(text);
}
/* a long text, a sentence at a time (v130, Stories): in her voice if Kate says every line of it; else the device's voice,
   which never gets more than a sentence, because in some browsers it stops by itself in a long text. If one of her
   clips does not come, the device's voice goes on from there. `done` when the last line has been said; not when
   something else, or ksHush, took its place. */
function ksRead(lines,done){
  ksHush(); let hers=lines.length>0&&lines.every(ksHas);
  const step=i=>{
    if(i>=lines.length){if(done)done();return;}
    let t=0; const next=()=>{if(t!==KS.tok)return;setTimeout(()=>{if(t===KS.tok)step(i+1);},300);};
    const dev=()=>{hers=false;t=KS.tok;speakText(lines[i],next);};
    if(!hers||!ksPlay(lines[i],{fail:dev,end:()=>{t=KS.tok;next();}}))dev();
  };
  step(0);
}
const ksBusy=()=>KS.on&&!!KS.a&&!KS.a.paused;

/* ---------- "Sounds wrong" on a line (js/audio.js, aw*) ---------- */
const ksVoiceOf=l=>'ks:'+KATELINES[l].f;
/* the voice that says a line here: the one that last did, else the one that would */
function ksVoice(text){const k=ksKey(text);return KS.said[k]||(ksHas(k)?ksVoiceOf(ksFind(k)):audioKey(k)===k?audioVoice(k):'system');}
/* the line heard last: what "Sounds wrong" is about until a word is played or another card comes. A word puts it back. */
function ksHeard(text){KS.last=text?ksKey(text):null;if(document.querySelector('.awb'))awPaint();}

/* ---------- Settings ---------- */
const ksMb=ls=>Math.max(1,Math.round(ls.reduce((n,l)=>n+KATELINES[l].b,0)/1e6));
/* Offline and audio: a line a book, for the books that have packs */
function ksRows(){
  if(voiceId()!=='k')return '';
  if(!KS.looked){KS.looked=true;ksLook();}   /* a start looks after six seconds; he may be here before that */
  const by={}; Object.keys(KATELINES).forEach(l=>{const m=l.match(/^B(\d+)-/);(by[m?m[1]:'']=by[m?m[1]:'']||[]).push(l);});
  return Object.keys(by).sort().map(b=>{
    const L=by[b], have=L.filter(l=>KS.stored.has(l)), n=b?BOOKS.find(x=>x.n===+b).count:L.length, left=L.filter(l=>!KS.stored.has(l));
    return setRow(b?`Sentences, Book ${b}`:'Sentences, other',`${have.length} of ${n} ${b?'lessons':'parts'} on this device${L.length<n?` · ${L.length} recorded so far`:''} · ${left.length?ksMb(left)+' MB to download':ksMb(L)+' MB'}. The current lesson comes by itself.`,
      `<button class="btn sm ${left.length?'':'ghost'}" ${left.length?'':'disabled'} onclick="ksGet('${b}',this)">${left.length?'Download':'Stored ✓'}</button>`,'ksBook'+b);
  }).join('');
}
async function ksGet(b,btn){
  const L=Object.keys(KATELINES).filter(l=>!KS.stored.has(l)&&(b?l.startsWith('B'+b+'-'):!/^B\d/.test(l))); let bad=0;
  btn.disabled=true; KS.getting=true;
  for(let i=0;i<L.length;i++){btn.textContent=`${i+1} of ${L.length}…`;await ksFetch(L[i]).catch(()=>{});if(!KS.stored.has(L[i]))bad++;}
  KS.getting=false;
  if(bad)toast('Could not store '+(bad===L.length?'the sentences':bad+' of the lessons')+'. Check the connection and try again.');
  if(view==='set')renderSet(); ksTell();
}
/* his own words that no clip of hers says: the list the next recording night makes. Known once her pack is loaded. */
function ksMissing(){
  if(!AIDX||APACK_ID!=='k')return null;
  return Object.values(myDeck().w).filter(w=>w&&w.t&&!audioClip(w.t,w.p)&&!ksFind(w.t));
}
function ksMissRow(){
  if(voiceId()!=='k')return '';
  const L=ksMissing(); if(!L)loadPack().then(ok=>{const r=document.getElementById('ksMiss');if(ok&&r&&ksMissing())r.outerHTML=ksMissRow();});
  const n=L?L.length:0;
  return setRow('Your own words not in Kate’s voice · '+(L?n:'…'),'words you added yourself; your device’s voice says them until the next recording',`<button class="btn ghost sm" onclick="ksCopy()" ${n?'':'disabled'}>Copy list</button>`,'ksMiss');
}
function ksCopy(){const L=ksMissing()||[];awHand(L.map(w=>[w.t,w.p||''].join('\t')).join('\n'),L.length,'Your own words not in Kate’s voice');}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
