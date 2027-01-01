# Handoff — 1 January 2027

Read [master-plan.md](master-plan.md) first, above all its "Change of direction"; this file says where the work stands. At the end of a session it is replaced, and the old one goes on top of [archive/releases.md](archive/releases.md), which has every release since v79: what it was, what was tested, what the checker said.

**The app is built for one learner, Thorne, for this term** (Book 3, 1 December 2026 to 26 February 2027). Other users, the backend and the voice rebuild are parked where they stand.

## What is live

**v114**, since 1 January 2027. All twelve lessons of Book 3 are in it in full, and Lessons 1 to 8 are checked against the publisher's volumes. The clean-up (prompt 20, parts 1 to 3) went out the same day; what it took out of the folder is in `~/Desktop/zika-archive/cleanup-2027-01/` (`keep/` has the bundle of every branch and how to bring one back; `trash/` is his to empty).

## Ready to push, waiting for his yes

His tests are on 4, 8, 15 and 21 January, and he studies from the live app. **What changes the saved deck goes out on the evening after a test, never the evening before one.**

- **v115, grammar questions that test the rule** (prompt 17, release A). 1,508 written questions for 114 patterns in place of the ones the app made up; each pattern of Book 3 says in one line what has to be true before it can be said. It changes nothing in the saved deck, so it may go out before Monday 4 January. Tested: every screen at three sizes against v114, Safari's engine, two readers who did not write it, the checker. Not tested: a real device; no native speaker has read the questions.
- **v116, grammar that comes back by itself** (release B). One record a pattern, in two halves (knows when to use it, can say it), by the rule the words have: 3, 7, 14, 28 days. **Grammar · 5 minutes** is the main button of the Grammar tab and is offered once at the end of a session; three new patterns a day at most, the lesson with the next test first. The mock test's second half is every pattern of the lesson once. **It writes a new kind of answer into the record of study, so it goes out on the evening after a test: from Monday 4 January, after the test.** No word card changes: a deck saved by v105 opens with all 2,288 untouched. Sixty simulated days: 5.3 minutes a day at five minutes (5.7 at most), 9.7 at ten; all 87 patterns of Book 3 met. Tested as v115 was, and with two devices offline, undo and reload. Not tested: a real device, a real month.
- **v117, one list of his mistakes** (release C). What he got wrong in the drills, and what his teacher or his tutor corrected (Today → **+ Mistake**, two boxes), on one list in Grammar; each comes back as it was and a week later in a new situation, and two right days a week apart take it off. **It writes a new list into the deck: with v116, on Friday 8 January in the evening.** Two readers (a teacher, a breaker), then the checker. Not tested: two real devices. For him to hear once: the button says 可以這樣說嗎？, as the prompt asks; the reader found 可以／不可以 more natural than 能不能說.
- **v118, his own sentences** (release D). A sentence he makes under a pattern is kept; **Check mine** opens Claude with the question written out, and he pastes the better version back. 口試 is rebuilt: his choice of patterns and words, three minutes, his recording never leaves the page. **It writes a new list into the deck: on Friday 8 January in the evening.** Not tested: the Claude app on a phone, a real microphone. What checking inside the app would cost: [costs.md](costs.md).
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
2. **When every device runs v101 or later: the database rules** (`firebase/database.rules.json`), by his hand, in the Firebase console ([decisions.md](decisions.md), v101). Then, if he likes, **Change the sync code** on one device and the new code to the others.
3. **His ears on Kate**: `~/Desktop/kate-check-2/index.html`; v103 and v104 went out before anyone had listened. Part 1b of the page has thirteen words the cleaning may have made too soft (呼 糊 湖 忽 或 糊塗 乎 戶 括 坡 回收 回國 合). The words he prefers as before go back in through `~/.cache/zika-voice/kate/kept.json`; **the pack is on devices now, so a changed pack needs a new name**. And **a Taiwanese ear** on `~/Desktop/kate-check/index.html`, and for the tones of the sentences.
4. **Two questions for his teacher:** is 危險 wéixiǎn (the book, and the app) or wēixiǎn (his class word list)? Is 當做 dāngzuò (the book, and the app) or dàngzuò (the Ministry's dictionary)?
5. **Lists on the Desktop for his teacher or a native speaker.** No native speaker has read any of it.
   - `zika-grammar-to-check-L1-8.txt`: the doubts first, then the new sentences.
   - `zika-ask-teacher.txt`: 40 lines on the Chinese of Lessons 5 to 8, worst first.
   - `zika-sentences-to-check….txt` and `zika-pairs-to-check….txt`: one of each for Lessons 1 to 4 together, then one of each a lesson, L5 to L12, the writers' doubts at the end.
   - `zika-class-to-check.txt`, `zika-class-words-to-check.txt`: from his class notes.
6. **The pinyin corrected in v104** under the grammar examples: [archive/grammar-pinyin-v104.md](archive/grammar-pinyin-v104.md). Nobody has read the list yet. For him to know besides: in v81 the tone of 一 and 不 was put right in 33 lines he had already seen (一半, 一塊, 一切, 不見了, 一兩 now read yíbàn, yíkuài, yíqiè, bújiànle, yìliǎng).
7. **The final exam's date**, once his teacher has said: Settings → Term schedule.
8. **After a week of writing on the screen:** Settings → Study → Writing on the screen → Copy for tuning; the limits in `js/marker.js` are set from that.
9. **Empty `trash`** in `~/Desktop/zika-archive/cleanup-2027-01/` (27 GB), and decide on the things in [dead-code.md](dead-code.md) that work but that he may not want.

## Not tested by anyone

- A real iPhone, iPad, finger or Pencil; VoiceOver; the pinyin keyboard of iOS; the share sheet of a Home Screen app. Safari's engine (WebKit, on this Mac) has run every screen at iPhone and iPad sizes since v98.
- The real room: the copy a day (v105) has only run on Firebase's own emulator. After the first sync of a study day, Settings → Backup and sync → Copies of your deck names today's copy, or Settings → Devices names the error.
- What Safari on a device answers when it is asked to keep the storage.
- Whether the Claude app opens Ask Claude's link with the question filled in; **Copy the question** is there for that.
- On an iPhone with Kate's sentences (v104): open Lesson 5's grammar and tap ▶ on an example; then a dialogue in 聽力 whose first line is B's, and listen whether Kate comes in as A.

## Next

1. **Prompt 17**, grammar that sticks ([prompts/17-grammar-that-sticks.md](prompts/17-grammar-that-sticks.md)): release B (grammar that comes back by itself) is next, then C to F. Item 7 of F is not done there: prompt 21 does it, in a session of its own (`.claude/worktrees/readings`). The small things the checker of v113 and v114 left are in [roadmap.md](roadmap.md#content).
2. **Prompt 20, part 4**, after 4 January: the dead code taken out.
3. **From 18 January**, Kate's credits are refilled (3,068 left until then, `tools/voice_say.py report`). **First the words of Lessons 9 to 12**, Lesson 9 before the others: 289 words and 118 characters have no clip of hers, and Lesson 9 is asked from 19 January ([voice.md](voice.md#sentences-in-her-voice-v104)). Then the rest of Lesson 5's sentences, then 6, 7 and 8 ([prompts/16-kate-says-everything.md](prompts/16-kate-says-everything.md)). The sentences v113 added are not in her voice yet.
4. **The forecast to 26 February**, looked at again once he has studied a few weeks with Lessons 9 to 12 in ([term-system.md](term-system.md)).
5. What is open besides is in [roadmap.md](roadmap.md). The order of the prompts: [prompts/README.md](prompts/README.md).

## Where the parked work stands

Unchanged since 25 November; the detail is in [roadmap.md](roadmap.md#app), [backend.md](backend.md#the-build-order-parked) and [voice.md](voice.md).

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
