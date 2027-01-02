#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Check the Stories against the vocabulary learned so far, and install them into data/readings.js.

    python3 tools/check_reading.py                    # report only
    python3 tools/check_reading.py --write            # also (re)write the READINGS line of data/readings.js
    python3 tools/check_reading.py --brief 3.5        # what a writer of Book 3 Lesson 5 needs: words, patterns, characters
    python3 tools/check_reading.py --only 3.5         # the report for one lesson only
    python3 tools/check_reading.py --taps 3.5         # what a tap on every piece of that lesson's new texts says
    python3 tools/check_reading.py --old 3.5          # the same for the lesson's short stories (lines: story-words.txt)
    python3 tools/check_reading.py --file <draft>     # read this file in place of the lesson's own (a draft anywhere)
    python3 tools/check_reading.py --out <file.json>  # what would be installed, for a look at a draft in the app

Two sources. tools/content/reading_passages.py has the short stories of v43 to v110, one paragraph each; they are
installed first and byte for byte as they were, because what he has read is kept by place in the list. The longer
pieces of v130 on are in tools/content/readings/B<book>-L<lesson>.txt (00-format.txt there says how a file is written)
and go after them.

A text for Book B Lesson L may use only characters that appear in some word up to that lesson (numerals are free).

For the longer pieces the tool also fails when: a word of the lesson is in none of them, or fewer than half are in
two; a pattern of the lesson is in fewer than two; a piece has fewer than four earlier patterns; the words given for a
pattern do not stand in the text; the Chinese and the English have different numbers of paragraphs; a piece is too
short or too long; the kinds are not the four (Book 2: five) the brief asks for; a question has not four choices and
one right answer. Words are counted as the app cuts the text (tools/rdseg.mjs runs rdSegment itself): a word of one
character, a word written like another one and a verb that comes apart count only where a `w:` line names the place.

What a tap says where the word list would say the wrong thing: for the old stories in tools/content/story-words.txt
under `## B3 L9 title`, for the longer pieces in `tap:` lines under the piece, and for a piece of two characters or
more that always means the same, once, under `## everywhere` in story-words.txt (used for the longer pieces only, where
it stands on the app's own word boundaries and no line of the piece's own covers the place). Each is checked (it stands
in the text, a syllable for each character, no two overlap) and goes into the passage as own: [start, length, pinyin,
meaning, and 1 when the app has an entry for the whole piece, 2 when no voice may say it, 3 for both].

