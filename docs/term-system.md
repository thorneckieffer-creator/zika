# The term system

Built on 10 December 2026 as v69, on Thorne's brief of the same day ([master-plan.md](master-plan.md#change-of-direction-thorne-10-december-2026)). The app has one job this term: he is taking Book 3 at twelve lessons in thirteen weeks (1 December 2026 to 26 February 2027), he is not keeping up, and every Book 3 word has to be written from memory on the day his teacher asks for it.

Changed on 11 December 2026 as v70 ([archive/prompts/02-everything-counts-and-tabs.md](archive/prompts/02-everything-counts-and-tabs.md)): the write card's front is the pinyin; every graded write anywhere is one record; the 聽寫 rehearsal; the older books under a daily cap; the tabs reshaped around the term.

Changed on 25 December 2026 as v79 ([archive/prompts/11-book3-lessons-5-8.md](archive/prompts/11-book3-lessons-5-8.md)): Lessons 5 to 8 are in the app with their real words, so their sets open by the 進度表; a word with no character to write is in no set; and the forecast below is run on the real counts.

Changed on 26 December 2026 as v91 ([archive/prompts/13-the-daily-loop.md](archive/prompts/13-the-daily-loop.md), Release 1): the sitting asks for the nearest 聽寫 first and shows new words five at a time.

Changed on 27 December 2026 as v93 (the same prompt, Release 3): a word he could not read in Refresh is written first; "ready" also means fresh; the read cards are back, for Refresh alone.

Changed on 31 December 2026 as v106 ([archive/prompts/18-book3-lessons-9-12.md](archive/prompts/18-book3-lessons-9-12.md)): Lessons 9 to 12 are in with their real words, the 春假 sweep ends on 12 February instead of the 14th, and the forecast is run on the whole book.

This note holds the rules the term system runs by, the audit of his deck taken before it was built, the before-and-after table for every Book 3 word, the writes it expects of him day by day until 26 February, and what "done" means for the release. The code is `js/term.js` (the rules, and the same rules applied to the deck) and `js/sitting.js` (the sitting). `tools/term_sim.mjs` runs the app's own rules outside the app.

## What was wrong

Found in the audit and in the code as it stood at v68:

1. **The scheduler did not know a test date.** FSRS set every interval. A word he marked ✓ on 1 December was next due on 22 December, two weeks after its lesson test.
2. **Write cards stopped when class moved on.** Only the live lesson's write cards were served (`prodScope: 'current'`), so Lesson 1 dropped out of writing practice the day he moved "Where you are" to Lesson 2.
3. **New words dripped at eight a day** against sets of 32 and 21 with a 聽寫 on consecutive days.
4. **A drill counted for nothing.** A word written right in the 聽寫 drill was still due in Review.
5. **Today was a stack** of panels (three lanes, a weekday plan, an Up-next editor, a queue) with several buttons that each started something different.
6. **He had graded 22 cards since the term began** (21 on 1 December, 1 on 3 December) and nothing on the other eight days.

## The rules

### The schedule

The term is stored in the deck as `S.term`, so it syncs and is in every backup: a name, a start and an end, an optional final exam, and for each lesson two word sets (生詞一 and 生詞二, split where the book splits them, `DLGMAP`), each with its 聽寫 date, then the workbook's due date and the lesson test. It is seeded with his teacher's 進度表 and every date is typed in **Settings → Term schedule**, a plain table. A lesson's split point can be moved there, and reset to the book's.

| Lesson | 聽寫 1 | 聽寫 2 | Workbook | Test |
|---|---|---|---|---|
| 1 | 3 Dec | 4 Dec | 7 Dec | 8 Dec |
| 2 | 9 Dec | 10 Dec | 11 Dec | 14 Dec |
| 3 | 15 Dec | 16 Dec | 17 Dec | 18 Dec |
| 4 | 21 Dec | 22 Dec | 23 Dec | 24 Dec |
| 5 | 29 Dec | 30 Dec | 31 Dec | 4 Jan |
| 6 | 5 Jan | 6 Jan | 7 Jan | 8 Jan |
| 7 | 12 Jan | 13 Jan | 14 Jan | 15 Jan |
| 8 | 18 Jan | 19 Jan | 20 Jan | 21 Jan |
| 9 | 22 Jan | 25 Jan | 26 Jan | 27 Jan |
| 10 | 28 Jan | 29 Jan | 1 Feb | 2 Feb |
| 11 | 15 Feb | 16 Feb | 17 Feb | 18 Feb |
| 12 | 22 Feb | 23 Feb | 24 Feb | 25 Feb |

**Which words a set holds** (`tmSkips`, v79): every word of the lesson in the book's order, less the names of people while "include names" is off (his setting), and less a word with no Chinese character before its bracket, which cannot be written in a 聽寫: EMBA in Lesson 8 (and KTV in Book 1, for a learner whose term holds Book 1). Such a word stays in the Library, under "Not asked in writing", in the dictionary and in Brain; it is in no set, no rehearsal, no "try it first" and no writing drill. X分之Y is asked for as "X fēn zhī Y" and written 分之. With his settings the sets of Lessons 5 to 8 are 33 + 35, 31 + 34, 40 + 33 and 36 + 47 words (the book lists 68, 66, 75 and 85).

No class on 25 December, 1 January and 4 to 10 February (春假). No final exam is listed; the field is empty. The workbook date is a reminder on Today and nothing else.

The lesson the rest of the app calls "where you are" follows the schedule: it moves when a lesson's first set opens. A lesson picked by hand in "Where you are" holds until the schedule next moves.

### The ladder

A term word has one job: **write it from what is heard.** Only its write card (`w123:prod`) is scheduled. Its read card is asked by Refresh alone (v93, [decisions.md](decisions.md)), and nothing it is answered moves the ladder: not the rung, not the day, not what the writing has proved. One thing crosses over: a word he did not know there (`w` on the read card) comes first in the next session that writes (`tmUrge`, group `0`), after the words of tomorrow's 聽寫 and before every other date. Written right before its day it keeps its rung and its day.

- **The front** (since v70) is the voice and the pinyin with its tones, nothing else. The English is one tap away ("meaning", key `m`), and once it has been looked at the best grade that write can get is **~ Shaky**: ✓ is not offered. When another word he has met is said exactly the same way (same syllables, same tones), the front adds the shortest English gloss of the word meant (嚴 yán: "stern", since 鹽 yán is met too; the shortest of its senses, and "or" parts only a sense of three words or fewer, so that "without rhyme or reason" does not become "reason"), until the meaning is shown; that hint does not cap the grade. A word written with the same characters as the one asked (成功 "to succeed" in Lesson 5 and 成功 "successful" in Lesson 8; 亂 twice in Lesson 7, "arbitrarily" and "be in chaos"; 經過, 種, 長 and others against the older books) counts as a twin only when it is on the ladder too: then two write cards really do look alike, and the gloss says which is due. Against an older book's word it does not count, or half the fronts of the term would carry their meaning (v79). My words put on the ladder use the same card.

