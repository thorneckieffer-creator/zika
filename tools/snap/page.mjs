/* What a page gets before the app loads when a tool drives it: a clock that moves only when told, a seeded Math.random, no
   network, a stand-in for the Firebase SDK (fakeCloud), the ways to touch and press, and what is read back after every
   step (CAPTURE). Shared by the harness (tools/snap.mjs, Chrome) and the WebKit check (tools/webkit.mjs). */
/* phone, the iPad on its side, and (only where a scenario asks for it) the iPad upright */
/* `side` is his iPad 10 on its side with Safari's bars (1180 × 796): only a scenario that names it runs at it */
/* `short` is the same with 56 px less (larger text, a second bar): where the day's answer has to show fewer usage phrases to fit (tmSitFit, v81) */
export const SIZES = { phone: { width: 390, height: 844, mobile: true }, tablet: { width: 1180, height: 820, mobile: false }, upright: { width: 820, height: 1180, mobile: true }, side: { width: 1180, height: 796, mobile: false }, short: { width: 1180, height: 740, mobile: false } };
/* The moment every scenario starts at: a Friday morning in Taipei. */
export const T0 = Date.parse('2026-11-20T09:30:00+08:00');

/* ---------- what runs in the page before the app does ---------- */
export const prelude = (t0, storage) => `(() => {
  window.__errors = [];
  /* a clock that moves only when the scenario says so */
  /* a reload within a scenario is the same device a moment later: the clock carries on and storage is not seeded again */
  const again = (() => { try { return sessionStorage.getItem('__harness'); } catch (e) { return null; } })();
  const RealDate = Date; let now = again ? +again : ${t0};
  class FakeDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return now; } }
  window.Date = FakeDate;
  window.__now = () => now;
  /* Timers follow that clock too, so a toast lasts the same number of steps in every run. A timer of under 50 ms
     stays real (and the recording waits for it); anything longer, and every interval, fires when the scenario's
     clock passes it: __tick(ms) moves the clock and runs what came due on the way, in order. */
  const realST = window.setTimeout.bind(window), realCT = window.clearTimeout.bind(window), realCI = window.clearInterval.bind(window);
  window.__realSetTimeout = realST; window.__realSetInterval = window.setInterval.bind(window); window.__busy = 0;
  let tid = 1e9; const timers = new Map(), shorts = new Map();
  window.setTimeout = (fn, ms, ...args) => {
    if (typeof fn !== 'function') return realST(fn, ms);
    if (!(ms >= 50)) { let open = true; const close = () => { if (open) { open = false; window.__busy--; } }; window.__busy++;
      const id = realST(() => { shorts.delete(id); close(); fn(...args); }, ms); shorts.set(id, close); return id; }
    timers.set(++tid, { due: now + ms, fn, args }); return tid; };
  window.clearTimeout = id => { if (timers.delete(id)) return; const close = shorts.get(id); if (close) { close(); shorts.delete(id); } realCT(id); };
  window.setInterval = (fn, ms, ...args) => { timers.set(++tid, { due: now + Math.max(50, ms || 0), fn, args, every: Math.max(50, ms || 0) }); return tid; };
  window.clearInterval = id => { if (!timers.delete(id)) realCI(id); };
  window.__run = until => { let guard = 0, fired = 0;
    while (guard++ < 3000) { let best = null, bid = 0; for (const [id, t] of timers) if (t.due <= until && (!best || t.due < best.due)) { best = t; bid = id; }
      if (!best) break; if (best.due > now) now = best.due;
      if (best.every) best.due = now + best.every; else timers.delete(bid);
      fired++; try { best.fn(...best.args); } catch (e) { window.__errors.push('timer: ' + (e && e.message || e)); } }
    if (until > now) now = until; try { sessionStorage.setItem('__harness', String(now)); } catch (e) {} return fired; };
  window.__setNow = t => { if (t > now) window.__run(t); else now = t; }; window.__tick = ms => window.__run(now + ms);
  /* a finger and a key, for the scenarios: __swipe(el, dx, dy) drags a finger across el and lets go; __hold(el) puts a
     finger down on it and gives back {x, y, move(x, y), up(x, y)} (tick the clock in between); __key(key, el) presses a key
     on el, or on whatever has the focus */
  /* (WebKit on a Mac has no way to build a Touch: there the event is a plain one that carries the same lists) */
  const touchAt = (el, type, x, y) => { const at = { identifier: 1, target: el, clientX: x, clientY: y, pageX: x + scrollX, pageY: y + scrollY }, off = type === 'touchend' || type === 'touchcancel';
    let t, ev; try { t = new Touch(at); ev = new TouchEvent(type, { bubbles: true, cancelable: true, composed: true, touches: off ? [] : [t], targetTouches: off ? [] : [t], changedTouches: [t] }); }
    catch (e) { ev = new Event(type, { bubbles: true, cancelable: true, composed: true }); for (const [k, v] of [['touches', off ? [] : [at]], ['targetTouches', off ? [] : [at]], ['changedTouches', [at]]]) Object.defineProperty(ev, k, { value: v }); }
    return el.dispatchEvent(ev); };
  window.__swipe = (el, dx, dy, steps = 6) => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 120); touchAt(el, 'touchstart', x, y);
    for (let i = 1; i <= steps; i++) touchAt(el, 'touchmove', x + dx * i / steps, y + dy * i / steps); touchAt(el, 'touchend', x + dx, y + dy); };
  window.__hold = (el, dxIn) => { const r = el.getBoundingClientRect(), x = r.left + (dxIn === undefined ? r.width / 2 : dxIn), y = r.top + r.height / 2; touchAt(el, 'touchstart', x, y);
    return { x, y, move: (nx, ny) => touchAt(document.elementFromPoint(nx, ny) || el, 'touchmove', nx, ny), up: (nx, ny) => touchAt(el, 'touchend', nx === undefined ? x : nx, ny === undefined ? y : ny) }; };
  window.__key = (key, el) => { const t = el || (document.activeElement && document.activeElement !== document.body ? document.activeElement : document);
    return t.dispatchEvent(new KeyboardEvent('keydown', { key, code: key === ' ' ? 'Space' : key, bubbles: true, cancelable: true })); };
  /* a seeded Math.random (mulberry32), and the browser's source of secrets drawing from it: a new sync code is the same in every run */
  crypto.getRandomValues = a => { for (let i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256); return a; };
  let seed = 12345;
  Math.random = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  window.__seed = n => { seed = n; };
  /* no service worker, no speech, no surprises from the outside world */
  try { Object.defineProperty(navigator, 'serviceWorker', { value: { register: () => new Promise(() => {}), getRegistration: () => Promise.resolve(undefined), getRegistrations: () => Promise.resolve([]), addEventListener() {}, ready: new Promise(() => {}), controller: null }, configurable: true }); } catch (e) {}
  try { window.speechSynthesis.speak = () => {}; window.speechSynthesis.getVoices = () => []; } catch (e) {}
  try { HTMLMediaElement.prototype.play = function () { return Promise.resolve(); }; } catch (e) {}
  try { navigator.vibrate = () => false; } catch (e) {}
  window.confirm = () => true; window.alert = () => {}; window.prompt = () => null; window.print = () => {}; window.open = () => null;
  try { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('no microphone in the harness', 'NotAllowedError')); } catch (e) {}
  try { navigator.clipboard.writeText = () => Promise.resolve(); navigator.clipboard.readText = () => Promise.resolve(''); } catch (e) {}
  try { delete window.showSaveFilePicker; delete window.showOpenFilePicker; } catch (e) {}
  /* requests in flight, so a recording waits for what the page is still loading */
  /* IndexedDB requests in flight (the backup handle and the copies of the deck are read from there at start-up) */
  window.__idb = 0;
  try { const track = (proto, name) => { const real = proto[name]; proto[name] = function () { const r = real.apply(this, arguments); window.__idb++; let open = true; const fin = () => { if (open) { open = false; window.__idb--; } };
      r.addEventListener('success', fin); r.addEventListener('error', fin); r.addEventListener('blocked', fin); return r; }; };
    track(IDBFactory.prototype, 'open'); for (const n of ['get', 'getAll', 'put', 'delete']) track(IDBObjectStore.prototype, n); } catch (e) {}
  window.__pending = new Set();
  const realFetch = window.fetch; window.fetch = function (u) { const tag = String(u && u.url || u).slice(0, 80); window.__pending.add(tag); window.__busy++; const done = () => { window.__busy--; window.__pending.delete(tag); }; return realFetch.apply(this, arguments).then(r => {
      for (const m of ['text', 'json', 'arrayBuffer', 'blob']) { const read = r[m].bind(r); r[m] = () => { window.__busy++; return read().finally(() => { window.__busy--; }); }; }   /* busy until the body has been read too */
      done(); return r; }, e => { done(); throw e; }); };
  /* the monkey: one random tap, choice, keystroke or typed word, chosen by its own seeded generator */
  let ms = 1; const mrand = () => { ms |= 0; ms = ms + 0x6D2B79F5 | 0; let t = Math.imul(ms ^ ms >>> 15, 1 | ms); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const DANGER = /reset|erase|wipe|cpPutBack|cpSave|importData|exportData|fbUnlink|fbNewCode|fbSetCode|fbPullNow|bkForget|bkChoose|bkGrant|appRefresh|location\.|reload|print|download|preloadOffline|snapRestore|confDownload|fbCopy|fbPaste|checkForUpdate|shareDeck/i;
  const KEYS = [' ', '1', '2', '3', '4', 'Enter', 'Escape', 'ArrowRight', 'ArrowLeft', 'u', 'z', 'h'];
  const WORDS_TO_TYPE = ['學', '好', 'ni', 'tea', '吃飯', 'xué', '沒差', '垃圾'];
  let tried = {};
  window.__monkeySeed = n => { ms = n; tried = {}; };
  window.__monkey = (scope, noKeys) => {
    const pick = a => a[Math.floor(mrand() * a.length)];
    const within = scope ? [...document.querySelectorAll(scope)].filter(e => e.getClientRects().length) : [document];
    if (!within.length) return 'RESTART (the screen is gone)';
    if (!noKeys && mrand() < 0.12) { const k = pick(KEYS); const t = document.activeElement && document.activeElement !== document.body ? document.activeElement : document;
      t.dispatchEvent(new KeyboardEvent('keydown', { key: k, code: k === ' ' ? 'Space' : k, bubbles: true, cancelable: true })); return 'key ' + JSON.stringify(k); }
    const els = within.flatMap(r => [...r.querySelectorAll('button,[onclick],summary,select,input,textarea,[role=button]')]).filter(e => {
      if (e.disabled || !e.getClientRects().length || e.closest('[hidden]')) return false;
      if (e.type === 'file') return false;
      const sig = (e.getAttribute('onclick') || '') + ' ' + (e.id || '') + ' ' + (e.getAttribute('onchange') || '');
      return !DANGER.test(sig) && !/^(reset|erase|unlink|forget|delete everything)/i.test((e.textContent || '').trim());
    });
    if (!els.length) return 'RESTART (nothing to tap)';
    /* prefer what has been tried least: a control's signature is its handler with digits blanked, so the 40 rows of a list count as one.
       (A My-words or topic id made since v67 has the device in it, 'uz9q79vcb-3'; it is read as 'u3' first, so such a row counts with the others.) */
    const sigOf = e => (e.tagName + '|' + (e.getAttribute('onclick') || e.getAttribute('onchange') || e.getAttribute('oninput') || e.id || (e.textContent || '').trim().slice(0, 24))).replace(/'([ut])[0-9A-Za-z]+-(\\d+)'/g, "'$1$2'").replace(/\\d+/g, '#').slice(0, 80);
    const wts = els.map(e => 1 / Math.pow(1 + (tried[sigOf(e)] || 0), 2)); let roll = mrand() * wts.reduce((a, b) => a + b, 0), at = 0;
    while (at < els.length - 1 && (roll -= wts[at]) > 0) at++;
    const e = els[at]; tried[sigOf(e)] = (tried[sigOf(e)] || 0) + 1;
    const label = (e.tagName + ' ' + (e.getAttribute('onclick') || e.getAttribute('onchange') || e.id || '') + ' ' + (e.textContent || '').trim().replace(/\\s+/g, ' ')).slice(0, 90);
    if (e.tagName === 'SELECT') { if (e.options.length) { e.selectedIndex = Math.floor(mrand() * e.options.length); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); } return 'choose ' + label; }
    if (e.tagName === 'TEXTAREA' || (e.tagName === 'INPUT' && !/checkbox|radio|range|button|submit/.test(e.type))) {
      if (e.type === 'number') e.value = String(1 + Math.floor(mrand() * 20)); else if (e.type === 'date') e.value = '2026-12-0' + (1 + Math.floor(mrand() * 8)); else e.value = pick(WORDS_TO_TYPE);
      e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true }));
      if (mrand() < 0.3) e.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); return 'type ' + label; }
    if (e.tagName === 'INPUT' && e.type === 'range') { e.value = String(+e.min + mrand() * ((+e.max || 100) - (+e.min || 0))); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); return 'slide ' + label; }
    e.click(); return 'tap ' + label;
  };
  /* links that lead out of the app go nowhere */
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); if (a && (a.target === '_blank' || /^https?:/.test(a.getAttribute('href')))) e.preventDefault(); }, true);
  window.addEventListener('error', e => window.__errors.push('error: ' + (e.message || e)));
  window.addEventListener('unhandledrejection', e => window.__errors.push('rejection: ' + ((e.reason && e.reason.message) || e.reason)));
  const store = ${JSON.stringify(storage || {})};
  if (!again) try { for (const k in store) localStorage.setItem(k, typeof store[k] === 'string' ? store[k] : JSON.stringify(store[k])); sessionStorage.setItem('__harness', String(now)); } catch (e) {}
  /* stillness: animations and transitions off, so a screenshot is the same picture every time */
  document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.id = '__still';
    st.textContent = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important;scroll-behavior:auto!important} svg:has([clip-path]),.qrbox svg{visibility:hidden!important}'; document.head.appendChild(st); });
})();`;

