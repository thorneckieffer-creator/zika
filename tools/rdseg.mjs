#!/usr/bin/env node
/* Cut texts into words exactly as the Stories screen does: it runs rdSegment out of js/stories.js itself, over
   data/words.js and the EVERYDAY list of js/text.js, so that the tools count a word where the app shows one and
   nowhere else (下, 過 and 整 stand inside many other words).

       echo '[{"zh":"…","ln":35,"own":[[start,length,pinyin,meaning,flag]]}]' | node tools/rdseg.mjs

   Answers one list per text: [{t, p?: 1 (punctuation), id?, l?, py?, m?, ws?: [ids], o?: {p, m, e, q}}].
   Used by tools/check_reading.py. */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = f => readFileSync(join(root, f), 'utf8');
const words = /^const WORDS = (.*);\s*$/m.exec(read('data/words.js'));
const every = /^const EVERYDAY=(\[.*?\]);/m.exec(read('js/text.js'));
const src = read('js/stories.js');
const fn = name => { const at = src.indexOf('function ' + name + '('); if (at < 0) throw new Error('js/stories.js: no ' + name);
  /* to the closing brace at the start of a line, or the end of a one-line function */
  const nl = src.indexOf('\n', at), one = src.slice(at, nl); if (/\}\s*$/.test(one)) return one;
  const end = src.indexOf('\n}', at); return src.slice(at, end + 2); };
if (!words || !every) throw new Error('data/words.js or the EVERYDAY list of js/text.js was not found');
const box = { out: null };
vm.createContext(box);
vm.runInContext(`const WORDS=${words[1]}; const EVERYDAY=${every[1]}; let RD_ALIKE=null;\n${fn('rdWords')}\n${fn('rdSegment')}\n
  out=texts=>texts.map(x=>rdSegment(x.zh,x.ln,x.own).map(s=>s.p?{t:s.t,p:1}:Object.assign({t:s.t},s.w?{id:s.w.id,l:s.w.l,py:s.w.p,m:s.w.m}:{},s.ws?{ws:s.ws.map(w=>w.id)}:{},s.o?{o:s.o}:{})));`, box);
let input = ''; process.stdin.setEncoding('utf8');
for await (const chunk of process.stdin) input += chunk;
process.stdout.write(JSON.stringify(box.out(JSON.parse(input))));
