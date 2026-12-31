#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Check the reading passages against the vocabulary learned so far, and install them into data/readings.js.

    python3 tools/check_reading.py            # report only
    python3 tools/check_reading.py --write    # also (re)write the READINGS line of data/readings.js

A passage for Book B Lesson L may use only characters that appear in some word up to that lesson.
Anything else is listed so the passage can be reworded. The report also shows how many of the lesson's
own new words each passage exercises.

tools/content/story-words.txt says what a tap shows where the word list's meaning is not the one meant in that place
(開 in 開店 is not "to drive"); it is checked here (the words stand in the story, a syllable for each character, no two
overlap) and goes into the passage as own: [start, length, pinyin, meaning, and
1 when the app has an entry for the whole piece, 2 when no voice may say it, 3 for both; nothing for neither].
"""
import argparse, importlib.util, json, re, sys
from pathlib import Path

import applib
from check_usage import split_syllables

ROOT = Path(__file__).resolve().parent.parent
NUMERALS = '零一二三四五六七八九十百千萬兩'   # counting is taught early, but the numbers are not all listed as words
HAN = re.compile(r'[㐀-鿿]')


def story_words(path):
    """{(book, lesson, title): [(words around, start in them, piece, pinyin, meaning, notes)]} and what is wrong with the file."""
    out, bad, at = {}, [], None
    for k, line in enumerate(path.read_text(encoding='utf-8').split('\n'), 1):
        if m := re.match(r'## B(\d+) L(\d+) (.+)$', line):
            at = out.setdefault((int(m[1]), int(m[2]), m[3].strip()), [])
        elif line.strip() and not line.startswith('#'):
            f = [x.strip() for x in line.split('|')]
            m = re.fullmatch(r'([^\[\]]*)\[([^\[\]]+)\]([^\[\]]*)', f[0])
            notes = set(re.split(r', *', f.pop())) if len(f) == 4 else set()
            if at is None or len(f) != 3 or not all(f) or ('[' in f[0] and not m) or notes - {'no entry', 'no voice'}:
                bad.append(f'line {k}: {line}'); continue
            around, start, piece = (m[1] + m[2] + m[3], len(m[1]), m[2]) if m else (f[0], 0, f[0])
            want = len(HAN.findall(piece))
            count = sum(next((n for n in range(1, want + 1) if split_syllables(run, n)), 99) for run in f[1].split())
            if count != want:
                bad.append(f'line {k}: {piece} has {want} characters and "{f[1]}" {count} syllables')
            at.append((around, start, piece, f[1], f[2], notes))
    return out, bad


def entries(WORDS):
    """{a word: the readings its entry in the app has}, of the course and of the dictionary's word list."""
    out = {}
    for w in WORDS:
        out.setdefault(re.split(r'（| \+ ', w['t'])[0], []).append(w['p'])
    for line in (ROOT / 'assets' / 'dict.txt').read_text(encoding='utf-8').split('\n'):
        f = line.split('\t')
        if len(f) > 2:
            out.setdefault(f[0], []).append(f[1])
    return out


def place(zh, rows, known):
    """[[start, length, pinyin, meaning, 1 for an entry + 2 for no voice]] in the order of the text, and what does not fit."""
    own, bad = [], []
    bare = lambda s: re.sub(r"[\s'’]", '', s)
    for around, start, piece, py, en, notes in rows:
        same = [r for r in known.get(piece, []) if bare(r) == bare(py)]
        hits = [m.start() + start for m in re.finditer(f'(?={re.escape(around)})', zh)]
        if not hits:
            bad.append(f'{around} is not in the story')
        if 'no entry' in notes and not same:
            bad.append(f'{piece} has no entry read {py}: "no entry" says nothing')
        flag = (1 if same and len(piece) > 1 and 'no entry' not in notes else 0) + (2 if 'no voice' in notes else 0)
        own += [[h, len(piece), py, en] + ([flag] if flag else []) for h in hits]
    own.sort()
    bad += [f'{zh[a[0]:a[0] + a[1]]} and {zh[b[0]:b[0] + b[1]]} overlap' for a, b in zip(own, own[1:]) if a[0] + a[1] > b[0]]
    return own, bad


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--write', action='store_true')
    a = ap.parse_args()
    WORDS = applib.read_data('WORDS')
    books = {b['n']: b['first'] for b in applib.books()}
    spec = importlib.util.spec_from_file_location('r', ROOT / 'tools' / 'content' / 'reading_passages.py')
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)

    out, bad = {}, 0
    known_words = entries(WORDS)
    words, wrong = story_words(ROOT / 'tools' / 'content' / 'story-words.txt')
    for (book, lesson), passages in sorted(mod.R.items()):
        ln = books[book] + lesson - 1
        known = {c for w in WORDS if w['l'] <= ln for c in HAN.findall(w['t'])} | set(NUMERALS)
        new_words = [w['t'].split('（')[0] for w in WORDS if w['l'] == ln]
        for p in passages:
            unknown = sorted({c for c in HAN.findall(p['zh']) if c not in known})
            used = [t for t in new_words if t in p['zh']]
            flag = '✗' if unknown else '✓'
            print(f"{flag} B{book} L{lesson} 「{p['t']}」 {len(HAN.findall(p['zh']))} characters · {len(used)} of the lesson's {len(new_words)} new words"
                  + (f" · NOT YET LEARNED: {''.join(unknown)}" if unknown else ''))
            bad += bool(unknown)
            own, off = place(p['zh'], words.pop((book, lesson, p['t']), []), known_words)
            wrong += [f"B{book} L{lesson} 「{p['t']}」: {x}" for x in off]
            out.setdefault(str(ln), []).append(dict(t=p['t'], en=p['en'], zh=p['zh'], tr=p['tr'], **({'own': own} if own else {})))
    wrong += [f'B{b} L{l} 「{t}」 is no story' for b, l, t in words]
    for x in wrong:
        print('✗ story-words.txt, ' + x)
    if wrong:
        sys.exit(1)
    if bad:
        print(f'\n{bad} passage(s) use characters from later lessons — reword them.')
        sys.exit(1)
    if a.write:
        applib.write_data('READINGS', out)
        print(f'\nwrote {sum(len(v) for v in out.values())} passages to data/readings.js')


if __name__ == '__main__':
    main()
