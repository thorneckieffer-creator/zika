#!/usr/bin/env node
/* Kate's sentences, really played (the harness's `kate-lines` uses a stand-in for the sound): in Chrome and in WebKit,
   Safari's engine, at 390 × 844 and 1180 × 820.

     node tools/kate_lines.mjs --playwright <folder with playwright> [--dir <app folder>]

   1  every phrase, grammar example and sentence of every lesson that has a pack is a clip that decodes, or a word with its
      own clip, or is named here with nothing to say it: that list is what is waiting for a listener
   2  a real click plays the clip to its end, at the speed asked for, with the browser's own rules about sound
   3  with the network off, after the lesson was opened once and the page is loaded again, it still plays
   4  twelve lessons walked through four times: three packs stay, and the page's memory is what it was after the third

   It makes no sound. */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './lib/browser.mjs';

const arg = n => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : ''; };
const dir = resolve(arg('dir') || join(dirname(fileURLToPath(import.meta.url)), '..'));
if (!arg('playwright')) { console.log('--playwright <folder> is needed'); process.exit(2); }
const pw = createRequire(join(resolve(arg('playwright')), 'x.js'))('playwright');
const srv = await serve(dir), url = `http://localhost:${srv.port}/index.html?sw`;
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(`  ${ok ? '✓' : '✗'} ${t}`); };
/* silent: every clip plays at no volume, and the device's voice says nothing */
const hush = page => page.addInitScript(() => { const A = window.Audio; window.Audio = function (...a) { const x = new A(...a); x.volume = 0; x.muted = false; return x; }; try { speechSynthesis.speak = () => { }; } catch (e) { } });
const wait = ms => new Promise(r => setTimeout(r, ms));

const setUp = page => page.evaluate(async () => {
  shClose(); S.settings.curLesson = BOOKS.find(b => b.n === 3).first + 4; save(); await Promise.all([usLoad(), snLoad(), loadPack()]);
  window.L5 = S.settings.curLesson; return voiceId();
});
/* a real click on the first speaker of a line she says, on the lesson's grammar page */
const press = async page => {
  await page.evaluate(() => { shClose(); go('gram'); gramGo(L5); });
  const i = await page.evaluate(() => { document.querySelectorAll('.kl').forEach(x => x.classList.remove('kl')); const g = GRAMMAR[L5].flatMap(p => p.s).find(s => ksHas(s.zh)); const d = document.createElement('div'); d.innerHTML = spkBtnText(g.zh); d.firstChild.classList.add('kl'); document.getElementById('vGram').prepend(d); window.said = []; const T = speakText; window.speakText = t => { said.push(t); T(t); }; KS.said = {}; return g.zh; });
  await page.click('.kl', { timeout: 120000 }); let a; const t0 = Date.now();                  /* a Mac's sound output can take 7 s and more to wake, with the network on as with it off */
  do { await wait(100); a = await page.evaluate(() => ({ t: KS.a && KS.a.currentTime, d: KS.a && KS.a.duration, r: KS.a && KS.a.playbackRate, on: ksBusy(), said, v: Object.values(KS.said)[0] })); } while (!(a.t > 0.2) && Date.now() - t0 < 25000);
  const over = await page.waitForFunction(() => !KS.on && KS.a.ended, null, { timeout: (a.d || 1) / (a.r || 1) * 1000 + 25000 }).then(() => true, () => false);
  return { line: i, ...a, over };
};

