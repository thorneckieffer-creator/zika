# Handoff — 11 December 2026

Read [master-plan.md](master-plan.md) first, above all its "Change of direction"; this file says where the work stands. Replace it at the end of each session.

**The app is built for one learner, Thorne, for this term** (Book 3, 1 December 2026 to 26 February 2027). The open work is the term system and the prompts of 11 December in [prompts/](prompts/README.md), one release each, run in the order its README gives. Other users, the backend and the voice rebuild stay parked.

**What is live:** v69, the term system (pushed 10 December).

**Local and unpushed, waiting for his yes:** `8923f55` (notes: the prompts of 11 December), `27a75f5` (v70), `98a6ba7` (v71) and the v72 commit below. Nothing is pushed until he says so.

## v72 (Prompt 05): the sentence lab

What it does is in the feature map (句子 Sentences, Dictionary → the word page, Grammar → the pattern card, Today's offer) and [content.md](content.md) "Sentences and word pages (v72)"; the reasons in [decisions.md](decisions.md), 11 December 2026.

- **句子 Sentences** (`js/sentences.js`, `sn*`): one Drill tile in place of Sentence dictation and 造句. Five modes in rounds of ten (排一排 build, 填一填 fill, 聽一聽 hear and write, 說一說 say back, 翻一翻 say it in Chinese), scoped to this week's words, a lesson, or the Core 1000 words in My words. Only 聽一聽 moves the ladder, once a day per word (tmWrite). A day's log in `S.sn.log`.
- **The content** (`tools/check_sentences.py` → `data/sentences.js`, 571 KB, loaded on demand, not at start-up): 2,395 sentences for Book 3 Lessons 1–4 (three a word, eight a grammar point, 328 other ways) and the Core 1000's gap words; a trap for each of the 31 points; 236 word pages (搭配, 比一比). Eleven new Book 3 pairs in Which pattern? (`data/pairs.js`, 36 pairs).
- **Elsewhere:** the dictionary's word page; the pattern card on a Book 3 point (the trap, three models, Build 5) from its lesson on; a 搭配 line on answer sides; Today's "10 sentences · today's words" once the set is done.

**Tested:** `node tools/check.mjs` OK (new checks of `data/sentences.js`); the new harness scenario `sentences` (75 steps at phone, tablet and upright, nothing threw, no page errors, after the fixes); the full harness against the v71 golden before the fixes (440 identical, 495 differ: the version, the drill tiles, answer sides' 搭配 line, the new pairs; nothing threw; page errors only in the two deliberate cut-in-half scenarios) and again after them (440 identical, 501 differ, 255 only in the picture; nothing threw; the same two deliberate page errors). The checker: FAIL on the first pass (Check cut off at 390 in 填一填 Hard, tab keys leaving a round, a lesson not reached showing its models, the trap with no red edge, 排一排 marking by position, thin keyboard use, "counted" when nothing moved, Today's offer wrapping, the English twice), PASS on the second.
**Not tested:** Safari and his devices, real touch, real audio and microphone; the "did not load" message offline with no service worker. Once, twice in a row, the checker saw "A file did not arrive (js/core.js)" on a local server and could not repeat it in 165 reloads: watch for it on a device.
**For him:** `~/Desktop/zika-sentences-to-check.txt` and `~/Desktop/zika-pairs-to-check.txt`, every sentence and pair numbered to mark. Before this release: 待 is dāi in the word list but dài in the publisher's 注音 and in the new sentences (word data; to settle). "Missed characters ✗" wraps at 390 (older).

## The harness

Recorded from v71; it is recorded again from v72 after its commit (`node tools/snap.mjs record`).

## Next

1. **Prompt 06 (v73)**: listening, TOCFL practice, his class's sentences. Built and staged outside the repository, applied right after this commit. Its content is in the repository's tools already: `tools/content/listening/` (Book 3 L1–4: 32 items, 96 questions), `tools/content/tocfl/` (40 listening, 40 reading items), `tools/check_listening.py`; the class files' pinyin filled and written back; `~/Desktop/zika-class-to-check.txt` lists six of her sentences that look off (none reworded).
2. Then 07, and 03 without its Book 3 Lessons 5–12 part: **volumes `MBLCECC009` and `MBLCECC010` are not downloaded**. He downloads them in the DangDai app; Lesson 5's first set opens on 26 December.
3. From him: how v69 to v72 feel; the final exam's date (Settings → Term schedule); the marked lists.
4. A private preview page of v72 + v73 on a made-up demo deck was published for him on claude.ai (no voice pack, dictionary list or stroke data in it; it cannot sync).

## Where the parked work stands

Unchanged since 25 November; the detail is in [roadmap.md](roadmap.md) under App and Voice.

- `engine` (worktree `.claude/worktrees/engine`, `b61bf46`): the sync engine and the adapter. 128 of 129 tests pass, the simulation (300 seeds) fails. First thing there, when it comes back: `node --test tools/test/*.test.js`.
- `backend` is contained in `engine`. `next` equals an old `main`. `origin/users-sync`, `origin/users-accounts` and their review branches are as reviewed on 15 November.
- `zika-dev` (Supabase) has paused; nothing needs it.
- Voice: V0 and V1 as far as tools go, no V1 winner.

## What to know

- **Book 3 Lessons 5 to 12 are not in the app.**
- **The room-code sync still swaps whole decks.** If a deck is ever imported: sync and close the iPad and iPhone first, import on the Mac, open them one at a time; if asked, **Use theirs**.
- **His backup file** is `My Drive/字卡 zika sync/zika-progress.json`. To look at a real deck without touching anything, copy it to a scratch folder and run `ZIKA_DECK=<copy> node tools/snap.mjs run --only term-real --out <folder>`.
- **`tools/content/class/`** is written by his consulting session from his class notes; this one fills only the pinyin. It was read for names (none) before it was committed.
- **The Mac is short of memory.** One browser job at a time; a full harness check takes about eight minutes.
- Files outside the repository: `~/Desktop/zika-archive/`, `~/.cache/zika-voice/`, `~/.cache/zika-levels/` (the TBCL and 八千詞 downloads), recordings in `~/.cache/zika-snap/`.
