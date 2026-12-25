#!/usr/bin/env python3
"""Kate's voice pack, step 1: what to ask for. Lists every clip the app needs, in the order they are made, with the
reading each must have and the text that gets it out of Kate (docs/voice.md, "Kate").

    ~/.cache/zika-voice/kate/venv/bin/python tools/voice_kate_plan.py      (needs pypinyin; writes items.json there)

A clip is sent as plain characters, or as IPA between slashes when the characters alone could come out wrong:
the course's reading is not the mainland one (pypinyin's), or a character in it has more than one common reading.
The course's pinyin is the answer key, also for the 13 words where readings.json says otherwise."""
import json
import re
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

from pypinyin import Style, pinyin

import applib

HOME = Path.home() / '.cache/zika-voice/kate'
HAN = re.compile(r'[㐀-鿿]')
# characters with more than one reading in everyday use (破音字)
POLY = set('種長得了當行便覺為著樂應調還都好中重教少分差相空間更只假數處發難轉傳強乾幾將率參曲彈倒量切會看興省降藏曾朝尺'
           '背累沒地的大什角結落和炸喂合正度載似薄剝血露熟誰喝給車散鮮假悶掛塞擔答奔釘冠觀號華濟卡殼可拉勞令蒙模磨寧'
           '泡鋪奇漂任撒沙盛石識提通吐吳削要與扎占爭掙著子作打待曬上那哪嗎呢啊擔划呀嚇嚷縫扇稱創校')
POLY -= set('可大上子地呢嗎打的石通沙吳拉給奇正任提車')      # their other readings are rare or bound to a few words; pypinyin settles those
IN = {'b': 'p', 'p': 'pʰ', 'm': 'm', 'f': 'f', 'd': 't', 't': 'tʰ', 'n': 'n', 'l': 'l', 'g': 'k', 'k': 'kʰ', 'h': 'x',
      'j': 'tɕ', 'q': 'tɕʰ', 'x': 'ɕ', 'zh': 'ʈʂ', 'ch': 'ʈʂʰ', 'sh': 'ʂ', 'r': 'ʐ', 'z': 'ts', 'c': 'tsʰ', 's': 's', '': ''}
FI = {'a': 'a', 'o': 'wɔ', 'e': 'ɤ', 'ai': 'aɪ', 'ei': 'eɪ', 'ao': 'aʊ', 'ou': 'oʊ', 'an': 'an', 'en': 'ən', 'ang': 'ɑŋ',
      'eng': 'əŋ', 'ong': 'ʊŋ', 'er': 'aɚ', 'i': 'i', 'ia': 'ja', 'ie': 'jɛ', 'iao': 'jaʊ', 'iu': 'joʊ', 'ian': 'jɛn',
      'in': 'in', 'iang': 'jɑŋ', 'ing': 'iŋ', 'iong': 'jʊŋ', 'u': 'u', 'ua': 'wa', 'uo': 'wɔ', 'uai': 'waɪ', 'ui': 'weɪ',
      'uan': 'wan', 'un': 'wən', 'uang': 'wɑŋ', 'ü': 'y', 'üe': 'ɥɛ', 'üan': 'ɥɛn', 'ün': 'yn'}
WHOLE = {'yi': 'i', 'ya': 'ia', 'ye': 'ie', 'yao': 'iao', 'you': 'iu', 'yan': 'ian', 'yin': 'in', 'yang': 'iang',
         'ying': 'ing', 'yong': 'iong', 'wu': 'u', 'wa': 'ua', 'wo': 'uo', 'wai': 'uai', 'wei': 'ui', 'wan': 'uan',
         'wen': 'un', 'wang': 'uang', 'yu': 'ü', 'yue': 'üe', 'yuan': 'üan', 'yun': 'ün'}
