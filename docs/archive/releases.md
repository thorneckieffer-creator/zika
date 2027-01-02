Where things stand now is in [../handoff.md](../handoff.md); the decisions behind these releases are in [../decisions.md](../decisions.md).

# Releases, newest first

What each release was, what was tested, what the checker said and what was left, in the words of the hand-over of its day, from v79 on. It is history: read it to find out how something came about, not what is open ([../roadmap.md](../roadmap.md)). Branches, worktrees and paths in it are as they were on that day; the branches are in `~/Desktop/zika-archive/cleanup-2027-01/keep/zika-all-2027-01.bundle`.

When a session replaces the hand-over, the old one goes here, on top, as it stood.

# The hand-over of 2 January 2027, with prompt 17 on `main` (v115 to v129)

Read [master-plan.md](../master-plan.md) first, above all its "Change of direction"; this file says where the work stands. At the end of a session it is replaced, and the old one goes on top of [archive/releases.md](releases.md), which has every release since v79: what it was, what was tested, what the checker said.

**The app is built for one learner, Thorne, for this term** (Book 3, 1 December 2026 to 26 February 2027). Other users, the backend and the voice rebuild are parked where they stand.

## What is live

**v114**, since 1 January 2027. All twelve lessons of Book 3 are in it in full, and Lessons 1 to 8 are checked against the publisher's volumes. The clean-up (prompt 20, parts 1 to 3) went out the same day; what it took out of the folder is in `~/Desktop/zika-archive/cleanup-2027-01/` (`keep/` has the bundle of every branch and how to bring one back; `trash/` is his to empty).

## Ready to push, waiting for his yes

His tests are on 4, 8, 15 and 21 January, and he studies from the live app. **What changes the saved deck goes out on the evening after a test, never the evening before one.**

