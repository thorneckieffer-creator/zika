#!/usr/bin/env python3
"""Kate's voice pack, step 2: batches, cutting and the pack (docs/voice.md, "Kate"). Everything it keeps is under
~/.cache/zika-voice/kate/ (raw/ the recordings as they came, take/ one wav a clip, state.json what was asked for).

    P=~/.cache/zika-voice/kate/venv/bin/python
    $P tools/voice_kate_plan.py                 the list of clips (items.json)
    $P tools/voice_kate.py next B3-L01 [B3-L02…]  print the batches a lesson still needs, one line each: id, then the text
    $P tools/voice_kate.py join <file.mp3> <id>:<credits> …   split a joined download, cut every batch
    node tools/voice_kate_judge.mjs             measure every take, choose the best (chosen.json)
    $P tools/voice_kate.py report [lesson…]     where each lesson stands
    $P tools/voice_kate.py clean                the noise off every recording, and every chosen take cut again (clean/)
    node tools/voice_kate_judge.mjs --clean     measure those; a good clip that is now flagged keeps its old sound (kept.json)
    $P tools/voice_kate.py pack                 write assets/audio-kate2.pack and its index

Recording itself is done through the ElevenLabs connector, by hand: one `creative_generate_speech` a batch (one take),
then one sandbox run that puts up to twenty finished batches in one file, three seconds of silence after each."""
import json
import sys
from pathlib import Path

import numpy as np

import applib
import voice_clean as vc

HOME = Path.home() / '.cache/zika-voice/kate'
SIZE, LEAD, SR = 23, '你好', 24000
STATE, ITEMS = HOME / 'state.json', HOME / 'items.json'


def load(p, d):
    return json.loads(p.read_text(encoding='utf-8')) if p.exists() else d


def save(st):
    STATE.write_text(json.dumps(st, ensure_ascii=False, indent=0), encoding='utf-8')


def text_of(item, mode):
    return item['ipa'] if mode == 'ipa' else {'號線': '二號線', '台北@táiběi101': '台北一零一'}.get(item['key'], item['said'])


def modes(item):
    """What to send on the first, second and third take. Characters may be tried for a word that only has a character
    with several readings, never for a Taiwan reading; the last take is always IPA."""
    if not item['ipa']:
        return ['chars'] * 3
    if item['why'] in ('taiwan', 'poly', 'full'):
        return ['ipa', 'ipa' if item['why'] == 'taiwan' else 'chars', 'ipa']
    return ['chars', 'chars', 'ipa']


def wanted(st, items, chosen, lessons):
    out = []
    for i in items:
        if i['lesson'] not in lessons:
            continue
        n = sum(1 for t in st['takes'] if t['key'] == i['key'])
        waiting = any(i['key'] in b['keys'] for b in st['batches'].values() if b['status'] == 'asked')
        c = chosen.get(i['key'])
        if waiting or n >= 3 or (n and (c is None or c['good'])):
            continue
        # a flagged clip gets its second and third takes in the same round, in separate batches
        for k in ([0] if n == 0 else range(n, 3)):
            out.append((i, modes(i)[k], k))
    return sorted(out, key=lambda o: o[2])


def cmd_next(lessons):
    st, items, chosen = load(STATE, {'batches': {}, 'takes': []}), load(ITEMS, []), load(HOME / 'chosen.json', {})
    todo = wanted(st, items, chosen, lessons)
    split = set(st.get('split', []))                              # batches that did not cut: their words go in smaller ones
    size = SIZE
    long = lambda g: sum(len(text_of(i, m)) for i, m, _ in g) > 230          # long IPA texts are the ones that fail to cut
    groups = []
    while todo:
        small = todo[0][0]['key'] in split
        g = [todo.pop(0)]
        while todo and len(g) < (11 if small else size) and (todo[0][0]['key'] in split) == small and todo[0][2] == g[0][2] and not long(g):
            g.append(todo.pop(0))
        groups.append(g)
    if len(groups) > 1 and len(groups[-1]) < 6 and groups[-1][0][2] == groups[-2][0][2] and len(groups[-1]) + len(groups[-2]) <= size + 6:
        last = groups.pop(); groups[-1] += last
    for g in groups:
        bid = 'k%03d' % (len(st['batches']) + 1)
        st['batches'][bid] = {'keys': [i['key'] for i, _, _ in g], 'modes': [m for _, m, _ in g], 'status': 'asked', 'credits': 0}
        t = LEAD + '。' + '。'.join(text_of(i, m) for i, m, _ in g) + '。'
        st['batches'][bid]['text'] = t
        print(bid, len(t), t, sep='\t')
    save(st)


