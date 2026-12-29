/* v77 · My words: the first view, the three lists (My own, From class, Core 1000), a word's sheet, the filter sheet,
   the sheets behind a number and a group, the two settings in Settings.
   Steps of the harness scenario taps-my-words (tools/snap/scenarios.mjs): the fixture deck (no words of his own, the
   day's set not done, so nothing comes in by itself), on the morning of 11 December. A step that proves a rule throws
   when the rule fails. MWT.ok throws; MWT.sheet() is the open sheet's card; MWMWT.close() closes it the way that size does
   (a pull down on a phone and an upright tablet, Escape at the side panel). */
const head = `window.MWT = { ready() { const q = myQueue(); return String(q.learn.length + q.rev.length + q.fresh.length); }, ok(c, msg) { if (!c) throw new Error('taps-my-words: ' + msg); return c; },
  wait: () => new Promise(r => __realSetTimeout(r, 80)),
  sheet() { const m = document.getElementById('shSheet'); return m && m.style.display === 'flex' ? m.firstElementChild : null; },
  txt: el => el ? el.textContent.replace(/\\s+/g, ' ').trim() : '',
  btn: (root, t) => [...root.querySelectorAll('button, .link')].find(b => b.textContent.trim().startsWith(t)),
  low: () => !matchMedia('(min-width:1000px)').matches,
  close() { const c = MWT.sheet(); if (!c) return 'no sheet'; if (MWT.low()) { __swipe(c.querySelector('.sheet-h') || c, 0, 220); } else __key('Escape'); return MWT.sheet() ? 'STILL OPEN' : MWT.low() ? 'pulled down' : 'escape'; },
  /* rule 3: a row is its text and at most one control */
  rows(sel) { const rs = [...document.querySelectorAll(sel)]; rs.forEach(r => { const n = r.querySelectorAll('button, a, input, select').length; MWT.ok(n <= 1, 'a row with ' + n + ' controls: ' + MWT.txt(r)); }); return rs; },
  /* rules 1, 2 and 4 on what the tab shows now: no sideways scroll, one filled button at most, no setting, no paragraph */
  page(name, max) { const v = document.getElementById('vMy'), h = document.documentElement.scrollHeight;
    MWT.ok(document.documentElement.scrollWidth <= innerWidth, name + ' scrolls sideways');
    if (max && innerWidth < 500) MWT.ok(h <= max, name + ' is ' + h + ' px on the phone: more than ' + max);
    MWT.ok(v.querySelectorAll('.btn:not(.ghost)').length <= 1, name + ' has more than one filled button');
    MWT.ok(!v.querySelector('input[type=number], select, .tgl'), name + ' holds a setting');
    [...v.querySelectorAll('.small.muted, .sub')].forEach(e => MWT.ok(e.getBoundingClientRect().height <= 24, name + ' has more than one line: ' + MWT.txt(e).slice(0, 60)));
    return h; },
  cls: () => Object.keys(myDeck().w).filter(id => myDeck().w[id].cls).length };`;

