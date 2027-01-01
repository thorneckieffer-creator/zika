/* The shell: which view is showing (go), the tab badges, theme and look, toasts, the sheet for where you are in the
   course, icons, the keyboard map, the service worker and releases, the install hint, and the links out to Notion. */

/* ============ THEME ============ */
function curTheme(){return document.documentElement.getAttribute('data-theme')==='dark'?'dark':'light';}
function applyTheme(t){
  if(!t||t==='auto')t=sysDark()?'dark':'light';
  if(t==='dark')document.documentElement.setAttribute('data-theme','dark');
  else document.documentElement.removeAttribute('data-theme');
  const b=document.getElementById('themeBtn'); if(b)b.textContent=t==='dark'?'☀':'☾';
  const m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',cssVar('--bg')||'#faf9f7');
  try{shLook();}catch(e){}
}
function toggleTheme(){const t=curTheme()==='dark'?'light':'dark';S.settings.theme=t;save();applyTheme(t);
  if(view==='brain')renderBrain(); if(view==='home')renderHome();}
function cssVar(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}

/* ============ VIEWS ============ */
let view='home', libFilter='all', libSearch='', libBook=1;   /* the book his class is in, from the start (js/boot.js) */
/* Show a view: stop what the view being left was doing (recording, the listening player), mark its tab, paint it. */
function go(v){
  if(v!=='my'&&typeof MY!=='undefined'){MY.mode='list';}
  const from=view;
  if(from!==v)shHelpLeave();   /* what the screen being left explained for the first time has now been read */
  if(from==='set'&&v!=='set'){SET.g=null;SET.q='';}   /* Settings opens at its list the next time */
  if(from!==v&&!shAsking())shClose();   /* a sheet belongs to the tab it was opened on (a key or a link can change the tab under it); a question stays until answered */
  if(v!=='drill'){if(view==='drill'&&drillMode==='exam')exLeave();tcRelease();recKill();}
  if(v!=='rev')document.body.classList.remove('focus');
  if(from!==v)sdLeave();   /* the study clock stands still until another study screen is touched (js/study.js) */
  if(view==='drill'&&v!=='drill'&&(drillMode==='listen'||drillMode==='tocfl'))lsStop();
  view=v;
  ['Home','Rev','Drill','Gram','Brain','Lib','Set'].forEach(x=>{document.getElementById('tab'+x).classList.toggle('on',v===x.toLowerCase());document.getElementById('v'+x).style.display=v===x.toLowerCase()?'':'none';});
  if(v==='home')renderHome(); if(v==='drill')renderDrill(); if(v==='gram')renderGram(); if(v==='brain')renderBrain(); if(v==='lib')renderLib(); if(v==='rev')startReview(); if(v==='set')renderSet();
  try{if(animOn()){const el=document.getElementById('v'+v.charAt(0).toUpperCase()+v.slice(1));if(el){el.classList.remove('view-in');void el.offsetWidth;el.classList.add('view-in');}}}catch(e){}
  /* the tabs added after the first seven: catch-up, My words */
  {const t=document.getElementById('tabCatch'), c=document.getElementById('vCatch');
   if(t)t.classList.toggle('on',v==='catch'); if(c)c.style.display=v==='catch'?'':'none';
   if(v==='catch')renderCatch();}
  try{tabsSync();tabIntoView();}catch(e){}
  {const t=document.getElementById('tabMy'), c=document.getElementById('vMy');
   if(t)t.classList.toggle('on',v==='my'); if(c)c.style.display=v==='my'?'':'none';
   const sb=document.getElementById('setBtn'); if(sb)sb.classList.toggle('on',v==='set');
   if(v==='my'){renderMy(); try{if(animOn()){c.classList.remove('view-in');void c.offsetWidth;c.classList.add('view-in');}}catch(e){}}}
  try{tabsSync();if(from!==v)window.scrollTo(0,0);}catch(e){}   /* a new place starts at its top; re-rendering the same one keeps your position */
}
/* a drill is left for where it was started: the last screen of a session, another tab, or the Drill menu */
function shBackTo(b){if(b==='rev')tmSitBack();else go(b||'drill');}
/* A tap on a tab: the tab, or, on the tab that is already open, its first view (My words out of a list, Settings
   out of a group) at its top. */
function shTab(v){
  if(view!==v){go(v);return;}
  if(v==='my'&&MY.mode!=='list'&&MY.mode!=='study')myBack();
  else if(v==='set'&&SET.g!=null)setGroup(null);
  else window.scrollTo(0,0);
}
/* The deck in memory was replaced by another copy (the cloud's, or the one it replaced, put back): what was kept from
   the old one is dropped, and whatever is on screen is painted again from the new one. */
function rerenderAfterSync(){
  QV++; stBase();   /* the deck was replaced: the kept queue is out of date, and its settings are what they are */
  try{if(!S.settings.welcome&&document.getElementById('shWelcomeCard'))shClose();}catch(e){}   /* a deck has arrived: this is no longer a first run */
  try{
    /* an answer given before the other copy came in can no longer be taken back: undo puts the whole day's tally back as it
       was, and with it would go what the other device did */
    undoStack.length=0; TS.undo.length=0; TS.force=null; MT.stack=[];
    try{tmFollow();}catch(e){}
    if(view==='rev'&&TS.on){
      const n=TS.cur&&TS.revealed&&(TS.kind==='read'?{id:TS.cur,kind:'read',how:TS.how}:TS.src==='again'?laCard():tmNext(tmSitPlan()));      /* the card he has turned over stays as it is when it is still the next one */
      if(n&&n.id===TS.cur&&n.kind===TS.kind)TS.force={id:n.id,kind:n.kind,how:n.how,shown:true,typed:TS.typed};
      if(TS.page||PD.fix)tmSitRender(); else tmSitNext();
    }
    else if(view==='rev'){ if(rq){rq=buildQueue();['learn','rev'].forEach(k=>{rq[k]=rq[k].filter(c=>c!==cur);});} if(cur&&!S.cards[cur])nextCard(); else renderRev(); }
    else if(view==='set')renderSet(); else go(view);
  }catch(e){}
}
/* The browser would not store the deck (deckStore in js/core.js: storage full, or switched off under the page). Said in
   a banner under the top bar, like the two in index.html, which stays until a later save has got through. Made here
   and not in the page's markup, because nearly every device never needs it. */
