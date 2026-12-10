# The term system

Built on 10 December 2026 as v69, on Thorne's brief of the same day ([master-plan.md](master-plan.md#change-of-direction-thorne-10-december-2026)). The app has one job this term: he is taking Book 3 at twelve lessons in thirteen weeks (1 December 2026 to 26 February 2027), he is not keeping up, and every Book 3 word has to be written from memory on the day his teacher asks for it.

This note holds the rules the term system runs by, the audit of his deck taken before it was built, the before-and-after table for every Book 3 word, the writes it expects of him day by day until 26 February, and what "done" means for the release. The code is `js/term.js` (the rules, and the same rules applied to the deck) and `js/sitting.js` (the sitting). `tools/term_sim.mjs` runs the app's own rules outside the app.

## What was wrong

Found in the audit and in the code as it stood at v68:

1. **The scheduler did not know a test date.** FSRS set every interval. A word he marked ✓ on 1 December was next due on 22 December, two weeks after its lesson test.
2. **Write cards stopped when class moved on.** Only the live lesson's write cards were served (`prodScope: 'current'`), so Lesson 1 dropped out of writing practice the day he moved "Where you are" to Lesson 2.
3. **New words dripped at eight a day** against sets of 32 and 21 with a 聽寫 on consecutive days.
4. **A drill counted for nothing.** A word written right in the 聽寫 drill was still due in Review.
5. **Today was a stack** of panels (three lanes, a weekday plan, an Up-next editor, a queue) with several buttons that each started something different.
6. **He had graded 22 cards since the term began** (21 on 1 December, 1 on 3 December) and nothing on the other eight days.

## The rules

### The schedule

The term is stored in the deck as `S.term`, so it syncs and is in every backup: a name, a start and an end, an optional final exam, and for each lesson two word sets (生詞一 and 生詞二, split where the book splits them, `DLGMAP`), each with its 聽寫 date, then the workbook's due date and the lesson test. It is seeded with his teacher's 進度表 and every date is typed in **Settings → Term schedule**, a plain table. A lesson's split point can be moved there, and reset to the book's.

| Lesson | 聽寫 1 | 聽寫 2 | Workbook | Test |
|---|---|---|---|---|
| 1 | 3 Dec | 4 Dec | 7 Dec | 8 Dec |
| 2 | 9 Dec | 10 Dec | 11 Dec | 14 Dec |
| 3 | 15 Dec | 16 Dec | 17 Dec | 18 Dec |
| 4 | 21 Dec | 22 Dec | 23 Dec | 24 Dec |
| 5 | 29 Dec | 30 Dec | 31 Dec | 4 Jan |
| 6 | 5 Jan | 6 Jan | 7 Jan | 8 Jan |
| 7 | 12 Jan | 13 Jan | 14 Jan | 15 Jan |
| 8 | 18 Jan | 19 Jan | 20 Jan | 21 Jan |
| 9 | 22 Jan | 25 Jan | 26 Jan | 27 Jan |
| 10 | 28 Jan | 29 Jan | 1 Feb | 2 Feb |
| 11 | 15 Feb | 16 Feb | 17 Feb | 18 Feb |
| 12 | 22 Feb | 23 Feb | 24 Feb | 25 Feb |

No class on 25 December, 1 January and 4 to 10 February (春假). No final exam is listed; the field is empty. The workbook date is a reminder on Today and nothing else.

The lesson the rest of the app calls "where you are" follows the schedule: it moves when a lesson's first set opens. A lesson picked by hand in "Where you are" holds until the schedule next moves.

### The ladder

A term word has one job: **write it from the English and the pinyin.** Only its write card (`w123:prod`) is scheduled. Its read card keeps its state and is not served.

- **Three grades**, keys 1 to 3, with no intervals shown: **✗ Missed**, **~ Shaky**, **✓ Wrote it**.
- **The rungs** are waits of 1, 1, 1, 3, 7, 14 and 28 days, then 28 again until the term ends. Calendar days, no fuzz. The day turns at 04:00.
- **✓** moves the word up a rung. **~** leaves it on its rung and brings it back tomorrow. **✗** sends it to the first rung, due tomorrow, and it is asked again at the end of the same sitting until it has been written right once; that repeat does not move the rung.
- **A new word** is shown to copy (the learn step), then asked from memory at the end of the sitting, and lands on the first rung. One written right before it was shown ("I can already write this", key 3) goes straight to the fourth rung and comes back in three days.
- **The fourth miss** on a word puts it on the hard list, which also puts it on the paper list.
- **Skipped days do not stack.** A word due on Monday and not written until Friday is due once on Friday.

