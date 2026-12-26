# Prompt 13 — my pace, my amount, and what I really know

From Thorne, written with his consulting session in the night of 26 to 27 December 2026. A long run, planned at four to five hours: seven releases, in this order. Do what this file says.

**Changed on 26 December, on his word:** it is built in the cloud, on the branch `build/v91-daily-loop`, with his Mac off; and coloured radicals stay ("I feel like colored radicals are fine"), so the lines below that take them away do not hold.

**This is the full and final version.** It replaces the first Prompt 13 and the short word-order prompt of 26 December. If you already started on either, keep every release that has its PASS, check it against this file, and go on from there. The live app is v90.

Read CLAUDE.md, docs/handoff.md, docs/term-system.md and the "Known and left" list in docs/roadmap.md first. Same rules as always: decide and act, write decisions down, one commit a release, the checker's PASS on the exact files, never touch my real deck, the sync room or a device. **Push nothing without my yes.** The Mac was overloaded today: one browser job at a time, and close every test browser you open. Leave the audio files alone: they belong to the Kate window.

**Release 1 is urgent.** My first Lesson 5 聽寫 is Tuesday 29 December. When Release 1 has its PASS, tell me "Release 1 is ready to push" at once, then carry on with Release 2 without waiting. Seven releases may not fit in one run. They are in order of worth, so stop between releases, never in the middle of one.

## WHAT I WANT, IN MY WORDS

1. **It is up to me how much I do each day.** Opening the app to 100 words is overwhelming.
2. **Track my study time and my pace**, so it can be analysed later. With harder characters it can take me an hour and a half just to begin learning 15.
3. **Review the past lessons of Book 3 alongside the new characters**, in a separate refresher: flashcards, pinyin, a little spaced repetition.
4. **Rethink what "knowing" a character means.** I can fully know one for a week, and two weeks later, with no review, it is gone.
5. **Show me my progress**: what I have got through, in each kind of work, and what has really stuck.
6. **As sleek and as efficient as possible**, and some new, different features. I did not want the stripped-down four-tab redesign: that was too simple.

## WHAT THE APP DOES TODAY

My consulting session read my last backup and the code, and ran the app's own rules on a copy.

- From 12 to 25 December I wrote on 9 days out of 14, 214 words in all. **I never finished the day's set.** It asked for 100.
- **At 24 or even 40 writes a day, with today's order, I reach Tuesday with 0 to 8 of the 33 words of 生詞一 written.** With the nearest 聽寫 first, all 33 are written at least once at either pace.
- Of those 33 words, **22 are made only of characters from earlier lessons. Only 12 characters are new.** The app never says so.
- It guesses 40 seconds for a new word. My own figure is about **6 minutes for a new character**.
- **Its timer stops counting after two minutes without a touch.** I learn on paper, so most of that hour and a half is thrown away as "time away".
- **688 words carry a "mastered" mark for writing. 669 of them rest on a single mark, with no test since.**
- Book 3 Lessons 1 to 4 hold 245 words. 121 were never written in the app, 111 were last written a week ago or more, and **not one has a reading review on record.**
- There is no record of me using 句子, 聽力 or 短文.

## DO NOT

- No new look: the tabs, the colours and the fonts stay. Today, Review, Brain → Progress and the words for how well I know something change as this file says. Sleek here means fewer taps, fewer numbers and less waiting (Release 7), not a restyle.
- No change to the ladder's waits or to how sync works.
- No new scheduling algorithm. The newer FSRS versions only predict a little better on very large decks. The one we have is enough for the Refresh.
- No chat inside the app, no API key, no server, no spending. The backend, other users and Lessons 9 to 12 stay parked. I send photos of 9 to 12 later.
- No textbook dialogues, readings, example sentences or photos in the repository.

---

## RELEASE 1 — ready for Tuesday

### 1a. The nearest 聽寫 comes first

If this was already built from the short prompt of 26 December, check it against these rules and go on.

Take the nearest dated 聽寫 or test. The sitting asks, in this order:

