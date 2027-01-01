#!/usr/bin/env node
/* Screen-by-screen regression harness for 字卡.

   It opens the app in headless Chrome with a fixed clock, a seeded Math.random and no network beyond
   this machine, walks through a script of screens and actions (tools/snap/scenarios.mjs) at phone and
   tablet size (and, where a scenario asks, the tablet held upright, or on its side under Safari's bars), and records for every step: the page's HTML, the saved state, and a screenshot.
   Two recordings of the same scenarios are then compared. A change that is meant to leave the app
   behaving exactly as before (folding layers, moving code between files) must compare as identical.

     node tools/snap.mjs record                 record the working copy as the golden recording
     node tools/snap.mjs check                  record it again and compare with the golden recording
     node tools/snap.mjs run --dir D --out O    record the app in folder D into folder O
     node tools/snap.mjs diff A B               compare two recordings
     node tools/snap.mjs fixture --dir D        rebuild tools/snap/fixtures/deck.json by studying in D

   Options: --only <text> (scenarios whose name contains it), --size phone|tablet, --no-shots, --jobs N,
   --coverage (lists the functions no scenario reached), --detail <scenario>:<step> (dump one monkey step).
   Recordings are kept in ~/.cache/zika-snap/. Nothing here touches a real deck: Chrome runs with a throw-away profile. */
import { serve, chrome } from './lib/browser.mjs';
import { SIZES, T0, prelude, fakeCloud, CAPTURE } from './snap/page.mjs';
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, readdirSync, statSync, mkdtempSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join, dirname, extname, resolve, normalize, sep, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const argv = process.argv.slice(2), cmd = argv[0];
const opt = (name, dflt) => { const i = argv.indexOf('--' + name); return i < 0 ? dflt : (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true); };

