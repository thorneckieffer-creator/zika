# Handoff — 12 December 2026

Read [master-plan.md](master-plan.md) first, above all its "Change of direction"; this file says where the work stands. Replace it at the end of each session.

**The app is built for one learner, Thorne, for this term** (Book 3, 1 December 2026 to 26 February 2027). The open work is the term system and his prompts in [prompts/](prompts/README.md), one release each. Other users, the backend and the voice rebuild are parked where they stand.

**What is live:** v76. All eight commits, v69 to v76, were pushed together on 12 December at about 10:00 Taipei on his word (`origin/main` = `09d9a01`). His three devices went from v69 straight to v76.

**What no one has tested on a real device:** every release from v69 to v77 was tested in desktop Chrome and in headless Chrome at phone and tablet sizes, with synthetic touch, and nowhere else. Not tested:
- Safari on the Mac;
- his iPhone or his iPad;
- real fingers;
- VoiceOver;
- the v76 sync merge against the real room (only a stand-in for it);
- the v69 term migration on a deck other than a copy of his backup.

**Local and unpushed, waiting for his yes:** v77, one commit on `main` (`v77 — less on every page, and more of it answers a tap`), passed by the checker on its fourth pass. The work commits are kept on the branches `prompt-10-wip` and `v77`.

**Also local, after it, and NOT checked:** v78, from prompt 09 part 1 (`ade2c1a`, "unchecked" in its message). Push v77 alone (`git push origin 5d49153:main`) unless v78 has had its PASS by then.

## Prompt 09 (harden what is live), where it stopped on 12 December

It was time-boxed. Parts 2–4 were built at the same time by three agents, each in its own worktree branched from v77. None of the three is merged.

