#!/usr/bin/env node
/* Three devices, one room, one day (v87): is a write ever lost, or counted twice?

   Opens the app three times in headless Chrome, each with a storage of its own, on one made-up room that keeps the one
   rule the real database has (a copy must carry a later synced_at) and queues what an offline device sends, as Firebase
   does. The three study the same day, go offline and come back in every order, and at the end:
     every word written anywhere holds its latest write on all three devices and in the room,
     the day's count is the number of writes made, no more and no less.

     node tools/devices.mjs                      this working copy, the harness's made-up deck
     node tools/devices.mjs --deck <backup>      a copy of a real deck (read only; it never leaves this machine)
     node tools/devices.mjs --old <folder>       the iPhone still runs the earlier release in <folder> (only the words are judged:
                                                 an earlier release adds up no shares, and may drop its own count)
     node tools/devices.mjs --dir <folder>       another copy of the app      --only <text>   --verbose

   Nothing here touches a real room: the SDK is a stand-in, and Chrome has no network beyond this machine. */
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, chrome } from './lib/browser.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf('--' + n); return i < 0 ? d : (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true); };
const dir = resolve(opt('dir', root)), only = opt('only', ''), verbose = !!opt('verbose', false);
const old = opt('old', '') && resolve(opt('old', ''));
const T0 = Date.parse('2026-12-28T10:00:00+08:00'), CODE = 'three-devices';
const deck = (() => { const f = opt('deck', ''); if (f) { const d = JSON.parse(readFileSync(resolve(f), 'utf8')); delete d._app; delete d._savedAt; return JSON.stringify(d); }
  return JSON.parse(readFileSync(join(root, 'tools/snap/fixtures/deck.json'), 'utf8')).shida_b1_fsrs_v2; })();
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- the room ---------- */
class Room {
  constructor() { this.v = null; this.devs = []; this.log = []; this.copies = {}; this.list = {}; this.made = []; }
  /* the copy a day (v105): a write on the condition that the place is empty is refused when it is not; any other goes over what is there, as the rules published today have it */
  put(path, v, once) { const [, what, day] = /(copies|copies_list)\/(\S+)$/.exec(path), t = what === 'copies' ? this.copies : this.list; if (once && t[day]) return 412; const at = Date.now(); t[day] = JSON.parse(JSON.stringify(v), (k, x) => x && x['.sv'] ? at : x); if (what === 'copies') this.made.push(day); this.told(); return 200; }
  drop(v) { for (const k in v) { const [, what, day] = /(copies|copies_list)\/(\S+)$/.exec(k); delete (what === 'copies' ? this.copies : this.list)[day]; } this.told(); return 204; }
  told() { for (const o of this.devs) if (o.online) o.tellList(); }
  write(d, v) { if (this.v && !(v.synced_at > this.v.synced_at)) return false; this.v = JSON.parse(JSON.stringify(v)); this.log.push(d.name + '@' + new Date(v.synced_at).toISOString().slice(11, 19)); for (const o of this.devs) if (o.online && o !== d) o.tell(); return true; }
}

/* ---------- what the page gets instead of Firebase, and a clock that can be set ---------- */
const prelude = (id, name) => `(() => {
  const R = Date; window.__skew = ${T0} - R.now();
  window.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + window.__skew); } static now() { return R.now() + window.__skew; } };
  const st = window.setTimeout.bind(window); window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / 8, ...a);
  if (!localStorage.getItem('zika_device_id')) { localStorage.setItem('zika_device_id', '${id}'); localStorage.setItem('zika_device', '${name}'); localStorage.setItem('zika_sync_code', '${CODE}');
    localStorage.setItem('zika_sync_meta', JSON.stringify({ at: 1, dirty: false, remoteDev: '', had: true })); localStorage.setItem('shida_b1_fsrs_v2', ${JSON.stringify(deck)}); }
  const N = window.__net = { on: true, room: null, waiting: {}, n: 0, cb: null, info: null, first: null };
  const later = f => st(f, 2);
  window.__fbSDK = { initializeApp: c => c, getDatabase: a => a, getAuth: a => ({ currentUser: { getIdToken: async () => 'x' } }), ref: (d, p) => ({ p }), serverTimestamp: () => Date.now(),
    onAuthStateChanged: (a, f) => { N.auth = f; }, signInAnonymously: async () => { later(() => N.auth({ uid: 'u-${id}' })); return {}; },
    onValue: (r, f) => { if (r.p === '.info/connected') { N.info = f; later(() => f({ val: () => N.on })); } else if (/study_state$/.test(r.p)) { N.cb = f; __send(JSON.stringify({ k: 'listen' })); } else if (/copies_list$/.test(r.p)) { N.list = f; __send(JSON.stringify({ k: 'list' })); return () => { N.list = null; }; } else if (r.p === '.info/serverTimeOffset') { later(() => f({ val: () => 0 })); return () => {}; } return () => { N.cb = null; }; },
    get: r => new Promise(ok => { const n = ++N.n; N.waiting[n] = v => ok({ val: () => v, exists: () => v != null }); __send(JSON.stringify({ k: 'get', n, p: r.p })); }),
    set: (r, v) => new Promise((ok, no) => { if (!/study_state$/.test(r.p)) return ok(); const n = ++N.n; N.waiting[n] = good => good ? ok() : no(new Error('PERMISSION_DENIED: Permission denied')); __send(JSON.stringify({ k: 'set', n, v })); }),
    push: async () => ({}) };
  /* the room by plain requests (cpHttp, js/copies.js): over at once when there is no connection, and never sent later */
  const net = window.fetch; window.fetch = (u, o) => { const m = /^https:\\/\\/zika-sync[^/]*\\/([^?]*)\\.json/.exec(String(u)); if (!m) return net(u, o); if (!N.on) return Promise.reject(new TypeError('Load failed'));
    return new Promise(ok => { const n = ++N.n; N.waiting[n] = v => ok(o && o.method ? { ok: v < 300, status: v } : { ok: true, status: 200, json: async () => v }); __send(JSON.stringify(o && o.method ? { k: 'http', n, how: o.method, p: m[1], once: !!(o.headers || {})['if-match'], v: JSON.parse(o.body) } : { k: 'get', n, p: m[1] })); }); };
  window.__wrote = [];
  window.addEventListener('DOMContentLoaded', () => { const c0 = tmCount; tmCount = function (isNew) { __wrote.push({ id: window.__now, at: Date.now() }); return c0(isNew); }; const r0 = rate; rate = function (cid, g) { __wrote.push({ id: cid, at: Date.now() }); return r0(cid, g); }; });
})();`;

