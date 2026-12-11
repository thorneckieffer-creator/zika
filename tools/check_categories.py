#!/usr/bin/env python3
"""Check the categories (kinds of word) and install them into data/categories.js.

    python3 tools/check_categories.py           what each category holds, and every word it could not find
    python3 tools/check_categories.py --write   also (re)write the CATEGORIES line of data/categories.js

The categories live in tools/content/categories.txt; the format is described at the top of that file.

A category is a tag, never a copy: it holds ids of course words, places in the TBCL list (LEVELS.L, written by
tools/import_levels.py) for Core 1000 words the course does not teach, and the written forms it lists, so that the
app can find the learner's own words (My words) in it by their characters. A word listed that neither the course
nor the Core 1000 has is reported here and kept, for My words to fill.

data/categories.js holds one line, `const CATEGORIES = [...]`, one entry per category, in the file's order:
  k   the key, fixed: written from the name unless the file gives one with "key:"; never change it once shipped
  n   the name shown
  w   course word ids
  g   indices into LEVELS.L of Core 1000 gap words
  f   every form the file lists by its characters (for My words)
The tool never touches a deck."""
import argparse
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from applib import ROOT, read_data, write_data  # noqa: E402
from import_levels import forms_of  # noqa: E402

SRC = ROOT / 'tools' / 'content' / 'categories.txt'
OUT = ROOT / 'data' / 'categories.js'
HEADER = ('/* CATEGORIES — kinds of word across the course, the Core 1000 and My words: tags, never copies. Installed by '
          'tools/check_categories.py --write from tools/content/categories.txt; never edit by hand. */\n')
HAN = re.compile(r'^[㐀-鿿]+$')


def parse(text):
    cats, cur = [], None
    for n, raw in enumerate(text.split('\n'), 1):
        line = raw.strip()
        if not line or (line.startswith('#') and not line.startswith('## ')):
            continue
        if line.startswith('## '):
            cur = dict(n=line[3:].strip(), key='', words=[], pos=[], line=n)
            cats.append(cur)
            continue
        if cur is None:
            raise SystemExit(f'categories.txt:{n}: a line before the first "## Name"')
        field, _, rest = line.partition(':')
        field = field.strip()
        if field == 'words':
            cur['words'] += rest.split()
        elif field == 'pos':
            cur['pos'] += rest.split()
        elif field == 'key':
            cur['key'] = rest.strip()
        else:
            raise SystemExit(f'categories.txt:{n}: "{field}:" is not words:, pos: or key:')
    return cats


def slug(name):
    s = re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')
    return s or 'cat'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--write', action='store_true')
    a = ap.parse_args()

    cats = parse(SRC.read_text(encoding='utf-8'))
    words = read_data('WORDS')
    poses = {w['pos'] for w in words}
    by_form = {}
    for w in words:
        for f in forms_of(w['t']):
            by_form.setdefault(f, []).append(w['id'])
    levels = read_data('LEVELS') if (ROOT / 'data' / 'levels.js').exists() else None
    core, listed = {}, {}
    if levels:
        for i, row in enumerate(levels['L']):
            forms, _py, lv, _rank, cid = row.split('|')
            for f in forms.split('／'):
                if cid:              # a list form of a course word (常常 under 常): the course word
                    listed.setdefault(f, cid)
                elif int(lv) <= 3:
                    core.setdefault(f, i)
    else:
        print('data/levels.js is not written yet (python3 tools/import_levels.py --write): Core 1000 gap words are not looked up')

    problems, out, keys = 0, [], set()
    for c in cats:
        key = c['key'] or slug(c['n'])
        if key in keys:
            print(f'categories.txt:{c["line"]}: the key "{key}" is used twice; give one of them "key:"')
            problems += 1
        keys.add(key)
        ids, gap, forms, missing = [], [], [], []
        for p in c['pos']:
            if p not in poses:
                print(f'categories.txt:{c["line"]}: {c["n"]}: no course word has the part of speech "{p}"')
                problems += 1
            ids += [w['id'] for w in words if w['pos'] == p]
        for t in c['words']:
            if not HAN.match(t):
                print(f'categories.txt:{c["line"]}: {c["n"]}: "{t}" is not a word in characters')
                problems += 1
                continue
            if t in forms:
                print(f'categories.txt:{c["line"]}: {c["n"]}: {t} is listed twice')
                continue
            forms.append(t)
            if t in by_form:
                ids += by_form[t]
            elif t in listed:
                ids.append(listed[t])
            elif t in core:
                gap.append(core[t])
            else:
                missing.append(t)
        ids = list(dict.fromkeys(ids))
        gap = sorted(set(gap))
        out.append(dict(k=key, n=c['n'], w=ids, g=gap, f=forms))
        line = f'{c["n"]} [{key}]: {len(ids)} course words, {len(gap)} Core 1000 gap words'
        if missing:
            line += f'; not in the course or the Core 1000 ({len(missing)}): ' + ' '.join(missing)
        print(line)
    if problems:
        raise SystemExit(f'{problems} problem(s): nothing written')
    if a.write:
        if not levels:
            raise SystemExit('write data/levels.js first (python3 tools/import_levels.py --write)')
        if not OUT.exists():
            OUT.write_text(HEADER + 'const CATEGORIES = [];\n', encoding='utf-8')
        write_data('CATEGORIES', out)
        print('wrote', OUT.relative_to(ROOT))


if __name__ == '__main__':
    main()
