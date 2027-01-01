The plan that is in force is [../master-plan.md](../master-plan.md).

# Sections of the master plan about work that is finished

Thorne's, of 21 November 2026, moved here on 1 January 2027 as they stood.

## Where things stand (21 November)

- **v65 is live** (the dictionary) and passed the checker. No branch holds unreleased app work.
- **The database (step 3) is done and saved**: `backend` at `33ea621`, 93 of 93 checks against `zika-dev`. After a few idle days Supabase refuses the first join to a channel; the adapter joins again and asks for the head once.
- **The developer's check of the build order found** (already in the roadmap on `backend`): a second Supabase project for real decks before v70, so Thorne's deck never lands in the test project; signing in removes the room code from the device, so a later sign-out cannot let the old sync take the room's older copy; `db/0003 account_delete()` is missing and comes with the accounts module; every copy holding a deck is listed before the move (on iPad and iPhone the Home Screen app and any Safari tab keep separate storage); the move happens in one sitting; an old Safari copy is replaced, not merged.
- **The audio is wrong too often to trust.** Thorne hears the wrong tone about a third of the time (3rd for 1st, 2nd for 4th). Not yet known whether the clip plays it wrong, the tone coach grades him wrong, or both. The Voice section fixes them together.
- **Releases**: v66 the drill, v67 "ready the app", v68 the crash course (asked for on 25 November, the day the semester ended). Its repairs were committed as v69 on 25 November and never pushed; since 10 December **v69 is the term system, with those repairs in it**. The accounts release, the removal of the room code and the Voice V2 release take the numbers that are free when they come back.

## v66 — the "which pattern?" drill (corrected)

The roadmap on `backend` describes it as "a sentence from the course's grammar examples, four patterns to choose from". **That tests recognising, and it can be answered by spotting the keyword**: if 才 is in the sentence, pick 才. Thorne's weak point is choosing between patterns that both look like they fit, which is what MTC tests. So the sentence has a blank:

- Not this: 他十點**才**來。 Which pattern? → he sees 才 and picks it.
- This: 他十點___來。 就 / 才 → he has to know that "later than expected" is 才.

- **A card**: a course example sentence with the marker word blanked; the patterns of one pair as the choices (2–4). The answer side shows the right word, **the one-line test that decides it**, and a minimal pair: the same frame with the other choice used correctly (搬到樓上 vs 放在樓上). Characters tappable for the dictionary.
- **Content**: the pairs and tests in the appendix, from Thorne's teacher-checked notes, stored as a data file in `tools/content/` so pairs can be added without code. Sentences come from `GRAMMAR` by blanking the marker; where a pair has too few, new ones are written: original, only characters learned by that lesson (`check_usage.py`), Taiwan wording, plain English, no linguistics terms.
- **Unchanged from the developer's plan**: `wp*` functions in `js/grammar.js`; `DMODES` and `DRILL_SCREENS`; scope by book and by lesson range; tallies with `gMark`/`gStat` on the grammar points the pair joins, so **no new field in the deck**; `tgtIn` keeps out a wrong choice that also fits; `dcZh` on the answer side only.
- **Checked**: every sentence has exactly one choice that fits, listed so Thorne can read the list; every sentence passes `check_usage.py`; phone, tablet and iPad landscape; the checker's PASS.
- **If it is small**, the "sounds wrong" button from Voice V0 rides along; otherwise it goes in v67.

## The 7 November merge — one check first

The roadmap's merge (compare, merge on copies by rule, show the counts, apply on the Mac) stands. Before applying it:

1. **Say plainly what the room-code sync does today when a device holding older unsent changes reconnects after an import**, and whether the clash behind the three rollbacks (seen 8, 11 and 14 November) is fixed or only less likely.
2. **Import with the iPad and iPhone closed.** Then Thorne opens them one at a time and compares counts with the Mac before studying on either.

## Decisions to add to `docs/decisions.md` (21 November)

