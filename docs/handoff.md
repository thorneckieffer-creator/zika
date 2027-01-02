# Handoff — 2 January 2027

Read [master-plan.md](master-plan.md) first, above all its "Change of direction"; this file says where the work stands. At the end of a session it is replaced, and the old one goes on top of [archive/releases.md](archive/releases.md), which has every release since v79: what it was, what was tested, what the checker said.

**The app is built for one learner, Thorne, for this term** (Book 3, 1 December 2026 to 26 February 2027). Other users, the backend and the voice rebuild are parked where they stand.

## What is live

**v114**, since 1 January 2027.

## Ready to push, waiting for his yes

**v115 to v129 are committed on `main`, and none is pushed.** Each is a commit of its own, built on the one before: pushing one pushes everything under it. He studies from the live app, so **what changes the saved deck goes out on the evening after a test, never the evening before a 聽寫 or a test**. That is v116, v117 and v118, and with them everything above v115.

- **Friday 8 January, in the evening: all of it.** The Lesson 6 test is over that morning and the next 聽寫 is on Tuesday 12. Not Monday the 4th: there is a 聽寫 on Tuesday the 5th. The next such evenings are 15 and 21 January.
- **v115 alone may go earlier, if he likes** (`git push origin 7e486a7:main`): it changes nothing saved, and Monday's test has a grammar half.
- The push gate wants the checker's PASS in the main folder for the commit that is pushed. It is there for the newest one; for an older one, run the checker on that commit first.

| | What changes for him | Saved deck |
|---|---|---|
| v115 | Grammar questions that test the rule: 1,508 written ones, and one line a pattern on what has to be true | no |
| v116 | Grammar comes back by itself, after 3, 7, 14, 28 days: **Grammar · 5 minutes** | **yes** |
| v117 | One list of his mistakes, from the drills and from class (Today → **+ Mistake**); each comes back until it is gone | **yes** |
| v118 | His own sentences kept under each pattern, **Check mine** with Claude; 口試 rebuilt | **yes** |
| v119 | A new lesson's class files go in with one command (`node tools/class_in.mjs`) | no |
| v120 | Two weeks lived on a copy of his deck: "ready" no longer falls while he studies; a 聽寫 morning opens on its look | no |
| v121, v122 | One frame for every drill: Next always in the same place, one way out | no |
| v123 | 排一排 takes every right order | no |
| v124 | Small faults: two switches that did nothing are gone, the older words before the crash course can be asked, long words fit | no |
| v125 | The tone coach may say "not sure" and asks for one more take | no |
| v126 | The dictionary: common words first, simplified finds the word, a tap inside an example. 7 MB once a device, best on Wi-Fi | no |
| v127, v128 | Nothing on screen: the older books' review in one pass, the dead code out | no |
| v129 | What the last checks found: an answer no longer moves the buttons, "2 h 1 min", two wrong readings of 上學期 | no |

How each was built and tested: [archive/releases.md](archive/releases.md) (the hand-over of 2 January) and [decisions.md](decisions.md). Every one has the release check, the harness at three sizes and the checker's PASS on its exact files; the whole has run in Safari's engine, with three devices on one room, over 61 days of storage, and as an update from v114 and from v62.

**What nobody has tested in them:** a real iPhone or iPad, a real microphone, two real devices, the Claude app opening **Check mine**. No native speaker has read the grammar questions, the traps or the other orders of 排一排.

**On top of them, not finished:**

- **v130, four longer reading pieces a lesson for Book 3 Lessons 5 to 8, and the reading screen** (prompt 21, releases A and B, in one release). Sixteen pieces of 499 or 500 characters after the two short stories of each lesson, with every word and every pattern of the lesson in them (290 words, 31 patterns), two questions and a line to say after each; Drills → Stories opens on the next piece with one button, a tap's answer stays at the foot of the screen, Grammar colours the patterns, English comes a paragraph at a time. It adds read counts for the new pieces and nothing else to the saved deck, and the counts of the old stories stay where they are. **It stands on top of v129 on `main`, so it cannot go out before v115 to v129 do: they go out together, on the evening named for them (Friday 8 January)**, unless he wants them out earlier. So the Lesson 5 pieces miss the test of Monday 4 January. Each piece was read by three readers who did not write it and revised after each; **nobody native has read any of it**, and what the readers could not settle is in `~/Desktop/zika-stories-to-check.txt`, by lesson, the worst first. Tested: the release check, the checker of the texts and of Taipei wording, every new piece opened and every word tapped in the harness at three sizes, offline after one visit, the update from v129, the checker (verify-app) on the files as landed. Not tested: a real device, Safari's engine (no Playwright on this Mac for `tools/webkit.mjs` in that session), the sound of the device's voice. The checker's PASS is recorded in the folder where it ran (`.claude/worktrees/readings-land/.claude/review/verdict.txt`, fingerprint ff5f4c963e3b), for the same files as `main`; the push gate looks in the folder one pushes from, so push from there or run the checker once in the main folder. **The whole harness was not compared with v129**, only the screens that use what it touches outside Stories (speech, start-up, Library, five drills), on the phone size. Four small remarks of the checker are in the roadmap.

