# Prompt 10 — Less on every page, and more of it answers a tap

From Thorne, written with his consulting session on 12 December 2026 from the v75 pictures in ~/Desktop/zika-v75-pictures/after. Do what this file says.

Read CLAUDE.md, docs/design.md ("One look"), docs/feature-map.md and docs/review-checklist.md first. Same working rules as always: decide and act, write decisions down, the checker's PASS, no push without my yes. Next free version number. Record the harness before you start. This release adds nothing to study with and changes nothing in the deck: every saved state must be identical before and after.

WHY
v75 gave the app one look. The pages are still long and busy. On the phone, Today is about one and a half screens and Drill is one, which is right. But Brain is more than five screens, Settings more than six, Grammar four and a half, Library and Catch-up about four each. Most of that length is three things: grey paragraphs that explain the page, rows that each carry three or four buttons, and settings sitting in the middle of content. I want every page to show me what matters in one screen and give me the rest when I tap.

THE FIVE RULES (add them to docs/design.md and to the checker's checklist)
1. One screen first. On the phone a tab's first view fits in one screen plus at most one more of scrolling. Anything beyond that is behind a tap.
2. No paragraph of explanation on a page. One line at most under a heading. The rest goes in a small "?" that opens a sheet, and is shown unasked only the first time.
3. A row is a row. A row in a list has its text and at most one control. Everything else you can do to it is in a sheet that slides up when the row is tapped.
4. Settings live in Settings. No stepper, switch or number box on a content page; a small gear on the block's heading goes to the right place in Settings.
5. If it is a number or a bar, it answers a tap. Tapping a bar segment, a ring, a count or a day shows the words or the day behind it.

PAGE BY PAGE (what I saw, and what it becomes)

Today
- Keep it as it is: Coming up, Today's set with its one button, the fourteen days, the term bars.
- Rule 5: tapping a day in the fourteen-day strip shows that day's record; tapping a lesson's bar opens that lesson's sheet (its dates, its words by rung, "聽寫 rehearsal").
- The footer says "FSRS-5 · v75" on every page. Make it "字卡 · v<number>".

Drill
- The scope row (A lesson, My hard list, Due now, Whole deck, plus two dropdowns) becomes one line: "Scope: Book 3 Lesson 2 ›", which opens a sheet with those choices.
- The four tiles stay. The paragraph under them goes behind "?".

My words
- Today it shows, top to bottom: a paragraph, Add words, the From class block with a sentence of counts, Ready now with Study, two settings (New cards a day, Both directions), then chip rows, then the words, each with three small buttons.
- It becomes: a title row with "+ Add" on the right; one block with the day's count and the one filled button, Study; under it three quiet rows that open their own views: "From class · 828", "Core 1000 · 1,256", "My own · 2", each with a thin bar. The two settings move to Settings (rule 4).
- The word list: one "Filter" button in place of the chip rows (topics, kinds of word, part of speech in one sheet, the chosen ones shown as removable chips). A word row is the word, pinyin, meaning and the speaker; tap it for its sheet (learn, write it too, edit, its sentences, Notion).

Brain
- Today it is one scroll of bars, time-lapse, chart, mastered shelf, sound families, TOCFL.
- It becomes four views under a row of four buttons at the top: Progress (the three bars, each answering a tap, and the pace line), Time-lapse (the player, the grid, the chart), TOCFL (the levels, the lessons by level, the dates), Families (sound families and the mastered shelf). It remembers the last view.
- Every paragraph goes behind "?".

Grammar
- Today each pattern is a tall card with a description, "no card", three dots and Drill.
- It becomes a list: one row per pattern with its Chinese, four or five words of English, and a small mark for its state. Tap a row: it opens in place to the pattern card (three sentences, the pattern, the trap, her corrections, Build 5, Notion). One open at a time.
- "Drill this lesson" stays as the one filled button. "Add 7 cloze cards" moves into the lesson's "…" sheet.

Library
- Today: a search box, a book row, a filter row, a kinds row, a part-of-speech row, a card of six rings with a paragraph, then a card per lesson with a ring and four buttons (Triage, Triage 聽寫一, Triage 聽寫二, Remove), fifteen times over.
- It becomes: search on top; a row of two buttons, "Lessons" and "Words"; one "Filter" button.
  - Lessons: one row per lesson with its ring, its title and one line of counts. Tap for the lesson's sheet: its words, the triage choices, rehearsal, Notion, remove.
  - Words: the flat list with the Filter sheet (book, state, kind of word, part of speech).
  - The characters-you-know rings move to Brain → Progress.

Catch-up
- Keep the top block (the count and "Review 15"). The three explaining cards become three rows with one line each.
- The crash course's lessons become rows (ring, title, the three counts); Test, 聽寫 and Notion go in the row's sheet.

Settings
- Today the first page holds everything, and the Term schedule alone shows four date boxes for each of twelve lessons.
- It becomes a list of the five groups, each a row with one line saying what is in it, each opening its own page. In "You and the term", the schedule shows one row per lesson ("B3 L3 · 聽寫 15–16 Dec · test 18 Dec"); tap a lesson to edit its dates in a sheet.
- A search box at the top of Settings that finds a setting by any word in its name.

MORE OF IT ANSWERS A TAP
- A sheet is one shared thing: it slides up from the bottom on the phone and sits as a side panel on the iPad on its side and on the Mac; Escape, a swipe down or a tap outside closes it; the page behind does not jump.
- Press and hold any Chinese word anywhere (a sentence, a list, a card's answer side) for its quick entry: pinyin, meaning, level, part of speech, the speaker, "open". Release to close. On the Mac, hover with Option held.
- In a sitting and in every drill: swipe right for "wrote it", left for "missed", up for "shaky", with the card following the finger and the keys still working. The buttons stay.
- A card flips, a ring fills, a bar grows: short, 150 to 200 ms, and off when the device asks for reduced motion.
- Every count that changes because of what I just did changes where I can see it, without a reload.

DONE WHEN
- Before and after pictures of every tab at phone, iPad upright and iPad on its side, day and night, in a new folder on the Desktop named for this version (as v75 did), and for each tab on the phone the page height before and after in the handoff. Brain, Grammar, Library, Catch-up and Settings open at no more than two screens.
- Nothing that could be done before is gone: a table in the handoff of every control that moved, and where it is now.
- The harness: every saved state identical; a new scenario that opens each sheet, each Brain view, the filter sheet, the press-and-hold entry and a swipe in a sitting, at the three sizes, by keyboard and by touch.
- docs/design.md holds the five rules; the checker's checklist tests them on every future release.
- The checker's PASS; "ready to push".
