/* The screens and actions tools/snap.mjs walks through.

   A scenario opens the app (optionally on a fixture: the contents of localStorage) and then runs
   - `steps`: each step's `js` runs in the page, where the app's own functions and state are in scope; the
     harness then waits for the page to settle and records its HTML, the saved state and a screenshot;
   - `monkeys`: seeded random tapping, typing and key presses, optionally kept inside one part of the page
     (`scope`), recorded as one line per action with fingerprints of state and page.
   __tick(ms) moves the clock; __setNow(t) sets it. Names starting with `__` only run when asked for by name. */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import tapsToday from './taps/today.mjs';
import tapsSettings from './taps/settings.mjs';
import tapsBrain from './taps/brain.mjs';
import tapsLibrary from './taps/library.mjs';
import tapsGrammar from './taps/grammar.mjs';
import tapsGramquiz from './taps/gramquiz.mjs';
import tapsGramknow from './taps/gramknow.mjs';
import tapsMistakes from './taps/mistakes.mjs';
import tapsOwn from './taps/own.mjs';
import tapsMyWords from './taps/mywords.mjs';
import tapsPos from './taps/pos.mjs';
import tapsKnownBugs from './taps/knownbugs.mjs';
import tapsSpread from './taps/spread.mjs';
import tapsDevices from './taps/devices.mjs';
import tapsPace from './taps/pace.mjs';
import tapsClock from './taps/clock.mjs';
import tapsRefresh from './taps/refresh.mjs';
import tapsMarks from './taps/marks.mjs';
import tapsFortnight from './taps/fortnight.mjs';
import tapsPad from './taps/pad.mjs';
import tapsSlips from './taps/slips.mjs';
import tapsAgain from './taps/again.mjs';
import tapsKept from './taps/kept.mjs';
import tapsCode from './taps/code.mjs';
import tapsFrame from './taps/frame.mjs';
import tapsTone from './taps/tone.mjs';
import tapsByhand from './taps/byhand.mjs';
import tapsCalm from './taps/calm.mjs';
import tapsCopies from './taps/copies.mjs';
import tapsBackup from './taps/backup.mjs';
import tapsStories from './taps/stories.mjs';

const DAY = 86400000;
const T0 = Date.parse('2026-11-20T09:30:00+08:00');
const tabs = ['home', 'rev', 'drill', 'gram', 'brain', 'lib', 'set', 'catch', 'my'];
const drills = ['reh', 'rec', 'tone', 'dict', 'speak', 'wp', 'read', 'listen', 'tocfl', 'sn', 'mtest', 'tcoach', 'story', 'usage', 'exam'];
const CODE = 'zika-test01';   /* a made-up sync code: the harness's cloud is in memory */
const SHEETS = ', .modal-card, #syncModal';   /* sheets and modals sit outside the view they belong to */

/* the fixture's deck, for scenarios that open on an altered copy of it */
const fx = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'deck.json'), 'utf8'));
const altered = (drop, change) => { const S = JSON.parse(fx.shida_b1_fsrs_v2); for (const k of drop) delete S.settings[k]; if (change) change(S); return JSON.stringify(S); };
const FLAGS = ['_v18', '_v22', '_v25', '_v26', '_v28', '_v30', '_v31', '_v38'];
const oldDeck = S => { delete S.exam; delete S.conf; delete S.my; delete S.settings.userName; delete S.settings.prodScope; S.settings.curLesson = 22; S.settings.newPerDay = 9; };
const unlinked = { zika_sync_meta: JSON.stringify({ at: 0, dirty: false, remoteDev: '' }) };
const linkedIdle = { zika_sync_code: CODE, zika_sync_meta: JSON.stringify({ at: T0 - 2 * DAY, dirty: false, remoteDev: 'iPad' }) };   /* linked, nothing unsent */
/* every script but js/boot.js has loaded, and start-up has not run */
const GAP = `typeof usRender === 'function' && typeof DRILL_SCREENS === 'object' && !window.zikaStarted`;
const opened = [{ name: 'settings', js: `go('set')`, noShot: true }, { name: 'home', js: `go('home')`, noShot: true }, { name: 'a-little-later', js: `__tick(5000)`, noShot: true }];
const otherSaves = change => `{ const o = JSON.parse(localStorage.getItem('shida_b1_fsrs_v2')); ${change}; __cloud.other(o, 'iPad', Date.now() + 1000); }`;

/* one sitting of reviews through the real screen: show the answer, grade, next */
const study = max => `{ revOld(); let n = 0; while (cur && n < ${max}) { reveal(); const r = Math.random(); grade(r < 0.1 ? 1 : r < 0.25 ? 2 : r < 0.85 ? 3 : 4); __tick(15000); n++; } go('home'); }`;
const saved = `const saved = () => new Promise(r => __realSetTimeout(r, 0));`;
const nextMorning = `{ const d = new Date(__now() + ${DAY}); d.setHours(9, 12 + d.getDate(), 0, 0); __setNow(d.getTime()); }`;
const knowLessons = (a, z) => `for (let l = ${a}; l <= ${z}; l++) (LESSON_WORDS[l] || []).forEach(w => markKnown(w.id));`;

/* monkeys that each stay in one area */
const areaMonkeys = n => [
  { name: 'home', start: `go('home')`, scope: '#vHome' + SHEETS, steps: n },
  { name: 'review', start: `go('rev')`, scope: '#vRev' + SHEETS, steps: 2 * n },
  { name: 'grammar', start: `go('gram')`, scope: '#vGram' + SHEETS, steps: n },
  { name: 'brain', start: `go('brain')`, scope: '#vBrain' + SHEETS, steps: n },
  { name: 'library', start: `go('lib')`, scope: '#vLib' + SHEETS, steps: n },
  { name: 'catch-up', start: `go('catch')`, scope: '#vCatch' + SHEETS, steps: Math.ceil(n / 2) },
  { name: 'my-words', start: `go('my')`, scope: '#vMy' + SHEETS, steps: 2 * n },
  { name: 'settings', start: `go('set')`, scope: '#vSet' + SHEETS, steps: n },
];
const drillMonkeys = n => drills.map(m => ({ name: 'drill-' + m, start: `go('drill'); startDrill('${m}')`, scope: '#vDrill' + SHEETS, steps: n }));

/* The practice material of a Book 3 lesson (sentences and word pages, pattern cards, which-pattern pairs, stories,
   listening) on the day its first set opens: n the lesson, at that morning, points its grammar points, pairs the keys of
   its pairs in order, w1 a word whose page has 搭配 and 比一比, w2 one with 搭配. */
const lessonPractice = (n, at, points, pairs, w1, w2) => ({ name: 'lesson-' + n + '-practice', fixture: 'deck', local: unlinked, sizes: ['phone', 'tablet', 'upright'], at: Date.parse(at), steps: [
    { name: 'the-sentences', js: `const first = BOOKS.find(b => b.n === 3).first;
        window.P5 = { l: first + ${n - 1}, ok(c, m) { if (!c) throw new Error('lesson ${n} practice: ' + m); return c; }, wait: ms => new Promise(r => __realSetTimeout(r, ms || 80)),
          fits(what) { const w = document.documentElement.scrollWidth; P5.ok(w <= innerWidth, what + ' is wider than the window: ' + w + ' in ' + innerWidth);
            for (const e of document.querySelectorAll('#shSheet .modal-card, #dcSheet .modal-card')) P5.ok(e.scrollWidth <= e.clientWidth + 1, what + ' scrolls sideways inside ' + e.className); return what; },
          answer() { const q = snCur(); if (!q) return; if (q.mode === 'build') { q.words.forEach(w => { const k = q.tiles.findIndex((t, i) => t === w && !q.picked.includes(i)); snTap(k); }); snBuildCheck(); }
            else if (q.mode === 'fill') snPick(q.t); else { if (q.state === 'ask') snShow(); snMark(true); } } };
        P5.ok(shLesson() === P5.l && lnLabel(P5.l) === 'B3 L${n}', 'the class is not on Book 3 Lesson ${n}: ' + lnLabel(shLesson()));
        P5.ok(typeof SENTENCES === 'undefined' && typeof LISTENING === 'undefined', 'the sentences or the listening were loaded at start-up');
        await snLoad(); P5.ok(snReady(), 'the sentences did not load');
        const X = snIdx(), mine = X.list.filter(x => x.L === P5.l && !x.key.startsWith('c:')), ws = LESSON_WORDS[P5.l].filter(w => !isName(w));
        const thin = ws.filter(w => (SENTENCES.w[w.id] || []).length < 3).map(w => w.t), gs = GRAMMAR[P5.l].map(p => (SENTENCES.g[p.id] || []).length);
        P5.ok(!thin.length, 'words of Lesson ${n} with fewer than three sentences: ' + thin.join(' '));
        P5.ok(gs.length === ${points} && gs.every(n => n >= 8), 'a grammar point of Lesson ${n} has fewer than eight sentences: ' + gs);
        P5.ok(GRAMMAR[P5.l].every(p => SENTENCES.t[p.id]), 'a grammar point of Lesson ${n} has no trap');
        P5.ok(snLessons().includes(P5.l), 'Sentences does not offer Lesson ${n}');
        P5.ok(!X.list.some(x => x.L > P5.l && !x.key.startsWith('c:') && snOk(x)), 'a sentence of a later lesson can be asked');
        return [mine.length, ws.length, gs.join(' ')];`, noShot: true },
    ...['build', 'fill', 'hear', 'tran'].map(mode => ({ name: 'a-round-' + mode, js: `go('drill'); SN.mode = '${mode}'; SN.scope = String(P5.l); snStart(); await P5.wait();
        const R = SN.R; P5.ok(R && R.qs.length === 10, 'no round of ten for ${mode}: ' + (R && R.qs.length));
        const from = R.qs.map(q => q.s.L); P5.ok(from.every(l => l === P5.l), 'a sentence of another lesson in the round of Lesson ${n}: ' + from);
        P5.fits('Sentences, ${mode}, the question'); P5.answer(); await P5.wait(); P5.fits('Sentences, ${mode}, the answer');
        const zh = R.qs[0].s.zh; snExit(); return zh;` })),
    { name: 'pattern-cards', js: `go('gram'); gramGo(P5.l); gramOpen = { 0: true, 4: true }; renderGram(); await P5.wait(200);
        const t = document.getElementById('vGram').innerText; P5.ok(/The trap/.test(t) && (GRAMMAR[P5.l][0].s.some(s => s.k) ? /Everyday/.test(t) && /With [^\\n]+ · B[123] L/.test(t) : /Three models/.test(t)), 'a pattern card of Lesson ${n} has no trap or no models');
        P5.fits('Grammar on Lesson ${n}'); snGram(GRAMMAR[P5.l][0].id); await P5.wait();
        P5.ok(SN.R && SN.R.qs.length === 5, 'no round of five from the pattern card'); P5.fits('Build 5 from a pattern card');
        /* v83: every pattern met so far that has five sentences fills its round, and the longest one's tiles fit the window */
        for (const gid of Object.keys(SENTENCES.g)) { const own = snIdx().list.filter(s => s.g === gid && snOk(s) && snTiles(s).length >= 3); if (own.length < 5) continue;
          const qs = snChoose('build', 'g:' + gid, 5); P5.ok(qs.length === 5 && new Set(qs).size === 5 && qs.every(s => s.g === gid), 'Build 5 of ' + gid + ' has ' + qs.length + ' sentences'); }
        snRun('build', 'g:' + GRAMMAR[P5.l][2].id, 5, 'the third pattern', 'gram'); await P5.wait(); SN.R.k = SN.R.qs.map(q => q.tiles.length).reduce((b, x, i, a) => x > a[b] ? i : b, 0); renderDrill(); await P5.wait(); P5.fits('the longest sentence to build');
        P5.longest = SN.R.qs[SN.R.k].tiles.length; snExit(); return t.split('The trap')[1].slice(0, 80);` },
    { name: 'word-page', js: `go('lib'); dcOpen('${w1}'); await P5.wait(250); let t = document.getElementById('dcSheet').innerText;
        P5.ok(/搭配/.test(t) && /比一比/.test(t), 'the entry of ${w1} has no word page: ' + t.replace(/\\s+/g, ' ').slice(0, 120));
        P5.fits('the entry of ${w1}'); dcClose(); dcOpen('${w2}'); await P5.wait(250); t = document.getElementById('dcSheet').innerText;
        P5.ok(/搭配/.test(t), 'the entry of ${w2} has no 搭配'); P5.fits('the entry of ${w2}');
        const pages = LESSON_WORDS[P5.l].filter(w => SENTENCES.p[w.id]).length; dcClose(); return pages;` },
    { name: 'which-pattern', js: `const pool = PAIRS.map(p => ({ p, qs: p.q.filter(q => q.l === P5.l) })).filter(x => x.qs.length), keys = pool.map(x => x.p.k).sort().join(' ');
        P5.ok(keys === '${pairs}', 'the pairs of Lesson ${n} are not ${pairs}: ' + keys);
        P5.ok(pool.every(x => x.qs.length >= 4), 'a pair of Lesson ${n} has fewer than four sentences to ask at Lesson ${n}');
        wpBegin(pool.map(x => x.p.k)); await P5.wait(); P5.ok(drillMode === 'wp' && view === 'drill', 'Which pattern? did not start on Lesson ${n}'); P5.fits('Which pattern?, the question');
        wpPick(0); await P5.wait(); P5.fits('Which pattern?, the answer'); const t = document.getElementById('vDrill').innerText.replace(/\\s+/g, ' ').slice(0, 90); wpStop(); return t;` },
    { name: 'stories', js: `if (typeof rdLoad === 'function') await rdLoad(); P5.ok(READINGS[P5.l] && READINGS[P5.l].length >= 2, 'Lesson ${n} does not have two stories');
        drillScope = 'lesson'; drillLesson = P5.l; rdStart(); await P5.wait(); rdRender(); P5.ok(RD.ln === P5.l, 'Stories did not open on Lesson ${n}'); P5.fits('Stories, the list');
        const out = []; for (const i of [0, 1]) { rdOpen(i); await P5.wait(); P5.fits('story ' + (i + 1)); const odd = RD.segs.filter(s => !s.p && !s.w && /[\\u3400-\\u9fff]/.test(s.t || '')).map(s => s.t);
          out.push(READINGS[P5.l][i].t + ' ' + RD.segs.filter(s => s.w).length + (odd.length ? ' · no word for: ' + odd.join('') : '')); }
        drillMode = null; go('drill'); return out;` },
    { name: 'listening', js: `go('drill'); startDrill('listen'); await lsLoad(); await P5.wait(); const its = lsItems().filter(x => x.L === P5.l);
        P5.ok(its.length === 8 && its.filter(x => x.k === 'd').length === 6, 'Lesson ${n} does not have six dialogues and two passages: ' + its.length);
        P5.ok(its.every(x => document.querySelector('#vDrill [onclick*="' + x.id + '"]')), 'an item of Lesson ${n} is not on the menu'); P5.fits('Listening, the menu');
        const it = its[0]; lsStart(it.id); await P5.wait(); P5.fits('a dialogue, text hidden'); it.q.forEach((q, k) => lsAnswer(k, q[3])); await P5.wait(); P5.fits('a dialogue, answered');
        const d = lsState().done[it.id]; P5.ok(d && d[0] === d[1] && d[1] === it.q.length, 'the answers were not all counted right: ' + JSON.stringify(d));
        lsExit(); lsStart(its[7].id); await P5.wait(); P5.fits('a passage'); lsExit(); return its.map(x => x.t);` },
    { name: 'open-again', reload: true },
    { name: 'kept', js: `const d = (S.ls && S.ls.done) || lsState().done; if (!Object.keys(d).length) throw new Error('lesson ${n} practice: the listening result was not kept'); return Object.keys(d).length;`, noShot: true },
    /* v81: a word of a story that two course words are written as and read differently (種 zhǒng a kind and 種 zhòng to
       grow; 了 le and liǎo) shows one word for each reading when tapped, the one its own lesson teaches first. */
    { name: 'a-word-written-two-ways', js: `if (typeof rdLoad === 'function') await rdLoad(); const l = BOOKS.find(b => b.n === 3).first + ${n - 1}, wait = () => new Promise(r => __realSetTimeout(r, 80)), out = [];
        drillScope = 'lesson'; drillLesson = l; rdStart(); await wait();
        for (const i of [0, 1]) { rdOpen(i); await wait(); const two = x => x.ws && new Set(x.ws.map(w => w.p)).size === x.ws.length, zhong = RD.segs.findIndex(x => two(x) && x.t === '種'), k = zhong >= 0 ? zhong : RD.segs.findIndex(two); if (k < 0) continue; const x = RD.segs[k]; rdTap(k); await wait();
          const g = document.querySelector('#vDrill .rd-gloss').innerText.replace(/\\s+/g, ' ');
          if (!(x.ws.length > 1 && new Set(x.ws.map(w => w.p)).size === x.ws.length && x.ws[0] === x.w && x.ws.every(w => g.includes(w.m)))) throw new Error('lesson ${n} practice: a word written two ways shows only one of them: ' + x.t + ' · ' + g);
          if (x.ws.some(w => w.l === l) && x.w.l !== l) throw new Error('lesson ${n} practice: ' + x.t + ' is not taken as the word of its own lesson');
          if (document.documentElement.scrollWidth > innerWidth) throw new Error('lesson ${n} practice: a story with a word written two ways is wider than the window');
          out.push(x.t + ' ' + x.ws.map(w => w.p).join(' / ')); }
        /* every story of the course: no piece is a word of a later lesson than its story (起 of Lesson 2 in a Lesson 1 story is a character, not that word),
           and a second word is shown only for a reading the first has not (那 nà / nèi and 那 nà are one), or when the story's own lesson
           lists the written form twice (亂 the adverb and 亂 the adjective of Lesson 7, v82) */
        let lone = 0; for (const ln of rdLessons()) for (const p of READINGS[ln]) for (const x of rdSegment(p.zh, ln)) { if (x.p) continue; if (!x.w) { lone++; continue; }
          if (x.w.l > ln || (x.ws || []).some(w => w.l > ln)) throw new Error('lesson ${n} practice: ' + x.t + ' in a story of ' + lnLabel(ln) + ' is the word of ' + lnLabel(x.w.l));
          const seen = new Set(); for (const w of x.ws || []) { const ps = w.p.split('/').map(q => q.trim()); if (ps.every(q => seen.has(q)) && !(w.l === ln && w !== x.ws[0] && x.ws.filter(y => y === w).length === 1)) throw new Error('lesson ${n} practice: ' + x.t + ' shows ' + w.p + ' twice'); ps.forEach(q => seen.add(q)); } }
        out.push('characters that are no word yet: ' + lone);
        return out;` },
    /* v82: a written form the lesson lists twice (亂 in Lesson 7) has a page for each word in its entry, each under its own
       part of speech and meaning, and a story of the lesson glosses both; before, the entry showed the later word's page only */
    { name: 'a-word-listed-twice', js: `if (typeof rdLoad === 'function') await rdLoad(); const l = BOOKS.find(b => b.n === 3).first + ${n - 1}, wait = ms => new Promise(r => __realSetTimeout(r, ms || 120)), by = {}, out = [];
        const bad = m => { throw new Error('lesson ${n} practice: ' + m); };
        WORDS.filter(w => w.l === l).forEach(w => (by[w.t] = by[w.t] || []).push(w)); await snLoad();
        for (const [t, ws] of Object.entries(by)) { if (ws.length < 2) continue;
          go('lib'); dcOpen(t); await wait(250); const host = document.getElementById('dcPage'), heads = [...host.querySelectorAll('.sn-whose')].map(e => e.innerText);
          const mine = ws.filter(w => SENTENCES.p[w.id]); if (heads.length < mine.length) bad(t + ' is listed ' + ws.length + ' times and its entry has ' + heads.length + ' pages');
          for (const w of mine) { if (!heads.some(h => h.includes(w.m))) bad('no page of ' + t + ' says “' + w.m + '”'); for (const c of SENTENCES.p[w.id].c) if (!host.innerText.includes(c)) bad('the entry of ' + t + ' lacks ' + c);
            for (const i of SENTENCES.w[w.id] || []) if (!host.innerText.includes(snIdx().list[i].zh)) bad('the entry of ' + t + ' lacks a sentence of “' + w.m + '”'); }
          const pos = heads.map(h => host.innerText.indexOf(h)), first = mine.map(w => host.innerText.indexOf(SENTENCES.p[w.id].c[0]));
          for (let i = 0; i < mine.length; i++) if (!(first[i] > pos[i] && (i + 1 >= mine.length || first[i] < pos[i + 1]))) bad('the pages of ' + t + ' are not each under their own heading');
          if (document.documentElement.scrollWidth > innerWidth) bad('the entry of ' + t + ' is wider than the window');
          for (const e of document.querySelectorAll('#dcSheet .modal-card')) if (e.scrollWidth > e.clientWidth + 1) bad('the entry of ' + t + ' scrolls sideways');
          shClose(); await wait();
          for (const p of READINGS[l] || []) for (const x of rdSegment(p.zh, l)) if (x.t === t && !(x.ws && ws.every(w => x.ws.includes(w)))) bad(t + ' in the story ' + p.t + ' does not gloss each of its words');
          out.push(t + ' × ' + heads.length); }
        return out.length ? out : 'no word is listed twice in this lesson';` },
    /* v82: a lesson's sheet offers only the pairs that start a round at his lesson; one whose sentences wait for a later lesson
       is counted in a line below (就算／不管 on the sheet of Book 3 Lesson 1 closed the sheet and said "No pairs in these lessons yet") */
    { name: 'a-lesson-sheet-offers-what-starts', js: `const bad = m => { throw new Error('lesson ${n} practice: ' + m); }, cl = S.settings.curLesson; let sheets = 0, listed = 0, waiting = 0;
        go('gram'); for (const ln of Object.keys(GRAMMAR).map(Number)) { const every = gramPairs(ln); if (!every.length) continue; sheets++;
          gramLesson = ln; gramLessonSheet(); const box = document.getElementById('shSheet'), rows = [...box.querySelectorAll('.wp-here .rw')].map(e => (e.getAttribute('onclick').match(/wpFrom\\('([^']+)'\\)/) || [])[1]);
          const note = box.querySelector('.gr-later'), later = note ? parseInt(note.textContent, 10) : 0;
          for (const k of rows) { const p = PAIRS.find(x => x.k === k); if (!p || !p.q.some(q => q.l <= cl)) bad('the sheet of ' + lnLabel(ln) + ' lists ' + k + ', which has no sentence to ask yet'); }
          if (rows.length + later !== every.length) bad('the sheet of ' + lnLabel(ln) + ' shows ' + rows.length + ' pairs and ' + later + ' to come, of ' + every.length);
          if (later !== every.filter(p => !p.q.some(q => q.l <= cl)).length) bad('the sheet of ' + lnLabel(ln) + ' counts ' + later + ' to come');
          listed += rows.length; waiting += later; shClose(); }
        for (const p of PAIRS.filter(p => p.q.some(q => q.l <= cl)).slice(-3)) { wpFrom(p.k); if (!WP.qs || !WP.qs.length) bad(p.k + ' does not start'); }
        drillMode = null; dq = null; WP.qs = null; go('gram');
        return [sheets + ' sheets', listed + ' pairs offered', waiting + ' to come'];` },
    /* v81: the lesson's grammar drill can be left before its last question (there was no way out but another tab) */
    { name: 'grammar-drill-has-a-way-out', js: `drillMode = null; dq = null; const l = BOOKS.find(b => b.n === 3).first + ${n - 1}; go('gram'); gramGo(l); startGramQuiz(GRAMMAR[l] || []);
        const x = document.querySelector('#vGram .rev-top .link'); if (!gq || !x || x.textContent !== 'exit') throw new Error('lesson ${n} practice: the grammar drill has no exit');
        x.click(); if (gq || !document.querySelector('#vGram .btn.big')) throw new Error('lesson ${n} practice: exit did not go back to the patterns of the lesson');
        return document.querySelector('#vGram .btn.big').textContent` }] });

/* The screens of a Book 3 lesson whose words have just come in, each opened once: the Library's sheet, its characters,
   its words by level, an entry, its grammar, the rehearsal of its written words, "try it first". window.LSN is set by the
   scenario's first step: ok, wait, fits. */
const lessonScreens = list => list.flatMap(([n, l, word]) => [
      { name: 'library-' + n, js: `shClose(); shOpenLesson(${l}); await LSN.wait(); const rows = document.querySelectorAll('#shSheet .lib-wsl .rw').length; LSN.ok(rows >= 60, 'the lesson\\'s sheet lists ' + rows + ' words'); return [LSN.fits('the Library sheet'), rows, document.querySelector('#shSheet .lib-sum').textContent]` },
      { name: 'brain-characters-' + n, js: `shClose(); go('brain'); brCharsOpen(${l}); await LSN.wait(); return LSN.fits('the characters of the lesson')` },
      { name: 'brain-tocfl-' + n, js: `shClose(); brainView = 'tocfl'; go('brain'); lvLessonOpen(${l}); await LSN.wait(); brainView = 'progress'; return LSN.fits('the lesson by level')` },
      { name: 'dictionary-' + n, js: `shClose(); go('lib'); dcOpen('${word}'); await LSN.wait(200); const t = document.getElementById('dcSheet').textContent; LSN.ok(t.includes('B3 L${n}'), 'the entry of ${word} does not name Book 3 Lesson ${n}'); return LSN.fits('the entry')` },
      { name: 'grammar-' + n, js: `dcClose(); await snLoad(); go('gram'); gramGo(${l}); gramOpen = { 0: true }; renderGram(); await LSN.wait(200); const cards = document.querySelectorAll('#vGram .gr-row, #vGram .gcard, #vGram .card').length;
          const txt = document.getElementById('vGram').textContent; /* a point with sentences of the app's own (Lesson 5 since v80) shows three of them as models and keeps its card's examples behind "N more" */
          /* only sentences he has met: Lesson 8's wait for its week */ const models = (SENTENCES.g[GRAMMAR[${l}][0].id] || []).some(i => snOk(snIdx().list[i]));
          /* a point whose sentences are sorted by what they show has one of each on the card, the rest behind "N more" */ const p0 = GRAMMAR[${l}][0], sorted = p0.s.some(s => s.k);
          LSN.ok((sorted ? ['u', 'n', 'm'].every(k => { const s = p0.s.find(x => x.k === k); return !s || txt.includes(s.zh); }) && /[0-9] more/.test(txt) : models ? txt.includes('Three models') && /[0-9] more/.test(txt) : txt.includes(GRAMMAR[${l}][0].s[0].zh)) && txt.includes('The trap') && document.querySelectorAll('#vGram .gr-row').length === GRAMMAR[${l}].length, 'the lesson\\'s grammar points, or the first one\\'s sentences and trap, are not on the page'); return [LSN.fits('Grammar'), cards, GRAMMAR[${l}].map(p => p.t)]` },
      { name: 'rehearsal-' + n, js: `go('lib'); rhLesson(${l}, 0); await LSN.wait(); const want = tmM().lessons.find(x => x.l === ${l}).sets.flatMap(s => s.ids);
          LSN.ok(view === 'drill' && RH.ids.length === want.length && RH.ids.every(id => want.includes(id) && /[\\u3400-\\u9fff]/.test(byId[id].t.split('（')[0])), 'the rehearsal is not the lesson\\'s written words: ' + RH.ids.length + ' of ' + want.length); return [LSN.fits('the rehearsal'), RH.title, RH.ids.length]` },
      { name: 'try-it-first-' + n, js: `rhExit(); libTryFirst(${l}); await LSN.wait(); const want = LESSON_WORDS[${l}].filter(w => !tmSkips(w)).length;
          LSN.ok(view === 'drill' && drillMode === 'dict' && dq.qs.length === want && dq.qs.every(q => !tmSkips(q.w)), '"try it first" is not every written word of the lesson: ' + (dq && dq.qs.length) + ' of ' + want);
          const st = document.getElementById('vDrill').textContent; LSN.ok(!st.includes(dq.qs[0].w.t.split('（')[0]), '"try it first" shows the word before it is written'); return [LSN.fits('try it first'), dq.title, dq.qs.length]` }]);
