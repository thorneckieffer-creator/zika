# Handoff — 25 December 2026

Read [master-plan.md](master-plan.md) first, above all its "Change of direction"; this file says where the work stands. Replace it at the end of each session.

**The app is built for one learner, Thorne, for this term** (Book 3, 1 December 2026 to 26 February 2027). The open work is the term system and his prompts in [prompts/](prompts/README.md), one release each. Other users, the backend and the voice rebuild are parked where they stand.

**What is live:** v78 (pushed 12 December).

**What is committed and waits for his yes:** v79, Release A of [prompt 11](prompts/11-book3-lessons-5-8.md): Book 3 Lessons 5 to 8 from his photos of the printed book. The checker passed it on its second pass (fingerprint 84a31eb8f013). Nothing is pushed. Lesson 5's first set opens on Saturday 26 December, so this is the one release that should not wait.

## v79 (prompt 11, Release A): Lessons 5 to 8 of Book 3

**What is in it**

- 294 words (ids w1479 to w1772; 1,772 in all), in the book's order, with the two 聽寫 sets of each lesson: Lesson 5 33 + 35, Lesson 6 31 + 34, Lesson 7 40 + 33, Lesson 8 36 + 47. The four titles, strokes for the 145 new characters, their component entries, TBCL levels and categories.
- 31 grammar points (g35-1 to g38-8: 8, 8, 7, 8), written here from the names of the points, not from the book's text; a trap for each.
- Lesson 5's usage phrases (68 words, 328 phrases). Lessons 6 to 8 have none yet: Release B onward.
- Notion links for Lessons 4 and 5.
- In the term: nothing new to migrate. The schedule already held Lessons 5 to 12; the day's set finds the words now that they exist. Changes to the rules, all in [term-system.md](term-system.md) and [decisions.md](decisions.md) (25 December):
  - a word with no character to write (EMBA, and KTV of Book 1) is in no set and no writing drill (`tmSkips`); the Library lists it under "Not asked in writing";
  - two words written alike (成功 in Lessons 5 and 8; 亂 twice in Lesson 7; 理想, 感覺, 頓 in Lessons 1 to 4) each show a short gloss on the question side, so that he knows which card it is;
  - 種 zhòng and 長 zhǎng are said by the device voice through a homophone (眾, 掌), because the pack's clip for the character is the other reading.
- How a lesson is imported from a typed word file: [content.md](content.md) (`tools/import_dangdai.py --words`, `--compare`), `tools/check_grammar.py`.

**The word file against his photos.** `tools/content/book3_words_L5-8.txt` was cut out of the prompt by script, then read against all 102 photos (JPEG copies in `~/.cache/zika-book3/photos/`; his iCloud folder was only read). The page won nine times, each a gloss the file had shortened: Lesson 5 迷, 撞衫, 害; Lesson 6 隨便; Lesson 7 改, 追, 下決心; Lesson 8 狀元, EMBA. One simplified form was wrong in the file (隨著 is 随着). 幸福 keeps "happiness": the book prints "happyiness". The book does not print a simplified column, so those forms are checked against nothing but themselves.

**His deck (tested on a copy of `zika-progress.json`, sha256 `ef14c838…`; the original and the room were never opened for writing)**

- Opened in v79 on 26 December at phone, tablet and upright size: all 2,027 cards byte for byte the same, his three My words (珍珠奶茶, 合適, 危險) the same, no card of Lessons 5 to 8 before he writes one.
- 26 December: 17 new of Lesson 5's 生詞一 (half of 33). 27th: the other 16 and 18 of 生詞二, the 17 due. 28th: all 33 once more (the eve) and the last 17. Opened first on the 27th, or on the 28th, every word of both sets has still been started by the 29th. Nothing of Lessons 6 to 8 before 2 January.
- None of his own My words became a course word, and he has learned none of the 20 class words or 59 Core 1000 words that did (the class lines now carry the course lesson, the 20 lines the prompt names; the Core gap is 429, was 488; their 177 Core sentences are set aside by `check_sentences.py`, which reports them). Had he learned one, it would stay a My word with its id and cards, stay in the list it came from, and count there by the better of his two records (decisions.md; scenario `learned-before-the-course`).
- **He is behind.** The backup's last write is 22 December. On the 26th the day asks for 100 writes and moves 74 on; Today reads "100 to write · 40 new" (17 of Lesson 5, 23 words met earlier and never yet written from memory).
- Two devices: a device still on v78 that takes a v79 deck keeps every Lesson 5 card as it was and sends it back whole; the v79 device then finds them unchanged. The one visible effect: v78 does not count Lesson 5 writes in the day's hundred, so it offers more of the older lessons that day.

