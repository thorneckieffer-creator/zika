#!/usr/bin/env node
/* Release check for 字卡. Run from the repo root before every push:  node tools/check.mjs
   Fails (exit 1) on anything that would break the live app or strand existing progress. */
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = f => readFileSync(join(root, f), 'utf8');
const problems = [], notes = [];
const fail = m => problems.push(m), note = m => notes.push(m);

const html = read('index.html');

/* 1. the page loads plain files in a fixed order: every one it names exists and parses, and every file under js/ is named */
const srcs = [...html.matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g)].map(x => x[1]);
const code = srcs.filter(f => f.startsWith('js/')), onDisk = readdirSync(join(root, 'js')).filter(f => f.endsWith('.js')).map(f => 'js/' + f);
if (!code.length) fail('index.html: no <script src="js/…"> tags found');
const styles = [...html.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(x => x[1]);
/* the site's file names are case-sensitive and this Mac's are not: a name must match what is on disk letter for letter */
const onDiskExactly = f => { const parts = f.split('/'); let dir = root; for (const p of parts) { if (!existsSync(dir) || !readdirSync(dir).includes(p)) return false; dir = join(dir, p); } return true; };
for (const f of [...srcs, ...styles]) if (!onDiskExactly(f)) fail(`index.html loads ${f}, which does not exist under exactly that name`);
if (!styles.length) fail('index.html: no stylesheet is linked');
for (const f of styles.filter(f => existsSync(join(root, f)))) { const css = read(f).replace(/\/\*[\s\S]*?\*\//g, ''), open = (css.match(/\{/g) || []).length, close = (css.match(/\}/g) || []).length;
  if (open !== close || open < 500) fail(`${f}: ${open} opening braces and ${close} closing ones — the file is cut off or damaged`); }
/* order: the course data first, then the app with js/core.js before every other script of it */
{ const firstJs = srcs.findIndex(f => f.startsWith('js/')), lastData = srcs.reduce((n, f, i) => (f.startsWith('data/') ? i : n), -1);
  if (lastData > firstJs) fail('index.html: every data/ script must come before the first js/ script');
  if (srcs[firstJs] !== 'js/core.js') fail('index.html: js/core.js must be the first script of the app (it defines the deck and reads the saved one)'); }
/* what the worker fetches into its long-lived cache exists */
for (const m of (read('sw.js').match(/const ASSET_FILES = \[([^\]]*)\]/) || ['', ''])[1].matchAll(/'\.\/([^'?]+)/g)) if (!onDiskExactly(m[1])) fail(`sw.js: ASSET_FILES names ${m[1]}, which does not exist`);
for (const f of ['data/course.js', 'data/words.js', 'data/grammar.js', 'data/components.js', 'data/pairs.js', 'data/levels.js', 'data/categories.js']) if (!srcs.includes(f)) fail(`index.html does not load ${f}`);
if (!/window\.zikaStarted=true/.test(read('js/boot.js'))) fail('js/boot.js: the last line must set window.zikaStarted (index.html reports a failed start by its absence)');
for (const f of onDisk) if (!code.includes(f)) fail(`${f} is not loaded by index.html`);
if (code[code.length - 1] !== 'js/boot.js') fail('index.html: js/boot.js must be the last script (it starts the app once everything is defined)');
/* every script of the app but the last ends by reporting that it ran to its end; start-up refuses to run without all of them */
for (const f of code.filter(f => f !== 'js/boot.js')) if (!/\nif\(typeof zikaWhole==='function'\)zikaWhole\(\);[^\n]*\n?$/.test(read(f))) fail(`${f}: the last line must be  if(typeof zikaWhole==='function')zikaWhole();  (js/boot.js does not start the app unless every file reports in)`);
for (const f of styles.filter(f => existsSync(join(root, f)))) if (!/\nhtml\{--zika-css-whole:1\}\s*$/.test(read(f))) fail(`${f}: the last rule must be  html{--zika-css-whole:1}  (start-up reads it to know the stylesheet arrived whole)`);
if (!/--zika-css-whole/.test(read('js/boot.js')) || !/typeof qrcode===/.test(read('js/boot.js'))) fail('js/boot.js: bootLost must check the stylesheet (its last rule) and the QR library (its name)');
if (!/bootLost\(\)/.test(read('js/boot.js')) || !/window\.zikaWhole=/.test(html)) fail('the check that every file arrived whole is missing (zikaWhole in index.html, bootLost in js/boot.js)');
if (html.indexOf('window.zikaFail=') < 0 || html.indexOf('window.zikaFail=') > html.indexOf('<link rel="stylesheet"')) fail('index.html: the script that reports a failed start must come before the stylesheet, or a missing stylesheet is never heard of');
/* the data files and the two libraries are scripts too: a cut-off file or an unclosed comment is a syntax error in the browser */
for (const f of [...new Set([...srcs, 'sw.js', 'assets/hanzi-writer.min.js'])].filter(f => existsSync(join(root, f)))) {
  try { execFileSync(process.execPath, ['--check', join(root, f)], { stdio: 'pipe' }); }
  catch (e) { fail(`${f} does not parse\n` + String(e.stderr || e.message).split('\n').slice(0, 6).join('\n')); }
}
/* the same name defined twice at the top of two files would stop the second file from loading */
const tops = new Map();
for (const f of code) for (const m of read(f).matchAll(/^(?:async )?(?:function\s+|const\s+|let\s+|var\s+|class\s+)([A-Za-z_$][\w$]*)/gm)) {
  if (tops.has(m[1])) fail(tops.get(m[1]) === f ? `${m[1]} is defined twice at the top of ${f}: the second silently replaces the first` : `${m[1]} is defined at the top of both ${tops.get(m[1])} and ${f}`);
  tops.set(m[1], f);
}
/* a function that was taken out while something still calls it: the page loads, and the screen that calls it breaks. Every name that is called and is
   defined nowhere (not in the app, the page or the browser) is reported. What the browser gives and node does not is listed here; so are the words of CSS
   that stand in front of a bracket inside a template. */
{ const known = new Set([...Object.getOwnPropertyNames(globalThis), ...`if for while switch catch function return typeof async await else super
  Audio SpeechSynthesisUtterance MediaRecorder FileReader MutationObserver IntersectionObserver ResizeObserver Path2D Image alert confirm prompt matchMedia
  getComputedStyle requestAnimationFrame cancelAnimationFrame requestIdleCallback
  var calc min max clamp env url rgb rgba hsl hsla translate translateX translateY rotate scale repeat minmax`.split(/\s+/)]);
  const names = (t, re) => { for (const m of t.matchAll(re)) for (const n of (m[1] || '').matchAll(/[A-Za-z_$][\w$]*/g)) known.add(n[0]); };
  const texts = [...srcs.filter(f => existsSync(join(root, f))).map(f => [f, read(f).replace(/\/\*[\s\S]*?\*\//g, ' ')]), ['index.html', html]];
  for (const [, t] of texts) for (const re of [/(?:function|class)\s*\*?\s*([A-Za-z_$][\w$]*)/g, /(?:const|let|var|,)\s*([A-Za-z_$][\w$]*)\s*=(?!=)/g, /window\.([A-Za-z_$][\w$]*)\s*=(?!=)/g,
    /function[^(]*\(([^)]*)\)/g, /\(([^()]*)\)\s*=>/g, /([A-Za-z_$][\w$]*)\s*=>/g, /(?:const|let|var)\s+([A-Za-z_$][\w$]*)/g]) names(t, re);
  for (const [f, t] of texts) { if (!f.startsWith('js/')) continue;
    const seen = new Set();
    for (const m of t.matchAll(/(?:^|[^.\w$#-])([A-Za-z_$][\w$]*)\(/g)) if (!known.has(m[1]) && !seen.has(m[1])) { seen.add(m[1]); fail(`${f} calls ${m[1]}(), which is defined nowhere`); } }
}

/* 2. versions agree */
const core = read('js/core.js'), course = read('data/course.js');
const appV = (core.match(/const APP_VERSION\s*=\s*(\d+)/) || [])[1];
const swV = (read('sw.js').match(/const VERSION\s*=\s*'zika-v(\d+)'/) || [])[1];
if (!appV) fail('js/core.js: APP_VERSION not found');
if (!swV) fail('sw.js: VERSION not found');
if (appV && swV && appV !== swV) fail(`version mismatch: js/core.js APP_VERSION=${appV}, sw.js VERSION=zika-v${swV}`);

/* the service worker's list of shell files matches what is on disk (node tools/stamp.mjs rewrites it) */
{ const { stampIsCurrent, pageIsStamped, shellFiles } = await import('./stamp.mjs');
  /* every shell file is asked for as file?v=<release>: a device still under the v62 worker, which keeps files by address, then never gets an older release's script on a newer page */
  if (!pageIsStamped()) fail(`index.html: the scripts and the stylesheet must be loaded with ?v=${swV} — run node tools/stamp.mjs (after the version bump), then check again`);
  else if (!stampIsCurrent()) fail('sw.js: the list of shell files is out of date — run node tools/stamp.mjs, then check again');
  else note(`service worker: ${shellFiles().length} shell files stamped`); }

/* 3. the storage key that holds everyone's progress has not moved */
if (!/const KEY='shida_b1_fsrs_v2'/.test(core)) fail("js/core.js: storage KEY must stay 'shida_b1_fsrs_v2' — changing it orphans all saved progress");
/* the automatic backup file keeps its one name: a nightly job of Thorne's finds it in Drive by exactly that name (docs/master-plan.md).
   Only a manual export carries a date and a device (exportName in js/settings.js). */
if (!/suggestedName:'zika-progress\.json'/.test(read('js/backup.js'))) fail("js/backup.js: the automatic backup file must be offered as 'zika-progress.json', always — it is found by that name outside the app");

/* 4. embedded data */
const data = name => {
  const file = `data/${name.toLowerCase()}.js`;
  if (!existsSync(join(root, file))) { fail(`${file} is missing`); return null; }
  const line = read(file).split('\n').find(l => l.startsWith(`const ${name} = `));
  if (!line) { fail(`${file}: the "const ${name} = " line was not found`); return null; }
  try { return JSON.parse(line.slice(`const ${name} = `.length).replace(/;\s*$/, '')); }
  catch (e) { fail(`${file}: ${name} is not valid JSON (${e.message})`); return null; }
};
const WORDS = data('WORDS'), GRAMMAR = data('GRAMMAR'), COMPONENTS = data('COMPONENTS'), READINGS = data('READINGS');
if (READINGS && !Object.keys(READINGS).length) fail('data/readings.js: no stories');
/* Stories (v130, js/stories.js): the texts are fetched when the screen is first opened, and a longer piece has its
   paragraphs, its patterns inside the text, two questions with one right answer each and a line of his own to say */
if (srcs.includes('data/readings.js')) fail('index.html: data/readings.js is loaded on demand (js/stories.js), never at start-up');
if (READINGS && GRAMMAR) { const gids = new Set(Object.values(GRAMMAR).flat().map(g => g.id));
  for (const l in READINGS) READINGS[l].forEach((p, i) => { const at = `data/readings.js: ${l}:${i}`;
    if (!p.t || !p.en || !p.zh || !p.tr) fail(`${at} is not {t, en, zh, tr}`);
    if (!p.k) { if (/\n/.test(p.zh + p.tr)) fail(`${at}: a short story is one paragraph`); return; }
    if (p.zh.split('\n').length !== p.tr.split('\n').length) fail(`${at}: the Chinese and the English have different numbers of paragraphs`);
    for (const g of p.g || []) if (!gids.has(g[0]) || !g[1].every(x => x[0] >= 0 && x[0] + x[1] <= p.zh.length)) fail(`${at}: a pattern (${g[0]}) that is no grammar point, or stands outside the text`);
    for (const q of p.q || []) if (!q[0] || !q[1] || !Array.isArray(q[2]) || q[2].length !== 4 || !(q[3] >= 0 && q[3] < 4)) fail(`${at}: a question is not [question, English, four choices, the right one]`);
    if ((p.q || []).length !== 2 || !p.y || !gids.has(p.y[0]) || !p.y[1]) fail(`${at}: a longer piece has two questions and a line of his own to say`);
    for (const o of p.own || []) if (o[0] + o[1] > p.zh.length) fail(`${at}: what a tap says stands outside the text`); }); }
/* the word levels and the categories (v71): every id they name is a course word, every place they name is in the list */
{ const LEVELS = data('LEVELS'), CATEGORIES = data('CATEGORIES'), ids = new Set((WORDS || []).map(w => w.id));
  if (LEVELS) {
    const n = (LEVELS.n || []).reduce((a, b) => a + b, 0);
    if (!Array.isArray(LEVELS.L) || LEVELS.L.length !== n) fail(`data/levels.js: ${LEVELS.L && LEVELS.L.length} list entries, but the levels add up to ${n}`);
    for (const id in LEVELS.w || {}) if (!ids.has(id)) fail(`data/levels.js: a level for ${id}, which is not a course word`);
    (LEVELS.L || []).forEach((r, i) => { const a = String(r).split('|'); if (a.length !== 5 || !(+a[2] >= 1 && +a[2] <= 7) || (a[4] && !ids.has(a[4]))) fail(`data/levels.js: entry ${i} is not forms|pinyin|level|rank|course id`); });
    for (const i in LEVELS.m || {}) { const a = String((LEVELS.L || [])[i] || '').split('|'); if (!(+a[2] <= 3) || a[4]) fail(`data/levels.js: a meaning for entry ${i}, which is not a Core 1000 gap word`); }
    if (!/CC BY 4\.0/.test(LEVELS.src || '')) fail('data/levels.js: the credit line (src) must name the licence');
  }
  if (CATEGORIES) {
    const keys = new Set();
    CATEGORIES.forEach(c => {
      if (!c.k || keys.has(c.k)) fail(`data/categories.js: the key "${c.k}" is missing or used twice`); keys.add(c.k);
      (c.w || []).forEach(id => { if (!ids.has(id)) fail(`data/categories.js: ${c.n} names ${id}, which is not a course word`); });
      (c.g || []).forEach(i => { const a = String(((LEVELS && LEVELS.L) || [])[i] || '').split('|'); if (!(+a[2] <= 3) || a[4]) fail(`data/categories.js: ${c.n} names list entry ${i}, which is not a Core 1000 gap word`); });
    });
  }
}

/* the sentences (v72): loaded on demand, not by index.html, but part of the release; every key and index it names exists */
{ const SN = data('SENTENCES'), ids = new Set((WORDS || []).map(w => w.id)), gids = new Set(Object.values(GRAMMAR || {}).flat().map(g => g.id));
  if (srcs.includes('data/usage.js')) fail('index.html: data/usage.js is loaded on demand (js/usage.js: usLoad), never at start-up');
  if (srcs.includes('data/sentences.js')) fail('index.html: data/sentences.js is loaded on demand (js/sentences.js), never at start-up');
  if (SN) {
    const n = (SN.s || []).length, key = k => k.startsWith('c:') || k.startsWith('cl:') || (k.startsWith('g:') ? gids.has(k.slice(2)) : ids.has(k));
    if (!n) fail('data/sentences.js: no sentences');
    (SN.s || []).forEach((r, i) => { if (!Array.isArray(r) || r.length < 6 || !r[0] || !r[2] || !key(r[4]) || (r[5] && !gids.has(r[5]))) fail(`data/sentences.js: sentence ${i} is not [words, pinyin, English, lesson, key, grammar id]`); });
    for (const k in SN.w || {}) { if (!key(k)) fail(`data/sentences.js: an index for ${k}, which is not a word or a point`); SN.w[k].forEach(i => { if (!(i >= 0 && i < n)) fail(`data/sentences.js: ${k} points past the sentences`); }); }
    for (const g in SN.g || {}) if (!gids.has(g)) fail(`data/sentences.js: sentences for ${g}, which is not a grammar point`);
    for (const g in SN.t || {}) if (!gids.has(g)) fail(`data/sentences.js: a trap for ${g}, which is not a grammar point`);
    for (const id in SN.p || {}) if (!ids.has(id)) fail(`data/sentences.js: a word page for ${id}, which is not a course word`);
    (SN.s || []).forEach((r, i) => { if (r.length > 8 && r[8] !== 1 && r[8] !== 2) fail(`data/sentences.js: class sentence ${i} has no source (1 老師, 2 同學)`); });
    (SN.x || []).forEach((x, i) => { if (!Array.isArray(x) || !x[0] || !Array.isArray(x[1]) || !x[1].length || !(x[2] > 0) || (x[3] && !gids.has(x[3])) || (x.length > 4 && (x.length > 6 || typeof x[4] !== 'string' || (x.length === 6 ? x[5] !== 1 || !x[3] : !x[4])))) fail(`data/sentences.js: correction ${i} is not [said, [her version], lesson, grammar id, the reason, 1 when the notes name the pattern]`); });
  }
}
/* the grammar questions (v115): loaded on demand; every Book 3 point has its condition and its questions, and each question is whole.
   What they say is checked where they are written (tools/check_gramq.py) */
{ const GQ = data('GRAMQ'), pts = Object.entries(GRAMMAR || {}).flatMap(([l, a]) => a.map(p => [p.id, +l])), at = new Map(pts);
  if (srcs.includes('data/gramq.js')) fail('index.html: data/gramq.js is loaded on demand (js/gramquiz.js: gqLoad), never at start-up');
  if (!GQ || !GQ.c || !GQ.q) fail('data/gramq.js: GRAMQ is missing (python3 tools/check_gramq.py --write)');
  else {
    for (const id of new Set([...Object.keys(GQ.c), ...Object.keys(GQ.q)])) if (!at.has(id) || !GQ.c[id] || !GQ.q[id]) fail(`data/gramq.js: ${id} is not a grammar point with a condition and questions`);
    for (const [id, l] of pts) if (l >= 31 && !GQ.q[id]) fail(`data/gramq.js: no questions for ${id}`);
    for (const id in GQ.q) GQ.q[id].forEach((x, i) => { const [k, sit, zh, py, why, zh2, py2, l] = x;
      if (x.length !== 8 || !'yns'.includes(k) || !sit || !zh || !py || !(l > 0) || (k !== 's' && !why) || (k !== 'y' && (!zh2 || !py2))) fail(`data/gramq.js: question ${i} of ${id} is not [y|n|s, situation, sentence, pinyin, why, other sentence, its pinyin, lesson]`); });
  }
}
/* the class words (v74): loaded on demand; ids unique and of the form the app gives them, every course word real,
   every sentence index inside the list. The Notion links (v74): every url of the form Notion gives, every grammar id real */
{ const CW = data('CLASSWORDS'), N3 = data('NOTIONLINKS'), ids = new Set((WORDS || []).map(w => w.id)), gids = new Set(Object.values(GRAMMAR || {}).flat().map(g => g.id));
  if (srcs.includes('data/classwords.js')) fail('index.html: data/classwords.js is loaded on demand (js/classwords.js), never at start-up');
  if (!srcs.includes('data/notionlinks.js')) fail('index.html: data/notionlinks.js must be loaded (the Notion links)');
  if (CW) {
    const seen = new Set(), ns = (CW.s || []).length;
    if (!(CW.w || []).length) fail('data/classwords.js: no words');
    (CW.w || []).forEach(r => {
      if (!Array.isArray(r) || r.length !== 11 || !r[1] || !r[3]) fail(`data/classwords.js: ${JSON.stringify(r).slice(0, 60)} is not [id, word, pinyin, meaning, lesson, day, group, tw, course id, pos, sentences]`);
      if (seen.has(r[0])) fail(`data/classwords.js: the id ${r[0]} twice`); seen.add(r[0]);
      if (r[8] ? (r[0] !== r[8] || !ids.has(r[8])) : !/^uc\d+-[0-9a-z]+$/.test(r[0])) fail(`data/classwords.js: ${r[1]} has the id ${r[0]}: a course word keeps its own, a class word is uc<lesson>-<hash> (a My words id: it starts with u)`);
      if (r[5] && !/^\d{4}-\d\d-\d\d$/.test(r[5])) fail(`data/classwords.js: ${r[1]} has the day ${r[5]}`);
      (r[10] || []).forEach(i => { if (!(i >= 0 && i < ns)) fail(`data/classwords.js: ${r[1]} points past her sentences`); });
    });
  }
  if (N3) {
    const U = /^https:\/\/app\.notion\.com\/p\/[0-9a-f]{32}(#[0-9a-f]{32})?$/, urls = [N3.i];
    for (const l in N3.L || {}) { urls.push(N3.L[l].p, ...Object.values(N3.L[l].s || {})); }
    for (const g in N3.g || {}) { if (!gids.has(g)) fail(`data/notionlinks.js: a link for ${g}, which is not a grammar point`); urls.push(N3.g[g]); }
    for (const l in N3.k || {}) N3.k[l].forEach(x => urls.push(x[1]));
    urls.forEach(u => { if (!U.test(u || '')) fail(`data/notionlinks.js: "${u}" is not a Notion link`); });
  } else fail('data/notionlinks.js: NOTIONLINKS is missing');
}
/* the parts-of-speech guide (v78): loaded on demand; a card for every label of the row "Part of speech", each with its
   three sentences, its trap and its rule; every slot of a frame names a label with a card */
{ const PG = data('POSGUIDE'), CATEGORIES = data('CATEGORIES') || [], labs = CATEGORIES.filter(c => c.x === 'pos').map(c => c.n);
  if (srcs.includes('data/posguide.js')) fail('index.html: data/posguide.js is loaded on demand (js/levels.js), never at start-up');
  if (!PG || !PG.c || !PG.f) fail('data/posguide.js: POSGUIDE is missing (python3 tools/check_posguide.py --write)');
  else {
    labs.forEach(l => { const c = PG.c[l]; if (!c) fail(`data/posguide.js: no card for ${l}`); else if ((c.s || []).length !== 3 || !(c.x || []).length || !c.r) fail(`data/posguide.js: the card of ${l} lacks its sentences, its trap or its rule`); });
    PG.f.forEach(f => (f.say || []).forEach(x => x.seg.forEach(s => { if (!PG.c[s[2]]) fail(`data/posguide.js: the frame "${f.t}" names ${s[2]}, which has no card`); })));
  }
}
/* the listening (v73): loaded on demand; every item has lines, questions of four choices with one right, a lesson or a set */
{ const LI = data('LISTENING');
  if (srcs.includes('data/listening.js')) fail('index.html: data/listening.js is loaded on demand (js/listen.js), never at start-up');
  if (LI) {
    const seen = new Set();
    if (!(LI.items || []).length) fail('data/listening.js: no items');
    (LI.items || []).forEach(it => {
      if (!it.id || seen.has(it.id)) fail(`data/listening.js: item id ${it.id} missing or twice`); seen.add(it.id);
      if (!'dpr'.includes(it.k) || !(it.l || []).length || !(it.L > 0 || it.s === 'l' || it.s === 'r')) fail(`data/listening.js: ${it.id} has no kind, lines, lesson or set`);
      (it.l || []).forEach(l => { if (!Array.isArray(l) || !'ABT'.includes(l[0]) || !l[1]) fail(`data/listening.js: ${it.id} has a line that is not [speaker, words, pinyin, English]`); });
      (it.q || []).forEach(q => { if (!Array.isArray(q[2]) || q[2].length !== 4 || !(q[3] >= 0 && q[3] < 4)) fail(`data/listening.js: ${it.id} has a question without four choices and one right`); });
    });
  }
}

const booksSrc = (course.match(/const BOOKS\s*=\s*(\[[^\n]*\]);/) || [])[1];
let BOOKS = null;
try { BOOKS = booksSrc ? Function('"use strict";return (' + booksSrc + ')')() : null; } catch (e) { /* reported below */ }
if (!BOOKS) fail('data/course.js: BOOKS table not found or unreadable');

const HAN = /[㐀-鿿]/g;
const audioKey = t => { t = String(t).split('（')[0]; const h = (t.match(HAN) || []).join(''); return h || t.replace(/[^A-Za-z0-9]/g, ''); };

if (WORDS && BOOKS) {
  /* books are contiguous and start at lesson 1 */
  let next = 1;
  for (const b of BOOKS) { if (b.first !== next) fail(`BOOKS: book ${b.n} starts at lesson ${b.first}, expected ${next}`); next = b.first + b.count; }
  const maxLn = next - 1;

  const ids = new Set(), perLesson = {};
  for (const w of WORDS) {
    if (!/^w\d+$/.test(w.id)) fail(`WORDS: bad id ${w.id}`);
    if (ids.has(w.id)) fail(`WORDS: duplicate id ${w.id}`);
    ids.add(w.id);
    if (!(w.l >= 1 && w.l <= maxLn)) fail(`WORDS: ${w.id} ${w.t} is in lesson ${w.l}, outside BOOKS (1–${maxLn})`);
    for (const k of ['t', 'p', 'm']) if (!w[k]) fail(`WORDS: ${w.id} is missing "${k}"`);
    perLesson[w.l] = (perLesson[w.l] || 0) + 1;
  }
  for (let l = 1; l <= maxLn; l++) if (!perLesson[l]) fail(`WORDS: lesson ${l} has no words`);
  /* one character, two simplified forms: one of the words is spelt with another character in China (想像 → 想象) and belongs in SIMP_SPELT (js/chars.js).
     著 is both by right (隨著 → 随着, 著名 → 著名) */
  { const spelt = (read('js/chars.js').match(/const SIMP_SPELT=\[(.*?)\]/) || [])[1] || '', forms = {};
    for (const w of WORDS) { const s = w.s || w.t; if (s.length !== w.t.length || spelt.includes(`'${w.t}'`)) continue;
      [...w.t].forEach((c, i) => { if (/\p{Script=Han}/u.test(c)) ((forms[c] ||= {})[[...s][i]] ||= []).push(w.t); }); }
    for (const c in forms) if (c !== '著' && Object.keys(forms[c]).length > 1) fail(`WORDS: ${c} has two simplified forms: ${Object.entries(forms[c]).map(([f, ws]) => `${f} in ${ws[0]}`).join(', ')}; see SIMP_SPELT in js/chars.js`); }
  const titles = (course.match(/const LESSON_TITLES\s*=\s*\{([^\n]*)\};/) || [])[1] || '';
  for (let l = 1; l <= maxLn; l++) if (!new RegExp(`(^|[,{])${l}:"`).test(titles)) fail(`LESSON_TITLES: lesson ${l} has no title`);

  const chars = new Set();
  for (const w of WORDS) for (const c of (String(w.t).split('（')[0].match(HAN) || [])) chars.add(c);
  note(`${WORDS.length} words · ${chars.size} characters · ${maxLn} lessons · ${BOOKS.length} books`);

  /* grammar */
  if (GRAMMAR) {
    const gids = new Set(); let points = 0;
    for (const [l, pts] of Object.entries(GRAMMAR)) {
      if (!(+l >= 1 && +l <= maxLn)) fail(`GRAMMAR: lesson ${l} is outside BOOKS`);
      for (const p of pts) { points++; if (gids.has(p.id)) fail(`GRAMMAR: duplicate id ${p.id}`); gids.add(p.id); }
    }
    note(`${points} grammar points`);
  }

  /* usage phrases: every key is a word, every phrase is [中文, pinyin, English], and it contains its word's characters */
  const USAGE = data('USAGE');
  if (USAGE) {
    let phrases = 0;
    for (const [id, list] of Object.entries(USAGE)) {
      const w = WORDS.find(x => x.id === id);
      if (!w) { fail(`USAGE: ${id} is not a word`); continue; }
      if (!Array.isArray(list) || !list.length) fail(`USAGE: ${id} ${w.t} has no phrases`);
      for (const p of list || []) {
        phrases++;
        if (!(Array.isArray(p) && p.length === 3 && p.every(x => typeof x === 'string' && x.trim()))) fail(`USAGE: ${id} ${w.t} has a malformed phrase ${JSON.stringify(p)}`);
      }
    }
    const lessons = new Set(Object.keys(USAGE).map(id => (WORDS.find(x => x.id === id) || {}).l));
    note(`${phrases} usage phrases for ${Object.keys(USAGE).length} words in ${lessons.size} lessons (python3 tools/check_usage.py checks their vocabulary)`);
  }

  /* Kate's sentences (js/say.js): every pack is there, whole, under the name that says what is in it, and holds exactly the
     lines data/katelines.js finds in it; and nothing plays a line round it */
  { const KL = data('KATELINES'), hash = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0; return h; };
    if (!srcs.includes('data/katelines.js') || !KL) fail('data/katelines.js: KATELINES is missing or not loaded');
    const dir = join(root, 'assets/kate-s'), files = existsSync(dir) ? readdirSync(dir).filter(f => !f.startsWith('.')) : [], own = existsSync(join(root, 'assets/audio-kate2-index.json')) ? JSON.parse(read('assets/audio-kate2-index.json')) : {};
    let bytes = 0, lines = 0;
    for (const f of files) if (!Object.values(KL || {}).some(k => k.f + '.pack' === f)) fail(`assets/kate-s/${f}: no lesson names it (an earlier edition is deleted)`);
    for (const l in KL || {}) {
      const K = KL[l], f = join(dir, K.f + '.pack'); if (!existsSync(f)) { fail(`assets/kate-s/${K.f}.pack is missing`); continue; }
      const b = readFileSync(f), n = b.readUInt32LE(0), ix = JSON.parse(b.subarray(4, 4 + n).toString('utf8')), keys = Object.keys(ix), H = Buffer.from(K.h, 'base64'), want = new Set(); for (let i = 0; i < H.length; i += 4) want.add(H.readUInt32LE(i));
      if (b.length !== K.b || K.f !== l + '-' + createHash('sha256').update(b).digest('hex').slice(0, 8)) fail(`assets/kate-s/${K.f}.pack is not the file data/katelines.js describes (tools/voice_say.py pack ${l})`);
      if (keys.length !== K.n || want.size !== K.n || keys.some(k => !want.has(hash(k)))) fail(`${l}: the lines in its pack are not the lines data/katelines.js lists`);
      const end = keys.reduce((m, k) => Math.max(m, ix[k][0] + ix[k][1]), 0); if (4 + n + end !== b.length) fail(`${l}: its index runs to byte ${4 + n + end} of ${b.length}`);
      for (const k of keys) { if (/\s/.test(k)) fail(`${l}: the line ${k} has a space`); if (own[k]) fail(`${l}: ${k} is a word with a clip of its own`); }
      bytes += b.length; lines += keys.length;
    }
    note(`Kate's sentences: ${lines} lines in ${Object.keys(KL || {}).length} lessons, ${(bytes / 1e6).toFixed(1)} MB (python tools/voice_say.py report says what is left)`);
    /* a new speaker goes through playAudio, ksSay, ksRead or lsSay; only those may ask for the device's voice */
    const may = { 'js/audio.js': /./, 'js/say.js': /./, 'js/listen.js': /^function lsDevice/, 'js/settings.js': /speakText\('歡迎你來臺灣'\)/ };
    for (const f of code) { const L = read(f).split('\n'); L.forEach((x, i) => { if (!/speakText\(|SpeechSynthesisUtterance|speechSynthesis\.(speak|cancel)\(/.test(x.replace(/\/\*.*?\*\//g, ''))) return;
      let fn = i; while (fn > 0 && !/^(async )?function |^const \w+=/.test(L[fn])) fn--; if (!may[f] || !(may[f].test(x) || may[f].test(L[fn]))) fail(`${f}:${i + 1} asks for the device's voice itself: play a line with playAudio, ksSay, ksRead or lsSay (js/say.js)`); }); }
  }
  /* coverage: strokes, components, voice packs — gaps degrade gracefully, so they are notes, not failures */
  const strokes = existsSync(join(root, 'assets/strokes.json')) ? JSON.parse(read('assets/strokes.json')) : null;
  if (!strokes) fail('assets/strokes.json is missing');
  else { const miss = [...chars].filter(c => !strokes[c]); if (miss.length) note(`strokes.json: ${miss.length} characters without stroke data: ${miss.slice(0, 20).join('')}`);
    /* the radical's strokes are our own file, laid over the Ministry's data in memory: every number is a stroke of its character */
    const rad = existsSync(join(root, 'assets/radicals.json')) ? JSON.parse(read('assets/radicals.json')) : null;
    if (!rad) fail('assets/radicals.json is missing');
    const off = Object.keys(rad || {}).filter(c => !strokes[c] || !rad[c].length || rad[c].some(i => !strokes[c].strokes[i]));
    if (off.length) fail(`radicals.json does not fit strokes.json: ${off.slice(0, 20).join('')} (run python3 tools/add_characters.py)`);
    if (Object.values(strokes).some(d => d.radStrokes)) fail('strokes.json holds radStrokes: the Ministry of Education\'s data stays as it was published'); }
  if (COMPONENTS) { const miss = [...chars].filter(c => !COMPONENTS[c]); if (miss.length) note(`COMPONENTS: ${miss.length} characters without a breakdown: ${miss.slice(0, 20).join('')}`); }
  /* how many strokes a character has decides what counts as hard (sdHard, js/study.js), before the strokes themselves are loaded */
  if (COMPONENTS && strokes) { const off = [...chars].filter(c => strokes[c] && (COMPONENTS[c] || {}).n !== strokes[c].strokes.length); if (off.length) fail(`COMPONENTS: ${off.length} characters whose stroke count (n) is not strokes.json's: ${off.slice(0, 20).join('')} (run python3 tools/add_characters.py)`); }

  const wanted = new Set(); for (const w of WORDS) { const k = audioKey(w.t); if (k) wanted.add(k); } for (const c of chars) wanted.add(c);
  for (const pack of ['audio-kate2', 'audio-tw', 'audio-tw-m', 'audio-me']) {
    const idxFile = `assets/${pack}-index.json`, packFile = `assets/${pack}.pack`;
    if (!existsSync(join(root, idxFile)) || !existsSync(join(root, packFile))) { note(`${pack}: not present`); continue; }
    const idx = JSON.parse(read(idxFile)), size = statSync(join(root, packFile)).size;
    let end = 0; for (const [k, v] of Object.entries(idx)) { if (!(Array.isArray(v) && v[1] > 0)) fail(`${idxFile}: bad entry ${k}`); end = Math.max(end, v[0] + v[1]); }
    if (end !== size) fail(`${pack}: index runs to byte ${end} but the pack is ${size} bytes`);
    const miss = [...wanted].filter(k => !idx[k]);
    note(`${pack}: ${Object.keys(idx).length} clips, ${(size / 1e6).toFixed(1)} MB${miss.length ? ` · ${miss.length} without a clip: ${miss.slice(0, 12).join(' ')}` : ' · full coverage'}`);
  }

  /* the dictionary My words fills pinyin and meanings from (tools/build_dict.py): every line is a word and pairs of pinyin and gloss */
  if (!existsSync(join(root, 'assets/dict.txt'))) fail('assets/dict.txt is missing (python3 tools/build_dict.py)');
  else {
    const lines = read('assets/dict.txt').split('\n').filter(Boolean), dict = new Map();
    let bad = 0; for (const l of lines) { const f = l.split('\t'); if (f.length < 3 || f.length % 2 === 0 || f.some((x, i) => !x && !(f[0] === '#' && i === 1))) bad++; else dict.set(f[0], f); }
    if (bad) fail(`assets/dict.txt: ${bad} malformed lines`);
    if (!lines[0].startsWith('#\t\t') || !/ 发發/.test(lines[0]) || lines.indexOf(lines.find(l => l.startsWith('我們\t'))) > 200) fail('assets/dict.txt: not in the order of use, or without its line of simplified characters (python3 tools/build_dict.py)');
    if (lines.length < 100000) fail(`assets/dict.txt: only ${lines.length} words`);
    for (const [w, py] of [['垃圾', 'lèsè'], ['珍珠奶茶', 'zhēnzhūnǎichá'], ['女兒', "nǚ'ér"], ['行', 'xíng']]) if ((dict.get(w) || [])[1] !== py) fail(`assets/dict.txt: ${w} should read ${py}, found ${(dict.get(w) || [])[1]}`);
    /* the course is the measure of the dictionary's pinyin: of the course words it holds, how many does it read the way the course does? (98.0% when built, v62; 90.7% before taiwan_style) */
    const flat = p => String(p).split('/')[0].split('(')[0].normalize('NFC').toLowerCase().replace(/[\s'’\-·,]/g, '');
    let held = 0, same = 0; for (const w of WORDS) { const f = dict.get(String(w.t).split('（')[0]); if (!f) continue; held++; if (flat(f[1]) === flat(w.p)) same++; }
    if (same / held < 0.97) fail(`assets/dict.txt reads only ${(100 * same / held).toFixed(1)}% of the course's words the way the course does (tools/build_dict.py, taiwan_style)`);
    note(`dict.txt: ${lines.length} words, ${(statSync(join(root, 'assets/dict.txt')).size / 1e6).toFixed(1)} MB · reads ${same} of the ${held} course words it holds the way the course does (${(100 * same / held).toFixed(1)}%)`);
  }
}

/* 5. manifest: the icons exist, and it has no "id" (adding one changes the identity of copies already installed) */
try {
  const mf = JSON.parse(read('manifest.webmanifest'));
  for (const i of mf.icons || []) if (!existsSync(join(root, i.src))) fail(`manifest: missing icon ${i.src}`);
  if ('id' in mf) fail('manifest: must not have an "id" — installed copies would become a different app');
}
catch (e) { fail('manifest.webmanifest is not valid JSON'); }

/* 5b. the page does not zoom (Thorne's standing rule): the viewport keeps maximum-scale=1 */
if (!/<meta name="viewport"[^>]*maximum-scale=1(\.0)?[,"\s]/.test(html)) fail('index.html: the viewport meta must keep maximum-scale=1 (the page does not zoom)');

/* 6. the tone coach still hears tones. Glides with the textbook shape of each tone are synthesised at a low, a middle
      and a high voice and put through the app's own analysis (js/text.js and js/tone-analysis.js, which touch neither
      the page nor the deck). It needs no recordings, so it runs on every release; tools/tone_lab.mjs is the real measurement. */
try {
  const vm = await import('node:vm');
  const src = read('js/text.js') + '\n' + read('js/tone-analysis.js') + '\nthis.api={tcTrack,tcClean,tcLoud,TC_QUIET,tcAnalyse,tcJudge,tcExpected};';
  const ctx = vm.createContext({ Math, Float32Array, Int8Array, Array, Object, Map, Set, String, Number, isNaN, Infinity, NaN });
  vm.runInContext(src, ctx); const tc = ctx.api;
  /* a tone as [time 0–1, height 0–1 of the voice's range] */
  const SHAPE = { 1: [[0, .86], [1, .86]], 2: [[0, .38], [.25, .36], [1, .9]], 3: [[0, .36], [.45, .06], [.7, .05], [1, .24]], 4: [[0, .95], [1, .12]] };
  const voice = (lo, hi) => ({ lo, hi, sp: { base: 12 * Math.log2(Math.sqrt(lo * hi) / 100), sd: 12 * Math.log2(hi / lo) / 4 } });
  const at = (pts, u) => { let j = 0; while (j < pts.length - 2 && u > pts[j + 1][0]) j++; return pts[j][1] + (pts[j + 1][1] - pts[j][1]) * (u - pts[j][0]) / (pts[j + 1][0] - pts[j][0]); };
  const say = (v, tones, gap) => {                         /* sawtooth syllables of 0.36 s, `gap` seconds apart, with room either side; a tone is its number, or how high it is at u */
    const sr = 16000, x = []; let ph = 0; const silence = t => { for (let i = 0; i < t * sr; i++) x.push(0); };
    silence(0.3);
    tones.forEach((t, k) => { const n = Math.round(0.36 * sr);
      for (let i = 0; i < n; i++) { const h = typeof t === 'function' ? t(i / n) : at(SHAPE[t], i / n), f = v.lo * Math.pow(v.hi / v.lo, h);
        ph += f / sr; ph -= Math.floor(ph); const env = Math.min(1, i / 400, (n - i) / 400); x.push(0.5 * env * (2 * ph - 1)); }
      if (k < tones.length - 1) silence(gap); });
    silence(0.3); return Float32Array.from(x);
  };
  const bad = [];
  for (const [name, v] of [['a low voice', voice(85, 190)], ['a middle voice', voice(130, 280)], ['a high voice', voice(180, 380)]]) {
    for (const t of [1, 2, 3, 4]) { const r = tc.tcAnalyse(say(v, [t], 0), 16000, 1, v.sp);
      if (!r || !r.syl[0] || r.syl[0].tone !== t) bad.push(`${name}: tone ${t} heard as ${r && r.syl[0] ? 'tone ' + r.syl[0].tone : 'nothing'}`);
      else for (const o of [1, 2, 3, 4]) if ((tc.tcJudge(r.syl[0], o) === 'ok') !== (o === t)) bad.push(`${name}: a tone ${t} ${o === t ? 'is not called right' : 'passes as tone ' + o}`); }
    for (const pair of [[1, 4], [4, 2], [2, 3], [3, 1], [2, 4], [4, 4]]) for (const gap of [0.09, 0]) {     /* two syllables, with a pause and run together */
      const r = tc.tcAnalyse(say(v, pair, gap), 16000, 2, v.sp), got = r && r.syl.length === 2 && r.syl.every(Boolean) ? r.syl.map(s => s.tone).join('') : 'no two syllables';
      if (got !== pair.join('')) bad.push(`${name}: tones ${pair.join(' + ')}${gap ? '' : ' run together'} heard as ${got}`); }
  }
  /* half way from one tone to another the coach says "not sure": never from right to wrong in one step (v125) */
  for (const [a, b] of [[1, 2], [1, 3], [1, 4], [2, 3], [3, 4]]) { const v = voice(130, 280), way = Array.from({ length: 21 }, (_, m) => { const r = tc.tcAnalyse(say(v, [u => at(SHAPE[a], u) * (1 - m / 20) + at(SHAPE[b], u) * m / 20], 0), 16000, 1, v.sp); return r && r.syl[0] ? tc.tcJudge(r.syl[0], a) : 'nothing'; }).filter((x, i, l) => x !== l[i - 1]).join(' ');
    if (!/^ok unsure( no)?$/.test(way)) bad.push(`from tone ${a} to tone ${b} the verdict goes: ${way}`); }
  /* the cleaner: a voice may fall more than an octave inside one tone and must be left alone; a creaky low tone
     that flickers between a note and the octave below it must come out as one line */
  const jumps = st => { let m = 0, prev = NaN; for (const v of st) { if (isNaN(v)) continue; if (!isNaN(prev)) m = Math.max(m, Math.abs(v - prev)); prev = v; } return m; };
  const fall = Float32Array.from({ length: 70 }, (_, i) => i < 5 || i > 64 ? 0 : i < 35 ? 200 * Math.pow(85 / 200, (i - 5) / 29) : 85);
  const cf = tc.tcClean(fall), first = cf.find(v => !isNaN(v)), last = Array.from(cf).reverse().find(v => !isNaN(v));
  if (!(first - last > 13) || jumps(cf) > 3) bad.push(`tcClean: a fall of more than an octave was altered (fell ${(first - last).toFixed(1)} semitones, largest step ${jumps(cf).toFixed(1)})`);
  const creak = Float32Array.from({ length: 60 }, (_, i) => i < 5 || i > 54 ? 0 : (i > 22 && i < 38 && i % 3 !== 0) ? 77 : 154);
  if (jumps(tc.tcClean(creak)) > 3) bad.push(`tcClean: octave flicker in a creaky stretch was not repaired (largest step ${jumps(tc.tcClean(creak)).toFixed(1)} semitones)`);
  /* a take that is too quiet to judge is told apart from one that is merely soft */
  { const v = voice(130, 280), x = say(v, [4], 0), at = g => tc.tcLoud(tc.tcTrack(x.map(s => s * g), 16000));
    if (!(at(1) > tc.TC_QUIET && at(0.05) > tc.TC_QUIET && at(0.004) < tc.TC_QUIET)) bad.push(`tcLoud: the too-quiet line moved (full ${at(1).toFixed(4)}, soft ${at(0.05).toFixed(4)}, faint ${at(0.004).toFixed(4)}, line ${tc.TC_QUIET})`);
    const soft = tc.tcAnalyse(x.map(s => s * 0.05), 16000, 1, v.sp); if (!soft || !soft.syl[0] || soft.syl[0].tone !== 4) bad.push('a soft fourth tone (a twentieth of full level) is no longer heard as tone 4'); }
  if (tc.tcExpected('nǐ hǎo').join('') !== '23' || tc.tcExpected('zhǎnlǎnguǎn').join('') !== '223' || tc.tcExpected('búyào').join('') !== '24') bad.push('tcExpected: third-tone sandhi or pinyin reading changed');
  if (bad.length) fail('tone coach self-test (synthetic tones through the app\'s analysis):\n      ' + bad.join('\n      '));
  else note('tone coach: 12 synthetic tones and 36 two-syllable takes heard right at three voices, "not sure" half way between two; octave fall kept, octave flicker repaired');
} catch (e) { fail('tone coach self-test could not run: ' + e.message); }

/* ---------- what was said in class (tools/content/class/): the reader of its files, and the lines the app does not have ---------- */
try { const out = execFileSync('python3', [join(root, 'tools/class_files.py'), 'check'], { stdio: 'pipe' }).toString().trim(); if (out) note(out); }
catch (e) { fail('class files self-test (python3 tools/class_files.py selftest):\n      ' + String(e.stderr || e.message).trim().split('\n').slice(-3).join('\n      ')); }
/* ---------- how grammar comes back (js/gramknow.js): the days between, a miss, an old answer, the order of a visit ---------- */
try { execFileSync(process.execPath, [join(root, 'tools/gram_sim.mjs'), 'selftest'], { stdio: 'pipe' }); note('grammar: 3, 7, 14, 28 days, a miss back to the start, this week\'s patterns first'); }
catch (e) { fail('grammar self-test (node tools/gram_sim.mjs selftest):\n      ' + String(e.stderr || e.message).trim().split('\n').join('\n      ')); }

/* 7. the term's rules still hold: the ladder, the day's set, the eve passes, the ceiling, the flattening, the move of
   older cards onto the ladder. tools/term_sim.mjs runs js/term.js as it is on small made-up terms. */
try { execFileSync(process.execPath, [join(root, 'tools/term_sim.mjs'), 'selftest'], { stdio: 'pipe' }); note('term: the ladder, the day\'s set, the ceiling and the migration rules hold on the made-up terms'); }
catch (e) { fail('term self-test (node tools/term_sim.mjs selftest):\n      ' + String(e.stderr || e.message).trim().split('\n').join('\n      ')); }
/* the merge two devices' copies of the deck go through (js/merge.js, v76), run as it is by tools/merge_deck.mjs */
try { execFileSync(process.execPath, [join(root, 'tools/merge_deck.mjs'), 'selftest'], { stdio: 'pipe' }); note('merge: two copies of a deck are made one card by card, and nothing in either goes back'); }
catch (e) { fail('merge self-test (node tools/merge_deck.mjs selftest):\n      ' + String(e.stdout || e.stderr || e.message).trim().split('\n').filter(l => /✗|Error/.test(l)).join('\n      ')); }

/* the marker of the writing pad (js/marker.js, v95) on made-up handwriting, by tools/marker_lab.mjs */
try { execFileSync(process.execPath, [join(root, 'tools/marker_lab.mjs'), 'selftest'], { stdio: 'pipe' }); note('marker: right, short of a stroke, out of order, joined and look-alike characters are told apart on made-up handwriting'); }
catch (e) { fail('marker self-test (node tools/marker_lab.mjs selftest):\n      ' + String(e.stderr || e.message).trim().split('\n').join('\n      ')); }

for (const n of notes) console.log('  · ' + n);
if (problems.length) { console.error('\nFAILED\n' + problems.map(p => '  ✗ ' + p).join('\n')); process.exit(1); }
console.log(`\nOK — v${appV}`);
