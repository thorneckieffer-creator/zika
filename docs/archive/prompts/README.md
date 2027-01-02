*The prompts that are built, 02 to 13 and 17 to 20, and below this line the list of them as it stood on 1 January 2027. What is left to run is in [../../prompts/README.md](../../prompts/README.md). The prompts are as Thorne wrote them, so a path in them is where a file was on that day.*

# Prompts from Thorne — run these in order

Written 11 December 2026 with his consulting session. Each file is one release. v69 (the term system, Prompt 1) is live; these come after it.

## Order

1. `02-everything-counts-and-tabs.md`
2. `04-tocfl-core1000-categories.md`
3. `05-sentence-lab-word-pages.md`
4. `06-listening-tocfl-class-sentences.md`
5. `08-class-words-parts-of-speech-notion-links.md` (added late on 11 December; if `07` is already under way, run this straight after it)
6. `07-design-timelapse-brain.md`
7. `03-tests-sweep-lessons5-12-sync.md` — its item 3 (Book 3 Lessons 5–12) only once the two DangDai volumes are downloaded; if they are not, do the rest and say so. (They were not; Lessons 5–8 came by `11`.)
8. `10-less-on-every-page.md` (12 December; run as v77 on his word, before `09`).
9. `09-harden-what-is-live.md` (12 December; run the same day, cut short by its time box: part 0 and part 1 (v78, live) on `main`, parts 2–4 on branches, 5–6 not reached. See [../handoff.md](../../handoff.md).)
10. `11-book3-lessons-5-8.md` (25 December): Book 3 Lessons 5–8 from his photos of the textbook, in five releases. **Release A is live as v79** (words, 聽寫 sets, titles, strokes, grammar cards, Lesson 5's usage phrases; pushed 25 December on his yes). **Release B is built as v80** (everything else for Lesson 5) **Release C as v81** (Lesson 6: usage phrases and everything else) and **Release D as v82** (the same for Lesson 7), all three live since 26 December on his yes; **Release E as v83** (Lesson 8). Its voice clips are on hold behind prompt 12. Its item replaces item 3 of `03` for Lessons 5–8; Lessons 9–12 are still to come.

11. `12-kate-voice.md` (26 December): Kate's voice. **The words and characters are built as v84**, waiting for his yes; the usage phrases are a second release. It replaces an earlier Prompt 12, withdrawn.

12. `13-the-daily-loop.md` (26 December): his pace, his amount, what he really knows, in seven releases. **All seven built in the cloud and live since 27 December on his yes**, v91 to v97, one commit a release. Two changes since it was written: coloured radicals stay, and nothing needs the Mac.

13. `16-kate-says-everything.md` (29 December): Kate's words cleaned of noise (v103), then the phrases and sentences in her voice, a lesson at a time (v104: Book 3 Lesson 5). Several nights: each goes on from where the last one stopped.

14. `18-book3-lessons-9-12.md` (31 December): Book 3 Lessons 9 to 12 from the publisher's own volume, every page of it, in five releases: the words and grammar of all four first, then the rest of each lesson. Runs at the same time as `19`, in a worktree of its own (`book3-new`); only this one adds words.

15. `19-book3-lessons-1-8-check.md` (31 December): Lessons 1 to 8 checked against every page of volumes 3-1 and 3-2, and what is thin filled in, in four releases. Runs beside `18`, in `book3-check`. The rules for the two are in both files ("Two sessions at once"). **Built:** Release B (Lessons 7 and 8) is v111, C (Lessons 1 to 4) v112, D (what was thin) v113. A (Lessons 5 and 6) v114 ([handoff.md](../../handoff.md)).

16. `20-clean-the-folder.md` (1 January 2027): the folder, the notes and the list of dead code, with no change to the app. **Before `17`.** Its last part, taking the dead code out, waits until after Monday 4 January. **Done:** parts 1 to 3 on 1 January (notes and folder, no release), part 4 in v128.

17. `17-grammar-that-sticks.md` (31 December): grammar asked and remembered the way words are. **Only after both `18` and `19` have landed on `main`** (they have, v106 to v114). **Built on 1 and 2 January 2027, in fifteen releases:** A, questions that test the rule, v115; B, grammar that comes back by itself, v116; C, one list of his mistakes, v117; D, his own sentences and 口試, v118; E, class notes in one command, v119; F, two weeks lived on a copy of his deck, v120, one frame for every drill, v121 and v122, every right order in 排一排, v123, small faults, v124, the tone coach may say "not sure", v125, the dictionary, v126, the code tidied, v127 and v128, and what the last checks found, v129. Its item F 7, the essays, is prompt 21. Not built, and his to decide: checking a sentence inside the app ([../../costs.md](../../costs.md#checking-a-sentence-inside-the-app-written-1-january-2027-not-built)). Why each is as it is: [../../decisions.md](../../decisions.md), v115 to v129.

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
- `tools/content/book3_words_L5-8.txt` is the word list at the end of Prompt 11, cut out of it by script and then corrected against the photos. His photos stay in iCloud Drive; the copies the tools read are in `~/.cache/zika-book3/photos/`, outside the repository.
- `tools/content/notion-links.txt` holds the links into his Notion notes. Prompt 8 reads it.
