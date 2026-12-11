# Handoff — 11 December 2026

Read [master-plan.md](master-plan.md) first, above all its "Change of direction"; this file says where the work stands. Replace it at the end of each session.

**The app is built for one learner, Thorne, for this term** (Book 3, 1 December 2026 to 26 February 2027). The open work is the term system and the prompts of 11 December in [prompts/](prompts/README.md), one release each, run in the order its README gives. Other users, the backend and the voice rebuild stay parked.

**What is live:** v69, the term system (pushed 10 December).

**Local and unpushed, waiting for his yes:** `8923f55` (notes: the prompts of 11 December), `27a75f5` (v70), `98a6ba7` (v71), `078fd22` (v72) and the v73 commit below. Nothing is pushed until he says so.

## v73 (Prompt 06): listening, TOCFL practice, his class's sentences

What it does is in the feature map ("聽力 Listening", "TOCFL practice", the Sentences bullet "His class (v73)", the Grammar bullet "v73, corrections") and [content.md](content.md) "His class's sentences (v73)" and "Listening and TOCFL practice (v73)"; the reasons in [decisions.md](decisions.md), 11 December 2026.

- **聽力 Listening** (`js/listen.js`, `ls*`, replacing the old player of the textbook's dialogue lines): per Book 3 lesson six original dialogues and two passages (`data/listening.js`, 214 KB, loaded when the screen opens). Questions first, then the text line by line with pinyin and English, every word a tap from its entry and from My words; three speeds, a line again, "once more without the text"; space and ← on a keyboard. Results in `S.ls`. The old `S.listen` is left as it was.
- **TOCFL practice** (`tcf*`): listening and reading sets of twenty questions, 24 minutes, a listening item heard once with one more hearing; the end lists what was missed and puts its TBCL words into My words under "from TOCFL practice". 40 listening items (104 questions) and 40 reading (99), TBCL levels 1–3 mostly. Shaped like the test, said so on the screen, with a link to the real mock tests.
- **His class:** her 137 sentences are in the sentence lab, first in their lesson and grammar point, tagged 老師 or 同學; her 84 corrections are a sixth mode, 改一改 Fix it, and a list "Corrected in class" on the Book 3 pattern cards. The pinyin was filled from the course's readings and checked by hand; no sentence reworded, no classmate named.
- **The "sounds wrong" button** now records which voice it was for.

**Tested:** `node tools/check.mjs` OK (new checks of `data/listening.js` and the class rows); the new harness scenario `listening` (20 steps) and `sentences` (25) at phone, tablet and upright, nothing threw, no page errors; the full harness against the v72 golden (598 identical, 395 differ: the version, the drill rows, listening and the sentences; nothing threw; page errors only in the two deliberate cut-in-half scenarios). The checker: FAIL on the first pass (the right choice stored first and shown first, so A always scored; "Words you tapped" not redrawn; end now or the clock filling My words with words of items never reached, three without a meaning, and words made of course words such as 沒有; the SC-TOP link unreadable at night; a TOCFL hearing resetting the Listening speed). Fixed: choices shown in a stable order of their own per question (`lsOrder`), the rest as said; `listening` scenario rerun (60 steps, three sizes, no errors), the full harness not rerun after the fixes (they touch `js/listen.js` and the data only). PASS on the second pass.
**Not tested:** real speech (headless Chrome has no voices: the second voice and the pitch fallback are untested by ear), Safari and his devices, real touch.
**Smaller, left:** the shuffle is uneven within a lesson (B3 L1: the right choice at B in 11 of 24) and fixed per question, so a retry can be answered from memory; a numeral cut from a word (八 from 八折) is offered for My words in "Words you tapped"; 晚安 is in a TOCFL word list (not a course word).
**For him:** `~/Desktop/zika-class-to-check.txt`, six of her sentences that look off, none reworded; the v72 lists as before.

## The harness

Recorded again from v73 after its commit (`node tools/snap.mjs record`).

## Next

1. **Prompt 08 (v74)**: his class words into My words, parts of speech, links into Notion. Its tools and content are in the repository's tools already (`tools/check_classwords.py`, `tools/check_notion.py`, the part-of-speech section of `tools/content/categories.txt`, the class word files' pinyin and labels filled, `tools/content/course-pos.txt`); the app's side is staged outside the repository and applied right after this commit.
2. Then 07, and 03 without its Book 3 Lessons 5–12 part: **volumes `MBLCECC009` and `MBLCECC010` are not downloaded**. He downloads them in the DangDai app; Lesson 5's first set opens on 26 December.
3. From him: how v69 to v73 feel; the final exam's date (Settings → Term schedule); the marked lists.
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
- **`tools/content/class/`** is written by his consulting session from his class notes; this one fills only the pinyin (and, for the word files, the part of speech). It was read for names (none) before it was committed.
- **The Mac is short of memory.** One browser job at a time; a full harness check takes about eight minutes. A headless Chrome left over from a killed run holds memory until it is closed (`pkill -f zika-snap-`).
- Files outside the repository: `~/Desktop/zika-archive/`, `~/.cache/zika-voice/`, `~/.cache/zika-levels/` (the TBCL and 八千詞 downloads), recordings in `~/.cache/zika-snap/`.