for (const [name, w, h] of [['chromium', 390, 844], ['chromium', 1180, 820], ['webkit', 390, 844], ['webkit', 1180, 820]]) {
  console.log(`${name === 'webkit' ? 'WebKit' : 'Chrome'} · ${w} × ${h}`);
  const b = await pw[name].launch(name === 'chromium' ? { channel: 'chrome' } : {}), ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 500 }), page = await ctx.newPage(), errs = [];
  await hush(page); page.on('pageerror', e => errs.push(e.message));
  await page.goto(url); await page.waitForFunction(() => typeof ksPlay === 'function' && typeof S === 'object'); await wait(1500); say(await setUp(page) === 'k', 'Kate is the voice');
  if (w > 500) {
    const r = await page.evaluate(async () => {
      const out = [], ac = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 24000, 24000);
      for (const l of Object.keys(KATELINES)) {
        const m = await ksLoad(l), ln = +Object.keys(LESSON_WORDS).find(n => ksLesson(+n) === l); if (!m || !ln) { out.push({ l, no: ['the pack did not load'] }); continue; }
        const lines = new Set([...WORDS.filter(x => x.l === ln).flatMap(x => usOf(x.id).map(p => p[0])), ...GRAMMAR[ln].flatMap(p => p.s.map(s => s.zh)), ...SENTENCES.s.filter(s => s[3] === ln && s[4][0] !== 'c').map(s => s[0])].map(ksKey));
        let clip = 0, word = 0, min = 99, dead = 0; const no = [];
        for (const k of lines) if (m.ix[k]) clip++; else if (AIDX[k]) word++; else no.push(k);
        for (const k in m.ix) { const s = m.at + m.ix[k][0]; try { const x = await ac.decodeAudioData(await m.blob.slice(s, s + m.ix[k][1]).arrayBuffer()); min = Math.min(min, x.duration); } catch (e) { dead++; } }
        out.push({ l, n: lines.size, clip, word, no, all: Object.keys(m.ix).length, dead, min });
      } return out;
    });
    for (const x of r) say(!x.dead && x.min > 0.3, `${x.l}: of ${x.n} phrases, grammar examples and sentences ${x.clip} are her clips and ${x.word} are words with their own; ${x.all} clips in the pack, ${x.dead} do not decode, the shortest ${x.min && x.min.toFixed(2)} s; without a clip, ${x.no.length}: ${x.no.join(' ')}`);
  }
  const p = await press(page); say(p.on && p.t > 0.2 && !p.said.length && /^ks:/.test(p.v), `a click plays ${p.line} (${(p.d || 0).toFixed(1)} s, at ${p.r}) ${p.on && p.t > 0.2 && !p.said.length ? '' : JSON.stringify(p)}`); say(p.over, 'to its end');
  /* off the network: the page and the pack come from the device */
  await page.evaluate(async () => { await ksFetch('B3-L05'); }); const sw = await page.evaluate(() => 'serviceWorker' in navigator && Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise(r => setTimeout(() => r(false), 15000))])).catch(() => false);
  if (sw) {
    await wait(1500); await ctx.setOffline(true); let up = true;
    try { await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => typeof ksPlay === 'function', null, { timeout: 10000 }); } catch (e) { up = false; }
    if (!up && name === 'webkit') { console.log('  · this WebKit does not serve a reload offline from the worker; the pack alone is tried'); await ctx.setOffline(false); await page.goto(url); await wait(1500); await setUp(page); await ctx.setOffline(true); }
    else say(up, 'the app opens with the network off');
    await wait(1200); await page.evaluate(async () => { shClose(); window.L5 = BOOKS.find(b => b.n === 3).first + 4; });
    const off = await press(page); say(off.on && off.t > 0.2 && !off.said.length, 'with the network off she says it' + (off.said.length ? ': no, the device did' : '')); await ctx.setOffline(false);
  } else console.log('  · no service worker here: offline not tried');
  say(!errs.length, 'no error on the page' + (errs.length ? ': ' + errs.join(' | ').slice(0, 300) : '')); await b.close();
}

console.log('Chrome · twelve lessons, four times round');
{
  const mark = 'zika-kl-' + process.pid, b = await pw.chromium.launchPersistentContext('', { channel: 'chrome', serviceWorkers: 'block', args: ['--' + mark, '--js-flags=--expose-gc'] }), page = b.pages()[0] || await b.newPage();
  /* megabytes of the page's own process, and of Chrome's main one, which keeps a bounded store of what it downloaded */
  const mb = () => { const L = execFileSync('ps', ['-axo', 'pid,ppid,rss,command'], { encoding: 'utf8', maxBuffer: 1e8 }).split('\n').map(l => l.trim().split(/\s+/)), root = L.find(x => x.includes('--' + mark) && !x.join(' ').includes('--type='));
    const of = f => Math.round(L.filter(f).reduce((n, x) => n + +x[2], 0) / 1024); return [of(x => x[1] === root[0] && x.join(' ').includes('--type=renderer')), of(x => x === root)]; };
  await hush(page); await page.goto(url); await wait(2500); await setUp(page);
  const seen = []; for (let n = 1; n <= 48; n++) {
    await page.evaluate(async i => { const l = 'B9-L' + String(i).padStart(2, '0'); KATELINES[l] = { ...KATELINES['B3-L05'], f: KATELINES['B3-L05'].f + '.pack?' + i }; const m = await ksLoad(l); await m.blob.slice(m.at, m.at + 200000).arrayBuffer(); window.gc && gc(); }, (n - 1) % 12 + 1);
    await wait(200); seen.push([await page.evaluate(() => KS.mem.size), ...mb()]);
  }
  const at = n => seen[n - 1]; console.log('  packs kept · the page · Chrome itself, in MB: ' + [1, 3, 12, 24, 36, 48].map(n => 'after ' + n + ', ' + at(n).join(' · ')).join('; '));
  say(seen.every(x => x[0] <= 3), 'never more than three packs'); say(at(48)[1] < at(3)[1] + 25, 'the page is no bigger after 48 packs than after three'); say(at(48)[2] < at(36)[2] + 25, 'Chrome itself has stopped growing'); await b.close();
}
await srv.close(); console.log(bad ? `\n${bad} WRONG` : '\nOK'); process.exit(bad ? 1 : 0);
