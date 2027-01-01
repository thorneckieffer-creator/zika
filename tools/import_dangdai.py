#!/usr/bin/env python3
"""Import lessons into the app's data files (data/), from either of two sources:

    python3 tools/import_dangdai.py --book 3 --volume "<…/SoyongMebook/MBLCECC008>" [--dry-run]
    python3 tools/import_dangdai.py --book 3 --words tools/content/book3_words_L5-8.txt [--dry-run]
    python3 tools/import_dangdai.py --book 3 --words FILE --volume FOLDER --compare      lists the differences, writes nothing
    python3 tools/import_dangdai.py --book 3 --volume FOLDER --check                     the same, against the app's own words

--check is for lessons that are already in: every word of the source beside the word the app holds in that place (word,
reading, part of speech, meaning, simplified form), the titles, and which text each word belongs to. A difference that
tools/content/book<N>_fixes_*.txt has decided is left out; --all shows those too.

--volume reads a downloaded volume of the publisher's 當代中文 (DangDai) app. --words reads a word list typed from the
printed book (the file's own header describes its lines). Both readers hand the same rows to the same code.

Adds, for each lesson in the source that the app does not have yet:
  • the word list (new ids continuing from the current maximum, in textbook order),
  • the lesson title, and the lesson's entry in BOOKS,
  • the DLGMAP string (1 = first text, 2 = second text: dialogue and essay from Book 3 on),
  • grammar points from tools/content/book<N>_grammar.py when that file covers the lesson, with the sentences and the
    lines about other points that tools/content/grammar_more.txt adds to them. The book's grammar is
    installed from that file on every run, so a point written after its lesson was imported comes in too; a point
    already in the app keeps its id (the file's order is the ids' order, and points are only ever added at the end).

Before anything is written the rows are checked: the numbers of each word set run from 1 without a gap, every word has
a reading, a part of speech or a place in the source's own list of names, and one syllable for every character.

Only word metadata is taken from the app or the book. Dialogue, essay and example-sentence text is never copied:
grammar explanations and examples come from tools/content/, which is original writing.
Find a volume folder with:  mdfind -name ".syd" | grep SoyongMebook
"""
import argparse, glob, importlib.util, json, re, sqlite3, sys
from pathlib import Path

import applib
from check_grammar import read_more, with_more
from check_usage import Reader, word_groups

ROOT = Path(__file__).resolve().parent.parent
ZH = '一二三四五六'
HAN = re.compile(r'[㐀-鿿]')
TYPOS = {'discouont': 'discount', 'brilliant as (of': 'brilliant (of', '20％': '20%', 'lit.“': 'lit. “'}     # slips in the publisher's glosses
# Rows the app writes its own way, by the word as the source has it. A person's gloss reads "name of a man …", because
# that is how isName() (js/core.js) knows the people who are never asked in writing; and a word with a part that can be
# left out has its short form first and the other in brackets, as 師大（師範大學）: the app takes what stands before the
# bracket for the word, so "(台)斤" would be a word with no character at all.
REWORD = {
    '愛林': dict(p='Àilín', m='name of a woman'),
    '鄭成功': dict(m='name of a man, Koxinga (國姓爺), 1624–1662, who ruled Taiwan against the Manchu sovereignty'),
    '蔣介石': dict(m='name of a man, Chiang Kai-shek, 1887–1975'),
    '(台)斤': dict(t='斤（台斤）', p='jīn (táijīn)'),
}


def row_word(entry, simp, py, pos, gloss, cat):
    """One row of either source as the app's word: the same tidying whichever reader it came from."""
    gloss = re.sub(r'\s+', ' ', (gloss or '').strip())
    if (cat or '').lower().startswith('people') and gloss[:2] == 'A ':
        gloss = 'a ' + gloss[2:]          # isName() recognises "a woman from …"
    gloss = re.sub(r'!+$', '', re.sub(r'^To ', 'to ', gloss)).strip()
    for typo, fix in TYPOS.items():
        gloss = gloss.replace(typo, fix)
    pos = re.sub(r'[()（）]', '', (pos or '').strip())
    if not pos and (cat or '').lower().startswith('phrase'):
        pos = 'Ph'                         # the app's tag for phrases, as in Books 1–2
    w = dict(t=entry.strip(), p=re.sub(r'\s+', ' ', (py or '').strip()).replace('’', "'"), pos=pos, m=gloss)
    if simp and simp.strip() != w['t']:
        w['s'] = simp.strip()
    w.update(REWORD.get(w['t'], {}))
    if (cat or '').lower().startswith(('name', 'people')):
        w['name'] = True                   # for check_rows only: the source itself lists it as a name
    return w


