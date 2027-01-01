/* v77 · Grammar and Drill: a pattern opened in place, the lesson's sheet, the scope sheet.
   Steps of the harness scenario taps-grammar (tools/snap/scenarios.mjs). They run on the fixture deck at the three
   sizes; a step that proves a rule throws when the rule fails. Rows are opened by a tap (click) and by Enter and
   space; sheets are closed by Escape and by a pull down; a sentence is held for its quick entry. */
export default {
  at: Date.parse('2026-12-12T09:30:00+08:00'),
  local: { zika_sync_meta: JSON.stringify({ at: 0, dirty: false, remoteDev: '' }) },
  steps: [
    /* ---- Grammar: the first view ---- */
    { name: 'grammar', js: `
        window.TG = { ok(c, msg) { if (!c) throw new Error('taps-grammar: ' + msg); return c; }, wait: () => new Promise(r => __realSetTimeout(r, 350)),
          phone: innerWidth < 500, h: () => document.documentElement.scrollHeight, rows: () => [...document.querySelectorAll('#vGram .gr-list > .gr-row')],
          sheet: () => { const m = document.getElementById('shSheet'); return m && m.style.display === 'flex' ? m.querySelector('.modal-card') : null; },
          title: () => { const c = TG.sheet(); return c ? c.querySelector('.sheet-h b').textContent : ''; },
          filled: sel => [...document.querySelectorAll(sel + ' .btn:not(.ghost)')].filter(b => b.offsetParent && !b.closest('details:not([open])')).length,
          fits: () => TG.ok(document.documentElement.scrollWidth <= innerWidth, 'the page scrolls sideways: ' + document.documentElement.scrollWidth + ' in ' + innerWidth) };
        TG.cards = JSON.stringify(S.cards); TG.settings = JSON.stringify(S.settings);
        go('gram'); gramGo(31); await snLoad(); await TG.wait(); window.scrollTo(0, 0);
        const n = (GRAMMAR[31] || []).length, h = TG.h();
        TG.ok(TG.rows().length === n && n > 0, 'not one row for each pattern: ' + TG.rows().length + ' of ' + n);
        TG.ok(!document.querySelector('#vGram .gr-open'), 'a pattern is open before it is tapped');
        TG.ok(TG.filled('#vGram') === 1 && /Drill this lesson/.test(document.querySelector('#vGram .btn:not(.ghost)').textContent), 'not one filled button, Drill this lesson');
        TG.ok(!TG.phone || h <= 1688, 'Grammar opens at ' + h + ' px on the phone'); TG.fits();
        TG.ok(TG.rows().every(r => r.querySelector('.rw-b > b').textContent.trim() && r.querySelector('.gr-dot') && r.querySelectorAll('button, a, input, select').length === 0), 'a row is not its Chinese, its English and a mark alone');
        TG.ok(!document.querySelector('#vGram input, #vGram select, #vGram .tgl'), 'a setting on the Grammar page');
        return [gramLesson, n, h, TG.rows().slice(0, 3).map(r => r.querySelector('.rw-b').textContent.trim())]` },
    { name: 'every-title-cuts', js: `
        let all = 0; const long = [], none = [];
        for (const l in GRAMMAR) for (const p of GRAMMAR[l]) { all++; const x = gramRowText(p); if (!x.zh || !x.en) none.push(p.id); if (x.en.split(/\\s+/).length > 7) long.push(p.id + ' ' + x.en); }
        TG.ok(!none.length, 'a pattern with no Chinese or no English on its row: ' + none); TG.ok(!long.length, 'more than a few words of English: ' + long.join(' | '));
        return [all, gramRowText(GRAMMAR[1][0]), gramRowText(GRAMMAR[31][0])]`, noShot: true },
    /* ---- a row opens in place: by a tap, by Enter, by space; one at a time ---- */
    { name: 'row-tap', js: `
        TG.rows()[0].click(); await TG.wait(); const c = document.querySelectorAll('#vGram .gr-open'), r = TG.rows()[0], p = GRAMMAR[31][0];
        TG.ok(c.length === 1 && r.classList.contains('open') && r.getAttribute('aria-expanded') === 'true' && r.nextElementSibling === c[0], 'the row did not open in place, under itself');
        TG.ok(c[0].closest('[data-peek]'), 'the opened card is not a place to press and hold');
        TG.ok(c[0].textContent.includes(p.e) && (!p.pat || c[0].querySelector('.patline')), 'no explanation or no pattern line');
        TG.ok(/The trap/.test(c[0].textContent) && c[0].querySelectorAll('.gsent').length === new Set(p.s.map(s => s.k)).size + Math.min(1, snFromClass(p.id).length), 'not the trap and one sentence of each kind');
        TG.ok(/Everyday/.test(c[0].textContent) && !c[0].querySelector('.py2'), 'the sentences are not sorted, or their pinyin shows before "more"');
        TG.ok(/Build 5/.test(c[0].querySelector('.sn-pat .btn').textContent) && [...c[0].querySelectorAll('.btn')].some(b => /Drill this pattern/.test(b.textContent)), 'no Build 5 or no drill of its own');
        TG.ok(c[0].querySelector('.grasp') && c[0].querySelector('.gdots') && /cloze card/.test(c[0].querySelector('.gr-st').textContent), 'its state is not said in the card');
        TG.ok(TG.filled('#vGram') === 1, 'a second filled button in the opened card'); TG.fits();
        r.scrollIntoView(); return [c[0].querySelector('.gr-st').textContent.replace(/\\s+/g, ' ').trim(), c[0].querySelectorAll('.btn').length, c[0].querySelectorAll('.gnl .nlink').length]` },
    { name: 'row-more', js: `
        const b = document.querySelector('#vGram .gr-morel'), p = GRAMMAR[31][0]; TG.ok(b, 'the rest of the sentences are not behind more'); b.click();
        const n = document.querySelectorAll('#vGram .gr-open .gsent').length; const zh = [...document.querySelectorAll('#vGram .gr-open .gsent .z')].map(e => e.textContent);
        TG.ok(n === p.s.length + snFromClass(p.id).length && new Set(zh).size === n && !document.querySelector('#vGram .gr-morel'), 'more did not show every sentence once: ' + n);
        TG.ok(TG.rows()[0].classList.contains('open'), 'more closed the row'); return [b.textContent.trim(), n]` },
    { name: 'row-enter', js: `
        const y = TG.rows()[1]; __key('Enter', y); const r = TG.rows();
        TG.ok(document.querySelectorAll('#vGram .gr-open').length === 1 && r[1].classList.contains('open') && !r[0].classList.contains('open'), 'Enter did not open the second row and close the first');
        TG.ok(document.activeElement === r[1], 'the focus did not stay on the row'); TG.ok(!!document.querySelector('#vGram .gr-open .gr-morel'), 'more carried over to the next row');
        return [JSON.stringify(gramOpen), r[1].querySelector('.rw-b').textContent.trim()]` },
    { name: 'row-space-closes', js: `
        __key(' ', TG.rows()[1]); TG.ok(!document.querySelector('#vGram .gr-open') && TG.rows().every(r => r.getAttribute('aria-expanded') === 'false'), 'space did not close the open row');
        return JSON.stringify(gramOpen)`, noShot: true },
    { name: 'row-second-tap-closes', js: `
        TG.rows()[2].click(); TG.ok(TG.rows()[2].classList.contains('open'), 'a tap did not open'); TG.rows()[2].click(); TG.ok(!document.querySelector('#vGram .gr-open'), 'a second tap did not close');
        TG.ok(JSON.stringify(S.cards) === TG.cards && JSON.stringify(S.settings) === TG.settings, 'opening rows changed the deck'); return document.querySelectorAll('#vGram .gr-open').length`, noShot: true },
    /* ---- press and hold a sentence of the opened card ---- */
    { name: 'hold-a-sentence', js: `
        TG.rows()[0].click(); await TG.wait(); const el = [...document.querySelectorAll('#vGram .gr-open .sn-pat .gsent .z')].sort((a, b) => a.textContent.length - b.textContent.length)[0]; el.scrollIntoView({ block: 'center' });
        const tn = [...el.childNodes].filter(n => n.nodeType === 3).pop(), rg = document.createRange(); rg.setStart(tn, 1); rg.setEnd(tn, 2); const cr = rg.getBoundingClientRect();
        const r = el.getBoundingClientRect(), h = __hold(el, cr.left - r.left + cr.width / 2); __tick(500); const p = document.getElementById('dcPeek'), shown = p && p.style.display === 'block', t = shown ? p.textContent.replace(/\\s+/g, ' ').trim().slice(0, 50) : '';
        window.__gh = h; TG.ok(shown && /[\\u4e00-\\u9fff]/.test(t), 'holding a sentence showed no quick entry'); return t` },
    { name: 'hold-let-go', js: `__gh.up(); const p = document.getElementById('dcPeek'); TG.ok(p.style.display === 'none', 'letting go did not close the quick entry'); TG.ok(TG.rows()[0].classList.contains('open'), 'the hold closed the row'); return p.style.display`, noShot: true },
    { name: 'drill-this-pattern', js: `
        [...document.querySelectorAll('#vGram .gr-open .btn')].find(b => /Drill this pattern/.test(b.textContent)).click();
        TG.ok(gq && gq.qs.length >= 6 && gq.qs.every(q => q.p.id === GRAMMAR[31][0].id), 'the pattern’s own drill did not start on it'); const n = gq.qs.length; gq = null; renderGram(); return n`, noShot: true },
    /* ---- the lesson: one control on one line, its choices in a sheet ---- */
    { name: 'lesson-chooser', js: `
        window.scrollTo(0, 0); TG.ok(!document.querySelector('#vGram .segbar, #vGram .filters, #vGram select'), 'the old book and lesson pickers are still on the page');
        __key('Enter', document.querySelector('#vGram .gr-head .rw')); TG.ok(TG.title() === 'Choose a lesson', 'the lesson line did not open its sheet');
        const rows = TG.sheet().querySelectorAll('.rw'); TG.ok(rows.length === lessonsOf(3).length && /✓/.test(rows[0].textContent), 'not the lessons of Book 3 with this one marked');
        return [...rows].map(r => r.textContent.replace(/\\s+/g, ' ').trim())` },
    { name: 'lesson-chooser-book', js: `
        const c = TG.sheet(); c.querySelectorAll('.seg button')[0].click(); TG.ok(TG.sheet() === c, 'changing the book slid a new sheet in'); const rows = c.querySelectorAll('.rw');
        TG.ok(rows.length === lessonsOf(1).length, 'not the lessons of Book 1'); rows[4].click();
        TG.ok(!TG.sheet() && gramLesson === bookRange(1)[0] + 4 && /Book 1 · Lesson 5/.test(document.querySelector('#vGram .gr-head').textContent), 'choosing a lesson did not close the sheet and change the page');
        const h = TG.h(); TG.ok(!TG.phone || h <= 1688, 'a Book 1 lesson is ' + h + ' px on the phone'); return [gramLesson, TG.rows().length, h, TG.rows().map(r => r.querySelector('.rw-b').textContent.trim())]` },
    /* ---- the lesson's "…": cloze cards, the pairs, Notion ---- */
    { name: 'lesson-sheet', js: `
        const l = lessonsOf(3).find(x => gramPairs(x).length && gramClozableCount(x) && !gramTrackedCount(x)) || lessonsOf(3).find(x => gramClozableCount(x) && !gramTrackedCount(x)); TG.ok(l, 'no Book 3 lesson without grammar cards in the fixture'); TG.l = l; gramGo(l);
        document.querySelector('#vGram .gr-more').click(); TG.ok(TG.title() === 'Book 3 · Lesson ' + lnInBook(l), 'the … did not open the lesson’s sheet: ' + TG.title());
        const c = TG.sheet(), t = c.textContent.replace(/\\s+/g, ' '); TG.ok(/0 of \\d+ patterns? in the review queue/.test(t) && [...c.querySelectorAll('.btn')].some(b => /^Add \\d+ cloze cards?$/.test(b.textContent.trim())), 'no Add N cloze cards in the sheet');
        /* v82: the pairs of the lesson that can start at his lesson; the others are counted in the line below them */
        const canStart = gramPairs(l).filter(p => p.q.some(q => q.l <= S.settings.curLesson)), toCome = gramPairs(l).length - canStart.length;
        TG.ok(c.querySelectorAll('.wp-here .rw').length === canStart.length, 'not the pairs this lesson touches'); TG.ok(!toCome === !c.querySelector('.gr-later'), 'the pairs to come are not counted'); TG.ok(c.querySelector('.nlink'), 'no link to the lesson’s page in Notion');
        TG.ok(!document.querySelector('#vGram .wp-here') && ![...document.querySelectorAll('#vGram .btn')].some(b => /cloze/.test(b.textContent)), 'the pairs or the cloze button are still on the page');
        return [l, gramPairs(l).length, t.slice(0, 160)]` },
    { name: 'lesson-sheet-add', js: `
        const c = TG.sheet(), tot = gramClozableCount(TG.l); [...c.querySelectorAll('.btn')].find(b => /^Add /.test(b.textContent.trim())).click();
        TG.ok(TG.sheet() === c, 'adding slid a new sheet in'); TG.ok(gramTrackedCount(TG.l) === tot && new RegExp(tot + ' of ' + tot).test(c.textContent), 'the cards were not added, or the sheet does not say so');
        TG.ok(GRAMMAR[TG.l].filter(gramClozable).every(p => JSON.stringify(S.cards[gramCid(p.id)]) === '{}'), 'a new grammar card is not the empty card trackGram makes');
        TG.ok(![...c.querySelectorAll('.btn')].some(b => /^Add /.test(b.textContent.trim())) && [...c.querySelectorAll('.btn')].some(b => /^Remove /.test(b.textContent.trim())), 'the sheet does not offer to remove them');
        return [tot, Object.keys(S.cards).filter(isGram).length]` },
    { name: 'lesson-sheet-remove-asks', js: `
        const c = TG.sheet(), tot = gramTrackedCount(TG.l); [...c.querySelectorAll('.btn')].find(b => /^Remove /.test(b.textContent.trim())).click();
        TG.ok(gramTrackedCount(TG.l) === tot && /and their progress\\?|and its progress\\?/.test(c.textContent), 'Remove did not ask first');
        [...c.querySelectorAll('.btn')].find(b => /^Keep/.test(b.textContent.trim())).click(); TG.ok(gramTrackedCount(TG.l) === tot, 'Keep removed them');
        [...c.querySelectorAll('.btn')].find(b => /^Remove /.test(b.textContent.trim())).click(); const q = c.textContent.replace(/\\s+/g, ' ').slice(0, 140);
        [...c.querySelectorAll('.btn')].find(b => /^Remove (it|them)$/.test(b.textContent.trim())).click();
        TG.ok(gramTrackedCount(TG.l) === 0 && JSON.stringify(S.cards) === TG.cards, 'adding and removing did not leave the deck as it was'); return q` },
    { name: 'lesson-sheet-pair', js: `
        const rows = TG.sheet().querySelectorAll('.wp-here .rw'); if (!rows.length) { shClose(); return 'no pair in this lesson'; }
        const k = gramPairs(TG.l)[0].k; __key('Enter', rows[0]); TG.ok(!TG.sheet() && view === 'drill' && drillMode === 'wp' && WP.qs && WP.qs.every(it => it.p.k === k), 'a pair did not open its round in Which pattern?');
        const n = WP.qs.length; wpStop(); go('gram'); return [k, n]`, noShot: true },
    { name: 'lesson-sheet-gear', js: `
        gramLessonSheet(); TG.sheet().querySelector('.gearb').click(); const card = document.getElementById('gramSetCard');
        TG.ok(!TG.sheet() && view === 'set', 'the gear did not go to Settings'); const out = [view, !!card, card ? card.querySelector('.lab').textContent : '']; go('gram'); return out`, noShot: true },
    /* ---- a sheet closes by Escape and by a pull down; the page behind stays where it was ---- */
    { name: 'sheet-escape', js: `
        gramGo(31); window.scrollTo(0, 200); const y = scrollY; gramLessonSheet(); TG.ok(TG.sheet(), 'no sheet'); __key('Escape'); TG.ok(!TG.sheet(), 'Escape did not close the sheet'); TG.ok(scrollY === y, 'the page behind moved'); return [y, scrollY]`, noShot: true },
    { name: 'sheet-pull-down', js: `
        gramPickSheet(); const low = shSheetLow(); __swipe(TG.sheet().querySelector('.sheet-h'), 0, 220); const up = !!TG.sheet(); TG.ok(low ? !up : up, low ? 'a pull down did not close the sheet' : 'the side panel closed on a pull'); shClose(); return [low, up]`, noShot: true },
    { name: 'help', js: `
        window.scrollTo(0, 0); document.querySelector('#vGram .gr-lab .qm').click(); const c = TG.sheet(); TG.ok(c && c.classList.contains('helpsheet') && c.querySelectorAll('p').length >= 2, 'the ? did not open what the page explains');
        TG.ok(![...document.querySelectorAll('#vGram .small.muted, #vGram .muted')].some(e => e.offsetParent && e.textContent.trim().split(/\\s+/).length > 14), 'a paragraph of explanation on the Grammar page');
        const t = TG.title(); __key('Escape'); return t` },
    /* ---- a parked pattern: said on its row, un-parked in its card ---- */
    { name: 'parked', js: `
        const p = GRAMMAR[31].find(gramClozable), i = GRAMMAR[31].indexOf(p), cid = gramCid(p.id); S.cards[cid] = { susp: 1 }; gramOpen = {}; renderGram();
        const r = TG.rows()[i]; TG.ok(/^parked · /.test(r.querySelector('.d').textContent) && r.querySelector('.gr-dot.pk'), 'a parked pattern does not say so on its row'); r.click(); await TG.wait();
        const b = [...document.querySelectorAll('#vGram .gr-open .btn')].find(x => /Un-park/.test(x.textContent)); TG.ok(b, 'no Un-park in the card'); b.click();
        TG.ok(S.cards[cid] && !S.cards[cid].susp && !/parked/.test(TG.rows()[i].textContent), 'Un-park did not un-park'); delete S.cards[cid]; save(); gramOpen = {}; renderGram();
        TG.ok(JSON.stringify(S.cards) === TG.cards, 'the deck is not as it was'); return [p.id, i]`, noShot: true },
    /* ---- Families: the second view ---- */
    { name: 'families', js: `
        document.querySelectorAll('#vGram .seg.wide button')[1].click(); window.scrollTo(0, 0); const rows = [...document.querySelectorAll('#vGram .gr-fam')], h = TG.h();
        TG.ok(gramView === 'fam' && rows.length === gramFams().length && rows.length > 3, 'not a row for each family'); TG.ok(!TG.phone || h <= 1688, 'Families opens at ' + h + ' px on the phone'); TG.fits();
        TG.ok(TG.filled('#vGram') === 0 && !document.querySelector('#vGram .gr-open'), 'a filled button, or a family open before it is tapped');
        TG.ok(rows.every((r, i) => r.querySelectorAll('.gr-strip i').length === gramFams()[i].pts.length), 'not a square for each pattern'); TG.ok(document.querySelector('#vGram .gr-famh .nlink'), 'no Grammar Index link');
        return [rows.length, h, rows[0].textContent.replace(/\\s+/g, ' ').trim()]` },
    { name: 'family-opens', js: `
        const rows = () => [...document.querySelectorAll('#vGram .gr-fam')]; __key('Enter', rows()[1]); TG.ok(rows()[1].classList.contains('open'), 'Enter did not open the family'); rows()[0].click();
        const f = gramFams()[0], c = document.querySelectorAll('#vGram .gr-open'); TG.ok(c.length === 1 && rows()[0].classList.contains('open') && !rows()[1].classList.contains('open'), 'more than one family open');
        TG.ok(c[0].querySelectorAll('.rw').length === f.pts.length, 'the family does not list its patterns'); const b = [...c[0].querySelectorAll('.gr-acts .btn')].map(x => x.textContent.trim());
        TG.ok(b.includes('Drill the family') && b.includes('Add cloze cards'), 'the family’s actions are missing: ' + b); rows()[0].scrollIntoView(); return [f.f.k, f.pts.length, b]` },
    { name: 'family-drill', js: `
        const f = gramFams()[0]; [...document.querySelectorAll('#vGram .gr-open .gr-acts .btn')].find(b => /Drill the family/.test(b.textContent)).click();
        TG.ok(gq && gq.qs.every(q => famOf(q.p) === f.f.k), 'the family drill is not of the family'); const n = gq.qs.length; gq = null; renderGram(); TG.ok(gramView === 'fam' && document.querySelector('#vGram .gr-fam.open'), 'back from the drill the family is not where it was'); return n`, noShot: true },
    { name: 'family-to-pattern', js: `
        const f = gramFams()[0], x = f.pts[f.pts.length - 1]; document.querySelectorAll('#vGram .gr-open .rw')[f.pts.length - 1].click(); await TG.wait();
        TG.ok(gramView === 'lesson' && gramLesson === x.l && TG.rows()[x.i].classList.contains('open') && document.querySelectorAll('#vGram .gr-open').length === 1, 'a pattern of a family did not open in its own lesson');
        return [lnLabel(x.l), TG.rows()[x.i].querySelector('.rw-b').textContent.trim()]` },
    /* ---- Drill: the scope on one line, its choices in a sheet ---- */
    { name: 'drill-menu', js: `
        drillMode = null; dq = null; drillScope = 'lesson'; go('drill'); window.scrollTo(0, 0); const el = document.getElementById('vDrill'), line = el.querySelector('.dr-scope .rw'), h = TG.h();
        TG.ok(line && line.querySelector('.rw-b > b').textContent === 'Scope: Book ' + bookOf(drillLesson) + ' · Lesson ' + lnInBook(drillLesson), 'the scope is not one line: ' + (line && line.textContent));
        TG.ok(!el.querySelector('.segbar, select') && el.querySelectorAll('.dgrid.top4 .dcard').length === 4, 'the old scope bar is still there, or not four tiles');
        TG.ok(![...el.querySelectorAll('.small.muted')].some(e => !e.closest('.fold-drills') && e.offsetParent && e.textContent.trim().split(/\\s+/).length > 14), 'a paragraph under the tiles'); TG.ok(TG.filled('#vDrill') === 0, 'a filled button on the Drill menu');
        TG.ok(!TG.phone || h <= 1688, 'Drill opens at ' + h + ' px on the phone'); TG.fits(); return [line.textContent.replace(/\\s+/g, ' ').trim(), h]` },
    { name: 'scope-sheet', js: `
        __key('Enter', document.querySelector('#vDrill .dr-scope .rw')); TG.ok(TG.title() === 'Scope', 'the scope line did not open its sheet'); const c = TG.sheet(), rows = [...c.querySelectorAll('.rw')];
        TG.ok(rows.length === 4 && /A lesson/.test(rows[0].textContent) && /✓/.test(rows[0].textContent) && /My hard list/.test(rows[1].textContent) && /Due now/.test(rows[2].textContent) && /Whole deck/.test(rows[3].textContent), 'not the four choices, the lesson marked');
        TG.ok(c.querySelectorAll('select').length === 2, 'no book and lesson pickers'); return rows.map(r => r.textContent.replace(/\\s+/g, ' ').trim())` },
    { name: 'scope-sheet-lesson', js: `
        const c = TG.sheet(); let s = c.querySelectorAll('select'); const want = [...s[1].options].map(o => +o.value).find(v => v !== drillLesson);
        s[1].value = String(want); s[1].dispatchEvent(new Event('change', { bubbles: true }));
        TG.ok(drillLesson === want && drillScope === 'lesson' && TG.sheet() === c, 'the lesson did not change, or the sheet went away');
        const line = document.querySelector('#vDrill .dr-scope .rw-b > b').textContent; TG.ok(line === 'Scope: Book ' + bookOf(want) + ' · Lesson ' + lnInBook(want), 'the line on the page did not change at once: ' + line);
        s = c.querySelectorAll('select'); s[0].value = '1'; s[0].dispatchEvent(new Event('change', { bubbles: true })); TG.ok(drillLesson === bookRange(1)[0] && /Book 1 · Lesson 1/.test(document.querySelector('#vDrill .dr-scope').textContent), 'the book picker did not change the lesson');
        return [want, drillLesson, document.querySelector('#vDrill .dr-scope').textContent.replace(/\\s+/g, ' ').trim()]` },
    { name: 'scope-sheet-hard', js: `
        [...TG.sheet().querySelectorAll('.rw')].find(r => /My hard list/.test(r.textContent)).click(); const line = document.querySelector('#vDrill .dr-scope').textContent.replace(/\\s+/g, ' ').trim();
        TG.ok(!TG.sheet() && drillScope === 'hard' && /^Scope: My hard list/.test(line) && line.includes((S.hard || []).length + ' word'), 'My hard list was not chosen, or the line does not say so'); return line` },
    { name: 'scope-due-deck-category', js: `
        const out = []; for (const [k, t] of [['due', 'Due now'], ['deck', 'Whole deck']]) { drScopeSheet(); [...TG.sheet().querySelectorAll('.rw')].find(r => r.textContent.includes(t)).click(); TG.ok(drillScope === k && !TG.sheet(), t + ' was not chosen'); out.push(document.querySelector('#vDrill .dr-scope .rw-b').textContent.replace(/\\s+/g, ' ').trim()); }
        drillCat = lvCats()[0].k; drillScope = 'cat'; renderDrill(); const line = document.querySelector('#vDrill .dr-scope .rw-b > b').textContent; TG.ok(line === 'Scope: ' + lvCatName(), 'a category scope is not named on the line: ' + line);
        drScopeSheet(); const rows = [...TG.sheet().querySelectorAll('.rw')]; TG.ok(rows.length === 5 && /✓/.test(rows[4].textContent) && rows[4].textContent.includes(lvCatName()), 'the category is not a choice in the sheet');
        rows[0].click(); TG.ok(drillScope === 'lesson' && !TG.sheet(), 'back to a lesson failed'); out.push(line); drillLesson = shLesson(); renderDrill(); return out`, noShot: true },
    { name: 'scope-done-and-pull', js: `
        drScopeSheet(); [...TG.sheet().querySelectorAll('.btn')].find(b => /Done/.test(b.textContent)).click(); TG.ok(!TG.sheet(), 'Done did not close the sheet');
        drScopeSheet(); const low = shSheetLow(); __swipe(TG.sheet().querySelector('.sheet-h'), 0, 220); const up = !!TG.sheet(); TG.ok(low ? !up : up, 'the pull down'); __key('Escape'); TG.ok(!TG.sheet(), 'Escape did not close the scope sheet'); return [low, up]`, noShot: true },
    { name: 'drill-help', js: `
        document.querySelector('#vDrill .dr-scope .qm').click(); TG.ok(TG.sheet() && TG.sheet().classList.contains('helpsheet') && TG.title() === 'What a drill counts for', 'the ? opened ' + TG.title());
        TG.ok(/counts as its write for today/.test(TG.sheet().textContent), 'the words that stood under the tiles are not behind the ?'); const t = TG.title(); __key('Escape'); return t` },
    { name: 'more-drills', js: `
        const f = document.querySelector('#vDrill .fold-drills'); f.open = true; TG.ok(f.querySelectorAll('.dgrid .dcard').length === DMODES.length - 4, 'the fold does not hold the other drills');
        f.querySelector('.dr-exam .qm').click(); TG.ok(/Exam simulator/.test(TG.title()), 'the exam’s ? did not open'); __key('Escape'); TG.ok([...f.querySelectorAll('.dr-exam .btn')].some(b => /Generate a prompt/.test(b.textContent)), 'no Generate a prompt');
        f.scrollIntoView(); return [f.querySelectorAll('.dcard').length, TG.h()]` },
    { name: 'a-tile-starts', js: `
        drillScope = 'lesson'; drillLesson = shLesson(); document.querySelector('#vDrill .dgrid.top4 [onclick*="rec"]').click(); TG.ok(drillMode === 'rec' && dq && dq.qs.length, 'Recognition did not start from its tile'); const n = dq.qs.length; dq = null; drillMode = null; renderDrill();
        TG.ok(JSON.stringify(S.cards) === TG.cards && JSON.stringify(S.settings) === TG.settings, 'the deck is not as it was at the start'); return n`, noShot: true },
  ],
};
