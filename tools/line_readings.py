#!/usr/bin/env python3
"""The Taiwan reading of a whole line, a syllable a character: what a sentence recording must say (tools/voice_say.py) and
what the pinyin under a grammar example must show.

    P=~/.cache/zika-voice/kate/venv/bin/python
    $P tools/line_readings.py             the printed pinyin under the grammar examples that the course's readings contradict
    $P tools/line_readings.py --write     correct it, in data/grammar.js

The answer key is the course's own words (WORDS), and for a character outside them the reading it has in every course word
that uses it (期 qí, 息 xí, 究 jiù): that is the Taiwan list. The pinyin under the usage phrases and sentences was checked
against that key when it was written; the pinyin under the grammar examples came from a mainland tool and was not."""
import json
import re
import sys
import unicodedata
from collections import Counter, defaultdict
from functools import lru_cache

from pypinyin import Style, pinyin

import applib
from voice_kate_plan import HAN, MARKS, mainland, split, syllables

TOKEN = re.compile(r'[㐀-鿿]|[A-Za-z]+|\d+')


def known(c):
    return {r.replace('v', 'ü') for r in pinyin(c, style=Style.NORMAL, heteronym=True, v_to_u=True)[0]}


def cut(py, zh):
    """The printed pinyin as [(letters, tone)] a character, (word, 0) for a stretch of Latin or a number; None if it does not fit."""
    toks = TOKEN.findall(zh)
    letters, tones = [], []
    for ch in py.lower():
        d = unicodedata.normalize('NFD', ch)
        b = unicodedata.normalize('NFC', ''.join(c for c in d if c not in MARKS))
        letters.append(b if b.isalnum() else '|'); tones.append(next((MARKS[c] for c in d if c in MARKS), 0))
    s, ok = ''.join(letters), [known(t) if HAN.match(t) else set() for t in toks]

    @lru_cache(None)
    def go(i, k):
        while i < len(s) and s[i] == '|':
            i += 1
        if k == len(toks):
            return (0, ()) if i == len(s) else None
        best = None
        if not HAN.match(toks[k]):
            m = re.compile(r'\|*'.join(map(re.escape, toks[k].lower()))).match(s, i)      # K T V, 1 0 1
            r = m and go(m.end(), k + 1)
            return r and (r[0], ((toks[k].lower(), 0),) + r[1])
        for j in range(i + 1, min(len(s), i + 6) + 1):
            piece, m = s[i:j], [t for t in tones[i:j] if t]
            if '|' in piece or not piece.isalpha() or len(m) > 1 or not (split(piece) or piece == 'r' and toks[k] == '兒'):
                continue
            r = go(j, k + 1)
            if r:
                got = (r[0] + (piece in ok[k]), ((piece, m[0] if m else 5),) + r[1])
                if best is None or got[0] > best[0]:
                    best = got
        return best
    r = go(0, 0)
    return r and [tuple(x) for x in r[1]]


class Key:
    """The course's readings: words of two characters and more, and characters that Taiwan always reads its own way."""
    def __init__(self):
        self.words, votes, clash = {}, defaultdict(Counter), set()
        for w in applib.read_data('WORDS'):
            t = w['t'].split('（')[0]
            if not all(HAN.match(c) for c in t) or '101' in w['p']:
                continue
            syl = syllables(w['p'].split('(')[0], t)
            if not syl:
                continue
            for c, x in zip(t, syl):
                votes[c][x] += 1
            if len(t) > 1:
                if t in self.words and self.words[t] != syl:
                    clash.add(t)
                self.words[t] = syl
        for t in clash:
            del self.words[t]
        self.long = max(map(len, self.words))
        # 期: qī in the mainland, qí in every course word that has it
        self.char = {}
        for c, v in votes.items():
            ml, full = mainland(c), {x for x in v if x[1] != 5}
            if len(full) == 1 and c not in '一不':
                (r,), m = full, (ml[0][0], int(ml[0][1]))
                if m != r and r[0] == m[0] and tuple(r) not in {(a, int(b)) for a, b in heteronyms(c)}:
                    self.char[c] = (m, tuple(r))

    def fix(self, zh, syl):
        """`syl` (one a token of zh) with the course's reading put where a course word or a Taiwan character says otherwise.
        一 and 不 are left: their tone follows the next syllable."""
        toks = TOKEN.findall(zh); out = list(syl)
        # words do not run across punctuation
        spans, k = [], 0
        for part in re.split(r'[^㐀-鿿A-Za-z0-9]+', zh):
            t = TOKEN.findall(part); spans.append((k, t)); k += len(t)
        for at, t in spans:
            i = 0
            while i < len(t):
                for n in range(min(self.long, len(t) - i), 1, -1):
                    w = ''.join(t[i:i + n])
                    if w in self.words and len(self.words[w]) == n:
                        for j in range(n):
                            if t[i + j] not in '一不':
                                out[at + i + j] = tuple(self.words[w][j])
                        i += n; break
                else:
                    c, now = t[i], out[at + i]
                    if c in self.char and now == self.char[c][0]:
                        out[at + i] = self.char[c][1]
                    if c == '和' and now == ('he', 2):
                        out[at + i] = ('han', 4)
                    i += 1
        return out


def heteronyms(c):
    return {(m[1], m[2]) for r in pinyin(c, style=Style.TONE3, heteronym=True, neutral_tone_with_five=True, v_to_u=True)[0]
            for m in [re.match(r'([a-zü]+)(\d)', r.replace('v', 'ü'))] if m}


