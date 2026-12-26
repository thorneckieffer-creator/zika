#!/usr/bin/env node
/* Merge an older backup of a deck into the live one, on copies, and say exactly what changed.

     node tools/merge_deck.mjs compare <live.json> <old.json>              what the old file has that the live deck lacks
     node tools/merge_deck.mjs merge   <live.json> <old.json> --out <f>    the same report, and the merged deck written to <f>
     node tools/merge_deck.mjs selftest                                    the rules, tried on the harness's deck

   Both files are what Settings → Export (or the automatic backup file) writes: the deck as one JSON object.
   Nothing here touches a browser, the room or a device. Applying a merged file is done by hand, by Import on the
   Mac, after its counts have been read (docs/roadmap.md, "The 7 November backup file").

   The merge itself is the app's: js/merge.js, run here as it is (since v76 the app merges two devices' copies of the
   deck with it, js/sync.js). Its rules are written at the top of that file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const app = vm.createContext({});
for (const f of ['data/course', 'data/words', 'js/term', 'js/merge']) vm.runInContext(readFileSync(join(root, f + '.js'), 'utf8').replace(/^(const|let) /gm, 'var '), app);   /* the course and term.js: when a study day begins */
const clone = x => JSON.parse(JSON.stringify(x));
const studied = c => app.mgStudied(c);
const dayTotal = e => app.mgDayTotal(e);
const DAY_FIELDS = ['log', ...app.MG_DAYS];
export const mergeDecks = (live, old, dev) => clone(app.mgDecks(live, old, dev));

