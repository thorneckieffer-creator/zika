#!/usr/bin/env node
/* A lesson's class notes into the app, in one command:

     node tools/class_in.mjs               read every file of tools/content/class/, say what does not fit, build the data, check it
     node tools/class_in.mjs --all         the same, with every line of the report
     node tools/class_in.mjs --look        the report alone: nothing is written
     node tools/class_in.mjs --look DIR    the report on files somewhere else, before they go in

   His consulting session writes the files (tools/content/class/README.md has their form), one set a lesson, and no code knows
   which lessons there are. A line that does not fit is left out and named, and everything else goes in (tools/class_files.py). */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..'), args = process.argv.slice(2), all = args.includes('--all'), look = args.includes('--look');
const other = args.find(a => !a.startsWith('--'));
if (other && !look || args.some(a => a.startsWith('--') && !['--all', '--look'].includes(a))) { console.error('node tools/class_in.mjs [--all] [--look [DIR]]'); process.exit(2); }

/* the files the class notes end up in, as they are before and after */
const DATA = { SENTENCES: 'sentences', CLASSWORDS: 'classwords' };
const load = () => Object.fromEntries(Object.entries(DATA).map(([name, f]) => [name, new Function(fs.readFileSync(path.join(ROOT, 'data', f + '.js'), 'utf8') + ';return ' + name)()]));
function run(cmd, a, quiet) {
  const r = spawnSync(cmd, a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 }), out = (r.stdout || '') + (r.stderr || '');
  if (!quiet) process.stdout.write(out);
  if (r.status) { if (quiet) process.stdout.write(out); console.error(look ? '' : `\nStopped at ${path.basename(a[0])}: what was built before it stands, nothing is committed.`); process.exit(1); }
}

run('python3', ['tools/class_files.py', ...(all ? ['--all'] : []), ...(other ? [path.resolve(other)] : [])]);
if (look) process.exit(0);

const was = load();
console.log('\nBuilding …');
/* the words first: the sentences' builder and the categories count on them */
for (const f of ['check_classwords', 'check_sentences', 'check_categories', 'check_posguide', 'check_notion']) run('python3', [`tools/${f}.py`, '--write'], true);
run('node', ['tools/stamp.mjs'], true);
const now = load();

/* every field of a line that he can see, so that a better English or another pinyin counts as a change; numbers that only say where
   something stands in the file do not */
const rows = d => ({ sentence: d.SENTENCES.s.filter(r => r.length > 8).map(r => JSON.stringify(r)), 'class word': d.CLASSWORDS.w.map(r => JSON.stringify([...r.slice(0, 6), d.CLASSWORDS.g[r[6]], ...r.slice(7, 10)])),
  correction: d.SENTENCES.x.map(r => JSON.stringify(r)) });
const A = rows(was), B = rows(now); let any = false;
for (const k in B) {
  const a = new Set(A[k]), b = new Set(B[k]), add = B[k].filter(x => !a.has(x)).length, off = A[k].filter(x => !b.has(x)).length;
  if (add || off) { any = true; const same = Math.min(add, off); console.log(`${B[k].length} ${k}s in the app now: ` + [add - same && `${add - same} new`, same && `${same} changed`, off - same && `${off - same} gone`].filter(Boolean).join(', ')); }
}
if (!any) console.log('The app has all of it already.');
console.log('\nThe release check:');
run('node', ['tools/check.mjs'], false);
/* what 排一排 takes beside the sentence itself is written by hand (tools/content/orders.txt): the ones nobody has read */
const unread = (spawnSync('python3', ['tools/check_sentences.py', '--unread'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 }).stdout || '').split('\n'), at = unread.findIndex(l => /not read for their other right orders/.test(l)), n = at < 0 ? 0 : parseInt(unread[at]);
if (n) console.log('\nTheir other right orders are still to be written in tools/content/orders.txt (docs/content.md), for:\n' + unread.slice(at + 1, at + 1 + n).join('\n'));
if (any) console.log('\nIt is in. What is left is a release like any other (docs/releasing.md): the next number, verify-app, the commit.');
