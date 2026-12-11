"""His class words: every word his teacher used in class beyond the textbook's list, checked and installed.

    python3 tools/check_classwords.py           checks the files and reports their counts
    python3 tools/check_classwords.py --write   installs them into data/classwords.js (CLASSWORDS)

The files are tools/content/class/B<book>-L<lesson>-words.txt, written by his consulting session from his Notion notes
(never by the developer session, which only fills in pinyin and parts of speech; tools/content/class/README.md).
A line is eight fields separated by " | ":

    word | pinyin | meaning | group | class day | 🇹🇼 | course lesson | part of speech

Rules, enforced here:
  * the pinyin has one syllable per character (a reading the file gives is the authority and is never replaced);
  * the class day is month/day (a term runs December to February: 12/4 is 2026, 1/8 is 2027), or empty for a word
    that came with no day;
  * the course lesson is filled exactly when the word is a course word, and names that word's lesson. A course word
    is never copied: the app marks the course word instead;
  * a word is listed once across all the files (the first lesson it came up in);
  * the part of speech is one of the book's labels; "~" before it means not yet checked by a person. A course word
    takes the book's own label.

What it writes, for the app (js/classwords.js):
    CLASSWORDS = {g: [group names], s: [[zh, py, en, src]] her sentences,
                  w: [[id, word, pinyin, meaning, lesson, day, group, tw, course id, pos, [sentences]]]}
    id is the word's id in My words once it is learned, the same on every device: "uc" + lesson + "-" + a hash of its
    characters (never a counter); a course word's id is its course id and it has no My words id.
"""
import argparse
import re
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from applib import ROOT, books, data_file, read_data, write_data  # noqa: E402
from import_levels import forms_of  # noqa: E402

DIR = ROOT / 'tools' / 'content' / 'class'
POS = {'N', 'V', 'Vi', 'V-sep', 'Vs', 'Vs-attr', 'Vs-pred', 'Vs-sep', 'Vst', 'Vp', 'Vp-sep', 'Vpt', 'Vaux', 'Adv',
       'Conj', 'Prep', 'M', 'Det', 'Ptc', 'Ph'}
HAN = re.compile(r'[㐀-鿿]')
SYL = re.compile(r"[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùüǖǘǚǜ]+")
FILE = re.compile(r'^B(\d+)-L(\d+)-words\.txt$')
HEADER = ('/* CLASSWORDS — the words his teacher used in class beyond the textbook, Book 3 lesson by lesson. Installed by '
          'tools/check_classwords.py --write from tools/content/class/B*-L*-words.txt; never edit by hand. Loaded when '
          'a screen needs it (js/classwords.js), not by the page. */\n')


def fnv(s):
    """FNV-1a, 32 bits, of the UTF-8 bytes, in base 36: the id's part that comes from the characters"""
    h = 0x811c9dc5
    for b in s.encode('utf-8'):
        h ^= b
        h = (h * 0x01000193) & 0xffffffff
    out, a = '', '0123456789abcdefghijklmnopqrstuvwxyz'
    while True:
        h, r = divmod(h, 36)
        out = a[r] + out
        if not h:
            return out


def han_n(t):
    return len(HAN.findall(t))


def syllables(p):
    """pinyin syllables: tone-marked runs split where a syllable ends (xīngqí → 2); good enough to count them"""
    n = 0
    for run in SYL.findall(p.lower()):
        n += len(re.findall(r"[^aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]*[aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+(?:ng|n(?![aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])|r(?![aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]))?", run, re.I))
    return n