## What is still his to do

This list is the current one; "Waiting on Thorne" in the master plan is from November.

1. **Open every device once, online, before 19 January**, so that each takes the release. A device still on v105 that day has no Lesson 9 and writes Lesson 8 down as his class; choosing the lesson in "Where you are" should mend it.
2. **When every device runs v101 or later: the database rules** (`firebase/database.rules.json`), by his hand, in the Firebase console ([decisions.md](decisions.md), v101). Then, if he likes, **Change the sync code** on one device and the new code to the others.
3. **His ears on Kate**: `~/Desktop/kate-check-2/index.html`. Part 1b has thirteen words the cleaning may have made too soft (呼 糊 湖 忽 或 糊塗 乎 戶 括 坡 回收 回國 合). The words he prefers as before go back in through `~/.cache/zika-voice/kate/kept.json`; **a changed pack needs a new name**. And **a Taiwanese ear** on `~/Desktop/kate-check/index.html`, and for the tones of the sentences.
4. **Three questions for his teacher:** is 危險 wéixiǎn (the book, and the app) or wēixiǎn (his class word list)? Is 當做 dāngzuò (the book, and the app) or dàngzuò (the Ministry's dictionary)? And on the button of the grammar questions: is 可以這樣說嗎？ what she would say (a reader found it better than 能不能說)?
5. **Lists on the Desktop for his teacher or a native speaker**: `zika-grammar-to-check-L1-8.txt`, `zika-ask-teacher.txt` (40 lines, worst first), `zika-sentences-to-check….txt` and `zika-pairs-to-check….txt` by lesson, `zika-class-to-check.txt`, `zika-class-words-to-check.txt`.
6. **The pinyin corrected in v104**: [archive/grammar-pinyin-v104.md](archive/grammar-pinyin-v104.md). And in v81 the tone of 一 and 不 was put right in 33 lines he had already seen (一半, 一塊, 一切, 不見了, 一兩 now read yíbàn, yíkuài, yíqiè, bújiànle, yìliǎng).
7. **The final exam's date**, once his teacher has said: Settings → Term schedule.
8. **After a week of writing on the screen:** Settings → Study → Writing on the screen → Copy for tuning; the limits in `js/marker.js` are set from that.
9. **Class files of Lesson 4 and later**: put them in `tools/content/class/`; the next session runs `node tools/class_in.mjs`.
10. **Empty `trash`** in `~/Desktop/zika-archive/cleanup-2027-01/` (27 GB), and decide on the things in [dead-code.md](dead-code.md) that work but that he may not want.

## Not tested by anyone

- A real iPhone, iPad, finger or Pencil; VoiceOver; the pinyin keyboard of iOS; the share sheet of a Home Screen app.
- The real room: the copy a day (v105) has only run on Firebase's own emulator. After the first sync of a study day, Settings → Backup and sync → Copies of your deck names today's copy, or Settings → Devices names the error.
- What Safari on a device answers when it is asked to keep the storage.
- Whether the Claude app opens a link of Ask Claude or **Check mine** with the question filled in; **Copy the question** is there for that.
- On an iPhone with Kate's sentences (v104): Lesson 5's grammar, ▶ on an example; then a dialogue in 聽力 whose first line is B's: does Kate come in as A?

## Next

1. **Prompt 17 is done.** What he finds when he has used it a few days comes first.
2. **Prompt 21**, the longer readings, goes on in its own session (`.claude/worktrees/readings`; where it stands: `~/.cache/zika-readings/progress.md`). It stopped at its usage limit on the morning of 2 January, so prompt 17 went in before it; its first release is v130. Written, read three times and committed on the branch `readings` (3b1b5c9), **not released and not seen by the checker**: Lessons 1 to 4 and 9 to 12 (32 pieces), and the tap lines of the old short stories of Lessons 1 to 8. The next run puts them on top of `main` (that branch still has the names from before the frame: `rdExit`, `.rd-go-on .btn`; take `main`'s `js/stories.js`, `css/app.css` and harness steps and only the content, the checker and the notes from the branch) and releases them together. Then the piece that comes back (Release E, after the evening of 4 January), then Book 2, which is not begun (15 lessons, about 1.7 million tokens each). Thorne asked on 2 January to keep usage for the week, so nothing more was started.
3. **From 18 January**, Kate's credits are refilled (3,068 left until then, `tools/voice_say.py report`). **First the words of Lessons 9 to 12**, Lesson 9 before the others: 289 words and 118 characters have no clip of hers, and Lesson 9 is asked from 19 January ([voice.md](voice.md#sentences-in-her-voice-v104)). Then the rest of Lesson 5's sentences, then 6, 7 and 8 ([prompts/16-kate-says-everything.md](prompts/16-kate-says-everything.md)), then the sentences v113 added and the questions of v115. Until then, no clip.
4. **The forecast to 26 February**, looked at again once he has studied a few weeks with Lessons 9 to 12 in ([term-system.md](term-system.md)).
5. What is open besides is in [roadmap.md](roadmap.md). The order of the prompts: [prompts/README.md](prompts/README.md).

## Where the parked work stands

Unchanged since 25 November; the detail is in [roadmap.md](roadmap.md#app), [backend.md](backend.md#the-build-order-parked) and [voice.md](voice.md).

- **`engine`** (worktree `.claude/worktrees/engine`, `b61bf46`): the sync engine and the adapter. 128 of 129 tests pass, the simulation (300 seeds) fails. First thing there, when it comes back: `node --test tools/test/*.test.js`.
- **`backend`** is contained in `engine`. `users-sync`, `users-accounts` and their `review/…` branches are as reviewed on 15 November. **`zika-dev`** (Supabase) has paused; nothing needs it.
- `archive/single-user` and the tag `single-user-v65` are never moved or deleted.

## What to know

- **A lesson from the printed book:** photos stay in his iCloud folder untouched; work on copies under `~/.cache/zika-book3/`. Only word metadata goes in the repository: no page, dialogue, reading or example sentence, not even reworded line by line.
- **The room-code sync still sends whole decks, and since v76 merges them card by card when both hold work.** If a deck is ever imported: sync and close the iPad and iPhone first; import on the Mac; open the other devices one at a time.
- **To look at his real deck without touching anything:** his backup file is `My Drive/字卡 zika sync/zika-progress.json` in his **work** Google account, the one synced to this Mac. Copy it to a scratch folder and run `ZIKA_DECK=<copy> node tools/snap.mjs run --only term-real --out <folder>` (or `--only tabs-real` with `ZIKA_AT=<a time>`). Nothing of its content goes in the repository. A scenario file of one's own runs with `ZIKA_SCEN=<file.mjs>`.
- **Comparing a recording across a release that adds words:** every saved state differs, because the history keeps one character per word. Set the longer strings aside before reading the rest. The order in `taps-kept` is random between any two runs.
- **`tools/content/class/`** is written by his consulting session from his class notes; this one fills only the pinyin, the part of speech and, when a class word becomes a course word, its course lesson.
- **Two sessions in one repository:** the files `want-21` and `landing` in `~/.cache/zika-land/` say who may touch the main folder ([releasing.md](releasing.md#two-sessions-at-once)).
- **The Mac has 64 GB.** Up to six harness jobs at once are fine; a full run takes about fifteen minutes. A headless Chrome left over from a killed run holds memory until it is closed (`pkill -f zika-snap-`).
- **In a cloud session:** `export CHROME=/usr/bin/google-chrome TZ=Asia/Taipei` first; `tools/devices.mjs` and `tools/days.mjs` say false things in another time zone.
- **This folder is on a Desktop that iCloud syncs**, the likely source of the `index 2` copies found inside `.git` on 1 January. A folder whose name ends in `.nosync` is left out of iCloud.
- **Files outside the repository:** `~/Desktop/zika-archive/`, the lists above; `~/.config/zika/` (keys); `~/.cache/zika-book3/`, `zika-voice/`, `zika-levels/`, `zika-chars/`, `zika-readings/`, `zika-snap/` (recordings).
