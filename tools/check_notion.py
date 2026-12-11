"""The links from the app into Thorne's Notion notes, Book 3: checked and installed from tools/content/notion-links.txt.

    python3 tools/check_notion.py           checks every line and reports what each grammar point and lesson links to
    python3 tools/check_notion.py --write   installs it into data/notionlinks.js (NOTIONLINKS)

The file is written by his consulting session, which reads the block ids off his pages; this tool never makes one up.
A url is https://app.notion.com/p/<32 hex>, with or without #<32 hex> (the block the page opens scrolled to).

What it writes (keys are the app's own lesson numbers, never shown):
    NOTIONLINKS = {i: the Book 3 index,
               L: {lesson: {p: the lesson page, s: {section key: url}}},
               g: {grammar id: url}}       every Book 3 grammar point, matched to its own heading by the keys; a point
                                           with no heading of its own gets its lesson's 語法 section, else the lesson page
Books 1 and 2 keep the links js/shell.js has for them."""
import argparse
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from applib import ROOT, books, data_file, read_data, write_data  # noqa: E402

SRC = ROOT / 'tools' / 'content' / 'notion-links.txt'
URL = re.compile(r'^https://app\.notion\.com/p/[0-9a-f]{32}(#[0-9a-f]{32})?$')
LES = re.compile(r'^B(\d+)(?: L(\d+))?$')
HEADER = ('/* NOTIONLINKS — the links into Thorne\'s Notion notes for Book 3: lesson pages, their sections and each grammar '
          'point\'s own heading. Installed by tools/check_notion.py --write from tools/content/notion-links.txt; never '
          'edit by hand. */\n')


def head(t):
    """a grammar point's pattern, the part of its title before ' · '"""
    return str(t).split(' · ')[0]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--write', action='store_true')
    a = ap.parse_args()
    first = {b['n']: b for b in books()}
    grammar = read_data('GRAMMAR')
    problems = 0
    out = dict(i='', L={}, g={})
    links = []            # (lesson, keys, url, title) of the grammar lines
    for n, raw in enumerate(SRC.read_text(encoding='utf-8').split('\n'), 1):
        line = raw.strip()
        if not line or line.startswith('#'):
            continue
        f = [x.strip() for x in line.split(' | ')]
        if len(f) != 5:
            print(f'notion-links.txt:{n}: {len(f)} fields, not 5')
            problems += 1
            continue
        les, kind, keys, title, url = f
        if not URL.match(url):
            print(f'notion-links.txt:{n}: not a Notion link of the form https://app.notion.com/p/<32 hex>[#<32 hex>]: {url}')
            problems += 1
            continue
        m = LES.match(les)
        if not m or int(m.group(1)) not in first:
            print(f'notion-links.txt:{n}: "{les}" is not a book or a lesson')
            problems += 1
            continue
        b = first[int(m.group(1))]
        if m.group(2) is None:
            if kind != 'page' or b['n'] != 3:
                print(f'notion-links.txt:{n}: a book line must be the Book 3 index page')
                problems += 1
                continue
            out['i'] = url
            continue
        ln = int(m.group(2))
        if not 1 <= ln <= b['count']:
            print(f'notion-links.txt:{n}: Book {b["n"]} has no Lesson {ln} yet')
            problems += 1
            continue
        lid = str(b['first'] + ln - 1)
        rec = out['L'].setdefault(lid, dict(p='', s={}))
        if kind == 'page':
            if rec['p']:
                print(f'notion-links.txt:{n}: {les} has two pages')
                problems += 1
            rec['p'] = url
        elif kind == 'section':
            if keys in rec['s']:
                print(f'notion-links.txt:{n}: {les} has the section "{keys}" twice')
                problems += 1
            rec['s'][keys] = url
        elif kind == 'grammar':
            links.append((lid, keys.split(), url, title, n))
        else:
            print(f'notion-links.txt:{n}: kind "{kind}" is not page, section or grammar')
            problems += 1
    if not out['i']:
        print('notion-links.txt: no "B3 | page" line: the Book 3 index is the last fallback and must be there')
        problems += 1
    for lid, rec in out['L'].items():
        if not rec['p']:
            print(f'notion-links.txt: lesson {lid} has sections but no page')
            problems += 1
    # every Book 3 grammar point: the heading whose key is the longest found in its pattern
    used = set()
    b3 = first[3]
    for lid in range(b3['first'], b3['first'] + b3['count']):
        rec = out['L'].get(str(lid))
        for gp in grammar.get(str(lid), []):
            h = head(gp['t']) + ' ' + ' '.join(gp.get('tgt', []))
            best = None
            for x in links:
                if x[0] != str(lid):
                    continue
                k = max((len(k) for k in x[1] if k in h), default=0)
                if k and (best is None or k > best[0]):
                    best = (k, x)
            if best:
                out['g'][gp['id']] = best[1][2]
                used.add(best[1][4])
                how = 'its own heading · ' + best[1][3]
            elif rec and rec['s'].get('語法'):
                out['g'][gp['id']] = rec['s']['語法']
                how = 'the lesson\'s 語法 section'
            elif rec:
                out['g'][gp['id']] = rec['p']
                how = 'the lesson page'
            else:
                how = 'nothing: the app falls back to the Book 3 index'
            print(f'  B3 L{lid - b3["first"] + 1} {head(gp["t"])} → {how}')
    for x in links:
        if x[4] not in used:
            print(f'  note: notion-links.txt:{x[4]}: "{x[3]}" matches no grammar point of its lesson (kept for the class sentences)')
    for lid in range(b3['first'], b3['first'] + b3['count']):
        if str(lid) not in out['L']:
            print(f'  B3 L{lid - b3["first"] + 1}: no page yet: its links go to the Book 3 index')
    # her sentences and corrections name grammar by pattern: keep the grammar lines by lesson for the app to match them
    out['k'] = {}
    for lid, keys, url, _t, _n in links:
        out['k'].setdefault(lid, []).append([keys, url])
    pages = len(out['L'])
    secs = sum(len(r['s']) for r in out['L'].values())
    print(f'{pages} lesson pages, {secs} sections, {len(links)} grammar headings; '
          f'{len(out["g"])} Book 3 grammar points linked')
    if problems:
        raise SystemExit(f'{problems} problem(s): nothing written')
    if a.write:
        path = data_file('NOTIONLINKS')
        if not path.exists():
            path.write_text(HEADER + 'const NOTIONLINKS = {};\n', encoding='utf-8')
        write_data('NOTIONLINKS', out)
        print('wrote', path.relative_to(ROOT))


if __name__ == '__main__':
    main()