def day_iso(d):
    if not d:
        return ''
    m = re.match(r'^(\d{1,2})/(\d{1,2})$', d)
    if not m:
        return None
    mo, dd = int(m.group(1)), int(m.group(2))
    return f'{2026 if mo >= 8 else 2027}-{mo:02d}-{dd:02d}'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--write', action='store_true')
    a = ap.parse_args()
    bk = {b['n']: b for b in books()}
    words = read_data('WORDS')
    by_form = {}
    for w in words:
        for f in forms_of(w['t']):
            by_form.setdefault(f, w)
    lesson_of = {}
    for b in bk.values():
        for i in range(b['count']):
            lesson_of[b['first'] + i] = f'B{b["n"]} L{i + 1}'

    # her sentences, every lesson
    sents = []
    for f in sorted(DIR.glob('B*-L*.txt')):
        if not re.match(r'^B\d+-L\d+\.txt$', f.name):
            continue
        for raw in f.read_text(encoding='utf-8').split('\n'):
            if not raw.strip() or raw.startswith('#'):
                continue
            x = [y.strip() for y in raw.split(' | ')]
            if len(x) >= 6:
                sents.append([x[0], x[1], x[2], x[5]])

    problems, warns = 0, []
    groups, out, seen, ids = [], [], {}, {}
    per, unread, pos_n, pos_unchecked = Counter(), [], Counter(), Counter()
    files = sorted((f for f in DIR.glob('B*-L*-words.txt')), key=lambda f: tuple(map(int, FILE.match(f.name).groups())))
    for f in files:
        b, ln = map(int, FILE.match(f.name).groups())
        if b not in bk or not 1 <= ln <= bk[b]['count']:
            print(f'{f.name}: Book {b} has no Lesson {ln} in the course yet')
            problems += 1
            continue
        lid = bk[b]['first'] + ln - 1
        for n, raw in enumerate(f.read_text(encoding='utf-8').split('\n'), 1):
            where = f'{f.name}:{n}'
            if raw.startswith('# ?'):
                unread.append(f'{where}: {raw[3:].strip()}')
                continue
            if not raw.strip() or raw.startswith('#'):
                continue
            x = [y.strip() for y in raw.split(' | ')]
            if len(x) == 7:
                x.append('')
            if len(x) != 8:
                print(f'{where}: {len(x)} fields, not 8')
                problems += 1
                continue
            t, p, m, grp, day, tw, cl, pos = x
            if not t or not HAN.search(t):
                print(f'{where}: no word in characters')
                problems += 1
                continue
            if t in seen:
                print(f'{where}: {t} is listed already, at {seen[t]}')
                problems += 1
                continue
            seen[t] = where
            iso = day_iso(day)
            if iso is None:
                print(f'{where}: {t}: the class day "{day}" is not month/day')
                problems += 1
                continue
            if tw not in ('', '🇹🇼'):
                print(f'{where}: {t}: the sixth field is 🇹🇼 or empty, not "{tw}"')
                problems += 1
            if not m:
                print(f'{where}: {t}: no meaning')
                problems += 1
            cw = next((by_form[k] for k in forms_of(t) if k in by_form), None)
            if cw and not cl:
                warns.append(f'{where}: {t} is a course word ({lesson_of.get(cw["l"], "?")}) but its course lesson is empty: taken as the course word')
            if cl and not cw:
                print(f'{where}: {t}: the course lesson says {cl}, but the course has no such word')
                problems += 1
                continue
            if cw and cl and cl != lesson_of.get(cw['l']):
                warns.append(f'{where}: {t}: the course lesson says {cl}; the course teaches it in {lesson_of.get(cw["l"])}')
            if not p:
                if not cw:
                    print(f'{where}: {t}: no pinyin')
                    problems += 1
            elif syllables(p) != han_n(t):
                warns.append(f'{where}: {t} {p}: {syllables(p)} syllables for {han_n(t)} characters')
            label = pos.lstrip('~')
            if cw:
                label = cw.get('pos', '') or label
            elif not pos:
                warns.append(f'{where}: {t}: no part of speech yet')
            elif label not in POS:
                print(f'{where}: {t}: "{pos}" is not one of the book\'s labels')
                problems += 1
                label = ''
            if label:
                pos_n[label] += 1
                if pos.startswith('~') and not cw:
                    pos_unchecked[label] += 1
            if grp not in groups:
                groups.append(grp)
            if cw:
                wid = cw['id']
            else:
                wid = f'uc{lid}-{fnv(t)}'
                if wid in ids:
                    print(f'{where}: {t}: its id {wid} is {ids[wid]}\'s too: give one a different form')
                    problems += 1
                ids[wid] = t
            heads = [k for k in forms_of(t) if k] or [t]
            sl = [i for i, s in enumerate(sents) if any(k in s[0] for k in heads)][:6]
            out.append([wid, t, p or (cw['p'] if cw else ''), m, lid, iso, groups.index(grp), 1 if tw else 0,
                        cw['id'] if cw else '', label, sl])
            per[(b, ln, 'course' if cw else 'new')] += 1
    for w in warns:
        print('  warn:', w)
    for u in unread:
        print('  not read into the format (for Thorne):', u)
    for f in files:
        b, ln = map(int, FILE.match(f.name).groups())
        print(f'B{b} L{ln}: {per[(b, ln, "new")] + per[(b, ln, "course")]} words, {per[(b, ln, "course")]} of them course words')
    print(f'{len(out)} class words, {sum(1 for w in out if not w[8])} not in the course; {len(groups)} groups; '
          f'{sum(1 for w in out if w[10])} with one of her sentences')
    print('parts of speech:', ' · '.join(f'{k} {v}' + (f' ({pos_unchecked[k]} unchecked)' if pos_unchecked[k] else '')
                                         for k, v in pos_n.most_common()))
    if problems:
        raise SystemExit(f'{problems} problem(s): nothing written')
    if a.write:
        path = data_file('CLASSWORDS')
        if not path.exists():
            path.write_text(HEADER + 'const CLASSWORDS = {};\n', encoding='utf-8')
        write_data('CLASSWORDS', dict(g=groups, s=sents, w=out))
        print('wrote', path.relative_to(ROOT))


if __name__ == '__main__':
    main()
