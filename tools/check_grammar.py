#!/usr/bin/env python3
"""The grammar cards of a book that is written here and not imported (Book 3): checked, and turned from a draft into code.

    python3 tools/check_grammar.py                    checks tools/content/book3_grammar.py and reports its counts
    python3 tools/check_grammar.py --draft FILE       checks a draft (below) and prints each sentence with its pinyin
    python3 tools/check_grammar.py --draft FILE --emit    prints the draft as the P(…) lines book3_grammar.py holds,
                                                          then its traps as lines for tools/content/sentences/traps.txt

What grammar_more.txt adds to a card (more sentences by what they show, the overlap, the line pointing forward) is
checked with it, under the same rules; an "m:" sentence names the earlier point it has in it.

A card is the book's pattern as its title, an explanation, a pattern line, the words a cloze card blanks, and example
sentences. Every explanation and sentence is original: nothing of the book's text is copied (docs/content.md).

Rules, enforced here:
  * a sentence uses only characters met by the end of its lesson (numerals allowed);
  * a sentence holds one of the card's target strings, whole, so that a cloze card can blank it;
  * two sentences or more a card, each ending 。？！ and each with its English;
  * the pinyin is one syllable a character. In a draft it is not typed: it is the course's own reading
    (tools/check_usage.py), and where a character has two readings the draft forces one in place: 種(zhòng)菜, 長(zhǎng)大.
    The checker lists every place a reading had to be chosen, to be read through.

A draft is plain text, one block a point, in the book's order:

    ## 5.1 | V + 滿 · crowded with | Place + V + 滿了 + N | 坐滿, 擠滿
    e: The explanation, in plain English.
    s: 中文句子。 | Its English.
    s: 中文句子。 | Its English.
    trap: The mistake to avoid, one line.

  ## book-lesson.number | title | pattern line | targets, separated by commas
"""
import argparse
import importlib.util
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import applib  # noqa: E402
from check_usage import HAN, NUM, PUNCT, Reader, plain  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
ENDS = '。？！'
SYL = re.compile(r"[A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùüǖǘǚǜĀÁǍÀĒÉĚÈŌÓǑÒ]+")


def syllables(reader, zh):
    """A sentence (forced readings allowed) → (the clean sentence, its pinyin one syllable a character, lower case)."""
    clean, _ = reader.read(zh)
    out = []
    for t in reader.toks:
        if t[0] == 'p':
            p = PUNCT.get(t[1], t[1])
            if out and p not in '“”':
                out[-1] += p
            continue
        if t[0] == 'a':
            out.append(t[1])
        elif t[0] == 'w':
            out.extend(s.lower() for g in t[1] for s in g)
        else:
            out.append(t[1].lower())
    return clean, ' '.join(out)


def read_draft(path):
    """A draft → {lesson: [point]} with zh still carrying its forced readings, and {(lesson, n): trap}."""
    G, traps, cur = {}, {}, None
    for n, line in enumerate(Path(path).read_text(encoding='utf-8').split('\n'), 1):
        line = line.strip()
        if not line or (line.startswith('#') and not line.startswith('##')):
            continue
        where = f'{Path(path).name}:{n}'
        if line.startswith('##'):
            f = [x.strip() for x in line[2:].split('|')]
            m = re.fullmatch(r'(\d+)\.(\d+)', f[0])
            if not m or len(f) != 4:
                sys.exit(f'{where}: wants "## lesson.number | title | pattern | targets" — {line}')
            u, i = int(m.group(1)), int(m.group(2))
            if i != len(G.get(u, [])) + 1:
                sys.exit(f'{where}: point {u}.{i} is out of order')
            cur = dict(t=f[1], e='', pat=f[2], tgt=[x.strip() for x in re.split(r'[,，]', f[3]) if x.strip()], alt=[], s=[], _at=where)
            G.setdefault(u, []).append(cur); cur['_key'] = (u, i)
            continue
        kind, _, rest = line.partition(':')
        rest = rest.strip()
        if cur is None or kind not in ('e', 's', 'trap') or not rest:
            sys.exit(f'{where}: wants "e: …", "s: 中文 | English" or "trap: …" under a ## line — {line}')
        if kind == 'e':
            cur['e'] = (cur['e'] + ' ' + rest).strip()
        elif kind == 'trap':
            traps[cur['_key']] = rest
        else:
            zh, _, en = (x.strip() for x in rest.partition('|'))
            cur['s'].append(dict(zh=zh, py='', en=en))
    return G, traps


