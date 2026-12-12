/* v78 · parts of speech in plain English (prompt 9, part 1): the English names on the chips, a word's row, an answer
   side and the dictionary entry; the filter's groups (Verbs opens to its kinds, each with its count); the guide
   "Parts of speech" opened from My words, from a label's card and from Grammar; a slot of a frame going to its card; a
   card's Try 5; the three ways a label can read (Settings → Look & feel).
   Steps of the harness scenario taps-pos (tools/snap/scenarios.mjs), on the fixture deck. PT.ok throws when a rule fails. */
const head = `window.PT = { ok(c, msg) { if (!c) throw new Error('taps-pos: ' + msg); return c; },
  wait: (n) => new Promise(r => __realSetTimeout(r, n || 80)),
  sheet() { const m = document.getElementById('shSheet'); return m && m.style.display === 'flex' ? m.firstElementChild : null; },
  txt: el => el ? el.textContent.replace(/\\s+/g, ' ').trim() : '',
  btn: (root, t) => [...root.querySelectorAll('button, .link')].find(b => b.textContent.trim().startsWith(t)),
  async guide() { for (let i = 0; i < 40 && !(PT.sheet() && PT.sheet().querySelector('.pg-card')); i++) await PT.wait(50); PT.ok(PT.sheet() && PT.sheet().classList.contains('pg-sheet') && PT.sheet().querySelector('.pg-card'), 'the guide did not open'); return PT.sheet(); } };`;

