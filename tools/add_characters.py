#!/usr/bin/env python3
"""Give every character in WORDS its stroke order, its radical's strokes and its component breakdown.

    python3 tools/add_characters.py [--volume "<…/SoyongMebook/MBLCECC008>" …]

  • assets/strokes.json  ← Taiwan's Ministry of Education (npm package taiwan-strokes: 國字標準字體筆順學習網, in Hanzi
                           Writer's format). Copied unchanged: the licence, CC BY-NC-ND 3.0 TW, allows no edits and no
                           paid use. The one character it lacks (曬) keeps the mainland data it had.
  • assets/radicals.json ← which of those strokes are the radical: our own file (tools/radicals.py)
  • COMPONENTS           ← Make Me a Hanzi dictionary (decomposition, etymology, gloss), and `n`, how many strokes the
                           Ministry's character has (what makes a word hard: sdHard, js/study.js)

Run after tools/import_dangdai.py. A character's reading is, in this order: the publisher's character
table when a --volume is given (Taiwan readings); the reading it has in the course's own words, in
the first word that holds it (so a lesson imported from the printed book, with no volume, still gets
the course's reading: 熟 shóu, 期 qí); the dictionary's. Bump the ?v= on strokes.json and radicals.json
in js/chars.js and sw.js afterwards so devices fetch the new files.
"""
import argparse, glob, json, re, sqlite3, tarfile, urllib.request
from pathlib import Path

import applib
from check_usage import word_groups, head_of
from radicals import radical_strokes

ROOT = Path(__file__).resolve().parent.parent
HAN = re.compile(r'[㐀-鿿]')
NPM = 'https://registry.npmjs.org/{0}/-/{0}-{1}.tgz'
TAIWAN, MAINLAND = ('taiwan-strokes', '1.0.0'), ('hanzi-writer-data', '2.0.1')     # the second only for its radicals, and for what the first lacks
DICT_URL = 'https://raw.githubusercontent.com/skishore/makemeahanzi/master/dictionary.txt'
# Taiwan's forms that the dictionary does not list, taken apart by hand
BY_HAND = {'嚐': {'p': 'cháng', 'g': 'to taste, to try the flavour of', 'd': ['口', '嘗'], 't': 'pictophonetic', 'h': 'mouth', 's': '口', 'ph': '嘗'},
           '汙': {'p': 'wū', 'g': 'dirty, to stain', 'd': ['氵', '于'], 't': 'pictophonetic', 'h': 'water', 's': '氵', 'ph': '于'},
           '崁': {'p': 'kǎn', 'g': 'cliff, a step in the ground (in place names)', 'd': ['山', '坎'], 't': 'pictophonetic', 'h': 'mountain', 's': '山', 'ph': '坎'},
           '嬤': {'p': 'mà', 'g': 'grandmother; old woman (in 阿嬤, Taiwanese)', 'd': ['女', '麼'], 't': 'pictophonetic', 'h': 'woman', 's': '女', 'ph': '麼'}}
# one field of an entry put right: the publisher's table prints 隊 as "uì", and Make Me a Hanzi gives 髮 the meanings of 發 (one character, 发, on the mainland)
RIGHT = {'隊': {'p': 'duì'}, '髮': {'g': 'hair of the head'}, '仗': {'g': 'to rely upon; to fight; war, weaponry'},
         # it names as the meaning a part the character does not have (黨: 兄) or has in another form (贝 for 貝), and the card then marks none
         '黨': {'s': '黑'}, '貿': {'s': '貝'}, '賞': {'s': '貝'}, '廚': {'s': '广', 'ph': '尌'}, '憂': {'s': '心'}, '塗': {'s': '土', 'h': 'earth', 'ph': '涂'},
         '鬆': {'g': 'loose, slack; to loosen, to relax', 's': '髟', 'h': 'hair', 'ph': '松'}}
CACHE = Path.home() / '.cache' / 'zika-chars'


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'zika-tools'}), timeout=40) as r:
        return r.read()


