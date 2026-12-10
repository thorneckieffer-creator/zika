# Handoff — 10 December 2026, evening

Read [master-plan.md](master-plan.md) first, above all its "Change of direction"; this file says where the work stands. Replace it at the end of each session.

**The app is built for one learner, Thorne, for this term** (Book 3, 1 December 2026 to 26 February 2027). The only open work is the term system, [term-system.md](term-system.md). Other users, the backend and the voice rebuild are parked where they stand; nothing of theirs is deleted and none of it is worked on until he says so.

**What is live:** v69, the term system, pushed on 10 December 2026 with the three commits that were waiting before it. Before that: v68 (`1fc6c48`).

**Nothing is local and unpushed.** The push of 10 December carried `cd14728` (notes), `8f36712` (the crash-course repairs of 25 November), `a6bf8b5` (notes: the change of direction) and the v69 commit.

## v69, the term system: where it stands

**Passed by the checker, committed, and pushed on Thorne's yes of 10 December** ("Once it's back, push it for me").

- **The checker's PASS covers the crash-course repairs of 25 November (`8f36712`) as well as the term system.** It is recorded for fingerprint `7365e5b687f3`, and the gate compares with v68 (`1fc6c48`), so the verdict is for every app file that differs from v68. The checker walked the four repairs by name (old marks hold until a word is sorted again; the six piles in reach at the three sizes; the keyboard card; a new learner's range and no crash-course row before the test is started): all four on pass 2, and the last three again on pass 3. The first rests on pass 2, whose files for it did not change after. Thorne asked for this sentence here and in the commit message.
- **Three passes.** Pass 1 FAIL (`600bc86a406d`, ten points: typed dates saved key by key, the answer side and Today not fitting at 1180 × 796, and smaller ones). Pass 2 FAIL (`c2493c845496`, one point: the header of an asked-again card wrapped on the phone). Pass 3 PASS. What was changed after each is in [decisions.md](decisions.md), 10 December, at the end of the v69 entry; the last report is `.claude/review/report.md`.
- **What the checker did not test**, in its own words: real Safari, iPhone, iPad, touch, sound, the microphone, the service worker, cloud sync beyond looking, anything behind a confirm box, and anything that needs days to pass on a real clock. It noted, unsure: on the harness deck a day on, Today read "40 to write · 36 new" after 37 new words the day before (the rest of Book 3 Lesson 2, whose 聽寫 dates are already past on that deck).

