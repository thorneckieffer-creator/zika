#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Check the parts-of-speech guide and install it into data/posguide.js (prompt 9, part 1, v78).

    python3 tools/check_posguide.py            the report: every problem, and what each card holds
    python3 tools/check_posguide.py --write    also (re)write data/posguide.js

The guide lives in tools/content/pos-guide.txt; its format is at the top of that file.

Rules, enforced here (the sentence lab's, tools/check_sentences.py, with his class words counted as met):
  * every Chinese line uses only characters he has met: the course's (every lesson in WORDS) or his class words'
    (tools/content/class/*-words.txt); numerals are allowed;
  * a card's sentence holds its target word (a splitting word's characters in order) and has English;
  * every character has a reading, the course's (tools/check_usage.py reads it), and nothing
    tools/check_register.py looks for (mainland wording, erhua) unless the course teaches the word;
  * every label of the row "Part of speech" (tools/content/categories.txt) has a card, with its three sentences,
    think, pattern, at least one wrong/right pair, test, like, unlike and rule, in that order; a card names no label
    the course does not have;
  * a frame's slots each name a label that has a card;
  * "Try 5" has at least two items: the card's quiz: lines with the label's own in categories.txt; two different
    sentences each, the right one ending in 。？！.

data/posguide.js holds one line, `const POSGUIDE = {...}`:
  f  the frames: [{t: title, s: slots, say: [{seg: [[words, slot, label]], py, en}], w: wrong, n: note}]
  c  the cards by label: {s: [[zh, py, en, target]], k: think, p: pattern, x: [[wrong, right]], t: test, l: like,
     u: unlike, r: rule, q: [[right, wrong]]}
Loaded by the app when the guide opens (js/levels.js, pgLoad), not at start-up. The tool never touches a deck."""
import argparse
import glob
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import applib  # noqa: E402
from check_usage import Reader, word_groups, NUM  # noqa: E402
from check_register import TERMS, ERHUA, LOOK  # noqa: E402

ROOT = applib.ROOT
SRC = ROOT / 'tools' / 'content' / 'pos-guide.txt'
CATS = ROOT / 'tools' / 'content' / 'categories.txt'
OUT = ROOT / 'data' / 'posguide.js'
HAN = re.compile(r'[㐀-鿿]')
READ = {'雙': 'shuāng', '突然': 'túrán'}
ORDER = ['s', 'think', 'pattern', 'wrong', 'right', 'test', 'like', 'unlike', 'rule', 'quiz']
HEADER = ('/* POSGUIDE — the parts-of-speech guide: how a sentence is built, and a card for each label. Installed by '
          'tools/check_posguide.py --write from tools/content/pos-guide.txt; never edit by hand. Loaded when the '
          'guide opens, not at start-up. */\n')


def parse(path):
    blocks, cur = [], None
    for n, raw in enumerate(path.read_text(encoding='utf-8').split('\n'), 1):
        line = raw.strip()
        if line.startswith('## '):
            cur = dict(head=line[3:].strip(), line=n, fields=[])
            blocks.append(cur)
            continue
        if not line or line.startswith('#'):
            continue
        if cur is None:
            raise SystemExit(f'pos-guide.txt:{n}: a line before the first "## " heading')
        k, _, v = line.partition(':')
        cur['fields'].append((k.strip(), v.strip(), n))
    return blocks


def cat_labels():
    """the labels of the row "Part of speech", and each one's quiz: lines, from categories.txt"""
    labels, quiz, cur, pos = [], {}, None, False
    for raw in CATS.read_text(encoding='utf-8').split('\n'):
        line = raw.strip()
        if line.startswith('## '):
            cur, pos = None, False
            continue
        k, _, v = line.partition(':')
        k, v = k.strip(), v.strip()
        if k == 'key' and v.startswith('pos-'):
            cur = v[4:]
        elif k == 'row' and v == 'pos' and cur:
            pos = True
            labels.append(cur)
        elif k == 'quiz' and pos and cur:
            quiz.setdefault(cur, []).append(v)
    return labels, quiz


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--write', action='store_true')
    a = ap.parse_args()

    WORDS = applib.read_data('WORDS')
    met = {c for w in WORDS for c in HAN.findall(w['t'])}
    course_texts = {w['t'] for w in WORDS}
    reader = Reader(WORDS)
    for f in sorted(glob.glob(str(ROOT / 'tools' / 'content' / 'class' / 'B*-words.txt'))):
        for raw in open(f, encoding='utf-8'):
            if raw.startswith('#') or '|' not in raw:
                continue
            p = [x.strip() for x in raw.split('|')]
            t = p[0]
            met.update(HAN.findall(t))
            if t and t not in reader.words and len(p) > 1 and p[1]:
                g = word_groups({'t': t, 'p': p[1]})
                if g:
                    reader.words[t] = g
    for t, p in READ.items():                      # a reading neither the course nor a class word gives on its own
        reader.words[t] = word_groups({'t': t, 'p': p})
        if len(t) == 1:
            reader.chars[t][p.lower()] += 1
    reader.maxlen = max(len(t) for t in reader.words)
    allowed = met | set(NUM)
    poses = {w.get('pos') for w in WORDS if w.get('pos')}
    labels, cat_quiz = cat_labels()

    problems = []
    bad = lambda at, msg: problems.append(f'pos-guide.txt:{at}: {msg}')

    def zh_ok(at, zh, what):
        un = sorted({c for c in HAN.findall(zh) if c not in allowed})
        if un:
            bad(at, f'{what}: characters he has not met: {" ".join(un)} — {zh}')
        for t in list(TERMS) + list(ERHUA) + list(LOOK):
            if t in zh and not any(t in ct for ct in course_texts):
                bad(at, f'{what}: register: {t} — {zh}')

    def reading(at, zh):
        py = reader.read(zh)[1]
        if py.count('?') > zh.count('？'):
            bad(at, f'a character has no reading: {py} — {zh}')
        return py

    def in_order(t, zh):
        return t in zh or bool(re.search('.*?'.join(map(re.escape, t)), zh))

    frames, cards = [], {}
    for b in parse(SRC):
        at = b['line']
        if b['head'].startswith('frame:'):
            fr = dict(t=b['head'][6:].strip(), s='', say=[], w='', n='')
            for k, v, n in b['fields']:
                if k == 'slots':
                    fr['s'] = v
                elif k == 'say':
                    seg = re.findall(r'(\S+?)\[([^:\]]+):([^\]]+)\]', v)
                    if not seg or re.sub(r'(\S+?)\[([^:\]]+):([^\]]+)\]', '', v).strip():
                        bad(n, 'a say: line is "words[slot:LABEL] words[slot:LABEL] …"')
                        continue
                    zh = ''.join(x for x, _, _ in seg)
                    zh_ok(n, zh, 'frame')
                    for _, _, lab in seg:
                        if lab not in labels:
                            bad(n, f'the slot label {lab} has no card')
                    fr['say'].append(dict(seg=[list(x) for x in seg], py=reading(n, zh + '。'), en=''))
                elif k == 'en':
                    if not fr['say'] or fr['say'][-1]['en']:
                        bad(n, 'an en: line belongs right after its say: line')
                    else:
                        fr['say'][-1]['en'] = v
                elif k == 'wrong':
                    zh_ok(n, v, 'frame')
                    fr['w'] = v
                elif k == 'note':
                    fr['n'] = v
                else:
                    bad(n, f'"{k}:" is not slots:, say:, en:, wrong: or note: in a frame')
            if not fr['s'] or not fr['say'] or not fr['n'] or any(not s['en'] for s in fr['say']):
                bad(at, f'the frame "{fr["t"]}" needs slots:, say: with its en:, and note:')
            frames.append(fr)
            continue
        lab = b['head']
        if lab not in labels:
            bad(at, f'{lab} is not a label of the row "Part of speech" in categories.txt')
            continue
        if lab not in poses:
            bad(at, f'no course word has the label {lab}')
        if lab in cards:
            bad(at, f'{lab} has two cards')
        c = dict(s=[], k='', p='', x=[], t='', l='', u='', r='', q=[])
        seen, pend = [], None
        for k, v, n in b['fields']:
            if k not in ORDER:
                bad(n, f'"{k}:" is not one of {", ".join(x + ":" for x in ORDER)}')
                continue
            if seen and ORDER.index(k) < ORDER.index(seen[-1]) and not (k == 'wrong' and seen[-1] == 'right'):
                bad(n, f'{lab}: {k}: comes before {seen[-1]}: (the order is {" · ".join(ORDER)})')
            seen.append(k)
            if k == 's':
                p = [x.strip() for x in v.split('|')]
                if len(p) != 3 or not all(p):
                    bad(n, 'an s: line is "sentence | target word | English"')
                    continue
                zh, tg, en = p
                zh_ok(n, zh, lab)
                if not in_order(tg, zh):
                    bad(n, f'its target {tg} is not in it — {zh}')
                if zh[-1:] not in '。？！':
                    bad(n, f'a sentence ends in 。？！ — {zh}')
                c['s'].append([zh, reading(n, zh), en, tg])
            elif k == 'wrong':
                zh_ok(n, v, lab)
                pend = v
            elif k == 'right':
                zh_ok(n, v, lab)
                if pend is None:
                    bad(n, 'a right: line follows its wrong: line')
                else:
                    c['x'].append([pend, v])
                    pend = None
            elif k == 'quiz':
                r, _, w = (x.strip() for x in v.partition('|'))
                if not r or not w or r == w:
                    bad(n, 'a quiz: line is "right | wrong", two different sentences')
                    continue
                zh_ok(n, r, lab + ' quiz')
                zh_ok(n, w, lab + ' quiz')
                if r[-1:] not in '。？！':
                    bad(n, f'the right sentence ends in 。？！ — {r}')
                c['q'].append([r, w])
            else:
                c[dict(think='k', pattern='p', test='t', like='l', unlike='u', rule='r')[k]] = v
        if pend is not None:
            bad(at, f'{lab}: a wrong: line without its right:')
        if len(c['s']) != 3:
            bad(at, f'{lab}: {len(c["s"])} sentences, not 3')
        miss = [x for x, y in (('think', 'k'), ('pattern', 'p'), ('test', 't'), ('like', 'l'), ('unlike', 'u'), ('rule', 'r')) if not c[y]]
        if miss or not c['x']:
            bad(at, f'{lab}: missing {", ".join(miss + ([] if c["x"] else ["wrong/right"]))}')
        if len(c['q']) + len(cat_quiz.get(lab, [])) < 2:
            bad(at, f'{lab}: "Try 5" has {len(c["q"]) + len(cat_quiz.get(lab, []))} items, wants two at least')
        cards[lab] = c
    for lab in labels:
        if lab not in cards:
            problems.append(f'pos-guide.txt: {lab} has no card')

    for lab in labels:
        c = cards.get(lab)
        if c:
            print(f'{lab}: {len(c["s"])} sentences, {len(c["x"])} trap(s), {len(c["q"]) + len(cat_quiz.get(lab, []))} for Try 5')
    print(f'{len(frames)} frames')
    if problems:
        print('\n'.join(problems))
        raise SystemExit(f'{len(problems)} problem(s): nothing written')
    if a.write:
        if not OUT.exists():
            OUT.write_text(HEADER + 'const POSGUIDE = {};\n', encoding='utf-8')
        applib.write_data('POSGUIDE', dict(f=frames, c=cards))
        print('wrote', OUT.relative_to(ROOT))


if __name__ == '__main__':
    main()
