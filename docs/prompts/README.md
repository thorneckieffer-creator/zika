# Prompts from Thorne — run these in order

Written 11 December 2026 with his consulting session. Each file is one release. v69 (the term system, Prompt 1) is live; these come after it.

## Order

1. `02-everything-counts-and-tabs.md`
2. `04-tocfl-core1000-categories.md`
3. `05-sentence-lab-word-pages.md`
4. `06-listening-tocfl-class-sentences.md`
5. `08-class-words-parts-of-speech-notion-links.md` (added late on 11 December; if `07` is already under way, run this straight after it)
6. `07-design-timelapse-brain.md`
7. `03-tests-sweep-lessons5-12-sync.md` — its item 3 (Book 3 Lessons 5–12) only once the two DangDai volumes are downloaded; if they are not, do the rest and say so.
8. `10-less-on-every-page.md` (12 December; run as v77 on his word, before `09`).
9. `09-harden-what-is-live.md` (12 December; run the same day, cut short by its time box: part 0 and part 1 (v78, unchecked) on `main`, parts 2–4 on branches, 5–6 not reached. See [../handoff.md](../handoff.md).)

## Running them one after another, with Thorne away

- **One release per file**, each with the next free version number: build it, release check, harness, the checker's PASS, a local commit, the handoff replaced. Then start the next file without waiting.
- **Push nothing.** Every release waits for his yes. When he is back he pushes the oldest first, one at a time, and looks at the app between them, so each release must be a commit of its own that can go out alone.
- **Record the harness before each release** and say in the handoff what differed.
- **If a release is blocked** (it needs him, a file is missing, the checker fails a third time): leave `main` at the last PASS, keep the unfinished work on a branch named `prompt-NN-wip`, write what stopped it in the handoff, and go on to the next file. Skip only the parts of a later file that need the blocked one (Prompt 5's and 6's Core 1000 pieces need Prompt 4's lists).
- **Never touch his real deck, the sync room or a device.** Work on copies, as for v69.
- **The Mac is short of memory**: one browser job at a time.
- **Stop cleanly** when usage is nearly gone: no half-edited file on `main`, and a handoff that says exactly where things stand.
- **At the end**, one short report: each release, its version number, what was tested, what was not, and what is waiting on him.

## Also here

- `tools/content/class/` holds his teacher's sentences, corrections and class words for Book 3 Lessons 1–3 (see its README). Prompts 6 and 8 read them.
- `tools/content/notion-links.txt` holds the links into his Notion notes. Prompt 8 reads it.