def package(name, version, folder):
    """{character: its data} out of an npm package that holds one <character>.json each, kept in the cache"""
    f = CACHE / f'{name}-{version}.tgz'
    if not f.exists(): f.write_bytes(get(NPM.format(name, version)))
    out = {}
    with tarfile.open(f) as tar:
        for m in tar:
            at = Path(m.name)
            if at.parent.name == folder and at.suffix == '.json' and len(at.stem) == 1: out[at.stem] = json.load(tar.extractfile(m))
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--volume', action='append', default=[])
    a = ap.parse_args()
    CACHE.mkdir(parents=True, exist_ok=True)

    WORDS, COMP = applib.read_data('WORDS'), applib.read_data('COMPONENTS')
    chars = sorted({c for w in WORDS for c in HAN.findall(str(w['t']).split('（')[0])})

    # ---- strokes
    spath = ROOT / 'assets' / 'strokes.json'
    had = json.loads(spath.read_text(encoding='utf-8'))
    taiwan, mainland = package(*TAIWAN, 'data'), package(*MAINLAND, 'package')
    strokes, radicals, kept, missing = {}, {}, [], []
    for c in sorted({*chars, *had}):                 # and any other it already held
        d = taiwan.get(c)
        if not d:
            d = mainland.get(c) and {k: mainland[c][k] for k in ('strokes', 'medians')}
            (kept if d else missing).append(c)
        if not d: continue
        strokes[c] = d
        rad = radical_strokes(c, d, mainland.get(c))
        if rad and len(rad) < len(d['strokes']): radicals[c] = rad
    dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    spath.write_text(dump(strokes), encoding='utf-8')
    (ROOT / 'assets' / 'radicals.json').write_text(dump(radicals), encoding='utf-8')
    print(f'strokes: {len(strokes)} characters, {len(set(strokes) - set(had))} new; not in the Ministry\'s data: {"".join(kept) or "none"}; nowhere: {"".join(missing) or "none"}')
    print(f'radicals: {len(radicals)} marked')

    # ---- components
    readings = {}
    for v in a.volume:
        db = glob.glob(str(Path(v) / '*-01-03.sqlite'))
        if db:
            con = sqlite3.connect(f'file:{db[0]}?mode=ro', uri=True)
            for entry, py in con.execute('select entry, pinyin from chinesecharacter'):
                if entry and py: readings.setdefault(entry.strip(), py.strip())
    for w in WORDS:                                  # the course's own reading, from the first word that holds the character
        g = word_groups(w)
        if g:
            for c, syl in zip(HAN.findall(head_of(w)), [x for grp in g for x in grp]):
                readings.setdefault(c, syl.lower())
    dpath = CACHE / 'dictionary.txt'
    if not dpath.exists():
        dpath.write_bytes(get(DICT_URL))
    DICT = {}
    for line in dpath.read_text(encoding='utf-8').split('\n'):
        if line.strip():
            d = json.loads(line); DICT[d['character']] = d
    counts = {}                                      # one radical is nearly always the same number of strokes: name the characters where it is not
    for c, r in radicals.items(): counts.setdefault(DICT.get(c, {}).get('radical'), {}).setdefault(len(r), []).append(c)
    odd = [f'{rad} ' + ' '.join(f'{n}: {"".join(cs[:6])}' for n, cs in sorted(m.items())) for rad, m in counts.items() if rad and len(m) > 1]
    print('  look at these (their radical is not always the same number of strokes; put a wrong one in BY_HAND of tools/radicals.py): ' + (' · '.join(odd) or 'none'))

    def entry(c):
        if c in BY_HAND: return dict(BY_HAND[c])
        d = DICT.get(c)
        if not d: return None
        e = {'p': readings.get(c) or (d.get('pinyin') or [''])[0], 'g': d.get('definition') or ''}
        parts = [x for x in (d.get('decomposition') or '') if not ('⿰' <= x <= '⿿') and x != '？']
        if len(parts) > 1: e['d'] = parts
        ety = d.get('etymology') or {}
        if ety.get('type'): e['t'] = ety['type']
        if ety.get('hint'): e['h'] = ety['hint']
        if ety.get('semantic'): e['s'] = ety['semantic']
        if ety.get('phonetic'): e['ph'] = ety['phonetic']
        e.update(RIGHT.get(c, {}))
        return e
    added, nodata, new = 0, [], []
    for c in chars:
        if c in COMP: continue
        e = entry(c)
        if not e: nodata.append(c); continue
        COMP[c] = e; added += 1; new.append(c)
        for part in e.get('d', []):                 # the parts need their own reading and gloss on the card
            if part not in COMP and entry(part):
                pe = entry(part); pe.pop('d', None); COMP[part] = pe
    counted = 0                                      # how many strokes the character has as Taiwan writes it: what makes one hard (js/study.js)
    for c in chars:
        n = len(strokes[c]['strokes']) if c in strokes else 0
        if c in COMP and n and COMP[c].get('n') != n: COMP[c]['n'] = n; counted += 1
    righted = 0                                      # an entry made before its correction was written down here
    for c, r in RIGHT.items():
        if c in COMP and any(COMP[c].get(k) != v for k, v in r.items()): COMP[c].update(r); righted += 1
    if added or counted or righted:
        applib.write_data('COMPONENTS', COMP)
    print(f'stroke counts: {counted} written or changed')
    print(f'components: {added} added, {len(nodata)} without dictionary data' + (': ' + ''.join(nodata) if nodata else ''))
    plain = [c for c in new if 'd' not in COMP[c]]
    if new:
        print('  new: ' + ' '.join(f'{c} {COMP[c]["p"]}' for c in new))
    if plain:
        print(f'  {len(plain)} of them with no breakdown into parts: ' + ''.join(plain))


if __name__ == '__main__':
    main()