1. If it is **tomorrow**: its words never written yet (each shown, then written from memory).
2. Its words that are due, those first written in the last three days first.
3. Its new words for today. Mix the showing and the writing: after about five new words, ask for those five from memory, so a sitting never ends with thirty words shown and none written.
4. The next dated set, the same way.
5. Everything else that is due. Then the misses again, as now.

- Order only: the plan's words, their number and their dates are the same as before.
- Check that the ceiling already works the same way: when a day is over it, older words move to tomorrow before a word of the nearest 聽寫 does.
- Put two cases in the term self-test, both with about 120 overdue words of Lessons 1 to 4: a learner who stops after 24 writes a day, starting on 26 December, and one who only starts on 27 December. Both have written all 33 words of Lesson 5 生詞一 at least once by the end of the 28th. (My session tried both with the app's own rules on a made-up deck. In today's order the answer is 0 of 33, in both cases.)
- I may have set **Most writes in a day** to 40 to get through this weekend. The order must be right at 40 and at 100.
- Show me, on a copy of my backup, the first ten words before and after.

### 1b. Taiwan's stroke order

**The strokes we show follow mainland China's order. I am graded on writing in Taiwan.** Hanzi Writer's data is Make Me a Hanzi. Compared with the Ministry of Education's data, 112 of our 1,151 characters have a different number of strokes, and by my session's estimate about 109 more have a different order. Checked by eye: 成 馬 必 出 重 情 動 感 花 迎. In Lesson 5 alone it is about 28 characters of 132.

- The source is the npm package `taiwan-strokes` 1.0.0 (`npm pack taiwan-strokes`): the Ministry's 6,063 characters, already in Hanzi Writer's format. It covers all our characters but 曬, and includes 嚐, 汙 and 崁, which we lack today.
- Replace `assets/strokes.json` with those characters **unchanged**, keep our present data for 曬, and say so in docs/content.md. The file grows from 3.4 to about 5.6 MB: load it when needed, as now. Bump its `?v=` in js/chars.js and sw.js. Teach tools/add_characters.py the new source.
- The new data has no `radStrokes`, so the radical can no longer be coloured. Remove that colour and its caption. Do not add the field: the licence forbids changing the data.
- The fallback to `hanzi-writer-data` on the web would bring mainland order back. Point it at `taiwan-strokes` and show nothing when a character is missing there.
- Licence: CC BY-NC-ND 3.0 Taiwan. Credit 中華民國教育部《國字標準字體筆順學習網》 with its address in Settings, where the app's other sources are named, and in the README. Write in docs/multi-user.md: **non-commercial only; before anyone pays for this app, get the Ministry's written permission or replace the data.**
- Note for a decision: the Ministry's shapes differ a little from the font on the card in some characters. List the ones where a learner would notice.

### 1c. Stop throwing my time away

While a new word is being learned, count up to 10 minutes of silence as study. On any other card, 3 minutes. Release 2 finishes the job.

---

## RELEASE 2 — my day, my amount

**The rule: the app never sets an amount and never shows a debt.** The plan still works out quietly what should come next. I decide when to stop, and stopping is always fine.

### 2a. Today

- **First, the next 聽寫, not the queue.** "聽寫 1 · Lesson 5 · Tuesday", a bar over its own words ("9 of 33 ready"), and what is really in it: "12 new characters · 22 words made of characters you have met".
- **One button, Start, with my last choice on it**: "Start · 30 minutes". A small **change** beside it: 10, 20, 30, 45 or 60 minutes; or 5, 10 or 15 new characters; or **Until I stop**. My choice is remembered.
- **My study, one line**: "Today 35 min · this week 4 h 10 · studied 9 of the last 14 days".
- **The ceiling goes out of sight.** "Most writes in a day" leaves Settings and the plan uses 100 inside, whatever number is stored: my amount is now the time I choose, and a low ceiling would hide words from Everything waiting. Keep the rule that a word is never lost.
- **Gone from Today, Review and the tab's badge**: the day's total, the ring that counts toward it, "N to write", "N moved to tomorrow", "Yesterday 10 of 84, the 74 left come back", "part done", "missed", and the streak of finished days. The 14-day strip becomes minutes a day: a taller bar is a longer day, an empty day is just empty.
- For the day I ask, one line in the fold at the bottom: **Everything waiting**.

### 2b. A session

