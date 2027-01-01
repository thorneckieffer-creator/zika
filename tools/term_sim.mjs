#!/usr/bin/env node
/* The term system's rules, run outside the app: js/term.js is loaded as it is (its first half touches neither the
   page nor the deck) with the course from data/.

     node tools/term_sim.mjs selftest                    the rules, tried on small made-up terms (the release check runs this)
     node tools/term_sim.mjs audit   --deck FILE         what a deck holds, for docs/term-system.md (read-only)
     node tools/term_sim.mjs migrate --deck FILE         every term word before and after the move to the ladder
     node tools/term_sim.mjs forecast --deck FILE [--from DAY] [--to DAY] [--assume N]
                                                         writes and new words per day, by a learner who does every day's set;
                                                         --assume N gives each lesson the app does not hold yet N made-up words
     node tools/term_sim.mjs oldcap  --deck FILE [--cap N] [--to DAY] [--md 1]
                                                         the older books per day: what fell due before v70, and what the daily cap serves
     node tools/term_sim.mjs spread  --deck FILE [--from DAY] [--days N] [--md 1]
                                                         the older books' wall spread (prompt 09): old-book cards due per day for
                                                         N days (100) before and after, and the checks that nothing else moved

   A deck is a backup file (zika-progress.json) or an export. Nothing here writes to a deck, a device or the room. */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2), cmd = argv[0];
const opt = (name, dflt) => { const i = argv.indexOf('--' + name); return i < 0 ? dflt : argv[i + 1]; };

/* the course, and the app's own term rules */
export function load() {
  const ctx = vm.createContext({ console, DRILL_SCREENS: {}, S: {} });   /* no deck: the record of study is empty */
  for (const f of ['course', 'words']) vm.runInContext(readFileSync(join(root, 'data', f + '.js'), 'utf8').replace(/^const /gm, 'var '), ctx);
  for (const f of ['text', 'term', 'merge', 'study', 'know', 'refresh', 'marker', 'slips', 'again']) vm.runInContext(readFileSync(join(root, 'js', f + '.js'), 'utf8').replace(/^(const|let) /gm, 'var '), ctx);
  const { WORDS, BOOKS, DLGMAP } = ctx, LW = {}, DLG = {};
  for (const w of WORDS) (LW[w.l] = LW[w.l] || []).push(w);
  for (const k in DLGMAP) LW[k] && LW[k].forEach((w, i) => { const d = +DLGMAP[k][i]; if (d) DLG[w.id] = d; });
  const isName = w => /^a (woman|man) from/.test(w.m) || /name of a (girl|boy|man|woman)|, a (man|woman) from/.test(w.m);   /* as js/core.js has it */
  const noHan = w => !/[㐀-鿿]/.test(String(w.t).split('（')[0]);                                                                 /* as tmSkips has it (js/term.js) */
  const env = names => ({ words: l => LW[l] || [], dlg: id => DLG[id] || 0, skip: w => (!names && isName(w)) || noHan(w) });
  const byId = {}; WORDS.forEach(w => byId[w.id] = w);
  return { tm: ctx, WORDS, BOOKS, LW, env, byId, isName };
}
const lnLabel = (BOOKS, ln) => { const b = BOOKS.find(b => ln >= b.first && ln < b.first + b.count) || BOOKS[BOOKS.length - 1]; return 'B' + b.n + ' L' + (ln - b.first + 1); };
const readDeck = () => { const f = opt('deck'); if (!f) { console.error('--deck FILE is needed'); process.exit(2); } return JSON.parse(readFileSync(f, 'utf8')); };
const wd = day => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(day + 'T12:00:00Z').getUTCDay()];

if (cmd === 'selftest') { const bad = selftest(); if (bad.length) { console.error('term self-test FAILED\n  ' + bad.join('\n  ')); process.exit(1); } console.log('term self-test: ok'); }
else if (cmd === 'forecast') forecast();
else if (cmd === 'migrate') migrate();
else if (cmd === 'audit') audit();
else if (cmd === 'oldcap') oldcap();
else if (cmd === 'spread') spread();
else if (import.meta.url === 'file://' + process.argv[1]) { console.error('usage: node tools/term_sim.mjs selftest | audit | migrate | forecast | oldcap | spread  (see the top of the file)'); process.exit(2); }

/* the term a deck has, or the one the app would seed it with */
function termOf(A, S) { const b3 = A.BOOKS.find(b => b.n === 3); return S.term && S.term.lessons ? S.term : A.tm.tmWinter(b3.first); }

function forecast() {
  const A = load(), { tm } = A, S = readDeck(), T = JSON.parse(JSON.stringify(termOf(A, S)));
  const assume = +opt('assume', 0), env = A.env(!!(S.settings || {}).includeNames);
  if (assume) { const words = env.words; env.words = l => (words(l).length || !T.lessons[l]) ? words(l) : Array.from({ length: assume }, (_, i) => ({ id: 'x' + l + '-' + i, l, t: '字', m: '' })); }
  const M = tm.tmModel(T, env), from = opt('from', tm.tmDay(Date.parse(S._savedAt || new Date().toISOString()))), to = opt('to', T.end || tm.tmAdd(from, 80));
  /* the move to the ladder first, as the app does it on its first start */
  const cards = JSON.parse(JSON.stringify(S.cards || {}));
  const { rows } = tm.tmForecast(T, M, cards, S.hard || [], from, to, (opt('skip', '') || '').split(',').filter(Boolean));
  const ev = {}; tm.tmEvents(T, M, from).forEach(e => { (ev[e.day] = ev[e.day] || []).push((e.kind === 'd1' ? '聽寫 1' : e.kind === 'd2' ? '聽寫 2' : e.kind === 'wb' ? 'workbook' : e.kind === 'test' ? 'test' : 'final') + (e.l ? ' L' + lnLabel(A.BOOKS, e.l).split(' L')[1] : '')); });
  if (opt('md')) { console.log('| Day | Writes | of them new | Rolled on | That day in class |\n|---|---|---|---|---|'); for (const r of rows) console.log(`| ${wd(r.day)} ${r.day.slice(5)} | ${r.writes} | ${r.fresh || ''} | ${r.rolled || ''} | ${(ev[r.day] || []).join(', ')} |`); }
  else for (const r of rows) console.log(`${wd(r.day)} ${r.day}  writes ${String(r.writes).padStart(3)}  new ${String(r.fresh).padStart(2)}  rolled ${String(r.rolled).padStart(3)}  ${(ev[r.day] || []).join(', ')}`);
  const w = rows.map(r => r.writes), over = rows.filter(r => r.rolled).length;
  console.log(`\n${rows.length} days · ${w.reduce((a, b) => a + b, 0)} writes · most in a day ${Math.max(...w)} · days at 90 or more: ${w.filter(x => x >= 90).length} · days with something rolled: ${over} · median ${w.slice().sort((a, b) => a - b)[w.length >> 1]}`);
}

function migrate() {
  const A = load(), { tm } = A, S = readDeck(), T = termOf(A, S), M = tm.tmModel(T, A.env(!!(S.settings || {}).includeNames));
  const day = t => t ? tm.tmDay(t) : '', today = opt('from', tm.tmDay(Date.parse(S._savedAt)));
  const out = [];
  M.lessons.forEach(Lm => Lm.sets.forEach(s => s.ids.forEach(id => {
    const w = A.byId[id], c = (S.cards || {})[id + ':prod'], r = (S.cards || {})[id + ':rec'], t = tm.tmSt(c);
    const before = !c ? 'not in the deck' : c.st === undefined ? 'queued, not started' : (c.known ? (c.mastAt || c.S >= 60 ? '★ mastered' : '✓ know') + ', marked ' + day(c.last) : `FSRS ${c.st}, ${c.reps} reviews, last ${day(c.last)}`) + ', due ' + day(c.due);
    const after = !t ? 'not started' : `rung ${t.r} (${tm.TM_LADDER[Math.max(0, t.r - 1)]} d), due ${t.d}${t.d <= today ? ' · due at once' : ''}`;
    out.push({ l: Lm.l, k: s.k, id, t: w.t, before, after, started: !!t, hard: (S.hard || []).includes(id), read: !r ? '' : r.st === undefined ? 'queued' : 'kept' });
  })));
  if (opt('md')) {
    for (const Lm of M.lessons) { const rows = out.filter(o => o.l === Lm.l); if (!rows.length) continue;
      const st = rows.filter(o => o.started);
      console.log(`\n**${lnLabel(A.BOOKS, Lm.l).replace('B', 'Book ').replace(' L', ' Lesson ')}**: ${rows.length} words, ${st.length} started, ${rows.length - st.length} not started.\n`);
      if (st.length) { console.log('| Word | Set | Before | After |\n|---|---|---|---|'); st.forEach(o => console.log(`| ${o.t} | ${o.k} | ${o.before} | ${o.after} |`)); console.log(''); }
      const un = rows.filter(o => !o.started); if (un.length) console.log(`Not started, before and after (${un.length}): ` + [1, 2].map(k => `生詞${k === 1 ? '一' : '二'} ` + (un.filter(o => o.k === k).map(o => o.t + (o.hard ? '!' : '')).join(' ') || '—')).join(' · ')); }
  } else out.forEach(o => console.log([lnLabel(A.BOOKS, o.l), o.k, o.id, o.t, o.before, '→', o.after].join('\t')));
}

/* The older books (and the grammar cards) per day. Before v70 every card that fell due was asked that day: read cards,
   write cards and grammar cards, and on the first day everything overdue. From v70 their write cards are not asked,
   and at most --cap of the rest a day, the most-forgotten first; what is not served waits. A card served is taken as
   answered and not back inside the window, which slightly flatters the queue: a missed card comes back sooner. */
function oldcap() {
  const A = load(), { tm } = A, S = readDeck(), now = Date.parse(S._savedAt), cap = +opt('cap', (S.settings || {}).oldCap ?? 15);
  const cal = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const T = termOf(A, S), from = cal(now), to = opt('to', '2027-03-09'), before = {}, after = {};
  for (const cid in S.cards) { const c = S.cards[cid]; if (c.st === undefined || c.susp || c.t) continue; const g = cid.startsWith('g:'), w = g ? null : A.byId[cid.split(':')[0]];
    if (!g && (!w || T.lessons[w.l])) continue; const k = c.due <= now ? from : cal(c.due); if (k > to) continue;
    before[k] = (before[k] || 0) + 1; if (g || cid.endsWith(':rec')) after[k] = (after[k] || 0) + 1; }
  const rows = []; let wait = 0, day = from;
  while (day <= to) { wait += after[day] || 0; const served = Math.min(cap, wait); wait -= served; rows.push({ day, before: before[day] || 0, served, wait }); day = tm.tmAdd(day, 1); }
  if (opt('md')) { console.log('| Day | Before v70 | v70 serves | Still waiting |\n|---|---|---|---|'); for (const r of rows) console.log(`| ${wd(r.day)} ${r.day.slice(5)} | ${r.before} | ${r.served} | ${r.wait} |`); }
  else for (const r of rows) console.log(`${wd(r.day)} ${r.day}  before ${String(r.before).padStart(4)}  serves ${String(r.served).padStart(3)}  waiting ${r.wait}`);
  const b = rows.map(r => r.before);
  console.log(`\n${rows.length} days · before: ${b.reduce((x, y) => x + y, 0)} cards, most in a day ${Math.max(...b)} · v70: ${rows.reduce((x, r) => x + r.served, 0)} served, never more than ${cap} a day, ${rows[rows.length - 1].wait} still waiting on ${to}`);
}