function shSaveWarn(){
  let b=document.getElementById('saveBanner');
  if(!DECK_UNSTORED){if(b)b.style.display='none';return;}
  if(!b){
    const after=document.getElementById('storageBanner'); if(!after)return;
    b=document.createElement('div'); b.id='saveBanner'; b.className='banner'; b.setAttribute('role','alert');
    after.insertAdjacentElement('afterend',b);
  }
  b.innerHTML='<b>Progress is not being saved on this device since '+esc(fmtT(DECK_UNSTORED))+'.</b> The browser’s storage is full or switched off,'
    +' so what you study now is lost when this page closes. Keep a copy: <b>Settings → Backup → Export</b>.';
  b.style.display='block';
}
let toastTimer=null, toastAt=0;
function toast(msg,o){
  o=o||{}; const host=document.getElementById('toastHost'); if(!host)return; toastAt=Date.now();
  host.innerHTML=`<div class="toast"><span>${msg}</span>${o.action?`<button class="tact">${esc(o.action)}</button>`:''}</div>`;
  const b=host.querySelector('.tact'); if(b)b.onclick=()=>{host.innerHTML='';if(o.onAction)o.onAction();};
  host.style.display='block'; clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{const t=host.querySelector('.toast');if(t){t.classList.add('out');setTimeout(()=>{host.innerHTML='';host.style.display='none';},260);}},o.ms||3500);
}

/* a sheet opens: what was said about the thing before it goes, or it lies over the sheet's own buttons. Said in the same moment, it is the sheet's */
function toastOff(){const host=document.getElementById('toastHost');if(host&&Date.now()-toastAt>300){clearTimeout(toastTimer);host.innerHTML='';host.style.display='none';}}

function sysDark(){return !!(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches);}

function haptic(kind){
  if(S.settings.haptics===false)return;
  try{if(navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))navigator.vibrate(kind==='again'?[18,40,18]:kind==='done'?[10,30,10,30,30]:10);}catch(e){}
}
function animOn(){return S.settings.anim!==false&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);}
/* On a phone a card, a round or a run has the screen to itself: while one is open the header and the tabs step aside
   (css/app.css, body.quiet), and they are back when it is paused, left or over. Called whenever the page changes
   (js/boot.js), and by a renderer that measures its room as it paints. */
let SH_BNR=0;
function shQuiet(){
  const on=view==='rev'?(TS.on?!!TS.cur&&!TS.page&&!SD.paused:!!cur):bootBusy(); document.body.classList.toggle('quiet',on);
  /* the warning that nothing is being saved stays, and the card gives up its height (--bnr) */
  const b=on?['storageBanner','saveBanner'].reduce((n,id)=>{const e=document.getElementById(id);return n+(e&&e.style.display==='block'?e.offsetHeight+12:0);},0):0;
  if(b!==SH_BNR){SH_BNR=b;document.body.style.setProperty('--bnr',b+'px');}
}
/* What an answer shows, brought in while he is still on the question: the strokes, their drawing library and the usage
   phrases are large files, so they wait for the first card, and then no answer has to wait for them. The voice pack comes
   in by itself a moment after the start (js/boot.js). */
let SH_WARM=false;
function shWarm(){if(SH_WARM)return;SH_WARM=true;setTimeout(()=>{if(S.settings.strokeAnim){ensureHW();loadStrokes();}usLoad();},400);}
/* drills and grammar: a finished set is felt */
function partyIfDone(host){const d=document.querySelector(host+' .card.done');if(d&&!d.dataset.party){d.dataset.party=1;haptic('done');}}

function countUp(root){
  (root||document).querySelectorAll('[data-count]').forEach(el=>{
    const to=parseFloat(el.dataset.count)||0, suf=el.dataset.suf||'', t0=performance.now(), dur=200;
    if(!animOn()||to===0){el.textContent=to+suf;return;}
    (function f(t){const k=Math.max(0,Math.min(1,(t-t0)/dur)), e=1-Math.pow(1-k,3);el.textContent=Math.round(to*e)+suf;if(k<1)requestAnimationFrame(f);})(t0);
  });
}
function ringSvg(frac,size,stroke,cls){
  const r=(size-stroke)/2, C=2*Math.PI*r, off=C*(1-Math.max(0,Math.min(1,frac)));
  return `<svg class="ring ${cls||''}" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle class="bg" cx="${size/2}" cy="${size/2}" r="${r}" stroke-width="${stroke}"/><circle class="fg" cx="${size/2}" cy="${size/2}" r="${r}" stroke-width="${stroke}" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-off="${off}"/></svg>`;
}
function ringArm(root){requestAnimationFrame(()=>requestAnimationFrame(()=>{(root||document).querySelectorAll('.ring .fg').forEach(c=>{c.style.strokeDashoffset=c.dataset.off;});}));}

const NOTION={
  index:'https://app.notion.com/p/3d36bf9d399581379b21fd2b3287d808',
  flow:'https://app.notion.com/p/3d96bf9d39958197bd8ac54df73c2cc5'
};
/* app lesson number → Notion lesson page (B1 L1–L9 have no page; the Grammar Index is their record) */
const NOTION_LESSON={10:'3d36bf9d399581b6b464cdeb1d51efb7',11:'3d36bf9d399581deb910ffd3acfb8a42',12:'3d36bf9d3995815a8dfdec362e430d6e',13:'3d36bf9d3995817fb37fcbf6235dcca7',14:'3d36bf9d399581159e3dde3fd2fecb56',15:'3d36bf9d399581edbeb5d6fa40271af8',16:'3d36bf9d399581a5a577d28e1299beb8',17:'3d36bf9d3995819ca642df9fcfbb22e9',18:'3d36bf9d39958158a7f0f97fdcfbdbc7',19:'3d36bf9d3995810ba90cd7782264a696',20:'3d36bf9d399581d78edfdca54d0a13de',21:'3d36bf9d399581488639c55d7dcff58c',22:'3d36bf9d39958192862fe0b3ce623643'};
/* Book 3's links are data (data/notionlinks.js, NOTIONLINKS: tools/check_notion.py from tools/content/notion-links.txt, block
   ids read off his pages, never made up): each lesson page, its sections (語法, 課本語法, 課堂紀錄, 新詞, 生詞) and each
   grammar point's own heading. Whatever has no exact link falls back to its lesson page, then the Book 3 index. A link
   opens in a new tab; on the iPhone and iPad it is a plain link, so the Notion app takes it if it is there. */
