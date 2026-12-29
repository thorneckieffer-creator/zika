#!/usr/bin/env node
/* The database rules (firebase/database.rules.json), tried on Firebase's own emulator on this machine. Never on the real
   project: the emulator runs under a made-up project id (demo-zika), and the browsers of part 2 reach nothing but this machine.

     node tools/rules_test.mjs --firebase <folder> --java <folder>              part 1: every rule, case by case
        --playwright <folder> --app <a copy of the app> [--app <another>]       part 2: each copy of the app syncing under the rules, in WebKit

   <folder> for --firebase: a scratch folder where `npm i firebase@10.12.0 firebase-tools` was run; for --java, a Java home
   (21 or later). Neither belongs to this repository. */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), argv = process.argv.slice(2);
const opts = n => argv.flatMap((a, i) => a === '--' + n ? [resolve(argv[i + 1])] : []), fb = opts('firebase')[0], java = opts('java')[0], pw = opts('playwright')[0], apps = opts('app');
if (!fb) { console.error('usage: node tools/rules_test.mjs --firebase <folder> [--java <java home>] [--playwright <folder> --app <folder>]'); process.exit(2); }
const need = createRequire(join(fb, 'package.json')), sleep = ms => new Promise(r => setTimeout(r, ms));
const DB = 'http://127.0.0.1:9000', NS = 'demo-zika-default-rtdb', DAY = 864e5;

let out = ''; const emu = spawn(process.execPath, [need.resolve('firebase-tools/lib/bin/firebase.js'), 'emulators:start', '--only', 'database,auth', '--project', 'demo-zika'], { cwd: join(root, 'firebase'), detached: true, env: { ...process.env, ...(java ? { JAVA_HOME: java, PATH: join(java, 'bin') + ':' + process.env.PATH } : {}), FIREBASE_CLI_DISABLE_UPDATE_CHECK: '1' } });
emu.stdout.on('data', d => { out += d; }); emu.stderr.on('data', d => { out += d; });
const stop = () => { try { process.kill(-emu.pid, 'SIGINT'); } catch (e) {} };
process.on('exit', stop); process.on('SIGINT', () => process.exit(1));
for (let i = 0; !/All emulators ready/.test(out); i++) { if (i > 600 || emu.exitCode !== null) { console.error('the emulator did not start:\n' + out.slice(-1500)); process.exit(2); } await sleep(200); }

/* as the owner: past every rule */
const own = async (method, path, body) => { const r = await fetch(`${DB}/${path}.json?ns=${NS}`, { method, headers: { Authorization: 'Bearer owner' }, body: body === undefined ? undefined : JSON.stringify(body) }); if (!r.ok) throw new Error(method + ' ' + path + ': ' + await r.text()); return r.json(); };
let bad = 0; const say = (ok, name, more = '') => { if (!ok) bad++; console.log(`  ${ok ? '✓' : '✗'} ${name}${ok || !more ? '' : ' — ' + more}`); };

