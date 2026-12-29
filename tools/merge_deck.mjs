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
  /* how a 聽寫 went (v94): the number that was ready and the result are kept from either side, and one taken back stays so */
  const q1 = { at: 7, dv: 'mac', l: 35, k: 'd1', n: 33, rd: ['w1482'] }, q2 = { at: 7, dv: 'mac', l: 35, k: 'd1', n: 33, w: ['w1483'] }, qa = clone(sab), qb = clone(sab); day1(qa).q = [q1]; day1(qb).q = [q1, q2];
  const qs = d => day1(d).q.map(x => (x.rd ? 'ready' : 'result') + (x.x || '')).sort().join(' '), out = clone(qb); day1(out).q[1] = Object.assign({}, q2, { x: 1 });
  ok('how a 聽寫 went survives a merge, once, and taken back stays so', [mergeDecks(qa, qb).deck, mergeDecks(qb, qa).deck].every(d => qs(d) === 'ready result') && [mergeDecks(qb, out).deck, mergeDecks(out, qb).deck].every(d => qs(d) === 'ready result1') && JSON.stringify(mergeDecks(qb, qb).deck) === JSON.stringify(qb));
  /* a mark put in a day late (tmMarked, js/term.js) is dated the day of the class: what another device wrote after it stays */
  const noon = Date.parse(SD + 'T12:00:00+08:00'), tw = (last, r, o) => Object.assign({ st: 'rev', S: 1, D: 5, due: 0, last, reps: 2, lapses: 0, days: 2, t: { r, d: SD, l: SD, g: 3, n: 2, f: SD } }, o), ma = clone(sa), mb = clone(sa); ma.cards['w9:prod'] = tw(noon + 72000000, 1); mb.cards['w9:prod'] = tw(noon + 1500, 6, { mk: noon + 80000000 });
  ok('a late mark does not undo a write made after the class', [mergeDecks(ma, mb).deck, mergeDecks(mb, ma).deck].every(d => d.cards['w9:prod'].t.r === 1));
  /* the characters he writes wrong (v96): a row a character, the later one, so that one closed or taken back stays so */
  const s1 = clone(sa), s2 = clone(sa); s1.slip = { 網: { at: 5, id: 'w1', l: SD, c: [], w: { 綱: 1 } }, 感: { at: 9, c: [SD, SD] } }; s2.slip = { 網: { at: 7, id: 'w1', l: SD, c: [SD], w: { 綱: 1 } }, 感: { at: 4, id: 'w2', l: SD, c: [], m: { 12: 2 } }, 末: { at: 1, c: [] } };
  ok('the slips of two copies: the later row of each character', [mergeDecks(s1, s2).deck, mergeDecks(s2, s1).deck].every(d => Object.keys(d.slip).sort().join('') === ['網', '感', '末'].sort().join('') && d.slip['網'].c.length === 1 && !d.slip['感'].m));
  /* an answer taken back (mgBack) goes back on the devices that had it already, a real answer given since stays, and a mark for a day gone by put in on a clock ahead is known as such */
  const wb = clone(sa), wc = clone(sa), wd = clone(sa), w9 = d => (d.cards['w9:prod'].t || {}).r; ma.cards['w8:prod'] = tw(noon + 9000, 4);
  wb.cards = clone(ma.cards); wc.cards = clone(ma.cards); wd.cards = clone(ma.cards); app.mgBack(wc, wc.cards, 'w9:prod', tw(noon - 864e5, 3)); app.mgBack(wc, wc.cards, 'w8:prod', undefined); wd.cards['w9:prod'] = tw(noon + 72000900, 5);
  ok('an answer taken back stays back on a device that had it', [mergeDecks(wb, wc).deck, mergeDecks(wc, wb).deck].every(d => w9(d) === 3 && !d.cards['w8:prod']) && app.mgRolledBack(wc, wb) && !app.mgRolledBack(wb, wc));
  ok('and a real answer given elsewhere after it is kept', [mergeDecks(wd, wc).deck, mergeDecks(wc, wd).deck].every(d => w9(d) === 5));
  const we = clone(sa); we.cards = clone(ma.cards); we.cards['w9:prod'] = tw(noon - 36e5, 6); we.cards['w8:prod'] = tw(noon + 100, 2);
  ok('and one given elsewhere before it, that never knew of it', [mergeDecks(we, wc).deck, mergeDecks(wc, we).deck, mergeDecks(mergeDecks(we, wc).deck, wb).deck, mergeDecks(wb, mergeDecks(wc, we).deck).deck].every(d => w9(d) === 6 && d.cards['w8:prod'].t.r === 2));
  const put = clone(sa), took = app.mgSince(wc, (t, id) => /^un:/.test(id), SD, 'mac'); put.cards = { 'w9:prod': clone(ma.cards['w9:prod']), 'w8:prod': clone(ma.cards['w8:prod']) }; const put2 = clone(put); put2.cards['w9:prod'] = tw(noon - 5 * 864e5, 1);
  ok('an answer taken back since a deck was put back stays back in it, and touches nothing else', w9(mergeDecks(put, took).deck) === 3 && !mergeDecks(put, took).deck.cards['w8:prod'] && w9(mergeDecks(put2, took).deck) === 1);
  const c0 = clone(sa), c1 = clone(sa); c0.log[SD] = { rev: 11, new: 22, by: { mac: [11, 22] } }; c0.seen = { mac: 5 }; c1.log[SD] = { rev: 0, new: 0, by: { mac: [0, 0] } }; c1.seen = { mac: 9 };
  ok('a share that came to nothing is not filled again from an older copy', [mergeDecks(c0, c1, 'ipad').deck, mergeDecks(c1, c0, 'ipad').deck, mergeDecks(c1, c0, 'mac').deck].every(d => dayTotal(d.log[SD]) === 0));
  ok('a mark for a day gone by, put in on a clock that is ahead, is not taken for work done here since', app.mgAhead(mb, noon + 7e7)['w9:prod'] === noon + 8e7 && !app.mgSince(mb, (t, id) => t > noon + 7e7 && app.mgAhead(mb, noon + 7e7)[id] !== t, SD, 'mac').cards['w9:prod']);
  const ln = (done, un) => { const d = clone(sa); d.term.days[SD] = Object.assign({ due: 40, done, new: 0, miss: 0, rolled: 0, fin: 0 }, un ? { un } : {}); return d; };
  ok('and the line of a day marks were taken back from stays the smaller one', [mergeDecks(ln(38), ln(5, 9)).deck, mergeDecks(ln(5, 9), ln(38)).deck].every(d => d.term.days[SD].done === 5));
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
  /* an answer in the very second a deck was put back: its card is of after it, and so is its line; one before it in that second is not */
  const edge = clone(sa), D0 = app.tmMs(SD), sec = t => (t).toString(36).padStart(4, '0'); edge.cards['w9:prod'] = tw(D0 + 5600, 4); edge.cards['w8:prod'] = tw(D0 + 5000 - 864e5, 4); edge.study = { v: 1, days: { [SD]: { a: { ipad: sec(4) + 'w3aa.5,' + sec(5) + 'w3ab.7' } } } };
  const gone = clone(edge); gone.cards['w9:prod'] = tw(D0 + 5600 - 864e5, 4);
  ok('an answer given in the second a deck was put back keeps its line with its card', app.mgSince(edge, t => t > D0 + 5300, SD, 'ipad').study.days[SD].a.ipad === sec(5) + 'w3ab.7' && !app.mgSince(gone, t => t > D0 + 5300, SD, 'ipad').study.days[SD]);
  /* v102: a setting changed on one device, a word taken out of My words, and an answer of an older book taken back over another device's */
  const now = Date.now(), S1 = clone(live), S2 = clone(live), both = (x, y) => [mergeDecks(x, y).deck, mergeDecks(y, x).deck];
  for (const d of [S1, S2]) { d.settings.newPerDay = 10; d.term = d.term || {}; d.term.lessons = { 35: { d1: '2027-01-08' }, 36: { d1: '2027-01-15' } }; }
  S1.settings.newPerDay = 25; S1.setAt = { newPerDay: now - 50 }; S2.term.lessons[36] = { d1: '2027-01-18' }; S2.setAt = { 'l:36': now - 40, newPerDay: now - 900 };
  ok('a setting changed on one device and a date on the other both stand', both(S1, S2).every(d => d.settings.newPerDay === 25 && d.term.lessons[36].d1 === '2027-01-18' && d.term.lessons[35].d1 === '2027-01-08'));
  const S3 = clone(live); S3.settings.audioSrc = 'x'; S3.setAt = { audioSrc: now }; ok('a setting of one device alone is not taken by another', mergeDecks(live, S3).deck.settings.audioSrc === live.settings.audioSrc);
  const w1 = clone(live), w2 = clone(live); for (const d of [w1, w2]) { d.my = d.my || {}; d.my.w = { u7: { zh: '試', py: 'shì', en: 'try' }, u8: { zh: '看', py: 'kàn', en: 'look' } }; d.my.c = { 'u7:rec': { st: 2, reps: 1, last: 5 }, 'u8:rec': { st: 2, reps: 1, last: 5 } }; d.my.tp = [{ id: 't1', nm: 'a' }, { id: 't2', nm: 'b' }]; }
  const w0 = clone(w1); delete w1.my.w.u7; delete w1.my.c['u7:rec']; w1.my.tp = [{ id: 't2', nm: 'b' }]; w1.my.gone = { u7: now - 100, t1: now - 100 };
  ok('a word and a topic taken out of My words stay out', both(w1, w2).every(d => !d.my.w.u7 && !d.my.c['u7:rec'] && d.my.w.u8 && d.my.c['u8:rec'] && d.my.tp.map(t => t.id).join() === 't2'));
  const w3 = clone(w0); w3.my.gone = { u7: -(now - 50) }; ok('and one put back by Undo is back', both(mergeDecks(w1, w2).deck, w3).every(d => !!d.my.w.u7));
  const oldId = ids.find(i => /:rec$/.test(i) && !live.cards[i].t), kd = (last, reps, un) => { const d = clone(live); d.cards[oldId] = { st: 'rev', S: 3, D: 5, due: now, last, reps, lapses: 0 }; if (un) d.un = { [oldId]: un }; return d; };
  const base = kd(now - 9e6, 1), pad1 = kd(now - 2000, 2), ph = kd(now - 1000, 2), phB = kd(now - 9e6, 1, { [now - 1000]: now });
  ok('an older book\'s answer taken back does not take another device\'s answer with it', both(mergeDecks(ph, pad1).deck, phB).concat(both(mergeDecks(pad1, ph).deck, phB)).every(d => d.cards[oldId].last === now - 2000) && mergeDecks(base, phB).deck.cards[oldId].last === now - 9e6);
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