const notion3=()=>typeof NOTIONLINKS!=='undefined'&&NOTIONLINKS&&NOTIONLINKS.L?NOTIONLINKS:null;
function notionLesson(ln){
  const N=notion3();
  if(N&&bookOf(ln)===3)return (N.L[ln]&&N.L[ln].p)||N.i||NOTION.index;
  return NOTION_LESSON[ln]?('https://app.notion.com/p/'+NOTION_LESSON[ln]):NOTION.index;
}
function notionSec(ln,k){const N=notion3(), r=N&&N.L[ln];return (r&&r.s&&r.s[k])||notionLesson(ln);}
function notionGram(id,ln){const N=notion3();return (N&&N.g&&N.g[id])||notionLesson(ln);}
function notionA(url,txt){return url?`<a class="nlink" href="${esc(url)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">${txt||'Notion ↗'}</a>`:'';}
function notionLink(ln,txt){return notionA(notionLesson(ln),txt);}
/* what a link of Book 3 opens, as he is told it: the point's own heading, the lesson's page, or the book's index when his notes have no page for it yet */
function notionSay(ln,id){const N=notion3();const p=N&&N.L[ln]&&N.L[ln].p, g=id&&N&&N.g&&N.g[id];return 'Notion ↗ '+(g&&g!==p?'this point':p||g?'this lesson’s page':'Book 3');}
function isIOS(){return /iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);}
function isStandalone(){return !!(navigator.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches));}

/* ---- 4. Add to Home Screen hint (iOS Safari, shown once) ---- */
function showInstallHint(force){
  try{if(SYNC.code&&navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(SYNC.code).catch(()=>{});}catch(e){}
  if(!isIOS()||isStandalone())return;
  if(!force){try{if(store.getItem('zika_a2hs_seen'))return;store.setItem('zika_a2hs_seen','1');}catch(e){}}
  const host=document.getElementById('syncModal'); if(!host)return;
  host.innerHTML=`<div class="modal-card mid">
    <div class="lab">Put 字卡 on your Home Screen</div>
    <div style="font-size:var(--fs2);line-height:1.55;margin-bottom:12px">
      ① Tap <b>Share</b> (the square with the arrow, top right in Safari)<br>
      ② Tap <b>Add to Home Screen</b> → <b>Add</b><br>
      ③ Open 字卡 from the Home Screen. It starts with its own empty storage — type <b>${esc(SYNC.code||'your sync code')}</b> on the card it shows and tap <b>Link</b>.</div>
    <div class="small muted" style="margin-bottom:12px">After that the home-screen app works offline and syncs on its own. You can keep using Safari too — it is linked already.</div>
    <div class="row"><button class="btn" id="a2hsOk">Got it</button></div></div>`;
  host.style.display='flex';
  document.getElementById('a2hsOk').onclick=()=>{host.style.display='none';};
}

/* ---- B. lookups ---- */
function isAndroidUA(){return /Android/.test(navigator.userAgent);}
/* ---- D. keyboard: letters jump tabs, ? shows the map ---- */
const KEYMAP={t:'home',r:'rev',d:'drill',c:'catch',g:'gram',b:'brain',l:'lib',s:'set',m:'my'};
function toggleKeyHelp(){
  let h=document.getElementById('keyHelp');
  if(!h){h=document.createElement('div');h.id='keyHelp';h.className='modal';document.body.appendChild(h);shGuard(h,()=>{h.style.display='none';});}
  if(h.style.display==='flex'){h.style.display='none';return;}
  h.innerHTML=`<div class="modal-card"><div class="lab">Keyboard</div>
    <div class="kgrid">
      <div><kbd>t</kbd> Today</div><div><kbd>r</kbd> Review</div><div><kbd>d</kbd> Drill</div><div><kbd>c</kbd> Catch-up</div>
      <div><kbd>g</kbd> Grammar</div><div><kbd>b</kbd> Brain</div><div><kbd>l</kbd> Library</div><div><kbd>s</kbd> Settings</div>
      <div><kbd>space</kbd> show the answer</div><div><kbd>m</kbd> the meaning, on a write</div><div><kbd>1</kbd> missed · <kbd>2</kbd> shaky · <kbd>3</kbd> wrote it</div><div><kbd>f</kbd> focus mode in review</div><div><kbd>esc</kbd> close</div>
      <div><kbd>space</kbd> 聽寫 rehearsal: hear it again · <kbd>p</kbd> pinyin, then meaning · <kbd>←</kbd> <kbd>→</kbd></div>
      <div><kbd>1</kbd>–<kbd>4</kbd> older books: Again → Easy</div>
      <div><kbd>1</kbd>–<kbd>4</kbd> <kbd>enter</kbd> a quiz in a sheet: which is right?, which reading?</div>
      <div><kbd>1</kbd>–<kbd>6</kbd> crash course: ✗ don’t know → ★ wrote it</div><div><kbd>u</kbd> undo the last grade</div><div><kbd>?</kbd> this card</div>
    </div></div>`;
  h.style.display='flex';
}

Object.assign(NOTION_LESSON,{23:'3d36bf9d3995817cbba6f12b841383e2',24:'3d36bf9d399581e48357f83c2f6d18e9',25:'3d36bf9d39958168aa04ec4f28e18317',26:'3d36bf9d39958183aaefe3087ad4770f',27:'3d36bf9d3995818d8732d9ba819ad8f7',28:'3d36bf9d399581cd890bf32aff697ebb',29:'3d36bf9d399581b8a537c662338e6e85'});

/* ---- phones: bottom bar with More ---- */

function tabsSync(){
  const bar=document.querySelector('.tabs'), m=document.getElementById('tabMore'); if(!bar||!m)return;
  bar.classList.remove('more'); m.classList.toggle('on',!!bar.querySelector('button.t2.on'));
}
/* ---- the service worker and releases ----
   sw.js keeps the whole app on the device and serves it from there, so a release reaches this page in two steps:
   the worker stores the new files in the background, then takes over and the page is loaded again. */
let SW_TOUCHED=false, SW_REFRESHING=false;
function swStart(){
  /* "touched" = the learner has done something since the app opened; a release is never loaded over that without asking */
  ['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,()=>{SW_TOUCHED=true;},{capture:true,once:true,passive:true}));
  if(!('serviceWorker' in navigator)||!/^https?:/.test(location.protocol))return;
  /* while developing on this machine the worker stays off, so an edit shows on reload; add ?sw to the address to try it.
     A worker left on this address by an earlier visit (with ?sw, or by an older version) is removed with what it stored. */
  if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&!/[?&]sw\b/.test(location.search)){
    try{navigator.serviceWorker.getRegistrations().then(rs=>{rs.forEach(r=>r.unregister());if(rs.length&&window.caches)caches.keys().then(ks=>ks.filter(k=>/^zika-(shell-|v\d)/.test(k)).forEach(k=>caches.delete(k)));}).catch(()=>{});}catch(e){}
    return;
  }
  const had=!!navigator.serviceWorker.controller;   /* false on the very first visit: the worker taking over then is not a release */
  try{
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)swUpdated();});
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  }catch(e){}
}
/* a new release has taken over: load it at once if nothing has been touched since the app opened, otherwise offer it */
function swUpdated(){
  if(SW_REFRESHING)return;                          /* appRefresh() is already on its way to a reload */
  let last=0; try{last=+sessionStorage.getItem('zika_reloaded')||0;}catch(e){}
  if(!SW_TOUCHED&&Date.now()-last>10000){try{sessionStorage.setItem('zika_reloaded',String(Date.now()));}catch(e){} location.reload();return;}
  toast('A newer version of 字卡 is ready',{action:'Refresh',onAction:()=>location.reload(),ms:20000});
}
/* resolves when a release that is being stored has taken over or has failed, and after `ms` at the latest */
function swSettled(reg,ms){
  const w=reg.installing||reg.waiting; if(!w)return Promise.resolve();
  return new Promise(done=>{
    const t=setTimeout(done,ms), check=()=>{if(w.state==='activated'||w.state==='redundant'){clearTimeout(t);done();}};
    w.addEventListener('statechange',check); check();
  });
}
/* ---- refresh: push anything unsent, pick up the newest release, reload ---- */
async function appRefresh(){
  SW_REFRESHING=true;
  const b=document.getElementById('refreshBtn'); if(b)b.classList.add('spin');
  try{ if(SYNC.dirty&&SYNC.fb&&SYNC.code&&!SYNC.blocked)await fbPush(); }catch(e){}
  try{ if('serviceWorker' in navigator){const reg=await navigator.serviceWorker.getRegistration(); if(reg){await reg.update();await swSettled(reg,15000);}} }catch(e){}
  location.reload();
}
/* a copy left open for days (the Home Screen app especially) learns about a release when it comes back to the front */
let UPD_AT=0;
async function checkForUpdate(){
  if(Date.now()-UPD_AT<60000||!navigator.onLine)return; UPD_AT=Date.now();
  try{
    const r=await fetch('sw.js',{cache:'no-store'}); if(!r.ok)return;
    const m=(await r.text()).match(/const VERSION = 'zika-v(\d+)'/); if(!m||+m[1]<=APP_VERSION)return;
    /* never reload over something in progress (a drill, a card, a sheet being typed in): offer it instead */
    if(SW_TOUCHED)toast('A newer version of 字卡 is ready',{action:'Refresh',onAction:appRefresh,ms:20000}); else appRefresh();
  }catch(e){}
}
/* the active tab is always in view on a narrow screen (scrolls the bar only, never the page) */
function tabIntoView(){
  const t=document.querySelector('.tabs button.on'), bar=t&&t.parentElement; if(!bar||bar.scrollWidth<=bar.clientWidth)return;
  const left=bar.scrollLeft+t.getBoundingClientRect().left-bar.getBoundingClientRect().left-(bar.clientWidth-t.offsetWidth)/2;
  try{bar.scrollTo({left:Math.max(0,left),behavior:animOn()?'smooth':'auto'});}catch(e){bar.scrollLeft=Math.max(0,left);}
}