class Device {
  constructor(B, room, i) { this.B = B; this.room = room; this.name = ['Mac', 'iPad', 'iPhone'][i]; this.id = 'dev' + 'abc'[i]; this.online = true; this.queue = []; this.ledger = []; this.errors = []; }
  async open(url) {
    const { browserContextId } = await this.B.send('Target.createBrowserContext'); this.ctx = browserContextId; this.url = url;
    const { targetId } = await this.B.send('Target.createTarget', { url: 'about:blank', browserContextId }); this.target = targetId;
    const { sessionId } = await this.B.send('Target.attachToTarget', { targetId, flatten: true }); this.s = sessionId;
    this.off = this.B.on(m => { if (m.sessionId !== this.s) return; if (m.method === 'Runtime.bindingCalled') this.heard(JSON.parse(m.params.payload)); if (m.method === 'Runtime.exceptionThrown') this.errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); if (m.method === 'Page.javascriptDialogOpening') this.cmd('Page.handleJavaScriptDialog', { accept: true }); });
    await this.cmd('Page.enable'); await this.cmd('Runtime.enable'); await this.cmd('Runtime.addBinding', { name: '__send' });
    await this.cmd('Page.addScriptToEvaluateOnNewDocument', { source: prelude(this.id, this.name) });
    this.room.devs.push(this); await this.load();
  }
  cmd(m, p) { return this.B.send(m, p, this.s); }
  async load() { this.listening = false; this.lists = false; this.queue = []; if (this.skew !== undefined) await this.cmd('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__skew=' + this.skew }); await this.cmd('Page.navigate', { url: this.url }); for (let i = 0; i < 400; i++) { await sleep(15); if (await this.js('document.readyState==="complete"&&typeof DECK_READY!=="undefined"&&DECK_READY&&typeof tmSitStart==="function"').catch(() => 0)) break; } if (this.skew !== undefined) await this.js(`window.__skew=${this.skew}`); await this.js(`__net.on=${this.online}`); }
  async js(e) { const r = await this.cmd('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(this.name + ': ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result.value; }
  heard(m) {
    if (m.k === 'listen') { this.listening = true; if (this.online) this.tell(); return; }
    if (m.k === 'list') { this.lists = true; if (this.online) this.tellList(); return; }
    if (!this.online) { this.queue.push(m); return; }
    this.serve(m);
  }
  /* `late` (ms) is how long a message takes each way; as with Firebase, a device whose own send is on its way hears of no other copy until it is answered */
  serve(m) { if (!this.late) return this.answer(m); if (m.k === 'set') this.sent = (this.sent || 0) + 1; setTimeout(() => this.answer(m), this.late); }
  answer(m) { if (this.late && m.k === 'set') { const ok = this.room.write(this, m.v); setTimeout(() => { this.sent--; this.js(`__net.waiting[${m.n}](${ok})`).catch(() => {}); if (!ok && !this.sent) this.hear(this.room.v); }, this.late); return; }
    const of = p => /copies$/.test(p || '') ? Object.fromEntries(Object.keys(this.room.copies).map(k => [k, true])) : /copies/.test(p || '') ? (([, day, x]) => { const c = this.room.copies[day]; return (c && x ? c[x] : c) || null; })(/copies\/([^/]+)\/?(.*)$/.exec(p)) : /synced_at$/.test(p || '') ? (this.room.v || {}).synced_at || null : this.room.v;
    if (m.k === 'http') { const st = m.how === 'PUT' ? this.room.put(m.p, m.v, m.once) : this.room.drop(m.v); this.js(`__net.waiting[${m.n}](${st})`).catch(() => {}); return; }
    if (m.k === 'get') this.js(`__net.waiting[${m.n}](${JSON.stringify(of(m.p))})`).catch(() => {}); if (m.k === 'set') { const ok = this.room.write(this, m.v); this.js(`__net.waiting[${m.n}](${ok})`).catch(() => {}); } }
  /* `deckLate`: the room's deck, a megabyte, takes longer on a slow line than a small answer does */
  tell() { const v = this.room.v, ms = this.deckLate || this.late; if (!ms) this.hear(v); else setTimeout(() => { if (this.online && !this.sent) this.hear(v); }, ms); }
  tellList() { if (this.lists) this.js(`__net.list&&__net.list({val:()=>(${JSON.stringify(this.room.list)})})`).catch(() => {}); }
  hear(v) { if (this.listening) this.js(`__net.cb&&__net.cb({val:()=>(${JSON.stringify(v)})})`).catch(() => {}); }
  /* a moment first: what was just written is sent (or queued, offline) before the network changes under it */
  async net(on) { await sleep(250); this.online = on; await this.js(`__net.on=${on};__net.info&&__net.info({val:()=>${on}})`); if (on) { const q = this.queue; this.queue = []; q.forEach(m => this.serve(m)); this.tell(); this.tellList(); } }
  /* n answers in the day's sitting, the way a finger gives them; `from` turns past words so that two devices meet different ones */
  async study(n, { skip = 0, g = 3, fresh = false } = {}) {
    const w = await this.js(`(() => { __wrote.length = 0; go('home'); go('rev'); tmSitStart(); const seen = [];
      const P = tmSitPlan(), un = [], day = tmToday(); tmM().lessons.forEach(L => L.sets.forEach(s => s.ids.forEach(id => { if (!tmOf(S.cards, id)) un.push(id); })));
      const due = [...P.due.map(x => [x.id, 'due']), ...P.pend.map(x => [x.id, 'pend'])], list = [...(${fresh} ? [] : due), ...un.map(id => [id, 'new'])].slice(${skip}, ${skip + n});
      for (const [id, kind] of list) { TS.force = { id, kind }; tmSitNext(); if (TS.cur !== id) throw new Error('the sitting did not take ' + id); window.__now = id + ':prod'; seen.push(id + '/' + kind); tmSitReveal(); tmSitKey(${g}); __skew += 20000; }
      return [seen, __wrote.slice(), __skew]; })()`);
    this.skew = w[2]; this.ledger.push(...w[1].map(x => ({ ...x, dev: this.name }))); if (verbose) console.log('   ', this.name, 'wrote', w[1].length, w[0].join(' ')); return w[0];
  }
  async old(n, skip = 0) { const w = await this.js(`(() => { __wrote.length = 0; const q = buildQueue().rev.slice(${skip}, ${skip + n}); for (const c of q) { rate(c, 3); __skew += 15000; } return [__wrote.slice(), __skew]; })()`); this.skew = w[1]; this.ledger.push(...w[0].map(x => ({ ...x, dev: this.name }))); }
  async pass(ms) { this.skew = await this.js(`__skew += ${ms}`); }
  state(from) { return this.js('JSON.stringify({cards:S.cards,log:S.log,done:tmNow().done,line:((tmGet().days||{})[tmToday()]||{}).done,my:S.my&&S.my.w,dirty:SYNC.dirty,study:S.study,read:typeof sdAnswers==="function"?Object.keys(sdDays()).filter(d=>d>="' + (from || '') + '").flatMap(d=>sdAnswers(sdDay(d))).map(x=>x.id):null})').then(JSON.parse); }
}

