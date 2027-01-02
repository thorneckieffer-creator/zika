#!/usr/bin/env node
/* The service worker, tested for real: a copy of the app is served from a temporary folder, opened in headless
   Chrome with the worker on, and taken through what a device goes through.

     node tools/swtest.mjs

   1. First visit: the worker installs and holds every shell file.
   2. Offline: with the server stopped, the app still opens.
   3. A release: the version is bumped and one file changed; the app picks it up, runs the new version, keeps
      one shell cache, and downloads only what changed.
   4. A half-published release: the worker names a file whose content on the server is not what it expects;
      the install is refused and the device keeps running the release it has.

   5. With --from <folder holding an earlier release>: a device running that release (and its worker) is given
      this one, and must end up running it, whole, and able to open offline.

   Nothing here touches the real site or a real deck. */
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, chrome } from './lib/browser.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = mkdtempSync(join(tmpdir(), 'zika-sw-'));
/* the audio packs and the dictionary are not part of what is being tested, and they are large */
cpSync(root, dir, { recursive: true, filter: p => !/^\/(\.git|\.claude|\.snap|voice-samples|zika-v17)(\/|$)|\.pack$|\/dict\.txt$/.test(p.slice(root.length)) });

const ver = () => +/const APP_VERSION=(\d+);/.exec(readFileSync(join(dir, 'js/core.js'), 'utf8'))[1];
/* give the copy version `to`, in both places a release changes it */
const setVersion = to => { const p = join(dir, 'js/core.js'), q = join(dir, 'sw.js');
  writeFileSync(p, readFileSync(p, 'utf8').replace(/const APP_VERSION=\d+;/, `const APP_VERSION=${to};`));
  writeFileSync(q, readFileSync(q, 'utf8').replace(/const VERSION = 'zika-v\d+';/, `const VERSION = 'zika-v${to}';`)); };
