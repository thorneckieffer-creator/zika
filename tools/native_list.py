#!/usr/bin/env python3
"""The two lists a native speaker reads for one Book 3 lesson, written to the Desktop.

    python3 tools/native_list.py 6 --version 81 --doubts notes.md
    python3 tools/native_list.py 6 --version 81 --doubts notes.md --out /some/folder

It writes, and never overwrites (a list may carry his marks):

  zika-sentences-to-check-L6.txt   the lesson's sentences, word pages, stories and listening, as the app shows them,
                                   then what the writers themselves were least sure of
  zika-pairs-to-check-L6.txt       the lesson's "Which pattern?" pairs with their answers filled in

One file a lesson, so that marks on an earlier lesson's list are never lost (docs/content.md). The lists hold only
what was written for the app; nothing in them is the textbook's.

--doubts names a text file the session keeps while the writers report: a part of it begins "## <Name>" and runs to
the next. Parts whose name begins with "Which pattern" go to the pairs list, the rest to the other, in the file's order.
"""
import argparse, datetime, importlib.util, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


def run(*a):
    r = subprocess.run([sys.executable, *a], capture_output=True, text=True, cwd=ROOT)
    if r.returncode:
        sys.exit(f'{a[0]} failed:\n{r.stdout[-600:]}{r.stderr[-600:]}')
    return r.stdout


def parts_of(path):
    """[(name, text)] of the "## " parts of the doubts file."""
    if not path:
        return []
    s = open(path, encoding='utf-8').read()
    return [(m.group(1).strip(), m.group(2).strip()) for m in re.finditer(r'^## (.+?)\n(.*?)(?=^## |\Z)', s, re.S | re.M)]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('lesson', type=int, help='the lesson of Book 3')
    ap.add_argument('--version', type=int, required=True, help='the release the material goes out in')
    ap.add_argument('--doubts', help="the writers' own doubts, in '## Name' parts")
    ap.add_argument('--out', default=os.path.expanduser('~/Desktop'), help='the folder to write to (default: the Desktop)')
    a = ap.parse_args()
    n, tag = a.lesson, f'B3-L{a.lesson}'
    today = datetime.date.today()
    day = f'{today.day} {today.strftime("%B %Y")}'
    sent, page, lis = (os.path.join(ROOT, 'tools/content', d, tag + '.txt') for d in ('sentences', 'wordpages', 'listening'))
    for f in (sent, page, lis):
        if not os.path.exists(f):
            sys.exit(f'not written yet: {os.path.relpath(f, ROOT)}')
    spec = importlib.util.spec_from_file_location('rp', os.path.join(ROOT, 'tools/content/reading_passages.py'))
    rp = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(rp)
    stories = rp.R.get((3, n)) or sys.exit(f'no stories for Book 3 Lesson {n}')
    doubts = parts_of(a.doubts)

    lst = [l for l in run('tools/check_sentences.py', '--file', sent, '--list').split('\n') if not l.startswith('#')]
    count = sum(1 for l in lst if re.match(r'\s*\d+\s', l))
    out = [f"""# 字卡 · Book 3 Lesson {n} · everything written for this lesson, for a native speaker to read (v{a.version}, {day})
# A new list, so that the marks on the lists of the earlier lessons are not lost.
# Mark what a person in Taipei would not say. A marked line is removed or rewritten, not argued with.
# Nothing here is from the textbook: every line was written for the app from the lesson's vocabulary.
#
# Parts: 1 sentences ({count}) · 2 word pages (搭配 and 比一比) · 3 the two stories · 4 listening (six dialogues, two passages)
#        5 what the writers themselves were least sure of
"""]
    out.append('== 1. Sentences: three for each word, eight for each grammar point. "also" is the other way to say it, shown in 翻一翻.\n')
    out.append('\n'.join(lst).strip('\n') + '\n')
    out.append('\n== 2. Word pages: the chunks a word goes with (搭配) and the word it is confused with (比一比)\n')
    for l in open(page, encoding='utf-8').read().split('\n'):
        if l.startswith('## '):
            out.append('\n' + l[3:].split('|')[0].strip())
        elif l.startswith('搭配:'):
            out.append('   搭配  ' + l[3:].strip())
        elif l.startswith('比一比:'):
            out.append('   比一比  ' + l[4:].strip())
    out.append('\n\n== 3. The two stories\n')
    for p in stories:
        out.append(f"{p['t']}  ·  {p['en']}\n{p['zh']}\n{p['tr']}\n")
    out.append('\n== 4. Listening: the right answer of each question is starred\n')
    for l in open(lis, encoding='utf-8').read().split('\n'):
        if l.startswith('#') or not l.strip():
            continue
        if l.startswith('=='):
            out.append('\n' + ' · '.join(x.strip() for x in l[2:].split('|')))
        elif l.startswith('q:'):
            c = [x.strip() for x in l[2:].split('|')]
            out.append('   Q  ' + c[0] + '  ·  ' + c[1])
            out.append('      ' + '   '.join(c[2:]))
        else:
            c = [x.strip() for x in l.split('|')]
            out.append('   ' + c[0] + (('  ·  ' + c[1]) if len(c) > 1 else ''))
    out.append('\n\n== 5. What the writers were least sure of (start here if time is short)\n')
    for name, text in doubts:
        if not name.startswith('Which pattern'):
            out.append(name + '\n' + text + '\n')

    # the pairs of this lesson: those that become a choice in it ("B3 L4 → B3 L6   [key]" in the tool's list)
    pl = run('tools/check_pairs.py', '--list').split('\n')
    blocks, cur = [], None
    for l in pl:
        m = re.search(r'→ B(\d+) L(\d+)\s+\[([a-z0-9_]+)\]\s*$', l) if l and not l.startswith(' ') else None
        if m:
            cur = [m.group(3), [l], (int(m.group(1)), int(m.group(2)))]
            blocks.append(cur)
        elif cur is not None and (l.startswith(' ') or not l.strip()):
            cur[1].append(l)
        else:
            cur = None
    mine = [b for b in blocks if b[2] == (3, n)]
    if not mine:
        sys.exit(f'no pair of Book 3 Lesson {n} in the list of check_pairs.py')
    head = f"""# 字卡 · the "Which pattern?" pairs written for Book 3 Lesson {n} (v{a.version}, {day}), not yet read by you or your teacher.
# A new list, so that the marks on the lists of the earlier lessons are not lost.
# Each pair: the test that decides it, the side-by-side lines, then the sentences with the answer. Mark any that is wrong or odd;
# a marked sentence is removed, a wrong test is rewritten.
"""
    tail = '\n'.join(text for name, text in doubts if name.startswith('Which pattern'))
    pairs = head + '\n' + '\n'.join('\n'.join(b[1]).rstrip() + '\n' for b in mine) + ('\n== What the writer was least sure of\n' + tail + '\n' if tail else '')

    wrote = []
    for name, text in ((f'zika-sentences-to-check-L{n}.txt', '\n'.join(out) + '\n'), (f'zika-pairs-to-check-L{n}.txt', pairs)):
        p = os.path.join(a.out, name)
        if os.path.exists(p):
            sys.exit(f'{p} is already there and may carry marks: move it away first')
        wrote.append((p, text))
    for p, text in wrote:
        open(p, 'w', encoding='utf-8').write(text)
        print(f'{p}: {len(text.splitlines())} lines')
    print(f'sentences {count} · pairs {len(mine)} ({" ".join(b[0] for b in mine)})')



if __name__ == '__main__':
    main()
