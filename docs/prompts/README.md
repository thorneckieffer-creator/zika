# Prompts from Thorne — what is left to run

Written with his consulting session. Each file is one piece of work, mostly one release. The ones that are built (02 to 13, 18, 19) are in [../archive/prompts/](../archive/prompts/README.md), with what came of each.

## Order

1. `17-grammar-that-sticks.md` (31 December): grammar asked and remembered the way words are. It waited for `18` and `19`, which are on `main` (v106 to v114), and for the clean-up, which is done. **Under way:** release A is v115; B to F are left.
2. `20-clean-the-folder.md` (1 January 2027): parts 1 to 3 are done. **Left: part 4**, taking the dead code out, from the list in [../dead-code.md](../dead-code.md). Only after Monday 4 January, and as a release like any other.
3. `16-kate-says-everything.md` (29 December): sentences in Kate's voice, a lesson at a time. Her words are cleaned (v103) and Book 3 Lesson 5 has its first sentences (v104). **From 18 January**, when the credits are refilled: first her words for Lessons 9 to 12 (they are newer than the prompt), then the rest of Lesson 5, then 6, 7 and 8. Several nights: each goes on from where the last one stopped ([../voice.md](../voice.md#sentences-in-her-voice-v104)).

## Running them one after another, with Thorne away

- **One release per file**, each with the next free version number: build it, release check, harness, the checker's PASS, a local commit, the handoff replaced. Then start the next file without waiting.
- **Push nothing.** Every release waits for his yes. When he is back he pushes the oldest first, one at a time, and looks at the app between them, so each release must be a commit of its own that can go out alone.
- **Record the harness before each release** and say in the handoff what differed.
- **If a release is blocked** (it needs him, a file is missing, the checker fails a third time): leave `main` at the last PASS, keep the unfinished work on a branch named `prompt-NN-wip`, write what stopped it in the handoff, and go on to the next file. Skip only the parts of a later file that need the blocked one.
- **Never touch his real deck, the sync room or a device.** Work on copies, as for v69.
- **The Mac has 64 GB**: up to six browser jobs at a time are fine ([../handoff.md](../handoff.md)).
- **Stop cleanly** when usage is nearly gone: no half-edited file on `main`, and a handoff that says exactly where things stand.
- **At the end**, one short report: each release, its version number, what was tested, what was not, and what is waiting on him.

## Also here

- `tools/content/class/` holds his teacher's sentences, corrections and class words for Book 3, lesson by lesson (see its README).
- `tools/content/book3_words_L5-8.txt` is the word list at the end of Prompt 11, cut out of it by script and then corrected against the photos. His photos stay in iCloud Drive; the copies the tools read are in `~/.cache/zika-book3/photos/`, outside the repository.
- `tools/content/notion-links.txt` holds the links into his Notion notes.
