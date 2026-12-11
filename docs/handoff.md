# Handoff — 11 December 2026

Read [master-plan.md](master-plan.md) first, above all its "Change of direction"; this file says where the work stands. Replace it at the end of each session.

**The app is built for one learner, Thorne, for this term** (Book 3, 1 December 2026 to 26 February 2027). The open work is the term system and the prompts of 11 December in [prompts/](prompts/README.md), one release each, run in the order its README gives. Other users, the backend and the voice rebuild stay parked.

**What is live:** v69, the term system (pushed 10 December).

**Local and unpushed, waiting for his yes:** `8923f55` (notes: the prompts of 11 December), `27a75f5` (v70: every write counts once, the tabs around the term; checker PASS on the third pass) and the v71 commit below. Nothing is pushed until he says so.

## v71 (Prompt 04): word levels, the Core 1000, categories

What it does is in the feature map (Brain → TOCFL, Categories, My words → Core 1000, the chips) and [content.md](content.md) "Word levels and the Core 1000"; the reasons in [decisions.md](decisions.md), 11 December 2026.

- **Levels** (`data/levels.js`, from `tools/import_levels.py`): every course word's TBCL 2026 level (and 八千詞 band) as a chip on answer sides, Library rows, the dictionary and My words. Chips are blue, plum, gold or grey, never green. Each word counts once (`lvIdx().list`).
- **Brain → TOCFL**: the TOCFL dates (term schedule fields `tocfl`, `tocfl2`, `tocflReg`, `tocflReg2`, put in by the `_v71` migration), the Core 1000 meter (1,256 words), levels 1–5, Book 3 lessons by level, kinds of word. TOCFL rows join Today's "Coming up" from 30 days out.
- **The Core 1000**: TBCL levels 1–3. Its 488 words the course does not teach come into My words (topic "Core 1000") at `coreIntake` a day (5) once the day's set is done, with hand-written meanings (`tools/content/core-glosses.txt`); a reading card that day, a listening card from the next day, no write card, never in Today's numbers.
- **Categories** (`data/categories.js` from `tools/content/categories.txt`): Kinds of word chips in My words and the Library, a sheet per kind, Drill this category → the 聽寫 rehearsal. Golf is filled from a My words topic called Golf.
- **Settings**: Core 1000 words a day; TOCFL dates in the term schedule; an About card with the credits.

**Tested:** `node tools/check.mjs` OK (with new checks of both data files); the harness against the v70 golden (28 steps identical, 830 differ: version, chips, migration; nothing threw; page errors only in the two deliberate cut-in-half scenarios); new scenario `core-1000` at phone, tablet and upright; `term-real` on a copy of his backup (untouched; levels and Core meter read sensibly). The checker: FAIL on the first pass (wrong first-gloss meanings, green chips, words counted twice, 以後 twice in a category drill, Golf's text, the listening card answered from the reading card, ✍ on Core rows, letter-spaced capitals, the credit twice), PASS on the second.
**Not tested:** Safari and his devices; the next day's intake after a real finished set; the TOCFL "registration closes" and test-day lines on Today; the upgrade run of `tools/swtest.mjs --from`.
**Small things the checker found, for a later release:** a category of one word says "1 words"; the "met" tag on a category sheet picks up a general `.s1` tint and looks like highlighted text; a comment in `css/app.css` still names the old band colours; the My words study card's answer side has no level chip; at phone width the chip in the day's set answer wraps onto its own line; on the phone the More tab shows no My words count (older).

## The harness

The golden is recorded again from v71 after its commit (`node tools/snap.mjs record`); recordings from before cannot be compared with it.

## Next

1. **Prompt 05 (v72)**: the sentence lab and word pages. Its content is written and checked outside the app (`python3 tools/check_sentences.py`: 2,395 sentences, 236 word pages, 0 problems): `tools/content/sentences/` (Book 3 Lessons 1–4, the Core 1000, the other ways to say a sentence, the traps), `tools/content/wordpages/`, eleven new pairs in `tools/content/pairs.txt` (not yet installed with `--write`). The lists for a native speaker are on his Desktop: `zika-sentences-to-check.txt`, `zika-pairs-to-check.txt`.
2. Then 06, 07, and 03 without its Book 3 Lessons 5–12 part: **volumes `MBLCECC009` and `MBLCECC010` are not downloaded** (only their cover images are on the Mac). He downloads them in the DangDai app; Lesson 5's first set opens on 26 December.
3. From him: how v69 to v71 feel; the final exam's date (Settings → Term schedule); the marked sentence and pair lists.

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
