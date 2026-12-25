#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Check the listening items and the TOCFL practice sets, and install them into data/listening.js.

    python3 tools/check_listening.py                 every file: the report, counts per lesson and per set
    python3 tools/check_listening.py --file FILE     one file
    python3 tools/check_listening.py --write         also (re)write data/listening.js

Lesson items live in tools/content/listening/B3-L<n>.txt, the TOCFL practice sets in tools/content/tocfl/*.txt. The
format is at the top of tools/content/listening/00-format.txt.

Rules, enforced here:
  * a lesson item uses only characters met by the end of its lesson (numerals allowed), except those of at most one
    new word, which it declares with its reading and meaning (`new:`);
  * a TOCFL item uses only characters of the course and of the words of TBCL levels 1 to 3, and the tool states which
    levels its words come from (the longest TBCL word at each place);
  * every line reads with the course's pinyin, with no character left without a reading (force one in place: 得(děi));
  * nothing tools/check_register.py looks for, unless the course teaches the word;
  * a dialogue has two speakers (A and B) and four to eight lines; a passage is 120 to 250 characters; a reading item
    is a text to read; every item has two or three questions with four choices, exactly one marked right (*);
  * a lesson has six dialogues and two passages; ids are unique within a file and never change once shipped.
What a reader checks: that it sounds like Taipei, and that a wrong choice cannot be ruled out by spotting a word.
"""
import argparse, json, re, sys
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import applib  # noqa: E402
from check_usage import Reader, head_of, word_groups, said_tones, NUM  # noqa: E402
from check_register import TERMS, ERHUA, LOOK  # noqa: E402

ROOT = applib.ROOT
SRC = ROOT / 'tools' / 'content' / 'listening'
TOC = ROOT / 'tools' / 'content' / 'tocfl'
OUT = ROOT / 'data' / 'listening.js'
HAN = re.compile(r'[㐀-鿿]')
HEADER = ('/* LISTENING — original listening items for each Book 3 lesson and the TOCFL practice sets. Installed by '
          'tools/check_listening.py --write from tools/content/listening/ and tools/content/tocfl/; never edit by hand. '
          'Loaded when a screen needs it, not at start-up. */\n')


def bare(zh):
    return re.sub(r'\([^)]*\)', '', zh)


def parse(f):
    """→ (lesson (book, n) or None, set name or None, [item])"""
    lesson = tset = None
    items, cur = [], None
    for n, raw in enumerate(f.read_text(encoding='utf-8').split('\n'), 1):
        line = raw.strip()
        at = f'{f.name}:{n}'
        if not line:
            continue
        m = re.match(r'#\s*lesson:\s*B(\d+)\s*L(\d+)\s*$', line)
        if m:
            lesson = (int(m.group(1)), int(m.group(2))); continue
        m = re.match(r'#\s*set:\s*(listening|reading)\s*$', line)
        if m:
            tset = m.group(1); continue
        if line.startswith('#'):
            continue
        if line.startswith('=='):
            parts = [x.strip() for x in line[2:].split('|')]
            cur = dict(id=parts[0], kind=(parts[1] if len(parts) > 1 else ''), title=(parts[2] if len(parts) > 2 else ''),
                       lines=[], q=[], new=None, at=at)
            items.append(cur); continue
        if cur is None:
            sys.exit(f'{at}: a line before the first "== id | kind | title"')
        key, _, rest = line.partition(':')
        key = key.strip()
        if key in ('A', 'B', 'T'):
            zh, _, en = (x.strip() for x in rest.partition('|'))
            cur['lines'].append(dict(spk=key, zh=zh, en=en, at=at))
        elif key == 'q':
            parts = [x.strip() for x in rest.split('|')]
            cur['q'].append(dict(zh=parts[0], en=parts[1] if len(parts) > 1 else '', ch=parts[2:], at=at))
        elif key == 'new':
            parts = [x.strip() for x in rest.split('|')]
            cur['new'] = parts
        else:
            sys.exit(f'{at}: "{key}:" is none of A: B: T: q: new:')
    return lesson, tset, items


