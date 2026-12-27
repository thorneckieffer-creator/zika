#!/usr/bin/env node
/* The days of the term one at a time (v87): 26 December to 9 January in the real sitting, on a clock that is set.

   Four ways of studying them, each in a browser storage of its own:
     full    the whole set every day
     ten     ten words a day, whatever is owed
     skip    the whole set, three days with nothing (30 December to 1 January), then the whole set again
     mixed   the whole set to 30 December, ten words a day to 4 January, nothing for three days, then the whole set;
             studied at ten to midnight, so that the date changes in the middle of the sitting
   In every sitting the app is closed (reloaded) again and again: with a card turned over and not graded, in the same
   instant as an answer, with the deck half put away by a browser that refuses to store it, and between two cards.

   After every day it must hold:
     each word written holds its last write, and the day's counts are the answers given: none lost, none twice;
     nothing else in the deck moved: every other card is as it was in the morning;
     a word written right is not asked again that day, and comes back on a later one; a missed one is back tomorrow;
     what was owed and not done is owed the next day (but for a word only the eve pass pulled forward), and a whole set
     leaves nothing owed;
     the term's line for the day says what the cards say; the page threw nothing.

     TZ=Asia/Taipei node tools/days.mjs     on a machine that is not on Taiwan's time (the same for devices.mjs)
     node tools/days.mjs                    this working copy, the harness's made-up deck
     node tools/days.mjs --deck <backup>    a copy of a real deck (read only; it never leaves this machine)
     node tools/days.mjs --dir <folder>     another copy of the app      --only <way>     --verbose (each day's numbers) */
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, chrome } from './lib/browser.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf('--' + n); return i < 0 ? d : (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true); };
const dir = resolve(opt('dir', root)), only = opt('only', ''), verbose = !!opt('verbose', false);
const deck = (() => { const f = opt('deck', ''); if (f) { const d = JSON.parse(readFileSync(resolve(f), 'utf8')); delete d._app; delete d._savedAt; return JSON.stringify(d); }
  return JSON.parse(readFileSync(join(root, 'tools/snap/fixtures/deck.json'), 'utf8')).shida_b1_fsrs_v2; })();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const DAYS = Array.from({ length: 15 }, (_, i) => new Date(Date.UTC(2026, 11, 26 + i)).toISOString().slice(0, 10));
const between = (d, a, b) => d >= a && d <= b;
const WAYS = {
  full: { at: '09:00', n: () => Infinity },
  ten: { at: '19:30', n: () => 10 },
  skip: { at: '09:00', n: d => between(d, '2026-12-30', '2027-01-01') ? 0 : Infinity },
  mixed: { at: '23:50', n: d => d <= '2026-12-30' ? Infinity : d <= '2027-01-04' ? 10 : d <= '2027-01-07' ? 0 : Infinity },
};

/* the clock is kept in the storage, so that it goes on across a reload; the page's own dice are seeded */
const prelude = `(() => {
  const R = Date, k = '__clock'; window.__tick = ms => localStorage.setItem(k, String(+localStorage.getItem(k) + ms));
  const now = () => +localStorage.getItem(k) || R.now();
  window.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(now()); } static now() { return now(); } };
  let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  if (!localStorage.getItem('shida_b1_fsrs_v2')) { localStorage.setItem('shida_b1_fsrs_v2', ${JSON.stringify(deck)}); localStorage.setItem('zika_device_id', 'devday'); localStorage.setItem('zika_device', 'Mac'); }
})();`;

/* the sitting, inside the page: answers until \`max\` words are written or the set is done, or until this visit's share
   is up; it hands back what it answered, and how it left off */
const visit = `(async ({ max, share, how, seed }) => {
  let s = seed; const die = () => (s = (s * 48271) % 2147483647) / 2147483647, out = [];
  S.settings.goal = 'free';   /* until he stops: how much is his to choose since v92, and these ways choose it by the word */
  go('rev'); if (!TS.on) tmSitStart();
  let given = 0; const ch = new MessageChannel(), tap = () => new Promise(ok => { ch.port1.onmessage = ok; ch.port2.postMessage(0); });   /* each answer is a tap of its own: the app stores once a tap */
  while (TS.cur && given < share) {
    const words = new Set([...__done, ...out.filter(x => x.kind !== 'read').map(x => x.id)]); if (words.size >= max && (TS.kind === 'read' || !words.has(TS.cur))) break;   /* the flashcards of the past lessons (v93) come in between and count for nothing here */
    const id = TS.cur, kind = TS.kind; tmSitReveal();
    if (given === share - 1 && how === 'turned') return { out, left: 'turned over ' + id };
    const x = die(), g = kind === 'new' ? (x < .15 ? 3 : 2) : kind === 'again' ? 3 : x < .12 ? 1 : x < .2 ? 2 : 3;
    const before = JSON.stringify(S.log), full = given === share - 1 && /^refused/.test(how);
    if (full) { const put = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'shida_b1_fsrs_v2') throw new DOMException('full', 'QuotaExceededError'); return put.call(this, k, v); }; const stored = JSON.stringify([S.cards, S.log]); tmSitKey(g); await tap(); if (how === 'refused') Storage.prototype.setItem = put;   /* 'refused for good': until the page is gone */
      return { out, left: how, stored, try: { id, kind, g, at: Date.now(), day: tmToday(), counted: JSON.stringify(S.log) !== before } }; }
    tmSitKey(g); out.push({ id, kind, g, at: Date.now(), day: tmToday(), counted: JSON.stringify(S.log) !== before }); given++; __tick(17000);
    if (!(given === share && how === 'instant')) await tap();
    if (given === share && how === 'instant') { window.__left = 1; setTimeout(() => location.reload(), 0); return { out, left: 'instant' }; }
  }
  return { out, left: TS.cur ? 'between' : 'done' };
})`;