### Dates pull words forward

- **A set opens three days before its 聽寫** (the lead, a setting). Its words are new over the first two days, half and half. The day before the 聽寫 is the eve pass: every word of the set once, whatever its rung, and any word still not started.
- **The day before a lesson test**: every word of the lesson once, unless it was written ✓ in the last two days.
- **A set whose 聽寫 has passed** is simply open. While the lesson's test is still ahead, what is unstarted is spread evenly over the days left, all of it by the eve.
- **A set with nothing dated ahead** (today that is Lesson 1) is the backlog. Its unstarted words come last, hard-list words first, and only as many as today and each of the next three days have room for, a third of that room a day.
- **"Open the next set now"** on Today opens the next set ahead of the schedule, with an Undo.
- The ladder runs through weekends and holidays.

### The day never piles up

- **A ceiling of 100 writes a day** (a setting). Past it, words are chosen in this order: a 聽寫 or a test tomorrow; then the first three rungs, the first write of a word met today, and the new words of a set with a date ahead; then the rest. Within each, the lesson whose test is nearest, then the longest overdue. A write on a rung of seven days or more that is less than two days late gives way first.
- **What does not fit moves to tomorrow** with nothing lost, and Today says how many.
- **Flattening.** A write that lands on a rung of seven days or more is put on the rung's own day unless that day is already at the ceiling; then on the lightest day within two either side, never today and never on or past a 聽寫, a test or the final that it came before.
- **Nothing from Books 1 and 2 is in the day's set.** Their cards stay on FSRS, untouched, and are reached from Review ("Older books & grammar") and Catch-up.

### One sitting

Review opens the day's set when there is one. The order is fixed: words first written in the last three days (yesterday's first), then older words due, then today's new words, then the first write from memory of each new word, then the misses again. Undo takes back the last answer exactly (the card, the day's count, the hard list, the term's record). Leaving and coming back finds the same set, because the set is worked out from the schedule and the cards each time and is never stored.

### Today

Five blocks and one filled button:

1. **What is coming**: the next three dated things, each with how many of its words are ready (last write right, written on at least two days). A workbook is a plain line.
2. **Today's set**: a ring, the count, the time it should take, and one button (Start, or Keep going). When it is finished: "Done for today" and tomorrow's count.
3. **Yesterday**, only when it was left unfinished.
4. **The last fourteen days**: finished, part done, missed. The streak counts finished days.
5. **The term**: twelve bars, one a lesson (not started, first three rungs, beyond, last written wrong).

Then one fold at the bottom: the paper list, older books and grammar, the crash course while it is unsorted, My words, the statistics and the heatmap.

Removed in the same release: the three-lanes panel, the weekday plan, the Up-next queue editor (and the pick button for term words), the "live window" that held write cards to the current lesson, `capEarly` and its setting, the "New words per day" setting, the quick-20 button, and the crash course's line on Today once every word is sorted.

### What a drill counts for

A term word written right in the 聽寫 drill counts as its write for the day when today's set was asking for it. A miss there is a miss on the ladder. A word that was not due is left where it is.

### Older books and grammar

FSRS runs them as before. The Review tab's count is the day's set while there is one; the older cards are behind "Older books & grammar" on the Done screen and in Today's fold, and in Catch-up. Their lanes are now two: catch-up (a crash-course mark below ★, or the hard list; `newCatchPerDay` new a day) and maintenance.

### The records

- `S.log` keeps counting every graded card by calendar day, as the heatmap and his nightly Notion job read it. A word counts as new on the day it is learned and first written from memory (or written cold); a word he had marked ✓ or ★ by hand counts as a review when it is first written.
- `S.term.days` holds one line per term day: due, done, new, missed, rolled, finished.
- The confidence snapshot (`S.conf`) keeps its 1 to 4 scale and its keys. For a term word: hard list → 1; rungs 1 to 3 → 2; rungs 4 and 5 → 3; rung 6 and up → 4.
- The backup file keeps its name. The room sync is not changed.

## The move to the ladder

Once per deck, behind the flag `_v69` in `S.settings`, at start-up (`js/boot.js`):