- New characters come five at a time: learn five, then write those five from memory, then the next five. Mix hard ones with easy ones, so there are never five hard ones in a row.
- **Hard characters get their own pace.** Hard means 15 strokes or more, or a part I have never met. They come three at a time. Before I write one, show its parts and which of them I already know from another word, from the breakdown we have: known parts plain, the new one marked. Then, on paper until the pad of Release 5 exists: trace it once, cover it, write it from memory, and write it again a few words later. No timer in sight while I learn one.
- When the time or the number I chose is reached, let me finish the word I am on, then show what I did: "32 minutes · 6 new characters · 14 words written · 生詞一 went from 9 to 15 ready". Two buttons: **Keep going** and **Done**. No target beside it and nothing left undone.
- Leaving early shows the same screen, in the same tone.

### 2c. My pace

- Measure by **new character**, not by word. Keep three kinds apart: learning a new character, a new word made of characters I have met, and writing a word I already know.
- Until ten new characters are timed, start from my own figure of 6 minutes each, not the present guess. Say "a guess so far".
- Show it by difficulty once there is enough: "about 4 minutes under 10 strokes, 8 minutes at 15 or more". Stroke counts are Taiwan's, from Release 1.
- **What my time gets me**, under the next 聽寫, as a fact and never as an order: "About 1 h 10 more at your pace. 30 minutes a day gets you to 26 of 33 by Tuesday." (The numbers are only an example.)

### 2d. The timer, done properly

- A session's clock runs while I study, on screen or on paper, with **Pause** in reach.
- After a longer silence, ask once when I come back: "Were you still studying? **Count 14 minutes** · **Leave it out**".
- **+ Time on paper**: add minutes by hand for study outside the app, with the lesson and a word on what it was. Keep it apart, so it never changes my pace.

### 2e. The record, for later analysis

- **Every answer**: when, which word, what kind (learn, write, read, listen, sentence), the grade, the seconds it took, paper or screen, and the days since I last got it right. **Every session**: start, end, minutes studied, what I had chosen, new characters, answers, device.
- Store it small, by day, inside the deck, so sync and the backup carry it. My consulting session reads the backup for the analysis. Write how big it gets in a full term.
- Settings → Backup: **Export study data**, two CSV files, sessions and answers. Explain each column in docs/study-data.md.
- Brain → Progress gets **My study**: minutes a day over 30 days, where the time went (new characters, writing, Refresh, listening and sentences, paper), new characters a week, my pace over time, and the characters that cost me the most minutes. After 20 sessions, also the time of day I do best. One screen, details behind a tap.
- The nightly digest (`tmDigest`) keeps its old fields and gains minutes and new characters.

### 2f. What waited for a finished day

Class words, the Core 1000 and the crash course's words only come in when the day's set is finished. I never finish it, so they never come. Find everything that waits on that. Offer it at the end of a session with one tap, and never bring it in by itself.

New saved fields, here and below, need a migration flag, a merge rule in js/merge.js, a place in the backup, and a run of tools/devices.mjs and tools/days.mjs. The harness will differ a lot on Today and Review: read every difference.

---

## RELEASE 3 — what I really know, and the Refresh

### 3a. Knowing has a length

Track two things for each word, never mixed: **Read** (I see it and know the sound and the meaning) and **Write** (I hear it and write it).

**The level is the longest gap after which I still got it right, with no help.**

| Level | What it proves |
|---|---|
| New | not started |
| Just learned | right, but never after a gap of 3 days or more |
| 3 days | still right after 3 days |
| 1 week | still right after 7 days |
| 2 weeks | still right after 14 days |
| 1 month | still right after 28 days. **The only level that may be called solid** |

**Beside it, how it is now:**

- **Fresh**: the time since I last got it right is no longer than the gap I have proved.
- **Fading**: it is longer. This happens by itself, with no answer from me.
- **Slipped**: my last answer was wrong. The level goes back to Just learned and keeps a note, "best: 2 weeks".

So a word I knew for a week and left alone for two reads "Write: 1 week, fading". That is exactly what happens to me.

