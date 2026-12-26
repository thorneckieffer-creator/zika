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
  const ctx = vm.createContext({ console });
  for (const f of ['course', 'words']) vm.runInContext(readFileSync(join(root, 'data', f + '.js'), 'utf8').replace(/^const /gm, 'var '), ctx);
  for (const f of ['term', 'study']) vm.runInContext(readFileSync(join(root, 'js', f + '.js'), 'utf8').replace(/^(const|let) /gm, 'var '), ctx);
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
    for (let i = -2; i <= 0; i++) doDay(X, add(i)); const s1 = X.M.lessons[0].sets[0].ids; ok(tm.tmReady(X.cards, s1) === 4 && tm.tmBar(X.cards, X.M.lessons[0]).early === 8, 'ready is not "last write right, on two different days"'); }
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
  return bad;
}