1. A copy of the whole deck as it was is put in the browser's storage under `zika_pre_v69` (never overwritten once it is there), and `takeSnapshot` takes its ordinary snapshot.
2. The term is seeded with the 進度表.
3. Every Book 3 word whose write card was already started gets the rung its history amounts to, written onto the card:
   - marked **✓ Know** by hand and never written: rung 4, due three days after the mark. The mark is a claim; the next write checks it.
   - marked **★ Mastered** by hand: rung 6, due fourteen days after the mark.
   - graded by FSRS: the rung whose wait is nearest the interval it had reached (1 day → the rung its count of days gives, up to 3; up to 4 days → rung 4; up to 10 → rung 5; up to 20 → rung 6; beyond → rung 7), due no later than FSRS had it.
   - in learning and not yet graduated: rung 1, due at once.
4. Nothing else changes: no card of Books 1 and 2, no read card, no grammar card, no id, no storage key, no room path. The flag is carried across a cloud adopt, and a second start changes nothing.

On the harness this is checked card by card: on a copy of his real deck every card that is not a Book 3 write card is identical before and after, all 1844 cards are still there, and the sync code on the test origin is empty.

## The audit of his deck

Read-only, from his backup file as saved on 10 December 2026 at 18:04 Taipei time (`node tools/term_sim.mjs audit --deck FILE`). Nothing was changed on any device, in the room or in the file.

**The deck**: 1844 cards.

**Settings**

| Setting | Value | What it meant |
|---|---|---|
| `curLesson` | 31 | Book 3 Lesson 1. Class was on Lesson 2. |
| `newPerDay` | 8 | with `newUnlimited: true`, so no limit in practice |
| `prodScope` | `current` | write cards for the live lesson only |
| `maxRev` | 300 | `revUnlimited: false` |
| `burySib` | true | |
| `newCatchPerDay` | 12 | |
| `examDay` | 4 | Thursday |
| `earlyDrill` | false | |
| `retention` | 0.9 | |
| `writeTarget` | 20 | |

**The study log, last 21 days** (20 November to 10 December): 1 December, 10 reviews and 11 new; 3 December, 1 review; nothing on the other nineteen days.

**Book 3, lesson by lesson** (names left out, as his settings have it)

| Lesson | Words | 生詞一 / 生詞二 | Started | Not started |
|---|---|---|---|---|
| 1 | 53 | 32 / 21 | 13 | 40 |
| 2 | 56 | 32 / 24 | 0 | 56 |
| 3 | 72 | 35 / 37 | 0 | 72 |
| 4 | 64 | 35 / 29 | 0 | 64 |
| 5 to 12 | not in the app | | | |

All 13 started words were marked by hand on 1 to 3 December (10 ✓ Know, 3 ★ Mastered) and none had been written since. Their write cards were next due between 21 and 25 December (✓) and between 25 February and 4 March (★): after the Lesson 1 test of 8 December in every case. Each is in the table below.

**Cards coming due, next 100 days**

| When | Book 3 | Older books |
|---|---|---|
| Overdue on 10 December | 0 | 452 |
| 10 to 15 December | 0 | 20, 28, 19, 31, 21, 13 a day |
| 21 to 25 December | 1, 8, 8, 2, 1 | 1 |
| 27 December to 24 January | 0 | 1 or 2 on some days |
| 9 to 20 February | 0 | 39, 33, 37, 64, 76, 68, 71, 54, 81, 45, 55, 48 (671) |
| 21 to 28 February | 2 | 2 to 13 a day |
| 1 to 9 March | 4 | 15, 16, 18, 21, 17, 18, 14, 20, 13 (152) |

The wall of old-book cards he parked as mastered in mid-November falls on **9 to 20 February**, not around 5 March as the brief expected. It is outside the day's set; it waits in Review and Catch-up ([roadmap.md](roadmap.md)).

**The hard list**: 62 words (Book 1: 38, Book 2: 18, Book 3: 6). The six Book 3 words are in Lesson 1 and not started; they come first out of the backlog.

**The Up-next list** (`S.pick`): 21 words. It is left in the deck. From v69 it orders only the older books' new words; a term word comes when its set opens.

**The crash course**: Book 1 Lesson 11 to Book 2 Lesson 15, 850 words, 168 sorted (★ wrote it 116, read it 24, kind of read 4, learned a bit 9, don’t know 13, barely read 2), 682 to go.

## Before and after, every Book 3 word