/* ---------- running scenarios ---------- */
const sha = t => createHash('sha1').update(t).digest('hex').slice(0, 16);
let noRelease = t => t;   /* the release number stays out of the fingerprints, so that two releases can be compared; set by record() */
async function record(dir, out, { only, size, shots = true, coverage = false, detail = null, jobs = 8 } = {}) {
  const { scenarios } = await import(join(here, 'snap', 'scenarios.mjs') + '?t=' + Date.now());
  const fixtures = name => name ? JSON.parse(readFileSync(join(here, 'snap', 'fixtures', name + '.json'), 'utf8')) : {};
  { const v = /APP_VERSION=(\d+)/.exec(readFileSync(join(dir, 'js/core.js'), 'utf8'))?.[1]; noRelease = s => v ? s.replace(new RegExp(`\\bv${v}\\b`, 'g'), 'vN').replace(new RegExp(`"v":${v}\\b`, 'g'), '"v":N') : s; }
  rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
  const srv = await serve(dir), br = await chrome(), origin = `http://127.0.0.1:${srv.port}`;
  const sizes = Object.keys(SIZES).filter(k => !size || size === k);
  const work = []; for (const sc of scenarios) { if (only ? !sc.name.includes(only) : sc.name.startsWith('__')) continue; for (const sz of sizes) if ((sc.sizes || ['phone', 'tablet']).includes(sz)) work.push([sc, sz]); }
  if (!work.length) { console.log('no scenario has "' + only + '" in its name at this size: nothing was run'); process.exit(1); }   /* a name typed wrong is not a pass */
  let steps = 0; const threw = [], t0 = Date.now(), seen = new Map();   /* seen: function name -> was it ever called */

  async function one(sc, sz) {
    const { browserContextId } = await br.send('Target.createBrowserContext');
    const { targetId } = await br.send('Target.createTarget', { url: 'about:blank', browserContextId });
    const { sessionId } = await br.send('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, p) => br.send(m, p, sessionId);
    const v = SIZES[sz];
    await s('Page.enable'); await s('Runtime.enable'); await s('Network.enable');
    await s('Emulation.setDeviceMetricsOverride', { width: v.width, height: v.height, deviceScaleFactor: 1, mobile: v.mobile });
    if (v.mobile) await s('Emulation.setTouchEmulationEnabled', { enabled: true });
    await s('Emulation.setTimezoneOverride', { timezoneId: 'Asia/Taipei' });
    /* `scheme: 'dark'` is a device in dark mode; `motion: true` lets the app's own animation code run (the pictures stay still either way) */
    await s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: sc.scheme || 'light' }, { name: 'prefers-reduced-motion', value: sc.motion ? 'no-preference' : 'reduce' }] });
    /* only this machine answers: the Firebase SDK, 萌典 and everything else fail at once, as they do offline */
    await s('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
    const off = br.on(m => { if (m.sessionId !== sessionId || m.method !== 'Fetch.requestPaused') return;
      const u = m.params.request.url, local = u.startsWith(origin) || u.startsWith('data:') || u.startsWith('blob:') || u === 'about:blank';
      br.send(local ? 'Fetch.continueRequest' : 'Fetch.failRequest', local ? { requestId: m.params.requestId } : { requestId: m.params.requestId, errorReason: 'InternetDisconnected' }, sessionId).catch(() => { }); });
    if (coverage) { await s('Profiler.enable'); await s('Profiler.startPreciseCoverage', { callCount: false, detailed: false }); }
    /* what the page has called so far: asked for at the end, and before a step reloads the page, which forgets it */
    const called = async () => { if (!coverage) return; const { result } = await s('Profiler.takePreciseCoverage');
      for (const { url, functions } of result) if (url.startsWith(origin) && !/hanzi-writer|vendor/.test(url)) for (const f of functions) if (f.functionName) seen.set(f.functionName, !!seen.get(f.functionName) || f.ranges[0].count > 0); };
    const local = { ...fixtures(sc.fixture), ...(sc.local || {}) };
    /* `cloud.remote` names the fixture whose deck another device has already saved to the room */
    const cloud = sc.cloud && { ...sc.cloud, remote: sc.cloud.remote ? JSON.stringify(JSON.parse(fixtures(sc.cloud.remote).shida_b1_fsrs_v2)) : null };
    /* `early: {when, js}` runs `js` as soon as `when` is true, which can be before the app has started */
    const early = sc.early ? `\n(() => { const t = window.__realSetInterval(() => { let ok = false; try { ok = !!(${sc.early.when}); } catch (e) {} if (ok) { clearInterval(t); try { ${sc.early.js}; window.__early = 'ran'; } catch (e) { window.__early = 'threw: ' + e.message; } } }, 15); })();` : '';
    await s('Page.addScriptToEvaluateOnNewDocument', { source: prelude(sc.at || T0, local) + (cloud ? '\n' + fakeCloud(cloud) : '') + early });
    const loaded = new Promise(ok => { const stop = br.on(m => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') { stop(); ok(); } }); });
    await s('Page.navigate', { url: origin + '/index.html' + (sc.query || '') + (sc.hash || '') }); await loaded;
    const evalJs = async js => { const r = await s('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true, userGesture: true });
      if (r.exceptionDetails) return { threw: (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text || '').split('\n')[0] }; return { value: r.result.value }; };
    const dump = (id, st, ran, c, shot) => writeFileSync(join(out, id + '.txt'), [`# ${id}`, `threw: ${ran.threw || ''}`, `returned: ${st.fixture ? '(fixture)' : ran.value === undefined ? '' : JSON.stringify(ran.value)}`, `view: ${c.extra.view}`, `html-attrs: ${c.extra.attrs}`, `title: ${c.extra.title}`,
      `styles-in-head: ${c.head}`, `scroll-height: ${c.extra.scrollH}`, `errors: ${JSON.stringify(c.extra.errors)}`, `local: ${JSON.stringify(c.extra.local)}`, `stored: ${c.extra.stored}${c.extra.storedCards === undefined ? '' : ' · ' + c.extra.storedCards + ' cards'}`, `early: ${c.extra.early || ''}`, `cloud: ${JSON.stringify(c.extra.cloud || null)}`, `sync: ${JSON.stringify(c.extra.sync || null)}`, `screenshot: ${shot}`,
      '', '## state', JSON.stringify(c.state, null, 1), '', '## html', c.html, ''].join('\n'));

    const all = [{ name: 'open', js: '' }, ...(sc.steps || [])];
    for (let i = 0; i < all.length; i++) {
      const st = all[i], id = `${sc.name}.${sz}.${String(i).padStart(2, '0')}-${st.name}`.replace(/[^\w.\-]+/g, '_');
      await evalJs(`__seed(${1000 + i})`);
      if (st.reload) { await called(); const again = new Promise(ok => { const stop = br.on(m => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') { stop(); ok(); } }); }); await s('Page.reload'); await again; }
      const ran = st.js ? await evalJs(`(async()=>{${st.js}\n})()`) : {}; if (ran.threw) threw.push(`${id}: ${ran.threw.slice(0, 200)}`);
      const cap = await evalJs(CAPTURE(160)); steps++;
      if (cap.threw) throw new Error(`the page could not be read after ${st.name}: ${cap.threw}`);
      const c = JSON.parse(cap.value);
      if (c.extra.waited > 4000) console.log(`\n  slow capture in ${id} (${c.extra.waited} ms): busy=${c.extra.busy} waiting for [${c.extra.pending}] changing [${c.extra.who}]`);
      if (st.fixture) { writeFileSync(join(here, 'snap', 'fixtures', st.fixture + '.json'), ran.value); console.log('\n  fixture written: tools/snap/fixtures/' + st.fixture + '.json (' + ran.value.length + ' bytes)'); }
      let shot = '';
      if (shots && !st.noShot && !sc.noShots) {
        const { cssContentSize } = await s('Page.getLayoutMetrics');
        const png = Buffer.from((await s('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: v.width, height: Math.min(Math.max(v.height, Math.ceil(cssContentSize.height)), 5000), scale: 1 } })).data, 'base64');
        writeFileSync(join(out, id + '.png'), png); shot = createHash('sha1').update(png).digest('hex');
      }
      dump(id, st, ran, c, shot);
    }
    /* the monkeys: many random actions, one line each (what it did, and fingerprints of the state and the page).
       Each monkey can be kept inside one part of the page (`scope`, a selector) and starts by running `start`. */
    const monkeys = sc.monkeys || (sc.monkey ? [sc.monkey] : []);
    if (monkeys.length) {
      const lines = []; let n = 0;
      for (const [k, m0] of monkeys.entries()) {
        const m = { steps: 100, seed: 1 + k, tick: 7000, dayEvery: 0, scope: '', start: '', ...m0 };
        await evalJs(`__monkeySeed(${m.seed})`);
        if (m.start) { const r = await evalJs(`(async()=>{${m.start}\n})()`); if (r.threw) lines.push(`start of ${m.name || k} THREW ${r.threw}`); }
        for (let i = 0; i < m.steps; i++, n++) {
          await evalJs(`__seed(${50000 + n}); __tick(${m.tick});` + (m.dayEvery && i && i % m.dayEvery === 0 ? `__tick(${20 * 3600 * 1000});` + (m.eachDay || '') : ''));
          let ran = await evalJs(`__monkey(${JSON.stringify(m.scope)}, ${!!m.noKeys})`);
          if (String(ran.value).startsWith('RESTART') && m.start) { await evalJs(`(async()=>{${m.start}\n})()`); ran = { value: ran.value + ' → started again' }; }
          const cap = await evalJs(CAPTURE(45)); steps++;
          if (cap.threw) { lines.push(`${n}\t${ran.value || ran.threw}\tCAPTURE FAILED ${cap.threw}`); continue; }
          const c = JSON.parse(cap.value);
          if (opt('verbose')) console.log(n, m.name || '', ran.value, c.extra.waited + ' ms', c.extra.waited > 400 ? 'still changing: ' + c.extra.who : '');
          if (c.extra.waited > 4000) console.log(`\n  slow capture in ${sc.name}.${sz} step ${n} (${c.extra.waited} ms): busy=${c.extra.busy} waiting for [${c.extra.pending}] changing [${c.extra.who}]`);
          lines.push([n, m.name || k, ran.threw ? 'THREW ' + ran.threw : ran.value, 'view=' + c.extra.view, 'state=' + sha(noRelease(JSON.stringify(c.state))), 'html=' + sha(noRelease(c.html)), c.extra.stored === 'same as in memory' ? '' : 'stored: ' + c.extra.stored, c.extra.cloud ? 'cloud=' + sha(JSON.stringify([c.extra.cloud, c.extra.sync])) : '', c.extra.errors.length ? 'errors=' + JSON.stringify(c.extra.errors) : ''].join('\t'));
          if (detail && detail.name === sc.name && detail.step === n) dump(`${sc.name}.${sz}.monkey-step-${n}`, {}, ran, c, '');
        }
        if (m.after) await evalJs(`(async()=>{${m.after}\n})()`);
      }
      writeFileSync(join(out, `${sc.name}.${sz}.monkey.txt`), lines.join('\n') + '\n');
      if (sc.fixtureOut) { const r = await evalJs(`JSON.stringify(Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])))`);
        const keep = JSON.parse(r.value); delete keep.zika_snap_v1;   /* the in-browser snapshots would double the file */
        writeFileSync(join(here, 'snap', 'fixtures', sc.fixtureOut + '.json'), JSON.stringify(keep)); console.log('\n  fixture written: tools/snap/fixtures/' + sc.fixtureOut + '.json (' + r.value.length + ' bytes)'); }
    }
    await called();
    off(); await br.send('Target.closeTarget', { targetId }); await br.send('Target.disposeBrowserContext', { browserContextId });
    process.stdout.write('.');
  }

  try {
    let next = 0; const errs = [];
    await Promise.all(Array.from({ length: Math.min(jobs, work.length) }, async () => { while (next < work.length) { const [sc, sz] = work[next++]; try { await one(sc, sz); } catch (e) { errs.push(`${sc.name}.${sz}: ${e.message}`); writeFileSync(join(out, `${sc.name}.${sz}.FAILED.txt`), String(e.stack || e)); } } }));
    if (threw.length) { process.exitCode = 1; console.log('\nsteps that threw:\n  ' + threw.sort().join('\n  ')); }   /* a rule of a taps-… scenario that failed */
    if (errs.length) { process.exitCode = 1; console.log('\nscenarios that could not run:\n  ' + errs.join('\n  ')); }
  } finally { if (!opt('keep-open')) await br.close(); srv.close(); }
  console.log(`\n${steps} steps of ${work.length} runs recorded in ${out} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  if (coverage) { const never = [...seen].filter(([, hit]) => !hit).map(([n]) => n).sort(), n = seen.size;
    writeFileSync(join(out, 'never-called.txt'), never.join('\n') + '\n');
    console.log(`coverage: ${n - never.length} of ${n} named functions were called (${(100 * (n - never.length) / n).toFixed(0)}%); the ${never.length} never called are listed in ${join(out, 'never-called.txt')}`); }
}

/* ---------- comparing two recordings ---------- */
/* How many pixels differ between two PNG screenshots (8-bit RGB or RGBA, not interlaced: what Chrome writes).
   Rounded corners and thin strokes are anti-aliased a little differently from run to run on the same code, so a
   picture counts as changed only above a handful of pixels. */
function pngPixels(file) {
  const d = readFileSync(file); let i = 8, w = 0, h = 0, bpp = 3; const idat = [];
  while (i < d.length) { const n = d.readUInt32BE(i), t = d.toString('latin1', i + 4, i + 8), c = d.subarray(i + 8, i + 8 + n);
    if (t === 'IHDR') { w = c.readUInt32BE(0); h = c.readUInt32BE(4); bpp = c[9] === 6 ? 4 : c[9] === 2 ? 3 : 0; } else if (t === 'IDAT') idat.push(c); i += 12 + n; }
  if (!bpp) return null;
  const raw = inflateSync(Buffer.concat(idat)), out = Buffer.alloc(w * h * bpp), row = w * bpp;
  for (let y = 0, p = 0; y < h; y++) { const f = raw[p++], o = y * row;
    for (let x = 0; x < row; x++, p++) { const a = x >= bpp ? out[o + x - bpp] : 0, b = y ? out[o - row + x] : 0, c = x >= bpp && y ? out[o - row + x - bpp] : 0;
      let v = raw[p]; if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1; else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[o + x] = v & 255; } }
  return { w, h, bpp, px: out };
}
function pixelsChanged(fa, fb) {
  try { const a = pngPixels(fa), b = pngPixels(fb); if (!a || !b || a.w !== b.w || a.h !== b.h || a.bpp !== b.bpp) return Infinity;
    let n = 0; for (let i = 0; i < a.px.length; i += a.bpp) if (a.px[i] !== b.px[i] || a.px[i + 1] !== b.px[i + 1] || a.px[i + 2] !== b.px[i + 2]) n++; return n; } catch (e) { return Infinity; }
}
const SAME_PICTURE = 150;   /* pixels: a sheet with rounded corners over a dimmed page flickers by about 70 */
/* Things that differ between two builds without the app behaving differently. */
const scrub = (t, loose) => {
  t = t.replace(/^screenshot: .*$/m, '').replace(/^styles-in-head: .*$/m, '');
  if (loose) t = t.replace(/^scroll-height: .*$/m, '');
  return t.replace(/v\d+(?=<\/span>)/g, 'vNN').replace(/"APP_VERSION":\d+/g, '');
};
function diff(a, b, { loose = false, max = 12 } = {}) {
  const fa = new Set(readdirSync(a).filter(f => f.endsWith('.txt'))), fb = new Set(readdirSync(b).filter(f => f.endsWith('.txt')));
  const bad = []; let same = 0, shotsDiff = [];
  /* two releases compared: the release number itself, where a page or the deck says it, is no difference, nor is what it does to the fingerprint of the stored deck */
  const release = d => { for (const f of readdirSync(d)) if (/\.txt$/.test(f)) { const m = /id="appVer">v(\d+)/.exec(readFileSync(join(d, f), 'utf8')); if (m) return m[1]; } return ''; };
  const ra = release(a), rb = release(b), told = (t, r) => ra === rb ? t : t.replace(new RegExp(`\\bv${r}\\b`, 'g'), 'vN').replace(new RegExp(`^( *"v": )${r}\\b`, 'gm'), '$1N').replace(/stored: differs from memory: \w+ \(\d+ characters\)/g, 'stored: differs from memory');
  const line = s => Buffer.from((s || '').slice(0, 300)).toString();   /* a copy: a slice keeps the whole recording it was cut from in memory, and a few thousand of them are more than node has */
  for (const f of [...new Set([...fa, ...fb])].sort()) {
    if (!fa.has(f) || !fb.has(f)) { bad.push({ f, why: 'only in ' + (fa.has(f) ? a : b) }); continue; }
    const ta = told(readFileSync(join(a, f), 'utf8'), ra), tb = told(readFileSync(join(b, f), 'utf8'), rb);
    if (f.endsWith('.monkey.txt')) {
      const la = ta.split('\n'), lb = tb.split('\n'); let i = 0; while (i < la.length && la[i] === lb[i]) i++;
      if (i < la.length || la.length !== lb.length) bad.push({ f, why: `first difference at step ${i} of ${la.length - 1}`, a: line(la[i]), b: line(lb[i]) }); else same++;
      continue;
    }
    if (scrub(ta, loose) !== scrub(tb, loose)) {
      const la = scrub(ta, loose).split('\n'), lb = scrub(tb, loose).split('\n'); let i = 0; while (i < la.length && la[i] === lb[i]) i++;
      let section = ''; for (let j = i; j >= 0; j--) if (/^## /.test(la[j] || '')) { section = la[j]; break; }
      bad.push({ f, why: `${section || 'header'} line ${i + 1}`, a: line(la[i]), b: line(lb[i]) });
    } else {
      same++;
      const sa = /^screenshot: (.*)$/m.exec(ta), sb = /^screenshot: (.*)$/m.exec(tb);
      if (sa && sb && sa[1] && sb[1] && sa[1] !== sb[1]) { const png = f.replace(/\.txt$/, '.png'), n = pixelsChanged(join(a, png), join(b, png));
        if (n > SAME_PICTURE) shotsDiff.push(png + (n === Infinity ? '' : `  (${n} pixels)`)); }
    }
  }
  for (const d of bad.slice(0, max)) { console.log(`\n✗ ${d.f}: ${d.why}`); if (d.a !== undefined) { console.log('    was: ' + d.a); console.log('    now: ' + d.b); } }
  if (bad.length > max) console.log(`\n… and ${bad.length - max} more: ` + bad.slice(max).map(d => d.f).join(' ').slice(0, 1500));
  if (shotsDiff.length) console.log(`\n◐ ${shotsDiff.length} screens have the same HTML and state but a different picture:\n    ` + shotsDiff.slice(0, 40).join('\n    ') + (shotsDiff.length > 40 ? `\n    … and ${shotsDiff.length - 40} more` : ''));
  console.log(`\n${same} steps identical in HTML and state, ${bad.length} differ, ${shotsDiff.length} differ only in the picture`);
  return bad.length + shotsDiff.length;
}

/* recordings are thousands of files that change on every run: they live outside the repository (which sits in a
   folder iCloud syncs), in ~/.cache/zika-snap/<name of the working copy>, or wherever ZIKA_SNAP points */
const snapDir = process.env.ZIKA_SNAP || join(homedir(), '.cache', 'zika-snap', basename(root));
const detailOpt = opt('detail');   /* --detail <scenario>:<step> writes the whole page and state for one monkey step */
const common = { only: opt('only'), size: opt('size'), shots: !opt('no-shots'), coverage: !!opt('coverage'), jobs: +opt('jobs', 8),
  detail: typeof detailOpt === 'string' ? { name: detailOpt.split(':')[0], step: +detailOpt.split(':')[1] } : null };
if (cmd === 'record') { await record(opt('dir', root), join(snapDir, 'golden'), common); process.exit(); }
else if (cmd === 'check') { if (!existsSync(join(snapDir, 'golden'))) { console.error(`No golden recording in ${join(snapDir, 'golden')} yet. Record the app as it was before the change: node tools/snap.mjs record (in a copy of the last good commit: --dir <folder>).`); process.exit(1); }
  await record(opt('dir', root), join(snapDir, 'now'), common); process.exit(diff(join(snapDir, 'golden'), join(snapDir, 'now'), { loose: !!opt('loose') }) ? 1 : 0); }
else if (cmd === 'run') { await record(opt('dir', root), resolve(opt('out', join(snapDir, 'run'))), common); process.exit(); }
else if (cmd === 'diff') process.exit(diff(resolve(argv[1]), resolve(argv[2]), { loose: !!opt('loose'), max: +opt('max', 12) }) ? 1 : 0);
else if (cmd === 'fixture') { await record(opt('dir', root), join(snapDir, 'fixture-run'), { only: '__fixture', size: 'phone', shots: false, jobs: 1 }); process.exit(0); }
else { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0].replace(/^#!.*\n\/\*\s?/, '')); process.exit(cmd ? 1 : 0); }
