#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""What was said in class: the one reader of tools/content/class/, for every builder that uses it.

    node tools/class_in.mjs                     the command to use: reads, reports, builds, checks
    python3 tools/class_files.py                the report alone
    python3 tools/class_files.py --all          every line of it, also what older files never had
    python3 tools/class_files.py selftest       the rules below, on made-up files (check: also what the app does not have yet)

His consulting session writes the files (tools/content/class/README.md has their form); no other session rewords a line.
Three kinds, B<book>-L<lesson> in front:

    .txt               Chinese | pinyin | English | target word | grammar point | source
    -words.txt         word | pinyin | meaning | group | class day | 🇹🇼 | course lesson | part of speech
    -corrections.txt   what a student said | what she changed it to | pattern | why        (the last two may be left off; - for no pattern)

A line that does not fit is LEFT OUT and named, and everything else goes in: one slip in a lesson never holds the lesson back.
The pinyin may be empty. It is then the course's own reading, as long as the app's dictionary reads the line the same way; when they
differ, or a character is one that no rule gets right (得, 長, 一 in 週一), the line waits and the report gives the reading to check.
"""
import re
import subprocess
import sys
import tempfile
import unicodedata
from collections import defaultdict
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import applib  # noqa: E402
from check_usage import Reader, word_groups  # noqa: E402
from import_levels import forms_of  # noqa: E402

CLASS = applib.ROOT / 'tools' / 'content' / 'class'
FILE = re.compile(r'^B(\d+)-L(\d+)(-words|-corrections)?\.txt$')
HAN = re.compile(r'[㐀-鿿]')
NONE = ('-', '–', '—', '無')                                 # in the pattern's place: it is about a word, do not look for a pattern
# how a pattern's words look in a sentence, where its name alone would say too much or too little: 不到三天, and not 交不到朋友
NEAR = {'不到': r'不到(?=[\d一二兩三四五六七八九十百千萬半幾])', '弄': '弄'}
BULLET = re.compile(r'^(?:[-–—*•·]|\d{1,3}[.)、])\s+(?=\S)')        # - 這件事很重要。 as a list on a page has it
RULE = re.compile(r'^[\s|｜:\-–—]+$')                               # | --- | --- |, the line under a table's heading
# what a name nobody has told the tool looks like: a family name in front of one or two characters, or characters that are hardly used for anything else
FAMILY = '王李張陳林黃吳劉蔡楊許鄭謝郭洪曾邱廖賴徐葉蘇莊呂蕭羅鍾彭詹胡施沈趙盧梁柯翁魏范宋戴杜傅侯曹薛丁'
ONLY = '娜莎瑪妮琳蒂黛薇婷雯萱婕彥鈞偉傑豪翰娟芬珊瓊琪瑜瑄穎妤昱宥睿柏廷凱艾莉阮'
ABROAD = '大衛|馬克|麥克|湯姆|約翰|保羅|彼得|路易|麗莎|路卡|田中|佐藤|鈴木|山田|中村'
HIDDEN = re.compile('[\u200b-\u200f\u2060\ufeff\u00ad]')            # copied along from a web page, and never seen
HEAD = re.compile(r'pinyin|拼音|English|meaning|source|來源|pattern|句型|what (?:was|she)|(?:^|[|｜])\s*(?:中文|Chinese|word|生詞|詞)\s*[|｜]', re.I)
KIND = {None: 'sentences', '-words': 'words', '-corrections': 'corrections'}
POS = {'N', 'V', 'Vi', 'V-sep', 'Vs', 'Vs-attr', 'Vs-pred', 'Vs-sep', 'Vst', 'Vp', 'Vp-sep', 'Vpt', 'Vaux', 'Adv',
       'Conj', 'Prep', 'M', 'Det', 'Ptc', 'Ph'}
SYL = re.compile(r"[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùüǖǘǚǜ]+")
_V = 'aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ'
ONE = re.compile(rf'[^{_V}]*[{_V}]+(?:ng|n(?![{_V}])|r(?![{_V}]))?', re.I)


def syllables(p):
    """how many pinyin syllables: runs split where a syllable ends (xīngqí → 2); good enough to count them"""
    return sum(len(ONE.findall(run)) for run in SYL.findall(p.lower()))


def day_iso(d):
    """the class day, month/day, as a date: a term runs December to February, 12/4 is 2026 and 1/8 is 2027; None when it is neither"""
    m = re.match(r'^(\d{1,2})/(\d{1,2})$', d)
    try:
        return date(2026 if int(m[1]) >= 8 else 2027, int(m[1]), int(m[2])).isoformat() if m else None if d else ''
    except ValueError:                                # 2/30
        return None


def files(folder=None):
    """[(path, book, lesson, kind)], lesson by lesson: Lesson 10 after Lesson 9, not after Lesson 1"""
    out, odd = [], []
    for f in Path(folder or CLASS).iterdir():
        m = FILE.match(f.name)
        if m:
            out.append((f, int(m[1]), int(m[2]), KIND[m[3]]))
        elif f.is_file() and f.name != 'README.md' and not f.name.startswith('.'):
            odd.append(f.name)
    return sorted(out, key=lambda x: (x[1], x[2], x[3])), sorted(odd)


def read_lines(f):
    """the lines of a file as [(number, line)], or None when it is not text a person can have meant: saved as Big5, or not text at all"""
    raw = f.read_bytes()
    try:
        text = raw.decode('utf-16' if raw[:2] in (b'\xff\xfe', b'\xfe\xff') else 'utf-8-sig')
    except UnicodeDecodeError:
        return None
    out = []
    for n, line in enumerate(text.split('\n'), 1):
        line = re.sub('[\u00a0\u3000]', ' ', HIDDEN.sub('', unicodedata.normalize('NFC', line))).strip()
        if RULE.match(line):
            if '|' in line.replace('｜', '|') and out and HEAD.search(out[-1][1]):       # the line over it is the table's heading
                out.pop()
            continue
        if line[:1] in '|｜' and line[-1:] in '|｜':     # a table's own bars at both ends
            line = line[1:-1].strip()
        out.append((n, BULLET.sub('', line)))
    return out


def new_lines():
    """{file: its lines that are not in the last commit} for the folder in the repository: what somebody has just written, and can
    still put right. {} when git has nothing to say"""
    git = lambda *a: subprocess.run(['git', '-C', str(applib.ROOT), *a], capture_output=True, text=True).stdout
    here, out, f = 'tools/content/class', defaultdict(set), ''
    for line in git('-c', 'core.quotepath=off', 'diff', '-U0', '--no-color', 'HEAD', '--', here).split('\n'):
        if line.startswith('+++ '):
            f = line.rsplit('/', 1)[-1]
        m = re.match(r'@@ -\S+ \+(\d+)(?:,(\d+))? @@', line)
        if m:
            out[f] |= set(range(int(m[1]), int(m[1]) + int(m[2] or 1)))
    for path in git('ls-files', '--others', '--exclude-standard', '--', here).split('\n'):
        if path:
            out[path.rsplit('/', 1)[-1]] = None          # all of it
    return dict(out)


class Patterns:
    """Grammar points by the name a person gives them: 差一點, 不管…都, 恐怕／怕, or the id g36-2"""

    def __init__(self, grammar):
        self.p = [(p['id'], int(l), p['t'].split(' · ')[0]) for l in sorted(grammar, key=int) for p in grammar[l]]
        self.say = {i: self._say(h) for i, _l, h in self.p}
        self.head = {i: h for i, _l, h in self.p}

    @staticmethod
    def _say(h):
        """a point's name as its pieces in order: 受到（…的）影響 → 受到.*?影響; None when that is too loose to guess by"""
        if h in NEAR:
            return re.compile(NEAR[h])
        h = re.sub(r'（[^）]*）', '…', h)
        if 'vs' in h:
            return None
        pieces = []
        for piece in re.split(r'…+|\s\+\s|\+', h):
            alts = [x for x in (''.join(HAN.findall(a)) for a in piece.split('/')) if x]
            if alts:
                pieces.append('(' + '|'.join(map(re.escape, alts)) + ')')
        if sum(min(len(x) for x in piece[1:-1].split('|')) for piece in pieces) < 2:
            return None                                       # 滿, 出, 看, 由: one character stands in far too many other words
        return re.compile('.*?'.join(pieces))

    def named(self, tag, lesson, own=False):
        """the point a file names, in its lesson, else (not `own`) the nearest lesson before it; '' when there is none"""
        if not tag:
            return ''
        if re.match(r'^g\d+-\d+$', tag):
            return next((i for i, l, _h in self.p if i == tag and (l == lesson or l < lesson and not own)), '')
        han = lambda x: ''.join(HAN.findall(x))
        bare = lambda x: re.sub(r'^[Ⅰ-Ⅻ]+\.|（[^）]*）|[\s…，]', '', x.replace('／', '/'))
        a, one = han(tag), han(re.split(r'[／/]', tag)[0])         # 恐怕／怕 is asked for as 恐怕
        short = max(map(len, map(han, re.split(r'[／/]', tag)))) < 2    # 是, 不／沒: in half of all names, so it has to be the whole name, or what it opens with
        for l in [lesson] if own else range(lesson, 0, -1):
            got = []
            for k, (i, gl, h) in enumerate(self.p):
                b = han(h)
                if gl != l or not a or not b:
                    continue
                if short:
                    if bare(tag) == bare(h) or l == lesson and re.match(re.escape(tag) + r'(?![㐀-鿿])', h):     # 並 for 並 + 不 / 沒
                        got.append((bare(tag) != bare(h), 0, k, i))
                elif a == b or one == b and len(one) >= 2:
                    got.append((0, 0, k, i))
                elif len(a) >= 2 and a in b or len(one) >= 2 and one in b or l == lesson and len(b) >= 2 and b in a:
                    got.append((1, abs(len(b) - len(a)), k, i))      # the one whose name is nearest in length
            if got:
                return min(got)[3]
        return ''

    def guess(self, texts, lesson):
        """the point of the lesson whose words stand in one of the texts, the longest first; '' when none does"""
        hit = [(len(self.say[i].pattern), i) for i, gl, _h in self.p if gl == lesson and self.say[i] and any(self.say[i].search(t) for t in texts)]
        return max(hit, key=lambda x: x[0])[1] if hit else ''