What the move to the ladder does to his deck, from the same backup (`node tools/term_sim.mjs migrate --deck FILE`). "Due at once" means the new due day is already behind 10 December, so the word is in the first day's set. A word marked "!" is on the hard list. A word that was not started is not started afterwards either: the move gives it nothing, and the schedule brings it in.

**Book 3 Lesson 1**: 53 words, 13 started, 40 not started.

| Word | Set | Before | After |
|---|---|---|---|
| 開學 | 1 | ✓ know, marked 2026-12-01, due 2026-12-22 | rung 4 (3 d), due 2026-12-04 · due at once |
| 班 | 1 | ✓ know, marked 2026-12-01, due 2026-12-22 | rung 4 (3 d), due 2026-12-04 · due at once |
| 新生 | 1 | ✓ know, marked 2026-12-01, due 2026-12-21 | rung 4 (3 d), due 2026-12-04 · due at once |
| 口試 | 1 | ✓ know, marked 2026-12-02, due 2026-12-23 | rung 4 (3 d), due 2026-12-05 · due at once |
| 以外 | 1 | ★ mastered, marked 2026-12-02, due 2027-03-04 | rung 6 (14 d), due 2026-12-16 |
| 口頭 | 1 | ✓ know, marked 2026-12-02, due 2026-12-23 | rung 4 (3 d), due 2026-12-05 · due at once |
| 清楚 | 1 | ✓ know, marked 2026-12-01, due 2026-12-21 | rung 4 (3 d), due 2026-12-04 · due at once |
| 位子 | 1 | ✓ know, marked 2026-12-01, due 2026-12-23 | rung 4 (3 d), due 2026-12-04 · due at once |
| 分 | 1 | ★ mastered, marked 2026-12-01, due 2027-02-28 | rung 6 (14 d), due 2026-12-15 |
| 行 | 1 | ★ mastered, marked 2026-12-01, due 2027-02-25 | rung 6 (14 d), due 2026-12-15 |
| 原來 | 1 | ✓ know, marked 2026-12-01, due 2026-12-23 | rung 4 (3 d), due 2026-12-04 · due at once |
| 事 | 1 | ✓ know, marked 2026-12-01, due 2026-12-22 | rung 4 (3 d), due 2026-12-04 · due at once |
| 不管 | 2 | ✓ know, marked 2026-12-03, due 2026-12-25 | rung 4 (3 d), due 2026-12-06 · due at once |

Not started, before and after (40): 生詞一 嚴 筆試 報告! 壓力 說明 旁聽 羨慕! 休學 用功 轉! 會計 熱門 熬夜! 當 恐怕 口才 遲到! 差一點 這樣下去 沒辦法 · 生詞二 獨生女 私立 理想 合 痛苦 科系 放棄 反對! 個性 活潑 外語 擔心 填 表 辦 手續 申請 成績單 考上 推薦信

**Book 3 Lesson 2**: 56 words, 0 started, 56 not started.

Not started, before and after (56): 生詞一 起 外套 一般 商品 折扣 省 牌子 品質 選擇 樣子 摸 店員 短 羊毛 暖和 打折 原價 刷卡 現金 麻煩 簽名 破洞 發票 弄 退 換 店長 週年慶 一般來說 試穿 打完折 弄丟 · 生詞二 購物 糾紛 電信 門市 居留證 月租型 帳單 並 包括 解釋 顧客 尤其 騙 頓 辦法 自動 關機 修理 繳費 預付卡 換成 吃到飽 嚇一跳 客服中心

**Book 3 Lesson 3**: 72 words, 0 started, 72 not started.

Not started, before and after (72): 生詞一 空氣 影響 穩定 幸虧 躲 度 溫度 零下 感覺 實際 難怪 季節 火鍋 海鮮 新鮮 櫻花 變化 氣溫 差 幾乎 乾 發霉 除濕機 雨季 涼快 潮濕 悶 冷氣 荷蘭 出大太陽 颳風 受到 受不了 餓死了 後母臉 · 生詞二 祖先 移民 當中 根據 農曆 農業 農人 難得 祭祖 拜 神 拜拜 蚊蟲 戴 香包 掛 瘟疫 做法 多少 作用 迷信 收成 民族 月亮 圓 社會 團聚 月餅 柚子 故事 溫馨 端午節 中秋節 雄黃酒 古時候 趕走 過節