const SVG=(d,c)=>'<svg'+(c?' class="'+c+'"':'')+' viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
const ICON={
  home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  rev:'<rect x="3" y="7" width="14" height="13" rx="2.5"/><path d="M7 4h11a3 3 0 0 1 3 3v10"/>',
  drill:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  catch:'<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
  gram:'<path d="M8 3H7a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h1"/><path d="M16 3h1a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-1"/>',
  brain:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  lib:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  set:'<path d="M4 6h8M16 6h4M4 12h2M10 12h10M4 18h10M18 18h2"/><circle cx="14" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',
  my:'<path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8z"/>',
  more:'<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
  refresh:'<path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4v7h-7"/>',
  moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  down:'<path d="m6 9 6 6 6-6"/>'
};
const TAB_ICON={tabHome:'home',tabRev:'rev',tabDrill:'drill',tabCatch:'catch',tabGram:'gram',tabBrain:'brain',tabLib:'lib',tabSet:'set',tabMy:'my',tabMore:'more'};

/* ---------- look: accent colour and the face study characters are set in ---------- */
const ACCENTS={classic:'#2a241c',blue:'#2563eb',green:'#0b8457',violet:'#6d4aff',rose:'#d6336c',orange:'#d9480f'};   /* classic = ink buttons, tea-green links */
const PALETTES={paper:'Paper',clean:'Clean'};
const ZH_FONTS={sans:'Sans 黑體',song:'Song 明體',kai:'Kai 楷體'};
function shLook(){
  const r=document.documentElement, a=S.settings.accent, z=S.settings.zhFont, pal=S.settings.palette;
  if(pal==='clean')r.dataset.pal='clean'; else delete r.dataset.pal;
  if(a&&a!=='classic'&&ACCENTS[a])r.dataset.accent=a; else delete r.dataset.accent;
  if(z&&z!=='sans'&&ZH_FONTS[z])r.dataset.zh=z; else delete r.dataset.zh;
  /* remembered outside the deck so the next start can paint the right look before the deck is parsed */
  try{store.setItem('zika_look',JSON.stringify({t:S.settings.theme||'auto',p:r.dataset.pal||'',a:r.dataset.accent||'',z:r.dataset.zh||''}));}catch(e){}
  if(linksOn())r.dataset.links='1'; else delete r.dataset.links;
  if(S.settings.anim===false)r.dataset.noanim='1'; else delete r.dataset.noanim;   /* the learner's own switch: no motion at all (css) */
  const tb=document.getElementById('themeBtn'); if(tb)tb.innerHTML=SVG(curTheme()==='dark'?ICON.sun:ICON.moon);
  const mc=document.querySelector('meta[name="theme-color"]'); if(mc)mc.setAttribute('content',cssVar('--bg')||'#f3edde');
}
function shSetLook(k,v){S.settings[k]=v;save();shLook();if(view==='set')renderSet();if(view==='brain')renderBrain();}