- Today's working app is archived before anything changes: tag `single-user-v65`, branch `archive/single-user`, a zip outside the repository. No archived copy is ever served from the live address. The multi-user work stays off `main` until v70; one codebase, not two apps.
- No push to GitHub without Thorne's yes. Everything else proceeds without asking, except deleting unrecoverable data and spending money.
- The "which pattern?" drill is a choice between competing patterns with the blank in the sentence, built from Thorne's pairs and tests, not recognition of a finished sentence.
- The automatic backup file is always named `zika-progress.json`; device-and-date names are for manual exports only.
- Before the 7 November merge is applied, the room sync's reconnect behaviour is stated, and the import runs with the iPad and iPhone closed.
- The native clip is the tone coach's answer key; clips and coach are verified together (V0–V4). Audio is chosen by measured tone accuracy and a native ear, not by how natural it sounds. A rebuilt pack is licensed; a speaker's recordings are used only with their written agreement.

## Verification, added to the roadmap's

- **Archive**: the tag and branch point at `7d26dc5`; the zip opens on a local port and shows v65.
- **v66**: the one-choice check per sentence; `check_usage.py`; three screen sizes; the checker's PASS.
- **Voice**: V0's and V1's tables shown to Thorne before V2 is built; V2 checked by the analysis over every clip and by a native ear on a fresh sample; V4's agreement number on Thorne's voice.

## Appendix — the pairs for v66 (Thorne's, from his teacher-checked notes)

| Pair | Lessons | The test |
|---|---|---|
| 到 / 在 | B1 L5–6 → B2 L6 | Moving verbs take 到, placing verbs take 在. 坐、拿、走、放 take both and the meaning flips |
| 就 / 才 | B1 L11 → B2 L11 | 就 = sooner or more than expected, 才 = later or less. 才 also = "only if". 才 refuses a final 了 |
| 被 / 讓 | B2 L11 → B2 L12 | Where does the verb land? On the front noun → 被. On the second noun → 讓 |
| 又 / 再 | B2 L11 | Already happened → 又. Not yet → 再. Complaining is always 又 |
| 完 / 好 | B2 L8 → B2 L9 | 完 = it's over, 好 = done properly and ready. 報告寫完了，可是還沒寫好 |
| 不 / 沒 | B1 L13 → B2 L7 | 有 → 沒有; Vs → 不; didn't happen → 沒 |
| 先…再 / 然後 | B1 L12 → B2 L11 | Can a new subject follow? Yes → 然後. No → 再 |
| 趟 / 遍 / 次 / 下 | B2 L11 | Out and back → 趟; start to finish → 遍; bare count → 次; one quick action → 下 |
| 其他 / 別的 / 另外 | B2 L11 | Can a number go before the noun? Yes → 另外 |
| V上 / V著 | B1 L5 → B2 L11 | 上 = the moment it connects, 著 = the state. 穿上鞋子 vs 穿著鞋子 |
| 會 / 能 / 可以 | B1 L4–7 → B2 L8 | Learned skill → 會; circumstances allow → 能; someone permits → 可以 |
| 一點 / 有一點 | B1 L5 → B2 L2 | 有一點 before Vs = mild complaint; Vs + 一點 = comparison or request |
| 因為…所以 / 為了 | B1 L10 → B2 L7 | 因為 takes a cause, 為了 takes a goal |
| 注意 / 小心 | B2 L11 | Could something hurt you? Yes → 小心 |
| 趁 / 順便 / 的時候 | B2 L10 → B2 L11 | Window closing → 趁; passing anyway → 順便; just a time → 的時候 |
| Time-when / duration | B1 L9 → B1 L14 | When → before the verb; how long → after it. ✗我看書三個鐘頭 |
| 跟…一樣 / 像…一樣 | B1 L13 → B2 L9 | The same as vs. like |
| 變 / bare 了 | B1 L10 → B2 L12 | 變 when the change itself is the news (她變胖了) |