- **Three grades**, keys 1 to 3, with no intervals shown: **✗ Missed**, **~ Shaky**, **✓ Wrote it**.
- **The rungs** are waits of 1, 1, 1, 3, 7, 14 and 28 days, then 28 again until the term ends. Calendar days, no fuzz. The day turns at 04:00.
- **✓** moves the word up a rung. **~** leaves it on its rung and brings it back tomorrow. **✗** sends it to the first rung, due tomorrow, and it is asked again in the same sitting, after eight other words (v92; it used to wait for the end of the day's set, which a session of thirty minutes does not reach) or at the end, until it has been written right once; that repeat does not move the rung.
- **A new word** is shown to copy (the learn step), then asked from memory once five have been shown, and lands on the first rung. One written right before it was shown ("I can already write this", key 3) goes straight to the fourth rung and comes back in three days.
- **The fourth miss** on a word puts it on the hard list, which also puts it on the paper list.
- **Skipped days do not stack.** A word due on Monday and not written until Friday is due once on Friday.

### Dates pull words forward

- **A set opens three days before its 聽寫** (the lead, a setting). Its words are new over the first two days, half and half. The day before the 聽寫 is the eve pass: every word of the set once, whatever its rung, and any word still not started.
- **The day before a lesson test**: every word of the lesson once, unless it was written ✓ in the last two days.
- **A set whose 聽寫 has passed** is simply open. While the lesson's test is still ahead, what is unstarted is spread evenly over the days left, all of it by the eve.
- **A set with nothing dated ahead** (today that is Lesson 1) is the backlog. Its unstarted words come last, hard-list words first, and only as many as today and each of the next three days have room for, a third of that room a day.
- **"Open the next set now"** on Today opens the next set ahead of the schedule, with an Undo.
- The ladder runs through weekends and holidays.

### The day never piles up

- **A ceiling of 100 writes a day, inside the plan and out of sight** (v92: a constant, `TM_CAP`; whatever number a deck holds in `S.term.cap` is ignored, since his amount is now the time he chooses and a low ceiling would hide words from "Everything waiting"). It shapes the day and does not end it: when the hundred are written and more is due, another hundred open (`tmPlanOn`); past lessons' words he has not started stay at their few a day, since each one started comes back on the next three days. Past it, words are chosen in this order (v91, `rank` in `tmPlan`): a word shown today and not written yet, which is always asked, even on a day already at its ceiling; one of the nearest date's shown on a day before; a 聽寫 or a test tomorrow, the words never written first; the words of the nearest 聽寫 or test on the first three rungs, and its new ones; the same of the other dates; the nearest date's words on the longer rungs; then the rest. Within each, the lesson whose test is nearest, then the longest overdue. A write on a rung of seven days or more that is less than two days late gives way first.
- **What does not fit moves to tomorrow** with nothing lost. Nothing on the screen says so (v92): a day has no total and owes nothing. "Everything waiting", behind the fold on Today, counts the plan with no ceiling, lesson by lesson.
- **Flattening.** A write that lands on a rung of seven days or more is put on the rung's own day unless that day is already at the ceiling; then on the lightest day within two either side, never today and never on or past a 聽寫, a test or the final that it came before.
- **Nothing from Books 1 and 2 is in the day's set.** Their cards stay on FSRS and are reached from Catch-up and from Review's third offer (below).

### One sitting

Review is the term's words (since v70, always, once the term has a schedule), for as long as he chose (below, "His amount"). Under the end screen is what else there is, each one tap and none by itself: Refresh, when past lessons fade; his slips (v96, up to five characters he writes wrong); two sentences with today's words, one filled in and one heard (v96, ten before); one listening from his lesson, once a day (v96); the 聽寫 rehearsal for the next dated set (the mock test from three days before a lesson test); extra writes for the twenty weakest words of the term; the older books' cards due, at most the day's cap; new words from outside the lessons (class words, the Core 1000, the crash course's). **The order (v91, `tmPlan`'s `groups` and `tmNext`): the nearest 聽寫 or test first.** The day's words are put in groups by the next date they are for (their set's 聽寫 while it is ahead, then the lesson's test), the nearest date first, everything with no date ahead last, the misses again at the very end. Inside a group: its words due, those first written in the last three days first (yesterday's at the head), then its new words. On the eve of the group's date the new words come first, since a word never written is the one that cannot be missed. New words are shown and asked by turns: once five are waiting they are written from memory, all of them, before the next is shown (a last one left over joins them: alone it would be asked the moment after it was shown); a word shown on an earlier day and never written comes before either. Nothing is stored for it (`tmAsking`): of the words met today and not written cold, a first write later than the last word shown means the asking has begun, and it goes on until none waits, so a rehearsal or a drill in between cannot make it lose count. So a sitting stopped at any point leaves few words shown and not written, and never a new word of this week's 聽寫 behind an old one. The day's words, their number and their dates are what they were; only the order changed, and one thing at the ceiling (below).

**Hard words (v92, `sdHard`):** a word is hard when a character that is new in its lesson has fifteen strokes or more as Taiwan writes it, or a part no earlier lesson has used. They are spread evenly among the others over the whole set (`tmMix`: worked out on every word of the set, learned or not, so that the order holds from day to day), and three of them waiting are asked before the next is shown, not five. Before he writes one, its parts are on the card: those he knows plain, each with a character he knows it from, the new ones marked; the steps are said once (trace it, cover it, write it from memory), and no clock is in sight.

Why: with the order before it (every due word, then the new ones), a learner 120 words behind who writes 24 to 40 words a day reached the eve of Lesson 5's first 聽寫 with none to 8 of its 33 words written. With this one all 33 are written by then at 24 a day, whether he starts three days before or two, at a ceiling of 40 or of 100 (the term self-test holds both; the same on a copy of his deck of 25 December).

Undo takes back the last answer exactly (the card, the day's count, the hard list, the term's record). Leaving and coming back finds the same set, because the set is worked out from the schedule and the cards each time and is never stored.

### Today

**Rebuilt in v92. The app never sets an amount and never shows a debt.** Four blocks and one filled button:

1. **The next 聽寫 or test**: which and when, a bar over its own words (N of N ready: last write right, written on at least two days, and since v93 still fresh: within the days its proof covers, or, since v120, written right in the last three days: `TM_TRUST`, the same days for which the eve of a test leaves a word alone), what is in it (new characters, words made of characters he has met), what his time gets him (`sdFact`: "About 1 h 10 min more at your pace. 30 minutes a day gets 25 of 33 written by Tuesday."), **Rehearse** (the 聽寫 rehearsal of that set; the mock test from three days before a lesson test), and **Start** with the amount he chose last on it, **change** beside it. A session begun and not finished says **Carry on**.
2. **My study**: today, this week, how many of the last fourteen days, and a bar a day as tall as the day was long. **+ Mistake** (v117: what was corrected in class, [feature-map.md](feature-map.md)) and **+ Paper time** beside it.
   On the day of a 聽寫 or test its line stands above that: **Morning look** until noon, **How did 聽寫 1 go?** after it (v94, below).
3. **Coming up**: the next three dated things after that, each a button that opens its rehearsal (v70). A workbook is a plain line.
4. **The term**: twelve bars, one a lesson (not started, first three rungs, beyond, last written wrong).

Then one fold at the bottom: **Everything waiting** (every word the plan would serve if there were no end to a day, lesson by lesson, the sweep when one is on, and the week ahead), the paper list, the older books (a line pointing to Catch-up), the crash course while it is unsorted, My words, the statistics and the heatmap.

Gone in v92, from Today, Review and the tabs (Catch-up's and My words' numbers too, and "N left" in the older books, Grammar and My words): the day's total and the ring that counted toward it, "N to write", "N moved to tomorrow", "Yesterday: …", part done, missed, the streak of finished days, and the line about a long day. Gone since v69: the three-lanes panel, the weekday plan, the Up-next queue editor, the "live window" that held write cards to the current lesson, `capEarly`, the "New words per day" setting, the quick-20 button, and the crash course's line once every word is sorted.

### His amount (v92)