**The forecast with the real counts** replaced the table in [term-system.md](term-system.md#what-to-expect-each-day). Days at the ceiling of 100: 26 December; 9, 10, 11 and 15 to 19 January. With Lessons 9 to 12 guessed at 68 words each, also 22 to 25, 28 and 29 January and 22 February, and 13 and 14 February go over it (109 and 145: the sweep ends as Lesson 11 opens). That last one needs a decision before Lesson 11.

**What was run**

- `node tools/check.mjs`: OK — v79.
- `node tools/snap.mjs check` against v78's recording: 4,647 steps of 163 runs, nothing threw, the only page errors are the two scenarios that cut a file in half. The saved state differs only where it should (the positional history strings are longer by 294 zeros; a fresh learner's Core intake picks other words; `term-sweep` now reaches Lesson 5). The 196 kinds of page difference were read one by one: counts, the rows of Lessons 5 to 8 no longer "not in the app yet", the Notion page of Lesson 4.
- New scenarios, kept in `tools/snap/scenarios.mjs`: `learned-before-the-course` (a class word and two Core 1000 words learned before the course taught them), `term-lesson-5` (the fixture learner from 29 November to 4 January on the real 進度表), `lessons-5-8` (Library, Brain, dictionary, Grammar, 聽寫 rehearsal and "try it first" on Lessons 5 and 8, three sizes), `lessons-5-8-fit` (the answer side of all 289 written words at 1180 × 796, as a write and as a new word; the nearest is 智慧型手機, 2 px to spare). "Not in the app yet" is now tested on Lesson 9.
- `node tools/swtest.mjs --from <a v78 copy>`: 22 checks, the upgrade keeps the deck, the sync code and stored audio.
- `node tools/term_sim.mjs selftest`, `audit` and `forecast` on the copy.

**The checker.** First pass (fingerprint 5410936dee1c): FAIL. His deck copy, the day's set, two devices, the data and the fit of all 289 answers held. What it found, all fixed, each with a harness step:
- EMBA's word sheet scrolled sideways inside itself (its long simplified form did not fold).
- A word learned from class or the Core 1000 before the course taught it dropped out of the My words lists (the class word fell under My own; the Core words were in no list; the counts lost them). Not on his deck; it would have been on the first day the Core 1000 gave him 它.
- EMBA's dictionary entry read "Not started · Write not started"; its sheet offered the hard list, Mastered, I know this and Add to the deck; Brain's Book 3 bar counted it in its whole; the Phrase sheet promised 233 words to a drill of 232.
- Six older usage lines and 26 older sentences changed their pinyin spacing with the new words: meant, and now written down (content.md, decisions.md).
- Four corrections to the feature map.

Second pass (fingerprint 84a31eb8f013): **PASS**, no problem found. It repeated its v78 → v79 reproduction with eight class and Core words and two of its own, swept all 924 words with a simplified form for overflow, and confirmed his deck copy again (2,027 cards unchanged; 26 December: 17 new, all Lesson 5 生詞一). Its corrections to the feature map are made. Two things it judged not failures and worth knowing:
- Chrome served it first-pass copies of two files under the same `?v=79`. A device is not exposed (the worker takes a release whole), but a second local check of one version number must bypass the cache.
- With names off, the names of Lessons 1 to 4 now have the short Library sheet and "Not asked in writing"; he has no progress on any of them.

**Not tested by anyone**

