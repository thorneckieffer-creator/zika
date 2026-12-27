/* The stroke marker's test bench (js/marker.js, v95): handwriting made up from the Ministry's own centre lines, moved,
   leaned, stretched, bent and shaken, and written with a stroke missing, one too many, two the wrong way round, some
   joined or drawn in two, or as another character. It is not anybody's real hand: it shows that the marker does what it
   says, not how well it reads Thorne's. His own ink comes from Settings → Study → Writing on the screen → Copy for tuning.

     node tools/marker_lab.mjs selftest             the rules, in a second or two (tools/check.mjs runs it)
     node tools/marker_lab.mjs hand [1/4] [mess]    every kind of fault over a slice of the characters; 1 is messy, 2 very
     node tools/marker_lab.mjs judge [1/4] [mess]   the whole judgement: which one he wrote, and when it asks
     node tools/marker_lab.mjs twins [1/4]          characters the marker takes for one another */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const at = p => fileURLToPath(new URL('../' + p, import.meta.url));
const ctx = {}; vm.createContext(ctx);
vm.runInContext(readFileSync(at('js/marker.js'), 'utf8') + '\nthis.mk={mkRef,mkCheck,mkWhich,mkJudge,mkTwins,mkEven,mkBox,mkDist,mkMove,mkName,MK_TWINS};', ctx);
const { mkRef, mkCheck, mkWhich, mkJudge, mkTwins, mkEven, mkName, MK_TWINS } = ctx.mk;
const S = JSON.parse(readFileSync(at('assets/strokes.json'), 'utf8')), chars = Object.keys(S), REF = {};
chars.forEach(c => { REF[c] = mkRef(S[c].medians); });

let seed = 7;
const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, U = (a, b) => a + (b - a) * rnd(), pick = L => L[Math.floor(rnd() * L.length)];
const G = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2832 * rnd());
/* one hand's go at a character: the whole a little small, off centre and leaning; each stroke off its place, longer or
   shorter, turned, bent and trembling */
function hand(ch, m) {
  const sx = U(.68, 1), sy = U(.68, 1), rot = G() * .035 * m, sh = G() * .05 * m, tx = U(0, 1000 * (1 - sx)), ty = U(0, 1000 * (1 - sy)), N = 24;
  return S[ch].medians.map(md => {
    const p = mkEven(md.map(([x, y]) => [x, 900 - y]), N), cx = p.reduce((a, q) => a + q[0], 0) / N, cy = p.reduce((a, q) => a + q[1], 0) / N;
    const k = 1 + G() * .09 * m, r = G() * .07 * m, dx = G() * 20 * m, dy = G() * 20 * m, w1 = G() * 9 * m, w2 = G() * 9 * m, f = U(.5, 1.5), ph = U(0, 6.28);
    return p.map(([x, y], i) => {
      const u = (x - cx) * k, v = (y - cy) * k, t = i / (N - 1);
      const a = cx + u * Math.cos(r) - v * Math.sin(r) + dx + w1 * Math.sin(6.28 * f * t + ph) + G() * 1.6 - 500, b = cy + u * Math.sin(r) + v * Math.cos(r) + dy + w2 * Math.cos(6.28 * f * t + ph) + G() * 1.6 - 500;
      return [(a * Math.cos(rot) - b * Math.sin(rot) + sh * b + 500) * sx + tx, (a * Math.sin(rot) + b * Math.cos(rot) + 500) * sy + ty];
    });
  });
}
/* `n` places where one stroke runs into the next without lifting */
function joined(h, n) { const s = h.slice(); for (let t = 0; t < n && s.length > 1; t++) { const i = Math.floor(rnd() * (s.length - 1)); s.splice(i, 2, s[i].concat(s[i + 1])); } return s; }
function split(h) { const i = Math.floor(rnd() * h.length), cut = Math.floor(U(8, 16)), s = h.slice(); s.splice(i, 1, h[i].slice(0, cut), h[i].slice(cut - 1)); return s; }
const verdict = r => r.ok ? 'right' : r.ok === null ? 'doubt' : 'wrong';
const slice = a => { const [p, of] = String(a || '1/1').split('/').map(Number); seed = 7 + p; return chars.filter((_, i) => i % of === p - 1); };

