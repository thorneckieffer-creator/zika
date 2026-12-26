/* v88 · the older books' wall, spread (tmWallDue in js/term.js).
   Steps of the harness scenario taps-spread (tools/snap/scenarios.mjs): the fixture deck (a deck of 20 November with
   several hundred older-book cards overdue by now), linked to a room, opened on the morning of 26 December 2026, the
   spread's first day. Start-up spreads it; the steps check what it did, run it a second time, and give the same deck to
   a second device by three roads (the same rules on its own copy, a day later; a sync from a device that has spread it
   too; a copy from a device that has not). Each step throws when its rule fails. */
const CODE = 'zika-test01';
const head = `window.WLT = { ok(c, m) { if (!c) throw new Error('taps-spread: ' + m); return c; },
  wait: async () => { for (let i = 0; i < 3; i++) { __tick(3000); await new Promise(r => __realSetTimeout(r, 60)); } },
  old: S0 => { const e = tmWallEnv(); return Object.keys(S0.cards).filter(k => { const c = S0.cards[k]; return c && c.st !== undefined && !c.susp && e.old(k, c); }).sort(); },
  dues: (S0, ids) => Object.fromEntries(ids.map(k => [k, S0.cards[k].due])),
  same: (a, b, skip) => Object.keys(a).filter(k => !(skip || []).includes(k) && a[k] !== b[k]),
  room: () => JSON.parse(__cloud.read('rooms/${CODE}/study_state').json),
  last: () => (SYNC.log.find(l => !/^(push|trim)$/.test(l.kind)) || {}).kind };`;