MORE = ROOT / 'tools' / 'content' / 'grammar_more.txt'
KINDS = 'unqm'          # everyday · negative · question · with an earlier pattern


def read_more(reader, path=MORE):
    """tools/content/grammar_more.txt → {point id: dict(ov, fw, t=[targets], s=[sentence])}. A sentence is
    dict(zh, py, en, k='u'|'n'|'m') and, for 'm', w=the earlier point's id; a question is filed with the negatives."""
    M, cur = {}, None
    for n, line in enumerate(path.read_text(encoding='utf-8').split('\n'), 1):
        line = line.strip()
        if not line or (line.startswith('#') and not line.startswith('##')):
            continue
        where = f'{path.name}:{n}'
        if line.startswith('##'):
            gid = line[2:].split()[0]
            if gid in M:
                sys.exit(f'{where}: {gid} is there twice')
            cur = M[gid] = dict(ov='', fw='', t=[], s=[]); continue
        kind, _, rest = line.partition(':')
        rest = rest.strip()
        if cur is None or not rest or kind not in ('ov', 'fw', 't', *KINDS):
            sys.exit(f'{where}: wants "ov:", "fw:", "t:", "u:", "n:", "q:" or "m:" under a ## line — {line}')
        if kind in ('ov', 'fw'):
            cur[kind] = rest
        elif kind == 't':
            cur['t'] += [x.strip() for x in re.split(r'[,，]', rest) if x.strip()]
        else:
            f = [x.strip() for x in rest.split(' | ')]
            if len(f) != (3 if kind == 'm' else 2):
                sys.exit(f'{where}: wants "中文。 | English."' + (' and " | " with the id of the earlier point' if kind == 'm' else '') + f' — {line}')
            zh, py = syllables(reader, f[0])
            s = dict(zh=zh, py=py, en=f[1].replace("'", '’'), k='n' if kind == 'q' else kind)
            if kind == 'm':
                s['w'] = f[2]
            cur['s'].append(s)
    return M