const [, , what = 'selftest', part, messy] = process.argv, mess = +(messy || 1);
if (what === 'hand') {
  const T = {}, bad = [], add = (k, v, note) => { const o = T[k] = T[k] || {}; o[v] = (o[v] || 0) + 1; if (note) bad.push(note); }; let ms = 0, n = 0;
  for (const c of slice(part)) for (let k = 0; k < 2; k++) {
    const h = hand(c, mess), N = h.length, ref = REF[c], t = performance.now(), r = mkCheck(h, ref, 1000); ms += performance.now() - t; n++;
    add('right', verdict(r), r.ok ? '' : `${c} ${verdict(r)} ${r.why}`);
    if (N > 1) {
      const i = Math.floor(rnd() * N), q = mkCheck(h.filter((_, j) => j !== i), ref, 1000); add('one missing', q.ok === false && q.missing.length ? 'seen' : verdict(q), q.ok === false ? '' : `${c} without stroke ${i + 1}: ${verdict(q)} ${q.why}`);
      const j = Math.floor(rnd() * (N - 1)), s = h.slice(); [s[j], s[j + 1]] = [s[j + 1], s[j]]; const w = mkCheck(s, ref, 1000); add('two swapped', w.order ? 'seen' : verdict(w));
      add('one join', verdict(mkCheck(joined(h, 1), ref, 1000)));
      if (N > 4) { add('two joins', verdict(mkCheck(joined(h, 2), ref, 1000))); add('three joins', verdict(mkCheck(joined(h, 3), ref, 1000))); }
      if (N > 5) { const a = joined(h, 1), z = a.length - 1, q2 = mkCheck(a.filter((_, y) => y !== z), ref, 1000); add('one join and the last missing', verdict(q2)); }
    }
    const e = pick(hand(pick(chars), mess)), q = mkCheck([...h, e], ref, 1000); add('one too many', q.ok === false && q.extra.length ? 'seen' : verdict(q));
    add('one drawn in two', verdict(mkCheck(split(h), ref, 1000)));
  }
  console.log(JSON.stringify(T, null, 1).replace(/\n {2,}/g, ' ').replace(/\n }/g, ' }'), (ms / n).toFixed(1) + ' ms each'); console.log(bad.slice(0, 30).join(' · '));
} else if (what === 'judge') {
  const T = {}, O = {}, bad = []; let ms = 0, n = 0; const add = (o, k) => { o[k] = (o[k] || 0) + 1; };
  for (const c of slice(part)) {
    const t = performance.now(), r = mkJudge(hand(c, mess), c, REF, 1000); ms += performance.now() - t; n++;
    add(T, r.ask ? 'asks' : verdict(r)); if (!r.ok) bad.push(`${c}: ${r.ask ? 'asks ' + r.ask.join('') : verdict(r) + ' ' + (r.wrote || r.why)}`);
    const same = chars.filter(x => x !== c && S[x].medians.length === S[c].medians.length); if (!same.length) continue;
    const d = pick(same), q = mkJudge(hand(d, mess), c, REF, 1000), v = q.wrote === d ? 'named' : q.ask ? 'asks' : q.ok === false ? 'wrong' : verdict(q); add(O, v); if (v !== 'named') bad.push(`${d} for ${c}: ${v}`);
  }
  console.log('its own', JSON.stringify(T), 'another instead', JSON.stringify(O), (ms / n).toFixed(1) + ' ms each'); console.log(bad.slice(0, 40).join(' · '));
} else if (what === 'twins') {
  for (const c of slice(part)) for (const d of chars) {
    if (d === c || S[d].medians.length !== S[c].medians.length || mkTwins(c).includes(d)) continue;
    const r = mkCheck(REF[c].map(x => x.p), REF[d], 1000); if (r.ok === false) continue;
    let ok = 0, near = 0; for (let k = 0; k < 8; k++) { const h = hand(c, 1), q = mkCheck(h, REF[d], 1000); if (q.ok) { ok++; if (mkCheck(h, REF[c], 1000).cost >= q.cost * .7) near++; } }
    if (near) console.log(`${c} passes for ${d} ${ok} times of 8, and is not clearly itself ${near} times`);
  }
} else {
  const say = (c, m) => { if (!c) { console.error('✗ ' + m); process.exitCode = 1; } };
  let n = 0; for (let i = 0; i < chars.length; i += 23) {
    const c = chars[i], h = hand(c, .7), N = h.length, r = mkCheck(h, REF[c], 1000); n++;
    say(r.ok, `${c} written right is ${verdict(r)} ${r.why}`); say(!r.order, `${c} in its own order is said to be out of order`);
    say(mkCheck(h.map(s => s.map(([x, y]) => [x * .2, y * .2])), REF[c], 200).ok, `${c} on a smaller square is not right`);
    if (N > 2) {
      const q = mkCheck(h.slice(0, -1), REF[c], 1000); say(q.ok === false && q.missing.length === 1, `${c} without its last stroke: ${verdict(q)}`);
      const s = h.slice(); s.push(s.shift()); say((mkCheck(s, REF[c], 1000).order || {}).at === 0, `${c} with its first stroke last: the order is not noticed`); say(mkCheck(s, REF[c], 1000).ok, `${c}: the order lowered the grade`);
      say(mkCheck(joined(h, 1), REF[c], 1000).ok !== true, `${c} with two strokes joined passes unseen`);
    }
  }
  /* two strokes in one line, without a tremble: a doubt, never wrong (the first check of v95 found 26 characters of which it was said) */
  for (const [c, i] of [['給', 2], ['經', 2], ['紅', 2], ['工', 0], ['心', 0], ['科', 0]]) if (REF[c]) { const L = S[c].medians.map(m => m.map(([x, y]) => [100 + .8 * x, 80 + .8 * (900 - y)])), r = mkCheck([...L.slice(0, i), L[i].concat(L[i + 1]), ...L.slice(i + 2)], REF[c], 1000); say(r.ok === null, `${c} with strokes ${i + 1} and ${i + 2} joined is ${verdict(r)}`); }
  /* another part in the place of the right one, and another character with two strokes joined: wrong, not a doubt (its second check found "not sure" for seven in ten) */
  { const m = c => REF[c] ? S[c].medians.map(l => l.map(([x, y]) => [100 + .8 * x, 80 + .8 * (900 - y)])) : [], tell = (ink, c, t) => { const r = mkCheck(ink, REF[c], 1000); say(r.ok === false, `${t} is ${verdict(r)} ${r.why}`); };
    if (REF['路'] && REF['清']) tell([...m('清').slice(0, 3), ...m('路').slice(7)], '清', '氵 with 各 for 清');
    for (const [c, i] of [['心', 0], ['心', 2], ['少', 2], ['小', 2]]) if (REF[c]) tell(m(c).filter((_, j) => j !== i), c, `${c} without stroke ${i + 1}`); }
  { let k = 0; const bad = [], L = [['請', '清'], ['玩', '珊'], ['好', '婷'], ['姐', '婷'], ['較', '轉'], ['記', '試'], ['村', '樣'], ['熟', '新'], ['單', '嚴'], ['貼', '明'], ['先', '告'], ['語', '計'], ['器', '嚴'], ['龍', '新'], ['修', '安'], ['跑', '學'], ['窄', '新'], ['移', '試']].filter(p => REF[p[0]] && REF[p[1]]);
    for (const [o, c] of L) for (const j of [0, 1]) { k++; if (mkCheck(j ? joined(hand(o, .7), 1) : hand(o, .7), REF[c], 1000).ok !== false) bad.push(o + '>' + c + (j ? ' joined' : '')); } say(k > 20, 'too few pairs to tell'); say(bad.length < k * .15, `another character is not called wrong: ${bad.join(', ')} of ${k}`); }
  { const nm = (c, j) => mkName(REF[c].at(j).p); for (const [c, j, t] of [['心', 0, 'dot'], ['心', -1, 'dot'], ['情', 0, 'dot'], ['江', 2, 'rising stroke'], ['冰', 1, 'rising stroke'], ['打', 2, 'rising stroke'], ['地', 2, 'rising stroke'], ['冬', -1, 'dot'], ['人', 1, 'right-falling stroke'], ['木', 0, 'horizontal'], ['情', -1, 'horizontal'], ['花', 0, 'vertical'], ['十', 1, 'vertical'], ['我', 0, 'left-falling stroke'], ['口', 1, 'turning stroke']]) if (REF[c]) say(nm(c, j) === t, `${c}: stroke ${j} is called a ${nm(c, j)}, not a ${t}`); }
  say(mkCheck([], REF['我'], 1000).blank, 'an empty square is not called empty');
  MK_TWINS.forEach(t => { const [a, b] = [...t].filter(x => REF[x]); if (!a) return; const r = mkJudge(hand(b || a, .7).map(l => a === '日' ? l.map(([x, y]) => [x, y * .4]) : l), a, REF, 1000); say(r.ok === null && r.ask && r.ask[0] === a, `${t}: he is not asked which one he wrote`); });
  { const r = mkJudge(hand('網', .7), '綱', { 網: REF['網'], 綱: REF['綱'] || REF['網'] }, 1000); if (REF['綱']) say(r.wrote === '網', '網 written for 綱 is not named'); }
  if (!process.exitCode) console.log(`OK — ${n} characters written right, short of a stroke, out of order and joined; ${MK_TWINS.length} families asked about`);
}