def cut(x, n):
    """n pieces of speech, cut at the n-1 longest silences. Returns (pieces, why not, shortest pause used, longest not used)."""
    at, why, least, rest = spans(x, n)
    hop = SR // 100
    return at and [x[max(lo, s - 5) * hop:min(hi, e + 9) * hop] for s, e, lo, hi in at], why, least, rest


def spans(x, n):
    """Where those pieces are, in frames of 10 ms: (first, last, no earlier than, no later than) each."""
    hop = SR // 100
    m = len(x) // hop
    rms = np.sqrt((x[:m * hop].reshape(m, hop) ** 2).mean(1) + 1e-12)
    loud = np.percentile(rms, 90)
    on = rms > max(loud * 0.035, 0.0012)
    runs, i = [], 0
    while i < m:                                               # stretches of sound
        if on[i]:
            j = i
            while j < m and on[j]:
                j += 1
            runs.append([i, j]); i = j
        else:
            i += 1
    runs = [r for r in runs if r[1] - r[0] >= 3 and rms[r[0]:r[1]].max() > loud * 0.12]      # clicks and breaths
    if len(runs) < n:
        return None, f'{len(runs)} stretches of sound for {n} words', 0, 0
    gaps = sorted(((runs[k + 1][0] - runs[k][1], k) for k in range(len(runs) - 1)), reverse=True)
    use = sorted(k for _, k in gaps[:n - 1])
    least, rest = gaps[n - 2][0] if n > 1 else 0, gaps[n - 1][0] if len(gaps) >= n else 0
    if least < 12 or rest > least * 0.8:
        return None, f'the pauses do not tell the words apart ({least * 10} ms used, {rest * 10} ms not)', least, rest
    out, a = [], 0
    for k in use + [len(runs) - 1]:
        s, e = runs[a][0], runs[k][1]
        lo = 0 if a == 0 else (runs[a - 1][1] + s) // 2
        hi = m if k == len(runs) - 1 else (e + runs[k + 1][0]) // 2
        out.append((s, e, lo, hi)); a = k + 1
    return out, None, least, rest