**Book 3 Lesson 4**: 64 words, 0 started, 64 not started.

Not started, before and after (64): 生詞一 愛 人情味 放 天燈 願望 訊號 元宵 牆 耐心 感動 擔仔麵 招牌 當地 賺 而 交 理想 剛剛 改天 無聊 東區 煙火 跨年 種類 價錢 感覺 雞排 口 紅茶 平溪 元宵節 孔廟 校外教學 碰到 水煎包 · 生詞二 同事 美食 上 泡 錯過 營業 夜景 古老 古蹟 重視 歷史 風俗 習慣 道地 粥 講究 頓 速度 窄 街道 蓋 待 欣賞 美麗 鈴木 赤崁樓 留下來 木造 非去不可

## What to expect each day

The term played forward from 10 December by the app's own rules, for a learner who does every day's whole set and writes every word right (`node tools/term_sim.mjs forecast --deck FILE`). Two runs: with the four lessons the app holds, and with Lessons 5 to 12 given 62 made-up words each (the mean of Lessons 1 to 4), which is the nearer picture of the real term. "Moved on" is what went over the ceiling of 100 and rolled to the next day.

| | Lessons 1 to 4 only | With Lessons 5 to 12 at 62 words |
|---|---|---|
| Writes in 79 days | 1915 | 5249 |
| New words | 232 | 728 |
| Most in a day | 100 | 100 |
| Days at 90 or more | 4 | 15 |
| Days with something moved on | 2 | 11 |
| A middle day | 13 | 70 |

The first week is the heaviest of the real numbers, because Lesson 1's forty unstarted words, all of Lesson 2 and Lesson 3's first set arrive together: 29, 38, 74, 100, 100, 93, 82. At fifteen seconds a write and forty a new word that is about 15, 17, 34, 36, 37, 23 and 20 minutes. A real term has misses and skipped days, which add writes; the ceiling holds whatever happens.