def with_more(point, more):
    """A card and what grammar_more.txt adds to it: its own two sentences are everyday use, or a question."""
    if not more:
        return point
    p = dict(point)
    if more['s']:
        own = [dict(s, k='n' if s['zh'].endswith('？') else 'u') for s in point['s']]
        p['s'] = sorted(own + more['s'], key=lambda s: 'unm'.index(s['k']))
        p['tgt'] = point['tgt'] + [t for t in more['t'] if t not in point['tgt']]
    for k in ('ov', 'fw'):
        if more[k]:
            p[k] = more[k]
    return p


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--book', type=int, default=3)
    ap.add_argument('--draft')
    ap.add_argument('--emit', action='store_true')
    a = ap.parse_args()

    WORDS = applib.read_data('WORDS')
    book = next(b for b in applib.books() if b['n'] == a.book)
    reader = Reader(WORDS)
    traps = {}
    if a.draft:
        G, traps = read_draft(a.draft)
    else:
        f = ROOT / 'tools' / 'content' / f'book{a.book}_grammar.py'
        spec = importlib.util.spec_from_file_location('g', f); mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
        G = mod.G

    problems, shown, points, sents = [], [], 0, 0
    if not a.draft:
        GRAMMAR = applib.read_data('GRAMMAR')
        order = [p['id'] for k in sorted(GRAMMAR, key=int) for p in GRAMMAR[k]]
        order += [i for u in sorted(G) for n in range(1, len(G[u]) + 1) if (i := f'g{book["first"] + u - 1}-{n}') not in order]
        M = read_more(reader)
        for gid, m in M.items():
            if gid not in order:
                problems.append(f'{MORE.name}: there is no point {gid}'); continue
            if m['ov'] and not gid.startswith(tuple(f'g{book["first"] + u - 1}-' for u in G)):
                problems.append(f'{MORE.name}: {gid} is of an earlier book, whose overlap is in data/grammar.js: only "fw" here')
            for s in m['s']:
                if s['k'] == 'm' and (s['w'] not in order or order.index(s['w']) >= order.index(gid)):
                    problems.append(f'{MORE.name}: {gid} 「{s["zh"]}」 names {s["w"]}, which is not an earlier point')
        G = {u: [with_more(p, M.get(f'g{book["first"] + u - 1}-{i}')) for i, p in enumerate(G[u], 1)] for u in G}
    for u in sorted(G):
        ln = book['first'] + u - 1
        met = {c for w in WORDS if w['l'] <= ln for c in HAN.findall(w['t'])} | set(NUM)
        for i, p in enumerate(G[u], 1):
            points += 1
            at = f'Lesson {u} point {i} ({p["t"].split(" · ")[0]})'
            if not p['t'] or ' · ' not in p['t'] or not p['e'] or not p['pat'] or not p['tgt']:
                problems.append(f'{at}: wants a title "pattern · English", an explanation, a pattern line and a target')
            if len(p['s']) < 2:
                problems.append(f'{at}: {len(p["s"])} sentence(s), two wanted')
            if a.draft and (u, i) not in traps:
                problems.append(f'{at}: no trap')
            if (u, i) in traps:
                un = sorted({c for c in HAN.findall(traps[(u, i)]) if c not in met})
                if un:
                    problems.append(f'{at}: the trap uses characters not met by this lesson: {" ".join(un)}')
            for s in p['s']:
                sents += 1
                before = len(reader.choices)
                clean, py = syllables(reader, s['zh'])
                if a.draft:
                    s['zh'], s['py'] = clean, py
                    shown.append(f'  {u}.{i}  {clean}\n        {py}\n        {s["en"]}')
                    for c, r, _, guessed in reader.choices[before:]:
                        shown.append(f'        ? {c} read {r}' + (' (a guess: force it)' if guessed else ''))
                un = sorted({c for c in HAN.findall(clean) if c not in met})
                if un:
                    problems.append(f'{at}: 「{clean}」 uses characters not met by this lesson: {" ".join(un)}')
                if not any(t in clean for t in p['tgt']):
                    problems.append(f'{at}: 「{clean}」 holds none of its targets ({" / ".join(p["tgt"])})')
                if not clean or clean[-1] not in ENDS:
                    problems.append(f'{at}: 「{clean}」 does not end in 。？！')
                if not s['en']:
                    problems.append(f'{at}: 「{clean}」 has no English')
                if '?' in py.split():
                    problems.append(f'{at}: 「{clean}」 has a character the course gives no reading')
                n_py, n_zh = len([x for x in SYL.findall(s['py']) if plain(x)]), len(HAN.findall(clean)) + len(re.findall(r'[A-Za-z]+', clean))
                if n_py != n_zh:
                    problems.append(f'{at}: 「{clean}」 has {n_zh} characters and {n_py} syllables of pinyin')
                elif not a.draft and s['py'] != py:
                    shown.append(f'  {u}.{i}  {clean}\n        file:   {s["py"]}\n        course: {py}')

    if a.draft and a.emit and not problems:
        q = lambda x: "'" + x.replace('\\', '\\\\').replace("'", '’') + "'"
        for u in sorted(G):
            print(f' {u}: [')
            for p in G[u]:
                print(f'  P({q(p["t"])}, {q(p["e"])},\n    {q(p["pat"])}, [{", ".join(q(t) for t in p["tgt"])}],')
                print(',\n'.join(f'    ({q(s["zh"])}, {q(s["py"])}, {q(s["en"])})' for s in p['s']) + '),')
            print(' ],')
        print('# traps')
        for (u, i), trap in sorted(traps.items()):
            print(f'g{book["first"] + u - 1}-{i} | {trap}')
        return
    if a.draft:
        print('\n'.join(shown))
    elif shown:
        print(f'{len(shown)} sentence(s) whose pinyin is not the course\'s reading (read them; a deliberate one stays):')
        print('\n'.join(shown))
    for p in problems:
        print('  ✗ ' + p)
    print(f'{points} grammar points in {len(G)} lessons, {sents} sentences · {len(problems)} problem(s)')
    sys.exit(1 if problems else 0)


if __name__ == '__main__':
    main()