function shName(){return (S.settings.userName||'').trim();}
function shGreeting(){
  const h=new Date().getHours(), g=h<5?'夜深了':h<11?'早安':h<18?'午安':'晚安', n=shName();
  return g+(n?'，'+esc(n):'');
}
function shLesson(){return Math.min(MAX_LN,Math.max(1,S.settings.curLesson||MAX_LN));}
function shLessonProgress(ln){
  const ws=WORDS.filter(w=>w.l===ln&&!isName(w)); let started=0;
  ws.forEach(w=>{if(MODES.some(m=>{const c=S.cards[cardId(w.id,m)];return c&&c.st!==undefined;}))started++;});
  return {started,total:ws.length};
}
/* each tab opens where he is: Drill on the lesson named (at the start, the one whose test is nearest), Grammar on the one class is on, the Brain,
   the Library and the pattern pairs on its book. At every start, and when he says himself where he is */
function shTabsAt(drill){const l=shLesson();drillLesson=drill||l;gramLesson=l;brainScope=libBook=WP.book=bookOf(l);}
function shSetLesson(v){
  v=Math.min(MAX_LN,Math.max(1,v|0)); S.settings.curLesson=v; shTabsAt(v);
  ksStart(); save(); shCourse(); if(view==='home')renderHome(); if(view==='set')renderSet();
}
/* ---------- the first run: a device with no deck (js/boot.js, bootFresh) ---------- */
const WELCOME={ln:1,known:false,name:''};
function shWelcome(){
  const ln=WELCOME.ln, m=shHost();
  m.innerHTML=`<div class="modal-card mid" id="shWelcomeCard">
    <div class="sheet-h"><b>Welcome to 字卡</b></div>
    <div class="small muted" style="margin:-4px 0 12px">Flashcards for <i>A Course in Contemporary Chinese</i>, timed so that each word comes back just before you would forget it. Two things to set; both can be changed later.</div>
    <div class="frow"><label for="shWelName">Your name</label><input id="shWelName" class="myin" value="${esc(WELCOME.name).replace(/"/g,'&quot;')}" placeholder="Shown in the greeting" autocomplete="off" oninput="WELCOME.name=this.value"></div>
    <div class="frow"><label>Your class is on</label>${lessonPick(ln,'WELCOME.ln=v;shWelcome()')}</div>
    <div style="font-size:var(--fs2);font-weight:600;margin-bottom:12px">${esc(LESSON_TITLES[ln]||'')}</div>
    ${ln>1?`<div class="set-row" style="padding:0 0 12px"><div><b>I know the lessons before this one</b><div class="d">their words skip learning and come back for a check in about three weeks</div></div>
      <button class="tgl ${WELCOME.known?'on':''}" onclick="WELCOME.known=!WELCOME.known;shWelcome()" aria-label="I know the lessons before this one"><i></i></button></div>`:''}
    <button class="btn big" onclick="shWelcomeDone()">Start with Book ${bookOf(ln)} · Lesson ${lnInBook(ln)}</button>
    <div class="small muted" style="text-align:center;margin-top:12px"><span class="link" onclick="shWelcomeLink()">I already use 字卡 on another device</span></div>
  </div>`;
  m.style.display='flex';
}
/* the lesson's words are open at once, so there is something to study */
function shWelcomeDone(){
  const ln=Math.min(MAX_LN,Math.max(1,WELCOME.ln|0)), name=WELCOME.name.trim();
  if(name)S.settings.userName=name;
  S.settings.curLesson=ln; shTabsAt(ln);
  delete S.settings.welcome;
  /* the term is the rest of this book, with no dates; its first set is open at once, so there is something to study */
  S.term=tmBlank(ln,bookRange(bookOf(ln))[1]); S.term.lessons[ln].o1=tmToday(); S.term.live=ln;
  /* after the term is set, so that the lessons before it are not taken for term lessons: no rung is written on their cards */
  if(WELCOME.known)for(let l=1;l<ln;l++)(LESSON_WORDS[l]||[]).forEach(w=>markKnown(w.id));
  save();
  shClose(); go('home');
}
/* someone with a deck on another device: straight to the sync code on Today */
function shWelcomeLink(){shClose();go('home');const i=document.getElementById('homeCodeInp');if(i){try{i.scrollIntoView({block:'center'});}catch(e){}i.focus();}}
/* the links to the first learner's own notes show only on decks from before the clean first run (no `born`), or where switched on */
function linksOn(){return !S.settings.born||!!S.settings.notion;}

function shHost(){let m=document.getElementById('shSheet');if(!m){m=document.createElement('div');m.id='shSheet';m.className='modal';
  document.body.appendChild(m);shGuard(m,shClose);}if(m.style.display!=='flex')toastOff();return m;}
/* the one sheet, brought in front of another sheet that is open (the dictionary's own): a sheet opened from inside
   the dictionary is seen at once, and closing it shows the dictionary again */