export default {
  at: Date.parse('2026-12-26T09:30:00+08:00'),
  local: { zika_sync_code: CODE, zika_sync_meta: JSON.stringify({ at: Date.parse('2026-11-18T09:30:00+08:00'), dirty: false, remoteDev: 'iPad' }) },
  cloud: { code: CODE },
  steps: [
    { name: 'spread-at-start', noShot: true, js: `${head}
      await WLT.wait();
      const pre = JSON.parse(localStorage.getItem('zika_pre_spread'));
      WLT.ok(S.settings._oldSpread === '2026-12-26', 'the spread did not run at start-up: ' + S.settings._oldSpread);
      WLT.ok(pre && !pre.settings._oldSpread, 'no copy of the deck as it was before the spread');
      window.WLT.pre = pre;
      /* only the due day of older-book read and grammar cards moved; nothing else on any card */
      const bad = []; let moved = 0;
      for (const k in S.cards) { const a = pre.cards[k], b = S.cards[k]; if (!a) { bad.push(k + ' is new'); continue; }
        if (JSON.stringify({ ...a, due: 0 }) !== JSON.stringify({ ...b, due: 0 })) bad.push(k + ' changed beyond its due day');
        if (a.due !== b.due) { moved++; const w = byId[k.split(':')[0]]; if (!/:rec$|^g:/.test(k) || (w && tmHas(w.id))) bad.push(k + ' moved and is not an older book\\'s card'); } }
      WLT.ok(!bad.length, bad.slice(0, 5).join(' · '));
      WLT.ok(JSON.stringify((pre.my || {}).c || {}) === JSON.stringify((S.my || {}).c || {}), 'a My words card changed');
      /* from today no day over the number, nothing in the sweep, nothing before the first day */
      const ids = WLT.old(S), per = {}; ids.forEach(k => { const d = tmDay(S.cards[k].due); per[d] = (per[d] || 0) + 1; });
      const days = Object.keys(per).sort(), shut = tmWallShut(tmGet());
      WLT.ok(days.every(d => d >= tmToday()), 'an older-book card is still due before today: ' + days[0]);
      WLT.ok(!days.some(d => per[d] > oldCap()), 'a day holds more than the daily number: ' + days.filter(d => per[d] > oldCap()).map(d => d + ' ' + per[d]).join(' '));
      WLT.ok(!days.some(shut), 'an older-book card lands in the review sweep: ' + days.filter(shut).join(' '));
      /* today's set is the same as it would have been */
      const today = tmToday(), set = cards => JSON.stringify(tmPlan(tmGet(), tmM(), cards, S.hard, today));
      WLT.ok(set(pre.cards) === set(S.cards), 'today\\'s set changed');
      /* the room holds the spread deck */
      const room = WLT.room(); WLT.ok(room.settings._oldSpread === '2026-12-26' && WLT.same(WLT.dues(S, ids), WLT.dues(room, ids)).length === 0, 'the room does not hold the spread deck');
      window.WLT.first = WLT.dues(S, ids); window.WLT.ids = ids;
      return [moved, ids.length, per[today], Math.max(...Object.values(per)), days[days.length - 1], dueCount()]` },
    /* the end of Review as it is once the day's set is done (painted here: this deck's set is not done) */
    { name: 'review-says-so', js: `go('rev'); await new Promise(r => __realSetTimeout(r, 30)); tmSitDone(document.getElementById('vRev'), tmNow());
      const row = [...document.querySelectorAll('#vRev .orow')].find(r => /Older books/.test(r.textContent)), t = row ? row.textContent.replace(/\\s+/g, ' ').trim() : '';
      /* two of today's fifteen keep their own time later this morning: the line counts what Review serves now */
      WLT.ok(t.includes(dueCount() + ' waiting today') && dueCount() <= 15 && /the rest are spread over the days ahead, at most 15 a day/.test(t) && !/held over/.test(t), 'Review\\'s older-books line: ' + t);
      row.scrollIntoView(); return t` },
    { name: 'run-twice', noShot: true, js: `const keep = localStorage.getItem('zika_pre_spread');
      delete S.settings._oldSpread; const ran = tmWallDue(); const n = tmWallRun();
      const diff = WLT.same(WLT.first, WLT.dues(S, WLT.ids));
      WLT.ok(ran && n === 0 && !diff.length, 'a second run moved cards: ' + n + ' · ' + diff.slice(0, 5).join(' '));
      WLT.ok(localStorage.getItem('zika_pre_spread') === keep, 'a second run replaced the copy of the deck as it was');
      WLT.ok(S.settings._oldSpread === '2026-12-26', 'the mark is not back'); save(); await WLT.wait(); return [ran, n, diff.length]` },
    { name: 'another-device-the-next-day', noShot: true, js: `__setNow(Date.parse('2026-12-27T21:00:00+08:00'));
      /* the same first day gives the same days, whenever it is worked out */
      const o = JSON.parse(JSON.stringify(WLT.pre)), plan = tmWallPlan(o.term, o.cards, tmWallEnv('2026-12-26'));
      for (const k in plan) o.cards[k].due = tmMs(plan[k]);
      const diff = WLT.same(WLT.first, WLT.dues(o, WLT.ids));
      WLT.ok(!diff.length, 'the iPad gives ' + diff.length + ' cards another day: ' + diff.slice(0, 5).join(' '));
      /* it studies three of them and saves; this device takes its copy */
      o.settings._oldSpread = '2026-12-26'; const mine = WLT.ids.filter(k => S.cards[k].st === 'rev').slice(0, 3);
      mine.forEach(k => { const c = o.cards[k]; c.reps++; c.last = Date.now(); c.due = Date.now() + 9 * DAY; });
      o.seen = Object.assign({}, S.seen, { 'other-device': Date.now() + 1000 });   /* the iPad had taken this device's last copy before it studied */
      __cloud.other(o, 'iPad', Date.now() + 1000); await WLT.wait();
      const after = WLT.same(WLT.first, WLT.dues(S, WLT.ids), mine);
      WLT.ok(WLT.last() === 'pull' && S.settings._oldSpread === '2026-12-26', 'this device did not take the iPad\\'s copy: ' + WLT.last());
      WLT.ok(!after.length && mine.every(k => S.cards[k].due === o.cards[k].due), 'after the sync ' + after.length + ' cards have another day');
      window.WLT.mine = mine; window.WLT.now = WLT.dues(S, WLT.ids); return [Object.keys(plan).length, diff.length, after.length, SYNC.log.slice(0, 2).map(l => l.kind)]` },
    { name: 'a-device-without-it-sends-its-copy', noShot: true, js: `
      /* a device still on v77 sends the deck as it was: this one holds a later review, so the two are merged and its days stand */
      __tick(60000); __cloud.other(WLT.pre, 'iPhone', Date.now() + 2000); await WLT.wait();
      const d1 = WLT.same(WLT.now, WLT.dues(S, WLT.ids));
      WLT.ok(WLT.last() === 'merge' && S.settings._oldSpread === '2026-12-26' && !d1.length, 'a merge with an unspread copy lost the spread: ' + WLT.last() + ' · ' + d1.length);
      WLT.ok(WLT.room().settings._oldSpread === '2026-12-26', 'the merged deck went to the room without the spread');
      /* the iPad spread the same deck a day later, apart, and the two meet: the earlier spread's days stand on both, but for what was studied */
      { const late = JSON.parse(JSON.stringify(WLT.pre)), pl = tmWallPlan(late.term, late.cards, tmWallEnv('2026-12-27')); for (const k in pl) late.cards[k].due = tmMs(pl[k]); late.settings._oldSpread = '2026-12-27';
        const early = JSON.parse(JSON.stringify(WLT.pre)); for (const k of WLT.ids) early.cards[k].due = WLT.first[k]; early.settings._oldSpread = '2026-12-26';
        const apart = WLT.same(WLT.first, WLT.dues(late, WLT.ids)).length, x = mgDecks(late, early).deck, y = mgDecks(early, late).deck;
        WLT.ok(apart > 0 && !WLT.same(WLT.first, WLT.dues(x, WLT.ids)).length && !WLT.same(WLT.first, WLT.dues(y, WLT.ids)).length && x.settings._oldSpread === '2026-12-26' && y.settings._oldSpread === '2026-12-26', 'two spreads begun on different days do not agree after a merge'); }
      /* the same copy sent as a replacement is taken whole: it has not had the spread, so it gets it here, from today */
      __tick(60000); __cloud.put('rooms/${CODE}/study_state', { v: 18, json: JSON.stringify(WLT.pre), device: 'iPhone', device_id: 'other-device', synced_at: Date.now() + 3000, bytes: 1, replace: 1 }); await WLT.wait();
      const per2 = {}; WLT.ids.forEach(k => { const d = tmDay(S.cards[k].due); per2[d] = (per2[d] || 0) + 1; }); const d2 = Object.keys(per2).filter(d => d < tmToday() || per2[d] > oldCap());
      WLT.ok(WLT.last() === 'pull' && S.settings._oldSpread === '2026-12-27' && !d2.length, 'a copy taken whole was not spread: ' + S.settings._oldSpread + ' ' + d2.slice(0, 3).join(' '));
      WLT.ok(WLT.room().settings._oldSpread === '2026-12-27', 'the spread copy was not sent back to the room');
      /* the merge's own rule, on two files: this side has not had it, the other has; its days and its mark come in */
      const sp = JSON.parse(JSON.stringify(WLT.pre)); for (const k of WLT.ids) sp.cards[k].due = WLT.first[k]; sp.settings._oldSpread = '2026-12-26'; const m = mgDecks(WLT.pre, sp), d3 = WLT.same(WLT.first, WLT.dues(m.deck, WLT.ids));
      WLT.ok(m.deck.settings._oldSpread === '2026-12-26' && !d3.length && m.report.spread > 0, 'a merge into an unspread copy did not take the spread: ' + d3.length);
      const back = mgDecks(sp, WLT.pre); WLT.ok(!WLT.same(WLT.first, WLT.dues(back.deck, WLT.ids)).length && back.deck.settings._oldSpread, 'a merge from an unspread copy undid the spread');
      return [d1.length, d2.length, d3.length, m.report.spread, SYNC.log.slice(0, 3).map(l => l.kind)]` },
    /* a number of 0 leaves the spread for the day there is a number; a snapshot from before it gets it at once; what is graded that day counts */
    { name: 'nought-a-snapshot-and-a-day-begun', noShot: true, js: `const as = JSON.stringify(S), pre = localStorage.getItem('zika_pre_spread'), fresh = () => { S = JSON.parse(pre); normalizeState(); QV++; }; const most = () => { const per = {}; WLT.old(S).forEach(k => { const d = tmDay(S.cards[k].due); per[d] = (per[d] || 0) + 1; }); return per; };
      fresh(); S.settings.oldCap = 0; WLT.ok(!tmWallDue() && !S.settings._oldSpread, 'a number of 0 used up the one spread'); setOpen('stratCard'); const box = document.querySelector('input[aria-label="Older books a day"]'); WLT.ok(box, 'no box for the number'); box.focus(); for (let v = 1; v <= 15; v++) { box.value = v; box.dispatchEvent(new Event('change', { bubbles: true })); } WLT.ok(!S.settings._oldSpread, 'the arrows spread the deck before the number was reached'); box.dispatchEvent(new FocusEvent('blur')); WLT.ok(S.settings._oldSpread && Math.max(...Object.values(most())) > 1, 'a number given later does not start it, or at one a day');
      fresh(); const today = tmToday(), n = 6; buildQueue().rev.slice(0, n).forEach(c => rate(c, 3)); const done = oldDoneToday(); WLT.ok(done === n, 'graded ' + done); tmWallDue(); WLT.ok((most()[today] || 0) + done <= 15, 'a day already begun was given a whole day more: ' + most()[today] + ' and ' + done);
      const snaps = localStorage.getItem('zika_snap_v1'), c0 = window.confirm, a0 = window.alert; window.confirm = () => true; window.alert = () => {}; localStorage.setItem('zika_snap_v1', JSON.stringify({ '2026-12-20': pre })); snapRestore('2026-12-20'); window.confirm = c0; window.alert = a0; if (snaps) localStorage.setItem('zika_snap_v1', snaps);
      WLT.ok(S.settings._oldSpread && Math.max(...Object.values(most())) <= 15, 'a snapshot from before the spread came back unspread'); S = JSON.parse(as); normalizeState(); save(); await new Promise(r => __realSetTimeout(r, 30)); return [done, S.settings._oldSpread]` },
    { name: 'open-again', reload: true },
    { name: 'kept', js: `await new Promise(r => __realSetTimeout(r, 60));
      const pre = JSON.parse(localStorage.getItem('zika_pre_spread'));
      if (!pre || pre.settings._oldSpread) throw new Error('taps-spread: the copy of the deck as it was is gone after a reload');
      if (S.settings._oldSpread !== '2026-12-27') throw new Error('taps-spread: the mark is gone after a reload');
      go('catch'); return [S.settings._oldSpread, dueCount()]` },
  ],
};
