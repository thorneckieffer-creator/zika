#!/usr/bin/env node
/* Grammar · 5 minutes, sixty days of it, outside the app: js/gramknow.js's rule and order (its first half touches neither the page nor the
   deck) on the course's own patterns and questions, with the term of the winter schedule.

     node tools/gram_sim.mjs [--from 2027-01-04] [--days 60] [--min 5 | 10 | free] [--skip 0.2] [--seed 7] [--rows 1]
     node tools/gram_sim.mjs selftest        the rule and the order, tried on a few made-up days (the release check runs this)

   The learner in it is made up: a question on when a pattern is used takes 20 seconds with its answer read, a sentence of
   his own 45, a new pattern's card 30; what he remembers fades with the days since he last had it right and lasts longer
   each time it is brought back. So the minutes and the number of patterns met are worth reading, the percentages only for comparing one
   order with another. Nothing here reads or writes a deck. */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), argv = process.argv.slice(2);
const opt = (name, dflt) => { const i = argv.indexOf('--' + name); return i < 0 ? dflt : argv[i + 1]; };
const A = vm.createContext({ console, DRILL_SCREENS: {}, S: {} });
for (const f of ['data/course', 'data/words', 'data/grammar', 'data/pairs', 'data/gramq', 'js/text', 'js/term', 'js/merge', 'js/study', 'js/know', 'js/gramknow', 'js/mistakes']) vm.runInContext(readFileSync(join(root, f + '.js'), 'utf8').replace(/^(const|let) /gm, 'var '), A);

const GL = {}, Q = {}, FIRST = A.BOOKS.find(b => b.n === 3).first, LAST = FIRST + 11;
for (const l in A.GRAMMAR) for (const p of A.GRAMMAR[l]) { GL[p.id] = +l; Q[p.id] = { w: [], s: [] }; }
for (const id in A.GRAMQ.q) for (const x of A.GRAMQ.q[id]) Q[id][x[0] === 's' ? 's' : 'w'].push({ k: x[0] === 's' ? 's' : 'c', key: x[1] + x[2] });
for (const w of A.PAIRS) for (const y of w.q) { const id = (w.pts || {})[y.a] || (w.pts || {})['*']; if (Q[id]) Q[id].w.push({ k: 'f', key: y.zh + y.a }); }
const PTS = Object.keys(GL).filter(id => Q[id].w.length > 1).map(id => ({ id, l: GL[id] })).sort((a, b) => a.l - b.l);
const rivals = ls => { const out = new Set(); for (const w of A.PAIRS) { const ids = Object.values(w.pts || {}).filter(id => GL[id]); if (ids.some(id => ls.includes(GL[id]))) ids.forEach(id => { if (GL[id] < FIRST) out.add(id); }); } return out; };
const token = (t, id, k, key, g, s) => A.sdTok({ t, k: k === 'v' || k === 'o' ? 'o' : 'g', g, id: A.gkId(id, k, key), s, gap: null });

if (argv[0] === 'selftest') { const bad = selftest(); if (bad.length) { console.error('grammar self-test FAILED\n  ' + bad.join('\n  ')); process.exit(1); } console.log('grammar self-test: ok'); }
else run();

