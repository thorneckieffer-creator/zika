#!/usr/bin/env python3
"""Kate says the sentences: every line longer than a word, a pack a lesson (docs/voice.md, "Sentences in her voice").
What it keeps is under ~/.cache/zika-voice/kate-s/ (raw/ the recordings, clean/ the same without noise, clip/ one wav a
take, items.json the lines, state.json what was asked for and what came).

    P=~/.cache/zika-voice/kate/venv/bin/python ; W=~/.cache/zika-voice/bv/env/bin/python   (W has Whisper)
    $P tools/voice_say.py plan                   list every line of the app, with the reading it must have (items.json)
    $P tools/voice_say.py next B3-L05 [credits]  print the next batches of a lesson, retakes first; stop at that many credits
    $P tools/voice_say.py fetch <expires> <batch>:<credits>:<session>/<generation>:<signature> …   download, clean, cut
    $W tools/voice_say.py hear                   what Whisper hears in each new take, on this Mac
    $P tools/voice_say.py judge                  compare the sounds, choose the best take of each line (chosen.json)
    $P tools/voice_say.py mark <file>            his marks from the listening page (voice_say_page.py), as he pasted them
    $P tools/voice_say.py mine <file>            words he added himself, as Settings copied them (word<tab>pinyin); then plan, next MINE …
    $P tools/voice_say.py report                 where every lesson stands, and what is left to pay
    $P tools/voice_say.py pack B3-L05            write assets/kate-s/B3-L05-<hash>.pack and data/katelines.js

A night: read the balance, `next`, one creative_generate_speech a batch (eleven_v4, generations_count 1, never twice for
one batch; eight at a time), creative_get_generations for their links (four at a time; the short one, preview_url),
`fetch`, `hear`, `judge`, `next` again for the retakes, `pack` when the lesson is whole. Lines are taken in ORDER, lesson by lesson.

Nobody hears tones here: Whisper checks the sounds, not the tones."""
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

HOME = Path.home() / '.cache/zika-voice/kate-s'
STATE, ITEMS, CHOSEN, HEARD, RIGHT, WRONG = (HOME / f for f in ('state.json', 'items.json', 'chosen.json', 'heard.json', 'right.json', 'wrong.json'))
LEAD, TAKES = '你好', 2                                        # a line gets one more take, then goes on the list for his ears
# read right from the characters by any voice of Chinese; it is the dictionary the plan compares with that stumbles on them
PLAIN = {('著', 'zhe'), ('了', 'le'), ('地', 'de'), ('誰', 'shei'), ('都', 'dou'), ('兒', 'r'), ('好', 'hao')}
KINDS = ('usage', 'grammar', 'sentence', 'other', 'class', 'pair', 'story', 'listen', 'chunk', 'guide', 'mine')     # the order inside a lesson
FIRST = KINDS[:3]                                             # what a lesson must have before it is called whole


def load(p, d):
    return json.loads(p.read_text(encoding='utf-8')) if p.exists() else d


def dump(p, v):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(v, ensure_ascii=False, indent=0), encoding='utf-8')


key_of = lambda t: re.sub(r'\s', '', t)                       # the key of a clip: the exact line, only the spaces out (js/say.js)