const stamp = () => execFileSync(process.execPath, [join(dir, 'tools/stamp.mjs')], { stdio: 'pipe' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const results = []; const ok = (name, pass, detail = '') => { results.push(pass); console.log(`  ${pass ? '✓' : '✗'} ${name}${detail ? ' — ' + detail : ''}`); };

const log = [], hold = { path: '', ms: 0 };
let srv = await serve(dir, { log });
const port = srv.port, url = `http://127.0.0.1:${port}/index.html?sw`;
const br = await chrome();
try {
  const { targetId } = await br.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await br.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, p) => br.send(m, p, sessionId);
  await s('Page.enable'); await s('Runtime.enable');
  /* an evaluation whose page reloads under it never answers: give up on it after `ms` */
  const js = async (expr, ms = 25000) => { const r = await Promise.race([s('Runtime.evaluate', { expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true }), sleep(ms).then(() => { throw new Error('no answer from the page'); })]);
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const open = async () => { const loaded = new Promise(done => { const stop = br.on(m => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') { stop(); done(); } }); }); await s('Page.navigate', { url }); await Promise.race([loaded, sleep(15000)]); await sleep(300); };
  const until = async (expr, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await js(`return ${expr}`, 3000)) return true; } catch (e) { /* the page may be reloading */ } await sleep(200); } return false; };
  const state = () => js(`const keys = (await caches.keys()).filter(k => k.startsWith('zika-shell-')); const n = keys.length ? (await (await caches.open(keys[0])).keys()).length : 0;
    return { version: typeof APP_VERSION === 'undefined' ? null : APP_VERSION, painted: !!document.querySelector('#vHome .card'), controlled: !!navigator.serviceWorker.controller, shells: keys, held: n }`);
  const shellCount = JSON.parse(/const FILES = (\[.*\]);/.exec(readFileSync(join(dir, 'sw.js'), 'utf8'))[1]).length;

  const V = ver();   /* the release being tested */
  console.log(`1. first visit (v${V})`);
  await open();
  ok('the worker takes control', await until('navigator.serviceWorker.controller && true'));
  let st = await state();
  ok('it holds every shell file', st.shells.length === 1 && st.held === shellCount, `${st.held} of ${shellCount} in ${st.shells.join(', ')}`);
  ok('the app is painted', st.painted && st.version === V, 'v' + st.version);

  console.log('2. offline');
  await srv.close();
  await open();
  st = await state();
  ok('the app opens with the server stopped', st.painted && st.version === V);
  const errs = await js(`return performance.getEntriesByType('resource').filter(r => /\\/(js|css|data)\\//.test(r.name) && r.responseStatus && r.responseStatus !== 200).map(r => r.name)`);
  ok('every script and style came from the store', errs.length === 0, errs.join(' '));
  /* Stories (v130): the texts are fetched when the screen is first opened, so they must be in the store too */
  { const rd = await js(`if (typeof rdLoad !== 'function') return 'none'; const was = typeof READINGS === 'undefined'; const got = await rdLoad(); let n = 0; if (got) for (const l of rdLessons()) for (let i = 0; i < READINGS[l].length; i++) { RD.ln = l; drillMode = 'story'; rdOpen(i); if (RD.segs.length) n++; } drillMode = null; return { was, got, n, all: got ? Object.values(READINGS).reduce((a, b) => a + b.length, 0) : 0 }`);
    if (rd !== 'none') ok('with no connection the stories load on demand and every piece opens', rd.was && rd.got && rd.n === rd.all && rd.n > 0, `${rd.n} of ${rd.all}`); }

  console.log('3. a release');
  srv = await serve(dir, { port, log, hold });
  setVersion(V + 1); stamp();
  /* closed in the middle of it: the download is running, a word is answered, and the app and the connection are gone at once */
  { await open(); hold.path = '/js/core.js'; hold.ms = 60000;
    const at = await js(`const reg = await navigator.serviceWorker.getRegistration(); reg.update().catch(() => {}); for (let i = 0; i < 100 && !reg.installing; i++) await new Promise(r => setTimeout(r, 50));
      const wid = WORDS[0].id; rate(wid + ':rec', 3); await new Promise(r => setTimeout(r, 0)); return { installing: !!reg.installing, last: S.cards[wid + ':rec'].last, id: wid + ':rec', n: Object.keys(S.log).length }`);
    await s('Page.navigate', { url: 'about:blank' }); await sleep(300); await srv.close();          /* the app is closed, and the connection drops */
    await open(); const now = await state(), kept = await js(`return (S.cards[${JSON.stringify(at.id)}] || {}).last`);
    ok('closed while a release is downloading, and the connection lost: it opens whole, and the last answer is there', at.installing && now.painted && now.controlled && now.version === V && kept === at.last, `v${now.version}, ${kept === at.last ? 'answer kept' : 'ANSWER LOST'}`);
    hold.path = ''; srv = await serve(dir, { port, log, hold }); await open(); }
  log.length = 0;
  await js(`appRefresh(); return 1`, 3000).catch(() => { });
  ok('the page reloads into the new version', await until(`typeof APP_VERSION !== "undefined" && APP_VERSION === ${V + 1} && !!document.querySelector("#vHome .card")`, 30000));
  st = await state();
  ok('one shell cache, of the new release', st.shells.length === 1 && st.shells[0].includes(`v${V + 1}-`) && st.held === shellCount, st.shells.join(', '));
  const fetched = [...new Set(log.map(u => u.split('?')[0]))].filter(u => /\/(js|css|data)\//.test(u));
  ok('nothing but the changed file was downloaded', fetched.every(f => f === '/js/core.js'), fetched.join(' ') || 'nothing');

  console.log('4. a half-published release');
  setVersion(V + 2); stamp();
  { const p = join(dir, 'js/core.js'); writeFileSync(p, readFileSync(p, 'utf8').replace(`const APP_VERSION=${V + 2};`, `const APP_VERSION=${V + 1};`)); }   /* the server still hands out the old file */
  const outcome = await js(`const reg = await navigator.serviceWorker.getRegistration(); await reg.update(); const w = reg.installing; if (!w) return 'no install started';
    return await new Promise(done => { const t = setTimeout(() => done('still ' + w.state), 15000); w.addEventListener('statechange', () => { if (w.state === 'redundant' || w.state === 'activated') { clearTimeout(t); done(w.state); } }); })`);
  ok('the install is refused', outcome === 'redundant', outcome);
  await open();
  st = await state();
  ok('the device keeps the release it has, whole', st.painted && st.version === V + 1 && st.shells.length === 1 && st.shells[0].includes(`v${V + 1}-`), `v${st.version}, ${st.shells.join(', ')}`);

  const from = process.argv.includes('--from') ? process.argv[process.argv.indexOf('--from') + 1] : null;
  if (from) {
    console.log('5. coming from an earlier release');
    await js(`for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); return 1`);
    await srv.close(); rmSync(dir, { recursive: true, force: true });
    const skip = p => /\.pack$|\/dict\.txt$/.test(p);
    cpSync(from, dir, { recursive: true, filter: p => !skip(p) });
    srv = await serve(dir, { port, log });
    await open(); await open();
    const fromV = +/const VERSION = 'zika-v(\d+)'/.exec(readFileSync(join(from, 'sw.js'), 'utf8'))[1];
    ok(`the earlier release (v${fromV}) runs under its own worker`, await until(`navigator.serviceWorker.controller && typeof APP_VERSION !== "undefined" && APP_VERSION === ${fromV}`));
    /* what a real device holds when a release reaches it: a deck with a month of study, a sync code, and the
       audio the old worker stored. The browser can resolve no host but this machine, so the code reaches no cloud. */
    const fx = JSON.parse(readFileSync(join(root, 'tools/snap/fixtures/deck.json'), 'utf8'));
    const CODE = 'swtest-not-a-real-room';
    await js(`localStorage.clear(); const fx = ${JSON.stringify(fx)}; for (const k in fx) localStorage.setItem(k, fx[k]);
      localStorage.setItem('zika_sync_code', ${JSON.stringify(CODE)});
      if (${fromV} < 99) for (const k of ['zika_pre_v69', 'zika_pre_spread']) localStorage.setItem(k, fx.shida_b1_fsrs_v2 + ' '.repeat(k.length));   /* as a device that lived through v69 and v88 holds them */
      const as = await caches.open('zika-assets-v1'); await as.put('assets/swtest-marker', new Response('kept'));
      if (${fromV} < 103) { await as.put('assets/audio-kate-index.json', new Response('{"謝謝":[0,3]}')); await as.put('assets/audio-kate.pack', new Response('old')); }   /* her pack, stored by an earlier release (the packs themselves are not copied here) */
      if (${fromV} < 126) await as.put('assets/dict.txt?v=1', new Response('old'));
      return 1`);
    await open();
    ok('the earlier release opens the deck', await until(`typeof S !== "undefined" && Object.keys(S.cards).length === ${Object.keys(JSON.parse(fx.shida_b1_fsrs_v2).cards).length} && !!document.querySelector("#vHome .card")`));
    await sleep(1500);   /* let it finish whatever it saves on opening */
    const held = `(() => { const d = JSON.parse(localStorage.getItem('shida_b1_fsrs_v2')), day = dkey(new Date()); const flat = o => JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v);
      return { cards: flat(d.cards), n: Object.keys(d.cards).length, my: flat(d.my), log: flat(d.log), hist: flat({ ...d.hist, d: d.hist.d.filter(x => x !== day), s: d.hist.s.filter((x, i) => d.hist.d[i] !== day).map(x => x.replace(/0+$/, '')), c: { ...d.hist.c, [day]: 0 } }), intro: flat(d.intro), flags: Object.keys(d.settings).filter(k => k[0] === '_' && d.settings[k]).sort().join(' '),
        keys: Object.keys(d).sort().join(' '), settings: flat(d.settings), code: localStorage.getItem('zika_sync_code'), device: localStorage.getItem('zika_device_id'), look: localStorage.getItem('zika_look'), stores: Object.keys(localStorage).sort().join(' ') }; })()`;
    /* the history holds a stage for every word of the course, in order, a day to a string: a release that adds words
       writes today's string longer, with a 0 for each new word, so the strings are compared without the 0s they end in; and
       today's own picture is taken again by whichever release is opened (v93 counts it differently), so it is left out */
    const before = await js(`return ${held}`), copies = await js(`return ['zika_snap_v1', 'zika_pre_v69', 'zika_pre_spread'].map(k => localStorage.getItem(k))`);
    /* publish this release over it, as a push to the site does */
    cpSync(root, dir, { recursive: true, force: true, filter: p => !/^\/(\.git|\.claude|\.snap|voice-samples|zika-v17)(\/|$)/.test(p.slice(root.length)) && !skip(p) });
    const toV = V > fromV ? V : fromV + 1;   /* a copy not yet given its number is published as the next one */
    if (toV !== V) { setVersion(toV); stamp(); }
    await js(`appRefresh(); return 1`, 3000).catch(() => { });
    ok(`it becomes this release (v${toV})`, await until(`typeof APP_VERSION !== "undefined" && APP_VERSION === ${toV} && !!document.querySelector("#vHome .card")`, 40000));
    ok('the new worker holds the whole shell', await until(`(async () => { const k = (await caches.keys()).filter(k => k.startsWith('zika-shell-')); return k.length === 1 && (await (await caches.open(k[0])).keys()).length === ${shellCount}; })()`, 30000));
    /* The new worker removes the old cache when it takes over. The old worker may still be storing what the
       reloading page asked it for, and then its cache comes back (about one run in four on a busy machine); the new
       worker sweeps it when the app is next opened. So: open the app once more, and then nothing old may be left. */
    await open();
    const gone = await until(`(async () => { const k = await caches.keys(); return k.length === 2 && k.includes('zika-assets-v1') && k.some(n => n.startsWith('zika-shell-v${toV}-')); })()`, 20000);
    const left = await js(`return (await caches.keys()).join(', ')`);
    ok('nothing of the old release is left: one shell cache and the assets', gone, left);
    ok('the stored audio is carried over', await js(`const r = await (await caches.open('zika-assets-v1')).match('assets/swtest-marker'); return !!r && (await r.text()) === 'kept'`));
    const after = await js(`return ${held}`);
    /* coming from before v88 the older books' cards are spread once: their due days move, and nothing else (js/term.js, tmWallDue) */
    const c0 = JSON.parse(before.cards), c1 = JSON.parse(after.cards), moved = Object.keys(c1).filter(id => JSON.stringify(c1[id]) !== JSON.stringify(c0[id]));
    if (!moved.length) ok('every card is as it was', after.n === before.n, `${after.n} cards`);
    else {
      const noDue = c => JSON.stringify({ ...c, due: 0 }), spread = !JSON.parse(before.settings)._oldSpread && JSON.parse(after.settings)._oldSpread;
      ok('every card is as it was, but for the due days of the older books, spread once', spread && after.n === before.n && moved.every(id => c0[id] && noDue(c0[id]) === noDue(c1[id])), `${after.n} cards, ${moved.length} moved`);
      ok('no word of the term is moved, and the deck from before is kept', await js(`const a = JSON.parse(await cpGet('pre:spread')).cards, b = ${JSON.stringify(c0)}, ids = ${JSON.stringify(moved)}; return !ids.some(id => tmHas(id.split(':')[0])) && ids.every(id => a[id].due === b[id].due)`));
    }
    /* v99: the copies that lay beside the deck are in IndexedDB, letter for letter, and gone from beside it */
    if (fromV < 99) ok('the copies of the deck are brought over whole, and their old keys are gone', await until(`(async () => { const [snap, a, b] = ${JSON.stringify(copies)}, S0 = JSON.parse(snap || '{}'), today = tmToday(); await CP.q;
      return Object.keys(S0).length > 0 && (await Promise.all(Object.keys(S0).map(async d => { const c = await cpGet('day:' + d); return d === today ? !!c && Object.keys(JSON.parse(c).cards).length === ${before.n} : c === S0[d]; }))).every(Boolean) && await cpGet('pre:v69') === a && await cpGet('pre:spread') === b && !['zika_snap_v1', 'zika_pre_v69', 'zika_pre_spread'].some(k => localStorage.getItem(k)); })()`, 15000));
    ok('My words, the log, the history and the day counts are as they were', ['my', 'log', 'hist', 'intro'].every(k => after[k] === before[k]), ['my', 'log', 'hist', 'intro'].filter(k => after[k] !== before[k]).join(' '));
    ok('no part of the deck is missing and no migration runs again', before.keys.split(' ').every(k => after.keys.split(' ').includes(k)) && before.flags.split(' ').every(f => after.flags.split(' ').includes(f)), `flags: ${after.flags}`);
    ok('the sync code, the device id and the look are kept', after.code === CODE && after.device === before.device && after.look === before.look);
    ok('the page is linked to the same room', await js(`return typeof SYNC !== 'undefined' && SYNC.code === ${JSON.stringify(CODE)}`));
    /* v103: her pack has a new file name. Until the new one is stored the old one speaks; then it leaves the device */
    if (fromV < 103) {
      const packs = `(async () => { const ok = await loadPack(), at = async u => !!(await caches.match(u)); return { ok, v: APACK_ID, text: APACK && new TextDecoder().decode(APACK), was: await at('assets/audio-kate.pack') && await at('assets/audio-kate-index.json'), now: await at('assets/audio-kate2.pack') && await at('assets/audio-kate2-index.json') }; })()`;
      let p = await js(`return await ${packs}`);
      ok('the new pack cannot be had: the stored one speaks, and stays', p.ok && p.v === 'k' && p.text === 'old' && p.was && !p.now, JSON.stringify(p));
      writeFileSync(join(dir, 'assets/audio-kate2-index.json'), '{"謝謝":[0,3]}'); writeFileSync(join(dir, 'assets/audio-kate2.pack'), 'new');
      await open(); await js(`return await ${packs}`); await sleep(500); await open(); await js(`return await ${packs}`); await sleep(500);
      p = await js(`return await ${packs}`);
      ok('the new pack is stored: it speaks, and the old one is gone from the device', p.ok && p.v === 'k' && p.text === 'new' && !p.was && p.now && await js(`return !(await caches.match('assets/audio-kate.pack')) && !(await caches.match('assets/audio-kate-index.json'))`), JSON.stringify(p));
    }
    /* v126: a new edition of the dictionary. The stored one stays until the new one is here, and then goes: 7 MB */
    if (fromV < 126) {
      const dict = `(async () => { await fetch(DC.url).catch(() => { }); await new Promise(r => setTimeout(r, 400)); return [!!(await caches.match('assets/dict.txt?v=1')), !!(await caches.match(DC.url))].join(); })()`;
      const no = await js(`return await ${dict}`); writeFileSync(join(dir, 'assets/dict.txt'), '#\t\t发發髮\n我們\twǒmen\twe\n'); const yes = await js(`return await ${dict}`);
      ok('the old dictionary goes once the new one is stored, not before', no === 'true,false' && yes === 'false,true', no + ' → ' + yes);
    }
    if (after.settings !== before.settings) { const a = JSON.parse(after.settings), b = JSON.parse(before.settings); console.log('    settings that differ: ' + [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k])).map(k => `${k}: ${JSON.stringify(b[k])} → ${JSON.stringify(a[k])}`).join(', ')); }
    if (after.stores !== before.stores) console.log(`    stored keys: ${before.stores}  →  ${after.stores}`);
    await srv.close();
    await open();
    st = await state();
    ok('and it opens offline, on the same deck', st.painted && st.version === toV && st.controlled && await js(`return Object.keys(S.cards).length`) === before.n, 'v' + st.version);
  }
} finally { await br.close(); try { await srv.close(); } catch (e) { } rmSync(dir, { recursive: true, force: true }); }

const failed = results.filter(r => !r).length;
console.log(failed ? `\nFAILED — ${failed} of ${results.length}` : `\nOK — ${results.length} checks`);
process.exit(failed ? 1 : 0);