function run() {
  const T = A.tmWinter(FIRST), M = A.tmModel(T, { words: () => [], dlg: () => 0, skip: () => false }), from = opt('from', '2027-01-04'), N = +opt('days', 60), min = opt('min', '5'), skip = +opt('skip', 0), SEC = { v: 30, c: 20, f: 20, s: 45 };
  let seed = +opt('seed', 7); const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const days = {}, rows = [], mem = {}, n = d => A.tmNum(d);
  for (let i = 0; i < N; i++) {
    const day = A.tmAdd(from, i), cur = A.tmLive(T, day) || LAST, ev = A.tmEvents(T, M, A.tmAdd(day, 1)).find(e => e.kind === 'test'), test = ev ? ev.l : 0;
    if (rnd() < skip) { rows.push({ day, off: 1 }); continue; }
    const rec = days[day] = { a: { d: '' } }, had = new Set(), r = { day, cur, test, sec: 0, visits: 0, fresh: 0, say: 0, n: 0, ok: 0 }; let t = 36000;
    const put = (id, k, key, g) => { t += SEC[k]; r.sec += SEC[k]; rec.a = { d: (rec.a.d ? rec.a.d + ',' : '') + token(t, id, k, key, g, SEC[k]) }; };
    const plan = () => A.gkPlan({ recs: A.gkRead(days), today: day, pts: PTS, cur, test, from: FIRST, rivals: rivals([cur, test]) }).filter(x => !had.has(x.id));
    for (let x; (min === 'free' || r.sec < +min * 60) && (x = plan()[0]);) {
      had.add(x.id); r.visits++; if (x.fresh) r.fresh++; if (x.way === 's') r.say++;
      const h = (mem[x.id] = mem[x.id] || { w: { s: 0, d: day }, s: { s: 0, d: day } })[x.way], gap = n(day) - n(h.d), knows = rnd() < (h.s ? .9 * Math.pow(.9, gap / h.s) : x.show ? .8 : .6);
      if (x.show) put(x.id, 'v', '', 0);
      const was = (A.gkRead(days)[x.id] || { q: {} }).q, last = y => was[A.GK_ID.exec(A.gkId(x.id, y.k, y.key))[3]] || '';
      Q[x.id][x.way].length || Q[x.id].s.push({ k: 's', key: 'from its card' });
      Q[x.id][x.way].slice().sort((a, b) => last(a) < last(b) ? -1 : last(a) > last(b) ? 1 : 0).slice(0, x.way === 'w' ? 2 : 1).forEach(y => { const right = knows || x.way === 'w' && rnd() < .5; r.n++; if (right) r.ok++; put(x.id, y.k, y.key, right ? 3 : 1); });
      h.s = knows ? Math.max(1, h.s ? h.s * (1 + 1.6 * Math.min(1.5, Math.max(.2, gap / h.s))) : 1.5) : Math.max(.8, h.s * .4); h.d = day;
    }
    rows.push(r);
  }
  const on = rows.filter(r => !r.off), name = l => l ? 'L' + (l - FIRST + 1) : 'no';
  if (opt('rows')) for (const r of rows) console.log(r.off ? r.day + '  nothing' : `${r.day}  class ${name(r.cur)}, ${name(r.test)} test next  ${(r.sec / 60).toFixed(1)} min  ${r.visits} patterns (${r.fresh} new, ${r.say} said)  ${r.ok} of ${r.n} right`);
  const R = A.gkRead(days), b3 = PTS.filter(p => p.l >= FIRST && p.l <= LAST), end = A.tmAdd(from, N), lv = w => { const o = [0, 0, 0, 0, 0, 0]; b3.forEach(p => o[A.knLv(R[p.id] && R[p.id][w])]++); return A.KN_LV.map((t, i) => `${o[i]} ${t.toLowerCase()}`).join(', '); };
  const sure = w => Math.round(100 * b3.reduce((a, p) => { const h = mem[p.id] && mem[p.id][w]; return a + (h && h.s ? .9 * Math.pow(.9, (n(end) - n(h.d)) / h.s) : w === 'w' ? .5 : .3); }, 0) / b3.length);
  console.log(`${min === 'free' ? 'until nothing is due' : min + ' minutes'}, ${on.length} days: ${(on.reduce((a, r) => a + r.sec, 0) / on.length / 60).toFixed(1)} minutes a day, ${(Math.max(...on.map(r => r.sec)) / 60).toFixed(1)} at most, never more than ${Math.max(...on.map(r => r.fresh))} new patterns`);
  console.log(`Book 3: ${b3.filter(p => R[p.id] && R[p.id].a).length} of ${b3.length} patterns met\n  when to use it: ${lv('w')} (about ${sure('w')}% right if asked at the end)\n  say it: ${lv('s')} (about ${sure('s')}%)`);
  console.log(`the record grew by ${(JSON.stringify(days).length / 1024).toFixed(0)} KB`);
}