# a character read alone that has a second reading, and where it is plainly the first: 還 before 是, 只 after no number
RISKY = set('得地著長當便覺樂為行空差分教相應調擔重中假只還倒種轉傳數量彈處背子')
PLAIN = {'還': ('', '是有沒要會可能想不好在很真以需應把比更算記覺剩'), '種': ('這那哪一兩三四五幾各每多', '')}
COUNTS = '一二兩三四五六七八九十幾這那每半'
# what neither the course nor the dictionary knows to be read otherwise: 下午一點, 一年級, 一月一日, 排成一行, 很好學, 多種一點花, 人參, 為人
TRAPS = re.compile('(?<=現在)一(?=點)|(?<=[上下中]午)一(?=點)|(?<=[早晚]上)一(?=點)|(?<=凌晨)一(?=點)|一(?=年級|日|號|樓)|(?<=[一二兩三四五六七八九十幾])行(?![李])'
                   '|好(?=學(?![校生會習]))|(?<=多)種(?=一點|花|菜|樹)|參(?<=人參)|(?<![認因以])為(?=人(?!民))')


def _plain(zh, i):
    c, before, after = zh[i], zh[i - 1:i], zh[i + 1:i + 2]
    if c == '只':
        return not before or before not in COUNTS
    a, b = PLAIN.get(c, ('', ''))
    return bool(before and before in a) or bool(after and after in b)