- **A mark I made by hand is not proof.** It reads "you said you know it · not tested", in a colour of its own, and never counts as solid. A ★ in the crash course was one real write: it counts as one right answer on that day, no more. The word "mastered" goes.
- One function works this out, and everything uses it: Brain's bars and wall, the Library's rows, the dictionary's line, the word's sheet. The time-lapse keeps its recorded days as they are.
- "Ready" for a 聽寫 now also means fresh.
- Work out the old words from real answers only. Where the record does not show the gap, take the lower level. Show me the count of words at each level before and after, on a copy of my backup.

### 3b. What has stuck: my progress

The top of Brain → Progress, in place of the bar for Book 3. One screen.

- **One row a lesson, Book 3 Lesson 1 to now**, with two thin bars, Read and Write, cut by level from "just learned" to "1 month". Fading words are shown in the same colour, paler. Hand marks are in a colour of their own. A tap opens the lesson's words in that order, weakest first, with a button to refresh them.
- **One headline number: words proved for 2 weeks or more**, Read and Write apart. It only grows by proof, so it is the one worth watching. Beside it, how many have faded.
- **This week**, one line, also on Today from Sunday noon to Monday noon: "4 h 10 studied · 11 new characters · 23 words reached 1 week · 6 slipped". Facts, no praise and no target.
- A word that reaches 2 weeks or 1 month says so once, quietly, on the screen at the end of the session.

### 3c. Refresh

A section of its own in Review, beside Write, for **Book 3 so far**: every lesson whose 聽寫 has passed.