const wrote = x => x.kind !== 'read';
async function walk(srv, name) {
  const way = WAYS[name], B = await chrome(), bad = [], errors = [], rows = []; let seed = 11, answers = 0, closes = 0, kept = 0, gaveUp = 0;
  const { targetId } = await B.send('Target.createTarget', { url: 'about:blank' }), { sessionId: s } = await B.send('Target.attachToTarget', { targetId, flatten: true });
  B.on(m => { if (m.sessionId === s && m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); });
  const cmd = (m, p) => B.send(m, p, s);
  const js = async e => { const r = await cmd('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const ready = async () => { for (let i = 0; i < 600; i++) { await sleep(10); if (await js('document.readyState==="complete"&&typeof DECK_READY!=="undefined"&&DECK_READY&&!!window.zikaStarted&&!window.__left').catch(() => false)) return; } throw new Error('the app did not start'); };
  const load = async () => { closes++; await js('window.__left=1').catch(() => {}); await cmd('Page.navigate', { url: `http://127.0.0.1:${srv.port}/index.html` }); await ready(); };
  const deckNow = () => js(`JSON.stringify({ cards: Object.assign({}, tmCards(), S.cards), log: S.log, line: (tmGet().days || {})[tmToday()] || null, plan: (() => { const p = tmNow(); return { due: p.due.map(x => x.id), pend: p.pend.map(x => x.id), fresh: p.fresh.map(x => x.id), again: p.again.map(x => x.id), done: p.done, left: p.left, rolled: p.rolled, total: p.total }; })() })`).then(JSON.parse);
  const total = log => Object.values(log).reduce((t, x) => t + (x.rev || 0) + (x.new || 0), 0);
  try {
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Page.addScriptToEvaluateOnNewDocument', { source: prelude });
    await cmd('Page.navigate', { url: `http://127.0.0.1:${srv.port}/manifest.webmanifest` }); await sleep(150);
    let owed = null, was = null;
    for (const day of DAYS) {
      const say = t => bad.push(`${day}: ${t}`), n = way.n(day);
      await js(`localStorage.setItem('__clock', String(Date.parse('${day}T${way.at}:00')))`);
      if (!n) { rows.push({ day, skipped: 1 }); continue; }
      await load(); const a = await deckNow();
      if (was && JSON.stringify(was.cards) !== JSON.stringify(a.cards)) say('the cards changed overnight');
      if (owed) { const now = new Set([...a.plan.due, ...a.plan.pend, ...a.plan.fresh]), gone = owed.filter(id => !now.has(id) && !a.plan.rolled); if (gone.length) say(`${gone.length} words owed before are not owed now (${gone.slice(0, 4).join(', ')})`); }
      const made = []; let left = '';
      const HOW = ['turned', 'instant', 'refused', 'between', 'refused for good']; let k = 0;
      while (left !== 'done') {
        const how = HOW[k++ % 5], r = await js(`window.__done=${JSON.stringify([...new Set(made.filter(wrote).map(x => x.id))])};${visit}(${JSON.stringify({ max: n === Infinity ? 1e9 : n, share: Math.max(9, Math.ceil(a.plan.left / 12)) + (k % 5), how, seed: seed += 97 })})`.replace('Infinity', '1e9'));
        made.push(...r.out); left = r.left; const was0 = r.stored; const full = n !== Infinity && new Set(made.filter(wrote).map(x => x.id)).size >= n;
        const mem = how === 'instant' && r.left === 'instant' ? null : await js('JSON.stringify([S.cards,S.log])');
        if (r.left === 'instant') { closes++; await ready(); } else await load();
        const back = await js('JSON.stringify([S.cards,S.log])');
        if (mem && !r.try && mem !== back) say(`closed (${r.left.split(' ')[0]}), the deck came back different`);
        /* an answer the browser would not store: the app stores it on the way out if it can by then. Card and count together, or neither */
        if (r.try) { const there = back === mem; if (there) { made.push(r.try); kept++; } else { gaveUp++; if (back !== was0) say('an answer the browser refused was half stored'); } if (r.left === 'refused' && !there) say('storage was back, and the answer was not stored on the way out'); }
        if (full && left !== 'done') { left = 'done'; }
        if (k > 60) { say('the sitting does not end'); break; }
      }
      const b = await deckNow(), last = {}, seen = {}; for (const x of made) (wrote(x) ? last : seen)[x.id] = x; answers += made.length;
      const lost = Object.values(last).filter(x => Math.abs((b.cards[x.id + ':prod'] || {}).last - x.at) > 1000 || !b.cards[x.id + ':prod']); if (lost.length) say(`${lost.length} writes are not on their cards (${lost.slice(0, 4).map(x => x.id).join(', ')})`);
      const lostR = Object.values(seen).filter(x => Math.abs((b.cards[x.id + ':rec'] || {}).last - x.at) > 1000); if (lostR.length) say(`${lostR.length} flashcards are not on their cards (${lostR.slice(0, 4).map(x => x.id).join(', ')})`);
      const counted = made.filter(x => x.counted).length, d = total(b.log) - total(a.log); if (d !== counted) say(`the counts went up by ${d}, ${counted} answers were counted`);
      const graded = made.filter(x => x.kind !== 'new' || x.g === 3).length; if (counted !== graded) say(`${graded} answers graded, ${counted} counted`);
      const moved = Object.keys(b.cards).filter(id => !(/:rec$/.test(id) ? seen[id.slice(0, -4)] || last[id.slice(0, -4)] : last[id.replace(/:prod$/, '')]) && JSON.stringify(a.cards[id]) !== JSON.stringify(b.cards[id])); if (moved.length) say(`${moved.length} cards nobody touched moved (${moved.slice(0, 4).join(', ')})`);
      const gone = Object.keys(a.cards).filter(id => !b.cards[id]); if (gone.length) say(`${gone.length} cards are gone`);
      const rights = {}; for (const x of made) if (x.g === 3) { const id = x.id + (wrote(x) ? '' : ' read'); rights[id] = (rights[id] || 0) + 1; } const twice = Object.keys(rights).filter(id => rights[id] > 1); if (twice.length) say(`written right and asked again the same day: ${twice.slice(0, 4).join(', ')}`);
      for (const x of Object.values(last)) { const t = (b.cards[x.id + ':prod'] || {}).t; if (!t) continue; const firstG = made.find(y => y.id === x.id && wrote(y) && y.kind !== 'new') || x; if (t.r > 0 && !(t.d > day)) say(`${x.id} written today and due ${t.d}`); if (firstG.g === 1 && t.d !== DAYS[DAYS.indexOf(day) + 1] && day !== DAYS[14]) say(`${x.id} missed today and back on ${t.d}`); }
      if (n === Infinity && (b.plan.left || b.plan.again.length)) say(`the set is done and ${b.plan.left + b.plan.again.length} are still owed`);
      if (made.length && (!b.line || b.line.done !== b.plan.done)) say(`the term's line says ${b.line && b.line.done} done, the cards ${b.plan.done}`);
      /* what the eve pass alone asked for (a word due on a later day, pulled forward for tomorrow's 聽寫) goes back to its own day when it was not reached */
      owed = [...b.plan.due.filter(id => ((b.cards[id + ':prod'] || {}).t || {}).d <= day), ...b.plan.pend]; was = b; rows.push({ day, set: a.plan.total, rolled: a.plan.rolled, words: Object.keys(last).length, answers: made.length, left: b.plan.left, end: b.plan.total });
    }
    if (errors.length) bad.push('page errors: ' + [...new Set(errors)].slice(0, 3).join(' / ').slice(0, 400));
  } catch (e) { bad.push('threw: ' + String(e.message).slice(0, 400)); }
  finally { await B.close(); }
  return { name, bad, answers, closes, kept, gaveUp, rows };
}

const srv = await serve(dir), t0 = Date.now(), out = await Promise.all(Object.keys(WAYS).filter(w => !only || w === only).map(async w => { const r = await walk(srv, w);
  console.log(`${r.bad.length ? '✗' : '✓'} ${r.name} · ${r.answers} answers over ${r.rows.filter(x => !x.skipped).length} days, closed ${r.closes} times, storage refused ${r.kept + r.gaveUp} times` + r.bad.slice(0, 12).map(b => '\n    ' + b).join('') + (r.bad.length > 12 ? `\n    … and ${r.bad.length - 12} more` : ''));
  if (verbose) for (const x of r.rows) console.log(x.skipped ? `    ${x.day}  nothing studied` : `    ${x.day}  set ${String(x.set).padStart(3)}  rolled ${String(x.rolled).padStart(3)}  words ${String(x.words).padStart(3)}  answers ${String(x.answers).padStart(3)}  still owed ${x.left}  set at the end ${x.end}`); return r; }));
await srv.close(); const n = out.filter(r => r.bad.length).length;
console.log(n ? `\n${n} of ${out.length} ways lost, doubled or misplaced something (${Math.round((Date.now() - t0) / 1000)} s)` : `\nOK — ${out.length} ways, 15 days each: no write lost, none counted twice (${Math.round((Date.now() - t0) / 1000)} s)`);
process.exit(n ? 1 : 0);