def _marks(p):
    """pinyin as [letter, tone mark] pairs, without spaces and capitals"""
    out = []
    for ch in unicodedata.normalize('NFD', re.sub(r"[\s'’\-·]", '', p).lower()):
        if not unicodedata.combining(ch):
            out.append([ch, ''])
        elif ch == '\u0308':                          # the dots of ü are part of the letter
            out[-1][0] += ch
        else:
            out[-1][1] = ch
    return out


def _alike(a, b):
    """the same reading, where one of the two may leave a tone off (shíhou, shíhòu)"""
    a, b = _marks(a), _marks(b)
    return len(a) == len(b) and all(x == y and (m == n or not m or not n) for (x, m), (y, n) in zip(a, b))


class Pinyin:
    """The course's reading of a line, and the characters in it a person has to look at: read by guess, or read otherwise by the
    app's dictionary (assets/dict.txt), or one of the few that no rule gets right (得, 長, 一 in 週一). On the 4,355 sentences of
    the app whose pinyin was checked by hand, what it does not ask about is right in all but a handful; it asks about one in four."""

    def __init__(self, words, class_rows=(), dictionary=None):
        self.r = Reader(words)
        for t, p in class_rows:                     # 大腸包小腸: a class word whose reading is given is known from here on
            if t not in self.r.words and p:
                g = word_groups({'t': t, 'p': p})
                if g:
                    self.r.words[t] = g
        self.r.maxlen = max(len(t) for t in self.r.words)
        self.d = dictionary
        if self.d is None:
            self.d = {}
            for line in (applib.ROOT / 'assets' / 'dict.txt').read_text(encoding='utf-8').split('\n'):
                x = line.split('\t')                    # word, reading, meaning, and again for another reading
                if len(x) > 2:
                    self.d[x[0]] = x[1::2]

    def of(self, zh):
        """(pinyin, [characters to check])"""
        r = self.r
        r.choices = []
        py = re.sub(' +', ' ', r.read(zh)[1])
        said, word = {}, {}                          # the syllable of each character, and whether it stands in a word of the course
        for kind, v, i, t in r.toks:
            if kind == 'w':
                at = [k for k, c in enumerate(t) if HAN.match(c)]
                for k, syl in zip(at, [x for g in v for x in g]):
                    said[i + k], word[i + k] = syl, len(at) > 1
            elif kind == 'c':
                said[i], word[i] = v, False
        doubt = [c for c, _r, _p, guessed in r.choices if guessed and not any(x == c and _plain(zh, i) for i, x in enumerate(zh))]
        i = 0
        while i < len(zh):                          # the dictionary's longest words, one after the other
            n = next((n for n in range(min(8, len(zh) - i), 1, -1) if zh[i:i + n] in self.d and all(i + k in said for k in range(n))), 1)
            w = zh[i:i + n]
            if i in said:
                base = ''.join(_tone_off(said[i + k]) if zh[i + k] in '一不' else said[i + k] for k in range(n))
                if not any(_alike(base, p) for p in self.d.get(w, [])):
                    doubt += w
                elif n > 1 and any(said[i + k][0].isupper() for k in range(n)) and self.d[w][0][0].islower():
                    doubt += [zh[i + k] for k in range(n) if said[i + k][0].isupper()]      # 行李, 國王: no surname there
                elif n > 1 and not all(word[i + k] for k in range(n)) and w[:-1].strip('一不') == w[:-1] \
                        and not any(_marks(''.join(said[i + k] for k in range(n))) == _marks(p) for p in self.d[w]):
                    doubt += w
                elif n == 1 and w in RISKY and not word[i] and not _plain(zh, i):
                    doubt += w
            i += n
        doubt += TRAPS.findall(zh)
        for i, c in enumerate(zh):
            before, after = zh[i - 1:i], zh[i + 1:i + 2]
            if i not in said:
                continue
            if (c == '得' and (not word[i] or (after == '到' and HAN.match(before or ' '))) or c == '一' and before and (before in '大小期週周' or before == after or '送一' in zh)
                    or c in '還教' and not word[i] and not _plain(zh, i) or c == before and not word[i] or c == '了' and before in tuple('不得')):
                doubt.append(c)
        return py, list(dict.fromkeys(doubt + [zh[i] for i in said if said[i] == '?']))


