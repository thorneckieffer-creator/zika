#!/usr/bin/env python3
"""The second page Thorne listens on (docs/voice.md, "Sentences in her voice"): ~/Desktop/kate-check-2/index.html.

    ~/.cache/zika-voice/kate/venv/bin/python tools/voice_say_page.py [lesson, B3-L05 if left out]

It opens by double-click; the clips lie beside it as files. On it: twenty of the noisiest words before and after the
cleaning and thirteen the filter may have softened, ten sentences at 32 and 48 kbps, both without saying which is which; then the lines Whisper did not hear as
written, every line with a Taiwan reading and thirty others, Right or Wrong. The button at the end copies what he
decided; `voice_say.py mark <file>` reads it. Marks stay in that browser. Same pick and same order every time (a seed)."""
import html
import json
import random
import shutil
import sys
import unicodedata
from pathlib import Path

import numpy as np

import applib
import voice_clean as vc
import voice_say as vs

OUT = Path.home() / 'Desktop/kate-check-2'
OLD = Path.home() / '.cache/zika-voice/kate/pack-v84'          # the word pack as it was before the cleaning
E = html.escape
# found by the checker of v103: 10 to 13 dB off a stretch of the voice. The ones he hears as better before go into kept.json
SOFT = '呼 糊 湖 忽 或 糊塗 乎 戶 括 坡 回收 回國 合'.split()


def pack(folder, name):
    b, ix = (folder / f'{name}.pack').read_bytes(), json.loads((folder / f'{name}-index.json').read_text(encoding='utf-8'))
    return {k: b[o:o + l] for k, (o, l) in ix.items()}


def edge(p):
    """How far the ends of a clip lie below the voice, in decibels: what is there is noise."""
    r = vc.frames(vc.decode(p)); v = np.percentile(r, 85)
    return 20 * np.log10(v / max(r[4:8].mean(), r[-8:-4].mean(), 1e-6))


def main(lesson='B3-L05'):
    from line_readings import marked
    rnd = random.Random(20261230)
    if (OUT / 'clips').exists():
        shutil.rmtree(OUT / 'clips')                          # only this tool writes there
    (OUT / 'clips').mkdir(parents=True)
    n, rows = 0, []

    def clip(data):
        nonlocal n
        n += 1; (OUT / 'clips' / f'{n:04d}.mp3').write_bytes(data)
        return f'clips/{n:04d}.mp3'

    def pair(kind, zh, a, b):                                 # a, b: (name, mp3), put in a random order
        s = [a, b]; rnd.shuffle(s)
        rows.append(f'<div class="c ab" data-k="{E(kind + ":" + zh)}" data-kind="{kind}" data-w="{E(zh)}" data-a="{s[0][0]}" data-b="{s[1][0]}"><b lang="zh-Hant-TW">{E(zh)}</b><span></span><div class="g">'
                    f'<button class="play" data-f="{clip(s[0][1])}">▶ 1</button><button class="play" data-f="{clip(s[1][1])}">▶ 2</button>'
                    '<button class="m" data-m="a">1 is better</button><button class="m" data-m="b">2 is better</button><button class="m" data-m="same">Same</button></div></div>')

    old, new = pack(OLD, 'audio-kate'), pack(applib.ROOT / 'assets', 'audio-kate2')
    kept = set(vs.load(Path.home() / '.cache/zika-voice/kate/kept.json', []))
    tmp, noisy = OUT / 'x.mp3', []
    for k, data in old.items():
        if '@' not in k and k not in kept and len(k) > 1:
            tmp.write_bytes(data); noisy.append((edge(tmp), k))
    tmp.unlink()
    rows.append('<h2>1. Words, before and after the cleaning <small>20</small></h2><p class="n">Listen to the very start and the very end of each word. Which one is better? This decides whether the cleaned words go into the app.</p>')
    pick = [k for _, k in sorted(noisy)[:20]]; rnd.shuffle(pick)
    for k in pick:
        pair('clean', k, ('before', old[k]), ('after', new[k]))

    rows.append(f'<h2>1b. Words the cleaning may have softened <small>{len(SOFT)}</small></h2><p class="n">In these the filter also took a little off the voice itself, mostly the h- at the start. Is one of the two clearer?</p>')
    for k in SOFT:
        pair('soft', k, ('before', old[k]), ('after', new[k]))
    items, ch = vs.load(vs.ITEMS, []), vs.load(vs.CHOSEN, {})
    made = [i for i in vs.of_lesson(items, lesson) if i['k'] in ch]
    wav = lambda i: vc.finish(vc.read_wav(vs.HOME / 'clip' / ch[i['k']]['file']))
    rows.append('<h2>2. Sentences, two file sizes <small>10</small></h2><p class="n">One of the two is a smaller file. If you hear no difference, press Same, and the smaller one saves a third of the space.</p>')
    for i in rnd.sample([i for i in made if ch[i['k']]['ok'] and len(i['k']) > 12], 10):
        x = wav(i); pair('kbps', i['k'], ('32', vc.mp3(x, 32)), ('48', vc.mp3(x, 48)))

    doubt = [i for i in made if not ch[i['k']]['ok']]
    tw = [i for i in made if i['tw'] and i not in doubt]
    some = rnd.sample([i for i in made if i not in doubt and i not in tw], 30)
    for t, note, group in (('3. Lines the computer heard differently', 'After two recordings. The app does not play these in Kate’s voice until you say Right.', doubt),
                           ('4. Lines with a Taiwan reading', 'Does she say the marked word the way the pinyin has it?', tw),
                           ('5. Thirty others', 'Picked at random. Listen to the tones: no person has checked them.', some)):
        rows.append(f'<h2>{t} <small>{len(group)}</small></h2><p class="n">{note}</p>')
        for i in group:
            py = unicodedata.normalize('NFC', ' '.join(marked(*s) for s in i['syl']))
            why = f'the computer heard: {ch[i["k"]]["heard"]}' if i in doubt else ' · '.join(i['tw']) if i in tw else ''
            rows.append(f'<div class="c rw" data-k="line:{E(i["k"])}" data-w="{E(i["k"])}" data-d="{int(i in doubt)}"><button class="play" data-f="{clip(vc.mp3(wav(i)))}" aria-label="Play">▶</button>'
                        f'<div class="t"><b lang="zh-Hant-TW">{E(i["k"])}</b><i>{E(py)}</i>{f"<em>{E(why)}</em>" if why else ""}</div><div class="g"><button class="m" data-m="right">Right</button><button class="m" data-m="wrong">Wrong</button></div></div>')
    (OUT / 'index.html').write_text(PAGE.replace('{{ROWS}}', '\n'.join(rows)), encoding='utf-8')
    print(f'20 words before and after, 10 sentences at two sizes, {len(doubt)} doubtful, {len(tw)} Taiwan readings, {len(some)} others → {OUT}/index.html')