def read_volume(folder, book):
    """A downloaded volume → ({lesson: English title}, {lesson: [(set, order, number, word)]})."""
    db = glob.glob(str(Path(folder) / '*-01-03.sqlite'))
    if not db:
        sys.exit(f'no *-01-03.sqlite in {folder} — is the volume downloaded in the app?')
    con = sqlite3.connect(f'file:{db[0]}?mode=ro', uri=True)
    titles = {}
    for id_, en in con.execute('select id, en from menu'):
        m = re.fullmatch(r'b(\d\d)u(\d\d)', id_)
        if m and int(m.group(1)) == book:
            titles[int(m.group(2))] = re.sub(r'^Lesson\s+\d+\s+', '', (en or '').strip())
    lessons = {}
    q = 'select id, entry, [entry_zh-hans], pinyin, partofspeech, explantion, category, vocorder from newwords'
    for id_, entry, simp, py, pos, gloss, cat, order in con.execute(q):
        m = re.fullmatch(r'b(\d\d)u(\d\d)_d(\d)v(\d+)', id_)
        if not m or int(m.group(1)) != book:
            continue
        lessons.setdefault(int(m.group(2)), []).append((int(m.group(3)), order or 0, int(m.group(4)), row_word(entry, simp, py, pos, gloss, cat)))
    for u in lessons:
        lessons[u].sort(key=lambda x: x[:3])
    return titles, lessons


def read_words(path, book):
    """A word list typed from the printed book → the same two tables as read_volume. Its lines:
           == B3 L5 | Chinese title | English title
           set.number | word | pinyin | part of speech | meaning | simplified (left out when it is the same)"""
    titles, lessons, u = {}, {}, None
    for n, line in enumerate(Path(path).read_text(encoding='utf-8').split('\n'), 1):
        if not line.strip() or line.startswith('#'):
            continue
        where = f'{Path(path).name}:{n}'
        if line.startswith('=='):
            f = [x.strip() for x in line[2:].split('|')]
            m = re.fullmatch(r'B(\d+) L(\d+)', f[0])
            if not m or len(f) != 3 or not f[2]:
                sys.exit(f'{where}: wants "== B3 L5 | Chinese title | English title" — {line}')
            if int(m.group(1)) != book:
                sys.exit(f'{where}: Book {m.group(1)} in a run for --book {book}')
            u = int(m.group(2)); titles[u] = f[2]; lessons[u] = []
            continue
        f = [x.strip() for x in line.split('|')]
        m = re.fullmatch(r'([12])\.(\d+)', f[0])
        if u is None or not m or len(f) != 6:
            sys.exit(f'{where}: wants "set.number | word | pinyin | part of speech | meaning | simplified" — {line}')
        k, num = int(m.group(1)), int(m.group(2))
        cat = 'Phrases' if f[3] == 'Ph' else '' if f[3] else 'Names'
        lessons[u].append((k, num, num, row_word(f[1], f[5], f[2], '' if f[3] == 'Ph' else f[3], f[4], cat)))
    for u in lessons:
        if lessons[u] != sorted(lessons[u], key=lambda x: x[:3]):
            sys.exit(f'{Path(path).name}: Book {book} Lesson {u} is not in the book\'s order (生詞一 from 1, then 生詞二 from 1)')
    return titles, lessons


