/* v89 · the devices check and the one-tap report (js/devices.js): two devices in Settings → Backup and sync →
   Devices, a merge in this device's sync events with its Undo, a caught error on Today, and the report's text.
   Steps of the harness scenario taps-devices (tools/snap/scenarios.mjs). A linked Mac, nothing unsent, on a term
   day with a set to write; the room is the harness's own, in memory. `DV.ok` throws, so a broken step fails the run. */
const DAY = 86400000, AT = Date.parse('2026-12-02T19:00:00+08:00'), CODE = 'zika-test01';
export default { at: AT, cloud: { code: CODE },
  local: { zika_sync_code: CODE, zika_sync_meta: JSON.stringify({ at: AT - 2 * DAY, dirty: false, remoteDev: 'iPad' }) },
  steps: [
  { name: 'open', noShot: true, js: `window.DV = { ok(c, m) { if (!c) throw new Error('taps-devices: ' + m); return c; } };
      __tick(5000); await new Promise(r => __realSetTimeout(r, 60)); __tick(3000);
      const me = DV.ok((S.devs || {})[DEVICE.id], 'this device has no row after its first push'); DV.ok(me.sy && me.v === APP_VERSION, 'the row does not say it synced: ' + JSON.stringify(me));
      DV.ok(dvEvents()[0] && dvEvents()[0].k === 'sent', 'the first push is not a sync event: ' + JSON.stringify(dvEvents()));
      DV.base = JSON.parse(JSON.stringify(S)); return [SYNC.status, Object.keys(S.devs).length, dvEvents().map(e => e.t)]` },
  { name: 'mac-writes-unsent', noShot: true, js: `SYNC.blocked = true; go('rev'); let n = 0, w = 0; while (TS.on && TS.cur && n < 200 && ((tmGet().days[tmToday()] || {}).done || 0) < 3) { const k = TS.kind; tmSitReveal(); if (k === 'new') tmSitKey(1); else { tmSitKey(w === 1 ? 1 : 3); w++; } __tick(8000); n++; }
      go('home'); __tick(3000); await new Promise(r => __realSetTimeout(r, 30)); DV.ok(SYNC.dirty && (tmGet().days[tmToday()] || {}).done >= 3, 'nothing written and unsent on the Mac');
      const me = S.devs[DEVICE.id]; DV.ok(me.day === tmToday() && me.done === tmNow().done - tmNow().again.length, 'the row does not hold today as this device sees it: ' + JSON.stringify(me)); DV.ok(me.min >= 0 && me.left === undefined, 'the row still counts what is left'); return [me.done, me.min]` },
  { name: 'ipad-saves-and-merges', js: `SYNC.blocked = false;
      const o = JSON.parse(JSON.stringify(DV.base)), mac = DEVICE.id, theirs = Object.keys(o.cards).filter(k => o.cards[k].st === 'rev').slice(0, 3);
      theirs.forEach(k => { o.cards[k].reps += 10; o.cards[k].last = Date.now() - 1000; });
      o.devs = { 'other-device': { n: 'iPad', k: 'iPad', v: APP_VERSION - 1, at: Date.now() - 500, sv: Date.now() - 600, sy: Date.now() - 500, day: tmToday(), done: 4, min: 21 },
        [mac]: { n: 'Mac', k: 'Mac', v: 70, at: Date.now() - 5 * 86400000, sv: Date.now() - 5 * 86400000 } };   /* the iPad's copy holds an old row of the Mac's */
      __cloud.other(o, 'iPad', Date.now() + 1000); __tick(3000); await new Promise(r => __realSetTimeout(r, 60)); __tick(3000); await new Promise(r => __realSetTimeout(r, 60));
      DV.ok(SYNC.log.some(l => l.kind === 'merge'), 'the copies were not merged: ' + JSON.stringify(SYNC.log.slice(0, 4)));
      DV.ok(Object.keys(S.devs).length === 2 && S.devs['other-device'].n === 'iPad', 'the iPad has no row: ' + JSON.stringify(S.devs));
      DV.ok(S.devs[mac].v === APP_VERSION && S.devs[mac].at > Date.now() - 86400000, 'the iPad’s old row of the Mac won over the Mac’s own');
      const ev = dvEvents().find(e => e.k === 'merge'); DV.ok(ev && /^Merged with the iPad’s copy: 3 cards from there, [1-9]\\d* from here/.test(ev.t), 'the merge is not in the events in words: ' + JSON.stringify(dvEvents()));
      const room = JSON.parse(__cloud.read('rooms/' + SYNC.code + '/study_state').json); DV.ok(room.devs && room.devs['other-device'] && room.devs[mac], 'the room does not hold both rows');
      return [ev.t, Object.values(S.devs).map(r => r.n + ' v' + r.v)]` },
  { name: 'devices-block', js: `setOpen('dvCard'); const c = DV.ok(document.getElementById('dvCard'), 'no Devices card'); const rows = c.querySelectorAll('#dvRows .rw');
      DV.ok(rows.length === 2, 'not two devices: ' + rows.length); DV.ok(/this device/.test(rows[0].textContent) && !rows[0].querySelector('.dvtag'), 'this device is not first, or is marked older');
      DV.ok(/iPad/.test(rows[1].textContent) && rows[1].querySelector('.dvtag') && /today 4 written · 21 min/.test(rows[1].textContent), 'the iPad row: ' + rows[1].textContent);
      const ev = [...c.querySelectorAll('#dvEvents .rw')]; DV.ok(ev.length >= 2 && ev.length <= 5, 'not the last sync events: ' + ev.length);
      const m = ev.find(r => /Merged with/.test(r.textContent)); DV.ok(m && m.querySelector('button'), 'the merge has no Undo');
      DV.ok(ev.filter(r => r.querySelector('button')).length === 1, 'Undo on more than the one event that can be undone');
      DV.ok(SET.g === SET_GROUPS.findIndex(g => g.t === 'Backup and sync'), 'the card is not in Backup and sync');
      return [...rows].concat(ev).map(r => r.textContent.replace(/\\s+/g, ' ').trim())` },
  { name: 'a-caught-error', js: `const saved = () => new Promise(r => __realSetTimeout(r, 0)); go('home'); DV.ok(!document.getElementById('dvErrLine'), 'a line on Today before anything went wrong');
      window.__realSet = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'shida_b1_fsrs_v2' || k === 'zika_errors') throw new DOMException('The quota has been exceeded.', 'QuotaExceededError'); return window.__realSet.apply(this, arguments); };
      save(); await saved(); Storage.prototype.setItem = window.__realSet; save(); await saved(); __tick(2000); await new Promise(r => __realSetTimeout(r, 20));
      const l = DV.ok(document.getElementById('dvErrLine'), 'no quiet line on Today after an error while saving'); DV.ok(/^Something went wrong while saving\\. Copy a report$/.test(l.textContent.trim().replace(/\\s*✕$/, '')), 'the line reads: ' + l.textContent);
      DV.ok(!DECK_UNSTORED && dvErrs()[0].area === 'saving' && /QuotaExceeded/.test(dvErrs()[0].msg), 'the error is not kept: ' + JSON.stringify(dvErrs()));
      DV.ok(document.querySelectorAll('#vHome .btn.big').length <= 1, 'more than one filled button on Today');
      DV.ok(/QuotaExceeded/.test(localStorage.getItem('zika_errors') || ''), 'with room again the error was not stored: it would be gone after a reload');
      renderHome(); DV.ok(document.getElementById('dvErrLine'), 'the line went when Today was drawn again'); return l.textContent.trim()` },
  { name: 'the-report', noShot: true, js: `let got = ''; navigator.clipboard.writeText = t => { got = t; return Promise.resolve(); };
      document.querySelector('#dvErrLine .link').click(); await new Promise(r => __realSetTimeout(r, 20)); DV.ok(got, 'the tap put nothing on the clipboard');
      DV.ok(!got.includes(SYNC.code) && !got.includes('${CODE}') && !/zika-[a-z0-9]{6}(?![a-z0-9-])/.test(got), 'THE REPORT CARRIES THE SYNC CODE');
      const want = ['字卡 report · v' + APP_VERSION, 'This device: ', 'Today (' + tmToday() + '): ', 'Last 7 days', 'Devices:', 'iPad', 'OLDER VERSION', 'this device', 'Sync: linked (code not shown)', 'Merged with the iPad’s copy', 'Flags: _a2', 'Errors caught', 'saving · this session · QuotaExceededError'];
      want.forEach(w => DV.ok(got.includes(w), 'the report lacks “' + w + '”'));
      DV.ok(got.split('\\n').filter(l => /^  \\d{4}-\\d\\d-\\d\\d  /.test(l)).length === 7, 'not seven days of the term’s record');
      const words = Object.values(S.cards).length && Object.keys(S.cards).slice(0, 400).map(id => (byId[id.split(':')[0]] || {}).t).filter(t => t && t.length > 1);
      DV.ok(!words.some(t => got.includes(t)), 'the report carries a card’s word');
      return got.split('\\n').filter(l => !/^Browser: |^This device: /.test(l))` },
  { name: 'the-report-where-copying-is-refused', noShot: true, js: `const was = navigator.clipboard.writeText; navigator.clipboard.writeText = () => Promise.reject(new Error('NotAllowedError')); const t = dvCopyReport(); await new Promise(r => __realSetTimeout(r, 40)); navigator.clipboard.writeText = was;
      const a = document.querySelector('#shSheet .dvrep'); DV.ok(a && a.value === t && !t.includes(SYNC.code), 'no sheet with the report where copying is refused'); shClose(); return 1` },
  { name: 'dismiss', noShot: true, js: `document.querySelector('#dvErrLine .xbtn').click(); DV.ok(!document.getElementById('dvErrLine'), 'the line stays after it is dismissed'); renderHome(); DV.ok(!document.getElementById('dvErrLine'), 'the line came back'); return dvErrs().length` },
  { name: 'undo-the-merge', js: `setOpen('dvCard'); const b = [...document.querySelectorAll('#dvEvents .rw button')][0]; DV.ok(b, 'no Undo'); b.click(); __tick(3000); await new Promise(r => __realSetTimeout(r, 60)); __tick(3000);
      DV.ok(dvEvents()[0].k === 'undo' || dvEvents()[1].k === 'undo', 'the Undo is not an event: ' + JSON.stringify(dvEvents().slice(0, 3)));
      DV.ok(S.devs['other-device'] && S.devs[DEVICE.id], 'Undo lost a device row'); DV.ok(!document.querySelector('#dvEvents .rw button'), 'Undo is still offered'); return dvEvents().slice(0, 3).map(e => e.t)` },
  { name: 'what-the-card-must-not-say', noShot: true, js: `const me = DEVICE.id, row = () => [...document.querySelectorAll('#dvRows .rw')], turn = async () => { __tick(3000); await new Promise(r => __realSetTimeout(r, 40)); };
      /* a send that neither arrives nor fails (no connection): the row keeps the time of the last one that arrived */
      await turn(); const real = SYNC.fb.set, sy = S.devs[me].sy; let sent = null; SYNC.fb.set = (r, v) => { sent = v; return new Promise(() => {}); }; __tick(3600000); save(); await turn(); save(); await turn();
      DV.ok(sent && JSON.parse(sent.json).devs[me].sy === sent.synced_at, 'the copy sent does not say when'); DV.ok(S.devs[me].sy === sy && JSON.parse(localStorage.getItem('shida_b1_fsrs_v2')).devs[me].sy === sy, 'a device with no connection says it synced');
      SYNC.fb.set = real; SYNC.pushing = false; SYNC.again = false; SYNC.dirty = true; fbPush(); await turn(); DV.ok(S.devs[me].sy > sy, 'the row does not follow a send that arrived');
      /* this device has just updated and saved nothing yet; and a row that is not in order */
      S.devs[me].v = APP_VERSION - 1; S.devs.odd = { n: 'odd', v: APP_VERSION, at: 1, day: 'soon' }; setOpen('dvCard'); DV.ok(row().length === 3, 'a row that is not in order hides the card'); DV.ok(!row()[0].querySelector('.dvtag') && row()[0].textContent.includes('v' + APP_VERSION), 'this device says it runs an older version');
      delete S.devs.odd; S.devs[me].v = APP_VERSION;
      DV.ok(!dvScrub('at ' + SYNC.code.toUpperCase() + '/x').includes(SYNC.code.toUpperCase()), 'the code in capitals goes into the report');
      /* undoing "Kept this Mac's copy": what comes is the iPad's */
      SYNC.revert = { json: JSON.stringify(DV.base), dev: 'iPad', at: Date.now(), when: Date.now(), kept: true }; fbRevert(); await turn(); const e = dvEvents().find(x => x.k === 'undo'); DV.ok(/the iPad’s copy is here now/.test(e.t), 'the undo names the wrong copy: ' + e.t); return e.t` },
] };