PAGE = '''<!DOCTYPE html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kate: second listening check</title>
<style>
body{font:17px/1.45 -apple-system,system-ui,sans-serif;background:#faf6ef;color:#2b2622;max-width:760px;margin:0 auto;padding:24px 16px 120px}
h1{font-size:26px;margin:0 0 6px}h2{font-size:20px;margin:36px 0 2px}small{font-weight:400;color:#6d6358}.n{margin:0 0 10px;color:#6d6358}
.c{display:flex;align-items:center;gap:10px 12px;padding:10px 0;border-top:1px solid #e6ddcf;flex-wrap:wrap}.c b{font-size:22px;font-weight:500}.c span{flex:1}
.t{flex:1;min-width:220px}.t i,.t em{display:block;font-style:normal;color:#6d6358;font-size:15px}.t em{color:#9a3b28}.g{display:flex;gap:8px;flex-wrap:wrap}.ab b{flex-basis:100%}.ab span{display:none}
button{font:inherit;border:1px solid #cfc3b1;background:#fff;color:inherit;border-radius:9px;min-height:44px;padding:0 14px;cursor:pointer}.play{min-width:48px;padding:0 10px}
.play.on{background:#2b2622;color:#fff}.m[aria-pressed=true]{background:#2b2622;border-color:#2b2622;color:#fff}.m[aria-pressed=true][data-m=right]{background:#3f7d58;border-color:#3f7d58}.m[aria-pressed=true][data-m=wrong]{background:#b5432f;border-color:#b5432f}
footer{position:fixed;left:0;right:0;bottom:0;background:#fffdf9;border-top:1px solid #e6ddcf;padding:12px 16px;display:flex;gap:14px;align-items:center;justify-content:center}
textarea{width:100%;height:160px;margin-top:20px;font:inherit;box-sizing:border-box}
</style>
<h1>Kate: second listening check</h1><p class="n">Parts 1 and 2 matter most and take five minutes. Your marks are kept in this browser, so you can stop and come back. Leave out anything you are not sure about. At the end press the button at the bottom and paste what it copies into the chat.</p>
{{ROWS}}
<textarea id="t" hidden readonly></textarea>
<footer><span id="s"></span><button id="copy">Copy the wrong ones</button></footer>
<script>
const K='kate-check-2',M=JSON.parse(localStorage.getItem(K)||'{}'),C=[...document.querySelectorAll('.c')],A=new Audio();
function draw(){C.forEach(c=>c.querySelectorAll('.m').forEach(b=>b.setAttribute('aria-pressed',M[c.dataset.k]===b.dataset.m)));
 const v=C.map(c=>M[c.dataset.k]);document.getElementById('s').textContent=v.filter(Boolean).length+' of '+C.length+' marked, '+v.filter(x=>x==='wrong').length+' wrong';}
function said(kind,x,y){const n={};C.filter(c=>c.dataset.kind===kind).forEach(c=>{const m=M[c.dataset.k];if(m){const r=m==='same'?'same':c.dataset[m];n[r]=(n[r]||0)+1;}});return x+' '+(n[x]||0)+', '+y+' '+(n[y]||0)+', same '+(n.same||0);}
function text(){const L=C.filter(c=>c.classList.contains('rw')),q=m=>L.filter(c=>M[c.dataset.k]===m&&(m==='wrong'||c.dataset.d==='1')).map(c=>m+'\\t'+c.dataset.w);
 return ['Kate, second check','words, better: '+said('clean','before','after'),'softened, better: '+said('soft','before','after')+C.filter(c=>c.dataset.kind==='soft'&&c.dataset[M[c.dataset.k]]==='before').map(c=>' '+c.dataset.w).join(''),'file size, better: '+said('kbps','32','48'),'lines marked: '+L.filter(c=>M[c.dataset.k]).length].concat(q('wrong'),q('right')).join('\\n');}
document.addEventListener('click',e=>{const b=e.target.closest('button'),c=b&&b.closest('.c');if(!b)return;
 if(b.classList.contains('play')){document.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));b.classList.add('on');A.src=b.dataset.f;A.play();}
 else if(b.className==='m'){const k=c.dataset.k;if(M[k]===b.dataset.m)delete M[k];else M[k]=b.dataset.m;localStorage.setItem(K,JSON.stringify(M));draw();}
 else if(b.id==='copy'){const a=document.getElementById('t');a.value=text();a.hidden=false;a.select();let ok=false;try{ok=document.execCommand('copy');}catch(x){}b.textContent=ok?'Copied':'Select and copy the text above';}});
A.onended=()=>document.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));draw();
</script></html>'''

if __name__ == '__main__':
    main(*sys.argv[1:])
