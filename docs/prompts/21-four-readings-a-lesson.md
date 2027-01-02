# Prompt 21: Real reading for every lesson

From Thorne, written with my consulting session on 1 January 2027, after it looked at v114, its stories and tools, and the reading screen of Zhong Chinese, which I also use. This file is `docs/prompts/21-four-readings-a-lesson.md`. My consulting session put it in the main folder; you commit it from your own worktree (below).

**What I want:** take the word list of each lesson in Book 2 and Book 3, and write four or five longer pieces from it: short stories, essays, letters, whatever suits the words. Several paragraphs each. Together they use **every word** and **every grammar point** of the lesson. I read them in the app.

**I have a lot of usage tonight, so go big.** Spend it on the writing and on reading it again with fresh eyes. The screen needs a few good changes, not a rebuild.

## WHAT IS THERE, AND WHAT IS MISSING (counted on v114)

| | Lessons | Words a lesson | Patterns a lesson | Stories now |
|---|---|---|---|---|
| Book 3 | 12 | 56 to 85 | 6 to 9 | 2 each, one paragraph, 141 to 220 characters |
| Book 2 | 15 | 36 to 48 | 2 to 8 | none |

- The two stories of a Book 3 lesson hold between under half and three quarters of its words: 45 of 68 in Lesson 5, 37 of 85 in Lesson 11. The rest I never read in a text.
- One paragraph is over before I am reading. It is a long example, not a story.

**What to take over from Zhong Chinese is how it works, never its texts:** a piece of several short paragraphs made from the lesson's words; one piece in front of me at a time, picked from my current lesson; English paragraph by paragraph beside the Chinese; a tap on a character for its entry; and at the end I say how it went, and the piece comes back. Do not open that site or copy a line, a title or a plot from it. Our tap already says more than theirs, so that stays.

## HOW MUCH

- **Book 3: four new pieces a lesson, 48 in all.** The two short ones stay as they are and where they are, as warm-ups.
- **Book 2: five a lesson, 75 in all.**
- **Length, in characters:** Book 2 Lessons 1 to 5, 220 to 320. Book 2 Lessons 6 to 15, 280 to 400. Book 3, 350 to 500. **Three to six paragraphs each.**

---

## ANOTHER SESSION IS WORKING: PROMPT 17

It was running in the main folder when this was written. So:

1. **Never edit, stage, stash or reset anything in `~/Desktop/zika` itself.** `git fetch`, then make your own folder from the newest **local** `main` and work only there: `git worktree add -b readings .claude/worktrees/readings main`. If it is already there, go on in it. Copy this prompt file into it and commit it with its line in `docs/prompts/README.md`.
2. **Your files:** `tools/content/reading_passages.py`, `tools/content/story-words.txt`, `tools/check_reading.py`, `data/readings.js`, `js/stories.js`, the "Stories" parts of the notes, and your own scenarios in the harness. **Not yours:** grammar, pairs, `gramq`, `js/grammar.js`, `js/know.js`. In shared files (`css/app.css`, `js/boot.js`, `index.html`, `sw.js`, `tools/check.mjs`, the roadmap, the feature map) make small edits under your own heading.
3. **Landing a release.** When one is ready, make the file `~/.cache/zika-land/want-21`. Land only when `git status` in the main folder is clean (this prompt file may lie there untracked) and no commit there is less than five minutes old. Then:
   - `mkdir ~/.cache/zika-land/landing`. If it exists, the other session is landing: wait.
   - Rebase on `main`. For generated files (`data/*.js`, `sw.js`, `index.html`) take `main`'s version, put your own line back where it is needed, and run the tools again. Never merge those by hand.
   - Take the next free version number now, not before. `stamp.mjs`, `check.mjs`, the harness, and a PASS from `verify-app` on these exact files.
   - If the untracked copy of this prompt in the main folder is the same as yours, remove it there. Then `git merge --ff-only readings` in the main folder.
   - Remove `landing` and `want-21`.
   **If the main folder is not clean, do not wait for it.** Commit on your branch and write the next lesson. Several finished parts may land together.
4. At most two browser jobs at a time, on a port of your own.
5. Prompt 17, Release F, item 7 ("Short original essays, one a lesson") is this prompt. Say so in the roadmap, so that it is not built twice.
6. If nothing else is running and `main` is clean, the same rules hold and landing is simply quick.

