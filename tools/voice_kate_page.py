#!/usr/bin/env python3
"""Kate's voice pack, step 4: the page Thorne listens on (docs/voice.md, "Kate").

    ~/.cache/zika-voice/kate/venv/bin/python tools/voice_kate_page.py      writes ~/Desktop/kate-check/index.html

It opens by double-click: the clips lie beside it as files. On it: every word with a Taiwan reading, every clip still
flagged after its last take, and thirty others at random (a fixed seed). Marks stay in that browser."""
import html
import json
import random
import shutil
from pathlib import Path

import voice_kate as vk

OUT = Path.home() / 'Desktop/kate-check'
MARK = {1: '\u0304', 2: '\u0301', 3: '\u030c', 4: '\u0300', 5: ''}
import unicodedata


def tone(s, t):
    """'zhong', 4 → zhòng (for characters, which have no pinyin of their own in the course)."""
    i = s.find('a') if 'a' in s else s.find('e') if 'e' in s else s.find('o') if 'ou' in s else max(s.rfind(v) for v in 'iouü')
    return s if i < 0 else unicodedata.normalize('NFC', s[:i + 1] + MARK[t] + s[i + 1:])


def main():
    items, chosen = vk.load(vk.ITEMS, []), vk.load(vk.HOME / 'chosen.json', {})
    made = [i for i in items if i['key'] in chosen and not chosen[i['key']]['out']]
    tw = [i for i in made if i['why'] == 'taiwan']
    flagged = [i for i in made if i not in tw and not chosen[i['key']]['good']]
    rest = [i for i in made if i not in tw and i not in flagged]
    some = random.Random(20261226).sample(rest, min(30, len(rest)))
    if (OUT / 'clips').exists():
        shutil.rmtree(OUT / 'clips')                      # only this tool writes there
    (OUT / 'clips').mkdir(parents=True)
    index = json.loads((vk.applib.ROOT / 'assets/audio-kate2-index.json').read_text(encoding='utf-8'))
    pack = (vk.applib.ROOT / 'assets/audio-kate2.pack').read_bytes()
    rows, n = [], 0
    for title, note, group in (('Taiwan readings', 'Does she say it the way the pinyin has it?', tw),
                               ('Still doubtful', 'The measurement did not agree with the tones, after three takes.', flagged),
                               ('Thirty others', 'Picked at random from the clips that passed.', some)):
        rows.append(f'<h2>{title} <small>{len(group)}</small></h2><p class="n">{note}</p>')
        for i in group:
            n += 1
            o, l = index[i['key']]
            (OUT / 'clips' / f'{n:04d}.mp3').write_bytes(pack[o:o + l])
            py = i['py'].split('(')[0].strip() if i['kind'] != 'char' else tone(*i['syl'][0])
            zh = vk.text_of(i, 'chars')
            rows.append(f'<div class="c" data-k="{html.escape(i["key"])}" data-w="{html.escape(zh)}" data-p="{html.escape(py)}">'
                        f'<button class="play" data-f="clips/{n:04d}.mp3" aria-label="Play {html.escape(zh)}">▶</button>'
                        f'<b lang="zh-Hant-TW">{html.escape(zh)}</b><i>{html.escape(py)}</i><span></span>'
                        f'<button class="m" data-m="right">Right</button><button class="m" data-m="wrong">Wrong</button></div>')
    (OUT / 'index.html').write_text(PAGE.replace('{{ROWS}}', '\n'.join(rows)), encoding='utf-8')
    print(f'{len(tw)} Taiwan readings, {len(flagged)} doubtful, {len(some)} others → {OUT}/index.html')


PAGE = '''<!DOCTYPE html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kate: listening check</title>
<style>
body{font:17px/1.45 -apple-system,system-ui,sans-serif;background:#faf6ef;color:#2b2622;max-width:680px;margin:0 auto;padding:24px 16px 120px}
h1{font-size:26px;margin:0 0 6px}h2{font-size:20px;margin:34px 0 2px}small{font-weight:400;color:#8a7f73}.n{margin:0 0 10px;color:#6d6358}
.c{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #e6ddcf}.c b{font-size:24px;font-weight:500}.c i{font-style:normal;color:#6d6358}.c span{flex:1}
button{font:inherit;border:1px solid #cfc3b1;background:#fff;color:inherit;border-radius:9px;min-height:44px;padding:0 14px;cursor:pointer}.play{width:48px;padding:0}
.c.on .play{background:#2b2622;color:#fff}.m[aria-pressed=true][data-m=right]{background:#3f7d58;border-color:#3f7d58;color:#fff}.m[aria-pressed=true][data-m=wrong]{background:#b5432f;border-color:#b5432f;color:#fff}
footer{position:fixed;left:0;right:0;bottom:0;background:#fffdf9;border-top:1px solid #e6ddcf;padding:12px 16px;display:flex;gap:14px;align-items:center;justify-content:center}
textarea{width:100%;height:120px;margin-top:20px;font:inherit}@media(max-width:480px){.c{flex-wrap:wrap}.c span{flex-basis:0}}
</style>
<h1>Kate: listening check</h1><p class="n">Press ▶, then Right or Wrong. Your marks are kept in this browser. Leave out any you are not sure about. At the end, copy the wrong ones and paste them into the chat.</p>
{{ROWS}}
<textarea id="t" hidden readonly></textarea>
<footer><span id="s"></span><button id="copy">Copy the wrong ones</button></footer>
<script>
const K='kate-check-v1',M=JSON.parse(localStorage.getItem(K)||'{}'),C=[...document.querySelectorAll('.c')],A=new Audio();
function draw(){C.forEach(c=>c.querySelectorAll('.m').forEach(b=>b.setAttribute('aria-pressed',M[c.dataset.k]===b.dataset.m)));
 const v=C.map(c=>M[c.dataset.k]);document.getElementById('s').textContent=v.filter(Boolean).length+' of '+C.length+' marked, '+v.filter(x=>x==='wrong').length+' wrong';}
document.addEventListener('click',e=>{const b=e.target.closest('button'),c=b&&b.closest('.c');if(!b)return;
 if(b.className==='play'){document.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));c.classList.add('on');A.src=b.dataset.f;A.play();}
 else if(b.className==='m'){const k=c.dataset.k;if(M[k]===b.dataset.m)delete M[k];else M[k]=b.dataset.m;localStorage.setItem(K,JSON.stringify(M));draw();}
 else if(b.id==='copy'){const t=C.filter(c=>M[c.dataset.k]==='wrong').map(c=>[c.dataset.k,c.dataset.p,'Kate'].join('\\t')).join('\\n')||'Kate: none marked wrong',
  a=document.getElementById('t');a.value=t;a.hidden=false;a.select();let ok=false;try{ok=document.execCommand('copy');}catch(x){}b.textContent=ok?'Copied':'Select and copy the text above';}});
A.onended=()=>document.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));draw();
</script></html>'''

if __name__ == '__main__':
    main()
