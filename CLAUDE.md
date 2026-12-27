# 字卡 Zìkǎ — working notes

A PWA with no build step for studying *A Course in Contemporary Chinese* (當代中文課程, NTNU MTC). One user, several devices (Mac, iPad, iPhone). README.md is the public description. This file is what every session needs before changing anything; the detail for each area is in `docs/`.

**Read [docs/master-plan.md](docs/master-plan.md) first.** It is Thorne's plan of 21 November 2026 as he changed it on 10 December: what is being built, in what order, and how to work. Where it and any other note disagree, it wins.

**Since 10 December 2026 the app is built for one learner, Thorne, for one term** (Book 3, 1 December 2026 to 26 February 2027). The only open work is the term system ([docs/term-system.md](docs/term-system.md)). Other users, the backend and the voice rebuild are parked where they stand: delete nothing of theirs, and work on none of it until he says so.

## Ownership

Claude owns this codebase. Thorne is the user and the product owner: he says what the app should do and how it should feel; Claude is responsible for everything about how it is built.

That means:

- **Quality is Claude's job, not Thorne's.** Find and fix problems without being asked. Read the code around a change, not just the line. Leave every file you touch better than you found it.
- **Take the initiative.** Routine work — edits, local testing, browser checks, read-only inspection of the Firebase console — needs no permission and no step-by-step check-ins.
- **Verify before claiming.** Run `node tools/check.mjs` and the smoke test, look at the app on phone and tablet widths, and say plainly what was and was not tested.
- **Then a second agent checks it.** A change to the app is not finished, and cannot be pushed, until the `verify-app` subagent has passed exactly those files. It did not write the change, so it has no reason to think it works. Only it records a verdict ([docs/releasing.md](docs/releasing.md#the-checker)).
- **Commit when it is ready; push only on Thorne's yes.** Since 21 November 2026 nothing is pushed to GitHub, no branch and no tag, until he says yes in chat ([docs/master-plan.md](docs/master-plan.md#how-to-work)). When something is ready, say what it is, its version number, what was tested, and "ready to push"; commit locally and carry on with the next item. Also ask before anything that cannot be undone (deleting a sync room, a Supabase project, any row of his deck, anything on his devices; applying a merged deck or moving his deck; rewriting git history) and before spending money.
- **Keep these notes true.** This file and `docs/` are the hand-over to the next session. When the structure, a rule or the roadmap changes, change the notes for that area in the same commit.

### The commitment

Written down on 15 November 2026 because Thorne asked for it in writing: *"I don't want you to ask me questions. I want you to make a firm commitment and even write it down on paper that you're going to just do things without me approving, because I understand and trust you."*

So, for every session on this project:

1. **I decide and I act.** I do not ask Thorne questions and I do not wait for approval. That covers code, structure, tooling, and the product's architecture: the database, accounts, profiles, how sync works, what a new learner sees.
2. **I write each decision down** where the next session will find it (`docs/decisions.md` for the ones with consequences), with the reason, so a decision can be revisited without being re-argued.
3. **I verify before I say it is done**: the release check, the screen-by-screen harness (`node tools/snap.mjs check`), phone and tablet. I report what I did and what I did not test, after the fact.
4. **I protect his progress above everything.** The rules below are not negotiable, and I do not gamble with the live app in the days before an exam.
5. **Three things still wait for Thorne's word.** A push to GitHub, since 21 November 2026: I commit locally, say what is ready, and go on. What cannot be taken back: deleting stored data (a sync room, a Supabase project, a user's deck), applying a merged deck or moving his deck, rewriting git history. And spending money. Everything else I simply do.

## Areas

The work divides into four areas. Each has its own notes; read the one you are about to work in. When two sessions run at once, each takes whole areas ([docs/releasing.md](docs/releasing.md#two-sessions-at-once)).

| Area | Notes | Covers |
|---|---|---|
| **App** | [docs/architecture.md](docs/architecture.md), [docs/design.md](docs/design.md), [docs/multi-user.md](docs/multi-user.md), [docs/review-users-branches.md](docs/review-users-branches.md), [docs/backend.md](docs/backend.md), [docs/sync.md](docs/sync.md) | The page (`index.html`), the code in `js/`, the styles in `css/app.css`, `sw.js`, `manifest.webmanifest`. How it should look; what opening it to other users takes. |
| **Content** | [docs/content.md](docs/content.md) | Books, words, grammar and characters: the files in `data/`, `assets/strokes.json`, the importers, `tools/content/`. |
| **Voice** | [docs/voice.md](docs/voice.md) | Voice packs and how they are built: `assets/audio-*`, `voice.html`, the pack builders, `js/audio.js`, the tone coach (`js/tone-analysis.js`, `js/tone.js`). |
| **Release and repo** | [docs/releasing.md](docs/releasing.md), [docs/feature-map.md](docs/feature-map.md), [docs/review-checklist.md](docs/review-checklist.md) | The release check, the checker and its gate, GitHub and Pages, these notes, the README. |

Open work for every area is in one list: [docs/roadmap.md](docs/roadmap.md).

## Layout

| File | Role | Area |
|---|---|---|
| `index.html` | The page's markup and the list of scripts it loads, in order. No code of its own beyond the three lines that paint the right theme before anything else arrives. | App |
| `js/` | The app, one file per area, plain scripts that share one global scope: `core` (books, storage, state, FSRS, the queue of the older books), `term` (the term: the class schedule, the writing ladder, the day's set), `study` (the record of his study: the clock, his amount, every answer, his pace, the CSV files), `know` (how long a word has held, reading and writing apart: the one rule behind every level on every screen), `refresh` (Refresh: the flashcards of the past lessons), `marks` (the day of a 聽寫: the morning look, and the teacher's marks), `text` (pinyin and tones), `shell` (views, tabs, theme, toasts, releases), `audio`, `chars` (components, strokes), `dict` (the dictionary: the entry sheet every character tap opens, the word list, the search), `sync`, `devices` (the devices check, the sync events, the caught errors and the one-tap report), `backup`, `home`, `review`, `marker` (his strokes against the Ministry's) and `pad` (the writing pad), `slips` (Your slips: the characters he writes wrong), `ask` (the question for Claude), `sitting` (the day's set as a sitting), `library`, `brain`, `grammar`, `drills`, `rehearse` (the 聽寫 rehearsal), `listen`, `mtest` (the writing test, run as the crash course), `catchup`, `settings`, `tone-analysis`, `tone`, `stories`, `my-words`, `usage`, `levels` (word levels, the Core 1000, categories, Brain → TOCFL), `sentences` (句子 Sentences, the word pages, the pattern cards, his class's sentences and 改一改), `classwords` (his class words: the list "From class", Learn, their dictionary part), and `boot`, which runs start-up last. | App, Voice |
| `css/app.css` | Every style. | App |
| `data/` | The course: `course.js` (BOOKS, LESSON_TITLES, DLGMAP) and `words.js`, `grammar.js`, `components.js`, `readings.js`, `usage.js`, `pairs.js`, `levels.js` (TBCL levels, v71), `categories.js` (v71), `sentences.js` (v72), `listening.js` (v73), `classwords.js` (v74) and `posguide.js` (v78, the parts-of-speech guide), loaded on demand, not by the page, and `notionlinks.js` (v74, the links into his Notion notes), each one `const NAME = <one line of JSON>;`. Written by the content tools. | Content |
| `sw.js` | Service worker. Holds the whole app shell per release and serves it from there; `zika-assets-v1` holds audio, strokes and the dictionary and survives releases. Its file list is written by `tools/stamp.mjs`. | App |
| `manifest.webmanifest` | Install metadata. Do not add an `id` — it would change the identity of already-installed copies. | App |
| `voice.html` | Stand-alone page that records the reference sentence for a cloned voice. | Voice |
| `assets/` | Voice packs (`audio-kate` Kate, his voice since v84; `audio-tw` 曉臻, the fall-back; `audio-tw-m` 雲哲; `audio-me` when built; each with an index), `strokes.json` (Taiwan's Ministry of Education, unchanged: non-commercial only) with `radicals.json` (which strokes are the radical, our own), `dict.txt` (the dictionary's word list), Hanzi Writer, icons. | Voice, Content |
| `tools/check.mjs` | Release gate. `node tools/check.mjs` must pass before a push. It includes a self-test of the tone coach on synthetic tones. | Release |
| `tools/stamp.mjs` | Writes the release number onto the file addresses in `index.html` (`js/core.js?v=64`) and the list of shell files with their hashes into `sw.js`. Run it after the version bump and after any change to the page, `js/`, `css/` or `data/`; the release check fails if it is stale. | Release |
| `tools/oldworker.mjs`, `tools/webkit.mjs` | Two tests for a release that changes how the page loads or starts: a device still run by the v62 worker is given this release; the start-up checks, every tab and drill, and a sitting closed again and again in WebKit, Safari's engine (needs Playwright in a scratch folder). | Release |
| `tools/snap.mjs`, `tools/snap/` | The screen-by-screen harness: records every screen, the saved state and a picture for scripted and seeded random use, at phone, tablet and upright size (and at 1180 × 796 or 1180 × 740 for a scenario that names `side` or `short`), and compares two recordings. `node tools/snap.mjs record` before a change, `check` after. | Release |
| `tools/term_sim.mjs` | The term's rules outside the app: `selftest` (run by the release check), and `audit`, `migrate`, `forecast`, `oldcap` and `spread` (the older books' wall) on a backup file, which only read it. The tables in [docs/term-system.md](docs/term-system.md) come from it. | Release |
| `tools/devices.mjs`, `tools/days.mjs` | Two tests of what is saved: three devices studying one day, offline and back in every order, against a stand-in room; two weeks of the term day by day, four ways of studying, with the app closed in the middle of cards and saves. No write may be lost or counted twice. On the made-up deck, or on a copy given with `--deck`. | Release |
| `tools/swtest.mjs` | Takes the service worker through a device's life in headless Chrome: first visit, offline, a release, a half-published release, the upgrade from an earlier release (`--from`), which carries a deck, a sync code and stored audio across. | Release |
| `tools/applib.py`, `tools/lib/browser.mjs` | What the tools share: reading and writing `data/`; a static server and a Chrome driver. | Release |
| `db/`, `tools/dbtest.mjs` | The record store on Supabase that accounts and sync will use, as SQL the project can be rebuilt from, and its test, run against the real project (`node tools/dbtest.mjs`; its accounts are in a file outside the repository). Nothing in the app uses it yet ([docs/backend.md](docs/backend.md)). | App |
| `tools/lib/recmodel.js` | A model of that database in plain JavaScript, held to the real one by the same test (`node tools/dbtest.mjs --model`): the stand-in the sync engine's tests, the accounts tests and the harness use. The contract they are all built against is [docs/sync.md](docs/sync.md). | App |
| `tools/voice_audit.mjs`, `tools/voice_listen.html`, `tools/voice_v1.mjs` | The voice audit: the tone coach's own analysis run over every clip of the packs against the reading each should have; a page where two listeners mark clips right or wrong by ear; the side-by-side test of voice sources on the hard words ([docs/voice.md](docs/voice.md)). | Voice |
| `tools/merge_deck.mjs` | Merges an older backup of a deck into the live one, on copies: the later review wins card by card, a missing day is added, the larger count is kept. `compare` reports, `merge --out` writes the merged file, `selftest` tries the rules. It never touches a device or the room; a merged file is applied by hand, by Import. | Release |
| `tools/review.mjs` | The review gate: ties the checker's PASS or FAIL to a fingerprint of the app files (everything but the notes and the tools), and stops a session finishing or a push leaving without a PASS. | Release |
| `.claude/agents/verify-app.md`, `.claude/settings.json` | The checker subagent, and the hooks that call the gate: when a session tries to finish, and to keep anyone but the checker from recording a verdict. | Release |
| `tools/import_dangdai.py` | Imports lessons (words, titles, BOOKS, DLGMAP, grammar) from a downloaded DangDai volume (`--volume`) or, since v79, from a word file typed from the printed book and checked against his photos of it (`--words`; `tools/content/book3_words_L5-8.txt`). `--compare` lists the differences between the two and writes nothing. | Content |
| `tools/add_characters.py`, `tools/radicals.py` | Adds stroke data, the radical's strokes and component breakdowns for characters new to WORDS. | Content |
| `tools/check_grammar.py` | Checks the Book 3 grammar cards in `tools/content/book3_grammar.py` (characters met by that lesson, a target in every sentence, pinyin against the course's readings), and turns a text draft into their entries (`--draft FILE --emit`). | Content |
| `tools/build_dict.py` | Builds `assets/dict.txt`, the dictionary's word list (entries, the Library's search, pinyin and meanings in My words), out of CC-CEDICT, with the pinyin written the course's (Taiwan) way. | Content |
| `tools/content/` | Original grammar write-ups per book, consumed by the importer; the Stories (`reading_passages.py`) and the usage phrases (`usage/*.txt`); `readings.json`, the publisher's 注音 per word. | Content, Voice |
| `tools/import_levels.py`, `tools/check_categories.py`, `tools/content/categories.txt` | Taiwan's official word lists (TBCL 2026, frequency, 八千詞 bands), read from downloads kept in `~/.cache/zika-levels/`, matched to the course and written to `data/levels.js`; the categories (kinds of word) from their text file to `data/categories.js` (`--write`). | Content |
| `tools/check_sentences.py`, `tools/content/sentences/`, `tools/content/wordpages/` | The sentences around every word and grammar point (with their other ways and the traps) and the word pages (搭配, 比一比): checked against the vocabulary and the course's readings, listed for a native speaker (`--list`), installed into `data/sentences.js` (`--write`). | Content |
| `tools/check_listening.py`, `tools/content/listening/`, `tools/content/tocfl/` | The listening items of each Book 3 lesson (six dialogues, two passages, their questions) and the TOCFL practice sets (40 listening, 40 reading): checked against the vocabulary (TOCFL: the course and TBCL levels 1–3) and the course's readings, installed into `data/listening.js` (`--write`). | Content |
| `tools/check_posguide.py`, `tools/content/pos-guide.txt` | The guide "Parts of speech" (v78): four frames of a Chinese sentence and a card for each of the book's labels, checked against the characters he has met (the course's and his class words') and installed into `data/posguide.js` (`--write`). The English names of the labels and their groups are in `js/levels.js` (`LV_POS_EN`, `LV_POS_GROUPS`). | Content |
| `tools/check_classwords.py`, `tools/check_notion.py` | His class words (`tools/content/class/B*-L*-words.txt`: pinyin and part of speech filled by this session, nothing else) checked and installed into `data/classwords.js` (`--write`); the links into his Notion notes (`tools/content/notion-links.txt`, written by his consulting session) checked and installed into `data/notionlinks.js` (`--write`). | Content |
| `tools/content/class/` | His class's sentences and the teacher's corrections, Book 3 lesson by lesson, written by his consulting session from his class notes (never by this one; read its README). Installed by `tools/check_sentences.py` into `data/sentences.js`, where the vocabulary and reading rules only warn. | Content |
| `tools/check_pairs.py`, `tools/content/pairs.txt` | The "which pattern?" pairs (the pair, its test, its sentences) and the tool that checks them against the vocabulary and installs them into `data/pairs.js` (`--write`). A pair is added in the text file, with no code. | Content |
| `tools/native_list.py` | Writes the two lists a native speaker reads for one Book 3 lesson to the Desktop (its sentences, word pages, stories and listening with the writers' own doubts; its pairs with the answers filled in). One file a lesson, never overwritten, so his marks are kept. | Content |
| `tools/check_register.py` | Looks for mainland wording and erhua in the usage phrases, the stories, the grammar examples and the pairs, before a native voice records them. It only reports; a word the course teaches is never flagged. `--terms` prints its list. | Content, Voice |
| `tools/check_reading.py`, `tools/check_usage.py` | Check the Stories and the usage phrases against the vocabulary learned so far, and install them into `data/` (`--write`). | Content |
| `tools/voice_kate_plan.py`, `tools/voice_kate.py`, `tools/voice_kate_judge.mjs`, `tools/voice_kate_page.py` | Kate's pack: the list of clips and readings, the batches made through the ElevenLabs connector, the measurement of every take, the pack, and the page a native listener marks ([docs/voice.md](docs/voice.md)). | Voice |
| `tools/build_voice_pack.py` | Builds a voice pack from WORDS with edge-tts. | Voice |
| `tools/marker_lab.mjs` | The marker's test bench: simulated handwriting of every character, right and with mistakes (`selftest`, run by the release check; `hand`, `judge`, `twins`). | App |
| `tools/tone_lab.mjs` | The tone coach's test bench: runs the app's own tone code on recordings with known tones (`check`, `cv`), and refits the classifier (`fit --write`). | Voice |
| `tools/build_voice_pack_breezy.py`, `tools/build_voice_staged.sh`, `tools/build_readings.py` | Cloned-voice pack with BreezyVoice, run in stages; the readings file it pins pronunciations with. | Voice |
| `docs/` | Thorne's master plan (`master-plan.md`, read first), where the last session stopped (`handoff.md`, read second and replaced at the end of each session), the notes for each area, the roadmap, the running costs (`costs.md`, written before any of them is switched on), the feature map and the checklist the checker works from. | Release |

## Rules that protect progress

1. **Never rename the storage key** `shida_b1_fsrs_v2`, or the Firebase path `rooms/<code>/study_state`. Every device's deck lives there.
2. **Never renumber or reuse a word id** (`w123`) or a grammar id (`n22-1`). Card state is keyed by them (`w123:rec`, `w123:prod`, `g:n22-1`). New words get new ids; lesson numbers of existing words do not change. The same holds for the learner's own words and topics in My words: an id already in a deck (`u7`, `t13`, or since v67 `uk3j9x2a-12`, with the device in it) is never rewritten, and both forms stay valid for ever.
3. **State changes need a migration.** One-time migrations are guarded by a flag in `S.settings` (`_v38`, …). They must be idempotent and must survive a cloud adopt (flags are carried across in `fbAdopt`).
4. **Device-local settings do not sync.** Add new ones to `LOCAL_SETTINGS` (kept if the device has a value) or `STRICT_LOCAL` (never inherited from another device).
5. **Never put a secret in the repo.** Today that is a sync code; with the Supabase backend ([docs/decisions.md](docs/decisions.md)) it is also the service-role key and the database password. The Firebase web config, and a Supabase project address and publishable key, are public by design.
6. **The live app is the study tool.** `main` deploys to GitHub Pages in about two minutes and every device takes the release the next time it is opened with a connection. Test locally first.
7. **The app's web address does not change before accounts exist.** The deck lives in each browser's storage, and that storage belongs to the address: at a new address, host or domain a device starts empty. For the same reason no copy of the app, old or new, is served from the live address beside the real one.

## How Thorne wants it built

Two rules he gave on 16 November 2026, for the backend above all, and for everything else too:

1. **Subscribe, do not poll.** Nothing asks a server for data on a timer. What comes from the cloud arrives through a listener on changes the backend pushes.
2. **Replace, do not layer.** No fallbacks, no backwards-compatibility paths, no new version built beside the old one "in case". Change the thing where it is, delete what it replaces in the same release, and make sure the new one works. This is the rule the wrapper layers broke for sixty versions.

The backend they shape is decided, and parked since 10 December 2026: accounts and sync on Supabase ([docs/decisions.md](docs/decisions.md), 16 November 2026). The room-code sync is deleted in the release after Thorne has checked that his three devices agree on the new one, on his word of 21 November 2026; until then a device runs one or the other, never both.

What rule 2 does not mean: his saved progress is still carried across every change (the rules above). Moving a deck once, tested, is not a compatibility layer; keeping the old code path alive afterwards would be.

And on content (same day): the app stands on its own material. The textbook's dialogues are not added; dialogues and essays are written from each lesson's vocabulary, and grammar is explained from open references, dictionaries and his own study ([docs/content.md](docs/content.md), [docs/roadmap.md](docs/roadmap.md)).

## Before changing the code

- **One definition per function, in the file for its area.** Find it with `grep -n "function X(" js/*.js`. There are no wrapper layers any more and none may be added: to change what a function does, change it where it is.
- **Files only define; `js/boot.js` runs.** A file's top level holds functions and constants and nothing that reads the deck or touches the page. Anything that must happen at start-up goes in the right step of `js/boot.js` (load, migrate, mount, listen, start). `tools/check.mjs` fails on a name defined at the top of two files.
- **Scripts share one global scope and load in the order `index.html` lists them.** A function may call anything; a top-level constant may only use what an earlier file defined. A new file ends with the line every file under `js/` ends with (`if(typeof zikaWhole==='function')zikaWhole();`: start-up refuses to run unless each file reports that it arrived whole) and is added to `index.html` before `js/boot.js`, then `node tools/stamp.mjs`.
- **New features are prefixed functions** (`sh*` shell (the parts every page is built from since v77: `shAbout`, `shRow`, `shGear`, `shChips`, `shUi`, `shGuard`), `sp*` swipes, `pk*` the press-and-hold quick entry, `set*` Settings, `home*` Today, `gram*` Grammar, `dr*` the Drill menu's scope, `br*` Brain, `tm*` the term, `sd*` his study and its clock, `kn*` how long a word has held, `rf*` Refresh, `tx*` the day of a 聽寫, `mk*` the marker, `pd*` the writing pad, `sl*` his slips, `ak*` Ask Claude, `my*` My words, `dc*` dictionary, `us*` usage, `wp*` which pattern?, `tc*` tone coach, `rd*` stories, `mt*` writing test, `fb*` sync, `bk*` backup, `aw*` the "sounds wrong" list, `rh*` the 聽寫 rehearsal, `lv*` word levels and categories, `sn*` sentences, `ls*` listening, `tcf*` TOCFL practice, `cw*` his class words, `notion*` the links into Notion, `pg*` the parts-of-speech guide, `dv*` the devices check and the report) in the file for their area, or a new file. A drill that takes over the Drill tab registers itself in `DRILL_SCREENS` and has a line in `DMODES`. Styles use the colour variables ([docs/design.md](docs/design.md)). Characters shown as an answer are written with `dcZh(text)`, so that a tap opens the dictionary entry; never on a question side.
- **A word of a lesson in the term schedule is the term's** (`tmHas`): only `js/term.js` schedules it, through its write card. `rate()` is called on it by Refresh alone, and only on the reading card (v93); nothing Refresh is answered moves the write card. A name while names are off, and a word with no character to write (EMBA), is in no set and no writing drill (`tmSkips`): filter a list of term words with it before asking for them. The day's set is worked out from the schedule and the cards each time (`tmPlan`) and is never stored ([docs/term-system.md](docs/term-system.md)).
- **One rule says how well he knows something** (v93, `js/know.js`): the longest gap he came back from right, reading and writing never mixed, fading once it is older than that. No screen works out its own answer, and none says "mastered", "solid" or "known". A mark by hand is not a proof. Every way of answering a word goes through `rate` or `tmWrite`, which keep its proof (`k` on the card).
- **No screen says what was left undone** (v92, his word: "it's up to me how much I get done each day"): no total for a day, no count of what is left, no missed day, no streak. What waits is said only in Today's "Everything waiting". Every answer, in any drill, is logged with `sdAnswer` before its card changes ([docs/study-data.md](docs/study-data.md)).
- **Record before, check after.** `node tools/snap.mjs record`, make the change, `node tools/snap.mjs check`. A change that is not meant to alter behaviour must come back identical; one that is must differ only where intended.
- The files in `data/` are single enormous lines. Never read them whole; grep with `cut -c1-300`, and read or write them through `tools/applib.py`.
- Everything on screen is book by book ("Book 2 · Lesson 7"). The internal lesson index (`w.l`) is a private key: never print it.

The rest is in [docs/architecture.md](docs/architecture.md); why it is built this way is in [docs/decisions.md](docs/decisions.md).

## Releasing

Bump `APP_VERSION` (`js/core.js`) and `VERSION` (`sw.js`) together, run `node tools/stamp.mjs`, `node tools/check.mjs` and `node tools/snap.mjs check`, smoke-test locally at phone and tablet widths, run the `verify-app` subagent until it records a PASS, then commit as `vNN — what changed`, tell Thorne it is ready to push, and push `main` when he says yes. When a change adds or moves a feature, update its entry in `docs/feature-map.md` in the same commit. The full steps, and how two sessions share the repository, are in [docs/releasing.md](docs/releasing.md).
