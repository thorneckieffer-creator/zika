# How the app should look and feel

Thorne's brief (November 2026): sleek, simple, efficient and fast, in the manner of the big consumer apps; a blend of the best of Skritter and Quizlet; less decoration around the name; personal to where the learner is in the course. v44 rebuilt the shell to this. Keep new screens inside it.

He then asked for the app's original colours back ("the dark, grayer background and the original color flow"), so since v46 the default palette is **Paper** — the warm rice-paper day side and the night-market night side the app always had, with ink buttons, tea-green links and the red mark — inside the new layout. The neutral white-and-grey palette from v44 is still there as **Clean** in Settings → Look & feel. The paper texture, the rotated seal and the letter-spaced capitals did not come back.

v48 tried putting the rest of the old look back as well (the paper grain, 明體 for study characters, the gradient on the Today card, shadows under the review card and main button). He saw it and preferred it without: "It was way cleaner before." v49 reverted it. So the settled look is **the original colours on flat surfaces, sans characters, no texture**.

**Standing instruction: do not restyle the app unless Thorne asks, and when he asks, change one thing at a time so he can judge it.**

## House rules (Thorne, 11 December 2026)

Given with the prompts of 11 December ([archive/prompts/04-tocfl-core1000-categories.md](archive/prompts/04-tocfl-core1000-categories.md)); they hold for every change from now on.

- **Nothing new gets a tab.** Practice lives in Drill, progress and maps live in Brain, words live in Library and My words.
- **One filled button per screen** (`taps-calm` counts them). A new screen must be usable without reading an explanation.
- **The site is public and static.** No API key in the repository and no call to an AI service at run time. Anything "generated" is written at build time into data files and checked by a tool.
- **Content written for the app is original**, in traditional characters and Taiwan wording, and never the publisher's text.
- **His progress is untouched.** The seven rules that protect it (CLAUDE.md) and the term system's rules hold. No word id changes. Old-book cards and Book 3 write cards are not rescheduled by anything new.

## The five rules (v77, Thorne, 12 December 2026)

Given with [archive/prompts/10-less-on-every-page.md](archive/prompts/10-less-on-every-page.md): "the pages are too long, too dense,
and too much is static". They hold for every screen from now on, and the checker tests them on every release
([review-checklist.md](review-checklist.md), lines 39–44).

1. **One screen first.** On the phone the first view of any tab fits one screen plus at most one more of scrolling.
   Everything else is behind a tap: a view of the tab, a row that opens, a sheet.
2. **No paragraph of explanation on a page.** One line under a heading at most. The rest is behind a small "?" beside
   the heading, which opens it in a sheet (`shAbout(key, title, html)` gives the "?" and, the first time only, the
   text itself with "Got it"). A device that already has a deck has seen everything: nothing shows unasked there.
3. **A row is a row.** One row holds its text and at most one control (`shRow`). Everything else that can be done
   to it is in the sheet a tap on the row opens.
4. **Settings live in Settings.** No stepper, switch or number box on a content page. A small gear on the block's
   heading (`shGear(id, what)`) opens Settings at the card that holds them (`setOpen(id)`).
5. **If it is a number or a bar, it answers a tap.** It opens what it counts: a day's record, a lesson's sheet, the
   words behind a figure.

**The parts every page is built from** (js/shell.js; styles at "v77" in `css/app.css`):

- **One sheet.** `shHost()` and the dictionary's host are the same thing to the hand: `.modal` > `.modal-card` comes up
  from the bottom below 1000px wide and is a 440px panel on the right from there up (the iPad on its side, the Mac).
  Escape, a pull down on the phone, or a tap outside closes it; the page behind does not move (`shGuard`). A dialog
  that must be answered (the welcome, a sync conflict) is the same card with `.mid`: in the middle of a wide screen,
  without a handle on the phone, and closed only by its own buttons. The welcome, in `#shSheet`, is not closed by Escape, a tab's key or a change of tab either (`shAsking()` says it is up); the sync choice and conflict sheets live in `#syncModal`, which `shAsking()` does not look at, so a tab key still works under them, as in v76.
- **Rows** (`.rwl` > `.rw` from `shRow`): a mark, the text, one line under it, at most one control, `›` or a count.
  Enter or space on a row does what a tap does.
