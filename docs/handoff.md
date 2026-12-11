# Handoff — 11 December 2026

Read [master-plan.md](master-plan.md) first, above all its "Change of direction"; this file says where the work stands. Replace it at the end of each session.

**The app is built for one learner, Thorne, for this term** (Book 3, 1 December 2026 to 26 February 2027). The open work is the term system and the prompts of 11 December in [prompts/](prompts/README.md), one release each, run in the order its README gives. Other users, the backend and the voice rebuild stay parked.

**What is live:** v69, the term system (pushed 10 December).

**Local and unpushed, waiting for his yes:** `8923f55` (notes: the prompts of 11 December) and the v70 commit below. Nothing is pushed until he says so.

## v70 (Prompt 02): every write counts once, and the tabs around the term

What it does is in [term-system.md](term-system.md) (the v70 sections) and the feature map; the reasons in [decisions.md](decisions.md), 11 December 2026.

- **One record per word.** Every write of a term word — today's set, a drill, the 聽寫 rehearsal, the crash course — goes through `tmWrite` onto its one ladder record (`wNNN:prod`, field `t`). The crash course's words outside the term that it takes in carry `t.c=1`; a rung without it on a word outside the term is ignored (the v69 welcome sheet left 569 of those on some decks; since v70 it writes none).
- **The write front** is the pinyin and the speaker; "meaning" shows the English and caps the grade. A word whose pinyin another term word shares shows a short gloss of the one meant, until the meaning is shown.
- **The 聽寫 rehearsal** (`js/rehearse.js`, `rh*`): from Today's coming rows and the Drill tab; it says the words, shows them, and marks each; a miss counts as a write.
- **The older books under a cap**: at most `oldCap` (15) grades a day, counted by the day stamp `c.rd` that `rate()` sets; marking known, the crash course and Catch-up's writes do not count. Served from Catch-up and Review's third offer only. On his deck copy: before v70 1,487 cards over 89 days, 500 on 11 December and up to 81 a day from 9 to 20 February; with v70 15 a day, the overdue cleared by 30 December and the wall by 10 March (`node tools/term_sim.mjs oldcap --deck <copy>`).
- **Tabs**: Today · Review · Drill · Catch-up · More on the phone; Catch-up names what lies before the term (`tmOlderName`) and holds none of the term's lessons.

**Tested:** `node tools/check.mjs` OK; the full harness against the golden recorded before v70 (18 steps identical, 772 differ, as intended: migration, navigation, version; nothing threw; page errors only in the two deliberate cut-in-half scenarios); new scenarios `one-record` (phone, tablet, upright), `older-books`, `first-run-book-3`, and the stale-rung step of `first-run-book-2`; `term-real` on a copy of his backup (untouched, 1,844 cards, today's set 38, older books 15); the checker: FAIL twice (the cap, the hint, stale rungs, the crash course as a write, Catch-up's heading; then Catch-up on a new learner's deck), PASS on the third.
**Not tested:** Safari and his real devices; his real deck in the app (only a copy, in the harness); the cap and the ladder over several real days; sync between devices with v70.

**Found by the checker's last pass, for a later release:** Catch-up's "N cards ready today" counts the term's own grammar cards (they share the older books' cap) while the heading names only the books before the term; reword or split it. Once, a reload showed "字卡 could not start. A file did not arrive (js/shell.js)" and did not happen again in 24 loads; the loading code is unchanged since v69 — worth knowing if it is ever seen on a device.
**Left as designed:** every non-★ word a new learner sorts in a term lesson is owed in the next day's set; grades made in v69 on the day of the update carry no `rd`, so the cap starts from 0 that day.

## The harness

The golden was recorded again from v70 (`node tools/snap.mjs record`); recordings from before cannot be compared with it.

## Next

1. **Prompt 04 (v71)**: TOCFL levels, the Core 1000 and categories. Ready outside the app: `tools/import_levels.py` (reads `~/.cache/zika-levels/`, report in [content.md](content.md) "Word levels"), `tools/content/categories.txt` and `tools/check_categories.py`.
2. Then 05, 06, 07, and 03 without its Book 3 Lessons 5–12 part: **volumes `MBLCECC009` and `MBLCECC010` are not downloaded** (only their cover images are on the Mac). He downloads them in the DangDai app; Lesson 5's first set opens on 26 December.
3. From him: how v69 and v70 feel; the final exam's date (Settings → Term schedule).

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
- **`tools/content/class/`** is untracked: material for Prompt 06; read it before anything of it is committed (it may hold classmates' names).
- **The Mac is short of memory.** One browser job at a time; a full harness check takes about eight minutes.
- Files outside the repository: `~/Desktop/zika-archive/`, `~/.cache/zika-voice/`, `~/.cache/zika-levels/` (the TBCL and 八千詞 downloads), recordings in `~/.cache/zika-snap/`.