MARKS = {'\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4}


def split(syl):
    """'zhong' → ('zh', 'ong'); None when it is not a syllable."""
    if syl in WHOLE:
        return '', WHOLE[syl]
    m = re.match(r'(zh|ch|sh|[bpmfdtnlgkhjqxrzcs]?)(.*)$', syl)
    i, f = m.groups()
    if i in ('j', 'q', 'x') and f.startswith('u'):
        f = 'ü' + f[1:]
    if f not in FI or (not i and f[0] in 'iuü') or (f == 'o' and i not in ('b', 'p', 'm', 'f', '')) or (f == 'ong' and not i):
        return None
    if i in ('zh', 'ch', 'sh', 'r', 'z', 'c', 's') and f[0] in 'iü' and f != 'i' and f not in ('iu',):
        return None
    if i in ('zh', 'ch', 'sh', 'r', 'z', 'c', 's') and f in ('iu', 'in', 'ing'):
        return None
    return i, f


def syllables(py, chars):
    """The course's pinyin cut into one syllable a character [(letters, tone)], 5 = neutral. An apostrophe, space or capital is only a hint."""
    letters, tones = [], []
    for ch in re.split(r'/', py)[0].lower():
        d = unicodedata.normalize('NFD', ch)
        t = next((MARKS[c] for c in d if c in MARKS), 0)
        b = unicodedata.normalize('NFC', ''.join(c for c in d if c not in MARKS))
        letters.append(b if b.isalpha() else '|'); tones.append(t)
    s = ''.join(letters)

    def go(i, left):
        while i < len(s) and s[i] == '|':
            i += 1
        if i == len(s) or left == 0:
            return [[]] if i == len(s) and left == 0 else []
        if s[i] == 'r' and left == 1 and i == len(s) - 1:
            return [[('r', 5)]]
        found = []
        for j in range(min(len(s), i + 6), i, -1):
            marks = [t for t in tones[i:j] if t]
            if '|' in s[i:j] or not split(s[i:j]) or len(marks) > 1:
                continue
            found += [[(s[i:j], marks[0] if marks else 5)] + rest for rest in go(j, left - 1)]
        return found
    known = [{r.replace('v', 'ü') for r in pinyin(c, style=Style.NORMAL, heteronym=True, v_to_u=True)[0]} for c in chars]
    cuts = go(0, len(chars))
    return max(cuts, key=lambda c: sum(x[0] in k for x, k in zip(c, known))) if cuts else None


def spoken(chars, t):
    """Sandhi as voice_audit.mjs spoken() does it."""
    t = list(t)
    for i in range(len(t) - 1):
        if chars[i] == '不' and t[i] == 4 and t[i + 1] == 4:
            t[i] = 2
        if chars[i] == '一' and t[i] == 1 and (i == 0 or chars[i - 1] != '第'):
            t[i] = 2 if t[i + 1] == 4 else 4 if t[i + 1] in (1, 2, 3) else 1
    for i in range(len(t) - 1):
        if t[i] == 3 and t[i + 1] == 3:
            t[i] = 2
    return t


def ipa(syls, tones):
    out = []
    for k, ((s, _), t) in enumerate(zip(syls, tones)):
        if s == 'r':
            i, f = split(syls[k - 1][0])                   # huǐr, xiànr: the r colours the syllable before it
            v = {'ui': 'wɚ', 'ian': 'jɐɚ'}[f]
            out[-1] = IN[i] + v + {1: '˥', 2: '˧˥', 3: '˨˩˦', 4: '˥˩'}[tones[k - 1]]; continue
        i, f = split(s)
        if f == 'i' and i in ('zh', 'ch', 'sh', 'r'):
            v = 'ʐ̩'
        elif f == 'i' and i in ('z', 'c', 's'):
            v = 'z̩'
        elif f == 'e' and t == 5:
            v = 'ə'
        else:
            v = FI[f]
        last = k == len(syls) - 1
        out.append(IN[i] + v + {1: '˥', 2: '˧˥', 3: '˨˩˦' if last else '˨˩', 4: '˥˩', 5: ''}[t])
    return '/' + ' '.join(out) + '/'


def mainland(text):
    return [re.match(r'([a-zü]+)(\d)', p[0].replace('v', 'ü')).groups() for p in
            pinyin(text, style=Style.TONE3, neutral_tone_with_five=True, v_to_u=True)]


def main():
    words, books = applib.read_data('WORDS'), applib.books()
    lesson = {}
    for b in books:
        for i in range(b['count']):
            lesson[b['first'] + i] = (b['n'], i + 1)
    order = [l for n in (3, 2, 1) for l in sorted(k for k, v in lesson.items() if v[0] == n)]
    akey = lambda t: (lambda t: ''.join(HAN.findall(t)) or re.sub(r'[^A-Za-z0-9]', '', t))(str(t).split('（')[0])
    pyid = lambda p: re.sub(r"[\s'’\-·,，!！]", '', unicodedata.normalize('NFC', str(p).split('/')[0].lower()))
    readings = defaultdict(dict)
    for w in words:
        readings[akey(w['t'])].setdefault(pyid(w['p']), w)
    char_votes, items, bad = defaultdict(Counter), {}, []
    for w in words:
        k = akey(w['t'])
        if not HAN.match(k):
            continue
        said = {'號線': '二號線', '台北': '台北一零一' if '101' in w['p'] else '台北'}.get(k, k)
        p = w['p'].replace('101', 'yī líng yī')
        if '（' in w['t'] and '(' in p:
            p = p.split('(')[0]
        if w['t'].startswith('X'):
            p = 'fēn zhī'
        if k == '忘':
            p = 'wàng'                                   # 忘（了）: the clip is the part before the bracket
        syl = syllables(p, said)
        if not syl:
            bad.append((w['id'], w['t'], w['p'])); continue
        for c, s in zip(said, syl):
            if s[1] != 5 and c not in '一不':
                char_votes[c][s] += 1
        w['_'] = (said, syl)
    if bad:
        raise SystemExit(f'pinyin not cut into syllables: {bad}')

    def item(key, said, syl, w, kind, l):
        chars = list(said)
        tones = [t for _, t in syl]
        # written tones, except the two rules speech always applies; third-tone sandhi is spelled out in the IPA too
        want = spoken(chars, tones)
        ml = mainland(said)
        mt = spoken(chars, [int(t) for _, t in ml]) if len(ml) == len(syl) else None
        taiwan = [i for i, ((s, t), (ms, m)) in enumerate(zip(syl, ml))
                  if s != 'r' and chars[i] not in '一不' and (s != ms or (t != int(m) and t != 5 and int(m) != 5))] if len(ml) == len(syl) else []
        full = [i for i, ((s, t), (ms, m)) in enumerate(zip(syl, ml)) if s == ms and t != int(m) and 5 in (t, int(m))]
        poly = [c for c in chars if c in POLY]
        why = 'taiwan' if taiwan else 'full' if full else 'poly' if poly else ''
        return dict(key=key, said=said, py=w['p'] if w else ''.join(s for s, _ in syl), id=w and w['id'], kind=kind, l=l,
                    lesson='B%d-L%02d' % lesson[l], syl=syl, want=want, why=why, ml=mt, tw=taiwan, ipa=ipa(syl, want))

    seen, out = set(), []
    for l in order:
        here = [w for w in words if w['l'] == l]
        for w in here:
            k = akey(w['t'])
            multi = len(readings[k]) > 1
            key = k + '@' + pyid(w['p']) if multi else k
            if key in seen:
                continue
            seen.add(key)
            if '_' in w:
                out.append(item(key, w['_'][0], w['_'][1], w, 'word', l))
            else:
                out.append(dict(key=key, said=k, py=w['p'], id=w['id'], kind='latin', l=l, lesson='B%d-L%02d' % lesson[l],
                                syl=[], want=[], why='', ml=None, tw=[], ipa=''))
        for w in here:
            for c in HAN.findall(str(w['t']).split('（')[0]):
                if c in seen or c in readings:
                    continue
                seen.add(c)
                if c in '一不':
                    s = {'一': ('yi', 1), '不': ('bu', 4)}[c]
                elif char_votes[c]:
                    s = char_votes[c].most_common(1)[0][0]
                else:
                    s = syllables(pinyin(c, style=Style.TONE)[0][0], c)[0]
                out.append(item(c, c, [s], None, 'char', l))
    (HOME / 'items.json').write_text(json.dumps(out, ensure_ascii=False, indent=0), encoding='utf-8')
    c = Counter((i['lesson'][:2], i['why'] or 'plain') for i in out)
    cost = sum(len(i['ipa'] if i['why'] else i['said']) + 1 for i in out)
    print(len(out), 'clips', dict(c), 'characters to send', cost)


if __name__ == '__main__':
    main()
