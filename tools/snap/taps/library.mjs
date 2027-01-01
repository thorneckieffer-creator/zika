/* v77 · Library and Catch-up: the two views, the filter sheet, a lesson's sheet, a word's sheet, a crash-course row.
   Steps of the harness scenario taps-library (tools/snap/scenarios.mjs), at the three sizes on the fixture deck.
   A step taps by touch (a click on the row, a finger held or dragged) or by key (Enter on a row, Escape on a sheet)
   and returns what proves it; a step that proves one of the five rules throws when the rule fails.

   LB, made in the first step: ok(test, what) throws `what`; sheet() is the sheet's card when it is up; text(el) its
   text on one line; fits(what) is rule 1 (a phone's first view is at most two screens) and nothing scrolling sideways;
   rows(sel) is rule 3 (a row has at most one control); deck() is the saved cards and lists, to show nothing changed. */
const wait = `await new Promise(r => __realSetTimeout(r, 300));`;
export default { steps: [
  { name: 'lessons', js: `window.LB = {
        ok(t, what) { if (!t) throw new Error(what); },
        sheet() { const m = document.getElementById('shSheet'); return m && m.style.display === 'flex' ? m.querySelector('.modal-card') : null; },
        text(el) { return (el ? el.textContent : '').replace(/\\s+/g, ' ').trim(); },
        fits(what) { const h = document.documentElement.scrollHeight, w = document.documentElement.scrollWidth; LB.ok(w <= innerWidth, what + ' scrolls sideways: ' + w + ' in ' + innerWidth);
          if (innerWidth < 600) LB.ok(h <= 1688, what + ' is ' + h + ' px tall on the phone: more than two screens'); return h; },
        rows(sel) { const rs = [...document.querySelectorAll(sel)]; rs.forEach(r => LB.ok(r.querySelectorAll('button, a, input, select').length <= 1, 'a row has more than one control: ' + LB.text(r))); return rs.length; },
        deck() { return JSON.stringify([S.cards, S.hard || [], S.pick || [], S.mtest || null]); } };
      shClose(); go('lib'); const h = LB.fits('the Library'); const v = document.getElementById('vLib');
      LB.ok(document.getElementById('libQ') && v.querySelectorAll('#libViews button').length === 2, 'no search box or not two views');
      LB.ok(!v.querySelector('.lmap, .lstrip, .lesson, .wbtn, input[type=number], .tgl'), 'the rings card, an accordion, a row button or a setting is still on the page');
      document.querySelector('#libBar .seg button[data-bk="1"]').click();
      const n = LB.rows('#libLessons .rw'); LB.ok(n === 15, 'Book 1 does not list fifteen lessons: ' + n);
      LB.ok([...document.querySelectorAll('#libLessons .rw')].every(r => r.querySelector('.ring') && r.querySelector('.rw-b b') && r.querySelector('.rw-b .d')), 'a lesson row lacks its ring, its title or its line of counts');
      return [h, n, LB.text(document.querySelector('#libLessons .rw'))]` },
  { name: 'book-3', js: `document.querySelector('#libBar .seg button[data-bk="3"]').click(); const rs = [...document.querySelectorAll('#libLessons .rw')];
      LB.ok(libBook === 3 && rs.length === Object.keys(tmGet().lessons).length, 'Book 3 does not list the lessons of the term'); LB.fits('Book 3');
      LB.ok(!rs.some(r => /not in the app yet/.test(r.textContent)), 'a lesson of Book 3 says it has no words');
      LB.ok(!/\\b3[1-9]\\b|\\b4[0-2]\\b/.test(rs.map(r => r.querySelector('.rw-b b').textContent).join(' ')), 'an internal lesson number is on the page');
      return rs.map(r => LB.text(r.querySelector('.rw-b')))` },
  { name: 'lesson-sheet', js: `const before = LB.deck(), y = scrollY; document.querySelector('#libLessons .rw').click(); const c = LB.sheet(); LB.ok(c && c.classList.contains('lib-ls'), 'a tap on a lesson did not open its sheet');
      const l = c.querySelector('.lib-wsl'), words = (LESSON_WORDS[31] || []).filter(w => !isName(w)).length;
      LB.ok(/^Book 3 · Lesson 1/.test(LB.text(c)) && c.querySelector('.lib-lt'), 'the sheet lacks the lesson or its name');
      LB.ok(/聽寫 1/.test(LB.text(c.querySelector('.lib-dates'))) && /test/.test(LB.text(c.querySelector('.lib-dates'))), 'a term lesson\\'s sheet lacks its dates');
      LB.ok(LB.rows('#shSheet .lib-wsl .rw') === words && l.hasAttribute('data-peek'), 'the sheet does not list the lesson\\'s ' + words + ' words');
      LB.ok([...c.querySelectorAll('.lib-g b')].reduce((a, b) => a + +b.textContent, 0) === words, 'the groups do not add up to the lesson');
      LB.ok(/聽寫 rehearsal/.test(LB.text(c.querySelector('.sacts'))) && /Know it all/.test(LB.text(c.querySelector('.sacts'))), 'the sheet lacks the rehearsal or Know it all');
      LB.ok(c.querySelectorAll('.btn:not(.ghost)').length === 0, 'a filled button in a row\\'s sheet');
      const r = c.getBoundingClientRect(), a = c.querySelector('.sacts').getBoundingClientRect();
      LB.ok(r.bottom <= innerHeight + 1 && r.top >= 0 && a.bottom <= innerHeight && l.scrollHeight > l.clientHeight && l.clientHeight >= 140, 'the words do not scroll inside the sheet with the actions in reach: ' + [r.top, r.bottom, a.bottom, l.clientHeight, l.scrollHeight]);
      LB.ok(scrollY === y && before === LB.deck(), 'opening the sheet moved the page or changed the deck');
      return [LB.text(c.querySelector('.sheet-h')), [...c.querySelectorAll('.lib-g')].map(g => LB.text(g)), LB.text(c.querySelector('.sacts')), Math.round(r.width), Math.round(r.height), l.clientHeight]` },
  { name: 'hold-a-word', js: `const z = document.querySelector('#shSheet .lib-wsl .rw .dcc'), h = __hold(z); __tick(500); const p = document.getElementById('dcPeek'), shown = p && p.style.display, t = LB.text(p);
      LB.ok(shown === 'block' && t.length > 2, 'holding a word in the lesson\\'s sheet showed no quick entry'); h.up(); LB.ok(p.style.display === 'none', 'the quick entry stayed after the finger left'); __tick(600); return t.slice(0, 60)` },
  { name: 'word-opens-its-entry', js: `const row = document.querySelector('#shSheet .lib-wsl .rw'), id = (row.getAttribute('onclick').match(/'(w\\d+)'/) || [])[1]; __key('Enter', row);
      LB.ok(dcIsOpen() && dcTop() === dcHead(byId[id].t), 'Enter on a word in the sheet did not open its dictionary entry'); const top = dcTop(); __key('Escape');
      LB.ok(!dcIsOpen() && LB.sheet() && LB.sheet().classList.contains('lib-ls'), 'Escape did not close the entry and leave the lesson\\'s sheet'); return top` },
  { name: 'know-it-all-asks', js: `const before = LB.deck(); [...LB.sheet().querySelectorAll('.sacts .btn')].find(b => /Know it all/.test(b.textContent)).click();
      const q = LB.text(LB.sheet().querySelector('.lib-ask')); LB.ok(/already known\\?/.test(q), 'Know it all did not ask first');
      [...LB.sheet().querySelectorAll('.lib-ask .btn')].find(b => /^No/.test(b.textContent)).click();
      LB.ok(!LB.sheet().querySelector('.lib-ask') && before === LB.deck(), 'No changed the deck or left the question up'); return q` },
  { name: 'sheet-pulled-down', js: `const c = LB.sheet(); if (shSheetLow()) __swipe(c.querySelector('.sheet-h'), 0, 220); else document.getElementById('shSheet').click();
      LB.ok(!LB.sheet(), 'the sheet did not close on a pull down (a tap outside, where it is a side panel)'); return shSheetLow() ? 'pulled down' : 'tapped outside'` },
  /* every lesson of Book 3 has its words since v106: one is emptied for this step, as a new book's lessons will be, and filled again */
  { name: 'a-lesson-not-in-the-app', js: `const whole = LESSON_WORDS[42]; LESSON_WORDS[42] = []; renderLib(); const row = [...document.querySelectorAll('#libLessons .rw')].find(r => /not in the app yet/.test(r.textContent)); row.focus(); __key('Enter', row); const c = LB.sheet();
      LB.ok(c && /Its words are not in the app yet\\./.test(c.textContent) && !c.querySelector('.lib-wsl') && c.querySelector('.lib-dates'), 'a lesson without words has no sheet that says so, with its dates');
      const t = LB.text(c); __key('Escape'); LB.ok(!LB.sheet(), 'Escape did not close the sheet');
      LESSON_WORDS[42] = whole; renderLib(); LB.ok(!/not in the app yet/.test(document.getElementById('libLessons').textContent), 'the lesson did not come back'); return t` },
  { name: 'from-elsewhere', js: `go('home'); shOpenLesson(32); const c = LB.sheet();
      LB.ok(view === 'lib' && libBook === 3 && c && /^Book 3 · Lesson 2/.test(LB.text(c)), 'a lesson named from another tab did not open as its sheet over its book'); shClose(); return LB.text(c.querySelector('.sheet-h'))` },
  { name: 'older-lesson-sheet', js: `document.querySelector('#libBar .seg button[data-bk="1"]').click(); const row = document.querySelectorAll('#libLessons .rw')[9]; row.click(); const c = LB.sheet(), a = LB.text(c.querySelector('.sacts'));
      LB.ok(/^Book 1 · Lesson 10/.test(LB.text(c)) && !c.querySelector('.lib-dates'), 'not the older lesson\\'s sheet');
      for (const t of ['聽寫', 'Triage', 'Triage 聽寫一', 'Triage 聽寫二', 'Notion']) LB.ok([...c.querySelectorAll('.sacts .btn')].some(b => b.textContent.trim().startsWith(t)), 'the sheet lacks ' + t);
      LB.ok(/Add to the deck|Remove/.test(a), 'neither Add to the deck nor Remove'); return [[...c.querySelectorAll('.lib-g')].map(g => LB.text(g)), a]` },
  { name: 'triage-from-the-sheet', js: `[...LB.sheet().querySelectorAll('.sacts .btn')].find(b => b.textContent.trim() === 'Triage 聽寫一').click();
      LB.ok(!LB.sheet() && tri && tri.ln === 10 && tri.dlg === 1 && document.querySelector('#vLib .tri-acts'), 'Triage 聽寫一 did not start'); const n = tri.list.length; LB.ok(n === dlgWords(10, 1).length, 'not the 聽寫一 words');
      endTriage(); LB.ok(document.getElementById('libLessons'), 'the Library did not come back after triage'); return n` },
  { name: 'remove-then-study', js: `const ws = LESSON_WORDS[15], n = ws.length, at = () => document.querySelectorAll('#libLessons .rw')[14], line = () => LB.text(at().querySelector('.d'));
      LB.ok(ws.every(w => tracked(w.id)), 'the fixture changed: not every word of Book 1 Lesson 15 is in the deck'); at().click(); const c = LB.sheet(), btn = t => [...c.querySelectorAll('.btn')].find(b => b.textContent.trim() === t);
      btn('Remove').click(); const q = LB.text(c.querySelector('.lib-aq')); LB.ok(/^Remove all Book 1 Lesson 15 cards/.test(q), 'Remove did not ask first: ' + q); btn('Yes, remove them').click();
      const gone = line(); LB.ok(!ws.some(w => tracked(w.id)) && LB.sheet() === c && gone.startsWith('0 of ' + n + ' in deck'), 'Remove did not take the lesson out, or the row behind the sheet did not change: ' + gone);
      LB.ok(btn('Add to the deck') && btn('Know it all') && !btn('Remove'), 'the sheet did not turn to Add to the deck');
      btn('Add to the deck').click(); const back = line(); LB.ok(ws.every(w => tracked(w.id)) && back.startsWith(n + ' of ' + n + ' in deck') && btn('Remove'), 'Add to the deck did not put the lesson back: ' + back); shClose(); return [q, gone, back]` },
  { name: 'words', js: `[...document.querySelectorAll('#libViews button')].find(b => b.textContent === 'Words').click(); ${wait} const h = LB.fits('the Words view'), n = LB.rows('#libRows .rw');
      LB.ok(n === LIB_PAGE && document.querySelector('#libBar .btn') && document.querySelector('#libBar .btn').textContent === 'Filter' && document.querySelectorAll('#libBar .btn').length === 1, 'not the first page of words under one Filter button');
      LB.ok(document.querySelector('#libRows').hasAttribute('data-peek') && document.querySelector('#libRows .rw .spk'), 'the list is not marked for the quick entry, or a row has no speaker');
      return [h, n, LB.text(document.querySelector('.lib-cnt')), LB.text(document.querySelector('#libRows .rw'))]` },
  { name: 'more-words', js: `document.querySelector('.lib-more').click(); ${wait} const n = document.querySelectorAll('#libRows .rw').length; LB.ok(n === LIB_PAGE + LIB_CHUNK, 'Show more did not add its rows: ' + n); return n` },
  { name: 'filter-sheet', js: `document.querySelector('#libBar .btn').click(); const c = LB.sheet(); LB.ok(c && c.classList.contains('lib-fs'), 'Filter did not open its sheet');
      const groups = [...c.querySelectorAll('.fgroup .lab')].map(e => e.textContent.split(' · ')[0]);   /* v78: "Part of speech · what these are" */ LB.ok(groups.join('|') === 'Book|State|Kind of word|Part of speech', 'the filter groups are ' + groups);
      const pick = t => [...c.ownerDocument.querySelectorAll('#shSheet .fopts button')].find(b => b.textContent === t || b.textContent.replace(/\\d+$/, '') === t).click(); pick('Book 1'); pick('In deck'); pick('Nouns');   /* v78: Nouns, a group of one kind, with its count */
      const want = WORDS.filter(w => !isName(w) && bookOf(w.l) === 1 && wordStatus(w.id) && lvCat('pos-N').w.includes(w.id)).length;
      LB.ok(LB.sheet() === c, 'the sheet slid in again when a filter was chosen'); LB.ok(c.querySelectorAll('.fopts button.on').length === 3 && c.querySelectorAll('.btn:not(.ghost)').length === 1, 'not three choices on and one filled button');
      LB.ok(new RegExp('Show ' + want + ' word').test(c.querySelector('.btn.big').textContent), 'the button does not count the ' + want + ' words'); const b = c.querySelector('.btn.big').getBoundingClientRect(); LB.ok(b.bottom <= innerHeight, 'the button is out of reach');
      __key('Escape'); LB.ok(!LB.sheet(), 'Escape did not close the filter'); ${wait}
      const chips = [...document.querySelectorAll('#libBar .fchip')].map(e => e.textContent.replace('✕', '')); LB.ok(chips.join('|') === 'Book 1|In deck|Noun · N', 'the chips are ' + chips);
      LB.ok(new RegExp('^' + want + ' word').test(LB.text(document.querySelector('.lib-cnt'))), 'the list does not count the filtered words'); LB.rows('#libRows .rw');
      LB.ok([...document.querySelectorAll('#libResults .rwl .rw')].some(r => /the whole kind/.test(r.textContent)), 'no way to the kind\\'s own card'); return [groups, chips, want, LB.fits('the filtered list')]` },
  { name: 'chip-off', js: `document.querySelector('#libBar .fchip').click(); ${wait} const one = [...document.querySelectorAll('#libBar .fchip')].map(e => e.textContent.replace('✕', '')); LB.ok(one.join('|') === 'In deck|Noun · N' && LIBV.book === 0, 'a tap on a chip did not take its filter away');
      const row = [...document.querySelectorAll('#libResults .rwl .rw')].find(r => /the whole kind/.test(r.textContent)); row.click(); const t = LB.text(LB.sheet()); LB.ok(/Drill this kind/.test(t), 'the kind\\'s card did not open'); shClose();
      libFilterClear(); ${wait} LB.ok(!document.querySelector('#libBar .fchip') && libFilter === 'all', 'the filters were not cleared'); return [one, t.slice(0, 60)]` },
  { name: 'word-sheet', js: `const w = WORDS.find(x => tracked(x.id) && !isHard(x.id) && !tmHas(x.id) && !isName(x)), before = LB.deck(); libQueue(w.t); __tick(200); ${wait}
      const row = [...document.querySelectorAll('#libRows .rw')].find(r => (r.getAttribute('onclick') || '').includes("'" + w.id + "'")); row.click(); const c = LB.sheet(); LB.ok(c && c.classList.contains('lib-ws'), 'a tap on a word did not open its sheet');
      const acts = [...c.querySelectorAll('.sacts .btn')].map(b => b.textContent.trim()); for (const t of ['Dictionary entry', 'Put on the hard list', 'I know this well ★', 'I know this ✓', 'Remove from the deck']) LB.ok(acts.includes(t), 'the word\\'s sheet lacks ' + t);
      LB.ok(c.querySelector('.lvc') && c.querySelector('.spk') && c.querySelectorAll('.btn:not(.ghost)').length === 0, 'the sheet lacks the level, the speaker, or has a filled button');
      [...c.querySelectorAll('.sacts .btn')].find(b => b.textContent.trim() === 'Put on the hard list').click();
      const tag = () => { const r = [...document.querySelectorAll('#libRows .rw')].find(r => (r.getAttribute('onclick') || '').includes("'" + w.id + "'")); return r && r.querySelector('.tag') ? r.querySelector('.tag').textContent : ''; };
      LB.ok(isHard(w.id) && LB.sheet() === c && /take it off/.test(c.textContent) && tag() === 'Hard', 'the hard list did not change in the sheet and on the row behind it'); const on = tag();
      [...c.querySelectorAll('.sacts .btn')].find(b => /take it off/.test(b.textContent)).click(); LB.ok(!isHard(w.id) && tag() !== 'Hard' && before === LB.deck(), 'taking it off again did not put the deck back');
      [...c.querySelectorAll('.sacts .btn')].find(b => b.textContent.trim() === 'Remove from the deck').click(); const q = LB.text(c.querySelector('.lib-ask')); LB.ok(/Remove this word/.test(q), 'Remove did not ask first');
      [...c.querySelectorAll('.lib-ask .btn')].find(b => /^No/.test(b.textContent)).click(); LB.ok(tracked(w.id) && before === LB.deck(), 'No removed the word');
      [...c.querySelectorAll('.sacts .btn')].find(b => b.textContent.trim() === 'Dictionary entry').click(); LB.ok(dcIsOpen() && dcTop() === dcHead(w.t), 'Dictionary entry did not open the entry'); __key('Escape'); __key('Escape');
      LB.ok(!dcIsOpen() && !LB.sheet(), 'Escape twice did not close the entry and then the sheet'); return [w.t, acts, on, q]` },
  { name: 'search', js: `libQueue('eat'); __tick(200); await dcIndex(); ${wait} renderLibResults(); ${wait} const n = LB.rows('#libRows .rw'); LB.ok(n > 0 && n <= LIB_PAGE, 'the search shows ' + n + ' course words');
      LB.ok(/^B\\d L\\d+/.test(LB.text(document.querySelector('#libRows .rw .d'))), 'a match does not say its lesson'); LB.ok(DCV.found.length > 0 && document.querySelector('#libDict .dc-row'), 'the dictionary was not searched');
      LB.ok([...document.querySelectorAll('#libDict .wrow')].every(r => !r.querySelector('button')), 'a dictionary row has a control'); document.querySelector('#libDict .dc-row').click(); const top = dcTop(); LB.ok(dcIsOpen(), 'a dictionary row did not open its entry'); dcClose();
      const out = [n, LB.text(document.querySelector('.lib-cnt')), DCV.found.length, top]; const x = document.getElementById('libQx'); x.click(); __tick(200); LB.ok(libSearch === '' && document.getElementById('libRows'), 'clearing the search did not bring the view back'); return out` },
  { name: 'about', js: `[...document.querySelectorAll('#libViews button')].find(b => b.textContent === 'Lessons').click(); document.querySelector('#libBar .qm').click(); const c = LB.sheet(); LB.ok(c && c.classList.contains('helpsheet') && /Lessons/.test(c.textContent), 'the ? did not open what the page explains'); const t = LB.text(c.querySelector('.sheet-h')); __key('Escape'); return t` },
  { name: 'catch-up', js: `shClose(); go('catch'); const v = document.getElementById('vCatch'), h = LB.fits('Catch-up'), three = LB.rows('#catchRows .rw'), n = LB.rows('#catchLessons .rw');
      LB.ok(v.querySelector('.hero .hero-line') && three >= 3 && three <= 4, 'not the top block and three rows (four with tonight\\'s paper): ' + three);
      LB.ok(n === catchLessons().length && n > 0 && !v.querySelector('.crow, .tier, input, .tgl') && v.querySelectorAll('.card').length === 1, 'the lessons are not rows, or a card or a setting is left on the page');
      LB.ok(v.querySelectorAll('.btn:not(.ghost)').length <= 1, 'more than one filled button'); LB.ok([...v.querySelectorAll('.rw .d')].every(d => d.scrollHeight <= 20), 'a row has more than one line under its title');
      return [h, [...document.querySelectorAll('#catchRows .rw')].map(r => LB.text(r)), n, LB.text(document.querySelector('#catchLessons .rw'))]` },
  { name: 'crash-lesson-sheet', js: `const before = LB.deck(), l = catchLessons().find(x => catchLessonCounts(x).todo > 0) || catchLessons()[0], row = document.querySelectorAll('#catchLessons .rw')[catchLessons().indexOf(l)]; row.click(); const c = LB.sheet(), cn = catchLessonCounts(l);
      LB.ok(c && c.classList.contains('lib-ls') && LB.text(c).startsWith('Book ' + bookOf(l) + ' · Lesson ' + lnInBook(l)), 'a crash-course row did not open its lesson\\'s sheet');
      const acts = [...c.querySelectorAll('.sacts .btn')].map(b => b.textContent.trim()); LB.ok(acts.includes('聽寫') && acts.some(t => /^Notion/.test(t)) && (!cn.todo || acts.some(t => /^Crash-course test/.test(t))), 'the sheet lacks Test, 聽寫 or Notion: ' + acts);
      LB.ok(c.querySelector('.sacts a[href^="https://"]'), 'Notion is not a link'); const g = [...c.querySelectorAll('.lib-g')].map(x => LB.text(x)); LB.ok(g.some(t => /Not sorted|Wrote it|Reads it|read it yet/.test(t)), 'the words are not by pile: ' + g);
      LB.ok(before === LB.deck(), 'opening the sheet changed the deck'); return [LB.text(c.querySelector('.sheet-h')), LB.text(c.querySelector('.lib-sum')), g, acts]` },
  { name: 'crash-lesson-test', js: `const l = LIBS.ln, todo = catchLessonCounts(l).todo; if (!todo) { shClose(); return 'every word of the lesson is sorted' } [...LB.sheet().querySelectorAll('.sacts .btn')].find(b => /^Crash-course test/.test(b.textContent)).click();
      const w = byId[mtGet().order[mtGet().i]]; LB.ok(!LB.sheet() && view === 'drill' && drillMode === 'mtest' && w && w.l === l, 'Test did not open the crash course at the lesson'); go('catch'); return [lnLabel(l), todo]` },
  { name: 'ring-answers', js: `const ring = document.querySelector('#vCatch .hero-ring'); if (!ring) return 'no crash course outside the term'; ring.click(); const c = LB.sheet(); LB.ok(c && /^The crash course · \\d+ words/.test(LB.text(c)), 'the ring did not answer a tap');
      const piles = [...c.querySelectorAll('.rw')].map(r => LB.text(r)); const sum = [...c.querySelectorAll('.rw .rw-r')].reduce((a, e) => a + +e.textContent, 0); LB.ok(sum === catchLessons().flatMap(catchWords).length, 'the piles do not add up: ' + sum);
      const row = [...c.querySelectorAll('.rw[role=button]')][0]; __key('Enter', row); const n = LB.sheet().querySelectorAll('.lib-w').length + LB.sheet().querySelectorAll('[hidden] .lib-w').length * 0; LB.ok(LB.sheet() === c && n > 0, 'a pile did not show its words in the same sheet');
      c.querySelector('.sheet-h .xbtn[aria-label=back]').click(); LB.ok(/^The crash course/.test(LB.text(LB.sheet())), 'back did not return to the piles'); __key('Escape'); return [piles, n]` },
  { name: 'count-answers', js: `const line = document.querySelector('#vCatch .hero-line'), n = dueCount(); if (!n) { LB.ok(!line.hasAttribute('onclick'), 'a count of nothing answers a tap'); return 'nothing ready today' }
      line.focus(); __key(' ', line); const c = LB.sheet(); LB.ok(c && LB.text(c).startsWith('Ready today · ' + n) && c.querySelectorAll('.rw').length === n, 'the count did not show its ' + n + ' cards'); const t = LB.text(c.querySelector('.sheet-h')); shClose(); return t` },
  { name: 'three-rows', js: `const out = []; for (const [i, re] of [[0, /Onto the writing ladder/], [1, /before the crash course/], [2, /The crash course/]]) { const row = document.querySelectorAll('#catchRows .rw')[i]; LB.ok(re.test(row.textContent), 'row ' + i + ' is ' + LB.text(row)); row.click(); const c = LB.sheet();
        LB.ok(c && re.test(LB.text(c.querySelector('.sheet-h'))), 'the row ' + re + ' did not open its sheet'); LB.ok(c.querySelectorAll('.btn:not(.ghost)').length === 0, 'a filled button in a row\\'s sheet'); out.push(LB.text(c).slice(0, 110)); if (shSheetLow()) __swipe(c.querySelector('.sheet-h'), 0, 220); else __key('Escape'); LB.ok(!LB.sheet(), 'the sheet did not close'); }
      return out` },
  { name: 'gear', js: `document.querySelector('#vCatch .hero .gearb').click(); ${wait} LB.ok(view === 'set', 'the gear did not go to Settings'); const out = [view, !!document.getElementById('stratCard')]; go('catch'); return out` },
] };