/* A stand-in for the Firebase SDK, for scenarios with `cloud`. The app finds it as window.__fbSDK and never loads
   the real one. It holds one tree in memory, applies the one database rule that matters (a study_state write must
   carry a newer synced_at), and lets a scenario act as another device: __cloud.put(path, value), __cloud.other(state). */
export const fakeCloud = cloud => `(() => {
  const tree = {}, subs = [];
  /* answers arrive the way the real SDK's do: never before the page has finished loading, never in the middle of a script */
  /* …and never before what start-up reads from IndexedDB has arrived, which a real network never beats */
  const later = fn => { const go = () => { const wait = () => { if (window.__idb) window.__realSetTimeout(wait, 3); else setTimeout(fn, 1); }; window.__busy++; window.__realSetTimeout(() => { window.__busy--; wait(); }, 3); }; if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true }); };
  const at = (path, make) => { let n = tree; const ks = path.split('/').filter(Boolean); for (const k of ks.slice(0, -1)) { if (!n[k]) { if (!make) return [null, null]; n[k] = {}; } n = n[k]; } return [n, ks[ks.length - 1]]; };
  const read = path => { const [n, k] = at(path); return n && k in n ? JSON.parse(JSON.stringify(n[k])) : null; };
  const snap = path => ({ val: () => path === '.info/connected' ? C.online : read(path), exists: () => read(path) !== null });
  const tell = path => { for (const s of subs.slice()) if (path === s.path || path.startsWith(s.path + '/') || s.path.startsWith(path + '/')) later(() => { if (subs.includes(s)) s.cb(snap(s.path)); }); };
  /* the cloud outlives a reload of the page, as the real one does */
  const keep = () => { try { sessionStorage.setItem('__cloud', JSON.stringify(tree)); } catch (e) {} };
  const write = (path, v) => { const [n, k] = at(path, true); if (v === null || v === undefined) delete n[k]; else n[k] = JSON.parse(JSON.stringify(v)); keep(); tell(path); };
  let pushN = 0, authCb = null;
  const C = window.__cloud = { online: true, writes: [], updates: [], tree,
    put: write, read,
    /* another device saves: its state (an object) goes up the way the app writes it */
    other: (state, device, when) => write('rooms/' + C.code + '/study_state', { v: 18, json: JSON.stringify(state), device: device || 'iPad', device_id: 'other-device', synced_at: when || Date.now(), bytes: 1 }),
    code: ${JSON.stringify(cloud.code || '')} };
  /* The room by plain requests (cpHttp, js/copies.js): a read; one place on the condition that it is empty (if-match: null_etag, 412 when it
     is not); several paths at once, all or none, where a null takes one away. C.refuse(path, value) can say no, as the rules do; while
     C.hang is set nothing is answered. A write without the condition goes over what is there, as in the rules published today. */
  const net = window.fetch; window.fetch = (url, o) => { const m = /^https:\\/\\/zika-sync[^/]*\\/([^?]*)\\.json\\?auth=harness/.exec(String(url)); if (!m) return net(url, o); o = o || {}; const base = decodeURIComponent(m[1]);
    if (!C.online) return Promise.reject(new TypeError('Load failed'));
    if (C.hang) return new Promise((ok, no) => { C.hang.push(base); if (o.signal) o.signal.addEventListener('abort', () => no(new Error('aborted'))); });
    const answer = (status, v) => new Promise(ok => later(() => ok({ ok: status < 300, status, json: async () => v })));
    if (!o.method) { const v = read(base); return answer(200, v && /shallow=true/.test(String(url)) ? Object.fromEntries(Object.keys(v).map(k => [k, true])) : v); }
    const now = v => v && typeof v === 'object' ? (v['.sv'] === 'timestamp' ? Date.now() : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, now(x)]))) : v;
    const put = o.method === 'PUT', all = put ? [[base, now(JSON.parse(o.body))]] : Object.entries(JSON.parse(o.body)).map(([k, v]) => [base + '/' + k, now(v)]);
    if (put && (o.headers || {})['if-match'] === 'null_etag' && read(base) !== null) return answer(412);
    if (C.refuse && all.some(([p, v]) => C.refuse(p, v))) return answer(401);
    C.updates.push(all.map(([p, v]) => p.replace(/^rooms\\/[^/]+\\//, '') + (v === null ? ' gone' : ''))); all.forEach(([p, v]) => write(p, v)); return answer(204); };
  window.__fbSDK = {
    initializeApp: cfg => ({ cfg }), getDatabase: app => ({ app }), getAuth: app => ({ app, currentUser: { getIdToken: async () => 'harness' } }),
    ref: (db, path) => ({ path }),
    serverTimestamp: () => Date.now(),
    onAuthStateChanged: (auth, cb) => { authCb = cb; },
    signInAnonymously: () => new Promise(ok => later(() => { if (authCb) authCb({ uid: 'harness-uid-0001', isAnonymous: true }); ok({ user: { uid: 'harness-uid-0001' } }); })),
    onValue: (ref, cb, onErr) => { const s = { path: ref.path, cb, onErr }; subs.push(s); if (C.deny && /^rooms/.test(ref.path)) { subs.pop(); later(() => onErr && onErr(new Error('permission_denied at /' + ref.path + ': Client does not have permission'))); return () => {}; } later(() => { if (subs.includes(s)) cb(snap(ref.path)); }); return () => { const i = subs.indexOf(s); if (i > -1) subs.splice(i, 1); }; },
    get: ref => new Promise(ok => { const go = () => C.online ? ok(snap(ref.path)) : __realSetTimeout(go, 50); later(go); }),   /* without a connection it waits, as the real one does */
    set: (ref, v) => { if (!C.online) return new Promise(() => {});
      const old = read(ref.path);
      if (/\\/study_state$/.test(ref.path) && old && !(v && v.synced_at > old.synced_at)) return Promise.reject(new Error('PERMISSION_DENIED: Permission denied'));
      C.writes.push({ path: ref.path, bytes: JSON.stringify(v).length, device: v && v.device }); write(ref.path, v); return new Promise(ok => later(ok)); },
    push: (ref, v) => { write(ref.path + '/-N' + String(++pushN).padStart(6, '0'), v); return Promise.resolve({ key: '-N' + pushN }); },
  };
  const held = (() => { try { return sessionStorage.getItem('__cloud'); } catch (e) { return null; } })();
  if (held) Object.assign(tree, JSON.parse(held));
  else { ${cloud.remote ? `C.other(${cloud.remote}, 'iPad', ${cloud.remoteAt || 0} || Date.now() - 3600000);` : ''} }
})();`;