function shFront(){const m=shHost();if(m.nextElementSibling)document.body.appendChild(m);return m;}
/* however the sheet goes (✕, Esc, a tap outside, a pull down), the tone coach in it lets go of the microphone and of the keys (js/tone.js) */
function shClose(){if(TC.host)tcLeave();const m=document.getElementById('shSheet');if(m){m.style.display='none';m.innerHTML='';}}
/* a question with two answers, as a sheet: resolves to true or false (closed without an answer, nothing goes on). The words are the app's own, never a deck's */
function shAsk(title,text,yes,no){
  return new Promise(ok=>{
    const m=shHost(), done=y=>{shClose();ok(y);};
    m.innerHTML=`<div class="modal-card mid"><div class="sheet-h"><b>${title}</b></div><p class="small">${text}</p>
      <div class="row sask" style="gap:8px;margin:12px 0"><button class="btn" type="button">${yes}</button><button class="btn ghost" type="button">${no}</button></div></div>`; m.style.display='flex';
    const b=m.querySelectorAll('.sask button'); b[0].onclick=()=>done(true); b[1].onclick=()=>done(false);
  });
}
function shCourse(){
  const ln=shLesson(), b=bookAt(ln), p=shLessonProgress(ln), m=shHost();
  const pct=p.total?Math.round(100*p.started/p.total):0;
  m.innerHTML=`<div class="modal-card">
    <div class="sheet-h"><b>Where you are</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div>
    <div class="frow"><label>Your class is on</label>${lessonPick(ln,'shSetLesson(v)')}</div>
    <div style="font-size:var(--fs2);font-weight:600">${esc(LESSON_TITLES[ln]||'')}</div>
    <div class="small muted" style="margin:2px 0 8px">Book ${b.n} · Lesson ${lnInBook(ln)} · ${p.started} of ${p.total} words started</div>
    <div class="sbar" style="margin-bottom:12px"><i style="width:${pct}%"></i></div>
    <div class="row" style="gap:8px;margin-bottom:16px">
      <button class="btn sm ghost" ${ln<=1?'disabled':''} onclick="shSetLesson(${ln-1})">← Previous lesson</button>
      <button class="btn sm" ${ln>=MAX_LN?'disabled':''} onclick="shSetLesson(${ln+1})">Class moved on →</button>
    </div>
    <div class="small muted" style="margin-bottom:12px">Where drills, the Library and grammar open. It follows the term schedule (Settings → Term schedule); a lesson chosen here holds until the schedule moves on.${ln>=MAX_LN?' Book '+b.n+' · Lesson '+lnInBook(ln)+' is the last lesson in the app so far.':''}</div>
    <div class="frow"><label for="shNameIn">Your name</label><input id="shNameIn" class="myin" value="${esc(shName()).replace(/"/g,'&quot;')}" placeholder="Shown in the greeting" autocomplete="off"
      onchange="S.settings.userName=this.value.trim();save();if(view==='home')renderHome();"></div>
    <button class="btn big" onclick="shClose()">Done</button>
  </div>`;
  m.style.display='flex';
}

/* ---------- top bar and tab icons ---------- */
function shTabIcons(){
  document.querySelectorAll('.tabs button').forEach(b=>{
    if(b.querySelector('.ti'))return;
    b.insertAdjacentHTML('afterbegin',SVG(ICON[TAB_ICON[b.id]]||ICON.more,'ti'));
  });
}

/* the Library, opened at one lesson */
/* a lesson, from anywhere that names one: the Library at its book, and the lesson's sheet over it (js/library.js) */
function shOpenLesson(ln){try{libBook=bookOf(ln);}catch(e){}go('lib');libLessonSheet(ln);}
/* ---------- the keys, shown once (v75) ---------- */
/* The small key line under a card (.kbh) shows until a key is first used in a sitting, a drill or a sheet quiz on
   this device; then it stays hidden there. Touch screens never show it (css). */
function shKbhInit(){try{if(localStorage.getItem('zika_kbh'))document.documentElement.dataset.kbh='seen';}catch(e){}}
function shKbhSeen(e){
  if(e.metaKey||e.ctrlKey||e.altKey||!/^([1-6]|Enter| )$/.test(e.key))return;
  if(!document.querySelector('.kbh'))return;
  const tg=e.target; if(tg&&/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))return;
  try{localStorage.setItem('zika_kbh','1');}catch(x){}
  document.documentElement.dataset.kbh='seen';
}
/* a quiz in a sheet turns over in place: its card keeps its element (and so does not replay the sheet's entry), only
   what is inside it changes */
function shCard(m,html){const c=m.firstElementChild;if(m.style.display==='flex'&&c&&c.classList.contains('modal-card')&&c.classList.contains('lvsheet'))c.innerHTML=html;else m.innerHTML=`<div class="modal-card lvsheet">${html}</div>`;}
/* keys in a sheet that holds a quiz (which is right?, which reading?): 1–4 choose, Enter or space goes on */
function shSheetKey(e){
  const m=document.getElementById('shSheet'); if(!m||m.style.display!=='flex'||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
  const tg=e.target; if(tg&&/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))return;
  const opts=[...m.querySelectorAll('.lvq button')]; if(!opts.length&&!m.querySelector('.lvq-score'))return;
  if(/^[1-4]$/.test(e.key)){const b=opts[+e.key-1];if(b&&!b.disabled){e.preventDefault();e.stopImmediatePropagation();b.click();}return;}
  if(e.key==='Enter'||e.key===' '){const b=m.querySelector('.btn.big');if(b){e.preventDefault();e.stopImmediatePropagation();b.click();}}
}
/* ============ v77: less on every page, and more of it answers a tap (docs/design.md, "The five rules") ============ */

/* ---------- what this device remembers about the interface ---------- */
/* Which Brain view was last open, which explanations have been read: small things kept in this browser only, under
   their own key, never in the deck and never synced. shUi('k') reads, shUi('k',v) writes, shUi('k',null) forgets. */
const UI={v:null};
function shUi(k,val){
  if(!UI.v){try{UI.v=JSON.parse(store.getItem('zika_ui')||'{}')||{};}catch(e){UI.v={};}}
  if(arguments.length<2)return UI.v[k];
  if(val===undefined||val===null)delete UI.v[k]; else UI.v[k]=val;
  try{store.setItem('zika_ui',JSON.stringify(UI.v));}catch(e){}
  return val;
}

/* ---------- one sheet ---------- */
/* Every sheet is a .modal host holding one .modal-card. The stylesheet makes it slide up from the bottom on a phone
   and an upright tablet, and sit as a panel at the side on a wide screen. shGuard gives a host what they all share:
   a tap outside closes it, a pull down from its top closes it, the page behind neither scrolls nor jumps while it is
   up, and it slides in once when it opens (not again each time what is inside it is painted). `close` is the host's
   own way to close; a host with none (the sync choice) can only be answered. */
