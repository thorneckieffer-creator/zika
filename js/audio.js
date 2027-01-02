/* Audio: the bundled voice packs (one file of MP3 clips plus an index per voice), playAudio, and the device's own
   speech voice as the fallback for anything a pack does not hold. The packs and their builders: docs/voice.md. */

/* ============ AUDIO (speechSynthesis, best zh-TW voice) ============ */
let VOICES=[];
function loadVoices(){try{VOICES=(window.speechSynthesis?speechSynthesis.getVoices():[]).filter(v=>/^(zh|cmn)/i.test(v.lang)||/中文|國語|粵語|普通话/.test(v.name));}catch(e){VOICES=[];}}
function rankVoice(v){
  let s=0; const nm=v.name+' '+v.lang;
  if(/國語|臺灣|Taiwan/i.test(nm))s+=50;
  if(/zh[-_]TW/i.test(v.lang))s+=25;
  if(/Google/i.test(v.name))s+=30;
  const male=VOICE_PACKS[voiceId()].who!=='female';
  if(/Mei-?Jia|美佳|Yating|雅婷|Hsiao|曉|Ting-?Ting|婷|Xiaoxiao|Female|女/i.test(nm))s+=male?-30:40;
  if(/Liang|Aaron|YunJhe|雲哲|Kangkang|\bMale|男/i.test(nm))s+=male?40:-30;
  if(/zh[-_]CN|cmn/i.test(v.lang))s+=8;
  if(/粵|Cantonese|HK/i.test(nm))s-=40;
  if(!v.localService)s+=6;
  return s;
}
/* Bundled neural audio: one pack per voice (a single file of MP3 clips plus an index of offsets),
   with the system speech voice as the fallback for anything the pack does not hold. */
/* `mb`: the size of the pack, for Settings → Offline & audio. `f` is what a device plays when it does not know a voice or cannot
   load it, so its key never changes. A pack that is changed needs a new file name: a device keeps the copy it stored. `was`: the
   name it had before; a device that stored that one speaks from it until the new one is stored, and then lets it go (packRetire). */
const VOICE_PACKS={k:{file:'audio-kate2',was:'audio-kate',name:'Kate',who:'female',mb:12},f:{file:'audio-tw',name:'曉臻',who:'female',mb:19},m:{file:'audio-tw-m',name:'雲哲',who:'male',mb:24},me:{file:'audio-me',name:'我的聲音',who:'your own voice',mb:20,unbuilt:1}};
function voiceId(){return VOICE_PACKS[S.settings.voicePack]?S.settings.voicePack:'f';}
/* v84 made Kate the voice, once per deck (_v84, js/boot.js). A deck written by a release before that says nothing about
   her, so wherever one takes the place of this one (sync and its undo, an imported file, a snapshot) this device's voice
   stays, and the flag with it, or the next start would choose for him again: the settings to keep, for `p`. */
function voiceKeep(p){return p&&p.settings&&p.settings._v84?{}:{voicePack:S.settings.voicePack,_v84:1};}
/* which packs this deployment actually carries — Settings only offers voices that exist */
const VOICE_OK={f:true};
const AUDIO_MISS={};
const AUDIO_SAID={};   /* audioKey → the voice that last said it on this page: a pack's key (k, f, m, me) or 'system' */
let curAudio=null;
function audioKey(t){t=String(t).split('（')[0];const h=t.replace(/[^㐀-鿿]/g,'');return h||t.replace(/[^A-Za-z0-9]/g,'');}
/* Words that share characters but not sound (了 le / liǎo, 得 de / děi) have one clip per reading, keyed 字@pinyin.
   tools/build_voice_pack_breezy.py builds the same string in py_id(). */