- **v115, grammar questions that test the rule** (prompt 17, release A). 1,508 written questions for 114 patterns in place of the ones the app made up; each pattern of Book 3 says in one line what has to be true before it can be said. It changes nothing in the saved deck, so it may go out before Monday 4 January. Tested: every screen at three sizes against v114, Safari's engine, two readers who did not write it, the checker. Not tested: a real device; no native speaker has read the questions.
- **v116, grammar that comes back by itself** (release B). One record a pattern, in two halves (knows when to use it, can say it), by the rule the words have: 3, 7, 14, 28 days. **Grammar · 5 minutes** is the main button of the Grammar tab and is offered once at the end of a session; three new patterns a day at most, the lesson with the next test first. The mock test's second half is every pattern of the lesson once. **It writes a new kind of answer into the record of study, so it goes out on the evening after a test: from Monday 4 January, after the test.** No word card changes: a deck saved by v105 opens with all 2,288 untouched. Sixty simulated days: 5.3 minutes a day at five minutes (5.7 at most), 9.7 at ten; all 87 patterns of Book 3 met. Tested as v115 was, and with two devices offline, undo and reload. Not tested: a real device, a real month.
- **v117, one list of his mistakes** (release C). What he got wrong in the drills, and what his teacher or his tutor corrected (Today → **+ Mistake**, two boxes), on one list in Grammar; each comes back as it was and a week later in a new situation, and two right days a week apart take it off. **It writes a new list into the deck: with v116, on Friday 8 January in the evening.** Two readers (a teacher, a breaker), then the checker. Not tested: two real devices. For him to hear once: the button says 可以這樣說嗎？, as the prompt asks; the reader found 可以／不可以 more natural than 能不能說.
- **v118, his own sentences** (release D). A sentence he makes under a pattern is kept; **Check mine** opens Claude with the question written out, and he pastes the better version back. 口試 is rebuilt: his choice of patterns and words, three minutes, his recording never leaves the page. **It writes a new list into the deck: on Friday 8 January in the evening.** Not tested: the Claude app on a phone, a real microphone. What checking inside the app would cost: [costs.md](../costs.md).
- **v119, class notes in one command** (release E). `node tools/class_in.mjs` brings in a lesson's class files, leaves out a bad line and names it, and asks about anything that looks like a classmate's name (keeping names out stays the writer's job). No files for Lesson 4 or later were there, so he sees no new lesson; under a correction the reason now stands when his notes give one. Changes nothing saved.
- **v120, two weeks lived on a copy of his deck.** 2 to 15 January, day by day, and what made one wait or read twice was mended: **"ready" no longer falls while he studies** (a word right within three days counts as ready; before, one), the morning of a 聽寫 opens on its look, one sentence where three numbers stood, and it no longer goes against the bar above it. What is asked, and when, is the same. Changes nothing saved.
- **v121, one frame for a round**: grammar questions, 句子 and 句型 have one top line, one way out, and **Next always in the same place at the foot**; what he missed is shown whole at the end, and on the iPad a round no longer scrolls. Changes nothing saved.
- **v122, every other drill in the same frame.** Where he marks himself, the mark is the last tap: no Next after it. Every end names what he missed, 口說, 閱讀 and Your slips too. Changes nothing saved.
- **v123, 排一排 takes every right order** (我明天去 and 明天我去): 2,369 other orders of 1,540 sentences, written by one reader and judged by a second. No native speaker has read them. Changes nothing saved.
- **v124, small faults**: the switches Recognize and Write are gone from Settings (they did not do what they said), the words before the crash course have a round in Catch-up and its sheet says which of them nothing asks, every tab of a new device opens at the lesson class is on, long words fit after a check, Undo of an added word holds on every device, 寧可…，也要… has 也不… in its name too, a pattern’s box takes the accent’s colour, and the parts of a character stand together. Changes nothing saved.
- **v125, the tone coach may say "not sure"**, and asks for one more take, where it used to guess. On the test recordings it called a right tone wrong half as often. Not tested with his microphone. Changes nothing saved.
- **v126, the dictionary**: common words first, simplified characters find the word, a tap on a character of an example opens it. Each device fetches the new list once (7 MB), best on Wi-Fi. Changes nothing saved.
- **v127, the older books' review built in one pass.** Nothing changes on screen; the harness says so at three sizes. Changes nothing saved.
- **v128, the dead code is out** (prompt 20, part 4), and the harness presses the buttons only a hand had reached. Nothing changes on screen. Changes nothing saved.
- **v129, what the last checks found**: an answer no longer moves the buttons in 能不能說？ and 句型 (the pinyin stands under them now), "2 h 1 min" where it said "2 h 1", two sentences with 上學期 cut rightly, Catch-up's sheet says so when the review asks nothing, and a clock set back takes no minutes away. Changes nothing saved.

## What is still his to do

This list is the current one; "Waiting on Thorne" in the master plan is from November.

1. **Open every device once, online, before 19 January**, so that each takes the release. A device still on v105 that day has no Lesson 9 and writes Lesson 8 down as his class; the app then keeps that until the schedule moves on (Sentences, pairs and Listening leave Lesson 9 out there). His cards and the day's set are right all the same, and choosing the lesson in "Where you are" should mend it (the checker saw the first part, and did not finish the second).
2. **When every device runs v101 or later: the database rules** (`firebase/database.rules.json`), by his hand, in the Firebase console ([decisions.md](../decisions.md), v101). Then, if he likes, **Change the sync code** on one device and the new code to the others.
3. **His ears on Kate**: `~/Desktop/kate-check-2/index.html`; v103 and v104 went out before anyone had listened. Part 1b of the page has thirteen words the cleaning may have made too soft (呼 糊 湖 忽 或 糊塗 乎 戶 括 坡 回收 回國 合). The words he prefers as before go back in through `~/.cache/zika-voice/kate/kept.json`; **the pack is on devices now, so a changed pack needs a new name**. And **a Taiwanese ear** on `~/Desktop/kate-check/index.html`, and for the tones of the sentences.
4. **Two questions for his teacher:** is 危險 wéixiǎn (the book, and the app) or wēixiǎn (his class word list)? Is 當做 dāngzuò (the book, and the app) or dàngzuò (the Ministry's dictionary)?
5. **Lists on the Desktop for his teacher or a native speaker.** No native speaker has read any of it.
   - `zika-grammar-to-check-L1-8.txt`: the doubts first, then the new sentences.
   - `zika-ask-teacher.txt`: 40 lines on the Chinese of Lessons 5 to 8, worst first.
   - `zika-sentences-to-check….txt` and `zika-pairs-to-check….txt`: one of each for Lessons 1 to 4 together, then one of each a lesson, L5 to L12, the writers' doubts at the end.
   - `zika-class-to-check.txt`, `zika-class-words-to-check.txt`: from his class notes.
6. **The pinyin corrected in v104** under the grammar examples: [archive/grammar-pinyin-v104.md](grammar-pinyin-v104.md). Nobody has read the list yet. For him to know besides: in v81 the tone of 一 and 不 was put right in 33 lines he had already seen (一半, 一塊, 一切, 不見了, 一兩 now read yíbàn, yíkuài, yíqiè, bújiànle, yìliǎng).
7. **The final exam's date**, once his teacher has said: Settings → Term schedule.
8. **After a week of writing on the screen:** Settings → Study → Writing on the screen → Copy for tuning; the limits in `js/marker.js` are set from that.
9. **Empty `trash`** in `~/Desktop/zika-archive/cleanup-2027-01/` (27 GB), and decide on the things in [dead-code.md](../dead-code.md) that work but that he may not want.

## Not tested by anyone

- A real iPhone, iPad, finger or Pencil; VoiceOver; the pinyin keyboard of iOS; the share sheet of a Home Screen app. Safari's engine (WebKit, on this Mac) has run every screen at iPhone and iPad sizes since v98.
- The real room: the copy a day (v105) has only run on Firebase's own emulator. After the first sync of a study day, Settings → Backup and sync → Copies of your deck names today's copy, or Settings → Devices names the error.
- What Safari on a device answers when it is asked to keep the storage.
- Whether the Claude app opens Ask Claude's link with the question filled in; **Copy the question** is there for that.
- On an iPhone with Kate's sentences (v104): open Lesson 5's grammar and tap ▶ on an example; then a dialogue in 聽力 whose first line is B's, and listen whether Kate comes in as A.

## Next

1. **Prompt 17**, grammar that sticks ([prompts/17-grammar-that-sticks.md](prompts/17-grammar-that-sticks.md)): release B (grammar that comes back by itself) is next, then C to F. Item 7 of F is not done there: prompt 21 does it, in a session of its own (`.claude/worktrees/readings`). The small things the checker of v113 and v114 left are in [roadmap.md](../roadmap.md#content).
2. **Prompt 20, part 4**, after 4 January: the dead code taken out.
3. **From 18 January**, Kate's credits are refilled (3,068 left until then, `tools/voice_say.py report`). **First the words of Lessons 9 to 12**, Lesson 9 before the others: 289 words and 118 characters have no clip of hers, and Lesson 9 is asked from 19 January ([voice.md](../voice.md#sentences-in-her-voice-v104)). Then the rest of Lesson 5's sentences, then 6, 7 and 8 ([prompts/16-kate-says-everything.md](../prompts/16-kate-says-everything.md)). The sentences v113 added are not in her voice yet.
4. **The forecast to 26 February**, looked at again once he has studied a few weeks with Lessons 9 to 12 in ([term-system.md](../term-system.md)).
5. What is open besides is in [roadmap.md](../roadmap.md). The order of the prompts: [prompts/README.md](../prompts/README.md).

## Where the parked work stands

Unchanged since 25 November; the detail is in [roadmap.md](../roadmap.md#app), [backend.md](../backend.md#the-build-order-parked) and [voice.md](../voice.md).

- **`engine`** (worktree `.claude/worktrees/engine`, `b61bf46`): the sync engine and the adapter. 128 of 129 tests pass, the simulation (300 seeds) fails. First thing there, when it comes back: `node --test tools/test/*.test.js`.
- **`backend`** is contained in `engine`. `users-sync`, `users-accounts` and `review/users-sync`, `review/users-accounts` are as reviewed on 15 November.
- **`zika-dev`** (Supabase) has paused; nothing needs it.
- **Voice:** V0 and V1 as far as tools go, no V1 winner.
- The branches on this Mac are `main`, those six and `archive/single-user`, which is never moved or deleted; nor is the tag `single-user-v65`. The `accounts` branch and worktree the master plan names were not here any more before the clean-up; `users-accounts` is the accounts work. The zip of v65 is in `~/Desktop/03 Mandarin & Teaching (Taiwan)/Zika app (字卡)/zika-archive/`.

## What to know

- **A lesson from the printed book:** photos stay in his iCloud folder untouched; work on copies under `~/.cache/zika-book3/`. Only word metadata goes in the repository: no page, dialogue, reading or example sentence, not even reworded line by line.
- **The room-code sync still sends whole decks, and since v76 merges them card by card when both hold work.** If a deck is ever imported: sync and close the iPad and iPhone first; import on the Mac; open the other devices one at a time.
- **His backup file** is `My Drive/字卡 zika sync/zika-progress.json`, in his **work** Google account, the one synced to this Mac; in November the Drive connector was signed in to his personal account and did not see it. To look at a real deck without touching anything, copy it to a scratch folder and run `ZIKA_DECK=<copy> node tools/snap.mjs run --only term-real --out <folder>`. The tab pictures are the same with `--only tabs-real` and `ZIKA_AT=<a time>`. A scenario file of one's own runs with `ZIKA_SCEN=<file.mjs>`.
- **Comparing a recording across a release that adds words:** every saved state differs, because the history keeps one character per word. Set the longer strings aside before reading the rest.
- **`tools/content/class/`** is written by his consulting session from his class notes; this one fills only the pinyin, the part of speech and, when a class word becomes a course word, its course lesson.
- **The Mac has 64 GB.** Up to six harness jobs at once are fine (prompt 17 asks for one heavy browser job at a time: keep to that there); a full run takes about fifteen minutes. A headless Chrome left over from a killed run holds memory until it is closed (`pkill -f zika-snap-`).
- **In a cloud session:** `export CHROME=/usr/bin/google-chrome TZ=Asia/Taipei` first; `tools/devices.mjs` and `tools/days.mjs` say false things in another time zone. The checker runs there when it is told to use Playwright instead of the Chrome extension.
- **This folder is on a Desktop that iCloud syncs.** That is the likely source of the `index 2` copies found inside `.git` on 1 January. A folder whose name ends in `.nosync` is left out of iCloud.
- **Files outside the repository:** `~/Desktop/zika-archive/`, the lists above, `~/Desktop/zika-v75-pictures/` and `zika-v77-pictures/`; `~/.config/zika/` (keys); `~/.cache/zika-book3/` (copies of his photos, the page list of volumes 3-1 and 3-2), `~/.cache/zika-voice/`, `~/.cache/zika-levels/` (the TBCL and 八千詞 downloads), `~/.cache/zika-chars/`, `~/.cache/zika-snap/` and `zika-snap-18/` (recordings).

# The hand-over of 1 January 2027, after the clean-up (prompt 20)

Read [master-plan.md](../master-plan.md) first, above all its "Change of direction"; this file says where the work stands. At the end of a session it is replaced, and the old one goes on top of [archive/releases.md](releases.md), which has every release since v79: what it was, what was tested, what the checker said.

**The app is built for one learner, Thorne, for this term** (Book 3, 1 December 2026 to 26 February 2027). Other users, the backend and the voice rebuild are parked where they stand.

## What is live

**v114**, since 1 January 2027. All twelve lessons of Book 3 are in it in full, and Lessons 1 to 8 are checked against the publisher's volumes. Nothing of the app waits to be pushed.

**The clean-up (prompt 20, parts 1 to 3) was pushed on 1 January 2027, on his word:** only notes, `.gitignore` and the list of dead code ([dead-code.md](../dead-code.md)). No file a device loads has changed, so it needs no version number and no checker. Everything taken out of the folder is in `~/Desktop/zika-archive/cleanup-2027-01/`: `keep/` has the bundle of every branch and its `README.txt` with the commands to bring one back; `trash/` is his to empty.

He has the Lesson 5 test on Monday 4 January and studies from the live app. **Anything that changes the saved deck waits until after it**; prompt 17's Release A, which changes none, may be offered before.

## What is still his to do

This list is the current one; "Waiting on Thorne" in the master plan is from November.

1. **Open every device once, online, before 19 January**, so that each takes the release. A device still on v105 that day has no Lesson 9 and writes Lesson 8 down as his class; the app then keeps that until the schedule moves on (Sentences, pairs and Listening leave Lesson 9 out there). His cards and the day's set are right all the same, and choosing the lesson in "Where you are" should mend it (the checker saw the first part, and did not finish the second).
2. **When every device runs v101 or later: the database rules** (`firebase/database.rules.json`), by his hand, in the Firebase console ([decisions.md](../decisions.md), v101). Then, if he likes, **Change the sync code** on one device and the new code to the others.
3. **His ears on Kate**: `~/Desktop/kate-check-2/index.html`; v103 and v104 went out before anyone had listened. Part 1b of the page has thirteen words the cleaning may have made too soft (呼 糊 湖 忽 或 糊塗 乎 戶 括 坡 回收 回國 合). The words he prefers as before go back in through `~/.cache/zika-voice/kate/kept.json`; **the pack is on devices now, so a changed pack needs a new name**. And **a Taiwanese ear** on `~/Desktop/kate-check/index.html`, and for the tones of the sentences.
4. **Two questions for his teacher:** is 危險 wéixiǎn (the book, and the app) or wēixiǎn (his class word list)? Is 當做 dāngzuò (the book, and the app) or dàngzuò (the Ministry's dictionary)?
5. **Lists on the Desktop for his teacher or a native speaker.** No native speaker has read any of it.
   - `zika-grammar-to-check-L1-8.txt`: the doubts first, then the new sentences.
   - `zika-ask-teacher.txt`: 40 lines on the Chinese of Lessons 5 to 8, worst first.
   - `zika-sentences-to-check….txt` and `zika-pairs-to-check….txt`: one of each for Lessons 1 to 4 together, then one of each a lesson, L5 to L12, the writers' doubts at the end.
   - `zika-class-to-check.txt`, `zika-class-words-to-check.txt`: from his class notes.
6. **The pinyin corrected in v104** under the grammar examples: [archive/grammar-pinyin-v104.md](grammar-pinyin-v104.md). Nobody has read the list yet. For him to know besides: in v81 the tone of 一 and 不 was put right in 33 lines he had already seen (一半, 一塊, 一切, 不見了, 一兩 now read yíbàn, yíkuài, yíqiè, bújiànle, yìliǎng).
7. **The final exam's date**, once his teacher has said: Settings → Term schedule.
8. **After a week of writing on the screen:** Settings → Study → Writing on the screen → Copy for tuning; the limits in `js/marker.js` are set from that.
9. **Empty `trash`** in `~/Desktop/zika-archive/cleanup-2027-01/` (27 GB), and decide on the things in [dead-code.md](../dead-code.md) that work but that he may not want.

## Not tested by anyone

- A real iPhone, iPad, finger or Pencil; VoiceOver; the pinyin keyboard of iOS; the share sheet of a Home Screen app. Safari's engine (WebKit, on this Mac) has run every screen at iPhone and iPad sizes since v98.
- The real room: the copy a day (v105) has only run on Firebase's own emulator. After the first sync of a study day, Settings → Backup and sync → Copies of your deck names today's copy, or Settings → Devices names the error.
- What Safari on a device answers when it is asked to keep the storage.
- Whether the Claude app opens Ask Claude's link with the question filled in; **Copy the question** is there for that.
- On an iPhone with Kate's sentences (v104): open Lesson 5's grammar and tap ▶ on an example; then a dialogue in 聽力 whose first line is B's, and listen whether Kate comes in as A.

## Next

1. **Prompt 17**, grammar that sticks ([prompts/17-grammar-that-sticks.md](prompts/17-grammar-that-sticks.md)), and with it the small things the checker of v113 and v114 left for it ([roadmap.md](../roadmap.md#content)). It starts by making a fresh harness recording: the one in `~/.cache/zika-snap/zika/golden` is v105's.
2. **Prompt 20, part 4**, after 4 January: the dead code taken out.
3. **From 18 January**, Kate's credits are refilled (3,068 left until then, `tools/voice_say.py report`). **First the words of Lessons 9 to 12**, Lesson 9 before the others: 289 words and 118 characters have no clip of hers, and Lesson 9 is asked from 19 January ([voice.md](../voice.md#sentences-in-her-voice-v104)). Then the rest of Lesson 5's sentences, then 6, 7 and 8 ([prompts/16-kate-says-everything.md](../prompts/16-kate-says-everything.md)). The sentences v113 added are not in her voice yet.
4. **The forecast to 26 February**, looked at again once he has studied a few weeks with Lessons 9 to 12 in ([term-system.md](../term-system.md)).
5. What is open besides is in [roadmap.md](../roadmap.md). The order of the prompts: [prompts/README.md](../prompts/README.md).

## Where the parked work stands

Unchanged since 25 November; the detail is in [roadmap.md](../roadmap.md#app), [backend.md](../backend.md#the-build-order-parked) and [voice.md](../voice.md).

- **`engine`** (worktree `.claude/worktrees/engine`, `b61bf46`): the sync engine and the adapter. 128 of 129 tests pass, the simulation (300 seeds) fails. First thing there, when it comes back: `node --test tools/test/*.test.js`.
- **`backend`** is contained in `engine`. `users-sync`, `users-accounts` and `review/users-sync`, `review/users-accounts` are as reviewed on 15 November.
- **`zika-dev`** (Supabase) has paused; nothing needs it.
- **Voice:** V0 and V1 as far as tools go, no V1 winner.
- The branches on this Mac are `main`, those six and `archive/single-user`, which is never moved or deleted; nor is the tag `single-user-v65`. The `accounts` branch and worktree the master plan names were not here any more before the clean-up; `users-accounts` is the accounts work. The zip of v65 is in `~/Desktop/03 Mandarin & Teaching (Taiwan)/Zika app (字卡)/zika-archive/`.

## What to know

- **A lesson from the printed book:** photos stay in his iCloud folder untouched; work on copies under `~/.cache/zika-book3/`. Only word metadata goes in the repository: no page, dialogue, reading or example sentence, not even reworded line by line.
- **The room-code sync still sends whole decks, and since v76 merges them card by card when both hold work.** If a deck is ever imported: sync and close the iPad and iPhone first; import on the Mac; open the other devices one at a time.
- **His backup file** is `My Drive/字卡 zika sync/zika-progress.json`, in his **work** Google account, the one synced to this Mac; in November the Drive connector was signed in to his personal account and did not see it. To look at a real deck without touching anything, copy it to a scratch folder and run `ZIKA_DECK=<copy> node tools/snap.mjs run --only term-real --out <folder>`. The tab pictures are the same with `--only tabs-real` and `ZIKA_AT=<a time>`. A scenario file of one's own runs with `ZIKA_SCEN=<file.mjs>`.
- **Comparing a recording across a release that adds words:** every saved state differs, because the history keeps one character per word. Set the longer strings aside before reading the rest.
- **`tools/content/class/`** is written by his consulting session from his class notes; this one fills only the pinyin, the part of speech and, when a class word becomes a course word, its course lesson.
- **The Mac has 64 GB.** Up to six harness jobs at once are fine (prompt 17 asks for one heavy browser job at a time: keep to that there); a full run takes about fifteen minutes. A headless Chrome left over from a killed run holds memory until it is closed (`pkill -f zika-snap-`).
- **In a cloud session:** `export CHROME=/usr/bin/google-chrome TZ=Asia/Taipei` first; `tools/devices.mjs` and `tools/days.mjs` say false things in another time zone. The checker runs there when it is told to use Playwright instead of the Chrome extension.
- **This folder is on a Desktop that iCloud syncs.** That is the likely source of the `index 2` copies found inside `.git` on 1 January. A folder whose name ends in `.nosync` is left out of iCloud.
- **Files outside the repository:** `~/Desktop/zika-archive/`, the lists above, `~/Desktop/zika-v75-pictures/` and `zika-v77-pictures/`; `~/.config/zika/` (keys); `~/.cache/zika-book3/` (copies of his photos, the page list of volumes 3-1 and 3-2), `~/.cache/zika-voice/`, `~/.cache/zika-levels/` (the TBCL and 八千詞 downloads), `~/.cache/zika-chars/`, `~/.cache/zika-snap/` and `zika-snap-18/` (recordings).

# The hand-over of 1 January 2027, v114

Read [master-plan.md](../master-plan.md) first, above all its "Change of direction"; this file says where the work stands. Replace it at the end of each session.

**The app is built for one learner, Thorne, for this term** (Book 3, 1 December 2026 to 26 February 2027). Other users, the backend and the voice rebuild are parked where they stand.

**Live: v114.** v106 to v110 (prompt 18) and v111 to v114 (prompt 19, below) were pushed on 1 January 2027, the first five on his word of 31 December ("keep going until all five releases are ready to push then push it all"), the last four on his word of 1 January ("just get everything done now and then push it all"). A device goes to v114 in one step: the worker's test carries a deck and a sync code across from v105 and from v110 straight to v114. Nothing waits to be pushed. The branches `book3-check` and `prompt-19-wip` are prompt 19's and stay on this Mac; `prompt-19-wip` holds the first build of Lessons 5 and 6, which v114 replaces.

What is still his to do:

1. **Open every device once, online, before 19 January**, so that each takes the release. A device still on v105 that day has no Lesson 9 and writes Lesson 8 down as his class; the app then keeps that until the schedule moves on (Sentences, pairs and Listening leave Lesson 9 out there). His cards and the day's set are right all the same, and choosing the lesson in "Where you are" should mend it (the checker saw the first part, and did not finish the second).
2. **When every device runs v101 or later: the database rules**, by his hand, in the Firebase console ([decisions.md](../decisions.md), v101). Then, if he likes, **Change the sync code** on one device and the new code to the others.
3. **His ears on Kate**: `~/Desktop/kate-check-2/index.html`. v103 and v104 went out before anyone had listened. The words he prefers as before go back in through `kept.json` (v103, below); **the pack is on devices now, so a changed pack needs a new name**.
4. **Two questions for his teacher** ([decisions.md](../decisions.md)): is 危險 wéixiǎn (the book, and the app) or wēixiǎn (his class word list)? Is 當做 dāngzuò (the book, and the app) or dàngzuò (the Ministry's dictionary)?
5. **The lists of Lessons 9 to 12 for a native speaker** are on the Desktop: `zika-sentences-to-check-L9.txt` to `-L12.txt`, `zika-pairs-to-check-L9.txt` to `-L12.txt`, each with the writers' own doubts at the end.
6. **A list for his teacher, Lessons 1 to 8:** `~/Desktop/zika-grammar-to-check-L1-8.txt`, the doubts first, then the new sentences.

**Not tested by anyone, for any of these releases:** a real iPhone, iPad or Pencil; the real room; what Safari on a device answers when it is asked to keep the storage. Safari's engine (WebKit, on this Mac) has run every screen at iPhone and iPad sizes since v98.

**Next:** prompt 17, and what is open in [roadmap.md](../roadmap.md).

## Next

1. **Prompt 17**, and with it the small things the checker of v113 and v114 left for it ([roadmap.md](../roadmap.md)).
2. **A look at the real room**: Settings → Backup and sync → Copies of your deck names today's copy on each device.
3. **The forecast to 26 February**, looked at again once he has studied a few weeks with Lessons 9 to 12 in ([term-system.md](../term-system.md)).
4. **From him:** the final exam's date; the marked lists; how the writing pad does with his own hand.
5. **Clean-up, when he says so:** the old worktrees under `.claude/worktrees/` and their branches. Every local branch is in the bundle in `~/Desktop/zika-archive/` and in his iCloud Drive.

## Where the parked work stands

Unchanged since 25 November; the detail is in [roadmap.md](../roadmap.md) under App and Voice.

- `engine` (worktree `.claude/worktrees/engine`, `b61bf46`): the sync engine and the adapter. 128 of 129 tests pass, the simulation (300 seeds) fails. First thing there, when it comes back: `node --test tools/test/*.test.js`.
- `backend` is contained in `engine`. `next` equals an old `main`. `origin/users-sync`, `origin/users-accounts` and their review branches are as reviewed on 15 November.
- `zika-dev` (Supabase) has paused; nothing needs it.
- Voice: V0 and V1 as far as tools go, no V1 winner.

## What to know

- **A lesson from the printed book:** photos stay in his iCloud folder untouched; work on copies under `~/.cache/zika-book3/`. Only word metadata goes in the repository: no page, dialogue, reading or example sentence, not even reworded line by line.
- **The room-code sync still sends whole decks, and since v76 merges them card by card when both hold work.** If a deck is ever imported:
  1. Sync and close the iPad and iPhone first.
  2. Import on the Mac.
  3. Open the other devices one at a time.
- **His backup file** is `My Drive/字卡 zika sync/zika-progress.json`. To look at a real deck without touching anything, copy it to a scratch folder and run `ZIKA_DECK=<copy> node tools/snap.mjs run --only term-real --out <folder>`. The tab pictures are the same with `--only tabs-real` and `ZIKA_AT=<a time>`. A scenario file of one's own runs with `ZIKA_SCEN=<file.mjs>`.
- **Comparing a recording across a release that adds words:** every saved state differs, because the history keeps one character per word. Set the longer strings aside before reading the rest.
- **`tools/content/class/`** is written by his consulting session from his class notes; this one fills only the pinyin, the part of speech and, when a class word becomes a course word, its course lesson.
- **The Mac has 64 GB.** Up to six harness jobs at once are fine; a full run takes about fifteen minutes. A headless Chrome left over from a killed run holds memory until it is closed (`pkill -f zika-snap-`).
- **Files outside the repository:**
  - `~/Desktop/zika-archive/`
  - `~/Desktop/zika-v77-pictures/`
  - `~/Desktop/zika-sentences-to-check-L5.txt`, `~/Desktop/zika-pairs-to-check-L5.txt` (for a native speaker; the Lesson 1–4 lists are beside them)
  - `~/.cache/zika-book3/photos/` (JPEG copies of his 102 photos of Lessons 5 to 8)
  - `~/.cache/zika-voice/`
  - `~/.cache/zika-levels/` (the TBCL and 八千詞 downloads)
  - `~/.cache/zika-snap/` (recordings)

# v114 to v79

## Prompt 19: Lessons 1 to 8 against the publisher's volumes

Runs beside prompt 18, each in a worktree of its own (`book3-check`, `book3-new`); the rules for the two are in both prompts. This heading is 19's.

- **Release A, Lessons 5 and 6: v114.** First in the prompt, last to land: the checker failed it three times on 31 December (像 shown as 象 on every screen; Today's "trad ≠ simp" still counting 像, and a test line that pushed Next out of sight; a stray "…" in that line), and it went round again on his word of 1 January ("just get everything done now and then push it all"), rebuilt on Release D. Changed: 塞車 is a traffic jam first and the internet second; the simplified form of 想像; 熟 is also "cooked through"; the trap of …不說 (6.2) says that the book marks it wrong for praise. Its card and its pair are as they were: the first build made them "complaints only", which readers said is not true of Taipei. Lesson 5's eight cards agree with the book as they are.
- **Release B, Lessons 7 and 8: v111.** Built from `main`, without A. Changed: the card of 各 V 各的 (7.2) and its trap, the trap of 不再…了 (7.7), the word page of 因此, and the meanings of 緊張, 送, 煩 and 改變. No reading, no written character and no spoken line changed ([decisions.md](../decisions.md), [content.md](../content.md#corrections)).
- **Release C, Lessons 1 to 4: v112.** On cards already studied: ten explanations say more or say it better (1.4 恐怕, 1.7 不管, 2.1 一般來說, 2.2 弄, 3.1 受到…影響, 3.2 幸虧, 3.4 是…可是, 3.6 死了, 4.1 不但…還, 4.8 講究), eight of them with a fuller pattern line; eleven traps are put right (1.2, 1.4, 1.7, 2.1, 2.2, 3.3, 3.4, 3.6, 4.1, 4.6, 4.8); six meanings are in plain English (旁聽, 分, 擔心, 週年慶, 出大太陽, 泡). No answer a card asks for changed.
- **Release D, what was thin: v113.** Every one of the 62 grammar cards has six sentences sorted by what they show, the line between it and the patterns it competes with, and a line pointing forward on the earlier card. 18 words carry a Taiwan note, and the words that had no page have one. The sentences are in `tools/content/grammar_more.txt`.
- **From him:** `~/Desktop/zika-grammar-to-check-L1-8.txt`, for his teacher: the doubts first, then every new sentence. No native speaker has read any of it.
- **Not in Kate's voice:** the new sentences of Lesson 5 (the device's voice says them); they join her queue through `tools/voice_say.py` after 18 January, with Lessons 6 to 8.
- **The page list** is `~/.cache/zika-book3/pages-19.md`, outside the repository: a line for every page, picture and grammar point of volumes 3-1 and 3-2, with what it gave and which release carries it.
- **Next:** prompt 17.

## v110 (prompt 18, Release E): Lesson 12 in full

- **What it is:** 417 usage phrases for 84 words, 300 sentences, 84 word pages, five pairs (到底／難道, 由／被, 為／為了, （在）…上／（在）…方面, 只不過／才), two stories (只差一票, 老師捐出來的書), eight listening items. Nothing in `js/` changed; one scenario, `lesson-12-practice`.
- **Nothing of the book's own text is in it.** Every line of Lessons 9 to 12 was compared with the text of the volume. Two sentences written without sight of the book stood close to a line of it (competing with other people, L9; forgetting what one was going to say, L11) and were replaced here; what is still shared is a run of eight characters or so in two others, plain phrases (在網路上買東西, 大部分的時間都在).
- **Read twice, some of it three times** by readers who had not written it ([writers-briefs.md](../writers-briefs.md)); what they were still unsure of is at the end of the two lists on the Desktop, `zika-sentences-to-check-L12.txt` and `zika-pairs-to-check-L12.txt`.
- **Nobody has checked:** the Chinese by a native speaker; the sound (no clip was made; the device's voice reads all of it); a real iPhone or iPad.
- **Tested, for v110 and so for all five:** the release check; the service worker's test from v105, the version the devices have (23 checks: a v105 deck and a sync code carried across, offline, a half-published release); a copy of his deck of 31 December played to 19 January, studying every day and only opening the app: Lesson 9's first set opens by itself (訂單, 客戶, 方便 …), his 2,177 cards, their rungs and counts unmoved; the whole harness (6,405 steps of 255 runs, none threw) compared with v109: the differences are Lesson 12 arriving and the clocks that differ from run to run; every scenario in WebKit (260 checks); the checker's PASS on the first official look.

## v109 (prompt 18, Release D): Lesson 11 in full

- **What it is:** 410 usage phrases for 83 words, 297 sentences, 83 word pages, three pairs (不得不／只好, 甚至／至於, 這麼說／這樣一來), two stories (房東太太的蘿蔔糕, 打給爺爺的電話), eight listening items. Nothing in `js/` changed; one scenario, `lesson-11-practice`. The reader behind the pinyin and the tiles (`tools/check_usage.py`) now takes 不得不, 只不過 and 客家 as words (不得不 before a fourth tone is bùdébú) and writes a name like 小王 Xiǎo Wáng; in Lessons 1 to 10 that changed four lines, by that capital alone.
- **Read twice, some of it three times** by readers who had not written it ([writers-briefs.md](../writers-briefs.md)); what they were still unsure of is at the end of the two lists on the Desktop, `zika-sentences-to-check-L11.txt` and `zika-pairs-to-check-L11.txt`.
- **Nobody has checked:** the Chinese by a native speaker; the sound (no clip was made; the device's voice reads all of it); a real iPhone or iPad.
- **Tested:** the release check; the whole harness (6,354 steps of 252 runs, none threw) compared with v108: the differences are Lesson 11 arriving and the clocks that differ from run to run; in WebKit 74 runs, the lesson, drill, story, listening and fit scenarios; the service worker's test from v108 (23 checks, by the checker); the checker: an early look at Lessons 11 and 12 on a copy (fifteen points, all but two of them put right before either release), then PASS on the first official look. The rest of WebKit is run for v110, the version the devices get.

## v108 (prompt 18, Release C): Lesson 10 in full

- **What it is:** 334 usage phrases for 67 words, 249 sentences, 67 word pages, three pairs (一向／一直／從來 (three to choose from), 受／被, 拿…來說／對…來說), two stories (打球打到急診室, 表姐的選擇), eight listening items. Scenario `lesson-10-practice`. **In the stories** a tap now says what the word means in its place (`tools/content/story-words.txt`, from Lesson 9 on: 早就, 開店, 加班, 對我說 …; before, the word list's first meaning, which stopped v108 at the checker's first look), and an everyday word (只好, 別人) opens its own entry and not one character's (js/stories.js, scenario `story-everyday`).
- **Read twice, some of it three times** by readers who had not written it ([writers-briefs.md](../writers-briefs.md)); what they were still unsure of is at the end of the two lists on the Desktop, `zika-sentences-to-check-L10.txt` and `zika-pairs-to-check-L10.txt`.
- **Nobody has checked:** the Chinese by a native speaker; the sound (no clip was made; the device's voice reads all of it); a real iPhone or iPad.
- **Tested:** the release check; the whole harness (6,303 steps of 249 runs, none threw) compared with v107: the differences are Lesson 10 arriving, the story taps, and the clocks that differ from run to run; in WebKit 71 runs, the lesson, drill, story, listening and fit scenarios; the checker: FAIL three times (all over the taps in the stories; the third time the link to an entry lay over the speaker), then PASS. The service worker's test and the rest of WebKit are run for v110, the version the devices get.

## v107 (prompt 18, Release B): Lesson 9 in full

- **What it is:** 346 usage phrases for 70 words, 266 sentences, 70 word pages, three pairs (結果／所以, 以內／不到, 靠／用), two stories (先等三天, 一桌子的鳳梨), eight listening items. Scenarios `lesson-9-practice` and `pair-fit`. On the iPad on its side "Next" is now held at the bottom edge in the drills, as on the phone and as the grades are.
- **Three faults the checker found on its first look, mended as rules, not for the one word:** 填一填 always offers four choices (貨比三家不吃虧 had one; `snQ`, scenario `fill-choices`); an answer still too tall with one usage phrase shows none and one line that opens them (`tmSitFit`; `book-3-fit` now excuses no word, however long; seven stroke boxes are a little smaller on the iPad on its side, because WebKit was 8 px over); words of the stories 先等三天 and 一桌子的鳳梨 that a tap glossed in another sense were written differently (搜尋一下, 省下來, 全是, 比不過), and fifteen everyday words the course does not list (別人, 只好, 只不過, 護士, 整理 …) are kept whole in every story and in the tiles of Build the sentence (`EVERYDAY`, js/text.js). And the page of a word the course has twice says whose it is, even when it is the only one.
- **Read twice, some of it three times** by readers who had not written it ([writers-briefs.md](../writers-briefs.md)); what they were still unsure of is at the end of the two lists on the Desktop, `zika-sentences-to-check-L9.txt` and `zika-pairs-to-check-L9.txt`.
- **Nobody has checked:** the Chinese by a native speaker; the sound (no clip was made; the device's voice reads all of it); a real iPhone or iPad.
- **Tested:** the release check; the whole harness (6,246 steps of 244 runs, none threw) compared with v106; in WebKit 69 runs, the lesson, drill, story, listening and fit scenarios; the checker: FAIL, then PASS twice (the second for the final files). Not run for v107: the service worker's test and the rest of WebKit, which are run for v110, the version the devices get.

## v106 (prompt 18, Release A): Lessons 9 to 12, the words and the grammar

- **What it is:** 307 words (w1773 to w2079; 2,079 in all), 118 new characters with their strokes and parts, 25 grammar points with a trap and two sentences each, the 聽寫 sets, titles, levels and kinds. All twelve lessons of Book 3 are in the app. [lessons-9-12.md](lessons-9-12.md), [decisions.md](../decisions.md).
- **Built in `.claude/worktrees/book3-new`**, beside prompt 19 in `book3-check`, by the rules in both prompts.
- **On a copy of his deck of 31 December:** Lesson 9's first set opens on 19 January by itself with 15 words, both when the app was only opened until then and when every day was done; every one of the 2,177 cards, My words, the log and the history are as they were at start-up; the only change is the sweep's last day (14 → 12 February).
- **Read:** 90 of the volume's 95 items; the other five are the recordings of the listening exercises (sound only) and the pictures of single characters' strokes.
- **Tested:** the release check; `swtest --from` v105 (23 checks, a v105 deck and a sync code carried across); `storage` on the copy of his deck, every day to 26 February at 90 and 220 answers a day (1.94 MB at most); every scenario in WebKit (244 checks); the harness against v105 (6,190 steps of 239 runs), every kind of difference looked at: the word total, the twelve lessons, the history string longer by one place a word, the sweep's last day, the class words that joined the course, and the five wordings and seven character entries below. The clocks in `taps-backup` and `taps-kept` differ by a minute from run to run, in v105 as well.
- **On a deck that has never had the older books' spread** (v88, once per deck; the made-up deck of the harness) 396 older cards land up to two weeks earlier than in v105, because 13 and 14 February are open now. His deck had the spread on 26 December, so nothing of his moves.
- **Three steps of the harness expected the course without these lessons** and were put right: `kate-lines` (eight lessons in Settings' row of Book 3, now twelve) and two steps of `taps-library` (a lesson of Book 3 without words: one is emptied for the test now, since a new book will have such lessons).
- **The checker's first look found five screens that promised what Lessons 9 to 12 do not have yet** (One listening "from Lesson 9", Two sentences with none to give, the mock test's patterns, "the rest of B3 L10" in Sentences, and the lesson list of Phrases). The rules were put right, not the wording for these four lessons, so Book 4 will not meet them again; `a-lesson-before-its-material` in the harness empties a lesson and holds them to it.
- **Its second look found three more:** the end of a session, drawn again when the sentences arrive, could wipe a card of the older books (one function draws it again now, `tmSitAgain`, for the class words too, and it looks whether that screen is still up); Ten short phrases did nothing on these lessons; and Brain → Progress was over two screens on the phone from 12 January (the rings are six in a row now, and past five lessons the earlier rows are under a line: at most 1,629 px on the made-up deck at every lesson of Book 3, with My study's line about a step in between showing).
- **Its third look found three sentences that these lessons made untrue:** the tone coach named a grey line of the native speaker for words Kate has not recorded, Settings said she "has every word", and the Drill menu promised listening for each lesson of Book 3. Put right (the coach's sentence twice: the first one was untrue for phrases Kate says, which the fourth look found), with the labels of the Notion links, which said "this lesson's page" where the notes have none.
- **Seven character entries named a meaning part the character does not have** (黨 and 貿 of these lessons; 賞, 廚, 憂, 塗, 鬆 from before, 鬆 with the meaning of 松): corrected in `RIGHT` of `tools/add_characters.py`.
- **The checker passed it on its fifth look** (20:04, 31 December). The four FAILs before were about words on screens, one redraw and Brain's length; none about his deck.
- **Nobody has checked:** the new sentences and traps by a native speaker; sound (289 of these words have no clip of Kate's); a real iPhone or iPad.
- **Then:** Releases B to E, one lesson each. The writers' briefs, drafts and doubts are in `~/.cache/zika-book3/`.

## v105: the automatic backup, a copy a day in the room

- **What it is:** at the first sync of a study day, from any device, one dated copy of the deck goes to `rooms/<code>/copies/<day>` with a line in `copies_list/<day>`. Fourteen days are kept, then one a week for eight. Settings → Backup and sync → **Copies of your deck** says when the last one was made and lists them all, each with **Save as a file** and **Put this back**. [decisions.md](../decisions.md), `js/copies.js`.
- **It was v100**, parked on 29 December after three FAILs. The last fault: a device back on a slow line, first of the day, kept its old deck as the day's copy. Now the room is asked which deck it holds, and only that one is copied. Two steps in `taps-backup` and a day in `tools/devices.mjs` fail without the repair.
- **Known until then, repaired here:** the harness did not say so when a step of a `taps-…` scenario threw; it lists them now and ends with an error.
- **It has never run against the real room.** Two devices with the real SDK ran it on Firebase's own emulator.
- **The branch `parked/v100-backup`** is no longer needed.
- **Run on the finished files:** the release check, `devices` (67 days), `days`, `storage` in Chrome and WebKit, `swtest` from v104 and v98, `oldworker`, `rules_test` with v105 and v104, `webkit.mjs` (238 checks), the harness against v104 (the scripted differences are the intended ones).
- **The checker:** `verify-app` passed the second state (b97737275de7, 30 December). The first failed: after midnight a copy on the device was called "Tomorrow". Repaired with it: a copy whose line never came is listed the next day, and a room that refuses says so.
- **Not tested by anyone:** the real room and how it answers the conditional write (`if-match`); a real iPhone or iPad. The first sync of a study day on v105 shows it: the card names today's copy, or Settings → Devices names the error.

## v104 (prompt 16, Release B): Lesson 5's sentences in Kate's voice

- **What it is:** 836 lines of Book 3 Lesson 5, one pack of 12.8 MB, found by the exact line; every speaker goes through `js/say.js` ([voice.md](../voice.md#sentences-in-her-voice-v104), [architecture.md](../architecture.md#audio-playback)). Settings has two new rows. The pinyin under 149 grammar examples is corrected ([grammar-pinyin-v104.md](grammar-pinyin-v104.md)).
- **Credits:** 7,244 used, 3,068 left. Nothing was bought. **No more until 18 January.**
- **Not in her voice:** nine lines Whisper doubts (five of the 607 phrases, grammar examples and sentences), some 190 short phrases, speaker B.
- **Nobody has heard:** any of it. The tones of the sentences are unchecked until a Taiwanese ear has listened; Whisper hears only the sounds.
- **From him:** the page `~/Desktop/kate-check-2/index.html`, about five minutes for parts 1 to 3. What he pastes back goes into a file and `voice_say.py mark` (the list of his own words: `mine`); then `pack B3-L05` again, and a release.
- **The next night, from 18 January:** Lesson 5's last phrases, then Lessons 6, 7 and 8, some 26,600 credits of the 30,037. `voice_say.py report`, then [voice.md](../voice.md#sentences-in-her-voice-v104), "How a night goes".
- **Tested:** the release check; the worker's test from v103 (and v98, by the checker); every scenario in WebKit; `tools/kate_lines.mjs` (real taps, played silently, in Chrome and WebKit at 390 × 844 and 1180 × 820, also offline after a reload; the page's memory after 48 packs is what it was after three); the harness (the scripted differences are the intended ones; the random-tap runs differ and were not traced one by one). The checker failed the first round (a Settings row that said "not stored" just after a start; one pinyin correction half made, and older wrong ones of 得, 著 and 地) and passed the second.
- **Seen and not explained:** WebKit on this Mac froze for some 30 seconds a few times when a sound started (a page with nothing but a sound stalls 1 to 3 seconds there too), and one start of v104 in the checker's Chrome took over 20 seconds, once in some 35. Neither could be made to happen again.
- **Not tested:** a real iPhone or iPad. The one thing to try there: open Lesson 5's grammar, tap ▶ on an example; then a dialogue in 聽力 whose first line is B's, and listen whether Kate comes in as A.

## v103 (prompt 16, Release A): Kate's words without the noise

- **What it is:** the same 2,438 clips, cleaned from the batches they were cut from, as `audio-kate2` ([voice.md](../voice.md#a-clean-sound-v103)). No credit spent. A device keeps the old pack until the new one is stored.
- **Tested:** the release check, the worker's test from v98 and from v102, the harness (only the version number, "23 MB", her pitch figures and the known unsteady `area-review` runs differ), WebKit (233 checks), and the checker's PASS on its first look.
- **Not tested:** how it sounds. The checker's thirteen softened words (呼 糊 湖 忽 或 糊塗 乎 戶 括 坡 回收 回國 合) are part 1b of the page. The ones he prefers as before: add them to `~/.cache/zika-voice/kate/kept.json`, run `voice_kate.py pack`, and give the pack a new name: devices have `audio-kate2` since 30 December.

## v102 (overnight build, part 4): small faults

- **What it is:** small faults, listed in [decisions.md](../decisions.md), each with a test that fails on v98.
- **A device still on an older release** knows nothing of the times of settings or of the words taken out: open every device once after the release, as always.
- **The checker** passed it on the third look (90df9ab28aaa). The first found six faults in the repairs themselves, one of them serious (a class word deleted and learned again would have been wiped at every merge); the second found one (the app closed on the tracing screen). Each has a test now.
- **Tested:** the whole harness, 64 made-up days of three devices, two weeks day by day, storage to 26 February, the service worker, and every scenario in WebKit. **Not tested:** a real iPhone, iPad or Pencil, and the real room.

## v101 (overnight build, part 3): the room locked

- **What it is:** new sync codes are long and random; Settings → Backup and sync → Cloud sync has **Change the sync code**; a device without a code asks Firebase for nothing; the paste-a-config box is gone; and there are database rules, written and tried but **not published**. [decisions.md](../decisions.md).
- **The rules** are in `firebase/database.rules.json`. `tools/rules_test.mjs` tries them on Firebase's emulator, on this Mac: every rule case by case, then v98 and this release syncing under them, each with itself and with the other (88 checks). With the parked backup (`--app` a copy of that branch) two devices opened together made one copy each time, but the run has not gone through since a wait was added: WebKit stops answering there. To be looked at with the backup. What it needs (Java, `firebase-tools`) is kept outside the repository.
- **Before he changes the code:** every device on this release, opened once online.
- **To publish them** (his to do, after every device runs this release): the Firebase console → Realtime Database → Rules → paste the file → Publish. The old rules are in the README's history if they must come back.
- **The checker:** `verify-app` passed the third state (fingerprint b3eb0893a71e, 30 December). The first failed on a pasted link taken for the code itself (a room of its own under a guessable name) and on a deck sent before the room had answered after a reload; the second on a refused room that said "syncing…" in place of the error. All repaired, each with a step in `taps-code`.
- **Run beside it:** `rules_test` with v98 and v101 (88 checks), `devices` (57 of 58, the known day), `days`, `storage`, `swtest --from` v98, the harness, every scenario in WebKit on the first state and the sync ones on the last.
- **Known, small:** a device started offline says "syncing…" after an answer, not "offline", as before.
- **Not tested by anyone:** the real Firebase project, a real iPhone or iPad, the clipboard behind Paste.

## v99 (overnight build of 28 December, part 1): room to save

- **What it is:** the copies of the deck a browser keeps for itself moved out of localStorage, which Safari holds to 5 MB, into IndexedDB (`js/copies.js`). Fourteen daily copies in place of three. When the deck does not fit, it waits the moment the move takes; only where IndexedDB does not answer does a copy make way, before the banner. The browser is asked once, after the first answer, to keep the storage. Settings → Devices shows how much is used. [decisions.md](../decisions.md), [architecture.md](../architecture.md).
- **Why it could not wait:** with a copy of his deck and Safari's limit, v98 stops storing on 5 January at 90 answers a day (2 January at 220); his own old copies are smaller, so some days later. v99 uses 1.45 MB on 26 February (1.78 MB).
- **The deck itself did not move** and its key is the same. A device going back to v98 would find its deck, not the copies.
- **Tests:** `tools/storage.mjs` (new: every day to 26 February, in Chrome with the limit imposed and in WebKit with its own); `taps-copies` (new, 12 steps at three sizes); `devices` (57 of 58 days: the one that comes and goes, below), `days`, `swtest --from` v98; every scenario in WebKit.
- **The checker:** `verify-app` passed the second state (fingerprint 9b2356cc90b0, 29 December). The first failed: with storage nearly full, an app closed in the first 50 ms after a start lost its spare copies (the deck itself never). The deck now waits for the copies to be moved.
- **Known, small, repaired in v105:** where storage is full and IndexedDB does not answer, an answer given in the 0.4 s before the app is closed can miss the disk; a full device with no name of its own yet does not start.
- **Not tested by anyone:** a real iPhone or iPad; what Safari answers there when it is asked to keep the storage.

## v98: Learn again, and Start over

- **What it is:** a set of words, or a half of it, or the ones he missed, run again as often as he likes, with no card of a started word changed (`js/again.js`); and Start over, which has the words chosen taught again as new ones, with Undo until the day turns (`tmOver`, `tmSettle` in `js/term.js`). [term-system.md](../term-system.md#learn-again-and-start-over-v98), [decisions.md](../decisions.md), [study-data.md](../study-data.md).
- **Repaired:** one 聽寫 marked on two devices that had not met, and undone on both, in every order (`txUndo`, `tmReplay`; ten new days in `tools/devices.mjs`, six of which fail on v97).
- **Open every device once, online, after this is live, and before the first Start over.** A device still on v97 knows nothing of it: it reads a word started over as a word in review that is due in 2099, and drops the row that says so from the days it also has when it makes two copies one.
- **What he should know:** the schedule is unchanged, so with the 聽寫 two days off or less all the words started over come at once.
- **Tests:** `devices` (58 days), `days`, `swtest --from` v97, `term_sim` and `merge_deck` selftests pass. The harness: `taps-again` (32 steps by taps at three sizes); and with its three doors (Today's link, the lesson sheet's button, the end screen's offer) taken out of a copy, every recording of v97 comes back the same in HTML and state, but for three scenarios (`drill-mtest`, `drill-tone`, `tap-before-start-linked`) that also differ between two runs of one version, or matched when run again. One day of `devices` comes and goes on v97 and v98 alike (a deck put back on the Mac while another clock runs slow: the word is kept, its line in the study record is not; [roadmap.md](../roadmap.md)). The golden recording is still v83's.
- **Not tested by anyone:** Safari's engine, a real iPhone, iPad, finger or Pencil; three real devices on the real room.
- **The checker:** `verify-app` passed the second state (fingerprint 04287dd472bd, 28 December). The first failed on one fault: a word practised today still proved a long gap when it was read, not written, the same day (Refresh, the older books). Repaired, with a step in `taps-again`; and a round in which done words are missed again now ends.
- **Known, small, for later:** all repaired in v102 (a round still ends when the day turns).

## v97 (prompt 13, Release 7): nothing between him and the next word

- **What it is:** one tap from Today to the first word, one to the next 聽寫's rehearsal, two to Refresh; on a phone a card or a round has the screen to itself with its way out in sight; lists open at the class's book; the backup reminder is on Today alone; motion of 200 ms at most and no confetti; `data/usage.js`, the strokes and their library wait for the first card. Taps and speeds before and after: [decisions.md](../decisions.md).
- **His limits for speed** (1 s, 1 s, a tenth of a second, processor slowed four times) are kept in Chrome on this container. A real iPhone may differ.
- **Not tested by anyone:** Safari's engine, a real iPhone or iPad, the safe areas of a phone with no home button while the header is away.
- **Known, small, for later:** the figures of Progress inside Everything else have uneven rules between them on a phone.
- **The checker:** `verify-app` passed the third state (fingerprint 81e8eb8e6da3, 27 December), and that pass covers the finished app, v91 to v97 together, at 390, 375, 820 and 1180 wide: the core path, 35 to 40 rounds and their ways out, the pad, the day of a 聽寫, Refresh, his slips, Ask Claude, My study; a deck of v90 opened in it (2,031 cards, none changed); sync with a v90 device on the local stand-in. The first failed on two faults (no tabs on the last card of five drills; no way out of one rehearsal page), the second on one (the lower half of "exit" on the older books' cards pressed the link under it).
- **Run beside it on the same files, all passed:** `devices` (38 days), `days`, `swtest --from` v90, and 74 harness runs (`taps-*` and the wider set, most of them on the phone only). The golden recording is still v83's.
- **Known, small, for later:** at 1180 × 796 the last line of the first card's answer is partly under the grade buttons; at 375 × 667 "exit" scrolls out of sight after a long Dictation answer; a study screen opened for a second moves the session's end.

## v96 (prompt 13, Release 6): his slips, words in use, Ask Claude

- **What it is:** the characters he writes wrong, and how, kept from every write (`js/slips.js`), offered under the end of a session; two sentences and one listening there too; a question for Claude on a word, a point or a sentence he got wrong (`js/ask.js`).
- **A device still on v95 knows nothing of `S.slip`** and can leave it out of the deck it sends. Open every device once after a release.
- **Not tested:** whether the Claude app on his iPhone and iPad opens the link with the question filled in; **Copy the question** is there for that.
- **The checker:** `verify-app` passed this release (3a6e22581f20) before the last repairs of v94 and v95 were carried into it; with them it was checked as part of v97 (81e8eb8e6da3).
- **Known, small:** a learner on Book 1 was offered "Two sentences" (put right in v106).

## v95 (prompt 13, Release 5): the writing pad

- **What it is:** Paper · Screen on the question side; on Screen he writes in empty boxes with a finger or a Pencil, and the app marks the strokes against the Ministry's (`js/marker.js`, `js/pad.js`). His word is final.
- **On simulated handwriting** (`tools/marker_lab.mjs`, 576 characters a line): right characters taken 100%, a missing stroke seen 98% and the rest a doubt, one too many 98%, swapped strokes 100%, joined strokes a doubt (one, two and three joins called wrong in 0, 0.2 and 1%), a wrong part of a character called wrong in 95 of 100; in much messier writing 92.7% right and the rest a doubt, never wrong. **None of it is his hand.**
- **The ink follows the pen** by one frame: 17 ms (17 ms at the 95th percentile), 21 ms (24 ms) with the CPU slowed four times. Checking a word of two characters takes 19 ms (79 ms slowed); reading every character once at the first use 19 ms (83 ms slowed).
- **Not tested by anyone:** a real Pencil, a real finger, a palm, Safari's engine. All input was scripted.
- **When he has used it for a week:** Settings → Study → Writing on the screen → Copy for tuning, and set the limits in `js/marker.js` from that.
- **The checker:** `verify-app` failed four states of this release on its own; the last (63cb7d6684e7) showed the missing strokes in red on the question side after ← back in a rehearsal, and Undo stroke was dead after a rehearsal was reopened. Both are repaired, each with a step in `taps-pad` (34 steps) that fails on the old files; checked as part of v97 (81e8eb8e6da3), not as a release of its own.
- **Known, small, for later:** about 8 of 288 very unevenly written right characters are called wrong, and 犭 for 扌 passes; leaving Review during a rewrite drops the rest of it; one kept rehearsal at a time; strokes that arrive after 3.5 seconds do not show on that card.

## v94 (prompt 13, Release 4): the day of a 聽寫

- **What it is:** until noon on the day, a morning look of at most twelve words of the set; from noon "How did 聽寫 1 go?", where he taps the words marked wrong. Each mark is that day's write. My study keeps how many were ready beside how many were right (`js/marks.js`, `S.study.days[day].q`).
- **Repaired from the fourth check of v93:** its known items 1, 3 and 4.
- **Open every device once after this is live.** A device still on v93 that has study of its own to send drops `q` from the days it also has when it makes two copies one, so a result marked elsewhere is asked for again (its writes, which are answers and cards, stay).
- **Repaired in passing, live since the first sync:** an answer taken back (← back, Undo) returned from another device that had it already. It stays back now (`un` in the deck, js/merge.js); all devices need this release for it.
- **Not tested by anyone:** Safari's engine, a real iPhone or iPad.
- **The checker:** `verify-app` failed four states of this release on its own, each with fewer faults; the last (fingerprint f53e73f78057) held one: marks made and undone on an offline phone wiped the writes another device had made before. That is repaired (`tmReplay`, two new days in `tools/devices.mjs`), and the repaired files were **not checked again as a release of their own**: they passed as part of the finished app, v97 (81e8eb8e6da3). Go back to v97, not to this commit.
- **Known then, repaired in v98:** one 聽寫 marked on two devices that had not met, and undone on both.
- **Also known:** the list under v98.

## v93 (prompt 13, Release 3): knowing has a length, and Refresh

- **What it is:** one rule for how well he knows a word (`js/know.js`): the longest gap he came back from right, reading and writing apart, fading once it is older than that. Everything that said Mastered, Solid, Known or a confidence asks it now. Refresh (`js/refresh.js`): flashcards for the lessons behind him, by eye or by ear, with typed pinyin; a session of both gives it a quarter of the time. [decisions.md](../decisions.md), [study-data.md](../study-data.md#how-long-a-word-has-held).
- **On the copy of his deck**, 1,749 words. Before: Mastered 685, Solid 64, Young 65, Learning 112, not started 823. After, for writing: 3 days 5, just learned 652, only marked by hand 269, not started 825 (two names among them count as not started now); two weeks or more 0, in reading too. So the picture starts poor, on purpose: nothing recorded says how long those words held. A right answer after a gap gives a word its level at once.
- **No migration.** A card without a proof is read from what it holds. A device on v92 or older drops nothing: it leaves `k` on the card, and an answer it takes is seen by its date.
- **Not tested by anyone:** Safari's engine, a real iPhone or iPad, the pinyin keyboard of iOS on the typed answer.
- **The checker:** `verify-app` passed the fourth state (fingerprint b2d6eabb3ce3, 27 December). Three before it failed; after the third he was told and said to go on until it passes. What they found: Start with an amount in new characters led nowhere; a guessed day was kept as a proof; a crash-course word shown minutes ago could count as held for a week; Today's Start after a Refresh of one lesson; the wall and the dictionary apart on a character. `devices`, `days` and `swtest --from` v92 passed on the same files.
- **Known, small, for later:** (1) repaired in v94; (2) repaired in v106; (3) repaired in v94; (4) Refresh's page counts a word answered "wrong sound" and never yet right as not tested yet; (5) 128 characters that are also words can read differently on the wall (the best word that holds it) and in the entry (the word itself); (6) the time chosen running out on an open card: Today says "Carry on" and the tap opens the end screen (there before v93).

## v92 (prompt 13, Release 2): his day, his amount, his study kept

- **What it is:** Today opens on the next 聽寫 with **Start · 30 minutes** (the amount he chose last) and no debt anywhere; a session ends at the amount he chose, with Keep going and Done; hard words (15 strokes or more, or a part never met) show their parts, come three at a time and are spread out; every answer and session is kept (`S.study`), with a clock that asks, Pause, time on paper, his pace by new character, Brain → My study, and two CSV files. Class words, the Core 1000 and the crash course's words come at a tap, not after a finished day. [study-data.md](../study-data.md), [decisions.md](../decisions.md), [term-system.md](../term-system.md#today).
- **Every device should be on it before he studies on two at once:** a device on v91 drops the study record from the copy it sends (the others put theirs back in at the next sync) and still speaks of a day's set.
- **Not tested by anyone:** Safari's engine, a real iPhone or iPad, the share sheet for the two files on a Home Screen app.
- **The checker:** `verify-app` passed the eighth state (fingerprint 82de0e53bcfc, 27 December); it runs in a cloud session when it is told to use Playwright instead of the Chrome extension. The seven before it failed, each with fewer faults: a silence counted or left out in the wrong place, the rehearsal's minutes on one word, right answers in a drill not stored when the app closed straight after, a session written down as ending when he came back and not when he stopped. Each has its own step in the harness scenario `taps-clock` (59 steps).
- **Known, small, for later:** on the first day the morning's cards on v91 are out of sight again once v92's answers pass their number; a study screen opened for a second after a long time on Today moves the session's end there; an hour away, a grade, ← back and Leave it out ends the session at the return. Minutes and answers are right in all three.

## v91 (prompt 13, Release 1): the nearest 聽寫 first

- **What it is:** the day's set asks the words of the nearest 聽寫 or test first, new ones five at a time (five shown, those five from memory); on the eve the ones never written before the rest. The words of a day, their number and their dates are as before under the ceiling. Taiwan's stroke order for every character (the Ministry's data, unchanged; 曬 alone keeps the mainland data), with the radical still in green from a file of our own. The sitting's clock lets ten minutes of silence on a new word count, three on any other card.
- **On a copy of his deck** (`tools/term_sim.mjs`' rules; v90, then v91): words of Lesson 5's 生詞一 written by the night of the 28th, starting on the 27th at 24 writes a day: 0 and 33 of 33 at a ceiling of 100, 24 and 33 at 40. Starting on the 28th alone with 40 writes: 8 and 33 at 100, 33 and 33 at 40. At every ceiling from 30 to 100 and every pace tried v91 is level or ahead.
- **Checked in the cloud, not by `verify-app`:** that agent type was not there in the session that built it. A separate Claude followed the same instructions, on Chrome through Playwright, and recorded nothing in `.claude/review/`. It failed the first state (new words shown on an eve and never asked at a low ceiling; 殺 and 及 with a wrong stroke in green; two smaller) and the second (his 23 old half-learned words pushed tomorrow's 聽寫 out at a ceiling of 40; 阿 and 蔬). All repaired, each with a case in the term self-test. The third state passed (fingerprint 547b4c7969f2, 27 December): 90 cases of the coming week on a copy of his deck, never below v90; six whole days by taps; about 1,200 random days of the term, where 9 of 456 comparisons were lower, by one to five words in time but for one learner, because a nearer date had gone first.
- **Not tested by anyone:** Safari's engine (its download is blocked in the cloud), a real iPhone or iPad, a real lock screen, and the live address strokes come from for a character outside the course.
- **Known:** on the morning of a 聽寫 its words are no longer "ahead", so Review opens with the next set; Today's 聽寫 rehearsal is what to use before class until Release 4 brings the morning look.
- **Tests in a cloud session:** `export CHROME=/usr/bin/google-chrome TZ=Asia/Taipei` first; `tools/devices.mjs` and `tools/days.mjs` say false things in another time zone.

**Pushed together on 26 December 2026, on his word** ("go, run the final checks and push it all"): v85, v86, v87, v88, v89 and v90 (below), one commit each, every one with the checker's PASS on its exact files. Nothing of those waits to be pushed.

**What is live:** v98, since 28 December. Before it v97, from 27 December. Before it v90, from 26 December. Before it v84, Kate's voice, pushed the same day on his yes. Before it v83, the same day: all of prompt 11 (Book 3 Lessons 5 to 8) but its voice clips. Before it: v79, pushed on 25 December on his yes ("yes, push it and go on to Release B"), `bb13e41`: Book 3 Lessons 5 to 8, Release A of [prompt 11](prompts/11-book3-lessons-5-8.md).

**The checker** passed v79 on its second pass (fingerprint 84a31eb8f013). The harness's golden recording is v83's since 26 December.

**Pushed together on 26 December 2026, on his word:** v80, Release B of prompt 11: everything else for Lesson 5. The checker passed it on its first pass (fingerprint 1c95df7084ce, 25 December).

**Also in that push:** v81, Release C of prompt 11: Lesson 6. The checker failed its first pass (fingerprint f839fb2cf3cf: the new fitting code cut phrases where that could not help and measured the card in the middle of its flip; 那 showed one reading twice) and passed the second (fingerprint 0453f3eaea87, 25 December).

**And v82, Release D of prompt 11: Lesson 7.** The checker failed its first pass (fingerprint a0bb6485cf0d) and passed the second (b9a7a21421e1, 26 December).

## v90 (prompt 09, part 4): his real pace

- **What it is:** each sitting of the day's set is timed. Today's minutes say "(an estimate)" until there are five sittings, then "at your pace" (the medians of his last twenty). A day past an hour names what could wait until tomorrow. Brain's pace line has the seconds a write, this week and last.
- **What is not timed:** Catch-up's ladder, the drills, the older books; a hidden page, another tab, and a pause past two minutes.
- **The day's set does not change by it,** nor any card.
- **Tests:** `taps-pace` (three sizes), the merge self-test (two devices' sittings of one day), `tools/devices.mjs`, `tools/days.mjs`.
- **The checker failed its first pass** (fingerprint abb4829ee566): an undo in Catch-up's ladder took answers off the day's sitting; the sittings in Brain's Pace sheet were cut off; the pace line could say "no sitting" in a week that had one. Repaired, each with a step in `taps-pace`. It failed the second (a1ab777acc39): the times of a finished sitting were lost to an undo of a sync and to a deck put back; they travel now, with a day in `tools/devices.mjs`. It passed the third (fabe28c57052) and the last (7ebcba4bbe8b), with his deck copy taken from v84 to v90 in eight orders of three devices: no word, card or earlier day lost.
- **Look at after his first week:** whether "at your pace" matches the clock.

## v89 (prompt 09, part 3): your devices, and a report

- **What it is:** Settings → Backup and sync opens with **Devices**: a row for each device (its release, when it saved and synced, today's done and left), a tag on one that is on an older release, the last five things sync did, in words, with Undo on the one that can be undone, and **Copy a report** (plain text; no card, no sync code). An error caught while saving, syncing or migrating puts one quiet line on Today until it is dismissed.
- **Brought onto v88's merge:** each device's row is written by that device only; the later one wins, on every path that takes, merges or replaces a deck.
- **Tests:** `taps-devices` (three sizes), `tools/devices.mjs` (36 days) with the rows in the deck.
- **The checker failed its first pass** (fingerprint b4b2c462ccba): a device with no connection said it had synced; one that had just updated still said "older version" of itself; undoing "Kept this Mac's copy" named the wrong copy; an error caught while the storage was full was gone after a reload; one bad row hid the card. All repaired, each with a step in `taps-devices`. It passed the second (10534d847566), failed the next two on v87's sync rules (710fddc1ff6d, f5a58eed3b45: the second is "Keep" under a fast clock) and passed the last (34dd873bb785).
- **Left:** another device's "older version" goes with the next thing saved there, not with its opening: opening alone sends nothing.
- **Not tested by anyone:** copying the report on a real iPhone.

## v88 (prompt 09, part 2): the older books' wall, spread

- **What it does:** once per deck, on the day the release first runs, the due days of the older books' cards are laid out so that no day has more than their number (15), none falls in a review sweep or the fortnight before a final. On the copy of his deck of 25 December: 526 of 769 cards moved, 9–20 February from 334 due to 89, no day over 15. The table is in [term-system.md](../term-system.md#the-older-books-wall-spread-v88).
- **What it does not touch:** a word of Book 3, any stability, difficulty or count, the day's set. The deck as it was is kept on the device first (`zika_pre_spread`).
- **The checker failed its first pass** (fingerprint f5cb60f480fb): a device that was behind put its older settings and term dates over the others' the first time it opened this release; a restored snapshot was not spread; a number of 0 used the spread up; cards graded that day were not counted. All repaired, each with a test (one of them a day in `tools/devices.mjs`). It failed the second on one thing (fingerprint 5f633ed5869d): from 0, the arrows of the number's box spread the deck at one a day; it now waits until the box is left. It passed the third (a84b8544ffd1) and every later one, after v87's repairs came in; the last is 687af262280b.
- **Left:** with the number at 0, the deck not yet spread and two devices open, a pause of a second on 3 while going up spreads at 3 a day on the other device. His deck has 15 and spreads on the first opening.
- **Also repaired** (seen by v86's checker, older than it): the tone coach closed while the microphone was still being asked for left it on; Enter on a part-of-speech label in the dictionary did nothing.
- **The table is worked out for 26 December.** Another first day moves it by days; `node tools/term_sim.mjs spread --deck FILE --from DAY` prints it for any day.

## v87 (Round 3): what broke when it was tried

- **Repaired:** work done apart on two devices is counted once each, not the larger only; a device that missed another's work can no longer overwrite it; undo after a merge no longer takes the other device's work away; an answer whose save was refused is stored on the way out. [architecture.md](../architecture.md#sync) has how, [decisions.md](../decisions.md) why.
- **Tests kept, and their results:**
  - `node tools/devices.mjs`: 36 days of three devices, on the made-up deck, on a copy of his deck, and with the iPhone still on v84: all pass. 12 of the first 13 fail on v84.
  - `node tools/days.mjs`: 26 December to 9 January, all of it, ten a day, three days skipped, and a mix, closed up to 153 times and refused storage up to 43 times: 3,527 answers on the made-up deck, none lost or doubled. Also on a copy of his deck.
  - `node tools/webkit.mjs`: 28 checks in Safari's engine, with every tab, 14 drills and a sitting closed eight times, at iPhone and iPad size.
  - `node tools/swtest.mjs`: 23 checks, with the app closed while a release downloads and the connection lost.
- **The checker failed its first pass** (fingerprint ff0c79d9218b): the iPad could drop the Mac's new words for a copy of the phone's and then vouch for them. Repaired, with two older losses beside it: a deck put back on one device wiped what another had not sent; Undo of a sync took the work done since with it. Eight of the 36 days are these. It failed the second (fingerprint f3c9bde99f26): devices coming back at once kept answering each other; a slow clock, or a word answered only in Listening, still lost work to a deck put back. Repaired, with an Undo made offline that came undone at the next opening; six more days. It failed the third (db98801db78e): a word written just before the app was closed was lost when another device's clock ran ahead, and "Keep this device's version" merged the two decks. Repaired, with an Undo that another device's fast clock reversed and one that took back only half a merge; every one is a day in the test. Told of the three, Thorne said "go, run the final checks and push it all" (26 December). The fourth pass (73ccefe45513) and v89's third failed on one thing: "Keep" under another device's fast clock. Repaired in all four. The fifth pass was a PASS (9a1648fc2a82).
- **Left:** a card undone on one device can come back with its undone grade from another that had already received it; a word deleted from My words comes back from a copy that still has it.
- **Every device should be on v87 before he studies on two at once:** a device on an older release counts its work without a share.

## v86 (Round 2): the known bugs

Every item the checkers had left open was tried again on v84; what still happened and he could meet is fixed. The rest is one list, **Known and left**, in [roadmap.md](../roadmap.md).

- **Buttons:** "Learn this next" is gone (nothing read its list), "Study lesson" says what it does (Add to the deck), neither is offered on a term word; "← undo last" shows only when there is something to undo; a jump to a sorted lesson says so.
- **Drills:** Reading sprint and the tone coach have "exit"; a letter key no longer leaves a round, a story, a rehearsal or a grammar drill; no key reaches a card behind an open sheet; Recognition marks all three kinds of question; the confetti falls once; KTV is not asked.
- **Night:** the two greys, the tags, the reading sprint's words, the browser's own parts.
- **The checker failed its first pass** (fingerprint 964c9e2ce54a): the tone coach let keys through to the card behind it and lost its round to a letter; "met / can read / can write" could not be read at night; Escape ended a round under the open More row. All repaired, with the sheet that kept the microphone when it was pulled down. It passed the second (fingerprint f6b080de8653, 26 December).
- **Counts:** "N left" comes back with an undo; a My word's id is never given twice; Grammar follows the day.
- **Words kept whole** in stories and in Build the sentence (星期, 女朋友); no lone comma.
- **Tests kept:** `tools/snap/taps/knownbugs.mjs` (15, all fail on v84); the release check refuses a name defined twice in one file.
- **Not tested by anyone:** real iPhone, iPad and Safari.

## v85 (four rounds, Round 1): the Chinese of Lessons 5 to 8

His request of 26 December: four rounds, in order: check the Chinese; fix the known bugs; try to break it; finish prompt 09, parts 2 to 4. No new features, no change of looks, nothing pushed.

- **What it is:** content only; [content.md](../content.md) and [decisions.md](../decisions.md) say what changed and why.
- **For him:** `~/Desktop/zika-ask-teacher.txt`, 40 lines, worst first. The long lists are kept as they were.
- **Not tested by anyone:** a native speaker has read none of it.

## v84 (prompt 12): Kate's voice

Built on the branch `kate` (`.claude/worktrees/kate`), on top of v83. Live since 26 December. The checker failed its first pass (fingerprint 30eeab096940: an older in-browser snapshot, or "Undo pull", took Kate away and then a later choice with her; "Download now" claimed a voice it had not stored). It passed the second (fingerprint 4925473d2f3e, 26 December).

- **What it is:** `audio-kate` (2,438 clips, 11.1 MB) and the wiring; [voice.md](../voice.md#kate-elevenlabs-the-pack) has all of it, [decisions.md](../decisions.md) the reasons.
- **Also repaired:** the tone coach drew 種 zhòng and 長 zhǎng from the clip of the other reading; a voice that had fallen back to 曉臻 could not be asked for again without a reload; "Download now" stored an old address of the stroke data.
- **Tested:** the full harness against v83: scripted steps differ only in the voice, its flag, the Settings buttons and the voice a mark names. `swtest --from` v83, 22 checks. A device on v83 taken to v84 with sound, at 1180 × 820 and 390 × 844: Lesson 5's 68 words play from her pack online and with the server stopped, one load of the pack.
- **Not tested by anyone:** how any clip sounds; real Safari, iPhone, iPad.
- **The harness's recording of v84** is in `~/.cache/zika-snap/kate/golden`; `zika/golden` is still v83's.
- **Next:** his list from `~/Desktop/kate-check/index.html`: make those again and ship the pack **under a new file name**. Then the usage phrases (10,312 credits left on 26 December, stop at 3,000).

## v83 (prompt 11, Release E): Lesson 8

The checker passed it on its first pass (fingerprint 56679f913d08, 26 December); pushed the same day on his "Push it".

| What | How much |
|---|---|
| Usage phrases (`usage/b3-l07-08.txt`, `== 3.8`) | 84 entries, 411 phrases |
| Sentences (`sentences/B3-L8.txt`) | 316, 120 other ways |
| Word pages (`wordpages/B3-L8.txt`) | 83 pages, 494 chunks, 82 比一比 |
| Which pattern? (`pairs.txt`) | `bushijiushi`, `zaojiu`, `que`: 36 sentences |
| Stories, listening | 2 and 8 (24 questions) |

- **Also in it:** Build 5 fills up with longer sentences (`snChoose`); the frame X分之Y; 58 words joined ([content.md](../content.md)).
- **For a native speaker:** `~/Desktop/zika-sentences-to-check-L8.txt` and `~/Desktop/zika-pairs-to-check-L8.txt`, with the writers' doubts at the end.
- **Tested:** all content tools; `swtest --from` v82, 22 checks; start-up 38 ms, as v82 (57 KB more script); the copy of his deck: 2,027 cards and three My words unchanged. The full harness against v82 (5,003 steps): the saved state is the same in all 2,016 shared scripted steps, nothing throws (`grammar-8` of `lessons-5-8` expected Lesson 8's sentences before its week; the step was wrong and is corrected). The WebKit sweep at 1180 × 796: 1,068 answers, all fit, five with fewer phrases, the tightest 大開眼界 (2.3 px).
- **Not tested by anyone:** a Taipei speaker's ear, the sound, real Safari, iPhone, iPad.
- **Left:** 排一排 accepts one order only, though the subject of a two-clause sentence can often move (上了大學以後，我不再… / 我上了大學以後，不再…); reduplicated verbs keep a full tone unless listed; a ？ inside a phrase counts as an unread character.
- **Prompt 12 (Kate's voice) is another session's,** in `.claude/worktrees/kate`. It puts prompt 11's own voice clips on hold. Its file was committed with v82 by a `git add -A` here, not by its author: stage files by name while two sessions run.

## v82 (prompt 11, Release D): Lesson 7

Written while the checker had v81, by seven writers, one per file, none of whom opened the photos; installed after v81's commit.

| What | How much | Checked by |
|---|---|---|
| Usage phrases (`usage/b3-l07-08.txt`, `== 3.7`) | 73 words (all but the names 美真 and 家華; 亂 twice), 362 phrases | `check_usage.py` |
| Sentences (`sentences/B3-L7.txt`) | 275: three for each of the 73 words, eight or more for each of the 7 grammar points, 95 other ways | `check_sentences.py`: 0 problems |
| Word pages (`wordpages/B3-L7.txt`) | 73 pages, 438 搭配 chunks, 72 比一比 | the same |
| Which pattern? (`pairs.txt`) | 3 pairs (`luan`, `jiusuan`, `jiusuanguan`), 35 sentences, all askable at Lesson 7; 48 pairs in all | `check_pairs.py`: all checks pass |
| Stories (`reading_passages.py`) | 室友帶回來的貓 (175 characters), 星期天的晚飯 (174) | `check_reading.py` |
| Listening (`listening/B3-L7.txt`) | six dialogues, two passages, 24 questions | `check_listening.py`: 0 problems |

- **Three other changes:**
  - `tools/check_usage.py` (`said_tones`, used by the sentence and the listening tools): a word of the official list has its 一 and 不 in the tone that is said. 23 sentence entries (19 sentences and four other ways; Book 3 Lessons 2, 4, 5 and 6 and the Core 1000 files) and ten listening lines that were live with 一半 yībàn, 一塊 yīkuài, 一切 yīqiè, 不見了 bùjiànle or 一兩 yīliǎng now read yíbàn, yíkuài, yíqiè, bújiànle, yìliǎng. Tell him: it is a correction to what he has been shown.
  - `tools/check_sentences.py`, the format file: a sentence names the second of two same-written words of one lesson by id (`亂 w1677`).
  - `js/grammar.js`, `css/app.css`: the grammar drill's head is one line on the phone; a long pattern name is cut with "…" (the checker's remark on v81).
- **For a native speaker:** `~/Desktop/zika-sentences-to-check-L7.txt` (940 lines) and `~/Desktop/zika-pairs-to-check-L7.txt` (74), with the writers' doubts at the end of each.
- **The fit:** with Lesson 7 installed all 1,068 Book 3 answers still fit untrimmed at 1180 × 796, in the harness's Chrome and in WebKit (the checker's sweep script, animations on); the tightest is still 基因改造 as a new word (2.7 px in WebKit). At 1180 × 740 風雲人物 joins the answers that show two phrases.
- **What the checker's first pass found (FAIL, fingerprint a0bb6485cf0d) and what was done:**
  - The two 亂 shared one word page, the adjective's, and the adverb's could not be reached: an entry showed one page per written form (the later word's). Now an entry shows a page for each of its course words he has met, each under its part of speech and meaning (`snPagesOf`, `js/sentences.js`); 理想, 感覺 and 頓, of two lessons each, gain their earlier page the same way. A story of the lesson glosses both 亂 (`rdSegment`).
  - Two Lesson 7 listening lines read yībàn: the said-tone rule was only in the sentence tool. It is in the shared reader now; ten listening lines changed, seven of them in lessons already live or waiting.
  - 星期天的晚飯 used 小時候, a Lesson 8 word, cut as 小時 + 候: the line is now 我還很小的時候.
  - Build 5 for 不再…了 marked a sayable order wrong (the subject could stand in either clause): that sentence is now 她已經不再每個週末都回家了。 The same can happen in any two-clause sentence of 排一排 whose subject can move; nothing guards against it.
  - A lesson's "…" sheet listed a pair whose sentences wait for a later lesson (就算／不管 on Book 3 Lesson 1's), and a tap answered "No pairs in these lessons yet": such a pair is now counted in a line below the list, not listed.
  - Two harness steps hold the first and the last of these (`a-word-listed-twice`, `a-lesson-sheet-offers-what-starts`), in every `lesson-N-practice`.
- **Start-up, measured** as before: v81 37 ms, v82 36–37 ms to load, 45 scripts both; the scripts read at start-up grow from 2,576,304 to 2,624,920 bytes (Lesson 7's usage phrases, pairs and stories). The sentences and the listening items still load on demand (`lesson-7-practice` fails if either is there at start-up).
- **Harness:** `lesson-7-practice` on 9 January at three sizes. The full run against v81's (4,934 steps of 182 runs): the saved state is the same in all 1,953 scripted steps the two share, nothing threw, the only page errors are the two deliberate ones. 14 pages differ, each as meant: a B3 L7 chip in Stories, "23 more pairs", the pair 就算／不管 on the sheet of Book 3 Lesson 1 (where 不管 is taught; its sentences are held back until Lesson 7, as for every pair), the index of a dictionary link. The pattern counts of Lessons 5 and 6 rise because 13 of Lesson 7's sentences name their patterns too. Of the 42 random-use runs 28 are identical, 11 tap something else where the content grew, and 3 (`area-my-words`, `area-review`, `area-review-tablet`) start from a saved state that takes one of two values in v81's recording as well: his class words come into My words before or after the clock's first tick, as their data file arrives. `swtest --from` v81: 22 checks. On the copy of his deck: 2,027 cards and his three My words unchanged, 26 to 29 December worked, the copy's sha256 unchanged. The grammar drill's head measured on all 70 questions of six lessons at three sizes: one line (18 px), the exit inside it, 25 names cut on the phone and none wider.
- **Not tested by anyone:** whether a person in Taipei would say each line; the sound of any of it; real Safari, iPhone, iPad.
- **The weakest things in it, by the writers' own account:** 亂／隨便 after a prohibition, where both are said (not asked); 就算 granting a fact (not asked); 推車 for a stroller, 美容院 for a groomer's and for 洗頭, 帶狗散步 where Taipei says 遛狗 (遛, 嬰, 獸 are not taught); 道德 only as 不道德; 改作業 said of a parent; 教養 with a personal object; whether 單身貴族 is still said.
- **Left for Lesson 8's release:** words that print as separate syllables because neither the course nor the tool knows them as words (流浪, 動物, 作文, 句子, 整理, 回答 …: spacing only, the readings are right, 回答 is forced to dá where it is used); reduplicated verbs keep a full tone on the second syllable unless the tool lists them (問問, 聽聽 against 走走, 看看).

## v81 (prompt 11, Release C): Lesson 6

All of it written for the app from the lesson's vocabulary, by seven writers, one per file, none of whom opened the photos.

| What | How much | Checked by |
|---|---|---|
| Usage phrases (`usage/b3-l05-06.txt`, `== 3.6`) | 65 words (all but the name 李文彥), 317 phrases | `check_usage.py` |
| Sentences (`sentences/B3-L6.txt`) | 259: three for each of the 65 words, eight for each of the 8 grammar points, 90 other ways | `check_sentences.py`: 0 problems |
| Word pages (`wordpages/B3-L6.txt`) | 65 pages, 385 搭配 chunks, 61 比一比 | the same |
| Which pattern? (`pairs.txt`) | 4 pairs, 39 sentences, all askable at Lesson 6 | `check_pairs.py`: all checks pass |
| Stories (`reading_passages.py`) | 外公的番茄田 (170 characters), 星期六的小農市集 (170) | `check_reading.py` |
| Listening (`listening/B3-L6.txt`) | six dialogues, two passages, 24 questions | `check_listening.py`: 0 problems |

- **Changes to the app's code, each found while writing Lesson 6 or by the checker:**
  - `js/stories.js`: a tapped word in a story is the word of the story's own lesson when two are written alike, and shows one word for each reading when they differ (種 zhòng and zhǒng, 長, 得, 了). Before, 種菜 read zhǒng.
  - `css/app.css`: the two-column answer on the iPad on its side is 18 px shorter for the tightest word (v80's checker measured none to spare in WebKit).
  - `js/sitting.js` (`tmSitFit`) and `js/usage.js` (`usBlock`'s third argument): on that layout, below his iPad's size, an answer shows two usage phrases, or one, with "N more", where that makes it fit with its grades; otherwise it is left whole and scrolls. At 1180 × 796 nothing needs it: all 1,068 Book 3 answers fit untrimmed in Chrome and in WebKit, animations on or reduced (基因改造 as a new word is the tightest: 2.7 px in WebKit). At 1180 × 740 (the harness's new size `short`) Chrome trims 20 and all fit; WebKit trims 19 and leaves 44 whole that the left column makes 2 to 20 px too tall (v80: 58, up to 56 px).
  - `js/stories.js` again: a piece of a story is a word only if the story's lesson has met it (起 in a Lesson 1 story no longer shows Lesson 2's word), and 那 "nà / nèi" with 那 "nà" shows one word.
  - `js/grammar.js`: the lesson drill has "exit" in its head (there was no way out of it but another tab).
  - One sentence for 五月天 in Lesson 5 is a better one (我姐姐很迷五月天。); v80 holds 你聽過五月天的歌嗎？, which is also its usage phrase.
- **For a native speaker:** `~/Desktop/zika-sentences-to-check-L6.txt` and `~/Desktop/zika-pairs-to-check-L6.txt`, written by the new `tools/native_list.py`. Line 266 of the Lesson 5 list was changed to the new 五月天 sentence when v81 was committed.
- **Start-up, measured** as for v80 (median of 15 loads, both orders): v80 loaded in 37–38 ms, v81 in 37 ms; the scripts fetched at start-up went from 2,524,708 to 2,575,556 bytes (Lesson 6's usage phrases, four pairs, two stories). The sentences (762 KB, was 673) and the listening (261 KB, was 239) are still fetched only when a screen needs them: 45 scripts at start-up in both.
- **Harness:** `lesson-6-practice` (the Lesson 5 scenario made into a function of the lesson) on 2 January at three sizes, with two new last steps in both: a tap on a word written two ways in a story (and, over all twelve stories, no piece that is a later lesson's word and no reading shown twice), and the grammar drill's exit. `lessons-5-8-fit` runs at a second size too, 1180 × 740 (`short`), where it must find answers that show fewer phrases, none cut without fitting, and the same decision on a card turned by a transform. The full run against v80's recording (4,889 steps of 179 runs): nothing threw, the only page errors are the two scenarios that cut a file in half on purpose, the saved state is the same in all 1,884 steps the two recordings share, and 20 steps differ in page or measure, each for a reason of this release (a Lesson 6 chip in the stories, "20 more pairs", the count of sentences (2,882), more sentences on older grammar points, tablet answers 12 px shorter, the fit scenario's new measure) or of the harness (the index of a link in a dictionary entry depends on whether the sentences had arrived when it was drawn; it differs both ways). Of the 42 random-tapping runs, 37 have the same saved state at every step; the other five take a different path once a page holds something new (a story chip, a longer entry, the drill's exit). `swtest --from` a v80 copy: 22 checks. On the copy of his deck (sha256 unchanged after it): 2,027 cards and his three My words the same on opening, 26 to 28 December worked as in v80. The checker's own WebKit sweep (`scratchpad/chk/wksweep.mjs`, all 1,068 answers) was run again on the fixed version at 796 and at 740, animations on and reduced: the same result either way.
- **The checker's remarks on its PASS, none of which failed it:** the grammar drill's head takes two lines on the phone more often now that "exit" is in it (3 of 12 questions of Lesson 4 in WebKit; "exit" then stands alone at the left of the second line): put it where it does not wrap, in v82. `tmSitFit` wants a pixel to spare (世貿展覽館 new shows one phrase where two would fit by 0.3 px). On the first answer of a session below 796 px the answer shows three phrases until the stroke library has arrived, then two. 說明 used as a verb in a Lesson 1 story shows Lesson 1's noun (same reading, the lesson's own word: the rule as written). Already there before v81 and still there: 故宮博物院（故宮） as a new word runs 95 px under the grades at 1180 × 796 (Book 1 Lesson 8, a new learner's set, not his; v80: 113 px, and seven more Books 1–2 answers that v81 now fits); the stroke data of 崁 and 嚐 is asked of the CDN and is not there; the top-bar pill once read "Mac · synced" on a device with no code after the connection dropped and came back (not reproduced on v79; `js/sync.js` unchanged).
- **Not tested by anyone:** whether a person in Taipei would say each line; the sound of any of it; real Safari, iPhone, iPad.
- **The weakest things in it, by the writers' own account:** …不說 marked wrong with two good things (the card says complaints only; speech may be looser); 再加上 against 再說 where only a comma and the order decide; 屋子 where Taipei says 房子; 文章 without 一篇 and 番茄 with 一個 (篇 and 顆 are not taught yet); 基因改造 where people say 基改.

## v80 (prompt 11, Release B): the rest of Lesson 5

Content, and one style rule (below). All of it was written for the app from the lesson's vocabulary, by six writers at once, one per file, none of whom opened the photos.

| What | How much | Checked by |
|---|---|---|
| Sentences (`sentences/B3-L5.txt`) | 268: three for each of the 68 words (五月天 too), eight or more for each of the 8 grammar points, 92 other ways | `check_sentences.py`: 0 problems |
| Word pages (`wordpages/B3-L5.txt`) | 67 pages, 390 搭配 chunks, 50 比一比 | the same |
| Which pattern? (`pairs.txt`) | 5 pairs, 42 sentences, all askable at Lesson 5 | `check_pairs.py`: all checks pass |
| Stories (`reading_passages.py`) | 網路塞車了 (169 characters), 跟著流行走 (159) | `check_reading.py` |
| Listening (`listening/B3-L5.txt`) | six dialogues, two passages, 24 questions | `check_listening.py`: 0 problems |

- **Traps** for the eight points were in v79. `check_register.py` flags nothing.
- **For a native speaker**, new files so that marks on the old lists are kept: `~/Desktop/zika-sentences-to-check-L5.txt` (sentences, word pages, stories, listening, and the writers' own doubts last) and `~/Desktop/zika-pairs-to-check-L5.txt`.
- **Start-up, measured** (headless Chrome, cache off, no service worker, a fresh deck, the median of 15 loads, both orders): v79 loaded in 40–41 ms, v80 in 38–39 ms; the scripts fetched at start-up went from 2,510,902 to 2,524,708 bytes (the five pairs and the two stories). The sentences (673 KB, was 590) and the listening (239 KB, was 219) are still fetched only when a screen needs them.
- **Harness:** the new scenario `lesson-5-practice` opens Lesson 5 in each of the sentence drills, a pattern card with Build 5, two word pages, Which pattern?, both stories and Listening, at three sizes. The full run against v79's recording (4,827 steps of 175 runs): nothing threw, the only page errors are the two scenarios that cut a file in half on purpose, the saved state is the same in all 1,850 steps the two recordings share, and 45 pages differ, each for a reason of this release: the three model sentences in a Lesson 5 grammar card, the 搭配 part of a Lesson 5 entry and the 搭配 line on its answer, a Lesson 5 chip in the stories, the count of pairs still to come, the count of sentences. The first full run had one second's difference in a time stamp in `sentences` at tablet size, which a second run of that scenario and the second full run did not repeat: the harness's clock under six jobs at once, not the release. `node tools/swtest.mjs --from` a copy of v79: 22 checks. The two-column answer was also measured in Playwright's WebKit at 1180 × 796: the long words fit and the strokes draw in the smaller boxes.
- **One fault the new content showed, fixed in the same release** (`css/app.css`, one rule): on the iPad on its side a four-box word with a word page ran 12 to 40 px under the grade buttons, because the 搭配 line made the answer taller: 平板電腦, 智慧型手機, 一模一樣 and 小題大作 in Lesson 5, and six words of Lessons 1 to 4 that had done so since v72 (這樣下去, 一般來說, 客服中心, 出大太陽, 校外教學, 非去不可). A word of four characters or more now has smaller stroke boxes on that layout. `lessons-5-8-fit` now measures the card against the held grades for every word of Book 3 (534 answers × 2) and fails on the style of before.
- **His deck, on the copy** (`zika-progress.json`, sha256 `ef14c838…`, unchanged afterwards): opened in v80 on 26 December at three sizes, all 2,027 cards and his three My words byte for byte the same; the day's plan is the same as in v79 (17 new of Lesson 5 生詞一); the 26th, 27th and 28th worked to the end with no card outside the day's set changed.
- **The checker's remarks, none of which failed it:** 智慧型手機 as a new word has no pixel to spare in WebKit at 1180 × 796 with the backup banner showing (the right column bounds it, as in v79; a taller font on the real iPad would put the last pixels of the buttons off screen for that one word): v81 wins 18 px there. 18 older grammar points gained Lesson 5 sentences and 14 older listening items were re-cut ([feature-map.md](../feature-map.md)). Today on 26 December says "40 new" on his copy, as in v79: 17 of Lesson 5 and 23 never-written words of Lessons 1 to 4.
- **Not tested by anyone:** whether a person in Taipei would say each line (the two Desktop lists); the sound of any of it; real Safari, iPhone, iPad.
- **The weakest things in it, by the writers' own account:** the pair 不如／沒有…那麼 (the card says the two say the same, so the sentences are built so that only one fits); 塞車 said of a website, as the book's gloss has it; 新型 where Taipei says 新款 (款 is not taught yet); the course's readings chā, chābùduō, yībàn and dài where Taiwan speech has chà, chàbùduō, yíbàn and dāi.

## v79 (prompt 11, Release A): Lessons 5 to 8 of Book 3

**What is in it**

- 294 words (ids w1479 to w1772; 1,772 in all), in the book's order, with the two 聽寫 sets of each lesson: Lesson 5 33 + 35, Lesson 6 31 + 34, Lesson 7 40 + 33, Lesson 8 36 + 47. The four titles, strokes for the 145 new characters, their component entries, TBCL levels and categories.
- 31 grammar points (g35-1 to g38-8: 8, 8, 7, 8), written here from the names of the points, not from the book's text; a trap for each.
- Lesson 5's usage phrases (68 words, 328 phrases). Lessons 6 to 8 have none yet: Release B onward.
- Notion links for Lessons 4 and 5.
- In the term: nothing new to migrate. The schedule already held Lessons 5 to 12; the day's set finds the words now that they exist. Changes to the rules, all in [term-system.md](../term-system.md) and [decisions.md](../decisions.md) (25 December):
  - a word with no character to write (EMBA, and KTV of Book 1) is in no set and no writing drill (`tmSkips`); the Library lists it under "Not asked in writing";
  - two words written alike (成功 in Lessons 5 and 8; 亂 twice in Lesson 7; 理想, 感覺, 頓 in Lessons 1 to 4) each show a short gloss on the question side, so that he knows which card it is;
  - 種 zhòng and 長 zhǎng are said by the device voice through a homophone (眾, 掌), because the pack's clip for the character is the other reading.
- How a lesson is imported from a typed word file: [content.md](../content.md) (`tools/import_dangdai.py --words`, `--compare`), `tools/check_grammar.py`.

**The word file against his photos.** `tools/content/book3_words_L5-8.txt` was cut out of the prompt by script, then read against all 102 photos (JPEG copies in `~/.cache/zika-book3/photos/`; his iCloud folder was only read). The page won nine times, each a gloss the file had shortened: Lesson 5 迷, 撞衫, 害; Lesson 6 隨便; Lesson 7 改, 追, 下決心; Lesson 8 狀元, EMBA. One simplified form was wrong in the file (隨著 is 随着). 幸福 keeps "happiness": the book prints "happyiness". The book does not print a simplified column, so those forms are checked against nothing but themselves.

**His deck (tested on a copy of `zika-progress.json`, sha256 `ef14c838…`; the original and the room were never opened for writing)**

- Opened in v79 on 26 December at phone, tablet and upright size: all 2,027 cards byte for byte the same, his three My words (珍珠奶茶, 合適, 危險) the same, no card of Lessons 5 to 8 before he writes one.
- 26 December: 17 new of Lesson 5's 生詞一 (half of 33). 27th: the other 16 and 18 of 生詞二, the 17 due. 28th: all 33 once more (the eve) and the last 17. Opened first on the 27th, or on the 28th, every word of both sets has still been started by the 29th. Nothing of Lessons 6 to 8 before 2 January.
- None of his own My words became a course word, and he has learned none of the 20 class words or 59 Core 1000 words that did (the class lines now carry the course lesson, the 20 lines the prompt names; the Core gap is 429, was 488; their 177 Core sentences are set aside by `check_sentences.py`, which reports them). Had he learned one, it would stay a My word with its id and cards, stay in the list it came from, and count there by the better of his two records (decisions.md; scenario `learned-before-the-course`).
- **He is behind.** The backup's last write is 22 December. On the 26th the day asks for 100 writes and moves 74 on; Today reads "100 to write · 40 new" (17 of Lesson 5, 23 words met earlier and never yet written from memory).
- Two devices: a device still on v78 that takes a v79 deck keeps every Lesson 5 card as it was and sends it back whole; the v79 device then finds them unchanged. The one visible effect: v78 does not count Lesson 5 writes in the day's hundred, so it offers more of the older lessons that day.

**The forecast with the real counts** replaced the table in [term-system.md](../term-system.md#what-to-expect-each-day). Days at the ceiling of 100: 26 December; 9, 10, 11 and 15 to 19 January. With Lessons 9 to 12 guessed at 68 words each, also 22 to 25, 28 and 29 January and 22 February, and 13 and 14 February go over it (109 and 145: the sweep ends as Lesson 11 opens). That last one needs a decision before Lesson 11.

**What was run**

- `node tools/check.mjs`: OK — v79.
- `node tools/snap.mjs check` against v78's recording: 4,647 steps of 163 runs, nothing threw, the only page errors are the two scenarios that cut a file in half. The saved state differs only where it should (the positional history strings are longer by 294 zeros; a fresh learner's Core intake picks other words; `term-sweep` now reaches Lesson 5). The 196 kinds of page difference were read one by one: counts, the rows of Lessons 5 to 8 no longer "not in the app yet", the Notion page of Lesson 4.
- New scenarios, kept in `tools/snap/scenarios.mjs`: `learned-before-the-course` (a class word and two Core 1000 words learned before the course taught them), `term-lesson-5` (the fixture learner from 29 November to 4 January on the real 進度表), `lessons-5-8` (Library, Brain, dictionary, Grammar, 聽寫 rehearsal and "try it first" on Lessons 5 and 8, three sizes), `lessons-5-8-fit` (the answer side of all 289 written words at 1180 × 796, as a write and as a new word; the nearest is 智慧型手機, 2 px to spare). "Not in the app yet" is now tested on Lesson 9.
- `node tools/swtest.mjs --from <a v78 copy>`: 22 checks, the upgrade keeps the deck, the sync code and stored audio.
- `node tools/term_sim.mjs selftest`, `audit` and `forecast` on the copy.

**The checker.** First pass (fingerprint 5410936dee1c): FAIL. His deck copy, the day's set, two devices, the data and the fit of all 289 answers held. What it found, all fixed, each with a harness step:
- EMBA's word sheet scrolled sideways inside itself (its long simplified form did not fold).
- A word learned from class or the Core 1000 before the course taught it dropped out of the My words lists (the class word fell under My own; the Core words were in no list; the counts lost them). Not on his deck; it would have been on the first day the Core 1000 gave him 它.
- EMBA's dictionary entry read "Not started · Write not started"; its sheet offered the hard list, Mastered, I know this and Add to the deck; Brain's Book 3 bar counted it in its whole; the Phrase sheet promised 233 words to a drill of 232.
- Six older usage lines and 26 older sentences changed their pinyin spacing with the new words: meant, and now written down (content.md, decisions.md).
- Four corrections to the feature map.

Second pass (fingerprint 84a31eb8f013): **PASS**, no problem found. It repeated its v78 → v79 reproduction with eight class and Core words and two of its own, swept all 924 words with a simplified form for overflow, and confirmed his deck copy again (2,027 cards unchanged; 26 December: 17 new, all Lesson 5 生詞一). Its corrections to the feature map are made. Two things it judged not failures and worth knowing:
- Chrome served it first-pass copies of two files under the same `?v=79`. A device is not exposed (the worker takes a release whole), but a second local check of one version number must bypass the cache.
- With names off, the names of Lessons 1 to 4 now have the short Library sheet and "Not asked in writing"; he has no progress on any of them.

**Not tested by anyone**

- Real Safari, his iPhone, his iPad, real fingers, VoiceOver.
- Sound by ear. The voice pack holds no clip for the 294 new words: the device voice says them until the pack is rebuilt (prompt 11's last release, in the background, no paid service).
- The real room: the two-device test used the harness's stand-in.
- The Chinese of the grammar examples, traps and Lesson 5's phrases by a native speaker. Doubts to put to one: 一來 written yì lái; the traps of 6.1, 6.2 and 7.2 are stricter than speech; in the phrases 上不了線, 網站塞車了, 成功買到票.
- The cloze cards of the 31 new grammar points in Review; swipes and press-and-hold on the new lessons; night colours on the new screens at tablet size (the checker's list).
- Eight new characters have fewer than two parts in their breakdown and show as a single part: 及 既 印 入 黑 由 於 之.

**Left as found:** a Core 1000 sentence counts as "this lesson's" only while the class is on the book's last lesson; 36 older characters show "single part" beside a compound type; `check_usage.py` cannot place a phrase for X分之Y under its head.
