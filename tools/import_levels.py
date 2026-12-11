#!/usr/bin/env python3
"""Taiwan's official word lists, matched to the course: writes data/levels.js.

    python3 tools/import_levels.py                  the report (nothing is written)
    python3 tools/import_levels.py --md             the report as the tables in docs/content.md
    python3 tools/import_levels.py --write          the report, and data/levels.js

The files it reads are downloaded by hand and kept outside the repository, in ~/.cache/zika-levels/ (or --dir):

  tbcl2026.xlsx  《TBCL華語文詞表2026修訂版》 (main list and appendices), 國家教育研究院,
                 https://coct.naer.edu.tw/page.jsp?ID=41 — CC BY 4.0 (姓名標示). 13,290 words, levels 1 to 7.
  freq.xlsx      《通用詞頻表》 from the same page, CC BY 4.0: the overall rank (綜合序位) of each word.
  8000.xlsx      《華語八千詞表》 20240923, in 8000zhuyin_202611.zip from https://tocfl.edu.tw/tocfl/index.php/exam/download,
                 華測會. No licence is given with it, so only a level number per course word is kept from it
                 (docs/decisions.md, 11 December 2026); the list itself is not shipped.

The rules (docs/content.md, "Word levels"):
  - a form is a word as written, without the list's homograph number (筆1 → 筆); "爸爸／爸" is two forms, and the
    list's variant column (參考詞) adds more; a course word "故宮博物院（故宮）" is two forms, "忘（了）" is 忘了 and 忘;
  - a form ending in 兒 also matches the same form without it (一會兒 ↔ 一會);
  - a word listed more than once (two readings, two parts of speech) takes its lowest level;
  - a course word in neither list is "class only";
  - a TBCL word no course word matches is a gap word: its reading is the list's, checked against assets/dict.txt,
    and, for levels 1 to 3 (the Core 1000), its meaning: hand-written in tools/content/core-glosses.txt, or else the first
    gloss dict.txt gives for that reading.

data/levels.js holds one line, `const LEVELS = {...};`:
  src   the credit line, shown in Settings → About
  n     entries per TBCL level, index 1..7
  e     the 八千詞 band names, index 1..7
  w     course word id → [TBCL level or 0, 八千詞 band or 0]; a course word not in it is class only
  L     every word of the TBCL main list as "forms|pinyin|level|rank|course id": forms joined by ／, rank 0 when the
        frequency list does not have it, course id empty for a gap word
  m     index in L → meaning, for the gap words of levels 1 to 3
The tool never touches a deck."""
import argparse
import json
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
import zipfile
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from applib import ROOT, read_data, write_data, books  # noqa: E402

NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main',
      'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
E8000 = ['', '準備一', '準備二', '入門', '基礎', '進階', '高階', '流利']
E8000_SHEETS = {'Novice 1': 1, 'Novice 2': 2, 'Level 1': 3, 'Level 2': 4, 'Level 3': 5, 'Level 4': 6, 'Level 5': 7}
CREDIT = ('Word levels: 《TBCL華語文詞表2026修訂版》 and 《通用詞頻表》, 國家教育研究院 (National Academy for Educational '
          'Research), https://coct.naer.edu.tw/page.jsp?ID=41, CC BY 4.0. Band names from 《華語八千詞表》, 華測會 (SC-TOP).')


