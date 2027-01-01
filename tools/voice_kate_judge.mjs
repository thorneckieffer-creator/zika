#!/usr/bin/env node
/* Kate's voice pack, step 3: every take measured with the app's own tone analysis, and the best one of each clip chosen
   (docs/voice.md, "Kate"). Reads items.json and state.json under ~/.cache/zika-voice/kate/, writes chosen.json there.

     node tools/voice_kate_judge.mjs [-v]      -v lists every clip that is not good
     node tools/voice_kate_judge.mjs --clean   the chosen clips after the cleaning (clean/) instead: a clip that was good
                                               and is now flagged goes in kept.json, and keeps its old sound; so does one
                                               that now measures the mainland way. chosen.json is not touched.

   A syllable passes when its tone is the likeliest or has a third of the likelihood (the coach's own line until v125), or when it is a third tone that is measured as another
   low or falling one: a third tone that only falls low is normal Taiwan speech. Neutral tones are not graded.
   A clip is `out` when the course's reading is the Taiwan one and the syllable that makes it so measures as the mainland
   tone: that is the rule that does not bend. The measurement hears tones only: it cannot tell hàn from kàn. */
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { app, readWav } from './tone_lab.mjs';
import { statsOf } from './voice_audit.mjs';

const HOME = join(homedir(), '.cache/zika-voice/kate'), json = f => JSON.parse(readFileSync(join(HOME, f), 'utf8'));
const items = Object.fromEntries(json('items.json').map(i => [i.key, i])), { takes } = json('state.json');
const CLEAN = process.argv.includes('--clean'), before = CLEAN ? json('chosen.json') : {};
if (CLEAN) { const use = new Set(Object.values(before).map(c => c.file)); takes.splice(0, takes.length, ...takes.filter(t => use.has(t.file))); }
const cacheFile = join(HOME, 'tracks.json'), cache = !CLEAN && existsSync(cacheFile) ? json('tracks.json') : {}, tracks = new Map();
for (const t of takes) {
  if (!cache[t.file]) { const w = readWav(join(HOME, CLEAN ? 'clean' : 'take', t.file)), q = app.tcTrack(w.x, w.sr); cache[t.file] = { st: Array.from(q.st, v => isNaN(v) ? null : +v.toFixed(2)), rms: Array.from(q.rms, v => +v.toFixed(4)) }; }
  const q = cache[t.file], st = Float32Array.from(q.st, v => v === null ? NaN : v), voiced = Array.from(st).filter(v => !isNaN(v));
  tracks.set(t.file, { st, rms: q.rms, voiced, med: voiced.length ? voiced.slice().sort((a, b) => a - b)[voiced.length >> 1] : NaN });
}
if (!CLEAN) writeFileSync(cacheFile, JSON.stringify(cache));
const sp = statsOf(tracks, [...tracks.keys()]);
/* a Taiwan reading whose tone differs from the mainland one: unmeasured, it cannot be kept */
const tonal = it => it.tw.some(i => it.ml && it.want[i] !== 5 && it.ml[i] !== 5 && it.ml[i] !== it.want[i]);
const passes = (s, e) => s.tone === e || s.p[e - 1] >= 0.34;   /* kept as it was: takes judged on different days must be comparable */
function judge(t) {
  const it = items[t.key], n = it.syl.length, tr = tracks.get(t.file);
  if (!n) return { status: 'latin', bad: 0, score: 1, heard: [], tw: false };
  if (tr.voiced.length < 6) return { status: 'no pitch', bad: n, score: 0, heard: [], tw: tonal(it) };
  const a = app.tcAnalyse(null, 0, n, sp, tr);
  if (!a || a.syl.length !== n || a.syl.some(s => !s)) return { status: 'not cut', bad: n, score: 0, heard: [], tw: tonal(it) };
  const heard = a.syl.map(s => s.tone); let bad = 0, score = 0, graded = 0;
  a.syl.forEach((s, i) => { const want = it.want[i]; if (want === 5) return; graded++;
    const low = want === 3 && s.tone === 4 && s.p[3] < 0.85;
    if (!passes(s, want) && !low) bad++; score += s.p[want - 1]; });
  /* the mainland way: at a syllable whose tone sets the two readings apart, the mainland tone is what is measured */
  const tw = it.tw.some(i => it.ml && it.want[i] !== 5 && it.ml[i] !== it.want[i] && it.ml[i] !== 5 && heard[i] === it.ml[i] && !passes(a.syl[i], it.want[i]));
  return { status: 'ok', bad, score: graded ? score / graded : 1, heard, tw };
}
const by = {}; for (const t of takes) (by[t.key] = by[t.key] || []).push({ ...t, ...judge(t) });
const out = {}; let first = 0, firstOk = 0;
for (const [k, L] of Object.entries(by)) {
  L.sort((a, b) => a.n - b.n); first++; if (!L[0].bad && !L[0].tw) firstOk++;
  const b = L.slice().sort((x, y) => (x.tw - y.tw) || (x.bad - y.bad) || (y.score - x.score))[0];
  out[k] = { file: b.file, mode: b.mode, n: b.n, takes: L.length, good: !b.bad && !b.tw, status: b.status, want: items[k].want, heard: b.heard, out: b.tw, sec: b.sec, score: +b.score.toFixed(2) };
}
if (CLEAN) {
  const L = Object.entries(before), kept = L.filter(([k, c]) => c.good && !out[k].good || !c.out && out[k].out).map(([k]) => k);
  writeFileSync(join(HOME, 'kept.json'), JSON.stringify(kept));
  console.log(`after the cleaning: ${L.filter(([, c]) => c.good).length} were good, ${L.filter(([k]) => out[k].good).length} are; ${kept.length} keep their old sound: ${kept.join(' ')}`);
  console.log(`flagged before, good now: ${L.filter(([k, c]) => !c.good && out[k].good).length}`);
  process.exit();
}
writeFileSync(join(HOME, 'chosen.json'), JSON.stringify(out, null, 0));
const v = Object.entries(out), bad = v.filter(([, c]) => !c.good);
console.log(`${takes.length} takes, ${v.length} clips; voice mid ${sp.base.toFixed(1)} st, spread ${sp.sd.toFixed(1)}; good ${v.length - bad.length}, first take good ${firstOk} of ${first}`);
const conf = {}, mode = {}; for (const L of Object.values(by)) for (const t of L) { const m = mode[t.mode] = mode[t.mode] || [0, 0]; m[1]++; if (!t.bad && !t.tw) m[0]++; t.heard.forEach((h, i) => { const w = items[t.key].want[i]; if (w !== 5 && w !== h) conf[w + '>' + h] = (conf[w + '>' + h] || 0) + 1; }); }
console.log('takes good by what was sent:', Object.entries(mode).map(([m, [a, b]]) => `${m} ${a}/${b}`).join(', '), '· expected>heard', JSON.stringify(conf));
if (process.argv.includes('-v')) console.log(bad.map(([k, c]) => `${k} ${c.want.join('')}→${c.heard.join('') || c.status}${c.out ? ' MAINLAND' : ''} (${c.takes}, ${c.mode})`).join('\n'));
