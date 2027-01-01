"""His class words: every word his teacher used in class beyond the textbook's list, checked and installed.

    python3 tools/check_classwords.py           checks the files and reports their counts
    python3 tools/check_classwords.py --write   installs them into data/classwords.js (CLASSWORDS)

The files are tools/content/class/B<book>-L<lesson>-words.txt, written by his consulting session from his Notion notes. Their
form and the rules of a line are in tools/class_files.py, which reads them: a line that does not fit is left out and named, and the
rest goes in. Use `node tools/class_in.mjs`, which runs this with the others that need the class files.

What it writes, for the app (js/classwords.js):
    CLASSWORDS = {g: [group names], s: [[zh, py, en, src]] her sentences,
                  w: [[id, word, pinyin, meaning, lesson, day, group, tw, course id, pos, [sentences]]]}
    id is the word's id in My words once it is learned, the same on every device: "uc" + lesson + "-" + a hash of its
    characters (never a counter); a course word's id is its course id and it has no My words id.
"""
import argparse
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from applib import ROOT, data_file, read_data, write_data  # noqa: E402
from class_files import Class  # noqa: E402
from import_levels import forms_of  # noqa: E402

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


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--write', action='store_true')
    a = ap.parse_args()
    c = Class()
    sents = [[x['zh'], x['py'], x['en'], x['src']] for x in c.sentences]   # her sentences, every lesson
    groups, out, ids = [], [], {}
    had = {r[1]: r[0] for r in read_data("CLASSWORDS")["w"] if r[0].startswith('uc')}      # an id in a deck never changes, whichever lesson lists the word first
    pos_n, pos_unchecked = Counter(), Counter()
    for w in c.words:
        wid = w['cw']['id'] if w['cw'] else had.get(w['t']) or f'uc{w["L"]}-{fnv(w["t"])}'
        if wid in ids and not w['cw']:
            print(f'{w["at"]}: {w["t"]} is left out: its id {wid} is {ids[wid]}\'s too; give one a different form')
            continue
        ids[wid] = w['t']
        if w['group'] not in groups:
            groups.append(w['group'])
        if w['pos']:
            pos_n[w['pos']] += 1
            pos_unchecked[w['pos']] += not w['sure'] and not w['cw']
        heads = [k for k in forms_of(w['t']) if k] or [w['t']]
        sl = [i for i, s in enumerate(sents) if any(k in s[0] for k in heads)][:6]
        out.append([wid, w['t'], w['p'], w['m'], w['L'], w['day'], groups.index(w['group']), w['tw'],
                    w['cw']['id'] if w['cw'] else '', w['pos'], sl])
    for b, ln in sorted(c.per):
        here = [w for w in c.words if w['bl'] == (b, ln)]
        if here:
            print(f'B{b} L{ln}: {len(here)} words, {sum(1 for w in here if w["cw"])} of them course words')
    print(f'{len(out)} class words, {sum(1 for w in out if not w[8])} not in the course; {len(groups)} groups; '
          f'{sum(1 for w in out if w[10])} with one of her sentences')
    print('parts of speech:', ' · '.join(f'{k} {v}' + (f' ({pos_unchecked[k]} unchecked)' if pos_unchecked[k] else '')
                                         for k, v in pos_n.most_common()))
    if a.write:
        path = data_file('CLASSWORDS')
        if not path.exists():
            path.write_text(HEADER + 'const CLASSWORDS = {};\n', encoding='utf-8')
        write_data('CLASSWORDS', dict(g=groups, s=sents, w=out))
        print('wrote', path.relative_to(ROOT))


if __name__ == '__main__':
    main()
