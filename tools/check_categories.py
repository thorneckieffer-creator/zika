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
  f   every form the file lists by its characters (for My words); for a pos: line, also the class words and Core 1000
      gap words with that label, by their characters
and, for a category of the row "Part of speech" (row: pos, v74):
  x   'pos'
  d, e, r, t   its card: what it is, two words he knows, the rule, the mistake it prevents
  q   [[right, wrong]] the "which is right?" items, when it has them
A pos: line gathers every word with that label: course words (the book's label, or tools/content/course-pos.txt for a
word the book gives none), his class words (tools/content/class/*-words.txt, eighth field, never a course word: that
one is the course's) and the Core 1000 gap words (tools/content/core-glosses.txt, fourth field). A label marked ~ there
is not yet checked by a person; the counts of those are printed for his consulting session.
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
            cur = dict(n=line[3:].strip(), key='', words=[], pos=[], line=n, row='', card={}, quiz=[])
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
        elif field == 'row':
            cur['row'] = rest.strip()
        elif field in ('what', 'ex', 'rule', 'trap'):
            cur['card'][field] = rest.strip()
        elif field == 'quiz':
            q = [x.strip() for x in rest.split(' | ')]
            if len(q) != 2 or not all(q) or q[0] == q[1]:
                raise SystemExit(f'categories.txt:{n}: a quiz: line is "right | wrong", two different sentences')
            cur['quiz'].append(q)
        else:
            raise SystemExit(f'categories.txt:{n}: "{field}:" is not words:, pos:, key:, row:, what:, ex:, rule:, trap: or quiz:')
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
    # a label for the course words the book gives none (tools/content/course-pos.txt: id | word | ~label)
    extra, unchecked = {}, {}
    cp = ROOT / 'tools' / 'content' / 'course-pos.txt'
    if cp.exists():
        byid = {w['id']: w for w in words}
        for n, raw in enumerate(cp.read_text(encoding='utf-8').split('\n'), 1):
            if not raw.strip() or raw.startswith('#'):
                continue
            wid, t, lab = (x.strip() for x in raw.split(' | '))
            if wid not in byid or byid[wid]['t'] != t:
                raise SystemExit(f'course-pos.txt:{n}: {wid} is not the course word {t}')
            if byid[wid]['pos']:
                raise SystemExit(f'course-pos.txt:{n}: {t} has the book\'s own label {byid[wid]["pos"]}')
            extra[wid] = lab.lstrip('~')
            if lab.startswith('~'):
                unchecked[('course', extra[wid])] = unchecked.get(('course', extra[wid]), 0) + 1
    words = [dict(w, pos=w['pos'] or extra.get(w['id'], '')) for w in words]
    # his class words that are not course words, by label
    class_pos = {}
    for f in sorted((ROOT / 'tools' / 'content' / 'class').glob('B*-L*-words.txt')):
        for raw in f.read_text(encoding='utf-8').split('\n'):
            if not raw.strip() or raw.startswith('#'):
                continue
            x = [y.strip() for y in raw.split(' | ')]
            if len(x) < 8 or x[6] or not x[7]:
                continue
            lab = x[7].lstrip('~')
            class_pos.setdefault(lab, []).append(x[0])
            if x[7].startswith('~'):
                unchecked[('class', lab)] = unchecked.get(('class', lab), 0) + 1
    # the Core 1000 gap words, by label (tools/content/core-glosses.txt: forms | pinyin | meaning | ~label)
    gloss_pos = {}
    gp = ROOT / 'tools' / 'content' / 'core-glosses.txt'
    if gp.exists():
        for raw in gp.read_text(encoding='utf-8').split('\n'):
            if not raw.strip() or raw.startswith('#'):
                continue
            x = [y.strip() for y in raw.split('|')]
            if len(x) >= 4 and x[3]:
                gloss_pos[(x[0], x[1])] = x[3].lstrip('~')
                if x[3].startswith('~'):
                    unchecked[('core', x[3].lstrip('~'))] = unchecked.get(('core', x[3].lstrip('~')), 0) + 1
    poses = {w['pos'] for w in words} | set(class_pos) | set(gloss_pos.values())
    by_form = {}
    for w in words:
        for f in forms_of(w['t']):
            by_form.setdefault(f, []).append(w['id'])
    levels = read_data('LEVELS') if (ROOT / 'data' / 'levels.js').exists() else None
    core, listed, core_pos = {}, {}, {}
    if levels:
        for i, row in enumerate(levels['L']):
            forms, _py, lv, _rank, cid = row.split('|')
            if not cid and int(lv) <= 3 and (forms, _py) in gloss_pos:
                core_pos.setdefault(gloss_pos[(forms, _py)], []).append(i)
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
                print(f'categories.txt:{c["line"]}: {c["n"]}: no word has the part of speech "{p}"')
                problems += 1
            ids += [w['id'] for w in words if w['pos'] == p]
            gap += core_pos.get(p, [])
            for t in class_pos.get(p, []):
                for f in forms_of(t) or [t]:
                    if f not in forms:
                        forms.append(f)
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
        e = dict(k=key, n=c['n'], w=ids, g=gap, f=forms)
        if c['row'] == 'pos':
            if set(c['card']) != {'what', 'ex', 'rule', 'trap'}:
                print(f'categories.txt:{c["line"]}: {c["n"]}: a card needs what:, ex:, rule: and trap:')
                problems += 1
            if c['quiz'] and len(c['quiz']) < 5:
                print(f'categories.txt:{c["line"]}: {c["n"]}: a "which is right?" drill needs five quiz: lines at least')
                problems += 1
            e.update(x='pos', d=c['card'].get('what', ''), e=c['card'].get('ex', ''), r=c['card'].get('rule', ''),
                     t=c['card'].get('trap', ''))
            if c['quiz']:
                e['q'] = c['quiz']
        elif c['row']:
            print(f'categories.txt:{c["line"]}: {c["n"]}: row: is "pos" or nothing')
            problems += 1
        out.append(e)
        line = f'{c["n"]} [{key}]: {len(ids)} course words, {len(gap)} Core 1000 gap words'
        if missing:
            line += f'; not in the course or the Core 1000 ({len(missing)}): ' + ' '.join(missing)
        print(line)
    if unchecked:
        print('labels not yet checked by a person (~):')
        for src in ('class', 'core', 'course'):
            got = sorted(((k[1], v) for k, v in unchecked.items() if k[0] == src), key=lambda kv: -kv[1])
            if got:
                print(f'  {src}: ' + ' · '.join(f'{k} {v}' for k, v in got))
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