What it is and every rule: [term-system.md](term-system.md). How it is built: [architecture.md](architecture.md#the-term). The calls made on the way: [decisions.md](decisions.md), 10 December.

**The table of what the update does to his words**: [term-system.md](term-system.md#before-and-after-every-book-3-word). Thirteen Book 3 words change (the ones he marked ✓ or ★ on 1 to 3 December without writing them); the other 232 are not started before or after; nothing of Books 1 and 2 changes.

**What his first day looks like** (from a copy of his backup of 10 December, 18:04): 29 to write, 19 of them new; 38 the next day; then 74, 100, 100, 93, 82. Older books: 74 ready, outside the set.

**On his devices, in this order:** open the Mac once and let it update, then the iPad, then the iPhone, each online, before studying on any of them. A device still on v68 that takes a deck v69 has saved would run FSRS on a Book 3 card and leave the ladder's record on it stale. On the first open each device runs the move to the ladder once; the room code is untouched and carries the term like the rest of the deck.

**If something is wrong with his Book 3 words after the update**: the whole deck as it was is in that browser's storage under `zika_pre_v69` (and in the snapshots, Settings → Backup), and in his backup file's history on Drive. Do not import over the deck without the steps under "What to know".

## What was tested, and what was not

- `node tools/check.mjs`: OK, with the new term self-test in it (`node tools/term_sim.mjs selftest`: the ladder, the day's set, the eve passes, the ceiling, flattening, the migration rules, on made-up terms).
- `node tools/snap.mjs check`, after the fixes that followed the checker's first pass: 3534 steps of 119 runs (with `term-real` on the copy of his deck), no step threw, no page error outside the scenarios that break a file on purpose. Against the recording made before those fixes the saved state is identical in all 662 scripted steps; the pages differ where they were meant to (Today's two columns, the answer side, the counts, the date fields), and eight random runs part from it where a date is typed or the hard list is toggled on a term word. That run is now the golden.
- Typed dates in the Term schedule, with real key events in headless Chrome: nothing saved until the field is left or Enter is pressed, the cursor kept from one date field to the next, a half-typed date put back, a cleared one cleared.
- The scenario `term` walks a term on the real 進度表 from 29 November at phone, iPad on its side and iPad upright, checking itself at every step ([term-system.md](term-system.md#done-when)). `term-migrate` checks the move to the ladder card by card.
- `term-real`, on a copy of his backup of 10 December: the sync code empty, every card that is not a Book 3 write card identical, 1844 cards, today 29 to write.
- The pictures of Today, the sitting, the Library and the Term schedule were looked at, at the three sizes, on the fixture and on the copy of his deck.

Not tested by anyone: real Safari, an iPhone or iPad, touch (the swipe in the sitting is wired, not tried by hand), sound by ear, two devices on v69 syncing a term through the room, a v68 device meeting a v69 deck.

## Next

1. **Hear from him how the first days go**, and that the Mac, the iPad and the iPhone each took v69 before he studied on them.
2. **Book 3 Lessons 5 to 12**, before 26 December (Lesson 5's first set opens that day): he downloads volumes `MBLCECC009` and `MBLCECC010` in the DangDai app; then `tools/import_dangdai.py`, the usage phrases, the stroke data ([content.md](content.md)). The schedule already has their dates; their sets fill the moment the words are in `data/words.js`.
3. **What he reports from the first week.** He is the only judge of it. Things to ask about: whether 100 a day is the right ceiling, whether the time on Today is near the truth, whether "Wrote it cold" is used.
4. **The final exam's date**, when his teacher gives one: Settings → Term schedule.
5. Later: a review sweep over the whole term; what to do with the old-book wall of 9 to 20 February ([roadmap.md](roadmap.md)).

## Where the parked work stands

Unchanged since 25 November; the detail is in [roadmap.md](roadmap.md) under App and Voice.

- `engine` (worktree `.claude/worktrees/engine`, `b61bf46`): the sync engine and the adapter. Its first real run was stopped part-way on 22 November: 128 of 129 tests pass, the simulation (300 seeds) fails, the erase oracle is the newest thing in it. First thing there, when it comes back: `node --test tools/test/*.test.js`.
- `backend` is contained in `engine`. `next` equals an old `main`. `origin/users-sync`, `origin/users-accounts` and their review branches are as reviewed on 15 November. There is no `accounts` branch or worktree on this Mac.
- `zika-dev` (Supabase) was last used on 22 November and has paused by now; restoring it is by hand, and nothing needs it.
- Voice: V0 and V1 as far as tools go, no V1 winner; the listening session and an Azure key were the next steps.
- The 7 November backup file was never found.

## What to know

- **Book 3 Lessons 5 to 12 are not in the app.** Their rows in the schedule and their bars on Today say "not in the app yet".
- **The room-code sync still swaps whole decks.** A device with unsent changes can put an older deck over a newer one. If a deck is ever imported: sync and close the iPad and iPhone first, import on the Mac, open them one at a time; if asked, **Use theirs**.
- **His backup file** is `My Drive/字卡 zika sync/zika-progress.json` in the work Google account, synced to this Mac. A nightly Notion job of his reads it: `S.log` and `S.conf` keep their shape. To look at a real deck on a release without touching anything, copy the file to a scratch folder and run `ZIKA_DECK=<copy> node tools/snap.mjs run --only term-real --out <folder>`.
- **The harness's golden is one fix behind**: it was recorded before the last change (the one-line header of the day's set, class `ts-top`), so record again before the next change. Otherwise: **the harness's golden was recorded again from v69** (`node tools/snap.mjs record`); recordings from before it cannot be compared with it, since Today, Review and Settings changed on purpose.
- **A preview for Thorne, asked for on 10 December**: the build with a copy of his backup, at `http://127.0.0.1:8797/_deck.html` on the Mac (a scratch folder served by `python3 -m http.server`; it is gone after a restart, and is rebuilt by copying the app files and a copy of the backup into a folder with a page that puts the copy into that address's storage). It is not linked to the room and cannot reach his deck. No sync code is ever typed there.
- **The Mac is short of memory.** One browser job at a time; a harness run takes about seven minutes.
- Files outside the repository: `~/Desktop/zika-archive/`, `~/Desktop/zika-which-pattern-list.txt`, `~/.cache/zika-voice/`, recordings in `~/.cache/zika-snap/`.