/* what is read back after every step */
export const CAPTURE = quiet => `(async () => {
  const QUIET = ${quiet};
  /* wait until the page has stopped changing (count-ups, lists painted in slices) */
  const began = performance.now(), sleep = ms => new Promise(r => window.__realSetTimeout(r, ms));
  /* let the page finish what the last action started: wait until nothing is loading and the page has stopped
     changing (count-ups, lists painted in slices), run the next second of its timers, and wait again for what they began */
  const who = []; let last = performance.now();
  const mo = new MutationObserver(ms => { last = performance.now(); for (const m of ms) { const t = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (t && who.length < 400) who.push(t.tagName + (t.id ? '#' + t.id : '') + (t.className && t.className.baseVal === undefined ? '.' + String(t.className).split(' ')[0] : '')); } });
  mo.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true });
  const still = async () => { const t0 = performance.now(); last = t0; while (true) { await sleep(15); const n = performance.now(); if ((n - last > QUIET && !window.__busy && !window.__idb) || n - t0 > 8000) return; } };
  await still(); window.__run(window.__now() + 1000); await still(); if (window.__run(window.__now() + 250)) await still();
  mo.disconnect(); window.__who = who;
  const stable = v => v && typeof v === 'object' ? (Array.isArray(v) ? v.map(stable) : Object.fromEntries(Object.keys(v).sort().map(k => [k, stable(v[k])]))) : v;
  let state = null; try { state = stable(JSON.parse(JSON.stringify(S))); } catch (e) { state = 'unreadable: ' + e.message; }
  const body = document.body.cloneNode(true);
  body.querySelectorAll('script').forEach(n => n.remove());
  /* stroke-order drawings are animated by Hanzi Writer on its own clock: record that they are there, not how far along */
  body.querySelectorAll('svg').forEach(svg => { if (svg.querySelector('[clip-path]')) svg.innerHTML = '<!-- strokes -->'; });
  /* the QR code spells out this page's address, and the harness serves from a different port every run */
  body.querySelectorAll('.qrbox svg').forEach(svg => { svg.innerHTML = '<!-- qr -->'; });
  const html = body.innerHTML.split(location.origin).join('http://app').replace(/>\\s*</g, '>\\n<').replace(/\\n\\s*\\n/g, '\\n');
  const head = [...document.head.querySelectorAll('style')].filter(s => s.id !== '__still').map(s => s.textContent.length).join(',');
  const extra = { view: typeof view === 'undefined' ? null : view, title: document.title, attrs: [...document.documentElement.attributes].map(a => a.name + '=' + a.value).sort().join(' '),
    scrollH: document.documentElement.scrollHeight, busy: window.__busy, pending: [...window.__pending].join(' '), who: [...new Set((window.__who || []).slice(-60))].join(' '), waited: Math.round(performance.now() - began), errors: window.__errors.splice(0), local: Object.fromEntries(Object.keys(localStorage).sort().filter(k => k !== 'shida_b1_fsrs_v2' && k !== 'zika_snap_v1').map(k => [k, localStorage.getItem(k).length > 400 ? 'len ' + localStorage.getItem(k).length : localStorage.getItem(k)])) };
  /* the deck as it sits in storage: the same as the one in memory unless a save is still owed or start-up wrote something else */
  try { const raw = localStorage.getItem('shida_b1_fsrs_v2'); if (raw === null) extra.stored = 'nothing stored';
    else { const parsed = JSON.parse(raw), st = JSON.stringify(stable(parsed)); extra.storedCards = Object.keys(parsed.cards || {}).length;
      if (st === JSON.stringify(state)) extra.stored = 'same as in memory';
      else { let x = 5381; for (let i = 0; i < st.length; i++) x = (x * 33 ^ st.charCodeAt(i)) >>> 0; extra.stored = 'differs from memory: ' + x.toString(16) + ' (' + st.length + ' characters)'; } } } catch (e) { extra.stored = 'unreadable'; }
  extra.early = window.__early || '';
  if (window.__cloud) { const room = (window.__cloud.tree.rooms || {})[window.__cloud.code] || {}, st = room.study_state;
    extra.cloud = { writes: window.__cloud.writes.length, held: st ? { device: st.device, synced_at: st.synced_at, cards: (() => { try { return Object.keys(JSON.parse(st.json).cards || {}).length; } catch (e) { return 'unreadable'; } })() } : null, log: Object.keys(room.sync_log || {}).length };
    extra.sync = typeof SYNC === 'undefined' ? null : { status: SYNC.status, code: SYNC.code, dirty: SYNC.dirty, at: SYNC.at, remoteAt: SYNC.remoteAt, remoteDev: SYNC.remoteDev, lastErr: SYNC.lastErr, log: SYNC.log.map(l => l.kind + ' ' + l.extra) }; }
  return JSON.stringify({ html, state, extra, head });
})()`;
