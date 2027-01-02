# Prompt 17: Grammar that sticks, and everything around it

From Thorne, written with my consulting session on 31 December 2026, after it went through v105, the roadmap, the hand-over and my class notes. This file is `docs/prompts/17-grammar-that-sticks.md`; my consulting session put it there. Add its line to `docs/prompts/README.md` and commit both with your first release.

**What I want:** the app now does characters well. It knows how long I have held a word, brings it back at the right time and shows me my slips. **Grammar has none of that, and grammar is my weak point:** the rules, and actually following them when I speak and write. Do for grammar what v91 to v98 did for words. Then make everything around it as good as it can be.

**I have a lot of usage for this, so go deep.** This is several nights of work, not one. Spend it on doing each part properly: reading what is there, writing good Chinese, trying to break it. Do not spend it on more screens.

## START HERE

1. `git fetch`. Start from the newest local `main` (v105 was live on 31 December; local `main` may be a hand-over commit ahead). Stop and tell me if this folder is behind GitHub, or holds unfinished changes that are not yours (this file is the one exception).
   **Prompts 18 and 19 come first.** They put Lessons 9 to 12 in and check Lessons 1 to 8. Do not start until both have landed on `main`. Then everything below that says "62 patterns" means all of Book 3, and Lessons 9 to 12 come after 7 and 8.
2. Read CLAUDE.md, docs/master-plan.md, docs/handoff.md, docs/roadmap.md, docs/term-system.md, docs/design.md (the five rules), docs/review-checklist.md, docs/content.md, `js/grammar.js`, `js/sentences.js`, `js/know.js`, `js/ask.js`.
3. Run `node tools/check.mjs` and make the harness recording to compare with, before you change anything.
4. **If some releases below are already built, go on from the first one that is not.** I will paste the same short prompt every night.

## HOW TO WORK

- Decide and act. Write each decision down with its reason. Do not stop to ask me.
- **One release a part, each with the next free version number, each a commit that can go out alone.** Harness, release check, and a PASS from `verify-app` on the exact files, every time.
- **Push nothing without my yes.** Never touch my real deck, the sync room or a device. Work on copies.
- **For each of releases A to E, use two extra readers who did not write it:** one reads every Chinese line as a Taiwanese teacher would, the other tries to break the feature. Fix what they find before `verify-app` sees it.
- Run what does not touch the same files side by side. One heavy browser job at a time.
- If a part is blocked, leave `main` at the last PASS, put the unfinished work on a branch `prompt-17-wip`, say why in the hand-over, and go on to the next part.
- Stop cleanly before the usage runs out, with the hand-over true.

**When things can go live.** My lesson tests are on 4, 8, 15 and 21 January, from the term schedule. Release A changes no saved progress, so it may be offered before Monday's test. **Anything that changes the saved deck waits until after Monday 4 January**, and I should push it on the evening after a test, not the evening before a 聽寫 or a test. Say so beside each release in your report.

---

## RELEASE A: GRAMMAR QUESTIONS THAT TEST THE RULE

**The problem, seen on v105.** "Drill this lesson" makes its wrong choices by machine. For all 62 patterns of Book 3 Lessons 1 to 8 the `alt` list (the rivals) is empty, so the wrong choices are random common words:

- 從我家到學校⬚十分鐘。 → 嗎 / 給 / 不到 / 就
- 手機壞了，他⬚拿去門市修理。 → 也 / 只好 / 所以 / 嗎

Multiple choice is worse: the wrong three are the right sentence with its pieces shuffled, with a random word put in, or with the pattern left out. I can answer by eye and never think about the rule. The other two kinds, "finish" and "create", I mark myself.

"Which pattern?" is the good drill, because its choices are real rivals. But **34 of those 62 patterns are in no pair**, among them 只好, 恐怕, 幸虧, 算是, 並不, 非…不可, 居然 and 寧可.

**What my teacher corrects most is exactly what the app never asks.** In about 60 corrections from December, sorted by hand, the biggest group is *the right pattern in the wrong situation*: I used a new pattern where its condition was not true. Next comes the wrong word, then the wrong kind of word.

**Build:**

1. **A condition for every pattern**: one plain line, "what has to be true before you can say this". From my class, and she is the authority:

| Pattern | What has to be true |
|---|---|
| 只好 | There was no other choice, and the reason has been said first. If you wanted to do it, not 只好. |
| 好不容易才 + V | It is already done, after a struggle. |
| 不到 / 將近 | 不到 makes the number sound small. 將近 makes it sound big. |
| 再不…就…了 | It has not happened yet, and the bad result goes in the 就 half. |
| 對…講究 | Something you choose, like food or clothes. Not grades. |
| 比較 | There is something to compare with. If not, 算. |
| 算 / 不算 + Vs | No 是 after 不算: 不算流利. |
| 變 / 變得 | 變貴, or 變得 + 很／非常／越來越 + Vs. |
| 差一點 | It did not happen. |
| 把 | After the thing comes an action verb and what happened to it. |
| 減少 / 變少 | 減少 can take an amount. 變少 cannot. |

   我恐怕… is a doubt: she said no once and allowed one the next day. Ask nothing that depends on it.

