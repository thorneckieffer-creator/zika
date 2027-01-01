# Prompt 3 — Lesson tests, the review sweep, Book 3 Lessons 5–12, and not losing days to sync (v71)

From Thorne, written with his consulting session. Do what this file says.

Read docs/term-system.md and the handoff first. Same working rules.

1. LESSON-TEST REHEARSAL
- For any term lesson: a mock test of 25 words drawn weakest-first (lowest rung, most misses, longest since a ✓), written cold from pinyin and English, then that lesson's Which pattern? sentences. A result screen lists what I missed; misses drop on the ladder as usual. Offered on Today from three days before the lesson's test date.

2. THE REVIEW SWEEP
- A sweep is a date window in which every term word taught so far must be written at least once. The words are spread evenly over the window's days, lesson by lesson from Lesson 1, on top of the normal set; a write that was due anyway counts. Words with three or more misses in their history get two writes in the window, at least five days apart.
- Seed one sweep: Wednesday 3 February to Sunday 14 February, over Lessons 1–10. That is 春假 and the days around it, when no new lesson opens until Lesson 11's 聽寫 on 15 February.
- If the term gets a final-exam date, a second sweep runs over the 14 days before it, ending two days before the exam, and no term word is scheduled past it. With no final date there is no second sweep.
- The daily ceiling rises during a sweep if it has to; Today says so, with the number.
- The term bars on Today gain a "written since the sweep began" mark per lesson.
- A missed word in a sweep goes back to the three-days-in-a-row rungs, as always.

3. BOOK 3 LESSONS 5–12
- Lesson 5's words are needed in the app by Saturday 26 December (its 聽寫 1 is Tuesday 29 December). The roadmap says volumes MBLCECC009 and MBLCECC010 still show a cover only. I will download them in the DangDai app and tell you. Do this item first, as a content-only release of its own if the rest of this prompt is not ready by then. Then run the importer for Lessons 5–12 (words, DLGMAP, titles, grammar), add strokes and components, usage phrases and stories as for Lessons 1–4, and add the lessons to the term schedule with empty dates.
- Until then, do not let Today break when the schedule names a lesson the app has no words for: say "Lesson 5's words are not in the app yet".

4. DO NOT LOSE A DAY TO SYNC
- The room-code sync still swaps whole decks, and it rolled my deck back three times in November. With a daily set, a rollback erases a day of writes and the app then tells me I did not do them.
- Without accounts and without Supabase: when a device takes the room's copy, merge it with the local deck card by card instead of replacing it, by the rules already written and self-tested in tools/merge_deck.mjs (the later write per card wins, a missing day is added, the larger count is kept, the hard list is the union). The term's per-day records merge the same way. If you judge this cannot be made safe inside the room sync, say why and propose the smallest thing that can, before building it.
- Keep every existing protection (the empty-deck refusal, the revert, the snapshot before an adopt).

5. FOR THE NIGHTLY NOTION JOB
- Put a small block in the deck that the backup carries: for each of the last 14 days the term record (due, done, new, missed, rolled), and the next three dated events with their readiness counts. Document its shape in docs/term-system.md so the job can read it.

DONE WHEN: a harness scenario runs the whole term on the real 進度表 with the 春假 sweep; two simulated devices with different unsent days both keep their writes after syncing; release check, snap check, checker's PASS; "v71 ready to push".