| Day | Writes | of them new | Moved on | With Lessons 5–12 at 62 words: writes | new | moved on | In class |
|---|---|---|---|---|---|---|---|
| Thu 12-10 | 29 | 19 |  | 29 | 19 |  | 聽寫 2 L2 |
| Fri 12-11 | 38 | 19 |  | 38 | 19 |  | workbook L2 |
| Sat 12-12 | 74 | 36 |  | 74 | 36 |  |  |
| Sun 12-13 | 100 | 26 | 10 | 100 | 26 | 10 |  |
| Mon 12-14 | 100 | 28 | 9 | 100 | 28 | 9 | test L2 |
| Tue 12-15 | 93 |  |  | 93 |  |  | 聽寫 1 L3 |
| Wed 12-16 | 82 |  |  | 82 |  |  | 聽寫 2 L3 |
| Thu 12-17 | 58 | 2 |  | 58 | 2 |  | workbook L3 |
| Fri 12-18 | 49 | 18 |  | 49 | 18 |  | test L3 |
| Sat 12-19 | 86 | 32 |  | 86 | 32 |  |  |
| Sun 12-20 | 94 | 14 |  | 94 | 14 |  |  |
| Mon 12-21 | 64 |  |  | 64 |  |  | 聽寫 1 L4 |
| Tue 12-22 | 46 |  |  | 46 |  |  | 聽寫 2 L4 |
| Wed 12-23 | 48 | 13 |  | 47 | 12 |  | workbook L4 |
| Thu 12-24 | 57 | 8 |  | 56 | 8 |  | test L4 |
| Fri 12-25 | 88 | 6 |  | 86 | 5 |  |  |
| Sat 12-26 | 83 | 8 |  | 89 | 16 |  |  |
| Sun 12-27 | 53 | 3 |  | 88 | 31 |  |  |
| Mon 12-28 | 17 |  |  | 67 | 15 |  |  |
| Tue 12-29 | 24 |  |  | 82 | 8 |  | 聽寫 1 L5 |
| Wed 12-30 | 13 |  |  | 69 | 5 |  | 聽寫 2 L5 |
| Thu 12-31 | 34 |  |  | 61 |  |  | workbook L5 |
| Fri 01-01 | 40 |  |  | 61 |  |  |  |
| Sat 01-02 | 17 |  |  | 66 | 16 |  |  |
| Sun 01-03 | 0 |  |  | 62 | 31 |  |  |
| Mon 01-04 | 0 |  |  | 70 | 15 |  | test L5 |
| Tue 01-05 | 13 |  |  | 79 |  |  | 聽寫 1 L6 |
| Wed 01-06 | 27 |  |  | 73 |  |  | 聽寫 2 L6 |
| Thu 01-07 | 24 |  |  | 38 |  |  | workbook L6 |
| Fri 01-08 | 37 |  |  | 61 |  |  | test L6 |
| Sat 01-09 | 37 |  |  | 100 | 16 | 12 |  |
| Sun 01-10 | 28 |  |  | 100 | 31 | 17 |  |
| Mon 01-11 | 0 |  |  | 87 | 15 |  |  |
| Tue 01-12 | 2 |  |  | 69 |  |  | 聽寫 1 L7 |
| Wed 01-13 | 3 |  |  | 49 |  |  | 聽寫 2 L7 |
| Thu 01-14 | 18 |  |  | 33 |  |  | workbook L7 |
| Fri 01-15 | 32 |  |  | 80 | 16 |  | test L7 |
| Sat 01-16 | 14 |  |  | 100 | 31 | 23 |  |
| Sun 01-17 | 0 |  |  | 100 | 15 | 15 |  |
| Mon 01-18 | 0 |  |  | 77 |  |  | 聽寫 1 L8 |
| Tue 01-19 | 13 |  |  | 74 | 16 |  | 聽寫 2 L8 |
| Wed 01-20 | 8 |  |  | 53 | 15 |  | workbook L8 |
| Thu 01-21 | 6 |  |  | 52 |  |  | test L8 |
| Fri 01-22 | 8 |  |  | 100 | 16 | 11 | 聽寫 1 L9 |
| Sat 01-23 | 3 |  |  | 100 | 15 | 22 |  |
| Sun 01-24 | 0 |  |  | 80 |  |  |  |
| Mon 01-25 | 0 |  |  | 90 | 16 |  | 聽寫 2 L9 |
| Tue 01-26 | 0 |  |  | 77 | 31 |  | workbook L9 |
| Wed 01-27 | 0 |  |  | 62 | 15 |  | test L9 |
| Thu 01-28 | 10 |  |  | 100 |  | 5 | 聽寫 1 L10 |
| Fri 01-29 | 0 |  |  | 100 |  | 13 | 聽寫 2 L10 |
| Sat 01-30 | 0 |  |  | 51 |  |  |  |
| Sun 01-31 | 0 |  |  | 39 |  |  |  |
| Mon 02-01 | 0 |  |  | 62 |  |  | workbook L10 |
| Tue 02-02 | 0 |  |  | 30 |  |  | test L10 |
| Wed 02-03 | 19 |  |  | 19 |  |  |  |
| Thu 02-04 | 18 |  |  | 34 |  |  |  |
| Fri 02-05 | 29 |  |  | 49 |  |  |  |
| Sat 02-06 | 34 |  |  | 54 |  |  |  |
| Sun 02-07 | 28 |  |  | 79 |  |  |  |
| Mon 02-08 | 0 |  |  | 33 |  |  |  |
| Tue 02-09 | 2 |  |  | 17 |  |  |  |
| Wed 02-10 | 3 |  |  | 3 |  |  |  |
| Thu 02-11 | 18 |  |  | 29 |  |  |  |
| Fri 02-12 | 32 |  |  | 71 | 16 |  |  |
| Sat 02-13 | 14 |  |  | 89 | 31 |  |  |
| Sun 02-14 | 0 |  |  | 62 | 15 |  |  |
| Mon 02-15 | 0 |  |  | 78 |  |  | 聽寫 1 L11 |
| Tue 02-16 | 13 |  |  | 73 |  |  | 聽寫 2 L11 |
| Wed 02-17 | 8 |  |  | 22 |  |  | workbook L11 |
| Thu 02-18 | 6 |  |  | 37 |  |  | test L11 |
| Fri 02-19 | 8 |  |  | 79 | 16 |  |  |
| Sat 02-20 | 3 |  |  | 81 | 31 |  |  |
| Sun 02-21 | 0 |  |  | 90 | 15 |  |  |
| Mon 02-22 | 0 |  |  | 100 |  | 20 | 聽寫 1 L12 |
| Tue 02-23 | 0 |  |  | 81 |  |  | 聽寫 2 L12 |
| Wed 02-24 | 0 |  |  | 15 |  |  | workbook L12 |
| Thu 02-25 | 10 |  |  | 43 |  |  | test L12 |
| Fri 02-26 | 0 |  |  | 78 |  |  |  |

