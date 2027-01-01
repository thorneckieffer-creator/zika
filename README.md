# 字卡 Zìkǎ

A spaced-repetition study app for *A Course in Contemporary Chinese* (當代中文課程), the textbook series used at NTNU's Mandarin Training Center in Taipei. It covers Books 1, 2 and 3 in full: 2,079 words, 1,268 characters and 255 grammar points across 42 lessons, in Traditional characters with Taiwan readings.

**Live app:** https://thorneckieffer-creator.github.io/zika/

It is a single-page progressive web app with no build step and no server of its own. It installs to the Home Screen on iPhone, iPad and Mac, works offline, and keeps every device on the same deck through Firebase.

## What it does

| Area | What you get |
|---|---|
| **The term** | A class schedule in the deck: for each lesson, a 聽寫 date for each of its two word sets, a workbook date and a lesson test. A set opens three days before its 聽寫, every word of it is written once the day before, and every word of the lesson once the day before its test. Today shows what is coming, the day's set and one button. |
| **Scheduling** | The term's words climb a writing ladder: write the word from its meaning and pinyin, and it comes back in 1, 1, 1, 3, 7, 14 and 28 days; a miss sends it to the first rung. A day holds at most 100 writes and skipped days never stack. The older books run on FSRS-5. Grammar patterns come back after 3, 7, 14 and 28 days, five minutes a day. |
| **My words** | A personal deck for vocabulary met outside class: add one word or paste a list, pinyin and meaning fill themselves in from a bundled dictionary (Taiwan readings, works offline), and it is scheduled like the course but kept apart from it. Words are sorted into topics (food, getting around, work, your own), and a topic can be browsed or studied on its own. |
| **Older books** | Outside the day's set: *Catch-up* (words the writing test flagged, plus the hard list) and *Maintenance* (everything else), reviewed when there is time. |
| **Writing** | Paper-first. The writing test shows English and pinyin, you write the character on paper, then grade yourself. Missed words go to a printable 田字格 sheet that tapers ×20 → ×5 → ×1. |
| **Crash course (寫字測驗)** | Every word of a range of lessons, English and pinyin first, written on paper and then sorted into six piles from "don’t know it" to "wrote it". Every pile but the last feeds the Catch-up tab. |
| **Drills** | 認字 recognition, 聲調 tones, 聽寫 dictation, sentence dictation, "Which one?" confusables, reading sprint, sentence building, speaking. |
| **Tone coach (聲調教練, beta)** | Say a word into the microphone and see your pitch curve against the native speaker's, each tone graded, with a line on what to change. A map of the sixteen tone pairs shows which ones to practise, rounds can be words or short phrases, and every review card has a microphone to check that word on the spot. It is all computed on the device: no audio leaves it. |
| **Usage phrases (用法)** | Nearly every word comes with a sentence and short phrases that use it (搬東西, 搬到台北, 我下個月要搬到學校附近。), written only with characters already learned: about 9,700 across every lesson. They show on the answer side of a card; a drill lets you pick a lesson, browse its phrases, or be given the English and asked for the phrase. |
| **Dictionary** | Tap any character or word, on a card, in the Library or in the Brain, for its entry: reading, meanings, stroke order, how the character is built, example sentences from the course's own phrases, and the words that use it. The Library's search also looks through a bundled dictionary of 122,000 words (CC-CEDICT), and a word found there goes into My words with one tap. |
| **Characters** | Stroke-order animation, component breakdown (meaning part and sound part), phonetic series. |
| **Audio** | Bundled Taiwan voices: Kate (ElevenLabs) for nearly every word and character (the newest lessons wait for the next recording), and 曉臻 (female) and 雲哲 (male) for most of them, with the system voice as fallback. |
| **Brain** | A map of every character you know, by lesson and by word type, with a time-lapse; and the TOCFL map: where your words fall in Taiwan's official levels, the Core 1000 meter, each Book 3 lesson by level, and kinds of word. |
| **Yours** | Set your name, book and lesson in one place; day, night or automatic; the warm Paper palette or a neutral Clean one; six accent colours; study characters in sans, 明體 or 楷體. |
| **Notion** | Deep links to the lesson pages, and a confidence export (Hard / Learning / Know / Mastered) for the Characters table. |

## Install

**iPhone and iPad.** Open the live app in Safari, then Share → **Add to Home Screen**. The Home Screen app keeps its own storage, separate from Safari, so link it once (see below) and download the offline pack from **Settings → Offline & audio** while on Wi-Fi.

