#!/usr/bin/env python3
"""Applies the decided corrections of a book's words to data/words.js (WORDS):

    python3 tools/fix_words.py tools/content/book3_fixes_L1-8.txt            what would change, writes nothing
    python3 tools/fix_words.py tools/content/book3_fixes_L1-8.txt --write

One line a decision:

    word id | field | old | new | why

field is t (the word), p (pinyin), pos, m (meaning) or s (simplified; empty = the same as the word). A line whose old
and new are the same is a difference that was looked at and kept: the app stays as it is, and import_dangdai.py --check
no longer lists it. Lines starting with # are notes.

It can be run again at any time (after a rebase, after a new import): a word that already holds the new value is left
alone, and a word that holds neither the old nor the new value stops the run, because somebody else changed it.
It changes fields only. No id changes, no word moves, none is added or taken out.
"""
import argparse, sys
from pathlib import Path

import applib

FIELDS = ('t', 'p', 'pos', 'm', 's')


def read_fixes(path):
    rows, seen = [], set()
    for n, line in enumerate(Path(path).read_text(encoding='utf-8').split('\n'), 1):
        if not line.strip() or line.startswith('#'):
            continue
        f = [x.strip() for x in line.split('|')]
        if len(f) != 5 or f[1] not in FIELDS or not f[4]:
            sys.exit(f'{Path(path).name}:{n}: wants "word id | field | old | new | why" — {line}')
        if (f[0], f[1]) in seen:
            sys.exit(f'{Path(path).name}:{n}: {f[0]} · {f[1]} is decided twice')
        seen.add((f[0], f[1]))
        rows.append(dict(id=f[0], field=f[1], old=f[2], new=f[3], why=f[4], line=n))
    return rows


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('file')
    ap.add_argument('--write', action='store_true')
    a = ap.parse_args()
    words = applib.read_data('WORDS')
    order = [w['id'] for w in words]
    by_id = {w['id']: w for w in words}
    changed = kept = done = 0
    for x in read_fixes(a.file):
        w = by_id.get(x['id'])
        if not w:
            sys.exit(f'line {x["line"]}: no word {x["id"]}')
        now = w.get(x['field'], '')
        if x['old'] == x['new']:
            if now != x['old']:
                sys.exit(f'line {x["line"]}: {x["id"]} {w["t"]} · {x["field"]} is {now!r}, not {x["old"]!r} as the line says')
            kept += 1
        elif now == x['new']:
            done += 1
        elif now != x['old']:
            sys.exit(f'line {x["line"]}: {x["id"]} {w["t"]} · {x["field"]} is {now!r}, neither the old value nor the new one')
        else:
            if x['new']:
                w[x['field']] = x['new']
            elif x['field'] == 's':
                w.pop('s')
            else:
                sys.exit(f'line {x["line"]}: {x["field"]} cannot be empty')
            print(f'  {x["id"]} {w["t"]} · {x["field"]}: {now!r} → {x["new"]!r}')
            changed += 1
    assert [w['id'] for w in words] == order
    print(f'{changed} to change, {done} already so, {kept} looked at and kept.')
    if a.write and changed:
        applib.write_data('WORDS', words)
        print('wrote data/words.js. Next: the checkers of what is built from the words (docs/content.md, "Corrections").')


if __name__ == '__main__':
    main()