function pyKey(p){return String(p||'').split('/')[0].toLowerCase().normalize('NFC').replace(/[\s'’\-·,，!！]/g,'');}
let APACK=null,APACKP=null,AIDX=null,AURL={},APACK_ID=null;
function loadPack(){
  const want=voiceId();
  if(APACKP&&APACKP.want===want)return APACKP;
  const both=(v,ask,file)=>Promise.all(packFiles(file).map(ask)).then(([i,p])=>{if(!i||!i.ok||!p||!p.ok)throw 0;return Promise.all([i.json(),p.arrayBuffer()]);}).then(([idx,buf])=>({v,idx,buf}));
  const get=v=>both(v,u=>fetch(u),VOICE_PACKS[v].file);
  const pr=get(want).catch(e=>{const was=VOICE_PACKS[want].was;if(!was||!window.caches)throw e;return both(want,u=>caches.match(u),was).then(got=>{pr.fell=true;return got;});})   /* the edition this device stored earlier */
    .catch(e=>{if(want==='f')throw e;return get('f').then(got=>{pr.fell=true;return got;});})   /* a voice that cannot be loaded falls back to 曉臻, until voiceRetry */
    .then(got=>{
      if(APACKP!==pr)return APACKP||false;                                /* the voice changed while this one was loading */
      for(const k in AURL)URL.revokeObjectURL(AURL[k]); AURL={}; for(const k in AUDIO_MISS)delete AUDIO_MISS[k];
      AIDX=got.idx; APACK=got.buf; APACK_ID=got.v; if(!pr.fell)packRetire(got.v); return true;
    })
    .catch(()=>{if(APACKP===pr)APACKP=null;return false;});               /* a failed load is retried on the next play, not remembered */
  pr.want=want; APACKP=pr; return pr;
}
const packFiles=file=>['assets/'+file+'-index.json','assets/'+file+'.pack'];
/* the earlier edition of a pack leaves the device once this one is stored whole. The worker stores what it fetched a moment
   after the page has it, so on the first load this may find nothing yet: the next start does it. */
async function packRetire(v){
  const P=VOICE_PACKS[v]; if(!P.was||!window.caches)return;
  try{
    for(const u of packFiles(P.file))if(!(await caches.match(u)))return;
    const c=await caches.open('zika-assets-v1'); for(const u of packFiles(P.was))await c.delete(u);
  }catch(e){}
}
/* the chosen voice is asked for again after a fall-back: when the connection returns, and when he asks for it in Settings */
function voiceRetry(){if(APACKP&&APACKP.fell)APACKP=null;}
/* the pack's key for a word: the clip of this very reading where there is one, else the plain clip of its characters,
   unless that is the other reading (audioSay). '' when the pack has neither. Only once a pack is loaded. */
function audioClip(text,py){
  const base=audioKey(text), exact=py?base+'@'+pyKey(py):'';
  return exact&&AIDX[exact]?exact:!audioSay(text,py)&&AIDX[base]?base:'';
}
/* `own`: only the clip of this very reading will do (audioSay) */
function playBundled(text,onFail,py,own){
  const base=audioKey(text), exact=py?base+'@'+pyKey(py):'', tok=KS.tok;
  if(!base||AUDIO_MISS[own?exact:base]){onFail();return;}
  loadPack().then(ok=>{
    if(tok!==KS.tok)return;                     /* another sound was asked for while the pack was on its way (js/say.js) */
    if(!ok||!AIDX){onFail();return;}
    const k=audioClip(text,py);
    if(!k){AUDIO_MISS[own?exact:base]=1;onFail();return;}
    try{
      if(!AURL[k]){
        const[o,l]=AIDX[k];
        AURL[k]=URL.createObjectURL(new Blob([APACK.slice(o,o+l)],{type:'audio/mpeg'}));
      }
      const a=new Audio(AURL[k]);
      a.playbackRate=Math.min(1.3,audioSpeed()/0.9); // clips are recorded slightly slow — the speed setting scales them
      curAudio=a;
      a.onerror=()=>{AUDIO_MISS[k]=1;onFail();};
      AUDIO_SAID[base]=APACK_ID;
      a.play().catch(()=>{if(curAudio===a)onFail();});   /* a clip cut short by the next tap has not failed */
    }catch(e){onFail();}
  });
}
/* A course word that a voice reads another way when it is given the characters alone: 種 is zhǒng to it and the
   course also teaches 種 zhòng, 長 is cháng and the course also teaches 長 zhǎng. Such a word is never said by the
   pack's plain clip of those characters, which is the other reading: only by a clip of its own (字@pinyin), and until
   a pack holds one, by the device voice, which is given a character it can only read this way. Key: audioKey@pyKey. */
const AUDIO_SAY={'種@zhòng':'眾','長@zhǎng':'掌'};
function audioSay(text,py){return py?AUDIO_SAY[audioKey(text)+'@'+pyKey(py)]||'':'';}
/* 'auto' and 'bundled' both play the bundled Taiwan voice first; 'system' always uses the device's speech voice.
   A line Kate says as it stands (js/say.js) comes before the word's clip, and the word's clip before the device's voice. */
function playAudio(text,py){
  ksHush(); ksHeard(!py&&(ksFind(text)||audioKey(text)!==ksKey(awWord(text)))?text:null);
  const say=audioSay(text,py), system=()=>{AUDIO_SAID[audioKey(text)]='system';speakText(say||text);};
  if((S.settings.audioSrc||'auto')==='system'){system();return;}
  const word=()=>playBundled(text,system,py,!!say);
  if(!ksPlay(text,{fail:word}))word();
}
/* the voice that says `text` here: the one that last did on this page; before anything has played, the one that would */
function audioVoice(text){
  if(ksHas(text))return ksVoice(text);
  const k=audioKey(text); if(AUDIO_SAID[k])return AUDIO_SAID[k];
  if((S.settings.audioSrc||'auto')==='system')return 'system';
  return AIDX?(AIDX[k]&&!AUDIO_MISS[k]?APACK_ID:'system'):voiceId();
}
function setVoice(v){
  if(!VOICE_PACKS[v])return;
  S.settings.voicePack=v; voiceRetry(); save(); if(view==='set')renderSet();
  loadPack().then(ok=>{ if(ok&&APACK_ID===v)playAudio('謝謝'); else toast(VOICE_PACKS[v].name+' could not be loaded — check the connection and try again'); });
}
function pickVoice(){
  if(!VOICES.length)loadVoices();
  if(S.settings.voiceName){const m=VOICES.find(v=>v.name===S.settings.voiceName);if(m)return m;}
  return VOICES.slice().sort((a,b)=>rankVoice(b)-rankVoice(a))[0]||null;
}
function audioSpeed(){return S.settings.audioSpeed||0.9;}
/* `end` (v130, ksRead): called once when the line has been said, or cannot be */
function speakText(text,end){
  const over=()=>{const f=end;end=null;if(f)f();};
  if(!window.speechSynthesis||!text){over();return;}
  try{
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);
    const v=pickVoice(); if(v){u.voice=v;u.lang=v.lang;}else u.lang='zh-TW';
    u.rate=audioSpeed();
    if(end){u.onend=u.onerror=over;SPEAK_U=u;}   /* kept, or some browsers drop it and never say it has ended */
    speechSynthesis.speak(u);
  }catch(e){over();}
}
let SPEAK_U=null;
function speakWord(wid){
  const w=tmW(wid); if(!w)return;              /* a course word, or one of My words on the ladder */
  playAudio(w.t,w.p);
}
const SPK_SVG='<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a3.5 3.5 0 0 0-2-3.15v6.3a3.5 3.5 0 0 0 2-3.15zm-2-6.7v2.06A5 5 0 0 1 18 12a5 5 0 0 1-3.5 4.64v2.06A7 7 0 0 0 20 12a7 7 0 0 0-5.5-6.7z"/></svg>';
function spkBtn(wid,lg){return '<button class="spk'+(lg?' lg':'')+'" title="pronounce" onclick="event.stopPropagation();speakWord(\''+wid+'\')">'+SPK_SVG+'</button>';}
function spkBtnText(t){window.AUDS=window.AUDS||[];const i=AUDS.push(t)-1;return '<button class="spk" title="listen" onclick="playAudio(AUDS['+i+'])">'+SPK_SVG+'</button>';}

/* ---- "Sounds wrong" (Voice V0, docs/voice.md): the learner's note that a word was said wrongly ----
   A small text button beside the speaker on a card's answer side and in the dictionary entry; never on a question
   side. The list is kept on this device only, in a key of its own: it is not part of the deck, is not backed up
   with it and never syncs. One mark per word and voice, [{t, p, v, at}]: the word or character, its pinyin where
   the app has it, the voice that was saying it (a pack's key, or 'system'), and when. Pressing the button again for
   the same word and voice takes the mark off. Settings → Audio counts the marks, copies them and clears them.
   A phrase or a sentence just heard is what the button beside the word is about, until the word is played again or another
   card comes; a listening line has a button of its own; and Settings has one for the last line heard anywhere. A line is
   kept whole. */
const AW_KEY='zika_sounds_wrong_v1';
function awList(){try{const a=JSON.parse(store.getItem(AW_KEY)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
function awPut(a){try{if(a.length)store.setItem(AW_KEY,JSON.stringify(a));else store.removeItem(AW_KEY);}catch(e){toast('Not kept: this browser’s storage is full');}}
const awWord=t=>String(t||'').split('（')[0].trim();          /* 故宮博物院（故宮）is said, and marked, as 故宮博物院 */
const awAttr=s=>esc(s||'').replace(/"/g,'&quot;');
const awHas=(t,v)=>awList().some(x=>x.t===t&&x.v===v);
function awVoiceName(v){return String(v).startsWith('ks:')?'Kate (kate-s/'+v.slice(3)+')':v==='system'?'system voice':VOICE_PACKS[v]?VOICE_PACKS[v].name+' ('+VOICE_PACKS[v].file+')':String(v);}
/* the tick has its room whether or not it shows, so marking a word never moves what is around the button */
function awBtn(t,p,line){     /* line: a whole line of its own: 'k' Kate's where she has it, 'B' the second speaker's */
  if(!line)KS.last=null;      /* a new card or entry: the button is about its word again */
  const w=line?ksKey(t):awWord(t), on=awHas(w,line==='B'?'system':line?ksVoice(w):audioVoice(w));
  return '<button type="button" class="link small awb" data-t="'+awAttr(w)+'" data-p="'+awAttr(p)+'"'+(line?' data-line="'+line+'"':'')+' aria-pressed="'+on+'" title="'+(on?'marked as sounding wrong · tap to take the mark off':'mark this recording as sounding wrong')+'" onclick="event.stopPropagation();awToggle(this)">Sounds wrong<i aria-hidden="true">✓</i></button>';
}
/* what a button is about now: [the word or the line, its pinyin, the voice that said it] */
function awWho(el){
  const d=el.dataset; if(d.line)return [d.t,d.p||'',d.line==='B'?'system':ksVoice(d.t)];
  return KS.last?[KS.last,'',ksVoice(KS.last)]:[d.t,d.p||'',audioVoice(d.t)];
}
function awToggle(el){
  const [t,p,v]=awWho(el), a=awList(), i=a.findIndex(x=>x.t===t&&x.v===v);
  if(i>=0)a.splice(i,1); else a.push({t,p,v,at:Date.now()});
  awPut(a); awPaint();
  if(!el.dataset.line&&KS.last)toast((i>=0?'Mark taken off: ':'Marked as sounding wrong: ')+t);
}
/* every button on the page for a word says the same thing (a card can lie under its own dictionary entry), and so does the row in Settings */
function awPaint(){
  document.querySelectorAll('.awb').forEach(b=>{const w=awWho(b), on=awHas(w[0],w[2]); b.setAttribute('aria-pressed',on); b.title=on?'marked as sounding wrong · tap to take the mark off':'mark this recording as sounding wrong';});
  const row=document.getElementById('awRow'); if(row)row.outerHTML=awRow();
}
function awRow(){
  const n=awList().length, last=KS.last;
  return '<div class="set-row" id="awRow"><div><b>Sounds wrong · '+n+'</b><div class="d">words and lines you marked on a card or in a dictionary entry; kept on this device only'+(last?'<br>The last line you heard: <span class="zh">'+esc(last)+'</span> '+awBtn(last,'','k'):'')+'</div></div>'
    +'<div class="row" style="gap:4px"><button class="btn ghost sm" onclick="awCopy()" '+(n?'':'disabled')+'>Copy list</button><button class="btn ghost sm" onclick="awClear()" '+(n?'':'disabled')+'>Clear</button></div></div>';
}
function awText(){return awList().map(x=>[x.t,x.p||'',awVoiceName(x.v),dkey(new Date(x.at))].join('\t')).join('\n');}
function awCopy(){
  awHand(awText(),awList().length,'Sounds wrong');
}
/* a list of `n` onto the clipboard */
function awHand(txt,n,title){
  if(!n)return;
  const done=()=>toast('Copied '+n+' line'+(n===1?'':'s')), show=()=>awSheet(txt,title);
  try{ if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(done,show); else show(); }catch(e){show();}
}
/* where the browser will not copy for the page: the list in a box, to be selected and copied by hand */
function awSheet(txt,title){
  const m=shHost();
  m.innerHTML='<div class="modal-card"><div class="sheet-h"><b>'+title+'</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>'
    +'<div class="small muted" style="margin:-4px 0 8px">Select all of it and copy.</div><textarea id="awBox" class="myin" readonly spellcheck="false" lang="zh-Hant"></textarea></div>';
  m.style.display='flex';
  const box=document.getElementById('awBox'); box.value=txt; try{box.focus();box.select();}catch(e){}
}
function awClear(){
  const a=awList(); if(!a.length)return;
  awPut([]); awPaint();
  toast('Cleared '+a.length+' word'+(a.length===1?'':'s'),{action:'Undo',ms:7000,onAction:()=>{awPut(a);awPaint();}});
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