export default { at: Date.parse('2026-12-11T09:30:00+08:00'), steps: [
  { name: 'filter-groups', js: `${head}
      go('my'); await cwLoad(); cwShow(); await PT.wait();
      myFilterSheet(); await PT.wait();
      const g = [...PT.sheet().querySelectorAll('.fgroup')].find(x => /^Part of speech/.test(PT.txt(x.querySelector('.lab'))));
      PT.ok(g, 'no Part of speech group in the filter of My words');
      const tops = [...g.querySelector('.fopts').children].map(b => PT.txt(b));
      PT.ok(tops.some(t => /^Verbs/.test(t)) && tops.some(t => /^Adjectives/.test(t)) && !tops.some(t => /^V\\b|^Vs\\b/.test(t)), 'the groups are not English: ' + tops.join(' | '));
      PT.ok(PT.btn(g, 'what these are'), 'no way from the chips to the guide');
      return tops` },
  { name: 'verbs-open', js: `const g = () => [...PT.sheet().querySelectorAll('.fgroup')].find(x => /^Part of speech/.test(PT.txt(x.querySelector('.lab'))));
      PT.btn(g(), 'Verbs').click(); await PT.wait();
      const kinds = [...g().querySelectorAll('.pos-kinds button')].map(b => PT.txt(b));
      PT.ok(kinds.length >= 3 && kinds.every(t => /\\d+$/.test(t)), 'Verbs did not open to its kinds with a count each: ' + kinds.join(' | '));
      PT.ok(kinds.some(t => /^Action verb · V\\d/.test(t.replace(/\\s/g, ' '))), 'a kind does not read "Action verb · V": ' + kinds.join(' | '));
      return kinds` },
  { name: 'pick-a-kind', js: `const g = [...PT.sheet().querySelectorAll('.fgroup')].find(x => /^Part of speech/.test(PT.txt(x.querySelector('.lab'))));
      const b = [...g.querySelectorAll('.pos-kinds button')].find(x => /^Feeling or state verb/.test(PT.txt(x))); PT.ok(b, 'no Feeling or state verb among the kinds');
      b.click(); await PT.wait(); PT.ok(MY.pos === 'pos-Vst', 'the kind did not filter: ' + MY.pos);
      shClose(); await PT.wait(); const chips = PT.txt(document.getElementById('vMy'));
      PT.ok(/Feeling or state verb · Vst/.test(chips), 'the chosen chip does not read in English: ' + chips.slice(0, 120));
      mySetPos(''); return chips.match(/Feeling or state verb · Vst[^·]*/)[0]` },
  { name: 'guide-from-my-words', js: `myFilterSheet(); await PT.wait();
      const g = [...PT.sheet().querySelectorAll('.fgroup')].find(x => /^Part of speech/.test(PT.txt(x.querySelector('.lab'))));
      PT.btn(g, 'what these are').click(); const s = await PT.guide();
      const frames = s.querySelectorAll('.pg-frame').length, cards = s.querySelectorAll('.pg-card').length;
      PT.ok(frames === 4 && cards === Object.keys(POSGUIDE.c).length, 'the guide has ' + frames + ' frames and ' + cards + ' cards');
      PT.ok(s.querySelectorAll('.pg-slot .dcc').length > 10 && s.querySelectorAll('.pg-frame .spk').length >= 4, 'a frame lacks its tappable words or its speaker');
      return [frames, cards, [...s.querySelectorAll('.pg-g')].map(e => PT.txt(e))]` },
  { name: 'slot-to-card', js: `const s = PT.sheet(), slot = [...s.querySelectorAll('.pg-sl')].find(b => /adjective/.test(b.textContent));
      slot.click(); await PT.wait(); const card = document.getElementById('pg-Vs'), r = card.getBoundingClientRect(), sr = s.getBoundingClientRect();
      PT.ok(card.classList.contains('pg-on') && r.top >= sr.top - 2 && r.top < sr.top + sr.height / 2, 'the adjective slot did not bring its card into view');
      return [PT.txt(card.querySelector('.pg-h')), card.querySelectorAll('.pg-s').length, PT.txt(card.querySelector('.pg-trap')).slice(0, 60)]` },
  { name: 'card-order', noShot: true, js: `const c = document.getElementById('pg-Vst'), parts = ['.pg-ss', '.pg-k', '.pg-p', '.pg-trap', '.pg-lu', '.pg-acts'].map(q => c.querySelector(q));
      PT.ok(parts.every(Boolean), 'a card lacks one of its five parts');
      for (let i = 1; i < parts.length; i++) PT.ok(parts[i - 1].compareDocumentPosition(parts[i]) & 4, 'the parts of a card are out of order');
      PT.ok([...c.querySelectorAll('.pg-s')].every(x => x.querySelector('b.hit')), 'a sentence does not mark its word');
      return [...c.querySelectorAll('.pg-s .zh')].map(e => PT.txt(e))` },
  { name: 'try-5', js: `PT.btn(document.getElementById('pg-Vst'), 'Try').click(); await PT.wait();
      PT.ok(/^Which is right\\? · Feeling or state verb/.test(PT.txt(PT.sheet().querySelector('.sheet-h b'))), 'Try did not open the quiz: ' + PT.txt(PT.sheet().querySelector('.sheet-h')));
      for (let i = 0; i < 5; i++) { PT.sheet().querySelector('.lvq button').click(); await PT.wait(20); const n = PT.btn(PT.sheet(), 'Next') || PT.btn(PT.sheet(), 'See how it went'); n.click(); await PT.wait(20); }
      PT.ok(PT.sheet().querySelector('.lvq-score') && PT.btn(PT.sheet(), 'Back to Parts of speech'), 'Try 5 did not end on its score with the way back');
      return PT.txt(PT.sheet().querySelector('.lvq-score'))` },
  { name: 'back-to-the-guide', noShot: true, js: `PT.btn(PT.sheet(), 'Back to Parts of speech').click(); await PT.guide(); return !!document.getElementById('pg-Vst')` },
  { name: 'speaker-and-word', js: `const errs = []; const h = e => errs.push(String(e.message || e)); window.addEventListener('error', h);
      const c = document.getElementById('pg-Vst'); c.querySelector('.pg-s .spk').click(); PT.sheet().querySelector('.pg-say .spk').click();
      dcOpen('你'); dcClose(); c.querySelector('.pg-s b.hit').click(); await PT.wait();
      const dc = document.getElementById('dcSheet'), sh = document.getElementById('shSheet');
      PT.ok(dcIsOpen() && dcTop() === '羨慕', 'the marked word did not open its own entry: ' + (dcIsOpen() && dcTop()));
      PT.ok(sh.compareDocumentPosition(dc) & 4, 'the entry opened behind the guide');
      window.removeEventListener('error', h); PT.ok(!errs.length, 'a tap in the guide threw: ' + errs.join(' | '));
      dcClose(); PT.ok(PT.sheet() && PT.sheet().classList.contains('pg-sheet'), 'closing the entry lost the guide'); return dcTop() || 'closed'` },
  { name: 'entry-over-a-label-sheet', noShot: true, js: `shClose(); dcOpen('我'); dcClose(); lvCatOpen('pos-N'); await PT.wait(); PT.sheet().querySelector('.lvrow').click(); await PT.wait();
      const dc = document.getElementById('dcSheet'), sh = document.getElementById('shSheet');
      PT.ok(dcIsOpen() && (sh.compareDocumentPosition(dc) & 4), 'an entry opened from a label sheet is behind it'); dcClose(); shClose(); return dcTop() || 'closed'` },
  { name: 'escape-closes-the-front', noShot: true, js: `shClose(); dcOpen('羨慕'); for (let i = 0; i < 40 && !document.querySelector('.dc-posline .link'); i++) await PT.wait(50);
      document.querySelector('.dc-posline .link').click(); await PT.guide(); __key('Escape'); await PT.wait();
      PT.ok(!PT.sheet() && dcIsOpen() && dcTop() === '羨慕', 'Escape did not close the guide in front of the entry, and only it');
      __key('Escape'); PT.ok(!dcIsOpen(), 'a second Escape did not close the entry'); return 'front first'` },
  { name: 'keys-stop-at-the-front', noShot: true, js: `shClose(); go('rev'); await PT.wait(); PT.ok(TS.on && TS.cur, 'no sitting to test against');
      tmSitReveal(); await PT.wait(); const card = TS.cur, done = (tmGet().days[tmToday()] || {}).done || 0;
      dcOpen('羨慕'); for (let i = 0; i < 40 && !document.querySelector('.dc-posline .link'); i++) await PT.wait(50);
      document.querySelector('.dc-posline .link').click(); await PT.guide();
      for (const k of ['3', '1', 'Enter', ' ', 'g', 'l']) { __key(k); await PT.wait(); }
      PT.ok(view === 'rev' && TS.cur === card && ((tmGet().days[tmToday()] || {}).done || 0) === done, 'a key reached the card behind the guide and the entry');
      PT.ok(PT.sheet() && dcIsOpen(), 'a key closed a sheet');
      __key('Escape'); __key('Escape'); await PT.wait(); return 'nothing behind moved'` },
  { name: 'guide-from-a-label', js: `shClose(); lvCatOpen('pos-Vs'); await PT.wait(120);
      PT.ok(/^Adjective · Vs/.test(PT.txt(PT.sheet().querySelector('.sheet-h b'))), 'the label card is not titled in English: ' + PT.txt(PT.sheet().querySelector('.sheet-h b')));
      PT.btn(PT.sheet(), 'Its page in Parts of speech').click(); const s = await PT.guide(); await PT.wait();
      PT.ok(document.getElementById('pg-Vs').classList.contains('pg-on'), 'the guide did not open at the adjective'); return s.scrollTop > 0` },
  { name: 'guide-from-grammar', js: `shClose(); go('gram'); await PT.wait();
      const d = document.querySelector('#vGram .pg-door .link'); PT.ok(d, 'no way to the guide at the top of Grammar'); d.click(); await PT.guide(); return PT.txt(document.querySelector('#vGram .pg-door'))` },
  { name: 'entry-and-row', js: `shClose(); dcOpen('羨慕'); for (let i = 0; i < 40 && !(document.querySelector('.dc-posline .zh')); i++) await PT.wait(50);
      const chip = PT.txt(document.querySelector('.dc-id .lvpos')), line = PT.txt(document.querySelector('.dc-posline'));
      PT.ok(chip === 'Feeling or state verb · Vst', 'the label in the entry reads ' + chip);
      PT.ok(/takes 很 and an object/.test(line) && /羨慕/.test(line), 'the entry has no rule line with the word: ' + line);
      return [chip, line]` },
  { name: 'answer-side', js: `shClose(); go('lib'); const ln = BOOKS.find(b => b.n === 3).first; startTriage(ln, 0); await PT.wait();
      const p = document.querySelector('#vLib .pos'); PT.ok(p, 'no label on the sorting card');
      const w = byId[tri.ids ? tri.ids[tri.i] : ''] || null, t = PT.txt(p);
      PT.ok(/^[A-Z][a-z]/.test(t) && / · /.test(t), 'the label on the card is not "English · code": ' + t);
      endTriage(); return t` },
  { name: 'show-english', js: `go('set'); setOpen('lookCard'); await PT.wait();
      const row = document.getElementById('posShowRow'); PT.ok(row, 'no Parts of speech row in Look & feel');
      PT.btn(row, 'English').click(); await PT.wait(); dcOpen('羨慕'); await PT.wait();
      const t = PT.txt(document.querySelector('.dc-id .lvpos')); PT.ok(t === 'Feeling or state verb', 'English only reads ' + t); shClose(); return t` },
  { name: 'show-code', js: `PT.btn(document.getElementById('posShowRow'), 'The book').click(); await PT.wait(); dcOpen('羨慕'); await PT.wait();
      const t = PT.txt(document.querySelector('.dc-id .lvpos')); PT.ok(t === 'Vst', 'the code only reads ' + t); shClose(); return t` },
  { name: 'show-both', js: `PT.btn(document.getElementById('posShowRow'), 'Both').click(); await PT.wait(); dcOpen('羨慕'); await PT.wait();
      const t = PT.txt(document.querySelector('.dc-id .lvpos')); PT.ok(t === 'Feeling or state verb · Vst', 'both reads ' + t); shClose(); return [t, S.settings.posShow]` },
] };