export default { at: Date.parse('2026-12-11T09:30:00+08:00'), local: { zika_sync_meta: JSON.stringify({ at: 0, dirty: false, remoteDev: '' }) }, steps: [
  { name: 'seed', noShot: true, js: `${head}
      go('my'); await cwLoad(); await MWT.wait();
      myAdd('夜市', 'yèshì', 'night market', ['t1']); myAdd('悠遊卡', 'yōuyóukǎ', 'EasyCard', ['t2']); myAdd('存錢', 'cún qián', 'save money'); save(); renderMy();
      return [Object.keys(myDeck().w).length, cwReady(), (tmNow().left + tmNow().again.length) > 0]` },
  { name: 'first-view', js: `window.scrollTo(0, 0); const v = document.getElementById('vMy'), h = MWT.page('the first view', 1688);
      MWT.ok(v.querySelectorAll('.btn:not(.ghost)').length === 1 && /^Study/.test(MWT.txt(v.querySelector('.btn.big'))), 'Study is not the one filled button');
      const rows = MWT.rows('#vMy .rw.my-src'); MWT.ok(rows.length === 3 && rows.every(r => r.querySelector('.rw-bar i')), 'not three rows with a thin bar each');
      MWT.ok(/^\\+ Add/.test(MWT.txt(v.querySelector('.my-head .btn.ghost'))), 'no + Add in the title row');
      return [h, rows.map(r => r.querySelector('b').textContent), 'ready ' + v.querySelector('.my-n').textContent, 'in the queue ' + MWT.ready()]` },
  { name: 'about', js: `document.querySelector('#vMy .my-head .qm').click(); const c = MWT.sheet(); MWT.ok(c && c.classList.contains('helpsheet'), 'the ? opened no sheet');
      const t = MWT.txt(c.querySelector('.sheet-h b')), words = MWT.txt(c).length; return [t, words > 200, MWT.close()]` },
  { name: 'add', js: `MWT.btn(document.querySelector('#vMy .my-head'), '+ Add').click(); MWT.ok(document.getElementById('myT'), 'the add sheet did not open');
      const put = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
      put('myT', '滷肉飯'); put('myP', 'lǔròufàn'); put('myM', 'braised pork rice'); mySaveOne();
      const v = document.getElementById('vMy'), own = MWT.txt(v.querySelector('.rw.my-own b')), n = v.querySelector('.my-n').textContent, b = MWT.ready();
      MWT.ok(own === 'My own · 4' && n === '4' && b === '4', 'the counts did not follow the new word at once: ' + [own, n, b]);
      __key('Escape'); MWT.ok(!MWT.sheet(), 'Escape left the add sheet open'); return [own, n, b]` },
  { name: 'ready-number', js: `document.querySelector('#vMy .my-n').click(); const c = MWT.sheet(); MWT.ok(c && /^Ready now/.test(MWT.txt(c.querySelector('.sheet-h b'))), 'the number opened no sheet');
      const rows = MWT.rows('#shSheet .rw.mw'); MWT.ok(rows.length === 4, 'the sheet does not list the four words behind the number'); MWT.ok(c.hasAttribute('data-peek'), 'its words do not answer a hold');
      return [MWT.txt(c.querySelector('.dc-lab')), rows.map(r => r.querySelector('.zh').textContent)]` },
  { name: 'ready-word-by-key', js: `const row = document.querySelector('#shSheet .rw.mw'); row.focus(); __key('Enter', row); const c = MWT.sheet();
      MWT.ok(c && c.classList.contains('mwsheet'), 'Enter on a row opened no word sheet'); MWT.ok(MWT.btn(c, '‹ Ready now'), 'no way back to the list it came from');
      const word = MWT.txt(c.querySelector('.mw-zh')); MWT.btn(c, '‹ Ready now').click(); MWT.ok(/^Ready now/.test(MWT.txt(MWT.sheet().querySelector('.sheet-h b'))), 'the way back did not go back');
      return [word, MWT.close()]` },
  { name: 'gear-to-settings', js: `document.querySelector('#vMy .my-now .gearb').click(); __tick(100); await MWT.wait(); const c = document.getElementById('mySetCard');
      MWT.ok(view === 'set' && c, 'the gear did not open Settings at My words'); const d = myDeck(), was = [d.perDay, !!d.both];
      c.querySelector('.tgl').click(); MWT.ok(myDeck().both === !was[1], 'Both directions did not switch'); MWT.ok(document.querySelector('#mySetCard .tgl').classList.contains('on') === !was[1], 'the switch was not painted again');
      document.querySelector('#mySetCard .tgl').click();
      const inp = document.querySelector('#mySetCard input[type=number]'); inp.value = '7'; inp.dispatchEvent(new Event('change', { bubbles: true })); const set = myDeck().perDay;
      const again = document.querySelector('#mySetCard input[type=number]'); again.value = String(was[0]); again.dispatchEvent(new Event('change', { bubbles: true }));
      MWT.ok(set === 7 && myDeck().perDay === was[0] && !!myDeck().both === was[1], 'New cards a day did not follow the box'); return [was, set, MWT.txt(c.querySelector('.lab'))]` },
  { name: 'my-own-by-key', js: `go('my'); const row = document.querySelector('#vMy .rw.my-own'); row.focus(); __key('Enter', row); MWT.ok(MY.mode === 'own', 'Enter on the row did not open My own');
      const h = MWT.page('My own'), rows = MWT.rows('#myList .rw.mw'); MWT.ok(rows.length === 4 && rows.every(r => r.querySelector('.spk') && r.querySelector('.zh') && r.querySelector('.d')), 'a word row is not the word, its meaning and the speaker');
      MWT.ok(document.getElementById('myList').hasAttribute('data-peek'), 'the list does not answer a hold'); return [h, rows.map(MWT.txt)]` },
  { name: 'word-sheet', js: `const row = [...document.querySelectorAll('#myList .rw.mw')].find(r => r.textContent.includes('存錢')); row.click(); const c = MWT.sheet();
      MWT.ok(c && MWT.txt(c.querySelector('.mw-zh')) === '存錢', 'the row opened no sheet of its own'); MWT.ok(c.querySelector('.cw-m'), 'a word of his own that she used has no class mark');
      const acts = [...c.querySelectorAll('.sacts .btn')].map(MWT.txt); ['Put it on the writing ladder', 'Edit', 'Strokes', 'Open in the dictionary', 'Delete'].forEach(a => MWT.ok(acts.some(x => x.startsWith(a)), 'the sheet has no ' + a));
      MWT.ok(!c.querySelector('.btn:not(.ghost)'), 'a filled button in a word sheet'); return [MWT.txt(c.querySelector('.mw-st')), acts]` },
  { name: 'ladder-on-and-off', js: `const id = Object.keys(myDeck().w).find(k => myDeck().w[k].t === '存錢'); MWT.btn(MWT.sheet(), 'Put it on the writing ladder').click();
      MWT.ok(myOnLadder(id), 'not on the ladder'); MWT.ok(MWT.btn(MWT.sheet(), 'Take it off the writing ladder') && MWT.sheet().querySelector('.rdots'), 'the sheet did not follow');
      MWT.btn(MWT.sheet(), 'Take it off the writing ladder').click(); MWT.ok(!myOnLadder(id) && MWT.btn(MWT.sheet(), 'Put it on the writing ladder'), 'not off the ladder again'); return MWT.txt(document.querySelector('#toastHost .toast'))` },
  { name: 'strokes-and-dictionary', js: `MWT.btn(MWT.sheet(), 'Strokes').click(); await MWT.wait(); const n = document.getElementById('myStrokeHost').children.length; MWT.ok(n === 2, 'no strokes for its two characters');
      MWT.btn(MWT.sheet(), 'Open in the dictionary').click(); await MWT.wait(); const top = dcTop(); MWT.ok(top === '存錢' && dcIsOpen(), 'the dictionary did not open on the word'); dcClose();
      MWT.ok(MWT.sheet(), 'closing the dictionary closed the sheet under it'); return [n, top, MWT.close()]` },
  { name: 'edit-from-the-sheet', js: `[...document.querySelectorAll('#myList .rw.mw')].find(r => r.textContent.includes('悠遊卡')).click(); MWT.btn(MWT.sheet(), 'Edit').click();
      MWT.ok(document.getElementById('myT') && document.getElementById('myT').value === '悠遊卡', 'Edit did not open the word'); MWT.ok(MWT.btn(document.getElementById('shSheet'), 'Delete'), 'no Delete in the edit sheet');
      __key('Escape'); return !MWT.sheet()` },
  { name: 'filter-sheet', js: `MWT.btn(document.getElementById('vMy'), 'Filter').click(); const c = MWT.sheet(); MWT.ok(c && MWT.txt(c.querySelector('.sheet-h b')) === 'Filter', 'no filter sheet');
      const groups = [...c.querySelectorAll('.fgroup')].map(g => MWT.txt(g.querySelector('.lab')) + ': ' + [...g.querySelectorAll('.fopts button')].map(MWT.txt).join(' | '));
      MWT.ok(/^Topic: /.test(groups[0]) && MWT.btn(c, 'Edit topics'), 'no topics, or no way to the topic manager'); return groups` },
  { name: 'filter-by-topic', js: `[...MWT.sheet().querySelectorAll('.fopts button')].find(b => b.textContent.startsWith('Food')).click(); const show = MWT.txt(MWT.sheet().querySelector('.sacts .btn'));
      MWT.ok(MY.tp === 't1' && show === 'Show 1 word', 'the sheet did not count what the filter leaves: ' + show); MWT.sheet().querySelector('.sacts .btn').click(); MWT.ok(!MWT.sheet(), 'Show did not close the sheet');
      const v = document.getElementById('vMy'), chip = v.querySelector('.fchip'), study = v.querySelector('.btn.big'); MWT.page('My own, one topic');
      MWT.ok(chip && /^Food & drink/.test(MWT.txt(chip)), 'the chosen topic is not a chip'); MWT.ok(study && MWT.txt(study) === 'Study Food & drink', 'no Study for the topic');
      MWT.ok(document.querySelectorAll('#myList .rw.mw').length === 1, 'the list is not the topic'); return [MWT.txt(chip), MWT.txt(study), MWT.txt(document.getElementById('myCount'))]` },
  { name: 'chip-off', js: `document.querySelector('#vMy .fchip').click(); MWT.ok(MY.tp === null && !document.querySelector('#vMy .fchip') && document.querySelectorAll('#myList .rw.mw').length === 4, 'a tap on the chip did not take the filter away');
      return MWT.txt(document.getElementById('myCount'))` },
  { name: 'topics-from-the-filter', js: `myFilterSheet(); MWT.btn(MWT.sheet(), 'Edit topics').click(); const m = document.getElementById('shSheet');
      MWT.ok(m.querySelector('.my-tlist') && document.getElementById('myNewT'), 'the topic manager did not open'); const n = m.querySelectorAll('.my-trow').length; __key('Escape'); return n` },
  { name: 'hold-a-word', js: `const el = document.querySelector('#myList .rw.mw .zh'); window.__h = __hold(el); __tick(500); const p = document.getElementById('dcPeek');
      MWT.ok(p && p.style.display === 'block', 'a hold on a word of the list showed no quick entry'); return MWT.txt(p).slice(0, 60)` },
  { name: 'let-go', js: `__h.up(); MWT.ok(document.getElementById('dcPeek').style.display === 'none' && !MWT.sheet(), 'letting go left the entry up, or opened the row'); return MY.mode` },
  { name: 'from-class', js: `myBack(); document.querySelector('#vMy .rw.my-class').click(); await MWT.wait(); MWT.ok(MY.mode === 'class', 'the row did not open From class'); window.scrollTo(0, 0);
      const v = document.getElementById('vMy'), h = MWT.page('From class', 1688); MWT.ok(v.querySelector('.my-head .gearb') && v.querySelector('.my-head .qm'), 'no gear or no ? on the heading');
      MWT.rows('#cwList .rw'); MWT.ok(v.querySelectorAll('.cw-les').length >= 3 && v.querySelector('.cw-day') && v.querySelector('.cw-grp'), 'no lessons, class days or groups');
      MWT.ok(!v.querySelector('#cwList .rw.mw'), 'words on the page before a group is opened'); return [h, MWT.txt(v.querySelector('.my-counts')), MWT.txt(v.querySelector('.cw-les'))]` },
  { name: 'bar-answers', js: `const seg = document.querySelector('#vMy .my-bar i'), key = seg.className[1], o = cwMeter(cwIdx().list), said = CW_SEG.find(x => x[0] === key)[1]; seg.click(); MWT.ok(MY.st === LV_K.indexOf(key), 'a tap on the bar did nothing');
      const n = o[key], rows = MWT.rows('#cwList .rw.mw'); MWT.ok(rows.length === Math.min(n, 150) && MWT.txt(document.querySelector('#vMy .fchip')).startsWith(said), 'the bar did not show its words');
      const c = [...document.querySelectorAll('#vMy .mw-c')].find(e => !e.classList.contains('on')), its = MWT.txt(c); c.click(); const met = document.querySelectorAll('#cwList .rw.mw').length; MWT.ok(MY.st !== LV_K.indexOf(key) && met === Math.min(parseInt(its.replace(/,/g, '')), 150), 'a tap on a count did not show its words: ' + its + ', ' + met);
      document.querySelector('#vMy .fchip').click(); MWT.ok(MY.st === null && document.querySelector('#cwList .cw-les'), 'the chip did not bring the lessons back'); return [n, met]` },
  { name: 'lesson-by-key', js: `const closed = [...document.querySelectorAll('#cwList .cw-les')].find(r => r.querySelector('.chev').textContent === '▸'), before = document.querySelectorAll('#cwList .cw-grp').length;
      closed.focus(); __key(' ', closed); const after = document.querySelectorAll('#cwList .cw-grp').length; MWT.ok(after > before, 'space on a lesson did not open it'); MWT.rows('#cwList .rw');
      [...document.querySelectorAll('#cwList .cw-les')].filter(r => r.querySelector('.chev').textContent === '▾').slice(1).forEach(r => r.click()); return [before, after]` },
  { name: 'group-sheet', js: `window.scrollTo(0, 0); const g = [...document.querySelectorAll('#cwList .cw-grp')].find(r => / [2-9] to learn| \\d\\d to learn/.test(r.textContent)); window.__g = MWT.txt(g.querySelector('b')); g.click(); const c = MWT.sheet();
      MWT.ok(c && MWT.txt(c.querySelector('.sheet-h b')) === __g, 'the group opened no sheet'); const rows = MWT.rows('#shSheet .rw.mw'), all = MWT.btn(c, 'Learn all');
      MWT.ok(rows.length >= 2 && all && c.querySelectorAll('.btn:not(.ghost)').length === 1, 'no words, or Learn all is not its one filled button'); return [__g, rows.length, MWT.txt(all), MWT.txt(c.querySelector('.my-line'))]` },
  { name: 'hold-in-the-sheet', js: `const el = document.querySelector('#shSheet .rw.mw .zh'); const h = __hold(el); __tick(500); const p = document.getElementById('dcPeek'), up = p && p.style.display === 'block', t = MWT.txt(p).slice(0, 40);
      h.up(); MWT.ok(up && p.style.display === 'none', 'a hold in a sheet showed no quick entry'); MWT.ok(MWT.sheet().classList.contains('mwlist'), 'the hold opened the row'); return t` },
  { name: 'learn-one', js: `const r = cwIdx().list.find(x => x.g === __g && !x.cid && !cwMine(x)); window.__r = r.id; [...document.querySelectorAll('#shSheet .rw.mw')].find(e => e.querySelector('.zh').textContent === r.t).click();
      const c = MWT.sheet(); MWT.ok(c.classList.contains('mwsheet') && MWT.btn(c, 'Learn') && MWT.btn(c, 'Write it too') && MWT.btn(c, '‹ ' + __g), 'the sheet of a class word has no Learn, Write it too or way back');
      const was = [MWT.cls(), MWT.ready(), MWT.txt(document.querySelector('#vMy .my-counts'))], plan = JSON.stringify(tmNow());
      MWT.btn(c, 'Learn').click(); const w = myDeck().w[r.id]; MWT.ok(w && w.cls === r.l && w.tap === undefined && (w.g || []).includes('tclass'), 'Learn did not take the word in as a class word');
      const now = [MWT.cls(), MWT.ready(), MWT.txt(document.querySelector('#vMy .my-counts'))];
      MWT.ok(now[0] === was[0] + 1 && +now[1] === +was[1] + 1 && now[2] !== was[2], 'the counts did not follow at once: ' + was + ' → ' + now); MWT.ok(JSON.stringify(tmNow()) === plan, 'Today changed');
      MWT.ok(/in My words/.test(MWT.txt(MWT.sheet().querySelector('.mw-st'))) && !MWT.btn(MWT.sheet(), 'Learn') && MWT.btn(MWT.sheet(), 'Edit') && MWT.btn(MWT.sheet(), 'Delete'), 'the sheet did not follow'); return [r.t, was, now]` },
  { name: 'undo-it', js: `document.querySelector('#toastHost .tact').click(); MWT.ok(!myDeck().w[__r] && MWT.btn(MWT.sheet(), 'Learn'), 'Undo did not take it out again, or the sheet did not follow'); return [MWT.cls(), MWT.ready()]` },
  { name: 'learn-all', js: `MWT.btn(MWT.sheet(), '‹ ' + __g).click(); const c = MWT.sheet(), n = +MWT.txt(MWT.btn(c, 'Learn all')).replace(/\\D+/g, ''), was = MWT.cls(); MWT.btn(c, 'Learn all').click();
      MWT.ok(MWT.cls() === was + n, 'Learn all took ' + (MWT.cls() - was) + ' of ' + n); MWT.ok(!MWT.btn(MWT.sheet(), 'Learn all') && /all learned/.test(MWT.txt(MWT.sheet().querySelector('.my-line'))), 'the group sheet did not follow');
      const then = MWT.ready(); document.querySelector('#toastHost .tact').click(); MWT.ok(MWT.cls() === was && MWT.btn(MWT.sheet(), 'Learn all'), 'Undo did not put the group back'); return [n, then, MWT.ready(), MWT.close()]` },
  { name: 'search-and-taiwan', js: `const q = document.getElementById('cwQ'); q.value = 'qimo'; q.dispatchEvent(new Event('input', { bubbles: true })); const rows = MWT.rows('#cwList .rw.mw').map(r => r.querySelector('.zh').textContent);
      MWT.ok(rows.includes('期末考'), 'pinyin without tones did not find 期末考'); [...document.querySelectorAll('#cwList .rw.mw')].find(r => r.querySelector('.zh').textContent === '期末考').click();
      MWT.ok(MWT.sheet().querySelector('.cw-tw') && MWT.sheet().querySelector('.nlink'), 'the sheet has no Taiwan mark or no Notion link'); const from = MWT.txt(MWT.sheet().querySelector('.mw-from')); MWT.close();
      q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); return [rows, from]` },
  { name: 'learn-what-a-search-shows', js: `const q = document.getElementById('cwQ'); q.value = __g; q.dispatchEvent(new Event('input', { bubbles: true })); const l = MWT.btn(document.getElementById('cwList'), 'Learn the'), n = +MWT.txt(l).replace(/\\D+/g, ''), was = MWT.cls();
      MWT.ok(n > 0 && n <= document.querySelectorAll('#cwList .rw.mw').length, 'a search does not offer to learn what it shows'); l.click(); MWT.ok(MWT.cls() === was + n && !MWT.btn(document.getElementById('cwList'), 'Learn the'), 'it took ' + (MWT.cls() - was) + ' of ' + n + ', or the list did not follow');
      document.querySelector('#toastHost .tact').click(); MWT.ok(MWT.cls() === was && MWT.btn(document.getElementById('cwList'), 'Learn the'), 'Undo did not take them out again'); q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); return [__g, n]` },
  { name: 'filter-a-part-of-speech', js: `MWT.btn(document.getElementById('vMy'), 'Filter').click(); const c = MWT.sheet(), labs = [...c.querySelectorAll('.fgroup .lab')].map(e => MWT.txt(e).split(' · ')[0]);   /* v78: "Part of speech · what these are" */
      MWT.ok(labs.join() === 'Where it stands,Kind of word,Part of speech', 'the filter of From class is not where it stands, kind of word, part of speech: ' + labs);
      [...c.querySelectorAll('.fopts button')].find(b => /^Verbs/.test(b.textContent)).click(); [...MWT.sheet().querySelectorAll('.pos-kinds button')].find(b => /^Splitting verb · V-sep\\d/.test(MWT.txt(b))).click();   /* v78: the kinds under Verbs */ const show = MWT.txt(MWT.sheet().querySelector('.sacts .btn')); MWT.ok(MY.pos === 'pos-V-sep' && MWT.btn(MWT.sheet(), 'its sheet and drill'), 'no door to the kind’s own sheet');
      MWT.close(); const n = document.querySelectorAll('#cwList .rw.mw').length; MWT.ok(/^Splitting verb · V-sep/.test(MWT.txt(document.querySelector('#vMy .fchip'))) && n > 5, 'the page did not follow the filter'); return [show, n]` },
  { name: 'the-kinds-own-sheet', js: `MWT.btn(document.getElementById('vMy'), 'Splitting verb · V-sep: its sheet and drill').click(); await MWT.wait(); const m = document.getElementById('shSheet');
      MWT.ok(m.querySelector('.lvposcard') && MWT.btn(m, 'Drill this kind') && MWT.btn(m, 'Which is right?') && m.querySelector('.lvlist[data-peek]'), 'the part of speech sheet lost its card, drill, quiz or hold');
      __key('Escape'); myFilterSheet(); MWT.btn(MWT.sheet(), 'Clear the filter').click(); MWT.ok(!myFilterOn() && MWT.txt(MWT.sheet().querySelector('.sacts .btn')) === 'Show 828 words', 'Clear did not clear'); return MWT.close()` },
  { name: 'core-1000', js: `myBack(); document.querySelector('#vMy .rw.my-core').click(); MWT.ok(MY.mode === 'core', 'the row did not open the Core 1000'); const v = document.getElementById('vMy'), h = MWT.page('Core 1000', 1688);
      const groups = MWT.rows('#lvCoreList .rw.lv-grp').map(r => MWT.txt(r.querySelector('b'))); MWT.ok(groups.length === 3 && /^In My words/.test(groups[0]) && /^Waiting/.test(groups[1]) && /^Taught in the course/.test(groups[2]), 'not what is in, what is waiting and what the course teaches');
      MWT.ok(v.querySelector('.my-head .gearb') && !v.querySelector('#lvCoreList .rw.mw'), 'no gear, or words before a group is opened'); return [h, MWT.txt(v.querySelector('.my-counts')), groups]` },
  { name: 'core-waiting-by-key', js: `const g = document.querySelectorAll('#lvCoreList .rw.lv-grp')[1]; g.focus(); __key('Enter', g); const rows = MWT.rows('#lvCoreList .rw.mw'); MWT.ok(rows.length === 60, 'Enter did not open the group to sixty rows');
      document.querySelector('#lvCoreList .rw.my-more').click(); const more = document.querySelectorAll('#lvCoreList .rw.mw').length; MWT.ok(more === 120, 'Show more did not show more');
      const first = lvCoreWaiting()[0].f[0]; MWT.ok(rows[0].querySelector('.zh').textContent === first, 'the waiting words are not in the order they come in'); rows[0].isConnected ? rows[0].click() : document.querySelector('#lvCoreList .rw.mw').click();
      const c = MWT.sheet(); MWT.ok(/not in My words yet/.test(MWT.txt(c.querySelector('.mw-st'))) && !MWT.btn(c, 'Learn') && MWT.btn(c, 'Open in the dictionary'), 'a waiting word’s sheet is wrong'); const st = MWT.txt(c.querySelector('.mw-st')); return [first, more, st, MWT.close()]` },
  { name: 'core-search', js: `const q = document.getElementById('lvQ'); q.value = 'yinwei'; q.dispatchEvent(new Event('input', { bubbles: true })); const rows = MWT.rows('#lvCoreList .rw.mw').map(r => r.querySelector('.zh').textContent);
      MWT.ok(rows.includes('因為'), 'the search did not find 因為'); document.querySelector('#lvCoreList .rw.mw').click(); const st = MWT.txt(MWT.sheet().querySelector('.mw-st')); MWT.ok(/course · B\\d L\\d/.test(st), 'a course word is not marked as the course’s');
      MWT.close(); q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); return [rows, st]` },
  { name: 'core-gear', js: `document.querySelector('#vMy .my-head .gearb').click(); __tick(100); await MWT.wait(); MWT.ok(view === 'set' && document.getElementById('stratCard'), 'the gear did not open Settings at the daily numbers');
      return [...document.querySelectorAll('#stratCard .set-row b')].map(MWT.txt).filter(t => /Class words|Core 1000/.test(t))` },
  { name: 'study-keeps-its-swipes', js: `go('my'); document.querySelector('#vMy .btn.big').click(); MWT.ok(MY.mode === 'study' && MY.cur, 'Study did not start'); const was = MY.cur; myReveal();
      const sw = [...document.querySelectorAll('#vMy .grades [data-sw]')].map(b => b.dataset.sw).join(''); MWT.ok(sw === 'lur', 'the grade buttons lost their swipes: ' + sw);
      __swipe(document.querySelector('#vMy .stage'), 150, 5); __tick(300); MWT.ok(myDeck().c[was] && MY.done === 1, 'a swipe to the right did not grade the card'); __key('Escape');
      MWT.ok(MY.mode === 'list' && document.querySelector('#vMy .rw.my-src'), 'Escape did not come back to the first view'); return [was, sw, document.querySelector('#vMy .my-n').textContent, MWT.ready()]` },
  { name: 'delete-and-undo', js: `myOwnShow(); const id = Object.keys(myDeck().w).find(k => myDeck().w[k].t === '滷肉飯'), before = JSON.stringify({ ...myDeck(), gone: undefined }); [...document.querySelectorAll('#myList .rw.mw')].find(r => r.textContent.includes('滷肉飯')).click();
      MWT.btn(MWT.sheet(), 'Delete').click(); MWT.ok(!myDeck().w[id] && !MWT.sheet() && document.querySelectorAll('#myList .rw.mw').length === 3, 'Delete did not delete, or left its sheet up');
      document.querySelector('#toastHost .tact').click(); MWT.ok(JSON.stringify({ ...myDeck(), gone: undefined }) === before && myDeck().gone[id] < 0 && document.querySelectorAll('#myList .rw.mw').length === 4, 'Undo did not put the word back as it was'); myBack(); return MWT.txt(document.querySelector('#vMy .rw.my-own b'))` },
] };
