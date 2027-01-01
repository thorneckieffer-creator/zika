#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Check the questions that test a grammar rule, and install them into data/gramq.js.

    python3 tools/check_gramq.py                    every file: the report, and what each pattern has
    python3 tools/check_gramq.py --file FILE        one file (it may lie outside the repository)
    python3 tools/check_gramq.py --list [g35-6]     every question with its pinyin, to read through
    python3 tools/check_gramq.py --blind FILE       the yes/no sentences of FILE without situation or answer, shuffled
    python3 tools/check_gramq.py --write            also (re)write data/gramq.js

The questions live in tools/content/gramq/*.txt; the format, and what makes a question good, is at the top of 00-format.txt.

Rules, enforced here:
  * every pattern of Book 3 has a condition and at least eight questions: yes/no, "say it", and the sentences of the pairs
    (data/pairs.js) that it answers; at least four yes/no and two "say it"; six yes/no where it has no rival;
  * a pattern of Book 3 is in a pair, or its file says why it has no rival;
  * of its yes/no questions at least a third are yes and at least a third are no, two of each or more;
  * a line uses only characters, course words and patterns met by the end of its lesson (numerals allowed);
  * a yes/no sentence and both versions of a "say it" hold the pattern; what is said instead of a "no" is another sentence;
  * no sentence twice (but the same sentence may be a yes in one situation and a no in another), and none that the pattern's card already shows;
  * no wording check_register.py looks for; no grammar jargon in a condition or a why;
  * a why that says the other choice works too is an error: then there are two right answers (the pairs' too).
What a reader checks: that the "no" cannot be said there, and the "yes" can. --list prints what to read.
"""
import argparse, random, re, sys
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import applib  # noqa: E402
from check_usage import HAN, NUM, Reader, head_of  # noqa: E402
from check_register import TERMS, ERHUA, LOOK, ER_OK  # noqa: E402

SRC = applib.ROOT / 'tools' / 'content' / 'gramq'
OUT = applib.ROOT / 'data' / 'gramq.js'
HEADER = ('/* GRAMQ — the questions that test a grammar rule: what has to be true (c), what was so when it went wrong, in a few words (m), and per pattern '
          'its yes/no situations and "say it" situations (q). Installed by tools/check_gramq.py --write from tools/content/gramq/; never edit by hand. '
          'Loaded when a screen needs it, not at start-up. */\n')
ENDS = '。？！」'
JARGON = re.compile(r'\b(complement|clause|predicate|modal|subordinat\w*|aspect|resultative|conjunction|attributive|adverbial|'
                    r'stative|nominal\w*|transitive|intransitive|particle|preposition|interrogative|Vs|Vp|NP|VP)\b', re.I)
BOTH = re.compile(r'\b(also (works?|fits?|possible|fine|ok|right)|both (work|fit|are (possible|fine|right|ok))|either (one )?(works?|fits?|is)|'
                  r'could also|can also be|works? too|fits? too|也可以)\b', re.I)


def bare(zh):
    return re.sub(r'\([^)]*\)', '', zh).replace('~', '')


class Course:
    def __init__(self):
        self.words, self.grammar, self.books = applib.read_data('WORDS'), applib.read_data('GRAMMAR'), applib.books()
        self.reader = Reader(self.words)
        self.met, self.word_at = {}, {}
        for w in self.words:
            for ch in HAN.findall(w['t']):
                self.met[ch] = min(self.met.get(ch, 999), w['l'])
            t = head_of(w)
            if len(HAN.findall(t)) == len(t) and len(t) > 1:
                self.word_at[t] = min(self.word_at.get(t, 999), w['l'])
        self.point = {p['id']: (int(l), p) for l in self.grammar for p in self.grammar[l]}
        self.pat_at = {}
        for i, (l, p) in self.point.items():
            for t in p['tgt']:
                if len(HAN.findall(t)) >= 2 and t not in self.word_at:
                    self.pat_at[t] = min(self.pat_at.get(t, 999), l)
        self.maxlen = max(map(len, list(self.word_at) + list(self.pat_at)))
        self.pairs = applib.read_data('PAIRS')

    def say(self, zh):
        """(the line, its pinyin); "~" keeps the characters on its two sides from being read as one word"""
        out = [self.reader.read(x) for x in zh.split('~')]
        py = ' '.join([out[0][1]] + [x[1][:1].lower() + x[1][1:] for x in out[1:]])
        whole = self.reader.read(zh.replace('~', ''))[1]
        return ''.join(x[0] for x in out), py[:1].upper() + py[1:] if whole[:1].isupper() else py

    def label(self, l):
        for b in self.books:
            if b['first'] <= l < b['first'] + b['count']:
                return f"B{b['n']} L{l - b['first'] + 1}"
        return f'lesson {l}'

    def index(self, b, n):
        return next(x['first'] for x in self.books if x['n'] == b) + n - 1

    def late(self, zh, l):
        """what in a line is not met by lesson l: characters, then course words and patterns whose characters are"""
        text, out = bare(zh), []
        for ch in dict.fromkeys(HAN.findall(text)):
            if ch in NUM:
                continue
            if self.met.get(ch, 999) > l:
                out.append(f'{ch} ({self.label(self.met[ch]) if ch in self.met else "not taught"})')
        marked = re.sub(r'\([^)]*\)', '', zh)
        i = 0
        while i < len(marked):
            hit = next((marked[i:i + n] for n in range(min(self.maxlen, len(marked) - i), 1, -1)
                        if marked[i:i + n] in self.word_at or marked[i:i + n] in self.pat_at), None)
            if hit:
                at = min(self.word_at.get(hit, 999), self.pat_at.get(hit, 999))
                if at > l and not any(hit in o for o in out):
                    out.append(f'{hit} ({self.label(at)})')
                i += len(hit)
            else:
                i += 1
        return out

    def lesson_of(self, zh):
        """the lesson by which everything in a line has been met"""
        text = bare(zh)
        return max([self.met.get(c, 999) for c in HAN.findall(text) if c not in NUM] + [0])