MARK = {1: '\u0304', 2: '\u0301', 3: '\u030c', 4: '\u0300', 5: ''}


def marked(s, t):
    i = s.find('a') if 'a' in s else s.find('e') if 'e' in s else s.find('o') if 'ou' in s else max(s.rfind(v) for v in 'iouü')
    return s if i < 0 else unicodedata.normalize('NFC', s[:i + 1] + MARK[t] + s[i + 1:])


# What no word list can say, judged line by line (December 2026): 得 "must" is děi and after a verb de, the particle 著 is
# zhe, 地 before a verb is de. {point: {character: its readings in the line, in order}}, for every example of the point
# that has the character, or for the one that begins with the words given.
BY_HAND = [
    ('g5-5', '這家店', '得', 'děi'), ('g6-4', '花蓮', '得', 'děi'), ('g7-3', '', '得', 'děi'), ('n15-2', '房東', '得', 'děi'),
    ('n15-4', '我不舒服', '得', 'děi'), ('n17-4', '上課', '得', 'děi'), ('n17-4', '下課', '得', 'děi'), ('n21-5', '做這個', '得', 'děi děi'),
    ('n22-2', '你得', '得', 'děi'),
    ('g5-4', '你會不會', '得', 'de'), ('g5-7', '', '得', 'de'), ('n10-1', '聽說', '得', 'de'), ('n14-5', '', '得', 'de'), ('n15-5', '安同', '得', 'de'),
    ('n15-5', '從我家', '得', 'de'), ('n17-4', '你說話', '得', 'de'), ('n17-4', '他說話', '得', 'de'), ('n17-5', '可是', '得', 'de'),
    ('n18-1', '我寫', '得', 'de'), ('n18-1', '晚飯', '得', 'de'), ('n18-1', '買得', '得', 'de'),
    ('n20-1', '喜宴', '得', 'de dé'), ('n20-1', '新娘', '得', 'de dé'), ('n20-1', '這家', '得', 'de dé'), ('n20-1', '他高興', '得', 'de dé'),
    ('g25-2', '飯廳', '得', 'de'), ('g25-2', '這個鍋子', '得', 'de'), ('g27-3', '台灣', '得', 'de'), ('g29-5', '今天', '得', 'de'),
    ('n16-3', '', '著', 'zhe'), ('n21-1', '他在踢', '著', 'zhe zhe'), ('n22-4', '她拿著', '著', 'zhe'),
    ('n17-5', '很多人', '地', 'de'), ('n17-5', '我們要去', '地', 'de'), ('n17-5', '可是', '地', 'de'),
    ('n17-5', '漂亮', '漂', 'piào piào piào'), ('g3-7', '你常聽', '教', 'jiāo'), ('n12-4', '好學', '好', 'hǎo hǎo hǎo hǎo hǎo'),
]


def by_hand(point, zh, syl):
    toks, out = TOKEN.findall(zh), list(syl)
    for pt, begins, c, says in BY_HAND:
        if pt != point or not zh.startswith(begins) or c not in toks:
            continue
        at, says = [i for i, t in enumerate(toks) if t == c], says.split()
        assert len(at) == len(says), (point, zh, c, says)
        for i, r in zip(at, says):
            d = unicodedata.normalize('NFD', r)
            out[i] = (unicodedata.normalize('NFC', ''.join(x for x in d if x not in MARKS)), next((MARKS[x] for x in d if x in MARKS), 5))
    return out


def main():
    key, G = Key(), applib.read_data('GRAMMAR')
    print('characters Taiwan reads its own way:', ' '.join(f'{c} {marked(*a)}→{marked(*b)}' for c, (a, b) in key.char.items()))
    n = lines = 0; stuck = []; count = Counter()
    for l, points in G.items():
        for p in points:
            for s in p['s']:
                if not s.get('py'):
                    continue
                syl = cut(s['py'], s['zh'])
                if not syl:
                    stuck.append((p['id'], s['zh'], s['py'])); continue
                new = by_hand(p['id'], s['zh'], key.fix(s['zh'], syl))
                if new == syl:
                    continue
                # only the changed syllables are rewritten, in place, so that the line keeps its spacing and capitals
                old, pos, out = unicodedata.normalize('NFC', s['py']), 0, ''
                low = old.lower(); what = []
                for c, a, b in zip(TOKEN.findall(s['zh']), syl, new):
                    if not HAN.match(c):
                        m = re.compile(r'\s*'.join(map(re.escape, a[0]))).search(low, pos); out += old[pos:m.end()]; pos = m.end(); continue
                    m = marked(*a); i = low.index(m, pos); w = marked(*b)
                    out += old[pos:i] + (w[:1].upper() + w[1:] if old[i].isupper() else w); pos = i + len(m)
                    if a != b:
                        what.append(f'{c} {m}→{w}'); count[f'{c} {m}→{w}'] += 1
                s['py'] = out + old[pos:]
                n += len(what); lines += 1
                print(p['id'], s['zh'], '·', ', '.join(what))
    print(f'\n{n} syllables in {lines} lines;', ', '.join(f'{k} ×{v}' for k, v in count.most_common()))
    print('pinyin that does not fit its characters:', stuck or 'none')
    if '--write' in sys.argv:
        applib.write_data('GRAMMAR', G); print('written to data/grammar.js')


if __name__ == '__main__':
    main()