**Push nothing without my yes.** Never touch my real deck, the sync room or a device.

## START HERE

1. Read CLAUDE.md, docs/handoff.md, docs/content.md ("What may be copied", "Stories"), docs/writers-briefs.md ("Stories"), docs/design.md, `js/stories.js`, `tools/check_reading.py`, and the stories that are there.
2. Keep `~/.cache/zika-readings/progress.md`: one line a lesson, with planned, written, read by the teacher, taps read, landed. **I will paste the same short prompt again when usage is back. Go on from the first line that is not finished.**
3. **Commit each lesson on your branch the moment it is done**, so that a stop costs one lesson at most.

---

## THE WRITING

### One writer a lesson, and a plan first

One writer does all the pieces of a lesson, because the words have to be shared out among them. Up to four lessons at once. Before a line is written, the writer makes a short plan: each piece's kind, its plot in two sentences, and which words and patterns go where.

- **Four different kinds in every lesson:** a story in which something goes wrong or turns; a personal essay with an opinion; something one really reads (a long message to a friend, a letter, a post in a forum, a review, a diary page, a short article); and one free choice. Book 2's fifth is a scene carried by talk.
- **Every word of the lesson** in at least one new piece, and at least half of them in two, in different company. Names of people are left out. 20 to 30 of the lesson's words in a piece is a good density. Above that it starts to read like a list.
- **Every pattern of the lesson** in at least two pieces, in situations where it is really true: 只好 only where there was no other choice. And at least four patterns from earlier lessons in each piece, mostly those that compete with this lesson's.
- **Only characters met by the end of that lesson** (numerals are free). No exceptions, also not with a gloss. If a word of a later lesson can be spelled with characters I know, leave it out as well.
- **If a word fits nowhere, change the plot, not the sentence.** One stiff sentence to get rid of a word is the one thing that makes these worthless.

### What makes it good

- Somebody wants something, and the reader wants to know what happens. Small, real, a little funny.
- Short sentences beside long ones. People talk in 「」. Things have a smell, a price, a time.
- **No moral at the end**, no 從那以後我明白了…, no last paragraph that says what the piece was about. Stop when the story stops.
- A person in Taipei would write it: 捷運, 便當, 機車, 腳踏車, 影片. No 兒 at the end of words, no mainland wording.
- Settings from all over: the MRT, a shared flat, a night market, a golf course, a fishing boat, a kayak on the sea, a kitchen, a clinic, a phone shop, the bus to the mountains. Use the lesson's theme once or twice, not five times.
- **Four or five invented people who come back** through Books 2 and 3, each with a job, a habit and a weakness. Settle them once, before the writers start, with names written in characters met by Book 2 Lesson 1. Not the textbook's people, and nobody I know.
- **No plot twice.** Give each writer the titles and plots of that lesson's stories and listening items, and of what the other writers have planned.

### What stays out

The repository is public. Nothing from the textbook: no dialogue, no reading, no plot, no sentence, not reworded either. Writers work from the word list and the pattern names and do not open the book. Nothing of my own life, family, home town or classmates. No real party, politician or brand in a bad light. In Lessons 11 and 12 stay small and fair, as v109 and v110 did.

### A model of the length and the flow

Book 3 Lesson 5: 367 characters, 30 of its 68 words, and seven of its eight patterns (V滿, 居然, V個不停, V掉, 既然, 再不…就…了, 不如). **Do not put it in the app:** a listening passage of Lesson 5 already has Dad's bell-bottoms. No native speaker has read it, so beat it.