function shSheetLow(){return !(window.matchMedia&&matchMedia('(min-width:1000px)').matches);}
/* a question is up (the welcome): a sheet marked .mid, closed only by its own buttons, not by a tap outside, a pull, Escape or a tab change */
function shAsking(){const s=document.getElementById('shSheet');return !!(s&&s.style.display==='flex'&&s.querySelector('.modal-card.mid'));}
function shGuard(m,close){
  if(m.dataset.g)return m; m.dataset.g='1';
  const scroller=el=>{for(let n=el;n&&n!==m&&n.nodeType===1;n=n.parentElement){if(n.scrollHeight>n.clientHeight+1){const oy=getComputedStyle(n).overflowY;if(oy==='auto'||oy==='scroll')return n;}}return null;};
  const ask=()=>!!m.querySelector('.modal-card.mid');      /* a question that must be answered: only its buttons close it */
  if(close)m.addEventListener('click',e=>{if(e.target===m&&!ask())close();});
  /* the wheel and the finger move the sheet's own scroll, never the page under it */
  m.addEventListener('wheel',e=>{const s=scroller(e.target);if(!s||(e.deltaY<0?s.scrollTop<=0:s.scrollTop+s.clientHeight>=s.scrollHeight-1))e.preventDefault();},{passive:false});
  let y0=null,x0=0,drag=false,card=null,scr=null;
  m.addEventListener('touchstart',e=>{y0=null;drag=false;if(e.touches.length!==1)return;card=m.querySelector('.modal-card');y0=e.touches[0].clientY;x0=e.touches[0].clientX;scr=scroller(e.target);},{passive:true});
  m.addEventListener('touchmove',e=>{
    if(y0===null||!card)return; const dy=e.touches[0].clientY-y0, dx=e.touches[0].clientX-x0;
    if(!drag){
      if(Math.abs(dy)<8&&Math.abs(dx)<8)return;
      if(Math.abs(dx)>Math.abs(dy)){y0=null;return;}                    /* sideways: a row of chips, a range */
      const top=!scr||scr.scrollTop<=0, end=!scr||scr.scrollTop+scr.clientHeight>=scr.scrollHeight-1;
      if(close&&!ask()&&dy>0&&top&&shSheetLow()&&!e.target.closest('input,textarea,select,canvas'))drag=true;
      else if(dy>0?top:end){e.preventDefault();return;}                 /* nothing of the sheet's left to scroll: the page stays put */
      else{y0=null;return;}                                             /* the sheet scrolls itself */
    }
    e.preventDefault(); card.style.transition='none'; card.style.transform='translateY('+Math.max(0,dy)+'px)';
  },{passive:false});
  const end=e=>{if(drag&&card){const dy=(e.changedTouches&&e.changedTouches[0]?e.changedTouches[0].clientY:y0)-y0;card.style.transition='';card.style.transform='';if(dy>90&&e.type==='touchend')close();}y0=null;drag=false;};
  m.addEventListener('touchend',end); m.addEventListener('touchcancel',end);
  let was=false;
  try{new MutationObserver(()=>{const on=m.style.display==='flex'; if(on&&!was&&animOn()){m.classList.add('opening');const off=()=>m.classList.remove('opening');m.addEventListener('animationend',off,{once:true});setTimeout(off,400);} was=on;}).observe(m,{attributes:true,attributeFilter:['style']});}catch(e){}
  return m;
}
/* paint the screen that is showing again, where it is: after a sheet changed something the page behind shows */
/* bring an element to the top of the page, clear of what stays fixed above it (the top bar; on a tablet the tab row) */
function shScrollTop(el){
  if(!el)return; let top=0;
  document.querySelectorAll('.mast,.tabs').forEach(b=>{const r=b.getBoundingClientRect(), cs=getComputedStyle(b);
    const at=cs.position==='sticky'?parseFloat(cs.top)||0:cs.position==='fixed'?r.top:null;   /* where it stays once the page moves */
    if(at!==null&&at<120&&at+r.height>top)top=at+r.height;});
  window.scrollTo(0,Math.max(0,el.getBoundingClientRect().top+window.scrollY-top-8));
}
function shRepaint(){
  try{const f={home:renderHome,drill:renderDrill,gram:renderGram,brain:renderBrain,lib:renderLib,set:renderSet,catch:renderCatch,my:renderMy}[view]; if(f)f(); }catch(e){}
}

/* ---------- "?" : a page explains itself in a sheet, not on the page (rule 2) ---------- */
/* shAbout(key,title,html) gives a block its "?" (.q, for beside the heading) and, the first time this device shows
   that block, the same words on the page with "Got it" under them (.note, for under the heading; '' ever after).
   A device that already had a deck when v77 arrived has read them all. */
const HELP={}, HELP_UP=new Set();
function shHelpInit(){if(shUi('help')===undefined)shUi('help',localEmpty()?{}:{all:1});}
function shHelpNew(key){const s=shUi('help')||{};return !s.all&&!s[key];}
function shHelpSeen(key){const s=shUi('help')||{};if(s.all||s[key])return;s[key]=1;shUi('help',s);}
function shHelpLeave(){HELP_UP.forEach(shHelpSeen);HELP_UP.clear();}
function shAbout(key,title,html){
  HELP[key]={t:title,h:html};
  const q=`<button class="qm" type="button" onclick="event.stopPropagation();shHelpOpen('${key}')" title="what this is" aria-label="about: ${esc(title)}">?</button>`;
  let note=''; if(shHelpNew(key)){HELP_UP.add(key);note=`<div class="hnote"><div class="helpb">${html}</div><button class="btn sm ghost" type="button" onclick="shHelpSeen('${key}');HELP_UP.delete('${key}');shRepaint()">Got it</button></div>`;}
  return {q,note};
}
function shHelpOpen(key){
  const h=HELP[key]; if(!h)return; const m=shHost();
  m.innerHTML=`<div class="modal-card helpsheet"><div class="sheet-h"><b>${esc(h.t)}</b><button class="xbtn" onclick="shClose()" aria-label="close">✕</button></div><div class="helpb">${h.h}</div></div>`;
  m.style.display='flex'; shHelpSeen(key);
}