const dkey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
/* the streak as js/home.js counts it, as of the deck's own last day of study */
export function streakOf(S, asOf) {
  const log = S.log || {}, days = Object.keys(log).filter(d => dayTotal(log[d]) > 0).sort();
  if (!days.length) return 0;
  const d = new Date((asOf || days[days.length - 1]) + 'T12:00:00'); let n = 0;
  if (!dayTotal(log[dkey(d)])) d.setDate(d.getDate() - 1);
  while (dayTotal(log[dkey(d)]) > 0) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
export function counts(S, asOf) {
  const cards = Object.entries(S.cards || {}), words = new Set(cards.filter(([id]) => /^w\d+:/.test(id)).map(([id]) => id.split(':')[0]));
  const log = S.log || {}, days = Object.keys(log).sort(), last = days[days.length - 1] || '';
  return { words: words.size, cards: cards.length, started: cards.filter(([, c]) => studied(c)).length, grammar: cards.filter(([id]) => id.startsWith('g:')).length,
    daysStudied: days.filter(d => dayTotal(log[d]) > 0).length, lastDay: last, reviewsAll: days.reduce((a, d) => a + dayTotal(log[d]), 0), streak: streakOf(S, asOf),
    marks: Object.keys((S.mtest && S.mtest.res) || {}).length, hard: (S.hard || []).length, myWords: Object.keys((S.my && S.my.w) || {}).length };
}
/* what must hold of any merge: nothing either file had is behind where it was */
export function lost(live, old, merged) {
  const out = [];
  for (const [name, src] of [['live', live], ['old', old]]) {
    for (const [id, c] of Object.entries(src.cards || {})) { const m = merged.cards[id]; if (!m) out.push(`${name}: card ${id} is gone`); else if (studied(c) && (!studied(m) || (m.last || 0) < (c.last || 0))) out.push(`${name}: card ${id} went back`); }
    for (const f of DAY_FIELDS) for (const [d, e] of Object.entries(src[f] || {})) if (dayTotal((merged[f] || {})[d]) < dayTotal(e)) out.push(`${name}: ${f} ${d} is lower`);
    for (const id of Object.keys((src.mtest && src.mtest.res) || {})) if (!merged.mtest || merged.mtest.res[id] === undefined) out.push(`${name}: writing-test mark ${id} is gone`);
    for (const id of src.hard || []) if (!(merged.hard || []).includes(id)) out.push(`${name}: hard-list entry ${id} is gone`);
  }
  for (const k of ['settings', 'exam', 'pick', 'sib', 'conf']) if (JSON.stringify(merged[k]) !== JSON.stringify(live[k])) out.push(`${k} is not the live deck's`);
  for (const part of ['w', 't']) for (const [id, x] of Object.entries((live.my && live.my[part]) || {})) if (JSON.stringify(((merged.my || {})[part] || {})[id]) !== JSON.stringify(x)) out.push(`My words: ${id} is not the live deck's`);
  return out;
}

function show(live, old, merged, R) {
  const asOf = counts(live).lastDay > counts(old).lastDay ? counts(live).lastDay : counts(old).lastDay;
  const a = counts(live, asOf), o = counts(old, asOf), m = counts(merged, asOf), row = (label, k) => console.log(`  ${label.padEnd(26)} ${String(a[k]).padStart(10)} ${String(o[k]).padStart(10)} ${String(m[k]).padStart(10)}`);
  console.log(`\n  ${''.padEnd(26)} ${'live'.padStart(10)} ${'old file'.padStart(10)} ${'merged'.padStart(10)}`);
  row('words in the deck', 'words'); row('cards', 'cards'); row('cards studied', 'started'); row('grammar cards', 'grammar'); row('days studied', 'daysStudied'); row('last day studied', 'lastDay');
  row('reviews, all days', 'reviewsAll'); row(`streak as of ${asOf}`, 'streak'); row('writing-test marks', 'marks'); row('hard list', 'hard'); row('My words', 'myWords');
  console.log(`\n  From the old file: ${R.cardsNewer.length} cards with a later review, ${R.cardsAdded.length} cards the live deck did not have, ${R.marks.length} writing-test marks, ${R.hard.length} hard-list entries, ${R.hist.length} time-lapse days${Object.keys(R.tallies).length ? ', drill tallies: ' + Object.entries(R.tallies).map(([k, n]) => k + ' ' + n).join(', ') : ''}.`);
  const days = Object.keys(R.days).sort();
  if (days.length) { console.log(`  Days changed (${days.length}):`); for (const d of days) console.log(`    ${d}  ${R.days[d].join('; ')}   live ${dayTotal((live.log || {})[d])} · old ${dayTotal((old.log || {})[d])} · merged ${dayTotal((merged.log || {})[d])}`); }
  else console.log('  No day changed.');
  const list = (name, ids) => { if (ids.length) console.log(`  ${name}: ${ids.slice(0, 60).join(' ')}${ids.length > 60 ? ' … and ' + (ids.length - 60) + ' more' : ''}`); };
  list('Later review in the old file', R.cardsNewer); list('Cards added', R.cardsAdded); list('Marks added', R.marks); list('Hard list added', R.hard);
  if (R.myWords.length) console.log(`  My words added (the live deck lacked them): ${R.myWords.slice(0, 40).join(' ')}${R.myWords.length > 40 ? ' …' : ''}. A word deleted on purpose comes back this way; take it out again in My words.`);
  const bad = lost(live, old, merged);
  console.log(bad.length ? `\n  ✗ ${bad.length} thing(s) went backwards:\n    ` + bad.slice(0, 30).join('\n    ') : '\n  ✓ Nothing in either file is behind where it was; settings, the exam and the live deck\'s own My words are as they were.');
  return bad.length;
}

function selftest() {
  const here = dirname(fileURLToPath(import.meta.url)), fx = JSON.parse(readFileSync(join(here, 'snap', 'fixtures', 'deck.json'), 'utf8')), src = fx.localStorage || fx;
  const live = typeof src.shida_b1_fsrs_v2 === 'string' ? JSON.parse(src.shida_b1_fsrs_v2) : src.shida_b1_fsrs_v2, old = clone(live);
  let fails = 0; const ok = (name, cond) => { console.log(`  ${cond ? '✓' : '✗'} ${name}`); if (!cond) fails++; };
  const ids = Object.keys(live.cards).filter(id => studied(live.cards[id])), days = Object.keys(live.log).sort();
  /* the old file: a later review of one card, an earlier one of another, a card and a day and a mark the live deck lacks, a smaller and a larger count */
  old.cards[ids[0]].last = live.cards[ids[0]].last + 5000; old.cards[ids[0]].reps = 99;
  old.cards[ids[1]].last = live.cards[ids[1]].last - 5000; old.cards[ids[1]].reps = 1;
  old.cards['w999999:rec'] = { st: 'rev', S: 3, D: 5, due: 1, last: 1, reps: 1, lapses: 0 };
  const queuedOnly = Object.keys(live.cards).find(id => !studied(live.cards[id])); if (queuedOnly) { old.cards[queuedOnly] = { st: 'rev', S: 2, D: 5, due: 2, last: 2, reps: 1, lapses: 0 }; }
  old.cards[ids[2]] = {};                                             /* queued in the old file, studied in the live deck */
  old.log['2026-09-01'] = { rev: 7, new: 3 }; old.log[days[0]] = { rev: 1, new: 0 }; old.log[days[1]] = { rev: 500, new: 9 };
  old.mtest = old.mtest || {}; old.mtest.res = Object.assign({}, old.mtest.res, { w999999: 'l' }); old.hard = (old.hard || []).concat(['w999999']);
  old.settings = Object.assign({}, old.settings, { newPerDay: 99 }); delete live.cards['w999999:rec'];
  const { deck: m, report: R } = mergeDecks(live, old);
  ok('a later review in the old file wins', m.cards[ids[0]].reps === 99 && R.cardsNewer.includes(ids[0]));
  ok('an earlier review in the old file loses', m.cards[ids[1]].reps === live.cards[ids[1]].reps);
  ok('a card the live deck lacks is added', !!m.cards['w999999:rec']);
  ok('a card studied only in the old file replaces a queued one', !queuedOnly || studied(m.cards[queuedOnly]));
  ok('a queued card never replaces a studied one', studied(m.cards[ids[2]]));
  ok('a day the live deck lacks is added', dayTotal(m.log['2026-09-01']) === 10);
  ok('a day both have keeps the larger count', dayTotal(m.log[days[0]]) === dayTotal(live.log[days[0]]) && dayTotal(m.log[days[1]]) === 509);
  ok('a mark and a hard-list entry the live deck lacks are added', m.mtest.res.w999999 === 'l' && m.hard.includes('w999999') && m.hard.slice(0, (live.hard || []).length).join() === (live.hard || []).join());
  ok('settings stay the live deck\'s', m.settings.newPerDay === live.settings.newPerDay);
  /* two devices, each with a day the other has not seen: both days' work survives, from either side */
  const a = clone(live), b = clone(live), [x, y] = ids.slice(3, 5);
  a.cards[x] = Object.assign({}, a.cards[x], { last: a.cards[x].last + 86400000, reps: 50 }); a.log['2027-01-05'] = { rev: 30, new: 2 };
  b.cards[y] = Object.assign({}, b.cards[y], { last: b.cards[y].last + 86400000, reps: 60 }); b.log['2027-01-06'] = { rev: 20, new: 1 };
  b.my = b.my || {}; b.my.w = Object.assign({}, b.my.w, { 'uzz-1': { zh: '試', py: 'shì', en: 'try' } });
  const ab = mergeDecks(a, b).deck, ba = mergeDecks(b, a).deck;
  ok('two devices\' unsent days both survive, whichever merges', [ab, ba].every(d => d.cards[x].reps === 50 && d.cards[y].reps === 60 && dayTotal(d.log['2027-01-05']) === 32 && dayTotal(d.log['2027-01-06']) === 21 && d.my.w['uzz-1']));
  /* the record of his study (v92). The sittings that v90 and v91 kept in a term day become sessions of it, whichever side
     has them; a session, an answer or an entry on paper of two devices is there once, from either side; merging again adds
     nothing; an answer taken back and an entry taken out stay so */
  const sit = (dv, s, e, w) => ({ s, e, w, n: 1, x: 0, tw: (e - s) - 1000, tn: 1000, dv }), SD = '2027-01-05';
  const sa = clone(live), sb = clone(live);
  for (const d of [sa, sb]) { d.term = d.term || { lessons: {} }; d.term.days = Object.assign({}, d.term.days); }
  sa.term.days[SD] = { due: 40, done: 12, new: 2, miss: 0, rolled: 0, fin: 0, sit: [sit('mac', 1000, 400000, 12), sit('ipad', 500, 90000, 3)] };
  sb.term.days[SD] = { due: 40, done: 20, new: 2, miss: 1, rolled: 0, fin: 0, sit: [sit('ipad', 500, 200000, 8), sit('iphone', 600000, 900000, 9)] };
  sb.study = { v: 1, days: { [SD]: { a: { iphone: '0001w3aa.5,0009w3ab.7' }, p: [{ at: 5, dv: 'iphone', m: 30, l: 35, n: '' }] } } };
  sa.study = { v: 1, days: { [SD]: { a: { mac: '0003n2ac.9', iphone: '0001w3aa.5' }, p: [{ at: 9, dv: 'mac', m: 15, l: 35, n: '' }] } } };
  const sab = mergeDecks(sa, sb).deck, sba = mergeDecks(sb, sa).deck, day1 = d => d.study.days[SD], keys = d => day1(d).s.map(x => x.dv + '@' + x.s + ':' + x.w).join(' ');
  ok('two devices\' sessions of one day both survive, once each, the one that ran later kept, and leave the term\'s day', [sab, sba].every(d => keys(d) === 'ipad@500:8 mac@1000:12 iphone@600000:9' && d.term.days[SD].done === 20 && d.term.days[SD].sit === undefined));
  ok('two devices\' answers and time on paper both survive, once each', [sab, sba].every(d => day1(d).a.iphone === '0001w3aa.5,0009w3ab.7' && day1(d).a.mac === '0003n2ac.9' && day1(d).p.map(x => x.at).join() === '5,9'));
  ok('merging the study in again changes nothing', JSON.stringify(mergeDecks(sab, sb).deck) === JSON.stringify(sab) && JSON.stringify(mergeDecks(sab, sa).deck) === JSON.stringify(sab) && !mergeDecks(sab, sb).report.study.length);
  const back = clone(sab); day1(back).a.iphone = '0001wxaa.5,0009w3ab.7'; day1(back).p[0] = { at: 5, dv: 'iphone', x: 1 };
  ok('an answer taken back and an entry taken out stay so', [mergeDecks(sab, back).deck, mergeDecks(back, sab).deck].every(d => day1(d).a.iphone === '0001wxaa.5,0009w3ab.7' && day1(d).p[0].x === 1));
  ok('a record with nothing in it is not something to send', app.mgStudy(undefined, { v: 1, days: {} }) === undefined);
  const none = clone(sa); delete none.term.days[SD]; delete none.study;
  ok('a deck without a record takes the other\'s', keys(mergeDecks(none, sa).deck) === 'ipad@500:3 mac@1000:12' && day1(mergeDecks(none, sa).deck).a.mac === '0003n2ac.9');
  const own = app.mgSince(clone(sab), t => t > app.tmMs(SD) + 2000, SD, 'iphone').study.days[SD];
  ok('of a device\'s own study, only what came after a deck was put back is kept', own && own.a.iphone === '0009w3ab.7' && !own.a.mac && !own.s && !own.p);
  ok('a copy that is behind is a roll-back; one that is ahead is not', app.mgRolledBack(a, live) && !app.mgRolledBack(live, a) && app.mgRolledBack(a, b) && app.mgRolledBack(b, a));
  /* one day on two devices apart (v87): the shares are added, what no share explains is kept once */
  const D = '2027-01-07', day = (rev, nw, by) => ({ rev, new: nw, by }), p = clone(live), q = clone(live);
  p.log[D] = day(12, 1, { A: [2, 1] }); q.log[D] = day(15, 0, { B: [5, 0] }); p.seen = { A: 10, B: 5 }; q.seen = { A: 5, B: 10 };
  const pq = mergeDecks(p, q, 'A').deck, qp = mergeDecks(q, p, 'B').deck, L = d => [d.log[D].rev, d.log[D].new].join();
  ok('one day on two devices is added up, the shared part once', L(pq) === '17,1' && L(qp) === '17,1');
  ok('merged again, from either side, it is counted no more', L(mergeDecks(pq, q, 'A').deck) === '17,1' && L(mergeDecks(qp, pq, 'B').deck) === '17,1' && L(mergeDecks(pq, qp, 'A').deck) === '17,1');
  const u = clone(pq); u.log[D] = day(16, 1, { A: [1, 1], B: [5, 0] }); u.seen = { A: 20, B: 10 };
  ok('an answer taken back is not counted again by the other device', L(mergeDecks(qp, u, 'B').deck) === '16,1' && L(mergeDecks(u, qp, 'A').deck) === '16,1');
  const lacks = (a, b) => app.mgLacks({ seen: a }, b);
  ok('a copy made without this device\'s last one is known by it', lacks({ A: 9 }, { seen: { A: 5, B: 99 } }) && lacks({ A: 9 }, {}) && !lacks({ A: 9 }, { seen: { A: 9 } }) && !app.mgLacks({}, { seen: { B: 1 } }));
  ok('and one made without another device\'s, which this one holds', lacks({ A: 9, B: 7 }, { seen: { A: 9, B: 6 } }) && lacks({ A: 9, B: 7 }, { seen: { A: 9 } }));
  const T = 1000000000000, sn = app.mgSince({ cards: { a: { st: 2, reps: 1, last: T - 5 }, b: { st: 2, reps: 1, last: T + 5 } }, log: {}, my: {} }, t => t > T, '2001-09-09', 'A');
  ok('of a device\'s own work, what came after a deck was put back is told from what came before', !sn.cards.a && !!sn.cards.b);
  p.my = Object.assign({}, p.my, { log: { [D]: 4 }, by: { [D]: { A: [4] } } }); q.my = Object.assign({}, q.my, { log: { [D]: 3 }, by: { [D]: { B: [3] } } });
  ok('the day of My words is added up the same way', mergeDecks(p, q, 'A').deck.my.log[D] === 7);
  ok('nothing in either file went backwards', lost(live, old, m).length === 0);
  ok('merging the old file in again changes nothing', JSON.stringify(mergeDecks(m, old).deck) === JSON.stringify(m));
  ok('merging a deck with itself changes nothing', JSON.stringify(mergeDecks(live, live).deck) === JSON.stringify(live));
  ok('the inputs are not touched', old.cards[ids[0]].reps === 99 && live.cards[ids[0]].reps !== 99);
  console.log(fails ? `\n${fails} failed` : '\nall pass'); process.exit(fails ? 1 : 0);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [cmd, a, b] = process.argv.slice(2), outAt = process.argv.indexOf('--out'), out = outAt > 0 ? process.argv[outAt + 1] : null;
  if (cmd === 'selftest') selftest();
  else if ((cmd === 'compare' || cmd === 'merge') && a && b) {
    const live = JSON.parse(readFileSync(a, 'utf8')), old = JSON.parse(readFileSync(b, 'utf8'));
    if (!live.cards || !old.cards) { console.error('merge_deck: both files must be decks (an object with "cards")'); process.exit(2); }
    console.log(`live: ${a}${live._savedAt ? ' (saved ' + live._savedAt + ')' : ''}\nold:  ${b}${old._savedAt ? ' (saved ' + old._savedAt + ')' : ''}`);
    const { deck, report } = mergeDecks(live, old), bad = show(live, old, deck, report);
    if (cmd === 'merge') {
      if (!out) { console.error('\nmerge_deck: say where to write the merged deck with --out <file>'); process.exit(2); }
      if (bad) { console.error('\nmerge_deck: not written, because something went backwards'); process.exit(1); }
      writeFileSync(out, JSON.stringify(deck)); console.log(`\n  written: ${out}  (nothing else was changed; apply it by Import on the Mac, with the other devices closed)`);
    }
  } else { console.log('usage: node tools/merge_deck.mjs compare <live.json> <old.json> | merge <live.json> <old.json> --out <file> | selftest'); process.exit(2); }
}