def xlsx(path, only=None):
    """{sheet name: [[cell, ...], ...]} from an .xlsx, with the standard library only."""
    z = zipfile.ZipFile(path)
    ss = []
    if 'xl/sharedStrings.xml' in z.namelist():
        for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si', NS):
            ss.append(''.join(t.text or '' for t in si.iter('{%s}t' % NS['m'])))
    wb = ET.fromstring(z.read('xl/workbook.xml'))
    rid = {r.get('Id'): r.get('Target') for r in ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
    out = {}
    for s in wb.find('m:sheets', NS):
        name = s.get('name')
        if only and not only(name):
            continue
        t = rid[s.get('{%s}id' % NS['r'])].lstrip('/')
        t = t if t.startswith('xl/') else 'xl/' + t
        rows = []
        for _, el in ET.iterparse(z.open(t)):
            if el.tag != '{%s}row' % NS['m']:
                continue
            r = {}
            for c in el.findall('m:c', NS):
                col = 0
                for ch in re.match(r'[A-Z]+', c.get('r')).group(0):
                    col = col * 26 + ord(ch) - 64
                v, typ = c.find('m:v', NS), c.get('t')
                if typ == 's' and v is not None:
                    val = ss[int(v.text)]
                elif typ == 'inlineStr':
                    val = ''.join(x.text or '' for x in c.iter('{%s}t' % NS['m']))
                else:
                    val = v.text if v is not None else None
                r[col - 1] = val
            rows.append([r.get(i) for i in range(max(r) + 1)] if r else [])
            el.clear()
        out[name] = rows
    return out


def forms_of(text):
    """The forms a list entry or a course word stands for."""
    text = (text or '').replace('/', '／').replace(' ', '')
    out = []
    for part in text.split('／'):
        part = re.sub(r'\d+$', '', part.strip())
        m = re.match(r'^(.*?)（(.+?)）(.*)$', part)
        if m:   # 故宮博物院（故宮） → both; 忘（了） → 忘了 and 忘
            a, b, c = m.groups()
            if c or len(b) == 1:
                out += [a + b + c, a + c]
            else:
                out += [a + c, b]
        elif part:
            out.append(part)
    return [f for f in dict.fromkeys(out) if f]


def keys_of(form):
    """A form and, for a form ending in 兒, the form without it."""
    return [form, form[:-1]] if len(form) > 2 and form.endswith('兒') else [form]


def plain_py(p):
    """Pinyin without tones, spaces or case, for comparing readings."""
    p = unicodedata.normalize('NFD', (p or '').lower())
    return re.sub(r'[^a-zü]', '', ''.join(ch for ch in p if unicodedata.category(ch) != 'Mn').replace('ü', 'ü'))


def tone_py(p):
    return re.sub(r'[\s\'’·-]', '', unicodedata.normalize('NFC', (p or '').lower().replace('ŏ', 'ǒ').replace('ă', 'ǎ').replace('ĭ', 'ǐ').replace('ĕ', 'ě')))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dir', default=str(Path.home() / '.cache' / 'zika-levels'))
    ap.add_argument('--write', action='store_true')
    ap.add_argument('--md', action='store_true')
    a = ap.parse_args()
    d = Path(a.dir)
    for f in ('tbcl2026.xlsx', 'freq.xlsx', '8000.xlsx'):
        if not (d / f).exists():
            sys.exit(f'{d / f} is missing: download it as the top of this file says')

    words = read_data('WORDS')
    bk = books()
    book_of = lambda l: next((b['n'] for b in bk if b['first'] <= l < b['first'] + b['count']), bk[-1]['n'])
    lesson_of = lambda l: l - next((b['first'] for b in bk if b['first'] <= l < b['first'] + b['count']), 0) + 1

    # the TBCL main list
    sheet = next(v for k, v in xlsx(d / 'tbcl2026.xlsx', lambda n: '主詞表' in n).items())
    head = sheet[0]
    ci = {k: head.index(k) for k in ('詞語', '等級', '漢語拼音', '參考詞（異形詞）')}
    tbcl = []
    for r in sheet[1:]:
        if not r or not r[ci['詞語']]:
            continue
        lv = re.search(r'第(\d)', r[ci['等級']] or '')
        if not lv:
            continue
        fs = forms_of(r[ci['詞語']])
        alt = forms_of(r[ci['參考詞（異形詞）']]) if len(r) > ci['參考詞（異形詞）'] and r[ci['參考詞（異形詞）']] else []
        py = re.sub(r'\s*\(變\).*$', '', (r[ci['漢語拼音']] or '').split(' / ')[0]).strip()
        tbcl.append(dict(forms=fs, alt=alt, lv=int(lv.group(1)), py=py))
    by_key = defaultdict(list)
    for i, e in enumerate(tbcl):
        for f in e['forms'] + e['alt']:
            for k in keys_of(f):
                by_key[k].append(i)

    # the two appendices: a course word in neither main entry takes the level of the affix it is built on (附錄一,
    # 後面 under ～面) or its own level among the open lists of animals, languages, currencies (附錄二)
    apx = {}
    for name, rows in xlsx(d / 'tbcl2026.xlsx', lambda n: '附錄' in n).items():
        h = rows[0]
        for r in rows[1:]:
            lvm = re.search(r'第(\d)', (r[h.index('等級')] if len(r) > h.index('等級') else '') or '')
            if not lvm:
                continue
            col = '相關詞彙' if '相關詞彙' in h else '詞語'
            cell = r[h.index(col)] if len(r) > h.index(col) else ''
            for f in (re.split(r'[、，,]', cell or '') if col == '相關詞彙' else forms_of(cell)):
                f = re.sub(r'\d+$', '', f.strip())
                for k in keys_of(f):
                    if f:
                        apx[k] = min(apx.get(k, 9), int(lvm.group(1)))

    # the 八千詞 list: band per form, the lowest when listed twice
    e8 = {}
    for name, rows in xlsx(d / '8000.xlsx').items():
        band = next((b for k, b in E8000_SHEETS.items() if '(' + k + ')' in name), 0)
        if not band:
            continue
        col = next((i for i, h in enumerate(rows[0]) if h and h.startswith('詞彙')), None)
        for r in rows[1:]:
            if col is None or len(r) <= col or not r[col]:
                continue
            for f in forms_of(r[col]):
                for k in keys_of(f):
                    e8[k] = min(e8.get(k, 9), band)

    # the frequency rank
    rank = {}
    fq = next(iter(xlsx(d / 'freq.xlsx').values()))
    for r in fq[1:]:
        if len(r) > 1 and r[1] and r[0]:
            rank.setdefault(r[1], int(float(r[0])))

    # course words → their entries
    wlev, matched_by, from_apx = {}, {}, 0
    for w in words:
        keys = [k for f in forms_of(w['t']) for k in keys_of(f)]
        hits = sorted({i for k in keys for i in by_key.get(k, [])})
        band = min((e8[k] for k in keys if k in e8), default=0)
        lv = min((tbcl[i]['lv'] for i in hits), default=0) or min((apx[k] for k in keys if k in apx), default=0)
        if lv and not hits:
            from_apx += 1
        if lv or band:
            wlev[w['id']] = [lv, band]
        for i in hits:
            if i not in matched_by or w['l'] < matched_by[i][1]:
                matched_by[i] = (w['id'], w['l'])

    # dict.txt: readings and first glosses
    dic = defaultdict(list)
    for line in (ROOT / 'assets' / 'dict.txt').read_text(encoding='utf-8').split('\n'):
        p = line.split('\t')   # a word, then reading and glosses, once per reading
        for j in range(1, len(p) - 1, 2):
            dic[p[0]].append((p[j], p[j + 1]))
    # hand-written meanings for the Core 1000 gap words (tools/content/core-glosses.txt): the dictionary's first gloss
    # is often not the everyday sense (裡 "lining", 月 "moon"), so every one of them is written by hand and wins
    hand = {}
    hf = ROOT / 'tools' / 'content' / 'core-glosses.txt'
    if hf.exists():
        for line in hf.read_text(encoding='utf-8').split('\n'):
            if line.strip() and not line.startswith('#'):
                f, py, g = (x.strip() for x in line.split('|')[:3])   # a fourth field is the part of speech (check_categories.py)
                hand[(f, py)] = g
    py_bad, no_dict, meanings, unwritten = [], 0, {}, []
    L = []
    for i, e in enumerate(tbcl):
        wid = matched_by.get(i, ('', 0))[0]
        rk = min((rank[f] for f in e['forms'] if f in rank), default=0)
        L.append('|'.join(['／'.join(e['forms']), e['py'], str(e['lv']), str(rk), wid]))
        if wid:
            continue
        f0 = e['forms'][0]
        if e['lv'] <= 3 and ('／'.join(e['forms']), e['py']) in hand:
            meanings[str(i)] = hand[('／'.join(e['forms']), e['py'])]
        elif e['lv'] <= 3:
            unwritten.append(f0)
        ent = next((dic[f] for f in e['forms'] + e['alt'] if f in dic), [])   # 臺灣人 is in the dictionary as 台灣人
        if not ent:
            no_dict += 1
            continue
        same = [g for p, g in ent if tone_py(p) == tone_py(e['py'])]
        if not same and not any(plain_py(p) == plain_py(e['py']) for p, _ in ent):
            py_bad.append(f'{f0} {e["py"]} / dict: {ent[0][0]}')
        if e['lv'] <= 3 and str(i) not in meanings:
            g = (same or [g for _, g in ent])[0]
            meanings[str(i)] = re.split(r';\s*', g)[0][:80]

    # the report
    per = Counter(e['lv'] for e in tbcl)
    course_hits = Counter(tbcl_lv for tbcl_lv, _ in wlev.values() if tbcl_lv)
    only = [w for w in words if not wlev.get(w['id'], [0, 0])[0]]
    only_both = [w for w in words if w['id'] not in wlev]
    per_book = defaultdict(lambda: [0, 0])
    for w in words:
        per_book[book_of(w['l'])][0] += 1
        if w['id'] in wlev and wlev[w['id']][0]:
            per_book[book_of(w['l'])][1] += 1
    gap = Counter(e['lv'] for i, e in enumerate(tbcl) if i not in matched_by)
    core = [i for i, e in enumerate(tbcl) if e['lv'] <= 3]
    if a.md:
        print('| TBCL level | Words in the list | Course words at this level | Gap words (no course word) |\n|---|---|---|---|')
        for lv in range(1, 8):
            print(f'| {lv} | {per[lv]} | {course_hits[lv]} | {gap[lv]} |')
        print(f'| all | {len(tbcl)} | {sum(course_hits.values())} | {sum(gap.values())} |')
        print('\n| Book | Course words | In the TBCL list | Class only (TBCL) |\n|---|---|---|---|')
        for b in sorted(per_book):
            t, h = per_book[b]
            print(f'| {b} | {t} | {h} | {t - h} |')
    else:
        print('TBCL main list:', len(tbcl), 'words ·', ' · '.join(f'L{lv} {per[lv]}' for lv in range(1, 8)))
        print('course words:', len(words), '· with a TBCL level', len(words) - len(only), '· with a 八千詞 band',
              sum(1 for v in wlev.values() if v[1]), '· in neither list (class only)', len(only_both),
              '· with no TBCL level', len(only), f'({from_apx} of those with one take it from an appendix)')
        print('course words by TBCL level:', ' · '.join(f'L{lv} {course_hits[lv]}' for lv in range(1, 8)))
        print('gap words by level:', ' · '.join(f'L{lv} {gap[lv]}' for lv in range(1, 8)))
        print('Core 1000 (TBCL levels 1–3):', len(core), 'words ·', sum(1 for i in core if i in matched_by), 'in the course ·',
              sum(1 for i in core if i not in matched_by), 'gap words, of them', sum(1 for i in core if str(i) in meanings), 'with a meaning')
        print('Core 1000 gap words with no hand-written meaning (tools/content/core-glosses.txt):', len(unwritten), ' '.join(unwritten[:20]))
        print('gap words not in dict.txt:', no_dict, '· reading differs from dict.txt:', len(py_bad))
        for x in py_bad[:15]:
            print('   ', x)
        print('class only, a sample:', ' '.join(w['t'] for w in only_both[:40]))
        for b in sorted(per_book):
            t, h = per_book[b]
            print(f'Book {b}: {t} words, {h} in the TBCL list')
    if a.write:
        out = dict(src=CREDIT, n=[0] + [per[lv] for lv in range(1, 8)], e=E8000, w=wlev, L=L, m=meanings)
        path = ROOT / 'data' / 'levels.js'
        if not path.exists():
            path.write_text("/* LEVELS — Taiwan's official word levels (TBCL 2026, CC BY 4.0, 國家教育研究院) matched to the course: written by "
                            'tools/import_levels.py from the downloaded lists; never edit by hand. Its fields are described at the top of that tool. */\n'
                            'const LEVELS = {};\n', encoding='utf-8')
        write_data('LEVELS', out)
        print('wrote', path.relative_to(ROOT), f'({path.stat().st_size // 1024} KB)')


if __name__ == '__main__':
    main()