/* ---------- his mistakes (js/mistakes.js): when one comes back, and when it leaves ---------- */
function mistakes() {
  const bad = [], ok = (c, m) => { if (!c) bad.push('mistakes: ' + m); }, d = n => A.tmAdd('2027-03-01', n), at = n => A.tmMs(d(n)) + 3600000, r = { k: 'g', r: '甲', p: 'x', l: d(0), la: at(0) };
  const st = (puts, pat) => A.msState(r, puts.map(([n, g]) => [at(n), g]), (pat || []).map(([n, g]) => [d(n), g])), how = (s, n, can) => A.msHow(r, s, d(n), can);
  ok(how(st([]), 0, true) === '' && how(st([]), 1, true) === 'p', 'it does not wait for the next day'); let s = st([[1, true]]); ok(s.f === d(1) && how(s, 7, true) === '' && how(s, 8, true) === 'n' && how(s, 8, false) === 'p', 'a week after it was put right it does not come in a new situation');
  ok(st([[1, true]], [[8, 3]]).g === d(8) && !st([[1, true]], [[7, 3]]).g, 'right twice a week apart does not take it off, or six days do'); ok(!st([[1, true]], [[4, 1], [8, 3]]).g && !st([[1, true]], [[4, 1], [8, 3]]).f && st([[1, true], [9, true]], [[4, 1], [8, 3]]).f === d(9), 'a miss between does not start it over');
  ok(!st([], [[1, 3], [9, 3]]).g, 'its pattern was right twice, and it left without being put right');
  ok(!st([[1, true]], [[8, 0]]).g, 'a day that proved nothing took it off'); ok(!st([[1, true], [1, false]]).f, 'a day with a miss in it is a right day');
  const p = A.msParse('甲 | 乙 | why\n丙 → 丁\nnothing\n\n✗ 戊｜✓ 己'); ok(p.rows.length === 3 && p.rows[0][2] === 'why' && p.rows[2].join() === '戊,己,' && p.bad.join() === 'nothing', 'a paste: ' + JSON.stringify(p));
  const a = A.msAlso({ k: 'm', w: '甲', r: '乙', o: 't' }, { r: '丙', o: 'c', y: 'so' }), b = A.msAlso(a, { r: '丁', o: 't' }); ok(a.r === '丙' && a.o === 'c' && a.v[0].r === '乙' && a.y === 'so' && b.r === '丙' && b.v.map(x => x.r).join() === '乙,丁', 'the class teacher\'s is not the right one');
  return bad;
}
/* ---------- the rule, tried ---------- */
function selftest() {
  const bad = mistakes(), ok = (c, m) => { if (!c) bad.push(m); }, D = '2027-03-01', d = n => A.tmAdd(D, n);
  /* a record from a few lines: [day, pattern, how it was asked, right or wrong, which question] */
  const rec = (...xs) => { const days = {}; xs.forEach(([n, id, k, g, key], i) => { const r = days[d(n)] = days[d(n)] || { a: {} }; r.a = { d: (r.a.d ? r.a.d + ',' : '') + token(100 + i, id, k, key === undefined ? 'q' + i : key, g, 5) }; }); return days; };
  const read = (...xs) => A.gkRead(rec(...xs)), two = (n, id, g = 3) => [[n, id, 'c', 3], [n, id, 'f', g]];
  let r = read(...two(0, 'a'), ...two(3, 'a'), ...two(10, 'a')).a; ok(r.w.p === 7 && A.knLv(r.w) === 3 && !r.s && r.a === d(0), 'two right after 3 and then 7 days are not a week: ' + JSON.stringify(r));
  r = read(...two(0, 'a'), [9, 'a', 'c', 3]).a; ok(r.w.p === 0 && r.w.y === d(0) && A.gkDueDay(r.w) === d(10), 'one right answer alone proved a gap, or the pattern does not come back the next day: ' + JSON.stringify(r.w));
  r = read(...two(0, 'a'), [9, 'a', 'c', 3], ...two(10, 'a')).a; ok(r.w.p === 9 && r.w.y === d(10) && !r.w.f, 'a visit left in the middle and finished the next day is not the gap it came after: ' + JSON.stringify(r.w));
  r = read(...two(0, 'a'), [9, 'a', 'c', 3], [10, 'a', 'c', 1]).a; ok(r.w.p === 0 && r.w.x === 1 && !r.w.f, 'missed the day after half a visit, and it counts');
  r = read(...two(0, 'a'), [2, 'a', 'c', 3]).a; ok(!r.w.f && A.gkDueDay(r.w) === d(5), 'one right answer before its day did not start the wait again');
  r = read(...two(0, 'a'), ...two(9, 'a', 1)).a; ok(r.w.p === 0 && A.knNow(r.w, d(9)) === 'shaky', 'one right and one wrong is not shaky');
  r = read(...two(0, 'a'), ...two(9, 'a'), [12, 'a', 'c', 1], [12, 'a', 'c', 3]).a; ok(r.w.p === 0 && r.w.b === 9 && r.w.x === 1, 'a miss does not start the level again');
  r = read([0, 'a', 'c', 3, 'same'], [0, 'a', 'c', 3, 'same']).a; ok(!r.w.y, 'the same question twice counts as two');
  r = read(...two(0, 'a'), [8, 'a', 'o', 0, ''], ...two(9, 'a')).a; ok(r.w.p === 1, 'the gap is not counted from the day its card was read');
  r = read([0, 'a', 's', 3], [5, 'a', 'c', 3], [5, 'a', 's', 3], [9, 'a', 's', 3]).a; ok(r.s.p === 9 && r.s.y === d(9), 'a sentence of his own on a day he had seen the pattern counted, or the next one did not: ' + JSON.stringify(r.s));
  r = read([0, 'a', 'o', 0, '']).a; ok(r.a === '' && !r.w, 'opening a card counts as having met the pattern');
  ok([[0, 3], [3, 7], [7, 14], [14, 28], [40, 28]].every(([p, w]) => A.gkWait({ p, b: 0, y: D, l: D }) === w) && A.gkWait({ p: 7, y: d(-3), l: D, x: 1 }) === 1 && A.gkWait({ p: 7, y: d(-3), l: D }) === 2, 'the days to wait are not 3, 7, 14, 28, and 1 after a miss, 2 when shaky');
  /* the order of a day: lessons 1 to 4 of a made-up book that begins at 2 */
  const pts = [['o1', 1], ['o2', 1], ['p1', 2], ['p2', 2], ['q1', 3], ['q2', 3], ['q3', 3], ['q4', 3], ['r1', 4]].map(([id, l]) => ({ id, l })), C = (recs, x) => Object.assign({ recs, today: d(20), pts, cur: 3, test: 3, from: 2, rivals: new Set(['o1']) }, x);
  let p = A.gkPlan(C({})); ok(p.length === 3 && p.every(x => /^q/.test(x.id) && x.fresh && x.show), 'on an empty record not three patterns of the lesson that is tested: ' + JSON.stringify(p));
  ok(A.gkPlan(C({}, { test: 2 }))[0].show === false, 'a pattern class has passed shows its card first');
  const all = read(...['q1', 'q2', 'q3', 'q4'].flatMap(id => two(18, id))); p = A.gkPlan(C(all)); ok(p.map(x => x.id).join() === 'p1,p2,o1' || p.map(x => x.id).join() === 'p2,p1,o1', 'with its lesson met, not the lesson before and then the older rival: ' + p.map(x => x.id)); ok(!p.some(x => x.id === 'o2' || x.id === 'r1'), 'an older pattern that competes with nothing, or a later lesson\'s, comes in');
  p = A.gkPlan(C(read(...two(1, 'p1'), ...two(4, 'p1'), ...two(15, 'p1'), ...two(10, 'p2'), [19, 'p2', 'c', 1], ...two(16, 'q1')))); ok(p[0].id === 'q1' && p.findIndex(x => x.id === 'p2') < p.findIndex(x => x.id === 'p1') && p.filter(x => x.fresh).length === 3, 'not the tested lesson, then what slipped: ' + JSON.stringify(p));
  ok(p.find(x => x.id === 'p1').way === 's', 'held for more than three days, and no sentence of his own is asked'); ok(new Set(p.map(x => x.id)).size === p.length, 'a pattern comes twice on one day');
  p = A.gkPlan(C(read(...two(20, 'q1'), ...two(20, 'q2'), ...two(20, 'q3')))); ok(!p.length, 'a fourth new pattern on one day'); ok(!A.gkPlan(C(read(...two(20, 'q1'), ...two(20, 'q2'), ...two(20, 'q3'))), true).length, 'a fourth new pattern when he goes on');
  p = A.gkPlan(C(read(...two(20, 'q1'), ...two(20, 'q2'), ...two(20, 'q3'), ...two(12, 'p1'), ...two(16, 'p1'), ...two(19, 'p2'))), true); ok(p.map(x => x.id).join() === 'p1', 'going on brings one he has only just learned, or nothing: ' + JSON.stringify(p));
  ok(!A.gkPlan(C({}, { parked: new Set(['q1']) }), true).some(x => x.id === 'q1'), 'a parked pattern comes');
  return bad;
}