def check_rows(book, titles, lessons):
    """What a machine can check of the rows before any of them is written. Returns the problems, as lines."""
    bad = []
    for u in sorted(lessons):
        if not titles.get(u):
            bad.append(f'Lesson {u}: no title')
        for k in (1, 2):
            nums = [num for kk, _, num, _ in lessons[u] if kk == k]
            if nums != list(range(1, len(nums) + 1)):
                bad.append(f'Lesson {u} 生詞{"一二"[k - 1]}: the numbers do not run from 1 without a gap: {nums}')
        if not all(any(kk == k for kk, *_ in lessons[u]) for k in (1, 2)) and book >= 3:
            bad.append(f'Lesson {u}: one of its two word sets is empty')
        for k, _, num, w in lessons[u]:
            at = f'Lesson {u} {k}.{num:02d} {w["t"]}'
            if not w['t'] or not w['p'] or not w['m']:
                bad.append(f'{at}: the word, its pinyin or its meaning is empty')
            if not w['pos'] and not w.get('name'):
                bad.append(f'{at}: no part of speech, and the source does not list it as a name')
            # one syllable a character: letters and figures that are not Chinese (KTV, X…Y, EMBA) stand for themselves
            han = ''.join(HAN.findall(w['t']))
            said = ' '.join(x for x in re.sub(r'[()（）]', ' ', w['p']).split() if not re.fullmatch(r'[A-Z0-9]+', x))
            if han and not word_groups(dict(t=han, p=said)) and not word_groups(dict(t=''.join(HAN.findall(w['t'].split('（')[0])), p=said)):
                bad.append(f'{at}: "{w["p"]}" is not one syllable for each of its {len(han)} characters')
            if w.get('s') and len(w['s']) != len(w['t']):
                bad.append(f'{at}: the simplified form {w["s"]} is not as long as the word')
    return bad


def compare(a, b, names):
    """The differences between two sources' rows, lesson by lesson; nothing is written."""
    (ta, la), (tb, lb) = a, b
    out = []
    for u in sorted(set(la) | set(lb)):
        if u not in la or u not in lb:
            out.append(f'Lesson {u}: only in {names[u in lb]}'); continue
        if ta.get(u) != tb.get(u):
            out.append(f'Lesson {u} title: {ta.get(u)!r} | {tb.get(u)!r}')
        if len(la[u]) != len(lb[u]):
            out.append(f'Lesson {u}: {len(la[u])} words | {len(lb[u])} words')
        ka, kb = ({(k, num): w for k, _, num, w in rows} for rows in (la[u], lb[u]))
        for key in sorted(set(ka) | set(kb)):
            x, y = ka.get(key), kb.get(key)
            at = f'Lesson {u} {key[0]}.{key[1]:02d}'
            if not x or not y:
                out.append(f'{at}: {(x or y)["t"]} only in {names[bool(y)]}'); continue
            for f in ('t', 'p', 'pos', 'm', 's'):
                if x.get(f, '') != y.get(f, ''):
                    out.append(f'{at} {x["t"]} · {f}: {x.get(f, "")!r} | {y.get(f, "")!r}')
        if [w['t'] for *_, w in la[u]] != [w['t'] for *_, w in lb[u]] and set(ka) == set(kb):
            out.append(f'Lesson {u}: the same numbers in a different order')
    return out


def in_app(book, lessons):
    """The app's own words of these lessons, as rows like the two readers' (the set comes from DLGMAP), with their ids."""
    first = next((b['first'] for b in applib.books() if b['n'] == book), None)
    if first is None:
        sys.exit(f'Book {book} is not in the app')
    titles_js, dlg_js = applib.course_line('const LESSON_TITLES = '), applib.course_line('const DLGMAP=')
    titles, rows, ids = {}, {}, {}
    for u in lessons:
        ln = first + u - 1
        words = [w for w in applib.read_data('WORDS') if w['l'] == ln]
        m = re.search(rf"[{{,]{ln}:'([12]*)'", dlg_js)
        if not words or not m or len(m.group(1)) != len(words):
            continue
        t = re.search(rf'[{{,]"?{ln}"?:("(?:[^"\\\\]|\\\\.)*")', titles_js)
        titles[u] = json.loads(t.group(1)) if t else ''
        rows[u], count = [], {1: 0, 2: 0}
        for w, k in zip(words, map(int, m.group(1))):
            count[k] += 1
            rows[u].append((k, count[k], count[k], {f: w[f] for f in ('t', 'p', 'pos', 'm', 's') if f in w}))
            ids[u, k, count[k]] = w['id']
    return titles, rows, ids


def decided(book):
    """{(word id, field): (old, new)} of tools/content/book<N>_fixes_*.txt: what a person has already looked at."""
    from fix_words import read_fixes
    out = {}
    for f in sorted((ROOT / 'tools' / 'content').glob(f'book{book}_fixes_*.txt')):
        for x in read_fixes(f):
            out[x['id'], x['field']] = (x['old'], x['new'])
    return out