- Real Safari, his iPhone, his iPad, real fingers, VoiceOver.
- Sound by ear. The voice pack holds no clip for the 294 new words: the device voice says them until the pack is rebuilt (prompt 11's last release, in the background, no paid service).
- The real room: the two-device test used the harness's stand-in.
- The Chinese of the grammar examples, traps and Lesson 5's phrases by a native speaker. Doubts to put to one: 一來 written yì lái; the traps of 6.1, 6.2 and 7.2 are stricter than speech; in the phrases 上不了線, 網站塞車了, 成功買到票.
- The cloze cards of the 31 new grammar points in Review; swipes and press-and-hold on the new lessons; night colours on the new screens at tablet size (the checker's list).
- Eight new characters have fewer than two parts in their breakdown and show as a single part: 及 既 印 入 黑 由 於 之.

**Left as found:** KTV (Book 1 Lesson 7) is still in the Drill pool of a learner whose term is not Book 1; Grammar stays on the old lesson when the day turns with the app open; a 404 for the optional `audio-me` index at start-up; a Core 1000 sentence counts as "this lesson's" only while the class is on the book's last lesson; 36 older characters show "single part" beside a compound type; `check_usage.py` cannot place a phrase for X分之Y under its head; the harness's golden recording is still v78's (record again once v79 is live: `node tools/snap.mjs record`).

## Next

1. **His yes for v79**, then push `main`. Then re-record the harness.
2. **Prompt 11, Releases B to E**, one lesson each (5, 6, 7, 8): the rest of the usage phrases, sentences, traps, word pages, pairs, stories and listening, each written here from the lesson's vocabulary, never from the book; the lists for a native speaker in new files on the Desktop (`~/Desktop/zika-sentences-to-check-L5.txt` and so on). Then the voice clips as a release of their own.
3. **Book 3 Lessons 9 to 12** the same way (photos, a word file, `--words`) before Lesson 9 opens on 19 January; and the two days in February that go over the ceiling.
4. **Prompt 09's parts 2 to 4**, still on their branches (below). Part 2's date constant must be reset before it ships.
5. **From him:** how v77 to v79 feel on the phone and the iPad; the final exam's date; the marked lists.

## Prompt 09 (harden what is live), where it stopped on 12 December

It was time-boxed. Parts 2–4 were built at the same time by three agents, each in its own worktree branched from v77. None of the three is merged.

| Part | Where it is | State |
|---|---|---|
| 0 · the notes tell the truth | `main`, `25fde3b` | done |
| 1 · parts of speech in plain English, and the guide | `main`, `ade2c1a` + `3547b77` (v78) | **live.** Passed on the checker's fifth pass, after his word. What it is: [feature-map.md](feature-map.md) "Parts of speech", [decisions.md](decisions.md) 2026-12-12. |
| 2 · spread the older books' wall | branch `worktree-agent-a128915bd07d71e21`, `4a7b208` | built and harness-checked by its agent; no checker pass. On a copy of his deck: 255 overdue, 501 cards moved, Book 3 untouched, today's set identical. **Before it ships:** `TM_WALL_FROM` in `js/term.js` is `'2026-12-13'` and must be the first day it is live; then run `node tools/term_sim.mjs spread --deck <copy> --md 1` again and replace its table in [term-system.md](term-system.md). It is still numbered v77, so it needs rebasing onto v78 and its own number. |
| 3 · the devices block and the one-tap report | branch `worktree-agent-aec3d5431795fdcde`, head `1de7590` | built and harness-checked by its agent; no checker pass. Settings → Backup and sync opens with a Devices card (a row per device from `S.devs`, each device writing only its own; merged as a union, later row wins; carried by adopt, merge, revert, Import, restore, Erase; no flag needed, the field is additive), the last five sync events in words (Undo only where `fbRevert` already could), "Copy a report" (plain text, never the room code or a card's word), and a Today line after a caught save, sync or migration error. Events and errors are device-local in localStorage (`zika_sync_events`, `zika_errors`). **At the merge:** its notes say "v78" where its real number goes; `CLAUDE.md` conflicts with part 1's (keep both); re-stamp and re-record the golden (`S.devs` changes every saved state). The clipboard fallback sheet was not exercised. |
| 4 · his real pace | branch `worktree-agent-a536c306c19625f91`, `7631299` + `23bc7ee` | built and harness-checked by its agent; no checker pass. Each sitting of the day's set is timed into `S.term.days[day].sit` (no timer: a pause is measured at the next touch); Today's time reads "(an estimate)" until five sittings, then "at your pace" (medians of his last 20); a line past 60 minutes names what could wait; Brain's pace line; sync merge keeps both devices' sittings. On a copy of his deck today's set is unchanged. **At the merge:** replace "v7x" in five places (`js/sitting.js`, `js/term.js`, `js/merge.js`, `tools/merge_deck.mjs`, the CSS anchor) with its version, re-stamp, re-record the golden (every Today screen gains "(an estimate)"). It touches `go()` and the merge's term-days loop, as part 3 may. |
| 5 · what the checkers left open | — | not reached |
| 6 · clean-up | — | not reached |

The worktrees are under `.claude/worktrees/`. Leave them there until their branches are merged or dropped.

## v78 and before

v77 (less on every page) and v78 (parts of speech and the guide) are live; what each page looks like is in the feature map, the rules in [design.md](design.md), the reasons in [decisions.md](decisions.md). The hand-over written for them, with the table of every control that moved, is `git show e91010d:docs/handoff.md`. Left open from v78's checker: a lone sheet over the older books' review lets 3 grade the card behind it.

## Where the parked work stands

Unchanged since 25 November; the detail is in [roadmap.md](roadmap.md) under App and Voice.

- `engine` (worktree `.claude/worktrees/engine`, `b61bf46`): the sync engine and the adapter. 128 of 129 tests pass, the simulation (300 seeds) fails. First thing there, when it comes back: `node --test tools/test/*.test.js`.
- `backend` is contained in `engine`. `next` equals an old `main`. `origin/users-sync`, `origin/users-accounts` and their review branches are as reviewed on 15 November.
- `zika-dev` (Supabase) has paused; nothing needs it.
- Voice: V0 and V1 as far as tools go, no V1 winner.

## What to know

- **Book 3 Lessons 9 to 12 are not in the app.** Their rows in the Library and on Today open a sheet with their dates that says so.
- **A lesson from the printed book:** photos stay in his iCloud folder untouched; work on copies under `~/.cache/zika-book3/`. Only word metadata goes in the repository: no page, dialogue, reading or example sentence, not even reworded line by line.
- **The room-code sync still sends whole decks, and since v76 merges them card by card when both hold work.** If a deck is ever imported:
  1. Sync and close the iPad and iPhone first.
  2. Import on the Mac.
  3. Open the other devices one at a time.
- **His backup file** is `My Drive/字卡 zika sync/zika-progress.json`. To look at a real deck without touching anything, copy it to a scratch folder and run `ZIKA_DECK=<copy> node tools/snap.mjs run --only term-real --out <folder>`. The tab pictures are the same with `--only tabs-real` and `ZIKA_AT=<a time>`. A scenario file of one's own runs with `ZIKA_SCEN=<file.mjs>`.
- **Comparing a recording across a release that adds words:** every saved state differs, because the history keeps one character per word. Set the longer strings aside before reading the rest.
- **`tools/content/class/`** is written by his consulting session from his class notes; this one fills only the pinyin, the part of speech and, when a class word becomes a course word, its course lesson.
- **The Mac has 64 GB.** Up to six harness jobs at once are fine; a full run takes about fifteen minutes. A headless Chrome left over from a killed run holds memory until it is closed (`pkill -f zika-snap-`).
- **Files outside the repository:**
  - `~/Desktop/zika-archive/`
  - `~/Desktop/zika-v77-pictures/`
  - `~/.cache/zika-book3/photos/` (JPEG copies of his 102 photos of Lessons 5 to 8)
  - `~/.cache/zika-voice/`
  - `~/.cache/zika-levels/` (the TBCL and 八千詞 downloads)
  - `~/.cache/zika-snap/` (recordings)
