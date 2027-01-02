# 字卡 Zìkǎ — working notes

A PWA with no build step for studying *A Course in Contemporary Chinese* (當代中文課程, NTNU MTC). One user, several devices (Mac, iPad, iPhone). README.md is the public description. This file is what every session needs before changing anything; the detail is in `docs/`.

**Read [docs/master-plan.md](docs/master-plan.md) first.** It is Thorne's plan of 21 November 2026 as he changed it on 10 December: what is being built, in what order, and how to work. Where it and any other note disagree, it wins.

**Since 10 December 2026 the app is built for one learner, Thorne, for one term** (Book 3, 1 December 2026 to 26 February 2027). The only open work is the term system ([docs/term-system.md](docs/term-system.md)) and the prompts he writes for it ([docs/prompts/README.md](docs/prompts/README.md)). Other users, the backend and the voice rebuild are parked where they stand: delete nothing of theirs, and work on none of it until he says so.

**Then, at the start of a session:** [docs/handoff.md](docs/handoff.md) (what is live, what waits for him, what is next) and [docs/roadmap.md](docs/roadmap.md) (what is open). **Only when the work needs it:** the notes of the area you work in (below), [docs/layout.md](docs/layout.md) (what every file is for), [docs/decisions.md](docs/decisions.md) (why it is built this way), [docs/dead-code.md](docs/dead-code.md). **`docs/archive/` is not read** unless you are looking for history: what is there is no longer true or is done.

## Ownership

Claude owns this codebase. Thorne is the user and the product owner: he says what the app should do and how it should feel; Claude is responsible for everything about how it is built.

That means:

- **Quality is Claude's job, not Thorne's.** Find and fix problems without being asked. Read the code around a change, not just the line. Leave every file you touch better than you found it.
- **Take the initiative.** Routine work — edits, local testing, browser checks, read-only inspection of the Firebase console — needs no permission and no step-by-step check-ins.
- **Verify before claiming.** Run `node tools/check.mjs` and the smoke test, look at the app on phone and tablet widths, and say plainly what was and was not tested.
- **Then a second agent checks it.** A change to the app is not finished, and cannot be pushed, until the `verify-app` subagent has passed exactly those files. It did not write the change, so it has no reason to think it works. Only it records a verdict ([docs/releasing.md](docs/releasing.md#the-checker)).
- **Commit when it is ready; push only on Thorne's yes.** Since 21 November 2026 nothing is pushed to GitHub, no branch and no tag, until he says yes in chat ([docs/master-plan.md](docs/master-plan.md#how-to-work)). When something is ready, say what it is, its version number, what was tested, and "ready to push"; commit locally and carry on with the next item. Also ask before anything that cannot be undone (deleting a sync room, a Supabase project, any row of his deck, anything on his devices; applying a merged deck or moving his deck; rewriting git history) and before spending money.
- **Keep these notes true.** This file and `docs/` are the hand-over to the next session. When the structure, a rule or the roadmap changes, change the notes for that area in the same commit. At the end of a session [docs/handoff.md](docs/handoff.md) is replaced, and the old one goes to the archive, on top of [docs/archive/releases.md](docs/archive/releases.md).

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

Open work for every area is in one list: [docs/roadmap.md](docs/roadmap.md). What each file, tool and data file is for: [docs/layout.md](docs/layout.md).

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
- **New features are prefixed functions** (the prefix of each part is in [docs/layout.md](docs/layout.md#the-prefix-of-each-part); every speaker of a line goes through `ks*`: `playAudio`, `ksSay`, `ksRead`, `lsSay`) in the file for their area, or a new file. A drill that takes over the Drill tab registers itself in `DRILL_SCREENS` and has a line in `DMODES`. Styles use the colour variables ([docs/design.md](docs/design.md)). Characters shown as an answer are written with `dcZh(text)`, so that a tap opens the dictionary entry; never on a question side.
- **A word of a lesson in the term schedule is the term's** (`tmHas`): only `js/term.js` schedules it, through its write card. `rate()` is called on it by Refresh alone, and only on the reading card (v93); nothing Refresh is answered moves the write card, and nothing a round of Learn again is answered does either, but for a word never started and, asked first, one due today and not seen today (v98). A name while names are off, and a word with no character to write (EMBA), is in no set and no writing drill (`tmSkips`): filter a list of term words with it before asking for them. The day's set is worked out from the schedule and the cards each time (`tmPlan`) and is never stored ([docs/term-system.md](docs/term-system.md)).
- **One rule says how well he knows something** (v93, `js/know.js`): the longest gap he came back from right, reading and writing never mixed, fading once it is older than that. No screen works out its own answer, and none says "mastered", "solid" or "known". A mark by hand is not a proof. Every way of answering a word goes through `rate` or `tmWrite`, which keep its proof (`k` on the card).
- **A round has the screen to itself on a phone** (v97): a screen he answers on is named in `bootBusy()` (`js/boot.js`), which hides the header and the tabs through `shQuiet()`; its way out is in sight without scrolling (a new one: in its top line). Large files wait for the first card (`shWarm`).
- **No screen says what was left undone** (v92, his word: "it's up to me how much I get done each day"): no total for a day, no count of what is left, no missed day, no streak. What waits is said only in Today's "Everything waiting". Every answer, in any drill, is logged with `sdAnswer` before its card changes ([docs/study-data.md](docs/study-data.md)).
- **Record before, check after.** `node tools/snap.mjs record`, make the change, `node tools/snap.mjs check`. A change that is not meant to alter behaviour must come back identical; one that is must differ only where intended.
- **No `id` in `manifest.webmanifest`**: it would change the identity of already-installed copies.
- The files in `data/` are single enormous lines. Never read them whole; grep with `cut -c1-300`, and read or write them through `tools/applib.py`.
- Everything on screen is book by book ("Book 2 · Lesson 7"). The internal lesson index (`w.l`) is a private key: never print it.

The rest is in [docs/architecture.md](docs/architecture.md); why it is built this way is in [docs/decisions.md](docs/decisions.md).

## Releasing

Bump `APP_VERSION` (`js/core.js`) and `VERSION` (`sw.js`) together, run `node tools/stamp.mjs`, `node tools/check.mjs` and `node tools/snap.mjs check`, smoke-test locally at phone and tablet widths, run the `verify-app` subagent until it records a PASS, then commit as `vNN — what changed`, tell Thorne it is ready to push, and push `main` when he says yes. When a change adds or moves a feature, update its entry in `docs/feature-map.md` in the same commit. The full steps, and how two sessions share the repository, are in [docs/releasing.md](docs/releasing.md).