## Done when

The brief's list for v69, and where each stands.

| | Stands |
|---|---|
| A harness scenario walks a term on the real 進度表 | `term` in `tools/snap/scenarios.mjs`: a pre-v69 deck from 29 November, at phone, iPad on its side and iPad upright. Each step checks itself and throws if a rule does not hold. |
| … a set opens three days before its 聽寫, new words half and half | Monday 30 November: 16 new, half of 生詞一's 32. Tuesday: 16 due and 27 new (the other half and the first of 生詞二). |
| … the eve pass | Wednesday 2 December: all 32 words of 生詞一 once. |
| … a miss drops to the first rung and returns in the sitting | 私立 missed: rung 1, asked twice more until written right, the repeat moving nothing. |
| … ✓ on three days reaches the 3-day rung | 開學 written on 1, 2 and 3 December: rung 4, due 6 December. |
| … skipped days come back as one day under the ceiling | Four days skipped: 9 December's set is 85, no word twice, and Today says "Nothing written since Fri 4 Dec". Ten more days, none over 100 (15 and 16 December at 100, with 12 and 16 moved on). |
| … flattening | A write due 26 December, a day already full in the test, is put on the 27th. |
| … Lesson 1 is still written when class is on Lesson 3 | By 19 December the live lesson is Lesson 4, and Lesson 1 words have been written 64 times since class reached Lesson 3. |
| … the migration | `term-migrate`: only the Book 3 write cards change, 2295 other cards identical, the flag set once, the copy of the old deck not overwritten on a second start. `term-real` (a copy of his deck, run by hand with `ZIKA_DECK`): every other card untouched, 1844 cards. |
| This note holds the expected writes and new words per day to 26 February | Above. |
| Today at phone, iPad upright and iPad on its side shows the five blocks and one filled button | Checked in the `term` scenario at all three sizes, and looked at in the pictures. The first build did not fit on the iPad on its side with three dated things ahead (the checker found it); since then Coming up and Today's set stand side by side on a screen 900 wide or more. Measured on the copy of his deck at 1180 × 796: the term block ends at 694 (746 with the backup banner), one filled button, nothing sideways at any of the three sizes. The answer side of all 245 Book 3 words fits there too, with and without the banner (tallest: 743 on a new word, 730 on a write). |
| Release check, snap check, the checker's PASS | See [handoff.md](handoff.md) for the state at the end of the session. |
| Feature map and architecture notes updated | [feature-map.md](feature-map.md), [architecture.md](architecture.md), [decisions.md](decisions.md). |

## What is approximate, and what nobody has tested

- **The time on Today** ("about 20 minutes") is fifteen seconds a write and forty a new word, a guess. Measure it from his sittings.
- **"Ready" for a test** means the last write was right and the word has been written on two different days. It is a count, not a prediction of his mark.
- **A day shown as missed** in the fourteen-day strip is a day after the term began on this deck with nothing written. Days before v69 are shown as nothing, since the term's record starts with it.
- **The forecast** assumes every word is written right. It shows the shape of the load, not his real count.
- **The split number** in Settings → Term schedule counts every word of the lesson in the book's order, names of people included, while the set sizes beside it ("32 + 21 words") leave the names out, as his settings do. Lesson 1 reads 35 and 32 for that reason.
- **The lessons the app does not hold** (5 to 12) have dates and no words. Their rows say "not in the app yet"; the moment they are imported their sets fill, with nothing to change here.
- **A device still on v68** that takes a deck v69 has saved will run FSRS on a Book 3 card and leave the ladder's record on it stale. Every device takes the release the next time it is opened online; open all three once after the push before studying on any of them.
- **Not tested**: real Safari, an iPhone, an iPad, touch (the swipe in the sitting is wired and was not tried by hand), sound by ear, the room sync between two devices on v69 with a term in the deck.

## The tools

- `node tools/term_sim.mjs selftest`: the rules on small made-up terms. The release check runs it.
- `node tools/term_sim.mjs audit | migrate | forecast --deck FILE`: the three tables in this note, from a backup file. They only read.
- `node tools/snap.mjs run --only term`: the scenarios above. `ZIKA_DECK=/path/to/zika-progress.json` adds `term-real`, which shows a real deck's Today, sitting, Library and schedule on this release without touching the file.
