# What "right" means

The list the checker holds every change against (`.claude/agents/verify-app.md`). A change passes only if every line that applies to the screens it touched is true. Where to find each feature and how to exercise it is in [feature-map.md](feature-map.md).

**The rule for this file: any note Thorne has had to give twice becomes a line here**, in the last section, with the month he said it. Then nobody, person or assistant, makes that mistake a third time. Lines that a script can check belong in `tools/check.mjs` instead, where they cannot be skipped.

## Checked by the script, not by eye

`node tools/review.mjs pass` runs `node tools/check.mjs` and refuses to record a PASS if it fails: every script block parses, the two version numbers agree, the storage key has not moved, the automatic backup file is still offered as `zika-progress.json`, the word, grammar and usage data are sound, the voice packs and dictionary are whole, the manifest has no `id`, the viewport still forbids zooming, and the tone coach still hears synthetic tones.

## Every change

1. The app loads at 390 × 844, 820 × 1180 and 1180 × 796 with no errors in the console from its own code, and no failed request for a file it ships.
2. The version at the foot of Review is the one being released.
3. Nothing scrolls sideways on the phone.
4. The phone has its bottom bar of five (Today, Review, Drill, Catch-up, More; since v70). Wider screens have the text row under the top bar. The top bar stays in view.
5. At 1180 × 796 the answer side of a review card and its grade buttons (three in the day's set, four in the older books) fit without scrolling.
6. On the phone the grade buttons stay above the bottom bar, however long the answer is.
7. A sheet is never taller than the screen: it scrolls inside itself. A toast shows above an open sheet, so its Undo can be tapped.
8. Every finished state offers a way to keep going (a finished day's set offers the rehearsal, extra writes and the older books; an empty deck; a drill's end).
9. A lesson is always named book by book: "Book 2 · Lesson 7" or "B2 L7". A bare running number ("Lesson 22") anywhere on screen is a fail.
10. The changed screens are readable in the night colours and with a second accent colour. A white box at night, or text that vanishes, means a literal colour was used instead of a variable.
11. New work uses a sheet, or acts and offers Undo. It does not open a browser alert or confirm box.
12. The page still does not zoom: focusing a field on the phone does not enlarge the page. (The script holds the viewport setting.)
13. What the change was meant to do, it does. Test the request itself, not only that nothing broke.

## Look and feel

From [design.md](design.md). These fail a change that adds or alters a screen.

14. **Nothing was restyled that the request did not ask for.** Compare the changed screens with the last release, which the checker serves beside the change (never with the live site); an unasked change to colour, spacing, type or layout is a fail.
15. Flat surfaces: no shadows, no textures, no gradients, no hover lift.
16. One filled button per screen, for the one thing to do next. Everything else is quieter.
17. Colour means something: the brand colour is for things you tap, green is for learned or correct. A result is never written in the brand colour and a button is never filled with green.
18. Sentence case. No letter-spaced capitals. A label says what the thing is.
19. Study characters are in the face chosen in Settings; interface text is always sans.

## When the change touches saved progress, settings or sync

From the rules in [CLAUDE.md](../CLAUDE.md).

20. Grade a card, reload: the grade, the day's counts and the queue are as they were left.
21. A deck saved by the previous version opens in the new one with every card's schedule intact: make the deck in the last release, served beside the change, then open the change on it. Reload twice: a migration must do nothing the second time.
22. A setting that belongs to the device (voice, theme, backup file, offline pack) is still set after a reload and is not offered to other devices.
23. No test linked the local copy to a sync room, and no sync code appears in any file, screenshot or report.

## When the change touches the term or the ladder

From [term-system.md](term-system.md). Since v70.

24. A write card's front shows the pinyin and the speaker, never the characters and never the meaning until "meaning" is tapped; after that ✓ is not offered for that write. The one exception is by design: when another word of the term has the same pinyin, a short gloss of the word meant ("class?") shows under it, and goes once the meaning is shown.
25. A word written in any drill or the rehearsal moves its rung at most once that day, and leaves the day's set; only a later miss changes it again. Recognition, the tone drills and the tone coach never move it.
26. Nothing from Books 1 and 2 is counted on Today; the older books never serve more than the cap in Settings → Card strategy in a day; their write cards are not served.
27. Core 1000 words come into My words only once the day's set is done, at most the daily number, and never change Today's numbers, any course card or any word id; no course word is copied into My words.

## When the change adds or edits content

28. New words appear under the right book and lesson in Library, with pinyin and meaning, and can be studied.
29. A new word and each of its characters plays audio, or falls back to the system voice with no error.
30. A new character opens its stroke order and components. A gap is listed in the report, not hidden.
31. A file under `assets/` that changed under the same name reaches a device that already holds the old one: its `?v=` was raised where the app and `sw.js` ask for it, or `ASSETS` in `sw.js` was bumped. Assets are served from the cache first, so without that the devices keep the old file for good. This is the one line checked by reading the diff: the checker's browser does not hold the old file at the same address.
32. New sentences (`data/sentences.js`) appear only from their lesson on, read with the course's pinyin, and are not fetched at start-up: the network panel shows the file only once Drill → 句子 Sentences, a dictionary entry, a Book 3 grammar point or a card in Review asks for it (Review fetches it when it opens on a card, though only an answer side shows anything).
33. The listening (`data/listening.js`) is fetched only when 聽力 Listening or TOCFL practice opens; an item's text stays hidden until its questions are answered; nothing in either moves the writing ladder; the voice stops when the tab changes; no classmate's name appears in a class sentence or correction.
34. His class words (`data/classwords.js`) are fetched only when My words, the From class list, a dictionary entry or a Library search needs them; installing v74 changes nothing in My words and no card (the migration `_v74` only sets `classIntake`); a class word is a card only once learned, never in Today's numbers; every "Notion ↗" on a Book 3 thing is a url of `data/notionlinks.js`.

35. One look (v75): interface text uses the four sizes `--fs1`–`--fs4`, spacing steps of 4px, corners `--r` or `--rs` (pills and circles aside); no letter-spaced capitals; a new inline style that sets a size, a gap or a radius is a fail. Settings show the five group headings. The key line under a card goes away once a key is used and stays away after a reload.
36. The Brain opens on its three bars; the time-lapse never draws a day before the first record or a line where nothing was recorded (read and write from 12 December 2026 on).
37. A sync never loses a write (v76): with unsent work on both sides, or a copy behind this device's, the result holds every card's later review, every day's larger count and both sides' new words, and goes to the room; Undo gives back the deck as it was; a device joining a room for the first time with its own deck is still asked. The harness scenario `sync-merge` and `node tools/merge_deck.mjs selftest` both pass.
38. The review sweep (v76): in its window every started word of its lessons is written (hard words twice, five days apart), only its own extra words take the day over the ceiling and Today says so; nothing of it shows outside the window; the mock test shows no characters and no voice before marking. `term-sweep` passes.

## Standing notes from Thorne

Seeded from [design.md](design.md) and [architecture.md](architecture.md). Add to this list; do not rewrite it.

- Do not restyle the app unless he asks, and when he asks, change one thing at a time so he can judge it. (Nov 2026; v48 was reverted for this: "It was way cleaner before.")
- The original colours on flat surfaces, sans characters, no texture. (Nov 2026)
- Book by book, never a running total of lessons.