2. **Three kinds of question**, in place of the machine-made ones:
   - **能不能說？ Can you say it?** A short situation in English or easy Chinese, then a sentence using the pattern. Yes or no, then why in one line. About half are no, and a "no" is good grammar in the wrong situation, never broken Chinese.
   - **Which one fits?** Two to four real rivals, as in 句型. Extend `data/pairs.js` so that every Book 3 pattern has at least one rival, from any earlier lesson. Where a pattern has no real rival, it gets more of the first kind instead. Do not force one.
   - **Say it.** A situation in English, and I write or say the whole sentence with the pattern. Then two good versions beside mine, and the condition.
3. **At least eight questions a pattern**, in this order: Book 3 Lessons 5 and 6 (what I am studying), then 7 and 8, then 1 to 4, then the Book 1 and 2 patterns that compete with them. About 500 questions for Book 3. Write them in batches with `docs/writers-briefs.md`.
4. **Never mark good Chinese wrong.** If a rival also works in the sentence, change the sentence until only one does. The second reader's one job is to find these.
5. The same rule as everywhere: no word or pattern from a lesson I have not reached, traditional characters, Taiwan words and readings, original sentences and nothing from the textbook. Use everyday life here where it fits: class, food, the weather, the MRT, sport.
6. After an answer, in this order: the sentence, the idea in plain words, the short pattern, the trap. No grammar jargon.

**Test it:** a script that fails if a Book 3 pattern has fewer than eight questions, no condition, a word from a later lesson, or a choice that leaves two right answers by its own `why`. Then play 60 questions as me and write down each one you could answer without knowing the rule. Replace those.

## RELEASE B: GRAMMAR COMES BACK, LIKE WORDS DO

**The problem.** Grammar is kept three ways and none of them says whether I can use a pattern next week:

- The drills keep right and wrong with **no dates** (`S.gram[id] = {n, ok}`). Six answers in one sitting, some marked by me, are enough to read "holding".
- A pattern has a card that comes back only if I open the lesson's "…" and add it by hand. The card asks for one missing word.
- Those cards share the daily cap of 15 with the older books.

**Build:**

1. **One record a pattern, by the rule words already have** (`js/know.js`): what counts is the longest gap after which I still got it right with no help. Same levels, same words on screen: 3 days, 1 week, 2 weeks, 1 month.
2. **Seeing is not using.** Keep two things apart, as Read and Write are: *knows when to use it* (the first two kinds of question) and *can say it* (the third kind). An answer I marked myself on the same day as I studied it proves nothing.
3. **It comes in by itself** when class reaches its lesson, three patterns a day at most. The lesson being tested comes first, then what is slipping, then older patterns that compete with this week's.
4. **Where I meet it:** at the end of a day's session, **Grammar · 5 minutes**, once. And as the main button of the Grammar tab. No new tab. It does not eat the older books' 15.
5. **My amount is mine.** 5 minutes, 10 minutes or until I stop, as in Refresh. Never open with a big number, never say "overdue" or what I did not do.
6. **Before a lesson test**, the Mock test gets a grammar half: every pattern of that lesson once.
7. The dots in the Grammar tab and the families read from this record. What was there before stays saved and shown as "practised before", never as proof.

**Be careful with the deck.** This is the release that adds to what is saved. Extend the `g:` cards if you can, so that sync, merge, undo and the daily backup carry it with no new road. An older release on another device must be able to keep it without losing it. Test: a v105 deck opens with every word card untouched; two devices drill the same pattern offline and both answers survive; undo; reload twice; 60 simulated days on a copy, with the added minutes a day in the report. If it adds more than about ten minutes on a normal day, make it smaller.

## RELEASE C: ONE LIST OF MY MISTAKES

**The problem.** The my-mistakes deck has been on the roadmap and was never built. A wrong answer in 句子, 句型 or the grammar drill is counted and then gone. The teacher's corrections (84 pairs, Lessons 1 to 3) sit in "Fix it", and only 28 are tied to a pattern.

**Build:**

1. Everything I get wrong with a sentence goes on one list: 句子, 句型, the grammar drill and Fix it. Characters stay in Your slips, where they are.
2. **+ Add a mistake**, for class and my tutor: what I said, what they said, why (may be empty), who. Two boxes are enough to save. A paste of several lines in the form `wrong | right` works too. It must be quick on a phone, between two sentences of a lesson.
3. Each mistake comes back as *put it right*, then as a new situation that needs the same rule. It leaves the list when I have it right twice, on two different days a week or more apart.
4. The app guesses the pattern a mistake belongs to and shows it as a chip I can change. A pattern with a fresh mistake comes first in release B's five minutes.
5. One line at the top of the list: what I get wrong most, in plain words ("只好 when there was a choice · 3 times").
6. Where my class teacher and my tutor differ, the class teacher's version is the right one, and the other is kept as a note.

Mine are mine: what I type is saved in my deck, never in the repository.