/* The older books' wall spread, on a copy of a deck in memory, by the app's own rules (tmWallKinds and tmWallPlan in
   js/term.js): old-book cards due per day before and after, what the daily number would serve before (the rest wait),
   and the checks the prompt asks for. A card overdue on the first day shown is counted on that day. */
function spread() {
  const A = load(), { tm } = A, S = readDeck(), T = termOf(A, S), st = S.settings || {}, cap = st.oldCap ?? 15;
  const g = vm.createContext({}); vm.runInContext(readFileSync(join(root, 'data', 'grammar.js'), 'utf8').replace(/^const /gm, 'var '), g);
  const GL = {}; for (const l in g.GRAMMAR) g.GRAMMAR[l].forEach(p => { GL[p.id] = +l; });
  const first = opt('from', tm.tmDay(Date.parse(S._savedAt || new Date().toISOString())));   /* the day the spread runs */
  const recall = (c, ms) => Math.pow(1 + 19 / 81 * Math.max(0.01, (ms - (c.last || 0)) / 864e5) / (c.S || 0.01), -0.5);   /* FSRS-5's retrievability, as js/core.js has it */
  const env = Object.assign(tm.tmWallKinds(T, { word: id => A.byId[id], gramLesson: id => GL[id], isName: A.isName, names: !!st.includeNames, gram: st.gramCards !== false }), { cap, recall, from: first });
  const before = S.cards, after = JSON.parse(JSON.stringify(before)), plan = tm.tmWallPlan(T, before, env);
  for (const cid in plan) after[cid].due = tm.tmMs(plan[cid]);
  const again = tm.tmWallPlan(T, after, env);
  const n = +opt('days', 100), shut = tm.tmWallShut(T);
  const per = cards => { const o = {}; for (const cid in cards) { const c = cards[cid]; if (!c || c.st === undefined || c.susp || !env.old(cid, c)) continue; const d = tm.tmDay(c.due || 0), k = d < first ? first : d; o[k] = (o[k] || 0) + 1; } return o; };
  const b = per(before), a = per(after), rows = []; let wait = 0;
  for (let i = 0; i < n; i++) { const day = tm.tmAdd(first, i); wait += b[day] || 0; const served = Math.min(cap, wait); wait -= served; rows.push({ day, b: b[day] || 0, served, wait, a: a[day] || 0, shut: shut(day) }); }
  /* the checks: only old-book cards moved, and only their due; no Book 3 card, no My words card; today's set the same */
  const bad = [], term = id => { const w = A.byId[id.split(':')[0]]; return !!w && !!T.lessons[w.l]; };
  for (const cid in before) { const x = before[cid], y = after[cid];
    if (JSON.stringify({ ...x, due: 0 }) !== JSON.stringify({ ...y, due: 0 })) bad.push(cid + ': more than its due day changed');
    if (x.due !== y.due && (!env.old(cid, x) || term(cid))) bad.push(cid + ': moved, and it is not an older book\'s card'); }
  const book3 = Object.keys(before).filter(term), moved = Object.keys(plan).filter(cid => plan[cid] !== tm.tmDay(before[cid].due || 0)), timed = Object.keys(plan).length - moved.length;
  if (Object.keys(again).length) bad.push('a second run moved ' + Object.keys(again).length + ' cards');
  const M = tm.tmModel(T, A.env(!!st.includeNames)), set = cards => JSON.stringify([first, tm.tmAdd(first, 1)].map(d => tm.tmPlan(T, M, cards, S.hard || [], d)));
  if (set(before) !== set(after)) bad.push('the day\'s set is not the same before and after');
  const myCards = Object.keys((S.my && S.my.c) || {}).length;
  const overCap = rows.filter(r => r.day > first && r.a > cap).map(r => r.day), inShut = rows.filter(r => r.shut && r.a).map(r => r.day);
  if (overCap.length) bad.push('days over the number after the spread: ' + overCap.join(' '));
  if (inShut.length) bad.push('old-book cards inside a sweep or before the final: ' + inShut.join(' '));
  const fmt = r => opt('md') ? `| ${wd(r.day)} ${r.day.slice(5)} | ${r.b} | ${r.served} | ${r.wait} | ${r.a}${r.shut ? ' (sweep)' : ''} |` : `${wd(r.day)} ${r.day}  before ${String(r.b).padStart(4)}  served ${String(r.served).padStart(3)}  waiting ${String(r.wait).padStart(4)}  after ${String(r.a).padStart(3)}${r.shut ? '  sweep' : ''}`;
  if (opt('md')) console.log('| Day | Before: falls due | Before: the number serves | Before: still waiting | After: falls due |\n|---|---|---|---|---|');
  for (const r of rows) console.log(fmt(r));
  const sum = (o, f) => Object.entries(o).filter(([d]) => f(d)).reduce((x, [, v]) => x + v, 0), last = tm.tmAdd(first, n - 1);
  const later = d => d > last;
  console.log(`\n${n} days from ${first} · old-book cards (read and grammar) ${Object.keys(before).filter(c => before[c].st !== undefined && !before[c].susp && env.old(c, before[c])).length} · moved to another day ${moved.length}, given the start of their own day ${timed} (only their due changes) · overdue on ${first}: ${b[first] || 0}`);
  console.log(`before: most in a day ${Math.max(...rows.map(r => r.b))}, still waiting at the end ${rows[rows.length - 1].wait} · after: most in a day ${Math.max(...rows.map(r => r.a))}, after ${last}: ${sum(a, later)} (before: ${sum(b, later)})`);
  console.log(`untouched: ${book3.length} Book 3 cards, ${myCards} My words cards (S.my.c is not read) · a second run moves ${Object.keys(again).length} · today's set the same: ${set(before) === set(after) ? 'yes' : 'no'}`);
  if (bad.length) { console.error('spread FAILED\n  ' + bad.slice(0, 20).join('\n  ')); process.exit(1); }
}

function audit() {
  const A = load(), { tm } = A, S = readDeck(), now = Date.parse(S._savedAt), day = t => tm.tmDay(t);
  const cal = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const T = termOf(A, S), term = l => !!T.lessons[l];
  console.log('saved', S._savedAt, '· cards', Object.keys(S.cards).length);
  const keys = ['curLesson', 'newPerDay', 'newUnlimited', 'prodScope', 'maxRev', 'revUnlimited', 'burySib', 'newCatchPerDay', 'examDay', 'earlyDrill', 'retention', 'includeNames', 'autoplayAudio', 'writeTarget'];
  console.log('settings', keys.map(k => k + '=' + JSON.stringify(S.settings[k])).join(' · '));
  console.log('\nS.log, last 21 days'); for (let i = 20; i >= 0; i--) { const k = cal(now - i * 864e5); console.log(' ', k, S.log[k] ? `${S.log[k].rev} reviews, ${S.log[k].new} new` : '—'); }
  const per = {}; let over = { term: 0, old: 0, gram: 0 };
  for (const cid in S.cards) { const c = S.cards[cid]; if (c.st === undefined || c.susp) continue; const g = cid.startsWith('g:'), w = g ? null : A.byId[cid.split(':')[0]]; if (!g && !w) continue;
    const grp = g ? 'gram' : term(w.l) ? 'term' : 'old'; if (c.due <= now) { over[grp]++; continue; } const k = cal(c.due); (per[k] = per[k] || { term: 0, old: 0, gram: 0 })[grp]++; }
  console.log('\noverdue at the time of the backup:', JSON.stringify(over));
  console.log('cards coming due per day, next 100 days (days with none left out): day · Book 3 · older books');
  for (let i = 0; i <= 100; i++) { const k = cal(now + i * 864e5), p = per[k]; if (p) console.log(' ', wd(k), k, '·', p.term, '·', p.old); }
  const hb = {}; (S.hard || []).forEach(id => { const w = A.byId[id]; const b = !w ? '?' : lnLabel(A.BOOKS, w.l).split(' ')[0]; hb[b] = (hb[b] || 0) + 1; });
  console.log('\nhard list', (S.hard || []).length, JSON.stringify(hb));
  const cnt = o => { const n = {}; Object.values(o || {}).forEach(r => n[r] = (n[r] || 0) + 1); return n; };
  if (S.mtest) console.log('crash course', lnLabel(A.BOOKS, S.mtest.lo), '→', lnLabel(A.BOOKS, S.mtest.hi), '· words', (S.mtest.order || []).length, '· sorted', Object.keys(S.mtest.res || {}).length, JSON.stringify(cnt(S.mtest.res)), '· before v68:', S.mtest.was ? JSON.stringify(cnt(S.mtest.was.res)) : 'none');
}