export const scenarios = [
  /* Builds tools/snap/fixtures/deck.json: a deck with a month of history, made by using the app the way a learner
     does. Run with `node tools/snap.mjs fixture --dir <a known-good copy>`; the other scenarios start from what it
     leaves. The file in the repository was made by v67 and is kept as it is: it is the deck of a device that has not
     met the term system yet, so every scenario that starts from it also runs the v69 migration. The learner here knew Book 1 already, marked half of Book 2 known a week in, has been studying
     Book 2 Lessons 8 to 13 since, and has used every screen. Settings end as they were before the random part. */
  { name: '__fixture', at: T0 - 30 * DAY, sizes: ['phone'], noShots: true, fixtureOut: 'deck',
    steps: [
      { name: 'book1-known', js: knowLessons(1, 15) + `shSetLesson(23); try { shClose(); } catch (e) {} return Object.keys(S.cards).length` },
      ...Array.from({ length: 28 }, (_, d) => ({ name: 'day' + String(d).padStart(2, '0'), js:
        (d === 7 ? knowLessons(16, 22) : '')
        + (d && d % 5 === 0 ? `shSetLesson(Math.min(28, S.settings.curLesson + 1)); try { shClose(); } catch (e) {} (LESSON_WORDS[S.settings.curLesson] || []).forEach(w => trackWord(w.id));` : d === 0 ? '(LESSON_WORDS[23] || []).forEach(w => trackWord(w.id));' : d === 3 ? `LESSON_WORDS[24].slice(0, 9).forEach(w => addHard(w.id));` : '')
        + study(d % 6 === 5 ? 15 : 80) + nextMorning + (d === 27 ? 'window.__keep = JSON.stringify(S.settings);' : '') + 'return [S.settings.curLesson, Object.values(S.cards).filter(c => c.st).length]' })),
    ],
    monkeys: [...areaMonkeys(40), ...drillMonkeys(22), { name: 'restore-settings', steps: 0,
      start: `const keep = JSON.parse(window.__keep), flags = {}; for (const k in S.settings) if (/^_/.test(k)) flags[k] = S.settings[k];
              S.settings = { ...keep, ...flags }; save(); try { shLook(); } catch (e) {} go('home'); __tick(100);` }] },

  /* a brand-new device */
  { name: 'fresh', steps: tabs.map(t => ({ name: 'tab-' + t, js: `go('${t}')` })) },
  /* the welcome sheet: a new learner starting at the beginning, and one joining a class that is already in Book 2 */
  { name: 'first-run', steps: [
    { name: 'name', js: `const i = document.getElementById('shWelName'); i.value = 'Mei'; i.dispatchEvent(new Event('input', { bubbles: true }))` },
    { name: 'start', js: `shWelcomeDone()` }, { name: 'review', js: `go('rev')` }, { name: 'answer', js: `reveal()` },
    { name: 'catch-up-tab', js: `go('catch')` }, { name: 'settings', js: `go('set')`, noShot: true }, { name: 'open-again', reload: true }] },
  { name: 'first-run-book-2', sizes: ['phone'], steps: [
    { name: 'pick-lesson', js: `WELCOME.ln = 22; shWelcome()` }, { name: 'know-earlier', js: `WELCOME.known = true; shWelcome()` },
    { name: 'start', js: `shWelcomeDone()` }, { name: 'library', js: `go('lib')`, noShot: true }, { name: 'grammar', js: `go('gram')`, noShot: true },
    /* the earlier lessons are marked known after the term is set, so no rung is written on their cards (v70) */
    { name: 'no-stale-ladder', js: `const stale = Object.keys(S.cards).filter(k => k.endsWith(':prod') && S.cards[k].t && !tmHas(k.split(':')[0])).length;
        if (stale) throw new Error('first run: the welcome sheet wrote ' + stale + ' rungs on cards outside the term');
        if (tmCrashIds().length || tmCrashPlan().left) throw new Error('first run: rungs from the welcome sheet are served as crash-course writes');
        go('catch'); return [stale, tmCrashIds().length, catchCount(), tmOlderName(), document.querySelector('#vCatch .hero .lab').textContent]` }] },
  /* a new learner joining at Book 3 Lesson 1: the crash course lies wholly inside the term, so Catch-up has no ring and no test to point to (v70) */
  { name: 'first-run-book-3', sizes: ['phone', 'tablet'], steps: [
    { name: 'pick-lesson', js: `WELCOME.ln = BOOKS.find(b => b.n === 3).first; shWelcome()` }, { name: 'know-earlier', js: `WELCOME.known = true; shWelcome()` },
    { name: 'start', js: `shWelcomeDone()` },
    { name: 'catch-up', js: `go('catch'); const v = document.getElementById('vCatch'), ring = !!v.querySelector('.hero-ring'); catchLadderSheet(); const lad = document.querySelector('#shSheet .helpb').textContent; shClose();
        if (ring) throw new Error('Catch-up shows a crash-course ring when every crash-course lesson is in the term');
        if (/sort more/.test(lad)) throw new Error('Catch-up points to a test it does not offer');
        return [v.querySelector('.hero .lab').textContent, v.querySelectorAll('#catchLessons .rw').length, lad.trim().replace(/\\s+/g, ' ')]` }] },
  { name: 'first-run-other-device', sizes: ['phone'], steps: [{ name: 'link-instead', js: `shWelcomeLink()` }, { name: 'close-and-reopen', reload: true }] },
  { name: 'fresh-roam', sizes: ['phone'], monkeys: [{ name: 'roam', steps: 150, seed: 5 }] },

  /* every tab of a deck in use, at both sizes, with pictures */
  { name: 'tabs', fixture: 'deck', steps: [
    ...tabs.map(t => ({ name: 'tab-' + t, js: `go('${t}')` })),
    { name: 'home-more-open', js: `go('home'); const f = document.querySelector('#vHome details.fold'); if (f) f.open = true;` },
    { name: 'where-you-are', js: `shCourse()` },
    { name: 'where-closed', js: `shClose()` },
    { name: 'dark', js: `toggleTheme(); go('home')` },
    { name: 'dark-review', js: `revOld(); reveal()` },
  ] },

  /* a review sitting, card by card */
  { name: 'review', fixture: 'deck', steps: [
    { name: 'front', js: `revOld()` },
    ...[3, 1, 4, 2, 3, 3, 1, 3].flatMap((g, i) => [{ name: `card${i}-answer`, js: `reveal()`, noShot: i > 2 }, { name: `card${i}-grade${g}`, js: `grade(${g}); __tick(20000)`, noShot: i > 2 }]),
    { name: 'undo', js: `doUndo()`, noShot: true }, { name: 'undo-again', js: `doUndo()`, noShot: true },
    { name: 'next-day', js: `__tick(${DAY}); go('home')` }, { name: 'next-day-review', js: `revOld(); reveal()` },
  ] },

  /* each drill: its opening screen, then random use */
  ...drills.map(m => ({ name: 'drill-' + m, fixture: 'deck', steps: [{ name: 'menu', js: `go('drill')`, noShot: m !== 'rec' }, { name: 'start', js: `startDrill('${m}')` }],
    monkeys: [{ name: m, start: `go('drill'); startDrill('${m}')`, scope: '#vDrill' + SHEETS, steps: 45, seed: 21 }] })),

  /* each area under random use */
  ...areaMonkeys(70).map((m, i) => ({ name: 'area-' + m.name, fixture: 'deck', sizes: ['phone'], monkeys: [{ ...m, seed: 40 + i }] })),
  { name: 'area-review-tablet', fixture: 'deck', sizes: ['tablet'], monkeys: [{ name: 'review', start: `go('rev')`, scope: '#vRev' + SHEETS, steps: 80, seed: 61 }] },

  /* cloud sync against the harness's stand-in for Firebase: nothing here reaches a real database */
  { name: 'sync-first-push', fixture: 'deck', local: { zika_sync_code: CODE }, cloud: { code: CODE }, steps: [
    { name: 'settings', js: `go('set')` },
    { name: 'grade-pushes', js: `revOld(); reveal(); grade(3); __tick(5000)`, noShot: true },
    { name: 'copy-code', js: `fbCopyCode(); fbCopyLink()`, noShot: true },
    { name: 'unlink', js: `go('set'); fbUnlink()`, noShot: true },
    { name: 'new-code', js: `fbNewCode(); __cloud.code = SYNC.code`, noShot: true },
    { name: 'home', js: `go('home')`, noShot: true },
  ] },
  { name: 'sync-link-fresh', hash: '#sync=' + CODE, cloud: { code: CODE, remote: 'deck' }, steps: [
    { name: 'home', js: `go('home')` }, { name: 'settings', js: `go('set')` }, { name: 'review', js: `revOld(); reveal(); grade(3); __tick(5000)`, noShot: true },
    { name: 'undo-adopt', js: `fbRevert()`, noShot: true },
  ] },
  { name: 'sync-conflict-use-theirs', fixture: 'deck', local: { zika_sync_code: CODE }, cloud: { code: CODE, remote: 'deck' }, steps: [
    { name: 'use-theirs', js: `document.getElementById('cfUse').click()` }, { name: 'settings', js: `go('set')`, noShot: true },
  ] },
  { name: 'sync-conflict-keep-mine', fixture: 'deck', sizes: ['phone'], local: { zika_sync_code: CODE }, cloud: { code: CODE, remote: 'deck' }, steps: [
    { name: 'keep-mine', js: `document.getElementById('cfKeep').click()` }, { name: 'settings', js: `go('set')`, noShot: true },
  ] },
  { name: 'sync-live', fixture: 'deck', sizes: ['phone'], local: { zika_sync_code: CODE }, cloud: { code: CODE }, steps: [
    { name: 'other-device-saves', js: `__tick(60000); const o = JSON.parse(JSON.stringify(S)); o.settings.curLesson = 27; o.hard = []; __cloud.other(o, 'iPad', Date.now())` },
    { name: 'undo', js: `fbRevert()`, noShot: true },
    { name: 'clash', js: `revOld(); reveal(); grade(3); const o = JSON.parse(JSON.stringify(S)); o.settings.curLesson = 26; __cloud.other(o, 'iPad', Date.now() + 5)`, noShot: true },
    { name: 'after-clash', js: `__tick(9000)`, noShot: true },
    { name: 'pull-now', js: `const o = JSON.parse(JSON.stringify(S)); o.settings.curLesson = 25; __cloud.other(o, 'iPhone', Date.now() + 9); await fbPullNow()`, noShot: true },
    { name: 'other-device-is-ahead', js: `__tick(30000); const o = JSON.parse(JSON.stringify(S)); o.settings.curLesson = 24; __cloud.put('rooms/' + SYNC.code + '/study_state', { v: 18, json: JSON.stringify(o), device: 'iPad', device_id: 'other-device', synced_at: Date.now() + 600000, bytes: 1 }); SYNC.unsub && SYNC.unsub(); SYNC.unsub = null; revOld(); reveal(); grade(4)`, noShot: true },
    { name: 'rejected-write', js: `__tick(3000)` },
  ] },
  { name: 'sync-roam', fixture: 'deck', sizes: ['phone'], local: { zika_sync_code: CODE }, cloud: { code: CODE }, monkeys: [
    { name: 'settings', start: `go('set')`, scope: '#vSet' + SHEETS, steps: 60, seed: 71 }, { name: 'roam', steps: 80, seed: 72 }] },

  /* Opening the app, on the states a device can be in. What matters here is what start-up leaves behind: the stored
     deck, whether the device now claims unsent work, and what it sends. (Scenarios and the cases they cover come
     from the independent review of the restructure, November 2026.) */
  { name: 'open-new-day', fixture: 'deck', local: unlinked, steps: opened },
  { name: 'open-same-day', fixture: 'deck', at: Date.parse('2026-11-18T21:00:00+08:00'), local: unlinked, steps: opened },
  { name: 'open-twice', fixture: 'deck', local: unlinked, sizes: ['phone'], steps: [{ name: 'study', js: `revOld(); reveal(); grade(3); reveal(); grade(1); __tick(30000)`, noShot: true }, { name: 'open-again', reload: true }, ...opened, { name: 'and-again-next-morning', js: `__tick(${DAY})`, noShot: true }, { name: 'open-next-day', reload: true }] },
  { name: 'open-linked-idle-cloud-newer', fixture: 'deck', local: linkedIdle, cloud: { code: CODE, remote: 'deck', remoteAt: T0 - 3600000 }, steps: opened },
  { name: 'open-linked-idle-then-other-saves', fixture: 'deck', local: linkedIdle, cloud: { code: CODE }, sizes: ['phone'], steps: [{ name: 'other-saves', js: `__tick(60000);` + otherSaves(`o.settings.curLesson = 27`), noShot: true }, { name: 'a-little-later', js: `__tick(5000)`, noShot: true }] },
  { name: 'open-one-migration-behind', fixture: 'deck', sizes: ['phone'], local: { ...linkedIdle, shida_b1_fsrs_v2: altered(['_v38'], S => { delete S.exam; }) }, cloud: { code: CODE, remote: 'deck', remoteAt: T0 - 3600000 }, steps: opened },
  { name: 'open-old-deck-linked', fixture: 'deck', sizes: ['phone'], local: { ...linkedIdle, shida_b1_fsrs_v2: altered(FLAGS, oldDeck) }, cloud: { code: CODE, remote: 'deck', remoteAt: T0 - 3600000 }, steps: opened },
  { name: 'open-old-deck', fixture: 'deck', local: { ...unlinked, shida_b1_fsrs_v2: altered(FLAGS, oldDeck) }, steps: opened },
  { name: 'open-no-confidence-snapshot', fixture: 'deck', sizes: ['phone'], local: { ...linkedIdle, shida_b1_fsrs_v2: altered([], S => { delete S.conf; }) }, cloud: { code: CODE, remote: 'deck', remoteAt: T0 - 3600000 }, steps: opened },
  { name: 'open-before-v11', fixture: 'deck', sizes: ['phone'], local: { ...linkedIdle, shida_b1_fsrs_v2: altered(['_v11']) }, cloud: { code: CODE, remote: 'deck', remoteAt: T0 - 3600000 }, steps: opened },
  { name: 'open-v1-deck', sizes: ['phone'], local: { shida_b1_fsrs_v1: JSON.stringify({ cards: { 'w10:mean': { st: 'rev', S: 12, D: 5, due: T0 - DAY, last: T0 - 9 * DAY, reps: 4, lapses: 0, days: 3 }, 'w10:hw': { st: 'learn', S: 1, D: 5, due: T0 - DAY, last: T0 - 2 * DAY, reps: 1, lapses: 0, days: 1 }, 'w11:pin': {} }, log: { '2026-11-01': { rev: 5, new: 2 } }, settings: { retention: 0.88, maxRev: 150, includeNames: true } }) }, steps: opened },
  { name: 'open-fresh-linked', sizes: ['phone'], local: { zika_sync_code: CODE }, cloud: { code: CODE, remote: 'deck' }, steps: opened },
  { name: 'open-link-over-a-deck', fixture: 'deck', sizes: ['phone'], hash: '#sync=' + CODE, cloud: { code: CODE, remote: 'deck' }, steps: [...opened, { name: 'use-theirs', js: `const b = document.getElementById('cfUse'); if (b) b.click(); return !!b`, noShot: true }, { name: 'a-little-later-still', js: `__tick(5000)`, noShot: true }] },
  { name: 'open-link-same-code', fixture: 'deck', sizes: ['phone'], hash: '#sync=' + CODE, local: linkedIdle, cloud: { code: CODE, remote: 'deck', remoteAt: T0 - 3600000 }, steps: opened },
  { name: 'open-cloud-unreadable', fixture: 'deck', sizes: ['phone'], local: linkedIdle, cloud: { code: CODE }, steps: [
    { name: 'bad-copy-arrives', js: `__tick(60000); __cloud.put('rooms/' + SYNC.code + '/study_state', { v: 18, json: '{not json', device: 'iPad', device_id: 'other-device', synced_at: Date.now() + 5, bytes: 1 })`, noShot: true }] },

  /* The dictionary (v65): a character's entry from a Library row, a word opened from inside it and back, an entry over a review
     card (keys must not reach the card under the sheet: the grade count stays where it was), the Library's search in the
     dictionary, and a word from outside the course added to My words. */
  { name: 'dictionary', fixture: 'deck', local: unlinked, steps: [
    { name: 'library-lesson', js: `go('lib'); libLessonSheet(3)`, noShot: true },
    { name: 'character', js: `document.querySelector('#shSheet .lib-wsl .rw .dcc').click(); shClose()` },
    { name: 'a-word-from-it', js: `document.querySelector('#dcSheet .dc-w').click()` },
    { name: 'back', js: `dcBack(); return dcTop() + ' ' + DCV.stack.length`, noShot: true },
    { name: 'close', js: `dcClose(); return dcIsOpen()`, noShot: true },
    { name: 'over-a-card', js: `revOld(); reveal(); document.querySelector('#vRev .bigzh .dcc').click()` },
    { name: 'keys-stay-out', js: `const n = SES.n, c = cur; for (const k of ['3', ' ', 'r', 'u']) (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: k, code: k === ' ' ? 'Space' : '', bubbles: true, cancelable: true })); return [SES.n === n, cur === c, view, dcIsOpen()].join(' ')`, noShot: true },
    { name: 'escape-closes', js: `document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); return dcIsOpen()`, noShot: true },
    { name: 'search', js: `go('lib'); libQueue('eat'); __tick(200)`, noShot: true },
    { name: 'search-results', js: `renderLibResults(); return DCV.found.map(x => x.t).join(' ')` },
    { name: 'outside-the-course', js: `dcOpen(DCV.found[1].t)` },
    { name: 'add-to-my-words', js: `const n = Object.keys(myDeck().w).length; dcAdd(); return Object.keys(myDeck().w).length - n`, noShot: true },
    /* v126: the most common word first, in a search and in "More words with"; a search typed in simplified; a character inside an
       example opens its entry, and ‹ comes back to the example he was reading */
    { name: 'common-first', js: `dcClose(); go('lib'); await dcIndex(); const at = q => dcFind(q, 12).map(x => x.t), ok = (c, m) => { if (!c) throw new Error('dictionary: ' + m); }; const keys = [...DC.map.keys()], rank = t => keys.indexOf(t);
        for (const q of ['學', 'xue', '發', 'eat']) { const r = at(q), rest = r.filter(t => t !== q); ok(r.length > 3, q + ' finds ' + r.join(' ')); if (q === '學' || q === '發') ok(rest.every((t, i) => !i || rank(t) > rank(rest[i - 1]) || t.includes(q) !== rest[i - 1].includes(q)), q + ' is not in the order of use: ' + r.join(' ')); }
        ok(rank('我們') < 200 && rank('學位') < rank('乴') && !DC.map.has('#'), 'the list is not in the order of use'); dcOpen('你'); await new Promise(r => __realSetTimeout(r, 200)); const more = [...document.querySelectorAll('#dcMore .dc-w b')].map(b => b.textContent); dcClose(); ok(more.length > 5 && !more.some(t => /[媽娘]/.test(t)) && dcFind('你媽', 5)[0].t === '你媽', '你 offers ' + more.join(' '));
        /* a curse is offered by no entry, and found when it is searched for */ const rude = ['他媽的', '媽惹法克', '媽的法克', '王八蛋', '夭壽', '該死', '混蛋', '婊子', '畜生', '賤人']; for (const w of rude) { ok(DC.map.has(w) && dcFind(w, 3)[0].t === w, w + ' is not found by a search'); for (const c of new Set(w)) { dcOpen(c); dcFill(); const l = [...document.querySelectorAll('#dcMore .dc-w b')].map(b => b.textContent); ok(!l.some(t => rude.includes(t)), c + ' offers ' + l.filter(t => rude.includes(t))); } } dcClose();
        return ['學', 'xue', '發'].map(q => at(q).slice(0, 6).join(' '))`, noShot: true },
    { name: 'typed-in-simplified', js: `const ok = (c, m) => { if (!c) throw new Error('dictionary: ' + m); }, rows = () => [...document.querySelectorAll('#libRows .rw')].map(r => r.textContent), find = async q => { libQueue(q); __tick(300); renderLibResults(); await new Promise(r => __realSetTimeout(r, 60)); return [rows().slice(0, 2).join(' / ').slice(0, 60), DCV.found.map(x => x.t).slice(0, 4).join(' ')]; };
        const out = []; for (const [q, t] of [['医院', '醫院'], ['发现', '發現'], ['头发', '頭髮'], ['学生', '學生'], ['面包', '麵包'], ['计划', '計畫'], ['倒霉', '倒楣'], ['想象', '想像']]) { const r = await find(q); ok(r[0].includes(t), q + ' does not find ' + t + ': ' + r.join(' | ')); out.push(q + ' → ' + r.join(' | ')); }
        { const keep = DC.simp; DC.simp = null; const r = libMatches('医院').map(x => x.w.t); DC.simp = keep; ok(r.includes('醫院'), 'without the dictionary 医院 finds ' + r); const none = WORDS.filter(w => w.s && !isName(w) && !libMatches(libStrip(w.s).trim()).some(x => x.w === w)); ok(!none.length, 'not found by their own simplified form: ' + none.map(w => w.t)); }
        ok(dcTrad('里')[0] === '里' && dcTrad('里').includes('裡') && dcTrad('醫院').join() === '醫院' && dcTrad('abc').join() === 'abc', 'dcTrad: ' + [dcTrad('里'), dcTrad('醫院'), dcTrad('abc')].join(' · ')); return out` },
    { name: 'a-character-in-an-example', js: `const ok = (c, m) => { if (!c) throw new Error('dictionary: ' + m); }; libQueue(''); __tick(300); dcOpen('水'); const more = document.querySelector('#dcSheet .dc-morelink .link'); const card = () => document.querySelector('#dcSheet .modal-card'), exs = () => [...document.querySelectorAll('#dcSheet .dc-ex')]; ok(exs().length, '水 has no examples'); const ex = exs().find(r => r.offsetParent && [...r.querySelectorAll('.dcc')].some(c => c.textContent !== '水'));
        ex.scrollIntoView({ block: 'start' }); const was = card().scrollTop, c = [...ex.querySelectorAll('.dcc')].find(c => c.textContent !== '水'); ok(ex.querySelector('button.spk'), 'no speaker on an example'); let said = ''; const say = ksSay; ksSay = z => { said = z; };
        try { ex.querySelector('button.spk').click(); ok(said && !dcTop().includes(said) && ex.textContent.includes(said), 'the speaker says ' + said); said = ''; c.click(); ok(dcTop() === c.textContent && !said, 'the tap opened ' + dcTop() + ' and said ' + said); } finally { ksSay = say; }
        dcBack(); ok(was > 0 && dcTop() === '水' && Math.abs(card().scrollTop - was) < 3, 'back is at ' + card().scrollTop + ', not ' + was);
        /* an example behind "more", and the strokes above it drawn only after it is back in its place */ const at = () => { const r = exs().find(r => r.offsetParent && r.textContent === last); return r ? Math.round(r.getBoundingClientRect().top - card().getBoundingClientRect().top) : null; }; dcClose(); dcOpen('水'); await new Promise(r => __realSetTimeout(r, 300)); const fold = [...document.querySelectorAll('#dcSheet .dc-sec')].find(d => d.querySelector('.dc-ex')).querySelector('.dc-morelink .link'); ok(fold, 'the examples of 水 are not folded'); fold.click(); const l = exs().pop(), last = l.textContent; l.scrollIntoView({ block: 'center' }); const y = at();
        [...l.querySelectorAll('.dcc')].find(c => c.textContent !== '水').click(); ok(dcTop() !== '水', 'the last example opens nothing'); document.querySelector('#dcSheet .sheet-h .xbtn').click(); ok(dcTop() === '水' && at() !== null && Math.abs(at() - y) < 3, '‹ leaves the folded example at ' + at() + ', it was at ' + y); await new Promise(r => __realSetTimeout(r, 500)); ok(Math.abs(at() - y) < 3, 'with the strokes drawn it is at ' + at() + ', it was at ' + y);
        return [c.textContent, was > 0, y]` },
    { name: 'brain-tile', js: `dcClose(); go('brain'); brWall('chars'); document.querySelector('#shSheet .wall .tile').click(); return dcTop()` },   /* v77: the wall is a sheet of Brain → Progress */
    { name: 'night', js: `toggleTheme()` }] },

  /* A tap before start-up has run. The page's buttons work as soon as their script has loaded, so with js/boot.js
     arriving late (or never) a tap must not store or send an empty deck in place of the saved one. Found by the
     independent review: at one point on the `next` branch this replaced a 2,288-card deck with an empty one. */
  { name: 'tap-before-start', fixture: 'deck', local: unlinked, sizes: ['phone'], query: '?slow=js/boot.js&ms=900',
    early: { when: GAP, js: `toggleTheme(); document.getElementById('setBtn').click()` }, steps: opened },
  { name: 'tap-before-start-linked', fixture: 'deck', sizes: ['phone'], query: '?slow=js/boot.js&ms=900', local: { zika_sync_code: CODE, zika_sync_meta: JSON.stringify({ at: T0 - 2 * DAY, dirty: false, remoteDev: 'Web' }) }, cloud: { code: CODE, remote: 'deck', remoteAt: T0 - 2 * DAY },
    early: { when: GAP, js: `toggleTheme()` }, steps: opened },

  /* The start-up file never arrives: the page says so, covers everything, and the deck is as it was. */
  { name: 'start-file-lost', fixture: 'deck', local: unlinked, sizes: ['phone'], query: '?drop=js/boot.js', steps: [
    { name: 'try-the-tabs', js: `const hit = (x, y) => { const e = document.elementFromPoint(x, y); return e && e.closest('#loadFail') ? 'covered' : (e ? e.tagName + '#' + e.id : 'nothing'); }; return [hit(120, 820), hit(195, 400), hit(350, 30), hit(40, 30)]` },
    { name: 'a-grade-anyway', js: `try { revOld(); reveal(); grade(3); } catch (e) {} __tick(3000)`, noShot: true }] },
  /* Any other file never arrives, or arrives cut short. Start-up itself is there, so without a refusal it would run
     with a piece missing and the keyboard would drive what is left: the checker graded a card under the message
     this way (v63, first pass), then reached the buttons under it with Tab, found the stylesheet's loss unreported
     and a cut-off file unnoticed (second pass). In every case: the message, the app not started, the deck closed,
     focus held on "Try again", nothing in storage changed, and a grade called directly not stored. */
  ...[['other-file-lost', '?drop=js/home.js'], ['stylesheet-lost', '?drop=css/app.css'], ['file-cut-in-half', '?cut=js/review.js&keep=half'], ['file-cut-between-lines', '?cut=js/home.js&keep=1'], ['data-cut-in-half', '?cut=data/grammar.js&keep=half'],
    ['stylesheet-cut-in-half', '?cut=css/app.css&keep=half'], ['stylesheet-cut-to-nothing', '?cut=css/app.css&keep=none'], ['qr-library-cut-at-its-line', '?cut=assets/qrcode.min.js&keep=1']].map(([name, query]) =>
  ({ name, fixture: 'deck', local: unlinked, sizes: ['phone'], query, steps: [
    { name: 'keys-under-the-cover', js: `window.__before = JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)]));
        const press = (el, k) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, code: k === ' ' ? 'Space' : k, bubbles: true, cancelable: true }));
        for (const k of ['r', ' ', '3', '2', 'Enter', 'Tab']) press(document.body, k);
        /* focus cannot be put on anything under the message, and Enter there does nothing */
        const under = ['#tabRev', '#themeBtn', '#setBtn', 'button', 'input', 'a[href]'].map(q => document.querySelector('.wrap ' + q) || document.querySelector(q)).filter(e => e && !e.closest('#loadFail'));
        let reached = 0; for (const e of under) { try { e.focus(); } catch (x) {} if (document.activeElement === e) reached++; press(document.activeElement, 'Enter'); }
        __tick(3000);
        return { cover: !!document.getElementById('loadFail'), says: (document.getElementById('loadFail') || {}).textContent, started: !!window.zikaStarted, deckOpen: typeof DECK_READY === 'undefined' ? 'no deck code' : DECK_READY,
          focus: document.activeElement && document.activeElement.textContent, tried: under.length, reached, shut: [...document.body.children].every(e => e.id === 'loadFail' || e.inert === true),
          view: typeof view === 'undefined' ? null : view, storage: JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)])) === window.__before ? 'as it was' : 'CHANGED' }` },
    { name: 'a-grade-anyway', js: `try { toggleTheme(); } catch (e) {} try { revOld(); reveal(); grade(3); } catch (e) {} __tick(3000); return localStorage.getItem('shida_b1_fsrs_v2') === new Map(JSON.parse(window.__before)).get('shida_b1_fsrs_v2') ? 'the deck is as it was' : 'THE DECK CHANGED'`, noShot: true }] })),
  /* A script that is not the app's (one an extension or a blocker put on the page) fails before start-up has
     finished: the app starts all the same. v63 took it for a file of its own and shut the app (third pass). Start-up
     is held back so that the failure always comes first. */
  { name: 'foreign-script-lost', fixture: 'deck', local: unlinked, sizes: ['phone'], query: '?slow=js/boot.js&ms=900',
    early: { when: `document.head`, js: `const s = document.createElement('script'); s.async = true; s.src = 'http://127.0.0.1:9/not-the-apps.js'; s.onerror = () => { window.__foreign = window.zikaStarted ? 'failed after start-up' : 'failed before start-up'; }; document.head.appendChild(s)` },
    steps: [{ name: 'started-all-the-same', js: `return { foreign: window.__foreign || 'no failure seen', cover: !!document.getElementById('loadFail'), started: !!window.zikaStarted, deckOpen: typeof DECK_READY === 'undefined' ? 'no deck code' : DECK_READY }` }] },

  /* Replacing the deck on purpose still works through the guard on empty decks: erase, import (a small deck, then an
     empty one), and a new learner with no cards yet whose settings must still reach the cloud. */
  { name: 'erase', fixture: 'deck', sizes: ['phone'], local: linkedIdle, cloud: { code: CODE, remote: 'deck', remoteAt: T0 - 2 * DAY }, steps: [
    { name: 'erase', js: `go('set'); setGroup(3); [...document.querySelectorAll('#vSet button')].find(b => b.textContent.trim() === 'Reset').click(); __tick(3000)`, noShot: true },
    { name: 'open-again', reload: true }, { name: 'home', js: `go('home')`, noShot: true }] },
  { name: 'import', fixture: 'deck', sizes: ['phone'], local: unlinked, steps: [
    { name: 'small-deck', js: `importData({ files: [new File([JSON.stringify({ cards: { 'w10:rec': { st: 'rev', S: 12, D: 5, due: Date.now() - 1000, last: Date.now() - 9 * ${DAY}, reps: 4, lapses: 0, days: 3 }, 'w11:rec': {} }, log: {}, settings: { curLesson: 3 } })], 'deck.json')] }); await new Promise(r => __realSetTimeout(r, 200)); go('home')`, noShot: true },
    { name: 'empty-deck', js: `importData({ files: [new File([JSON.stringify({ cards: {}, log: {} })], 'empty.json')] }); await new Promise(r => __realSetTimeout(r, 200)); go('home')`, noShot: true },
    { name: 'open-again', reload: true }] },
  { name: 'new-learner-linked', sizes: ['phone'], local: { zika_sync_code: CODE }, cloud: { code: CODE }, steps: [
    { name: 'a-setting', js: `shSetLook('accent', 'blue'); __tick(3000)`, noShot: true }, { name: 'another', js: `shSetLook('zhFont', 'kai'); __tick(3000)`, noShot: true },
    { name: 'welcome-done', js: `shWelcome(); shWelcomeDone(); __tick(3000)`, noShot: true }, { name: 'open-again', reload: true }] },

  /* a device in dark mode with the theme left on "auto"; a chosen look */
  { name: 'dark-auto', fixture: 'deck', scheme: 'dark', steps: [{ name: 'settings', js: `go('set')` }, { name: 'review', js: `revOld(); reveal()` }] },
  { name: 'dark-fresh', scheme: 'dark', sizes: ['phone'], steps: [{ name: 'settings', js: `go('set')` }] },
  { name: 'dark-forced-light', fixture: 'deck', scheme: 'dark', sizes: ['phone'], local: { shida_b1_fsrs_v2: altered([], S => { S.settings.theme = 'light'; }), zika_look: JSON.stringify({ t: 'light', p: '', a: '', z: '' }) }, steps: [{ name: 'review', js: `revOld()` }] },
  { name: 'look-clean-blue-kai-dark', fixture: 'deck', local: { shida_b1_fsrs_v2: altered([], S => { S.settings.palette = 'clean'; S.settings.accent = 'blue'; S.settings.zhFont = 'kai'; S.settings.theme = 'dark'; }) }, steps: [{ name: 'review', js: `revOld(); reveal()` }, { name: 'settings', js: `go('set')` }] },

  /* with the app's animations on (every other scenario asks for reduced motion) */
  { name: 'motion-review', fixture: 'deck', motion: true, sizes: ['phone'], steps: [{ name: 'front', js: `revOld()`, noShot: true }, ...[3, 1, 4, 3].flatMap((g, i) => [{ name: `card${i}`, js: `reveal(); grade(${g}); __tick(20000)`, noShot: true }])],
    monkeys: [{ name: 'roam', steps: 120, seed: 31 }] },

  /* a sitting that crosses midnight; the older books under their daily cap, Catch-up, grammar cards, leeches */
  { name: 'midnight', fixture: 'deck', sizes: ['phone'], at: Date.parse('2026-11-20T23:57:00+08:00'), steps: [
    { name: 'start', js: `revOld()`, noShot: true },
    ...[3, 1, 3, 4, 2, 3, 1, 3, 3, 3].map((g, i) => ({ name: `card${i}`, js: `reveal(); grade(${g}); __tick(40000)`, noShot: true })),
    { name: 'home', js: `go('home')` }, { name: 'undo', js: `revOld(); doUndo(); doUndo(); doUndo()`, noShot: true }, { name: 'brain', js: `go('brain')`, noShot: true }] },
  { name: 'older-books', fixture: 'deck', sizes: ['phone'], steps: [
    { name: 'older-books', js: `revOld(); return [TS.on, cur, rq.learn.length, rq.rev.length]`, noShot: true }, { name: 'grade', js: `reveal(); grade(3); reveal(); grade(1); __tick(20000)`, noShot: true },
    { name: 'catch-up', js: `go('catch'); return [catchCount(), oldCap(), [...document.querySelectorAll('#vCatch .btn')].filter(b => !b.classList.contains('ghost') && !b.classList.contains('sm')).map(b => b.textContent.trim())]` },
    { name: 'catch-up-older', js: `[...document.querySelectorAll('#vCatch .btn')].find(b => b.textContent.trim().startsWith('Review ')).click(); const n0 = oldDoneToday(); for (let i = 0; i < 40 && cur; i++) { reveal(); grade(3); __tick(20000); } return [n0, oldDoneToday(), oldCap(), view]`, noShot: true },
    { name: 'no-grammar-cards', js: `go('home'); const g = Object.keys(S.cards).filter(c => c.startsWith('g:')), was = JSON.stringify(g.map(c => S.cards[c])), q = buildQueue(); revOld(); for (let i = 0; i < 30 && cur; i++) { if (cur.startsWith('g:')) throw new Error('older books: a grammar card was asked: ' + cur); reveal(); grade(3); __tick(9000); } if (JSON.stringify(g.map(c => S.cards[c])) !== was) throw new Error('older books: an old grammar card was changed'); return [g.length, q.rev.length]`, noShot: true },
    { name: 'leech', js: `const c = Object.keys(S.cards).find(k => !k.startsWith('g:') && S.cards[k].st === 'rev'); S.cards[c].lapses = 3; rate(c, 1); const a = [S.cards[c].lapses, isHard(c.split(':')[0])]; S.cards[c].st = 'rev'; S.cards[c].lapses = 6; rate(c, 1); return [a, S.cards[c].susp, S.cards[c].leech]`, noShot: true }] },
  { name: 'sync-burst', fixture: 'deck', sizes: ['phone'], local: linkedIdle, cloud: { code: CODE }, steps: [
    { name: 'burst', js: `revOld(); for (let i = 0; i < 4 && cur; i++) { reveal(); grade(3); __tick(300); } fbPush(); reveal(); grade(2); fbPush(); __tick(100)`, noShot: true },
    { name: 'to-the-background', js: `reveal(); grade(3); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pagehide')); __tick(3000)`, noShot: true }] },

  /* ---- v67, "ready the app" ---- */
  /* My words and topics made on this device carry the device in their id (uz9q79vcb-3, tz9q79vcb-14); the ones a deck
     already holds keep theirs (u1, t13). Both kinds are listed, filtered, studied, edited, deleted and brought back,
     survive a reload, go to the room whole, and arrive from another device with that device's ids. */
  { name: 'my-words-ids', fixture: 'deck', cloud: { code: CODE },
    local: { ...linkedIdle, shida_b1_fsrs_v2: altered([], S => { S.my.w.u1 = { t: '夜市', p: 'yèshì', m: 'night market', at: T0 - 9 * DAY, g: ['t1', 't13'] };
      S.my.c['u1:rec'] = { st: 'rev', S: 4, D: 5, due: T0 - DAY, last: T0 - 5 * DAY, reps: 3, lapses: 0, days: 2 }; }) }, steps: [
    { name: 'list', js: `go('my'); return [Object.keys(myDeck().w), myDeck().n, myDeck().tn, DEVICE.id]`, noShot: true },
    { name: 'add-a-word', js: `myOpenAdd(); const put = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
        put('myT', '珍珠奶茶'); put('myP', 'zhēnzhū nǎichá'); put('myM', 'bubble tea'); mySaveOne(); shClose(); renderMy(); return [Object.keys(myDeck().w), myDeck().n]` },
    { name: 'add-a-topic', js: `myTopicsSheet(); document.getElementById('myNewT').value = 'Night out'; myTopicNew(); shClose(); renderMy(); return [myDeck().tp.slice(-2).map(t => t.id + ' ' + t.n), myDeck().tn]`, noShot: true },
    { name: 'sort-into-it', js: `const id = Object.keys(myDeck().w).find(k => k !== 'u1'), tp = myDeck().tp[myDeck().tp.length - 1].id; window.__w = id; window.__t = tp;
        myOpenAdd(id); [...document.querySelectorAll('#myChips button')].find(b => b.textContent === 'Night out').click(); mySaveOne();
        myOpenAdd('u1'); [...document.querySelectorAll('#myChips button')].find(b => b.textContent === 'Night out').click(); mySaveOne();
        return [myDeck().w[id].g, myDeck().w.u1.g]`, noShot: true },
    { name: 'filter-by-it', js: `myOwnShow(); myFilterSheet(); [...document.querySelectorAll('#shSheet .fopts button')].find(b => b.textContent.startsWith('Night out')).click(); shClose(); return [MY.tp, document.querySelectorAll('#myList .rw.mw').length]` },
    { name: 'study-both', js: `document.querySelector('#vMy .btn.big').click(); const seen = []; for (let i = 0; i < 6 && MY.cur; i++) { seen.push(MY.cur); myReveal(); myGrade(i ? 3 : 1); __tick(90000); } return [seen, Object.keys(myDeck().c).sort()]` },
    { name: 'back-to-the-list', js: `myStop(); mySetTopic(''); document.querySelector('#myList .rw.mw .spk').click(); document.querySelector('#myList .rw.mw').click(); [...document.querySelectorAll('#shSheet .sacts .btn')].find(b => b.textContent === 'Open in the dictionary').click(); const open = dcTop(); dcClose(); shClose(); return open`, noShot: true },
    { name: 'open-again', reload: true },
    { name: 'after-reload', js: `go('my'); myOwnShow(); const d = myDeck(); return [Object.keys(d.w), Object.keys(d.c).sort(), d.n, d.tn, d.tp.slice(-2).map(t => t.id), document.querySelectorAll('#myList .rw.mw').length]`, noShot: true },
    { name: 'delete-and-undo', js: `const before = JSON.stringify(myDeck()); myDelete(window.__w || Object.keys(myDeck().w).find(k => k !== 'u1')); const gone = Object.keys(myDeck().w); document.querySelector('#toastHost .tact').click(); return [gone, Object.keys(myDeck().w), JSON.stringify(myDeck()) === before ? 'the deck is as it was' : 'THE DECK DIFFERS']`, noShot: true },
    { name: 'delete-the-topic-and-undo', js: `const id = myDeck().tp[myDeck().tp.length - 1].id, before = JSON.stringify(myDeck()); myTopicDelete(id); const left = myDeck().tp.length; document.querySelector('#toastHost .tact').click(); return [id, left, myDeck().tp.length, JSON.stringify(myDeck()) === before ? 'the deck is as it was' : 'THE DECK DIFFERS']`, noShot: true },
    { name: 'the-room-holds-it', js: `__tick(5000); await new Promise(r => __realSetTimeout(r, 60)); const o = JSON.parse(__cloud.read('rooms/' + SYNC.code + '/study_state').json); return [Object.keys(o.my.w), SYNC.dirty]`, noShot: true },
    { name: 'another-device-adds', js: `__tick(60000);` + otherSaves(`o.my.w['uother9-7'] = { t: '悠遊卡', p: 'yōuyóukǎ', m: 'EasyCard', at: Date.now(), g: ['tother9-15'] }; o.my.tp.push({ id: 'tother9-15', n: 'Transit' }); o.my.n = 8; o.my.tn = 16`), noShot: true },
    { name: 'its-word-is-here', js: `go('my'); return [Object.keys(myDeck().w), myDeck().n, myDeck().tn, SYNC.remoteDev]` },
    { name: 'and-one-more-here', js: `const r = myAdd('滷肉飯', 'lǔròufàn', 'braised pork rice', ['tother9-15']); save(); renderMy(); const d = myDeck(), tn = d.tn; delete d.tn; myDeck(); return [r.id, d.n, 'the topic counter, rebuilt from the ids: ' + d.tn + ' (was ' + tn + ')']`, noShot: true },
    { name: 'next-day', js: `__tick(${DAY}); go('my'); myStart(); const seen = []; for (let i = 0; i < 8 && MY.cur; i++) { seen.push(MY.cur); myReveal(); myGrade(3); __tick(30000); } myStop(); return seen`, noShot: true },
  ] },
  /* The browser refuses to store the deck (its storage is full). The page says so in a banner that stays, studying goes
     on in memory and still reaches the room, and the banner goes when a save gets through again. The two refusals the
     app makes on purpose (before start-up; an empty deck over a full one) are not this and say nothing. */
  { name: 'storage-full', fixture: 'deck', local: linkedIdle, cloud: { code: CODE }, steps: [   /* `saved()`: a save is written at the end of the tick that asked for it */
    { name: 'a-grade-is-stored', js: `${saved} revOld(); reveal(); grade(3); await saved(); __tick(2000); return [!!document.getElementById('saveBanner'), DECK_UNSTORED]`, noShot: true },
    { name: 'refusals-on-purpose-say-nothing', js: `const keep = S.cards; S.cards = {}; const empty = deckStore(), held = DECK_HELD; S.cards = keep; const back = deckStore();
        DECK_READY = false; const early = deckStore(); DECK_READY = true;
        return { emptyOverFull: empty, held, storedAgain: back, beforeStartUp: early, banner: !!document.getElementById('saveBanner'), unstored: DECK_UNSTORED }`, noShot: true },
    { name: 'storage-fills', js: `${saved} window.__realSet = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'shida_b1_fsrs_v2') throw new DOMException('The quota has been exceeded.', 'QuotaExceededError'); return window.__realSet.apply(this, arguments); };
        reveal(); grade(3); await saved(); __tick(2000); const b = document.getElementById('saveBanner'); return [b && getComputedStyle(b).display, b && b.textContent, DECK_UNSTORED > 0]` },
    { name: 'still-full', js: `${saved} const since = DECK_UNSTORED; reveal(); grade(1); await saved(); __tick(60000); reveal(); grade(3); await saved(); __tick(2000); go('home'); const b = document.getElementById('saveBanner'); return [getComputedStyle(b).display, DECK_UNSTORED === since ? 'since the first refusal' : 'THE TIME MOVED', document.querySelectorAll('#saveBanner').length]` },
    { name: 'the-room-still-gets-it', js: `__tick(5000); await new Promise(r => __realSetTimeout(r, 60)); const o = JSON.parse(__cloud.read('rooms/' + SYNC.code + '/study_state').json), d = dkey(new Date()); return [JSON.stringify(o.log[d]) === JSON.stringify(S.log[d]) ? 'the room has today as it is in memory' : 'THE ROOM IS BEHIND', JSON.stringify(JSON.parse(localStorage.getItem('shida_b1_fsrs_v2')).log[d]) === JSON.stringify(S.log[d]) ? 'THE DEVICE HAS IT TOO?' : 'the device does not']`, noShot: true },
    { name: 'settings-while-full', js: `go('set')`, noShot: true },
    { name: 'room-again', js: `${saved} Storage.prototype.setItem = window.__realSet; revOld(); reveal(); grade(3); await saved(); __tick(2000); const b = document.getElementById('saveBanner'); return [getComputedStyle(b).display, DECK_UNSTORED]` },
    { name: 'open-again', reload: true }] },
  /* Today's entry in the time-lapse is found by its date. Another device's later day is already in the list: today goes
     in before it, is not added twice on the next open, and a change of stage is written to today and not to the last entry. */
  { name: 'history-out-of-order', fixture: 'deck', sizes: ['phone'], noShots: true, local: { ...unlinked, shida_b1_fsrs_v2: altered([], S => { S.hist.d.push('2026-11-21'); S.hist.s.push(S.hist.s[S.hist.s.length - 1]); }) }, steps: [
    { name: 'opened', js: `return [S.hist.d.slice(-4), S.hist.s.length === S.hist.d.length]` },
    { name: 'a-word-moves-on', js: `const last = S.hist.s[S.hist.s.length - 1], i = S.hist.d.indexOf(dkey(new Date())), was = S.hist.s[i]; const w = WORDS.find(x => tlDigit(x.id) === 0); markMastered(w.id); go('brain');
        return [S.hist.d.slice(-4), S.hist.s[i] !== was ? 'today was rewritten' : 'TODAY WAS NOT', S.hist.s[S.hist.s.length - 1] === last ? 'the later day was left alone' : 'THE LATER DAY WAS OVERWRITTEN']` },
    { name: 'open-again', reload: true },
    { name: 'no-second-today', js: `go('brain'); const t = dkey(new Date()); return [S.hist.d.slice(-4), S.hist.d.filter(d => d === t).length]` },
    { name: 'the-next-day-too', js: `__tick(${DAY}); go('home'); go('brain'); const t = dkey(new Date()); return [S.hist.d.slice(-4), S.hist.d.filter(d => d === t).length, JSON.stringify(S.hist.d) === JSON.stringify(S.hist.d.slice().sort()) ? 'in order' : 'OUT OF ORDER']` }] },
  /* One marker for the tone coach (TC_V): results from an older analysis start again, the present ones and any from a
     newer analysis than this app knows are left as they are. */
  { name: 'tone-marker', fixture: 'deck', sizes: ['phone'], noShots: true, local: unlinked, steps: [
    { name: 'as-saved', js: `const a = JSON.stringify([S.tone, S.vp]); tcState(); return [TC_V, JSON.stringify([S.tone, S.vp]) === a ? 'left as it was' : 'CHANGED', S.tone.v, S.vp.v]` },
    { name: 'older-starts-again', js: `S.tone = { v: 1, n: 9, by: { 1: [3, 4] }, conf: {}, pair: {}, w: {} }; S.vp = { n: 900, sum: 12000, sq: 170000 }; tcState(); return [S.tone, S.vp]` },
    { name: 'newer-is-kept', js: `S.tone = { v: 3, n: 9, by: { 1: [3, 4] }, conf: {}, pair: {}, w: {}, later: 1 }; S.vp = { v: 3, n: 900, sum: 12000, sq: 170000 }; tcState(); return [S.tone, S.vp]` },
    { name: 'the-coach-opens-on-it', js: `go('drill'); startDrill('tcoach'); return [S.tone.v, S.vp.n, TC.state]` }] },
  /* A manual export is named with its day and its device; what is in it has not changed. The automatic backup keeps its one name. */
  { name: 'export-name', fixture: 'deck', sizes: ['phone'], noShots: true, local: unlinked, steps: [
    { name: 'export', js: `const got = []; const realClick = HTMLAnchorElement.prototype.click, realUrl = URL.createObjectURL; let blob = null;
        HTMLAnchorElement.prototype.click = function () { got.push(this.download); }; URL.createObjectURL = b => { blob = b; return 'blob:harness'; };
        exportData(); const same = (await blob.text()) === JSON.stringify(S, null, 1);
        DEVICE.name = 'iPhone'; exportData(); DEVICE.name = 'Thorne’s iPad (old) / 2'; exportData(); DEVICE.name = '我的手機'; exportData(); DEVICE.name = '///'; exportData(); DEVICE.name = '';
        HTMLAnchorElement.prototype.click = realClick; URL.createObjectURL = realUrl;
        return [got, same ? 'the file is the deck, as before' : 'THE FILE DIFFERS', (bkPanel().match(/zika-progress[^<"]*/g) || []).join(' | ') || 'no file chosen']` }] },
  /* "Sounds wrong": beside the speaker on a card's answer side and in the dictionary entry, never on a question side. A
     mark is kept on the device and not in the deck; the same button takes it off. Marking moves no grade button, and the
     keys 1–4 still grade. Settings → Audio counts, copies and clears. */
  { name: 'sounds-wrong', fixture: 'deck', local: unlinked, steps: [
    { name: 'question-side', js: `revOld(); return ['buttons on the question side: ' + document.querySelectorAll('#vRev .awb').length, modeOf(cur)]`, noShot: true },
    { name: 'answer-side', js: `reveal(); const b = document.querySelector('#vRev .awb'); return [b.textContent, b.getAttribute('aria-pressed'), b.dataset.t, b.dataset.p]` },
    { name: 'marked', js: `const g = () => JSON.stringify([...document.querySelectorAll('#vRev .grades button, #vRev .stage, #vRev .spk')].map(x => { const r = x.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })); const before = g(), deck = JSON.stringify(S);
        document.querySelector('#vRev .awb').click();
        return [before === g() ? 'nothing moved' : 'SOMETHING MOVED', document.querySelector('#vRev .awb').getAttribute('aria-pressed'), localStorage.getItem('zika_sounds_wrong_v1'), JSON.stringify(S) === deck ? 'the deck is untouched' : 'THE DECK CHANGED']` },
    { name: 'key-3-still-grades', js: `const n = SES.n, c = cur; const b = document.querySelector('#vRev .awb'); b.focus(); b.dispatchEvent(new KeyboardEvent('keydown', { key: '3', bubbles: true, cancelable: true })); return [SES.n - n, cur !== c, awList().length]`, noShot: true },
    { name: 'mark-and-take-off', js: `if (!revealed) reveal(); const b = () => document.querySelector('#vRev .awb'); b().click(); const on = [b().getAttribute('aria-pressed'), awList().length]; b().click(); return [on, b().getAttribute('aria-pressed'), awList().length]`, noShot: true },
    { name: 'keys-1-2-4', js: `const out = []; for (const k of ['1', '2', '4']) { if (!revealed) reveal(); const n = SES.n; document.querySelector('#vRev .awb').click(); document.body.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); out.push(k + ':' + (SES.n - n)); __tick(20000); } return [out, awList().map(x => x.t + ' ' + x.v)]`, noShot: true },
    { name: 'a-write-card', js: `go('home'); const id = Object.keys(S.cards).find(k => k.endsWith(':prod') && byId[k.split(':')[0]]).split(':')[0]; drillRun('dict', [id], 'one'); const q = document.querySelectorAll('#vDrill .awb').length; dq.state = 'reveal'; renderDrill(); return [drillMode, 'on the question side: ' + q, 'on the answer side: ' + document.querySelectorAll('#vDrill .awb').length]` },
    { name: 'dictionary', js: `go('lib'); libLessonSheet(3); document.querySelector('#shSheet .lib-wsl .rw .dcc').click(); shClose(); const b = document.querySelector('#dcSheet .awb'); const was = b.getAttribute('aria-pressed'); b.click(); return [dcTop(), was, document.querySelector('#dcSheet .awb').getAttribute('aria-pressed'), awList().length]` },
    { name: 'a-word-in-it', js: `document.querySelector('#dcSheet .dc-w').click(); const b = document.querySelector('#dcSheet .awb'); b.click(); return [dcTop(), b.dataset.p, awList().length]`, noShot: true },
    { name: 'settings-row', js: `dcClose(); setOpen('awRow'); const r = document.getElementById('awRow'); r.scrollIntoView({ block: 'center' }); return [r.querySelector('b').textContent, [...r.querySelectorAll('button')].map(b => b.textContent + (b.disabled ? ' (off)' : ''))]` },
    { name: 'copy', js: `let got = null; navigator.clipboard.writeText = t => { got = t; return Promise.resolve(); }; document.querySelector('#awRow button').click(); await new Promise(r => __realSetTimeout(r, 30)); return [got, document.querySelector('#toastHost').textContent]`, noShot: true },
    { name: 'copy-where-the-browser-will-not', js: `navigator.clipboard.writeText = () => Promise.reject(new Error('not allowed')); awCopy(); await new Promise(r => __realSetTimeout(r, 30)); const box = document.getElementById('awBox'); return [!!box, box && box.value.split('\\n').length]` },
    { name: 'clear', js: `shClose(); document.querySelectorAll('#awRow button')[1].click(); return [awList().length, localStorage.getItem('zika_sounds_wrong_v1'), document.getElementById('awRow').querySelector('b').textContent]`, noShot: true },
    { name: 'undo-clear', js: `document.querySelector('#toastHost .tact').click(); return [awList().length, document.getElementById('awRow').querySelector('b').textContent]`, noShot: true },
    { name: 'open-again', reload: true },
    { name: 'still-there', js: `setOpen('awRow'); const n = document.getElementById('awRow').querySelector('b').textContent; revOld(); reveal(); return [n, Object.keys(S).includes('aw'), JSON.stringify(S).includes('zika_sounds_wrong')]`, noShot: true },
    { name: 'night', js: `toggleTheme(); revOld(); reveal(); document.querySelector('#vRev .awb').click()` },
    { name: 'night-settings', js: `setOpen('awRow')` }] },

  /* ---- v69, the term system ---- */
  /* A term walked on the real 進度表, from the Sunday before Lesson 1's first set opens. Every step checks what it is
     there to show and throws if it does not hold, so a broken rule fails the run and does not only change a picture:
     a set opens three days before its 聽寫; its words are new over two days; the eve pass holds the whole set; a word
     is written on the three days after it is learned and then waits three; a miss drops to the first rung and is
     asked again until it is written right; four skipped days come back as one day's work under the ceiling; a write
     due on a day that is full moves by two days at most; and when class is two lessons on, Lesson 1 is still written. */
  { name: 'term', fixture: 'deck', local: unlinked, sizes: ['phone', 'tablet', 'upright'], at: Date.parse('2026-11-29T09:30:00+08:00'), steps: [
    { name: 'sunday-nothing-open', js: `
        window.TT = { ok(c, msg) { if (!c) throw new Error('term: ' + msg); return c; },
          plan() { const p = tmNow(); return { day: p.day, total: p.total, due: p.due.length, eve: p.due.filter(x => x.eve).length, fresh: p.fresh.length, done: p.done, rolled: p.rolled, l1: p.due.filter(x => x.l === 31).length }; },
          /* everything the day has, with no amount to stop at, through the sitting's own functions: a new word is learned, then written from memory */
          sit(grade) { S.settings.goal = 'free'; go('rev'); let n = 0; while (TS.on && TS.cur && n < 500) { const k = TS.kind, id = TS.cur; tmSitReveal(); tmSitKey(grade ? grade(id, k) : k === 'new' ? 1 : 3); __tick(8000); n++; } go('home'); return n; },
          next(days) { const d = new Date(__now() + (days || 1) * 86400000); d.setHours(9, 30, 0, 0); __setNow(d.getTime()); tmDayTurn(); go('home'); return tmToday(); },
          sets() { return tmM().lessons.map(L => L.sets.map(s => s.ids.length)); }, t(id) { return (S.cards[id + ':prod'] || {}).t; } };
        go('home'); const p = TT.plan(); TT.ok(p.total === 0, 'something is due before any set has opened');
        TT.ok(/Open the next set now/.test(document.getElementById('vHome').textContent), 'Today has no "Open the next set now"');
        TT.ok(document.querySelectorAll('#vHome .btn.big').length === 1 && !/Start/.test(document.querySelector('#vHome .btn.big').textContent), 'Today says Start with nothing to write');
        return [p, TT.sets().slice(0, 4), S.settings.curLesson, SYNC.code]` },
    { name: 'opened-by-hand', js: `const s = tmNextSet(tmGet(), tmM(), S.cards, tmToday()); tmOpenNext(); const p = TT.plan(), said = document.getElementById('toastHost').textContent;
        TT.ok(s.l === 31 && s.k === 1 && p.fresh > 0, 'opening the next set by hand gave nothing to learn');
        document.querySelector('#toastHost .tact').click(); TT.ok(tmNow().total === 0 && !tmGet().lessons[31].o1, 'undo did not close the set again'); return [[s.l, s.k], p, said]` },
    { name: 'monday-set-opens', js: `TT.next(); const n1 = TT.sets()[0][0], p = tmNow(); window.TT.w0 = p.fresh[0].id;
        TT.ok(p.day === '2026-11-30' && p.fresh.length === Math.ceil(n1 / 2) && p.fresh.every(x => x.l === 31 && x.k === 1), 'three days before 聽寫 1 the first half of 生詞一 is not what is new: ' + JSON.stringify(TT.plan()));
        TT.ok(document.querySelectorAll('#vHome .btn.big').length === 1, 'Today does not have exactly one filled button');
        TT.ok(S.settings.curLesson === 31, 'the live lesson did not follow the schedule to Book 3 Lesson 1');
        return TT.plan()` },
    { name: 'a-new-word', js: `go('rev'); return [TS.on, TS.kind, byId[TS.cur].t, document.querySelector('#vRev .stage').textContent.includes(byId[TS.cur].t.split('（')[0]) ? 'THE WORD IS ON THE QUESTION SIDE' : 'the word is not shown']` },
    { name: 'its-answer', js: `tmSitReveal(); return [...document.querySelectorAll('#vRev .grades button')].map(b => b.textContent.trim())` },
    { name: 'written-cold', js: `const id = TS.cur; tmSitKey(3); const t = TT.t(id); TT.ok(t.r === 4 && t.d === '2026-12-03', 'a new word written cold is not on the three-day rung'); tmSitUndo();
        TT.ok(!S.cards[id + ':prod'] || S.cards[id + ':prod'].st === undefined, 'undo did not take the cold write back'); TT.ok(TS.cur === id && TS.revealed, 'undo did not come back to the word'); return [t, TS.kind]`, noShot: true },
    { name: 'learned', js: `tmSitKey(1); return [TS.kind, tmNow().pend.length, tmNow().left]`, noShot: true },
    { name: 'first-day-done', js: `const n = TT.sit(); const p = tmNow(), T = tmGet(); TT.ok(p.left === 0 && p.again.length === 0 && T.days[p.day].fin === 1, 'the day is not finished after its sitting');
        TT.ok(S.log['2026-11-30'].new === p.done, 'S.log did not count every new word once'); go('rev'); return [n, TT.plan(), T.days[p.day], S.log['2026-11-30']]` },
    { name: 'tuesday-second-half', js: `TT.next(); const [n1, n2] = TT.sets()[0], p = tmNow();
        TT.ok(p.due.length === Math.ceil(n1 / 2) && p.fresh.length === n1 - Math.ceil(n1 / 2) + Math.ceil(n2 / 2), 'day two is not yesterday\\'s words, the other half of 生詞一 and the first half of 生詞二: ' + JSON.stringify(TT.plan()));
        return TT.plan()` },
    { name: 'a-write-card', js: `go('rev'); const w = byId[TS.cur]; return [TS.kind, document.querySelector('#vRev .pyline') ? 'pinyin shown' : 'NO PINYIN', document.querySelectorAll('#vRev .spk').length, document.querySelector('#vRev .stage').textContent.includes(w.t.split('（')[0]) ? 'THE WORD IS ON THE QUESTION SIDE' : 'the word is not shown']` },
    { name: 'its-three-grades', js: `tmSitReveal(); return [...document.querySelectorAll('#vRev .grades button')].map(b => b.textContent.trim())` },
    { name: 'tuesday-done', js: `return [TT.sit(), TT.plan()]`, noShot: true },
    { name: 'wednesday-the-eve', js: `TT.next(); const [n1, n2] = TT.sets()[0], p = tmNow(), eve = p.due.filter(x => x.eve && x.k === 1).length;
        TT.ok(p.day === '2026-12-02' && eve === n1, 'the eve of 聽寫 1 does not hold every word of 生詞一: ' + eve + ' of ' + n1);
        TT.ok(p.fresh.length === n2 - Math.ceil(n2 / 2), 'the second half of 生詞二 is not new on its second day');
        return TT.plan()` },
    { name: 'a-miss', js: `go('rev'); const id = TS.cur; window.TT.missed = id; TT.ok(id !== TT.w0, 'the word to miss is the word being followed'); const r0 = tmWordSt(id).r; tmSitReveal(); tmSitKey(1);
        const t = TT.t(id); TT.ok(t.r === 1 && t.d === '2026-12-03' && t.a === '2026-12-02' && S.cards[id + ':prod'].lapses === 1, 'a miss did not drop the word to the first rung, due tomorrow, owed again today');
        let asked = 0; const n = TT.sit((w, k) => k === 'again' ? (TT.ok(w === id, 'another word is being repeated'), asked++ ? 3 : 1) : k === 'new' ? 1 : 3);
        const u = TT.t(id); TT.ok(asked === 2, 'the missed word was asked again ' + asked + ' times, not until it was written right (twice here)');
        TT.ok(u.r === 1 && u.d === '2026-12-03' && !u.a && S.cards[id + ':prod'].lapses === 1, 'the repeat moved the rung or counted a second miss');
        return [byId[id].t, r0, t, asked, tmGet().days['2026-12-02']]`, noShot: true },
    { name: 'thursday-three-days-running', js: `TT.next(); const n2 = TT.sets()[0][1], p = tmNow(); TT.ok(p.due.filter(x => x.eve && x.k === 2).length === n2, 'the eve of 聽寫 2 does not hold every word of 生詞二');
        TT.sit(); const t = TT.t(TT.w0); TT.ok(t.n === 4 && t.r === 4 && t.d === '2026-12-06', 'a word learned on Monday was not written Tuesday, Wednesday and Thursday and then sent three days out: ' + JSON.stringify(t));
        return [byId[TT.w0].t, t, TT.plan()]` },
    { name: 'friday', js: `TT.next(); return [TT.sit(), TT.plan()]`, noShot: true },
    { name: 'four-days-away', js: `TT.next(5); const p = tmNow(), ids = p.due.concat(p.fresh, p.pend).map(x => x.id), top = [...document.querySelectorAll('#vHome > *:not(details)')].map(e => { const c = e.cloneNode(true); c.querySelectorAll('.tlegend').forEach(x => x.remove()); return c.textContent; }).join(' ');
        TT.ok(p.day === '2026-12-09' && p.total <= 100, 'after four skipped days the set is ' + p.total + ', over the ceiling');
        TT.ok(new Set(ids).size === ids.length, 'a word is in the set twice'); TT.ok(p.due.length > 0, 'nothing came back');
        TT.ok(!/to write|tomorrow:|missed|part done|come back|streak|ceiling/i.test(top), 'after four days away Today shows a debt: ' + top); TT.ok(/ \\d+ of 14 days/.test(top), 'Today does not say how often he studied');
        return [TT.plan(), document.querySelector('#vHome .mline').textContent, [...document.querySelectorAll('#vHome .mbars button')].map(b => b.firstElementChild ? b.firstElementChild.className || 'min' : '-').join(' ')]` },
    { name: 'everything-waiting', js: `homeWaitSheet(); const t = document.getElementById('homeSheet').textContent; TT.ok(/Everything waiting/.test(t) && /B3 L1/.test(t) && /to write/.test(t), 'the sheet does not list the lessons: ' + t); TT.ok(document.querySelectorAll('#homeSheet .fc .bar').length === 6, 'not six days ahead'); return t.replace(/\\s+/g, ' ').slice(0, 200)` },
    { name: 'everything-waiting-closed', noShot: true, js: `shClose()` },
    { name: 'back-at-it', js: `const n = TT.sit(); return [n, TT.plan()]` },
    { name: 'ten-more-days', js: `const out = []; let l1 = 0; for (let i = 0; i < 10; i++) { TT.next(); const p = TT.plan(); TT.ok(p.total <= 100, 'a day over the ceiling: ' + JSON.stringify(p)); if (tmLive(tmGet(), p.day) >= 33) l1 += p.l1; TT.sit(); out.push([p.day.slice(5), p.total, p.fresh, p.rolled, p.l1].join(' ')); }
        window.TT.l1 = l1; return out`, noShot: true },
    { name: 'class-two-lessons-on', js: `const live = tmLive(tmGet(), tmToday()); TT.ok(live === 34 && S.settings.curLesson === 34, 'the schedule is not on Book 3 Lesson 4 by 19 December: ' + live);
        TT.ok(TT.l1 > 0, 'Lesson 1 was not written once after class reached Lesson 3');
        const ahead = tmM().lessons[0].sets.flatMap(s => s.ids).filter(id => tmWordSt(id) && tmWordSt(id).d > tmToday()).length; TT.ok(ahead > 0, 'no word of Lesson 1 has a write ahead of it');
        return [tmToday(), live, TT.l1, ahead]` },
    { name: 'a-full-day-is-flattened', js: `const T = tmGet(), M = tmM(), today = tmToday(), nominal = tmAdd(today, 7), load = tmLoad(T, M, S.cards, today);
        const id = Object.keys(M.of).find(w => { const t = tmWordSt(w); return t && t.r === 4 && t.l !== today && M.of[w].l <= 33; }); TT.ok(id, 'no word on the three-day rung to try');
        const full = Math.floor(load(nominal)), others = Object.keys(M.of).filter(w => w !== id && tmWordSt(w) && tmWordSt(w).l !== today).slice(0, 101 - full), was = others.map(w => tmWordSt(w).d); TT.ok(full >= 1, 'nothing is due a week from today');
        others.forEach(w => { tmWordSt(w).d = nominal; }); QV++; TT.ok(load.length >= 0 && tmLoad(T, M, S.cards, today)(nominal) >= 100, 'the day was not filled');
        tmDoGrade(id, 3); const d = TT.t(id).d; others.forEach((w, i) => { tmWordSt(w).d = was[i]; }); QV++; save();
        TT.ok(d !== nominal && Math.abs(tmNum(d) - tmNum(nominal)) <= 2 && d > today, 'a seven-day write due on a full day went to ' + d + ' (the full day is ' + nominal + ')');
        return [byId[id].t, nominal, full, d, [-2, -1, 0, 1, 2].map(k => Math.round(load(tmAdd(nominal, k))))]`, noShot: true },
    { name: 'today', js: `go('home'); window.scrollTo(0, 0); return [...document.querySelectorAll('#vHome > .card, #vHome > .home-top > .card, #vHome > .home-top .home-side > .card, #vHome > .yline, #vHome > details')].map(e => e.className)` },
    { name: 'today-fold-open', js: `const f = document.querySelector('#vHome details.fold'); f.open = true; f.scrollIntoView(); return [...f.querySelectorAll('.card .lab')].map(e => e.textContent)` },
    { name: 'older-books', js: `revOld(); const old = [TS.on, cur && bookOf(wordOf(cur) ? wordOf(cur).l : 1)]; if (cur) { reveal(); grade(3); } TT.ok(!cur || !wordOf(cur) || !tmHas(wordOf(cur).id), 'a term word is in the older books\\' review'); return [old, dueCount()]`, noShot: true },
    { name: 'library-lesson', js: `shOpenLesson(31); return [...document.querySelectorAll('#shSheet .lib-wsl .rw')].slice(0, 3).map(r => r.textContent.replace(/\\s+/g, ' ').trim().slice(0, 90))` },
    { name: 'settings-term', js: `setOpen('termCard'); return [document.querySelectorAll('#termCard .tsl .rw').length, document.querySelectorAll('#termCard input[type=date]').length]` },
    { name: 'a-date-moves', js: `tmSetDate(34, 'd1', '2026-12-23'); const a = tmGet().lessons[34].d1; tmSetSplit(34, 30); const cut = tmM().lessons[3].sets.map(s => s.ids.length); tmSetSplit(34, ''); tmSetDate(34, 'd1', '2026-12-21');
        return [a, cut, tmM().lessons[3].sets.map(s => s.ids.length), tmGet().lessons[34].d1]`, noShot: true },
    { name: 'open-again', reload: true },
    { name: 'still-the-same-day', js: `go('home'); const p = tmNow(); return [tmToday(), p.total, p.done, p.left]`, noShot: true }] },

  /* v79: Book 3 Lesson 5 on the real 進度表, with its real words, from the day its first set opens to its lesson test
     (26 December to 4 January). Every day before is done in full; then, with a throw where a rule does not hold: 生詞一
     opens three days before its 聽寫 and half of it is new; the next day brings the other half and the first half of
     生詞二; each eve holds its whole set once; the 聽寫 line on Today opens the rehearsal of that set; from three days
     before the lesson test its line opens the mock test; the eve of the test asks for every word of the lesson not
     written right in the last two days; and no word of Lesson 6 is asked for before its own set opens on 2 January. */
  { name: 'term-lesson-5', fixture: 'deck', local: unlinked, sizes: ['phone', 'tablet', 'upright'], at: Date.parse('2026-11-29T09:30:00+08:00'), steps: [
    { name: 'to-christmas', js: `
        window.L5 = { l: BOOKS.find(b => b.n === 3).first + 4, ok(c, m) { if (!c) throw new Error('lesson 5: ' + m); return c; },
          day() { const T = tmGet(), M = tmM(), day = tmToday(), now = Date.now(), p = tmPlan(T, M, S.cards, S.hard, day);
            p.due.forEach(x => tmGrade(T, M, S.cards, x.id, 3, day, now));
            p.fresh.forEach(x => { tmLearn(S.cards, x.id, day, now); tmGrade(T, M, S.cards, x.id, 3, day, now); });
            p.pend.forEach(x => tmGrade(T, M, S.cards, x.id, 3, day, now));
            QV++; tmRecord(); save(); return p; },
          next() { const d = new Date(__now() + 86400000); d.setHours(9, 30, 0, 0); __setNow(d.getTime()); tmDayTurn(); go('home'); return tmNow(); },
          of(p, l, k) { const f = x => x.l === l && (!k || x.k === k); return { fresh: p.fresh.filter(f).length, due: p.due.filter(f).length, eve: p.due.filter(x => f(x) && x.eve).length }; },
          sets(l) { return tmM().lessons.find(x => x.l === l).sets.map(s => s.ids); },
          row(re) { return [...document.querySelectorAll('#vHome .ev')].find(e => re.test(e.textContent)); },
          later() { return Object.keys(S.cards).filter(k => { const w = byId[k.split(':')[0]]; return w && w.l >= L5.l; }).length; } };
        go('home'); const rows = []; L5.day(); while (tmToday() < '2026-12-25') { const p = L5.next(); L5.ok(p.total <= 100, 'a day over the ceiling: ' + p.day); L5.ok(!p.fresh.concat(p.due).some(x => x.l >= L5.l), 'a word of Lesson 5 is asked for on ' + p.day); L5.day(); rows.push(p.total); }
        L5.ok(L5.later() === 0, 'a card of Lessons 5 to 8 exists before the first set has opened');
        const T = tmGet().lessons[L5.l]; L5.ok(T.d1 === '2026-12-29' && T.d2 === '2026-12-30' && T.test === '2027-01-04', 'the 進度表 does not have Lesson 5 where his class has it: ' + JSON.stringify(T));
        return [tmToday(), rows.join(' '), L5.sets(L5.l).map(s => s.length), [1, 2, 3].map(i => L5.sets(L5.l + i).map(s => s.length))]`, noShot: true },
    { name: 'saturday-the-set-opens', js: `const p = L5.next(), [s1] = L5.sets(L5.l), a = L5.of(p, L5.l, 1);
        L5.ok(p.day === '2026-12-26' && a.fresh === Math.ceil(s1.length / 2) && L5.of(p, L5.l, 2).fresh === 0, 'three days before 聽寫 1, half of Lesson 5\\'s 生詞一 is not what is new: ' + JSON.stringify(a));
        L5.ok(!p.fresh.concat(p.due).some(x => x.l > L5.l), 'a word of Lesson 6 or later is asked for');
        const row = document.querySelector('#vHome .hero'); L5.ok(/聽寫 1 · Lesson 5/.test(row.textContent) && row.textContent.includes(' of ' + s1.length + ' ready'), 'Today does not lead with Lesson 5\\'s 聽寫 1 and its ' + s1.length + ' words: ' + row.textContent);
        L5.ok(!/not in the app yet/.test(document.getElementById('vHome').textContent), 'Today still says a lesson is not in the app');
        return [p.day, p.total, a, row.textContent.replace(/\\s+/g, ' ').trim(), S.settings.curLesson === L5.l ? 'class is on Lesson 5' : 'class is on another lesson']` },
    { name: 'a-new-word-of-lesson-5', js: `go('rev'); let n = 0; while (TS.on && TS.cur && TS.kind !== 'new' && n < 200) { tmSitReveal(); tmSitKey(3); __tick(8000); n++; }
        const w = byId[TS.cur]; L5.ok(TS.kind === 'new' && w.l === L5.l, 'the sitting does not come to a new word of Lesson 5');
        return [n, w.t, w.p, document.querySelector('#vRev .stage').textContent.includes(w.t.split('（')[0]) ? 'shown to be learned' : 'not shown']` },
    { name: 'its-answer', js: `tmSitReveal(); return [...document.querySelectorAll('#vRev .grades button')].map(b => b.textContent.trim())` },
    { name: 'saturday-done', js: `tmSitKey(1); let n = 0; while (TS.on && TS.cur && n < 500) { const k = TS.kind; tmSitReveal(); tmSitKey(k === 'new' ? 1 : 3); __tick(8000); n++; } go('home');
        const p = tmNow(); L5.ok(p.left === 0 && p.again.length === 0, 'the day is not finished after its sitting'); return [n, p.total, p.done]`, noShot: true },
    { name: 'sunday-the-other-half', js: `const p = L5.next(), [s1, s2] = L5.sets(L5.l), a = L5.of(p, L5.l, 1), b = L5.of(p, L5.l, 2);
        L5.ok(a.due === Math.ceil(s1.length / 2) && a.fresh === s1.length - Math.ceil(s1.length / 2) && b.fresh === Math.ceil(s2.length / 2), 'the second day is not yesterday\\'s words, the other half of 生詞一 and the first half of 生詞二: ' + JSON.stringify([a, b]));
        L5.day(); return [p.day, p.total, a, b]`, noShot: true },
    { name: 'monday-the-eve-of-the-first', js: `const p = L5.next(), [s1, s2] = L5.sets(L5.l), a = L5.of(p, L5.l, 1), b = L5.of(p, L5.l, 2);
        L5.ok(p.day === '2026-12-28' && a.eve === s1.length, 'the eve of 聽寫 1 does not hold every word of 生詞一 once: ' + JSON.stringify(a));
        L5.ok(b.fresh === s2.length - Math.ceil(s2.length / 2), 'the other half of 生詞二 is not new on its second day: ' + JSON.stringify(b));
        return [p.day, p.total, a, b]` },
    { name: 'its-rehearsal', js: `document.querySelector('#vHome .next-h .link').click(); const [s1] = L5.sets(L5.l);
        L5.ok(view === 'drill' && !RH.mock && RH.ids.length === s1.length && RH.ids.every(id => s1.includes(id)), 'the 聽寫 line did not open the rehearsal of 生詞一: ' + RH.ids.length);
        L5.ok(!document.querySelector('#vDrill .stage, #vDrill').textContent.includes(byId[RH.ids[0]].t.split('（')[0]), 'the rehearsal shows the word before it is written');
        return [RH.title, RH.ids.length]` },
    { name: 'rehearsal-marked', js: `for (let i = 0; i < 60 && RH.phase === 'play'; i++) rhStep(1); L5.ok(RH.phase === 'mark', 'the end of the words did not lead to marking'); rhRest(); rhSave(); const said = document.getElementById('vDrill').textContent.replace(/\\s+/g, ' ').trim().slice(0, 120); rhExit(); L5.day(); return said`, noShot: true },
    { name: 'tuesday-the-eve-of-the-second', js: `const p = L5.next(), [, s2] = L5.sets(L5.l), b = L5.of(p, L5.l, 2);
        L5.ok(p.day === '2026-12-29' && b.eve === s2.length, 'the eve of 聽寫 2 does not hold every word of 生詞二 once: ' + JSON.stringify(b));
        L5.day(); return [p.day, p.total, b]`, noShot: true },
    { name: 'friday-the-mock-test-is-offered', js: `let p; while (tmToday() < '2027-01-01') { p = L5.next(); L5.ok(!p.fresh.concat(p.due).some(x => x.l > L5.l), 'a word of Lesson 6 is asked for on ' + p.day); if (tmToday() < '2027-01-01') L5.day(); }
        const row = document.querySelector('#vHome .hero'); L5.ok(/Lesson 5 test · /.test(row.textContent) && /Mock test/.test(row.textContent), 'three days before Lesson 5\\'s test, Today does not offer the mock test');
        row.scrollIntoView(); return [p.day, p.total, row.textContent.replace(/\\s+/g, ' ').trim()]` },
    { name: 'the-mock-test', js: `document.querySelector('#vHome .next-h .link').click(); L5.ok(view === 'drill' && RH.mock && RH.mock.l === L5.l && RH.ids.length > 0 && RH.ids.length <= 25 && RH.ids.every(id => byId[id].l === L5.l), 'the mock test of Lesson 5 did not start: ' + RH.ids.length);
        const el = document.getElementById('vDrill'); L5.ok(el.querySelector('.meaning') && el.querySelector('.pyline') && !el.querySelector('.spk'), 'a mock test word is not shown by pinyin and English alone');
        return [RH.title, RH.ids.length]` },
    { name: 'saturday-lesson-6-opens', js: `rhExit(); L5.day(); const p = L5.next(), [t1] = L5.sets(L5.l + 1), a = L5.of(p, L5.l + 1, 1);
        L5.ok(p.day === '2027-01-02' && a.fresh === Math.ceil(t1.length / 2) && !p.fresh.concat(p.due).some(x => x.l > L5.l + 1), 'Lesson 6\\'s 生詞一 did not open three days before its 聽寫, half of it new: ' + JSON.stringify(a));
        L5.day(); return [p.day, p.total, a]`, noShot: true },
    { name: 'sunday-the-eve-of-the-test', js: `const p = L5.next(), all = L5.sets(L5.l).flat(), due = p.due.filter(x => x.l === L5.l).map(x => x.id);
        const recent = all.filter(id => { const t = tmWordSt(id); return t && t.g === 3 && tmNum(t.l) >= tmNum(p.day) - 2; });
        L5.ok(p.day === '2027-01-03' && all.every(id => tmWordSt(id)), 'a word of Lesson 5 has not been started by the eve of its test');
        L5.ok(all.every(id => due.includes(id) || recent.includes(id)) && due.length > 0, 'the eve of the lesson test does not ask for every word of Lesson 5 not written right in the last two days: ' + due.length + ' asked, ' + recent.length + ' written lately, ' + all.length + ' words');
        return [p.day, p.total, due.length, recent.length, all.length]` },
    { name: 'monday-the-test', js: `L5.day(); const p = L5.next(); L5.day(); go('home'); return [p.day, p.total, tmReady(S.cards, L5.sets(L5.l).flat(), tmToday()), L5.sets(L5.l).flat().length]`, noShot: true },
    { name: 'library-lesson-5', js: `shOpenLesson(L5.l); return [...document.querySelectorAll('#shSheet .lib-wsl .rw')].slice(0, 3).map(r => r.textContent.replace(/\\s+/g, ' ').trim().slice(0, 90))` },
    { name: 'library-lesson-8', js: `shClose(); shOpenLesson(L5.l + 3); const rw = [...document.querySelectorAll('#shSheet .lib-wsl .rw')].find(r => r.textContent.includes('EMBA'));
        const g = rw && rw.previousElementSibling, id = LESSON_WORDS[L5.l + 3].find(w => w.t.startsWith('EMBA')).id;
        L5.ok(rw && g && /Not asked in writing\\s*1$/.test(g.textContent.trim()) && libWordNext(id) === 'not asked in writing', 'EMBA is not in the Library as the one word that is not asked in writing');
        L5.ok(document.querySelector('#shSheet .lib-wsl').scrollWidth <= document.querySelector('#shSheet .lib-wsl').clientWidth, 'the list of the lesson scrolls sideways');
        L5.ok(!tmM().lessons.find(x => x.l === L5.l + 3).sets.flat().some(s => s.ids.some(id => !/[\\u3400-\\u9fff]/.test(byId[id].t))), 'a word with no character to write is in a 聽寫 set');
        rw.scrollIntoView({ block: 'center' }); return rw.textContent.replace(/\\s+/g, ' ').trim()` },
    { name: 'grammar-lesson-5', js: `shClose(); go('gram'); const n = GRAMMAR[L5.l].length, m = GRAMMAR[L5.l + 3].length; L5.ok(n > 0 && m > 0, 'no grammar for Lesson 5 or 8'); return [n, m, [1, 2].map(i => GRAMMAR[L5.l + i].length)]` },
    { name: 'open-again', reload: true },
    { name: 'still-the-same-day', js: `go('home'); const p = tmNow(); return [tmToday(), p.total, p.done, p.left]`, noShot: true }] },

  /* v79: the answer side of every word of Book 3 Lessons 5 to 8, as a write (three grades) and as a new word (two), on
     the iPad on its side (1180 × 796) with the backup banner showing: the word on one line, the whole answer and its grades on
     screen before any scrolling, nothing wider than the window. Then the longest words, and X分之Y, to look at.
     Since v80 it is every word of Book 3, with the sentences loaded (so the 搭配 line of a word page is on the answer),
     and it measures where the grades would end if they were not held at the bottom of the screen: before, the held
     grades made every answer look as if it fitted. */
  /* v79: a word he learned in My words (from class, from the Core 1000) before the course came to teach it. Its word,
     its id and its cards stay as they are, and the lists still show it where he learned it: not under "My own", in
     From class and the Core 1000 with the better of his two records, never offered a second time, both records in its sheet. */
  { name: 'learned-before-the-course', fixture: 'deck', local: unlinked, sizes: ['phone', 'tablet'], at: Date.parse('2026-12-26T09:30:00+08:00'), steps: [
    { name: 'as-v78-left-them', js: `
        window.LB = { ok(c, m) { if (!c) throw new Error('learned before the course: ' + m); return c; }, wait: ms => new Promise(r => __realSetTimeout(r, ms || 80)) };
        LB.ok(await cwLoad(), 'the class list did not load');
        const d = myDeck(), cw = cwOf('期中考'), a = lvRow('它'), b = lvRow('其實');
        LB.ok(cw && cw.cid && byId[cw.cid] && bookOf(byId[cw.cid].l) === 3, '期中考 is not a class word the course now teaches');
        LB.ok(a && a.cid && b && b.cid && a.lv <= 3 && b.lv <= 3, '它 and 其實 are not Core 1000 words the course now teaches');
        LB.before = { own: myOwnIds().length, cls: cwMeter(cwIdx().list), core: lvCoreMeter(), st: [lvState(cw.cid), lvState(a.cid), lvState(b.cid)] };
        LB.ok(LB.before.st.every(s => s < 3), 'the fixture already reads one of the three words: ' + LB.before.st);
        /* the three words exactly as v78 took them in: a class word under the id the list gave it then, two Core words under ids of his own */
        cwTopic(); lvCoreTopic();
        const x = myAdd(cw.t, cw.p, cw.m, [CW_TOPIC], 'uc31-ik109s'); Object.assign(d.w[x.id], { cls: cw.l, cd: '2026-12-10', cm: cw.m, tap: 1 });
        LB.ids = [x.id];
        for (const r of [a, b]) { const m = byId[r.cid].m, y = myAdd(r.f[0], r.p, m, [LV_CORE_TOPIC]); Object.assign(d.w[y.id], { core: r.i, cd: '2026-12-10', cm: m }); LB.ids.push(y.id); }
        LB.ids.forEach(id => { myRate(id + ':rec', 4); d.c[id + ':rec'].k.p = 7; }); save();   /* read right again after a week */
        LB.ok(LB.ids.every(id => lvState(id) === 3), 'the three words are not read in My words');
        LB.cards = JSON.stringify(d.c); LB.words = JSON.stringify(d.w); LB.rows = { cw, a, b };
        return LB.ids.join(' ');` },
    { name: 'the-lists-still-hold-them', js: `
        const d = myDeck(), { cw, a, b } = LB.rows, B = LB.before;
        LB.ok(myOwnIds().length === B.own && !LB.ids.some(myOwn), 'a word learned from class or the Core 1000 is listed under My own');
        const cls = cwMeter(cwIdx().list), core = lvCoreMeter();
        LB.ok(cls.r === B.cls.r + 1 && cls.n === B.cls.n, 'From class does not count 期中考 as read: ' + B.cls.r + ' → ' + cls.r);
        LB.ok(core.r === B.core.r + 2 && core.n === B.core.n, 'the Core 1000 does not count 它 and 其實 as read: ' + B.core.r + ' → ' + core.r);
        LB.ok(!lvCoreWaiting().some(r => r === a || r === b) && !cwWaiting().some(r => r.t === cw.t), 'a word he holds is offered again');
        go('my'); lvCoreShow(); lvCoreOpen('in'); await LB.wait();
        let txt = document.getElementById('lvCoreList').innerText;
        LB.ok(/In My words · 2/.test(txt) && txt.includes('它') && txt.includes('其實'), 'the Core 1000 does not list 它 and 其實 under In My words: ' + txt.slice(0, 120));
        lvCoreOpen('course'); await LB.wait(); txt = document.getElementById('lvCoreList').innerText;
        LB.ok(!/\\n它\\n|\\n其實\\n/.test(txt.split('Taught in the course')[1] || ''), '它 or 其實 is listed under Taught in the course as well');
        /* a row of either list opens a sheet with both records, and so does his word's own key */
        for (const k of ['#' + a.i, '#' + b.i, cw.id, LB.ids[0], LB.ids[1]]) { const o = myItem(k), h = myWordHtml(k);
          LB.ok(o && o.my && o.cid && d.w[o.my] && byId[o.cid], 'the sheet of ' + k + ' does not know both records: ' + JSON.stringify(o && [o.my, o.cid]));
          LB.ok(h.includes('course · ') && h.includes('in My words') && h.includes('can read'), 'the sheet of ' + k + ' does not show both records'); }
        myWordSheet('#' + a.i); await LB.wait();
        const card = document.querySelector('#shSheet .modal-card'); LB.ok(card && card.scrollWidth <= card.clientWidth + 1, 'the sheet scrolls sideways');
        const seen = card.querySelector('.mw-st').innerText.replace(/\\s+/g, ' ').trim(); shClose();
        cwShow(); await LB.wait();
        LB.ok(cwState(cw) === 3 && cwMine(cw) === LB.ids[0], 'From class does not find his word for 期中考');
        go('my'); await LB.wait();
        LB.ok(JSON.stringify(d.c) === LB.cards && JSON.stringify(d.w) === LB.words, 'looking at the lists changed a word or a card of My words');
        LB.ok(document.documentElement.scrollWidth <= innerWidth, 'My words is wider than the window');
        return seen;` },
    { name: 'still-studied-and-kept-after-a-reload', js: `
        const q = myQueue(); LB.ok(!LB.ids.some(id => q.fresh.includes(id + ':rec')), 'a word already read is new again');
        LB.ok(LB.ids.every(id => myDeck().c[id + ':rec'].st === 'rev'), 'a card lost its place');
        return LB.ids.map(id => myDeck().w[id].t + ' ' + lvState(id)).join(' · ');` },
    { name: 'open-again', reload: true },
    { name: 'kept-after-a-reload', js: `await cwLoad(); const d = myDeck(), w = d.w['uc31-ik109s'], core = Object.keys(d.w).filter(id => d.w[id].core !== undefined);
        if (!(w && w.t === '期中考' && w.cls && d.c['uc31-ik109s:rec'].st === 'rev')) throw new Error('learned before the course: the class word did not come back as it was');
        if (!(core.length === 2 && core.every(id => lvCoreIs(d.w[id]) && !myOwn(id) && d.c[id + ':rec'].st === 'rev'))) throw new Error('learned before the course: the two Core words did not come back as they were');
        if (myOwn('uc31-ik109s')) throw new Error('learned before the course: after a reload 期中考 is under My own');
        go('my'); return document.querySelector('.my-srcs').innerText.replace(/\\s+/g, ' ').trim();` }] },
  /* v80, v81: the practice material of Book 3 Lessons 5 and 6, each on the day its first set opens (lessonPractice, above).
     Each screen is opened on the lesson and worked once; nothing is wider than its window. */
  lessonPractice(5, '2026-12-26T09:30:00+08:00', 8, 'buru diaozou gebuting jiran juran manzhe xiangchu zaibu', '流行', '撞衫'),
  lessonPractice(6, '2027-01-02T09:30:00+08:00', 8, 'bushuo jianshao ningke shenmejiushi suizhe xiangde yifangmian yinweicai zaijiashang', '辛苦', '番茄'),
  lessonPractice(7, '2027-01-09T09:30:00+08:00', 7, 'buzaibiezai geyiqi jiusuan jiusuanguan laiqubuting luan yilaixian yinweinoun', '孤單', '寵物'),
  lessonPractice(8, '2027-01-15T09:30:00+08:00', 8, 'bushijiushi congqi que suanle tongguo zaojiu', '學徒', '夢想'),
  lessonPractice(9, '2027-01-19T09:30:00+08:00', 7, 'daishou jieguo jiyou kao yinei zhanduole', '訂購', '貨比三家不吃虧'),
  lessonPractice(10, '2027-01-25T09:30:00+08:00', 6, 'dongbudong naduilai shoubei yaokan yixiang', '危險', '整型'),
  lessonPractice(11, '2027-02-12T09:30:00+08:00', 6, 'budebu shenzhi yiji youguan zhemeshuo', '貿易', '各種各樣'),
  lessonPractice(12, '2027-02-19T09:30:00+08:00', 6, 'daodi fangmian manbudao weiweile youbei zhibuguo', '投票', '中間選民'),
  /* v107: after an answer, "Next" is in sight at his iPad's size without scrolling, for every sentence of every pair: it is held at the
     bottom edge, and what it would hide of the explanation is less than a line (WebKit's lines are a little taller than Chrome's). */
  { name: 'pair-fit', fixture: 'deck', local: unlinked, sizes: ['side'], at: Date.parse('2027-02-19T09:30:00+08:00'), steps: [
    { name: 'next-is-in-sight', js: `const out = [], bad = [], under = []; go('drill');
        for (const p of PAIRS) { wpGo(p.k); WP.qs = p.q.map(q => ({ p, q, opts: q.pick ? q.opts : (q.opts || p.opts) })); let worst = -999, ask = 0;
          for (let i = 0; i < WP.qs.length; i++) for (const pick of [0, 1]) { WP.i = i; WP.state = 'ask'; WP.chosen = null; wpRender(); scrollTo(0, 0); wpPick(pick);
            { const f = document.querySelector('.fr-foot'), held = [...f.querySelectorAll('button')].find(x => /Next/.test(x.textContent)).getBoundingClientRect(); if (held.bottom > innerHeight || held.top < 0) bad.push(p.k + ' ' + Math.round(held.bottom));
              const ends = [...document.querySelectorAll('.fr-box > :not(.ak)')].pop().getBoundingClientRect().bottom; worst = Math.max(worst, Math.round(ends - f.getBoundingClientRect().top)); ask = Math.max(ask, Math.round(f.previousElementSibling.getBoundingClientRect().bottom - f.getBoundingClientRect().top)); } }
          out.push(p.k + ' ' + worst + ' ' + ask); if (worst > 0 || ask > 48) under.push(p.k + ' ' + worst + ' ' + ask); }
        if (under.length) throw new Error('pair fit: the explanation, or more than what can be asked about it, is under Next: ' + under.join(' · '));
        if (bad.length) throw new Error('pair fit: Next is under the edge at ' + innerWidth + ' × ' + innerHeight + ': ' + bad.join(' · '));
        return out;` }] },
  /* v108: an everyday word of a story (EVERYDAY, js/text.js) is one piece in every story, and its tap opens the entry of the word */
  { name: 'story-everyday', fixture: 'deck', local: unlinked, at: Date.parse('2027-02-19T09:30:00+08:00'), steps: [
    { name: 'every-one-has-an-entry', js: `const seen = new Map(), bad = []; startDrill('story'); if (typeof rdLoad === 'function') await rdLoad(); 
        for (const l of rdLessons()) READINGS[l].forEach((p, i) => { for (const s of rdSegment(p.zh, l, p.own)) if (!s.p && !s.w && !s.o && s.t.length > 1) seen.set(s.t, [l, i]); });
        for (const [t, [l, i]] of seen) { RD.ln = l; rdOpen(i); const k = RD.segs.findIndex(s => s.t === t); rdTap(k); const g = document.querySelector('.rd-gloss'); g.querySelector('.link').click(); await new Promise(r => __realSetTimeout(r, 60));
          if (dcTop() !== t || !dcIsOpen()) bad.push(t + ' opens ' + dcTop()); dcClose(); }
        if (bad.length) throw new Error('everyday words: ' + bad.join(' · ')); if (seen.size < 5) throw new Error('everyday words: only ' + [...seen.keys()]); return [...seen.keys()].join(' ')` },
    /* tools/content/story-words.txt: every place it names is a piece of its own, a tap says what it means there, and only the lesson's own words go to the hard list */
    { name: 'said-as-it-is-meant', js: `const bad = [], out = []; let n = 0, links = 0; go('drill'); startDrill('story'); if (typeof rdLoad === 'function') await rdLoad(); 
        /* the card's three targets (the word, its speaker, its entry) lie apart, whole and in the card: at first the entry's lay over the speaker's lower third */
        const apart = t => { const g = document.querySelector('.rd-gloss'), G = g.getBoundingClientRect(), hit = [...g.querySelectorAll('.spk,.rd-entry,b')].map(e => [e, e.getBoundingClientRect()]);
          for (const [e, r] of hit) { if (r.left < G.left || r.right > G.right || r.top < G.top || r.bottom > G.bottom + 1) bad.push(t + ': ' + e.className + ' leaves the card');
            for (const [f, q] of hit) if (e !== f && r.left < q.right - 0.5 && q.left < r.right - 0.5 && r.top < q.bottom - 0.5 && q.top < r.bottom - 0.5) bad.push(t + ': ' + e.className + ' lies on ' + f.className);
            if (e.matches('.rd-entry')) { links++; if (r.height < 40 || r.height > 60) bad.push(t + ': its entry is ' + Math.round(r.height) + ' px high'); } } };
        for (const l of rdLessons()) READINGS[l].forEach((p, i) => { RD.ln = l; rdOpen(i); RD.segs.forEach((s, k) => { if (!s.p && !s.w && !s.o && s.t.length > 1) { rdTap(k); apart(s.t); } }); });
        for (const l of rdLessons()) READINGS[l].forEach((p, i) => { const own = p.own || []; if (!own.length) return; RD.ln = l; rdOpen(i); const at = RD.segs.map((s, k) => k).filter(k => RD.segs[k].o);
          if (at.length !== own.length) bad.push(p.t + ': ' + at.length + ' of ' + own.length + ' stand'); out.push(p.t + ' ' + at.length);
          for (const k of at) { n++; const s = RD.segs[k]; rdTap(k); const g = document.querySelector('.rd-gloss').innerText; if (!g.includes(s.o.m) || !g.includes(s.t)) bad.push(s.t + ' says ' + g); apart(s.t); if (s.o.q && document.querySelector('.rd-gloss .spk')) bad.push(s.t + ' has a speaker'); if (!s.o.e && document.querySelector('.rd-gloss .rd-entry')) bad.push(s.t + ' has a link'); if (s.o.e) { document.querySelector('.rd-gloss b.dcc').click(); if (dcTop() !== s.t) bad.push(s.t + ' opens ' + dcTop()); dcClose(); } /* a piece said as it is meant is a word of this lesson, or (a line that names it) the course word of an earlier one */ if (rdTapped().includes(s.w) !== !!s.w || (s.w && s.w.l > l)) bad.push(s.t + ' and the words he tapped'); }
          if (document.documentElement.scrollWidth > innerWidth) bad.push(p.t + ' is wider than the window'); });
        if (bad.length) throw new Error('story words: ' + bad.slice(0, 8).join(' · ')); if (n < 60 || links < 20) throw new Error('story words: only ' + n + ', ' + links + ' links'); return [out, links]` }] },
  /* v107: 填一填 on Easy always has four choices, the word among them and none twice, for every sentence there is (貨比三家不吃虧
     had one: no word of its lesson was near its length) */
  { name: 'fill-choices', fixture: 'deck', local: unlinked, sizes: ['phone'], at: Date.parse('2027-02-19T09:30:00+08:00'), steps: [
    { name: 'four-each', js: `await snLoad(); const bad = [], far = []; let n = 0;
        for (const s of snIdx().list) { if (!snTarget(s) || !s.zh.includes(snTarget(s))) continue; const q = snQ('fill', s); n++;
          if (q.opts.length !== 4 || new Set(q.opts).size !== 4 || !q.opts.includes(q.t) || q.opts.some(o => o !== q.t && s.zh.includes(o))) bad.push(q.t + ': ' + q.opts.join('/'));
          if (q.opts.some(o => Math.abs(o.length - q.t.length) > 1)) far.push(q.t); }
        if (bad.length) throw new Error('fill: ' + bad.length + ' questions without four choices: ' + bad.slice(0, 12).join(' · ')); if (n < 3000) throw new Error('fill: only ' + n + ' sentences were tried');
        return [n, [...new Set(far)].join(' ')]`, noShot: true },
    { name: 'the-longest', js: `go('drill'); startDrill('sn'); SN.mode = 'fill'; SN.hard = false; const w = WORDS.find(x => x.t === '貨比三家不吃虧'), s = snIdx().list.find(x => x.L === w.l && snTarget(x) === w.t);
        SN.R = { ...(SN.R || {}), qs: [snQ('fill', s)], k: 0 }; renderDrill(); await new Promise(r => __realSetTimeout(r, 120)); const b = [...document.querySelectorAll('#vDrill .opts button')];
        if (b.length !== 4 || b.some(x => x.scrollWidth > x.clientWidth + 1) || document.documentElement.scrollWidth > innerWidth) throw new Error('fill: the four choices of the longest word do not fit'); return b.length` }] },
  { name: 'book-3-fit', fixture: 'deck', local: unlinked, sizes: ['side', 'short'], at: Date.parse('2026-12-26T09:30:00+08:00'), steps: [
    { name: 'every-answer', js: `await snLoad(); const first = BOOKS.find(b => b.n === 3).first, ws = [...Array(12).keys()].flatMap(i => LESSON_WORDS[first + i] || []).filter(w => !tmSkips(w)), bad = [], tall = [], fewer = [], over = [], away = [], low = innerHeight < 780;
        window.FIT = { show(id, kind) { TS.force = { id, kind }; tmSitNext(); tmSitReveal(); }, wait: ms => new Promise(r => __realSetTimeout(r, ms || 25)),
          /* down: where the grades would end if they were not held at the bottom of the screen, against that bottom
             (0 or less: the card and the grades are on screen with that many pixels to spare; more: the card runs under them) */
          at() { scrollTo(0, 0); const d = document.documentElement, ge = document.querySelector('#vRev .grades'), g = ge.getBoundingClientRect(), st = document.querySelector('#vRev .stage').getBoundingClientRect(), z = document.querySelector('#vRev .bigzh').getBoundingClientRect();
            return { down: Math.round(st.bottom + parseFloat(getComputedStyle(ge).marginTop) + g.height - innerHeight), wide: d.scrollWidth - innerWidth, lines: Math.round(z.height / 70), n: document.querySelectorAll('#vRev .grades button').length }; } };
        go('home'); if (!/No backup in over a week/.test(document.getElementById('vHome').textContent)) throw new Error('fit: Today does not say that no backup was made'); go('rev'); if (/No backup in over a week/.test(document.body.innerText)) throw new Error('fit: the backup line is on another tab than Today');
        for (const w of ws) for (const kind of ['due', 'new']) { FIT.show(w.id, kind); await FIT.wait(); const a = FIT.at();
          /* at his iPad's size (796) every answer fits, however long the word (v107; before, words of six characters and more were excused). At the shorter size the promise is tmSitFit's (v81): an answer shows fewer usage
             phrases where that makes it fit, with how many more there are, or since v107 none and one line that opens them; one that cannot fit that way is not cut at all */
          const rows = document.querySelectorAll('#vRev .us-box .us-row').length, all = usOrder(w).length, more = document.querySelector('#vRev .us-more'), cut = all && rows < Math.min(3, all);
          /* a hard new word shows its parts first (v92): there the phrases go whole when there is no room, and nothing more is promised */
          const parts = !!document.querySelector('#vRev .sd-learn'); if (parts && !rows && !more) { away.push(w.t); if (a.wide > 0 || a.lines > 1 || a.n !== 2) bad.push(w.t + ' ' + kind + ' ' + JSON.stringify(a)); continue; }
          if (a.wide > 0 || a.lines > 1 || a.n !== (kind === 'new' ? 2 : 3) || (a.down > 0 && (!low || cut))) bad.push(w.t + ' ' + kind + ' ' + JSON.stringify(a) + (cut ? ' cut to ' + rows : ''));
          if (a.down > 0) over.push(w.t + ' ' + a.down); tall.push([a.down, w.t]);
          if (cut) { fewer.push(w.t + ' ' + rows); if (!more || !more.textContent.includes(rows ? (all - rows) + ' more' : all + ' phrase')) bad.push(w.t + ' ' + kind + ' shows ' + rows + ' of ' + all + ' phrases and no right "more"'); } }
        if (bad.length) throw new Error('fit: ' + bad.length + ' answers do not fit at ' + innerWidth + ' × ' + innerHeight + ': ' + bad.slice(0, 12).join(' · '));
        if (low && !fewer.length) throw new Error('fit: at ' + innerHeight + ' px no answer showed fewer phrases, so tmSitFit was not tried');
        tall.sort((a, b) => b[0] - a[0]); return [ws.length, innerWidth + ' × ' + innerHeight, 'least room to spare: ' + tall.slice(0, 4).map(x => x[1] + ' ' + x[0]).join(', '), 'fewer phrases shown: ' + (fewer.join(', ') || 'none'), 'too tall whatever is cut, so left whole: ' + (over.join(', ') || 'none'), 'parts shown and no phrases: ' + (away.join(', ') || 'none')]`, noShot: true },
    /* v124: the two long words of the older books, and every word of four characters or more after a check, with his own strokes above the
       answer. Two are too long whatever gives way (世界麵包大賽, 貨比三家不吃虧): nothing of those is cut but the 搭配 */
    { name: 'after-a-check', js: `if (innerHeight < 780) return 'at his iPad\\'s size only'; const over = [], ui = shUi('pad'); pdPut(0); for (const t of ['故宮博物院', '世貿展覽館']) { const w = WORDS.find(x => x.t.startsWith(t)); FIT.show(w.id, 'new'); await FIT.wait(); const a = FIT.at(); if (a.down > 0) over.push(t + ' ' + a.down); if (!document.querySelector('#vRev .sd-learn')) throw new Error('fit: ' + t + ' has no parts to learn'); }
        pdPut(1); await loadStrokes(); await ensureHW(); const long = WORDS.filter(w => pdHan(w.t).length > 3 && !tmSkips(w)), hand = c => STROKES[c] ? STROKES[c].medians.map(m => m.map(([x, y]) => [100 + .8 * x, 80 + .8 * (900 - y)])) : []; let tight = 0;
        for (const w of long) for (const kind of ['due', 'new']) { TS.force = { id: w.id, kind }; tmSitNext(); const s = pdSheet(); s.ink = s.ch.map((c, i) => i % 2 ? hand(c) : hand(c).slice(0, -1)); pdLook(s); s.res.forEach((r, i) => { if (r.ask) pdPick(s, i, s.ch[i]); }); TS.revealed = true; tmSitRender(); await FIT.wait(40);
          if (!document.querySelector('#vRev .pd-back')) throw new Error('fit: ' + w.t + ' is shown without his strokes'); const a = FIT.at(); if (a.down > 0) over.push(w.t + ' ' + kind + ' ' + a.down); if (document.querySelector('#vRev .stage.tight')) tight++; }
        if (ui !== 'screen') pdPut(0); PD.sheet = null; const bad = over.filter(x => !/^(世界麵包大賽|貨比三家不吃虧)/.test(x)); if (bad.length) throw new Error('fit: after a check ' + bad.length + ' answers do not fit: ' + bad.slice(0, 12).join(' · ')); return [long.length, tight, over]`, noShot: true },
    /* the card is measured while it turns (the flip is a transform): what tmSitFit decides must not depend on how the card is drawn */
    { name: 'measured-while-it-turns', noShot: true, js: `const out = [];
        for (const t of ['基因改造', '智慧型手機', '小題大作', '差一點', '團聚']) { const w = WORDS.find(x => x.t === t && bookOf(x.l) === 3); FIT.show(w.id, 'new'); await FIT.wait();
          const st = document.querySelector('#vRev .stage.ts'), rows = () => st.querySelectorAll('.us-box .us-row').length, still = rows();
          const box = st.querySelector('.us-box'); if (box) box.outerHTML = usBlock(w); else st.querySelector('.ts-side').insertAdjacentHTML('beforeend', usBlock(w)); st.style.transform = 'perspective(900px) rotateX(-55deg)'; tmSitFit(); const turning = rows(); st.style.transform = '';
          if (still !== turning) throw new Error('fit: ' + t + ' shows ' + still + ' phrases measured still and ' + turning + ' measured in the middle of its flip'); out.push(t + ' ' + still); }
        return out` },
    ...['行行出狀元', '世界麵包大賽', '小題大作', '智慧型手機', 'X分之Y', '一般來說'].map((t, i) => ({ name: 'word-' + (i + 1), js: `const w = WORDS.find(x => x.t === '${t}' && bookOf(x.l) === 3); FIT.show(w.id, 'due'); await FIT.wait(250);
        return [w.t, w.p, FIT.at(), document.querySelectorAll('#strokeHost > *').length]` })),
    { name: 'x-fen-zhi-y-front', js: `const w = WORDS.find(x => x.t === 'X分之Y'); TS.force = { id: w.id, kind: 'due' }; tmSitNext(); const st = document.querySelector('#vRev .stage');
        if (st.textContent.includes('分之')) throw new Error('fit: X分之Y is written out on its question side'); return document.querySelector('#vRev .pyline').textContent` }] },

  /* v84: Kate is the voice, once per deck, and nothing else in the deck moves; a deck from an older release does not take
     her away, one from this release brings its own voice; a pack that does not load falls back to 曉臻 and is asked for
     again; one load of the pack, not one a word; the tone coach draws the clip of the reading it grades. */
  { name: 'kate', fixture: 'deck', local: unlinked, at: Date.parse('2026-12-26T09:30:00+08:00'), steps: [
    { name: 'the-migration', js: `window.K = { ok(c, m) { if (!c) throw new Error('kate: ' + m); return c; }, wait: ms => new Promise(r => __realSetTimeout(r, ms || 80)) };
        K.ok(voiceId() === 'k' && S.settings._v84 === 1, 'Kate is not the voice after the release: ' + voiceId());
        const bare = () => { const c = JSON.parse(JSON.stringify(S)); delete c.settings.voicePack; delete c.settings._v84; return JSON.stringify(c); }, before = bare();
        S.settings.voicePack = 'm'; bootMigrate(); K.ok(voiceId() === 'm', 'the migration ran a second time over his own choice');
        delete S.settings._v84; bootMigrate(); bootMigrate(); K.ok(voiceId() === 'k', 'the migration did not run'); K.ok(bare() === before, 'the migration changed more than the voice'); return voiceId()`, noShot: true },
    { name: 'a-deck-from-another-device', js: `const old = JSON.parse(JSON.stringify(S)); delete old.settings._v84; old.settings.voicePack = 'f'; const mine = JSON.parse(JSON.stringify(S)); mine.settings.voicePack = 'm'; const out = [];
        fbAdopt({ json: JSON.stringify(old), device: 'old iPad', synced_at: Date.now() }, 'manual'); out.push(voiceId()); K.ok(voiceId() === 'k' && S.settings._v84 === 1, 'a deck from an older release took Kate away: ' + voiceId());
        delete old.settings.voicePack; fbAdopt({ json: JSON.stringify(old), device: 'old iPad', synced_at: Date.now() }, 'manual'); out.push(voiceId()); K.ok(voiceId() === 'k', 'a deck with no voice took Kate away');
        fbAdopt({ json: JSON.stringify(mine), device: 'Mac', synced_at: Date.now() }, 'manual'); out.push(voiceId()); K.ok(voiceId() === 'm', 'a voice chosen on another device did not come across');
        S.settings.voicePack = 'k'; save(); return out`, noShot: true },
    { name: 'an-old-snapshot-and-undo', js: `const old = JSON.parse(JSON.stringify(S)); delete old.settings._v84; delete old.settings.voicePack; const ask = window.confirm, tell = window.alert; await cpMove(); window.confirm = () => true; window.alert = () => { };
        try { for (const how of ['snapshot', 'undo']) { S.settings.voicePack = 'k'; S.settings._v84 = 1;
            if (how === 'snapshot') { await cpPut('day:2026-12-24', JSON.stringify(old)); await cpPutBack('day:2026-12-24'); } else { SYNC.revert = { json: JSON.stringify(old), dev: 'old iPad', at: Date.now() }; fbRevert(); }
            K.ok(voiceId() === 'k', how + ': an older deck took Kate away'); S.settings.voicePack = 'm'; bootMigrate(); K.ok(voiceId() === 'm', how + ': the next start chose Kate over his own choice'); }
        } finally { window.confirm = ask; window.alert = tell; await cpDel('day:2026-12-24'); S.settings.voicePack = 'k'; save(); } return voiceId()`, noShot: true },
    { name: 'one-load-and-the-way-back', js: `const F = window.fetch, A = window.Audio, T = window.speakText, asked = [], said = []; let down = true, clips = 0;
        window.fetch = (u, ...r) => { if (/audio-/.test(u)) { asked.push(String(u)); if (down && /kate/.test(u)) return Promise.reject(new Error('no network')); } return F(u, ...r); };
        window.Audio = function () { clips++; return { play: () => Promise.resolve(), pause() { } }; }; window.speakText = t => said.push(t); APACKP = null; APACK = null; AIDX = null; APACK_ID = null;
        try { playAudio('謝謝'); await K.wait(400); K.ok(APACK_ID === 'f' && clips === 1, 'no 曉臻 when Kate cannot be loaded: ' + APACK_ID + ', ' + clips); K.ok(awVoiceName(audioVoice('謝謝')).startsWith('曉臻'), 'a mark would name the wrong voice');
          const b = document.createElement('button'), at = S.settings.preloadedAt; await preloadOffline(b); K.ok(/Could not/.test(b.textContent) && S.settings.preloadedAt === at, 'Download now claims a voice it could not store: ' + b.textContent);
          down = false; window.dispatchEvent(new Event('online')); asked.length = 0; const l5 = LESSON_WORDS[BOOKS.find(b => b.n === 3).first + 4]; clips = 0;
          for (const w of l5) { speakWord(w.id); await K.wait(w === l5[0] ? 600 : 12); }   /* the first waits for the pack: a word overtaken by the next is not said (v104) */
          await K.wait(300);
          K.ok(APACK_ID === 'k', 'Kate was not asked for again when the connection came back'); K.ok(asked.length === 2, 'the pack was asked for ' + asked.length + ' times, not once with its index: ' + asked.join(' '));
          K.ok(clips === l5.length && !said.length, 'Lesson 5: ' + clips + ' of ' + l5.length + ' words from the pack, the device said ' + said.join(' ')); K.ok(awVoiceName(audioVoice(l5[0].t)) === 'Kate (audio-kate2)', 'a mark does not name Kate');
          return [l5.length, clips, asked] } finally { window.fetch = F; window.Audio = A; window.speakText = T; }`, noShot: true },
    { name: 'her-pitch-and-the-reading', js: `const ns = await tcNativeStats(); K.ok(TC_NATIVE.k && ns.sd > 1 && ns.sd < 7 && ns.base > 5 && ns.base < 25, 'no pitch range of her own: ' + JSON.stringify(ns));
        const one = await tcClip({ t: '種', p: 'zhòng' }), other = await tcClip({ t: '種', p: 'zhǒng' }); K.ok(one && other && one.x.length !== other.x.length, 'both readings of 種 are drawn from one clip');
        const fem = rankVoice({ name: 'Mei-Jia', lang: 'zh-TW' }); K.ok(fem > rankVoice({ name: 'YunJhe', lang: 'zh-TW' }), 'a man’s device voice stands in for Kate');
        return [Math.round(ns.base), Math.round(ns.sd)]`, noShot: true },
    { name: 'settings', js: `await K.wait(200); go('set'); setOpen('audioCard'); await K.wait(); const b = [...document.querySelectorAll('#audioCard .setbtns .btn')].filter(x => /female|male/.test(x.textContent));
        K.ok(b[0].textContent.startsWith('Kate') && !b[0].classList.contains('ghost') && b.length === 3, 'Settings does not show Kate first and chosen, with the two others: ' + b.map(x => x.textContent).join(', '));
        K.ok(document.documentElement.scrollWidth <= innerWidth, 'Settings is wider than the window'); return b.map(x => x.textContent)` },
  ] },

  /* v104: the lines longer than a word. Every place that plays Chinese is pressed with a line of Book 3 Lesson 5 and must
     reach Kate's clip of exactly that line, or, for speaker B, must not; a pack that is late is not waited for; a line never
     plays over another; "Sounds wrong" is about the line heard; three packs are kept at most; nothing is in localStorage.
     The sound itself is a stand-in here (tools/kate_lines.mjs plays it). */
  { name: 'kate-lines', fixture: 'deck', local: unlinked, at: Date.parse('2026-12-30T09:30:00+08:00'), steps: [
    { name: 'the-map-and-the-pack', js: `window.K = { ok(c, m) { if (!c) throw new Error('kate-lines: ' + m); return c; }, wait: ms => new Promise(r => __realSetTimeout(r, ms || 60)), clips: [], dev: [] };
        window.Audio = function () { const a = { paused: true, src: '', play() { a.paused = false; if (/^blob/.test(a.src)) K.clips.push(a); return Promise.resolve(); }, pause() { a.paused = true; } }; return a; };
        window.speakText = t => K.dev.push(t); window.lsDevice = (t, o, cb) => { K.dev.push((o.spk || '') + t); if (cb) cb(); };
        KS.a = null; await Promise.all([usLoad(), snLoad(), lsLoad()]); if (typeof rdLoad === 'function') await rdLoad(); K.ok(voiceId() === 'k' && ksOn(), 'Kate is not the voice'); await loadPack();
        K.l5 = BOOKS.find(b => b.n === 3).first + 4; const m = await ksLoad('B3-L05'), lines = Object.keys(m.ix); K.ok(lines.length === KATELINES['B3-L05'].n, 'the index and the list differ');
        K.ok(lines.every(k => ksMap().get(ksHash(k)).includes('B3-L05')), 'a line of the pack is not found by its 32 bits'); K.ok(!lines.some(k => AIDX[k]), 'a line is a word that has its own clip');
        /* press something: the voice that said the line, and nothing else did */
        K.hear = async (what, line, f) => { K.clips.length = K.dev.length = 0; KS.said = {}; f(); await K.wait(); const s = KS.said[ksKey(line)]; if (K.clips.length !== 1 || K.dev.length || s !== 'ks:' + KATELINES['B3-L05'].f) throw new Error('kate-lines: ' + what + ' does not reach her clip of ' + line + ': ' + s + ', ' + K.clips.length + ' clips, the device said ' + K.dev.join(' ')); K.reached = (K.reached || []).concat(what); };
        K.kate = t => ksHas(t); return lines.length`, noShot: true },
    { name: 'every-speaker', js: `const w = WORDS.find(w => w.l === K.l5 && usOf(w.id).some(p => usIsSent(p[0]) && K.kate(p[0]))), i = usOf(w.id).findIndex(p => usIsSent(p[0]) && K.kate(p[0])), u = usOf(w.id)[i][0];
        await K.hear('a phrase on a card (usSay)', u, () => usSay(w.id, i));
        const short = usOf(w.id).find(p => !usIsSent(p[0]) && K.kate(p[0])) || WORDS.filter(x => x.l === K.l5).flatMap(x => usOf(x.id)).find(p => !usIsSent(p[0]) && K.kate(p[0])); await K.hear('a short phrase', short[0], () => ksSay(short[0]));
        const g = GRAMMAR[K.l5].flatMap(p => p.s).find(s => K.kate(s.zh)); await K.hear('the grammar page (playAudio)', g.zh, () => playAudio(g.zh));
        const box = document.createElement('div'); box.innerHTML = spkBtnText(g.zh); document.body.appendChild(box); await K.hear('a speaker button (spkBtnText)', g.zh, () => box.querySelector('button').click());
        const s = SENTENCES.s.find(s => s[3] === K.l5 && K.kate(s[0])); await K.hear('a sentence (snSpeak)', s[0], () => snSpeak(s[0], 0.85)); K.ok(K.clips[0].playbackRate === 0.85, 'the speed of a sentence was not kept: ' + K.clips[0].playbackRate);
        box.innerHTML = pgSay(s[0]); await K.hear('the parts-of-speech guide (pgSay)', s[0], () => box.querySelector('button').click()); box.remove();
        DCV.sents = [{ zh: s[0] }]; await K.hear('the dictionary (dcSay)', s[0], () => dcSay(0));
        S.settings.audioSpeed = 0.7; await K.hear('at another speed', s[0], () => ksSay(s[0])); K.ok(K.clips[0].playbackRate === 0.7, 'the speed setting does not reach a line'); delete S.settings.audioSpeed;
        const tc = TC.list, ti = TC.i, was = window.tcItem; window.tcItem = () => ({ phr: 1, t: short[0], p: short[1] }); TC.list = ['x']; TC.i = 0; try { await K.hear('the tone coach’s phrases (tcSay)', short[0], tcSay); } finally { window.tcItem = was; TC.list = tc; TC.i = ti; }
        return K.reached`, noShot: true },
    { name: 'screens', js: `go('gram'); gramGo(K.l5); K.ok(KS.mem.has('B3-L05'), 'the grammar page did not ask for the pack'); const out = [];
        for (const d of document.querySelectorAll('#vGram details')) d.open = true; for (const h of [...document.querySelectorAll('#vGram [onclick^="gramTog"], #vGram .gph')].slice(0, 1)) h.click(); await K.wait();
        const b = document.querySelector('#vGram .spk'); if (b) { K.clips.length = K.dev.length = 0; b.click(); await K.wait(); out.push('grammar page: ' + K.clips.length + ' clip, device ' + K.dev.length); }
        const it = LISTENING.items.find(x => x.L === K.l5 && x.k === 'd'), a = it.l.findIndex(l => l[0] === 'A' && K.kate(lsZh(l))), bb = it.l.findIndex(l => l[0] === 'B');
        drillMode = 'listen'; dq = null; go('drill'); LS.id = it.id; LS.mode = 'item'; LS.ans = it.q.map(() => -1); await K.hear('a dialogue, speaker A (lsSay)', lsZh(it.l[a]), () => lsLine(a));
        K.clips.length = K.dev.length = 0; lsLine(bb); await K.wait(); K.ok(!K.clips.length && K.dev[0] === 'B' + lsZh(it.l[bb]), 'speaker B is not the device’s voice');
        /* the whole dialogue: each line waits for the one before */
        K.clips.length = K.dev.length = 0; lsPlay(0); for (let n = 0; n < it.l.length * 3 && LS.playing; n++) { await K.wait(15); const c = KS.a; if (c && !c.paused && c.onended) { c.paused = true; c.onended(); } __tick(700); } K.ok(!LS.playing, 'the dialogue did not come to its end');
        const A = it.l.filter(l => l[0] === 'A').length; K.ok(K.clips.length === A && K.dev.length === it.l.length - A, 'a dialogue: ' + K.clips.length + ' lines from Kate of ' + A + ', ' + K.dev.length + ' from the device');
        /* a word looked up in the middle: the sheet does not stop the dialogue; hearing the word does, and Play goes on from that line */
        for (const first of ['A', 'B']) { const from = it.l.findIndex((l, i) => l[0] === first && i < it.l.length - 1 && (first === 'B' || K.kate(lsZh(l)))), D = window.lsDevice; window.lsDevice = (t, o) => { K.dev.push(t); KS.cut = o.cut; };
          try { lsPlay(from); await K.wait(30); dcOpen('朋友'); dcClose(); K.ok(LS.playing, 'closing an entry stopped the dialogue'); playAudio('朋友', 'péngyou'); await K.wait(30); K.ok(!LS.playing && LS.i === from, 'the dialogue waits for a line that will not end: ' + first); lsPlay(); K.ok(LS.playing && LS.i === from, 'Play does not take the line up again'); lsStop(); } finally { window.lsDevice = D; } }
        const n = READINGS[K.l5].findIndex(p => p.zh.match(/[^。！？]+[。！？]+[」』]?/g).every(K.kate)), P = READINGS[K.l5][n].zh.match(/[^。！？]+[。！？]+[」』]?/g); RD.ln = K.l5; drillMode = 'story'; rdOpen(n); await K.hear('a story (rdListen)', P[0], rdListen);
        for (let i = 1; i < P.length; i++) { KS.a.onended(); __tick(400); await K.wait(20); } K.ok(K.clips.length === P.length && !K.dev.length, 'a story: ' + K.clips.length + ' of ' + P.length + ' sentences'); rdQuiet(); K.ok(KS.a.paused, 'the story goes on after leaving');
        const no = READINGS[K.l5].findIndex((p, i) => i !== n && !p.zh.match(/[^。！？]+[。！？]+[」』]?/g).every(K.kate)); if (no >= 0) { K.clips.length = K.dev.length = 0; rdOpen(no); rdListen(); await K.wait(); K.ok(!K.clips.length && K.dev.length === 1, 'a story she has not said whole is mixed'); }
        drillMode = null; go('home'); return [out, K.reached.length]`, noShot: true },
    { name: 'late-and-in-the-way', js: `const L = Object.keys((await ksLoad('B3-L05')).ix), a = L.find(k => /。$/.test(k)), b = L.filter(k => /。$/.test(k))[1], F = window.fetch, C = window.caches; const drop = () => { KS.mem.clear(); KS.stored.clear(); };
        let free; const gate = new Promise(r => { free = r; }); drop(); await (await caches.open('zika-assets-v1')).delete(ksUrl('B3-L05')); window.fetch = async (u, ...r) => { if (/kate-s/.test(u)) await gate; return F(u, ...r); };
        try { K.clips.length = K.dev.length = 0; playAudio(a); await K.wait(); K.ok(!K.dev.length && !K.clips.length, 'something spoke too early'); __tick(1000); await K.wait(); K.ok(K.dev.join() === a && !K.clips.length, 'after a second the device did not say it: ' + K.dev); K.ok(ksVoice(a) === 'system', 'a mark would name Kate');
          free(); await K.wait(400); K.ok(!K.clips.length, 'the clip came after the device had said the line'); playAudio(a); await K.wait(); K.ok(K.clips.length === 1, 'the pack was not ready for the next one'); } finally { window.fetch = F; free(); }
        K.clips.length = K.dev.length = 0; playAudio(a); playAudio(b); await K.wait(); K.ok(K.clips.length === 1 && KS.said[b], 'two lines at once: ' + K.clips.length); playAudio('謝謝'); await K.wait(); K.ok(KS.a.paused && curAudio && curAudio !== KS.a, 'a word does not stop a line'); playAudio(a); await K.wait(); K.ok(!curAudio && !KS.a.paused, 'a line does not stop a word');
        drop(); await (await caches.open('zika-assets-v1')).delete(ksUrl('B3-L05')); window.fetch = (u, ...r) => /kate-s/.test(u) ? Promise.reject(new Error('offline')) : F(u, ...r); try { K.clips.length = K.dev.length = 0; playAudio(a); await K.wait(); K.ok(K.dev.join() === a, 'with no pack and no network the line is silent'); } finally { window.fetch = F; }
        window.fetch = async (u, ...r) => /kate-s/.test(u) ? new Response(new Uint8Array(1000)) : F(u, ...r); try { K.ok(await ksLoad('B3-L05') === null, 'half a pack was taken for a whole one'); } finally { window.fetch = F; }
        S.settings.audioSrc = 'system'; K.clips.length = K.dev.length = 0; playAudio(a); ksSay(a); await K.wait(); K.ok(!K.clips.length && K.dev.length === 2, 'the system voice was chosen and Kate spoke'); S.settings.audioSrc = 'auto'; S.settings.voicePack = 'f'; K.ok(!ksHas(a), 'another voice was chosen and Kate spoke'); S.settings.voicePack = 'k'; await loadPack(); return 'ok'`, noShot: true },
    { name: 'three-packs-at-most', js: `const real = KATELINES['B3-L05'], F = window.fetch, kept = [], tiny = new Uint8Array([2, 0, 0, 0, 123, 125]); window.fetch = (u, ...r) => /kate-s\\/B9/.test(u) ? Promise.resolve(new Response(tiny.slice())) : F(u, ...r);   /* small ones: this step is about how many are kept in memory, not 100 MB of storing */
        try { for (let i = 1; i <= 8; i++) { KATELINES['B9-L0' + i] = { ...real, b: 6, f: 'B9-L0' + i + '-x' }; K.ok(await ksLoad('B9-L0' + i), 'a pack did not load'); kept.push(KS.mem.size); } K.ok(Math.max(...kept) <= 3, 'more than three packs in memory: ' + kept); K.ok([...KS.mem.keys()].join() === 'B9-L06,B9-L07,B9-L08', 'not the last three'); }
        finally { window.fetch = F; const c = await caches.open('zika-assets-v1'); for (let i = 1; i <= 8; i++) { await c.delete(ksUrl('B9-L0' + i)); delete KATELINES['B9-L0' + i]; KS.stored.delete('B9-L0' + i); } KS.mem.clear(); }
        const old = 'assets/kate-s/B3-L05-00000000.pack', c = await caches.open('zika-assets-v1'); await c.put(old, new Response('x')); await ksFetch('B3-L05'); K.ok(!(await c.match(old)) && await c.match(ksUrl('B3-L05')), 'the lesson’s earlier edition stays on the device');
        K.ok(!Object.keys(localStorage).some(k => /kate|^ks/i.test(k)), 'a pack is in localStorage'); return kept`, noShot: true },
    { name: 'sounds-wrong-on-a-line', js: `localStorage.removeItem('zika_sounds_wrong_v1'); revOld(); if (!cur) throw new Error('no word card'); reveal(); const b = () => document.querySelector('#vRev .awb'), word = b().dataset.t, line = Object.keys((await ksLoad('B3-L05')).ix).find(k => /，.*。$/.test(k));
        ksSay(line); await K.wait(); b().click(); const one = awList(); K.ok(one.length === 1 && one[0].t === line && one[0].v === 'ks:' + KATELINES['B3-L05'].f, 'the mark is not about the whole line: ' + JSON.stringify(one)); K.ok(b().getAttribute('aria-pressed') === 'true' && /Kate \\(kate-s\\/B3-L05-/.test(awText()), 'the list does not name her: ' + awText());
        playAudio(word, 'x'); await K.wait(); K.ok(b().getAttribute('aria-pressed') === 'false', 'after the word is played the button is still about the line'); b().click(); K.ok(awList()[1].t === word, 'the word cannot be marked'); ksSay(line); await K.wait(); setOpen('awRow'); const r = document.getElementById('awRow'); K.ok(r.textContent.includes(line) && r.querySelector('.awb').getAttribute('aria-pressed') === 'true', 'Settings does not name the last line'); return awText().replace(/\\t[^\\t]*$/gm, '').split('\\n').map(x => x.split('\\t').length)` },
    { name: 'settings', js: `const m = myDeck(); m.w.uzz1 = { t: '貓頭鷹', p: 'māotóuyīng', m: 'owl' }; setOpen('ksMiss'); await K.wait(); const r = document.getElementById('ksMiss'); K.ok(ksMissing().some(w => w.t === '貓頭鷹') && r.textContent.includes('· ' + ksMissing().length), 'the word is not counted: ' + r.textContent);
        let got = ''; navigator.clipboard.writeText = t => { got = t; return Promise.resolve(); }; r.querySelector('button').click(); K.ok(got.includes('貓頭鷹\\tmāotóuyīng'), 'the list: ' + got); delete m.w.uzz1; await ksLook(); renderSet(); setOpen('offlineCard'); const o = document.getElementById('ksBook3'); K.ok(/1 of 12 lessons on this device/.test(o.textContent) && o.querySelector('button').disabled, 'the row of Book 3: ' + o.textContent);
        KS.stored = new Set(); KS.looked = false; renderSet(); setOpen('offlineCard'); await K.wait(300); K.ok(/1 of 12/.test(document.getElementById('ksBook3').textContent), 'opened right after a start, Settings says a stored pack is not there'); const C0 = await caches.open('zika-assets-v1'); await C0.delete(ksUrl('B3-L05')); await ksLook(); K.ok(/0 of 12/.test(document.getElementById('ksBook3').textContent), 'the row does not follow'); await ksFetch('B3-L05'); K.ok(/1 of 12/.test(document.getElementById('ksBook3').textContent), 'a pack that came by itself does not show in the row'); await C0.put(ksUrl('B3-L05'), new Response('broken')); { const was = S.settings.curLesson; S.settings.curLesson = K.l5; await ksStart(); S.settings.curLesson = was; } K.ok((await (await C0.match(ksUrl('B3-L05'))).blob()).size === KATELINES['B3-L05'].b, 'a broken copy is not replaced at the start');
        await C0.delete(ksUrl('B3-L05')); await ksLook(); renderSet(); setOpen('offlineCard'); const d = document.querySelector('#ksBook3 button'); K.ok(/0 of 12/.test(document.getElementById('ksBook3').textContent) && !d.disabled, 'a pack that is gone is still counted'); d.click(); await K.wait(600); K.ok(/1 of 12/.test(document.getElementById('ksBook3').textContent), 'Download did not store it');
        const at = S.settings.curLesson, C = await caches.open('zika-assets-v1'); await C.delete(ksUrl('B3-L05')); S.settings.curLesson = K.l5 - 1; await ksStart(); K.ok(!KS.stored.size, 'a lesson that is not the current one was fetched by itself'); S.settings.curLesson = K.l5; await ksStart(); K.ok(await C.match(ksUrl('B3-L05')), 'the current lesson is not stored by itself'); S.settings.curLesson = at;
        K.ok(document.documentElement.scrollWidth <= innerWidth, 'Settings is wider than the window'); setOpen('offlineCard'); return document.getElementById('ksBook3').textContent.replace(/\\s+/g, ' ')` },
    { name: 'settings-sound', js: `setOpen('awRow')` }] },

  /* v79: every place a lesson shows, on Book 3 Lessons 5 and 8, at the three sizes: the Library's sheet, the Brain's
     characters and TOCFL rows, a dictionary entry, the Grammar cards, the 聽寫 rehearsal and "try it first". With a
     throw where it is wrong: the four people of these lessons are names and 五月天, 新加坡 and 日文 are words; a word with
     no character is in no rehearsal and no "try it first"; 種 zhòng and 長 zhǎng are never said by the pack's plain
     clip, which is the other reading; nothing is wider than its window. */
  { name: 'lessons-5-8', fixture: 'deck', local: unlinked, sizes: ['phone', 'tablet', 'upright'], at: Date.parse('2026-12-26T09:30:00+08:00'), steps: [
    { name: 'the-words', js: `const first = BOOKS.find(b => b.n === 3).first;
        window.LSN = { a: first + 4, b: first + 7, ok(c, m) { if (!c) throw new Error('lessons 5-8: ' + m); return c; }, wait: ms => new Promise(r => __realSetTimeout(r, ms || 80)),
          fits(what) { const w = document.documentElement.scrollWidth; LSN.ok(w <= innerWidth, what + ' is wider than the window: ' + w + ' in ' + innerWidth);
            for (const e of document.querySelectorAll('#shSheet .modal-card, #dcSheet .modal-card, .lib-wsl, .lvlist')) LSN.ok(e.scrollWidth <= e.clientWidth + 1, what + ' scrolls sideways inside ' + e.className); return what; } };
        const ws = [0, 1, 2, 3].flatMap(i => LESSON_WORDS[LSN.a + i]), names = ws.filter(isName).map(w => w.t), by = t => ws.find(w => w.t === t);
        LSN.ok(ws.length === 294, 'not 294 words in Lessons 5 to 8: ' + ws.length);
        LSN.ok(names.join(' ') === '李文彥 美真 家華 吳寶春', 'the names of Lessons 5 to 8 are not the four people: ' + names.join(' '));
        LSN.ok(['五月天', '新加坡', '日文'].every(t => by(t) && !tmSkips(by(t))), '五月天, 新加坡 or 日文 is not asked in writing');
        const sets = [0, 1, 2, 3].map(i => tmM().lessons.find(x => x.l === LSN.a + i).sets.map(s => s.ids.length));
        LSN.ok(JSON.stringify(sets) === '[[33,35],[31,34],[40,33],[36,47]]', 'the 聽寫 sets are not the book\\'s lists less the names and EMBA: ' + JSON.stringify(sets));
        const gr = [0, 1, 2, 3].map(i => GRAMMAR[LSN.a + i].length); LSN.ok(gr.join(' ') === '8 8 7 8', 'not 31 grammar points: ' + gr.join(' '));
        LSN.ok(ws.every(w => [...w.t.split('（')[0]].every(ch => !/[\\u3400-\\u9fff]/.test(ch) || COMPONENTS[ch])), 'a character of these lessons has no entry');
        return [ws.length, names, sets, gr]`, noShot: true },
    /* the one word of the term with no character to write: its sheets say so, fold its long simplified form, offer nothing that would line it up, and no count waits for it */
    { name: 'the-word-never-written', js: `const w = WORDS.find(x => x.t.startsWith('EMBA')); LSN.ok(w && tmHas(w.id) && tmSkips(w) && tmNoHan(w), 'EMBA is not a term word the term skips');
        go('lib'); libWordSheet(w.id); await LSN.wait(); LSN.fits('the word sheet of EMBA');
        const sheet = document.querySelector('#shSheet .lib-ws'), btns = [...sheet.querySelectorAll('.sacts .btn')].map(b => b.textContent.trim());
        LSN.ok(btns.join('|') === 'Dictionary entry', 'the sheet of a word that is never asked offers: ' + btns.join(' | '));
        LSN.ok(/not asked in writing/.test(sheet.innerText), 'its sheet does not say it is not asked in writing');
        const simp = sheet.querySelector('.tag.simp').getBoundingClientRect(), box = sheet.getBoundingClientRect();
        LSN.ok(simp.right <= box.right + 1 && simp.left >= box.left - 1, 'the simplified form runs out of the sheet');
        shClose(); dcOpenWord(w.id); await LSN.wait(200); LSN.fits('the entry of EMBA');
        const entry = document.getElementById('dcSheet').innerText;
        LSN.ok(/not asked in writing/.test(entry) && !/Not started|not started/.test(entry), 'the entry of EMBA reads as if a write were waiting: ' + entry.replace(/\\s+/g, ' ').slice(0, 160));
        LSN.ok(entry.includes('高級管理人員工商管理碩士'), 'the entry of EMBA does not give its Chinese name');
        dcClose(); const [lo, hi] = bookRange(3), all = { n: 0 }; for (let l = lo; l <= hi; l++) all.n += brLessonIds(l, 'w').length; const asked = WORDS.filter(x => x.l >= lo && x.l <= hi && !isName(x) && !tmNoHan(x)).length;
        LSN.ok(all.n === asked && asked === WORDS.filter(x => x.l >= lo && x.l <= hi && !isName(x)).length - 1, 'a lesson’s writing bar counts a word that can never be written: ' + all.n + ' of ' + asked);
        lvCatOpen('pos-Ph'); await LSN.wait(); const line = document.getElementById('shSheet').innerText.match(/Its (\\d+) course words/);
        drillCat = 'pos-Ph'; drillScope = 'cat'; const pool = drillWords().length; drillScope = 'lesson'; shClose();
        LSN.ok(line && +line[1] === pool, 'the Phrase sheet promises ' + (line && line[1]) + ' words and its drill takes ' + pool);
        return btns.join(' | ') + ' · ' + all.n + ' · ' + pool;` },
    { name: 'the-two-readings', js: `const said = []; const real = window.speakText; window.speakText = t => said.push(t); const A = window.Audio; let clips = 0; window.Audio = function (u) { clips++; return { play: () => Promise.resolve(), pause() { } }; };
        const zhong = WORDS.find(w => w.t === '種' && /zhòng/.test(w.p)), zhang = WORDS.find(w => w.t === '長' && /zhǎng/.test(w.p)), plain = WORDS.find(w => w.t === '種' && /zhǒng/.test(w.p)), out = [];
        LSN.ok(zhong && zhang && plain, 'the course does not hold 種 zhòng, 長 zhǎng and 種 zhǒng');
        for (const v of ['f', 'k']) { S.settings.voicePack = v; await loadPack(); LSN.ok(APACK_ID === v, 'the pack of ' + v + ' did not load'); clips = 0; said.length = 0;
          speakWord(zhong.id); await LSN.wait(); speakWord(zhang.id); await LSN.wait(); const own = clips, voice = said.join(' ');
          if (v === 'f') LSN.ok(own === 0 && voice === '眾 掌', '種 zhòng or 長 zhǎng is said by the clip of the other reading, or not by the device voice as 眾 and 掌: ' + own + ' clips, said ' + voice);
          else LSN.ok(own === 2 && !voice && audioClip(zhong.t, zhong.p) === '種@zhòng' && audioClip(zhang.t, zhang.p) === '長@zhǎng', 'Kate does not say 種 zhòng and 長 zhǎng with clips of their own: ' + own + ' clips, said ' + voice);
          speakWord(plain.id); await LSN.wait(); LSN.ok(clips === own + 1 || said.length === (v === 'f' ? 3 : 1), '種 zhǒng is no longer said at all'); out.push([v, own, voice, clips]); }
        window.speakText = real; window.Audio = A; return out`, noShot: true },
    ...lessonScreens([['5', 'LSN.a', '流行'], ['8', 'LSN.b', '行行出狀元']]),
    { name: 'today', js: `drillMode = null; dq = null; go('home'); return LSN.fits('Today')` }] },

  /* Lessons 9 to 12, from the publisher's volume: the words and what stands on them, that Lesson 9's first set opens by
     itself on 19 January and nothing of it before, and that no screen still says a lesson of the term is not in the app. */
  { name: 'lessons-9-12', fixture: 'deck', local: unlinked, sizes: ['phone', 'tablet', 'upright'], at: Date.parse('2027-01-18T09:30:00+08:00'), steps: [
    { name: 'the-words', js: `const first = BOOKS.find(b => b.n === 3).first;
        window.LSN = { a: first + 8, b: first + 11, ok(c, m) { if (!c) throw new Error('lessons 9-12: ' + m); return c; }, wait: ms => new Promise(r => __realSetTimeout(r, ms || 80)),
          fits(what) { const w = document.documentElement.scrollWidth; LSN.ok(w <= innerWidth, what + ' is wider than the window: ' + w + ' in ' + innerWidth);
            for (const e of document.querySelectorAll('#shSheet .modal-card, #dcSheet .modal-card, .lib-wsl, .lvlist')) LSN.ok(e.scrollWidth <= e.clientWidth + 1, what + ' scrolls sideways inside ' + e.className); return what; } };
        const ws = [0, 1, 2, 3].flatMap(i => LESSON_WORDS[LSN.a + i]), names = ws.filter(isName).map(w => w.t), by = t => ws.find(w => w.t === t);
        LSN.ok(ws.length === 307 && WORDS.length === 2079 && BOOKS.find(b => b.n === 3).count === 12, 'not 307 words in Lessons 9 to 12, 2,079 in all and twelve lessons: ' + ws.length + ', ' + WORDS.length);
        LSN.ok(names.join(' ') === '愛林 鄭成功 蔣介石', 'the names of Lessons 9 to 12 are not the three people: ' + names.join(' '));
        LSN.ok(['東京', '淡水', '明朝', '客家人', '斤（台斤）'].every(t => by(t) && !tmSkips(by(t))), 'a place, a dynasty, a people or 斤 is not asked in writing');
        const sets = [0, 1, 2, 3].map(i => tmM().lessons.find(x => x.l === LSN.a + i).sets.map(s => s.ids.length));
        LSN.ok(JSON.stringify(sets) === '[[30,40],[33,34],[41,42],[42,42]]', 'the 聽寫 sets are not the book\\'s lists less the names: ' + JSON.stringify(sets));
        const gr = [0, 1, 2, 3].map(i => GRAMMAR[LSN.a + i].length); LSN.ok(gr.join(' ') === '7 6 6 6', 'not 25 grammar points: ' + gr.join(' '));
        LSN.ok(ws.every(w => [...w.t.split('（')[0]].every(ch => !/[\\u3400-\\u9fff]/.test(ch) || COMPONENTS[ch])), 'a character of these lessons has no entry');
        const st = await (await fetch(STROKES_URL)).json(), none = [...new Set(ws.flatMap(w => [...w.t.split('（')[0]]))].filter(ch => /[\\u3400-\\u9fff]/.test(ch) && !(st[ch] && st[ch].strokes.length === COMPONENTS[ch].n));
        LSN.ok(!none.length, 'characters with no strokes, or another number of them than the entry says: ' + none.join(' '));
        return [ws.length, names, sets, gr]`, noShot: true },
    { name: 'nothing-before-its-day', js: `go('home'); const p = tmNow(), it = p.fresh.concat(p.due, p.pend).filter(x => x.l >= LSN.a); LSN.ok(p.day === '2027-01-18' && !it.length, 'a word of Lesson 9 or later is asked for on ' + p.day);
        LSN.ok(!Object.keys(S.cards).some(k => { const w = byId[k.split(':')[0]]; return w && w.l >= LSN.a; }), 'a card of Lessons 9 to 12 exists before the first set has opened'); return p.day`, noShot: true },
    { name: 'the-nineteenth', js: `${nextMorning} tmDayTurn(); go('home'); const p = tmNow(), f = p.fresh.filter(x => x.l === LSN.a), s1 = tmM().lessons.find(x => x.l === LSN.a).sets[0].ids;
        LSN.ok(p.day === '2027-01-19' && f.length === Math.ceil(s1.length / 2) && f.every(x => s1.includes(x.id)), 'three days before 聽寫 1, half of Lesson 9\\'s 生詞一 is not what is new on ' + p.day + ': ' + f.length);
        LSN.ok(!p.fresh.concat(p.due).some(x => x.l > LSN.a), 'a word of Lesson 10 or later is asked for'); LSN.fits('Today'); return [p.day, p.total, f.length]` },
    { name: 'brain-is-two-screens', js: `const was = S.settings.curLesson, out = [], short = window.knShort; window.knShort = () => ({ g: 7, n: 40, ok: 28, add: 5, from: 3 }); /* the page at its longest: My study with its line about a step in between */ for (let i = 5; i <= 12; i++) { S.settings.curLesson = LSN.a - 9 + i; go('brain'); await LSN.wait(120); const rows = [...document.querySelectorAll('#vBrain .br-lrow')], shown = rows.filter(r => !r.closest('details:not([open])')), h = document.documentElement.scrollHeight;
          LSN.ok(rows.length === i && shown.length === (i > 5 ? 4 : i), i + ' lessons: ' + rows.length + ' rows, ' + shown.length + ' in sight'); LSN.ok(innerWidth > 600 || h <= 1688, 'Brain is over two screens on the phone at Lesson ' + i + ': ' + h); out.push(h); }
        const f = document.querySelector('#vBrain .br-older summary'), r = f.getBoundingClientRect(); LSN.ok(/^Lessons 1 to 8 ›$/.test(f.textContent.trim()), 'the line does not say which lessons are under it: ' + f.textContent); LSN.ok(r.height >= 40, 'the line is too low to tap: ' + r.height);
        f.click(); await LSN.wait(); LSN.ok(document.querySelector('#vBrain .br-older').open && brOlder, 'the earlier lessons did not unfold'); renderBrain(); LSN.ok(document.querySelector('#vBrain .br-older').open, 'they fold again by themselves'); document.querySelector('#vBrain .br-older summary').click(); await LSN.wait(); LSN.fits('Brain'); LSN.ok(document.querySelector('#vBrain .br-short'), 'the line about a step in between is not on the page'); window.knShort = short; S.settings.curLesson = was; return out` },
    { name: 'the-term-is-whole', js: `for (const [v, id] of [['home', 'vHome'], ['lib', 'vLib'], ['set', 'vSet']]) { go(v); if (v === 'set') setOpen('termCard'); await LSN.wait(); LSN.ok(!/not in the app yet/.test(document.getElementById(id).textContent), v + ' still says a lesson is not in the app yet'); }
        document.getElementById('termCard').scrollIntoView(); return LSN.fits('the term schedule in Settings')` },
    { name: 'no-recording-no-grey-line', js: `await loadPack(); LSN.ok(APACK_ID === 'k', 'Kate\\'s pack did not load'); const sr = 16000, x = new Float32Array(sr * 1.3), out = [];   /* a made-up take: two level syllables */
        for (const t0 of [.15, .7]) for (let i = 0; i < sr * .4; i++) { let v = 0; for (let h = 1; h < 9; h++) v += Math.sin(2 * Math.PI * 180 * h * i / sr) / h; x[Math.floor(t0 * sr) + i] = v * .3 * Math.min(1, i / 600, (sr * .4 - i) / 600); }
        for (const t of ['訂單', '流行']) { const w = WORDS.find(y => y.t === t), clip = !!audioClip(w.t, w.p); TC.host = null; TC.items = {}; TC.list = [w.id]; TC.i = 0; TC.kind = null; TC.state = 'ask'; drillMode = 'tcoach'; dq = null; go('drill'); await tcGrade({ x, sr }); await LSN.wait();
          const el = document.getElementById('vDrill'), key = el.querySelector('.tc-key'); LSN.ok(key, 'the take was not graded: ' + TC.err); const line = !!el.querySelector('.tc-ref'), txt = el.textContent;
          LSN.ok(line === clip, t + ': a grey line and no recording, or the other way round'); LSN.ok(/grey = the native speaker/.test(txt) === line && /no native curve for this one/.test(txt) === !clip && /▶ Native/.test(txt) === clip, t + ': the words under the chart are not true: ' + key.textContent); LSN.fits('the tone coach'); out.push([t, clip, key.textContent.slice(0, 70)]); }
        LSN.ok(!out[0][1] && out[1][1], 'the test wants a word without a recording and one with');
        /* a phrase has no curve of its own to draw, but Kate may say it: her sentence packs, Lesson 5 so far */
        drillScope = 'lesson'; for (const l of [35, 31]) { drillLesson = l; await usLoad(); tcStart('phr'); await LSN.wait(); const id = TC.list.find(i => ksHas(TC.items[i].t) === (l === 35)); LSN.ok(id, 'no phrase of the kind the test wants in ' + lnLabel(l)); TC.list = [id]; TC.state = 'ask'; tcRender(); const el = document.getElementById('vDrill'), ask = /the system voice reads this one/.test(el.textContent); await tcGrade({ x, sr }); await LSN.wait();
          LSN.ok(ask === (l !== 35), 'before the take it says the wrong voice for ' + TC.items[id].t); if (TC.state === 'done') { const t = el.textContent; LSN.ok(!/grey = /.test(t) && /no native curve for this one/.test(t) && /▶ Native/.test(t) === (l === 35), 'a phrase’s chart or button is not true: ' + t.slice(0, 200)); } out.push([TC.items[id].t, ask, TC.state]); }
        tcExit(); return out` },
    { name: 'a-link-says-where-it-goes', js: `const N = NOTIONLINKS, had = N.L[LSN.a]; delete N.L[LSN.a]; const none = notionSay(LSN.a, 'g39-1'); N.L[LSN.a] = { p: 'https://example.org/page' }; const page = notionSay(LSN.a, 'none'); if (had) N.L[LSN.a] = had; else delete N.L[LSN.a];
        LSN.ok(none === 'Notion ↗ Book 3' && page === 'Notion ↗ this lesson’s page' || N.g['g39-1'], 'a link to the notes says it opens another page than it does: ' + [none, page]); for (const id of Object.keys(N.g)) { const l = GP[id].l, own = N.g[id] !== N.L[l].p; LSN.ok(notionSay(l, id) === (own ? 'Notion ↗ this point' : 'Notion ↗ this lesson’s page'), 'the link of ' + id + ' does not say what it opens'); } return [none, page]`, noShot: true },
    ...lessonScreens([['9', 'LSN.a', '訂單'], ['12', 'LSN.b', '候選人']]),
    { name: 'today', js: `drillMode = null; dq = null; go('home'); return LSN.fits('Today')` }] },

  /* A lesson's words come into the app before its sentences, listening, pairs and phrases do (v106: Lessons 9 to 12). The
     lesson the class is on is emptied of all four here, so that this holds whatever is written later: nothing on a screen
     may promise what the lesson does not have, and what falls back must say to which lesson. */
  { name: 'a-lesson-before-its-material', fixture: 'deck', local: unlinked, sizes: ['phone', 'tablet', 'upright'], at: Date.parse('2027-01-26T09:30:00+08:00'), steps: [
    { name: 'emptied', js: `window.BM = { ok(c, m) { if (!c) throw new Error('a lesson before its material: ' + m); return c; }, wait: ms => new Promise(r => __realSetTimeout(r, ms || 80)), txt: e => e.textContent.replace(/\\s+/g, ' ').trim(),
          fits(what) { const w = document.documentElement.scrollWidth; BM.ok(w <= innerWidth, what + ' is wider than the window: ' + w + ' in ' + innerWidth); return what; },
          sit() { S.settings.goal = 'free'; go('rev'); let n = 0; while (TS.on && TS.cur && TS.kind !== 'read' && n < 500) { const k = TS.kind; tmSitReveal(); tmSitKey(k === 'new' ? 1 : 3); __tick(8000); n++; } if (TS.cur) tmSitFinish(); return n; },
          async end() { go('rev'); if (TS.cur) tmSitFinish(); await BM.wait(); },
          offer: t => [...document.querySelectorAll('#vRev .offers .orow')].find(x => x.textContent.includes(t)),
          empty(l) { SENTENCES.s = SENTENCES.s.filter(r => r[3] !== l || String(r[4]).startsWith('c:')); SNX = null; LISTENING.items = LISTENING.items.filter(x => x.L !== l); PAIRS.forEach(p => { p.q = p.q.filter(q => q.l !== l); });
            WORDS.filter(w => w.l === l).forEach(w => { delete USAGE[w.id]; }); } };
        await snLoad(); await lsLoad(); await usLoad(); go('home'); BM.l = shLesson(); BM.ok(bookOf(BM.l) === 3 && lnInBook(BM.l) >= 9, 'the class is not on a late lesson of Book 3: ' + lnLabel(BM.l));
        for (let l = BM.l; l <= MAX_LN; l++) BM.empty(l); BM.last = snLive(); BM.ok(BM.last > 0 && BM.last < BM.l, 'the latest lesson with sentences is not an earlier one'); return [lnLabel(BM.l), lnLabel(BM.last)]`, noShot: true },
    { name: 'the-sentences-menu', js: `go('drill'); startDrill('sn'); await BM.wait(); const out = [];
        for (const mode of ['build', 'fill', 'hear', 'say', 'tran']) { SN.mode = mode; SN.scope = 'week'; renderDrill(); const t = BM.txt(document.getElementById('vDrill')), b = document.querySelector('#vDrill .btn.big');
          BM.ok(t.includes('the rest of ' + lnLabel(BM.last) + '.') && !t.includes('the rest of ' + lnLabel(BM.l) + '.'), mode + ' does not say which lesson the rest comes from: ' + t.slice(-260)); BM.ok(!b.disabled && b.textContent === 'Start · 10 sentences', mode + ' has no round of ten: ' + b.textContent);
          BM.ok(![...document.querySelectorAll('#vDrill .sn-scope button')].some(x => x.textContent.includes(lnLabel(BM.l))), 'a lesson with no sentences can be chosen'); out.push(b.textContent); }
        SN.mode = 'build'; renderDrill(); BM.fits('Sentences'); return out` },
    { name: 'the-phrases-menu', js: `go('drill'); startDrill('usage'); await BM.wait(); const o = [...document.querySelectorAll('#vDrill .lpick select')[1].options].map(x => +x.value);
        BM.ok(o.length && !o.includes(BM.l) && o.every(l => usLessonWords(l).length), 'Phrases lists a lesson that has none: ' + o.map(lnLabel)); BM.ok(o.includes(UQ.ln) && UQ.ln < BM.l, 'Phrases did not open on the latest lesson that has some: ' + lnLabel(UQ.ln)); BM.fits('Phrases'); return o.map(lnLabel)` },
    { name: 'the-end-of-the-day', js: `BM.sit(); await BM.wait(); const two = BM.offer('Two sentences'), one = BM.offer('One listening'); BM.ok(document.querySelector('#vRev .offers'), 'the day did not end on its offers');
        BM.ok(one && !/Lesson/.test(one.textContent), 'One listening names a lesson it does not play: ' + (one && BM.txt(one)));
        const pick = snTwoPick(); BM.ok(!!two === pick.length > 0, 'Two sentences is offered with none to give, or not offered with some'); if (two) BM.ok(BM.txt(two).includes('with ' + snTwoOf(pick)), 'Two sentences says other words than it gives: ' + BM.txt(two));
        two && two.scrollIntoView(); BM.fits('the end of the day'); return [two && BM.txt(two), BM.txt(one), snTodayIds().length, snTodayIds().slice(0,8).map(id=>byId[id].t+byId[id].l), pick.length]` },
    { name: 'a-file-that-comes-late', js: `const ready = window.snReady, load = window.snLoad; let asked = []; const hold = () => { asked = []; window.snReady = () => false; window.snLoad = () => new Promise(r => asked.push(r)); }, come = () => { BM.ok(asked.length, 'nobody asked for the file'); window.snReady = ready; window.snLoad = load; asked.forEach(r => r(true)); };
        await BM.end(); hold(); tmSitRender(); BM.ok(!BM.offer('Two sentences'), 'offered before the file is here'); const more = document.querySelector('#vRev .offers-more'); if (more) more.open = true; come(); await BM.wait(); BM.ok(!more || document.querySelector('#vRev .offers-more').open, 'the rest of the offers closed by itself when the file came');
        hold(); tmSitRender(); revOld(); await BM.wait(); const card = document.getElementById('vRev').innerHTML; BM.ok(dueCount() > 0 && !TS.on && !document.querySelector('#vRev .offers'), 'the older books did not open'); come(); await BM.wait(); BM.ok(document.getElementById('vRev').innerHTML === card, 'the end of the day was drawn over a card of the older books');
        go('home'); await BM.end(); BM.ok(document.querySelector('#vRev .offers'), 'the end of the day did not come back'); return !!more`, noShot: true },
    { name: 'the-short-phrases', js: `drillScope = 'lesson'; drillLesson = BM.l; const l = usNear(BM.l); BM.ok(l < BM.l && usLessonWords(l).length, 'no earlier lesson with phrases'); tcStart('phr'); await BM.wait();
        BM.ok(view === 'drill' && drillMode === 'tcoach' && TC.kind === 'phr' && TC.list.length === 10, 'Ten short phrases does not start on a lesson without phrases'); BM.ok(TC.list.every(id => byId[id.split(':')[1]].l === l), 'a phrase of another lesson than the latest with phrases');
        const said = BM.txt(document.getElementById('toastHost')); BM.ok(said.includes('Phrases from ' + lnLabel(l)), 'it does not say whose phrases they are: ' + said); tcExit(); return said`, noShot: true },
    { name: 'none-to-give', js: `const all = SENTENCES.s; SENTENCES.s = []; SNX = null; tmSitRender(); BM.ok(document.querySelector('#vRev .offers') && !BM.offer('Two sentences'), 'Two sentences is offered with no sentence in the app');
        go('drill'); startDrill('sn'); SN.scope = 'week'; renderDrill(); const b = document.querySelector('#vDrill .btn.big'), t = BM.txt(document.getElementById('vDrill')); BM.ok(b.disabled && !/the rest of/.test(t), 'Sentences promises the rest of a lesson with none in the app'); SENTENCES.s = all; SNX = null; renderDrill(); return b.textContent`, noShot: true },
    { name: 'two-that-are-given', js: `SENTENCES.s.push(...Array.from(snTodayIds()).slice(0, 2).map(id => ['我 喜歡 ' + dcHead(byId[id].t) + ' 。', 'wǒ', 'a sentence made for this test', BM.l, id, '', '', '', 0])); SNX = null; await BM.end(); const two = BM.offer('Two sentences'); BM.ok(two && /with today’s words · 1 minute/.test(two.textContent), 'today’s words have sentences and are not offered: ' + (two && BM.txt(two)));
        two.querySelector('button').click(); await snLoad(); await BM.wait(); BM.ok(view === 'drill' && SN.R && SN.R.qs.length === 2 && SN.R.qs.some(q => SN.today.has(q.s.key)), 'the offer did not start two sentences with today’s words'); const r = SN.R.qs.map(q => q.mode); snExit(); return r`, noShot: true },
    { name: 'the-mock-test', js: `const e = tmGet().lessons[BM.l]; while (tmNum(e.test) - tmNum(tmToday()) > 1) { const d = new Date(__now() + 86400000); d.setHours(9, 30, 0, 0); __setNow(d.getTime()); tmDayTurn(); BM.sit(); }
        const pats = GRAMMAR[BM.l]; BM.ok(pats && pats.length, 'the lesson has no patterns to take away'); GRAMMAR[BM.l] = []; await BM.end(); let m = BM.offer('Mock test'); BM.ok(m && !/patterns/.test(m.textContent), 'the mock test promises patterns the lesson does not have: ' + (m && BM.txt(m))); const without = BM.txt(m);
        /* the next thing ahead is Today's first card, which says no more than "Mock test"; a test behind a 聽寫 is a row, which says what comes in it */
        const ev = { day: e.test, kind: 'test', l: BM.l, ids: tmM().lessons.find(x => x.l === BM.l).sets.flatMap(x => x.ids) }, row = () => homeEvRow(ev, tmToday()).match(/title="([^"]*)"/)[1];
        BM.ok(row() === 'a mock test: the lesson’s weakest words', 'Today promises the patterns: ' + row());
        GRAMMAR[BM.l] = pats; BM.ok(/then its patterns$/.test(row()), 'a lesson with patterns does not say they come too: ' + row());
        await BM.end(); m = BM.offer('Mock test'); BM.ok(/then the lesson’s patterns/.test(m.textContent), 'the end of the day does not say the patterns come too'); tmSitRender(); m = BM.offer('Mock test'); m.scrollIntoView(); BM.fits('the end of the day before the test'); return without` }] },

  /* The move to the ladder. A deck from before v69 with Book 3 words marked ✓ and ★ and one graded by FSRS: each gets its
     rung, the copy of the deck taken first is whole, and not one card of another book, nor any read card, has changed. */
  { name: 'term-migrate', sizes: ['phone'], at: Date.parse('2026-12-10T18:30:00+08:00'),
    local: { ...unlinked, shida_b1_fsrs_v2: altered([], S => { const ids = ['w1232', 'w1233', 'w1238', 'w1250', 'w1243'], at = Date.parse('2026-12-02T10:00:00+08:00');
      ids.forEach((w, i) => { const m = i === 2 || i === 3; ['rec', 'prod'].forEach(k => { S.cards[w + ':' + k] = i === 4 ? { st: 'rev', S: 2.4, D: 5.1, due: at + 3 * DAY, last: at, reps: 3, lapses: 0, days: 2 }
        : { st: 'rev', S: m ? 90 : 21, D: m ? 3 : 4, due: at + (m ? 88 : 21) * DAY, last: at, reps: 1, lapses: 0, days: 99, known: 1, ...(m ? { mastAt: at } : {}) }; }); });
      S.cards['w1260:rec'] = {}; S.cards['w1260:prod'] = {}; S.hard.push('w1260'); }) }, steps: [
    { name: 'moved', js: `await cpMove(); if (localStorage.getItem('zika_pre_v69')) throw new Error('term: the copy from before is still beside the deck'); const before = JSON.parse(await cpGet('pre:v69')); let changed = [], same = 0;
        for (const k in before.cards) { if (JSON.stringify(before.cards[k]) === JSON.stringify(S.cards[k])) same++; else changed.push(k); }
        const bad = changed.filter(k => !(k.endsWith(':prod') && tmHas(k.split(':')[0])));
        if (bad.length) throw new Error('term: the migration changed cards it must not touch: ' + bad.slice(0, 5));
        if (Object.keys(before.cards).length !== Object.keys(S.cards).length) throw new Error('term: the migration added or removed cards');
        if (before.settings._v69 || !S.settings._v69) throw new Error('term: the flag is not set once');
        return [changed.map(k => k + ' → rung ' + S.cards[k].t.r + ' due ' + S.cards[k].t.d), same, !!S.term, S.term.since, S.settings.curLesson, confOf('w1232'), confOf('w1238'), confOf('w1243'), confOf('w1260')]` },
    { name: 'today', js: `go('home'); const p = tmNow(); return [p.total, p.due.length, p.fresh.length, p.fresh.slice(0, 3).map(x => byId[x.id].t)]` },
    { name: 'open-again', reload: true },
    { name: 'not-twice', js: `const again = JSON.parse(await cpGet('pre:v69')); return [!!again.settings._v69, S.cards['w1232:prod'].t]`, noShot: true }] },

  /* ---- v70: one word, one record ---- */
  /* Every graded write is the same event: a 聽寫 drill, a rehearsal, the day's set. The first of a day moves the rung
     and takes the word out of the day's set; a later one changes nothing unless it is a miss, which drops it. The write
     card's front is the pinyin, the meaning one tap away and capping the grade at ~. Then each tab opens where it
     should, and the older books never serve more than their cap on any day of a simulated March. */
  { name: 'one-record', fixture: 'deck', local: unlinked, sizes: ['phone', 'tablet', 'upright'], at: Date.parse('2026-12-01T09:30:00+08:00'), steps: [
    { name: 'today', js: `
        window.O = { ok(c, msg) { if (!c) throw new Error('one-record: ' + msg); return c; }, t(id) { return JSON.stringify((S.cards[id + ':prod'] || {}).t || null); },
          inSet(id) { const p = tmNow(); return p.due.concat(p.fresh, p.pend, p.again).some(x => x.id === id); },
          write(id, g) { drillRun('dict', [id], 'one word'); dq.state = 'reveal'; renderDrill(); drillGrade(g); },
          next() { const d = new Date(__now() + 86400000); d.setHours(9, 30, 0, 0); __setNow(d.getTime()); tmDayTurn(); go('home'); return tmToday(); },
          sit() { S.settings.goal = 'free'; go('rev'); let n = 0; while (TS.on && TS.cur && n < 500) { const k = TS.kind; tmSitReveal(); tmSitKey(k === 'new' ? 1 : 3); __tick(8000); n++; } go('home'); return n; } };
        go('home'); const p = tmNow(); O.ok(p.fresh.length > 1, 'nothing new on the first day of the set'); window.O.w = p.fresh[0].id; window.O.n0 = p.left;
        return [p.day, p.total, p.fresh.length, byId[O.w].t, SYNC.code]`, noShot: true },
    { name: 'the-write-card-front', js: `go('rev'); const st = document.querySelector('#vRev .stage'), w = byId[TS.cur];
        O.ok(st.querySelector('.pyline.wfront'), 'the write card does not show the pinyin'); O.ok(!st.textContent.includes(w.m), 'the meaning is on the front before it was asked for');
        O.ok(!st.textContent.includes(w.t.split('（')[0]), 'the word is on the question side');
        return [TS.kind, st.querySelector('.pyline').textContent, [...st.querySelectorAll('.link')].map(e => e.textContent)]` },
    { name: 'meaning-caps-the-grade', js: `tmSitPeek(); if (TS.kind !== 'new') tmSitReveal(); const b = [...document.querySelectorAll('#vRev .grades button')].map(x => x.textContent.trim());
        O.ok(document.querySelector('#vRev .meaning.peeked'), 'the meaning did not appear'); if (TS.kind !== 'new') O.ok(!b.some(x => /Wrote it/.test(x)), 'after the meaning ✓ is still offered: ' + b);
        return [TS.kind, b]` },
    { name: 'a-drill-write', js: `go('home'); const id = O.w, before = O.t(id); O.ok(O.inSet(id), 'the word is not in today\\'s set to start with'); O.write(id, 3);
        const t = JSON.parse(O.t(id)); O.ok(t && t.r === 4 && t.l === tmToday(), 'a ✓ in the 聽寫 drill did not move the rung: ' + O.t(id)); O.ok(!O.inSet(id), 'the word written in a drill is still in today\\'s set');
        O.ok(tmNow().left === O.n0 - 1, 'the day\\'s set did not shrink by one: ' + tmNow().left + ' left, from ' + O.n0); window.O.after = O.t(id);
        return [before, t, tmNow().left, view, drillMode]` },
    { name: 'written-again-counts-once', js: `const id = O.w; O.write(id, 3); O.ok(O.t(id) === O.after, 'a second ✓ the same day moved the rung again');
        rhRun([id], 'again', 'home'); rhMark(id, 3); rhSave(); O.ok(O.t(id) === O.after, 'a rehearsal ✓ the same day moved the rung again'); O.write(id, 2); O.ok(O.t(id) === O.after, 'a ~ after a ✓ the same day changed the word');
        return [O.t(id), RH.saved && RH.saved.n]`, noShot: true },
    { name: 'a-later-miss-drops-it', js: `const id = O.w; O.write(id, 1); const t = JSON.parse(O.t(id)); O.ok(t.r === 1 && t.a === tmToday(), 'a miss after the day\\'s write did not drop the word: ' + O.t(id));
        O.ok(tmNow().again.some(x => x.id === id), 'the missed word is not asked again today'); return [t, tmNow().again.length]`, noShot: true },
    { name: 'first-day-done', js: `const n = O.sit(); O.ok(tmNow().left === 0, 'the day is not done after its sitting'); return [n, tmNow().done, JSON.parse(O.t(O.w))]`, noShot: true },
    { name: 'next-day-a-due-word', js: `O.next(); const p = tmNow(), d = p.due.find(x => x.id !== O.w); O.ok(d, 'nothing is due on the second day'); const id = d.id, r0 = tmWordSt(id).r, n0 = p.left;
        O.write(id, 3); const t = JSON.parse(O.t(id)); O.ok(t.r === r0 + 1 && !O.inSet(id) && tmNow().left === n0 - 1, 'a drill ✓ on a due word did not move it one rung and out of the set: ' + JSON.stringify([r0, d, O.t(id), O.inSet(id), n0, tmNow().left]));
        const once = O.t(id); O.write(id, 3); O.ok(O.t(id) === once, 'a second drill ✓ moved it again'); return [byId[id].t, r0, t, tmNow().left]`, noShot: true },
    { name: 'the-crash-course-is-a-write', js: `const p = tmNow(), id = p.fresh.length ? p.fresh[0].id : null; O.ok(id, 'nothing new on the second day'); const n0 = p.left, log0 = JSON.stringify(S.log[dkey(new Date())]);
        const T = mtGet(), keep = { order: T.order, i: T.i }; T.order = [id]; T.i = 0; mtMark('m'); const t = JSON.parse(O.t(id));
        O.ok(t && t.r === 4 && !O.inSet(id) && tmNow().left === n0 - 1, 'a ★ in the crash course on a word of the day\\'s set is not its write: ' + O.t(id));
        mtUndo(); O.ok(O.t(id) === 'null' && O.inSet(id) && tmNow().left === n0 && JSON.stringify(S.log[dkey(new Date())]) === log0, 'undo in the crash course did not take the write back');
        T.order = [id]; T.i = 0; mtMark('r'); const m = JSON.parse(O.t(id)); O.ok(m && m.r === 0, 'a word read but not written is not met today: ' + O.t(id)); mtUndo(); Object.assign(T, keep);
        return [byId[id].t, t, m]`, noShot: true },
    { name: 'the-cap-counts-grades-only', js: `const n0 = oldDoneToday(), id = Object.keys(S.cards).map(k => k.split(':')[0]).find(w => byId[w] && !tmHas(w) && byId[w].l < 20);
        markKnown(id); markMastered(id); O.ok(oldDoneToday() === n0, 'marking a word known used up the older books\\' cap'); return [n0, oldDoneToday(), byId[id].t]`, noShot: true },
    { name: 'the-hint-names-the-word-meant', js: `const ids = tmM().lessons.flatMap(L => L.sets.flatMap(s => s.ids)), hit = ids.map(id => [byId[id].t, byId[id].p, tmHomophone(byId[id])]).filter(x => x[2]);
        O.ok(hit.every(x => !/^not/.test(x[2])), 'a hint reads "not"'); return hit.slice(0, 8)`, noShot: true },
    { name: 'a-due-card-meaning-caps', js: `go('rev'); O.ok(TS.kind !== 'new', 'the second day opens on a new word'); tmSitPeek(); tmSitReveal(); const b = [...document.querySelectorAll('#vRev .grades button')].map(x => x.textContent.trim());
        O.ok(b.length === 2 && !b.some(x => /Wrote it/.test(x)), 'after the meaning the grades are ' + b); return [TS.kind, b]` },
    { name: 'rehearsal-from-today', js: `go('home'); const b = document.querySelector('#vHome .ev.go'); O.ok(b, 'Today has no coming 聽寫 to rehearse'); b.click(); O.ok(drillMode === 'reh' && RH.phase === 'play', 'the coming row did not open the rehearsal'); return [RH.title, RH.ids.length]` },
    { name: 'rehearsal-pinyin', js: `rhShow(); return document.querySelector('#vDrill .rh-stage').textContent.replace(/\s+/g, ' ').trim()` },
    { name: 'rehearsal-marks', js: `RH.phase = 'mark'; rhRender(); RH.ids.slice(0, 3).forEach((id, i) => rhMark(id, [3, 2, 1][i])); return [Object.keys(RH.marks).length, document.getElementById('rhSave').textContent]` },
    { name: 'review-offers', js: `O.sit(); go('rev'); const o = [...document.querySelectorAll('#vRev .offers .orow b')].map(e => e.textContent); O.ok(o.length >= 3 && o.length <= 8 && o.includes('聽寫 rehearsal') && o.includes('Learn again') && document.querySelectorAll('#vRev .offers > .orow').length <= 4, 'the end of a session does not offer the rest: ' + o); O.ok([...document.querySelectorAll('#vRev .sd-two .btn')].map(b => b.textContent).join() === 'Done', 'with nothing left there is more than Done'); return o` },
    { name: 'drill-tab', js: `RH.phase = 'pick'; drillMode = null; dq = null; go('drill'); const n = document.querySelectorAll('#vDrill .dgrid.top4 .dcard').length; O.ok(n === 4, 'the Drill tab shows ' + n + ' tiles, not four'); return [n, drillLesson, tmNearestTest()]` },
    { name: 'grammar-tab', js: `go('gram'); O.ok(gramLesson === shLesson(), 'Grammar did not open on the class lesson'); gramLessonSheet(); const pairs = !!document.querySelector('#shSheet .wp-here'); shClose(); return [gramLesson, pairs]` },   /* v77: the lesson's pairs are in its "…" sheet */
    { name: 'brain-tab', js: `go('brain'); return [brainScope]` },
    { name: 'library-term-lesson', js: `shOpenLesson(31); const d = document.querySelectorAll('#shSheet .lib-wsl .rw .kn2').length; O.ok(d > 0, 'the term rows do not say how long their words have held'); return [d, [...document.querySelectorAll('#shSheet .sacts .btn')].map(b => b.textContent.trim()).slice(0, 4)]` },
    { name: 'catch-up-tab', js: `shClose(); go('catch'); return [catchCount(), tmCrashPlan().waiting]` },
    { name: 'settings-strategy', js: `setOpen('stratCard'); return [...document.querySelectorAll('#stratCard .set-row b')].map(e => e.textContent)` },
    { name: 'older-books-cap-in-march', js: `const out = []; let over = 0; __setNow(Date.parse('2027-02-28T09:30:00+08:00')); tmDayTurn();
        for (let d = 0; d < 31; d++) { O.next(); revOld(); const seen = new Set(); let n = 0; while (cur && n < 400) { seen.add(cur); reveal(); grade(3); __tick(20000); n++; }
          if (seen.size > oldCap()) over++; out.push(tmToday().slice(5) + ' ' + seen.size); go('home'); }
        O.ok(!over, 'the older books served more than ' + oldCap() + ' cards on ' + over + ' days'); return out.join(' · ')`, noShot: true }] },

  /* The same copy when lessons come in: what start-up does to it, and that Lesson 9's first set opens on 19 January by
     itself, with no card, rung or count from before touched on the way (ZIKA_DECK, ZIKA_AT as below). Two ways to get
     there: the app only opened each morning, and every day's set done. */
  ...(process.env.ZIKA_DECK ? ['opened-only', 'every-day-done'].map(way => ({ name: 'real-lesson-9-' + way, sizes: ['tablet'], at: Date.parse(process.env.ZIKA_AT || '2026-12-31T16:00:00+08:00'),
    local: { ...unlinked, shida_b1_fsrs_v2: JSON.stringify((d => { delete d._app; delete d._savedAt; return d; })(JSON.parse(readFileSync(process.env.ZIKA_DECK, 'utf8')))) }, steps: [
    { name: 'started', js: `const raw = ${JSON.stringify(JSON.stringify((d => ({ cards: d.cards, my: d.my, log: d.log, hist: d.hist, hard: d.hard, us: d.us, slip: d.slip, sweeps: d.term.sweeps }))(JSON.parse(readFileSync(process.env.ZIKA_DECK, 'utf8')))))};
        window.R9 = { was: JSON.parse(raw), ok(c, m) { if (!c) throw new Error('real deck: ' + m); return c; },
          same(k, only) { const a = R9.was[k], b = S[k], bad = Object.keys(a).filter(i => JSON.stringify(a[i]) !== JSON.stringify(b[i])), more = Object.keys(b).filter(i => !(i in a)); return { bad: only ? bad.filter(only) : bad, more }; },
          /* the history: a string a day, a digit a word by position (more words, more noughts at its end), and the day's counts; today's is taken again when the app opens */
          past() { const h = R9.was.hist, n = S.hist, t = x => String(x).replace(/0+$/, ''); return h.d.filter((d, i) => { if (d === '2026-12-31') return false; const at = n.d.indexOf(d); return at < 0 || t(n.s[at]) !== t(h.s[i]) || JSON.stringify((h.c || {})[d]) !== JSON.stringify((n.c || {})[d]); }); } };
        R9.ok(!R9.past().length, 'start-up changed the history of ' + R9.past().slice(0, 5).join(' ')); const r = ['cards', 'my', 'log', 'hard', 'us', 'slip'].map(k => [k, R9.same(k)]); for (const [k, x] of r) R9.ok(!x.bad.length && !x.more.length, 'start-up changed ' + k + ': ' + x.bad.concat(x.more).slice(0, 8).join(' '));
        return [Object.keys(R9.was.cards).length, JSON.stringify(R9.was.sweeps), JSON.stringify(S.term.sweeps), WORDS.length]`, noShot: true },
    { name: 'to-the-eighteenth', js: `const rows = []; let early = 0; while (tmToday() < '2027-01-18') { const T = tmGet(), M = tmM(), day = tmToday(), now = Date.now();
          if (${way === 'every-day-done'}) { const p = tmPlan(T, M, S.cards, S.hard, day); p.due.forEach(x => tmGrade(T, M, S.cards, x.id, 3, day, now)); p.fresh.forEach(x => { tmLearn(S.cards, x.id, day, now); tmGrade(T, M, S.cards, x.id, 3, day, now); }); p.pend.forEach(x => tmGrade(T, M, S.cards, x.id, 3, day, now)); QV++; tmRecord(); save(); }
          ${nextMorning} tmDayTurn(); go('home'); const q = tmNow(); early += q.fresh.concat(q.due).filter(x => x.l >= 39).length; rows.push(q.day.slice(5) + ' ' + q.total); }
        R9.ok(!early, early + ' words of Lesson 9 or later were asked for before the 19th'); return rows.join(' · ')`, noShot: true },
    { name: 'the-nineteenth', js: `${nextMorning} tmDayTurn(); go('home'); const p = tmNow(), f = p.fresh.filter(x => x.l === 39), late = p.fresh.concat(p.due).filter(x => x.l > 39).length;
        R9.ok(p.day === '2027-01-19' && f.length > 0 && !late, 'Lesson 9\\'s first set does not open on ' + p.day + ': ' + f.length + ' new, ' + late + ' of later lessons');
        const c = R9.same('cards', ${way === 'every-day-done'} ? k => !(k.endsWith(':prod') && tmHas(k.split(':')[0])) : null), m = R9.same('my'); R9.ok(!c.bad.length && !m.bad.length, 'a card from before has moved: ' + c.bad.concat(m.bad).slice(0, 8).join(' '));
        R9.ok(!c.more.some(k => byId[k.split(':')[0]].l >= 39), 'a card of Lesson 9 exists before he has started it');
        R9.ok(!R9.past().length, 'the history of ' + R9.past().slice(0, 5).join(' ') + ' has changed'); for (const k of ['hard', 'us', 'slip']) { const x = R9.same(k); R9.ok(!x.bad.length, k + ' has changed: ' + x.bad.slice(0, 5).join(' ')); }
        return [p.day, p.total, p.rolled, f.map(x => byId[x.id].t).join(' '), Object.keys(R9.was.cards).length + ' cards from before, ' + c.more.length + ' new', JSON.stringify(S.my.w['ucqku6u7l-3'] || null)]` }] })) : []),

  /* A copy of a real deck, when one is named: ZIKA_DECK=/path/to/zika-progress.json node tools/snap.mjs run --only term-real …
     The file is only read; the scenario shows what that learner's Today, sitting and schedule look like on this release. */
  /* v75: every tab on a copy of his deck, by day and by night, at phone, the iPad on its side and upright: the before and
     after pictures of a design pass (ZIKA_DECK=<copy> node tools/snap.mjs run --only tabs-real --out <folder outside the repo>) */
  ...(process.env.ZIKA_DECK ? [{ name: 'tabs-real', sizes: ['phone', 'tablet', 'upright'], at: Date.parse(process.env.ZIKA_AT || '2026-12-10T19:00:00+08:00'),
    local: { ...unlinked, shida_b1_fsrs_v2: JSON.stringify((d => { delete d._app; delete d._savedAt; d.settings = { ...d.settings, theme: 'light' }; return d; })(JSON.parse(readFileSync(process.env.ZIKA_DECK, 'utf8')))) },
    steps: ['day', 'night'].flatMap(t => [
      ...(t === 'night' ? [{ name: 'to-night', js: `applyTheme('dark')`, noShot: true }] : []),
      ...[['today', 'home'], ['review', 'rev'], ['drill', 'drill'], ['catch-up', 'catch'], ['grammar', 'gram'], ['brain', 'brain'], ['library', 'lib'], ['my-words', 'my'], ['settings', 'set']]
        .map(([n, v]) => ({ name: t + '-' + n, js: `shClose(); go('${v}'); window.scrollTo(0, 0)` }))]) }] : []),
  ...(process.env.ZIKA_DECK ? [{ name: 'term-real', sizes: ['phone', 'tablet', 'upright'], at: Date.parse(process.env.ZIKA_AT || '2026-12-10T19:00:00+08:00'),
    local: { ...unlinked, shida_b1_fsrs_v2: JSON.stringify((d => { delete d._app; delete d._savedAt; return d; })(JSON.parse(readFileSync(process.env.ZIKA_DECK, 'utf8')))) }, steps: [
    { name: 'today', js: `go('home'); const p = tmNow(), kept = await cpGet('pre:v69'), before = JSON.parse(kept || 'null') || { cards: {} }; let bad = 0; for (const k in before.cards) if (JSON.stringify(before.cards[k]) !== JSON.stringify(S.cards[k]) && !(k.endsWith(':prod') && tmHas(k.split(':')[0]))) bad++;
        return { code: SYNC.code, untouched: bad === 0, moved: !!kept, oldCap: oldCap(), oldReady: catchCount(), cards: Object.keys(S.cards).length, total: p.total, due: p.due.length, fresh: p.fresh.length, rolled: p.rolled, lesson: S.settings.curLesson, older: dueCount() }` },
    { name: 'fold', js: `const f = document.querySelector('#vHome details.fold'); f.open = true; f.scrollIntoView()` },
    { name: 'sitting', js: `go('rev'); return [TS.kind, byId[TS.cur].t, lnLabel(byId[TS.cur].l)]` }, { name: 'answer', js: `tmSitReveal()` },
    { name: 'library', js: `shOpenLesson(31)` }, { name: 'settings', js: `setOpen('termCard')` },
    { name: 'catch-up', js: `go('catch')`, noShot: true }, { name: 'older-books', js: `revOld(); return [TS.on, cur, rq.learn.length, rq.rev.length]` },
    /* v71: the TOCFL map on that deck */
    { name: 'tocfl', js: `brainView = 'tocfl'; go('brain'); const L = lvLevels(5), c = lvCoreMeter();
        return { levels: [1, 2, 3, 4, 5].map(l => [l, L[l].n, L[l].w, L[l].r, L[l].m, L[l].a, L[l].g].join('/')), core: [c.n, c.w, c.r, c.m, c.g].join('/'), my: Object.keys(myDeck().w).length, code: SYNC.code }` },
    { name: 'tocfl-level-1', js: `lvLevelOpen(1)` }, { name: 'tocfl-lessons', js: `shClose(); [...document.querySelectorAll('#vBrain .card')].find(c => /NTNU/.test(c.textContent)).scrollIntoView()` },
    /* v74: his class words installed on that deck: the migration twice, the list loaded and opened, entries opened: My words, the cards and Today's numbers as they were */
    { name: 'class-words', js: `const my = JSON.stringify(myDeck()), cards = JSON.stringify(S.cards), p0 = tmNow(), left = (tmNow().left + tmNow().again.length);
        delete S.settings._v74; bootMigrate(); bootMigrate(); await cwLoad(); go('my'); cwShow(); const r = cwIdx().list.find(x => x.cid), q = cwIdx().list.find(x => !x.cid); dcOpen(byId[r.cid].t); dcOpen(q.t); dcClose(); myBack(); go('home');
        const p = tmNow(), d = myDeck(), own = Object.keys(d.w).filter(id => !d.w[id].cls && cwOf(d.w[id].t) && !cwOf(d.w[id].t).cid).map(id => d.w[id].t);
        return { nothingLeft: !left, myUnchanged: JSON.stringify(myDeck()) === my, cardsUnchanged: JSON.stringify(S.cards) === cards, today: [p0.total, p.total, p0.left, p.left], classWords: cwIdx().list.length, hisOwnThatAreClassWords: own, classIntake: S.settings.classIntake }` },
    { name: 'from-class', js: `go('my'); cwShow()` }] }] : []),

  /* the whole app under random use, with days passing */
  /* v71: the Core 1000's gap words come into My words a few at a tap (v92: whenever he asks, never by themselves), and
     never touch the day's plan; the TOCFL map, a category, its drill, the chips, the dates */
  { name: 'core-1000', fixture: 'deck', local: unlinked, sizes: ['phone', 'tablet', 'upright'], at: Date.parse('2026-12-01T09:30:00+08:00'), steps: [
    { name: 'before-the-set', js: `
        window.C = { ok(c, msg) { if (!c) throw new Error('core-1000: ' + msg); return c; },
          core() { const d = myDeck(); return Object.keys(d.w).filter(id => d.w[id].core !== undefined); },
          today() { const d = myDeck(), t = tmToday(); return Object.keys(d.w).filter(id => d.w[id].cd === t); },
          sit() { S.settings.goal = 'free'; go('rev'); let n = 0; while (TS.on && TS.cur && n < 500) { const k = TS.kind; tmSitReveal(); tmSitKey(k === 'new' ? 1 : 3); __tick(8000); n++; } go('home'); return n; },
          next() { const d = new Date(__now() + 86400000); d.setHours(9, 30, 0, 0); __setNow(d.getTime()); tmDayTurn(); go('home'); return tmToday(); },
          course: new Set(WORDS.flatMap(w => [w.t, w.t.split('（')[0]])) };
        S.settings.classIntake = 0;   /* the class words have their own scenario (class-words) */
        go('home'); const p = tmNow(); C.ok(p.left > 0, 'nothing is waiting to be written'); go('my');
        C.ok(C.core().length === 0, 'Core 1000 words are in My words before he asked');
        return [p.day, p.total, p.left, S.settings.coreIntake, tmGet().tocfl, tmGet().tocflReg]`, noShot: true },
    { name: 'the-day-written', js: `const n = C.sit(), p = tmNow(); C.ok((tmNow().left + tmNow().again.length) === 0, 'something is left to write'); window.C.total = p.total; window.C.done = p.done; go('my'); C.ok(C.today().length === 0, 'words came in by themselves'); return [n, p.total, p.done]`, noShot: true },
    { name: 'five-at-a-tap', js: `go('rev'); const b = [...document.querySelectorAll('#vRev .sd-new button')].find(x => /5 Core 1000 words/.test(x.textContent)); C.ok(b, 'the end of a session does not offer the Core 1000'); b.click(); go('my'); const ids = C.today(), d = myDeck();
        C.ok(ids.length === 5, 'took ' + ids.length + ' Core 1000 words, not 5');
        C.ok(ids.every(id => !C.course.has(d.w[id].t)), 'a course word was copied into My words');
        C.ok(ids.every(id => (d.w[id].g || []).includes('tcore')), 'a Core 1000 word is not in its topic');
        const p = tmNow(); C.ok(p.total === C.total && p.left === 0 && p.done === C.done, 'Today set changed: ' + [p.total, p.left, p.done]);
        return ids.map(id => d.w[id].t + ' ' + d.w[id].p + ' · ' + d.w[id].m)` },
    { name: 'no-more-by-themselves', js: `renderMy(); go('home'); go('my'); C.ok(C.today().length === 5, 'more came in without a tap'); return C.core().length`, noShot: true },
    { name: 'no-listen-card-today', js: `myStart('tcore'); let n = 0, lis = 0; while (MY.cur && n < 40) { if (MY.cur.endsWith(':lis')) lis++; myReveal(); myGrade(3); n++; }
        C.ok(lis === 0, 'a listening card came the day its word came in'); myStop(); const p = tmNow(); C.ok(p.total === C.total && p.left === 0, 'Today set changed'); return n`, noShot: true },
    { name: 'next-day-none', js: `myStop(); S.settings.coreIntake = 0; save(); const day = C.next(); C.sit(); go('rev'); C.ok(!/Core 1000 words/.test(document.getElementById('vRev').textContent), 'a button for no words'); go('my'); C.ok(C.today().length === 0, 'words came in by themselves'); return [day, C.core().length]`, noShot: true },
    { name: 'next-day-five', js: `S.settings.coreIntake = 5; save(); const day = C.next(); go('my'); C.ok(C.today().length === 0, 'words came in by themselves'); C.ok((tmNow().left + tmNow().again.length) > 0, 'nothing waits on this day'); lvCoreShow(); const b = document.querySelector('#vMy .lv-take'); C.ok(b, 'no button in the list'); b.click(); myBack(); const ids = C.today(), rows = lvIdx().rows, d = myDeck();
        C.ok(ids.length === 5, 'took ' + ids.length);
        const ranks = C.core().map(id => rows[d.w[id].core].rk); C.ok(ranks.every((r, i) => !i || r >= ranks[i - 1]), 'not most frequent first');
        return [day, C.core().length, ranks.slice(0, 10)]`, noShot: true },
    { name: 'a-listen-card', js: `C.total = tmNow().total; C.left = tmNow().left; myStart('tcore'); let n = 0; while (MY.cur && !MY.cur.endsWith(':lis') && n < 40) { myReveal(); myGrade(3); n++; }
        C.ok(MY.cur && MY.cur.endsWith(':lis'), 'no listening card'); const st = document.querySelector('#vMy .stage');
        C.ok(!st.textContent.includes(myWord(MY.cur).t), 'the listening card shows the word on its front');
        return [n, MY.cur.split(':')[1], st.querySelector('.mtag').textContent]` },
    { name: 'a-listen-answer', js: `myReveal(); const p = tmNow(); C.ok(p.total === C.total && p.left === C.left, 'the day plan changed'); return document.querySelector('#vMy .stage .bigzh').textContent` },

    { name: 'brain-tocfl', js: `brainView = 'tocfl'; go('brain'); const t = document.getElementById('vBrain').textContent;
        C.ok(/Core 1000/.test(t) && /TBCL levels 1–5/.test(t) && /TOCFL · listening and reading/.test(t), 'the TOCFL view is missing a part');
        const f = lvIdx().list.flatMap(r => r.f); C.ok(new Set(f).size === f.length, 'a word is counted twice in the levels');
        const c = lvCoreMeter(); return [c.n, c.w, c.r, c.m, c.g]` },
    { name: 'brain-level-2', js: `lvLevelOpen(2); const P = lvLevelLists(2), n = Object.values(P).reduce((a, x) => a + x.length, 0); C.ok(n === lvLevels(5)[2].n && document.querySelector('#shSheet .br-list .rw'), 'level 2 does not list its words'); return ['w', 'r', 'm', 'a', 'g'].map(k => P[k].length)` },   /* v77: a level's words are a sheet */
    { name: 'brain-categories', js: `lvBrKinds(); return document.querySelectorAll('#shSheet .lvcat').length` },   /* v77: the kinds of word are behind a row */
    { name: 'category-sheet', js: `lvCatOpen('time-words'); const m = document.getElementById('shSheet'); C.ok(m.style.display === 'flex', 'no sheet');
        return [m.querySelectorAll('.lvrow').length, m.querySelector('.small.muted').textContent, !!m.querySelector('.btn.big')]` },
    { name: 'category-drill', js: `lvCatDrill('time-words'); C.ok(drillScope === 'cat' && dq && dq.qs.length, 'the category drill did not start');
        const ws = drillWords(); C.ok(new Set(ws.map(w => w.t)).size === ws.length, 'a word twice in the category drill'); return [drillMode, dq.qs.length, ws.length]` },
    { name: 'category-drill-done', js: `dq.i = dq.qs.length; renderDrill(); const b = [...document.querySelectorAll('#vDrill .btn')].find(x => /聽寫 rehearsal/.test(x.textContent)); C.ok(b, 'no rehearsal offered'); return b.textContent` },
    { name: 'category-rehearsal', js: `[...document.querySelectorAll('#vDrill .btn')].find(x => /聽寫 rehearsal/.test(x.textContent)).click(); return document.getElementById('vDrill').textContent.slice(0, 160)` },
    { name: 'my-words-chips', js: `drillScope = 'lesson'; go('my'); lvCoreShow(); myFilterSheet(); const groups = [...document.querySelectorAll('#shSheet .fgroup')].map(g => g.querySelector('.lab').textContent + ' ' + g.querySelectorAll('.fopts button').length);
        C.ok(groups.some(g => /^Kind of word [1-9]/.test(g)) && groups.some(g => /^Part of speech( · what these are)? [1-9]/.test(g))   /* v78: the heading leads to the guide */, 'no kinds of word or parts of speech in the filter: ' + groups); shClose();
        lvCoreOpen('in'); const row = document.querySelector('#lvCoreList .rw.mw'); C.ok(row, 'no Core 1000 word under In My words'); row.click(); C.ok(document.querySelector('#shSheet .lvc'), 'no level chip in the word sheet'); shClose(); return groups` },
    { name: 'library-chips', js: `go('lib'); libSetView('words'); libFilterSheet(); const g = [...document.querySelectorAll('#shSheet .fgroup')].find(x => x.querySelector('.lab').textContent === 'Kind of word'); C.ok(g && g.querySelectorAll('button').length === lvCats().filter(c => c.x !== 'pos').length, 'the Filter sheet does not offer the kinds of word');
        const out = (LESSON_WORDS[31] || []).slice(0, 12).map(w => { libWordSheet(w.id); const c = document.querySelector('#shSheet .lib-ws .lvc'); return c ? c.textContent : ''; }).filter(Boolean); C.ok(out.length, 'no level chip in the sheet of a word'); shClose(); libSetView('lessons'); return out.slice(0, 6)` },
    { name: 'dictionary-chip', js: `dcOpen('學生'); return (document.querySelector('.dc-head .lvc') || {}).textContent` },
    { name: 'settings-dates', js: `dcClose(); setOpen('aboutCard'); C.ok(/CC BY 4.0/.test(document.getElementById('aboutCard').textContent), 'no credit in About'); setOpen('termCard'); const t = document.getElementById('termCard'); C.ok(t.querySelector('[aria-label="TOCFL test first day"]').value === '2027-05-15', 'no TOCFL date');
        return [...t.querySelectorAll('input[aria-label^="TOCFL"]')].map(i => i.value)` },
    { name: 'today-in-march', js: `__setNow(Date.parse('2027-03-10T09:30:00+08:00')); tmDayTurn(); go('home'); const c = document.querySelector('#vHome .coming');
        C.ok(/TOCFL registration opens/.test(c.textContent), 'the registration is not on Today 30 days out'); return c.textContent.replace(/ +/g, ' ').slice(0, 200)` }] },

  /* v72: 句子 Sentences. On the fixture deck on the first day of Book 3: the data loads on demand, a round of each of the
     five modes (tiles tapped into order, a wrong order, four choices, typing, 聽一聽, 說一說, 翻一翻 with its other way),
     the day's log, 聽一聽 moving a word on the ladder once and only once, Today's offer once the set is done, the word page
     in the dictionary, the pattern card and Build 5 in Grammar, the 搭配 line on the answer side. */
  { name: 'sentences', fixture: 'deck', local: unlinked, sizes: ['phone', 'tablet', 'upright'], at: Date.parse('2026-12-01T09:30:00+08:00'), steps: [
    { name: 'not-at-start-up', js: `
        window.C = { ok(c, msg) { if (!c) throw new Error('sentences: ' + msg); return c; },
          wait: () => new Promise(r => __realSetTimeout(r, 60)),
          sit() { S.settings.goal = 'free'; go('rev'); let n = 0; while (TS.on && TS.cur && n < 500) { const k = TS.kind; tmSitReveal(); tmSitKey(k === 'new' ? 1 : 3); __tick(8000); n++; } go('home'); return n; },
          next() { const d = new Date(__now() + 86400000); d.setHours(9, 30, 0, 0); __setNow(d.getTime()); tmDayTurn(); go('home'); return tmToday(); },
          answer() { const q = snCur(); if (!q) return; if (q.mode === 'build') { q.words.forEach(w => { const k = q.tiles.findIndex((t, i) => t === w && !q.picked.includes(i)); snTap(k); }); snBuildCheck(); }
            else if (q.mode === 'fill') snPick(q.t); else { if (q.state === 'ask') snShow(); snMark(true); } },
          round(mode) { SN.mode = mode; SN.scope = 'week'; snStart(); } };
        C.ok(typeof SENTENCES === 'undefined', 'the sentences were loaded at start-up');
        C.ok(![...document.scripts].some(s => /data\\/sentences\\.js/.test(s.src)), 'data/sentences.js is in the page at start-up');
        return C.sit()`, noShot: true },
    { name: 'menu', js: `go('drill'); C.ok(document.querySelector('#vDrill [onclick*="startDrill(\\'sn\\')"]'), 'no Sentences tile'); startDrill('sn'); await snLoad(); await C.wait();
        C.ok(snReady(), 'the sentences did not load'); const t = document.getElementById('vDrill').textContent;
        C.ok(/排一排/.test(t) && /填一填/.test(t) && /聽一聽/.test(t) && /說一說/.test(t) && /翻一翻/.test(t), 'a mode is missing');
        C.ok(snIdx().list.every(s => s.key.startsWith('c:') || s.L <= shLesson() || !snOk(s)), 'a sentence before its lesson');
        return [snIdx().list.length, snLessons(), snChoose('build', 'week', 10).length]` },
    { name: 'build-tiles', js: `C.round('build'); await C.wait(); const q = snCur(); C.ok(q && q.mode === 'build', 'no build round');
        C.ok(q.tiles.length - q.words.length >= 1, 'no tile that does not belong'); C.ok(SN.R.qs.length === 10, 'a round of ' + SN.R.qs.length);
        const b = document.querySelector('#vDrill .sn-tiles button').getBoundingClientRect(); C.ok(b.height >= 44 && b.width >= 44, 'a tile too small to tap: ' + [b.width, b.height]);
        return [q.s.en, q.tiles]` },
    { name: 'build-right', js: `const q = snCur(); q.words.forEach(w => { const k = q.tiles.findIndex((t, i) => t === w && !q.picked.includes(i)); snTap(k); }); snBuildCheck();
        C.ok(q.ok === true, 'the right order was marked wrong'); C.ok(document.querySelector('#vDrill .sn-model'), 'the sentence is not shown'); return q.mine.join(' ')` },
    { name: 'build-another-right-order', js: `const X = snIdx().list, has = X.filter(s => s.ord.length && snTiles(s).length <= 12), bad = X.filter(s => s.ord.some(o => [...o].sort().join('') !== snTiles(s).map((t, i) => i.toString(36)).sort().join('')));
        C.ok(has.length > 300, 'sentences with another right order: ' + has.length); C.ok(!bad.length, 'an order that is not made of the sentence: ' + (bad[0] || {}).zh);
        const at = SN.R.k, was = SN.R.qs[at], put = words => { const q = SN.R.qs[at] = snQ('build', has[0]); renderDrill(); words(q).forEach(w => snTap(q.tiles.findIndex((t, i) => t === w && !q.picked.includes(i)))); const n = [S.sn.log[dkey(new Date())].n]; snBuildCheck(); return q; };
        let q = put(q => snOrders(q.s)[1]); C.ok(q.ok === true && !document.querySelector('#vDrill .sn-line .no'), 'another right order was marked wrong: ' + q.mine.join('/')); C.ok(/It can also be said like this/.test(document.getElementById('vDrill').textContent), 'it does not say that his is right too');
        q = put(q => { const o = snOrders(q.s)[1].slice(); o.push(o.shift()); return o; }); const right = snOrders(q.s).some(o => o.join('') === q.mine.join('')); C.ok(q.ok === right, 'a wrong order was marked right'); C.ok(right || document.querySelector('#vDrill .sn-line .no'), 'nothing shows what is wrong');
        const out = [has.length, has[0].zh, snOrders(has[0]).slice(1).map(o => o.join(' '))]; SN.R.qs[at] = was; renderDrill(); return out` },
    { name: 'build-extra-tile', js: `const q = snCur(); C.ok(snInOrder(['我', '很', '多', '好'], ['我', '很', '好']).join() === 'true,true,false,true', 'an extra tile marks the rest wrong'); return snInOrder(['我', '很', '多', '好'], ['我', '很', '好'])`, noShot: true },
    { name: 'build-wrong', js: `snNext(); const q = snCur(); q.words.slice().reverse().forEach(w => { const k = q.tiles.findIndex((t, i) => t === w && !q.picked.includes(i)); snTap(k); }); snBuildCheck();
        C.ok(q.ok === snOrders(q.s).some(o => o.join('') === q.mine.join('')), 'a reversed order was marked ' + q.ok); C.ok(q.words.length < 2 || document.querySelector('#vDrill .sn-line .no'), 'what went wrong is not shown'); return [q.ok, q.mine.join(' ')]` },
    { name: 'build-done', js: `while (SN.R.k < SN.R.qs.length) { if (snCur().state !== 'done') C.answer(); snNext(); }
        const t = document.getElementById('vDrill').textContent; C.ok(/\\d+ of \\d+ right/.test(t) && document.querySelector('#vDrill .fr-end'), 'no end of round'); { const e = document.querySelector('#vDrill .fr-end').getBoundingClientRect(); C.ok(e.bottom <= innerHeight + 1, 'the end is longer than the screen: ' + Math.round(e.bottom)); } return t.replace(/\\s+/g, ' ').slice(0, 160)` },
    { name: 'fill-easy', js: `snExit(); startDrill('sn'); SN.hard = false; C.round('fill'); await C.wait(); const q = snCur(); C.ok(q.opts.length === 4 && q.opts.includes(q.t), 'not four choices with the word'); return [q.pre + '＿' + q.post, q.opts]` },
    { name: 'fill-easy-answer', js: `const q = snCur(); snPick(q.t); C.ok(q.ok, 'the right choice was marked wrong'); return q.t` },
    { name: 'fill-hard', js: `snExit(); startDrill('sn'); SN.hard = true; C.round('fill'); await C.wait(); const q = snCur(), i = document.getElementById('snIn'); C.ok(i, 'no box to type in'); C.ok(document.activeElement === i, 'the box is not ready to type in');
        const bx = document.querySelector('#vDrill .fr-foot .btn').getBoundingClientRect(); C.ok(bx.right <= innerWidth && bx.bottom <= innerHeight && bx.top > i.getBoundingClientRect().bottom, 'Check is not in sight under the box: ' + [bx.top, bx.bottom, innerHeight]);
        i.value = q.t; snType();
        C.ok(q.ok, 'the typed word was marked wrong'); SN.hard = false; return q.t` },
    { name: 'hear', js: `snExit(); startDrill('sn'); C.round('hear'); await C.wait(); const q = snCur(); C.ok(q.mode === 'hear' && !document.querySelector('#vDrill .sn-model'), 'the sentence shows before it is asked for'); return q.s.en` },
    { name: 'hear-shown', js: `snShow(); C.ok(document.querySelector('#vDrill .sn-model'), 'the sentence is not shown'); return document.querySelector('#vDrill .sn-model .zh').textContent` },
    { name: 'hear-moves-once', js: `C.next(); C.sit(); C.next(); go('drill'); startDrill('sn'); SN.mode = 'hear'; SN.scope = 'week'; snStart(); await C.wait();
        const q = snCur(), id = q.s.key; C.ok(byId[id] && tmOnLadder(id), 'the first 聽一聽 sentence is not of a word on the ladder: ' + id);
        const before = JSON.stringify(tmWordSt(id)); snShow(); snMark(true); const mid = JSON.stringify(tmWordSt(id));
        C.ok(before !== mid, 'a written sentence did not count as a write');
        const again = snIdx().list.find(s => s.key === id && s !== q.s); SN.R.qs.splice(SN.R.k + 1, 0, snQ('hear', again)); snNext(); snShow(); snMark(true);
        C.ok(JSON.stringify(tmWordSt(id)) === mid, 'the same word moved twice in a day'); return [id, before, mid]`, noShot: true },
    { name: 'say', js: `snExit(); startDrill('sn'); C.round('say'); await C.wait(); const q = snCur(); C.ok(q.mode === 'say' && document.querySelector('#vDrill .sn-model'), 'no sentence to say'); return q.s.zh` },
    { name: 'say-marked', js: `snMark(true); return snLogOf(dkey(new Date()))` },
    { name: 'translate', js: `snExit(); startDrill('sn'); C.round('tran'); await C.wait(); const q = snCur(); C.ok(!document.querySelector('#vDrill .sn-model'), 'the Chinese shows before it is asked for'); C.ok(q.s.alt, 'the first 翻一翻 sentence has no other way'); return q.s.en` },
    { name: 'translate-shown', js: `snShow(); C.ok(document.querySelectorAll('#vDrill .sn-model').length === 2, 'not two ways to say it'); return [...document.querySelectorAll('#vDrill .sn-model .zh')].map(e => e.textContent)` },
    { name: 'the-log', js: `snMark(true); const L = snLogOf(dkey(new Date())); C.ok(L.n === 4 && L.ok === 4, 'the day log is wrong: ' + JSON.stringify(L)); snExit(); startDrill('sn'); return document.querySelector('#vDrill .card').textContent.match(/Today: [^·]*(· \\d+ right first time)?/)[0]` },
    { name: 'today-offer', js: `snExit(); C.sit(); go('rev'); C.ok((tmNow().left + tmNow().again.length) === 0, 'something is left to write'); const b = [...document.querySelectorAll('#vRev .offers .orow')].find(x => /Two sentences/.test(x.textContent))?.querySelector('button');
        C.ok(b, 'the end of a session does not offer the sentences'); C.ok(b.classList.contains('ghost'), 'the offer is a second filled button'); b.click(); await snLoad(); await C.wait();
        C.ok(view === 'drill' && SN.R && SN.R.qs.length === 2, 'the offer did not start two sentences'); return [SN.R.qs.length, SN.R.mode]` },
    { name: 'word-page', js: `snExit(); dcOpen('開學'); await snLoad(); await C.wait(); const p = document.getElementById('dcPage'); C.ok(p && /搭配/.test(p.textContent) && /句子/.test(p.textContent) && /比一比/.test(p.textContent), 'the word page is not in the entry');
        p.scrollIntoView(); return p.textContent.replace(/\\s+/g, ' ').slice(0, 200)` },
    { name: 'pattern-card', js: `dcClose(); go('gram'); gramLesson = 31; gramOpen = { 0: true }; renderGram(); await snLoad(); await C.wait(); const c = document.querySelector('#vGram .sn-pat');
        C.ok(c && /The trap/.test(c.textContent) && c.querySelectorAll('.gsent').length === new Set(GRAMMAR[31][0].s.map(s => s.k)).size + Math.min(1, snFromClass(GRAMMAR[31][0].id).length), 'no pattern card'); c.scrollIntoView(); return c.textContent.replace(/\\s+/g, ' ').slice(0, 200)` },
    { name: 'pattern-card-later', js: `const L = shLesson() + 1; gramLesson = L; gramOpen = { 0: true }; renderGram(); await C.wait(); const c = document.querySelector('#vGram .sn-pat');
        C.ok(!c || !c.querySelector('.sn-src'), 'a later lesson shows sentences of the class'); gramLesson = 31; gramOpen = { 0: true }; renderGram(); await C.wait(); return [L, c ? c.textContent.replace(/\\s+/g, ' ').slice(0, 120) : '']`, noShot: true },
    { name: 'build-five', js: `document.querySelector('#vGram .sn-pat .btn').click(); await C.wait(); C.ok(view === 'drill' && SN.R && SN.R.qs.length === 5 && SN.R.mode === 'build', 'Build 5 did not start five'); C.ok(SN.R.qs.every(q => q.s.g === 'g31-1' || q.s.key === 'g:g31-1'), 'a sentence of another point'); return SN.R.title` },
    { name: 'answer-side', js: `snExit(); C.next(); go('rev'); let n = 0, seen = ''; while (TS.on && TS.cur && n < 200) { tmSitReveal(); const c = document.querySelector('#vRev .sn-collo'); if (c) { seen = c.textContent; break; } tmSitKey(3); __tick(8000); n++; }
        C.ok(seen, 'no 搭配 line on an answer side'); return seen` }] },

  /* v75: one look. The Brain's three bars, the time-lapse (scrub, play, save as picture, the counts it records a
     day), the shelf of the words held two weeks or more by lesson, the sound families (the answer side's line, the family sheet, its drill, keys),
     Settings in five groups, the key line shown once */
  { name: 'one-look', fixture: 'deck', local: unlinked, sizes: ['phone', 'tablet', 'upright'], at: Date.parse('2026-12-11T09:30:00+08:00'), steps: [
    { name: 'brain-bars', js: `
        window.C = { ok(c, msg) { if (!c) throw new Error('one-look: ' + msg); return c; }, wait: (ms) => new Promise(r => __realSetTimeout(r, ms || 60)) };
        brainView = 'chars'; go('brain'); await C.wait();
        const bars = [...document.querySelectorAll('#vBrain .brbar .brbar-h b')].map(b => b.textContent);
        C.ok(bars.length === 2 && bars[0] === 'Core 1000' && /^TOCFL level [1-5]$/.test(bars[1]), 'the two bars: ' + bars.join(', '));
        C.ok(document.querySelector('#vBrain > .card') === document.querySelector('#vBrain .br-held'), 'the Brain does not open on what has held');
        return bars` },
    { name: 'time-lapse', js: `brGo('time'); await C.wait();   /* v77: the time-lapse is a view of its own */
        const sp = tlSpan(), cv = document.getElementById('tlGrid'); C.ok(sp && cv && cv.height > 0, 'no time-lapse grid');
        const c = S.hist.c[dkey(new Date())]; C.ok(c && c.length === 4 && c[0] >= c[1] && c[1] >= c[2], 'counts of today: ' + JSON.stringify(c));
        document.getElementById('tlCard').scrollIntoView(); return { days: sp.z - sp.a, records: S.hist.d.length, counts: c, marks: tlMarks().length }` },
    { name: 'scrub-to-the-start', js: `const sp = tlSpan(); tlGo(sp.a); C.ok(TL.day === sp.a && document.getElementById('tlDate').textContent === tlDayLabel(sp.a), 'scrub'); return document.getElementById('tlDate').textContent + document.getElementById('tlNote').textContent` },
    { name: 'play', js: `const a = TL.day; tlToggle(); for (let i = 0; i < 200 && !(TL.day > a + 1); i++) await C.wait(50); if (TL.play) tlToggle(); C.ok(TL.day > a + 1 && !TL.play, 'play did not move the day'); tlGo(a + 5); return [a, TL.day]   /* as long as it takes: a busy machine paints seldom. Then to one fixed day, so that two recordings agree */` },
    { name: 'save-as-picture', noShot: true, js: `window.__saved = 0; navigator.canShare = () => true; navigator.share = async o => { window.__saved = o.files[0].size; window.__savedName = o.files[0].name; };
        tlSave(); for (let i = 0; i < 200 && !window.__saved; i++) await C.wait(50); C.ok(window.__saved > 2000, 'no picture'); tlGo(tlSpan().z); return [window.__savedName, window.__saved > 2000]` },
    { name: 'shelf', js: `brGo('fam'); const rows = [...document.querySelectorAll('#vBrain .rw')].filter(r => /^B\\d L\\d/.test(r.textContent)); C.ok(rows.length || /has been proved for two weeks yet/.test(document.getElementById('vBrain').textContent), 'no shelf');   /* v77: the shelf is in Families, a row a lesson, its words in the row's sheet */
        if (rows[0]) rows[0].click(); return { lessons: rows.length, chips: document.querySelectorAll('#shSheet .shchip').length, faded: document.querySelectorAll('#shSheet .shchip.faded').length }` },
    { name: 'answer-side-family', noShot: true, js: `const h = anatomyHtml('請'); C.ok(/sound part/.test(h) && h.includes("phOpen('青')"), 'no sound-part line under 請'); return h.length` },
    { name: 'family-sheet', js: `phOpen('青'); await C.wait(); const rows = document.querySelectorAll('#shSheet .phlist .lvrow'); C.ok(rows.length >= 3, 'the 青 family has ' + rows.length); return rows.length` },
    { name: 'family-drill', js: `phDrill('青'); await C.wait(); C.ok(document.querySelectorAll('#shSheet .lvq button').length >= 2 && document.querySelector('#shSheet .qline'), 'no drill');
        document.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true })); await C.wait(); C.ok(document.querySelector('#shSheet .why'), 'the key 1 did not answer'); return PHQ.ok` },
    { name: 'family-drills-hold-still', noShot: true, js: `const fams = [...new Set(BCHARS.map(c => (COMPONENTS[c] || {}).ph).filter(Boolean))].filter(ph => phReadings(phFam(ph)).length >= 2);
        let items = 0, moved = [], blinked = 0;
        for (const ph of fams) { phDrill(ph); await C.wait(5); const card = document.querySelector('#shSheet .modal-card');
          while (PHQ.i < PHQ.qs.length) { const b = document.querySelector('#shSheet .lvq button'), top = b.getBoundingClientRect().top;
            phPick(0); const b2 = document.querySelector('#shSheet .lvq button'); if (Math.abs(b2.getBoundingClientRect().top - top) > 0.5) moved.push(PHQ.qs[PHQ.i].c);
            if (document.querySelector('#shSheet .modal-card') !== card) blinked++;
            PHQ.i++; PHQ.pick = -1; phDrillRender(); if (document.querySelector('#shSheet .modal-card') !== card) blinked++; items++; } }
        shClose(); C.ok(!moved.length && !blinked, 'moved: ' + moved.join(' ') + ' · sheet redrawn ' + blinked + ' times'); return { families: fams.length, items }` },
    { name: 'family-drill-next-by-key', noShot: true, js: `phDrill('青'); await C.wait(); document.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true })); await C.wait(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await C.wait(); C.ok(PHQ.i === 1 && PHQ.pick === -1, 'Enter did not go on'); shClose(); return PHQ.i` },
    { name: 'keys-in-a-drill', noShot: true, js: `localStorage.removeItem('zika_kbh'); delete document.documentElement.dataset.kbh;
        const h = document.createElement('div'); h.className = 'kbh'; h.id = '__kbh'; document.body.appendChild(h); const inp = document.createElement('div'); document.body.appendChild(inp);
        const stop = e => e.stopImmediatePropagation(); document.addEventListener('keydown', stop, true);
        inp.dispatchEvent(new KeyboardEvent('keydown', { key: '3', bubbles: true })); document.removeEventListener('keydown', stop, true); h.remove(); inp.remove();
        C.ok(localStorage.getItem('zika_kbh') === '1', 'a key stopped on the page did not put the key line away'); return true` },
    { name: 'settings-groups', js: `go('set'); await C.wait(); const h = [...document.querySelectorAll('#setList .rw b')].map(x => x.textContent);
        C.ok(h.join('|') === 'You and the term|Study|Sound|Backup and sync|About', 'groups: ' + h.join('|')); return h` },
    { name: 'keys-shown-once', noShot: true, js: `go('rev'); await C.wait(); const had = !!document.querySelector('#vRev .kbh'); C.ok(had, 'no key line in the sitting');
        document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true })); await C.wait();
        C.ok(document.documentElement.dataset.kbh === 'seen' && localStorage.getItem('zika_kbh') === '1', 'the key line is not put away'); return true` },
    { name: 'keys-stay-away', reload: true },
    { name: 'after-reload', noShot: true, js: `if (document.documentElement.dataset.kbh !== 'seen') throw new Error('one-look: the key line came back after a reload'); return true` }] },
  { name: 'class-words', fixture: 'deck', local: unlinked, sizes: ['phone', 'tablet', 'upright'], at: Date.parse('2026-12-11T09:30:00+08:00'), steps: [
    { name: 'not-at-start-up', js: `
        window.C = { ok(c, msg) { if (!c) throw new Error('class-words: ' + msg); return c; },
          wait: () => new Promise(r => __realSetTimeout(r, 60)),
          sit() { S.settings.goal = 'free'; go('rev'); let n = 0; while (TS.on && TS.cur && n < 500) { const k = TS.kind; tmSitReveal(); tmSitKey(k === 'new' ? 1 : 3); __tick(8000); n++; } go('home'); return n; },
          cls() { const d = myDeck(); return Object.keys(d.w).filter(id => d.w[id].cls); },
          urls() { const N = NOTIONLINKS, u = new Set([N.i]); for (const l in N.L) { u.add(N.L[l].p); Object.values(N.L[l].s).forEach(x => u.add(x)); } Object.values(N.g).forEach(x => u.add(x)); return u; },
          hrefs(sel) { return [...document.querySelectorAll((sel || '') + ' .nlink')].map(a => a.getAttribute('href')); } };
        C.ok(typeof CLASSWORDS === 'undefined', 'the class words were loaded at start-up');
        C.ok(![...document.scripts].some(s => /data\\/classwords\\.js/.test(s.src)), 'data/classwords.js is in the page at start-up');
        C.ok(typeof NOTIONLINKS !== 'undefined' && NOTIONLINKS.i, 'the Notion links are not loaded');
        C.ok(S.settings._v74 === 1 && S.settings.classIntake === 5, 'the migration did not set the daily number');
        /* a word of his own that she also used, and one that is only his */
        myAdd('存錢', 'cún qián', 'save money'); myAdd('高爾夫', 'gāo\\'ěrfū', 'golf'); save();
        return [shLesson(), Object.keys(myDeck().w).length]`, noShot: true },
    { name: 'migration-twice', js: `const before = JSON.stringify(S.my), cards = JSON.stringify(S.cards), plan = JSON.stringify(tmNow());
        delete S.settings._v74; delete S.settings.classIntake; bootMigrate(); bootMigrate();
        C.ok(S.settings._v74 === 1 && S.settings.classIntake === 5, 'the migration did not run');
        S.settings.classIntake = 2; bootMigrate(); C.ok(S.settings.classIntake === 2, 'the migration ran a second time'); S.settings.classIntake = 5;
        C.ok(JSON.stringify(S.my) === before, 'the migration touched My words'); C.ok(JSON.stringify(S.cards) === cards, 'the migration touched a card');
        C.ok(JSON.stringify(tmNow()) === plan, 'the migration changed the day set'); return [S.settings._v74, S.settings.classIntake]`, noShot: true },
    { name: 'my-words-card', js: `go('my'); await cwLoad(); await C.wait(); renderMy(); C.ok(cwReady(), 'the class words did not load');
        const card = document.querySelector('#vMy .rw.my-class'); C.ok(card && /From class · \\d/.test(card.textContent), 'no From class row in My words');
        C.ok(C.cls().length === 0, 'class words came in before the day set was done');
        myOwnShow(); const mark = [...document.querySelectorAll('#myList .rw.mw')].find(r => r.textContent.includes('存錢')); C.ok(mark, 'his own class word is not in My own'); mark.click(); C.ok(document.querySelector('#shSheet .cw-m'), 'his own class word has no class mark'); shClose(); myBack();
        C.ok(!myDeck().w[Object.keys(myDeck().w).find(id => myDeck().w[id].t === '存錢')].cls, 'his own word was made a class word');
        return card.textContent.replace(/\\s+/g, ' ').trim()` },
    { name: 'from-class-list', js: `cwShow(); await C.wait(); const v = document.getElementById('vMy'), t = v.textContent;
        C.ok(/From class/.test(t) && v.querySelector('.lvbar') && v.querySelector('.my-head .gearb'), 'no meter or gear to the daily number');
        C.ok(v.querySelector('.cw-les') && v.querySelector('.cw-day') && v.querySelector('.cw-grp'), 'no lesson, day or group headers');
        C.ok(v.querySelectorAll('.cw-les').length >= 3 && v.querySelectorAll('.cw-les .chev').length >= 3, 'not every lesson has its header');
        cwIdx().list.forEach(r => { CW.open[r.l] = true; }); cwListOnly(); const days = [...v.querySelectorAll('.cw-day')].map(d => d.textContent); C.ok(days.length > 3, 'the class days are missing');
        myWordSheet(cwIdx().list.find(x => x.cid).id); C.ok(/course · B\\d L\\d/.test(document.getElementById('shSheet').textContent), 'a course word is not marked as the course\\'s'); shClose();
        C.ok(!/Lesson 0|w\\.l|lesson 3[0-9]/.test(t), 'an internal lesson number is printed');
        const all = cwIdx().list, course = all.filter(r => r.cid); C.ok(course.every(r => !myDeck().w[r.cid]), 'a course word was copied into My words');
        return [all.length, course.length, days.slice(0, 4)]` },
    { name: 'search', js: `CW.q = 'qizhong'; cwListOnly(); const rows = [...document.querySelectorAll('#cwList .rw.mw .zh')].map(r => r.textContent);
        C.ok(rows.includes('期中考'), 'pinyin search without tones did not find 期中考: ' + rows.join(' '));
        CW.q = '🇹🇼'; CW.q = 'popcorn'; cwListOnly(); document.querySelector('#cwList .rw.mw').click(); C.ok(document.querySelector('#shSheet .cw-tw'), 'the Taiwan mark is not shown'); shClose();
        CW.q = ''; cwListOnly(); return rows` },
    { name: 'learn-by-tap', js: `const plan = JSON.stringify(tmNow()), r = cwIdx().list.find(x => !x.cid && !cwMine(x) && x.day); cwLearn(r.id); C.id = r.id;
        const d = myDeck(), w = d.w[r.id]; C.ok(w && w.cls === r.l && w.cd === tmToday() && (w.g || []).includes('tclass'), 'the word did not come into My words as a class word: ' + JSON.stringify(w));
        C.ok(d.tp.find(x => x.id === 'tclass' && x.n === 'From class'), 'no topic From class');
        const q = myQueue(); C.ok(q.fresh[0] === r.id + ':rec', 'the class word is not first among the new cards: ' + q.fresh.slice(0, 3));
        C.ok(!q.fresh.includes(r.id + ':lis') && !q.fresh.includes(r.id + ':prod'), 'a listening or writing card came the day it was learned');
        C.ok(JSON.stringify(tmNow()) === plan, 'learning a class word changed the day set');
        myWordSheet(r.id); C.ok(/in My words/.test(document.querySelector('#shSheet .mw-st').textContent), 'the learned word shows no state'); shClose(); return [r.t, r.p, r.m]` },
    { name: 'learn-a-group', js: `const r = cwIdx().list.find(x => !x.cid && !cwMine(x) && x.day && cwIdx().list.filter(y => y.g === x.g && y.day === x.day && !y.cid && !cwMine(y)).length >= 2);
        const n = cwIdx().list.filter(y => y.l === r.l && y.g === r.g && y.day === r.day && !y.cid && !cwMine(y)).length; const before = C.cls().length;
        cwLearnGroup(r.l, r.day, r.g); C.ok(C.cls().length === before + n, 'Learn all did not take the group: ' + (C.cls().length - before) + ' of ' + n); return [r.g, n]`, noShot: true },
    { name: 'write-it-too', js: `const r = cwIdx().list.find(x => !x.cid && !cwMine(x) && x.p); cwWrite(r.id); C.ok(myOnLadder(r.id), 'Write it too did not put it on the ladder'); return r.t`, noShot: true },
    { name: 'five-at-a-tap', js: `const had = new Set(C.cls()); C.sit(); C.ok((tmNow().left + tmNow().again.length) === 0, 'something is left to write'); go('rev'); C.ok(C.cls().length === had.size, 'class words came in by themselves');
        const plan = tmNow(), b = [...document.querySelectorAll('#vRev .sd-new button')].find(x => /5 class words/.test(x.textContent)); C.ok(b, 'the end of a session does not offer the class words'); b.click(); go('my'); const d = myDeck(), took = C.cls().filter(id => !had.has(id));
        C.ok(took.length === 5, 'took ' + took.length + ' class words, not 5');
        const days = took.map(id => cwIdx().byId[id].day), next = cwWaiting()[0]; C.ok(days.every((x, i) => !i || x <= days[i - 1]) && (!next || next.day <= days[days.length - 1]), 'not the newest class day first: ' + days);
        const p = tmNow(); C.ok(p.total === plan.total && p.left === 0, 'Today set changed');
        const q = myQueue(); C.ok(q.fresh.slice(0, took.length).every(c => c.split(':')[0] in d.w && d.w[c.split(':')[0]].cls), 'class words are not first among the new cards');
        return took.map(id => d.w[id].t + ' · ' + cwIdx().byId[id].day)` },
    { name: 'course-word-mark', js: `myBack(); const r = cwIdx().list.find(x => x.cid && x.m && byId[x.cid] && x.m.toLowerCase() !== byId[x.cid].m.toLowerCase()); dcOpen(byId[r.cid].t); await C.wait();
        const m = document.querySelector('#dcClass .cw-mark'); C.ok(m && /said in class/.test(m.textContent), 'a course word has no class mark'); C.ok(/her meaning/.test(m.textContent), 'her meaning is not beside the book\\'s');
        return [byId[r.cid].t, m.textContent.trim()]` },
    { name: 'class-word-entry', js: `dcClose(); const r = cwIdx().list.find(x => !x.cid && x.s.length && !cwMine(x)); dcOpen(r.t); await C.wait(); const s = document.querySelector('#dcClass .cw-sec');
        C.ok(s && /From class/.test(s.textContent), 'a class word has no class part'); C.ok(s.querySelector('.us-row'), 'her sentences are missing'); C.ok(/Learn/.test(s.textContent) && /Write it too/.test(s.textContent), 'no Learn or Write it too');
        C.ok(!document.querySelector('#dcMy button[onclick="dcAdd()"]'), 'the dictionary offers a second way in');
        const h = C.hrefs('#dcClass'); C.ok(h.length === 1 && h[0] === notionSec(r.l, '新詞') && C.urls().has(h[0]), 'the class word does not link to its 新詞 section: ' + h);
        return [r.t, h[0]]` },
    { name: 'library-search', js: `dcClose(); const r = cwIdx().list.find(x => !x.cid && x.t.length >= 3); go('lib'); libSearch = r.t; renderLib(); await dcIndex(); await C.wait(); libDictPaint(r.t, libPaintTok); await C.wait();
        const t = (document.getElementById('libDict') || {}).textContent || ''; C.ok(/From class/.test(t) && t.includes(r.t), 'the Library search does not find a class word'); libSearch = ''; renderLib(); return r.t` },
    { name: 'pos-chip', js: `go('lib'); libWordSheet((LESSON_WORDS[31] || []).find(w => !isName(w) && lvPosOf(w)).id); await C.wait(); const chip = document.querySelector('#shSheet .lib-ws .lvpos'); C.ok(chip, 'no part of speech in the sheet of a word');
        chip.click(); const sh = document.getElementById('shSheet'); C.ok(sh.style.display === 'flex' && sh.querySelector('.lvposcard'), 'the label did not open its card');
        C.ok(/You know/.test(sh.textContent) && /The rule/.test(sh.textContent) && /It prevents/.test(sh.textContent), 'the card misses a line');
        C.ok(sh.querySelector('.lvrow'), 'the sheet lists no words'); return chip.textContent` },
    { name: 'pos-sheet', js: `shClose(); lvCatOpen('pos-V-sep'); await C.wait(); const sh = document.getElementById('shSheet'), t = sh.textContent;
        C.ok(/Drill this kind/.test(t) && /Which is right/.test(t), 'no Drill this kind or Which is right'); C.ok(sh.querySelectorAll('.btn.big').length === 1, 'more than one filled button');
        C.ok([...sh.querySelectorAll('.lvrow .lvst')].length > 10, 'the words have no state'); return t.replace(/\\s+/g, ' ').slice(0, 160)` },
    { name: 'pos-quiz', js: `lvQuiz('pos-V-sep'); let i = 0; while (LVQ.i < LVQ.qs.length && i < 10) { const q = LVQ.qs[LVQ.i]; lvQuizPick(q.sw ? 1 : 0); C.ok(document.querySelector('#shSheet .why.ok'), 'the right one was not marked right'); LVQ.i++; LVQ.pick = -1; lvQuizRender(); i++; }
        C.ok(LVQ.ok === 5 && /5 \\/ 5/.test(document.getElementById('shSheet').textContent), 'not five of five'); return LVQ.ok` },
    { name: 'pos-quiz-wrong', js: `lvQuiz('pos-Vp'); const q = LVQ.qs[0]; lvQuizPick(q.sw ? 0 : 1); C.ok(document.querySelector('#shSheet .why.bad') && document.querySelector('#shSheet .lvq .right'), 'a wrong pick is not shown with the right one'); return [q.a, q.b]` },
    { name: 'pos-sheets-fit', noShot: true, js: `const out = {}; for (const k of ['pos-N', 'pos-Ph', 'pos-V', 'pos-Vs']) { shClose(); lvCatOpen(k); await C.wait(); const l = document.querySelector('#shSheet .lvlist'); out[k] = l.scrollWidth - l.clientWidth; C.ok(out[k] <= 0, k + ' scrolls sideways by ' + out[k] + 'px'); } shClose(); return out` },
    { name: 'pos-drill', js: `shClose(); lvCatDrill('pos-Vs'); await C.wait(); C.ok(view === 'drill' && drillScope === 'cat', 'Drill this kind did not start recognition on the kind'); return document.querySelector('#vDrill .qtype') ? document.querySelector('#vDrill .qtype').textContent : ''` },
    { name: 'notion-links', js: `go('home'); const u = C.urls(), N = NOTIONLINKS, l1 = 31, all = [];
        const home = C.hrefs('#vHome .hello'); C.ok(home.length === 1 && home[0] === notionLesson(shLesson()), 'Today has no link to the lesson page'); if (bookOf(shLesson()) === 3) all.push(...home);
        go('lib'); libLessonSheet(l1); const lib = [...document.querySelectorAll('#shSheet .sacts a.nl')].map(a => a.getAttribute('href')); shClose(); C.ok(lib.includes(N.L[l1].p), 'no lesson page in the lesson sheet of the Library'); all.push(...lib);
        go('gram'); gramLesson = l1; gramOpen = { 0: true }; renderGram(); await C.wait(); gramLessonSheet(); const gh = C.hrefs('#shSheet'); shClose();   /* v77: the lesson's page is in its "…" sheet */ C.ok(gh.includes(N.L[l1].p), 'no lesson page in the Grammar lesson sheet');
        const gp = C.hrefs('#vGram .gnl'); C.ok(gp.length === 1 && gp[0] === N.g[GRAMMAR[l1][0].id], 'the grammar point does not link to its heading: ' + gp); all.push(...gh, ...gp);
        const cw = byId[(LESSON_WORDS[l1] || []).find(w => !isName(w)).id]; dcOpen(cw.t); await C.wait(); const ce = C.hrefs('#dcSheet .dc-senses'); C.ok(ce.includes(notionSec(l1, '生詞')), 'a Book 3 word does not link to its 生詞 section'); all.push(...ce); dcClose();
        const has = (p, b3) => p.q.some(q => q.l <= wpRange()[1] && p.pts && p.pts[q.a] && GP[p.pts[q.a]] && (!b3 || GP[p.pts[q.a]].l >= 31)); const pr = PAIRS.find(p => has(p, 1)) || PAIRS.find(p => has(p)); C.ok(pr, 'no pair with a grammar point'); wpBegin([pr.k]);
        const qi = WP.qs.findIndex(it => pr.pts[it.q.a]); C.ok(qi >= 0, 'no question with a grammar point'); const it = WP.qs[qi]; WP.i = qi; WP.state = 'done'; WP.chosen = it.opts.indexOf(it.q.a); wpRender();
        const wh = C.hrefs('#vDrill .wp-test'); C.ok(wh.length === 1 && wh[0] === notionGram(pr.pts[it.q.a], GP[pr.pts[it.q.a]].l), 'Which pattern? does not link to the point: ' + wh); if (GP[pr.pts[it.q.a]].l >= 31) all.push(...wh); wpStop();
        const bad = all.filter(h => h && !u.has(h)); C.ok(!bad.length, 'a link not from the file: ' + bad.join(' ') + ' · lib ' + lib.join(' ') + ' · gram ' + gh.join(' ') + ' · entry ' + ce.join(' ')); C.ok(N.L[34] && N.L[35] && notionLesson(35) === N.L[35].p, 'Lessons 4 and 5 do not have their pages'); C.ok(notionGram('g36-1', 36) === N.i && notionLesson(36) === N.i, 'Lesson 6, which has no page yet, does not fall back to the Book 3 index');
        return [home[0], lib.length, gp[0], ce]` },
    { name: 'her-sentence-link', js: `await snLoad(); const f = snIdx().fix.find(x => x.g && snOk(x)); C.ok(f, 'no correction with a grammar point'); const h = snGramLine(f); const m = /href="([^"]+)"/.exec(h);
        C.ok(m && C.urls().has(m[1]) && m[1] === notionGram(f.g, GP[f.g].l), 'a correction does not link to its grammar heading'); return [f.wrong, m[1]]`, noShot: true },
  ] },
  { name: 'listening', fixture: 'deck', local: unlinked, sizes: ['phone', 'tablet', 'upright'], at: Date.parse('2026-12-01T09:30:00+08:00'), steps: [
    { name: 'not-at-start-up', js: `
        window.C = { ok(c, msg) { if (!c) throw new Error('listening: ' + msg); return c; },
          wait: () => new Promise(r => __realSetTimeout(r, 60)),
          key(k, code) { document.dispatchEvent(new KeyboardEvent('keydown', { key: k, code: code || k, bubbles: true })); },
          right(id) { const it = lsItem(id); it.q.forEach((q, k) => lsAnswer(k, q[3])); } };
        C.ok(typeof LISTENING === 'undefined', 'the listening was loaded at start-up');
        C.ok(![...document.scripts].some(s => /data\\/listening\\.js/.test(s.src)), 'data/listening.js is in the page at start-up');
        return shLesson()`, noShot: true },
    { name: 'menu', js: `go('drill'); C.ok(document.querySelector('#vDrill [onclick*="startDrill(\\'listen\\')"]') && document.querySelector('#vDrill [onclick*="startDrill(\\'tocfl\\')"]'), 'no Listening or TOCFL tile');
        startDrill('listen'); await lsLoad(); await C.wait(); C.ok(lsReady(), 'the listening did not load');
        const rows = document.querySelectorAll('#vDrill .ls-row'); C.ok(rows.length >= 8, 'not the lesson items: ' + rows.length);
        C.ok(lsItems().filter(x => x.L && x.L > shLesson()).every(x => !document.querySelector('#vDrill [onclick*="' + x.id + '"]')), 'an item before its lesson');
        const pos = lsItems().flatMap(it => it.q.map((q, qi) => lsOrder(it.id, qi, q[2].length).indexOf(q[3]))), first = pos.filter(p => p === 0).length;
        C.ok(new Set(pos).size === 4 && first < pos.length * 0.4, 'the right choice is shown in one place too often: ' + first + ' of ' + pos.length + ' first');
        return [...rows].map(r => r.textContent.trim()).slice(0, 8)` },
    { name: 'dialogue', js: `const it = lsItems().find(x => x.L === shLesson() && x.k === 'd' && x.n); C.ok(it, 'no dialogue with a new word'); C.id = it.id; lsStart(it.id); lsStop(); renderDrill();
        C.ok(!document.querySelector('#vDrill .ls-text'), 'the text shows before the questions'); C.ok(document.querySelectorAll('#vDrill .ls-q').length === it.q.length, 'the questions are not shown');
        const b = document.querySelector('#vDrill .ls-opts button').getBoundingClientRect(); C.ok(b.height >= 44, 'a choice too small to tap');
        return [it.t, it.q.map(q => q[0])]` },
    { name: 'dialogue-answered', js: `const it = lsItem(C.id); it.q.forEach((q, k) => lsAnswer(k, k ? q[3] : (q[3] + 1) % 4));
        C.ok(document.querySelector('#vDrill .ls-opts .no') && document.querySelector('#vDrill .ls-opts .ok'), 'right and wrong are not shown');
        C.ok(LS.text && document.querySelector('#vDrill .ls-text'), 'the text did not come after the questions');
        const d = S.ls.done[C.id]; C.ok(d && d[0] === it.q.length - 1 && d[1] === it.q.length, 'the score is not kept: ' + JSON.stringify(d)); return d` },
    { name: 'text-line-by-line', js: `const it = lsItem(C.id); C.ok(document.querySelectorAll('#vDrill .ls-line').length < it.l.length, 'the whole text came at once'); lsShowAll();
        C.ok(document.querySelectorAll('#vDrill .ls-line').length === it.l.length, 'show all did not show all'); C.ok(document.querySelector('#vDrill .ls-line .awb'), 'no Sounds wrong on a line');
        LS.playing = true; LS.i = 1; lsPaint(); C.ok(document.querySelector('#vDrill .ls-line.on[data-k="1"]'), 'the line being said is not lit'); LS.playing = false; lsPaint(); return it.l.length` },
    { name: 'tap-a-word', js: `document.querySelector('#vDrill .lsw').click(); C.ok(dcIsOpen(), 'a word did not open its entry'); const t = dcTop(); dcClose(); C.ok(LS.tapped.includes(t), 'the tap was not remembered'); renderDrill();
        C.ok(/Words you tapped/.test(document.getElementById('vDrill').textContent), 'no tapped words at the end'); return t` },
    { name: 'save-new-word', js: `const it = lsItem(C.id), b = document.querySelector('#vDrill .ls-new button'); C.ok(b, 'no + My words on the new word'); b.click();
        C.ok(Object.values(myDeck().w).some(w => w.t === it.n[0]), 'the new word is not in My words'); return [it.n, document.querySelector('#vDrill .ls-new').textContent.trim()]` },
    { name: 'passage', js: `const it = lsItems().find(x => x.L === shLesson() && x.k === 'p'); C.id = it.id; lsStart(it.id); lsStop(); C.right(it.id);
        C.ok(S.ls.done[it.id][0] === it.q.length, 'all right was not counted'); C.ok(/of \\d+ right/.test(document.getElementById('vDrill').textContent), 'no score'); return [it.t, S.ls.done[it.id]]` },
    { name: 'once-more', js: `lsOnce(); C.ok(!document.querySelector('#vDrill .ls-text') && LS.once && LS.playing, 'the text did not hide for once more'); lsStop(); return LS.once`, noShot: true },
    { name: 'keys', js: `LS.once = false; lsStop(); renderDrill(); C.key(' ', 'Space'); C.ok(LS.playing, 'space did not play'); C.key('ArrowLeft'); C.ok(!LS.playing, 'left arrow did not take the line again'); C.key(' ', 'Space'); C.ok(LS.playing, 'space did not play again');
        C.key(' ', 'Space'); C.ok(!LS.playing, 'space did not pause'); return LS.last`, noShot: true },
    { name: 'tocfl-menu', js: `lsExit(); startDrill('tocfl'); await lsLoad(); await C.wait(); const t = document.getElementById('vDrill').textContent;
        C.ok(/does not predict your level/.test(t) && document.querySelector('#vDrill a[href*="tocfl.edu.tw"]'), 'no line on what it is not, or no link to the mock tests'); return t.replace(/\\s+/g, ' ').slice(0, 200)` },
    { name: 'tocfl-reading', js: `tcfStart('r'); await C.wait(); C.ok(T.run && T.run.items.reduce((a, x) => a + x.q, 0) === 20, 'not twenty questions'); C.ok(document.querySelector('#vDrill .tcf-text') && document.getElementById('tcfClock'), 'no text or no clock');
        return [T.run.items.length, document.getElementById('tcfClock').textContent]` },
    { name: 'tocfl-done', js: `const R = T.run; C.first = lsItem(R.items[0].id); R.items.forEach((x, i) => { const it = lsItem(x.id); for (let q = 0; q < x.q; q++) tcfPick(q, i ? it.q[q][3] : (it.q[q][3] + 1) % 4); tcfNext(); });
        C.ok(R.end && R.ok === 20 - R.items[0].q, 'the score is wrong: ' + R.ok); C.ok(document.querySelectorAll('#vDrill .tcf-miss').length === R.items[0].q, 'the missed list is wrong');
        C.ok(S.ls.toc.length === 1 && S.ls.toc[0].ok === R.ok, 'the run is not kept'); const tp = myDeck().tp.find(t => t.n === 'from TOCFL practice'), fresh = (C.first.w || []).filter(t => !['押金'].includes(t));
        C.ok(!fresh.length || (tp && R.saved > 0 && Object.values(myDeck().w).some(w => (w.g || []).includes(tp.id))), 'a missed item put no words in My words');
        return [R.ok, R.n, R.saved, C.first.w]` },
    { name: 'tocfl-listening', js: `T.run = null; renderDrill(); tcfStart('l'); await C.wait(); C.ok(document.getElementById('tcfPlay') && !document.querySelector('#vDrill .tcf-text'), 'the listening set shows its text'); lsStop(); return T.run.items.length` },
    { name: 'class-first', js: `tcfExit(); await snLoad(); const L = shLesson(), s = snChoose('build', String(L), 10); C.ok(s.length && s[0].src === '老師', 'her sentences do not come first in a round for their lesson');
        C.ok(snIdx().list.filter(x => x.src).every(x => x.src === '老師' || x.src === '同學'), 'a sentence with no source'); return s.slice(0, 3).map(x => x.zh)`, noShot: true },
    { name: 'fix-it', js: `startDrill('sn'); await C.wait(); C.ok(/改一改/.test(document.getElementById('vDrill').textContent), 'no Fix it mode'); SN.mode = 'fix'; SN.scope = 'week'; snStart(); await C.wait();
        const q = snCur(); C.ok(q && q.mode === 'fix' && document.querySelector('#vDrill .sn-wrong') && !document.querySelector('#vDrill .sn-right'), 'the wrong version is not shown alone'); return q.s.wrong` },
    { name: 'fix-it-shown', js: `snShow(); C.ok(document.querySelector('#vDrill .sn-right .sn-src'), 'her version is not shown, tagged'); snMark(true); return [...document.querySelectorAll('#vDrill .sn-right .zh')].map(e => e.textContent)` },
    { name: 'grammar-fixes', js: `snExit(); const gid = snIdx().fix.find(f => f.g && f.L === shLesson()).g; go('gram'); gramLesson = shLesson(); gramOpen = {}; (GRAMMAR[gramLesson] || []).forEach((p, i) => { if (p.id === gid) gramOpen[i] = true; }); renderGram(); await C.wait();
        const c = [...document.querySelectorAll('#vGram .sn-pat')].find(x => /Corrected in class/.test(x.textContent)); C.ok(c && c.querySelector('.sn-fixes .no') && c.querySelector('.sn-fixes .ok'), 'no ✗ → ✓ list on ' + gid);
        c.scrollIntoView(); return [gid, c.querySelector('.sn-fixes').textContent.replace(/\\s+/g, ' ').slice(0, 160)]` },
    { name: 'grammar-fix-it', js: `const c = [...document.querySelectorAll('#vGram .sn-pat')].find(x => /Corrected in class/.test(x.textContent)); [...c.querySelectorAll('.btn')].find(b => /改一改/.test(b.textContent)).click(); await C.wait();
        C.ok(view === 'drill' && SN.R && SN.R.mode === 'fix' && SN.R.qs.every(q => q.s.fix), 'Fix it did not start from the card'); return [SN.R.title, SN.R.qs.length]` },
    /* v119: a correction whose reason the class notes give, and its pattern: both under her version, both on the list of his mistakes */
    { name: 'fix-it-says-why', js: `snExit(); const X = SENTENCES.x, L = shLesson(), g = GRAMMAR[L][0].id, n = X.length; await gqLoad(); C.ok(snIdx().fix.every(f => typeof f.why === 'string'), 'a correction without its reason is not one without');
        X.push(['我昨天不去學校', ['我昨天沒去學校', '昨天我沒去學校'], L, g, 'It did not happen, so 沒 and not 不.', 1]); SNX = null; snBegin('fix', [snQ('fix', snIdx().fix[n])], 'week', '', 'gram'); await C.wait(); const t0 = document.getElementById('vDrill').textContent;
        C.ok(!/沒 and not 不/.test(t0) && !t0.includes(gqCond(g)), 'the reason or the condition gives the answer away'); snShow(); const t = document.getElementById('vDrill').textContent;
        C.ok(document.querySelector('#vDrill .sn-why').textContent === 'It did not happen, so 沒 and not 不.' && gqCond(g) && t.includes(gqCond(g)), 'her version came without the reason and the condition'); C.ok(document.documentElement.scrollWidth <= innerWidth, 'it scrolls sideways');
        snMark(false); const r = Object.values(S.mis).find(r => r.w === '我昨天不去學校'); C.ok(r && r.y === 'It did not happen, so 沒 and not 不.' && r.p === g && r.o === 'c', 'not on his list with the reason and the pattern: ' + JSON.stringify(r)); return t.replace(/\\s+/g, ' ')` },
    { name: 'the-card-says-why', js: `snExit(); const L = shLesson(), g = GRAMMAR[L][0].id; go('gram'); gramView = 'lesson'; gramLesson = L; gramOpen = { 0: true }; renderGram(); await C.wait(); const c = document.querySelector('#vGram .sn-fixes'); C.ok(c && /It did not happen, so 沒 and not 不/.test(c.textContent), 'the card gives no reason');
        C.ok([...document.querySelectorAll('#vGram .sn-fixes > div')].every(d => d.textContent.trim()), 'an empty line'); SENTENCES.x.pop(); SNX = null; c.scrollIntoView(); return c.textContent.replace(/\\s+/g, ' ')` }] },

  /* ---- v76, lesson tests, the review sweep, not losing a day to sync ---- */
  /* The whole term on the teacher's 進度表, day by day, every day's set done: the mock test three days before Lesson 1's
     test, then the 春假 sweep (3 to 12 February, Lessons 1–10): every word started by then written in it, the words
     missed three times twice and five days apart, the ceiling raised only for it, and the block for the Notion job. */
  { name: 'term-sweep', fixture: 'deck', local: unlinked, sizes: ['phone', 'tablet', 'upright'], at: Date.parse('2026-11-29T09:30:00+08:00'), steps: [
    { name: 'seeded', js: `
        window.SW = { ok(c, m) { if (!c) throw new Error('sweep: ' + m); return c; }, on: {}, over: [],
          day(grade) { const T = tmGet(), M = tmM(), day = tmToday(), now = Date.now(), p = tmPlan(T, M, S.cards, S.hard, day);
            p.due.forEach(x => tmGrade(T, M, S.cards, x.id, grade ? grade(x, day) : 3, day, now));
            p.fresh.forEach(x => { tmLearn(S.cards, x.id, day, now); tmGrade(T, M, S.cards, x.id, 3, day, now); });
            p.pend.forEach(x => tmGrade(T, M, S.cards, x.id, 3, day, now));
            if (p.sweep) p.due.concat(p.fresh, p.pend).forEach(x => { (SW.on[x.id] = SW.on[x.id] || []).push(day); });
            if (p.total > ((p.sweep && p.sweep.cap) || p.cap)) SW.over.push(day);
            QV++; tmRecord(); return p; },
          next() { const d = new Date(__now() + 86400000); d.setHours(9, 30, 0, 0); __setNow(d.getTime()); tmDayTurn(); return tmToday(); },
          to(last, grade) { const rows = []; while (tmToday() < last) { SW.next(); const p = SW.day(grade); rows.push([p.day, p.total, p.sweep ? p.sweep.extra : '-']); } save(); return rows; } };
        go('home'); const T = tmGet(); SW.ok(T.sweeps && T.sweeps.length === 1 && T.sweeps[0].from === '2027-02-03' && T.sweeps[0].to === '2027-02-12' && T.sweeps[0].lo === 31 && T.sweeps[0].hi === 40, 'the 春假 sweep is not in the schedule: ' + JSON.stringify(T.sweeps));
        return [T.sweeps, tmSweeps(T).length]`, noShot: true },
    { name: 'to-the-mock-test', js: `go('lib'); const rows = SW.to('2026-12-05'); go('home');
        const row = document.querySelector('#vHome .hero');
        SW.ok(/Lesson \\d+ test/.test(row.textContent) && /Mock test/.test(row.textContent), 'three days before the lesson test, Today does not offer the mock test'); row.scrollIntoView(); return [rows.length, row.textContent.replace(/ +/g, ' ').trim()]` },
    { name: 'mock-test', js: `rhStartEvent('2026-12-08', 'test', 31); SW.ok(view === 'drill' && RH.mock && RH.mock.l === 31 && RH.ids.length > 0 && RH.ids.length <= 25, 'the mock test did not start: ' + RH.ids.length);
        SW.ok(RH.ids.every(id => byId[id].l === 31), 'a word of another lesson is in the mock test');
        const el = document.getElementById('vDrill'); SW.ok(el.querySelector('.meaning') && el.querySelector('.pyline') && !el.querySelector('.spk'), 'a mock test word is not shown by pinyin and English alone');
        for (const key of ['m', 'p', ' ']) document.dispatchEvent(new KeyboardEvent('keydown', { key, code: key === ' ' ? 'Space' : 'Key' + key.toUpperCase(), bubbles: true, cancelable: true }));
        SW.ok(view === 'drill' && RH.phase === 'play' && RH.i === 0, 'a key took the mock test somewhere else: ' + view);
        SW.ok(!rhMockOn('2026-12-08', '2026-12-05', 99) && rhMockDue('2026-12-08', '2026-12-05'), 'a lesson whose words are not in the app yet is offered a mock test');
        return [RH.ids.length, RH.title]` },
    { name: 'mock-marked', js: `for (let i = 0; i < 40 && RH.phase === 'play'; i++) rhStep(1); SW.ok(RH.phase === 'mark', 'the end of the words did not lead to marking'); rhRest(); window.SW.miss = RH.ids[0]; rhMark(RH.ids[0], 1); rhMark(RH.ids[1], 2);
        const t0 = tmWordSt(SW.miss); rhSave(); const t = tmWordSt(SW.miss); SW.ok(t.r === 1 && t.g === 1, 'a miss in the mock test did not drop the word to the first rung');
        const txt = document.getElementById('vDrill').textContent; SW.ok(/Missed · 1/.test(txt) && /Shaky · 1/.test(txt) && txt.includes(byId[SW.miss].p), 'the result does not list what was missed');
        return [t0.r, t.r, [...document.querySelectorAll('#vDrill .btn')].map(b => b.textContent.trim())]` },
    { name: 'mock-patterns', js: `const b = [...document.querySelectorAll('#vDrill .btn')].find(x => /^Grammar · \\d+ patterns$/.test(x.textContent)); SW.ok(b, 'no grammar after the mock test'); b.click(); await gqLoad(); await new Promise(r => __realSetTimeout(r, 80));
        SW.ok(view === 'gram' && gq && gq.once && gq.qs.length === GRAMMAR[31].length && gq.qs.every(q => GP[q.p.id].l === 31), 'the grammar after the mock test is not every pattern of this lesson once'); return gq.qs.length` },
    { name: 'to-the-sweep', js: `gq = null; go('lib'); const rows = SW.to('2027-02-02', (x, day) => tmHash(x.id + day) % 23 === 0 ? 1 : 3);
        const started = tmM().lessons.slice(0, 10).flatMap(L => L.sets.flatMap(s => s.ids)).filter(id => tmWordSt(id));
        window.SW.hard = started.filter(id => (S.cards[id + ':prod'].lapses || 0) >= 3);
        if (SW.hard.length < 3) started.filter(id => !SW.hard.includes(id)).slice(0, 3 - SW.hard.length).forEach(id => { S.cards[id + ':prod'].lapses = 3; SW.hard.push(id); });
        window.SW.started = started; save(); return [rows.length, started.length, SW.hard.length, SW.over]`, noShot: true },
    { name: 'sweep-today', js: `SW.to('2027-02-05'); go('home'); homeWaitSheet(); const p = tmNow(), line = document.querySelector('#homeSheet .swline');
        SW.ok(p.sweep && line && /Review sweep/.test(line.textContent) && /Book 3 Lessons 1–10/.test(line.textContent), 'Everything waiting does not say the sweep is on'); shClose();
        SW.ok(document.querySelectorAll('#vHome .tbar .swm').length >= 4 && /written since the sweep began/.test(document.querySelector('#vHome .tlegend').textContent), 'the term bars have no sweep marks');
        document.querySelector('#vHome .term').scrollIntoView(); return [p.sweep, line.textContent.trim()]` },
    { name: 'sweep-raises-the-ceiling', js: `const p = tmPlan(tmGet(), tmM(), S.cards, S.hard, tmToday(), 5); go('home');
        SW.ok(p.sweep.cap > 5 && p.total === p.sweep.cap, 'a ceiling below the sweep\\'s share was not raised for it'); return [p.sweep.cap, p.total]`, noShot: true },
    { name: 'sweep-done', js: `SW.to('2027-02-12'); const miss = SW.started.filter(id => !(SW.on[id] || []).length);
        SW.ok(!miss.length, miss.length + ' words started before the sweep were not written in it: ' + miss.slice(0, 5).map(id => byId[id].t).join(' '));
        const apart = id => { const d = SW.on[id] || []; return d.length >= 2 && tmNum(d[d.length - 1]) - tmNum(d[0]) >= 5; };
        SW.ok(SW.hard.every(apart), 'a word missed three times was not written twice, five days apart: ' + SW.hard.filter(id => !apart(id)).map(id => JSON.stringify(SW.on[id])).join(' '));
        SW.ok(!SW.over.length, 'a day over its ceiling: ' + SW.over.join(' '));
        return [SW.started.length, SW.hard.map(id => SW.on[id]), Object.values(tmGet().days).slice(-12).map(d => d.due)]`, noShot: true },
    { name: 'after-the-sweep', js: `SW.to('2027-02-16'); go('home'); SW.ok(!tmNow().sweep && !document.querySelector('#vHome .swline') && !document.querySelector('#vHome .swm'), 'the sweep is still shown after its last day'); return tmNow().total` },
    { name: 'to-the-end', js: `const rows = SW.to('2027-02-26'); SW.ok(!SW.over.length, 'a day over its ceiling: ' + SW.over.join(' '));
        const nj = tmGet().nj; SW.ok(nj && nj.v === 1 && nj.at === '2027-02-26' && nj.days.length === 14 && nj.days[13].day === '2027-02-26' && nj.days.every(d => d.none || ['due', 'done', 'new', 'miss', 'rolled'].every(k => typeof d[k] === 'number')), 'the Notion block is not the last fourteen days: ' + JSON.stringify(nj && nj.days.slice(-2)));
        return [rows.length, nj.days.slice(-3), nj.next]`, noShot: true },
    { name: 'the-block-for-notion', js: `__setNow(Date.parse('2027-01-02T10:00:00+08:00')); TM_SEEN = ''; tmDayTurn(); QV++; tmRecord(); const nj = tmGet().nj;
        SW.ok(nj.next.length === 3 && nj.next.every(e => e.what && typeof e.ready === 'number' && typeof e.words === 'number' && e.book === 3), 'the next three dated things are not in the block: ' + JSON.stringify(nj.next));
        SW.ok(nj.next.every(e => !/Lesson 3[0-9]/.test(e.what)), 'the block names a lesson by its inside number'); return nj.next`, noShot: true },
    { name: 'no-sweep-after-the-final', js: `const T = tmGet(); T.final = '2027-02-04'; const a = tmSweepOn(T, '2027-02-05'), b = tmSweepOn(T, '2027-02-04'); T.final = '';
        SW.ok(a === null && b && b.from === '2027-02-03', 'a sweep runs after the final, or not on its day'); return [a, b && b.from]`, noShot: true },
    { name: 'settings-sweep', js: `setOpen('termCard'); const c = document.getElementById('termCard'); const r = [...c.querySelectorAll('.set-row')].find(x => /Review sweep/.test(x.textContent));
        SW.ok(r && r.querySelectorAll('input[type=date]').length === 2 && r.querySelector('input').value === '2027-02-03', 'Settings does not show the sweep\\'s days'); r.scrollIntoView(); return r.textContent.replace(/ +/g, ' ').trim()` },
    { name: 'sweep-emptied', js: `tmSetSweep('from', ''); tmSetSweep('to', ''); const a = JSON.stringify(tmGet().sweeps); tmSetSweep('from', '2027-02-03'); tmSetSweep('to', '2027-02-14'); return [a, tmGet().sweeps]`, noShot: true },
    /* the sweep v76 put in ran to the 14th: start-up ends it on the 12th, once; days he set himself, as just now, stay */
    { name: 'sweep-shortened', js: `const T = tmGet(), before = JSON.stringify(S.cards), own = JSON.stringify(T.sweeps); SW.ok(!tmSeedSweeps() && JSON.stringify(T.sweeps) === own, 'start-up changed a sweep whose days he set himself: ' + JSON.stringify(T.sweeps));
        T.sweeps = [{ from: '2027-02-03', to: '2027-02-14', lo: 31, hi: 40 }]; SW.ok(tmSeedSweeps() && T.sweeps[0].to === '2027-02-12' && !tmSeedSweeps(), 'the sweep of v76 does not end on 12 February');
        T.sweeps = []; SW.ok(!tmSeedSweeps() && !T.sweeps.length, 'an emptied sweep came back'); T.sweeps = JSON.parse(own); SW.ok(JSON.stringify(S.cards) === before, 'the change of the sweep touched a card'); return own`, noShot: true },
    { name: 'open-again', reload: true },
    { name: 'kept', js: `return [tmGet().sweeps, tmGet().nj.at]`, noShot: true }] },

  /* Two devices with days the other has not seen. This one studies with its pushes held back (as when it is offline);
     the iPad saves its own day; the two are merged card by card, the result goes to the room, and an Undo takes this
     device back. Then the iPad sends an old copy (a roll-back): this device keeps its later work and sends it back. */
  { name: 'sync-merge', fixture: 'deck', sizes: ['phone'], local: linkedIdle, cloud: { code: CODE }, steps: [
    { name: 'base', js: `window.MG = { ok(c, m) { if (!c) throw new Error('merge: ' + m); return c; }, base: JSON.parse(JSON.stringify(S)) }; __tick(5000); return [SYNC.status, SYNC.dirty]`, noShot: true },
    { name: 'this-device-studies-unsent', js: `SYNC.blocked = true; revOld(); const mine = []; for (let i = 0; i < 4 && cur; i++) { mine.push(cur); reveal(); grade(3); __tick(20000); } go('home'); __tick(3000);
        await new Promise(r => __realSetTimeout(r, 30)); window.MG.mine = mine; MG.mineReps = mine.map(c => S.cards[c].reps); MG.ok(SYNC.dirty && mine.length === 4, 'this device has no unsent work'); return [mine, MG.mineReps, SYNC.dirty]`, noShot: true },
    { name: 'ipad-saves-its-day', js: `SYNC.blocked = false; const o = JSON.parse(JSON.stringify(MG.base)), theirs = Object.keys(o.cards).filter(k => o.cards[k].st === 'rev' && !MG.mine.includes(k)).slice(0, 5);
        theirs.forEach(k => { o.cards[k].reps += 10; o.cards[k].last = Date.now() - 1000; }); o.log['2026-11-19'] = { rev: 37, new: 3 }; o.my = o.my || { w: {}, c: {} }; o.my.w = Object.assign({}, o.my.w, { 'uipad-1': { t: '夜市', p: 'yèshì', m: 'night market', at: Date.now() } });
        window.MG.theirs = theirs; __cloud.other(o, 'iPad', Date.now() + 1000); __tick(3000); await new Promise(r => __realSetTimeout(r, 60)); __tick(3000); await new Promise(r => __realSetTimeout(r, 60));
        MG.ok(MG.mine.every((c, i) => S.cards[c].reps === MG.mineReps[i]), 'this device\\'s unsent writes were lost'); MG.ok(theirs.every(k => S.cards[k].reps === MG.base.cards[k].reps + 10), 'the iPad\\'s writes did not come in');
        MG.ok(S.log['2026-11-19'] && S.log['2026-11-19'].rev === 37 && S.my.w['uipad-1'], 'the iPad\\'s day or word did not come in');
        const room = JSON.parse(__cloud.read('rooms/' + SYNC.code + '/study_state').json); MG.ok(room.cards[MG.mine[0]].reps === MG.mineReps[0] && room.cards[theirs[0]].reps === S.cards[theirs[0]].reps, 'the room does not hold the merged deck');
        return [document.getElementById('toastHost').textContent.trim(), SYNC.dirty, SYNC.log.slice(0, 3).map(l => l.kind)]` },
    { name: 'undo', js: `fbRevert(); __tick(3000); MG.ok(!S.cards[MG.theirs[0]] || S.cards[MG.theirs[0]].reps === MG.base.cards[MG.theirs[0]].reps, 'Undo did not take the merge back'); return S.cards[MG.mine[0]].reps`, noShot: true },
    { name: 'merge-again', js: `const o = JSON.parse(JSON.stringify(MG.base)); MG.theirs.forEach(k => { o.cards[k].reps += 10; o.cards[k].last = Date.now() - 1000; }); SYNC.blocked = true; revOld(); reveal(); grade(3); __tick(3000); SYNC.blocked = false;
        __cloud.other(o, 'iPad', Date.now() + 100000); __tick(3000); await new Promise(r => __realSetTimeout(r, 60)); __tick(3000); await new Promise(r => __realSetTimeout(r, 60));
        MG.ok(MG.theirs.every(k => S.cards[k].reps === MG.base.cards[k].reps + 10) && MG.mine.every((c, i) => S.cards[c].reps === MG.mineReps[i]), 'the second merge lost a side'); return SYNC.dirty`, noShot: true },
    { name: 'ipad-sends-an-old-copy', js: `__tick(60000); const now = JSON.parse(JSON.stringify(S)); __cloud.other(MG.base, 'iPad', Date.now() + 200000); __tick(3000); await new Promise(r => __realSetTimeout(r, 60)); __tick(3000); await new Promise(r => __realSetTimeout(r, 60));
        MG.ok(MG.mine.every((c, i) => S.cards[c].reps === MG.mineReps[i]), 'an old copy from the iPad rolled this device back');
        const room = JSON.parse(__cloud.read('rooms/' + SYNC.code + '/study_state').json); MG.ok(room.cards[MG.mine[0]].reps === MG.mineReps[0] && room.device_id !== 'other-device', 'the later work was not sent back to the room');
        return [document.getElementById('toastHost').textContent.trim(), SYNC.log.slice(0, 2).map(l => l.kind + ' ' + l.extra)]` },
    { name: 'a-replacement-is-taken-whole', js: `const undo = JSON.parse(__cloud.read('rooms/' + SYNC.code + '/study_state').json); __tick(60000);
        __cloud.put('rooms/' + SYNC.code + '/study_state', { v: 18, json: JSON.stringify(MG.base), device: 'iPad', device_id: 'other-device', synced_at: Date.now() + 250000, bytes: 1, replace: 1 }); __tick(3000); await new Promise(r => __realSetTimeout(r, 60));
        MG.ok(SYNC.log[0].kind === 'pull' && S.cards[MG.mine[0]].reps === MG.base.cards[MG.mine[0]].reps, 'a deck replaced on purpose on the iPad was merged instead of taken'); fbRevert(); await new Promise(r => __realSetTimeout(r, 30)); __tick(3000); await new Promise(r => __realSetTimeout(r, 60));
        const room = __cloud.read('rooms/' + SYNC.code + '/study_state'); MG.ok(room.replace > 1 && JSON.parse(room.json).cards[MG.mine[0]].reps === MG.mineReps[0] && !SYNC.rep, 'Undo did not go to the room marked as a replacement: ' + JSON.stringify([room.replace, room.device, JSON.parse(room.json).cards[MG.mine[0]].reps, MG.mineReps[0], SYNC.rep, SYNC.log.slice(0, 3)]));
        return [SYNC.log.slice(0, 3).map(l => l.kind), room.replace]`, noShot: true },
    { name: 'a-newer-copy-is-taken-whole', js: `__tick(60000); const o = JSON.parse(JSON.stringify(S)); o.settings.curLesson = 27; o.cards[MG.mine[0]].reps += 1; o.cards[MG.mine[0]].last = Date.now(); __cloud.other(o, 'iPad', Date.now() + 300000); __tick(3000); await new Promise(r => __realSetTimeout(r, 60));
        MG.ok(S.settings.curLesson === 27 && SYNC.log[0].kind === 'pull', 'a copy ahead of this one was not simply taken'); return SYNC.log.slice(0, 2).map(l => l.kind)`, noShot: true },
    { name: 'open-again', reload: true },
    { name: 'after-reload', js: `__tick(5000); return [SYNC.dirty, S.settings.curLesson, SYNC.log.length]`, noShot: true }] },

  { name: 'roam-a', fixture: 'deck', sizes: ['phone'], monkeys: [{ name: 'roam', steps: 260, seed: 7, dayEvery: 90 }] },
  { name: 'roam-b', fixture: 'deck', sizes: ['tablet'], monkeys: [{ name: 'roam', steps: 260, seed: 8, dayEvery: 90 }] },
  /* v77: every sheet, view, filter, hold and swipe the pages gained, area by area (tools/snap/taps/<area>.mjs: each
     exports {steps} and may name its own fixture, clock or storage), at the three sizes. A step taps by touch
     (__swipe, __hold) or by key (__key), as tools/snap.mjs gives them to the page. */
  ...Object.entries({ stories: tapsStories, byhand: tapsByhand, tone: tapsTone, frame: tapsFrame, backup: tapsBackup, copies: tapsCopies, calm: tapsCalm, slips: tapsSlips, again: tapsAgain, kept: tapsKept, code: tapsCode, today: tapsToday, settings: tapsSettings, brain: tapsBrain, library: tapsLibrary, grammar: tapsGrammar, gramquiz: tapsGramquiz, mistakes: tapsMistakes, own: tapsOwn, gramknow: tapsGramknow, 'my-words': tapsMyWords, pos: tapsPos, 'known-bugs': tapsKnownBugs, spread: tapsSpread, devices: tapsDevices, pace: tapsPace, clock: tapsClock, refresh: tapsRefresh, marks: tapsMarks, fortnight: tapsFortnight, pad: tapsPad })
    .filter(([, t]) => t.steps && t.steps.length).map(([k, t]) => ({ name: 'taps-' + k, fixture: 'deck', sizes: ['phone', 'tablet', 'upright'], ...t })),
  /* scenarios from a file of one's own, to look at a screen while building it: ZIKA_SCEN=/path/to/file.mjs (its default
     export is a list of scenarios) node tools/snap.mjs run --only <name> --out <folder> */
  ...(process.env.ZIKA_SCEN ? (await import(process.env.ZIKA_SCEN)).default : []),
];