def of_course_words(t, course):
    """whether t can be cut into two or more words the course teaches (沒有 = 沒 + 有)"""
    ok = [True] + [False] * len(t)
    for i in range(1, len(t) + 1):
        ok[i] = any(ok[j] and t[j:i] in course and (j or i < len(t)) for j in range(i))
    return ok[len(t)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--file')
    ap.add_argument('--write', action='store_true')
    a = ap.parse_args()

    WORDS = applib.read_data('WORDS')
    books = {b['n']: b for b in applib.books()}
    gl = lambda b, l: books[b]['first'] + l - 1
    last = max(w['l'] for w in WORDS)
    chars_at = defaultdict(set)
    for w in WORDS:
        chars_at[w['l']].update(HAN.findall(w['t']))
    met, acc = {}, set()
    for l in range(1, last + 1):
        acc |= chars_at[l]
        met[l] = set(acc)
    course_texts = {w['t'] for w in WORDS} | {head_of(w) for w in WORDS}
    reader = Reader(WORDS)
    # the TBCL list: levels by form, and the characters of levels 1 to 3
    LV = applib.read_data('LEVELS')
    tbcl, low = {}, set()
    for r in LV['L']:
        forms, py, lv, _rk, _cid = r.split('|')
        for f in forms.split('／'):
            tbcl.setdefault(f, int(lv))
            if int(lv) <= 3:
                low.update(HAN.findall(f))
                if f not in reader.words:
                    g = said_tones(f, word_groups({'t': f, 'p': py}))      # 一半 yíbàn, as the sentences read it
                    if g:
                        reader.words[f] = g
    reader.maxlen = max(len(t) for t in reader.words)
    tmax = max(len(f) for f in tbcl)

    def levels_of(text):
        """the TBCL level of each word found, longest match first"""
        out, i = [], 0
        while i < len(text):
            for L in range(min(tmax, len(text) - i), 0, -1):
                s = text[i:i + L]
                if s in tbcl and HAN.match(s[0]):
                    out.append(tbcl[s]); i += L; break
            else:
                i += 1
        return out

    files = [Path(a.file)] if a.file else sorted(SRC.glob('B*.txt')) + sorted(TOC.glob('*.txt'))
    problems, out, report = [], [], []
    for f in files:
        lesson, tset, items = parse(f)
        if f.name.startswith('00-'):
            continue
        if not lesson and not tset:
            problems.append(f'{f.name}: no "# lesson: B3 L1" or "# set: listening" line'); continue
        L = gl(*lesson) if lesson else last
        allowed = (met[L] if lesson else (met[last] | low)) | set(NUM)
        ids = set()
        kinds = Counter()
        lvs_file = Counter()
        for it in items:
            bad = lambda msg: problems.append(f"{it['at']}: {it['id']}: {msg}")
            if not re.fullmatch(r'[a-z0-9-]{1,16}', it['id']) or it['id'] in ids:
                bad('the id is missing, not lower-case letters and digits, or used twice')
            ids.add(it['id'])
            kind = it['kind']
            kinds[kind] += 1
            if kind not in ('dialogue', 'passage', 'reading'):
                bad(f'kind "{kind}" is none of dialogue, passage, reading')
            text = ''.join(bare(x['zh']) for x in it['lines'])
            extra = set()
            if it['new']:
                if not lesson:
                    bad('a TOCFL item declares no new word')
                elif len(it['new']) != 3 or not all(it['new']):
                    bad('new: wants "word | pinyin | meaning"')
                else:
                    extra = set(HAN.findall(it['new'][0]))
                    if it['new'][0] not in text:
                        bad(f'its new word {it["new"][0]} is not in it')
            if kind == 'dialogue':
                spk = {x['spk'] for x in it['lines']}
                if spk != {'A', 'B'} or not 4 <= len(it['lines']) <= 8:
                    bad(f'a dialogue wants A and B, four to eight lines (has {len(it["lines"])}, speakers {"".join(sorted(spk))})')
            else:
                if any(x['spk'] != 'T' for x in it['lines']):
                    bad('a passage or a reading is T: lines only')
                n = len(HAN.findall(text))
                if kind == 'passage' and not 120 <= n <= 250:
                    bad(f'a passage wants 120 to 250 characters (has {n})')
                if kind == 'reading' and not 15 <= n <= 300:
                    bad(f'a reading wants 15 to 300 characters (has {n})')
            if not 2 <= len(it['q']) <= 3:
                bad(f'{len(it["q"])} questions, wants two or three')
            lines_out, qs_out, seen_w = [], [], []
            for x in it['lines'] + [dict(zh=q['zh'], en=q['en'], at=q['at'], q=1) for q in it['q']] + \
                    [dict(zh=c.lstrip('*').strip(), en='', at=q['at'], c=1) for q in it['q'] for c in q['ch']]:
                zh = bare(x['zh'])
                un = sorted({c for c in HAN.findall(zh) if c not in allowed and c not in extra})
                if un:
                    problems.append(f"{x['at']}: characters not met yet: {' '.join(un)} — {zh}")
                for t in list(TERMS) + list(ERHUA) + list(LOOK):
                    if t in zh and not any(t in ct for ct in course_texts):
                        problems.append(f"{x['at']}: register: {t} — {zh}")
                py = reader.read(x['zh'])[1] if HAN.search(zh) else zh
                x['seg'] = ' '.join(t[3] for t in reader.toks) if HAN.search(zh) else zh   # cut into words: the player's taps
                if not x.get('q') and not x.get('c'):
                    seen_w.extend(t[3] for t in reader.toks if t[0] == 'w')
                if py.count('?') > zh.count('？'):
                    problems.append(f"{x['at']}: a character has no reading: {py}")
                if not x.get('c') and not x['en']:
                    problems.append(f"{x['at']}: no English — {zh}")
                x['py'] = py
            for x in it['lines']:
                lines_out.append([x['spk'], x['seg'], x['py'], x['en']])
            for q in it['q']:
                right = [i for i, c in enumerate(q['ch']) if c.startswith('*')]
                if len(q['ch']) != 4 or len(right) != 1:
                    problems.append(f"{q['at']}: a question wants four choices, one marked * — {q['zh']}")
                chs = [bare(c.lstrip('*').strip()) for c in q['ch']]
                if len(set(chs)) != len(chs):
                    problems.append(f"{q['at']}: two choices are the same — {q['zh']}")
                qs_out.append([bare(q['zh']), q['en'], chs, right[0] if right else 0])
            lv = levels_of(text)
            lvs_file.update(lv)
            gid = (f'b{lesson[0]}l{lesson[1]}-' if lesson else f't{tset[0][0]}-') + it['id']   # b3l1-d1, tl-l07: one id across files
            item = dict(id=gid, k=kind[0], t=it['title'], l=lines_out, q=qs_out)
            if lesson:
                item['L'] = L
            else:
                item['s'] = tset[0]
                item['lv'] = sorted(set(lv))
                # the TBCL words in it that the course does not teach: a missed item puts them in My words
                # (not one made whole of course words, 沒有 看到 一下: those he can read already)
                item['w'] = list(dict.fromkeys(w for w in seen_w if w in tbcl and w not in course_texts
                                               and not of_course_words(w, course_texts | set('一二三四五六七八九十兩百千萬'))))
            if it['new']:
                item['n'] = it['new']
            out.append(item)
        if lesson:
            if kinds['dialogue'] != 6 or kinds['passage'] != 2:
                problems.append(f'{f.name}: a lesson wants six dialogues and two passages (has {kinds["dialogue"]} and {kinds["passage"]})')
            report.append(f'B{lesson[0]} L{lesson[1]}: {kinds["dialogue"]} dialogues · {kinds["passage"]} passages · '
                          f'{sum(len(i["q"]) for i in items)} questions')
        else:
            tot = sum(lvs_file.values()) or 1
            report.append(f'TOCFL {tset}: {len(items)} items · {sum(len(i["q"]) for i in items)} questions · words by TBCL level: '
                          + ' · '.join(f'L{k} {round(100 * v / tot)}%' for k, v in sorted(lvs_file.items())))
    for p in problems:
        print(p)
    for r in report:
        print(r)
    print(f'{len(out)} items in {len(files)} files · {len(problems)} problem(s)')
    if problems:
        sys.exit(1)
    if a.write:
        if not OUT.exists():
            OUT.write_text(HEADER + 'const LISTENING = {};\n', encoding='utf-8')
        applib.write_data('LISTENING', dict(items=out))
        print('wrote', OUT.relative_to(ROOT), f'({OUT.stat().st_size // 1024} KB)')


if __name__ == '__main__':
    main()
