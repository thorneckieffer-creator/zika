# Prompt 7 — The design pass, the time-lapse, and Brain

From Thorne, written with his consulting session. Do what this file says.

Read CLAUDE.md, docs/design.md, docs/feature-map.md and docs/review-checklist.md first. Same working rules; house rules hold. Next free version number. This release adds no feature to study with: it makes what is there simple, clean and fast to use. Record the harness before you start; every change to a page must be one you meant.

WHAT GOOD LOOKS LIKE — patterns to copy, each from an app that does one thing well
- A dashboard of bars, not paragraphs (Hack Chinese): one coloured progress bar per list, split into known, learning and not-yet-checked. Brain opens on three bars: Book 3, the Core 1000, my TOCFL levels.
- A reading view with nothing on it but the text (Du Chinese): tap a word for a small sheet, a quiet toggle for level underlines, the audio bar fixed at the bottom, the line being spoken highlighted. Stories and the listening player use this one view.
- Short rounds with instant feedback (Clozemaster): ten items, a thin progress line, right or wrong shown on the item itself, a one-screen result. Every drill uses this one frame.
- Honest checking of what I claimed (Hack Chinese's "assumed known"): words I marked ★ without proving them are spot-checked a few a day, never as a wall.

1. ONE LOOK
- One type scale (four sizes), one spacing scale, one accent colour, one corner radius, written down in docs/design.md and used everywhere. Remove every inline style that fights it.
- Each tab opens on its one job with one filled button; everything secondary is a quiet text button or lives in a sheet that slides up.
- Lists, not stacks of cards: a card is for the one thing that matters on the screen.
- Every empty state says what to do next in one line with one button.
- Settings in five groups at most: You and the term · Study · Sound · Backup and sync · About. Delete settings that no longer do anything.
- Chinese is always set larger than the English beside it, with tone-coloured pinyin where pinyin shows.

2. THE TIME-LAPSE, REBUILT (Brain)
- A play button that runs my deck from the first day to today on the Brain's tile grid: tiles light up as words were met, read, written; the date counts up; a marker passes at each lesson test and 聽寫. Scrub by dragging. Pause on any day.
- Under it one chart with three lines: words met, words I can read, words I can write. A second, lighter line for "this day a month ago".
- It uses the history the deck really holds (S.hist, first-seen and mastered dates on cards, the term's day records). Where there is no history it shows nothing; it never invents a past.
- A "save as picture" button for the current frame.

3. SOUND FAMILIES AND THE MASTERED SHELF
- Sound families stay in Brain and also appear where they help: the answer side of a character I am learning shows its sound part and the siblings I already know (青 → 清 請 情 晴 精), known ones lit, one tap to the family.
- A small drill from a family: same sound part, which reading?
- The mastered shelf shows ★ words by lesson with the date each was last proven by a write, and which were only claimed.

4. SPEED AND FEEL
- The app opens to Today in under a second on the Mac and under two on the phone from the Home Screen; say what you measured before and after. Big data files load when their screen opens.
- Every tap answers within a frame; no layout jump when a card flips; the grade buttons never move.
- Keyboard on the Mac for everything in a sitting and a drill; the keys are shown once, small.

DONE WHEN
- Before and after pictures of every tab at phone, iPad upright and iPad on its side, in day and night, saved outside the repo and listed in the handoff.
- The harness shows only intended differences; the saved deck is identical before and after.
- docs/design.md states the scales and the rules above; the checker's checklist is updated to hold future work to them.
- The checker's PASS; "ready to push".
