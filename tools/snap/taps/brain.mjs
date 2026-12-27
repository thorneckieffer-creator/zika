/* v77 · Brain: its four views and what their bars and counts open.
   Steps of the harness scenario taps-brain (tools/snap/scenarios.mjs). Each view is opened and measured (a phone's page
   is at most two screens: 1688 px), every bar, ring, count and day is tapped for the sheet behind it, by touch (a
   finger down and up, then the click a browser makes of it), by key (Enter on a row, Escape) and with a press and
   hold; the view is remembered across a reload; and nothing of it is saved in the deck. */
const B = `window.B = {
    ok(c, msg) { if (!c) throw new Error('taps-brain: ' + msg); return c; },
    wait: ms => new Promise(r => __realSetTimeout(r, ms || 60)),
    phone: () => innerWidth < 600,
    tap(el) { B.ok(el, 'nothing to tap'); __swipe(el, 0, 0, 1); el.click(); },
    enter(el) { B.ok(el, 'nothing to press Enter on'); el.focus(); __key('Enter', el); },
    sheet() { const m = document.getElementById('shSheet'), c = m && m.style.display === 'flex' && m.querySelector('.modal-card'); return c || null; },
    title() { const c = B.sheet(); return c ? c.querySelector('.sheet-h b').textContent : ''; },
    rows: () => document.querySelectorAll('#shSheet .br-list .rw').length,
    parts: () => [...document.querySelectorAll('#shSheet .br-parts button')].map(b => [b.textContent.replace(/ · \\d+$/, ''), +b.textContent.match(/(\\d+)$/)[1], b.classList.contains('on')]),
    page(what) { const h = document.documentElement.scrollHeight, w = document.documentElement.scrollWidth;
      B.ok(w <= innerWidth, what + ' scrolls sideways: ' + w + ' in ' + innerWidth);
      if (B.phone()) B.ok(h <= 1688, what + ' is ' + h + ' px on the phone, over two screens');
      B.ok(!document.querySelector('#vBrain select, #vBrain input:not([type=range]), #vBrain textarea'), what + ' holds a setting (a box or a switch)');
      B.ok(![...document.querySelectorAll('#vBrain .small.muted, #vBrain .rw .d')].some(e => !e.closest('.hnote') && e.getClientRects().length && e.getBoundingClientRect().height > 44), what + ' has a paragraph on the page');
      return h; },
    sig: () => JSON.stringify([S.cards, S.settings]),
  };`;