def parse(path, C, errors):
    """→ (lesson index or None for the older ones, [pattern])"""
    lesson, out, cur = None, [], None
    for n, raw in enumerate(Path(path).read_text(encoding='utf-8').split('\n'), 1):
        line, where = raw.strip(), f'{Path(path).name}:{n}'
        if not line:
            continue
        if line.startswith('#'):
            m = re.match(r'#\s*lesson:\s*(?:B(\d) L(\d+)|(older))', line)
            if m:
                lesson = 0 if m.group(3) else C.index(int(m.group(1)), int(m.group(2)))
            continue
        if lesson is None:
            errors.append(f'{where}: the file does not begin with "# lesson: B3 L5"'); return 0, out
        if line.startswith('=='):
            f = [x.strip() for x in line[2:].split('|')]
            if len(f) != 2 or f[0] not in C.point:
                errors.append(f'{where}: wants "== g35-6 | 居然" with the id of a grammar point'); cur = None; continue
            if lesson and C.point[f[0]][0] != lesson:
                errors.append(f'{where}: {f[0]} is not a pattern of {C.label(lesson)}')
            cur = dict(id=f[0], name=f[1], cond='', miss='', q=[], rival='', at=where, file=Path(path).name, l=C.point[f[0]][0])
            out.append(cur); continue
        kind, _, rest = line.partition(':')
        kind, f = kind.strip(), [x.strip() for x in rest.split('|')]
        if cur is None:
            errors.append(f'{where}: a line before the first "=="'); continue
        want = dict(cond=1, miss=1, yes=3, no=4, say=3, rival=2).get(kind)
        if not want or len(f) != want or not all(f):
            errors.append(f'{where}: wants {dict(cond="cond: one line", miss="miss: when …", yes="yes: situation | 中文。 | why", no="no: situation | 中文。 | why | 中文。", say="say: situation | 中文。 | 中文。", rival="rival: none | the reason").get(kind, "cond / miss / yes / no / say / rival")} — {line[:70]}')
            continue
        if kind == 'cond':
            cur['cond'] = f[0]
        elif kind == 'miss':
            cur['miss'] = f[0]
        elif kind == 'rival':
            cur['rival'] = f[1]
        elif kind == 'say':
            cur['q'].append(dict(k='s', sit=f[0], zh=f[1], zh2=f[2], why='', at=where))
        else:
            cur['q'].append(dict(k=kind[0], sit=f[0], zh=f[1], why=f[2], zh2=f[3] if kind == 'no' else '', at=where))
    return lesson, out


def has(p, C, zh):
    """does the line hold the pattern? by the card's own targets; for one written with a gap or any verb, by its frame"""
    text, pt = bare(zh), C.point[p['id']][1]
    if any(t in text for t in pt['tgt']):
        return True
    fr = FRAME.get(p['id'])
    return bool(fr and re.search(fr, text))


