#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Check the sentences and the word pages, and install them into data/sentences.js.

    python3 tools/check_sentences.py                    every file: the report
    python3 tools/check_sentences.py --file tools/content/sentences/B3-L1.txt    one file
    python3 tools/check_sentences.py --fill FILE        write the pinyin column of FILE where it is empty
    python3 tools/check_sentences.py --list             every sentence numbered, for a native speaker to mark
    python3 tools/check_sentences.py --write            also (re)write data/sentences.js

The sentences live in tools/content/sentences/*.txt, the word pages in tools/content/wordpages/*.txt. The format
of each is at the top of its 00-format.txt.

Rules, enforced here:
  * a sentence of a lesson uses only characters met by the end of that lesson (numerals allowed); a sentence of the
    Core 1000 (a file whose header says "core") uses the course's characters and those of its own target word;
  * its target word is in it (a separable verb's characters in order), and its grammar point, when it names one,
    is a grammar point of that lesson or an earlier one; a target is the latest word written that way by its lesson,
    and where one lesson lists a word twice (亂 the adverb, 亂 the state verb) the second is named by its id: 亂 w1677;
  * its pinyin is the course's reading of it (tools/check_usage.py reads it; a reading can be forced in the Chinese,
    你得(děi)去, as in the usage phrases) — --fill writes it;
  * nothing tools/check_register.py looks for (mainland wording, erhua), unless the course itself teaches the word;
  * no sentence twice;
  * every word of a covered lesson that is not a name has three sentences, short (6–10 characters), middle (10–16)
    and long (16–24, with a comma: two clauses); every grammar point of a covered lesson has eight;
  * a word page names a word of the course; its 搭配 chunks each hold the word and use only characters the course
    teaches; its 比一比 has the other word and the test that decides;
    its 台灣 is a plain note on what the word brings with it in Taiwan.
What a reader checks: that a person in Taipei would say it. --list prints the list to mark.
"""
import argparse, itertools, json, re, sys, unicodedata
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import applib  # noqa: E402
from check_usage import Reader, head_of, frame_of, word_groups, said_tones, plain, tone, NUM  # noqa: E402
from check_register import TERMS, ERHUA, LOOK  # noqa: E402

ROOT = applib.ROOT
SRC = ROOT / 'tools' / 'content' / 'sentences'
PAGES = ROOT / 'tools' / 'content' / 'wordpages'
OUT = ROOT / 'data' / 'sentences.js'
HAN = re.compile(r'[㐀-鿿]')
BANDS = [(6, 10), (10, 16), (16, 24)]
HEADER = ('/* SENTENCES — original sentences around every word and grammar point, and the word pages (搭配, 比一比). '
          'Installed by tools/check_sentences.py --write from tools/content/sentences/ and tools/content/wordpages/; '
          'never edit by hand. Loaded when a screen needs it, not at start-up. */\n')


def is_name(w):
    return not w['pos'] or bool(re.search(r'^a (woman|man) from|name of a', w['m']))


def bare(zh):
    """The Chinese without forced readings: 你得(děi)去 → 你得去."""
    return re.sub(r'\([^)]*\)', '', zh)


def han(s):
    return HAN.findall(bare(s))


def norm_py(p):
    """pinyin compared without spaces, punctuation, apostrophes or capitals; tone marks count"""
    return re.sub(r"[\s'’,.?!:;“”…—\-]", '', unicodedata.normalize('NFC', p).lower())


