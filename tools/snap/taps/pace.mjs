/* My real pace (prompt 9, part 4): each sitting of the day's set is timed and kept in its day's record; once five
   exist, Today's time is his own ("at your pace") instead of the guess ("an estimate"). Steps of the harness scenario
   taps-pace (tools/snap/scenarios.mjs), on the fake clock: five sittings, a write taking 12 seconds and a new word 30,
   with a pause of twelve minutes on a new word in the first (two of them away: ten count while one is learned on paper),
   the page hidden for five on a write in the second (two away: three count), and the Review tab left for five minutes
   in the third (all away); then the merge of another device's sittings of the same day, Brain's
   line, and a day that runs past an hour at a slow pace. The day before, twelve words are met and written and eight
   written cold outside any sitting (as a drill would), so that there are writes as well as new words to time.
   `PC.ok` throws, so a broken rule fails the run. */
export default { at: Date.parse('2026-12-01T07:30:00+08:00'), steps: [
  { name: 'the-day-before', noShot: true, js: `const f = tmNow().fresh.map(x => x.id); if (f.length < 24) throw new Error('taps-pace: only ' + f.length + ' new words on 1 December');
      f.slice(0, 12).forEach(id => { tmDoLearn(id); tmDoGrade(id, 3); }); f.slice(12, 20).forEach(id => tmDoCold(id)); const sit = (tmGet().days[tmToday()] || {}).sit;
      if (sit) throw new Error('taps-pace: writes outside a sitting were timed'); __tick(24 * 3600000); return [tmToday(), tmNow().due.length, tmNow().fresh.length]` },
  { name: 'the-guess', js: `window.PC = { ok(c, m) { if (!c) throw new Error('taps-pace: ' + m); return c; },
        line() { return document.querySelector('#vHome .hero-line').textContent; },
        /* k answers in the Review tab, the clock moving 12 s before a write and 30 s before a new word met; mid(i) runs before answer i */
        sit(k, mid) { go('rev'); PC.ok(TS.on && TS.cur, 'no card to write'); for (let i = 0; i < k && TS.cur; i++) { if (mid) mid(i); const nw = TS.kind === 'new'; __tick(nw ? 20000 : 8000); tmSitReveal(); __tick(nw ? 10000 : 4000); tmSitKey(nw ? 1 : 3); } go('home'); },
        sits() { return (tmGet().days[tmToday()] || {}).sit || []; },
        hide(h) { Object.defineProperty(document, 'visibilityState', { get: () => h ? 'hidden' : 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); } };
      go('home'); PC.ok(tmNow().total > 0, 'no set to write on this day'); PC.ok(tmPace() === null, 'a pace before any sitting');
      PC.ok(/\\(an estimate\\)$/.test(PC.line()), 'the guess is not called an estimate: ' + PC.line()); return PC.line()` },
  { name: 'sitting-1-a-pause', noShot: true, js: `PC.sit(6, i => { if (i === 3) { PC.ok(TS.kind === 'new', 'the fourth card is not a new word'); __tick(12 * 60000); document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); } }); const s = PC.sits(); PC.ok(s.length === 1, 'not one sitting: ' + JSON.stringify(s));
      PC.ok(s[0].x === 2 * 60000, 'twelve minutes without a touch on a new word are not two away: ' + s[0].x); PC.ok(s[0].tw + s[0].tn === s[0].e - s[0].s - s[0].x, 'the times do not add up'); PC.ok(!TP.away || TP.away === Date.now(), 'the clock did not stop when the tab was left'); __tick(40 * 60000); return s[0]` },
  { name: 'sitting-2-hidden', noShot: true, js: `PC.sit(6, i => { if (i === 2) { PC.ok(TS.kind === 'pend', 'the third card is not a write: ' + TS.kind); PC.hide(true); __tick(5 * 60000); PC.hide(false); tpTouch(); } }); const s = PC.sits(); PC.ok(s.length === 2, 'the second sitting was not kept apart: ' + s.length);
      PC.ok(s[1].x === 2 * 60000, 'five minutes with the screen locked on a write are not two away: ' + s[1].x); __tick(40 * 60000); return s[1]` },
  { name: 'sitting-3-another-tab', noShot: true, js: `PC.sit(3); __tick(5 * 60000); PC.sit(3); const s = PC.sits(); PC.ok(s.length === 3, 'five minutes on another tab started a new sitting: ' + s.length);
      PC.ok(s[2].x === 5 * 60000 && s[2].w + s[2].n === 6, 'the time on another tab is not away: ' + JSON.stringify(s[2])); __tick(40 * 60000); return s[2]` },
  { name: 'sitting-4', js: `PC.sit(8); __tick(40 * 60000); PC.ok(PC.sits().length === 4, 'four sittings'); PC.ok(tmPace() === null && /\\(an estimate\\)$/.test(PC.line()), 'four sittings already give a pace: ' + PC.line()); return PC.line()` },
  { name: 'sitting-5-at-your-pace', js: `PC.sit(8); const p = PC.ok(tmPace(), 'five sittings give no pace'), n = tmNow();
      PC.ok(p.w === 12 && p.n === 30 && p.sits === 5, 'the pace is not 12 s a write and 30 s a new word: ' + JSON.stringify(p));
      const want = Math.max(1, Math.round(((n.left + n.again.length) * 12 + n.fresh.length * 30) / 60));
      PC.ok(!document.querySelector('#vHome .longline'), 'a day under an hour is called long'); PC.ok(PC.line().endsWith('about ' + want + ' minute' + (want === 1 ? '' : 's') + ' at your pace'), 'Today does not say ' + want + ' minutes at your pace: ' + PC.line()); return [PC.line(), p]` },
  { name: 'undo-keeps-the-count', noShot: true, js: `go('rev'); const n = TS.kind === 'new'; __tick(9000); tmSitReveal(); tmSitKey(n ? 1 : 3); const a = PC.sits().slice(-1)[0], c = a.w + a.n; tmSitUndo(); const b = PC.sits().slice(-1)[0];
      PC.ok(b.w + b.n === c - 1 && b.s === a.s, 'an undone answer still counts: ' + JSON.stringify([a, b])); tmSitReveal(); tmSitKey(n ? 1 : 3); const d = PC.sits().slice(-1)[0]; PC.ok(d.w + d.n === c, 'the answer again does not count once'); go('home'); return [c, b.w + b.n, d.w + d.n]` },
  { name: 'the-ladder-is-not-timed', noShot: true, js: `/* Catch-up's ladder runs the same sitting: its answers and its undo leave the day's count alone */
      go('rev'); const a = JSON.stringify(PC.sits()); TS.src = 'crash'; tpLeave(); const n = TS.kind === 'new'; tmSitReveal(); tmSitKey(n ? 1 : 3); PC.ok(JSON.stringify(PC.sits()) === a, 'an answer in the ladder is timed'); tmSitUndo();
      PC.ok(JSON.stringify(PC.sits()) === a, 'an undo in the ladder takes an answer off the day’s sitting: ' + a + ' ' + JSON.stringify(PC.sits())); TS.src = 'day'; TS.force = null; go('home'); return PC.sits().length` },
  { name: 'older-books-not-timed', noShot: true, js: `/* Review goes on to the older books for five minutes of touches: none of it is the sitting's */
      go('rev'); const a = PC.sits().slice(-1)[0]; revOld(); for (let i = 0; i < 5; i++) { __tick(60000); document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }
      PC.ok(TP.away, 'the clock still runs on the older books'); PC.sit(1); const b = PC.sits().slice(-1)[0];
      PC.ok(b.s === a.s && b.x - a.x >= 5 * 60000, 'five minutes on the older books were not away: ' + JSON.stringify([a.x, b.x])); return [b.w + b.n, b.x - a.x]` },
  { name: 'another-device-merged', noShot: true, js: `const day = tmToday(), o = JSON.parse(JSON.stringify(S)), mine = PC.sits();
      o.term.days[day].sit = [Object.assign({}, mine[0], { e: mine[0].e + 1, w: mine[0].w + 1 }), { s: mine[0].s + 1000, e: mine[0].s + 300000, w: 9, n: 1, x: 0, tw: 270000, tn: 29000, dv: 'ipad-1' }];
      const m = mgDecks(S, o).deck, list = m.term.days[day].sit; PC.ok(list.length === mine.length + 1, 'the other device’s sitting is not added once: ' + list.length);
      PC.ok(list.find(x => x.dv === DEVICE.id && x.s === mine[0].s).w === mine[0].w + 1, 'the copy that ran later is not kept');
      PC.ok(JSON.stringify(mgDecks(m, o).deck) === JSON.stringify(m) && JSON.stringify(mgDecks(m, S).deck.term.days[day].sit) === JSON.stringify(list), 'merging again doubled a sitting');
      return list.map(x => x.dv === DEVICE.id ? 'here' : x.dv)` },
  { name: 'brain', js: `go('brain'); const l = PC.ok(document.querySelector('#vBrain .br-pw'), 'no pace line on Brain'); PC.ok(/^12 s a write this week · none last week$/.test(l.textContent), 'the line reads ' + l.textContent);
      document.querySelector('#vBrain .br-pace').click(); const c = document.querySelector('#shSheet .modal-card'); PC.ok(c && /5 sittings, \\d+ min of study|6 sittings/.test(c.textContent), 'the day does not show its sittings: ' + (c && c.textContent)); const cut = [...c.querySelectorAll('.br-day .d')].filter(d => d.scrollWidth > d.clientWidth); PC.ok(!cut.length, 'a day’s line is cut off: ' + (cut[0] && cut[0].textContent)); shClose(); return l.textContent` },
  { name: 'over-an-hour', js: `go('home'); __tick(48 * 3600000); const T = tmGet(), y = tmAdd(tmToday(), -2), now = Date.now();
      /* six slow sittings two days before (the 2nd, which keeps its five): 200 s a write, so the day goes past an hour */
      for (let i = 0; i < 6; i++) T.days[y].sit.push({ s: now - 32 * 3600000 + i * 600000, e: now - 32 * 3600000 + i * 600000 + 400000, w: 2, n: 1, x: 0, tw: 370000, tn: 30000, dv: DEVICE.id });
      T.days[y].sit.forEach(x => { if (x.w) x.tw = 200000 * x.w; }); QV++;
      tmNow().due.forEach(x => { const t = S.cards[x.id + ':prod'].t; if (t.r > 3) t.r = 3; }); QV++;   /* nothing on a longer rung: all of it is owed */ go('home');
      const el = PC.ok(document.querySelector('#vHome .longline'), 'no line about a long day: ' + PC.line()); PC.ok(/^Over an hour, and all of it is owed today/.test(el.textContent), 'the line reads ' + el.textContent);
      PC.ok(document.querySelectorAll('#vHome .btn.big').length === 1, 'not one filled button'); return el.textContent` },
  { name: 'over-an-hour-what-can-wait', js: `/* two words of the day's set put on the fifth rung (a week's wait), due today: they can wait */
      const ids = tmNow().due.map(x => x.id).slice(0, 2); ids.forEach(id => { const t = S.cards[id + ':prod'].t; t.r = 5; t.d = tmToday(); t.g = 3; }); QV++; go('home');
      const el = PC.ok(document.querySelector('#vHome .longline'), 'no line about a long day');
      PC.ok(/^Over an hour\\. Can wait until tomorrow without touching a 聽寫 or a test: 2 writes on the longer rungs \\(B3 L1\\)\\. Without them, about \\d+ minutes\\.$/.test(el.textContent), 'the two words on the fifth rung are not named: ' + el.textContent);
      return el.textContent` },
] };