def _tone_off(p):
    return unicodedata.normalize('NFC', ''.join(c for c in unicodedata.normalize('NFD', p) if c not in '\u0304\u0301\u030c\u0300'))


class Class:
    """every line of the folder that can be used, and what was said about the others"""

    def __init__(self, folder=None, words=None, grammar=None, books=None, dictionary=None):
        """a folder elsewhere is read as if its files had just been put with the ones here, and only they are spoken of"""
        self.words_ = words or applib.read_data('WORDS')
        self.pat = Patterns(grammar or applib.read_data('GRAMMAR'))
        self.books = {b['n']: b for b in (books or applib.books())}
        self.sentences, self.words, self.corrections = [], [], []
        self.left, self.waits, self.filled, self.unread, self.who = [], [], [], [], []      # (file, line, what)
        self.nopat, self.guessed, self.notes, self.again, self.per, self.seen = [], [], [], [], defaultdict(lambda: [0, 0, 0]), {}
        self.form = {}
        for w in self.words_:
            for k in forms_of(w['t']):
                self.form.setdefault(k, w)
        self.lname = {b['first'] + i: f'B{b["n"]} L{i + 1}' for b in self.books.values() for i in range(b['count'])}
        self.files, odd = files(folder)
        self.only = {f.name for f, *_ in self.files} | set(odd) if folder and not words and Path(folder).resolve() != CLASS else None
        if self.only is not None:
            self.files = sorted(self.files + [x for x in files()[0] if x[0].name not in self.only], key=lambda x: (x[1], x[2], x[3]))
        self.new = {n: None for n in self.only} if self.only is not None else {} if words else new_lines()
        for name in odd:
            self.left.append((name, 0, 'the name of the file is not B<book>-L<lesson>.txt, -words.txt or -corrections.txt'))
        people = [w['t'] for w in self.words_ if re.search(r'^a (woman|man) from', w['m'])
                  or (re.search(r'name of a', w['m']) and not re.search(r'place|district|area|city|mountain|county|town|band', w['m']))]
        self.names = sorted(set(people) | {t[-2:] for t in people if len(t) >= 3}, key=len, reverse=True)   # 馬安同 and 安同
        rows = []
        for f, b, ln, kind in self.files:
            if b not in self.books or not 1 <= ln <= self.books[b]['count']:
                self.left.append((f.name, 0, f'Book {b} has no Lesson {ln} in the course yet: the whole file waits'))
                continue
            lines = read_lines(f)
            if lines is None:
                self.left.append((f.name, 0, 'the whole file: it is not saved as UTF-8 (in the editor: Save with encoding, UTF-8)'))
                continue
            self.per[(b, ln)]                                  # a lesson with an empty file is still a lesson
            for n, line in lines:
                if line.startswith('# ?'):
                    self.unread.append((f.name, n, line[3:].strip()))
                elif line and not line.startswith('#'):
                    rows.append((kind, f.name, n, self.books[b]['first'] + ln - 1, (b, ln), [x.strip() for x in re.split(r'[|｜]', line)]))
        self.py = Pinyin(self.words_, [(x[0], x[1]) for k, _f, _n, _L, _b, x in rows if k == 'words' and len(x) > 1], dictionary)
        for kind, *row in sorted(rows, key=lambda r: ('words', 'sentences', 'corrections').index(r[0])):
            getattr(self, '_' + kind)(*row)

    def _name(self, zh):
        """a person of the course in this line, '' when there is none. Two characters are a given name only where they are no word
        themselves (成功) and no word runs over their edge (下個月美國, 真誠一點)"""
        word = lambda t: t in self.form or t in self.py.d
        for m in self.names:
            for i in [x.start() for x in re.finditer(re.escape(m), zh)]:
                if len(m) > 2:
                    return m
                cut = any(a < i < b < i + 3 or i - 1 < a < i + 2 < b for a in range(max(0, i - 3), i + 2) for b in range(a + 2, min(len(zh), a + 4) + 1)
                          if (a, b) != (i, i + 2) and word(zh[a:b]))
                if not cut and not (word(m) and not self._person(m)) and zh[i + 2:i + 3] not in tuple('的地'):
                    return m
        return ''

    def _maybe(self, zh, py=''):
        """what may be the name of a person the course does not know, '' when nothing looks like one. Only asked about: a family name stands in
        many words, so this is a guess. In the pinyin it is a capital inside the sentence where the course writes none"""
        plain = lambda t: ''.join(c for c in unicodedata.normalize('NFD', t) if c.isalpha()).lower()
        spans = lambda word: [(a, b) for a in range(len(zh)) for b in range(a + 2, min(len(zh), a + 5) + 1) if word(zh[a:b])]
        course, words = spans(lambda t: t in self.form), spans(lambda t: t in self.form or t in self.py.d)
        known = {plain(t) for t in re.findall(r"[^\W\d_]+", self.py.of(zh)[0]) if t[:1].isupper()} | {plain(self.py.of(zh[a:b])[0]) for a, b in words} | {'shi', 'xian', 'lu'}      # 德國; 台北市, a county, a road
        for t in re.findall(r'(?<![.?!。？！:："“「\s])\s+([^\W\d_]+)', py):
            if t[:1].isupper() and plain(t) not in known:
                return t
        free = lambda i, S: not any(a <= i < b for a, b in S)
        for m in re.finditer(rf'(?:^|(?<=[，。？！、「」：跟和給對讓請叫是]))[{FAMILY}][㐀-鿿]{{1,2}}|[㐀-鿿]?[{ONLY}][㐀-鿿]?|{ABROAD}', zh):
            at = range(m.start(), m.end())
            if sum(free(i, words) for i in at) >= 2 or all(free(i, course) for i in at if zh[i] in ONLY) and any(zh[i] in ONLY for i in at) or re.fullmatch(ABROAD, m[0]):
                return m[0]
        return ''

    def _person(self, t):
        return any(w['t'] == t and re.search(r'name of a', w['m']) for w in [self.form.get(t)] if w)

    def _pinyin(self, f, n, zh, py):
        """the pinyin given, or the course's; None when the line has to wait for a person"""
        got, doubt = self.py.of(zh)
        if py:                                                 # she is the authority on a reading, not the keyboard on its tones
            wrong = 'tone numbers' if re.search(r'[a-zü][1-5](?![0-9])', py) else 'no tones' if not any(m for _x, m in _marks(py)) and sum(1 for _x, m in _marks(got) if m) > 1 else ''
            if wrong:
                self.waits.append((f, n, f'{zh} · {wrong} in "{py}"; the course reads {got}'))
                return None
            if '?' not in got and not _alike(got, py):
                self.notes.append((f, n, f'{zh} · {py}: the course reads {got}; kept as written'))
            return py
        if doubt:
            self.waits.append((f, n, f'{zh} · check {" ".join(doubt)}: {got}'))
            return None
        self.filled.append((f, n, f'{zh} · {got}'))
        return got

    def _sentences(self, f, n, L, bl, x):
        if len(x) != 6:
            self.left.append((f, n, f'{len(x)} fields, not 6 (Chinese | pinyin | English | target word | grammar point | source): {x[0]}'))
            return
        zh, py, en, tg, tag, src = ['' if y in NONE[:3] else y for y in x]
        why = ('no Chinese' if not HAN.search(zh) else 'no English' if not en else f'the source is 老師 or 同學, not "{src}"' if src not in ('老師', '同學') else '')
        name = '' if why else self._name(zh)
        if why or name:
            self.left.append((f, n, f'{why or f"a name ({name}): write 同學 instead"}: {zh}'))
            return
        if self._twice(f, n, zh, zh):
            return
        who = self._maybe(zh, py)
        if who:
            self.who.append((f, n, f'{who}: {zh}'))
        if tg and not re.search('.*?'.join(map(re.escape, [y for y in re.split(r'[…．.\s]+', tg) if y])), zh):
            self.notes.append((f, n, f'{zh} · its target word {tg} is not in it'))
        py = self._pinyin(f, n, zh, py)
        if py is None:
            return
        gid = self.pat.named(tag, L, own=True)
        if tag and not gid:
            self.nopat.append((f, n, f'{zh} · "{tag}" is not a pattern of its lesson'))
        self.seen[zh] = f'{f}:{n}'
        self.sentences.append(dict(at=f'class/{f}:{n}', zh=zh, py=py, en=en, tg=tg, g=gid, src=src, L=L))
        self.per[bl][0] += 1

    def _twice(self, f, n, key, say):
        """the same line a second time goes in once"""
        if key in self.seen:
            self.again.append((f, n, f'{say}, at {self.seen[key]}'))
        return key in self.seen

    def _words(self, f, n, L, bl, x):
        x += [''] * (8 - len(x)) if 7 <= len(x) < 8 else []
        if len(x) != 8:
            self.left.append((f, n, f'{len(x)} fields, not 8 (word | pinyin | meaning | group | class day | 🇹🇼 | course lesson | part of speech): {x[0]}'))
            return
        t, p, m, group, day, tw, cl, pos = ['' if y in NONE[:3] else y for y in x]
        iso, label = day_iso(day), pos.lstrip('~')
        why = ('no word in characters' if not HAN.search(t) else 'no meaning' if not m
               else f'the class day is month/day, not "{day}"' if iso is None else f'the sixth field is 🇹🇼 or empty, not "{tw}"' if tw not in ('', '🇹🇼') else '')
        if why:
            self.left.append((f, n, f'{t or x[1]}: {why}'))
            return
        if self._twice(f, n, ('word', t), t):                  # she used it again: it stays with the lesson it came up in first
            return
        cw = next((self.form[k] for k in forms_of(t) if k in self.form), None)
        if cw and cl != self.lname.get(cw['l']):
            self.notes.append((f, n, f'{t} is a course word of {self.lname.get(cw["l"])}' + (f', not {cl}' if cl else ': its course lesson was empty')))
        if cl and not cw:
            self.notes.append((f, n, f'{t}: the course has no such word in {cl}: taken as a class word'))
        if cw:
            p = p or cw['p']
            label = cw.get('pos', '') or label
        elif not p:
            p = self._pinyin(f, n, t, '')
            if p is None:
                return
        elif syllables(p) < len(HAN.findall(t)):     # only the hard syllable was written down
            got, doubt = self.py.of(t)
            if doubt or not re.search('.*'.join(map(re.escape, p.lower().split())), got.lower()):
                self.waits.append((f, n, f'{t} · only "{p}" is there, the whole may be: {got}' + (f' · check {" ".join(doubt)}' if doubt else '')))
                return
            self.filled.append((f, n, f'{t} · {got}'))
            p = got
        elif syllables(p) > len(HAN.findall(t)):
            self.notes.append((f, n, f'{t} {p}: {syllables(p)} syllables for {len(HAN.findall(t))} characters'))
        if label and label not in POS:
            self.notes.append((f, n, f'{t}: "{pos}" is not one of the book\'s parts of speech: left empty'))
            label = ''
        self.seen[('word', t)] = f'{f}:{n}'
        self.words.append(dict(at=f'{f}:{n}', t=t, p=p, m=m, group=group, day=iso, tw=1 if tw else 0, cw=cw, pos=label,
                               sure=not pos.startswith('~'), L=L, bl=bl))
        self.per[bl][1] += 1

    def _corrections(self, f, n, L, bl, x):
        x += [''] * (4 - len(x)) if 2 <= len(x) < 4 else []
        if len(x) != 4 or not HAN.search(x[0]) or not HAN.search(x[1]):
            self.left.append((f, n, f'wants "what was said | what she changed it to", then the pattern and the reason if there are any: {" | ".join(x)}'))
            return
        said, to, tag, why = x
        why = '' if why in NONE else why
        name = self._name(said) or self._name(to)
        if name:
            self.left.append((f, n, f'a name ({name}): write 同學 instead: {said}'))
            return
        right = [r.strip() for r in to.split('／') if r.strip()]
        if self._twice(f, n, (L, said, *right), f'{said} → {to}'):
            return
        self.seen[(L, said, *right)] = f'{f}:{n}'
        who = self._maybe(said) or self._maybe(to)
        if who:
            self.who.append((f, n, f'{who}: {said} → {to}'))
        none = tag in NONE
        gid = '' if none else self.pat.named(tag, L) if tag else self.pat.guess([said] + right, L)
        if not gid and not none:
            self.nopat.append((f, n, f'{said} → {to}' + (f' · "{tag}" is not a pattern of the course up to its lesson' if tag else '')))
        if gid and not tag:
            self.guessed.append((f, n, f'{said} → {to}: {self.pat.head[gid]}'))
        # the reason when there is one, and 1 when the file itself names the pattern: only then does the app show the pattern's condition
        self.corrections.append([said, right, L, gid] + ([why, 1] if tag and gid else [why] if why else []))
        self.per[bl][2] += 1