- **Flashcards, about 8 seconds each, no writing.** Two kinds, mixed: *see it* (the characters; I say the sound and the meaning) and *hear it* (Kate's voice only; I say the meaning). Turn it over, then one of three: **Knew it · Wrong sound or tone · Didn't know**.
- **Type the pinyin**, a switch: I type `li3xiang3` and the app checks sounds and tones, says which one was off, and grades it for me. Taiwan readings, as the course has them.
- **A little spaced repetition**: use the reading cards and the scheduler already in the app, which the term's words have not used since v69. Order: slipped, then the most faded, then never tested, with the lessons mixed together. Until a word has held for two weeks it never waits longer than 14 days. After that, never longer than 28.
- Choose **All of Book 3**, one lesson, or **Fading only**. The amount is mine, as everywhere: 5 minutes, 10 minutes, or until I stop. Say how many are fading. Never say "overdue".
- The answer side is plain: characters, pinyin in tone colours, meaning, sound. No stroke animation and no coloured radical here: in a study of 40 learners both made it harder to recognise the character straight afterwards.
- **A word I cannot read, I cannot write**: a "didn't know" puts its writing first in the next Write session. A right answer here never moves the writing ladder and never counts as proof of writing.
- At a guess of 8 seconds a card, all 245 words of Lessons 1 to 4 take about 35 minutes. Ten minutes a day would show me each one about twice a week.

### 3d. New and old together

Start's **change** sheet also asks what: **Both** (the default), **Write only**, **Refresh only**. In Both, about a quarter of the time goes to Refresh, in groups of five cards between the groups of new characters. They are light, and they give my hand a rest.

### 3e. Check the ladder against my memory

Leave its waits alone for now. My study shows how often I am right after 1, 3, 7, 14 and 28 days. When 30 answers exist at a gap and fewer than 8 in 10 are right, tell me in one line and suggest a step in between. Do not change it by yourself.

CLAUDE.md says `rate()` is never called on a term word. Change that rule: only Refresh, and only on the reading card.

---

## RELEASE 4 — the day of a 聽寫

### 4a. Morning look

On the day itself, until noon, Today offers **Morning look · about 5 minutes**: at most 12 words of that set. First the ones never written, slipped or shaky, then the ones written on one day only. It runs as the 聽寫 rehearsal does. If nothing qualifies, say "You are ready" and offer nothing.

### 4b. How did it go?

The most honest grade I get is my teacher's red pen, and the app never hears about it.

- From noon that day until the lesson's test is over, its line on Today becomes **How did 聽寫 1 go?** It opens the set's words. I tap the ones she marked wrong, then **Save**.
- A word marked wrong counts as ✗ (`tmWrite`). The others count as written right that day, once, and count for the level. Undo works.
- Keep the score beside the number that was "ready" that morning. My study shows one small table: 聽寫, ready, right. After three of them, say in one line whether "ready" is too generous.
- The same for the lesson test, for its characters only.
- I did Lesson 4 mostly outside the app. Let me fill in a past 聽寫 the same way, from its lesson in the Library.

---

## RELEASE 5 — the writing pad

Today I write on paper and mark myself. People who mark their own recall are often too kind, even about answers that are plainly wrong. The pad looks at what I wrote, and it times the writing for My pace.

### What I see

- On the question side, a small switch: **Paper · Screen**. Each device remembers it. Paper stays the default.
- **Screen** shows one empty 田字格 box a character, as large as fits: side by side on the iPad, two in a row on the phone for a word of three or four. I write freely with a finger or an Apple Pencil. **No hints, no snapping, no outline and no stroke count while I write.** Below: **Undo stroke**, **Clear**, **Check**.
- After **Check**: my own ink stays. Missing strokes are drawn in red, strokes that do not belong are struck, and one line says what is wrong: "感: one stroke missing", "you wrote 網, this word has 綱", "right, but in Taiwan the vertical comes first".
- The app suggests a grade, already chosen: ✓ when every stroke is there and nothing is extra, ✗ when a stroke is missing, extra or wrong. Stroke order alone never lowers the grade. **One tap changes it, and my word is final.**
- After ✗: the character plays once in Taiwan's order. I trace it once over a faint outline, then write it from memory. It also comes back at the end, as now.
- It works in the day's set, the 聽寫 rehearsal and the mock test. In the last two everything is checked at the end, like the real thing.

### How it checks

`docs/prompts/13-marker.cjs` is a working start and `13-marker-test.cjs` its test. If the two files are not there, write them yourself to this description and test them the same way before you build the screen. The marker compares my strokes with the Ministry's centre lines. It lines the two up, pairs the strokes, then reports missing, extra, wrong length and order.

On 1,150 characters with **simulated** messy handwriting: 99.4% of right characters accepted, every missing stroke caught, 99% of swapped strokes noticed, and the character that was written named correctly 150 times out of 150. **None of this is my real hand.** Three things follow:

- It is weak on pairs that differ only in length or in one stroke poking out: 未末, 己已, 土士, 日曰, 天夫, 午牛. For these, show both characters large and ask me which one I wrote. Look for more such pairs among all the characters in the app.
- When I change its grade, keep that ink on the device (the last 200, not synced), with **Copy for tuning** in Settings. The limits get set from my hand later.
- When unsure, say "not sure" and choose no grade. Never mark me wrong on a doubt.

### Make it feel right

- Pointer events with capture and coalesced points; `touch-action:none` on the boxes only; no text selection, no loupe, no page scroll. Once a Pencil has been used, ignore touches on the boxes, so my palm does nothing.
- Ink follows the pen with no visible delay. Measure it and write the number down.
- A turned iPad, a phone call or a closed app loses at most the word on screen.
- Everything offline. Test in Chrome and in WebKit, with scripted strokes, at every size. Say plainly that a real Pencil and a real finger have not been tested.

---

## RELEASE 6 — my slips, and practice that is offered

Everything here is **offered at the end of a session, one tap, never by itself**.

### 6a. Your slips

- From the pad, keep for each character which strokes I miss and which character I wrote instead. From paper there is only the ✗ I give.
- When there is something to show: **Your slips · up to 5 characters · 2 minutes**. Each one beside the character I mixed it up with, or beside its own usual gap, with the part that differs in colour. Then I write both from memory.
- A character leaves the list after two clean writes on two different days.
- Its dictionary entry says so in one line: "You usually leave out the last dot."

### 6b. Today's words in use

**Two sentences with today's words · 1 minute**: one 填一填, one 聽一聽, from the material we have. Once a day, also one 聽力 item of the lesson.

### 6c. Ask Claude

A quiet text link, **Ask Claude ↗**, on a word's entry, a grammar card, and the answer side of 句型 and 句子. It opens `https://claude.ai/new?q=…` in a new tab with the question written out, and I press send myself. It uses my own Claude plan: no key, no cost.

- The question holds the word or pattern, its pinyin and meaning, the book and lesson, and what I answered if I was wrong. Then this: "I study 當代中文課程 at NTNU in Taipei. Use traditional characters and Taiwan usage. Give two or three common example sentences first, then the idea in plain words, then the short pattern, then the mistake I am likely to make. Use words from my lessons, and give pinyin and meaning for any that are not."
- Nothing about my deck, my scores or my name goes into the address.
- Claude does not document this web address, only the desktop one. So put **Copy the question** beside it, for the day it stops working.

---

## RELEASE 7 — sleek and fast

My rule for sleek: **nothing between me and the next word.** Measure and count first, on copies, at phone and iPad size, and write down before and after.

### 7a. Fewer taps

- From opening the app: one tap to the first word of a session, two to a Refresh, two to the next 聽寫's rehearsal. Count the taps for everything I do daily and cut the ones over.
- After a session closed half way, Start says **Carry on** and goes straight to the next word.
- Any list with books opens at the book my class is in.

### 7b. Fewer numbers

- One number a screen that matters, the rest behind a tap. Today (v90) says the same count three times: on the badge, in the ring and in the line beside it.
- **In a session on the phone, the header, the tabs and the banner step aside by themselves**, as the "focus" link does now. Only the word, a thin line of progress, Pause and a way out. The iPad keeps its tabs.
- The backup banner sits on top of every tab. Show it on Today only, on one line.
- One filled button a screen. My words shows two in some states, and so may Today.

### 7c. Fast

- With the CPU slowed four times: opening to Today drawn, Today to the first word, a grade to the next word. Fix only what is slower than 1 second, 1 second and 100 ms.
- Load the next word's strokes and sound while I am still on this one, so an answer never appears in pieces.
- Large files (strokes, usage phrases, study records) load when their screen needs them, never before the first word.

### 7d. Small repairs

- Small grey text in the light theme (`--mut2`) and white on the accent at night: up to 4.5 to 1.
- Restart in the crash course uses the browser's box: use the app's own sheet.
- On the phone a long meaning hides the lesson chip in a Library search.
- Motion of 200 ms at most, and none when the device asks for less.

Look at every screen before and after, side by side. If one does not look clearly calmer, put it back.

---

## AT THE END

One short report, no jargon: each release and its version number, what was tested and how, what was not, what waits on me. Then the order to push in. Update the feature map, the roadmap, the decisions, docs/term-system.md and docs/prompts/README.md. Stop there and add nothing else.

## WHERE THE REASONS COME FROM

- A streak that needs one lesson instead of the whole daily goal: Duolingo had over 40% more learners on streaks of 7 days or more, though fewer reached their daily goal: blog.duolingo.com/improving-the-streak
- The longer something must last, the longer the gaps between reviews should be: Cepeda and others 2008; Küpper-Tetzel and others 2014
- Getting it right again on several later days matters more than extra practice on the first: Rawson, Dunlosky and Sciartelli 2013; Vaughn, Dunlosky and Rawson 2016. In one lab study, a week later: 68% after three spaced sessions, 26% after the same three in one sitting (review: Rawson and Dunlosky 2022)
- Coloured radicals and stroke animations made immediate recognition worse, with no difference a week later: Hou and Jiang 2022 (40 learners)
- People are too kind when they mark their own recall: Rawson and Dunlosky 2007; Dunlosky, Hartwig and Rawson 2011
- Mixing lessons helps to tell similar things apart: Rohrer 2012
- Writing by hand and knowing a character's shape: Guan and others 2011; Xu, Chang and Zhang 2013
- Stroke order and writing accuracy: Sun, Wang and Yu 2024
- Mixed-up parts are the commonest cause of wrong characters among foreign learners: Deng and Hu 2022
- Look-alikes side by side mostly help: Baxter and others 2021; Li, Shi and Wang 2025; against it, Zhou and Zhuang 2023
- Sleep between two sessions, the reason for the morning look: Mazza and others 2016 (40 people); mixed since, Cousins and others 2021
- Taiwan's stroke data: npmjs.com/package/taiwan-strokes; terms at stroke-order.learningweb.moe.edu.tw/page.jsp?ID=52