Which word a place is, where the app's cut cannot tell, goes into the passage as lw: [start, word id] (that word and no
other) or [start, ''] (none of the lesson's): a word of one character or written like another where a `w:` line names
the place, and not where a `tap:` line covers it unnamed; every part of a word that stands split; and the word of an
earlier lesson that a line names in its fourth field (`word B3 L1`). In a short story, which has no `w:` lines, the
fourth field also says `other word` or `word Vs`.
"""
import argparse, importlib.util, json, re, signal, subprocess, sys
from collections import defaultdict
from pathlib import Path

import applib
from check_usage import split_syllables

ROOT = Path(__file__).resolve().parent.parent
DIR = ROOT / 'tools' / 'content' / 'readings'
NUMERALS = '零一二三四五六七八九十百千萬兩'   # counting is taught early, but the numbers are not all listed as words
HAN = re.compile(r'[㐀-鿿]')
# the kinds a lesson's pieces are: one story, one essay, one that one really reads, one free choice; Book 2 also a scene
REAL = {'message', 'letter', 'post', 'review', 'diary', 'article', 'notice'}
KINDS = {'story', 'essay', 'scene', 'interview', 'speech', 'guide', 'profile', 'tale'} | REAL
# the textbook's people and the people of history: a name is not a word to read in a text, and is asked of no piece
PEOPLE = set('陳月美 李明華 王開文 張怡君 馬安同 田中誠一 白如玉 林 美美 高美玲 黃 李東健 馬丁 林愛麗 安德思 羅珊蒂 何雅婷 陳敏萱 高橋健太 鈴木 '
             '李文彥 美真 家華 吳寶春 愛林 鄭成功 蔣介石'.split())


def limits(book, lesson):
    """The fewest and the most characters of a longer piece."""
    return (350, 500) if book == 3 else (220, 320) if lesson <= 5 else (280, 400)


def head(w):
    return re.split(r'（| \+ ', w['t'])[0]


def bracketed(s):
    """'[既然]你喜歡，[就]穿' → ('既然你喜歡，就穿', [(0, 2), (6, 1)]); with no brackets the whole is the one piece."""
    out, at, plain = [], 0, ''
    for part in re.split(r'(\[[^\[\]]+\])', s):
        if part.startswith('['):
            out.append((len(plain), len(part) - 2)); plain += part[1:-1]
        else:
            plain += part
    if '[' in plain or ']' in plain:
        return None, None
    return plain, out or [(0, len(plain))]


def tap_row(line):
    """A tap line → (words around, start in them, piece, pinyin, meaning, notes), or a string saying what is wrong."""
    f = [x.strip() for x in line.split('|')]
    m = re.fullmatch(r'([^\[\]]*)\[([^\[\]]+)\]([^\[\]]*)', f[0])
    notes = set(re.split(r', *', f.pop())) if len(f) == 4 else set()
    if len(f) != 3 or not all(f) or ('[' in f[0] and not m) or any(n not in ('no entry', 'no voice', 'other word') and not re.fullmatch(r'word (B\d+ L\d+( \S+)?|\S+)', n) for n in notes):
        return line
    around, start, piece = (m[1] + m[2] + m[3], len(m[1]), m[2]) if m else (f[0], 0, f[0])
    want = len(HAN.findall(piece))
    count = sum(next((n for n in range(1, want + 1) if split_syllables(run, n)), 99) for run in f[1].split())
    if count != want:
        return f'{piece} has {want} characters and "{f[1]}" {count} syllables'
    return (around, start, piece, f[1], f[2], notes)


def story_words(path):
    """{(book, lesson, title): [tap rows]}, the rows under `## everywhere`, and what is wrong with the file."""
    out, bad, at, every = {}, [], None, []
    for k, line in enumerate(path.read_text(encoding='utf-8').split('\n'), 1):
        if line.strip() == '## everywhere':
            at = every
        elif m := re.match(r'## B(\d+) L(\d+) (.+)$', line):
            at = out.setdefault((int(m[1]), int(m[2]), m[3].strip()), [])
        elif line.strip() and not line.startswith('#'):
            row = tap_row(line) if at is not None else line
            if isinstance(row, str):
                bad.append(f'line {k}: {row}'); continue
            if at is every and len(row[0]) < 2:
                bad.append(f'line {k}: {row[0]} is one character: under "## everywhere" a piece has two or more'); continue
            at.append(row)
    return out, every, bad


def entries(WORDS):
    """{a word: the readings its entry in the app has}, of the course and of the dictionary's word list."""
    out = {}
    for w in WORDS:
        out.setdefault(head(w), []).append(w['p'])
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


def told_word(note, piece, WORDS, books, ln):
    """`word B3 L1` or `word B3 L1 N` on a line → the course word written like the piece that that lesson teaches (an
    earlier lesson than the text's: 分 "marks" is the 分 of Book 3 Lesson 1, not the 分 "minute" of Book 1), or a
    string saying what is wrong."""
    m = re.fullmatch(r'word B(\d+) L(\d+)(?: (\S+))?', note)
    l = books.get(int(m[1]), 10 ** 6) + int(m[2]) - 1
    ws = [w for w in WORDS if head(w) == piece and w['l'] == l and (not m[3] or w.get('pos') == m[3])]
    if l >= ln:
        return f'{piece}: "{note}" names this lesson or a later one; a word of an earlier lesson is meant (this lesson\'s own: a w: line, or "word Vs" in a short story)'
    if len(ws) != 1:
        return f'{piece}: "{note}" names {len(ws)} words' + (': add the part of speech, ' + ' or '.join(f'"{note} {w.get("pos")}"' for w in ws) if ws else '')
    return ws[0]


def which_word(zh, rows, mine, WORDS, books, ln, short=True):
    """The places where a line's fourth field says which word stands there → [[start, word id or '']] as the app takes
    it (lw), and what does not fit. `word B3 L1`: the course word of that earlier lesson (in any text). In a short
    story, which has no w: lines, also `other word`: none of the lesson's, though one is written so (開了自己的店 in
    the lesson that teaches 開 "to turn on"), and `word Vs`: the lesson's word of that part of speech (亂 the state
    verb, not the adverb)."""
    lw, bad = [], []
    for around, start, piece, py, en, notes in rows:
        note = next((n for n in notes if n == 'other word' or n.startswith('word ')), None)
        if not note:
            continue
        if re.match(r'word B\d+ L\d+', note):
            w = told_word(note, piece, WORDS, books, ln)
            if isinstance(w, str):
                bad.append(w); continue
        elif not short:
            bad.append(f'{piece}: "{note}" is for the short stories: in a longer piece a w: line names the place'); continue
        else:
            ws = [w for w in mine if head(w) == piece]
            w = next((w for w in ws if note == 'word ' + (w.get('pos') or '')), None)
            if not ws:
                bad.append(f'{piece}: "{note}" says nothing, {piece} is no word of this lesson'); continue
            if note != 'other word' and not w:
                bad.append(f"{piece}: \"{note}\" names none of the lesson's {piece} ({', '.join(x.get('pos') or '?' for x in ws)})"); continue
        lw += [[m.start() + start, w['id'] if w else ''] for m in re.finditer(f'(?={re.escape(around)})', zh)]
    return sorted(lw), bad


def cut(texts):
    """Each text cut as the app cuts it: [(zh, ln, own)] → [[{t, p?, id?, l?, py?, m?, ws?, o?}]]."""
    if not texts:
        return []
    r = subprocess.run(['node', str(ROOT / 'tools' / 'rdseg.mjs')], input=json.dumps([dict(zh=z, ln=l, own=o or []) for z, l, o in texts]),
                       capture_output=True, text=True)
    if r.returncode:
        sys.exit('tools/rdseg.mjs: ' + r.stderr.strip())
    return json.loads(r.stdout)


def everywhere(zh, ln, natural, own, rows, known, byid):
    """The places of the rows under `## everywhere` in one piece: on the app's own word boundaries, under no line of
    the piece's own, and never around a word of the piece's own lesson (that one stays a word of its own)."""
    starts, at = {}, 0
    for s in natural:
        starts[at] = s; at += len(s['t'])
    taken = [(o[0], o[0] + o[1]) for o in own]
    bare = lambda x: re.sub(r"[\s'’]", '', x).lower()
    out = []
    for around, start, piece, py, en, notes in sorted(rows, key=lambda r: -len(r[0])):
        for m in re.finditer(f'(?={re.escape(around)})', zh):
            a, b = m.start() + start, m.start() + start + len(piece)
            if a not in starts or (b not in starts and b != len(zh)) or any(a < y and x < b for x, y in taken):
                continue
            inside, k = [], a
            while k < b:
                inside.append(starts[k]); k += len(starts[k]['t'])
            for s in inside:
                if s.get('id'):
                    s['all'] = [byid[i] for i in s.get('ws') or [s['id']]]
            if any(s.get('l') == ln and s['t'] != piece for s in inside):
                continue
            # a word the course has taught by now, read as the row reads it: the word list says it, with its lesson,
            # and he can put it on the hard list (兒子 was an everyday word in Lesson 5 and is a word of Lesson 8)
            if len(inside) == 1 and inside[0].get('id') and any(bare(r) == bare(py) for w in inside[0]['all'] for r in w['p'].split('/')):
                continue
            one, _ = place(zh[a:b], [(piece, 0, piece, py, en, notes)], known)
            out.append([a] + one[0][1:]); taken.append((a, b))
    return out


def parse_lesson(path):
    """A lesson's file of longer pieces → (book, lesson, [piece], what is wrong with how it is written)."""
    book = lesson = None
    pieces, bad, cur, block = [], [], None, None
    for k, raw in enumerate(path.read_text(encoding='utf-8').split('\n'), 1):
        line = raw.strip()
        if m := re.match(r'# lesson: B(\d+) L(\d+)$', line):
            book, lesson = int(m[1]), int(m[2]); continue
        if not line or line.startswith('#'):
            continue
        if line.startswith('== '):
            f = [x.strip() for x in line[3:].split('|')]
            if len(f) != 3 or not all(f):
                bad.append(f'line {k}: a piece opens with "== title | English title | kind"'); cur = None; continue
            cur = dict(t=f[0], en=f[1], kind=f[2], zh=[], tr=[], g=[], w=[], taps=[], q=[], turn=None, line=k); pieces.append(cur); block = None
            continue
        if cur is None:
            bad.append(f'line {k}: text before the first piece'); continue
        if line in ('zh:', 'tr:'):
            block = line[:2]; continue
        m = re.match(r'(g|w|tap|q|turn): *(.*)$', line)
        if not m:
            if block:
                cur[block].append(line)
            else:
                bad.append(f'line {k}: {line[:30]}… belongs to no part of the piece')
            continue
        block, key, rest = None, m[1], m[2]
        f = [x.strip() for x in rest.split('|')]
        if key in ('g', 'w'):
            plain, spans = bracketed(f[1]) if len(f) in ((2, 3) if key == 'w' else (2,)) else (None, None)
            if not plain or not f[0]:
                bad.append(f'line {k}: "{key}: {"pattern id" if key == "g" else "word"} | the words around it, the piece [in brackets]"'); continue
            cur[key].append((f[0], plain, spans, k) + ((f[2] if len(f) == 3 else '',) if key == 'w' else ()))
        elif key == 'tap':
            row = tap_row(rest)
            if isinstance(row, str):
                bad.append(f'line {k}: tap: {row}'); continue
            cur['taps'].append(row)
        elif key == 'q':
            right = [i for i, c in enumerate(f[2:]) if c.startswith('*')]
            if len(f) != 6 or not all(f) or len(right) != 1 or len({c.lstrip('*') for c in f[2:]}) != 4:
                bad.append(f'line {k}: "q: the question | in English | four different choices, the right one with *"'); continue
            cur['q'].append((f[0], f[1], [c.lstrip('*').strip() for c in f[2:]], right[0]))
        elif key == 'turn':
            if len(f) != 2 or not all(f):
                bad.append(f'line {k}: "turn: pattern id | what to say, in English"'); continue
            cur['turn'] = (f[0], f[1])
    if book is None:
        bad.append('no "# lesson: B3 L5" line')
    return book, lesson, pieces, bad


def bracket(plain, spans):
    """('家裡就亂了', [(3, 1)]) → '家裡就[亂]了', as a line writes it."""
    out, at = '', 0
    for a, n in spans:
        out += plain[at:a] + '[' + plain[a:a + n] + ']'; at = a + n
    return out + plain[at:]


def spans_in(zh, plain, spans):
    return [[[m.start() + a, n] for a, n in spans] for m in re.finditer(f'(?={re.escape(plain)})', zh)]


def gloss(s, label):
    """What a tap on a piece says, as the screen words it. In --taps, ★ marks a word of the lesson (underlined, counted)
    and ☆ a place where a word of the lesson is written but another sense is meant (not underlined, not counted)."""
    if s.get('o'):
        return (f"{s['o']['p']} · {s['o']['m']} · here" + (f" · {label(s['all'][0]['l'])} ({s['all'][0]['t']})" if s.get('all') else '')
                + (' · [entry]' if s['o'].get('e') else '') + (' · [no voice]' if s['o'].get('q') else ''))
    if s.get('id'):
        return ' / '.join(f"{w['p']} · {w['m']} · {label(w['l'])}" for w in s['all'])
    return 'an everyday word, not in the course’s word lists (its dictionary entry)' if len(s['t']) > 1 else 'a character you know from other words (nothing more is said)'


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--write', action='store_true')
    ap.add_argument('--brief', metavar='B.L')
    ap.add_argument('--only', metavar='B.L')
    ap.add_argument('--taps', metavar='B.L')
    ap.add_argument('--old', metavar='B.L')
    ap.add_argument('--words', action='append', default=[], help='a draft of story-words lines, read beside tools/content/story-words.txt')
    ap.add_argument('--file', action='append', default=[], help='a draft to read in place of its lesson\'s own file')
    ap.add_argument('--out', metavar='JSON', help='write what would be installed to this file (for a look at a draft in the app)')
    a = ap.parse_args()
    WORDS = applib.read_data('WORDS')
    GRAMMAR = applib.read_data('GRAMMAR')
    byid = {w['id']: w for w in WORDS}
    books = {b['n']: b['first'] for b in applib.books()}
    label = lambda l: next(f'Book {b} · Lesson {l - f + 1}' for b, f in sorted(books.items(), reverse=True) if l >= f)
    point = {p['id']: (int(l), p) for l, ps in GRAMMAR.items() for p in ps}
    spec = importlib.util.spec_from_file_location('r', ROOT / 'tools' / 'content' / 'reading_passages.py')
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    known_at = lambda ln: {c for w in WORDS if w['l'] <= ln for c in HAN.findall(w['t'])} | set(NUMERALS)
    lesson_words = lambda ln: [w for w in WORDS if w['l'] == ln and head(w) not in PEOPLE]
    alike = lambda w, ln: sum(1 for x in WORDS if x['l'] <= ln and head(x) == head(w)) > 1
    slots = lambda w: bool(re.search('[A-Z]', head(w)) and HAN.search(head(w)))               # X分之Y: letters stand for what is said
    named = lambda w, ln: len(HAN.findall(head(w))) == 1 or alike(w, ln) or slots(w)           # counted only where a w: line names the place

    if a.brief:
        b, l = map(int, a.brief.split('.')); ln = books[b] + l - 1; lo, hi = limits(b, l)
        print(f'Book {b} Lesson {l}: {len(lesson_words(ln))} words to place. A piece has {lo} to {hi} characters in 3 to 6 paragraphs.\n')
        print('THE WORDS (★ = counted only where a "w:" line names the place: one character, or written like another word;\n'
              '           two ★ words alike with one reading: "w: 亂 | 家裡就[亂]了 | Vs"; a word with a letter in it: "w: X分之Y | 超過[百分之五]")')
        for w in lesson_words(ln):
            print(f"  {'★' if named(w, ln) else ' '} {head(w)}\t{w.get('pos') or 'name'}\t{w['p']}\t{w['m']}")
        print('\nTHE PATTERNS OF THIS LESSON (each in at least two pieces)')
        for p in GRAMMAR.get(str(ln), []):
            print(f"  {p['id']}\t{p['t']}\t{p.get('pat', '')}")
        print('\nEARLIER PATTERNS (at least four in each piece; the nearer the lesson, the better)')
        for k in sorted((int(k) for k in GRAMMAR if int(k) < ln), reverse=True):
            print(f'  {label(k)}: ' + ' ; '.join(f"{p['id']} {p['t'].split(' · ')[0]}" for p in GRAMMAR[str(k)]))
        print('\nTEXTS THIS LESSON ALREADY HAS (no plot twice)')
        for p in mod.R.get((b, l), []):
            print(f"  story: {p['t']} ({p['en']}): {p['tr'][:150]}…")
        lf = ROOT / 'tools' / 'content' / 'listening' / f'B{b}-L{l}.txt'
        if lf.exists():
            for m in re.finditer(r'^== \S+ \| (\w+) \| (.+)$', lf.read_text(encoding='utf-8'), re.M):
                print(f'  listening {m[1]}: {m[2]}')
        new = sorted({c for w in WORDS if w['l'] == ln for c in HAN.findall(w['t'])} - known_at(ln - 1))
        print(f'\nCHARACTERS: {len(known_at(ln))} may be used (numerals besides). New in this lesson: ' + ''.join(new))
        print('All of them:\n' + ''.join(sorted(known_at(ln) - set(NUMERALS))))
        # the everyday characters a writer reaches for and may not use yet: those of the commonest words of Taiwan's
        # own word levels (data/levels.js, bands 1 to 4) that the course has not reached by this lesson
        ok, out = known_at(ln) | set(NUMERALS), {}
        for row in applib.read_data('LEVELS')['L']:
            t, _, band, rank = row.split('|')[:4]
            if int(band) <= 4:
                for c in t:
                    if '\u4e00' <= c <= '\u9fff' and c not in ok:
                        out[c] = min(out.get(c, 10 ** 9), int(rank or 10 ** 9))
        print(f'\nNOT YET ALLOWED, though everyday ({len(out)}, the commonest first). Plan around them: a plot that needs one '
              'of these needs another plot.\n' + ''.join(sorted(out, key=lambda c: (out[c], c))))
        return

    # the longer pieces, a file a lesson; a draft given with --file stands in for its lesson's own
    files = {}
    only = tuple(map(int, (a.only or a.taps or a.old).split('.'))) if (a.only or a.taps or a.old) else None
    for path in sorted(DIR.glob('B*-L*.txt')) + [Path(f) for f in a.file]:
        # with --only or --taps another lesson's file is not opened: its writer may be in the middle of it
        m = re.match(r'B(\d+)-L(\d+)\.txt$', path.name)
        if only and m and (int(m.group(1)), int(m.group(2))) != only:
            continue
        # a lesson is installed, and checked with the others, once the editor has put "# status: ready" in its file:
        # until then it is being written or read, and only --only and --taps open it
        if not only and path not in [Path(f) for f in a.file] and not re.search(r'^# status: ready$', path.read_text(encoding='utf-8'), re.M):
            print(f'· {path.name}: being written or read (no "# status: ready" line): not checked here, not installed')
            continue
        book, lesson, pieces, off = parse_lesson(path)
        files[(book, lesson)] = (path, pieces, off)

    out, bad = {}, 0
    known_words = entries(WORDS)
    words, every, wrong = story_words(ROOT / 'tools' / 'content' / 'story-words.txt')
    for f in a.words:                                   # a draft beside the file: its stories' lines, checked the same way
        more, _, off = story_words(Path(f))
        words.update(more); wrong += [f'{Path(f).name}, {x}' for x in off]
    todo = []                                           # (book, lesson, ln, piece) of every longer piece
    olds = []                                           # --old: (ln, story, its own places) of the lesson asked for
    shorts = []                                         # (book, lesson, ln, story, its own places) of every short story with lines
    for book, lesson in sorted(set(mod.R) | {k for k in files if k[0]}):
        ln = books[book] + lesson - 1
        known = known_at(ln)
        new_words = [w['t'].split('（')[0] for w in WORDS if w['l'] == ln]
        show = not only or only == (book, lesson)
        for p in mod.R.get((book, lesson), []):
            unknown = sorted({c for c in HAN.findall(p['zh']) if c not in known})
            used = [t for t in new_words if t in p['zh']]
            flag = '✗' if unknown else '✓'
            if show and not a.taps and not a.old:
                print(f"{flag} B{book} L{lesson} 「{p['t']}」 {len(HAN.findall(p['zh']))} characters · {len(used)} of the lesson's {len(new_words)} new words"
                      + (f" · NOT YET LEARNED: {''.join(unknown)}" if unknown else ''))
            bad += bool(unknown)
            rows = words.pop((book, lesson, p['t']), [])
            own, off = place(p['zh'], rows, known_words)
            lw, off2 = which_word(p['zh'], rows, lesson_words(ln), WORDS, books, ln)
            wrong += [f"B{book} L{lesson} 「{p['t']}」: {x}" for x in off + off2]
            out.setdefault(str(ln), []).append(dict(t=p['t'], en=p['en'], zh=p['zh'], tr=p['tr'], **({'own': own} if own else {}), **({'lw': lw} if lw else {})))
            if own:
                shorts.append((book, lesson, ln, p, own))
            if a.old and show:
                olds.append((ln, p, own, dict(lw)))
        path, pieces, off = files.get((book, lesson), (None, [], []))
        wrong += [f'{path.name}, {x}' for x in off]
        titles = [p['t'] for p in mod.R.get((book, lesson), [])]
        for p in pieces:
            if p['t'] in titles:
                wrong.append(f"B{book} L{lesson}: two texts are called 「{p['t']}」")
            titles.append(p['t'])
            p['text'] = '\n'.join(p['zh'])
            p['own'], off = place(p['text'], p['taps'], known_words)
            p['told'], off2 = which_word(p['text'], p['taps'], [], WORDS, books, ln, short=False)
            wrong += [f"B{book} L{lesson} 「{p['t']}」: {x}" for x in off + off2]
            todo.append((book, lesson, ln, p))
    wrong += [f'B{b} L{l} 「{t}」 is no story' for b, l, t in words]
    # every line of a short story stands in the app: a bare line also matches inside a longer word of the course
    # (設計 in 服裝設計), where the app never looks, and the story would carry a place nobody can tap
    for (book, lesson, ln, p, own), segs in zip(shorts, cut([(p['zh'], ln, own) for _, _, ln, p, own in shorts])):
        stand, k = set(), 0
        for s in segs:
            if s.get('o'):
                stand.add(k)
            k += len(s['t'])
        wrong += [f"B{book} L{lesson} 「{p['t']}」: {p['zh'][o[0]:o[0] + o[1]]} in …{p['zh'][max(0, o[0] - 4):o[0] + o[1] + 3]}… lies inside a longer word of the course, "
                  f"where the app never looks: bracket the line in the places that are meant" for o in own if o[0] not in stand]
    if a.old:
        for (ln, p, own, lw), segs in zip(olds, cut([(p['zh'], ln, own) for ln, p, own, lw in olds])):
            print(f"\n=== 「{p['t']}」 ({p['en']}) ===\n\n{p['zh']}\n\n{p['tr']}\n")
            at = 0
            for s in segs:
                if s.get('id'):
                    s['all'] = [byid[lw[at]]] if lw.get(at) else [byid[i] for i in s.get('ws') or [s['id']]]
                if not s.get('p'):
                    # ☆: a word of the lesson is written there and a line says it is another word (not underlined)
                    print(f"  {'☆' if lw.get(at) == '' else '★' if any(w['l'] == ln for w in s.get('all', [])) else ' '} {s['t']}\t{gloss(s, label)}"
                          + (f"  [the lesson's {s['all'][0].get('pos')}]" if lw.get(at) else ''))
                at += len(s['t'])
        for x in wrong:
            print('✗ story-words, ' + x)
        return

    # cut as the app cuts: once as the word list has it (for the rows under "## everywhere"), once as it will be shown
    natural = cut([(p['text'], ln, None) for _, _, ln, p in todo])
    for (book, lesson, ln, p), nat in zip(todo, natural):
        p['own'] = sorted(p['own'] + everywhere(p['text'], ln, nat, p['own'], every, known_words, byid))
    final = cut([(p['text'], ln, p['own']) for _, _, ln, p in todo])

    by_lesson = defaultdict(list)
    for (book, lesson, ln, p), segs in zip(todo, final):
        by_lesson[(book, lesson, ln)].append(p)
        for s in segs:
            if s.get('id'):
                s['all'] = [byid[i] for i in s.get('ws') or [s['id']]]
        p['segs'] = segs
        # a line that names one character reaches every place of it, also inside a word the app keeps whole (怕 in
        # 恐怕): there the app shows the word, and the place is not carried. A line that stands nowhere is said below.
        stands, at = set(), 0
        for s in segs:
            if s.get('o'):
                stands.add(at)
            at += len(s['t'])
        lost = [o for o in p['own'] if o[0] not in stands]
        p['own'] = [o for o in p['own'] if o[0] in stands]
        kept = {(p['text'][o[0]:o[0] + o[1]], o[2], o[3]) for o in p['own']}
        p['nowhere'] = sorted({f"{p['text'][o[0]:o[0] + o[1]]} ({o[2]})" for o in lost if (p['text'][o[0]:o[0] + o[1]], o[2], o[3]) not in kept})
    for (book, lesson, ln), pieces in sorted(by_lesson.items()):
        show = not only or only == (book, lesson)
        known, lo, hi = known_at(ln), *limits(book, lesson)
        mine = lesson_words(ln)
        in_pieces = defaultdict(set)                    # word id → the pieces it is in
        pats = defaultdict(set)                         # pattern id of this lesson → the pieces it is in
        err = []
        for n, p in enumerate(pieces):
            say = lambda x: err.append(f"「{p['t']}」: {x}")
            zh = p['text']
            chars = len(HAN.findall(zh))
            unknown = sorted({c for c in HAN.findall(zh + ''.join(q[0] + ''.join(q[2]) for q in p['q'])) if c not in known})
            if unknown:
                say('NOT YET LEARNED: ' + ''.join(unknown))
            for x in p.get('nowhere', []):
                say(f'tap: {x} stands nowhere as a piece of its own: the app keeps a longer word there')
            if not lo <= chars <= hi:
                say(f'{chars} characters; a piece of this lesson has {lo} to {hi}')
            if len(p['zh']) != len(p['tr']):
                say(f"{len(p['zh'])} paragraphs of Chinese and {len(p['tr'])} of English")
            if not 3 <= len(p['zh']) <= 6:
                say(f"{len(p['zh'])} paragraphs; a piece has three to six")
            if p['kind'] not in KINDS:
                say(f"the kind {p['kind']} is none of {', '.join(sorted(KINDS))}")
            # the words of the lesson, where the app shows them
            at, start = {}, 0
            for s in p['segs']:
                at[start] = s; start += len(s['t'])
                for w in s.get('all', []):
                    if w['l'] == ln and not named(w, ln):
                        in_pieces[w['id']].add(n)
            extra, named_at = [], {}                    # named_at: {start: the word a w: line says stands there}
            parts = {}                                  # {start: the lesson's word that stands there split, or said with other words}
            for word, plain, spans, k, pos in p['w']:
                ws = [w for w in mine if head(w) == word]
                hits = spans_in(zh, plain, spans)
                if not ws:
                    say(f'w: {word} is no word of this lesson'); continue
                if not hits:
                    say(f'w: {plain} is not in the text'); continue
                # two words of the lesson written and read alike (亂 Adv, 亂 Vs): the line says which, as a third field
                if len({w.get('pos') for w in ws}) > 1 and len({re.sub(r"[\s'’]", '', w['p']) for w in ws}) < len(ws):
                    if pos not in {w.get('pos') for w in ws}:
                        say(f"w: {word} is {len(ws)} words of this lesson ({', '.join(w.get('pos') or '?' for w in ws)}): say which as a third field, \"w: {word} | {bracket(plain, spans)} | {ws[-1].get('pos')}\""); continue
                    ws = [w for w in ws if w.get('pos') == pos]
                elif pos:
                    say(f'w: {word} is one word of this lesson: the third field ({pos}) says nothing'); continue
                got = ''.join(plain[x:x + n_] for x, n_ in spans)
                w = ws[0]
                if slots(w):
                    # X分之Y: the brackets hold what is said in its place (百分之五), in one piece
                    if len(spans) > 1 or not re.fullmatch(re.sub('[A-Z]', '.+', word), got) or got == word:
                        say(f'w: the brackets around {word} hold {got}, which is not said that way'); continue
                    in_pieces[w['id']].add(n); extra.append(w['id'])
                    parts.update({h[0][0]: w['id'] for h in hits if at.get(h[0][0]) and len(at[h[0][0]]['t']) == h[0][1]})
                    continue
                if got != word:
                    say(f'w: the brackets around {word} hold {got}'); continue
                if len(spans) == 1:
                    s = at.get(hits[0][0][0])
                    ids = [x['id'] for x in (s or {}).get('all', [])]
                    w = next((x for x in ws if x['id'] in ids), None)
                    if not s or s['t'] != word or not w:
                        say(f"w: {word} in {plain} is not a word of its own there: the app cuts {s['t'] if s else 'across it'}"); continue
                    for h in hits:
                        named_at[h[0][0]] = w['id']
                in_pieces[w['id']].add(n)
                if len(spans) > 1:
                    # a word that comes apart: each half that is a piece of its own there is the lesson's word in the
                    # app too (受 and 歡迎 in 很受年輕人歡迎), and so is a line that holds it whole (化了妝). Not a half
                    # that is a word of this lesson by itself (傷 in 受了傷), and not a piece that is less than its
                    # half (不 in 貨比三家不吃虧)
                    extra.append(w['id'])
                    for h in hits:
                        end = h[-1][0] + h[-1][1]
                        for a_, n_ in h:
                            s = at.get(a_)
                            if s and (len(s['t']) == n_ or a_ == h[0][0] and a_ + len(s['t']) >= end) \
                                    and not any(x['l'] == ln for x in s.get('all', [])):
                                parts[a_] = w['id']
            p['x'] = sorted(set(extra))
            # what the app cannot see for itself (lw): a word of one character, or written like another word, is the
            # lesson's only where a w: line names the place. Named: that word and no other (亂 the state verb, not the
            # adverb; 種 zhòng, not zhǒng). Under a line that says what it means here and not named: it is not the
            # lesson's word there (我叫方小雨 in the lesson that teaches 叫 "to bark"). Neither: the word list speaks,
            # and when that is two words read differently the text must say which.
            p['lw'], p['not_mine'] = [], set()
            for a_, s in at.items():
                star = [w for w in s.get('all', []) if w['l'] == ln and named(w, ln)]
                if not star:
                    continue
                if a_ in named_at:
                    if s.get('o') or len(s['all']) > 1 or s['id'] != named_at[a_]:
                        p['lw'].append([a_, named_at[a_]])
                    s['all'] = [byid[named_at[a_]]]
                elif s.get('o'):
                    p['lw'].append([a_, '']); p['not_mine'].add(a_)
                elif len({re.sub(r"[\s'’]", '', r) for w in s['all'] for r in w['p'].split('/')}) > 1 and len(s['all']) > 1:
                    say(f"{s['t']} in …{zh[max(0, a_ - 6):a_ + 7].replace(chr(10), ' ')}… can be read " + ' or '.join(w['p'] for w in s['all'])
                        + f": name the place with a w: line if it is this lesson's word, or give it a tap: line if it is not")
            # besides: the halves of a word that comes apart, a word with a letter in it where it is said (百分之五),
            # and a line that names the course word of an earlier lesson (`word B3 L1`)
            have = {x[0] for x in p['lw']}
            for a_, wid in sorted({**dict(p['told']), **parts}.items()):
                if a_ in at and a_ not in have:
                    p['lw'].append([a_, wid]); at[a_]['all'] = [byid[wid]]
                elif a_ not in at:
                    say(f"tap: the line that names {byid[wid]['t']} ({zh[a_:a_ + 4]}…) is not a piece of its own there")
            for a_ in p['not_mine']:
                at[a_]['all'] = []
            p['lw'].sort()
            # the patterns, where they stand
            g, here, earlier = [], set(), set()
            for gid, plain, spans, k in p['g']:
                if gid not in point:
                    say(f'g: {gid} is no grammar point'); continue
                if point[gid][0] > ln:
                    say(f'g: {gid} is a pattern of a later lesson'); continue
                hits = spans_in(zh, plain, spans)
                if not hits:
                    say(f'g: {gid}: {plain} is not in the text'); continue
                g += [[gid, h] for h in hits]
                (here if point[gid][0] == ln else earlier).add(gid)
            for gid in here:
                pats[gid].add(n)
            if len(earlier) < 4:
                say(f'{len(earlier)} earlier patterns; a piece has at least four')
            p['gout'] = sorted(g, key=lambda x: x[1][0][0])
            if len(p['q']) != 2:
                say(f"{len(p['q'])} questions; a piece has two")
            if not p['turn']:
                say('no "turn:" line')
            elif p['turn'][0] not in here | earlier:
                say(f"turn: {p['turn'][0]} is not one of the piece's patterns")
            density = len({w['id'] for s_, s in at.items() if s_ not in p['not_mine'] for w in s.get('all', []) if w['l'] == ln} | set(p['x']))
            if show and not a.taps:
                print(f"{'✗' if any(e.startswith('「' + p['t'] + '」') for e in err) else '✓'} B{book} L{lesson} 「{p['t']}」 {p['kind']} · {chars} characters · {len(p['zh'])} paragraphs"
                      f" · {density} of the lesson's {len(mine)} words · patterns: {len(here)} of this lesson, {len(earlier)} earlier")
        kinds = [p['kind'] for p in pieces]
        want = 4 if book == 3 else 5
        if len(pieces) != want:
            err.append(f'{len(pieces)} pieces; the lesson has {want}')
        if len(set(kinds)) != len(kinds) or 'story' not in kinds or 'essay' not in kinds or not REAL & set(kinds) or (book == 2 and 'scene' not in kinds):
            err.append('the kinds are ' + ', '.join(kinds) + ': a lesson has a story, an essay, one that one really reads ('
                       + ', '.join(sorted(REAL)) + ')' + (', a scene' if book == 2 else '') + ' and a free choice, no kind twice')
        none = [head(w) for w in mine if not in_pieces[w['id']]]
        once = [head(w) for w in mine if len(in_pieces[w['id']]) == 1]
        twice = len(mine) - len(none) - len(once)
        if none:
            err.append(f'{len(none)} words are in no piece: ' + ' '.join(none))
        if twice * 2 < len(mine):
            err.append(f'{twice} of {len(mine)} words are in two pieces; at least half must be. In one only: ' + ' '.join(once))
        thin = [f"{p['id']} ({len(pats[p['id']])})" for p in GRAMMAR.get(str(ln), []) if len(pats[p['id']]) < 2]
        if thin:
            err.append('patterns in fewer than two pieces: ' + ', '.join(thin))
        if show and not a.taps:
            for e in err:
                print(f'✗ B{book} L{lesson} ' + e)
            if not err:
                print(f'✓ B{book} L{lesson}: every word, every pattern · {len(mine)} words, {twice} of them in two pieces or more · {len(GRAMMAR.get(str(ln), []))} patterns')
        bad += len(err)
        for p in pieces:
            out.setdefault(str(ln), []).append(dict(
                t=p['t'], en=p['en'], k=p['kind'], zh=p['text'], tr='\n'.join(p['tr']), **({'own': p['own']} if p['own'] else {}),
                g=p['gout'], **({'x': p['x']} if p['x'] else {}), **({'lw': p['lw']} if p['lw'] else {}),
                q=[[z, e, c, r] for z, e, c, r in p['q']], **({'y': list(p['turn'])} if p['turn'] else {})))
        if a.taps and show:
            for p in pieces:
                print(f"\n=== 「{p['t']}」 ===")
                pos = 0
                for para in p['zh']:
                    print('\n' + para)
                    end = pos + len(para)
                    k = 0
                    for s in p['segs']:
                        if pos <= k < end and not s.get('p') and s['t'] != '\n':
                            mark = '☆' if k in p['not_mine'] else '★' if any(w['l'] == ln for w in s.get('all', [])) else ' '
                            print(f"  {mark} {s['t']}\t{gloss(s, label)}")
                        k += len(s['t'])
                    pos = end + 1
    if a.out:
        Path(a.out).write_text(json.dumps({k: out[k] for k in sorted(out, key=int)}, ensure_ascii=False), encoding='utf-8')
    for x in wrong:
        print('✗ story-words, ' + x)
    if wrong:
        sys.exit(1)
    if bad:
        print(f'\n{bad} thing(s) to put right.')
        sys.exit(1)
    if a.write:
        if a.file or a.words:
            sys.exit('--write installs the files of the repository: not with --file or --words')
        applib.write_data('READINGS', {k: out[k] for k in sorted(out, key=int)})
        print(f'\nwrote {sum(len(v) for v in out.values())} passages to data/readings.js')


if __name__ == '__main__':
    signal.signal(signal.SIGPIPE, signal.SIG_DFL)   # piped into head: stop quietly
    main()