# ---------- the plan ----------
def lines():
    """(lesson index, kind, the line, its printed pinyin or '') for everything the app shows as a line of Chinese."""
    import applib
    W = {w['id']: w['l'] for w in applib.read_data('WORDS')}
    for wid, ps in applib.read_data('USAGE').items():
        for p in ps:
            yield W[wid], 'usage', p[0], p[1]
    glesson = {}
    for l, points in applib.read_data('GRAMMAR').items():
        for p in points:
            glesson[p['id']] = int(l)
            for s in p['s']:
                yield int(l), 'grammar', s['zh'], s.get('py', '')
    S = applib.read_data('SENTENCES')
    for s in S['s']:
        l = 99 if s[4][:1] == 'c' else s[3]                   # the Core 1000's own words: no lesson
        yield l, 'sentence', s[0], s[1]
        if len(s) > 6 and s[6]:
            yield l, 'other', s[6], s[7] if len(s) > 7 else ''
    for wid, p in S['p'].items():
        for c in p.get('c', []):
            yield W.get(wid, 99), 'chunk', c, ''
    for wrong, right, l, _ in S['x']:
        for r in right:
            yield l, 'class', r, ''
    for p in applib.read_data('PAIRS'):
        for s in p['side']:
            yield p['to'], 'pair', s[1], ''
        for q in p['q']:
            for t in q['opts'] if q.get('pick') else [q['zh'].replace('⬚', '' if q['a'] == '∅' else q['a'])]:
                yield q.get('l') or p['to'], 'pair', t, ''
    for l, stories in applib.read_data('READINGS').items():
        for s in stories:
            for t in re.findall(r'[^。！？]+[。！？]+[」』]?', s['zh']):
                yield int(l), 'story', t, ''
    for it in applib.read_data('LISTENING')['items']:
        for n in it['l']:
            if n[0] != 'B' and it['k'] != 'r':                # speaker B keeps another voice
                yield it.get('L') or 98, 'listen', n[1], n[2]
    for t, py in load(HOME / 'mine.json', {}).items():       # words he added himself (`mine`)
        yield 96, 'mine', t, py
    G = applib.read_data('POSGUIDE')
    for s in [s for f in G['f'] for s in f['say']]:
        yield 97, 'guide', ''.join(x[0] for x in s['seg']) + '。', s.get('py', '')
    for c in G['c'].values():
        for s in c['s']:
            yield 97, 'guide', s[0], s[1]


def cmd_plan():
    import applib
    from line_readings import HAN, TOKEN, Key, cut, marked
    from voice_kate_plan import ipa, mainland, spoken
    from pypinyin import Style, pinyin
    lesson = {b['first'] + i: 'B%d-L%02d' % (b['n'], i + 1) for b in applib.books() for i in range(b['count'])}
    lesson.update({99: 'CORE', 98: 'TOCFL', 97: 'GUIDE', 96: 'MINE'})
    key, items, odd = Key(), {}, []
    for l, kind, zh, py in lines():
        zh = key_of(zh)
        if len(HAN.findall(zh)) < 2 and kind == 'chunk' or not HAN.search(zh):
            continue
        k, les = zh, lesson.get(l, 'CORE')
        if k in items:
            if [les, kind] not in items[k]['in']:
                items[k]['in'].append([les, kind])
            continue
        toks = TOKEN.findall(zh)
        got = cut(py, zh) if py else None
        if py and not got:
            odd.append((les, kind, zh, py))
        base = got or [(m[1], int(m[2])) if m else (t.lower(), 0) for t, m in
                       ((t, re.match(r'([a-zü]+)(\d)', t.replace('v', 'ü'))) for p in [pinyin(''.join(toks), style=Style.TONE3, neutral_tone_with_five=True, v_to_u=True)] for t in [x[0] for x in p])]
        if len(base) != len(toks):
            odd.append((les, kind, zh, 'no reading')); base = None
        syl = key.fix(zh, base) if base else None
        items[k] = {'k': k, 'in': [[les, kind]], 'syl': syl, 'send': zh, 'ipa': [], 'tw': []}
        if not syl:
            continue
        # what the characters alone would be read as, in this very line
        ml = [re.match(r'([a-zü]+)(\d)', p[0].replace('v', 'ü')) for p in pinyin(''.join(toks), style=Style.TONE3, neutral_tone_with_five=True, v_to_u=True)]
        ml = [(m[1], int(m[2])) if m else None for m in ml]
        if len(ml) != len(syl):
            ml = syl
        risky = {i for i, (c, a, b) in enumerate(zip(toks, syl, ml)) if HAN.match(c) and b and c not in '一不' and (c, a[0]) not in PLAIN
                 and (a[0] != b[0] or a[1] != b[1] and 5 not in (a[1], b[1]))}
        if not risky:
            continue
        items[k]['tw'] = [toks[i] + ' ' + marked(*syl[i]) for i in sorted(risky)]
        # the word round each risky character goes as IPA, with the tones it has in this line
        want, at, out, i = [], 0, '', 0
        for part in re.split(r'([^㐀-鿿A-Za-z0-9]+)', zh):
            t = TOKEN.findall(part)
            if t:
                want += spoken(t, [x[1] for x in syl[at:at + len(t)]]); at += len(t)
        pos = 0
        while i < len(toks):
            n = next((n for n in range(min(key.long, len(toks) - i), 1, -1) if ''.join(toks[i:i + n]) in key.words
                      and ''.join(toks[i:i + n]) in zh[pos:zh.index(toks[i], pos) + n]), 1)
            j = zh.index(toks[i], pos); out += zh[pos:j]
            word = zh[j:j + sum(map(len, toks[i:i + n]))]
            if risky & set(range(i, i + n)):
                s = ipa(syl[i:i + n], want[i:i + n])
                if want[i + n - 1] == 3 and i + n < len(toks) and zh[j + len(word):][:1] and HAN.match(zh[j + len(word)]):
                    s = s.replace('˨˩˦/', '˨˩/')               # a low tone inside a line, a full one at its end
                out += s; items[k]['ipa'].append(word)
            else:
                out += word
            pos = j + len(word); i += n
        items[k]['send'] = (out + zh[pos:]).replace('//', ' ')           # two such words side by side are one stretch of IPA
    out = list(items.values())
    dump(ITEMS, out)
    print(len(out), 'lines,', sum(len(i['k']) for i in out), 'characters, sent as', sum(len(i['send']) for i in out), '·', sum(bool(i['ipa']) for i in out), 'with IPA')
    for i, n in Counter((i['in'][0][0]) for i in out).items():
        L = [x for x in out if x['in'][0][0] == i]
        print(i, n, 'lines', dict(Counter(x['in'][0][1] for x in L)), 'to send', sum(len(x['send']) + 2 for x in L))
    print('pinyin that does not fit its line:', len(odd), odd[:20])


