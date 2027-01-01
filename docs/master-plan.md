# 字卡 master plan — read this first

Written 21 November 2026 for Thorne, as the brief every session reads before working. It merges two plans:

- the developer's plan of 21 November, as committed on `backend` at `33ea621` (`docs/roadmap.md`, `docs/decisions.md`, `docs/backend.md`) and in `~/.claude/plans/based-off-of-what-tingly-lollipop-…md`;
- Thorne's changes from the same evening, which that plan does not yet carry: the archive of the single-user version, the corrected "which pattern?" drill, the backup file's name, a check before the 7 November merge, and the Voice section.

**Changed on 10 December 2026, on Thorne's word: the plan is now one learner and one term.** The section below, "Change of direction", and the two sections it rewrote, "Dates" and "Order of work", are the plan; the rest of this file is kept as the record of 21 November and waits with the work it describes.

**Where this file and the roadmap disagree, this file wins.** The first commit brings `docs/roadmap.md`, `docs/decisions.md`, `docs/voice.md` and `CLAUDE.md` into line with it. The roadmap stays the detailed build order for the backend; this file does not repeat what the roadmap already says correctly.

## Change of direction (Thorne, 10 December 2026)

From today 字卡 is built for one learner, Thorne, for this term. Nothing else is worked on until he says so.

