#!/usr/bin/env node
/* Does the deck still fit on the device at the end of the term (v99)? Safari gives a site 5 MB of localStorage at two
   bytes a character, and a deck that does not fit is a day of study that is gone when the app closes.

   A device as v98 leaves it (the deck, three daily copies, the two copies from before a change to every card) studies
   every day to 26 February in the real sitting, so many answers a day (the day's set, then rounds of Learn again), and is
   closed and opened again each night. After every day: the deck on the device is the one in memory, no save was refused,
   no banner; the next morning everything is there. Since v99: the old keys are gone, there are never more than fourteen daily copies, and
   the newest one reads back as a whole deck.

     node tools/storage.mjs                          the harness's made-up deck, 90 and 220 answers a day, in Chrome with the limit imposed
     node tools/storage.mjs --deck <backup>          a copy of a real deck (read only; it never leaves this machine)
     node tools/storage.mjs --webkit <folder>        in WebKit with its own limit (Playwright installed in that folder, as for tools/webkit.mjs)
     node tools/storage.mjs --dir <folder>           another copy of the app     --answers 90,220   --to 2027-02-26   --verbose */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, chrome } from './lib/browser.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf('--' + n); return i < 0 ? d : (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true); };
const dir = resolve(opt('dir', root)), verbose = !!opt('verbose', false), pw = opt('webkit', '');
const deck = (() => { const f = opt('deck', ''); if (f) { const d = JSON.parse(readFileSync(resolve(f), 'utf8')); delete d._app; delete d._savedAt; return JSON.stringify(d); }
  return JSON.parse(readFileSync(join(root, 'tools/snap/fixtures/deck.json'), 'utf8')).shida_b1_fsrs_v2; })();
const DAY0 = opt('from', '2026-12-28'), DAY1 = opt('to', '2027-02-26'), sleep = ms => new Promise(r => setTimeout(r, ms));
const DAYS = []; for (let t = Date.parse(DAY0); t <= Date.parse(DAY1); t += 864e5) DAYS.push(new Date(t).toISOString().slice(0, 10));

const prelude = limit => `(() => {
  const R = Date, k = '__clock'; const now = () => +sessionStorage.getItem(k) || Date.parse('${DAY0}T09:00:00+08:00');
  window.__tick = ms => sessionStorage.setItem(k, String(now() + ms));
  window.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(now()); } static now() { return now(); } };
  let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  if (!sessionStorage.getItem('__seeded')) { sessionStorage.setItem('__seeded', '1'); localStorage.clear(); const d = ${JSON.stringify(deck)}, day = i => new R(now() - i * 864e5).toISOString().slice(0, 10);
    localStorage.setItem('shida_b1_fsrs_v2', d); localStorage.setItem('zika_device_id', 'devroom'); localStorage.setItem('zika_device', 'iPhone');
    for (const [k, v] of [['zika_pre_v69', d], ['zika_pre_spread', d], ['zika_snap_v1', JSON.stringify({ [day(3)]: d, [day(2)]: d, [day(1)]: d })]]) try { localStorage.setItem(k, v); } catch (e) {} }
  window.__used = () => { let n = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); n += k.length + localStorage.getItem(k).length; } return n * 2; };
  window.__refused = 0; const put = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { if (this === localStorage) { if (${limit}) { const old = localStorage.getItem(k); if (__used() + 2 * ((old === null ? k.length : -old.length) + String(v).length) > ${limit}) { window.__refused++; throw new DOMException('The quota has been exceeded.', 'QuotaExceededError'); } }
    try { return put.call(this, k, v); } catch (e) { window.__refused++; throw e; } } return put.call(this, k, v); };
  window.confirm = () => true; window.alert = () => {};
})();`;

/* n answers, the way a finger gives them: each a task of its own, because the app stores once a tap */
const study = n => `(async () => {
  const ch = new MessageChannel(), tap = () => new Promise(ok => { ch.port1.onmessage = ok; ch.port2.postMessage(0); }), t0 = sdAnswers(sdDay(tmToday())).length;
  let s = ${n} + Date.now() % 9973; const die = () => (s = (s * 48271) % 2147483647) / 2147483647, got = () => sdAnswers(sdDay(tmToday())).length - t0;
  S.settings.goal = 'free'; go('rev'); if (!TS.on) tmSitStart(); let rounds = 0;
  for (let i = 0; i < ${n} * 6 && got() < ${n}; i++) {
    if (!TS.cur) { if (LA.r) laLeave(); const Ls = tmM().lessons.filter(L => L.ids ? L.ids.length : laWords(L.l, 0).length), L = Ls[rounds % Ls.length]; if (rounds++ > 40) break;
      const ids = laWords(L.l, 0).filter(id => tmWordSt(id)); if (ids.length) laRun(ids, 1); await tap(); continue; }
    if (TS.kind === 'look') { laSeen(); __tick(9000); await tap(); continue; }
    const kind = TS.kind, x = die(); tmSitReveal(); tmSitKey(kind === 'new' ? (x < .15 ? 3 : 2) : x < .12 ? 1 : x < .2 ? 2 : 3); __tick(24000); await tap();
  }
  if (LA.r) laLeave(); go('home'); if (typeof CP !== 'undefined') await CP.q; await tap();
  const raw = localStorage.getItem('shida_b1_fsrs_v2'), old = ['zika_snap_v1', 'zika_pre_v69', 'zika_pre_spread'].filter(k => localStorage.getItem(k)), out = { got: got(), deck: raw.length * 2, used: __used(), same: raw === JSON.stringify(S), refused: __refused, unstored: !!DECK_UNSTORED, banner: !!(document.getElementById('saveBanner') || { style: { display: 'none' } }).style.display.replace('none', ''), old, sum: Object.keys(S.cards).length + ' ' + JSON.stringify(S.log).length + ' ' + JSON.stringify(S.study).length };
  if (typeof CP !== 'undefined') { const l = await cpRead(), d = l.filter(x => /^day:/.test(x.id)); out.copies = d.length; out.pre = l.length - d.length; const c = d.length ? JSON.parse(await cpGet(d[0].id)) : null; out.newest = !!c && d[0].id === 'day:' + dkey(new Date()) && Object.keys(c.cards).length > 100; }
  return JSON.stringify(out); })()`;

