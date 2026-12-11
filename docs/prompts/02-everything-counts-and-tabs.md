# Prompt 2 — Everything counts once, and the eight tabs made simple (v70)

From Thorne, written with his consulting session. Do what this file says.

Read docs/term-system.md and the handoff first. v69 gave me the term schedule, the writing ladder and the new Today. This release makes the rest of the app agree with it. Same working rules: decide, act, write it down, no push without my yes.

0. THE WRITE CARD ASKS WITH PINYIN ONLY (changed 11 December)
- The front of a term word's write card, in the day's set and in every 聽寫 drill, shows the pinyin with its tones and the speaker button. No English, no character. That is the real test of whether I know the word.
- The English is one tap away ("meaning"). Using it does not fail the card, but the best grade it can then get is ~ Shaky.
- Two words in my deck with the same pinyin cannot be told apart by pinyin alone. When the word shares its exact pinyin with another word I have met, the front adds a one-word hint (its part of speech, or the shortest English gloss), and that hint does not cap the grade.
- The answer side is unchanged: the word, stroke order, meaning, usage.
- This replaces the "English and pinyin" front that v69 shipped; update docs/term-system.md and the feature map.

1. ONE WORD, ONE RECORD — any graded write counts
- Wherever I write a term word from a prompt and grade it, it is the same event as in the day's set: the 聽寫 drill, sentence dictation where the word is the target, the crash-course style test, a Library "test me" on a lesson. The first graded write of a word in a day moves its rung; later ones that day change nothing unless I miss it (then it drops, as in the set).
- A word written in a drill is taken out of today's set. Today's count goes down when I drill. That is the point.
- 認字, 聲調 and the tone coach do not move the ladder.

2. 聽寫 REHEARSAL — the drill shaped like class
- For any set or lesson: audio only, random order, nothing on screen until I ask (pinyin first, then the meaning). I write the whole run on paper, then mark each word ✓ / ~ / ✗ on one screen. It counts as above.
- Today's "what is coming" rows open this for their set.

3. THE EIGHT TABS, ONE JOB EACH
- Today: as built in v69.
- Review: the sitting. When the day's set is done it offers, in this order: 聽寫 rehearsal for the next dated set, extra writes for the weakest twenty term words, the old-book cards due (see 4). Nothing else.
- Drill: four tiles on top: 聽寫 rehearsal, 句子聽寫, 認字, 句型 Which pattern?. Everything else in one fold. The scope starts on the lesson with the nearest test, not on "whole deck".
- Catch-up: Books 1–2 only (see 4).
- Grammar: opens on the current Book 3 lesson; that lesson's points, then Which pattern? for the pairs it touches. The other lessons one tap away.
- Brain: unchanged, but its scope starts on Book 3.
- Library: each term word's row shows its rung as dots and the day it is next written, in place of the FSRS badges. A lesson header shows the set dates from the schedule and a "聽寫 rehearsal" button. Triage stays for old books only; for a term lesson it is replaced by "try it first" from v69.
- My words: unchanged, plus "put on the ladder" for a word I want written on the same schedule.
- Phone bottom bar: Today · Review · Drill · Catch-up · More.

4. OLD BOOKS — kept alive, never in the way
- Old-book cards keep FSRS. They are served only from Catch-up and from Review's third offer, under a daily cap (a setting, default 15 cards), most-forgotten first.
- The audit of 10 December found 452 old-book cards overdue now, a wall of 671 on 9–20 February (the words parked as mastered in mid-November; it falls on 春假 and Lesson 11's week) and 152 more on 1–9 March. Spread all three so no day has more than the cap, the overdue ones most-forgotten first. Show me the before and after per day in docs/term-system.md.
- Crash-course words I could not write: they join the writing ladder only through Catch-up, at an intake I set (default 5 a day, 0 allowed), and only after the day's set is done. They never count in Today's numbers.
- Old-book write cards outside that intake are not scheduled at all.

5. CLEAN UP
- Delete what this replaces: the lanes (laneOf, laneCounts, queueLanes, startLane) if nothing still needs them, the backlog mode for term words, the settings that no longer do anything (This week's new words, write-card scope, exam day). Settings → Card strategy says in three lines how the ladder works and holds the ceiling, the old-book cap and the catch-up intake.
- Update the "How this app works" text, the feature map and the checker's checklist to the new shape.

DONE WHEN: a harness scenario shows a drill write removing the word from the day's set and moving its rung once; the old-book cap holds across a simulated March; every tab opens on the state described above at three sizes; release check, snap check, checker's PASS; "v70 ready to push".