# ---------- batches ----------
def fresh():
    return load(STATE, {'batches': {}, 'takes': []})


def of_lesson(items, lesson, kinds=KINDS):
    """The lesson's lines, the first kinds first; a line that two lessons share is recorded with the first that asks for it."""
    rank = lambda i: min((KINDS.index(k) for l, k in i['in'] if l == lesson and k in kinds), default=99)
    return sorted((i for i in items if rank(i) < 99), key=rank)


def text_of(i):
    return i['send'] + ('' if re.search(r'[。！？!?…][」』]?$', i['send']) else '。')


# marked by the plan only because the dictionary it compares with splits the line badly; any voice of Chinese reads them right
EASY = {'音樂', '樂團', '倒楣', '餅乾', '乾', '興奮', '照片', '睡覺', '主角', '以為', '感興趣', '快樂'}


def again(i):
    """The second time, an EASY word goes as characters: the model now and then swallows a stretch of IPA."""
    parts = re.split(r'(/[^/]+/)', text_of(i))
    if len(parts) // 2 == len(i['ipa']):
        for n, w in enumerate(i['ipa']):
            if w in EASY:
                parts[2 * n + 1] = w
    return ''.join(parts)


def cost(batch):
    return len('\n\n'.join([LEAD + '。'] + batch)) / 2                    # half a credit a character, tags and spaces too


def cmd_next(lesson, credits='2000', kinds=''):
    items, st, ch, said = load(ITEMS, []), fresh(), load(CHOSEN, {}), words_said()
    n, wrong = Counter(t['k'] for t in st['takes']), load(WRONG, {})
    asked = {k for b in st['batches'].values() if b['status'] == 'asked' for k in b['keys']}
    todo = [i for i in of_lesson(items, lesson, kinds.split(',') if kinds else KINDS) if i['syl'] and '…' not in i['k'] and i['k'] not in said and i['k'] not in asked
            and (n[i['k']] == 0 or n[i['k']] < TAKES and i['k'] in ch and not ch[i['k']]['ok'] or wrong.get(i['k'], '') == ch.get(i['k'], {}).get('file'))]
    rank = {id(i): (0 if n[i['k']] else 1, min(KINDS.index(k) for l, k in i['in'] if l == lesson)) for i in todo}
    # lines of about the same length together; the first kinds of a lesson are finished before the others start
    todo.sort(key=lambda i: (rank[id(i)][1] not in range(len(FIRST)), len(i['syl'])))
    left, groups, tight = float(credits), [], set(st.get('split', []))
    while todo:
        long = len(todo[0]['syl']) > 14
        size = 5 if todo[0]['k'] in tight else 8 if long else 12
        g, todo = todo[:size], todo[size:]
        c = cost([text_of(i) for i in g])
        if c > left:
            break
        left -= c; groups.append(g)
    for g in groups:
        bid = 's%03d' % (len(st['batches']) + 1)
        text = '\n\n'.join([LEAD + '。'] + [(again if n[i['k']] else text_of)(i) for i in g])
        st['batches'][bid] = {'keys': [i['k'] for i in g], 'syl': [len(i['syl']) for i in g], 'status': 'asked', 'credits': 0, 'text': text}
        print(f'=== {bid} · {len(g)} lines · about {cost([text_of(i) for i in g]):.0f} credits\n{text}\n')
    dump(STATE, st)