| Part | Where it is | State |
|---|---|---|
| 0 · the notes tell the truth | `main`, `25fde3b` | done |
| 1 · parts of speech in plain English, and the guide | `main`, `ade2c1a` (v78) | **unchecked.** The checker failed it three times. Every point it raised is fixed and has a harness step; the last one (with the guide in front of a dictionary entry, Escape closed the entry hidden behind it, and keys went to the entry) is fixed in `js/boot.js` and held by `taps-pos` `escape-closes-the-front`, which fails without the fix. Per [releasing.md](releasing.md#the-checker) the checker was not run a fourth time without his word. Next: his word, then one checker pass on `ade2c1a`. What it is: [feature-map.md](feature-map.md) "Parts of speech", [decisions.md](decisions.md) 2026-12-12. |
| 2 · spread the older books' wall | branch `worktree-agent-a128915bd07d71e21`, `4a7b208` | built and harness-checked by its agent; no checker pass. On a copy of his deck: 255 overdue, 501 cards moved, Book 3 untouched, today's set identical. **Before it ships:** `TM_WALL_FROM` in `js/term.js` is `'2026-12-13'` and must be the first day it is live; then run `node tools/term_sim.mjs spread --deck <copy> --md 1` again and replace its table in [term-system.md](term-system.md). It is still numbered v77, so it needs rebasing onto v78 (or v77) and its own number. |
| 3 · the devices block and the one-tap report | branch `worktree-agent-aec3d5431795fdcde`, head `1de7590` | built and harness-checked by its agent; no checker pass. Settings → Backup and sync opens with a Devices card (a row per device from `S.devs`, each device writing only its own; merged as a union, later row wins; carried by adopt, merge, revert, Import, restore, Erase; no flag needed, the field is additive), the last five sync events in words (Undo only where `fbRevert` already could), "Copy a report" (plain text, never the room code or a card's word), and a Today line after a caught save, sync or migration error. Events and errors are device-local in localStorage (`zika_sync_events`, `zika_errors`). **At the merge:** its notes say "v78" where its real number goes; `CLAUDE.md` conflicts with part 1's (keep both); re-stamp and re-record the golden (`S.devs` changes every saved state). The clipboard fallback sheet was not exercised. |
| 4 · his real pace | branch `worktree-agent-a536c306c19625f91`, `7631299` + `23bc7ee` | built and harness-checked by its agent; no checker pass. Each sitting of the day's set is timed into `S.term.days[day].sit` (no timer: a pause is measured at the next touch); Today's time reads "(an estimate)" until five sittings, then "at your pace" (medians of his last 20); a line past 60 minutes names what could wait; Brain's pace line; sync merge keeps both devices' sittings. On a copy of his deck today's set is unchanged. **At the merge:** replace "v7x" in five places (`js/sitting.js`, `js/term.js`, `js/merge.js`, `tools/merge_deck.mjs`, the CSS anchor) with its version, re-stamp, re-record the golden (every Today screen gains "(an estimate)"). It touches `go()` and the merge's term-days loop, as part 3 may. |
| 5 · what the checkers left open | — | not reached |
| 6 · clean-up | — | not reached |

The worktrees are under `.claude/worktrees/`. Leave them there until their branches are merged or dropped.

## v77 (Prompt 10): less on every page, and more of it answers a tap

The five rules are in [design.md](design.md#the-five-rules-v77-thorne-12-december-2026) and are lines 39–44 of the checklist the checker tests every release against. The parts every page is built from are in [architecture.md](architecture.md#app-shell); what each page now looks like is in the feature map; the reasons are in [decisions.md](decisions.md). **Nothing in the deck changed:** no field, no migration, no new setting. What a page remembers (the last Brain view, which explanations have been read) is in `zika_ui` on the device, outside the deck.

**Pictures for him:** `~/Desktop/zika-v77-pictures/before` (v76) and `after` (v77). Every tab at phone, iPad on its side and iPad upright, day and night, on a copy of his deck at 19:00 on 12 December.

### Page height on the phone, his deck (390 × 844)

The first view of each tab, settled, in pixels. Two screens is 1688.

| Tab | v76 | v77 |
|---|---|---|
| Today | 1136 | 1136 |
| Review | 844 | 844 |
| Drill | 844 | 844 |
| Catch-up | 3304 | 1571 |
| Grammar | 4216 | 1015 |
| Brain (Progress) | 4518 | 879 |
| Library (Lessons) | 3475 | 1266 |
| My words | 1250 | 844 |
| Settings | 10724 | 844 |

The other Brain views on his deck: Time-lapse 844, TOCFL 1239, Families 1364. Library → Words 1524. On the iPad on its side every tab is at most 1617, and upright at most 1625.

### Every control that moved (nothing was dropped)

**Everywhere**

| What | Was | Is now |
|---|---|---|
| A sheet | three kinds of box | one: up from the bottom on the phone and the upright iPad, a panel on the right from 1000 px wide; Escape, a tap outside or a pull down closes it, and the page behind never moves |
| A paragraph of explanation | on the page | behind a "?" beside its heading; on a device with a deck it never shows unasked |
| A word's details | spread over its row | a row is the word, its pinyin, its meaning and the speaker; a tap opens its sheet |
| A Chinese word | tap for the dictionary | still a tap; press and hold for the quick entry (pinyin, meaning, level, part of speech, speaker, Open); on the Mac, Option with the pointer |
| Grading in a sitting or a drill | buttons and keys | still the buttons and keys, and a swipe: right ✓, left ✗, up ~ |
| The page foot | "FSRS-5 · v75" | "字卡 · v77" |

**Today**

| What | Was | Is now |
|---|---|---|
| The ring | a picture | opens today's record |
| A day of the 14-day strip | a picture with a hover title | opens that day's record and the words last written that day |
| A lesson's bar | went to the Library | opens that lesson's sheet over Today |
| A figure of Progress, a bar of the week ahead, a day of the heatmap | pictures | each opens what it counts |
| How this app works | a fold-out of seven paragraphs | a link that opens them in a sheet |
| The paper list's explanation | a paragraph | behind "?" |

**Settings**

| What | Was | Is now |
|---|---|---|
| Every card | one page of 10,724 px | a list of the five groups, each a page of its own |
| Finding a setting | scrolling | "Find a setting", by any word of its name |
| A lesson's four dates and its split | a row of fields per lesson | one line per lesson ("B3 L3 · 聽寫 15–16 Dec · test 18 Dec"), its dates in its sheet |
| The explanations of Card strategy, Term schedule, Audio & strokes | paragraphs | behind "?" |
| Leeches, Bundled voice, Sounds wrong | separate blocks | rows of their cards |

**Brain**

| What | Was | Is now |
|---|---|---|
| Characters · Words · TOCFL | one page | four views: Progress, Time-lapse, TOCFL, Families; the last one is remembered |
| The three bars | a tap went to the Library, My words or TOCFL | each part opens its words; the old places are buttons in that sheet |
| Characters-you-know rings | Library | Progress; a ring opens that lesson's characters |
| Scope (Book 1/2/3/Everything), group, the wall, the stage bar, word types | the page | Progress → The wall, Progress → By word type, the "Book 3 ›" button |
| Time-lapse: play, scrubber, Save as picture | the page | the Time-lapse view; the date, the grid and the chart open the day |
| The mastered shelf, sound families | the page | Families: the two newest lessons and "The whole shelf"; 24 families and "All N families" |
| TOCFL levels, lessons by level, kinds of word, Core 1000 | inline lists and bars | rows and bars that open sheets; a gear to Settings for the dates and the daily number |

**Grammar and Drill**

| What | Was | Is now |
|---|---|---|
| Book and lesson buttons | two rows | the lesson line → "Choose a lesson" |
| A pattern | a tall card | a row (Chinese, a few words of English, its grasp dot) that opens in place, one at a time |
| Notion ↗, cloze cards (Add / Remove), which-pattern pairs | the heading card and a card under the points | the lesson's "…" sheet |
| Grasp by family | a card at the bottom | the Families view |
| The Drill scope bar (A lesson, Hard list, Due now, Whole deck, book and lesson menus) | a bar | one line, "Scope: Book 3 · Lesson 2 ›", and its sheet |
| New grammar cards per day | in Grammar's settings card too | in Card strategy only (it was there twice) |

**Library and Catch-up**

| What | Was | Is now |
|---|---|---|
| The book row, the state filter, kinds and parts of speech | three rows of chips | Lessons: a row of the books; Words: one Filter sheet with four groups, the chosen ones as chips a tap takes away |
| A lesson | an accordion of rows with buttons | a row (ring, title, counts) that opens the lesson's sheet: dates, words by rung, 聽寫 rehearsal, Try it first, Triage, Study, Know it all, Remove, Notion |
| A word's » ! ★ ✓ + − buttons, chips, its due line | on the row | its sheet |
| Characters-you-know rings | Library | Brain → Progress |
| Catch-up's three explaining cards | cards with paragraphs | three rows, each opening its sheet |
| A crash-course lesson's Test, 聽寫, Notion | buttons on its row | its sheet |
| Mark all mastered | a browser confirm | asks in its sheet |

**My words**

| What | Was | Is now |
|---|---|---|
| New cards a day, Both directions | on the page | Settings → Study → My words; a gear on Ready now goes there |
| From class, Core 1000 | a card and a topic chip | two rows with thin bars, each opening its list |
| Topics, kinds of word, parts of speech | three rows of chips | one Filter sheet |
| A word's state, chips, ✍, ✎, Learn, Write it too, sentences, Notion | on the row | its sheet |
| A class lesson's groups | headers with every word under them | rows that open the group's sheet ("Learn all · N" in it) |

### The harness

- **Before:** the golden recording of v76, made right after its commit.
- **After, every scenario:** 4587 steps in 160 runs. Nothing threw. The only page errors are the two scenarios that cut a file in half on purpose.
- **Saved state:** identical to v76 in 1129 of the 1130 scripted steps both runs have; the remaining one shows no difference either. The random walks cannot be compared across a redesign; none of them threw.
- **Return values that changed are presentation only:** the term schedule's rows, the shorter sweep line, the "?" on the paper list, the From class row, and the first character of a lesson in its sheet rather than its accordion.
- **New scenarios, `taps-*`, six of them** (Today, Settings, Brain, Library and Catch-up, Grammar and Drill, My words): 522 steps at the three sizes. They open every sheet, every Brain view, the filter sheets, the press-and-hold entry and Option-hover, and swipe right, left, up and short in a sitting. They work by keyboard (Enter and space on rows, Escape) and by touch (swipes, holds, pull-down). Each step throws if its rule fails: two screens, one filled button, one control a row, no setting on a page, no paragraph unasked, the sheet where a sheet goes, the page behind not moved.
- **`term-real` on a copy of his backup file:** 42 steps, clean. His file and the room were never touched.

**Not tested:**
- Real Safari, his iPhone and iPad, real fingers (touch was synthetic), VoiceOver.
- The other `confirm` boxes in Settings' backup and sync and at the end of the crash course; v77 did not touch them, and prompt 09 is the place for them.

### The checker

- **First pass: FAIL.** Its findings, all fixed:
  - On the phone a gear opened Settings with the card's heading under the top bar. It now lands clear of the bar, and of the tab row on a tablet.
  - Brain's bars said "3 write · 3 read" with the written words counted in "read", while their sheets split them. Every count line now reads "can write · can read · met", each part counted once, the same in Brain, My words and TOCFL.
  - The welcome sheet closed on a tap outside; a question sheet now closes only by its own buttons.
  - Notes corrected.
  - Each fix has its harness step.
- **Second pass: FAIL.** The first pass's three are confirmed fixed. What it found, all fixed:
  - Brain's TOCFL bar counted its "not yet" as never met and ahead together, but its sheet opened on "never met" alone, under another name ("TBCL level N"). The sheet a bar opens now has the bar's name and its four parts, with the same counts. Brain → TOCFL keeps the five parts of a level's row. `bar-counts-are-its-parts` now taps every part of every bar and checks its count.
  - Under My words' From class and Core 1000 bars, the count line still began with "met". It now reads "can write · can read · met" like the rest.
  - Escape still closed the welcome. A question sheet now ignores Escape too, with a harness step.
  - Date fields on the page (Term schedule) now take the night look. This was already so in v76.
- **Third pass (fingerprint 27d8d49ea7a9): FAIL.** The four fixes above are confirmed. One new problem remains, and it is not fixed:
  - **A tab's shortcut key closes the welcome unanswered.** On a fresh deck, with the welcome up, pressing `r` (or t d c g b l s m) closes it and shows Review. The welcome comes back on the next open.
    - The cause is v77's `if(from!==v)shClose();` in `go()` (`js/shell.js`), which closes whatever `#shSheet` holds, a question sheet too. v76 kept the welcome up.
    - The fix to make next: in `go()`, close the sheet on a tab change only when it is not a question (`!document.querySelector('#shSheet .modal-card.mid')`). Better still, while a question is up, the tab keys in `js/boot.js` should do nothing, as the tab bar cannot be reached. Then add a harness step to `taps-settings` › `a-question-stays`: press `r` and check the welcome is still up.
  - It also asked whether rule 1's two screens count the once-only explanation shown on a new device. On a fresh deck, Brain is 1727 px and Library 1731 px, against 1688. Decided: no. The measure is with the explanations read (checklist line 39 now says so); read, they are 1077 and 1323.
  - **Fixed after the third pass, on his word to finish it:** while the welcome is up, the tab keys do nothing, and `go()` leaves it open (`shAsking()` in `js/shell.js`). `taps-settings` › `a-question-stays` presses every tab key and changes the tab under it. Run on the code without the fix, the step fails.
- **Fourth pass (fingerprint f2d7d5253b39): PASS.** It found no problems. It pressed the nine tab keys and Escape for real with the welcome up, at 390, 820 and 1180, in light and night. The keys work again once the welcome is answered, and ordinary sheets still close on a change of tab. A deck made in v76 opens in v77 unchanged.
  - Not seen: the sync choice sheet (it needs a room). It is in `#syncModal`, which `shAsking()` does not cover, so a tab key still works under it, as in v76. design.md says so.
- **From v76, noted, not changed:** the Drill scope's "My hard list" says "199 grammar points", every point whatever the scope.

### How it was built

The kit, Settings and Today were built in this checkout. Brain, Library and Catch-up, Grammar and Drill, and My words were each built by an agent in its own worktree against one brief, then merged and walked here. Their cross-file requests were done at the merge:
- `shOpenLesson` opens the lesson's sheet.
- A gear inside a sheet closes it.
- A tap on the open tab goes to its first view.
- Class words show in the quick entry.
- The page behind follows an addition made in the dictionary.
- A sheet closes when the tab changes.

## v76 and before

v76 (lesson mock tests, the review sweep, sync that merges) is live; its notes are in term-system.md, architecture.md#sync, the feature map, and checklist items 37–38. v75's pictures are in `~/Desktop/zika-v75-pictures`.

**From v74, for him:** `~/Desktop/zika-class-words-to-check.txt` (six lines whose course lesson disagrees with the course, seven `# ?` lines, the labels Claude gave, four Notion headings matching no point).

## Next

1. **Prompt 09** (`prompts/09-harden-what-is-live.md`), not run yet. It starts from v77; its part 1 touches the same pages.
2. **Book 3 Lessons 5–12** (prompt 03's item 3), as a content-only release, the moment he has downloaded volumes `MBLCECC009` and `MBLCECC010` in the DangDai app. Lesson 5's first set opens on 26 December.
3. **From him:**
   - how v77 feels on the phone and the iPad, and the pictures;
   - the final exam's date (Settings → You and the term → Term schedule);
   - the marked lists.

## Where the parked work stands

Unchanged since 25 November; the detail is in [roadmap.md](roadmap.md) under App and Voice.

- `engine` (worktree `.claude/worktrees/engine`, `b61bf46`): the sync engine and the adapter. 128 of 129 tests pass, the simulation (300 seeds) fails. First thing there, when it comes back: `node --test tools/test/*.test.js`.
- `backend` is contained in `engine`. `next` equals an old `main`. `origin/users-sync`, `origin/users-accounts` and their review branches are as reviewed on 15 November.
- `zika-dev` (Supabase) has paused; nothing needs it.
- Voice: V0 and V1 as far as tools go, no V1 winner.

## What to know

- **Book 3 Lessons 5 to 12 are not in the app.** Their rows in the Library and on Today open a sheet with their dates that says so.
- **The room-code sync still sends whole decks, and since v76 merges them card by card when both hold work.** If a deck is ever imported:
  1. Sync and close the iPad and iPhone first.
  2. Import on the Mac.
  3. Open the other devices one at a time.
- **His backup file** is `My Drive/字卡 zika sync/zika-progress.json`. To look at a real deck without touching anything, copy it to a scratch folder and run `ZIKA_DECK=<copy> node tools/snap.mjs run --only term-real --out <folder>`. The tab pictures are the same with `--only tabs-real` and `ZIKA_AT=<a time>`.
- **`tools/content/class/`** is written by his consulting session from his class notes; this one fills only the pinyin and, for the word files, the part of speech.
- **The Mac has 64 GB.** Up to six harness jobs at once are fine; a full run takes about ten minutes. A headless Chrome left over from a killed run holds memory until it is closed (`pkill -f zika-snap-`).
- **Files outside the repository:**
  - `~/Desktop/zika-archive/`
  - `~/Desktop/zika-v77-pictures/`
  - `~/.cache/zika-voice/`
  - `~/.cache/zika-levels/` (the TBCL and 八千詞 downloads)
  - `~/.cache/zika-snap/` (recordings)