def report(c, every=False):
    """the report, for the person who wrote the files: what fits nowhere first, then what is worth a look in the new lines"""
    mine = lambda rows: [r for r in rows if c.only is None or r[0] in c.only]

    def part(head, rows, few=12):
        if not rows:
            return
        print(f'\n{head}')
        for f, n, t in rows if every else rows[:few]:
            print(f'  {f}{":" + str(n) if n else ""}  {t}')
        if len(rows) > few and not every:
            print(f'  … and {len(rows) - few} more (--all)')
    for (b, ln), (s, w, x) in sorted(c.per.items()):
        if c.only is None or any(n.startswith(f'B{b}-L{ln}.') or n.startswith(f'B{b}-L{ln}-') for n in c.only):
            print(f'Book {b} Lesson {ln}: {s} sentences · {w} words · {x} corrections')
    last = max(c.per, default=None)
    if c.new:                                       # lines not committed yet are the ones somebody is working on
        which, new = 'the new lines', lambda r: r[0] in c.new and (c.new[r[0]] is None or not r[1] or r[1] in c.new[r[0]])
    else:
        which, new = f'Lesson {last[1]}' if last else '', lambda r: last and re.match(rf'B{last[0]}-L{last[1]}\D', r[0])

    def latest(head, rows):
        """what nobody has to act on: the new lines', and a count of the older ones"""
        rows = mine(rows)
        now = [r for r in rows if every or new(r)]
        if now:
            part(f'{head} ({len(now)}' + (f' in {which}, and {len(rows) - len(now)} before' if len(rows) > len(now) else '') + '):', now)
        elif rows:
            print(f'\n{head}: none in {which}, {len(rows)} before (--all lists them).')
    part(f'IS THIS A PERSON? ({len(mine(c.who))}) Taken all the same, and the app is public: write 同學 for anybody from his class:', mine(c.who), 40)
    part(f'LEFT OUT, the line does not fit ({len(mine(c.left))}):', mine(c.left), 40)
    part(f'WAITING FOR PINYIN ({len(mine(c.waits))}): write it into the file, these characters by hand:', mine(c.waits), 40)
    latest('Pinyin filled in from the course', c.filled)
    latest('Taken, and worth a look', c.notes)
    latest('There already, so not taken twice', c.again)
    given = [r for r in c.nopat if 'is not a pattern' in r[2]]
    latest('The pattern named is not one the course has there', given)
    latest('Patterns guessed from the words (a third field decides it)', c.guessed)
    latest('Corrections with no pattern (a third field names it)', [r for r in c.nopat if r not in given])
    if mine(c.unread):
        print(f'\nLines marked "# ?", which the writer could not read: {len(mine(c.unread))}')