/* ---------- 1. every rule ---------- */
const { initializeApp } = need('firebase/app'), { getDatabase, ref, set, get, update, push, remove, serverTimestamp, connectDatabaseEmulator } = need('firebase/database'), { getAuth, signInAnonymously, connectAuthEmulator } = need('firebase/auth');
const mk = name => { const app = initializeApp({ apiKey: 'none', projectId: 'demo-zika', databaseURL: `${DB}?ns=${NS}` }, name); const db = getDatabase(app); return { app, db }; };
const anon = mk('signed-in'), nobody = mk('nobody'); const auth = getAuth(anon.app); connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); await signInAnonymously(auth);
console.error = console.warn = () => {};   /* the SDK prints a line for every refusal */
const R = 'rooms/a-room', deck = (at, n = 500) => ({ v: 18, json: '{"cards":{' + ' '.repeat(n) + '}}', device: 'Mac', device_id: 'd1', synced_at: at, bytes: n, replace: 0, conf: { w1: 3 }, hard_list: ['w1'], summary: { cards: 1, started: 1, due: 0, streak: 1 } });
const T = serverTimestamp(), line = { at: T, device: 'Mac', v: 100, bytes: 500 }, copy = (n = 500) => ({ json: 'x'.repeat(n), device_id: 'd1', ...line });
const both = (day, a = copy(), b = line) => ({ [`copies/${day}`]: a, [`copies_list/${day}`]: b });
const aged = days => { const at = Date.now() - days * DAY; return { copies: { '2026-12-01': { json: 'x'.repeat(300), at, device: 'Mac', v: 100, bytes: 300 } }, copies_list: { '2026-12-01': { at, device: 'Mac', v: 100, bytes: 300 } } }; };
const now = Date.now(), gone = { 'copies/2026-12-01': null, 'copies_list/2026-12-01': null };
/* [what, is it allowed, what the room holds before, what is done] */
const CASES = [
  ['a first deck in a new room', 1, null, d => set(ref(d, R + '/study_state'), deck(now))],
  ['a newer deck', 1, { study_state: deck(now) }, d => set(ref(d, R + '/study_state'), deck(now + 1))],
  ['a deck of the same moment', 0, { study_state: deck(now) }, d => set(ref(d, R + '/study_state'), deck(now))],
  ['an older deck', 0, { study_state: deck(now) }, d => set(ref(d, R + '/study_state'), deck(now - 1))],
  ['the deck deleted', 0, { study_state: deck(now) }, d => remove(ref(d, R + '/study_state'))],
  ['the deck’s text deleted', 0, { study_state: deck(now) }, d => remove(ref(d, R + '/study_state/json'))],
  ['the deck’s text changed under its old date', 0, { study_state: deck(now) }, d => set(ref(d, R + '/study_state/json'), '{}')],
  ['a deck with no text', 0, null, d => set(ref(d, R + '/study_state'), { synced_at: now })],
  ['a deck with no date', 0, null, d => set(ref(d, R + '/study_state'), { json: '{}' })],
  ['a deck of 2.9 million characters', 1, null, d => set(ref(d, R + '/study_state'), deck(now, 2900000))],
  ['a deck of 3.1 million characters', 0, null, d => set(ref(d, R + '/study_state'), deck(now, 3100000))],
  ['the whole room written', 0, null, d => set(ref(d, R), { study_state: deck(now) })],
  ['the whole room deleted', 0, { study_state: deck(now) }, d => remove(ref(d, R))],
  ['the list of rooms read', 0, { study_state: deck(now) }, d => get(ref(d, 'rooms'))],
  ['every room deleted', 0, { study_state: deck(now) }, d => remove(ref(d, 'rooms'))],
  ['something else put into the room', 0, null, d => set(ref(d, R + '/anything'), 1)],
  ['something put beside the rooms', 0, null, d => set(ref(d, 'anything'), 1)],
  ['a room read with its code', 1, { study_state: deck(now) }, d => get(ref(d, R + '/study_state'))],
  ['a line in the sync log', 1, null, d => push(ref(d, R + '/sync_log'), { device: 'Mac', device_id: 'd1', at: now, bytes: 5, due: 3 })],
  ['the sync log cut to its last lines', 1, { sync_log: { a: { at: 1 }, b: { at: 2 } } }, d => set(ref(d, R + '/sync_log'), { b: { at: 2, device: 'Mac', device_id: 'd1', bytes: 5, due: 3 } })],
  ['a long text in the sync log', 0, null, d => push(ref(d, R + '/sync_log'), { device: 'x'.repeat(5000), at: now })],
  ['a day’s copy with its line', 1, null, d => update(ref(d, R), both('2026-12-28'))],
  ['a day’s copy a second time', 0, aged(3), d => update(ref(d, R), both('2026-12-01'))],
  ['a day’s copy a second time, twenty days on', 0, aged(20), d => update(ref(d, R), both('2026-12-01'))],
  ['a day’s copy, its line to follow', 1, null, d => set(ref(d, R + '/copies/2026-12-28'), copy())],
  ['its line, with the copy’s time', 1, { copies: { '2026-12-28': { ...copy(), at: now - 5000 } } }, d => set(ref(d, R + '/copies_list/2026-12-28'), { ...line, at: now - 5000 })],
  ['its line, with another time', 0, { copies: { '2026-12-28': { ...copy(), at: now - 5000 } } }, d => set(ref(d, R + '/copies_list/2026-12-28'), line)],
  ['a line changed', 0, aged(3), d => set(ref(d, R + '/copies_list/2026-12-01'), { ...line, at: now })],
  ['a line without its copy', 0, null, d => set(ref(d, R + '/copies_list/2026-12-28'), line)],
  ['a copy dated by the device', 0, null, d => update(ref(d, R), both('2026-12-28', { ...copy(), at: now }, { ...line, at: now }))],
  ['a copy under no day', 0, null, d => update(ref(d, R), both('today'))],
  ['a copy of next to nothing', 0, null, d => update(ref(d, R), both('2026-12-28', copy(50)))],
  ['a copy of 3.1 million characters', 0, null, d => update(ref(d, R), both('2026-12-28', copy(3100000)))],
  ['a copy deleted after 3 days', 0, aged(3), d => update(ref(d, R), gone)],
  ['a copy deleted after 12.9 days', 0, aged(12.9), d => update(ref(d, R), gone)],
  ['a copy deleted after 13.1 days', 1, aged(13.1), d => update(ref(d, R), gone)],
  ['a copy deleted without its line, after 20 days', 0, aged(20), d => remove(ref(d, R + '/copies/2026-12-01'))],
  ['a line deleted without its copy, after 20 days', 0, aged(20), d => remove(ref(d, R + '/copies_list/2026-12-01'))],
  ['a copy’s text changed after 20 days', 0, aged(20), d => set(ref(d, R + '/copies/2026-12-01/json'), 'y'.repeat(300))],
  ['all copies deleted at once', 0, aged(20), d => remove(ref(d, R + '/copies'))],
  ['the deck deleted along with an old copy', 0, { ...aged(20), study_state: deck(now) }, d => update(ref(d, R), { ...gone, study_state: null })],
];
console.log('1. the rules, case by case');
for (const [name, yes, before, act] of CASES) {
  await own('PUT', 'rooms', null); if (before) await own('PUT', R, before);
  let got = 1, why = ''; try { await act(anon.db); } catch (e) { why = String(e && e.message || e); if (!/permission.denied/i.test(why)) { say(false, name, why); continue; } got = 0; }
  say(got === yes, `${name}: ${yes ? 'allowed' : 'refused'}`, got ? 'it was allowed' : 'it was refused');
}
await own('PUT', R, { study_state: deck(now) }); let read = 'read'; try { await get(ref(nobody.db, R + '/study_state')); } catch (e) { read = 'refused'; } say(read === 'refused', 'a room read by nobody signed in: refused', read);
let wrote = 'written'; try { await set(ref(nobody.db, R + '/study_state'), deck(now + 5)); } catch (e) { wrote = 'refused'; } say(wrote === 'refused', 'a deck from nobody signed in: refused', wrote);

