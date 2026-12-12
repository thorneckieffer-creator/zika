/* v77 · Settings: the list of five groups, a group's page, the search, the gear's way in, a lesson's dates in its sheet.
   Steps of the harness scenario taps-settings (tools/snap/scenarios.mjs). `T.ok` throws, so a broken tap fails the run. */
export default { steps: [
  { name: 'list', js: `window.TSET = { ok(c, m) { if (!c) throw new Error('taps-settings: ' + m); return c; } };
      go('set'); const rows = [...document.querySelectorAll('#setList .rw b')].map(b => b.textContent);
      TSET.ok(rows.join('|') === 'You and the term|Study|Sound|Backup and sync|About', 'the five groups: ' + rows.join('|'));
      TSET.ok(!document.querySelector('#vSet .set-row'), 'a setting on the list page'); return [rows, document.documentElement.scrollHeight <= innerHeight * 2]` },
  { name: 'group-by-key', js: `const r = document.querySelectorAll('#setList .rw')[1]; r.focus(); __key('Enter', r);
      TSET.ok(document.querySelector('#vSet h2.setgrp').textContent === 'Study', 'Enter did not open Study'); TSET.ok(document.getElementById('stratCard'), 'no card strategy in Study');
      return [...document.querySelectorAll('#vSet > .card > .lab')].map(l => l.firstChild.textContent.trim())` },
  { name: 'back', js: `document.querySelector('#vSet .setback button').click(); TSET.ok(document.getElementById('setFind'), 'back did not show the list'); return SET.g`, noShot: true },
  { name: 'each-group', noShot: true, js: `const out = []; for (let g = 0; g < SET_GROUPS.length; g++) { document.querySelectorAll('#setList .rw')[g].click();
        const cards = document.querySelectorAll('#vSet > .card').length; TSET.ok(cards >= 1, 'an empty group: ' + SET_GROUPS[g].t);
        const ids = [...document.querySelectorAll('#vSet [id]')].map(e => e.id), twice = ids.filter((x, i) => ids.indexOf(x) !== i); TSET.ok(!twice.length, 'an id twice in ' + SET_GROUPS[g].t + ': ' + twice);
        out.push(SET_GROUPS[g].t + ': ' + cards); setGroup(null); } return out` },
  { name: 'search', js: `const f = document.getElementById('setFind'); f.focus(); f.value = 'retention'; f.dispatchEvent(new Event('input', { bubbles: true }));
      const hits = [...document.querySelectorAll('#setList .rw')].map(r => r.textContent.trim()); TSET.ok(hits.length >= 1 && /Desired retention/.test(hits[0]), 'retention not found: ' + hits[0]);
      TSET.ok(document.activeElement === f, 'the search box lost the cursor'); return hits` },
  { name: 'search-any-word', noShot: true, js: `const find = q => { setFind(q); return [...document.querySelectorAll('#setList .rw b')].map(b => b.textContent); };
      const a = find('voice'), b = find('sweep'), c = find('haptics'), e = find('day older'), d = find('zzzz');
      TSET.ok(a.some(x => /voice/i.test(x)), 'voice'); TSET.ok(b.some(x => /Review sweep/.test(x)), 'sweep'); TSET.ok(c[0] === 'Haptics', 'haptics'); TSET.ok(!d.length && /No setting/.test(document.getElementById('setList').textContent), 'nothing found says so');
      TSET.ok(e.some(x => /Older books a day/.test(x)), 'two words, any order'); return [a.length, b.length, c.length, d.length, e.length]` },
  { name: 'search-go', js: `setFind('retention'); document.querySelector('#setList .rw').click(); const hit = document.querySelector('#vSet .sethit');
      TSET.ok(SET_GROUPS[SET.g].t === 'Study' && hit && /Desired retention/.test(hit.textContent), 'the hit is not shown'); const r = hit.getBoundingClientRect(); TSET.ok(r.top >= 0 && r.bottom <= innerHeight, 'the hit is off the screen'); return hit.querySelector('b').textContent` },
  { name: 'leave-and-back', noShot: true, js: `go('home'); go('set'); TSET.ok(document.getElementById('setFind') && document.getElementById('setFind').value === '', 'Settings did not open at its list'); return SET.g` },
  { name: 'gear-lands-clear', noShot: true, js: `const out = []; for (const id of ['stratCard', 'mySetCard', 'termCard', 'gramSetCard', 'audioCard']) { go('home'); setOpen(id); const c = TSET.ok(document.getElementById(id), 'no card ' + id);
        let bar = 0; document.querySelectorAll('.mast,.tabs').forEach(b => { const r = b.getBoundingClientRect(), p = getComputedStyle(b).position; if ((p === 'sticky' || p === 'fixed') && r.top < 60) bar = Math.max(bar, r.bottom); });
        const t = c.getBoundingClientRect().top, lab = c.querySelector('.lab').getBoundingClientRect(); TSET.ok(lab.top >= bar && lab.bottom <= innerHeight, id + ': its heading is at ' + Math.round(lab.top) + ', under the bar that ends at ' + Math.round(bar)); out.push(id + ' ' + Math.round(t - bar)); } return out` },
  { name: 'a-question-stays', noShot: true, js: `shWelcome(); const m = document.getElementById('shSheet'); m.dispatchEvent(new MouseEvent('click', { bubbles: true })); TSET.ok(m.style.display === 'flex', 'a tap outside closed the welcome');
      __swipe(m.querySelector('.sheet-h'), 0, 220); TSET.ok(m.style.display === 'flex', 'a pull down closed the welcome');
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); TSET.ok(m.style.display === 'flex', 'Escape closed the welcome');
      const was = view; for (const k of Object.keys(KEYMAP)) { document.body.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); TSET.ok(m.style.display === 'flex' && view === was, 'the tab key ' + k + ' closed the welcome or changed the tab under it'); }
      go(was === 'rev' ? 'home' : 'rev'); TSET.ok(m.style.display === 'flex', 'a change of tab closed the welcome'); shClose(); go(was); return 'stays'` },
  { name: 'gear', noShot: true, js: `go('home'); setOpen('syncCard'); TSET.ok(view === 'set' && SET_GROUPS[SET.g].t === 'Backup and sync' && document.getElementById('syncCard'), 'the way in to Cloud sync'); const y = document.getElementById('syncCard').getBoundingClientRect().top;
      TSET.ok(y < innerHeight, 'Cloud sync is not in view'); return Math.round(y) < innerHeight` },
  { name: 'term', js: `setOpen('termCard'); const rows = [...document.querySelectorAll('#termCard .tsl .rw')]; TSET.ok(rows.length >= 1, 'no lesson rows');
      TSET.ok(rows.every(r => /^B\\d L\\d+ · /.test(r.querySelector('b').textContent)), 'a lesson row reads: ' + rows[0].querySelector('b').textContent);
      TSET.ok(!document.querySelector('#termCard .tsl input'), 'a field in a lesson row'); return rows.map(r => r.querySelector('b').textContent)` },
  { name: 'lesson-sheet', js: `const y0 = scrollY, row = document.querySelector('#termCard .tsl .rw'); row.click(); const c = document.getElementById('tmLsCard'); TSET.ok(c && document.getElementById('shSheet').style.display === 'flex', 'no sheet');
      TSET.ok(c.querySelectorAll('input[type=date]').length === 4, 'four dates'); TSET.ok(scrollY === y0, 'the page behind jumped'); const r = c.getBoundingClientRect();
      TSET.ok(innerWidth >= 1000 ? Math.round(r.right) === innerWidth && Math.round(r.top) === 0 : Math.round(r.bottom) === innerHeight, 'the sheet is not where a sheet goes');
      return [c.querySelector('.sheet-h b').textContent, [...c.querySelectorAll('.frow label')].map(l => l.textContent)]` },
  { name: 'lesson-date', noShot: true, js: `const c = document.getElementById('tmLsCard'), l = +c.dataset.l, f = c.querySelector('input[type=date]'), was = tmGet().lessons[l].d1 || '';
      f.focus(); f.value = '2027-01-20'; f.blur(); await new Promise(r => __realSetTimeout(r, 30)); TSET.ok(tmGet().lessons[l].d1 === '2027-01-20', 'the date was not taken');
      TSET.ok(document.getElementById('tmLsCard'), 'the sheet closed under the field'); TSET.ok(/20 Jan/.test(document.querySelector('#termCard .tsl .rw b').textContent), 'the row behind did not change: ' + document.querySelector('#termCard .tsl .rw b').textContent);
      const g = document.getElementById('tmLsCard').querySelector('input[type=date]'); g.focus(); g.value = was; g.blur(); await new Promise(r => __realSetTimeout(r, 30)); TSET.ok((tmGet().lessons[l].d1 || '') === was, 'the date did not go back'); return [l > 0, was]` },
  { name: 'lesson-sheet-escape', noShot: true, js: `__key('Escape'); TSET.ok(document.getElementById('shSheet').style.display === 'none', 'Escape did not close the sheet'); return view` },
  { name: 'lesson-sheet-outside', noShot: true, js: `document.querySelector('#termCard .tsl .rw').click(); const m = document.getElementById('shSheet'); m.dispatchEvent(new MouseEvent('click', { bubbles: true })); TSET.ok(m.style.display === 'none', 'a tap outside did not close the sheet'); return m.style.display` },
  { name: 'lesson-sheet-pull', noShot: true, js: `document.querySelector('#termCard .tsl .rw').click(); __swipe(document.querySelector('#tmLsCard .sheet-h'), 0, 200); const d = document.getElementById('shSheet').style.display;
      TSET.ok(innerWidth >= 1000 ? d === 'flex' : d === 'none', 'pulling the sheet down: ' + d); shClose(); return d` },
  { name: 'help', js: `document.querySelector('#termCard .lab .qm').click(); const h = document.querySelector('#shSheet .helpsheet'); TSET.ok(h && /dates your teacher gave/.test(h.textContent), 'the ? did not open what the schedule is');
      TSET.ok(!document.querySelector('#termCard .hnote'), 'the explanation shows unasked on a device that has a deck'); return h.querySelector('.sheet-h b').textContent` },
  { name: 'night', js: `shClose(); toggleTheme(); setGroup(2); return [...document.querySelectorAll('#vSet > .card > .lab')].map(l => l.firstChild.textContent.trim())` },
] };