def runs_of(x):
    """Stretches of sound in a recording, [first, last) in frames of 10 ms."""
    import numpy as np
    import voice_clean as vc
    rms = vc.frames(x); loud = np.percentile(rms[rms > 1e-3], 80) if (rms > 1e-3).any() else 1
    on, out, i = rms > max(loud * 0.03, 0.0008), [], 0
    while i < len(on):
        j = i
        while j < len(on) and on[j]:
            j += 1
        if j > i:
            if out and i - out[-1][1] < 6:
                out[-1][1] = j
            elif j - i >= 3 and rms[i:j].max() > loud * 0.1:
                out.append([i, j])
        i = max(j, i + 1)
    return out, rms, loud


def lines_in(x, syl):
    """The recording cut into its lines. A sentence has pauses of its own at 、 and ，, so the longest silences are not
    simply the right ones: each line must also last about as long as its syllables take. Returns ([(first, last, lo, hi)],
    how far the worst line is from its length, the shortest pause used, the longest left inside a line)."""
    import math
    runs, _, _ = runs_of(x); n, m = len(syl), len(runs)
    if m < n:
        return None, 0, 0, 0
    sound = sum(b - a for a, b in runs); pace = sound / (sum(syl) + 0.6 * n)                # frames a syllable
    gap = [runs[k + 1][0] - runs[k][1] for k in range(m - 1)] + [60]
    pre = [0]
    for a, b in runs:
        pre.append(pre[-1] + b - a)
    off = lambda i, j, s: math.log((pre[j] - pre[i]) / (pace * (s + 0.6)))                 # runs i … j-1 as a line of s syllables
    INF, best, back = 1e9, [[1e9] * (m + 1) for _ in range(n + 1)], {}
    best[0][0] = 0
    for k in range(1, n + 1):
        for j in range(k, m + 1):
            for i in range(k - 1, j):
                if best[k - 1][i] >= INF:
                    continue
                inside = sum(max(0, gap[g] - 25) for g in range(i, j - 1)) / 30               # a long pause inside a line is unlikely
                c = best[k - 1][i] + (off(i, j, syl[k - 1]) / 0.22) ** 2 + inside - min(gap[j - 1], 60) / 15
                if c < best[k][j]:
                    best[k][j] = c; back[k, j] = i
    cuts, j = [m], m
    for k in range(n, 0, -1):
        j = back[k, j]; cuts.append(j)
    cuts.reverse()
    out = []
    for i, j in zip(cuts, cuts[1:]):
        lo = 0 if i == 0 else (runs[i - 1][1] + runs[i][0]) // 2
        hi = len(x) // 240 if j == m else (runs[j - 1][1] + runs[j][0]) // 2
        out.append((runs[i][0], runs[j - 1][1], lo, hi))
    worst = max(abs(off(i, j, s)) for (i, j), s in zip(zip(cuts, cuts[1:]), syl))
    used = [gap[c - 1] for c in cuts[1:-1]]; kept = [gap[g] for g in range(m - 1) if g + 1 not in cuts]
    return out, worst, min(used, default=0), max(kept, default=0)