**Mac.** Use it in the browser, or install it from Chrome (address bar → Install) or Safari (File → Add to Dock). Desktop Chrome also enables the automatic backup file.

## Linking devices

Progress syncs through a shared *sync code*.

1. On the first device: **Settings → Cloud sync → Generate**.
2. On every other device: scan the QR code shown there, or type the code and tap **Link**.
3. On iPhone or iPad, repeat step 2 once inside the Home Screen app.

A device that has never been studied on adopts the cloud deck silently. If both sides hold progress, the app asks which copy wins and keeps the other for one undo.

The sync code is the only secret: anyone who has it can read and write that deck. Keep it out of screenshots and out of this repository.

## How it works

```
index.html            the page: its markup and the list of scripts it loads
js/                   the app, one plain script per area (review, drills, sync, My words, …); boot.js starts it
css/app.css           the styles
data/                 the course: books and lesson titles, words, grammar, character components, stories, usage phrases
sw.js                 service worker: holds each release whole and serves it offline; assets are cached separately
manifest.webmanifest  install metadata
voice.html            records a reference sentence for a cloned voice pack
assets/
  audio-kate2.*       Taiwan voice Kate (ElevenLabs), words + characters
  audio-tw.pack       zh-TW neural voice 曉臻 (female), 1,707 clips: words + characters
  audio-tw-index.json clip offsets into the pack
  audio-tw-m.*        zh-TW neural voice 雲哲 (male), same layout, offered in Settings when present
  strokes.json        Taiwan's stroke order for 1,269 characters (Ministry of Education)
  radicals.json       which of those strokes are the radical
  hanzi-writer.min.js stroke animation engine
  icon-*.png
tools/
  check.mjs                  release check: every file loads and parses, versions, data integrity
  stamp.mjs                  writes the release number onto the page's file addresses, and the list of app files and their hashes into sw.js
  oldworker.mjs              a device still run by the v62 service worker is given this release
  webkit.mjs                 the start-up checks in WebKit, Safari's engine (needs Playwright, installed elsewhere)
  snap.mjs                   records every screen and the saved state for scripted and random use; compares two recordings
  swtest.mjs                 takes the service worker through first visit, offline, a release and an upgrade
  review.mjs                 review gate: no change to the app is finished or pushed without the checker's PASS
  import_dangdai.py          imports lessons from a downloaded DangDai volume
  add_characters.py          adds stroke data and component breakdowns for new characters
  content/                   original grammar write-ups for new books; 注音 readings per word
  build_voice_pack.py        builds a voice pack from the word list (Microsoft neural voices)
  build_voice_pack_breezy.py builds a pack in a cloned voice (BreezyVoice), with
  build_voice_staged.sh        a staged runner and build_readings.py for pinned readings
  tone_lab.mjs               tone coach test bench: scores and refits the tone classifier on recordings with known tones
docs/                 working notes by area: architecture, content, voice, releasing, roadmap; the feature map and checklist
```

**State.** One JSON object in `localStorage` under the key `shida_b1_fsrs_v2`. The key name is historical and must not change, because every device's progress lives under it.

**Sync.** Firebase Realtime Database with anonymous sign-in. Each save writes the whole state to `rooms/<sync code>/study_state` after a short debounce; other devices listening on that code take it within about a second. When both copies hold work the other lacks (unsent changes, or a copy that is behind), the two are merged card by card and the result is sent back, so a day of study is never lost to a sync; an Import, a restore or an Erase is marked so that the other devices take it whole. The database rejects any write older than the one it holds. A sync code is twenty random characters, made on the device; a device without one never contacts Firebase. Settings that belong to a device (voice, theme, backup file, offline pack) do not sync.

**Offline.** The service worker serves the app shell network-first with a cache fallback, and keeps audio and stroke data in a separate long-lived cache so an app update never forces a second 22 MB download.

**Backup.** A dated copy a day in the cloud beside the deck (fourteen days, then one a week for eight weeks), a copy a day for fourteen days inside the browser, an optional file that desktop Chrome rewrites after every session, and manual export/import.

### Firebase setup (only if you fork this)

