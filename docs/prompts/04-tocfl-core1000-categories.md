# Prompt 4 — The TOCFL map, the Core 1000, and categories

From Thorne, written with his consulting session. Do what this file says.

Read CLAUDE.md, docs/master-plan.md, docs/handoff.md and docs/term-system.md first. Same working rules as always: decide and act, write decisions down, checker's PASS, no push without my yes. This release takes the next free version number.

HOUSE RULES FOR EVERYTHING BELOW (they hold for every prompt from now on; put them in docs/design.md)
- Nothing new gets a tab. Practice lives in Drill, progress and maps live in Brain, words live in Library and My words.
- One filled button per screen. A new screen must be usable without reading an explanation.
- The site is public and static: no API key in the repo and no call to an AI service at run time. Anything "generated" is written at build time into data files and checked by a tool.
- Content written for the app is original, in traditional characters and Taiwan wording, and never the publisher's text.
- The seven rules that protect my progress, and the term system's rules, are untouched. No word id changes. Old-book cards and Book 3 write cards are not rescheduled by anything here.

WHY
I sit the TOCFL listening and reading test on 15–16 May 2027 (registration 5–16 April; there is a pilot test in April). It is computer-adaptive: I do not pick a band. I want to see, all the time, where the words I learn at NTNU fall in Taiwan's official lists, and I want to own the 1,000 most common words as fast as possible.

1. IMPORT THE OFFICIAL LISTS (a tool, tools/import_levels.py, and data/levels.js)
- Main list: 《TBCL華語文詞表2026修訂版》 from the National Academy for Educational Research, the .xlsx on https://coct.naer.edu.tw/page.jsp?ID=41 (13,290 words, levels 1 to 7; the page gives it under CC BY, so credit it in Settings → About and in the README, with the link).
- Second tag: 《華語八千詞表》 from https://tocfl.edu.tw/tocfl/index.php/exam/download (入門 / 基礎 / 進階 / 高階 / 流利). It is no longer updated but it is the list older prep material uses. Read its terms before shipping it; if they do not allow it in a public repo, keep only the level number per word and say so in decisions.md.
- Every course word and every My word gets its TBCL level and its 八千詞 level where the lists have it. Decide and document: a word listed more than once (two readings, two parts of speech) takes its lowest level; bracketed variants and 兒 forms match their plain form; a course word in neither list is "class only".
- A list word I have never met is a gap word. Its reading comes from the list itself where the list gives one, checked against assets/dict.txt; its meaning from dict.txt.
- Report in docs: how many words per level, how many of my 1,478 course words matched, how many are class only.

2. THE LEVEL IS VISIBLE EVERYWHERE, QUIETLY
- A small chip (L1 … L7, or "class") on Library rows, on the dictionary entry, and on the answer side of a card. One colour per band (levels 1–2, 3–4, 5–7), from the existing colour variables.

3. BRAIN → TOCFL (a view inside Brain, not a tab)
- One row per level 1 to 5: total words; how many I have met in class; of those, how many I can read and how many I can write (from the ladder and the card state); how many are gap words. Draw it as one stacked bar per level.
- Tap a level: its words in two lists, "mine" (with the lesson each came from and its state) and "not met yet".
- "Where my NTNU words fall": for each Book 3 lesson, a small bar of its words by level, and the count that is class only. This is the view I asked for.
- A line at the top with the test date, the registration window and the days left. Dates live in the term schedule as an optional event, so they also show in Today's "what is coming" from 30 days out.

4. THE CORE 1000
- The Core 1000 is the 八千詞 入門 + 基礎 levels (about 1,000 entries by design). If the import shows TBCL levels 1–3 are a better-defined set of about that size, use that instead and say why.
- Brain shows one meter: met / can read / can write / never met, out of the set.
- Gap words come to me as read-and-listen cards (see the word, know it; hear it, know it), not writing cards: the TOCFL test has no handwriting. They live in My words under a list called "Core 1000", enter at a daily number I set (default 5, 0 allowed), most frequent first, and only after the day's set is done. They never count in Today's numbers.
- A course word I already hold is never copied into My words. One word, one record.

5. CATEGORIES — KINDS OF WORD, ACROSS EVERYTHING I KNOW
My words has twelve topics today ("parts of life"). Add a second, ready-made axis that spans course words, My words and the Core 1000: a category is a tag on a word, never a copy.
- Seed these, each filled from the Core 1000 and the course words by a content file (tools/content/categories.txt) so I can edit them without code:
  Function words (的 得 地 了 著 過 把 被 讓 就 才 還 再 又 也 都) · Measure words · Question words · Time words · Place and direction · Connectors (因為…所以, 雖然…但是, 不但…而且, 如果…就, 除了…以外) · Degree and frequency (很 非常 比較 有一點 常常 一直) · Can / will / must (會 能 可以 要 得 應該) · Verb endings (完 好 到 見 懂 起來 下去 出來) · Numbers and amounts · Describing words (Vs) · Everyday verbs · Set phrases (沒關係 不好意思 辛苦了 加油 隨便 算了 怎麼辦) · Classroom language · Eating out · Getting around · Golf (empty, mine to fill).
- My words and Library get one row of category chips. Tapping one lists every word in it with its state and level, and offers one button: "Drill this category" (recognition, then 聽寫 rehearsal).
- A category shows its own meter (met / can read / can write), so I can see which kind of word I am weak in.

DONE WHEN
- The importer runs from the downloaded files and writes data/levels.js; its report is in docs.
- Brain → TOCFL shows the level rows, the per-lesson bars and the Core 1000 meter on a copy of my real deck, at phone, iPad upright and iPad on its side.
- Gap words enter My words at the daily number and never touch Today's set (a harness scenario).
- Feature map, architecture and content notes updated; release check, snap check, the checker's PASS; "ready to push".