/* ---------- the rules, tried ---------- */
function selftest() {
  const { tm } = load(), bad = [], ok = (c, msg) => { if (!c) bad.push(msg); };
  const D = '2027-03-01';                                   /* a Monday, well clear of the real term */
  const add = n => tm.tmAdd(D, n);
  const mk = (sizes, dates, opened, hard) => {                    /* a term of made-up lessons: sizes [[n1,n2],…], dates [[d1,d2,wb,test],…] as day offsets; opened: lessons whose first set was opened by hand on day 0 */
    const T = tm.tmBlank(1, sizes.length), W = {};
    sizes.forEach((sz, i) => { const l = i + 1, d = dates[i] || []; W[l] = Array.from({ length: sz[0] + sz[1] }, (_, j) => ({ id: 'w' + l + '_' + j, l }));
      T.lessons[l] = { d1: d[0] == null ? '' : add(d[0]), d2: d[1] == null ? '' : add(d[1]), wb: d[2] == null ? '' : add(d[2]), test: d[3] == null ? '' : add(d[3]), split: sz[0] }; if (opened && opened.includes(l)) T.lessons[l].o1 = D; });
    return { T, M: tm.tmModel(T, { words: l => W[l] || [], dlg: () => 0, skip: () => false, hard: w => !!hard && hard.includes(w.id) }), cards: {} };
  };
  const noon = day => tm.tmMs(day) + 8 * 3600000;
  const doDay = (X, day, grade) => { const p = tm.tmPlan(X.T, X.M, X.cards, [], day, X.cap);
    p.due.forEach(x => tm.tmGrade(X.T, X.M, X.cards, x.id, grade ? grade(x) : 3, day, noon(day)));
    p.fresh.forEach(x => { tm.tmLearn(X.cards, x.id, day, noon(day)); tm.tmGrade(X.T, X.M, X.cards, x.id, 3, day, noon(day)); });
    p.pend.forEach(x => tm.tmGrade(X.T, X.M, X.cards, x.id, 3, day, noon(day))); return p; };

  /* days: the day turns at 04:00, and day arithmetic crosses months and years */
  ok(tm.tmDay(new Date(2026, 11, 11, 3, 59).getTime()) === '2026-12-10' && tm.tmDay(new Date(2026, 11, 11, 4, 0).getTime()) === '2026-12-11', 'the day does not turn at 04:00');
  ok(tm.tmAdd('2026-12-30', 3) === '2027-01-02' && tm.tmNum('2027-03-01') - tm.tmNum('2027-02-26') === 3, 'day arithmetic is wrong');

  /* a set opens three days before its 聽寫: half, half, then the eve pass */
  { const X = mk([[10, 6]], [[10, 11, 12, 15]]);
    ok(tm.tmPlan(X.T, X.M, X.cards, [], add(6), X.cap).total === 0, 'a set was open four days before its 聽寫');
    const a = doDay(X, add(7)); ok(a.fresh.length === 5 && a.fresh.every(x => x.k === 1), `the first opening day gave ${a.fresh.length} new words, not half of ten`);
    const b = doDay(X, add(8)); ok(b.fresh.filter(x => x.k === 1).length === 5 && b.fresh.filter(x => x.k === 2).length === 3 && b.due.length === 5, 'the second day is not the other half, the next set\'s first half and yesterday\'s words');
    const c = tm.tmPlan(X.T, X.M, X.cards, [], add(9), X.cap); ok(c.due.filter(x => x.k === 1).length === 10 && c.due.filter(x => x.k === 1).every(x => x.eve), 'the eve pass does not hold every word of the set');
    ok(c.fresh.length === 3, 'the second set\'s other half is not new on the eve of the first'); }

  /* three days in a row, then 3, 7, 14, 28, 28 */
  { const X = mk([[1, 0]], [], [1]); const seen = [];
    for (let i = 0; i < 90; i++) { const p = doDay(X, add(i)); if (p.total) seen.push(i); }
    ok(seen.join(',') === '0,1,2,3,6,13,27,55,83', 'a word written right every time is written on days ' + seen.join(',') + ', not 0,1,2,3,6,13,27,55,83'); }

  /* shaky holds the rung and comes back tomorrow; a miss drops to the first rung, comes back tomorrow, and is owed once more today */
  { const X = mk([[1, 0]], [], [1]); for (let i = 0; i < 4; i++) doDay(X, add(i));
    const id = 'w1_0', t = () => X.cards[id + ':prod'].t; ok(t().r === 4 && t().d === add(6), 'four right writes do not reach rung 4');
    tm.tmGrade(X.T, X.M, X.cards, id, 2, add(6), noon(add(6))); ok(t().r === 4 && t().d === add(7), 'shaky moved the rung or did not come back tomorrow');
    tm.tmGrade(X.T, X.M, X.cards, id, 1, add(7), noon(add(7))); ok(t().r === 1 && t().d === add(8) && t().a === add(7), 'a miss did not drop to the first rung');
    let p = tm.tmPlan(X.T, X.M, X.cards, [], add(7), X.cap); ok(p.left === 0 && p.again.length === 1 && tm.tmNext(p).kind === 'again', 'a missed word is not owed again at the end of the sitting');
    tm.tmGrade(X.T, X.M, X.cards, id, 1, add(7), noon(add(7))); ok(tm.tmPlan(X.T, X.M, X.cards, [], add(7), X.cap).again.length === 1 && t().r === 1 && X.cards[id + ':prod'].lapses === 1, 'missing the repeat moved the word or counted a second miss');
    tm.tmGrade(X.T, X.M, X.cards, id, 3, add(7), noon(add(7))); p = tm.tmPlan(X.T, X.M, X.cards, [], add(7), X.cap); ok(p.again.length === 0 && t().r === 1 && t().d === add(8), 'writing the repeat right moved the rung');
    for (let k = 0; k < 3; k++) { const day = add(8 + k); const r = tm.tmGrade(X.T, X.M, X.cards, id, 1, day, noon(day)); ok(!!r.miss4 === (k === 2), 'the hard list is not told on the fourth miss, and only then'); } }

  /* a new word written right before it is shown starts on rung 4 */
  /* a word with a record that is shown again (the crash course sorted it, then it joined the ladder): nothing is proved by a write minutes later */
  { const k = () => ({ p: 0, b: 30, y: add(-40), l: add(-10), x: 1 }), w = f => { const X = mk([[1, 0]], []); X.cards['w1_0:prod'] = { k: k() }; f(X); return X.cards['w1_0:prod'].k; };
    const now = w(X => { tm.tmLearn(X.cards, 'w1_0', D, noon(D)); tm.tmGrade(X.T, X.M, X.cards, 'w1_0', 3, D, noon(D)); }), next = w(X => { tm.tmLearn(X.cards, 'w1_0', D, noon(D)); tm.tmGrade(X.T, X.M, X.cards, 'w1_0', 3, add(1), noon(add(1))); }), cold = w(X => tm.tmCold(X.cards, 'w1_0', D, noon(D)));
    ok(now.p === 0 && next.p === 1 && cold.p === 10 && !now.x && now.b === 30, 'a word shown today is held for the days before it: ' + JSON.stringify([now, next, cold])); }
  { const X = mk([[1, 0]], []); tm.tmCold(X.cards, 'w1_0', D, noon(D)); const t = X.cards['w1_0:prod'].t; ok(t.r === 4 && t.d === add(3) && t.n === 1, 'a cold write does not start on rung 4, three days out'); }

  /* four skipped days come back as one day's work, each word once, under the ceiling */
  { const X = mk([[60, 60], [30, 30]], [[3, 4, 5, 20], [12, 13, 14, 30]]); X.cap = 100;
    for (let i = 0; i <= 4; i++) doDay(X, add(i));
    const p = tm.tmPlan(X.T, X.M, X.cards, [], add(9), X.cap), ids = p.due.concat(p.fresh, p.pend).map(x => x.id);
    ok(p.total <= 100 && new Set(ids).size === ids.length && p.due.length > 0, `after four skipped days the set is ${p.total} writes (the ceiling is 100), or a word is in it twice`);
    ok(p.rolled > 0 && p.due.some(x => x.eve) === false, 'nothing rolled on a day with more owed than the ceiling');
    const eveDay = add(11), q = tm.tmPlan(X.T, X.M, X.cards, [], eveDay, X.cap); ok(q.due.concat(q.fresh).slice(0, 30).every(x => x.l === 2 && x.k === 1 || x.r <= 3) && q.due.concat(q.fresh).filter(x => x.l === 2 && x.k === 1).length === 30, 'the words with a 聽寫 tomorrow are not all in the set when it overflows'); }

  /* class moving on does not stop an earlier lesson's writes */
  { const X = mk([[8, 8], [8, 8], [8, 8]], [[3, 4, 5, 6], [10, 11, 12, 13], [17, 18, 19, 20]]);
    let l1 = 0; for (let i = 0; i <= 60; i++) { const p = doDay(X, add(i)); if (i > 20) l1 += p.due.filter(x => x.l === 1).length; }
    ok(tm.tmLive(X.T, add(16)) === 3 && l1 >= 16, `lesson 1 was written ${l1} times after class reached lesson 3`); }

  /* a peak day is flattened: a write on a 7-day rung leaves a day that is at the ceiling, by two days at most, and not past a test */
  { const X = mk([[100, 0], [1, 0]], [[null, null, null, null], [null, null, null, 9]]); const day7 = add(7);
    X.M.lessons[0].sets[0].ids.forEach(id => { X.cards[id + ':prod'] = { st: 'rev', S: 7, D: 5, due: tm.tmMs(day7), last: noon(add(-7)), reps: 5, lapses: 0, days: 5, t: { r: 5, d: day7, l: add(-7), g: 3, n: 5, f: add(-20) } }; });
    const id = 'w2_0'; X.cards[id + ':prod'] = { st: 'rev', S: 3, D: 5, due: tm.tmMs(D), last: noon(add(-3)), reps: 4, lapses: 0, days: 4, t: { r: 4, d: D, l: add(-3), g: 3, n: 4, f: add(-6) } };
    tm.tmGrade(X.T, X.M, X.cards, id, 3, D, noon(D)); const got = X.cards[id + ':prod'].t.d;
    ok(got !== day7 && Math.abs(tm.tmNum(got) - tm.tmNum(day7)) <= 2 && got < add(9), `a 7-day write due on a full day went to ${got} (the full day is ${day7}, the test ${add(9)})`);
    X.M.lessons[0].sets[0].ids.slice(0, 1).forEach(x => delete X.cards[x + ':prod']); X.cards[id + ':prod'].t = { r: 4, d: D, l: add(-3), g: 3, n: 4, f: add(-6) }; tm.tmGrade(X.T, X.M, X.cards, id, 3, D, noon(D));
    ok(X.cards[id + ':prod'].t.d === day7, 'a write was moved off a day that was under the ceiling'); }

  /* the eve of a lesson test: every word once, unless written right in the last two days */
  { const X = mk([[6, 6]], [[3, 4, 5, 8]]); for (let i = 0; i <= 6; i++) doDay(X, add(i), x => x.id === 'w1_0' ? 2 : 3);
    const p = tm.tmPlan(X.T, X.M, X.cards, [], add(7), X.cap), ids = p.due.map(x => x.id), recent = X.M.lessons[0].sets[0].ids.concat(X.M.lessons[0].sets[1].ids).filter(id => { const t = X.cards[id + ':prod'].t; return t.g === 3 && tm.tmNum(t.l) >= tm.tmNum(add(5)); });
    ok(ids.includes('w1_0') && recent.every(id => !ids.includes(id)) && ids.length === 12 - recent.length, 'the pass on the eve of a test is not every word less those written right in the last two days'); }

  /* sets whose 聽寫 has passed: with a test ahead their new words are spread up to the eve; with nothing ahead they come last, a quarter of the room */
  { const X = mk([[30, 30], [30, 0]], [[-6, -5, -4, -2], [-3, -2, -1, 4]]); X.cap = 100;
    const p = tm.tmPlan(X.T, X.M, X.cards, [], D, X.cap); ok(p.fresh.filter(x => x.l === 2).length === 10 && p.fresh.filter(x => x.l === 1).length === 13, `open sets: ${p.fresh.filter(x => x.l === 2).length} new from the lesson with a test ahead (10), ${p.fresh.filter(x => x.l === 1).length} from the one with nothing ahead (13: a third of the room the next three days leave)`);
    ok(p.fresh[0].l === 2, 'new words with a date ahead do not come before the backlog');
    const h = tm.tmPlan(X.T, X.M, X.cards, ['w1_59'], D, X.cap); ok(h.fresh.filter(x => x.l === 1)[0].id === 'w1_59', 'a hard-list word is not first among the backlog\'s new words'); }

  /* a write card marked by hand, or graded by FSRS before v69, is read as a rung */
  { const last = noon(add(-8)), X = mk([[4, 0]], []);
    const k = tm.tmDerive({ st: 'rev', S: 21, D: 4, due: last + 21 * 864e5, last, reps: 1, lapses: 0, days: 99, known: 1 }); ok(k.r === 4 && k.d === add(-5) && k.n === 0 && k.l === '', 'a word marked ✓ is not rung 4, due three days after the mark');
    const m = tm.tmDerive({ st: 'rev', S: 90, D: 3, due: last + 90 * 864e5, last, reps: 1, lapses: 0, days: 99, known: 1, mastAt: last }); ok(m.r === 6 && m.d === add(6), 'a word marked ★ is not rung 6, due two weeks after the mark');
    const f = tm.tmDerive({ st: 'rev', S: 9, D: 5, due: last + 9 * 864e5, last, reps: 4, lapses: 0, days: 3 }); ok(f.r === 5 && f.d === add(-1), 'an FSRS card nine days out is not read as rung 5');
    const r = tm.tmDerive({ st: 'relearn', S: 1, D: 6, due: last, last, reps: 5, lapses: 1, days: 3 }); ok(r.r === 1 && r.g === 1, 'a card in relearning is not read as a miss on rung 1'); }

  /* a word marked ✓ by hand and never written: its first write is a write, not a new word, and it is not "met today";
     a word learned today and then written from memory is new */
  { const X = mk([[2, 0]], [], [1]), last = noon(add(-8));
    X.cards['w1_0:prod'] = { st: 'rev', S: 21, D: 4, due: last + 21 * 864e5, last, reps: 1, lapses: 0, days: 99, known: 1 };
    const g = tm.tmGrade(X.T, X.M, X.cards, 'w1_0', 3, D, noon(D)), t = X.cards['w1_0:prod'].t;
    ok(g.first === false && t.f === '' && t.r === 5 && t.n === 1, 'a hand-marked word written for the first time counted as a new word');
    ok(tm.tmPlan(X.T, X.M, X.cards, [], D, X.cap).newDone === 0, 'a hand-marked word written today is counted among the day\'s new words');
    tm.tmLearn(X.cards, 'w1_1', D, noon(D)); const n = tm.tmGrade(X.T, X.M, X.cards, 'w1_1', 3, D, noon(D));
    ok(n.first === true && X.cards['w1_1:prod'].t.f === D && tm.tmPlan(X.T, X.M, X.cards, [], D, X.cap).newDone === 1, 'a word learned today and written from memory is not counted as new'); }

  /* what is coming, and readiness */
  { const X = mk([[4, 4]], [[1, 2, 3, 4]]); const ev = tm.tmEvents(X.T, X.M, D).map(e => e.kind).join(','); ok(ev === 'd1,d2,wb,test', 'the events of a lesson are ' + ev);
    for (let i = -2; i <= 0; i++) doDay(X, add(i)); const s1 = X.M.lessons[0].sets[0].ids; ok(tm.tmReady(X.cards, s1, D) === 4 && tm.tmReady(X.cards, s1, add(1)) === 4 && tm.tmBar(X.cards, X.M.lessons[0]).early === 8, 'ready is not "last write right, on two different days"');
    ok(tm.tmReady(X.cards, s1, add(3)) === 4 && tm.tmReady(X.cards, s1, add(4)) === 0, 'a word written on two days running is ready for three days, as the eve of a test takes it, and no longer'); }

  /* how long a word has held (js/know.js, v93): the longest gap after which it was still right, and how it stands now */
  { const at = (k, ...xs) => xs.reduce((a, [n, g, seen]) => tm.knNext(a, g, add(n), seen === undefined ? '' : add(seen)), k), say = (k, n) => tm.knLv(k) + ' ' + tm.knNow(k, add(n));
    const wk = at(null, [0, 3], [1, 3], [8, 3]); ok(say(wk, 8) === '3 fresh' && say(wk, 15) === '3 fresh' && say(wk, 16) === '3 fading', 'a word right after a week is not "1 week", fresh for a week and then fading: ' + [say(wk, 8), say(wk, 15), say(wk, 16)]);
    ok(tm.knSay(at(wk, [22, 1]), add(22), 'w') === 'slipped · best: 1 week' && tm.knLv(at(wk, [22, 1], [23, 3])) === 1 && tm.knLv(at(wk, [22, 1], [23, 3], [37, 3])) === 4, 'a miss does not start the level again and keep the best: ' + tm.knSay(at(wk, [22, 1]), add(22), 'w'));
    ok(tm.knNow(at(wk, [22, 1], [22, 3]), add(22)) === 'slipped', 'written again the same day, a miss is forgotten');
    const sh = at(wk, [10, 2]); ok(say(sh, 10) === '3 shaky' && tm.knLv(at(sh, [24, 3])) === 4 && tm.knLv(at(sh, [12, 3])) === 3, 'a shaky answer takes the level away, or proves one: ' + say(sh, 10));
    ok(tm.knLv(at(wk, [40, 3, 40])) === 3 && tm.knLv(at(wk, [40, 3])) === 5 && tm.knNow(at(wk, [40, 3, 40]), add(40)) === 'fresh' && at(wk, [40, 3, 28]).p === 12, 'a write just after the characters were seen proves the gap before it');
    ok(at(null, [0, 3], [14, 3]).u === add(14) && at(null, [0, 3], [4, 3]).u === undefined && at(at(null, [0, 3], [14, 3]), [20, 3]).u === add(14), 'the day a level was reached is not kept, or moves');
    /* cards from before v93 hold no record: only what they prove is taken from them */
    const card = (t, o) => Object.assign({ st: 'rev', reps: 1, lapses: 0, last: noon(t && t.l || D), t }, o), of = (c, star) => { const k = tm.knOf(c, star); return tm.knLv(k) + ' ' + tm.knNow(k, D); };
    ok(of(card({ r: 5, d: add(7), l: D, g: 3, n: 5, f: add(-6) })) === '1 fresh', 'a rung of an older deck is read as more than it proves: ' + of(card({ r: 5, d: add(7), l: D, g: 3, n: 5, f: add(-6) })));
    ok(of(card({ r: 3, d: add(1), l: D, g: 3, n: 3, f: add(-16) })) === '3 fresh' && of(card({ r: 3, d: add(1), l: D, g: 3, n: 3, f: add(-16) }, { lapses: 1 })) === '1 fresh', 'three writes over sixteen days do not prove a week, or do in spite of a miss: ' + of(card({ r: 3, d: add(1), l: D, g: 3, n: 3, f: add(-16) })));
    ok(of(card({ r: 1, d: add(1), l: D, g: 1, n: 3, f: add(-5) })) === '1 slipped' && of(card({ r: 0, d: D, l: '', g: 0, n: 0, f: D })) === '1 met', 'a missed or a half-met word of an older deck is read wrong');
    const hand = { st: 'rev', known: 1, reps: 1, lapses: 0, last: noon(add(-30)) }; ok(of(hand) === '0 said' && of(hand, true) === '1 fading' && of(undefined) === '0 new', 'a mark by hand is taken for proof, or a ★ of the crash course is not one write: ' + [of(hand), of(hand, true)]);
    ok(of({ st: 'rev', reps: 6, lapses: 0, last: noon(D), S: 40 }) === '1 fresh' && of({ st: 'relearn', reps: 6, lapses: 1, last: noon(D), S: 2 }) === '1 slipped', 'a flashcard of an older deck is read as more than it proves');
    const shaky = (r, n, o) => tm.knOf(card(Object.assign({ r, d: add(1), l: D, g: 2, n, f: add(-10) }, o))), sk = shaky(3, 4); ok(tm.knSay(sk, D, 'w') === 'just learned, shaky last time' && sk.y === add(-8) && sk.e === 1 && tm.knSince(sk, D) === -1 && tm.knNext(sk, 3, add(1)).e === undefined && shaky(4, 2).y === add(-10) && !shaky(1, 4).y && !shaky(1, 1, { f: D }).y, 'a word shaky last time, on a rung only a right write reaches, is read as never right: ' + JSON.stringify([sk, shaky(4, 2), shaky(1, 4)]));
    ok(tm.knOf({ k: wk }) === wk && tm.knOf({}) === null && tm.knLv(tm.knNext(tm.knOf({ k: wk }), 3, add(12))) === 3, 'what a mark by hand left behind on a card is lost at the next answer');
    const kept = { st: 'rev', reps: 9, lapses: 0, last: noon(D), k: wk }; kept.k = Object.assign({}, wk, { l: add(-20), y: add(-20) }); ok(of(kept) === '3 fresh' && of(Object.assign({}, kept, { st: 'relearn' })) === '1 slipped', 'an answer given on a device with an older release is not seen on the card');
    const n = tm.knCount([null, { h: 1 }, wk, at(wk, [22, 1]), at(null, [0, 3], [14, 3], [28, 3])], add(30)); ok(n.n === 5 && n.none === 1 && n.said === 1 && n.lv[3].o === 1 && n.lv[1].o === 1 && n.lv[4].f === 1 && tm.knHeld(n) === 1, 'the levels are not added up: ' + JSON.stringify(n));
    /* the ladder's waits against his memory: a line once thirty answers are there and fewer than eight in ten are right */
    const tok = (k, g, id) => tm.sdTok({ t: 9, k, g, id, s: 5, gap: null }), days = {}; for (let i = 0; i < 30; i++) { (days[add(0)] = days[add(0)] || { a: { a: '' } }).a.a += ',' + tok('w', 3, 'w' + i); (days[add(7)] = days[add(7)] || { a: { a: '' } }).a.a += ',' + tok('w', i < 20 ? 3 : 1, 'w' + i); }
    const w = tm.knWaits(days), sh7 = tm.knShort(w); ok(w[2].n === 30 && w[2].ok === 20 && sh7 && sh7.g === 7 && sh7.add === 5 && tm.knShort(w.map(x => Object.assign({}, x, { ok: x.n }))) === null, 'the waits are not held against his answers: ' + JSON.stringify([w, sh7])); }

  /* Refresh (js/refresh.js, v93): whose turn it is, how long it waits, and what a word he cannot read does to the writing */
  { const X = mk([[4, 4], [4, 4]], [[-10, -9, null, null], [2, 3, null, 6]]), rec = (id, k, due) => X.cards[id + ':rec'] = { st: 'rev', reps: 3, S: 5, D: 5, last: noon(k.l), due: tm.tmMs(add(due)), k };
    ok(tm.rfPool(X.M, X.cards, D).length === 8 && tm.rfPool(X.M, X.cards, D, 2).length === 0 && tm.rfPool(X.M, X.cards, add(2)).length === 12, 'Refresh is not over the sets whose 聽寫 is behind');
    rec('w1_0', { p: 3, b: 0, y: add(-9), l: add(-9) }, -5); rec('w1_1', { p: 14, b: 0, y: add(-16), l: add(-16) }, -2); rec('w1_2', { p: 0, b: 7, y: add(-20), l: add(-1), x: 1 }, 0); rec('w1_3', { p: 7, b: 0, y: add(-1), l: add(-1) }, 6); rec('w1_4', { p: 3, b: 0, y: D, l: D }, 3);
    X.cards['w1_5:prod'] = { st: 'rev', reps: 1, last: noon(D), t: { r: 1, d: add(1), l: D, g: 3, n: 1, f: add(-1) } };
    const o = tm.rfOrder(tm.rfPool(X.M, X.cards, D), X.cards, D).map(x => x.id + x.g).join(' '); ok(/^w1_20 w1_01 w1_11 w1_[67]2 w1_[67]2 w1_33$/.test(o), 'the order is not slipped, most faded, never tested, then what is not due, without the words of today: ' + o);
    const t = tm.rfTally(tm.rfPool(X.M, X.cards, D), X.cards, D); ok(t.n === 8 && t.fade === 2 && t.slip === 1 && t.none === 3, 'the words are not counted: ' + JSON.stringify(t));
    { const Y = { 'w1_0:rec': { st: 'learning', reps: 1, last: noon(add(-2)), due: 0, k: { p: 0, b: 0, y: '', l: add(-2) } } }, u = tm.rfTally(['w1_0'], Y, D); ok(u.none === 0 && u.fade === 1 && tm.rfOrder(['w1_0'], Y, D)[0].g === 1, 'a word read with the wrong sound and never yet right counts as not tested'); }
    { const Y = { 'w1_0:prod': { st: 'rev', k: { p: 0, b: 3, y: add(-30), l: add(-30), x: 1 } }, 'w1_0:rec': { st: 'rev', reps: 2, last: noon(D), k: { p: 1, b: 0, y: D, l: D } } }; tm.tmCold(Y, 'w1_0', D, noon(D)); ok(tm.knLv(Y['w1_0:prod'].k) === 1, 'read on a flashcard and written an hour later, it held for a month');
      Y['w1_0:prod'] = { st: 'rev', k: { p: 0, b: 3, y: add(-30), l: add(-30), x: 1 } }; Y['w1_0:rec'].k.l = add(-1); tm.tmCold(Y, 'w1_0', D, noon(D)); ok(tm.knLv(Y['w1_0:prod'].k) === 5, 'a write a month after the last, with nothing seen that day, proves no month'); }
    ok(tm.rfWait(40, { p: 7 }) === 14 && tm.rfWait(40, { p: 14 }) === 28 && tm.rfWait(5, { p: 28 }) === 5 && tm.rfWait(0, null) === 1, 'a word waits longer than 14 days before it has held for two weeks, or than 28 after');
    /* "didn't know": its writing comes first, but after a 聽寫 that is tomorrow; written right it keeps its rung, since he had just seen it */
    const Y = mk([[4, 4], [6, 6]], [[-10, -9, null, null], [2, 3, null, 6]]); for (let i = 0; i < 4; i++) Y.cards[`w1_${i}:prod`] = { st: 'rev', S: 7, D: 5, reps: 5, lapses: 0, last: noon(add(-3)), t: { r: 5, d: add(4), l: add(-3), g: 3, n: 5, f: add(-10) } };
    Y.cards['w1_2:rec'] = { st: 'rev', w: D, k: { p: 0, b: 3, y: '', l: D, x: 1 } }; Y.cards['w1_6:rec'] = { st: 'rev', w: D, k: { p: 0, b: 0, y: '', l: D, x: 1 } };
    const first = (y, day) => { const x = tm.tmNext(tm.tmPlan(y.T, y.M, y.cards, [], day)); return x.kind + ' ' + x.id; }; ok(first(Y, D) === 'due w1_2', 'a word he could not read is not written first: ' + first(Y, D));
    tm.tmGrade(Y.T, Y.M, Y.cards, 'w1_2', 3, D, noon(D)); const c = Y.cards['w1_2:prod']; ok(c.t.r === 5 && c.t.d === add(4) && c.t.l === D && tm.knLv(c.k) === 1, 'written right just after it was shown, it climbed the ladder: ' + JSON.stringify(c.t));
    ok(first(Y, D) === 'new w1_6', 'a word he could not read and never wrote is not shown first: ' + first(Y, D)); tm.tmLearn(Y.cards, 'w1_6', D, noon(D)); tm.tmGrade(Y.T, Y.M, Y.cards, 'w1_6', 3, D, noon(D)); ok(!/w1_/.test(first(Y, D)), 'and it is asked again after it was written: ' + first(Y, D));
    const Z = mk([[4, 4], [6, 6]], [[-10, -9, null, null], [1, 3, null, 6]]); Z.cards['w1_2:prod'] = { st: 'rev', S: 7, D: 5, reps: 5, lapses: 0, last: noon(add(-3)), t: { r: 5, d: add(4), l: add(-3), g: 3, n: 5, f: add(-10) } }; Z.cards['w1_2:rec'] = { st: 'rev', w: D, k: { p: 0, b: 0, y: '', l: D, x: 1 } };
    ok(/ w2_/.test(first(Z, D)), 'the 聽寫 of tomorrow does not come before a word he could not read: ' + first(Z, D));
    tm.tmGrade(Z.T, Z.M, Z.cards, 'w1_2', 1, D, noon(D)); ok(Z.cards['w1_2:prod'].t.r === 1, 'missed in writing as well, it stays on its rung'); }
  /* the day of a 聽寫 (v94): the morning look's words, and the teacher's mark on a day gone by */
  { const X = mk([[8, 5]], [[0, 1, null, 5]]), put = (i, t, o) => { X.cards[`w1_${i}:prod`] = Object.assign({ st: 'rev', S: 1, D: 5, reps: 3, lapses: 0, last: noon(t.l || D), t: Object.assign({ d: D, f: add(-9) }, t) }, o); };
    put(0, { r: 4, l: add(-1), g: 3, n: 4 }); put(1, { r: 1, l: add(-1), g: 3, n: 1, f: add(-1) }); put(2, { r: 1, l: add(-1), g: 1, n: 3 }); put(3, { r: 2, l: add(-1), g: 2, n: 3 }, { k: { p: 1, b: 0, y: add(-2), l: add(-1) } }); put(4, { r: 0, d: D, l: '', g: 0, n: 0, f: add(-1) });
    put(5, { r: 4, l: add(-8), g: 3, n: 4 }, { k: { p: 3, b: 0, y: add(-8), l: add(-8) } }); put(6, { r: 1, d: add(1), l: D, g: 3, n: 1, f: D });
    const ids = X.M.lessons[0].sets[0].ids, look = n => tm.tmLook(X.cards, ids, D, n).join(' '); ok(look(12) === 'w1_2 w1_3 w1_4 w1_7 w1_1 w1_5', 'the morning look is not missed, shaky, never written, written on one day, faded: ' + look(12)); ok(look(3) === 'w1_2 w1_3 w1_4', 'the morning look holds more than it may');
    const day = add(-6), mark = (i, g) => tm.tmMarked(X.T, X.M, X.cards, `w1_${i}`, g, day, D, noon(D)), c = i => X.cards[`w1_${i}:prod`], keep = i => JSON.stringify(c(i));
    mark(7, 3); ok(c(7).t.r === 4 && c(7).t.l === day && c(7).t.d === add(-3) && tm.knNow(tm.knOf(c(7)), day) === 'fresh', 'a word never started and right in class is not a cold write of that day: ' + keep(7));
    put(8, { r: 3, l: add(-13), d: add(-10), g: 3, n: 3, f: add(-15) }); mark(8, 3); ok(c(8).t.r === 4 && c(8).t.l === day && c(8).t.n === 4 && tm.knLv(c(8).k) === 3, 'right in class a week after its last write does not prove a week: ' + keep(8));
    put(9, { r: 5, l: add(-13), d: add(1), g: 3, n: 6 }, { k: { p: 7, b: 0, y: add(-13), l: add(-13) } }); mark(9, 1); ok(c(9).t.r === 1 && c(9).t.d < D && c(9).lapses === 1 && c(9).k.x === 1 && c(9).k.b === 7, 'wrong in class is not a miss of that day: ' + keep(9));
    put(10, { r: 5, l: add(-2), d: add(5), g: 3, n: 6 }, { k: { p: 7, b: 0, y: add(-2), l: add(-2) } }); const was = keep(10); mark(10, 3); ok(keep(10) === was, 'right in class changed a word written since'); mark(10, 1); ok(c(10).t.r === 2 && c(10).t.d === add(-1) && c(10).t.l === add(-2) && tm.knLv(c(10).k) === 1 && c(10).k.b === 7 && c(10).lapses === 1, 'wrong in class, and written since, keeps its level: ' + keep(10));
    put(11, { r: 4, l: day, d: add(-3), g: 3, n: 4 }); const same = keep(11); mark(11, 3); ok(keep(11) === same, 'a word written right in the app that day counted twice'); mark(11, 1); ok(c(11).t.r === 1 && c(11).t.g === 1 && c(11).t.n === 4, 'the teacher’s mark does not count over his own of that day: ' + keep(11));
    ok(c(7).last > noon(day) && c(7).last < noon(day) + 3600000 * 2 && c(7).mk === noon(D), 'a mark for a day gone by is not dated that day: ' + keep(7)); const early = c(7).last; delete X.cards['w1_7:prod']; tm.tmMarked(X.T, X.M, X.cards, 'w1_7', 1, day, D, noon(D) + 120000); ok(c(7).last > early, 'of two marks on two devices the later is not the later');
    put(12, { r: 3, l: day, d: add(-5), g: 1, n: 4 }); const redone = keep(12); X.cards['w1_12:prod'].t.a = undefined; mark(12, 3); ok(keep(12) === redone, 'missed, written again and right that day, the mark moves it a second time: ' + keep(12)); }
  /* the pinyin he types: numbers or marks, Taiwan's readings, and what was off */
  { const g = (x, p, zh) => tm.rfCheck(x, p, zh).g, off = (x, p, zh) => tm.rfSayOff(tm.rfCheck(x, p, zh), x);
    ok(g('li3xiang3', 'lǐxiǎng', '理想') === 3 && g('lǐ xiǎng', 'lǐxiǎng', '理想') === 3 && g('li3xiang4', 'lǐxiǎng', '理想') === 2 && g('ni3xiang3', 'lǐxiǎng', '理想') === 2 && g('hao3', 'lǐxiǎng', '理想') === 1 && g('', 'lǐxiǎng', '理想') === 1, 'typed pinyin is not graded: ' + ['li3xiang3', 'li3xiang4', 'ni3xiang3', 'hao3'].map(x => g(x, 'lǐxiǎng', '理想')));
    ok(g('ming2zi', 'míngzi', '名字') === 3 && g('nv3er2', "nǚ'ér", '女兒') === 3 && g('bu4cuo4', 'búcuò', '不錯') === 3 && g('bu2cuo4', 'búcuò', '不錯') === 3 && g('xi1an1', "Xī'ān", '西安') === 3, 'a syllable with no tone, ü, 不 or an apostrophe is marked wrong');
    ok(g('ping2an1', "píng'ān", '平安') === 3 && g("ke3'ai4", "kě'ài", '可愛') === 3 && g('pingan', "píng'ān", '平安') === 2 && g('nver', "nǚ'ér", '女兒') === 2 && g('ｌｉ３ｘｉａｎｇ３', 'lǐxiǎng', '理想') === 3 && g('na3li3', 'Nǎlǐ, nǎlǐ', '哪裡，哪裡') === 2 && g('na3li3 na3li3', 'Nǎlǐ, nǎlǐ', '哪裡，哪裡') === 3, 'a missing apostrophe, full-width letters or half a phrase are graded wrong: ' + [g('pingan', "píng'ān", '平安'), g('nver', "nǚ'ér", '女兒'), g('ｌｉ３ｘｉａｎｇ３', 'lǐxiǎng', '理想'), g('na3li3', 'Nǎlǐ, nǎlǐ', '哪裡，哪裡')]);
    ok(off('li3xiang4', 'lǐxiǎng', '理想') === '想 xiǎng is 3rd tone, you typed 4th' && off('ming2zi4', 'míngzi', '名字') === '字 zi has no tone, you typed 4th', 'what was off is not said: ' + off('li3xiang4', 'lǐxiǎng', '理想')); }
  /* the nearest 聽寫 first (v91): 124 overdue words of four earlier lessons and a day that stops after 24 writes. Whoever
     starts three days before a 聽寫, or only two, has written every word of its set by the end of its eve, whether the
     day's ceiling is 100 or 40; and a day over the ceiling sends an older word to tomorrow before one of that set. */
  { const mkBehind = cap => { const X = mk([[31, 30], [31, 30], [31, 30], [31, 31], [33, 35]], [[-23, -22, -19, -18], [-17, -16, -15, -12], [-11, -10, -9, -8], [-5, -4, -3, -2], [3, 4, 5, 9]]); X.cap = cap;
      for (let l = 1; l <= 4; l++) for (let i = 0; i < 31; i++) X.cards[`w${l}_${i}:prod`] = { st: 'rev', S: 1, D: 5, due: 0, last: noon(add(-8)), reps: 2, lapses: 0, days: 2, t: { r: 1 + i % 4, d: add(-7 + i % 4), l: add(-8), g: 3, n: 2, f: add(-10) } };
      return X; };
    let clock = 0; const at = day => noon(day) + 1000 * ++clock;
    const waiting = X => Object.values(X.cards).filter(c => c.t.r === 0).length;
    const sit = (X, day, writes) => { const seq = []; for (let n = 0; n < writes;) { const x = tm.tmNext(tm.tmPlan(X.T, X.M, X.cards, [], day, X.cap)); if (!x) break; seq.push(x);
      if (x.kind === 'new') tm.tmLearn(X.cards, x.id, day, at(day)); else { tm.tmGrade(X.T, X.M, X.cards, x.id, 3, day, at(day)); n++; }
      if (Object.values(X.cards).filter(c => c.t.r === 0 && c.t.f === day).length > 6) ok(false, `${waiting(X)} words shown and not yet asked on ${day}, ceiling ${X.cap}`); } return seq; };
    for (const cap of [100, 40]) for (const start of [0, 1]) { const X = mkBehind(cap); let first;
      for (let i = start; i <= 2; i++) { const s = sit(X, add(i), 24); first = first || s; }
      const ids = X.M.lessons[4].sets[0].ids, n = ids.filter(id => { const c = X.cards[id + ':prod']; return c && c.t.l; }).length;
      ok(n === 33, `${n} of 33 words written by the eve of their 聽寫, at 24 writes a day from ${3 - start} days before, ceiling ${cap}`);
      ok(first.slice(0, 12).map(x => x.kind).join(' ') === 'new new new new new pend pend pend pend pend new new', 'new words are not shown and written five by five: ' + first.slice(0, 12).map(x => x.kind).join(' ')); }
    /* the eve: words never written first; and a word shown yesterday and left is the first of all */
    { const X = mkBehind(100); sit(X, add(1), 7); const eve = tm.tmPlan(X.T, X.M, X.cards, [], add(2), X.cap), s = sit(X, add(2), 60), set = X.M.of;
      ok(eve.groups[0].ev === add(3) && s[0].kind === 'pend' && X.cards[s[0].id + ':prod'].t.f === add(1), 'a word shown the day before and never written does not come first');
      const k = s.findIndex(x => x.kind === 'due'); ok(s.slice(0, k).filter(x => x.kind === 'pend').length === 26 && s.slice(0, k).every(x => set[x.id].l === 5 && set[x.id].k === 1) && s.slice(k, k + 7).every(x => x.kind === 'due' && set[x.id].l === 5), 'on the eve the words never written do not come before the rest of the set'); }
    /* the eve of a test with more owed than the ceiling: still five and five, the words never written first, and none is left shown and not asked; nor is one shown on a day already at the ceiling */
    { const X = mkBehind(40); for (let i = 0; i < 8; i++) sit(X, add(i), 24); const un = X.M.lessons[4].sets.flatMap(s => s.ids).filter(id => !(X.cards[id + ':prod'] || {}).t?.l).length;
      const s = sit(X, add(8), 999); ok(un > 5 && s.filter(x => x.kind === 'pend').length === un && s.length > 40 && waiting(X) === 0, `on the eve of a test, ceiling 40: ${un} words never written, ${s.filter(x => x.kind === 'pend').length} asked, ${waiting(X)} left shown and not asked`);
      const id = X.M.lessons[3].sets[1].ids[30]; tm.tmLearn(X.cards, id, add(8), at(add(8))); ok((tm.tmNext(tm.tmPlan(X.T, X.M, X.cards, [], add(8), X.cap)) || {}).id === id, 'a word shown on a day at its ceiling is not asked'); }
    /* his own case: 23 words of the lessons before were shown once and never written, the ceiling is low, and he does the whole day's set on the eve alone. They must not push out the words of tomorrow's 聽寫 */
    for (const [cap, want] of [[30, 30], [40, 33], [100, 33]]) { const X = mkBehind(cap); for (let i = 0; i < 23; i++) X.cards[`w${1 + i % 4}_${40 + i}:prod`] = { st: 'learn', S: 0, D: 5, due: 0, last: noon(add(-9)), reps: 1, lapses: 0, days: 1, t: { r: 0, d: add(-8), l: '', g: 0, n: 0, f: add(-9) } };
      sit(X, add(2), 999); const n = X.M.lessons[4].sets[0].ids.filter(id => (X.cards[id + ':prod'] || {}).t?.l).length; ok(n >= want, `with 23 old words shown and never written, ceiling ${cap}, the eve alone wrote ${n} words of tomorrow's 聽寫, not ${want}`); }
    /* a day's last new word is not shown and asked in one breath */
    { const X = mkBehind(100), kinds = sit(X, D, 60).map(x => x.kind), last = kinds.lastIndexOf('new'); ok(kinds.filter(k => k === 'new').length % 5 !== 1 || kinds[last - 1] === 'new', 'the last new word was shown alone and asked at once'); }
    /* two words missed in a rehearsal after four were shown: all six are asked before a seventh is shown */
    { const X = mkBehind(100), five = X.M.lessons[4].sets[0].ids; for (let i = 0; i < 4; i++) tm.tmLearn(X.cards, five[i], D, at(D)); tm.tmLearn(X.cards, five[9], D, at(D)); tm.tmLearn(X.cards, five[12], D, at(D));
      const seq = []; for (let i = 0; i < 7; i++) { const x = tm.tmNext(tm.tmPlan(X.T, X.M, X.cards, [], D, X.cap)); seq.push(x.kind); if (x.kind === 'new') tm.tmLearn(X.cards, x.id, D, at(D)); else tm.tmGrade(X.T, X.M, X.cards, x.id, i === 2 ? 1 : 3, D, at(D)); }
      ok(seq.join(' ') === 'pend pend pend pend pend pend new', 'after a rehearsal the words waiting are not all asked first: ' + seq.join(' ')); }
    /* over the ceiling the nearest set keeps its new words before its own on the longer rungs */
    { const X = mkBehind(15); X.M.lessons[4].sets[0].ids.forEach((id, i) => { if (i < 12) X.cards[id + ':prod'] = { st: 'rev', S: 3, D: 5, due: 0, last: noon(add(-3)), reps: 4, lapses: 0, days: 4, t: { r: 4, d: D, l: add(-3), g: 3, n: 4, f: add(-20) } }; });
      const g = tm.tmPlan(X.T, X.M, X.cards, [], D, X.cap).groups; ok(g.length === 1 && g[0].fresh.length === 5 && g[0].due.length === 10, 'over the ceiling the nearest set lost new words to its own on the fourth rung: ' + JSON.stringify(g.map(x => [x.ev, x.due.length, x.fresh.length]))); }
    /* order only: under the ceiling the day holds the same words; over it, an older word gives way to one of the nearest set on a long rung */
    { const X = mkBehind(30); X.M.lessons[4].sets[0].ids.forEach((id, i) => { if (i < 12) X.cards[id + ':prod'] = { st: 'rev', S: 7, D: 5, due: 0, last: noon(add(-7)), reps: 5, lapses: 0, days: 5, t: { r: 5, d: D, l: add(-7), g: 3, n: 5, f: add(-20) } }; });
      const p = tm.tmPlan(X.T, X.M, X.cards, [], D, X.cap); ok(p.total === 30 && p.rolled > 0 && p.groups[0].due.length === 12, `over the ceiling only ${p.groups[0].due.length} of the nearest set's 12 due words stayed in the day`);
      ok(JSON.stringify(p.groups.flatMap(g => g.due.concat(g.fresh, g.pend)).map(x => x.id).sort()) === JSON.stringify(p.due.concat(p.fresh, p.pend).map(x => x.id).sort()), 'the groups do not hold the same words as the day'); } }

  /* v92: a stored ceiling is not used; hard words are spread through their set and come three at a time; a session that has
     met its new characters shows no more, and every word it showed is written */
  { const X = mk([[60, 60], [30, 30]], [[3, 4, 5, 20], [12, 13, 14, 30]]); X.T.cap = 5; doDay(X, add(1)); ok(tm.tmPlan(X.T, X.M, X.cards, [], add(2)).cap === 100, 'the ceiling a deck still holds is used'); }
  { const hard = [7, 8, 9, 10, 11].map(i => 'w1_' + i), X = mk([[12, 0]], [[1, null, null, 9]], [], hard), show = (Y, n, drain) => { const seq = []; let c = 0; for (let i = 0; i < n; i++) { const x = tm.tmNext(tm.tmPlan(Y.T, Y.M, Y.cards, [], D), drain && i >= drain); if (!x) break; seq.push(x); if (x.kind === 'new') tm.tmLearn(Y.cards, x.id, D, noon(D) + 1000 * ++c); else tm.tmGrade(Y.T, Y.M, Y.cards, x.id, 3, D, noon(D) + 1000 * ++c); } return seq; };
    const a = show(X, 99), fresh = a.filter(x => x.kind === 'new').map(x => hard.includes(x.id) ? 'h' : 'e').join('');
    ok(fresh.length === 12 && !/hh/.test(fresh), 'hard words come one after another while easier ones are left: ' + fresh);
    let run = 0, most = 0; a.forEach(x => { if (x.kind === 'new') { if (hard.includes(x.id)) most = Math.max(most, ++run); } else run = 0; }); ok(most === 3 || most === 2, 'more than three hard words are shown before they are written: ' + most);
    const Y = mk([[12, 0]], [[1, null, null, 9]], [], 'w1_0 w1_1 w1_2 w1_3 w1_4 w1_5 w1_6 w1_7 w1_8 w1_9 w1_10 w1_11'.split(' ')), b = show(Y, 7).map(x => x.kind).join(' '); ok(b === 'new new new pend pend pend new', 'a set of hard words is not taught three by three: ' + b);
    const Z = mk([[12, 0]], [[1, null, null, 9]]), c = show(Z, 99, 3).map(x => x.kind).join(' '); ok(c === 'new new new pend pend pend', 'a session that has met its new characters goes on to more, or leaves one unwritten: ' + c); }
  /* the record of his study (js/study.js): an answer in a few letters and back, a day added up, the pace, what time gets */
  { const o = { t: 3 * 3600 + 42, k: 'w', g: 3, id: 'w1234', s: 17, gap: 3, pad: true }, back = tm.sdUntok(tm.sdTok(o)); ok(JSON.stringify(back) === JSON.stringify({ t: 10842, k: 'w', g: '3', id: 'w1234', s: 17, gap: 3, pad: true }) || Object.keys(o).every(k => String(back[k]) === String(o[k])), 'an answer does not come back as it was kept: ' + JSON.stringify(back));
    const g = tm.sdUntok(tm.sdTok({ t: 5, k: 'g', g: 1, id: 'g:b3-2', s: 4, gap: null })); ok(g.id === 'g:b3-2' && g.gap === -1 && !g.pad && tm.sdUntok('rubbish') === null, 'a grammar answer does not come back as it was kept: ' + JSON.stringify(g));
    const tok = (t, k, gr, id, s) => tm.sdTok({ t, k, g: gr, id, s, gap: null }), day = { s: [{ s: 1, e: 2, dv: 'a', t: { n: 600000, w: 300000 }, nc: 2, nw: 2, w: 5, a: 7 }], a: { a: [tok(10, 'n', 1, 'w1', 200), tok(300, 'p', 3, 'w1', 40), tok(400, 'w', 'x', 'w2', 9)].join(',') }, p: [{ at: 1, m: 30 }, { at: 2, x: 1 }] };
    const s = tm.sdSum(day); ok(s.min === 15 && s.paper === 30 && s.nc === 2 && s.w === 5 && s.sess === 1, 'a day is not added up: ' + JSON.stringify(s)); ok(tm.sdAnswers(day).length === 2, 'an answer taken back is counted');
    const p0 = tm.sdPaceOf(tm.sdCosts({ [D]: day })); ok(p0.nc.s === 360 && !p0.nc.own && p0.w.s === 15 && p0.mw.s === 60, 'the pace does not start from his own figures: ' + JSON.stringify(p0));
    const many = {}; for (let i = 0; i < 10; i++) many[add(i)] = { a: { a: [tok(10, 'n', 1, 'w' + i, 200 + i), tok(300, 'p', 3, 'w' + i, 40)].join(',') } }; const p1 = tm.sdPaceOf(tm.sdCosts(many)); ok(p1.nc.own && Math.abs(p1.nc.s - 244.5) < 1, 'ten timed characters do not give his own pace: ' + JSON.stringify(p1.nc));
    const X = mk([[10, 0]], [[2, null, null, 9]]), r = { nc: { s: 360 }, mw: { s: 60 }, w: { s: 15 } }, ev = { day: add(2), ids: X.M.lessons[0].sets[0].ids }, play = o => tm.sdPlay(X.T, X.M, X.cards, [], D, ev, o, r, id => +id.slice(3) < 5 ? 1 : 0), all = play({ min: 600 }), few = play({ min: 10 });
    ok(all.on === 10 && all.rd === 10 && few.rd < few.on && few.on > 0 && few.on < 10 && JSON.stringify(X.cards) === '{}', 'what a day\'s minutes get is wrong, or it was written into the cards: ' + JSON.stringify([all, few]));
    const c5 = play({ nc: 5 }); ok(c5.on === 10, 'five new characters a day do not get the set of five written: ' + JSON.stringify(c5)); }

  /* the review sweep (v76): every started word of its lessons written in the window, a hard word twice five days
     apart, spread over the days, the ceiling raised only for it; the final's sweep, and nothing after the final */
  { const X = mk([[10, 10], [10, 10], [10, 10]], [[0, 1, 2, 3], [7, 8, 9, 10], [14, 15, 16, 17]]);
    for (let i = -3; i <= 20; i++) doDay(X, add(i));
    X.cards['w1_0:prod'].lapses = 3; X.cards['w2_5:prod'].lapses = 4;
    const from = add(30), to = add(41); X.T.sweeps = [{ from, to, lo: 1, hi: 2 }];
    ok(tm.tmSweepOn(X.T, add(29)) === null && tm.tmSweepOn(X.T, from).lo === 1 && tm.tmSweepOn(X.T, to).hi === 2, 'the sweep does not hold exactly its days');
    { const Y = JSON.parse(JSON.stringify(X)); Y.M = X.M; Y.cap = 3; const p = tm.tmPlan(Y.T, Y.M, Y.cards, [], from, Y.cap);
      ok(p.sweep && p.sweep.cap > 3 && p.total === p.sweep.cap && p.due.filter(x => x.sw).length >= Math.ceil(40 / 12), 'a sweep day over the ceiling did not raise it for the sweep: ' + JSON.stringify(p.sweep)); }
    const on = {}, extra = [], outside = [];
    for (let n = tm.tmNum(from); n <= tm.tmNum(to); n++) { const day = tm.tmStr(n), p = doDay(X, day); extra.push(p.sweep.extra); p.due.filter(x => x.sw && x.l > 2).forEach(x => outside.push(x.id)); p.due.concat(p.fresh, p.pend).forEach(x => { (on[x.id] = on[x.id] || []).push(day); }); }
    const ids12 = X.M.lessons.slice(0, 2).flatMap(L => L.sets.flatMap(s => s.ids)), ids3 = X.M.lessons[2].sets.flatMap(s => s.ids);
    ok(ids12.every(id => (on[id] || []).length >= 1), 'a word of the sweep\'s lessons was not written in the window: ' + ids12.filter(id => !on[id]).join(' '));
    const apart = id => { const d = on[id] || []; return d.length >= 2 && tm.tmNum(d[d.length - 1]) - tm.tmNum(d[0]) >= 5; };
    ok(apart('w1_0') && apart('w2_5'), 'a word missed three times was not written twice, five days apart: ' + JSON.stringify([on.w1_0, on.w2_5]));
    ok(Math.max(...extra) <= Math.ceil(40 / 12) + 2, 'the sweep\'s words bunch up: ' + extra.join(','));
    ok(!outside.length, 'the sweep asked for words of a lesson outside it: ' + outside.join(' '));
    ok(tm.tmBar(X.cards, X.M.lessons[0], tm.tmSweepOn(X.T, to)).sw === 20 && tm.tmBar(X.cards, X.M.lessons[2], tm.tmSweepOn(X.T, to)).sw === -1, 'the bars do not count the words written since the sweep began');
    X.T.final = add(60); const fs = tm.tmSweeps(X.T).find(s => s.final);
    ok(fs && fs.from === add(45) && fs.to === add(58) && fs.lo === 1 && fs.hi === 3, 'the final exam does not bring the 14-day sweep that ends two days before it: ' + JSON.stringify(fs));
    for (let i = 42; i <= 60; i++) doDay(X, add(i));
    ok(X.M.lessons.flatMap(L => L.sets.flatMap(s => s.ids)).every(id => X.cards[id + ':prod'].t.l >= add(45)), 'a word was not written in the final\'s sweep');
    ok(tm.tmPlan(X.T, X.M, X.cards, [], add(61), X.cap).total === 0 && tm.tmPlan(X.T, X.M, X.cards, [], add(70), X.cap).total === 0, 'a term word is scheduled after the final');
    X.T.final = ''; ok(tm.tmSweeps(X.T).length === 1, 'with no final there is a second sweep'); }
  /* the older books' wall (prompt 09): the overdue first and most forgotten first from the first day; a full day keeps
     its best remembered and sends the rest to the latest day before it with room; nothing in a shut window; a second
     run moves nothing */
  { const from = D, shut = d => d >= add(10) && d <= add(12), items = [];
    for (let i = 0; i < 5; i++) items.push({ id: 'o' + i, day: add(-3 - i), r: 0.5 + i / 10 });
    for (let i = 0; i < 6; i++) items.push({ id: 'h' + i, day: add(11), r: 0.9 });
    for (let i = 0; i < 4; i++) items.push({ id: 'k' + i, day: add(14), r: 0.8 + i / 100 });
    const o = { from, cap: 3, shut, load: d => d === add(1) ? 1 : 0 }, out = tm.tmWall(items, o);
    ok(out.o0 === from && out.o1 === from && out.o2 === from && out.o3 === add(1) && out.o4 === add(1), 'the overdue are not placed most forgotten first from the first day: ' + JSON.stringify(out));
    ok(['h0', 'h1', 'h2', 'h3', 'h4', 'h5'].every(id => out[id] && out[id] < add(10)) && ['h0', 'h1', 'h2'].map(id => out[id]).every(d => d === add(9)), 'a card in a shut window is not pulled to the latest day before it with room');
    ok(!out.k3 && !out.k2 && !out.k1 && out.k0 === add(13), 'a full day does not keep its best remembered and send the rest to the day before');
    const per = {}; items.forEach(x => { const d = out[x.id] || x.day; per[d] = (per[d] || 0) + 1; });
    ok(Object.keys(per).every(d => per[d] <= 3 - o.load(d) && !shut(d) && d >= from), 'after the spread a day is over the number, shut, or before the first day: ' + JSON.stringify(per));
    const again = tm.tmWall(items.map(x => ({ ...x, day: out[x.id] || x.day })), o); ok(!Object.keys(again).length, 'a second run moved ' + Object.keys(again).join(' ')); }
  /* his slips (v96, js/slips.js): what opens one, what closes it, what is said of it, and the strokes by which two characters differ */
  { const { slWrong, slRight, slOpen, slClosed, slList, slTidy, slBack, slMost, slStroke, slDiff } = tm, ST = JSON.parse(readFileSync(join(root, 'assets', 'strokes.json'), 'utf8')), md = c => ST[c].medians;
    let r = slWrong(null, { m: [3] }, D, 1, 'w1'); ok(slOpen(r) && r.m[3] === 1 && r.id === 'w1', 'a stroke the pad saw left out is a slip at once');
    ok(slMost(r).m === 3 && slMost(slWrong(r, { w: '未' }, add(1), 2, 'w1')).w === '未', 'as often one as the other, the character he wrote instead is what is said');
    let p = slWrong(null, {}, D, 1, 'w1'); ok(!slOpen(p) && !slOpen(slWrong(p, {}, D, 2, 'w1')) && slOpen(slWrong(p, {}, add(1), 2, 'w1')), 'missed on paper it is a slip on the second day, not the second time');
    r = slRight(r, add(1), 2); ok(slOpen(r) && slRight(r, add(1), 3) === null, 'one right day does not close it, and counts once'); ok(slWrong(r, { m: [3] }, add(2), 3, 'w1').c.length === 0, 'wrong again, the right day is forgotten');
    r = slRight(r, add(2), 4); ok(slClosed(r) && !slOpen(r) && !r.m && r.at === 4, 'two right days close it'); ok(slRight(null, D, 1) === null, 'a right write of a character that was never wrong is not kept');
    { const w = slWrong(null, { m: [1] }, add(3), 1, 'w1'); ok(slRight(w, add(1), 2) === null && slRight(w, add(3), 2).c.length === 1, 'a right write from before the slip counts towards closing it');   /* a result of a day gone by, put in later */
      const h = slRight(w, add(5), 2), l = slWrong(h, {}, add(4), 3, 'w1'); ok(l.c.join() === add(5) && l.l === add(4) && slWrong(h, {}, add(1), 3, 'w1').l === add(3), 'a miss put in later is not of its own day: ' + JSON.stringify(l));
      ok(slWrong(slRight(slRight(w, add(5), 2), add(6), 3), {}, add(4), 4, 'w1') === null, 'a miss from before two right days opens it again'); ok(slList({ a: h }, add(5)).join() === 'a' && !slList({ a: { ...h, g: add(5) } }, add(5)).length && slList({ a: { ...h, g: add(5) } }, add(6)).join() === 'a', 'one gone over today is offered again today, or one only written right today is not'); ok(!slWrong({ ...h, g: add(5) }, { m: [1] }, add(5), 4, 'w1').g && slWrong(slWrong(slWrong(null, {}, add(1), 1, 'w1'), {}, add(3), 2, 'w1'), {}, add(1), 3, 'w1').p === 2, 'a miss after the round is not offered, or one day is counted twice'); }
    r = slWrong(r, { x: 1 }, add(9), 5, 'w2'); ok(slOpen(r) && r.x === 1 && !r.m, 'a slip after it closed starts afresh');
    const many = {}; 'abcdefg'.split('').forEach((c, i) => { many[c] = slWrong(null, { m: [i] }, D, i, 'w' + i); }); many.b = slWrong(many.b, { w: 'z' }, D, 1, 'w1'); ok(slList(many).join('') === 'bgfed', 'five a round, the most often wrong first, then the latest: ' + slList(many));
    const at = tm.tmMs(D) + 1, old = { a: { at, c: [D, add(1)] }, b: { at, c: [] }, c: slWrong(null, { m: [1] }, D, at, 'w1') }; slTidy(old, add(40)); ok(Object.keys(old).length === 3, 'a closed one is kept for a while'); slTidy(old, add(90)); ok(Object.keys(old).join() === 'c', 'closed and empty ones go in the end, an open one never does: ' + Object.keys(old));
    const now = { a: slWrong(many.a, { m: [0] }, add(1), 50, 'w0'), n: slWrong(null, { m: [1] }, add(1), 50, 'w9') }; slBack(now, { a: many.a }, 60); ok(now.a.m[0] === 1 && now.a.at === 60 && !slOpen(now.n) && now.n.at === 60, 'an undo gives the row back with a later time, and leaves an empty one for the row that was new');
    ok(slStroke(md('流'), md('流').length - 1).startsWith('the last ') && /^the (dot|first |second |third |vertical|horizontal)/.test(slStroke(md('太'), 0)) && slStroke(md('太'), 3) === 'the dot' && slStroke(md('心'), 3) === 'the last dot' && slStroke(md('打'), 2) === 'the rising stroke', 'a stroke is named by its shape and its place: ' + slStroke(md('流'), md('流').length - 1) + ', ' + slStroke(md('太'), 0) + ', ' + slStroke(md('太'), 3));
    const d = slDiff(md('大'), md('太')); ok(!d.a.length && d.b.join() === '3', '大 and 太 differ by the dot: ' + JSON.stringify(d)); const far = slDiff(md('我'), md('一')); ok(far.a.length && far.a.length < md('我').length || !far.a.length, 'two characters with nothing in common'); }
  /* learn again (v98, js/again.js): the halves, the batches, four other words before a missed one comes back, and right twice */
  { const { laNew, laNext, laLooked, laAnswer, laHalf, laMissed, laMiss, laScore, laDone, sdTok } = tm, W = n => Array.from({ length: n }, (_, i) => 'w' + (i + 1));
    ok(laHalf(W(7), 'a').join() === 'w1,w2,w3,w4' && laHalf(W(7), 'b').join() === 'w5,w6,w7' && laHalf(W(8), 'a').length === 4 && laHalf(W(1), 'a').length === 1 && !laHalf(W(1), 'b').length && laHalf(W(7), 'all').length === 7, 'the halves of a list');
    /* plays a round: miss(id, how many times it has been asked) → the grade; answers what came past */
    const play = (n, ask, hard, grade) => { const r = laNew(W(n), ask, hard), log = [], asked = {}; for (let i = 0; i < 2000; i++) { const c = laNext(r); if (!c) return { r, log }; ok(laNext(r) === c, 'asked again for the next card, it is another one');
      if (c.look) { log.push('L' + c.id); laLooked(r); } else { const g = grade(c.id, asked[c.id] = (asked[c.id] || 0) + 1); log.push('A' + c.id + g); laAnswer(r, g); } } bad.push('a round of ' + n + ' does not end'); return { r, log }; };
    const of = x => x[0] === 'L' ? x.slice(1) : x.slice(1, -1);
    { const { r, log } = play(12, 0, {}, () => 3), t = log.join(' '); ok(log.length === 24 && t.startsWith('Lw1 Lw2 Lw3 Lw4 Lw5 Aw13 Aw23 Aw33 Aw43 Aw53 Lw6 ') && laScore(r).ok === 12 && !laMiss(r).length, 'all right: five shown, five asked, and each once: ' + t); }
    { const { log } = play(11, 0, {}, () => 3); ok(log.slice(10, 16).every(x => x[0] === 'L') && log.length === 22, 'one word left over does not join the others: ' + log.join(' ')); }
    { const { log } = play(9, 0, { w1: 1, w2: 1, w3: 1 }, () => 3); ok(log.slice(0, 6).join(' ') === 'Lw1 Lw2 Lw3 Aw13 Aw23 Aw33' && log[10][0] === 'L', 'three hard words are not a batch of their own: ' + log.join(' ')); }
    { const { r, log } = play(8, 1, {}, () => 3); ok(log.length === 8 && log.every(x => x[0] === 'A') && laDone(r) === 8, 'asked first, a word known is not shown: ' + log.join(' ')); }
    /* every kind of round, with misses at random: the rules hold in each */
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let k = 0; k < 300; k++) {
      const n = 1 + Math.floor(rnd() * 24), ask = k % 2, hard = {}, p = rnd() * .7; W(n).forEach(x => { if (rnd() < .3) hard[x] = 1; });
      const { r, log } = play(n, ask, hard, (x, times) => times < 5 && rnd() < p ? 1 + Math.floor(rnd() * 2) : 3), gap = Math.min(4, n - 1), first = {};
      log.forEach((x, i) => { if (x[0] === 'A' && first[of(x)] === undefined) first[of(x)] = +x.slice(-1) >= 3; });
      ok(W(n).every(x => first[x] !== undefined) && laDone(r) === n, 'a word was left out of a round of ' + n); ok(laScore(r).ok === Object.values(first).filter(Boolean).length && laScore(r).n === n && laMiss(r).every(x => !first[x]), 'the score is not the words right the first time');
      W(n).forEach(x => { const at = log.map((y, i) => [y, i]).filter(([y]) => of(y) === x); if (!ask) ok(at[0][0][0] === 'L', x + ' was asked before it was shown');
        at.forEach(([y, i], j) => { if (y[0] === 'A' && +y.slice(-1) < 3) { ok(log[i + 1] === 'L' + x, 'missed, ' + x + ' was not shown again at once: ' + log.join(' ')); const ran = at.slice(0, j).filter(([z]) => z[0] === 'A').map(([z]) => +z.slice(-1) >= 3); if (ran[0] || ran.some((v, q) => v && ran[q - 1])) return;   /* it was done, and only put between */
          const after = at.slice(j + 2).map(([z]) => z.slice(-1)), k3 = after.findIndex((_, q) => after[q] >= 3 && after[q + 1] >= 3); ok(k3 >= 0, x + ' was not right twice after a miss: ' + log.join(' ')); }
          if (y[0] !== 'A' || !j) return; const prev = at[j - 1], since = at.slice(0, j).some(([z]) => z[0] === 'A'), others = new Set(log.slice(prev[1] + 1, i).map(of)).size; if (since) ok(others >= gap, 'only ' + others + ' other words before ' + x + ' came back in a round of ' + n + ': ' + log.join(' ')); }); });
    }
    /* half of everything missed, for ever: a round still ends, because a word that is done stays done */
    for (let k = 0; k < 100; k++) { const n = 1 + Math.floor(rnd() * 33), { r } = play(n, k % 2, {}, () => rnd() < .5 ? 1 : 3); ok(laDone(r) === n, 'a round of ' + n + ' with every second word missed is not done'); }
    /* the ones he missed: the last time each was asked for, a second try in the same round not counting as the first */
    const tok = (t, k, g, x) => sdTok({ t, k, g, id: x, s: 1, gap: null }), day = (...a) => ({ a: { d: a.join(',') } });
    const days = { [add(-3)]: day(tok(1, 'w', 1, 'w1'), tok(2, 'w', 1, 'w2'), tok(3, 'w', 3, 'w3')), [add(-1)]: day(tok(1, 'o', 0, 'w1'), tok(2, 'o', 3, 'w1'), tok(3, 'o', 0, 'w4'), tok(4, 'o', 2, 'w4'), tok(5, 'o', 0, 'w4'), tok(6, 'o', 4, 'w4'), tok(7, 'o', 4, 'w4'), tok(8, 'o', 0, 'w3')) };
    ok(laMissed(W(6), days, x => x === 'w6').join() === 'w2,w4,w6', 'the ones he missed: ' + laMissed(W(6), days, x => x === 'w6')); }
  return bad;
}