def cmd_join(args):
    st, items = load(STATE, None), {i['key']: i for i in load(ITEMS, [])}
    x, parts = vc.decode(Path(args[0])), [a.split(':') for a in args[1:]]
    # the joined file has three seconds of nothing after each batch; no pause inside a batch is near that long
    hop = SR // 100; m = len(x) // hop
    quiet = np.sqrt((x[:m * hop].reshape(m, hop) ** 2).mean(1)) < 0.0012
    edges, i = [0], 0
    while i < m:
        j = i
        while j < m and quiet[j]:
            j += 1
        if j - i >= 260:
            edges.append((i + j) // 2 * hop)
        i = j + 1
    if len(edges) - 1 != len(parts):
        raise SystemExit(f'{len(edges) - 1} batches in the file, {len(parts)} named')
    whole = x
    for n, (bid, *cr) in enumerate(parts):
        b = st['batches'][bid]
        if b['status'] != 'asked':
            raise SystemExit(f'{bid} is already {b["status"]}')
        if cr:
            b['credits'] = float(cr[0])
        x = whole[edges[n]:edges[n + 1]]
        vc.write_wav(HOME / 'raw' / f'{bid}.wav', x)
        pieces, why, least, rest = cut(x, len(b['keys']) + 1)
        if pieces is None:
            b['status'] = 'not cut'; st.setdefault('split', []).extend(b['keys'])
            print(bid, 'NOT CUT:', why); continue
        b['status'] = 'cut'
        odd = []
        for k, (key, mode, y) in enumerate(zip(b['keys'], b['modes'], pieces[1:])):
            n = 1 + sum(1 for t in st['takes'] if t['key'] == key)
            name = f'{bid}-{k + 1:02d}.wav'
            vc.write_wav(HOME / 'take' / name, y)
            sec, syl = len(y) / SR, max(1, len(items[key]['syl']))
            if not 0.14 <= sec / syl <= 0.95:
                odd.append(f'{key} {sec:.2f}s')
            st['takes'].append({'key': key, 'n': n, 'mode': mode, 'batch': bid, 'file': name, 'sec': round(sec, 2)})
        print(bid, 'cut into', len(pieces), f'(pauses: {least * 10} ms used, {rest * 10} ms not)', 'odd lengths: ' + ', '.join(odd) if odd else '')
    save(st)


def cmd_report(lessons):
    st, items, chosen = load(STATE, None), load(ITEMS, []), load(HOME / 'chosen.json', {})
    print('credits', sum(b['credits'] for b in st['batches'].values()), '· batches', len(st['batches']))
    for l in dict.fromkeys(i['lesson'] for i in items):
        if lessons and l not in lessons:
            continue
        I = [i for i in items if i['lesson'] == l]
        c = [chosen.get(i['key']) for i in I]
        if not any(c):
            continue
        print(l, len(I), 'clips · made', sum(bool(x) for x in c), '· good', sum(bool(x and x['good']) for x in c),
              '· flagged after three', sum(bool(x and not x['good'] and x['takes'] >= 3) for x in c),
              '· left out:', ' '.join(i['key'] for i, x in zip(I, c) if x and x['out']))


def cmd_clean():
    """Every chosen take again, out of its recording without the noise. The cut is found on the recording as it came, so
    it is the same cut; only the ending may run longer, until she has really stopped."""
    st, chosen = load(STATE, None), load(HOME / 'chosen.json', {})
    print(vc.clean(sorted((HOME / 'raw').glob('k*.wav')), HOME / 'raw-clean'), 'recordings cleaned')
    (HOME / 'clean').mkdir(exist_ok=True)
    use = {c['file'] for c in chosen.values()}
    for bid, b in st['batches'].items():
        if b['status'] != 'cut' or not any(f.startswith(bid + '-') for f in use):
            continue
        raw, x = vc.read_wav(HOME / 'raw' / f'{bid}.wav'), vc.read_wav(HOME / 'raw-clean' / f'{bid}.wav')
        at, why, _, _ = spans(raw, len(b['keys']) + 1)
        if not at:
            raise SystemExit(f'{bid} does not cut as it did: {why}')
        rms = vc.frames(x)
        for k, (s, e, lo, hi) in enumerate(at[1:]):
            name = f'{bid}-{k + 1:02d}.wav'
            if name in use:
                loud = np.percentile(rms[s:e], 85)
                was = max(lo, s - 5) + -(-len(vc.read_wav(HOME / 'take' / name)) // vc.HOP)      # never shorter than it was
                end = min(hi, max(vc.ending(rms, e, hi, loud) + 5, was))
                start = max(lo, min(vc.beginning(rms, s, lo, loud) - 2, s - 5))
                vc.write_wav(HOME / 'clean' / name, x[start * vc.HOP:end * vc.HOP])
    print(len(list((HOME / 'clean').glob('*.wav'))), 'clips cut again')


def cmd_pack():
    items, chosen, kept = load(ITEMS, []), load(HOME / 'chosen.json', {}), set(load(HOME / 'kept.json', []))
    clips = {}
    for i in items:
        c = chosen.get(i['key'])
        if not c or c['out']:
            continue
        x = vc.read_wav(HOME / ('take' if i['key'] in kept else 'clean') / c['file'])
        clips[i['key']] = vc.mp3(vc.finish(x))
    index, buf = {}, bytearray()
    for k in sorted(clips):
        index[k] = [len(buf), len(clips[k])]; buf += clips[k]
    # characters read two ways: the plain key is the reading the course teaches first, when that clip exists
    first = {}
    for i in sorted((i for i in items if '@' in i['key']), key=lambda i: int(i['id'][1:])):
        first.setdefault(i['key'].split('@')[0], i['key'])
    for base, k in first.items():
        if k in index and base not in index:
            index[base] = index[k]
    (applib.ROOT / 'assets/audio-kate2.pack').write_bytes(bytes(buf))
    (applib.ROOT / 'assets/audio-kate2-index.json').write_text(json.dumps(index, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(len(clips), 'clips,', len(index), 'keys,', f'{len(buf) / 1e6:.1f} MB')


if __name__ == '__main__':
    cmd, args = (sys.argv + [''])[1], sys.argv[2:]
    {'next': lambda: cmd_next(args), 'join': lambda: cmd_join(args), 'report': lambda: cmd_report(args), 'clean': cmd_clean, 'pack': cmd_pack}.get(cmd, lambda: print(__doc__))()