def selftest(say=True):
    words = [dict(t=t, p=p, m='x', l=1, id=f'w{i}', pos='N') for i, (t, p) in enumerate([
        ('我', 'wǒ'), ('買', 'mǎi'), ('書', 'shū'), ('只好', 'zhǐhǎo'), ('回家', 'huíjiā'), ('長', 'cháng'), ('長', 'zhǎng')])]
    words.append(dict(t='王開文', p='Wáng Kāiwén', m='a man from Taiwan', l=1, id='w99', pos=''))
    grammar = {'1': [dict(id='g1-1', t='不管…都 · no matter')], '2': [dict(id='g2-1', t='只好 · have to')]}
    with tempfile.TemporaryDirectory() as d:
        put = lambda name, *lines: (Path(d) / name).write_text('\n'.join(lines) + '\n', encoding='utf-8')
        put('B1-L2.txt', '我買書。 |  | I buy a book. | 買 | 只好 | 老師', '我長。 |  | x | 長 |  | 老師', '我買書。 | Wǒ mǎi shū.', '開文買書。 | x | x | 買 |  | 老師', '- 我買書。 | Wǒ mǎi shū. | again | 買 |  | 老師', '我買長書。 | Wo3 mai3 chang2 shu1. | x | 買 |  | 老師')
        put('B1-L2-corrections.txt', '只好我買 | 我只好買', '我買 | 我不買 ／ 我買書', '我回家 | 我只好回家 | 只好 | 沒有別的辦法', '我買 | 我回家 | 不管 |', '我買 | 我回家了 | 雖然 | x', '我買', '- 我回家 | 我只好回家 | 只好', 'what was said | what she changed it to | pattern | why', '--- | --- | --- | ---')
        put('B1-L2-words.txt', '買書 |  | buy books | g | 1/8 |  |', '長書 |  | x | g | 1/8 |  | ', '書長 | zhǎng | x | g | 12/4 |  |  | ~N', '只好書 | shū | x | g |  | 🇹🇼 |  | Q',
            '買 |  | buy | g | 1/8 |  |  | V', '買書 | x | again | g | 1/8 |  |', '回家書 | huíjiā shū | x | g | 8 January |  |', '我書 | wǒshū |  | g | 1/8 |  |')
        put('B1-L3.txt', '| 中文 | pinyin | English | target word | grammar point | source |', '| --- | --- | --- | --- | --- | --- |')
        put('B1-L10-corrections.txt', '我買 | 我買書')
        put('B1-L1-corrections.txt', '我買 | 我買書')
        put('B1-L99.txt', 'x')
        put('notes.txt', 'x')
        c = Class(d, words, grammar, [dict(n=1, first=1, count=15)], {'我': ['wǒ'], '買': ['mǎi'], '書': ['shū'], '只好': ['zhǐhǎo'], '長': ['cháng', 'zhǎng'], '回家': ['huíjiā']})
    course = Pinyin(applib.read_data('WORDS'))
    for zh, want in (('我還沒去。', []), ('下午一點上課。', ['一']), ('他們一年級。', ['一']), ('請排成一行。', ['行']), ('這是我的行李。', ['李']), ('我還你。', ['還']), ('我找得到他。', ['得']), ('下週一見。', ['一']), ('一個人', []), ('他說得很好。', ['得']), ('我沒吃飯。', []), ('我們在學校看書。', []), ('你沒吃飯嗎？', [])):
        got = course.of(zh)
        if got[1] != want:
            sys.exit(f'class_files selftest: {zh} {got[0]}: asks about {got[1]}, not {want}')
    ok = [
        (len(c.sentences), 1), (c.sentences[0]['py'], 'Wǒ mǎi shū.'), (c.sentences[0]['g'], 'g2-1'), ('長' in c.waits[-1][2], True),
        ([x[2] for x in c.corrections], [1, 2, 2, 2, 2, 2, 10]), (c.corrections[1], ['只好我買', ['我只好買'], 2, 'g2-1']),
        (c.corrections[2], ['我買', ['我不買', '我買書'], 2, '']), (c.corrections[3], ['我回家', ['我只好回家'], 2, 'g2-1', '沒有別的辦法', 1]),
        (c.corrections[4][3:], ['g1-1', '', 1]), (c.corrections[5][3:], ['', 'x']),
        ([w['t'] for w in c.words], ['買書', '只好書', '買']), (c.words[0]['p'], 'mǎi shū'), (c.words[0]['day'], '2027-01-08'), (c.words[1]['p'], 'zhǐhǎo shū'), (c.words[1]['pos'], ''),
        (c.words[2]['cw']['id'], 'w1'), (len(c.waits), 4), (len(c.again), 3), (len(c.left), 7), (len(c.who), 0)]
    full = Class()
    for zh, want in (('她們成功了。', ''), ('這個月天氣很好。', ''), ('下個月美國朋友要來。', ''), ('真誠一點。', ''), ('她穿得美美的。', ''), ('我去聽五月天。', ''), ('陳月美來了。', '陳月美'), ('月美來了。', '月美'), ('我跟安同去。', '安同')):
        if full._name(zh) != want:
            sys.exit(f'class_files selftest: the name in {zh} is {full._name(zh)!r}, not {want!r}')
    for zh, py, want in (('王小明今天不來。', '', '王小明'), ('今天小美不來。', 'Jīntiān Xiǎoměi bù lái.', 'Xiǎoměi'), ('大衛說他不來。', '', '大衛'), ('我在德國學中文。', 'Wǒ zài Déguó xué Zhōngwén.', ''), ('林先生來了。', '', ''), ('她住在台北市。', 'Tā zhù zài Táiběi Shì.', '')):
        if full._maybe(zh, py) != want:
            sys.exit(f'class_files selftest: {zh} may have the name {full._maybe(zh, py)!r}, not {want!r}')
    for tag, l, want in (('不／沒', 31, ''), ('不／沒', 34, ''), ('是', 34, 'g33-4'), ('了', 33, ''), ('了', 34, ''), ('把', 35, 'n21-4'), ('並', 32, 'g32-5'), ('並', 34, ''), ('恐怕／怕', 31, 'g31-4'), ('不到', 31, 'g31-2'), ('差一點', 31, 'g31-3'), ('不但…還', 34, 'g34-1'), ('g41-2', 34, ''), ('從來', 35, 'g34-4'), ('看', 40, 'g40-2')):
        if full.pat.named(tag, l) != want:
            sys.exit(f'class_files selftest: the pattern {tag} in Lesson {l} is {full.pat.named(tag, l)!r}, not {want!r}')
    for zh, l in (('我很滿意你', 35), ('我們出去玩', 35), ('我受不了', 40), ('因為下雨', 42), ('交不到新朋友', 31)):
        if full.pat.guess([zh], l):
            sys.exit(f'class_files selftest: {zh} is taken for {full.pat.guess([zh], l)}')
    bad = [f'{a!r} is not {b!r}' for a, b in ok if a != b]
    if bad:
        sys.exit('class_files selftest: ' + '; '.join(bad))
    if say:
        print('class files: old and new lines are read, a bad one is left out and named, a doubtful reading waits')