1. Create a Firebase project, add a Realtime Database, and enable **Anonymous** sign-in.
2. Register a web app and paste its config into `FIREBASE_CONFIG` in `js/sync.js`.
3. Publish the database rules in [firebase/database.rules.json](firebase/database.rules.json) (Realtime Database → Rules). They let a device with the code read its room and send a newer deck, and nothing more: a deck cannot be deleted or replaced by an older one, and a day's copy cannot be written twice.

## Development

```bash
python3 -m http.server 8791 --bind 127.0.0.1   # then open http://127.0.0.1:8791/ (the service worker stays off here)
node tools/snap.mjs record                     # before a change: record the app as it is
node tools/stamp.mjs && node tools/check.mjs   # after it: restamp the service worker, run the release check
node tools/snap.mjs check                      # and compare every screen with the recording
```

A release is a commit on `main`; GitHub Pages deploys it within a couple of minutes. There is no build step: the browser loads the files as they are. Each release bumps the version in two places that the check keeps in step: `APP_VERSION` in `js/core.js` and `VERSION` in `sw.js`.

`CLAUDE.md` is the starting point for anyone (or any assistant) changing the code: who owns what, and the rules that protect existing progress. The detail is split by area under `docs/`:

| Notes | What is in them |
|---|---|
| [docs/architecture.md](docs/architecture.md) | How the app loads and starts, what each file holds, the data schemas, scheduler, sync, the service worker. |
| [docs/decisions.md](docs/decisions.md) | Decisions with consequences, and why each was made. |
| [docs/design.md](docs/design.md) | How the app should look and feel, and what those choices rest on. |
| [docs/multi-user.md](docs/multi-user.md) | What it takes to open the app to other learners. |
| [docs/content.md](docs/content.md) | Adding a book: where the word lists come from and what may be copied. |
| [docs/voice.md](docs/voice.md) | Voice packs and the two builders. |
| [docs/releasing.md](docs/releasing.md) | The release steps, the checker, GitHub Pages, and working in two sessions at once. |
| [docs/feature-map.md](docs/feature-map.md) | Every feature: where it is, how to test it, what good looks like. |
| [docs/review-checklist.md](docs/review-checklist.md) | What a change is held against before it ships. |
| [docs/roadmap.md](docs/roadmap.md) | Everything still open, by area. |

## Roadmap

- **Books 3 and 4.** The words and grammar of all twelve lessons of Book 3 are in, from the publisher's 當代中文 app and the printed book (`tools/import_dangdai.py`, `tools/add_characters.py`), with their sentences, stories and listening; Book 4 comes next. Grammar explanations, example sentences and reading passages for the new lessons are written for this app rather than copied from the textbook.
- **Your own voice.** A voice pack cloned from a short recording of the learner, built with the open-source BreezyVoice model.
- **Other learners.** A clean first run, accounts, a deck per person, and sync that sends changes rather than the whole deck.

The full list, including known gaps, is in [docs/roadmap.md](docs/roadmap.md).

## Credits

Everything this app is made of that is not its own, with its licence: [CREDITS.md](CREDITS.md). In short:

Vocabulary lists follow *A Course in Contemporary Chinese* (NTNU Mandarin Training Center; Linking Publishing), compiled with Zhong Chinese. Scheduling is [FSRS-5](https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm). Stroke order: 中華民國教育部《國字標準字體筆順學習網》, <https://stroke-order.learningweb.moe.edu.tw/>, under [CC BY-NC-ND 3.0 TW](https://creativecommons.org/licenses/by-nc-nd/3.0/tw/) (`assets/strokes.json`, unchanged, from the npm package `taiwan-strokes`; non-commercial use only; 曬 alone is from Make Me a Hanzi). It is drawn with [Hanzi Writer](https://hanziwriter.org/). Component breakdowns are from Make Me a Hanzi. Dictionary panels use [萌典](https://www.moedict.tw/). QR codes use qrcode-generator (MIT). Word levels and frequencies are from 《TBCL華語文詞表2026修訂版》 and 《通用詞頻表》 by the National Academy for Educational Research (國家教育研究院), [coct.naer.edu.tw](https://coct.naer.edu.tw/page.jsp?ID=41), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (`data/levels.js`, and the order of the words in `assets/dict.txt`); band names are from 《華語八千詞表》 (SC-TOP), of which only a band number per course word is kept. The app is a personal study tool and is not affiliated with NTNU or the publisher. The dictionary behind My words (`assets/dict.txt`) is derived from [CC-CEDICT](https://cc-cedict.org/wiki/) and is shared under the same licence, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