def take_in(st, bid, x, credits):
    """One batch's recording: kept, cleaned, cut; a take a line."""
    import numpy as np
    import voice_clean as vc
    b = st['batches'][bid]
    if b['status'] != 'asked':
        raise SystemExit(f'{bid} is already {b["status"]}')
    b['credits'] = credits
    for d in ('raw', 'clean', 'clip'):
        (HOME / d).mkdir(parents=True, exist_ok=True)
    vc.write_wav(HOME / 'raw' / f'{bid}.wav', x); vc.clean([HOME / 'raw' / f'{bid}.wav'], HOME / 'clean')
    raw, y = vc.read_wav(HOME / 'raw' / f'{bid}.wav'), vc.read_wav(HOME / 'clean' / f'{bid}.wav')
    at, worst, used, kept = lines_in(raw, [len(LEAD)] + b['syl'])
    if at is None or worst > 0.75:
        b['status'] = 'not cut'; st.setdefault('split', []).extend(b['keys'])
        print(bid, 'NOT CUT', f'(a line {worst:.2f} away from its length)' if at else '(fewer sounds than lines)'); return
    b['status'] = 'cut'; rms = vc.frames(y)
    for j, (k, (s, e, lo, hi)) in enumerate(zip(b['keys'], at[1:])):
        loud = np.percentile(rms[s:e], 85)
        a, z = max(lo, min(vc.beginning(rms, s, lo, loud) - 2, s - 5)), min(hi, vc.ending(rms, e, hi, loud) + 5)
        f = f'{bid}-{j + 1:02d}.wav'
        vc.write_wav(HOME / 'clip' / f, y[a * vc.HOP:z * vc.HOP])
        st['takes'].append({'k': k, 'file': f, 'sec': round((z - a) / 100, 2)})
    print(f'{bid} cut into {len(at)} · shortest pause between lines {used * 10} ms, longest inside one {kept * 10} ms · worst length {worst:.2f}')


def cmd_fetch(expires, *parts):
    """Each batch's own recording, from the link creative_get_generations gives. The front of that link names the account,
    so it is not written here: it is the one line of base.txt beside state.json (https://…/content_generation)."""
    import subprocess
    import voice_clean as vc
    base = (HOME / 'base.txt').read_text().strip(); (HOME / 'dl').mkdir(exist_ok=True)
    for p in parts:
        bid, credits, where, sig = p.split(':')
        f = HOME / 'dl' / f'{bid}.mp3'
        r = subprocess.run(['curl', '-sf', '-o', str(f), f'{base}/{where}/content.mp3?Expires={expires}&KeyName=assets-cdn-key-1&Signature={sig}'])
        if r.returncode:
            print(bid, 'could not be downloaded'); continue
        st = fresh(); take_in(st, bid, vc.decode(f), float(credits)); dump(STATE, st)


# ---------- listening ----------
def cmd_hear():
    """Whisper (small, on this Mac, no charge) writes down every take it has not heard. It is not told what to expect."""
    import whisper
    import voice_clean as vc
    from scipy.signal import resample_poly
    sound = lambda p: resample_poly(vc.read_wav(p), 2, 3).astype('float32')     # Whisper's 16 kHz, without ffmpeg
    st, heard = fresh(), load(HEARD, {})
    todo = [t['file'] for t in st['takes'] if t['file'] not in heard]
    m = whisper.load_model('small')
    for n, f in enumerate(todo):
        r = m.transcribe(sound(HOME / 'clip' / f), language='zh', temperature=0, condition_on_previous_text=False, fp16=False)
        heard[f] = r['text'].strip()
        if n % 50 == 49:
            dump(HEARD, heard); print(n + 1, 'of', len(todo), flush=True)
    dump(HEARD, heard); print(len(todo), 'takes heard')


# sounds a Taiwan voice brings close together, or that Whisper mixes up: not a wrong word
SOFT = [('zh', 'z'), ('ch', 'c'), ('sh', 's')]


def near(a, b):
    def f(s):
        for x, y in SOFT:
            if s.startswith(x):
                s = y + s[len(x):]
        return re.sub(r'(?<=[ie])ng$', 'n', s)
    return f(a) == f(b)


def numbers(t):
    """Whisper writes 12 and 8000; the line says 十二 and 八千."""
    D = '零一二三四五六七八九'

    def say(m):
        s = m[0]
        if len(s) > 5 or s[0] == '0' and len(s) > 1:
            return ''.join(D[int(c)] for c in s)
        n, out, zero = int(s), '', False
        if n == 0:
            return '零'
        for u, name in ((10000, '萬'), (1000, '千'), (100, '百'), (10, '十'), (1, '')):
            d, n = divmod(n, u)
            if d:
                out += ('零' if zero and out else '') + D[d] + name; zero = False
            elif out:
                zero = True
        return out[1:] if out.startswith('一十') else out
    t = re.sub(r'(\d+)\.(\d)(?=到)', r'\1點\2', t)                  # 12.1到 for 十二點一到
    return re.sub(r'\d+', say, t.replace(',', '') if re.search(r'\d,\d', t) else t)


