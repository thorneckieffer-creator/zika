/* v99 · the copies of the deck a browser keeps, apart from the deck (js/copies.js).
   Steps of the harness scenario taps-copies (tools/snap/scenarios.mjs): a device as v98 leaves it, with three daily copies and
   the two from before a change to every card beside the deck in localStorage. Each step throws when its rule fails. */
const copy = tag => JSON.stringify({ cards: { 'w1:prod': { st: 'rev', S: 3, D: 5, reps: 1, lapses: 0, last: 1, due: 2 } }, settings: { tag }, log: {} });
const day = d => '2026-11-' + d;
export const OLD = { zika_pre_v69: copy('before the ladder'), zika_pre_spread: copy('before the spread'), zika_snap_v1: JSON.stringify({ [day(17)]: copy('17'), [day(18)]: copy('18'), [day(19)]: copy('19') }) };
const head = `window.CPT = { ok(c, m) { if (!c) throw new Error('taps-copies: ' + m); return c; }, old: () => ['zika_snap_v1', 'zika_pre_v69', 'zika_pre_spread'].filter(k => localStorage.getItem(k) !== null),
  ids: async () => (await cpRead()).map(x => x.id), wait: ms => new Promise(r => __realSetTimeout(r, ms || 30)), OLD: ${JSON.stringify(OLD)},
  /* Safari's 5 MB, made small: this many characters in all, and not one more */
  limit(n) { const real = CPT.real = CPT.real || Storage.prototype.setItem; Storage.prototype.setItem = !n ? real : function (k, v) { let used = 0; for (let i = 0; i < localStorage.length; i++) { const q = localStorage.key(i); if (q !== k) used += q.length + localStorage.getItem(q).length; }
    if (this === localStorage && used + k.length + String(v).length > n) throw new DOMException('The quota has been exceeded.', 'QuotaExceededError'); return real.call(this, k, v); }; },
  used() { let n = 0; for (let i = 0; i < localStorage.length; i++) { const q = localStorage.key(i); n += q.length + localStorage.getItem(q).length; } return n; },
  banner: () => { const b = document.getElementById('saveBanner'); return !!b && getComputedStyle(b).display !== 'none'; } };`;

