# Handoff — 12 December 2026

Read [master-plan.md](master-plan.md) first, above all its "Change of direction"; this file says where the work stands. Replace it at the end of each session.

**The app is built for one learner, Thorne, for this term** (Book 3, 1 December 2026 to 26 February 2027). The open work is the term system and the prompts of 11 December in [prompts/](prompts/README.md), one release each, run in the order its README gives. Other users, the backend and the voice rebuild stay parked.

**What is live:** v69, the term system (pushed 10 December).

**Local and unpushed, waiting for his yes:** `8923f55` (notes: the prompts of 11 December), `27a75f5` (v70), `98a6ba7` (v71), `078fd22` (v72), `e3f5621` (v73) `71e60c4` (v74, his class words, parts of speech, Notion links) and the v75 commit below. Nothing is pushed until he says so.

## v75 (Prompt 07): one look, the time-lapse, Brain

What it does is in [design.md](design.md) "One look (v75)", the feature map's Brain, Settings and Keyboard entries, and checklist items 35–36; the reasons in [decisions.md](decisions.md), 12 December 2026.

- **One look:** four type sizes (`--fs1`–`--fs4`), spacing in steps of 4px, one corner (`--r`, half for small marks), no letter-spaced capitals, applied to the whole stylesheet and every inline style by one script. Settings in five headed groups.
- **Brain** opens on three bars (Book 3, Core 1000, his TOCFL level); the **time-lapse** plays the deck from its first record to today on a grid, scrubs, names each 聽寫 and test as it passes, charts met / can read / can write (read and write recorded from 12 December, `S.hist.c`, the only new saved data) with "met, a month before", and saves the frame as a picture; the **mastered shelf** goes by lesson with the day a write last proved each word, or "claimed".
- **Sound families** on every answer side (the sound part and its siblings, met ones lit), as a sheet, with a "which reading?" drill.
- **Keys:** the key line shows until a key is used on the device; the sheet quizzes take 1–4 and Enter.
- **Speed, measured:** Today in ~50 ms on the Mac and ~125 ms with the phone's CPU slowed four times, from the service worker, on a copy of his deck (v74 the same). Not changed.
- **Not done** (decisions.md, roadmap.md "Left from prompt 07"): one reading view for Stories and Listening; one frame for every drill; lazy loading of the big data files; a daily spot-check of claimed ★ words (the shelf marks them instead).

**Pictures for him:** `~/Desktop/zika-v75-pictures/before` (v74) and `after` (v75): every tab at phone, iPad on its side and upright, by day and by night, on a copy of his deck (57 each).
**Tested:** `node tools/check.mjs` OK; the new harness scenario `one-look` (three sizes); the full harness against the v74 golden: every scenario's results identical, the only difference in the 1056 saved states is `S.hist.c`, no throws, page errors only in the two deliberate cut-in-half scenarios. The checker: FAIL on pass 1 (the family sheet showed no readings on the phone, the TOCFL list's phone rule hiding them; the grid not redrawn when the window turns; the choices jumping when an answer shows; read/write points possible before the first record after six months). All fixed, and a crash-course ★ counts as proven on the shelf. FAIL on pass 2 (the quiz sheets replayed their entry on every answer; three long reading lines still shifted the choices at 390; a key stopped by a drill's own handler never reached the key line; a plural). Fixed: the sheet quizzes turn over in place (`shCard`), the placeholder is the answer's own line, the key line listens on the window; a harness step answers all 229 family items at three sizes and measures no movement. PASS on pass 3.
**Smaller, left (from before v75, the checker's notes):** 們's gloss cut off in `data/components.js`; the Recognition drill's question character small (15px); the TOCFL list's "can write" tag picks up a teal fill; the Easy interval wraps on the phone; My words' empty screen has two filled buttons, and the Library a filled Triage on every lesson.
**Not tested:** Safari and his devices, real touch; "Save as picture" on iOS (the share sheet); the film over a long history (his deck holds 30 records since August).

**From v74, for him:** `~/Desktop/zika-class-words-to-check.txt` (six lines whose course lesson disagrees with the course, seven `# ?` lines, the labels Claude gave, four Notion headings matching no point). v74 itself is described in the feature map ("From class", "Part of speech", "Notion ↗") and decisions.md, 11–12 December.

## The harness

Recorded again from v75 after its commit (`node tools/snap.mjs record`).

## Next

1. Prompt 03 without its Book 3 Lessons 5–12 part: **volumes `MBLCECC009` and `MBLCECC010` are not downloaded**. He downloads them in the DangDai app; Lesson 5's first set opens on 26 December.
2. From him: how v69 to v75 feel, and the v75 pictures; the final exam's date (Settings → Term schedule); the marked lists.
3. A private preview page of v72 + v73 on a made-up demo deck was published for him on claude.ai (no voice pack, dictionary list or stroke data in it; it cannot sync).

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
- **`tools/content/class/`** is written by his consulting session from his class notes; this one fills only the pinyin and, for the word files, the part of speech (an eighth field; `~` = Claude's). A new word file is installed with `python3 tools/check_classwords.py --write`; a new Notion page with `python3 tools/check_notion.py --write` after his session adds it to `tools/content/notion-links.txt`. Ids in that file are never invented or edited.
- **The Mac is short of memory.** One browser job at a time; a full harness check takes about eight minutes. A headless Chrome left over from a killed run holds memory until it is closed (`pkill -f zika-snap-`).
- Files outside the repository: `~/Desktop/zika-archive/`, `~/.cache/zika-voice/`, `~/.cache/zika-levels/` (the TBCL and 八千詞 downloads), recordings in `~/.cache/zika-snap/`.