/* one page of one browser: go(url), js(expression) */
async function chromePage() {
  const B = await chrome(), { targetId } = await B.send('Target.createTarget', { url: 'about:blank' }), { sessionId: s } = await B.send('Target.attachToTarget', { targetId, flatten: true }), cmd = (m, p) => B.send(m, p, s);
  await cmd('Page.enable'); await cmd('Runtime.enable');
  return { limit: 5 * 1024 * 1024, init: src => cmd('Page.addScriptToEvaluateOnNewDocument', { source: src }), go: url => cmd('Page.navigate', { url }), close: () => B.close(),
    js: async e => { const r = await cmd('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; } };
}
async function webkitPage(origin) {
  const b = await createRequire(join(resolve(pw), 'package.json'))('playwright').webkit.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Taipei', serviceWorkers: 'block' });
  await ctx.route(u => !String(u).startsWith(origin), r => r.abort('internetdisconnected')); const page = await ctx.newPage();
  return { limit: 0, init: src => page.addInitScript({ content: src }), go: url => page.goto(url), js: e => page.evaluate(e), close: () => b.close() };
}

async function walk(srv, n) {
  const origin = `http://127.0.0.1:${srv.port}`, P = pw ? await webkitPage(origin) : await chromePage(), bad = []; let sum = '', first = 0, last = null, most = 0;
  try {
    await P.init(prelude(P.limit));
    for (const day of DAYS) {
      const say = t => bad.push(`${day}: ${t}`);
      if (day !== DAYS[0]) await P.js(`sessionStorage.setItem('__clock', String(Date.parse('${day}T09:00:00+08:00'))); 1`);
      await P.go(origin + '/index.html?d=' + day); for (let i = 0; ; i++) { await sleep(15); if (await P.js('!!window.zikaStarted').catch(() => false)) break; if (i > 600) throw new Error('the app did not start'); }
      const at = await P.js(`Object.keys(S.cards).length + ' ' + JSON.stringify(S.log).length + ' ' + JSON.stringify(S.study).length`); if (sum && at !== sum) say(`the evening's deck (${sum}) is not this morning's (${at})`);
      const r = JSON.parse(await P.js(study(n))); sum = r.sum; last = r; first = first || r.used; most = Math.max(most, r.used);
      if (r.got < n) say(`only ${r.got} answers`); if (!r.same) say('the deck on the device is not the one in memory'); if (r.unstored || r.banner) say(`not stored${r.banner ? ', and the banner is up' : ''} (${r.refused} refusals)`);
      if (r.copies !== undefined) { if (r.old.length) say('still beside the deck: ' + r.old.join(', ')); if (r.copies > 14 || r.copies < Math.min(14, DAYS.indexOf(day) + 4)) say(r.copies + ' daily copies'); if (r.pre !== 2) say(r.pre + ' copies from before a change'); if (!r.newest) say('today has no whole copy'); }
      if (verbose) console.log(`    ${n} · ${day}  deck ${(r.deck / 1048576).toFixed(2)} MB  all ${(r.used / 1048576).toFixed(2)} MB  refused ${r.refused}  copies ${r.copies}`);
      if (bad.length > 6) break;
    }
  } catch (e) { bad.push('threw: ' + String(e.message).slice(0, 300)); }
  await P.close();
  console.log(`${bad.length ? '✗' : '✓'} ${n} answers a day${pw ? ', WebKit’s own limit' : ''}: ${(first / 1048576).toFixed(2)} MB used after the first day, ${(most / 1048576).toFixed(2)} at most${last ? `, the deck ${(last.deck / 1048576).toFixed(2)} MB at the end` : ''}` + bad.map(b => '\n    ' + b).join(''));
  return bad.length;
}
const srv = await serve(dir), t0 = Date.now(), out = await Promise.all(String(opt('answers', '90,220')).split(',').map(n => walk(srv, +n)));
await srv.close(); const n = out.filter(Boolean).length;
console.log(n ? `\nFAILED — ${n} of ${out.length} (${Math.round((Date.now() - t0) / 1000)} s)` : `\nOK — every day to ${DAY1}, ${DAYS.length} days (${Math.round((Date.now() - t0) / 1000)} s)`);
process.exit(n ? 1 : 0);