- **The term.** Book 3, twelve lessons in thirteen weeks, 1 December 2026 to 26 February 2027. Every lesson runs the same four class days in a row: 聽寫 1, 聽寫 2 the next day, the workbook handed in, then the lesson test; often the next lesson's 聽寫 1 is the class day after the last lesson's test. Quizzes and dictations are 50% of his grade and homework 15%.
- **The one problem the app works on:** he is not keeping up. Since term started the study log shows about twenty graded cards, while he sorted about nine hundred words with the triage and crash-course keys. He uses the sorting and does not use the queue.
- **What is built instead** is the term system ([term-system.md](term-system.md)): a term schedule with his teacher's real dates, one job per Book 3 word ("write it from the pinyin and the English") on a fixed ladder of days, one set of work a day behind one button, and a Today that shows what he owes. It is release **v69**.
- **Parked, with nothing deleted:** the accounts release, the removal of the room code, backend steps 7 to 11, Voice V2 to V4 (but for Kate's voice, [prompt 12](archive/prompts/12-kate-voice.md)). The branches `engine`, `backend` and `accounts` and their worktrees stay exactly as they are; the Supabase project `zika-dev` is left alone. The accounts release takes whatever number is free when it comes back.
- **How to work is unchanged:** decide and act, write decisions down, commit locally, no push without his yes.

## How to work

- **Proceed without asking.** Edits, new files, local commits, branches, worktrees, tests, local servers, browser checks, the Supabase test project `zika-dev`, the ElevenLabs connector for the Voice V1 test, reading Drive: all of it, without check-ins. Make the call, write it in `docs/decisions.md`, and keep going.
- **Do not push to GitHub without asking.** No `git push` of any branch or tag, to any remote, until Thorne says yes in chat. When something is ready, stop and say: what it is, the version number, what was tested, and "ready to push". Commit locally in the meantime and carry on with the next item. This replaces the line in `CLAUDE.md` that says to push once work reaches a good point; change that line in the first commit.
- **Still stop and ask for these two**, because they cannot be undone or they cost money: (1) deleting data that cannot be got back — the Firebase room, a Supabase project, any row of Thorne's real deck, anything on his devices; applying the merged deck or moving his deck; (2) spending money — a paid plan, ElevenLabs credits beyond the V1 test, an Azure resource.
- **Report briefly.** When a step finishes, a few lines: what changed, what was tested, what is next. No questions unless one of the stops above applies.

## Two lines of code, and an archive of what works today

Thorne's study app stays on `main`. The multi-user work already lives apart from it: `backend`, the `engine` and `accounts` worktrees, and `users-sync` / `users-accounts` with their review branches. Nothing of it reaches `main` before v70. So the "new line of code for the multi-user base" exists already; the job is to keep it that way and to archive today's working version before anything changes.

1. **Tag today's live app**: an annotated tag `single-user-v65` on the commit that is live now (`7d26dc5`, v65), and a branch `archive/single-user` at the same commit. Never move or delete either. Pushed with the next push Thorne approves.
2. **A zip of the site as it is served** (every file Pages serves at v65) in `~/Desktop/zika-archive/zika-v65-single-user.zip`, outside the repository, with a short `README.txt` beside it saying what it is and the commit it came from.
3. **Never serve an archived copy from the live address.** A copy under `thorneckieffer-creator.github.io` shares the browser storage key `shida_b1_fsrs_v2` and the room sync with the real app, and could overwrite the deck. To look at the old version, open the zip on this Mac on a local port.
4. **Tag again before each release that changes how the deck is stored or synced**: `single-user-final` on the last commit before v70 (accounts), and one before v71 (the room code removed).
5. **One codebase, not two apps.** A separate product (another name, no publisher wording) is a decision for step 12 of the backend, not now.

## Where things stand (21 November)

*Moved to [archive/master-plan.md](archive/master-plan.md) on 1 January 2027. Where things stand now is in [handoff.md](handoff.md).*

## Dates

Rewritten on 10 December 2026. The class dates are his teacher's 進度表 and live in the app (Settings → Term schedule), where each can be changed; the copy here is the one the app was seeded with.

| Date | What |
|---|---|
| 1 December 2026 | Term starts |
| 10 December | The change of direction; the term system is built (v69) |
| 14 December | Lesson 2 test; Lesson 3's 聽寫 are 15 and 16 December |
| before 26 December | **Book 3 Lessons 5 to 8 are in the app** (v79, built 25 December from the printed book's word lists and his photos of it: [prompts/11-book3-lessons-5-8.md](archive/prompts/11-book3-lessons-5-8.md)). Lesson 5's first set opens on 26 December |
| before 19 January | **Book 3 Lessons 9 to 12 must be in the app**: Lesson 9's first set opens on 19 January. The same way, from the book, or from volume 010 if he downloads it in the DangDai app ([content.md](content.md)) |
| 25 December, 1 January, 4 to 10 February | No class (春假 is 4 to 10 February). The ladder runs through them |
| 9 to 20 February | About 670 old-book cards he parked as mastered in mid-November come due (the audit in [term-system.md](term-system.md)). They are never in the day's set |
| 26 February 2027 | Term ends. No final exam is on the 進度表; the date stays empty until he has asked his teacher |

| Lesson | 聽寫 1 | 聽寫 2 | Workbook due | Lesson test |
|---|---|---|---|---|
| 1 | Thu 3 Dec | Fri 4 Dec | Mon 7 Dec | Tue 8 Dec |
| 2 | Wed 9 Dec | Thu 10 Dec | Fri 11 Dec | Mon 14 Dec |
| 3 | Tue 15 Dec | Wed 16 Dec | Thu 17 Dec | Fri 18 Dec |
| 4 | Mon 21 Dec | Tue 22 Dec | Wed 23 Dec | Thu 24 Dec |
| 5 | Tue 29 Dec | Wed 30 Dec | Thu 31 Dec | Mon 4 Jan |
| 6 | Tue 5 Jan | Wed 6 Jan | Thu 7 Jan | Fri 8 Jan |
| 7 | Tue 12 Jan | Wed 13 Jan | Thu 14 Jan | Fri 15 Jan |
| 8 | Mon 18 Jan | Tue 19 Jan | Wed 20 Jan | Thu 21 Jan |
| 9 | Fri 22 Jan | Mon 25 Jan | Tue 26 Jan | Wed 27 Jan |
| 10 | Thu 28 Jan | Fri 29 Jan | Mon 1 Feb | Tue 2 Feb |
| 11 | Mon 15 Feb | Tue 16 Feb | Wed 17 Feb | Thu 18 Feb |
| 12 | Mon 22 Feb | Tue 23 Feb | Wed 24 Feb | Thu 25 Feb |

## Order of work

Rewritten on 10 December 2026. Top to bottom; nothing below the line is touched until Thorne says so.

1. **Notes** (one local commit, no release): this change of direction in this file, `docs/roadmap.md`, `docs/decisions.md`, `docs/handoff.md` and `CLAUDE.md`.
2. **The audit of his real deck**, read-only, written into [term-system.md](term-system.md): Book 3 word by word, his settings, the study log, what comes due each day for a hundred days, the hard list and the crash-course piles.
3. **v69, the term system**: the term schedule in the deck, the writing ladder in place of FSRS for term words, dates that pull words forward, a daily ceiling, one sitting in a fixed order, and a new Today built directly, with what it replaces deleted (the three lanes, the weekday plan, the Up-next editor, the live window, `capEarly`). His progress is carried across by a migration with a before-and-after table he reads before any push. Done when the list in [term-system.md](term-system.md#done-when) holds and the checker has passed it.
4. **Book 3 Lessons 5 to 12**: the importer, the usage phrases, the stroke data. Lessons 5 to 8 were done on 25 December from the printed book (v79); 9 to 12 before 19 January.
5. **What he reports from using it.** The term system is new and he is the only judge of it; what he says in the first week comes before anything else.
6. **A review sweep over the whole term**, in a later release, for the weeks before the last tests.

*Parked, in the order they would come back:* the accounts module and its release, the real-iPhone test, the move of his deck, the removal of the room code (backend steps 7 to 11, [roadmap.md](roadmap.md)); Voice V2 to V4 ([voice.md](voice.md)); the 7 November merge (the file was never found). The engine's first real run is still stopped part-way on its branch, one test failing ([handoff.md](handoff.md)).

## v66 — the "which pattern?" drill (corrected)

*Built as v66 on 21 November 2026. The section is in [archive/master-plan.md](archive/master-plan.md), the rules for its pairs in [content.md](content.md#which-pattern-句型-v66).*

## The backup file keeps its name

The automatic backup file is always `zika-progress.json`. Thorne's nightly Notion job finds it in Drive by that exact name. Only manual exports get device-and-date names (`zika-progress-2026-12-14-iPhone.json`), as step 6 (v67) plans. Add this to step 6 in the roadmap and to `docs/decisions.md`.

## The 7 November merge — one check first

*The file was never found. The section is in [archive/master-plan.md](archive/master-plan.md), what to do if it turns up in [roadmap.md](roadmap.md#app).*

## Voice — one answer key for the clips and the tone coach

**Why these go together.** The tone coach grades Thorne by comparing his pitch with the native clip. A clip with the wrong tone teaches the wrong sound and marks his correct tone as wrong. The goal is one verified native recording for every word, character and phrase, used for listening and as the coach's reference.

**How it fits the rest.** Voice packs are static files, not database records: none of this touches the engine, the adapter or accounts, so it runs beside the backend. Where it meets the plan: the "sounds wrong" log is kept on the device, outside the deck (no synced field); v66's answer side plays phrase clips once V2 ships; a licensed rebuild and a speaker's written agreement close step 12's voice-rights item; the personal cloned voice stays on the device only. API keys (Azure, ElevenLabs) live in `~/.config/zika/`, never in the repository.

| # | Step | Done when |
|---|---|---|
| V0 | **Find out what is wrong, before changing anything** (tools only). Run the app's own tone analysis over every clip in both packs (曉臻, 雲哲) against the expected tones (`readings.json`'s 注音 plus sandhi); list every clip whose measured tones disagree. Pick 40 flagged and 20 unflagged clips for Thorne and a native speaker to mark right or wrong by ear. Add a **"sounds wrong"** action on the speaker button that logs the word and the voice, kept on the device, with a "copy list" button. | a table: the clips' real error rate, and how often the analysis agrees with a native ear. By 30 Nov |
| V1 | **Side-by-side test on about 60 hard words**: Taiwan readings (星期 xīngqí, 垃圾 lèsè, 和 hàn, 企業 qìyè), the heteronyms (得, 了, 當, 行), third-tone sandhi, the tone pairs Thorne misses most. Four sources: (a) the current packs; (b) **Azure Speech, licensed**, the same zh-TW voices, each syllable pinned with SSML `<phoneme alphabet="sapi" ph="…">` from `readings.json`'s 注音; (c) **ElevenLabs'** best Mandarin voice, through the connector; (d) BreezyVoice. Scored by `tone_lab` and by a native speaker listening blind. Report each source's cost for the full set (words, characters, all usage phrases). | a winner by both scores, with its cost. By 30 Nov |
| V2 | *(Un-parked for Kate alone by prompt 12, 26 December 2026: every word and character is built as v84; the phrases are next.)* **Rebuild from the winner**: every word, every character, a per-reading clip for each heteronym (`字@pinyin`), and **a new pack for the usage phrases** (system voice today). Covers the 338 words 曉臻 lacks. `ASSETS` bumped; old packs kept until the new one is checked on all three devices. **Before the phrases are recorded**, run a Taiwan-wording scan over the usage phrases, stories and grammar examples (`tools/check_register.py`: 視頻, 信息, 軟件, 出租車, 自行車, 地鐵, 摩托車, 網絡, erhua 兒 …), flagged for review, never replaced automatically, so no mainland wording gets a native recording. | V0's check on the new pack, and a native ear on a fresh sample of 60, find no wrong clip. Week of 8 Dec |
| V3 | **Human recordings as the answer key.** A Taiwanese speaker (with a written agreement; paid if need be) records every word on a recorder page like `voice.html`, in short sessions. Three uses: a "native recording" choice when listening; the tone coach's reference; human voices for `tone_lab`. A male speaker later. Estimate the session time first. | every course word recorded and checked, in a pack with the same layout |
| V4 | **The tone coach, measured on a learner.** Re-measure on the human set. Then Thorne records about 100 words, a native speaker labels the tones he said, and the coach's grades are compared with those. Add a **"not sure"** verdict and grade only when confident; the pitch curve shows either way. Nothing larger on the coach before this. | agreement with a native ear on Thorne's own voice, as a number |

## Waiting on Thorne

*1 January 2027: what he is asked to do now is in [handoff.md](handoff.md#what-is-still-his-to-do). The word lists of Lessons 9 to 12 are in and v69 is pushed; item 1 below is past its date.*

*Since 10 December 2026, first:* **the word lists of Book 3 Lessons 9 to 12** (photos of the book, as for 5 to 8, or volume 010 downloaded in the DangDai app; before 19 January); **the final exam's date**, once his teacher has said; **a yes to push v69** after reading the before-and-after table in [term-system.md](term-system.md). The list below is from 21 November and waits with the parked work.

1. **Restore the 7 November `zika-progress.json`** (244,791 bytes) from Drive's trash before about 7 December.
2. **Say yes to each push** when one is ready.
3. **When a tone sounds wrong**, note the word and whether it was the speaker or the coach's grade.
4. **Find a Taiwanese speaker** who will record (V3) and agrees in writing to the voice being used in the app, including for other learners later.
5. **One listening session (about 30 minutes)** with her for V0 and V1.
6. **An Azure account with a Speech resource**, if V1 picks Azure.
7. Later: a dated backup from each device, the three-device check after the move, the tone coach verdict (now V4), Book 3 volumes 009 and 010 in the DangDai app, how v63–v65 behave on the real iPhone and iPad, and before anyone outside: the paid Supabase project, a mail service, the rights questions.

## Decisions to add to `docs/decisions.md` (21 November)

*Added to [decisions.md](decisions.md) on 21 November 2026. The list is in [archive/master-plan.md](archive/master-plan.md).*

## Verification, added to the roadmap's

*Archive and v66 are done; those two lines are in [archive/master-plan.md](archive/master-plan.md).*

- **Voice**: V0's and V1's tables shown to Thorne before V2 is built; V2 checked by the analysis over every clip and by a native ear on a fresh sample; V4's agreement number on Thorne's voice.

## Appendix — the pairs for v66 (Thorne's, from his teacher-checked notes)

*In the app since v66, kept in `tools/content/pairs.txt`. The table is in [archive/master-plan.md](archive/master-plan.md).*

## Toward a real product (added 21 November, later the same evening)

None of this comes before the backend's own steps. These are rules for now, so nothing built this month blocks a real product later, and items for step 12. Fold each into the roadmap where it belongs.

**Rules for now**

- **Do not change the app's web address before accounts exist (v70).** The deck lives in each browser's storage, and that storage belongs to the address: a device opening the app at a new address starts empty. Moving the app to another host (see "code and hosting" below) happens only once decks come back through signing in, and gets its own rehearsal.
- **Every running cost goes in `docs/costs.md`** as it appears: Supabase, Azure Speech, ElevenLabs, a mail service, any domain or host. The monthly figure, what it pays for, and when it would start. Thorne reads it before any of them is switched on.
- **No tracking of learners without a privacy note.** Error reports and usage counts come with step 12, never record audio or what is in a deck, and say plainly what they collect.

**Add to step 12 (before anyone outside)**

- **Error reports**: a way to know when the app fails on someone else's device; today only Thorne would notice. Small, no audio, no deck content.
- **The few numbers a business needs** (learners signed up, who came back after a week, reviews a day), counted in the database, not by a third-party tracker.
- **Database backups**: until the real project is on a plan with automatic backups, a nightly export of it to a file Thorne owns.
- **Code and hosting**: decide whether the repository goes private. Pages from a private repository needs a paid GitHub plan; Vercel or Cloudflare Pages can host a private repository. Bound by the address rule above.
- **Personal data**: emails and any voice recordings are personal data. A privacy note, delete-my-data (step 7's account delete), and where the data is kept (the project is in Tokyo).
- **A human engineer's review** of the database rules, the accounts flow and the keys before the first outside learner. Write a short brief (what is stored, who can reach what, how a deck moves between devices) that a software engineer can read in an hour.
- **A closed beta**: three to five classmates at MTC, after v71 and after the rights question has an answer. An invite list, a feedback button, and Thorne's own deck untouched by it.

**Thorne's decisions, not the agents'** (listed so no session decides them):

- Who the app is for: students of this one textbook series (needs the publisher's permission) or any learner bringing their own words.
- Asking NTNU MTC / Linking Publishing about the word lists. It is the longest wait in the whole plan and needs no code, so it can start now.
- The name, the price, and whether payments come at all.
