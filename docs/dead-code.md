# Dead code: what nothing uses, and how we know

Looked for on 1 January 2027 on v114 (prompt 20, part 3), **taken out in v128** (prompt 20, part 4, done with prompt 17's own clean-up of the code). The app is a few KB smaller for it, which nobody will notice; what is gained is that whoever reads the code reads only what runs.

## How it was checked

1. **By name** (on v114). Every name defined at the top of a file in `js/` (2,168), every class (859), colour variable (66), animation (19) and id in the page, and every setting (65) was searched for in `js/`, `index.html`, `voice.html`, `sw.js`, `data/` and `tools/`, comments left out.
2. **By running it.** `node tools/snap.mjs run --coverage` on v114: 6,405 steps of 255 runs. 1,899 of 2,054 named functions were called, 155 were not.
3. **By following the callers.** Each function that was not called was traced back, caller by caller, to a screen that was recorded. One with no way back to a screen is dead, or only a tool uses it.
4. **For a class**, the place in the code was read: a name that is also an ordinary word (`rule`, `lesson`, `known`) is found everywhere and proves nothing. Only a class attribute, `className`, `classList` or a `cls:` field counts.

**What this cannot see:** two classes that both exist and never stand on the same element (`.a.b`). Only those met by chance are below.

### Traps

- Class names put together in code: `tone0`–`tone4`, `s0`–`s4` (`grasp`, `gr-dot`, `cftile`), `lvst` with `sg` `ss` `sm` `sr` `sw`, `hm1`–`hm4`, `k1`–`k5`, `kw` `kr` `km` `ks` `kg` `ka`, `pg-slot` with `g0`–`g5`, `dtag` with `d1` `d2`, `c1`–`c4` (`CONF`). A search for the whole name does not find them. They are all in use.
- Handlers in the page call functions by name, inside text (`onclick="usShow()"`).
- Functions that run where they stand (`mountSyncUI`, `armOnce`, `linkFromHash`, `showInstallHint`) have a name that appears once.
- Files asked for by a name put together in code: the three `assets/*-index.json`, `assets/kate-s/*.pack`.

## What went in v128

- **Functions:** `tlShort` (`js/brain.js`), `lvCatBar` (`js/levels.js`), and the setting `S.settings.ghost` (`js/core.js`), which was set and read nowhere. A deck that has it keeps it: it harms nothing, and no deck is touched for it.
- **Styles** (3 KB of `css/app.css`): `.seal`, `.mast .eng`, `.fc .bar.t`, `.wbtn.kn`, `.compline`, `.ticker`, `.tchip`, `.wchip`, the first of the two sets `.hm1`–`.hm4`, `.rule`, `.cu`, `.lpline`, `.strat3`, `.my-chips.bar`, `.lvcats`, `.exlist`, the names `.tag.mat`, `.tag.known`, `.lesson`, `.gpt`, `.tl-scrub`, `.dcl` out of lists that stay, and the colour `--ghost`.
- **Not `KN_GAPS`** (`js/know.js`), which this list called dead: v116 has read it since. A list like this is true of one version; every name was looked up again before it went.
- **In v127**, with the older books' review: the halves of its card that no word could reach ([decisions.md](decisions.md), v127).

## Not sure: these stay

| What | Where | Why it stays |
|---|---|---|
| `tmForecast` (727 bytes), `knHeld` (63) | `js/term.js`, `js/know.js` | The app never calls them, but `tools/term_sim.mjs` does (the forecast, and its self-test in the release check). |
| `dlgWords` (139 bytes) | `js/library.js` | The app never calls it; `tools/snap/taps/library.mjs` does. |
| The move from a deck under the old key, `shida_b1_fsrs_v1` | `js/core.js`, about 59–75 | Runs only on a device never opened since. None of his is known to be, and it is small. |
| The one-time moves behind flags (`_v38`, …) | `js/boot.js` | Each has run on his deck. They run again when an old backup is imported, and that is when they matter. |
| The clearing of `zika_fb_config` and `zika_moe_v1` | `js/boot.js` | Two lines that remove what old releases kept. Done on every device by now, most likely. |
| `VOICE_PACKS.me`, marked `unbuilt` | `js/audio.js` | The place of his own voice: parked with the voice work. |

## Reached only by hand: not dead

On v114 the harness never called 155 functions, each with a way back to a screen it did record. v128 has steps for them (`tools/snap/taps/byhand.mjs`, scenario `taps-byhand`), and the count no longer forgets what was called before a scenario reloads the page. **On v128 2,212 of 2,250 named functions are called; 38 are not**, and these are what is left of the app's own:

- `appRefresh` (the reload button: the page goes) and `bkPut` (keeps the backup file's handle, which only a real file picker gives). The update itself is in `tools/swtest.mjs`.
- `sdExport` (`js/study.js`, Export study data: it hands over a file).
- `sdIsOut` and `sdName` (`js/study.js`): a teacher's mark that is put in again after another answer was taken back, and then taken back itself.
- `mgUnAt` (`js/merge.js`): run by `tools/merge_deck.mjs selftest` instead. `tmForecast` and `knHeld`: the table above.

The others are not functions of their own: what runs when something fails (`onerror`, `onabort`), one-letter helpers, the stand-ins for storage, and parts of the QR library. To look again: `node tools/snap.mjs run --coverage --size phone --out <folder>`, then `never-called.txt` in it.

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
| **口試, the exam simulator** (Drill → More drills) | 4 KB | Three minutes of speaking on a lesson with the patterns and words he chooses. It records, it does not judge | Rebuilt in v118 (`js/exam.js`): in use |
| **The tone coach** | 36 KB | Recording himself and seeing his tones | Keep; his verdict with a real microphone is still open |
| **The Clean palette** (Settings → Palette) | 1.7 KB | The white and grey look beside Paper | Out only if he is sure of Paper: every change of colour is checked twice because of it |
| **Print 田字格** (Home, Catch-up) | 0.8 KB | The printed sheet for writing on paper | Keep while he writes on paper |

The space a pack takes in git's history stays after it is taken out; what shrinks is the folder, and what GitHub Pages serves.
