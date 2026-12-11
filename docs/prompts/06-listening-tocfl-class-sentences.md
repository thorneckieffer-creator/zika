# Prompt 6 — The listening studio, TOCFL practice, and my class's sentences

From Thorne, written with his consulting session. Do what this file says.

Read CLAUDE.md, docs/master-plan.md, docs/handoff.md, docs/content.md and docs/voice.md first. Same working rules; house rules hold. Next free version number.

WHY
Listening is half of the TOCFL test and the part of class I lose first. Today the app reads the textbook's dialogue lines and a few stories. I want graded listening built from my own vocabulary, in three sizes, and practice shaped like the test.

1. CONTENT — written now, at build time, original
tools/content/listening/B3-L1.txt and so on, installed by a checking tool with the same vocabulary rule as the sentences (only words met by that lesson, at most one new word per item, glossed).
- Per Book 3 lesson: six short dialogues (two speakers, four to eight lines) and two passages (120 to 250 characters): an announcement, a voicemail, a story, a message read aloud. Everyday Taipei: the MRT, a landlord, a phone shop, a night market, a clinic, class.
- Every item has two or three questions with four choices, written like the test: what are they doing, why, what will she do next, what does he mean. The wrong choices use words that were really said, so I cannot answer by spotting a word.
- TOCFL practice sets, separate from the lessons: forty listening items and forty reading items at TBCL levels 2 to 3 (signs, notices, messages, short emails, short articles), using Prompt 4's level data so each set states which levels its words come from.

2. THE PLAYER — one screen
- Text hidden by default. Play, replay the last line, speed 0.7 / 0.85 / 1.0.
- Answer the questions first; then the text appears line by line, the line being spoken is highlighted, every word can be tapped for its entry, and one tap saves a word to My words.
- Two speakers use two different zh-TW voices where the device has them (the voice pack's 曉臻 and 雲哲 for single words; the device's own voices for whole lines). No paid audio in this release. "Sounds wrong" works on a line as it does on a word.
- After an item: which words I tapped, and "hear it once more without the text".

3. TOCFL PRACTICE — a tile in Drill
- Listening and Reading, each as a timed set of twenty with a score and a list of what I missed. It does not simulate the adaptive test and does not predict my level; it says so in one line and links to SC-TOP's official mock test.
- A missed item's words go on a "from TOCFL practice" list in My words.

4. MY CLASS'S SENTENCES
- tools/content/class/ already holds files for Book 3 Lessons 1–3, written on 11 December from my class notes; read its README.md first. More lessons will be added the same way by another session, never by you.
- B3-L<n>.txt, one sentence per line, six fields: Chinese | pinyin | English | target word | grammar point | source. Source is 老師 (she said it or recast it) or 同學 (a classmate's sentence she accepted). The pinyin field is empty on purpose: fill it from the course's own readings (tools/content/readings.json and the words' pinyin), check every 得, 長, 了, 著, 還 and other characters with two readings by hand, and write the result back into the file.
- B3-L<n>-corrections.txt, one pair per line: what a student said | what she changed it to.
- Install both with the same checking tool as the sentences, except that the vocabulary rule only warns: she is the authority, and her sentence stays. Never reword one. A sentence you think is wrong goes in a list for me, not in the bin.
- Her sentences are tagged 老師 in the app and come first in the sentence drills and in 句子聽寫 for their lesson, and show on the word page of their target word and on their grammar point's card.
- Her corrections become a small drill on the grammar card and in Drill, "改一改 Fix it": the wrong version is shown, I say or type the right one, then see hers. They also show as a ✗ → ✓ list on the grammar point they belong to, matched by the words in them.
- No classmate is named anywhere in the app. The files were cleaned of names; if you find one, replace it with 同學 and tell me.
- If the folder is empty, nothing shows.

DONE WHEN
- The checking tool passes on every listening file and reports counts per lesson.
- The player works with the screen locked off and on, on a phone, and with the keyboard on the Mac (space plays, left arrow replays the line).
- A harness scenario: one dialogue, one passage, one TOCFL set, a word saved.
- What nobody tested is said plainly: sound by ear, real Safari, the iPhone.
- Feature map, content and voice notes, checker's PASS, "ready to push".