## RELEASE D: MY OWN SENTENCES, CHECKED

**The problem.** I learn by making my own sentences, and that is the one thing the app cannot mark. "Mine works ✓" is me guessing.

**Build:**

1. After **Say it**, and on every pattern: **Check mine ↗**. It opens claude.ai as Ask Claude does, with my sentence, the pattern, its condition and the lesson, and asks for: is it right, the smallest fix, how a Taiwanese speaker would say it, why. Keep **Copy the question** beside it.
2. When I come back, one box: **Paste the fixed sentence**, or **It was right ✓**. A fix goes on the list of release C.
3. **My sentences:** each one kept under its pattern with its date, shown beside the models, and **Copy for Notion** for a lesson's worth.
4. **For my 口頭報告:** the 口試 screen lets me pick the lesson's patterns and words, tick them off as I use them, record up to three minutes and hear it back. The recording stays on the device.
5. **No API, no key and no cost in this release.** Write half a page in docs/costs.md on what checking inside the app would take: where the key would live, today's price of the smallest Claude model from Anthropic's own page, and what 30 sentences a day would cost a month. I decide after that.

## RELEASE E: CLASS GOES IN, EVERY LESSON

`tools/content/class/` stops at Lesson 3, and class has just started Lesson 6. My consulting session writes those files from my notes; you never do. So:

1. **A checker for them**, `node tools/class_in.mjs`: reads every file there, says which lines do not fit the form, which words lack pinyin, which corrections have no pattern, and builds the data. A new lesson's files should go in with one command and no code.
2. **Corrections may carry two more fields**, the pattern and the reason, so that release A's conditions and release C's list can use them. Old files stay valid.
3. **If files for Lesson 4 or later are there, bring them in.** If not, say so in one line and go on.

---

## THE ONE THING WITH A DATE

Do this when its time comes, before whatever part you are on.

- **Kate, from 18 January.** The credits refill that morning. Go on with prompt 16 as docs/voice.md says: the rest of Lesson 5, then 6, 7 and 8. The new questions of release A join the queue after those. **Before that date, make no clips.** Never buy credits or change my plan. Until then the device's voice says the new lines.

## RELEASE F AND ON: MAKE ALL OF IT GOOD

When A to E are built. Small releases, a few things each, in this order.

1. **Two weeks as me.** On a copy of the deck, with the clock moved a day at a time, live the days from 4 to 18 January at phone size: the morning, a 聽寫, a test, a lazy day, a day missed. Write down every place where you wait, wonder, scroll, read twice or tap three times for one thing. Fix the ten worst. This counts for more than any list below.
2. **One frame for every drill** (left from prompt 07): the same place for progress, choices, the answer and Next, and a one-screen end. Start with the grammar questions, 句子 and 句型.
3. **排一排 takes every right order**, not only the model's.
4. **The list "Known and left" in the roadmap**, each tried again on today's version first, because some may be gone: the four words that do not fit on the iPad on its side, Review's "0 done" after a reload, a card type that makes no cards when switched on, the 117 older words that are never served, class words' undo.
5. **The tone coach may say "not sure".** A wrong verdict teaches me the wrong tone. Where the two best guesses are close, it says so and asks for another take.
6. **The dictionary:** common words first, search by the simplified form, tap a character inside an example.
7. **Short original essays**, one a lesson, from that lesson's words and patterns, with three questions. Start at Lesson 5. They live in Stories.
8. **The code:** Settings, then Review, then Drill, each built in one pass. Harness steps for the fifth of the functions nothing reaches. Remove what is dead. No change on screen, and the harness proves it.

If all of it is done and there is usage left, do 1 again with the iPad.

## DO NOT

- No new tab, and no screen that breaks the five rules. If something is added to Today, something else on Today gets quieter.
- Leave alone what stays parked: accounts, Supabase, other learners, selling it.
- Do not change how words are scheduled, the writing ladder or the daily set.
- Do not put in the repository anything I typed myself, a classmate's name, a line from the textbook, a key or the sync code.
- Do not call anything tested on an iPhone, an iPad or by ear. You cannot do that. I can.

## DONE WHEN

- For every Book 3 pattern the app can say what has to be true to use it, ask me in a way I cannot answer by eye, and tell me how many days I have held it.
- A mistake from class at 11 in the morning can be in the app before lunch, and comes back until it is gone.
- A word card, a rung and a day's count from v105 are exactly as they were.
- The feature map, the roadmap, term-system.md, costs.md and the hand-over are true.

**At the end of each night, one short report:** each release with its number and one sentence on what changes for me; what was tested and what was not; when it is safe to push; what only I can do, with the exact taps; and what the next night starts with. Then stop.

## WHERE THE NUMBERS COME FROM

- 62 patterns, 34 with no pair, 84 corrections, 28 with a pattern, and the choices quoted: read from v105's own data and questions on 31 December.
- What my teacher corrects: about 60 corrections from 16 class days in December, sorted by hand. Rough, and only 28 December was recorded whole. The order is safe, the exact counts are not.
- 減少 and 變少: class on 11 and 31 December.