/* ---------- the days ---------- */
const settle = async D => { for (let k = 0, same = 0, was = ''; k < 120 && same < 6; k++) { await sleep(60); const now = (await Promise.all(D.map(d => d.js('SYNC.dirty+"|"+SYNC.pushing+"|"+SYNC.at').catch(() => '?')))).join() + D[0].room.log.length; same = now === was && !/true/.test(now) ? same + 1 : 0; was = now; } };
const together = async (D, ms) => { for (const d of D) await d.pass(ms); };
const putBack = (d, snap) => d.js(`S = JSON.parse(${JSON.stringify(snap)}); DECK_EMPTY_OK = true; normalizeState(); fbReplaced(); save(); 1`);   /* what Import and a snapshot do */
/* words started over (js/again.js) and taken back, as the sheet does it; the first three begun again; and two of the set written, as a drill writes */
const over = d => d.js(`(() => { laSheet(${d.l}, 1); laPick('over', 1); laOver(); return 1; })()`);
const unover = d => d.js(`(() => { const r = tmOverToday(laWords(${d.l}, 1)); if (!r) throw new Error('nothing to undo'); laUnover(r.at, r.dv); return 1; })()`);
const begin = d => d.js(`(() => { ${JSON.stringify(d.set)}.slice(0, 3).forEach(id => { if (tmWordSt(id)) throw new Error(id + ' is started'); sdAnswer('n', id, 0); tmDoLearn(id); __skew += 20000; sdAnswer('p', id, 3); tmDoGrade(id, 3); __skew += 20000; }); return 1; })()`);
async function write(d) {
  const r = await d.js(`(() => { __wrote.length = 0; const w = ${JSON.stringify(d.set)}.filter(id => { const t = tmWordSt(id); return t && t.l !== tmToday(); }).slice(0, 2); w.forEach(id => { window.__now = id + ':prod'; sdAnswer('w', id, 3); tmWrite(id, 3); __skew += 20000; }); return [__wrote.slice(), __skew]; })()`);
  d.skew = r[1]; d.ledger.push(...r[0].map(x => ({ ...x, dev: d.name, keep: 1 })));
}
const orders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const DAYS = [
  ...orders.map(o => ({ name: 'offline and back, ' + o.map(i => ['Mac', 'iPad', 'iPhone'][i]).join(' then '), async run(D) {
    await D[0].study(3); await settle(D); for (const d of D) await d.net(false);
    for (let i = 0; i < 3; i++) { await D[i].pass(60000 * (i + 1)); await D[i].study(4, { skip: i * 4 }); await D[i].old(2, i * 2); }
    for (const i of o) { await D[i].net(true); await settle(D.filter(d => d.online)); }
    for (const d of D) await d.net(true); } })),
  /* the iPad starts new words and is put away; the phone, out of reach since before that, writes later and is the last to send */
  { name: 'a phone that never saw the iPad’s new words sends last', async run(D) {
    await D[0].net(false); await D[2].net(false); await D[1].study(5, { fresh: true }); await settle([D[1]]); await D[1].net(false);
    await D[2].pass(3600000); await D[2].study(2, { fresh: true, skip: 10 }); await D[2].net(true); await settle([D[2]]); await D[1].net(true); await settle([D[1], D[2]]); await D[0].net(true); } },
  { name: 'the same, and the iPad is closed and opened again', async run(D) {
    await D[0].net(false); await D[2].net(false); await D[1].study(5, { fresh: true }); await settle([D[1]]); await D[1].net(false);
    await D[2].pass(3600000); await D[2].study(2, { fresh: true, skip: 10 }); await D[2].net(true); await settle([D[2]]); D[1].online = true; await D[1].load(); await settle([D[1], D[2]]); await D[0].net(true); } },
  /* the phone missed the Mac's new words and sends last; the iPad has them and must not let them go, nor vouch for them after it did */
  ...[['the Mac comes back', async D => { await D[0].net(true); }, false], ['the Mac is opened again', async D => { D[0].online = true; await D[0].load(); }, false], ['the iPad had sent something', async D => { await D[0].net(true); }, true]].map(([how, back, first]) => (
    { name: 'the Mac’s words by way of the iPad: ' + how, async run(D) {
      if (first) { await D[1].study(1, { fresh: true, skip: 30 }); await settle(D); } await D[2].net(false); await D[0].pass(60000); await D[0].study(4, { fresh: true }); await settle(D.slice(0, 2)); await D[0].net(false);
      await D[2].pass(3600000); await D[2].study(2, { fresh: true, skip: 12 }); await D[2].net(true); await settle(D.slice(1)); await D[1].pass(7200000); await D[1].study(1, { fresh: true, skip: 20 }); await settle(D.slice(1)); await back(D); } })),
  /* a deck put back on purpose on one device, while another holds work it has not sent, or sends work of its own meanwhile */
  { name: 'the Mac’s deck is put back while the iPad has work not sent', async run(D) {
    await D[0].study(2); await settle(D); await D[1].net(false); await D[1].pass(60000); await D[1].study(3, { fresh: true, skip: 6 }); await D[0].pass(600000); await D[0].js('fbReplaced(); save(); 1'); await settle([D[0], D[2]]); await D[1].net(true); } },
  { name: 'the Mac’s deck is put back offline, and the iPad writes meanwhile', async run(D) {
    await D[0].study(2); await settle(D); await D[0].net(false); await D[0].pass(60000); await D[0].js('fbReplaced(); save(); 1'); await D[1].pass(600000); await D[1].study(3, { fresh: true, skip: 6 }); await settle(D.slice(1)); await D[0].pass(1200000); await D[0].js('save(); 1'); await D[0].net(true); } },
  { name: 'a deck put back is taken, and the iPad writes and is opened again', async run(D) {
    await D[0].study(2); await settle(D); await D[0].js('fbReplaced(); save(); 1'); await settle(D); await D[1].net(false); await D[1].pass(60000); await D[1].study(3, { fresh: true, skip: 6 }); D[1].online = true; await D[1].load(); } },
  { name: 'all three back in the same moment', async run(D) {
    for (const d of D) await d.net(false); for (let i = 0; i < 3; i++) await D[i].study(4, { skip: i * 4 }); await Promise.all(D.map(d => d.net(true))); } },
  { name: 'the same words on two devices', async run(D) {
    for (const d of D) await d.net(false); await D[0].study(4); await D[1].pass(600000); await D[1].study(4); await D[1].net(true); await settle([D[1]]); await D[0].net(true); await settle(D.slice(0, 2)); await D[2].net(true); } },
  { name: 'closed offline, opened again online', async run(D) {
    await D[1].net(false); await D[1].study(5, { skip: 3 }); await D[0].study(3); await settle([D[0], D[2]]); await D[2].net(false); await D[2].study(3, { skip: 9 }); D[1].online = true; await D[1].load(); await settle(D.slice(0, 2)); D[2].online = true; await D[2].load(); } },
  { name: 'both studying online, a write every moment', async run(D) {
    for (let k = 0; k < 4; k++) await Promise.all(D.map((d, i) => d.study(1, { skip: i * 4 }))); } },
  { name: 'an undo after another device’s work came in', async run(D) {
    await D[0].study(2); await D[1].net(false); await D[1].study(3, { skip: 5 }); await D[1].net(true); await settle(D); const back = await D[0].js(`(() => { const n = TS.undo.length; if (n) tmSitUndo(); return n; })()`); if (back) D[0].ledger.pop(); } },
  /* the marks of a 聽寫 (js/marks.js) are put in for the day, over a write another device made before them; taken back, that write
     counts again: marked and undone on a phone that knows nothing of it, or on a Mac that is out of reach when it comes in */
  ...(old ? [] : [true, false]).map(phone => ({ name: 'a 聽寫 marked and taken back ' + (phone ? 'on a phone with no connection' : 'on a Mac that is offline by then') + ': what was written before it stays', async run(D) {
    const E = "tmEvents(tmGet(), tmM(), tmToday()).find(e => e.kind === 'd1' && e.day === tmToday())", [w, m] = phone ? [D[0], D[2]] : [D[1], D[0]];
    await D[0].js("(() => { const e = tmEvents(tmGet(), tmM(), tmToday()).find(e => e.kind === 'd1' && e.day > tmToday()); tmGet().lessons[e.l].d1 = tmToday(); QV++; save(); return 1; })()"); await settle(D); await (phone ? m : w).net(false);
    const r = await w.js(`(() => { __wrote.length = 0; ${E}.ids.slice(2, 8).forEach(id => { window.__now = id + ':prod'; sdAnswer(tmWordSt(id) ? 'w' : 'c', id, 3); tmWrite(id, 3); __skew += 20000; }); return [__wrote.slice(), __skew]; })()`); w.skew = r[1]; w.ledger.push(...r[0].map(x => ({ ...x, dev: w.name })));
    await settle(D.filter(d => d.online)); await m.pass(4 * 3600000); await m.js(`(() => { const e = ${E}; txSheet(e.day, e.kind, e.l); TX.marks = {}; txDraw(); e.ids.slice(0, 3).forEach(txTap); txSave(); return 1; })()`); await sleep(400);
    if (phone) await m.pass(5000); else { await settle([D[0], D[2]]); await m.net(false); await w.pass(4.5 * 3600000); await w.net(true); await settle([D[1], D[2]]); await m.pass(300000); }
    await m.js('txUndo(); 1'); await sleep(400); await m.net(true); } })),
  /* one 聽寫 marked on two devices that had not met (v98): the later mark is on the cards of both once they have. Taken back on both,
     whichever is first, together or out of reach of each other, every card, the hard list and the count are what they were */
  ...(old ? [] : [['the later mark first', [1, 0], 0], ['the earlier mark first', [0, 1], 0], ['each while the other is out of reach', [1, 0], 1], ['the other way about, out of reach', [0, 1], 1], ['before they ever met', [1, 0], 2]]).flatMap(([how, order, apart]) => [0, -1].map(back => ({
    name: `a 聽寫 of ${back ? 'yesterday' : 'today'} marked on two devices and undone on both: ` + how, async run(D) {
      const on = `tmAdd(tmToday(), ${back})`, E = `tmEvents(tmGet(), tmM(), ${on}).find(e => e.kind === 'd1' && e.day === ${on})`;
      await D[0].study(3); await settle(D);
      await D[0].js(`(() => { const e = tmEvents(tmGet(), tmM(), tmToday()).find(e => e.kind === 'd1' && e.day > tmToday()); tmGet().lessons[e.l].d1 = ${on}; QV++; save(); return 1; })()`); await settle(D);
      D.was = await D[0].js(`JSON.stringify([Object.fromEntries(${E}.ids.map(id => [id, txFlat(S.cards[id + ':prod'])])), (S.hard || []).slice().sort()])`);
      for (const d of [D[1], D[2]]) await d.net(false);
      const mark = (d, wrong) => d.js(`(() => { const e = ${E}; txSheet(e.day, e.kind, e.l); TX.marks = {}; txDraw(); e.ids.slice(${wrong}, ${wrong} + 4).forEach(txTap); txSave(); return 1; })()`);
      await mark(D[0], 0); await D[1].pass(1800000); await mark(D[1], 2); await sleep(300);
      if (apart < 2) { await D[1].net(true); await settle(D.slice(0, 2)); if (apart) for (const d of D.slice(0, 2)) await d.net(false); }
      for (const i of order) { await D[i].pass(3600000); await D[i].js('txUndo(); 1'); if (!apart) await settle(D.slice(0, 2)); else await sleep(300); }
      if (apart) for (const d of D.slice(0, 2)) { await d.net(true); await settle(D.slice(0, 2)); }
      await D[2].net(true); },
    after: async D => (await Promise.all(D.map(d => d.js(`(() => { const [was, hard] = ${D.was}, on = tmAdd(tmToday(), ${back}), bad = Object.keys(was).filter(id => txFlat(S.cards[id + ':prod']) !== was[id]).length;
      return [bad ? bad + ' of ' + Object.keys(was).length + ' cards are not what they were' : '', JSON.stringify((S.hard || []).slice().sort()) === JSON.stringify(hard) ? '' : 'the hard list is not what it was', (sdDay(on).q || []).some(q => q.w && !q.x) ? 'a result stands' : ''].filter(Boolean).join(', '); })()`)))).map((v, i) => v ? D[i].name + ': ' + v : '').filter(Boolean) }))),
  /* words started over (v98). Whatever the order, the three agree in the end; Undo puts back exactly what was, with the writes the reset had
     not seen; and the day has lost none of its words. `extra`: writes counted whose word holds another card in the end */
  ...(old ? [] : [
    ['Start over on the Mac reaches the others', 'over', async D => { await over(D[0]); }],
    ['Start over, and Undo on another device', 'was', async D => { await over(D[0]); await settle(D); await D[1].pass(600000); await unover(D[1]); }],
    ['Start over and Undo with no connection', 'was', async D => { await D[0].net(false); await over(D[0]); await D[0].pass(600000); await unover(D[0]); await D[0].net(true); }],
    ['Start over, the app closed and opened again, and Undo', 'was', async D => { await over(D[0]); await settle(D); await D[0].load(); await settle(D); await D[0].pass(600000); await unover(D[0]); }],
    ['Start over, and Undo while the iPad, out of reach, has begun the words again', 'was', async D => { await over(D[0]); await settle(D); await D[1].net(false); await D[1].pass(600000); await begin(D[1]); await D[0].pass(900000); await unover(D[0]); await settle([D[0], D[2]]); await D[1].net(true); }],
    ['Start over, and Undo on an iPad out of reach while the Mac begins the words again', 'was', async D => { await over(D[0]); await settle(D); await D[1].net(false); await D[1].pass(900000); await unover(D[1]); await D[0].pass(600000); await begin(D[0]); await settle([D[0], D[2]]); await D[1].net(true); }],
    ['Start over on two devices apart, and Undo of both', 'was', async D => { await D[1].net(false); await over(D[0]); await D[1].pass(600000); await over(D[1]); await D[1].net(true); await settle(D); await D[2].pass(1200000); await unover(D[2]); await settle(D); await D[0].pass(1800000); await unover(D[0]); }],
    ['Start over on two devices apart, and Undo of one: the other stands', 'over', async D => { await D[1].net(false); await over(D[0]); await D[1].pass(600000); await over(D[1]); await D[1].net(true); await settle(D); await D[2].pass(1200000); await unover(D[2]); }],
    ['two words written on a phone before a Start over it never saw, and then Undo', 'wrote', async D => { await D[2].net(false); await write(D[2]); await D[0].pass(1200000); await over(D[0]); await settle(D.slice(0, 2)); await D[2].net(true); await settle(D); await D[0].pass(1800000); await unover(D[0]); }],
    ['two words written on a phone after a Start over it never saw: the writes stand', 'later', async D => { await D[2].net(false); await over(D[0]); await settle(D.slice(0, 2)); await D[2].pass(1200000); await write(D[2]); await D[2].net(true); }],
  ]).map(([name, want, go]) => ({ name, noLine: true, async run(D) {
      await D[0].study(3); await settle(D);
      /* twelve words of one set with a history: every rung, right, shaky and missed, one of them written today */
      const [l, set] = await D[0].js(`(() => { const L = tmM().lessons[0], ids = L.sets[0].ids, T = tmToday(); ids.slice(0, 12).forEach((id, i) => { const r = 1 + i % 7, g = i % 5 === 3 ? 1 : i % 5 === 4 ? 2 : 3, ago = i === 11 ? 0 : TM_LADDER[r - 1], l = tmAdd(T, -ago), last = tmMs(l) + 3600000;
        S.cards[id + ':prod'] = { st: 'rev', S: TM_LADDER[r - 1], D: 5, due: tmMs(tmAdd(l, TM_LADDER[r - 1])), last, reps: r + 2, lapses: i % 4, days: r + 1, k: { p: i, b: i + 2, y: l, l }, t: { r, d: tmAdd(l, TM_LADDER[r - 1]), l, g, n: r + 1, f: tmAdd(l, -20) } }; }); QV++; tmDayRefresh(); save(); return [L.l, ids]; })()`); await settle(D);
      D.forEach(d => { d.l = l; d.set = set; }); D.extra = 0;
      [D.was, D.on, D.done] = await D[0].js(`[${JSON.stringify(set)}.map(id => txFlat(S.cards[id + ':prod'])), ${JSON.stringify(set)}.map(id => tmOf(S.cards, id) ? 1 : 0), tmNow().done]`);
      await go(D);
      if (/beg[iu]n/.test(name)) D.extra += 3;
      if (want === 'over' || want === 'later') D.forEach(d => { const k = d.ledger.filter(w => !set.includes(w.id.slice(0, -5)) || w.keep); D.extra += d.ledger.length - k.length; d.ledger = k; }); },
    after: async D => { const ids = JSON.stringify(D[0].set), n = D.on.filter(Boolean).length, sum = xs => xs.filter(Boolean).length, out = n > 5 ? [] : ['nothing to start over'];
      const S3 = await Promise.all(D.map(d => d.js(`[${ids}.map(id => txFlat(S.cards[id + ':prod'])), ${ids}.map(id => tmOf(S.cards, id) ? 1 : 0), (tmGet().days[tmToday()] || {}).done]`)));
      if (S3.some(s => JSON.stringify(s) !== JSON.stringify(S3[0]))) out.push('the three do not hold the same');
      S3.forEach(([flat, on, done], i) => { const who = D[i].name + ': ', x = sum(flat.map((c, j) => c !== D.was[j]));
        if (want === 'was' && x) out.push(who + x + ' cards are not what they were'); if (want === 'over' && sum(on)) out.push(who + sum(on) + ' words are not started over');
        if (want === 'wrote' && x !== 2) out.push(who + x + ' cards differ, two were written'); if (want === 'later' && sum(on) !== 2) out.push(who + sum(on) + ' words hold a write, two were written');
        if (!(done >= D.done)) out.push(who + 'the day has lost words: ' + done + ' of ' + D.done); }); return out; } })),
  { name: 'a sync undone after more words: the words stay', async run(D) {
    await D[0].study(2); await settle(D); await D[1].pass(60000); await D[1].study(3, { fresh: true, skip: 9 }); await settle(D); D[1].ledger.splice(-3);
    await D[0].pass(600000); await D[0].study(2, { fresh: true }); await D[0].js('fbRevert(); 1'); } },
  { name: 'the same with no connection, and closed before it is back', async run(D) {
    await D[0].study(2); await settle(D); await D[1].pass(60000); await D[1].study(3, { fresh: true, skip: 9 }); await settle(D); D[1].ledger.splice(-3);
    await D[0].net(false); await D[0].pass(600000); await D[0].study(2, { fresh: true }); await D[0].js('fbRevert(); 1'); D[0].online = true; await D[0].load(); } },
  /* v102: a card of the older books answered on two devices apart, the later answer taken back with ← : the other's answer stands */
  ...(old ? [] : [true, false]).map(met => ({ name: 'an older book’s card answered on two devices, the later taken back with ←, ' + (met ? 'after it was sent' : 'before they met'), async run(D) {
    D.id = await D[0].js(`buildQueue().rev.find(id => /^w\\d+:/.test(id) && !(S.cards[id] || {}).t)`); if (!D.id) throw new Error('no card of the older books is due'); await D[1].net(false); await D[2].net(false);
    const answer = (d, g) => d.js(`(() => { go('rev'); revOld(); cur = '${D.id}'; revealed = true; __wrote.length = 0; grade(${g}); __skew += 15000; return [__wrote.slice(), __skew, S.cards['${D.id}'].last]; })()`);
    const a = await answer(D[1], 3); D[1].skew = a[1]; D.at = a[2]; D[1].ledger.push({ id: D.id, at: a[2], dev: 'iPad' }); await D[2].pass(240000); const b = await answer(D[2], 3); D[2].skew = b[1]; if (!(b[2] > a[2])) throw new Error('the iPhone’s answer is not the later one');
    if (met) { await D[2].net(true); await settle([D[0], D[2]]); await D[2].net(false); } const both = async () => { await D[1].net(true); await settle(D.slice(0, 2)); }; if (met) await both(); await D[2].js('doUndo(); 1'); if (!met) await both(); await D[2].net(true); await settle(D); await D[0].study(3, { fresh: true }); },
    after: async D => (await Promise.all(D.map(d => d.js(`(S.cards['${D.id}'] || {}).last || 0`)))).map((v, i) => Math.abs(v - D.at) < 2000 ? '' : D[i].name + ' has not the iPad’s answer: ' + (v - D.at)).filter(Boolean) })),
  { name: 'a setting changed on the iPad, a date on the iPhone and a word of My words deleted on the Mac, all apart', async run(D) {
    D.id = await D[0].js("(() => { const r = myAdd('測試刪', 'cè shì shān', 'a test'); save(); return r.id; })()"); await settle(D); for (const d of D) await d.net(false);
    await D[0].js(`myDelete('${D.id}'); 1`); await D[1].js('S.settings.newPerDay = 23; save(); 1'); D.l = await D[2].js(`(() => { const L = tmGet().lessons, l = Object.keys(L).map(Number).sort((a, b) => a - b).pop(); L[l] = Object.assign({}, L[l], { d1: tmAdd(L[l].d1, 1) }); save(); return [l, L[l].d1]; })()`);
    for (let i = 0; i < 3; i++) await D[i].study(2, { fresh: true, skip: i * 6 }); for (const d of [D[1], D[0], D[2]]) { await d.net(true); await sleep(300); } },
    after: async D => (await Promise.all(D.map(d => d.js(`[S.settings.newPerDay, tmGet().lessons[${D.l[0]}].d1, !!myDeck().w['${D.id}']].join()`)))).map((v, i) => v === '23,' + D.l[1] + ',false' ? '' : D[i].name + ' lost one of the three changes: ' + v).filter(Boolean) },
  /* v102: a class word has the same id every time: taken out, then learned again, it stands */
  { name: 'a class word deleted, learned again and studied on the Mac, the iPad away meanwhile', async run(D) {
    const all = (js, on = D) => Promise.all(on.map(d => d.js(js))); D.id = await D[0].js('(async () => { await cwLoad(); const r = cwWaiting()[0]; cwLearn(r.id); return r.id; })()'); await settle(D); await D[1].net(false);
    await D[0].js(`myDelete('${D.id}'); myTopicDelete('tclass'); 1`); await settle([D[0], D[2]]); if ((await all(`!!myDeck().w['${D.id}']`, [D[0], D[2]])).some(Boolean)) throw new Error('not deleted'); await D[0].pass(600000);
    await D[0].js(`cwLearn('${D.id}'); 1`); await D[0].pass(60000); await D[0].js(`go('my'); myStart(null); MY.cur = '${D.id}:rec'; MY.shown = false; myReveal(); myGrade(3); 1`); await settle([D[0], D[2]]);
    await D[1].pass(1200000); await D[1].study(3, { fresh: true }); await D[0].study(2, { fresh: true, skip: 8 }); await D[1].net(true); },
    after: async D => (await Promise.all(D.map(d => d.js(`[!!myDeck().w['${D.id}'], !!(myDeck().c['${D.id}:rec'] || {}).last, !!myTopic('tclass')].join()`)))).map((v, i) => v === 'true,true,true' ? '' : D[i].name + ' has lost the word, its card or its topic: ' + v).filter(Boolean) },
  /* v102: the first answer of a day taken back on one device, a day's work on another, met the day after */
  { name: 'one answer taken back on the iPad, new words on the Mac, met the next day', noLine: 1, async run(D) {
    const day = await D[0].js('tmToday()'), line = d => d.js(`JSON.stringify((({ due, done, new: n, miss }) => [due, done, n, miss])(tmGet().days['${day}'] || {}))`); await settle(D); for (const d of D) await d.net(false); await D[1].pass(60000);
    await D[1].js(`(() => { go('home'); go('rev'); tmSitStart(); const un = tmM().lessons.flatMap(l => l.sets.flatMap(s => s.ids)).filter(id => !tmOf(S.cards, id)); TS.force = { id: un[20], kind: 'new' }; tmSitNext(); tmSitReveal(); tmSitKey(3); __skew += 3000; tmSitUndo(); return 1; })()`);
    if (!await D[1].js(`(tmGet().days['${day}'] || {}).un`)) throw new Error('nothing was taken back'); await D[0].study(4, { fresh: true }); await D[0].study(3, { fresh: true, skip: 10, g: 1 }); D.want = await line(D[0]); for (const d of D) await d.pass(72000000);
    await D[1].net(true); await settle([D[1]]); await D[0].net(true); await settle(D.slice(0, 2)); await D[2].net(true); await settle(D); D.got = await Promise.all(D.map(line)); },
    after: async D => D.got.map((v, i) => v === D.want ? '' : D[i].name + ' has another line for that day: ' + v + ', it was ' + D.want).filter(Boolean) },
  /* v102: the calendar moves the lesson on every device; the one he chooses after that stands */
  { name: 'a lesson chosen by hand after the calendar moved it, the devices apart', noLine: 1, async run(D) {
    await settle(D); const mv = await D[0].js('(() => { const T = tmGet(), t = tmToday(), a = tmLive(T, t); for (let i = 1; i < 20; i++) if (tmLive(T, tmAdd(t, i)) !== a) return [i, a]; return null; })()'); for (const d of D) await d.net(false);
    for (const d of D) { await d.pass(mv[0] * 864e5); d.online = false; await d.load(); } D.want = mv[1]; await D[0].js(`S.settings.curLesson = ${mv[1]}; save(); 1`); await D[0].study(2, { fresh: true }); await D[1].pass(3600000); await D[1].study(2, { fresh: true, skip: 8 });
    if (await D[1].js('S.settings.curLesson') === D.want) throw new Error('the calendar did not move the lesson'); await D[1].net(true); await settle([D[1]]); await D[0].net(true); await settle(D.slice(0, 2)); await D[2].net(true); },
    after: async D => (await Promise.all(D.map(d => d.js('S.settings.curLesson')))).map((v, i) => v === D.want ? '' : D[i].name + ' lost the lesson he chose: ' + v).filter(Boolean) },
  { name: 'the iPad’s clock is three minutes slow, and a deck is put back on the Mac', async run(D) {
    const snap = await D[0].js('JSON.stringify(S)'); await D[0].pass(180000); await D[0].study(1, { fresh: true }); await settle(D); D[0].ledger.pop(); await D[1].net(false); await D[1].study(3, { fresh: true, skip: 10 });
    await D[0].pass(600000); await putBack(D[0], snap); await settle([D[0], D[2]]); await D[1].net(true); } },
  { name: 'a word of My words answered in Listening, and a deck put back without it', async run(D) {
    const snap = await D[0].js('JSON.stringify(S)'); D.id = await D[1].js("(() => { const r = myAdd('測試聽', 'cè shì tīng', 'a test'); myDeck().w[r.id].core = 1; save(); return r.id; })()"); await settle(D);
    await D[1].net(false); await D[1].pass(300000); await D[1].js(`myRate('${D.id}:lis', 3); 1`); await D[1].study(3, { fresh: true }); await D[0].pass(600000); await putBack(D[0], snap); await settle([D[0], D[2]]); await D[1].net(true); },
    after: async D => (await Promise.all(D.map(d => d.js(`!!myDeck().w['${D.id}'] && !!myDeck().c['${D.id}:lis']`)))).map((v, i) => v ? '' : D[i].name + ' has lost the word or its card').filter(Boolean) },
  { name: 'a sync undone with no connection stays undone when the app is opened again', async run(D) {
    await D[2].study(3); await settle(D); await D[1].pass(60000); await D[1].study(3, { fresh: true, skip: 9 }); await settle(D); D.gone = D[1].ledger.splice(-3).map(x => x.id);
    await D[0].net(false); await D[0].pass(600000); await D[0].study(1, { fresh: true }); await sleep(500); await D[0].js('fbRevert(); 1'); await sleep(500); D[0].online = true; await D[0].load(); },
    after: async D => (await Promise.all(D.map(d => d.js(`${JSON.stringify(D.gone)}.filter(id => (S.cards[id] || {}).last).length`)))).map((n, i) => n ? D[i].name + ' has ' + n + ' of the 3 words back' : '').filter(Boolean) },
  /* more than ninety minutes between them, so that each is a session of its own; the iPad's first is taken back with the sync that brought it */
  { name: 'the sessions come through an undo of a sync and a deck put back', async run(D) {
    const end = d => d.js("go('home'); 1"); await D[0].study(3); await end(D[0]); await settle(D); const snap = await D[0].js('JSON.stringify(S)');
    await D[1].pass(60000); await D[1].study(3, { fresh: true, skip: 9 }); await end(D[1]); await settle(D); D[1].ledger.splice(-3); await D[0].pass(5700000); await D[0].study(3, { fresh: true }); await end(D[0]); await settle(D); await D[0].js('fbRevert(); 1'); await settle(D);
    await D[1].net(false); await D[1].pass(5700000); await D[1].study(4, { fresh: true, skip: 14 }); await end(D[1]); await D[0].pass(6000000); await D[0].js('fbReplaced(); save(); 1'); await settle([D[0], D[2]]); await D[1].net(true); },
    after: async D => (await Promise.all(D.slice(0, old ? 2 : 3).map(d => d.js("JSON.stringify(sdDay(tmToday()).s.map(x => x.dv + ' ' + x.a))")))).map((v, i) => v === '["deva 3","deva 3","devb 4"]' ? '' : D[i].name + ' holds these sessions: ' + v).filter(Boolean) },
  /* the iPad's clock is five minutes fast, and the Mac takes its words back within those minutes: on, and off, the net */
  ...[true, false].map(on => ({ name: 'a sync from a fast clock undone at once' + (on ? '' : ', with no connection, and the app opened again'), async run(D) {
    await D[2].study(3); await settle(D); await D[1].pass(300000); await D[1].study(2, { fresh: true, skip: 9 }); await settle(D); D.gone = D[1].ledger.splice(-2).map(x => x.id); await D[0].pass(30000);
    if (!on) { await D[0].net(false); await D[0].study(1, { fresh: true }); await sleep(500); } await D[0].js('fbRevert(); 1'); if (!on) { await sleep(500); D[0].online = true; await D[0].load(); } },
    after: async D => (await Promise.all(D.map(d => d.js(`${JSON.stringify(D.gone)}.filter(id => (S.cards[id] || {}).last).length`)))).map((n, i) => n ? D[i].name + ' has ' + n + ' of the 2 words back' : '').filter(Boolean) })),
  { name: 'Undo after a send that was refused takes the whole merge back', async run(D) {
    await D[0].net(false); await D[0].study(3, { fresh: true }); await D[1].pass(600000); await D[1].study(2, { fresh: true, skip: 9 }); await settle(D.slice(1)); D.gone = D[1].ledger.splice(-2).map(x => x.id); await D[0].net(true); await settle(D); await D[0].js('fbRevert(); 1'); },
    after: async D => (await Promise.all(D.map(d => d.js(`${JSON.stringify(D.gone)}.filter(id => (S.cards[id] || {}).last).length`)))).map((n, i) => n ? D[i].name + ' has ' + n + ' of the 2 words back' : '').filter(Boolean) },
  /* the iPad's clock is ahead; the Mac writes, is closed before that word is sent, and is opened at once */
  ...[8000, 180000].map(ms => ({ name: 'closed before a word is sent, with another clock ' + ms / 1000 + ' s ahead', async run(D) {
    await D[1].pass(ms); await D[1].study(1, { fresh: true }); await settle(D); await D[0].study(1, { fresh: true, skip: 4 }); await settle(D);
    await D[0].js('fbPush = async () => {}; 1'); await D[0].study(1, { fresh: true, skip: 8 }); await D[0].load(); await settle(D); await D[1].study(1, { fresh: true, skip: 12 }); } })),
  /* a deck that has met none of the others (v101: one that has, joins without a question, js/sync.js fbKin) */
  ...[0, 300000].map(fast => ({ name: 'a device with a deck of its own joins and keeps it' + (fast ? ', the others’ clock five minutes fast' : ''), async run(D) { if (fast) await D[0].pass(fast);
    await D[1].js("localStorage.setItem('zika_sync_meta', '{}'); DECK_READY = false; 1"); await D[1].net(false); await D[0].study(3, { fresh: true }); await settle([D[0], D[2]]); D.gone = D[0].ledger.splice(0).map(x => x.id);
    await D[1].js("const q = JSON.parse(localStorage.getItem('shida_b1_fsrs_v2')); delete q.seen; delete q.devs; localStorage.setItem('shida_b1_fsrs_v2', JSON.stringify(q)); localStorage.setItem('zika_device_id', 'devnew'); 1"); D[1].online = true; await D[1].pass(fast ? 30000 : 600000); await D[1].load(); await sleep(400);
    if (!await D[1].js("document.getElementById('syncModal').style.display === 'flex' && !!document.getElementById('cfKeep')")) throw new Error('the iPad was not asked'); await D[1].js("document.getElementById('cfKeep').click(); 1"); await settle(D); await D[1].study(3, { fresh: true, skip: 12 }); },
    after: async D => (await Promise.all(D.map(d => d.js(`${JSON.stringify(D.gone)}.filter(id => (S.cards[id] || {}).last).length`)))).map((n, i) => n ? D[i].name + ' has ' + n + ' words of the deck that was not chosen' : '').filter(Boolean) })),
  /* no copy of the day yet, and all three opened at once, on connections of every speed: one is made (v105) */
  ...(old ? [] : [0, 60]).map(late => ({ name: 'all three opened at once in the morning' + (late ? ', on slow connections' : ''), async run(D) {
    const R = D[0].room; for (let i = 0; i < 3; i++) await D[i].study(1, { fresh: true, skip: i * 4 }); await settle(D); await sleep(600); R.copies = {}; R.list = {}; R.made = []; for (const d of D) d.late = late; await Promise.all(D.map(d => d.load())); await settle(D); await sleep(1200); },
    after: async D => { const n = D[0].room.made.length; return n === 1 || !await D[0].js('typeof cpCloudWrite === "function"') ? [] : [n + ' copies of the day']; } })),
  /* the first of the day is a phone that was out of reach while the Mac studied, and the room's deck takes longer to reach it than small answers do: the copy is the room's deck, not the phone's old one (what parked v100) */
  ...(old ? [] : [{ name: 'back in the morning on a slow line, with an old deck: the day’s copy is the room’s', async run(D) {
    const R = D[0].room; await settle(D); await D[2].net(false); await D[0].study(4, { fresh: true }); await settle(D.slice(0, 2)); await sleep(2600); D.want = D[0].ledger.map(w => [w.id, w.at]); await D[0].net(false); await D[1].net(false); R.copies = {}; R.list = {}; R.made = [];
    D[2].deckLate = 2500; await D[2].net(true); for (let i = 0; i < 300 && !R.made.length; i++) await sleep(100); D.kept = Object.values(R.copies)[0]; D[2].deckLate = 0; await sleep(2600); await D[0].net(true); await D[1].net(true); await settle(D); },
    after: async D => { if (!await D[0].js('typeof cpCloudWrite === "function"')) return []; if (!D.kept) return ['no copy was made']; const c = JSON.parse(D.kept.json).cards, n = D.want.filter(([id]) => !(c[id] || c[id + ':prod'] || {}).last).length; return !D.want.length ? ['nothing to tell the decks apart'] : D.kept.device !== D[2].name ? ['the copy is not the phone’s'] : n ? [`the day’s copy lacks ${n} of the Mac’s ${D.want.length} answers`] : []; } }]),
  /* slow connections, all three back at once: copies cross, and no device may answer a copy that brings it nothing */
  /* (not with --old: v84 itself loses words that way, 8 of 9 such days with v84 on all three) */
  ...(old ? [] : [40, 80, 120]).map(late => ({ name: 'all three back at once on slow connections, ' + late * 8 + ' ms each way', async run(D) {
    for (const d of D) { d.late = late; await d.net(false); } for (let i = 0; i < 3; i++) await D[i].study(2, { fresh: true, skip: i * 4 }); D.n0 = D[0].room.log.length; await Promise.all(D.map(d => d.net(true))); await sleep(1500); },
    after: async D => { const n = D[0].room.log.length - D.n0; return n > 9 && !old ? [n + ' copies were sent to settle six words'] : []; } })),
  /* the iPad's settings and term dates changed while the phone was away; the phone then opens with the older books still to be spread (v88),
     or anything else start-up does for it, and nothing of its own to send: it must take the iPad's copy, not put its old settings over it */
  { name: 'a phone that was away opens, and the iPad’s settings stand', async run(D) {
    await D[0].study(3); await settle(D); await D[2].js('delete S.settings._oldSpread; deckStore(); SYNC.dirty'); D[2].online = false; await sleep(100);
    await D[1].pass(7200000); await D[1].js("delete S.settings._oldSpread; S.settings.oldCap = 10; tmGet().final = '2027-03-05'; save(); 1"); await settle(D.slice(0, 2)); D[2].skew = D[1].skew; D[2].online = true; await D[2].load(); },
    after: async D => (await Promise.all(D.map(d => d.js('S.settings.oldCap+" "+tmGet().final')))).map((v, i) => v === '10 2027-03-05' ? '' : D[i].name + ' went back to the older settings: ' + v).filter(Boolean) },
];