- **Views of a tab** are a row of buttons across it (`.seg.wide`); the tab remembers the last one on that device
  (`shUi(key, value)`, kept in `zika_ui`, which is never synced and never part of the deck).
- **Filters** are one "Filter" button, a sheet of groups (`.fgroup`, `.fopts`), and the chosen ones on the page as
  chips a tap takes away (`shChips`).
- **Press and hold a Chinese word** for its quick entry (pinyin, meaning, level, part of speech, the speaker,
  "Open"); let go to close, or slide onto a button and let go to press it; on the Mac, hover with Option held. It
  works on answer text (`.dcc`, what `dcZh` writes) and inside anything marked `data-peek`; never on a question side.
- **Swipes** in a sitting and every drill: right is "wrote it", left "missed", up "shaky". A grade button says which
  swipe presses it (`data-sw="r|l|u"`), so a swipe can only ever do what a button on screen does; the buttons and the
  keys stay. Up counts only when the page has no further to scroll.
- **Motion** is 150–200 ms (a sheet arriving, a card turning, a ring filling, a bar growing with `.growx`), and none at
  all where the device asks for reduced motion or Animations is off in Settings.
- **A count that changes is changed where it shows**, without a reload: after an action in a sheet, `shRepaint()`
  draws the tab behind it again.
- **A count says what its sheet splits it into**: "5 can write · 3 can read · 245", each part exclusive and in that
  order (can write · can read · met), so the numbers on the bar are the numbers on the sheet's parts.
- **A gear lands with its card's heading in view**, clear of the top bar and, on a tablet, the tab row
  (`shScrollTop`).

## One look (v75, Thorne's design pass of 11 December)

Prompt 07 asked for it, so this is the restyle he asked for; the standing instruction above still holds for anything
after it.

**Scales** (variables at the end of `css/app.css`; use them, never a literal):

- **Type, four sizes for interface text:** `--fs1` 12px (captions, chips, labels, the key line), `--fs2` 15px (body,
  rows, buttons), `--fs3` 17px (card titles, a group's heading, a big button), `--fs4` 22px (a screen's title, a
  number that matters). Larger sizes are display sizes and belong to study characters and big numbers only; Chinese
  is always set larger than the English beside it, and pinyin shown beside it is tone-coloured (`tonePinyin`).
- **Spacing:** steps of 4px (4, 8, 12, 16, 20, 24, 32); 1px and 2px only for hairlines and tiny gaps.
- **Corners:** one radius, `--r` 12px, for every surface, button, field and sheet; marks smaller than a button
  (tiles, bars, swatches, small chips) take half of it, `--rs`; pills (99px) and circles (50%) are shapes, not radii.
- **Colour:** one accent, `--brand` (see "Colours with jobs" below).
- **No letter-spaced capitals.** v75 removed the last of them.

**Rules:**

- Each tab opens on its one job with one filled button; everything secondary is a quiet text button or lives in a
  sheet that slides up.
- Lists, not stacks of cards: a card is for the one thing that matters on the screen.
- Every empty state says what to do next in one line, with one button where there is something to do.
- Settings in five groups: You and the term · Study · Sound · Backup and sync · About (`SET_GROUPS`,
  js/settings.js). Since v77 the tab opens on the list of the five, each a row that opens its own page, under a box
  that finds a setting by any word of its name. A setting that no longer does anything is deleted.
- A short round (the sheet quizzes, a family drill): a thin progress line on top, right or wrong shown on the item
  itself, one screen at the end.
- Keys on the Mac: every sitting, drill and sheet quiz answers to the keyboard; the small key line under a card shows
  until a key is first used on that device, and never on a touch screen.
- An inline `style=""` may only place things (a width worked out from data, a colour from data); sizes, spacing and
  corners come from the scales.

## Principles