export default {
  local: { ...OLD },
  steps: [
    { name: 'brought-over', noShot: true, js: `${head}
      await CP.q; const S0 = JSON.parse(CPT.OLD.zika_snap_v1);
      CPT.ok(!CPT.old().length, 'still beside the deck: ' + CPT.old());
      for (const d in S0) CPT.ok(await cpGet('day:' + d) === S0[d], 'the copy of ' + d + ' is not what it was');
      CPT.ok(await cpGet('pre:v69') === CPT.OLD.zika_pre_v69 && await cpGet('pre:spread') === CPT.OLD.zika_pre_spread, 'a copy from before a change is not what it was');
      const now = JSON.parse(await cpGet('day:' + dkey(new Date())) || '{}'); CPT.ok(JSON.stringify(now.cards) === JSON.stringify(S.cards), 'today has no copy: ' + (await CPT.ids())); return CPT.ids()` },
    { name: 'one-that-reads-back-wrong', noShot: true, js: `const again = { ['2026-11-16']: JSON.parse(CPT.OLD.zika_snap_v1)['${day(17)}'] }, raw = JSON.stringify(again), real = IDBObjectStore.prototype.put, errs = dvErrs().length;
      localStorage.setItem('zika_snap_v1', raw); IDBObjectStore.prototype.put = function (v, k) { return k === undefined ? real.call(this, v) : real.call(this, String(v).slice(0, -1), k); };
      await cpMove(); IDBObjectStore.prototype.put = real;
      CPT.ok(localStorage.getItem('zika_snap_v1') === raw, 'the old key went although its copy was not the same'); CPT.ok(await cpGet('day:2026-11-16') === undefined, 'a bad copy was left where a good one belongs'); CPT.ok(dvErrs().length === errs + 1, 'nothing about it in the report');
      await cpMove(); CPT.ok(!CPT.old().length && await cpGet('day:2026-11-16') === again['2026-11-16'], 'the second try did not bring it over'); dvErrDismiss(); return CPT.ids()` },
    { name: 'fourteen-days', noShot: true, js: `const days = []; for (let i = 0; i < 20; i++) { __tick(864e5); S.settings.tag = i; snapshot(); snapshot(); await CP.q; days.unshift('day:' + dkey(new Date())); }
      const ids = await CPT.ids(), d = ids.filter(x => /^day:/.test(x)); CPT.ok(d.length === 14 && d.every((x, i) => x === days[i]), 'not the last fourteen days: ' + d.join(' '));
      CPT.ok(ids.includes('pre:v69') && ids.includes('pre:spread'), 'a copy from before a change went with the days'); CPT.ok(JSON.parse(await cpGet(d[0])).settings.tag === 19, 'the newest copy is not the newest deck');
      __tick(6e5); S.settings.tag = 'later'; snapshot(); await CP.q; CPT.ok(JSON.parse(await cpGet(d[0])).settings.tag === 'later' && (await CPT.ids()).length === ids.length, 'the day does not keep its last copy'); delete S.settings.tag; return d.length` },
    /* the deck does not fit beside copies that have not been brought over: it waits for the move, and no copy is ever in neither place */
    { name: 'no-room-for-the-deck', noShot: true, js: `CPT.ok(!CPT.banner(), 'the banner is up before anything was refused');
      const one = CPT.OLD.zika_pre_v69.replace('{', '{"x":"' + 'x'.repeat(4000) + '",'), raw = JSON.stringify({ ['2026-11-01']: one }); localStorage.setItem('zika_snap_v1', raw); await cpDel('day:2026-11-01'); deckStore(); const was = localStorage.getItem(KEY); CPT.limit(CPT.used() + 100); S.settings.fill = 'y'.repeat(2000);
      CPT.ok(!deckStore() && localStorage.getItem('zika_snap_v1') === raw && localStorage.getItem(KEY) === was && !Object.keys(CP.held).length, 'a copy went before it was in its new place'); CPT.ok(!CPT.banner() && !DECK_UNSTORED, 'the banner came up'); await CP.q; await CPT.wait();
      CPT.ok(localStorage.getItem(KEY) === JSON.stringify(S) && !CP.wait, 'the deck was not stored when the copies were through'); CPT.ok(!CPT.old().length && await cpGet('day:2026-11-01') === one, 'the copy was not kept: ' + CPT.old() + ' · ' + (await CPT.ids()).join(' ')); CPT.ok(!CPT.banner(), 'the banner came up'); CPT.limit(0); await cpDel('day:2026-11-01'); return true` },
    { name: 'closed-while-it-waits', noShot: true, js: `const one = CPT.OLD.zika_pre_v69, get = window.cpGet; localStorage.setItem('zika_pre_v69', one); localStorage.setItem('zika_pre_spread', one); deckStore(); CPT.limit(CPT.used() + 10); S.settings.fill = 'y'.repeat(2050); CPT.ok(!deckStore() && CP.wait, 'it does not wait'); window.dispatchEvent(new Event('pagehide')); CPT.ok(CPT.old().length === 2, 'closed at once, a copy went');
      CP.wait -= 500; window.dispatchEvent(new Event('pagehide')); CPT.ok(localStorage.getItem(KEY) === JSON.stringify(S), 'closed later, the deck was not stored'); CPT.ok(CPT.old().join() === 'zika_pre_spread', 'more than one copy made way, or not the one least missed: ' + CPT.old()); CPT.limit(0); await CP.q; await CPT.wait(); await CP.q; CPT.ok(!CPT.old().length && !Object.keys(CP.held).length, 'not all brought over'); delete S.settings.fill; deckStore(); return true` },
    { name: 'an-old-key-that-cannot-be-read', noShot: true, js: `const n = dvErrs().length; localStorage.setItem('zika_snap_v1', '{"2026-11-1'); localStorage.setItem('zika_pre_v69', CPT.OLD.zika_pre_v69); await cpMove(); CPT.ok(!CPT.old().length && dvErrs().length === n, 'it holds up the others, or is left for ever: ' + CPT.old());
      /* one that is in its new place but was cut off there: the old one is put over it */
      await cpTx('readwrite', (m, c) => c.put('{"cards":{"w1', 'pre:v69')); localStorage.setItem('zika_pre_v69', CPT.OLD.zika_pre_v69); await cpMove(); CPT.ok(await cpGet('pre:v69') === CPT.OLD.zika_pre_v69 && !CPT.old().length, 'a bad copy stood'); return true` },
    { name: 'no-room-at-all', noShot: true, js: `CPT.limit(CPT.used() + 100); S.settings.fill = 'y'.repeat(9000); CPT.ok(!deckStore() && CPT.banner(), 'nothing left to take away, and no banner'); CPT.limit(0); delete S.settings.fill; CPT.ok(deckStore() && !CPT.banner(), 'the banner stays when there is room again'); dvErrDismiss(); return true` },
    /* IndexedDB fails, or never answers: a copy makes way for the deck, one and no more, and is brought over once it answers */
    ...['fails', 'never-answers'].map(how => ({ name: 'indexeddb-' + how, noShot: true, js: `const open = IDBFactory.prototype.open, one = CPT.OLD.zika_pre_v69; const late = async () => { for (let i = 0; i < 8; i++) { await CPT.wait(); __tick(5100); } await CPT.wait(); }; IDBFactory.prototype.open = () => { ${how === 'fails' ? "throw new Error('IndexedDB is off')" : 'return {}'}; }; (await cpDb()).close(); CP.db = null;
      localStorage.setItem('zika_pre_v69', one); localStorage.setItem('zika_pre_spread', one); deckStore(); CPT.limit(CPT.used()); S.settings.fill = 'z'.repeat(50); let ok = deckStore(); ${how === 'fails' ? 'await CP.q; await CPT.wait();' : "CPT.ok(!ok && CPT.old().length === 2, 'it did not wait for an answer'); __tick(3100); CPT.ok(localStorage.getItem(KEY) === JSON.stringify(S), 'three seconds on, the deck is still not stored'); await late();"}
      CPT.ok(localStorage.getItem(KEY) === JSON.stringify(S) && !CPT.banner(), 'the deck was refused'); CPT.ok(CPT.old().join() === 'zika_pre_spread' && Object.keys(CP.held).join() === 'pre:v69', 'not one copy, held in memory: ' + CPT.old() + ' · ' + Object.keys(CP.held));
      CPT.limit(0); const again = cpMove(); await late(); await again; CPT.ok(CPT.old().length === 2 && !Object.keys(CP.held).length, 'with room again, it is not back beside the deck: ' + CPT.old());
      IDBFactory.prototype.open = open; await cpMove(); CPT.ok(!CPT.old().length && !CP.off, 'not brought over once IndexedDB answered'); delete S.settings.fill; deckStore(); dvErrDismiss(); return true` })),
    { name: 'asked-once', noShot: true, js: `let n = 0; Object.defineProperty(navigator, 'storage', { configurable: true, value: { persist: () => { n++; return Promise.resolve(true); }, persisted: () => Promise.resolve(false) } }); localStorage.removeItem('zika_persist');
      go('home'); go('rev'); await CPT.wait(); CPT.ok(n === 0, 'asked before the first answer'); tmSitStart(); for (let i = 0; i < 3 && TS.cur; i++) { tmSitReveal(); tmSitKey(3); __tick(9000); await CPT.wait(); }
      CPT.ok(n === 1, 'asked ' + n + ' times'); CPT.ok(localStorage.getItem('zika_persist') === 'yes' && CP.kept, 'the answer was not kept'); return n` },
    { name: 'said-in-settings', js: `setOpen('dvCard'); await CPT.wait(); const t = document.getElementById('vSet').textContent; CPT.ok(/of 5 MB used/.test(t), 'the devices check does not say how much is used'); CPT.ok(/Storage: 0\\.\\d MB of the 5\\.0 MB Safari allows · 14 daily copies/.test(dvReport()), 'the report does not say it: ' + (dvReport().match(/Storage:.*/) || [''])[0]); return dvReport().match(/Storage:.*/)[0]` },
    { name: 'the-copies', js: `document.getElementById('snapRow').scrollIntoView({ block: 'center' }); const b = document.querySelectorAll('#snapRow button'); CPT.ok(b.length === 14, b.length + ' buttons'); return b.length` },
    { name: 'put-one-back', noShot: true, js: `const k = snapList()[3], was = JSON.parse(await cpGet('day:' + k)); await snapRestore(k); await CPT.wait(); CPT.ok(JSON.stringify(S.cards) === JSON.stringify(was.cards), 'the deck is not the copy of that day'); return k` },
    { name: 'open-again', reload: true, js: `CPT_ = 0; await CP.q; if ((await cpRead()).filter(x => /^day:/.test(x.id)).length !== 14) throw new Error('taps-copies: the copies are not there after a reload'); return snapList()` },
  ],
};