export default {
  at: Date.parse('2026-12-11T09:30:00+08:00'),
  local: { zika_sync_meta: JSON.stringify({ at: 0, dirty: false, remoteDev: '' }) },
  steps: [
    /* five words of three lessons are put on the shelf first (a throw-away deck), so that the shelf has its two rows and
       "the whole shelf" to open */
    { name: 'progress', js: `${B}
        const was = shUi('brainView'); const l0 = bookRange(brainScope === 'all' ? 1 : brainScope)[0], pick = (l, n) => (LESSON_WORDS[l] || []).filter(w => !isName(w)).slice(0, n);
        B.seed = pick(l0, 3).concat(pick(l0 + 1, 1), pick(l0 + 2, 1)); B.seed.forEach(w => markMastered(w.id));
        go('brain'); await B.wait(); window.scrollTo(0, 0); B.s0 = B.sig();
        const tabs = [...document.querySelectorAll('#vBrain > .seg.wide button')].map(b => b.textContent);
        B.ok(tabs.join() === 'Progress,Time-lapse,TOCFL,Families', 'the four buttons: ' + tabs);
        B.ok(was === undefined && brainView === 'progress' && shUi('brainView') === 'progress', 'a device that remembers no view does not open on Progress');
        const bars = [...document.querySelectorAll('#vBrain .brbar .brbar-h b')].map(b => b.textContent);
        const held = document.querySelector('#vBrain .br-held'), rows = [...held.querySelectorAll('.br-lrow')];
        B.ok(bars.length === 2 && document.querySelector('#vBrain > .card') === held && held.querySelectorAll('.br-big').length === 2, 'Progress does not open on what has held');
        B.ok(rows.length === brLessons().length && rows.every(r => r.querySelectorAll('.kn-bar').length === 2), 'not a row a lesson, or a row without its two bars');
        B.ok(!B.phone() || held.getBoundingClientRect().bottom <= innerHeight, 'what has held does not fit on one screen');
        B.ok(!document.getElementById('tlGrid'), 'the time-lapse is on the page of another view');
        B.ok([...document.querySelectorAll('#vBrain > .seg.wide button')].every(b => b.scrollWidth <= b.clientWidth), 'a view button is cut short');
        return [bars, rows.length, document.querySelector('#vBrain .br-pace').textContent, B.page('Progress')]` },
    { name: 'a-lesson-of-the-card', js: `const row = document.querySelector('#vBrain .br-lrow'), l = brLessons()[0]; B.tap(row); await B.wait(); const p = B.parts();
        B.ok(B.title().startsWith(lnLabel(l)) && p.map(x => x[0]).join() === 'Read,Write' && p[1][1] === brLessonIds(l, 'w').length, 'a row did not open its lesson: ' + B.title() + ' ' + JSON.stringify(p));
        const d = tmToday(), ids = brLessonIds(l, 'w').map(id => knRank(knGet(id, 'w'), d)), tags = BRL.parts[1].rows.map(r => r.tag); B.ok(JSON.stringify(tags.map(t => t === 'slipped')) === JSON.stringify(tags.map(t => t === 'slipped').sort((a, b) => b - a)), 'the slipped words do not come first');
        const refresh = [...document.querySelectorAll('#shSheet .sacts .btn')].some(b => b.textContent === 'Refresh these'); B.ok(refresh === rfIds('l' + l).length > 0, 'Refresh is offered, or missing, wrongly');
        return [B.title(), p, ids.filter(x => x === 0).length, refresh]` },
    { name: 'the-two-numbers', js: `shClose(); const b = document.querySelectorAll('#vBrain .br-big')[1], n = +b.querySelector('b').textContent; B.tap(b); await B.wait();
        B.ok(/^Write, 2 weeks or more/.test(B.title()) && document.querySelectorAll('#shSheet .shchip').length === n, 'the number of Write did not open its ' + n + ' words'); const w = [...document.querySelectorAll('#shSheet .sacts .btn')].pop(); B.ok(w && /Waiting for proof/.test(w.textContent), 'the words marked by hand are not said to wait');
        B.tap(w); await B.wait(); B.ok(B.title() === 'Waiting for proof' && B.parts()[0][1] >= B.seed.length, 'the words that wait: ' + JSON.stringify(B.parts())); const out = [n, B.parts()]; shClose(); return out` },
    { name: 'bar-counts-are-its-parts', noShot: true, js: `const out = []; for (const bar of document.querySelectorAll('#vBrain .brbar')) { const h = bar.querySelector('.brbar-h span').textContent, m = h.match(/^(\\d+) can write · (\\d+) can read · (\\d+)$/);
        B.ok(m, 'a bar does not say its counts as its sheet splits them: ' + h); bar.click(); await B.wait(); const p = Object.fromEntries(B.parts().map(x => [x[0], x[1]]));
        B.ok((p['Can write'] || 0) === +m[1] && (p['Can read'] || 0) === +m[2], 'the bar says ' + h + ', its sheet ' + JSON.stringify(p));
        const segs = [...bar.querySelectorAll('.brseg button')].map(b => { const x = b.title.match(/^(\\d+) (.+)$/); return [brCap(x[2]), +x[1]]; });
        for (const [l, n] of segs) B.ok(p[l] === n, 'the part ' + l + ' of ' + bar.querySelector('b').textContent + ' counts ' + n + ', its sheet ' + p[l]);
        B.ok(Object.values(p).reduce((a, n) => a + n, 0) === +m[3], 'the sheet of ' + h + ' does not add up to the bar');
        const name = bar.querySelector('b').textContent; shClose();
        for (const b of bar.querySelectorAll('.brseg button')) { B.tap(b); await B.wait(); const on = B.parts().find(x => x[2]), n = +b.title.match(/^\\d+/)[0];
          B.ok(B.title().startsWith(name) && on && on[1] === n, 'the part ' + b.title + ' of ' + name + ' opened ' + B.title() + ' ' + JSON.stringify(on)); shClose(); }
        out.push(h, segs); } return out` },
    { name: 'bar-part-by-touch', js: `const seg = document.querySelector('#vBrain .brbar .brseg button'), n = +seg.title.match(/^\\d+/)[0]; B.tap(seg); await B.wait();
        const on = B.parts().find(p => p[2]); B.ok(/^Core 1000/.test(B.title()) && on && on[1] === n && B.rows() === Math.min(n, BR_LIM), 'a part of the Core 1000 bar did not open its ' + n + ' words');
        B.ok(B.parts().reduce((a, p) => a + p[1], 0) === lvCoreMeter().n, 'the parts do not add up to the bar');
        return [B.title(), B.parts(), B.rows()]` },
    { name: 'hold-a-word', js: `const el = document.querySelector('#shSheet .br-list .rw .zh'), h = __hold(el); __tick(500); const p = document.getElementById('dcPeek');
        B.ok(p && p.style.display !== 'none' && p.textContent.trim(), 'press and hold on a word of the list shows no quick entry'); const out = p.textContent.trim().slice(0, 40); window.__h = h; return out` },
    { name: 'hold-let-go', noShot: true, js: `__h.up(); const p = document.getElementById('dcPeek'); B.ok(p.style.display === 'none', 'the quick entry stayed up'); B.ok(!dcIsOpen() && B.sheet(), 'letting go opened or closed something'); return p.style.display` },
    { name: 'word-by-key', js: `const r = document.querySelector('#shSheet .br-list .rw'), t = r.querySelector('.zh').textContent; B.enter(r); await B.wait(300);
        B.ok(dcIsOpen() && dcTop() === dcHead(t), 'Enter on a word row did not open its entry'); return dcTop()` },
    { name: 'escape-twice', noShot: true, js: `__key('Escape'); const a = dcIsOpen(); __key('Escape'); B.ok(!a && !B.sheet(), 'Escape did not close the entry, then the sheet'); return [a, !!B.sheet()]` },
    { name: 'bar-name-by-key', js: `B.enter(document.querySelectorAll('#vBrain .brbar')[0]); await B.wait();
        B.ok(/^Core 1000/.test(B.title()) && B.parts().length === 5, 'Enter on the Core 1000 bar did not open it');
        const other = [...document.querySelectorAll('#shSheet .br-parts button')].filter(b => !b.disabled && !b.classList.contains('on')).pop(); if (other) { B.tap(other); B.ok(other.textContent === document.querySelector('#shSheet .br-parts .on').textContent, 'a part of the sheet did not switch'); }
        return [B.title(), B.parts(), B.rows(), [...document.querySelectorAll('#shSheet .sacts .btn')].map(b => b.textContent)]` },
    { name: 'pull-down-closes', noShot: true, js: `const c = B.sheet(), y = scrollY; c.scrollTop = 0; __swipe(c.querySelector('.sheet-h'), 0, 220); if (!shSheetLow()) __key('Escape');
        B.ok(!B.sheet() && scrollY === y, 'the sheet did not close, or the page behind moved'); return shSheetLow() ? 'pulled down' : 'a side panel: Escape'` },
    { name: 'level-bar', js: `const bar = document.querySelectorAll('#vBrain .brbar')[1]; B.tap(bar.querySelector('.brseg button:last-child')); await B.wait();
        B.ok(/^TOCFL level [1-5]$/.test(B.title()) && B.parts().length === 5 && B.parts().some(p => p[2]), 'the TOCFL bar did not open its level'); return [B.title(), B.parts()]` },
    { name: 'pace', js: `shClose(); B.tap(document.querySelector('#vBrain .br-pace')); const L = [...document.querySelectorAll('#shSheet .lab')].map(e => e.textContent);
        B.ok(B.title() === 'My study' && L.length === 6, 'the pace line did not open My study: ' + [B.title(), L]); return L` },
    { name: 'ring', js: `shClose(); const r = document.querySelector('#vBrain .br-ring'), n = +r.title.match(/of (\\d+) characters/)[1]; B.tap(r); await B.wait();
        B.ok(/^Characters · B\\d L\\d+$/.test(B.title()) && B.parts().reduce((a, p) => a + p[1], 0) === n, 'a ring did not open its ' + n + ' characters');
        B.ok(document.querySelector('#shSheet .br-list .tile'), 'no character in the list'); return [B.title(), B.parts()]` },
    { name: 'count-and-scope', js: `shClose(); B.tap(document.querySelector('#vBrain .br-count')); const t = B.title(); B.ok(/^Characters · Book \\d$/.test(t), 'the count did not open the book: ' + t);
        shClose(); B.tap(document.querySelector('#vBrain .br-h .btn')); B.ok(B.title() === 'Which book', 'no scope sheet'); const was = brainScope;
        B.tap([...document.querySelectorAll('#shSheet .fopts button')].pop()); B.ok(brainScope === 'all' && !B.sheet() && document.querySelectorAll('#vBrain .br-ring').length === BOOKS.length, 'Everything is not a ring a book');
        const h = B.page('Progress, every book'); brScopeSet(was); return [t, h]` },
    { name: 'wall-by-key', js: `B.enter([...document.querySelectorAll('#vBrain .rw')].find(r => /The wall/.test(r.textContent))); await B.wait();
        const c = B.sheet(); B.ok(c && c.classList.contains('br-wall') && c.querySelectorAll('.wall .tile').length === +c.querySelector('.br-hero').textContent.match(/of (\\d+)/)[1], 'the wall does not hold a tile for each character');
        B.tap(c.querySelector('.stagebar button')); B.tap([...c.querySelectorAll('.segbar button')].find(b => b.textContent === 'Words')); B.ok(brainWall === 'words' && B.sheet() === c, 'the wall did not turn to words in place');
        B.tap([...c.querySelectorAll('.segbar button')].find(b => b.textContent === 'Lesson')); B.ok(brainGroup === 'lesson' && /^B\\d L\\d/.test(c.querySelector('.grp').textContent), 'no grouping by lesson');
        const tile = c.querySelector('.wall .tile'); B.tap(tile); await B.wait(300); B.ok(dcIsOpen(), 'a tile did not open its entry'); const top = dcTop(); dcClose();
        return [c.querySelectorAll('.wall .tile').length, top]` },
    { name: 'word-types', js: `shClose(); B.tap([...document.querySelectorAll('#vBrain .rw')].find(r => /By word type/.test(r.textContent))); B.ok(/^By word type/.test(B.title()), 'no word types');
        const tiles = document.querySelectorAll('#shSheet .ctile'); B.ok(tiles.length >= 5, 'word types: ' + tiles.length); const n = +tiles[0].querySelector('.ct-n').textContent.split('/')[1];
        B.tap(tiles[0]); const c = B.sheet(); B.ok(brainCat && c.classList.contains('br-wall') && c.querySelectorAll('.wall .tile').length === n && c.querySelector('.fchip'), 'a type did not open the wall on its ' + n + ' words');
        const shown = c.querySelector('.fchip').textContent; B.tap(c.querySelector('.fchip')); B.ok(brainCat === null && !B.sheet().querySelector('.fchip'), 'the chip did not take the type away'); return [tiles.length, n, shown]` },
    { name: 'time-lapse', js: `shClose(); brainWall = 'chars'; brainGroup = 'level'; B.tap(document.querySelectorAll('#vBrain > .seg.wide button')[1]); await B.wait(); window.scrollTo(0, 0);
        const cv = document.getElementById('tlGrid'), sp = tlSpan(); B.ok(brainView === 'time' && shUi('brainView') === 'time' && !document.querySelector('#vBrain .brbars'), 'not the time-lapse view');
        B.ok(cv && sp && cv.clientWidth > 200 && Math.abs(cv.width - Math.round(cv.clientWidth * devicePixelRatio)) <= 1 && cv.height > 0, 'the grid is not drawn for its width');
        B.ok(cv.getBoundingClientRect().right <= innerWidth && document.querySelector('#vBrain .tl-lines'), 'the grid or the chart is off the page');
        return [cv.clientWidth, cv.clientHeight, sp.z - sp.a, B.page('Time-lapse')]` },
    { name: 'the-day', js: `B.tap(document.querySelector('#vBrain .tl-day')); await B.wait(); const t = B.title(), p = B.parts();
        B.ok(t === document.getElementById('tlDate').textContent && /^From this day/m.test(document.querySelector('#shSheet .br-sub').innerText) && p.map(x => x[0]).join() === '1 month,2 weeks,3 days or a week,Just learned,You said so,Not started' && p.reduce((a, x) => a + x[1], 0) === tlWords().length, 'the date did not open its day, by what is proved'); return [t, p, document.querySelector('#shSheet .br-sub').textContent]` },
    { name: 'a-day-of-the-chart', js: `shClose(); const sp = tlSpan(), tap = document.querySelector('#vBrain .tl-tap'), r = tap.getBoundingClientRect(); __swipe(tap, 0, 0, 1);
        tap.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + 1, clientY: r.top + 10 })); await B.wait();
        B.ok(TL.day === sp.a && B.title() === tlDayLabel(sp.a) && document.getElementById('tlDate').textContent === tlDayLabel(sp.a) && +document.getElementById('tlScrub').value === sp.a, 'a tap on the chart did not show that day');
        B.ok(B.parts()[0][0] === '6 weeks or ★' && document.getElementById('tlKey').textContent.includes('Under 3 weeks'), 'a day from before v93 does not keep its old names'); const out = [B.title(), B.parts()];
        shClose(); B.tap(document.getElementById('tlGrid')); B.ok(B.title() === tlDayLabel(sp.a), 'the grid did not open its day'); shClose(); tlGo(sp.z); return out` },
    { name: 'tocfl', js: `B.tap(document.querySelectorAll('#vBrain > .seg.wide button')[2]); await B.wait(); window.scrollTo(0, 0);
        B.ok(brainView === 'tocfl' && !document.getElementById('tlGrid'), 'the time-lapse grid outlived its view'); tlMount(); tlResize(); __tick(300);
        const t = document.getElementById('vBrain').textContent; B.ok(/Core 1000/.test(t) && /TBCL levels 1–5/.test(t) && document.querySelectorAll('#vBrain .lvlv').length === 5 && document.querySelectorAll('#vBrain .lvles').length >= 1, 'the TOCFL view is missing a part');
        B.ok(document.querySelectorAll('#vBrain .gearb').length === 2, 'the dates and the Core 1000 have no gear');
        return [document.querySelector('#vBrain .lvtt').textContent.trim(), document.querySelectorAll('#vBrain .lvles').length, B.page('TOCFL')]` },
    { name: 'level-by-key', js: `const L = lvLevels(5); B.enter(document.querySelector('#vBrain .lvlv')); await B.wait();
        B.ok(B.title() === 'TBCL level 1' && B.parts().reduce((a, p) => a + p[1], 0) === L[1].n, 'level 1 does not list its ' + L[1].n + ' words'); const a = B.parts();
        shClose(); const seg = document.querySelectorAll('#vBrain .lvlv')[1].querySelector('.brseg button:last-child'), n = +seg.title.match(/^\\d+/)[0]; B.tap(seg);
        const on = B.parts().find(p => p[2]); B.ok(B.title() === 'TBCL level 2' && on[1] === n, 'a part of level 2 did not open its ' + n + ' words'); return [a, B.parts()]` },
    { name: 'lesson-by-level', js: `shClose(); const row = document.querySelector('#vBrain .lvles'), n = +row.querySelector('.small').textContent.match(/^\\d+/)[0]; B.enter(row); await B.wait();
        B.ok(/words by level$/.test(B.title()) && B.parts().reduce((a, p) => a + p[1], 0) === n, 'a lesson does not list its ' + n + ' words by level'); const a = [B.title(), B.parts()];
        shClose(); const seg = row.querySelector('.brseg button:last-child'); B.tap(seg); B.ok(B.parts().find(p => p[2])[1] === +seg.title.match(/^\\d+/)[0], 'a part of a lesson bar did not open'); return a` },
    { name: 'core-and-kinds', js: `shClose(); B.tap(document.querySelector('#vBrain .lvcore')); B.ok(/^Core 1000/.test(B.title()), 'the Core 1000 card did not open'); const core = B.parts();
        shClose(); B.enter([...document.querySelectorAll('#vBrain .rw')].find(r => /Kinds of word/.test(r.textContent))); await B.wait();
        const k = document.querySelectorAll('#shSheet .lvcat'); B.ok(B.title() === 'Kinds of word' && k.length === lvCats().length && k.length > 0, 'the kinds of word: ' + k.length);
        const name = k[0].querySelector('.lvl').textContent; B.tap(k[0]); await B.wait(300); B.ok(B.title().indexOf(name) === 0, 'a kind did not open its sheet'); return [core, k.length, B.title()]` },
    { name: 'the-gear', js: `shClose(); B.tap(document.querySelector('#vBrain .lvtt .gearb')); __tick(100); await B.wait(); B.ok(view === 'set', 'the gear did not go to Settings'); const there = !!document.getElementById('termCard');
        go('brain'); B.ok(brainView === 'tocfl', 'coming back, the view was forgotten'); return there` },
    { name: 'families', js: `B.tap(document.querySelectorAll('#vBrain > .seg.wide button')[3]); await B.wait(); window.scrollTo(0, 0);
        const fams = document.querySelectorAll('#vBrain .ph').length; B.ok(brainView === 'fam' && fams >= 1 && fams <= 24, 'families on the page: ' + fams);
        const h = B.page('Families'); B.tap(document.querySelector('#vBrain .ph-k')); await B.wait(); B.ok(/family/.test(B.title()) && document.querySelectorAll('#shSheet .phlist .lvrow').length >= 2, 'a sound part did not open its family');
        const el = document.querySelector('#shSheet .phlist .zh'), hd = __hold(el); __tick(500); const p = document.getElementById('dcPeek'), peek = p && p.style.display !== 'none'; hd.up(); B.ok(peek, 'no quick entry in a family');
        return [fams, h, B.title()]` },
    { name: 'every-family', js: `shClose(); const all = [...document.querySelectorAll('#vBrain .rw')].find(r => /^All \\d+ families/.test(r.textContent)); if (!all) return 'all of them are on the page';
        B.enter(all); await B.wait(); const n = B.rows(); B.ok(n === phSeries().rows.length && n > 24, 'not every family: ' + n);
        B.enter(document.querySelector('#shSheet .br-list .rw')); await B.wait(); B.ok(/family/.test(B.title()), 'a family row did not open its family'); return n` },
    { name: 'shelf', js: `shClose(); const waits = [...document.querySelectorAll('#vBrain .rw')].find(r => /^Waiting for proof/.test(r.textContent)); B.ok(waits, 'the words marked by hand do not wait for proof'); B.tap(waits); await B.wait();
        const said = [...document.querySelectorAll('#shSheet .br-list .zh')].map(e => e.textContent); B.ok(B.seed.every(w => said.includes(w.t)), 'the words just marked are not among those that wait');
        /* one of them, proved three weeks ago and left alone since: on the shelf, faded; put back after (nothing-saved) */
        shClose(); const cid = B.seed[0].id + ':prod', was = S.cards[cid], day = tmAdd(tmToday(), -21); S.cards[cid] = Object.assign({}, was, { reps: 3, last: tmMs(day), k: { p: 15, b: 0, y: day, l: day } }); delete S.cards[cid].known; delete S.cards[cid].mastAt; QV++; brGo('fam');
        const row = [...document.querySelectorAll('#vBrain .rw')].find(r => /^B\\d L\\d/.test(r.textContent)); B.ok(row, 'the shelf has no lesson'); B.tap(row); await B.wait();
        const chips = document.querySelectorAll('#shSheet .shchip'); B.ok(/^Write, 2 weeks or more · B\\d L\\d/.test(B.title()) && chips.length === 1 && chips[0].querySelector('b').textContent === B.seed[0].t && chips[0].classList.contains('faded') && /2 weeks, fading/.test(chips[0].textContent), 'the shelf lesson does not hold the word proved for two weeks, faded');
        B.tap(chips[0]); await B.wait(300); B.ok(dcIsOpen(), 'a shelf word did not open its entry'); dcClose(); shClose(); brShelfOpen(); const out = [B.title(), chips.length, said.length]; shClose(); S.cards[cid] = was; QV++; brGo('fam'); return out` },
    { name: 'nothing-saved', noShot: true, js: `shClose(); B.ok(B.sig() === B.s0, 'opening the Brain changed a card or a setting'); return [shUi('brainView'), Object.keys(S.cards).length]` },
    { name: 'open-again', reload: true },
    { name: 'remembered', js: `const ok = (c, msg) => { if (!c) throw new Error('taps-brain: ' + msg); }; const first = brainView; go('brain'); await new Promise(r => __realSetTimeout(r, 60));
        ok(first === '' && brainView === 'fam' && document.querySelector('#vBrain .phgrid'), 'the last view was not remembered: ' + brainView);
        brainView = 'tocfl'; go('brain'); ok(document.querySelector('#vBrain .lvlv') && shUi('brainView') === 'tocfl', 'a view asked for (Today, TOCFL) was not shown');
        brainView = 'chars'; go('brain'); ok(brainView === 'progress' && document.querySelector('#vBrain .br-held'), 'the old name chars is not Progress');
        brainView = 'words'; go('brain'); ok(brainView === 'progress' && brainWall === 'words', 'the old name words is not Progress');
        return [first, shUi('brainView')]` },
  ],
};
