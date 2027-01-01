# Prompt 5 — The sentence lab and word pages

From Thorne, written with his consulting session. Do what this file says.

Read CLAUDE.md, docs/master-plan.md, docs/handoff.md, docs/content.md and docs/term-system.md first. Same working rules; the house rules in docs/design.md hold. Next free version number.

WHY
I can sort and write single words, but I am weak at using them: building a sentence, choosing the pattern, hearing a word inside real speech. The app has 1,460 words with short usage phrases and a "Which pattern?" drill. I want far more sentences around every word, and practice that makes me build them.

1. CONTENT FIRST — written now, by you, at build time
Write original sentences into text files and install them with a checking tool, the way the usage phrases and the pairs already work.
- tools/content/sentences/B3-L1.txt and so on. One sentence per line: Chinese | pinyin | English | the target word | the grammar point it shows, if any.
- For every Book 3 word in Lessons 1–4: three sentences, short (6–10 characters), middle (10–16), long (16–24, two clauses). For every Book 3 grammar point: eight sentences.
- Rules the tool enforces (tools/check_sentences.py, --write installs data/sentences.js): only words met by that lesson or earlier (numerals exempt), pinyin matches the course's Taiwan readings, nothing flagged by check_register.py, no sentence repeated, every target word really in its sentence.
- Rules you enforce by writing well: spoken Taiwan Mandarin a person in Taipei would say; plain situations (class, renting, shopping, food, weather, phone plans, getting around); no textbook cast, no stiff translations from English; the long sentence reuses grammar from earlier lessons on purpose.
- Then the same three sentences for every Core 1000 word, once Prompt 4's lists are in.
- Write a plain text file outside the repo, ~/Desktop/zika-sentences-to-check.txt, with every sentence numbered, so a native speaker can mark the odd ones. A marked sentence is removed, not argued with.

2. WORD PAGES — more around every word
The dictionary entry for a course word gains three blocks, from tools/content/wordpages/*.txt:
- 搭配: four to six chunks the word really turns up in. For 清楚: 看清楚 · 聽不清楚 · 說清楚 · 不太清楚 · 寫得很清楚 · 清清楚楚.
- 句子: its three sentences, each with a speaker and tappable characters.
- 比一比: one line against its nearest confusable where there is one, with the test that decides it (清楚 is about how clear the thing is; 明白 is about whether I have understood).
Start with Book 3 Lessons 1–4. The answer side of a card shows the 搭配 line only; the rest is one tap away.

3. THE DRILLS — one tile in Drill, "句子 Sentences", five modes, rounds of ten
- 排一排 Build it: the English is shown; the sentence's words are tiles in a jumbled row with one or two extra tiles that do not belong; I tap them into order. On check: the right order, what I got wrong, the grammar point, the audio.
- 填一填 Fill it: the sentence with its target word blanked. Easy: four choices from the same lesson. Hard: I type it.
- 聽一聽 Hear it, write it: sentence dictation from these sentences (the existing 句子聽寫, fed from the new data).
- 說一說 Say it back: the sentence plays at 0.85 speed, I record, both play back.
- 翻一翻 Say it in Chinese: the English alone; I say or write it; then the model sentence and one other way to say it; I mark myself.
Choosing sentences: this week's words first (ladder rungs 1 to 3), then words I missed lately, then the rest of the lesson in scope. A sentence is never shown before its lesson.
Counting: a round is logged per day (sentences done, right first time). It does not move the writing ladder, except that a typed or written target word in 聽一聽 counts as a write, as the 聽寫 drill does. Today offers "10 sentences with today's words" after the day's set is done; it is never required for "done".

4. GRAMMAR, BOOK 3
- Each Book 3 grammar point gets a pattern card in Grammar: three model sentences, the pattern in one line, the trap in one line, and a "Build 5" button that runs 排一排 on that point's sentences.
- Write "Which pattern?" pairs for Book 3 Lessons 1–4 in tools/content/pairs.txt where two patterns compete, each with its one-line test, and mark them unchecked. List them in ~/Desktop/zika-pairs-to-check.txt for me.

DONE WHEN
- check_sentences.py passes on every file and reports the counts; data/sentences.js is installed and loads on demand, not at start-up, so the app does not open slower (measure it).
- The five modes run at phone, iPad upright and iPad on its side with keyboard and touch; the tiles are big enough to tap on a phone.
- A harness scenario: a round of each mode, the day's log, and 聽一聽 moving a ladder rung once.
- Feature map, content notes, checker's PASS, "ready to push".