1. **One thing to do next.** Today opens on the greeting, where you are in the book, and one filled button. Everything else on that screen is secondary and most of it is folded away.
2. **Content first, chrome quiet.** Flat surfaces a shade lighter than the page, hairline borders, no shadows, no textures, no hover lift. Colour is reserved for meaning.
3. **Colours with jobs.** `--brand` fills things you tap (the primary button, toggles, the active tab line) and `--brandInk` is brand-coloured text and strokes on the page (links, the progress ring). With the default *Classic* accent those are ink and tea green; the other accents make both one colour. `--acc` (green) means learned or correct. Never write a result in `--brand`, or fill a button with `--acc`.
4. **Plain words.** Sentence case. No letter-spaced capitals. Labels say what the thing is.
5. **Fast.** No full-screen effects, short transitions (150–200 ms, never longer: v97, `taps-calm` reads every rule of the style sheet for it), nothing that re-renders more than its own view.
6. **Quiet while he works (v97).** On a phone a card or a round has the screen to itself; its way out is in sight without scrolling, at the top right for a new one. **A round stands in the one frame** (v121, `js/frame.js`): the line of progress, what is asked and the way out on one line, the card, and the thing to press at the foot of the screen, in the same place on every question; an answer moves nothing above it; the end is one screen. A new round names itself in `bootBusy()` (js/boot.js) and gets this with no code of its own.
7. **Book by book.** Always "Book 2 · Lesson 7", never a running lesson number.

## The shell

- **Top bar** (`.mast`): the mark and name on the left; sync status, refresh, day/night and (on wide screens) Settings on the right. It stays in view.
- **Navigation**: phones have a bottom bar of four labelled icons — Today, Review, Drill, More — and More opens the rest as a sheet. Tablets and desktop have a text row under the top bar. A new destination gets an entry in `TAB_ICON`.
- **Today** (rebuilt in v92): greeting and date → course chip (opens *Where you are*) → the next 聽寫 or test, how much of it is ready, what is in it, what his time gets him, and the one filled button, **Start** with the amount he chose last → his study, a line and fourteen bars → what comes after → the term, a bar per lesson → one fold holding everything waiting, the paper list, the older books, the crash course while it is unsorted, My words and the statistics. **No debt on the page:** no total for the day, no count of what is left, no day marked missed, no streak. What the schedule has waiting is said only where he asks, behind the fold. Nothing else has a filled button.
- **Sheets**: `shHost()` gives the modal host; build the card with `.sheet-h`, `.frow`, `.myin`, `.seg`, `.sacts` (the quiet buttons at its foot). Where it sits and how it closes is the shell's business ("One sheet", above). Do not use browser `alert` / `confirm`; act and offer Undo in a toast, or, for what cannot be undone, ask with `shAsk(title, text, yes, no)` (v101).

## Tokens

All colour comes from variables at the top of the stylesheet. The palette (`:root` is Paper, `html[data-pal="clean"]` is Clean) and its night side (`html[data-theme="dark"]`) define the same names; an accent choice (`html[data-accent]`) redefines `--brand`, `--brandInk`, `--brandFg` and `--brandT` (the tint), and the mark's `--logo`. The face study characters are set in is `--cjk`, switched by `html[data-zh]` (sans, 明體, 楷體); interface text uses `--ui` and is always sans.

**How long a word has held (v93)** has its own steps in every palette, day and night: `--k1` (just learned) to `--k5` (a month), each with its text colour (`--k1f`…), the same five faded (`--o1`…`--o5`, drawn with an edge in the full colour so that faded is seen without comparing), and `--kh`, plum, for a word only marked by hand. Reading and writing use the same colours and are told apart by the letters R and W, never by colour.

New styles use the variables and never a literal colour, so they work in dark mode and with every accent.

## What the choices rest on

- **A bottom bar of three to five destinations, each with an icon and a short label.** Material Design's guidance, and the common ground of the secondary sources: [Material bottom navigation](https://material.io/components/bottom-navigation).
- **One primary action on the home screen.** Duolingo's streak moved from a multi-lesson goal to a single lesson a day and stayed the centre of the home screen: [How streaks keep learners committed](https://making.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals).
- **Due count first, then decks with their progress.** Skritter's home screen is a due-cards count above recent decks with progress bars: [Skritter home screen](https://docs.skritter.com/article/231-home-screen). Its forum's standing complaint is the dead end when due cards run out, so every finished state here offers a way to keep going.
- **The same frame around every study mode.** Quizlet's redesign put progress and options in the same place across modes so learners stop re-orienting: [Quizlet's redesign write-up](https://medium.com/tech-quizlet/launching-a-successful-redesign-for-20-million-students-2f4c4b518b6e). Here the frame is `js/frame.js` for the drills that have moved to it (the grammar questions, 句子, 句型), and `.stage`, `.grades` and the top progress line for the review card and My words.

These are published guidance and product write-ups, not controlled studies. When the app has more than one user, test the Today layout and the fold with real use before trusting them further.
