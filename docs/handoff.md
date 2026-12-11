# Handoff — 12 December 2026

Read [master-plan.md](master-plan.md) first, above all its "Change of direction"; this file says where the work stands. Replace it at the end of each session.

**The app is built for one learner, Thorne, for this term** (Book 3, 1 December 2026 to 26 February 2027). The open work is the term system and the prompts of 11 December in [prompts/](prompts/README.md), one release each, run in the order its README gives. Other users, the backend and the voice rebuild stay parked.

**What is live:** v69, the term system (pushed 10 December).

**Local and unpushed, waiting for his yes:** `8923f55` (notes: the prompts of 11 December), `27a75f5` (v70), `98a6ba7` (v71), `078fd22` (v72), `e3f5621` (v73), `71e60c4` (v74, his class words, parts of speech, Notion links), `e945a40` (v75, one look, the time-lapse, Brain) and the v76 commit below. Nothing is pushed until he says so.

## v76 (Prompt 03): lesson tests, the review sweep, not losing a day to sync

What it does is in [term-system.md](term-system.md) ("The mock test", "The review sweep", "For the nightly Notion job" under The records), [architecture.md](architecture.md#sync), the feature map's Today, Mock test, Sync and Term schedule entries, and checklist items 37–38; the reasons in [decisions.md](decisions.md), 12 December 2026 (v76).

- **Sync merges instead of replacing** whenever both copies hold work: this device has unsent changes, or the copy that came is behind this one (a device pushing an old deck: the November roll-backs). Card by card, the later review wins, the larger day count, the union of the hard list, both sides' new words; the result goes to the room, with Undo. The merge is `js/merge.js`, which `tools/merge_deck.mjs` now runs as it is (its self-test is in the release check). The ordinary path is unchanged: a copy ahead of this one is taken whole. A device joining a room for the first time with its own deck is still asked.
- **Mock test** from three days before a lesson test: the lesson's 25 weakest words, by pinyin and English, written cold; marked as in the rehearsal; then what was missed and the lesson's Which pattern? sentences.
- **Review sweep**: 3 to 14 February 2027 over Book 3 Lessons 1–10, seeded on his deck at start-up; every started word written once in it, a word missed three times twice five days apart, its words on top of the normal set, the ceiling raised only for them and said on Today; a tick on each lesson's bar. A final-exam date adds the 14 days ending two days before it, and nothing is scheduled after the final.
- **For the nightly Notion job:** `S.term.nj` in the deck (so in the backup file): the last 14 days' records and the next three dated things with their readiness; its shape is in term-system.md.
- **Not done: item 3, Book 3 Lessons 5–12.** Volumes `MBLCECC009` and `MBLCECC010` still show only a cover in the DangDai app. Today already says "its words are not in the app yet" for those lessons; the sweep and the mock test take only words the app has. Lesson 5's first set opens on 26 December; its words are needed in the app by then.

**Tested:** `node tools/check.mjs` OK, with the sweep in the term self-test and the merge self-test (`tools/merge_deck.mjs selftest`, now including two devices' unsent days and the roll-back test) added to it. New harness scenarios `term-sweep` (the whole term on the 進度表, three sizes: the mock test on 5 December, the sweep 3–14 February, every started word written in it, the hard words on the 3rd and the 8th, no day over its ceiling, the Notion block) and `sync-merge` (two devices with different unsent days both keep their writes, in the room too; Undo; an old copy answered with the later work; a deliberate replacement taken whole; a newer copy taken whole). The full harness against the v75 golden: no throws; every returned value identical except the term card's two new date fields; the saved states differ only by `S.term.nj`, `S.term.sweeps` and `t.s`, and in `sync-live`, whose clash now merges by design; `open-old-deck-linked` now merges instead of asking; page errors only in the deliberate cut-in-half scenarios. On a copy of his deck (`term-real`): nothing in My words or the cards changed at start-up, today's set the same (29). The checker: FAIL on pass 1 (`m` left the mock test for My words; "Mock test ›" on a lesson with no written words led only to a toast; the sweep line showed after a final exam), FAIL on pass 2 (the offer after the set said "the 25 weakest words" when the test would run fewer), PASS on pass 3. Left from its notes: the end-of-set card once said "73 tomorrow" beside "Tomorrow: 74 to write" (not looked into); "the 1 weakest words" in the Extra writes offer (from before v76).
**Not tested:** Safari and his devices, real touch; the merge between two real devices on the real room (the harness's stand-in for Firebase only; nothing here reached a real database); the sweep on his real deck in February.

## v75 (Prompt 07): one look, the time-lapse, Brain

Pictures for him: `~/Desktop/zika-v75-pictures/before` (v74) and `after` (v75). The rest of v75 is in design.md "One look (v75)", the feature map and decisions.md.

**From v74, for him:** `~/Desktop/zika-class-words-to-check.txt` (six lines whose course lesson disagrees with the course, seven `# ?` lines, the labels Claude gave, four Notion headings matching no point).

## The harness

Recorded again from v76 after its commit (`node tools/snap.mjs record`).

## Next

1. **Book 3 Lessons 5–12** (prompt 03's item 3), as a content-only release, the moment he has downloaded volumes `MBLCECC009` and `MBLCECC010` in the DangDai app: the importer, strokes and components, usage phrases and stories, the term schedule. Lesson 5's first set opens on 26 December.
2. Every prompt in [prompts/](prompts/README.md) has now been run.
3. From him: how v69 to v76 feel, and the v75 pictures; the final exam's date (Settings → Term schedule); the marked lists.

## Where the parked work stands

Unchanged since 25 November; the detail is in [roadmap.md](roadmap.md) under App and Voice.

- `engine` (worktree `.claude/worktrees/engine`, `b61bf46`): the sync engine and the adapter. 128 of 129 tests pass, the simulation (300 seeds) fails. First thing there, when it comes back: `node --test tools/test/*.test.js`.
- `backend` is contained in `engine`. `next` equals an old `main`. `origin/users-sync`, `origin/users-accounts` and their review branches are as reviewed on 15 November.
- `zika-dev` (Supabase) has paused; nothing needs it.
- Voice: V0 and V1 as far as tools go, no V1 winner.

## What to know

- **Book 3 Lessons 5 to 12 are not in the app.**
- **The room-code sync still sends whole decks, and since v76 merges them card by card when both hold work.** If a deck is ever imported: sync and close the iPad and iPhone first, import on the Mac, open them one at a time. An import is this device's change, so a device that still had unsent work of its own merges it in.
- **His backup file** is `My Drive/字卡 zika sync/zika-progress.json`. To look at a real deck without touching anything, copy it to a scratch folder and run `ZIKA_DECK=<copy> node tools/snap.mjs run --only term-real --out <folder>`.
- **`tools/content/class/`** is written by his consulting session from his class notes; this one fills only the pinyin and, for the word files, the part of speech (an eighth field; `~` = Claude's). A new word file is installed with `python3 tools/check_classwords.py --write`; a new Notion page with `python3 tools/check_notion.py --write` after his session adds it to `tools/content/notion-links.txt`. Ids in that file are never invented or edited.
- **The Mac is short of memory.** One browser job at a time; a full harness check takes about eight minutes. A headless Chrome left over from a killed run holds memory until it is closed (`pkill -f zika-snap-`).
- Files outside the repository: `~/Desktop/zika-archive/`, `~/.cache/zika-voice/`, `~/.cache/zika-levels/` (the TBCL and 八千詞 downloads), recordings in `~/.cache/zika-snap/`.