def not_in():
    """for the release check: the files with lines the app does not have, in a line; nothing when it has them all"""
    c, out = Class(), defaultdict(int)
    for f, *_ in c.left + c.waits:
        out[f] += 1
    S, W = applib.read_data('SENTENCES'), {r[1] for r in applib.read_data('CLASSWORDS')['w']}
    bare = lambda t: re.sub(r'\s', '', t)
    said, fixed = {(bare(r[0]), r[1], r[2]) for r in S['s'] if len(r) > 8}, [list(r) for r in S['x']]
    for x in c.sentences:
        out[x['at'].split('/')[1].split(':')[0]] += (bare(x['zh']), x['py'], x['en']) not in said
    for x in c.words:
        out[x['at'].split(':')[0]] += x['t'] not in W
    for x in c.corrections:
        out['the corrections'] += x not in fixed
    rows = [f'{n} line{"s" if n > 1 else ""} of {f}' for f, n in sorted(out.items()) if n]
    if rows:
        print('class notes not in the app: ' + ', '.join(rows) + ' (node tools/class_in.mjs says why, or builds them in)')


if __name__ == '__main__':
    if 'selftest' in sys.argv[1:] or 'check' in sys.argv[1:]:
        if 'check' in sys.argv[1:]:
            selftest(False)
            not_in()
        else:
            selftest()
    else:
        folder = next((a for a in sys.argv[1:] if not a.startswith('-')), None)
        if folder and (not Path(folder).is_dir() or not files(folder)[0] and not files(folder)[1]):
            sys.exit(f'{folder}: there is no folder of class files there')
        report(Class(folder), '--all' in sys.argv)