# patterns whose card names only some of the forms they take
FRAME = {
    'n19-1': r'除了.+(都|也|還)', 'n13-1': r'一.+就',
    'g31-3': r'差(一)?點', 'g31-6': r'說(.{1,3})就\1', 'g31-5': r'好不容易', 'g32-4': r'成', 'g32-5': r'並[不沒]', 'g33-3': r'算是|不算|算', 'g33-4': r'是',
    'g33-9': r'再.{1,4}(，.{0,4})?也', 'g34-5': r'上', 'g35-1': r'.滿', 'g35-2': r'.[得不]?出', 'g35-5': r'.[得不]?掉', 'g35-8': r'.個不停',
    'g37-1': r'亂.', 'g37-2': r'各.{1,2}各的', 'g37-6': r'(.)來\1去', 'g39-5': r'上，|上.', 'g40-2': r'看', 'g40-5': r'受', 'g42-4': r'滿',
}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--file'); ap.add_argument('--list', nargs='?', const='*'); ap.add_argument('--blind'); ap.add_argument('--write', action='store_true')
    a = ap.parse_args()
    C, errors, pats = Course(), [], []
    if a.blind:
        rows = [q for p in parse(a.blind, C, errors)[1] for q in p['q'] if q['k'] in 'yn']
        random.Random(7).shuffle(rows)
        for i, q in enumerate(rows, 1):
            print(f'{i}. {bare(q["zh"])}')
        return
    files = [Path(a.file)] if a.file else sorted(f for f in SRC.glob('*.txt') if not f.name.startswith('00'))
    for f in files:
        l, ps = parse(f, C, errors)
        for p in ps:
            p['older'] = l == 0
        pats += ps
    shown = defaultdict(set)
    for i, (l, p) in C.point.items():
        for s in p['s']:
            shown[i].add(s['zh'])
    inpair, fits = defaultdict(set), Counter()
    for P in C.pairs:
        for i in (P.get('pts') or {}).values():
            inpair[i].add(P['k'])
        for q in P['q']:
            i = (P.get('pts') or {}).get(q['a']) or (P.get('pts') or {}).get('*')
            if i and q['l'] <= max(P['to'], C.point[i][0]):
                fits[i] += 1
            if BOTH.search(q['why']):
                errors.append(f'pairs ({P["k"]}): its why says another choice works too: {q["why"]}')

    seen, seen_sit = {}, {}
    for p in pats:
        pid, cap = p['id'], p['l'] if not p['older'] else max(p['l'], C.index(3, 1))
        if sum(x['id'] == pid for x in pats) > 1:
            errors.append(f'{p["at"]}: {pid} is there twice')
        if not p['cond']:
            errors.append(f'{p["at"]}: {pid} has no condition')
        if JARGON.search(p['cond']):
            errors.append(f'{p["at"]}: jargon in the condition: {JARGON.search(p["cond"]).group(0)}')
        if len(p['cond']) > 190:
            errors.append(f'{p["at"]}: the condition is {len(p["cond"])} characters; one line is under 190')
        for x in C.late(p['cond'], max(cap, p['l'])):
            errors.append(f'{p["at"]}: the condition uses {x}')
        if not re.match(r'(when|where|in|for|with|without|before|after|about|to|as|if) ', p['miss']) or len(p['miss']) > 70 or JARGON.search(p['miss']) or p['miss'].endswith('.'):
            errors.append(f'{p["at"]}: {pid} wants "miss: when …", a few plain words (70 characters at most, no full stop)')
        for q in p['q']:
            for key in ('zh', 'zh2'):
                zh = q[key]
                if not zh:
                    continue
                if not bare(zh) or bare(zh)[-1] not in ENDS:
                    errors.append(f'{q["at"]}: does not end in 。？！ — {zh}')
                for x in C.late(zh, cap):
                    errors.append(f'{q["at"]}: {x} is not met by {C.label(cap)} — {zh}')
                for t in list(TERMS) + list(ERHUA) + list(LOOK):
                    if t in bare(zh) and t not in C.word_at and not any(o in bare(zh) for o in ER_OK if t in o):
                        errors.append(f'{q["at"]}: wording to look at: {t} — {zh}')
                if (key == 'zh' or q['k'] == 's') and not has(p, C, zh):
                    errors.append(f'{q["at"]}: the pattern is not in it — {zh}')
                b = bare(zh)
                if key == 'zh' or q['k'] == 's':          # one sentence may be a yes in one situation and a no in another
                    for k2, at, i2 in seen.get(b, []):
                        if 's' in (k2, q['k']) or k2 == q['k'] or i2 != pid:
                            errors.append(f'{q["at"]}: the same sentence as {at} — {b}')
                    seen.setdefault(b, []).append((q['k'], q['at'], pid))
                if b in shown[pid]:
                    errors.append(f'{q["at"]}: the card already shows this sentence — {b}')
            if HAN.search(q['sit']) and C.late(q['sit'], cap):
                errors.append(f'{q["at"]}: the situation uses {", ".join(C.late(q["sit"], cap))}')
            for x in C.late(q['why'], cap):
                errors.append(f'{q["at"]}: the why uses {x}')
            if q['sit'].lower() in seen_sit:
                errors.append(f'{q["at"]}: the same situation as {seen_sit[q["sit"].lower()]}')
            seen_sit[q['sit'].lower()] = q['at']
            if JARGON.search(q['why']):
                errors.append(f'{q["at"]}: jargon in the why: {JARGON.search(q["why"]).group(0)}')
            if q['k'] != 's' and BOTH.search(q['why']):
                errors.append(f'{q["at"]}: the why says the other answer works too: {q["why"]}')
            if len(q['why']) > 170:
                errors.append(f'{q["at"]}: the why is {len(q["why"])} characters long; one line is under 170')
            if len(q['sit']) > 230:
                errors.append(f'{q["at"]}: the situation is {len(q["sit"])} characters long; two short sentences are under 230')
        y, n, s = (sum(q['k'] == k for q in p['q']) for k in 'yns')
        p['n'] = (y, n, s, fits[pid])
        need = 4 if inpair[pid] or p['older'] else 6
        if y + n < need:
            errors.append(f'{p["at"]}: {pid} has {y + n} yes/no questions, and needs {need}')
        if min(y, n) < 2 or min(y, n) * 3 < y + n:
            errors.append(f'{p["at"]}: {pid} has {y} yes and {n} no; about half should be no')
        if s < 2 and not p['older']:
            errors.append(f'{p["at"]}: {pid} has {s} "say it"; it needs two')
        if not p['older'] and not inpair[pid] and not p['rival']:
            errors.append(f'{p["at"]}: {pid} is in no pair; write one in pairs.txt, or "rival: none | why"')
        if not p['older'] and y + n + s + fits[pid] < 8:
            errors.append(f'{p["at"]}: {pid} has {y + n + s + fits[pid]} questions in all; it needs eight')
    if not a.file:
        for i, (l, p) in sorted(C.point.items(), key=lambda x: (x[1][0], x[0])):
            if l >= C.index(3, 1) and i not in {x['id'] for x in pats}:
                errors.append(f'{i} {p["t"]}: no questions at all')

    if a.list:
        for p in pats:
            if a.list not in ('*', p['id']):
                continue
            print(f'\n{p["id"]} {p["name"]}   ({C.label(p["l"])})\n   has to be true: {p["cond"]}\n   said {p["miss"]}')
            for q in p['q']:
                zh, py = C.say(q['zh'])
                print(f'   {dict(y="YES", n="NO ", s="SAY")[q["k"]]} {q["sit"]}\n       {zh}   {py}' + (f'\n       {q["why"]}' if q['why'] else ''))
                if q['zh2']:
                    zh, py = C.say(q['zh2'])
                    print(f'       {"or: " if q["k"] == "s" else "instead: "}{zh}   {py}')
        print()
    tot = Counter()
    for p in pats:
        y, n, s, f = p['n']
        tot.update(y=y, n=n, s=s, f=f)
        if not a.list:
            print(f'  {p["id"]:7} {p["name"][:16]:16} yes {y}  no {n}  say {s}  pairs {f}  = {y + n + s + f}')
    print(f'{len(pats)} patterns: {tot["y"]} yes, {tot["n"]} no, {tot["s"]} say it, {tot["f"]} in pairs = {sum(tot.values())} questions')
    if errors:
        print(f'\n{len(errors)} problem(s):')
        for e in errors:
            print('  ✗', e)
        sys.exit(1)
    print('all checks pass')
    if a.write:
        if a.file:
            sys.exit('--write installs every file, not one')
        out = {'c': {}, 'm': {}, 'q': {}}
        for p in pats:
            out['c'][p['id']] = p['cond']
            out['m'][p['id']] = p['miss']
            rows = []
            for q in p['q']:
                zh, py = C.say(q['zh'])
                zh2, py2 = C.say(q['zh2']) if q['zh2'] else ('', '')
                l = max([p['l']] + [C.lesson_of(x) for x in (zh, zh2) if x])
                rows.append([q['k'], q['sit'], zh, py, q['why'], zh2, py2, l])
            out['q'][p['id']] = rows
        if not OUT.exists():
            OUT.write_text(HEADER + 'const GRAMQ = {};\n', encoding='utf-8')
        applib.write_data('GRAMQ', out)
        print(f'wrote data/gramq.js ({OUT.stat().st_size // 1024} KB)')


if __name__ == '__main__':
    main()