def parse_sentences(files):
    out = []
    for f in files:
        lesson, core = None, False
        for n, raw in enumerate(f.read_text(encoding='utf-8').split('\n'), 1):
            line = raw.strip()
            if not line:
                continue
            m = re.match(r'#\s*lesson:\s*B(\d+)\s*L(\d+)\s*$', line)
            if m:
                lesson = (int(m.group(1)), int(m.group(2)))
                continue
            if re.match(r'#\s*core\s*$', line):
                core = True
                continue
            if line.startswith('#'):
                continue
            parts = [x.strip() for x in line.split('|')]
            if len(parts) < 4:
                sys.exit(f'{f.name}:{n}: a sentence needs Chinese | pinyin | English | target [| grammar]: {raw}')
            parts += [''] * (6 - len(parts))
            m = re.match(r'(.+?)\s+(w\d+)$', parts[3])      # 亂 w1677: the second of two words written alike in one lesson
            out.append(dict(zh=parts[0], py=parts[1], en=parts[2], tg=m.group(1) if m else parts[3], wid=m.group(2) if m else '', g=parts[4],
                            alt=parts[5], lesson=lesson, core=core, at=f'{f.name}:{n}', file=f, line=n))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--file')
    ap.add_argument('--fill')
    ap.add_argument('--list', action='store_true')
    ap.add_argument('--write', action='store_true')
    ap.add_argument('--warn', action='store_true')
    a = ap.parse_args()

    WORDS = applib.read_data('WORDS')
    GRAMMAR = applib.read_data('GRAMMAR')
    books = {b['n']: b for b in applib.books()}
    gl = lambda b, l: books[b]['first'] + l - 1          # (book, lesson) → the internal lesson index
    lname = lambda l: next((f'B{n} L{l - b["first"] + 1}' for n, b in books.items() if b['first'] <= l < b['first'] + b['count']), '?')
    byT = defaultdict(list)
    for w in WORDS:
        byT[head_of(w)].append(w)
    met = defaultdict(set)                                  # lesson index → characters met by its end
    last = max(w['l'] for w in WORDS)
    chars_at = defaultdict(set)
    for w in WORDS:
        chars_at[w['l']].update(HAN.findall(w['t']))
    acc = set()
    for l in range(1, last + 1):
        acc |= chars_at[l]
        met[l] = set(acc)
    gram_l = {g['id']: int(l) for l, gs in GRAMMAR.items() for g in gs}
    course_texts = {w['t'] for w in WORDS} | {head_of(w) for w in WORDS}

    reader = Reader(WORDS)
    core_words, taught, left_out = {}, {}, defaultdict(int)     # taught: a Core 1000 word the course teaches → its course word
    lesson_of = {w['id']: w['l'] for w in WORDS}
    if (ROOT / 'data' / 'levels.js').exists():
        for r in applib.read_data('LEVELS')['L']:
            forms, py, lv, _rk, cid = r.split('|')
            if int(lv) <= 3 and cid:
                for f in forms.split('／'):
                    taught.setdefault(f, cid.split(',')[0])
            if int(lv) <= 3 and not cid:
                for f in forms.split('／'):
                    core_words.setdefault(f, py)
                    if f not in reader.words:
                        g = said_tones(f, word_groups({'t': f, 'p': py}))
                        if g:
                            reader.words[f] = g
        reader.maxlen = max(len(t) for t in reader.words)

    if a.fill:
        f = Path(a.fill)
        lines = f.read_text(encoding='utf-8').split('\n')
        n = 0
        for i, raw in enumerate(lines):
            if not raw.strip() or raw.strip().startswith('#') or '|' not in raw:
                continue
            parts = [x.strip() for x in raw.split('|')]
            if len(parts) >= 4 and not parts[1]:
                parts[1] = reader.read(parts[0])[1]
                lines[i] = ' | '.join(parts)
                n += 1
        f.write_text('\n'.join(lines), encoding='utf-8')
        print(f'{f.name}: pinyin written on {n} lines')
        return

    files = [Path(a.file)] if a.file else sorted(SRC.glob('B*.txt')) + sorted(SRC.glob('core*.txt'))
    S = parse_sentences(files)
    problems = []
    seen = {}
    per_word = defaultdict(list)
    per_gram = Counter()
    covered = set()
    bad = lambda s, msg: problems.append(f"{s['at']}: {msg} — {s['zh']}")
    out = []
    for s in S:
        zh = bare(s['zh'])
        hs = han(s['zh'])
        if not s['core'] and not s['lesson']:
            bad(s, 'no "# lesson: B3 L1" line above it'); continue
        L = gl(*s['lesson']) if s['lesson'] else last
        if s['lesson']:
            covered.add(L)
        allowed = set(met[L]) | set(NUM)
        tw = None
        cands = [] if s['core'] else ([w for w in byT.get(s['tg'], []) if w['l'] <= L] or [w for w in WORDS if w['t'] == s['tg'] and w['l'] <= L])
        if s['core']:
            if s['tg'] not in core_words and s['tg'] in taught:
                left_out[s['tg']] += 1; continue           # the course teaches it since this sentence was written
            if s['tg'] not in core_words:
                bad(s, f'target {s["tg"]} is not a Core 1000 word the course does not teach'); continue
            allowed |= set(HAN.findall(s['tg']))
            key = 'c:' + s['tg']
        elif cands:                                     # a word's sentence (it may show a grammar point too)
            tw = max(cands, key=lambda w: w['l'])
            if s['wid']:                                # the word is named by its id: the lesson lists it twice
                tw = next((w for w in cands if w['id'] == s['wid']), None)
                if not tw:
                    bad(s, f'target {s["tg"]} {s["wid"]}: no word written {s["tg"]} met by this lesson has that id'); continue
            key = tw['id']
        elif s['g']:                                    # a grammar point's sentence: its target is the pattern, pieces in order (不管…都)
            key = 'g:' + s['g']
            pieces = [x for x in re.split(r'[…\.]+', s['tg']) if x]
            if not pieces or not re.search('.*?'.join(map(re.escape, pieces)), zh):
                bad(s, f'its pattern {s["tg"]} is not in it')
        else:
            bad(s, f'target {s["tg"]} is not a course word met by this lesson'); continue
        unmet = sorted({c for c in hs if c not in allowed})
        if unmet:
            bad(s, 'characters not met yet: ' + ' '.join(unmet))
        tgt = s['tg']
        if not key.startswith('g:') and tgt not in zh:
            sep = tw is not None and 'sep' in (tw.get('pos') or '')
            if not (sep and re.search('.*?'.join(map(re.escape, tgt)), zh)) and (frame_of(tgt) or '\0') not in zh:
                bad(s, f'its target {tgt} is not in it')
        if s['g']:
            if s['g'] not in gram_l:
                bad(s, f'no grammar point {s["g"]}')
            elif gram_l[s['g']] > L:
                bad(s, f'grammar point {s["g"]} comes after this lesson')
            else:
                per_gram[s['g']] += 1
        if zh in seen:
            bad(s, f'the same sentence as {seen[zh]}')
        seen[zh] = s['at']
        for t in list(TERMS) + list(ERHUA) + list(LOOK):
            if t in zh and not any(t in ct for ct in course_texts):
                bad(s, f'register: {t}')
        want = reader.read(s['zh'])[1]
        seg = ' '.join(t[3] for t in reader.toks)       # the sentence cut into words as read, for 排一排's tiles: 這 家 店 的 果汁 …
        if not s['py']:
            bad(s, 'no pinyin (python3 tools/check_sentences.py --fill FILE)')
        elif want.count('?') > bare(s['zh']).count('？'):    # the reader knows no reading for a character: force it, 黑(hēi)
            bad(s, f'a character has no reading: {want}')
        elif norm_py(s['py']) != norm_py(want):
            bad(s, f'pinyin is not the course reading: {want}')
        if not s['en']:
            bad(s, 'no English')
        if not key.startswith('g:'):
            per_word[key].append(len(hs))
        row = [seg, want, s['en'], L, key, s['g']]
        if s['alt']:                                     # one other way to say it (翻一翻): the same rules, its reading worked out
            alt = bare(s['alt'])
            if alt == zh:
                bad(s, 'its other way is the sentence itself')
            if alt[-1:] not in '。？！':
                bad(s, 'its other way wants to end in 。？！')
            un = sorted({c for c in han(s['alt']) if c not in allowed})
            if un:
                bad(s, 'its other way uses characters not met yet: ' + ' '.join(un))
            for t in list(TERMS) + list(ERHUA) + list(LOOK):
                if t in alt and not any(t in ct for ct in course_texts):
                    bad(s, f'its other way, register: {t}')
            apy = reader.read(s['alt'])[1]
            if apy.count('?') > alt.count('？'):
                bad(s, f'its other way has a character with no reading: {apy}')
            row += [alt, apy]
        out.append(row)

    # coverage: three sentences a word, one in each band; eight a grammar point
    for L in sorted(covered):
        for w in WORDS:
            if w['l'] != L or is_name(w) or re.search(r'[+＋]|number|noun', w['t']):
                continue
            n = sorted(per_word.get(w['id'], []))
            if len(n) < 3:
                problems.append(f'{w["t"]} (lesson {L}): {len(n)} sentences, not 3')
                continue
            fit = any(all(BANDS[i][0] <= x <= BANDS[i][1] for i, x in enumerate(c)) for c in itertools.combinations(n, 3))
            if not fit:
                problems.append(f'{w["t"]} (lesson {L}): lengths {n} — wants one of 6–10, one of 10–16, one of 16–24 characters')
        for g in GRAMMAR.get(str(L), []):
            if per_gram[g['id']] < 8:
                problems.append(f'grammar {g["id"]} (lesson {L}): {per_gram[g["id"]]} sentences, not 8')
    for k, n in per_word.items():                     # a Core 1000 word: three sentences, one in each band, as a course word
        if k.startswith('c:'):
            n = sorted(n)
            if len(n) < 3 or not any(all(BANDS[i][0] <= x <= BANDS[i][1] for i, x in enumerate(c)) for c in itertools.combinations(n, 3)):
                problems.append(f'{k[2:]} (Core 1000): lengths {n} — wants three: one of 6–10, one of 10–16, one of 16–24 characters')
    for s in S:
        if not s['g'] and len(han(s['zh'])) > 16 and '，' not in s['zh']:
            problems.append(f"{s['at']}: a long sentence wants two clauses (a comma) — {s['zh']}")

    # the trap of each grammar point, one line, for its pattern card in Grammar
    traps = {}
    tf = SRC / 'traps.txt'
    if tf.exists() and not a.file:
        for n, raw in enumerate(tf.read_text(encoding='utf-8').split('\n'), 1):
            line = raw.strip()
            if not line or line.startswith('#'):
                continue
            gid, _, trap = (x.strip() for x in line.partition('|'))
            if gid not in gram_l or not trap:
                problems.append(f'traps.txt:{n}: wants "grammar id | the trap" — {line}'); continue
            if gid in traps:
                problems.append(f'traps.txt:{n}: {gid} twice')
            un = sorted({c for c in HAN.findall(trap) if c not in met[gram_l[gid]] and c not in NUM})
            if un:
                problems.append(f'traps.txt:{n}: characters not met by its lesson: {" ".join(un)}')
            traps[gid] = trap
        for L in sorted(covered):
            for g in GRAMMAR.get(str(L), []):
                if g['id'] not in traps:
                    problems.append(f'grammar {g["id"]} (lesson {L}): no trap in traps.txt')

    # word pages
    pages = {}
    allchars = met[last] | set(NUM)
    for f in sorted(PAGES.glob('*.txt')) if PAGES.exists() and not a.file else []:
        head = None
        fm = re.match(r'B(\d+)-L(\d+)', f.stem)
        pl = gl(int(fm.group(1)), int(fm.group(2))) if fm else last   # a lesson's page is for that lesson's word (換 of Book 3, not of Book 2)
        for n, raw in enumerate(f.read_text(encoding='utf-8').split('\n'), 1):
            line = raw.strip()
            if not line or (line.startswith('#') and not line.startswith('## ')):
                continue
            at = f'{f.name}:{n}'
            if line.startswith('## '):
                t, _, py = line[3:].partition('|')       # "## 當 | dàng": the reading picks one of two words written alike
                t, py = t.strip(), py.strip()
                ws = byT.get(t) or [w for w in WORDS if w['t'] == t]
                if re.fullmatch(r'w\d+', py):                # or the word's id, when even the reading is the same (分 minute, 分 point)
                    ws = [w for w in ws if w['id'] == py]
                elif py:
                    ws = [w for w in ws if norm_py(w['p']) == norm_py(py)]
                if not ws:
                    problems.append(f'{at}: {t} is not a course word'); head = None; continue
                hw = max([w for w in ws if w['l'] <= pl] or ws, key=lambda w: w['l'])
                head = (t, hw['id']); pages.setdefault(hw['id'], {})
                continue
            if head is None:
                continue
            field, _, rest = line.partition(':')
            field = field.strip()
            if field == '搭配':
                chunks = [c.strip() for c in re.split(r'[·・]', rest) if c.strip()]
                for c in chunks:
                    # a saying of six characters or more is also used by its first four (買東西要貨比三家), and whole it is too long for the card's line
                    if not (head[0] in c or (len(head[0]) >= 6 and head[0][:4] in c) or (frame_of(head[0]) or '\0') in c or re.search('.*?'.join(map(re.escape, head[0])), c)):
                        problems.append(f'{at}: 搭配 {c} does not hold {head[0]}')
                    un = sorted({x for x in HAN.findall(c) if x not in allchars})
                    if un:
                        problems.append(f'{at}: 搭配 {c} uses characters the course does not teach: {" ".join(un)}')
                if not 3 <= len(chunks) <= 6:
                    problems.append(f'{at}: {head[0]} has {len(chunks)} chunks, wants four to six')
                pages[head[1]]['c'] = chunks
            elif field == '比一比':
                other, _, test = rest.partition('|')
                if not other.strip() or not test.strip():
                    problems.append(f'{at}: 比一比 wants "other word | the test that decides"')
                pages[head[1]]['v'] = [other.strip(), test.strip()]
            elif field == '台灣':
                pages[head[1]]['n'] = rest.strip()
            else:
                problems.append(f'{at}: "{field}:" is not 搭配:, 比一比: or 台灣:')

    # the class's sentences and corrections (tools/content/class/, written by another session from his class notes).
    # She is the authority: a sentence is never reworded and the vocabulary and reading rules only warn. Rows carry a
    # ninth field, 1 for 老師 (she said it or recast it), 2 for 同學 (a classmate's sentence she accepted).
    warns, fixes = [], []
    heads = {}
    for gid, gl_ in gram_l.items():
        g = next(x for x in GRAMMAR[str(gl_)] if x['id'] == gid)
        heads[gid] = (gl_, g['t'].split(' · ')[0])
    def gram_of_tag(tag, L):
        """the grammar point a class file names (……的話, 不管…都, 恐怕／怕), among its lesson's: by its characters"""
        if not tag:
            return ''
        first = re.split(r'[／/]', tag)[0]
        a_ = ''.join(HAN.findall(first))
        for gid, (gl_, h) in heads.items():
            b_ = ''.join(HAN.findall(h))
            if gl_ == L and a_ and b_ and (a_ == b_ or a_ in b_ or (len(b_) >= 2 and b_ in a_)):
                return gid
        return ''
    def pat_of(h):
        """a grammar point's head as a pattern its pieces in order: 受到（…的）影響 → 受到.*?影響; None when too loose"""
        h = re.sub(r'（[^）]*）', '…', h)
        if 'vs' in h:
            return None
        pieces = []
        for piece in re.split(r'…+|\s\+\s|\+', h):
            alts = [''.join(HAN.findall(x)) for x in piece.split('/')]
            alts = [x for x in alts if x]
            if alts:
                pieces.append('(' + '|'.join(map(re.escape, alts)) + ')')
        if not pieces or (len(pieces) == 1 and len(pieces[0]) <= 3 and pieces[0][1] in '是上成說談'):
            return None
        return re.compile('.*?'.join(pieces))
    pats = {gid: pat_of(h) for gid, (_l, h) in heads.items()}
    CLASS = ROOT / 'tools' / 'content' / 'class'
    people = [w['t'] for w in WORDS if re.search(r'^a (woman|man) from', w['m'])
              or (re.search(r'name of a', w['m']) and not re.search(r'place|district|area|city|mountain|county|town', w['m']))]
    names = sorted(set(people) | {t[-2:] for t in people if len(t) >= 3}, key=len, reverse=True)   # 馬安同 and 安同
    for f in sorted(CLASS.glob('B*-L*.txt')) if CLASS.exists() and not a.file else []:
        fm = re.fullmatch(r'B(\d+)-L(\d+)(-corrections)?', f.stem)
        if not fm:
            continue
        L = gl(int(fm.group(1)), int(fm.group(2)))
        covered_cls = L
        for n, raw in enumerate(f.read_text(encoding='utf-8').split('\n'), 1):
            line = raw.strip()
            if not line or line.startswith('#'):
                continue
            at = f'class/{f.name}:{n}'
            parts = [x.strip() for x in line.split('|')]
            for nm in names:
                if any(nm in x for x in parts[:1] + parts[1:2] if fm.group(3)) or (not fm.group(3) and nm in parts[0]):
                    problems.append(f'{at}: a name ({nm}): replace it with 同學 — {parts[0]}')
            if fm.group(3):                              # what a student said | what she changed it to (／ two versions)
                if len(parts) != 2 or not all(parts):
                    problems.append(f'{at}: wants "what was said | what she changed it to"'); continue
                right = parts[1].split('／')
                gid = ''
                best = 0
                for g_, (gl_, h) in heads.items():
                    if gl_ != L or not pats[g_]:
                        continue
                    if any(pats[g_].search(r) for r in [parts[0]] + right) and len(pats[g_].pattern) > best:
                        gid, best = g_, len(pats[g_].pattern)
                fixes.append([parts[0], right, L, gid])
                continue
            if len(parts) != 6:
                problems.append(f'{at}: wants six fields: Chinese | pinyin | English | target | grammar | source'); continue
            zh, py, en, tg, gtag, src = parts
            if src not in ('老師', '同學'):
                problems.append(f'{at}: source is 老師 or 同學, not {src}')
            if not py:
                problems.append(f'{at}: no pinyin (fill it, check it by hand, write it back)'); continue
            if not en:
                problems.append(f'{at}: no English')
            want = reader.read(zh)[1]
            seg = ' '.join(t[3] for t in reader.toks)
            un = sorted({c for c in han(zh) if c not in met[L] and c not in NUM})
            if un:
                warns.append(f'{at}: characters not met by its lesson: {" ".join(un)} — {zh}')
            if norm_py(py) != norm_py(want):
                warns.append(f'{at}: pinyin differs from the course reading ({want}) — kept as written: {py}')
            gid = gram_of_tag(gtag, L)
            cands = [w for w in byT.get(tg, []) if w['l'] <= L] or [w for w in WORDS if w['t'] == tg and w['l'] <= L]
            key = max(cands, key=lambda w: w['l'])['id'] if cands else ('g:' + gid if gid else 'cl:' + tg)
            if tg and tg not in zh and not re.search('.*?'.join(map(re.escape, [x for x in re.split(r'[…．.\s]+', tg) if x])), zh):
                warns.append(f'{at}: its target {tg} is not in it — {zh}')
            out.append([seg, py, en, L, key, gid, '', '', 1 if src == '老師' else 2])
    ncls = sum(1 for r in out if len(r) > 8)

    if a.list:
        print('# Every sentence the app shows, numbered: mark the ones a person in Taipei would not say. A marked sentence')
        print('# is removed, not argued with. "also" is the other way to say it, shown in 翻一翻.\n')
        for i, s in enumerate(out, 1):
            print(f'{i:5d}  {s[0].replace(" ", "")}  ·  {s[2]}')
            if len(s) > 6:
                print(f'       also: {s[6]}')
        return
    for p in problems:
        print(p)
    nw = len([k for k in per_word if not k.startswith('c:')])
    print(f'{len(out)} sentences in {len(files)} files · {sum(per_gram.values())} for {len(per_gram)} grammar points · '
          f'{nw} course words and {len([k for k in per_word if k.startswith("c:")])} Core 1000 words with sentences · '
          f'{len(pages)} word pages · {ncls} class sentences and {len(fixes)} corrections '
          f'({sum(1 for x in fixes if x[3])} on a grammar point) · {len(problems)} problem(s)')
    if left_out:
        by = defaultdict(list)
        for t in left_out:
            by[lesson_of.get(taught[t], 0)].append(t)
        have = {l for l, ts in by.items() if any(taught[t] in per_word for t in ts)}   # lessons whose own sentence file is written
        wait = {l: ts for l, ts in by.items() if l not in have}
        print(f'{sum(left_out.values())} Core 1000 sentences left out: the course teaches their {len(left_out)} words now'
              + (f' ({", ".join(lname(l) for l in sorted(have))}: the lesson has its own sentences)' if have else '') + '.'
              + (' Still without sentences until their lesson\'s file is written: '
                 + ' · '.join(f'{lname(l)} {" ".join(ts)}' for l, ts in sorted(wait.items())) if wait else ''))
    if warns:
        print(f'{len(warns)} class warning(s), kept as she said it (--warn lists them)')
    if a.warn:
        for w_ in warns:
            print('  warn', w_)
    if problems:
        sys.exit(1)
    if a.write:
        idx = defaultdict(list)
        gidx = defaultdict(list)
        for i, s in enumerate(out):
            if s[5]:
                gidx[s[5]].append(i)
            idx[s[4]].append(i)
        data = dict(s=out, w=idx, g=gidx, p=pages, t=traps, x=fixes)
        if not OUT.exists():
            OUT.write_text(HEADER + 'const SENTENCES = {};\n', encoding='utf-8')
        applib.write_data('SENTENCES', data)
        print('wrote', OUT.relative_to(ROOT), f'({OUT.stat().st_size // 1024} KB)')


if __name__ == '__main__':
    main()