/* ---------- 2. the app itself under the rules ---------- */
/* Two devices of one learner in Safari's engine: the first sends its deck, the second takes it, each answers a card and gets
   the other's, and one is closed and opened again. With two --app folders the two devices run one each, both ways round: how
   it is on the day a release arrives. The SDK is the copy in --firebase, handed out at Google's address and pointed at the
   emulator; every other address is closed. */
if (pw && apps.length) {
  const { serve } = await import('./lib/browser.mjs'), { webkit } = createRequire(join(pw, 'package.json'))('playwright'), B = await webkit.launch();
  const fx = JSON.parse(readFileSync(join(root, 'tools/snap/fixtures/deck.json'), 'utf8')), held = fx.localStorage || fx, sdk = f => join(fb, 'node_modules/firebase', f), BASE = 'https://www.gstatic.com/firebasejs/10.12.0/';
  const shim = { 'firebase-database.js': `export * from '${BASE}real-database.js'; import { getDatabase as g } from '${BASE}real-database.js'; export const getDatabase = app => g(app, '${DB}?ns=${NS}');`,
    'firebase-auth.js': `export * from '${BASE}real-auth.js'; import { getAuth as g, connectAuthEmulator as c } from '${BASE}real-auth.js'; export const getAuth = app => { const a = g(app); c(a, 'http://127.0.0.1:9099', { disableWarnings: true }); return a; };` };
  const srvs = await Promise.all(apps.map(a => serve(a))), ver = apps.map(a => +/APP_VERSION\s*=\s*'?(\d+)/.exec(readFileSync(join(a, 'js/core.js'), 'utf8'))[1]), keeps = apps.map(a => /function cpCloudWrite/.test(existsSync(join(a, 'js/copies.js')) ? readFileSync(join(a, 'js/copies.js'), 'utf8') : ''));   /* which of them keep a copy a day in the room */
  const device = async (i, name, room, own_) => {
    const C = await B.newContext({ viewport: { width: 1180, height: 820 }, serviceWorkers: 'block' }), D = { name: `${name} (v${ver[i]})`, asked: [], errors: [], rest: [] };
    await C.route(/./, r => /^http:\/\/127\.0\.0\.1:/.test(r.request().url()) ? r.continue() : r.abort());
    /* the room by plain requests (cpHttp, js/copies.js): the same, at the emulator */
    await C.route(/^https:\/\/zika-sync-default-rtdb/, async r => { const q = r.request(), x = await fetch(q.url().replace(/^https:\/\/[^/]+/, DB) + '&ns=' + NS, { method: q.method(), headers: q.headers()['if-match'] ? { 'if-match': 'null_etag' } : {}, body: q.postData() || undefined }); D.rest.push(q.method() + ' ' + x.status); await r.fulfill({ status: x.status, headers: { 'Access-Control-Allow-Origin': '*', 'content-type': 'application/json' }, body: x.status === 204 ? '' : await x.text() }); });
    await C.route(BASE + '**', r => { const f = r.request().url().slice(BASE.length); D.asked.push(f); r.fulfill({ contentType: 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: shim[f] || readFileSync(sdk(f.replace('real-', 'firebase-')), 'utf8') }); });
    await C.addInitScript(([s, room, name]) => { if (localStorage.getItem('t_set')) return; for (const k in s) localStorage.setItem(k, typeof s[k] === 'string' ? s[k] : JSON.stringify(s[k])); localStorage.removeItem('zika_sync_code'); if (room) localStorage.setItem('zika_sync_code', room); localStorage.setItem('zika_device_id', 'test' + name); localStorage.setItem('zika_device', name); localStorage.setItem('t_set', '1'); }, [own_ ? held : {}, room, name]);
    D.page = await C.newPage(); D.page.on('pageerror', e => { if (!/insecure/.test(e.message)) D.errors.push(e.message); }); D.js = c => D.page.evaluate(c); D.open = () => D.page.goto(`http://127.0.0.1:${srvs[i].port}/index.html`, { waitUntil: 'load' }); await D.open(); D.close = () => C.close(); return D;
  };
  const until = async (f, ms = 15000) => { for (const t = Date.now(); Date.now() - t < ms; await sleep(150)) if (await f().catch(() => false)) return true; return false; };
  const settled = (D, ms) => until(() => D.js('SYNC.status==="ok"&&!SYNC.dirty&&!SYNC.pushing'), ms), idle = async D => { const ok = await settled(D); say(ok, D.name + ': in step with the room', ok ? '' : await D.js('[SYNC.status,SYNC.lastErr].join(" ")')); };
  const n = D => D.js('Object.keys(S.cards).length'), has = (D, [c, at]) => until(() => D.js(`(S.cards[${JSON.stringify(c)}]||{}).last===${at}`));
  const answer = D => D.js('(()=>{const c=Object.keys(S.cards).find(k=>/^w\\d+:rec$/.test(k)&&S.cards[k].reps&&!S.cards[k].t&&Date.now()-S.cards[k].last>36e5);rate(c,3);return [c,S.cards[c].last]})()');
  const one = async (a, b) => {
    const room = 'test-room-' + a + b; await own('PUT', 'rooms', null); console.log(`\n2. v${ver[a]} and v${ver[b]} under the rules`);
    const A = await device(a, 'Mac', room, true); await until(() => A.js('!!SYNC.uid')); await idle(A);
    const st = await own('GET', `rooms/${room}/study_state`); say(!!(st && st.json && st.json.length > 1000), A.name + ': its deck is in the room');
    const Z = await device(b, 'iPad', room, false); await idle(Z); say(await until(async () => await n(A) === await n(Z)), Z.name + ': has taken the deck', [await n(A), await n(Z)].join(' and '));
    for (const [x, y] of [[A, Z], [Z, A]]) say(await has(y, await answer(x)), `${x.name} answers a card, ${y.name} has it`);
    await A.open(); await idle(A); say(await has(Z, await answer(A)), A.name + ': closed and opened again, it goes on'); await idle(A);
    if (keeps[a] || keeps[b]) await until(async () => { await A.js('1'); await Z.js('1'); return await own('GET', `rooms/${room}/copies_list`); }, 8000);   /* it is made two seconds after a sync; a page of this engine that nobody speaks to can freeze */
    const all = await own('GET', `rooms/${room}`), days = Object.keys(all.copies || {}); if (keeps[a] || keeps[b]) say(days.length === 1 && Object.keys(all.copies_list || {}).join() === days.join(), 'the room holds one copy of the day, with its line', days.join());
    /* both opened at the same moment, on a day with no copy: one makes it */
    if (keeps[a] && keeps[b]) { let twice = 0, none = 0; for (let k = 0; k < 4; k++) { for (const D of [A, Z]) { await D.page.goto(D.page.url().replace(/index\.html.*/, 'manifest.webmanifest')); D.rest = []; } for (const p of ['copies', 'copies_list']) await own('PUT', `rooms/${room}/${p}`, null);
      await Promise.all([A.open(), Z.open()]); if (!await until(async () => await own('GET', `rooms/${room}/copies_list`))) none++; await sleep(2500); const x = Object.values(await own('GET', `rooms/${room}/copies`) || {})[0], l = Object.values(await own('GET', `rooms/${room}/copies_list`) || {})[0]; if (!x || !l || x.at !== l.at || x.device !== l.device) twice++; } say(!twice && !none, 'opened together four times: one copy each time, with its own line', `${twice} times not, ${none} times none`); await idle(A); await idle(Z); }
    for (const D of [A, Z]) { const e = await D.js('typeof dvErrs==="function"?dvErrs().filter(x=>/sync|cop/.test(x.area)).map(x=>JSON.stringify(x)):[]'); say(!e.length && !D.errors.length, D.name + ': nothing went wrong', e.concat(D.errors).slice(0, 2).join(' / ')); await D.close(); }
  };
  for (let a = 0; a < apps.length; a++) for (let b = 0; b < apps.length; b++) await one(a, b);
  for (let i = 0; i < apps.length; i++) if (ver[i] >= 101) { console.log(''); const D = await device(i, 'iPhone', '', true); await sleep(2500); say(!D.asked.length, D.name + ' without a code: nothing asked of Firebase', D.asked.join()); await D.close(); }
  await B.close(); for (const s of srvs) await s.close();
}
console.log(bad ? `\nFAILED — ${bad}` : '\nOK'); process.exit(bad ? 1 : 0);