/* a word of the term: its write is an answer in the record (the older books' cards are rated straight, by the test itself) */
const tmDone = (k, s) => !!(s.cards[k] || {}).t;

async function day(srv, { name, run, after, noLine }) {
  const B = await chrome(), room = new Room(), D = [0, 1, 2].map(i => new Device(B, room, i)), bad = [];
  try {
    for (const d of D) await d.open(`http://127.0.0.1:${(oldSrv && d.name === 'iPhone' ? oldSrv : srv).port}/index.html`);
    await settle(D); const k0 = await D[0].js('dkey(new Date())'), since = log => Object.keys(log).filter(k => k >= k0).reduce((a, k) => a + log[k].rev + log[k].new, 0), had = since(JSON.parse(deck).log || {}), d0 = await D[0].js('tmToday()');   /* the writes of this day, and of those after it where a test goes on */
    await run(D); await settle(D);
    const all = D.flatMap(d => d.ledger), S = await Promise.all(D.map(d => d.state(d0))), rm = JSON.parse(room.v.json), last = {};
    for (const w of all) last[w.id] = Math.max(last[w.id] || 0, w.at);
    for (const [who, s] of [...D.map((d, i) => [d.name, S[i]]), ['the room', rm]]) {
      const lost = Object.keys(last).filter(id => !s.cards[id] || Math.abs((s.cards[id].last || 0) - last[id]) > 2000); if (lost.length) bad.push(`${who} lost ${lost.length} of ${Object.keys(last).length} words written (${lost.slice(0, 4).join(', ')})`);
      const n = since(s.log || {}) - had; if (!old && n !== all.length + (D.extra || 0)) bad.push(`${who} counts ${n} writes, ${all.length + (D.extra || 0)} were made`);
      if (!old && !noLine && s.line !== undefined && s.line !== s.done) bad.push(`${who}: the day's line says ${s.line} words done, the cards ${s.done}`);
    }
    /* the record of his study (v92): the same everywhere, and every word written has its answer in it */
    /* a phone still on the release before drops the record from the copies it sends: the other two must have put theirs back */
    S.forEach((s, i) => { if (!s.read) return; if (!old && JSON.stringify(s.study) !== JSON.stringify(rm.study)) bad.push(D[i].name + ' holds another study record than the room');
      const n = {}; s.read.forEach(id => { n[id] = 1; }); const by = {}; all.forEach(w => { by[w.id] = by[w.id] || w.dev !== 'iPhone' || !old; }); const miss = Object.keys(last).filter(k => by[k] && /^w\d+:prod$/.test(k) && !n[k.slice(0, -5)] && tmDone(k, s)); if (miss.length) bad.push(`${D[i].name}: ${miss.length} written words have no answer in the record`); });
    if (after) bad.push(...await after(D));
    /* the copy a day in the room (v105): one for each day something was sent, made once, whole, and never said to be a fault */
    if (await D[0].js('typeof cpCloudWrite === "function"')) { for (let k = 0; k < 40 && !room.made.length; k++) await sleep(50);
      const twice = room.made.filter((x, i) => room.made.indexOf(x) !== i); if (!room.made.length) bad.push('the room has no copy of the day'); if (twice.length) bad.push('a copy was made twice: ' + twice.join(' '));
      for (const x in room.copies) { let n = 0; try { n = Object.keys(JSON.parse(room.copies[x].json).cards).length; } catch (e) {} if (n < 1000) bad.push(`the copy of ${x} holds ${n} cards`); }
      for (const d of D) { const e = await d.js('dvErrs().filter(x => /copy/.test(x.area)).map(x => x.msg || x.text || JSON.stringify(x))'); if (e.length) bad.push(d.name + ' says a copy failed: ' + e[0]); } }
    if (D.some(d => d.errors.length)) bad.push('page errors: ' + D.flatMap(d => d.errors).slice(0, 2).join(' / ').slice(0, 300));
    if (all.length + (D.extra || 0) < 3) bad.push('nothing was studied');
    return { name, bad, n: all.length, pushes: room.log.length };
  } catch (e) { return { name, bad: ['threw: ' + e.message.slice(0, 300)], n: 0, pushes: 0 }; }
  finally { await B.close(); }
}

const srv = await serve(dir), oldSrv = old ? await serve(old) : null, list = DAYS.filter(d => !only || d.name.includes(only)), out = []; let i = 0;
await Promise.all(Array.from({ length: +opt('jobs', 4) }, async () => { while (i < list.length) { const d = list[i++], r = await day(srv, d); out.push(r); console.log((r.bad.length ? '✗ ' : '✓ ') + r.name + ` · ${r.n} writes, ${r.pushes} pushes` + r.bad.map(b => '\n    ' + b).join('')); } }));
await srv.close(); if (oldSrv) await oldSrv.close();
console.log(out.some(r => r.bad.length) ? `\n${out.filter(r => r.bad.length).length} of ${out.length} days lost or double-counted something` : `\nOK — ${out.length} days, no write lost, none counted twice`);
process.exit(out.some(r => r.bad.length) ? 1 : 0);
