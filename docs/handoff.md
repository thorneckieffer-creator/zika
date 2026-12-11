# Handoff — 12 December 2026

Read [master-plan.md](master-plan.md) first, above all its "Change of direction"; this file says where the work stands. Replace it at the end of each session.

**The app is built for one learner, Thorne, for this term** (Book 3, 1 December 2026 to 26 February 2027). The open work is the term system and the prompts of 11 December in [prompts/](prompts/README.md), one release each, run in the order its README gives. Other users, the backend and the voice rebuild stay parked.

**What is live:** v69, the term system (pushed 10 December).

**Local and unpushed, waiting for his yes:** `8923f55` (notes: the prompts of 11 December), `27a75f5` (v70), `98a6ba7` (v71), `078fd22` (v72), `e3f5621` (v73) and the v74 commit below. Nothing is pushed until he says so.

## v74 (Prompt 08): his class words, parts of speech, links into Notion

What it does is in the feature map ("From class", "Part of speech", "Notion ↗", the My words bullets) and [content.md](content.md) "His class words", "Parts of speech" and "Links into Notion"; the reasons in [decisions.md](decisions.md), 12 December 2026.

- **From class** (`js/classwords.js`, `cw*`; `data/classwords.js`, 102 KB, loaded on demand): the 828 words of his class word files (B3 L1 304, L2 434, L3 90; 598 not in the course; 69 groups; 165 with one of her sentences), as a list in My words ("Open the list"), lesson by lesson, day by day, newest first. Learn puts a word into My words under the topic "From class" (`tclass`), with a fixed id `uc<lesson>-<hash of its characters>` (never a counter; the `u` keeps it in the writing ladder's "mine"); a tap on Learn has an Undo. A course word is never copied: it is marked "said in class" and stays the term's.
- **Class words a day** (Settings, default 5, `S.settings.classIntake`): the newest class day's words come first in the day's intake, before the Core 1000, each source with its own number (`lvIntake`, which replaces `lvCoreIntake`).
- **The first install** is the migration `_v74`: it sets `classIntake` to 5 if unset and writes nothing else. Nothing already in My words is touched; class marks are worked out from the characters, never stored.
- **Parts of speech**: every word's chip shows its label (the book's; `~` in the files marks Claude's, not yet checked by a person); Categories has a second row, "Part of speech", 20 labels, each with a card (what it is, an example, the rule, the trap), "Drill this kind" and "Which is right? · five", a five-item quiz that stores nothing.
- **Notion ↗**: Book 3 lesson headers, grammar points, the review card's grammar, "which pattern?" feedback, her sentences and the home lesson chip link into his Notion notes (`data/notionlinks.js`, 6.6 KB, from `tools/content/notion-links.txt`, written by his consulting session). 23 Book 3 grammar points linked; Lesson 4 has no page yet and falls back to the Book 3 index. Shown only where links are on.

**Tested:** `node tools/check.mjs` OK (new checks of `CLASSWORDS` ids and `NOTIONLINKS` addresses); the new harness scenario `class-words` (20 steps × phone, tablet, upright, nothing threw, no page errors); the full harness against the v73 golden (every state differs: the migration's setting; pages grew by the Part of speech row; no page errors but the two deliberate cut-in-half scenarios; listening identical; core-1000 identical but for chip counts, the new chip); on a copy of his deck (`term-real`): My words and every card unchanged, Today 29 before and after, the class list not loaded at start-up. The checker: FAIL on pass 1 (`sw.js` stale: the class files changed after the stamp); FAIL on pass 2 (Today's course chip pushed to the middle on the iPad by the new link; two Notion links on a Book 3 Grammar header; "Learn all" took the whole group while the search showed one; the N and Ph sheets scrolled sideways at 390; "learning" and "met" mixed; "In My words" twice in an entry; faint ▸). All fixed; a new harness step measures the sheets (0 px sideways at every size). PASS on pass 3.
**Smaller, left:** with a search typed in From class, the lessons are held open and a tap on a lesson row does nothing; in the part-of-speech sheets at 390 the meaning column shows 8–10 characters beside the label chip; the meter's legend says "seen in class", its count line "seen in class only"; when two lessons share the newest class day, the intake takes the earlier lesson's words first (the data's order). Letter-spaced capitals (design.md rule 4) are in 18 styles from before and two new ones: v75's design pass settles it.
**Not tested:** Safari and his devices, real touch; the Notion links open his pages (the addresses were checked for form only).
**For him:** `~/Desktop/zika-class-words-to-check.txt`: six lines whose "course lesson" disagrees with the course (影響, 麻煩, 習慣, 新生／舊生, 建議, 換; the app follows the course, the files are as written); seven lines left as `# ?` (科系, 不管, 除了…以外, 有位子可以旁聽嗎？, 那個小時不算, 語法練習, 貨物售出，概不退換); the labels not yet checked by a person (class words 599, Core 1000 gap words 488, 74 course words the book gives no label); four Notion headings that match no grammar point.

## The harness

Recorded again from v74 after its commit (`node tools/snap.mjs record`).

## Next

1. **Prompt 07 (v75)**: the design time-lapse and Brain.
2. Then 03 without its Book 3 Lessons 5–12 part: **volumes `MBLCECC009` and `MBLCECC010` are not downloaded**. He downloads them in the DangDai app; Lesson 5's first set opens on 26 December.
3. From him: how v69 to v74 feel; the final exam's date (Settings → Term schedule); the marked lists.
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
- **`tools/content/class/`** is written by his consulting session from his class notes; this one fills only the pinyin and, for the word files, the part of speech (an eighth field; `~` = Claude's). A new word file is installed with `python3 tools/check_classwords.py --write`; a new Notion page with `python3 tools/check_notion.py --write` after his session adds it to `tools/content/notion-links.txt`. Ids in that file are never invented or edited.
- **The Mac is short of memory.** One browser job at a time; a full harness check takes about eight minutes. A headless Chrome left over from a killed run holds memory until it is closed (`pkill -f zika-snap-`).
- Files outside the repository: `~/Desktop/zika-archive/`, `~/.cache/zika-voice/`, `~/.cache/zika-levels/` (the TBCL and 八千詞 downloads), recordings in `~/.cache/zika-snap/`.