def compare(syl, toks, text):
    """(sounds missing, added or different, what they are), by the letters of the pinyin; tones are not compared."""
    from line_readings import HAN, TOKEN, known
    got = TOKEN.findall(numbers(text))
    A = [(t, s[0]) for t, s in zip(toks, syl)]
    # the same word in Whisper's spelling: simplified, 姊 for 姐, 2000 for 兩千
    same = {('著', '着'), ('姐', '姊'), ('兩', '二'), ('啊', '呀')}
    ok = lambda a, g: (a[1] == g.lower()) if not HAN.match(g) else (a[0], g) in same or a[1] in known(g) or any(near(a[1], r) for r in known(g)) or a[0] == g
    n, m = len(A), len(got)
    D = [[i + j if not i or not j else 0 for j in range(m + 1)] for i in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            D[i][j] = min(D[i - 1][j - 1] + (not ok(A[i - 1], got[j - 1])), D[i - 1][j] + 1, D[i][j - 1] + 1)
    i, j, what = n, m, []
    while i or j:
        if i and j and D[i][j] == D[i - 1][j - 1] + (not ok(A[i - 1], got[j - 1])):
            if D[i][j] != D[i - 1][j - 1]:
                what.append(f'{A[i - 1][0]}→{got[j - 1]}')
            i, j = i - 1, j - 1
        elif i and D[i][j] == D[i - 1][j] + 1:
            what.append(f'−{A[i - 1][0]}'); i -= 1
        else:
            what.append(f'+{got[j - 1]}'); j -= 1
    return D[n][m], what[::-1]


def cmd_mine(path):
    mine = load(HOME / 'mine.json', {})
    mine.update(l.split('\t')[:2] for l in Path(path).read_text(encoding='utf-8').splitlines() if '\t' in l)
    dump(HOME / 'mine.json', mine); print(len(mine), 'words of his own; now plan, then next MINE')


def cmd_mark(path):
    """What the page copied: `wrong<tab>line` and `right<tab>line`. A mark is about the take he heard, by its file."""
    ch, right, wrong = load(CHOSEN, {}), load(RIGHT, {}), load(WRONG, {})
    for m, k in re.findall(r'^(right|wrong)\t(.+)$', Path(path).read_text(encoding='utf-8'), re.M):
        if k in ch:
            (right if m == 'right' else wrong)[k] = ch[k]['file']
    dump(RIGHT, right); dump(WRONG, wrong); print(len(right), 'right,', len(wrong), 'wrong: `next` asks for the wrong ones again')


def cmd_judge():
    from line_readings import TOKEN
    wrong = load(WRONG, {})
    st, heard, items = fresh(), load(HEARD, {}), {i['k']: i for i in load(ITEMS, [])}
    by, out = defaultdict(list), {}
    for t in st['takes']:
        if t['file'] in heard:
            i = items[t['k']]
            by[t['k']].append((*compare(i['syl'], TOKEN.findall(t['k']), heard[t['file']]), t))
    for k, L in by.items():
        n, what, t = min(L, key=lambda x: (wrong.get(k) == x[2]['file'], x[0]))          # a take he marked wrong only if there is no other
        out[k] = {'file': t['file'], 'ok': n == 0, 'off': n, 'what': what, 'heard': heard[t['file']], 'takes': len(L), 'sec': t['sec']}
    dump(CHOSEN, out)
    bad = {k: c for k, c in out.items() if not c['ok']}
    print(len(out), 'lines heard,', len(out) - len(bad), 'as written,', len(bad), 'not:')
    for k, c in bad.items():
        print(' ', k, '·', c['heard'], '·', ' '.join(c['what']), f'({c["takes"]})')


# ---------- the pack ----------
def words_said():
    """What the word pack says already: a line that is only such a word (歌迷) keeps the word's own clip."""
    import applib
    return set(json.loads((applib.ROOT / 'assets/audio-kate2-index.json').read_text(encoding='utf-8')))


def fnv(t):
    """The 32 bits js/say.js (ksHash) finds a line by: FNV-1a over its UTF-16 units."""
    h, b = 0x811c9dc5, t.encode('utf-16-le')
    for i in range(0, len(b), 2):
        h = (h ^ (b[i] | b[i + 1] << 8)) * 0x01000193 & 0xffffffff
    return h


def cmd_pack(lesson):
    """assets/kate-s/<lesson>-<hash of what is in it>.pack: four bytes (how long the index is), the index {line: [where, how
    long]}, the clips. A line Whisper did not hear as written stays out until he has marked it right, and one he
    marked wrong until there is another take. And the
    lesson's row in data/katelines.js, which is all the app loads at the start."""
    import base64, hashlib, struct
    import applib
    import voice_clean as vc
    items, ch, said = load(ITEMS, []), load(CHOSEN, {}), words_said()
    right, wrong = load(RIGHT, {}), load(WRONG, {})
    L = [i for i in of_lesson(items, lesson) if i['k'] in ch and i['k'] not in said]
    is_ = lambda marks, k: marks.get(k) == ch[k]['file']
    out = [i['k'] for i in L if is_(wrong, i['k']) or not ch[i['k']]['ok'] and not is_(right, i['k'])]
    missing = [i['k'] for i in of_lesson(items, lesson, FIRST) if i['k'] not in ch and i['k'] not in said]
    if missing:
        raise SystemExit(f'{lesson} is not whole: {len(missing)} of its phrases, grammar and sentences are not made ({missing[0]} …)')
    index, buf = {}, bytearray()
    for i in sorted((i for i in L if i['k'] not in out), key=lambda i: i['k']):
        m = vc.mp3(vc.finish(vc.read_wav(HOME / 'clip' / ch[i['k']]['file'])))
        index[i['k']] = [len(buf), len(m)]; buf += m
    head = json.dumps(index, ensure_ascii=False, separators=(',', ':')).encode()
    data = struct.pack('<I', len(head)) + head + bytes(buf)
    d = applib.ROOT / 'assets/kate-s'; d.mkdir(exist_ok=True)
    for old in d.glob(lesson + '-*.pack'):
        old.unlink()
    name = lesson + '-' + hashlib.sha256(data).hexdigest()[:8]
    (d / (name + '.pack')).write_bytes(data)
    f = applib.data_file('KATELINES')
    if not f.exists():
        f.write_text('/* KATELINES — the lines Kate says, a pack a lesson (assets/kate-s/): f the file, b its bytes, n its lines, h which lines, 32 bits each (ksHash, js/say.js). Written by tools/voice_say.py pack; never edit by hand. */\nconst KATELINES = {};\n', encoding='utf-8')
    K = applib.read_data('KATELINES')
    hs = sorted({fnv(k) for k in index})
    if len(hs) != len(index):
        raise SystemExit('two lines share their 32 bits: ksHash needs more')
    K[lesson] = {'f': name, 'b': len(data), 'n': len(index), 'h': base64.b64encode(struct.pack(f'<{len(hs)}I', *hs)).decode()}
    applib.write_data('KATELINES', {k: K[k] for k in sorted(K)})
    print(name, len(index), 'lines', f'{len(data) / 1e6:.1f} MB', f'{sum(ch[k]["sec"] for k in index) / 60:.0f} minutes', '· left out, for his ears:', out)


def cmd_report():
    items, st, ch = load(ITEMS, []), fresh(), load(CHOSEN, {})
    print('credits', sum(b['credits'] for b in st['batches'].values()), 'in', len(st['batches']), 'batches ·', len(st['takes']), 'takes of', len({t['k'] for t in st['takes']}), 'lines')
    for l in dict.fromkeys(l for i in items for l, _ in i['in']):
        L = of_lesson(items, l); F = of_lesson(items, l, FIRST)
        made = [i for i in L if i['k'] in ch]
        print(f'{l:7} {len(made):4} of {len(L):4} lines · phrases, grammar and sentences {sum(i["k"] in ch for i in F)} of {len(F)}'
              f' · Whisper unsure of {sum(not ch[i["k"]]["ok"] for i in made)} · still to pay about {sum(len(text_of(i)) + 2 for i in L if i["k"] not in ch) / 2:.0f} credits')


if __name__ == '__main__':
    cmd, args = (sys.argv + [''])[1], sys.argv[2:]
    fn = globals().get('cmd_' + cmd)
    fn(*args) if fn else print(__doc__)