- **What he chooses** (`S.settings.goal`, synced, thirty minutes until he has chosen once): 10, 20, 30, 45 or 60 minutes; 5, 10 or 15 new characters; or until he stops. It is remembered and never set for him.
- **When it is reached** (`sdGoal`) the word he is on is finished first. Minutes: the session ends there. New characters: no more are shown, and the words shown are written from memory before the end.
- **The end** (`tmSitDone`), the same however he stops: what he did ("32 minutes · 6 new characters · 14 words written · 生詞一 went from 9 to 15 ready"), **Keep going** (the same amount again) and **Done**. Nothing says what was left.
- **What waited for a finished day** (class words, the Core 1000, the crash course's words: "once the day's set is done", which a day behind never is) no longer waits and never comes by itself: a button under the end screen and in the word's own list brings in as many as Settings says, each time it is tapped (`lvTake`, `tmCrashStart`).
- **The clock, his pace and the record** are in [study-data.md](study-data.md).

### The day of a 聽寫 (v94)

- **Until noon, the morning look** (`tmLook`; since v120 the filled button of Today until one of the set's words has been written that day, `txLookNow`): at most twelve words of the set, about 25 seconds each, as a rehearsal: missed or shaky the last time, never written, written on one day only, then faded. Nothing qualifies: "You are ready".
- **From noon, "How did 聽寫 1 go?"** until the lesson's test is over (a test: a week), or until he answers or says "Don't ask". He taps the words marked wrong and saves. Each mark is that day's write, once: ✗ a miss, the others right (`tmWrite`; for a day gone by `tmMarked`). A test counts only the words he says were on it. Undo puts back the cards, the counts and the hard list.
- **Ready against right:** how many of the set were ready is kept before the day's first write. My study shows both in one table, and after three results and ten ready words one line says whether "ready" is too generous.
- **A past one** is filled in from its lesson's sheet in the Library.

### Learn again, and Start over (v98)

A word of the day's set gets one grade and is closed until another day. **Learn again** is for running a set again as often as he likes; it opens from the next 聽寫 on Today, a lesson's sheet and the end of a session. The code is `js/again.js` (`la*`); it runs in the sitting (`TS.src` `'again'`), so the card, the pad and the grades are Review's.

- **The round.** Five words at a time, or until three of them are hard (`TM_BATCH`, `TM_HARD`, as in the day's set): shown and copied, then asked from memory. ✓ the first time is done. ✗ or ~ is shown again and must be right twice, each time with four other words in between: the next words of the round, or, when none are left, words of it that are done. In a round of fewer than five words, all the others there are.
- **"Ask me first"** asks before it shows.
- **It moves no card of a word he has started**: not its rung, its day, "ready" or its level. Two things are real. A word never started is started, as in the day's set. And with "Ask me first", a word due today that he has not seen or written today is today's write (the first time it is asked, once).
- **It proves nothing by itself:** a word shown in a round today counts, in Review later today, as seen today, so its write proves no long gap (`tmSeen`), nor does reading it (`sdSeen`, in `rate`), and Refresh leaves it out that day.
- **The older books** can be practised, and that is all: no rung, no proof, no Start over.
- **"The ones I missed":** the words of the set that were not right the last time they were asked, in the day's set, in class or the first time in a round.

**Start over** (`tmOver`, `js/term.js`), a link on the same sheet, for this term's lessons: the words chosen are taught again as new ones, from his next session on, by the schedule as it is. So how many come in a day is the schedule's own answer: with days to go before the 聽寫 they are spread, and with the 聽寫 two days off they all come at once.

- **The card** keeps its place and loses its rung: `o {at, dv, w}`, where `w` is the card as it was, no `t`, due by no clock (2099). `tmSt` and `knOf` answer "not started" for it. It is not deleted, because a deleted card comes back from any copy of the deck that still has it.
- **The day's record** has a row for it (`S.study.days[day].o`, [study-data.md](study-data.md)), and the words he wrote today before he started over still count for today.
- **Undo until the day turns** (04:00), from the message or from the sheet, on any device: each card is exactly what it was, also when words of it have been begun again since (that is left in the record as answers and moves nothing).
- **Sync:** `tmSettle` holds the cards against the record after every merge: a row that stands is done to a card from before it, a row taken back is undone, whichever device made it and in whatever order the copies meet. A word written on another device after the start over keeps that write.

### One word, one record (v70)

Every graded write of a word is the same event, wherever it happens: the day's set, the 聽寫 drill (one word at a time), the 聽寫 rehearsal, 句子聽寫 where the word is the sentence's target, the crash-course test, the Library's "try it first". One function takes them all (`tmWrite` in `js/term.js`):

- **The first graded write of a day moves the rung**, exactly as in the day's set, and takes the word out of the day's set. A word not started yet becomes a word written cold (✓, fourth rung) or a word met today (✗ or ~: it is then written from memory at the end of the day's set).
- **A later write the same day changes nothing**, unless it is a miss: that drops the word to the first rung and it is asked again that day until written right, as a miss in the sitting is.
- **認字 (recognition), 聲調 (the tone drills) and the tone coach never move the ladder.** They are not writes.
- A word not on the ladder (the older books) keeps what it had: a miss in a 聽寫 drill puts it on the hard list.

The harness scenario `one-record` checks this end to end: a word of the day's set written ✓ in the drill moves from not started to the fourth rung and leaves the set (43 left becomes 42); a second ✓ in the drill, a ✓ in the rehearsal and a ~ change nothing; a ✗ afterwards drops it to the first rung and puts it in the day's misses; the next day a due word written ✓ in the drill moves one rung, once.

### 聽寫 rehearsal (v70)

The way his class does it: a set's words are heard one by one, in a random order, with nothing on the screen but a number. The pinyin is one tap (or `p`), then the meaning one more; he writes the whole run on paper. At the end every word is on one screen with ✗ ~ ✓ beside it, "the rest ✓" fills what is left, and Save turns each mark into that word's write for today (by the rule above; a word whose meaning he looked at cannot be marked ✓). It opens from the Drill tab (first tile, on the lesson with the nearest test), from each coming 聽寫 or test on Today, from a lesson's header in the Library, and from the end of a session. The code is `js/rehearse.js` (`rh*`).

### Older books and grammar (v70)

FSRS runs them as before, with three changes:

- **A daily cap**, Settings → Card strategy → "Older books a day", 15 by default. Past it nothing more is served that day; the rest waits. The most-forgotten come first (lowest retrievability, then the longest overdue). A card begun today (a miss coming back) always finishes, and does not count twice. Grammar cards share the cap.
- **Their write cards are not served.** Writing is the ladder's job. A crash-course word he could not write (any pile but ✓ mastered) joins the ladder only through Catch-up's "Onto the writing ladder", "Crash-course words onto the ladder" at a time (5 by default, 0 takes the button away), when he asks (v92; before, once the day's set was done). These words are never in Today's numbers.
- **A crash-course word on the ladder carries `c:1` on its rung** (`tmCrashTag`), set only when Catch-up's intake starts it. A write card of the older books can hold a rung from an older release (the welcome sheet's "I know the earlier lessons" marked them while the term still covered that book); without the mark such a rung is ignored: the word is not on the ladder, is not in Catch-up's writes, and a drill does not write to it.
- **The cap counts grades only.** `rate()` stamps the day on the card it grades (`rd`); the cap counts the cards stamped today. Marking a word known, sorting it in the crash course and "Know it all" do not use it up.
- **The lanes are gone** (`laneOf`, `laneCounts`, `queueLanes`, `startLane`), with the backlog mode and the settings that only they used ("This week's new words", the write-card scope, the exam day, new and review limits per day). The `_v70` migration deletes those settings from the deck and sets the two new ones.

What the cap does to his deck (the copy of 11 December, `node tools/term_sim.mjs oldcap --deck FILE --md 1`; days with nothing at all are left out). "Before v70" is what v69 put in front of him that day: every older-book card due, write cards included, and on the first day everything overdue. "v70 serves" is the cap at 15; a served card is taken as answered and not back before 9 March, which flatters the queue a little, since a missed card comes back sooner.

| Day | Before v70 | v70 serves | Still waiting |
|---|---|---|---|
| Fri 12-11 | 500 | 15 | 237 |
| Sat 12-12 | 19 | 15 | 232 |
| Sun 12-13 | 31 | 15 | 232 |
| Mon 12-14 | 21 | 15 | 228 |
| Tue 12-15 | 13 | 15 | 218 |
| Wed 12-16 | 0 | 15 | 203 |
| Thu 12-17 | 0 | 15 | 188 |
| Fri 12-18 | 0 | 15 | 173 |
| Sat 12-19 | 0 | 15 | 158 |
| Sun 12-20 | 0 | 15 | 143 |
| Mon 12-21 | 0 | 15 | 128 |
| Tue 12-22 | 0 | 15 | 113 |
| Wed 12-23 | 0 | 15 | 98 |
| Thu 12-24 | 0 | 15 | 83 |
| Fri 12-25 | 1 | 15 | 69 |
| Sat 12-26 | 0 | 15 | 54 |
| Sun 12-27 | 1 | 15 | 40 |
| Mon 12-28 | 1 | 15 | 26 |
| Tue 12-29 | 1 | 15 | 12 |
| Wed 12-30 | 1 | 13 | 0 |
| Thu 12-31 | 2 | 1 | 0 |
| Fri 01-01 | 1 | 0 | 0 |
| Sat 01-02 | 1 | 1 | 0 |
| Sun 01-03 | 1 | 0 | 0 |
| Mon 01-04 | 1 | 1 | 0 |
| Sat 01-16 | 1 | 0 | 0 |
| Tue 01-19 | 1 | 1 | 0 |
| Wed 01-20 | 1 | 0 | 0 |
| Sat 01-23 | 1 | 1 | 0 |
| Sun 01-24 | 1 | 1 | 0 |
| Tue 02-09 | 39 | 15 | 3 |
| Wed 02-10 | 33 | 15 | 4 |
| Thu 02-11 | 37 | 15 | 6 |
| Fri 02-12 | 64 | 15 | 26 |
| Sat 02-13 | 76 | 15 | 52 |
| Sun 02-14 | 68 | 15 | 69 |
| Mon 02-15 | 71 | 15 | 96 |
| Tue 02-16 | 54 | 15 | 110 |
| Wed 02-17 | 81 | 15 | 132 |
| Thu 02-18 | 45 | 15 | 138 |
| Fri 02-19 | 55 | 15 | 150 |
| Sat 02-20 | 48 | 15 | 154 |
| Sun 02-21 | 6 | 15 | 143 |
| Mon 02-22 | 8 | 15 | 130 |
| Tue 02-23 | 13 | 15 | 122 |
| Wed 02-24 | 8 | 15 | 110 |
| Thu 02-25 | 9 | 15 | 101 |
| Fri 02-26 | 7 | 15 | 89 |
| Sat 02-27 | 11 | 15 | 80 |
| Sun 02-28 | 2 | 15 | 67 |
| Mon 03-01 | 15 | 15 | 58 |
| Tue 03-02 | 16 | 15 | 48 |
| Wed 03-03 | 18 | 15 | 40 |
| Thu 03-04 | 21 | 15 | 41 |
| Fri 03-05 | 17 | 15 | 33 |
| Sat 03-06 | 18 | 15 | 25 |
| Sun 03-07 | 14 | 15 | 19 |
| Mon 03-08 | 20 | 15 | 15 |
| Tue 03-09 | 13 | 15 | 8 |

89 days · before: 1487 cards, most in a day 500 · v70: 739 served, never more than 15 a day, 8 still waiting on 2027-03-09. The overdue pile is gone by 30 December. The February wall (9 to 20 February, up to 81 a day in the week before the final) becomes 15 a day; about 150 cards wait at its peak, and they are cleared by 10 March without any day over the cap.

### The mock test (v76)

From three days before a lesson's test, its line on Today says **Mock test ›** instead of 聽寫, and Review's first offer after the set says so too. It is a run of the rehearsal's shape (`rhMock` in `js/rehearse.js`): the lesson's 25 weakest started words (lowest rung, then most misses, then longest since a write marked right), in a random order, each shown by its pinyin and English only, with no voice, written cold on paper. The marks are writes, as in the rehearsal, so a miss drops on the ladder as always. The result lists what was missed and what was shaky, and offers the other half, **Grammar · 8 patterns** (v116): every pattern of the lesson once, in any order, and a miss brings no second question, as in a test (`rhGrammar` in `js/rehearse.js`, `gqOnce` in `js/gramquiz.js`). Its end goes back to where the test was begun. The answers count in the patterns' record like any other.

### The review sweep (v76)

A sweep is a window of days in which every term word of its lessons that has been started by then is written at least once; a word with three or more misses in its history (`lapses`) twice, at least five days apart. The schedule keeps them in `S.term.sweeps`, `[{from, to, lo, hi}]` (lo and hi are lessons as `S.term.lessons` numbers them). Seeded once on his deck (`tmSeedSweeps`, run at start-up on what the deck holds, not behind a flag, so a deck taken from an older device gets it too): **Wednesday 3 February to Friday 12 February 2027, Book 3 Lessons 1–10**, 春假 and the days before it. It ended on the 14th until v106; a deck that still holds that one exactly as it was seeded is given the new last day at start-up, and one whose days he has set himself (`own`, written by the two date fields) or emptied is left alone. Settings → Term schedule → Review sweep shows its two days; emptying both leaves an empty list, which is never seeded again.

With a **final exam** date a second sweep is made, never stored: the 14 days that end two days before the exam, over every lesson. After the final no term word is scheduled. With no final there is no second sweep.

How it works in `tmPlan`: on a sweep day each started word of its lessons owes it 0 (written since it began, and not hard or already twice five days apart), 1 (its write) or 2 (a hard word's second write, five days after its first in the sweep, which the card's `t.s` keeps). The words owing a write are shared evenly over the window: on day j of n, enough to bring the words written since it began to ⌈N·(j+1)/n⌉, less what today's set already writes for it (a write that was due anyway counts). They are taken hard words first, then lesson by lesson from the first, and come **on top of** the normal set, which is worked out as before; if that takes the day over the ceiling, the ceiling rises for it (`plan.sweep.cap`) and Today says so with the number. A miss in a sweep goes back to the first rungs as always. Today's hero adds a line ("Review sweep · Book 3 Lessons 1–10 · Wed 3 Feb to Fri 12 Feb: 62 of 245 written since it began"), and each bar of the sweep's lessons carries a tick at how far up its started words the sweep has reached, with a key under the bars.

What the run of the real term gives (harness scenario `term-sweep`, the harness's deck, every day's set done): 245 started words of Lessons 1–4 (the only Book 3 lessons in the app), all written in the window, three hard words each written on the 3rd and the 8th; the normal set alone covers the even share there, about 20 writes a day, so the sweep adds nothing on most days. With the ceiling set to 5 on a sweep day it rises to 21 for it.

### The older books' wall, spread (v88)

The daily number (v70) stopped the older books from arriving all at once, but their due days still sat in heaps: 280 cards overdue on 26 December, then almost nothing until 334 fell due between 9 and 20 February, half of it inside the review sweep. So the due days themselves are moved, once per deck (`tmWallDue` in `js/term.js`, from `js/boot.js`):

- **Which cards.** The cards the older books' number serves (`tmWallKinds`): the read cards of words outside the term (names only when names are studied). Never a card of a term lesson, never a card of My words (those live in `S.my.c`, which the spread does not read), never an older book's write card (nothing serves those since v70), never a parked card. The grammar cards were among them until v116, which stopped serving them; what the spread did to their due days stays and is read by nothing.
- **From the first day, the day it first runs, no day holds more than the daily number** (Settings → Card strategy → Older books a day, 15). A day keeps as many of its own cards as fit, the best remembered; the overdue go first, the most forgotten first (lowest retrievability on the first day), into the first days with room; then each day that holds too many, and each card due inside a review sweep or in the fourteen days before a final exam (the exam's day too), goes to the latest day before its own with room, and only when there is none to the first day after it with room. Nothing lands in a sweep or before a final.
- **Only `due` changes.** Every older-book card's `due` becomes the start of its day (04:00), the new day for a card that moves and its own for one that stays, so that a day's cards are all there in the morning and Review's count does not grow through the day; stability, difficulty, history, `last` and every other field stay. The next review grades it as FSRS would on the day it is really seen.
- **The same days on every device.** The mark, `S.settings._oldSpread`, is the first day, and for a given first day the rest is worked out from the cards and the deck's settings alone. Two devices that spread the same deck apart, on different days, agree again when they meet: the earlier spread's days stand (`mgDecks`). A new deck is born with the mark.
- **Again changes nothing.** A deck already spread has no day over the number, nothing in a sweep, nothing before the first day and every card at the start of its day, and a day in order keeps its cards: a second run changes no card.
- **Kept before it runs.** The deck as it was is kept on the device as `pre:spread` (the first copy is kept, never overwritten), beside `pre:v69` (`js/copies.js`, v99).
- **Sync.** The spread is saved and sent like a change made on the device, so the room holds the spread deck. A copy taken whole that has not had the spread (from a device on an older release, or an imported file) gets it on arrival, from that day, and is sent back; `fbAdopt` never carries this mark over from the device, because it belongs to the cards that came. In a merge, the days of the spread that began earlier are taken for every read and grammar card whose last review is the same on both sides.
- **The line** for the older books under the end of a session says how many cards there are and nothing about the rest (v92).

What it does to his deck (the copy of the backup of 25 December, first run on the 26th, `node tools/term_sim.mjs spread --deck FILE --md 1`; from another day the table only shifts). "Before" is the deck as it is and what the daily number of 15 would serve from it (a served card taken as answered); "After" is what falls due each day once it is spread. A card overdue on 26 December is counted on that day. "(sweep)" marks the review sweep's days.

| Day | Before: falls due | Before: the number serves | Before: still waiting | After: falls due |
|---|---|---|---|---|
| Sat 12-26 | 280 | 15 | 265 | 15 |
| Sun 12-27 | 1 | 15 | 251 | 15 |
| Mon 12-28 | 1 | 15 | 237 | 15 |
| Tue 12-29 | 1 | 15 | 223 | 15 |
| Wed 12-30 | 2 | 15 | 210 | 15 |
| Thu 12-31 | 2 | 15 | 197 | 15 |
| Fri 01-01 | 0 | 15 | 182 | 15 |
| Sat 01-02 | 1 | 15 | 168 | 15 |
| Sun 01-03 | 0 | 15 | 153 | 15 |
| Mon 01-04 | 2 | 15 | 140 | 15 |
| Tue 01-05 | 0 | 15 | 125 | 15 |
| Wed 01-06 | 0 | 15 | 110 | 15 |
| Thu 01-07 | 0 | 15 | 95 | 15 |
| Fri 01-08 | 0 | 15 | 80 | 15 |
| Sat 01-09 | 0 | 15 | 65 | 15 |
| Sun 01-10 | 0 | 15 | 50 | 15 |
| Mon 01-11 | 0 | 15 | 35 | 15 |
| Tue 01-12 | 0 | 15 | 20 | 15 |
| Wed 01-13 | 0 | 15 | 5 | 15 |
| Thu 01-14 | 0 | 5 | 0 | 5 |
| Sun 01-17 | 0 | 0 | 0 | 8 |
| Mon 01-18 | 0 | 0 | 0 | 15 |
| Tue 01-19 | 1 | 1 | 0 | 15 |
| Wed 01-20 | 0 | 0 | 0 | 15 |
| Thu 01-21 | 0 | 0 | 0 | 15 |
| Fri 01-22 | 0 | 0 | 0 | 15 |
| Sat 01-23 | 1 | 1 | 0 | 15 |
| Sun 01-24 | 1 | 1 | 0 | 15 |
| Mon 01-25 | 0 | 0 | 0 | 15 |
| Tue 01-26 | 0 | 0 | 0 | 15 |
| Wed 01-27 | 0 | 0 | 0 | 15 |
| Thu 01-28 | 0 | 0 | 0 | 15 |
| Fri 01-29 | 0 | 0 | 0 | 15 |
| Sat 01-30 | 0 | 0 | 0 | 15 |
| Sun 01-31 | 0 | 0 | 0 | 15 |
| Mon 02-01 | 0 | 0 | 0 | 15 |
| Tue 02-02 | 0 | 0 | 0 | 15 |
| Wed 02-03 | 0 | 0 | 0 | 0 (sweep) |
| Thu 02-04 | 0 | 0 | 0 | 0 (sweep) |
| Fri 02-05 | 0 | 0 | 0 | 0 (sweep) |
| Sat 02-06 | 0 | 0 | 0 | 0 (sweep) |
| Sun 02-07 | 0 | 0 | 0 | 0 (sweep) |
| Mon 02-08 | 0 | 0 | 0 | 0 (sweep) |
| Tue 02-09 | 18 | 15 | 3 | 0 (sweep) |
| Wed 02-10 | 16 | 15 | 4 | 0 (sweep) |
| Thu 02-11 | 28 | 15 | 17 | 0 (sweep) |
| Fri 02-12 | 35 | 15 | 37 | 0 (sweep) |
| Sat 02-13 | 38 | 15 | 60 | 0 (sweep) |
| Sun 02-14 | 37 | 15 | 82 | 0 (sweep) |
| Mon 02-15 | 32 | 15 | 99 | 15 |
| Tue 02-16 | 39 | 15 | 123 | 15 |
| Wed 02-17 | 35 | 15 | 143 | 15 |
| Thu 02-18 | 18 | 15 | 146 | 15 |
| Fri 02-19 | 24 | 15 | 155 | 15 |
| Sat 02-20 | 14 | 15 | 154 | 14 |
| Sun 02-21 | 4 | 15 | 143 | 4 |
| Mon 02-22 | 2 | 15 | 130 | 2 |
| Tue 02-23 | 7 | 15 | 122 | 7 |
| Wed 02-24 | 3 | 15 | 110 | 3 |
| Thu 02-25 | 6 | 15 | 101 | 6 |
| Fri 02-26 | 3 | 15 | 89 | 3 |
| Sat 02-27 | 6 | 15 | 80 | 6 |
| Sun 02-28 | 2 | 15 | 67 | 2 |
| Mon 03-01 | 6 | 15 | 58 | 6 |
| Tue 03-02 | 5 | 15 | 48 | 5 |
| Wed 03-03 | 7 | 15 | 40 | 8 |
| Thu 03-04 | 16 | 15 | 41 | 15 |
| Fri 03-05 | 7 | 15 | 33 | 7 |
| Sat 03-06 | 7 | 15 | 25 | 7 |
| Sun 03-07 | 9 | 15 | 19 | 9 |
| Mon 03-08 | 11 | 15 | 15 | 11 |
| Tue 03-09 | 8 | 15 | 8 | 8 |
| Wed 03-10 | 1 | 9 | 0 | 1 |
| Mon 03-15 | 3 | 3 | 0 | 3 |
| Tue 03-16 | 2 | 2 | 0 | 2 |
| Thu 03-18 | 1 | 1 | 0 | 1 |
| Sat 03-20 | 2 | 2 | 0 | 2 |
| Sun 03-21 | 5 | 5 | 0 | 5 |
| Mon 03-22 | 1 | 1 | 0 | 1 |
| Tue 03-23 | 3 | 3 | 0 | 3 |
| Thu 03-25 | 3 | 3 | 0 | 3 |
| Fri 03-26 | 2 | 2 | 0 | 2 |
| Sat 03-27 | 1 | 1 | 0 | 1 |

Days with nothing in any column are left out.

100 days from Saturday 26 December 2026. 769 older-book cards; 526 moved to another day, the other 243 given the start of their own; nothing but `due` changed. **What happens:** the 280 overdue go first, fifteen a day, until 14 January. Of the February wall (334 cards due 9 to 20 February) what falls in the sweep and what is over fifteen on 15 to 19 February is pulled forward to 17 January to 2 February, fifteen a day; 89 stay where they were. Nothing lands in the sweep and no day holds more than fifteen. Without the spread the number already served fifteen a day, but the wall waited: 155 cards were still waiting on 19 February. Checked by the same command, from 26 and 28 December and 4 January: no Book 3 card (217) changed, a second run moves nothing, and the day's set is the same before and after.

### The records

- `S.log` keeps counting every graded card by calendar day, as his nightly Notion job reads it (the heatmap reads it for the days before the study record began). A word counts as new on the day it is learned and first written from memory (or written cold); a word he had marked ✓ or ★ by hand counts as a review when it is first written.
- `S.term.days` holds one line per term day: due, done, new, missed, rolled, finished. Nothing on the screen reads it as a total any more; the nightly job and the report do.
- **His study** (v92): every answer, every session, time by kind, time on paper: `S.study`, described with its clock and his pace in [study-data.md](study-data.md). The sittings v90 and v91 kept in a day's line (`days[day].sit`) are moved into it.
- **The day a word was last right** is on its rung as `y` (v92), and on an FSRS card too, for "days since I last got it right".
- The confidence snapshot (`S.conf`) keeps its 1 to 4 scale and its keys. For a term word: hard list → 1; rungs 1 to 3 → 2; rungs 4 and 5 → 3; rung 6 and up → 4.
- The backup file keeps its name.
- **For the nightly Notion job** (v76): `S.term.nj`, written with every day's record (`tmRecord` → `tmDigest`), so the backup file always carries it:

  ```
  nj = { v: 1, at: 'YYYY-MM-DD',                    the day it was written
         days: [ 14 entries, oldest first, the last one `at` itself:
                 { day, due, done, new, miss, rolled, fin }   that day's record (fin 1 = the set was finished)
                 { day, none: 1 }                            no record that day
                 and since v92, on a day with study kept: min, paper (minutes), nc (new characters) ],
         next: [ up to 3, soonest first, from `at` on: 聽寫 1, 聽寫 2, lesson tests and the final (no workbooks)
                 { day, kind: 'd1'|'d2'|'test'|'final', what: '聽寫 1 · Book 3 Lesson 5', book: 3, lesson: 5,
                   words: N, ready: N } ] }               ready = last write right, on two days or more, and still fresh (js/know.js) or written right in the last three days
  ```

  A day with nothing written has no record and the block is not rewritten that day: the job reads `at` to know how old it is. `words: 0` means the lesson's words are not in the app yet.
- Since v76 the room sync merges instead of replacing whenever both copies hold work (below, and [architecture.md](architecture.md#sync)): a day of writes is no longer lost to a sync.

## The move to the ladder

Once per deck, behind the flag `_v69` in `S.settings`, at start-up (`js/boot.js`):

1. A copy of the whole deck as it was is kept on the device (`pre:v69` in `js/copies.js` since v99; never overwritten once it is there), and `takeSnapshot` takes its ordinary snapshot.
2. The term is seeded with the 進度表.
3. Every Book 3 word whose write card was already started gets the rung its history amounts to, written onto the card:
   - marked **✓ Know** by hand and never written: rung 4, due three days after the mark. The mark is a claim; the next write checks it.
   - marked **★ Mastered** by hand: rung 6, due fourteen days after the mark.
   - graded by FSRS: the rung whose wait is nearest the interval it had reached (1 day → the rung its count of days gives, up to 3; up to 4 days → rung 4; up to 10 → rung 5; up to 20 → rung 6; beyond → rung 7), due no later than FSRS had it.
   - in learning and not yet graduated: rung 1, due at once.
4. Nothing else changes: no card of Books 1 and 2, no read card, no grammar card, no id, no storage key, no room path. The flag is carried across a cloud adopt, and a second start changes nothing.

On the harness this is checked card by card: on a copy of his real deck every card that is not a Book 3 write card is identical before and after, all 1844 cards are still there, and the sync code on the test origin is empty.

## The audit of his deck

Read-only, from his backup file as saved on 10 December 2026 at 18:04 Taipei time (`node tools/term_sim.mjs audit --deck FILE`). Nothing was changed on any device, in the room or in the file.

**The deck**: 1844 cards.

**Settings**

| Setting | Value | What it meant |
|---|---|---|
| `curLesson` | 31 | Book 3 Lesson 1. Class was on Lesson 2. |
| `newPerDay` | 8 | with `newUnlimited: true`, so no limit in practice |
| `prodScope` | `current` | write cards for the live lesson only |
| `maxRev` | 300 | `revUnlimited: false` |
| `burySib` | true | |
| `newCatchPerDay` | 12 | |
| `examDay` | 4 | Thursday |
| `earlyDrill` | false | |
| `retention` | 0.9 | |
| `writeTarget` | 20 | |

**The study log, last 21 days** (20 November to 10 December): 1 December, 10 reviews and 11 new; 3 December, 1 review; nothing on the other nineteen days.

**Book 3, lesson by lesson** (names left out, as his settings have it)

| Lesson | Words | 生詞一 / 生詞二 | Started | Not started |
|---|---|---|---|---|
| 1 | 53 | 32 / 21 | 13 | 40 |
| 2 | 56 | 32 / 24 | 0 | 56 |
| 3 | 72 | 35 / 37 | 0 | 72 |
| 4 | 64 | 35 / 29 | 0 | 64 |
| 5 to 12 | not in the app | | | |

All 13 started words were marked by hand on 1 to 3 December (10 ✓ Know, 3 ★ Mastered) and none had been written since. Their write cards were next due between 21 and 25 December (✓) and between 25 February and 4 March (★): after the Lesson 1 test of 8 December in every case. Each is in the table below.

**Cards coming due, next 100 days**

| When | Book 3 | Older books |
|---|---|---|
| Overdue on 10 December | 0 | 452 |
| 10 to 15 December | 0 | 20, 28, 19, 31, 21, 13 a day |
| 21 to 25 December | 1, 8, 8, 2, 1 | 1 |
| 27 December to 24 January | 0 | 1 or 2 on some days |
| 9 to 20 February | 0 | 39, 33, 37, 64, 76, 68, 71, 54, 81, 45, 55, 48 (671) |
| 21 to 28 February | 2 | 2 to 13 a day |
| 1 to 9 March | 4 | 15, 16, 18, 21, 17, 18, 14, 20, 13 (152) |

The wall of old-book cards he parked as mastered in mid-November falls on **9 to 20 February**, not around 5 March as the brief expected. It is outside the day's set; it waits in Review and Catch-up ([roadmap.md](roadmap.md)). Since prompt 09 it is spread ("The older books' wall, spread", above).

**The hard list**: 62 words (Book 1: 38, Book 2: 18, Book 3: 6). The six Book 3 words are in Lesson 1 and not started; they come first out of the backlog.

**The Up-next list** (`S.pick`): 21 words. It is left in the deck. From v69 it orders only the older books' new words; a term word comes when its set opens.

**The crash course**: Book 1 Lesson 11 to Book 2 Lesson 15, 850 words, 168 sorted (★ wrote it 116, read it 24, kind of read 4, learned a bit 9, don’t know 13, barely read 2), 682 to go.

## Before and after, every Book 3 word

What the move to the ladder does to his deck, from the same backup (`node tools/term_sim.mjs migrate --deck FILE`). "Due at once" means the new due day is already behind 10 December, so the word is in the first day's set. A word marked "!" is on the hard list. A word that was not started is not started afterwards either: the move gives it nothing, and the schedule brings it in.

**Book 3 Lesson 1**: 53 words, 13 started, 40 not started.

| Word | Set | Before | After |
|---|---|---|---|
| 開學 | 1 | ✓ know, marked 2026-12-01, due 2026-12-22 | rung 4 (3 d), due 2026-12-04 · due at once |
| 班 | 1 | ✓ know, marked 2026-12-01, due 2026-12-22 | rung 4 (3 d), due 2026-12-04 · due at once |
| 新生 | 1 | ✓ know, marked 2026-12-01, due 2026-12-21 | rung 4 (3 d), due 2026-12-04 · due at once |
| 口試 | 1 | ✓ know, marked 2026-12-02, due 2026-12-23 | rung 4 (3 d), due 2026-12-05 · due at once |
| 以外 | 1 | ★ mastered, marked 2026-12-02, due 2027-03-04 | rung 6 (14 d), due 2026-12-16 |
| 口頭 | 1 | ✓ know, marked 2026-12-02, due 2026-12-23 | rung 4 (3 d), due 2026-12-05 · due at once |
| 清楚 | 1 | ✓ know, marked 2026-12-01, due 2026-12-21 | rung 4 (3 d), due 2026-12-04 · due at once |
| 位子 | 1 | ✓ know, marked 2026-12-01, due 2026-12-23 | rung 4 (3 d), due 2026-12-04 · due at once |
| 分 | 1 | ★ mastered, marked 2026-12-01, due 2027-02-28 | rung 6 (14 d), due 2026-12-15 |
| 行 | 1 | ★ mastered, marked 2026-12-01, due 2027-02-25 | rung 6 (14 d), due 2026-12-15 |
| 原來 | 1 | ✓ know, marked 2026-12-01, due 2026-12-23 | rung 4 (3 d), due 2026-12-04 · due at once |
| 事 | 1 | ✓ know, marked 2026-12-01, due 2026-12-22 | rung 4 (3 d), due 2026-12-04 · due at once |
| 不管 | 2 | ✓ know, marked 2026-12-03, due 2026-12-25 | rung 4 (3 d), due 2026-12-06 · due at once |

Not started, before and after (40): 生詞一 嚴 筆試 報告! 壓力 說明 旁聽 羨慕! 休學 用功 轉! 會計 熱門 熬夜! 當 恐怕 口才 遲到! 差一點 這樣下去 沒辦法 · 生詞二 獨生女 私立 理想 合 痛苦 科系 放棄 反對! 個性 活潑 外語 擔心 填 表 辦 手續 申請 成績單 考上 推薦信

**Book 3 Lesson 2**: 56 words, 0 started, 56 not started.

Not started, before and after (56): 生詞一 起 外套 一般 商品 折扣 省 牌子 品質 選擇 樣子 摸 店員 短 羊毛 暖和 打折 原價 刷卡 現金 麻煩 簽名 破洞 發票 弄 退 換 店長 週年慶 一般來說 試穿 打完折 弄丟 · 生詞二 購物 糾紛 電信 門市 居留證 月租型 帳單 並 包括 解釋 顧客 尤其 騙 頓 辦法 自動 關機 修理 繳費 預付卡 換成 吃到飽 嚇一跳 客服中心

**Book 3 Lesson 3**: 72 words, 0 started, 72 not started.

Not started, before and after (72): 生詞一 空氣 影響 穩定 幸虧 躲 度 溫度 零下 感覺 實際 難怪 季節 火鍋 海鮮 新鮮 櫻花 變化 氣溫 差 幾乎 乾 發霉 除濕機 雨季 涼快 潮濕 悶 冷氣 荷蘭 出大太陽 颳風 受到 受不了 餓死了 後母臉 · 生詞二 祖先 移民 當中 根據 農曆 農業 農人 難得 祭祖 拜 神 拜拜 蚊蟲 戴 香包 掛 瘟疫 做法 多少 作用 迷信 收成 民族 月亮 圓 社會 團聚 月餅 柚子 故事 溫馨 端午節 中秋節 雄黃酒 古時候 趕走 過節

**Book 3 Lesson 4**: 64 words, 0 started, 64 not started.

Not started, before and after (64): 生詞一 愛 人情味 放 天燈 願望 訊號 元宵 牆 耐心 感動 擔仔麵 招牌 當地 賺 而 交 理想 剛剛 改天 無聊 東區 煙火 跨年 種類 價錢 感覺 雞排 口 紅茶 平溪 元宵節 孔廟 校外教學 碰到 水煎包 · 生詞二 同事 美食 上 泡 錯過 營業 夜景 古老 古蹟 重視 歷史 風俗 習慣 道地 粥 講究 頓 速度 窄 街道 蓋 待 欣賞 美麗 鈴木 赤崁樓 留下來 木造 非去不可

## What to expect each day

The term played forward from 31 December by the app's own rules, on a copy of his backup of that day, for a learner who does every day's whole set and writes every word right (`node tools/term_sim.mjs forecast --deck FILE`). All twelve lessons with their real words since v106: 70, 67, 83 and 84 to write in Lessons 9 to 12, where the forecast before this one had guessed 68 each. "Moved on" is what went over the ceiling of 100 and rolled to the next day.

| | As it is: the sweep ends on 12 February | If it still ended on the 14th |
|---|---|---|
| Writes in 58 days | 5037 | 5040 |
| Most in a day | 107 on 12 February, 105 on the 7th | 140 on 14 February, 122 on the 13th |
| Days at 90 or more | 36 | 33 |
| Days with something moved on | 24 | 26 |
| A middle day | 97 | 96 |

**Why the 春假 sweep ends two days sooner (v106).** Lesson 11's two sets open on 12 and 13 February, 83 new words by the 14th, and the sweep raises the ceiling for its own words. With it over on the 12th, the 13th holds 66 writes and the 14th 87. **What moves:** the words the sweep would have written on the last two days are spread over the ten before, 3 to 20 more a day from 3 to 12 February. Every started word of Lessons 1 to 10 is still written once, and a hard one twice.

**The days at the ceiling:** 31 December to 4 January and the 6th (he starts 67 writes behind), 13 January, **16 to 30 January without a break** (Lessons 8, 9 and 10 open one on top of the other; up to 94 writes move on a day), and 22 and 23 February. On every one of those days the words with a 聽寫 the next morning are in the set first and are never what moves on; what moves is the older lessons' spaced writes, by a day or two. A real term has misses and skipped days, which add writes; the ceiling holds whatever happens.

| Day | Writes | of them new | Moved on | Writes with the sweep to 14 February | In class |
|---|---|---|---|---|---|
| Thu 12-31 | 100 |  | 67 |  | workbook L5 |
| Fri 01-01 | 100 |  | 73 |  |  |
| Sat 01-02 | 100 | 16 | 43 |  |  |
| Sun 01-03 | 100 | 32 | 39 |  |  |
| Mon 01-04 | 100 | 17 | 14 |  | test L5 |
| Tue 01-05 | 90 |  |  |  | 聽寫 1 L6 |
| Wed 01-06 | 100 |  | 6 |  | 聽寫 2 L6 |
| Thu 01-07 | 70 | 8 |  |  | workbook L6 |
| Fri 01-08 | 71 | 6 |  |  | test L6 |
| Sat 01-09 | 77 | 20 |  |  |  |
| Sun 01-10 | 88 | 37 |  |  |  |
| Mon 01-11 | 81 | 16 |  |  |  |
| Tue 01-12 | 96 |  |  |  | 聽寫 1 L7 |
| Wed 01-13 | 100 |  | 8 |  | 聽寫 2 L7 |
| Thu 01-14 | 34 |  |  |  | workbook L7 |
| Fri 01-15 | 59 | 18 |  |  | test L7 |
| Sat 01-16 | 100 | 42 | 38 |  |  |
| Sun 01-17 | 100 | 23 | 54 |  |  |
| Mon 01-18 | 100 |  | 66 |  | 聽寫 1 L8 |
| Tue 01-19 | 100 | 15 | 65 |  | 聽寫 2 L8 |
| Wed 01-20 | 100 | 15 | 18 |  | workbook L8 |
| Thu 01-21 | 100 |  | 13 |  | test L8 |
| Fri 01-22 | 100 | 20 | 68 |  | 聽寫 1 L9 |
| Sat 01-23 | 100 | 20 | 94 |  |  |
| Sun 01-24 | 100 |  | 50 |  |  |
| Mon 01-25 | 100 | 17 | 44 |  | 聽寫 2 L9 |
| Tue 01-26 | 100 | 33 | 29 |  | workbook L9 |
| Wed 01-27 | 100 | 17 | 29 |  | test L9 |
| Thu 01-28 | 100 |  | 49 |  | 聽寫 1 L10 |
| Fri 01-29 | 100 |  | 88 |  | 聽寫 2 L10 |
| Sat 01-30 | 100 |  | 28 |  |  |
| Sun 01-31 | 45 |  |  |  |  |
| Mon 02-01 | 70 | 15 |  |  | workbook L10 |
| Tue 02-02 | 78 | 11 |  |  | test L10 |
| Wed 02-03 | 75 | 12 |  | 65 |  |
| Thu 02-04 | 99 | 8 |  | 88 |  |
| Fri 02-05 | 98 | 9 |  | 87 |  |
| Sat 02-06 | 94 | 6 |  | 83 |  |
| Sun 02-07 | 105 | 4 |  | 93 |  |
| Mon 02-08 | 97 | 3 |  | 94 |  |
| Tue 02-09 | 94 | 3 |  | 74 |  |
| Wed 02-10 | 84 |  |  | 73 |  |
| Thu 02-11 | 82 |  |  | 71 |  |
| Fri 02-12 | 107 | 21 |  | 99 |  |
| Sat 02-13 | 66 | 41 |  | 122 |  |
| Sun 02-14 | 87 | 21 |  | 140 |  |
| Mon 02-15 | 97 |  |  | 99 | 聽寫 1 L11 |
| Tue 02-16 | 78 |  |  | 75 | 聽寫 2 L11 |
| Wed 02-17 | 29 |  |  |  | workbook L11 |
| Thu 02-18 | 50 |  |  |  | test L11 |
| Fri 02-19 | 88 | 21 |  |  |  |
| Sat 02-20 | 88 | 42 |  |  |  |
| Sun 02-21 | 91 | 21 |  | 89 |  |
| Mon 02-22 | 100 |  | 20 |  | 聽寫 1 L12 |
| Tue 02-23 | 100 |  | 13 |  | 聽寫 2 L12 |
| Wed 02-24 | 34 |  |  | 36 | workbook L12 |
| Thu 02-25 | 42 |  |  |  | test L12 |
| Fri 02-26 | 93 |  |  | 96 |  |

**Lesson 5's first days, on the same copy** (opened in the app itself, the sitting done through its own buttons, each card compared with the backup file before and after):

| Day | The set | Of Lesson 5 |
|---|---|---|
| Sat 26 Dec | 100 writes, 74 moved on | 生詞一 opens: 17 of its 33 words are new |
| Sun 27 Dec | 100, 61 moved on | the other 16 of 生詞一 and 18 of 生詞二 are new; yesterday's 17 are written again |
| Mon 28 Dec | 100, 58 moved on | the eve of 聽寫 1: all 33 words of 生詞一 once; the other 17 of 生詞二 are new |
| Tue 29 Dec | | the eve of 聽寫 2: all 35 words of 生詞二 once |

These rows are with nothing written on the 25th after his midday backup, which is why more moves on than in the forecast below, where the 25th's hundred are done. Opened for the first time on the 27th instead, the set holds all 33 words of 生詞一 and 18 of 生詞二 as new, and by the 29th all 68 have been started. Nothing of Lessons 6 to 8 is asked for before 2 January, when Lesson 6's first set opens.

(Those rows are from v79, on his backup of 25 December.)

## Done when

The brief's list for v69, and where each stands.

| | Stands |
|---|---|
| A harness scenario walks a term on the real 進度表 | `term` in `tools/snap/scenarios.mjs`: a pre-v69 deck from 29 November, at phone, iPad on its side and iPad upright. Each step checks itself and throws if a rule does not hold. |
| … a set opens three days before its 聽寫, new words half and half | Monday 30 November: 16 new, half of 生詞一's 32. Tuesday: 16 due and 27 new (the other half and the first of 生詞二). |
| … the eve pass | Wednesday 2 December: all 32 words of 生詞一 once. |
| … a miss drops to the first rung and returns in the sitting | 私立 missed: rung 1, asked twice more until written right, the repeat moving nothing. |
| … ✓ on three days reaches the 3-day rung | 開學 written on 1, 2 and 3 December: rung 4, due 6 December. |
| … skipped days come back as one day under the ceiling | Four days skipped: 9 December's set is 85, no word twice, and Today says how long ago that was (until v92; since then it says nothing of days away). Ten more days, none over 100 (15 and 16 December at 100, with 12 and 16 moved on). |
| … flattening | A write due 26 December, a day already full in the test, is put on the 27th. |
| … Lesson 1 is still written when class is on Lesson 3 | By 19 December the live lesson is Lesson 4, and Lesson 1 words have been written 64 times since class reached Lesson 3. |
| … the migration | `term-migrate`: only the Book 3 write cards change, 2295 other cards identical, the flag set once, the copy of the old deck not overwritten on a second start. `term-real` (a copy of his deck, run by hand with `ZIKA_DECK`): every other card untouched, 1844 cards. |
| This note holds the expected writes and new words per day to 26 February | Above. |
| Today at phone, iPad upright and iPad on its side shows the five blocks and one filled button | Checked in the `term` scenario at all three sizes, and looked at in the pictures. The first build did not fit on the iPad on its side with three dated things ahead (the checker found it); since then Coming up and Today's set stand side by side on a screen 900 wide or more. Measured on the copy of his deck at 1180 × 796: the term block ends at 694 (746 with the backup banner), one filled button, nothing sideways at any of the three sizes. The answer side of all 245 Book 3 words fits there too, with and without the banner (tallest: 743 on a new word, 730 on a write). |
| Release check, snap check, the checker's PASS | See [handoff.md](handoff.md) for the state at the end of the session. |
| Feature map and architecture notes updated | [feature-map.md](feature-map.md), [architecture.md](architecture.md), [decisions.md](decisions.md). |

## Done when (v70)

| | Stands |
|---|---|
| A harness scenario shows a drill write removing a word from the day's set and moving its rung once | `one-record`, at phone, iPad on its side and iPad upright: 開學 (not started) written ✓ in the 聽寫 drill → rung 4, due 4 December, out of the set (43 left → 42); a second drill ✓, a rehearsal ✓ and a ~ change nothing; a later ✗ drops it to rung 1 and into the day's misses. Next day 私立 (due, rung 1) written ✓ in the drill → rung 2, out of the set; a second ✓ changes nothing. |
| The old-book cap holds across a simulated March | Same scenario: every day from 1 to 31 March the older books served 15 cards, never more. On his deck's copy, the table above. |
| Every tab opens on the described state at three sizes | Same scenario: Review done shows the three offers; Drill shows four tiles on the lesson with the nearest test (Book 3 Lesson 1); Grammar opens on the class lesson; Brain on Book 3; the Library's term rows show their rungs and next write day, the lesson header its dates and "聽寫 rehearsal"; Catch-up the older books and the ladder intake; Settings → Card strategy its three lines. |
| Release check, snap check, the checker's PASS | See [handoff.md](handoff.md). |

## What is approximate, and what nobody has tested

- **What his time gets him** (the line under the next 聽寫) plays the days forward by the app's own rules with every word written right at his pace (`sdPlay`). It is a guess until ten new characters are timed, and says so; misses make it later than it says.
- **The clock** measures touches, not the pen: ten minutes of silence on a new word and three on another card count as study unless he says otherwise.
- **"Ready" for a test** means the last write was right and the word has been written on two different days. It is a count, not a prediction of his mark.
- **A day with a stub for a bar** was studied before the clock was kept (the day's tally knows it, not how long).
- **The forecast** assumes every word is written right. It shows the shape of the load, not his real count.
- **The split number** in Settings → Term schedule counts every word of the lesson in the book's order, names of people included, while the set sizes beside it ("32 + 21 words") leave the names out, as his settings do. Lesson 1 reads 35 and 32 for that reason.
- **Every lesson of the 進度表 has its words since v106.** The rule for one that has none (dates and no words, "not in the app yet") is still in the code: it is what a new book will need.
- **A device still on v68** that takes a deck v69 has saved will run FSRS on a Book 3 card and leave the ladder's record on it stale. Every device takes the release the next time it is opened online; open all three once after the push before studying on any of them.
- **A device still on v78** that takes a deck v79 has saved keeps every card of Lessons 5 to 8 as it is and sends it back unchanged (tested both ways in the harness, on a copy of his backup). It does not know those words, so it does not count them in the day's hundred and offers more of the older lessons' writes that day. It mends itself the next time that device is opened online.
- **Not tested**: real Safari, an iPhone, an iPad, touch (the swipe in the sitting is wired and was not tried by hand), sound by ear, the room sync between two devices on v69 with a term in the deck.

## The tools

- `node tools/term_sim.mjs selftest`: the rules on small made-up terms. The release check runs it.
- `node tools/term_sim.mjs audit | migrate | forecast | oldcap | spread --deck FILE`: the tables in this note, from a backup file. They only read. `spread --day YYYY-MM-DD` fails if anything but an older-book card's due day would change, a day is over the number, a card lands in a sweep, a second run would move a card, or the day's set would differ.
- `node tools/snap.mjs run --only taps-again` (v98): Learn again and Start over by taps, on the phone, the iPad on its side and upright, with the cards compared before and after; `node tools/devices.mjs --only "Start over"` and `--only 聽寫`: the same on three devices. The rules of a round are in `term_sim.mjs selftest`.
- `node tools/snap.mjs run --only term-lesson-5`: Lesson 5 on the real 進度表 from 26 December to its test on 4 January, with a throw where a rule does not hold; `--only lessons-5-8` opens every place a lesson shows on Lessons 5 and 8, and `book-3-fit` holds the answer side of each word of Book 3 to 1180 × 796 (v79).
- `node tools/snap.mjs run --only term`: the scenarios above; `--only one-record` the v70 rules (one record, the front, the rehearsal, the tabs, the cap over a simulated March). `ZIKA_DECK=/path/to/zika-progress.json` adds `term-real`, which shows a real deck's Today, sitting, Library and schedule on this release without touching the file.