> 上個星期我在家裡找舊衣服，看到一個塞得滿滿的大袋子。打開一看，裡面居然有一條淺藍色的喇叭褲。媽媽笑個不停，她說：「那是你爸爸三十年前最流行的服裝，他一直不想丟掉。」
>
> 吃晚飯的時候，我問爸爸為什麼還留著。他說，年輕的時候他很迷一個樂團，唱歌的人每次都穿喇叭褲。有一年樂團開演唱會，他也買了一條，想穿到現場去。沒想到那天路上塞車，他差一點來不及。到了門口，他才發現那裡擠滿了人，而且有一半的人都穿著一模一樣的褲子！
>
> 「跟那麼多人撞衫，我本來覺得很倒楣。」爸爸說，「可是音樂一開始，大家一起唱，一起跳，整個地方都在震動。大家都那麼興奮，誰還想得起來褲子的事？」
>
> 我說：「既然你那麼喜歡，就再穿一次吧。再不穿，就要發霉了。」爸爸想了想，真的去換了。褲子有一點小，可是他心情很好，在客廳裡跳個不停。媽媽說他落伍了。我倒覺得，買商人推出的新款式，不如穿自己真的喜歡的衣服。
>
> 第二天，我把爸爸的照片寄給朋友。她馬上問我：「好特別！這是當季的嗎？在哪裡買的？」我看著手機，笑了出來。

### Then it is read three times, by others

1. **A teacher in Taipei**, who has not seen the plan, reads every piece aloud in the head and marks: what nobody would say, what was clearly put in for a word, a pattern used where its condition is not true, a wrong measure word, a jump in the story, an English line that says something else. Then answers one question: *would you read this to the end if you did not have to?* If not, it is written again.
2. **The tap reader** goes through what a tap on every piece says, and gives each wrong one a line in `story-words.txt`. Two releases were stopped over this, so do it before `verify-app` does.
3. **A reader of the whole lesson at once:** the same opening twice, the same plot, the same joke, a word that is always used in the same phrase.

Doubts go on `~/Desktop/zika-stories-to-check.txt`, by lesson, the worst first. **Nobody native has read any of it, and the report says so.**

---

## RELEASE A: LESSON 5, AND A SCREEN FOR READING

**First, because I have the Lesson 5 test on Monday 4 January.** It changes nothing in the saved deck, so it may go live before the test, but not on the evening before. If it is not ready by Sunday noon it waits until Monday evening.

**The source and the tool**

- A piece has paragraphs: a line break in `zh` and in `tr`, the same number in both. The old stories stay byte for byte as they are.
- **New pieces go after the old ones.** What I have read is saved by place in the list (`S.read['35:1']`), so an order that changes gives me ticks for things I never read.
- Each piece also carries its kind, the patterns in it with the exact words where each one stands, two questions and a "your turn" line.
- `check_reading.py` fails when: a character or a word comes from a later lesson; a word of the lesson is in none of the new pieces; a pattern is in fewer than two; a pattern's words do not stand in the text; the paragraphs do not match; a piece is too short or too long.
  **Count words as the app cuts them (`rdSegment`), not by looking for the characters:** 下, 過 and 整 stand inside many other words. For a word of one character, a word written like another one, and a verb that comes apart (幫他的忙), the writer names the place and the teacher confirms it.
- `story-words.txt` gets a part `## everywhere` for a piece of two characters or more that always means the same (早就, 看到, 上面), so that it is not written 123 times. A line under a story wins over it.
- **`data/readings.js` is loaded when it is needed**, as `data/sentences.js` is. It is loaded at every start today and will grow more than ten times. Only `js/stories.js` reads it, and `js/boot.js`, `index.html`, `check.mjs` and the harness name it. It must still be there offline.

**The screen**, in `js/stories.js`, changed where it is

1. **Opening Stories shows the next piece of my current lesson**, with its kind and its length, and one button: **Read**. Under it the lesson's list, and the other lessons by book. 27 lessons are too many for one row of buttons.
2. **The text has room:** paragraphs, a comfortable line, the title quiet on top. No pinyin in the text. This lesson's words are underlined, as now. The answer to a tap is in sight at the foot of the screen while I am in the middle of the text. Today it is under the whole text, which a long piece pushes off the screen.
3. **English a paragraph at a time:** a tap on a small mark beside a paragraph shows its English, and one button shows all. Beside the Chinese on the iPad on its side and the Mac, under the paragraph on the phone.
4. **The words of this piece:** a closed line that opens to the lesson's words in it, with pinyin and meaning. For looking before, or after.
5. **Grammar:** a button that colours the places where the lesson's patterns stand. A tap on one says the idea in one plain line, the short pattern, and "its card ›". This is the part I need most.
6. **▶ on each paragraph** and for the whole. In some browsers a long text stops by itself in the device's voice, so send it a sentence at a time. Lesson 5's two old stories must still play in Kate's voice. **Make no new clips.** Checking sound by ear comes later.
7. **At the end:** two questions with four choices, about what happened and why, with wrong answers that come from the text. Then **Your turn**: one line that asks me to say something of my own with one pattern of the piece. Two or three sentences, out loud or on paper, nothing marked, with Ask Claude beside it. Then Done.
8. **Done does not fill my hard list by itself.** In a long text I tap many words only to look. Show the words I tapped, the lesson's own ticked and the others not, and one button. Nothing is added until I press it.

