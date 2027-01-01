# Dead code: what nothing uses, and how we know

Written on 1 January 2027 on v114 (prompt 20, part 3). **Nothing here has been taken out.** Part 4 of [the prompt](prompts/20-clean-the-folder.md) takes out what stands under [Dead](#dead), after 4 January, in one release. Line numbers are those of v114: search for the name, not the line.

The whole of it is about 3.5 KB of the 1,257 KB of `js/` and `css/`. Taking it out makes the code easier to read; it does not make the app faster or smaller in any way he would notice.

## How it was checked

1. **By name.** Every name defined at the top of a file in `js/` (2,168), every class (859), colour variable (66), animation (19) and id in the page, and every setting (65) was searched for in `js/`, `index.html`, `voice.html`, `sw.js`, `data/` and `tools/`, comments left out.
2. **By running it.** `node tools/snap.mjs run --coverage` on v114: 6,405 steps of 255 runs. 1,899 of 2,054 named functions were called, 155 were not.
3. **By following the callers.** Each function that was not called was traced back, caller by caller, to a screen that was recorded. One with no way back to a screen is dead, or only a tool uses it.
4. **For a class**, the place in the code was read: a name that is also an ordinary word (`rule`, `lesson`, `known`) is found everywhere and proves nothing. Only a class attribute, `className`, `classList` or a `cls:` field counts.

**What this cannot see:** two classes that both exist and never stand on the same element (`.a.b`). Only those met by chance are below.

### Traps

- Class names put together in code: `tone0`–`tone4`, `s0`–`s4` (`grasp`, `gr-dot`, `cftile`), `lvst` with `sg` `ss` `sm` `sr` `sw`, `hm1`–`hm4`, `k1`–`k5`, `kw` `kr` `km` `ks` `kg` `ka`, `pg-slot` with `g0`–`g5`, `dtag` with `d1` `d2`, `c1`–`c4` (`CONF`). A search for the whole name does not find them. They are all in use.
- Handlers in the page call functions by name, inside text (`onclick="usShow()"`).
- Functions that run where they stand (`mountSyncUI`, `armOnce`, `linkFromHash`, `showInstallHint`) have a name that appears once.
- Files asked for by a name put together in code: the three `assets/*-index.json`, `assets/kate-s/*.pack`.

## Dead

### Functions and constants

| Name | Where | Bytes | Evidence |
|---|---|---|---|
| `tlShort` | `js/brain.js:586` | 148 | No caller anywhere; never called in the run. Came in with v92; its last caller went in v93. |
| `lvCatBar` | `js/levels.js:238` | 407 | No caller anywhere; never called in the run. Its last caller went in v77. |
| `KN_GAPS` | `js/know.js:23` | 26 | A constant nobody reads, in the app or the tools. Came in with v93. |

Taking these out leaves no other function without a caller.

### Styles (`css/app.css`)

Whole rules, 2.5 KB together:

| Class | Lines | Evidence |
|---|---|---|
| `.seal`, `.mast .eng` | 87, 88, 670 | No element has either; 670 only hides them. Both were last written in the page of v44. |
| `.fc .bar.t` | 118 | The forecast's bars are written as plain `bar` (`js/home.js:186`) and start tomorrow. This coloured today's. |
| `.wbtn.kn` | 145, 146 | `wbtn` is used once, alone (`js/my-words.js:589`). `kn` went in v77. |
| `.compline` | 206, 207 | No element has it since the November restructure. |
| `.ticker`, `.tchip`, `.wchip` | 259–264 | No element has them: `wchip` went in v65, the other two in v75. |
| `.hmgrid .hm1`–`.hm4`, the first set | 421, 422 | The classes are in use, but 734 and 735 set the same property on the same selectors further down and win. |
| `.rule` | 520, 521 | No element has it since v23. The word is found only in comments. |
| `.cu` | 531 | No element has it since the November restructure. Otherwise found only as a pinyin syllable. |
| `.lpline`, `.lpline.veil` | 537–539 | No element has them since v73. |
| `.strat3` | 1107, 1108 | No element has it since v77. |
| `.my-chips.bar`, `.lvcats` | 785, 1137, 1138, and in 799 | Only `lvCatBar` writes them: they go when it goes. |

Names inside a list whose other names are in use: take out the name, leave the rule.

| Class | Lines | Evidence |
|---|---|---|
| `.tag.mat`, `.tag.known` | 140 | No tag is written with either. `mat` is a value `wordStatus` returns, and its callers compare it only with `due`. |
| `.lesson`, `.gpt` | 461, 462, 717 | No element has them since v77. `.dcard` beside them is in use. |
| `.tl-scrub` | 728 | No element has it since v75. |
| `.dcl` | 923 | No element has it since v77. |
| `--ghost` | 14, 32, 46, 59 | A colour that is set four times and never read. |

### Settings

`S.settings.ghost` is set in `js/core.js:50` and `:73` and read nowhere. What is saved in a deck under that name stays there: it harms nothing, and the deck is not touched for it.

### Files

None. Every file in `js/`, `css/`, `data/` and `assets/` is loaded, listed in `sw.js` or asked for by name.

## Not sure: these stay

| What | Where | Why it stays |
|---|---|---|
| `tmForecast` (727 bytes), `knHeld` (63) | `js/term.js:533`, `js/know.js:85` | The app never calls them, but `tools/term_sim.mjs` does (the forecast, and its self-test in the release check). |
| `dlgWords` (139 bytes) | `js/library.js:276` | The app never calls it; `tools/snap/taps/library.mjs` does. |
| The move from a deck under the old key, `shida_b1_fsrs_v1` | `js/core.js`, about 59–75 | Runs only on a device never opened since. None of his is known to be, and it is small. |
| The one-time moves behind flags (`_v38`, …) | `js/boot.js` | Each has run on his deck. They run again when an old backup is imported, and that is when they matter. |
| The clearing of `zika_fb_config` and `zika_moe_v1` | `js/boot.js:419`, `:420` | Two lines that remove what old releases kept. Done on every device by now, most likely. |
| `VOICE_PACKS.me`, marked `unbuilt` | `js/audio.js:25` | The place of his own voice: parked with the voice work. |

## Reached only by hand: not dead

The harness never calls these 117, but each has a caller that leads back to a screen it did record: a tap, an answer or an event no scenario makes. The number is the line that names it (in the same file unless another is given). They are also the list of what the harness could still learn to do; the largest gaps are the 口試 exam, a recorded take in the tone coach, undo and finger on the pad, and connecting the automatic backup to a folder.

| File | Function ← where it is called |
|---|---|
| `audio` | `setVoice` ← settings:120 · `awCopy` ← 189 · `awSheet` ← 198 · `awClear` ← 189 |
| `backup` | `bkPut` ← 20 · `bkDel` ← 26 · `bkChoose` ← 83 · `bkForget` ← 83 · `bkGrant` ← 85 · `bkAgo` ← 42 |
| `brain` | `posGroup` ← 366 · `brScopeSet` ← 261 · `brWallSet` ← 342 · `brWallLevel` ← 337 · `tlRise` ← 491 · `tlSay` ← 494 · `tlTap` ← 465 · `tlDaySheet` ← 461 · `tlGo` ← 464 · `tlToggle` ← 461 · `tlSave` ← 460 · `brShelfName` ← 567 · `brWaitOpen` ← 569 · `WCATS` ← 343 · `wordCat` ← 50 · `brTypes` ← 306 · `brFamAll` ← 637 |
| `catchup` | `catchOwnAsk` ← 102 · `catchPaperSheet` ← 54 |
| `chars` | `phDrill` ← 183 · `phDrillRender` ← 195 · `phPick` ← 208 |
| `classwords` | `cwSaySent` ← my-words:363 |
| `copies` | `cpSound` ← 87 |
| `core` | `leechUnpark` ← settings:234 |
| `drills` | `recStop` ← 186 · `recPlay` ← 288 · `makeExam` ← 235 · `examStart` ← 334 · `examStop` ← 180 · `examCard` ← 236 |
| `grammar` | `gramChunk` ← 146 · `gramUnchunk` ← 145 · `trackGramIds` ← 438 · `wpLesson` ← rehearse:209 |
| `home` | `printPaperSheet` ← catchup:123 |
| `know` | `knFaded` ← refresh:96 |
| `library` | `triageBack` ← 246 · `confText` ← 579 · `confCopy` ← 600 · `confDownload` ← 600 |
| `listen` | `lsRate` ← 164 · `lsNextItem` ← 199 |
| `marks` | `txLook` ← 59 · `txRest` ← 99 |
| `merge` | `mgUnAt` ← 293 |
| `mtest` | `mtRestart` ← 36 · `mtOwnEarly` ← catchup:108 |
| `my-words` | `myFillMissing` ← 243 · `mySetKind` ← 409 · `myListOnly` ← 239 · `myPick` ← 456 · `myNewTopic` ← 457 · `myUseAlt` ← 518 · `myParse` ← 565 · `mySaveMany` ← 485 · `myTopicRename` ← 588 · `myTopicNew` ← 590 |
| `pad` | `pdCanvas` ← 131 · `pdFinger` ← 107 · `pdNote` ← 106 · `pdUndo` ← 44 · `pdClear` ← 44 · `pdPaint` ← 144 · `pdTake` ← boot:254 · `pdFixGo` ← boot:251 · `pdFixAgain` ← 231 · `pdCopy` ← settings:109 |
| `refresh` | `rfToWrite` ← 170 · `rfPick` ← 183 |
| `rehearse` | `rhMock` ← 59 · `rhPick` ← 180 · `rhRest` ← 185 · `rhMockDone` ← 193 |
| `say` | `ksBusy` ← listen:86 |
| `sentences` | `snUntap` ← 260 · `snBoth` ← 283 |
| `settings` | `importData` ← backup:92 · `tmSetSweep` ← 312 · `tmSetSplit` ← 332 |
| `shell` | `showInstallHint` ← boot:410 · `swUpdated` ← 225 · `swSettled` ← 249 · `appRefresh` ← boot:346 · `shWelcomeLink` ← 335 · `shAsk` ← sync:331 |
| `sitting` | `tmCrashStart` ← catchup:50 · `tmSitPick` ← 184 · `tmCrashDone` ← 218 |
| `slips` | `slPick` ← 179 |
| `stories` | `rdDone` ← 81 |
| `study` | `sdName` ← term:696 · `sdIsOut` ← term:743 · `sdPick` ← 437 |
| `sync` | `fbChangeCode` ← 384 · `fbPasteCode` ← home:329 |
| `term` | `tmSwHard` ← 239 · `tmSwOwes` ← 368 |
| `text` | `firstTone` ← brain:371 |
| `tone` | `tcCalDone` ← 181 · `tcStopRec` ← 168 · `tcAgain` ← 93 · `tcPlayMine` ← 266 |
| `usage` | `usSetLn` ← 137 · `usShow` ← boot:367 · `usGrade` ← boot:367 · `usAddHard` ← 156 |

The other 34 of the 155 are not functions of their own: event handlers (`onerror`, `onstop`, `ondataavailable`…), one-letter and local helpers, the stand-ins for storage, and parts of the QR library.

Ninety-odd classes were never on a recorded screen either, for the same reason: the tone coach (`tc-*`), the exam, Triage, usage practice (`us-*`), swiping. The code writes each of them, and the line was read.

## Tools: none is dead

Nothing in `tools/` was removed. A tool is listed with the last release it was used for, or that wrote what it writes.

| Tools | Called by | Last used | Still needed for |
|---|---|---|---|
| `check.mjs`, `stamp.mjs`, `snap.mjs` with `snap/`, `review.mjs`, `term_sim.mjs`, `webkit.mjs`, `swtest.mjs` | the release steps; `check.mjs` also by GitHub | v105–v114 | every release |
| `merge_deck.mjs`, `marker_lab.mjs` | `check.mjs` (their self-tests) | v114 | every release |
| `devices.mjs`, `days.mjs`, `storage.mjs`, `oldworker.mjs`, `rules_test.mjs` | by hand | v105–v110 | a release that touches what is saved, sync, start-up or the room's rules |
| `lib/browser.mjs`, `applib.py` | ten tools; every content tool | v114 | the tools above and below |
| `import_dangdai.py`, `add_characters.py`, `radicals.py`, `fix_words.py` | by hand | v106–v114 | corrections to Book 3; the next book |
| `check_grammar.py`, `check_sentences.py`, `check_usage.py`, `check_pairs.py`, `check_listening.py`, `check_reading.py`, `check_register.py` | by hand; `check_register.py` by three of them | v104–v114 | every change to the content |
| `check_classwords.py`, `check_notion.py`, `check_categories.py`, `check_posguide.py`, `import_levels.py` | by hand | v78–v106 | new class notes, new Notion pages, the word lists |
| `native_list.py` | by hand | prompt 18 | the lists for a native speaker |
| `build_dict.py` | by hand | v65; the list itself is from v62 | the only way to rebuild `assets/dict.txt` |
| `voice_kate*.py`, `voice_kate_judge.mjs`, `voice_clean.py`, `voice_say*.py`, `line_readings.py`, `kate_lines.mjs`, `tone_lab.mjs` | by hand; each other | v103, v104 | prompt 16, from 18 January |
| `voice_audit.mjs`, `voice_listen.html`, `voice_v1.mjs`, `build_voice_pack*.py`, `build_voice_staged.sh`, `build_readings.py` | each other | v61; 21 November | the voice rebuild, parked |
| `dbtest.mjs`, `lib/recmodel.js` | each other | 21 November | the backend, parked |

## Works, and he may not want it

His decision, one by one. Nothing here is broken and nothing is touched without his word. Sizes are of v114.

| What | Size | What he would lose | My advice |
|---|---|---|---|
| **The third voice, 雲哲** (`assets/audio-tw-m.pack`) | 24 MB in the repository. A device holds it only if he has chosen it there | The one male voice in Settings → Audio & strokes. It has 2,044 clips, up to Book 3 Lesson 4, and was built because he asked for a male voice on 14 November | Take it out if he never chooses it. A device set to it would speak with 曉臻 |
| **`voice.html`** and its link, "Record your own voice" | 8 KB | The page that records the sentence a cloned voice is made from | Keep while the voice work is parked; it costs nothing |
| **The second voice, 曉臻** (`assets/audio-tw.pack`) | 19 MB | What a device speaks with when Kate's pack cannot be loaded | Keep |
| **口試, the exam simulator** (Drill → More drills) | 2.5 KB | Three minutes of speaking on a lesson with its points and words drawn for him. It records, it does not judge | Keep: it is small, and the only drill for a whole answer aloud |
| **The tone coach** | 36 KB | Recording himself and seeing his tones | Keep; his verdict with a real microphone is still open |
| **The Clean palette** (Settings → Palette) | 1.7 KB | The white and grey look beside Paper | Out only if he is sure of Paper: every change of colour is checked twice because of it |
| **Print 田字格** (Home, Catch-up) | 0.8 KB | The printed sheet for writing on paper | Keep while he writes on paper |

The space a pack takes in git's history stays after it is taken out; what shrinks is the folder, and what GitHub Pages serves.