def straight(src):
    """A source with its curly quotes made straight: the volume types ’ where the app has ', and that is no difference."""
    flat = lambda t: t and t.replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"')
    return ({u: flat(t) for u, t in src[0].items()},
            {u: [(k, o, n, {f: flat(v) for f, v in w.items()}) for k, o, n, w in rows] for u, rows in src[1].items()})


def check_app(book, src, show_all):
    """The source beside the app, for the lessons both hold. Returns the lines to print and how many were already decided."""
    app = in_app(book, sorted(src[1]))
    known, out, quiet = decided(book), [], 0
    for u in sorted(src[1]):
        if u not in app[1]:
            out.append(f'Lesson {u}: not in the app yet'); continue
        for line in compare(straight(({u: app[0][u]}, {u: app[1][u]})), straight(({u: src[0].get(u)}, {u: src[1][u]})), ('the app', 'the source')):
            m = re.match(rf'Lesson {u} (\d)\.(\d+) .*? · (\w+): ', line)
            wid = m and app[2].get((u, int(m.group(1)), int(m.group(2))))
            if m and (wid, m.group(3)) in known:
                quiet += 1
                if not show_all:
                    continue
                line += '   (decided)'
            out.append(f'{wid or "":6} {line}')
    return out, quiet


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--book', type=int, required=True)
    ap.add_argument('--volume', action='append', default=[], help='volume folder of the DangDai app (repeatable)')
    ap.add_argument('--words', action='append', default=[], help='word list typed from the printed book (repeatable)')
    ap.add_argument('--compare', action='store_true', help='with --words and --volume: list where they differ, write nothing')
    ap.add_argument('--check', action='store_true', help='list where the source and the app\'s own words differ, write nothing')
    ap.add_argument('--all', action='store_true', help='with --check: the differences already decided in book<N>_fixes_*.txt too')
    ap.add_argument('--dry-run', action='store_true')
    a = ap.parse_args()
    if not a.volume and not a.words:
        ap.error('give --volume or --words')

    def gather(paths, reader):
        titles, lessons = {}, {}
        for p in paths:
            t, l = reader(p, a.book)
            titles.update(t); lessons.update(l)
        return titles, lessons
    from_words, from_volume = gather(a.words, read_words), gather(a.volume, read_volume)
    if a.check:
        if bool(a.volume) == bool(a.words):
            ap.error('--check wants one source, --volume or --words')
        lines, quiet = check_app(a.book, from_volume if a.volume else from_words, a.all)
        print('\n'.join('  ' + x for x in lines) if lines else '  no difference that is not decided')
        print(f'{len(lines)} line(s), the app | the source; {quiet} decided in the fixes file. Nothing written.')
        return
    if a.compare:
        if not a.volume or not a.words:
            ap.error('--compare wants both --words and --volume')
        for src in (from_words, from_volume):         # only the lessons both hold are worth a line each
            for u in [u for u in src[1] if u not in from_words[1] or u not in from_volume[1]]:
                print(f'  Lesson {u}: in one source only, not compared'); del src[1][u]
        diff = compare(from_words, from_volume, ('the word list', 'the volume'))
        print('\n'.join('  ' + d for d in diff) if diff else '  no difference')
        print(f'{len(diff)} difference(s) in {len(from_words[1])} lesson(s), word list | volume. Nothing written.')
        return
    both = set(from_words[1]) & set(from_volume[1])
    if both:
        sys.exit(f'Lesson {sorted(both)} is in both --words and --volume: import from one, or use --compare')
    titles, lessons = {**from_volume[0], **from_words[0]}, {**from_volume[1], **from_words[1]}

    WORDS, GRAMMAR, books = applib.read_data('WORDS'), applib.read_data('GRAMMAR'), applib.books()
    titles_line, dlg_line = applib.course_line('const LESSON_TITLES = '), applib.course_line('const DLGMAP=')

    book = next((b for b in books if b['n'] == a.book), None)
    if not book:
        prev = books[-1]
        if a.book != prev['n'] + 1:
            sys.exit(f'Book {a.book} cannot follow Book {prev["n"]}')
        book = dict(n=a.book, first=prev['first'] + prev['count'], count=0)
        books.append(book)
    elif book is not books[-1]:
        sys.exit('lessons can only be appended to the last book (word ids and snapshots are positional)')

    gram_file = ROOT / 'tools' / 'content' / f'book{a.book}_grammar.py'
    gram = {}
    if gram_file.exists():
        spec = importlib.util.spec_from_file_location('g', gram_file); mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
        gram = mod.G

    new = {u: lessons[u] for u in lessons if u > book['count']}        # the rest is already imported
    bad = check_rows(a.book, titles, new)
    if bad:
        sys.exit('\n'.join(['the rows do not pass; nothing written:'] + ['  ' + b for b in bad]))

    next_id = max(int(w['id'][1:]) for w in WORDS) + 1
    added = []
    for u in sorted(new):
        if u != book['count'] + 1:
            sys.exit(f'Book {a.book} has {book["count"]} lessons; lesson {u} would leave a gap')
        ln = book['first'] + u - 1
        marks = ''
        for d, _, _, w in lessons[u]:
            WORDS.append(dict(id=f'w{next_id}', l=ln, **{k: v for k, v in w.items() if k != 'name'})); next_id += 1; marks += str(d)
        titles_line = re.sub(r'\};\s*$', f',{ln}:{json.dumps(titles.get(u, ""), ensure_ascii=False)}' + '};', titles_line)
        dlg_line = re.sub(r'\};\s*$', f",{ln}:'{marks}'" + '};', dlg_line)
        book['count'] = u
        added.append((u, len(lessons[u]), len(gram.get(u, [])), titles.get(u, '')))

    # the book's grammar is what its file says, for every lesson the app holds, with what grammar_more.txt adds
    more = read_more(Reader(WORDS))
    grammar_changed = []
    for u in sorted(gram):
        if u > book['count']:
            continue
        ln = book['first'] + u - 1
        pts = [dict(id=f'g{ln}-{i + 1}', t=p['t'], e=p['e'], pat=p['pat'], tgt=p['tgt'], alt=p.get('alt', []), s=p['s'],
                    **{k: p[k] for k in ('ov', 'fw') if p.get(k)}, cy=f'Write your own sentence using 「{p["tgt"][0]}」.')
               for i, p in enumerate(with_more(p, more.get(f'g{ln}-{i + 1}')) for i, p in enumerate(gram[u]))]
        had = GRAMMAR.get(str(ln), [])
        if len(pts) < len(had):
            sys.exit(f'{gram_file.name}: Lesson {u} has {len(pts)} points, the app {len(had)}: a grammar id would be lost')
        if pts != had:
            GRAMMAR[str(ln)] = pts; grammar_changed.append((u, len(had), len(pts)))
    # the cards of the earlier books keep what they have; only the line that points forward is written here
    forward = 0
    for k in GRAMMAR:
        for p in GRAMMAR[k] if int(k) < book['first'] else []:
            fw = more.get(p['id'], {}).get('fw', '')
            if fw != p.get('fw', ''):
                forward += 1
                p.pop('fw', None)
                if fw:
                    p['fw'] = fw
    GRAMMAR = {k: GRAMMAR[k] for k in sorted(GRAMMAR, key=int)}

    if not added and not grammar_changed and not forward:
        print('nothing to import — every lesson in this source is already in the app, and its grammar is as the file has it'); return
    for u, n, g, t in added:
        print(f'  Book {a.book} Lesson {u}: {n} words, {g} grammar points — {t}')
    for u, had, now in grammar_changed:
        if u not in [x[0] for x in added]:
            print(f'  Book {a.book} Lesson {u}: grammar {had} → {now} points (rewritten from {gram_file.name})')
    if forward:
        print(f'  Books 1 and 2: the line pointing forward changed on {forward} points (grammar_more.txt)')
    if a.dry_run:
        print('dry run: nothing written'); return

    applib.write_data('WORDS', WORDS)
    applib.write_data('GRAMMAR', GRAMMAR)
    applib.set_course_line('const LESSON_TITLES = ', titles_line)
    applib.set_course_line('const DLGMAP=', dlg_line)
    applib.set_course_line('const BOOKS=', 'const BOOKS=[' + ','.join(f"{{n:{b['n']},zh:'{ZH[b['n'] - 1]}',first:{b['first']},count:{b['count']}}}" for b in books) + '];')
    print(f'wrote data/ — {len(WORDS)} words, {sum(len(v) for v in GRAMMAR.values())} grammar points, {len(books)} books. Next: stroke data, COMPONENTS, voice clips, then node tools/check.mjs')


if __name__ == '__main__':
    main()