**Content:** Book 3 Lesson 5's four pieces, in full, through all three readers.

**Then stop for a moment and look at it as me:** read one piece from start to end at phone size and on the iPad's side. Fix what is in the way before you write 119 more. Put the brief that worked into `docs/writers-briefs.md` in place of the old one, and write down what a lesson cost in usage, so that you can say how far this night goes.

## RELEASE B: BOOK 3, LESSONS 6, 7 AND 8
Lesson 6 first. Its first 聽寫 is on 5 January and its test on the 8th.

## RELEASE C: BOOK 3, LESSONS 9 TO 12
Lesson 9 opens on 19 January.

## RELEASE D: BOOK 3, LESSONS 1 TO 4
And for the old stories of Lessons 1 to 8, the lines in `story-words.txt` that the roadmap still asks for.

## RELEASE E: A PIECE COMES BACK

After a piece I say how it went, with one tap: **Again**, **Some of it**, **Easily**. It comes back after about 2, 5 or 14 days, and each good reading after that roughly doubles the gap, up to two months. When one is due, Stories offers it before the next new one: "You read this 6 days ago."

- One line on the Stories screen. Nothing on Today, no number, no "overdue", no count of what I have not read.
- It says nothing about how well I know a word. That stays with `js/know.js`.
- **This adds to what is saved.** `S.read['35:1']` is a number, and an older release adds 1 to whatever it finds, so turning it into an object would spoil it on a device that has not updated. Keep the numbers as they are and put the dates beside them. The merge takes "the copy with more of it", key by key (`mgSize` in `js/merge.js`), and that is wrong for a date: the later reading must win. Test: a v114 deck opens with nothing changed; two devices read the same piece offline; an older release keeps the new part; undo; reload twice.
- **It goes live only after the evening of 4 January**, and not together with a release of prompt 17 that changes the deck. One of those at a time.

## RELEASES F, G, H: BOOK 2
Lessons 11 to 15, then 6 to 10, then 1 to 5. Five pieces a lesson. The lower the lesson, the fewer the characters (512 by the end of Lesson 1, 873 by the end of Lesson 15), and the more the plot has to do the work.

---

## TEST EACH RELEASE

- `check_reading.py` clean, `check_register.py` clean, `check.mjs` OK.
- The harness: every new piece opens, every tap answers, every pattern lights up where it should, no screen is wider than the window, at phone, iPad on its side and Mac sizes. What is not Stories comes back identical.
- Offline: after one visit, every piece opens with no connection.
- The counts of stories read before this are where they were, on a copy of the deck.
- `verify-app` PASS on the exact files. Tell it to read at least three whole pieces as a reader, and to tap every word in two of them.

## DO NOT

- No AI call in the app, no key, no cost. The pieces are written now, by you, and shipped as data.
- No new tab, no new drill, no change to how words are scheduled, and no touching the older stories' text.
- No clips. Kate's credits are for other things until 18 January and after.
- Do not trade quality for the count. **Half of Book 2 missing is fine. A dull or wrong text is not.**

## IF THE USAGE RUNS OUT

Finish the lesson you are on or leave it out, never half. Commit on `readings`, bring `progress.md` and the hand-over up to date, and stop. Start no new lesson with less usage than the last one cost.

## DONE WHEN

- 27 lessons, 123 new pieces. For each lesson the tool prints "every word, every pattern".
- I open the app on a lesson and am reading within two taps.
- content.md, writers-briefs.md, the feature map, the roadmap and the hand-over are true.

**At the end of each run, one short report:** each release with its number; the lessons done, with pieces, characters, and words and patterns covered; the best piece and the weakest, by title; what was tested and what was not; when it is safe to push; and the lesson the next run starts with. Then stop.