/* ---------- a row is a row (rule 3) ---------- */
/* One row of a list: a mark (a ring, a state), its text, at most one control, and a tap that opens its sheet.
   o: {on: the js a tap runs, mark, t: its text, d: one line under it, ctl: its one control, r: what stands at the
   right (a count; '›' when left out), cls}. t, d, mark, ctl and r are html. */
function shRow(o){
  return `<div class="rw${o.cls?' '+o.cls:''}"${o.on?` role="button" tabindex="0" onclick="${o.on}"`:''}>${o.mark?`<span class="rw-m">${o.mark}</span>`:''}<span class="rw-b"><b>${o.t}</b>${o.d?`<span class="d">${o.d}</span>`:''}</span>${o.ctl||''}${o.r!==undefined?(o.r?`<span class="rw-r">${o.r}</span>`:''):o.on?'<span class="rw-r">›</span>':''}</div>`;
}
/* Enter or space on a row does what a tap does */
function shRowKey(e){
  if(e.key!=='Enter'&&e.key!==' ')return; const t=e.target;
  if(!t||!t.matches||!t.matches('[role=button][tabindex]')||t.hasAttribute('onkeydown')||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
  e.preventDefault(); e.stopImmediatePropagation(); t.click();
}
/* ---------- settings live in Settings (rule 4) ---------- */
/* the small gear on a block's heading: it opens Settings at the card that holds that block's settings */
function shGear(id,what){return `<button class="gearb" type="button" onclick="event.stopPropagation();setOpen('${id}')" title="settings for ${esc(what)}" aria-label="settings for ${esc(what)}">${SVG(ICON.set)}</button>`;}
/* the chosen filters, each a chip that a tap takes away: list of {t: its text, off: the js that removes it} */
function shChips(list){return list.length?'<div class="fchips">'+list.map(c=>`<button class="fchip" type="button" onclick="${c.off}" aria-label="remove the filter ${esc(c.t)}">${c.h||esc(c.t)}<i>✕</i></button>`).join('')+'</div>':'';}

/* ---------- swipes: right for "wrote it", left for "missed", up for "shaky" ---------- */
/* A grade button says which swipe presses it: data-sw="r", "l" or "u". While such buttons show, the card (.stage,
   .qbox, .swcard) follows the finger; let go far enough and the button is pressed, short of that the card goes back.
   A swipe is only ever a press of a button that is on screen, so it can do nothing the buttons cannot. Up counts
   only when the page has no further to scroll. A plain tap on a review card still shows its answer. */
const SP={on:false,card:null,x:0,y:0,t:0,dir:'',tap:false};
function spBtn(k){return [...document.querySelectorAll('[data-sw="'+k+'"]')].find(b=>!b.disabled&&b.getClientRects().length)||null;}
function spStart(e){
  SP.on=false; SP.tap=false; if(e.touches.length!==1)return;
  const card=e.target.closest('.stage,.qbox,.swcard'); if(!card||e.target.closest('.wqbox,button,a,input,textarea,select,canvas,.modal'))return;
  if(PD.pen&&card.querySelector('.pd'))return;   /* the hand that holds the Pencil lies on the card */
  SP.tap=view==='rev'&&!!e.target.closest('#vRev .stage')&&!!(cur||(TS.on&&TS.cur))&&!card.querySelector('.pd');
  SP.on=true; SP.card=card; SP.x=e.touches[0].clientX; SP.y=e.touches[0].clientY; SP.t=Date.now(); SP.dir='';
}
function spMove(e){
  if(!SP.on)return; const dx=e.touches[0].clientX-SP.x, dy=e.touches[0].clientY-SP.y;
  if(!SP.dir){
    if(Math.abs(dx)<10&&Math.abs(dy)<10)return;
    if(!spBtn('r')&&!spBtn('l')&&!spBtn('u')){SP.on=false;return;}          /* no answer showing: nothing to swipe */
    if(Math.abs(dx)>Math.abs(dy)*1.2)SP.dir='x';
    else if(dy<0&&spBtn('u')&&window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-2)SP.dir='u';
    else{SP.on=false;return;}                                               /* the page scrolls */
    SP.card.classList.add('swiping');
  }
  if(e.cancelable)e.preventDefault();
  const c=SP.card;
  if(SP.dir==='x'){c.style.transform='translateX('+dx+'px) rotate('+(dx/45).toFixed(2)+'deg)';c.dataset.swing=Math.abs(dx)<70?'':dx>0?'r':'l';}
  else{c.style.transform='translateY('+Math.min(0,dy)+'px)';c.dataset.swing=dy>-70?'':'u';}
}
function spEnd(e){
  if(!SP.on)return; SP.on=false; const t=e.changedTouches&&e.changedTouches[0]; if(!t)return;
  const dx=t.clientX-SP.x, dy=t.clientY-SP.y, dt=Date.now()-SP.t, c=SP.card;
  if(!SP.dir){   /* a tap on a review card shows its answer */
    if(SP.tap&&e.type==='touchend'&&Math.abs(dx)<12&&Math.abs(dy)<12&&dt<400){const sit=TS.on&&!!TS.cur;if(!(sit?TS.revealed:revealed)){sit?tmSitReveal():reveal();}}
    return;
  }
  const k=e.type!=='touchend'?'':SP.dir==='x'?(Math.abs(dx)>=70?(dx>0?'r':'l'):''):(dy<=-70?'u':''), b=k&&spBtn(k);
  c.classList.remove('swiping'); delete c.dataset.swing;
  if(!b){c.style.transform='';return;}
  try{store.setItem('zika_swh','1');document.documentElement.dataset.swh='seen';}catch(x){}
  const press=()=>{c.style.transform='';c.classList.remove('swout');if(b.isConnected)b.click();};
  if(!animOn()){press();return;}
  c.classList.add('swout'); c.style.transform=k==='u'?'translateY(-60%)':'translateX('+(k==='r'?'':'-')+'110%) rotate('+(k==='r'?6:-6)+'deg)';
  setTimeout(press,140);
}
function spInit(){
  try{if(store.getItem('zika_swh'))document.documentElement.dataset.swh='seen';}catch(e){}
  document.addEventListener('touchstart',spStart,{passive:true});
  document.addEventListener('touchmove',spMove,{passive:false});
  document.addEventListener('touchend',spEnd); document.addEventListener('touchcancel',spEnd);
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
