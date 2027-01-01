# Roadmap and open work

One list of what is not done, by area. Take an item off when it ships; add one when you find it. The list as it stood before it was cut down on 1 January 2027, with everything since done, is [archive/roadmap.md](archive/roadmap.md).

**[master-plan.md](master-plan.md) comes first**: the order of work, the dates and how to work. Where it and this list disagree, it wins. What waits for Thorne's own hand is in [handoff.md](handoff.md#what-is-still-his-to-do).

**Since 10 December 2026 the app is built for one learner and one term** ([master-plan.md](master-plan.md#change-of-direction-thorne-10-december-2026)). Everything about other users, the backend and the voice rebuild is parked where it stands, with nothing deleted.

**Under way: prompt 17, grammar that sticks** ([prompts/README.md](prompts/README.md)). Release A, questions that test the rule, is v115. Next is release B, grammar that comes back by itself.

## The term system (Thorne, 10 December 2026)

What it is, the rules it runs by, the audit of his deck and the tables he reads before a push are in [term-system.md](term-system.md). This is what is open on it.

- **Still to be seen on a real iPhone and iPad:** the sitting by touch, the Term schedule's date fields, Today on the iPad on its side.
- **A term lesson's read cards** keep their state and are served only by Refresh (v93). If he wants them in the day's set, that is a decision about what a second job per word costs him in time, not a bug.
- **The final exam** has no date on the 進度表. The field is in Settings → Term schedule, empty.
- **The review sweep** (v76): 3 to 12 February over Lessons 1–10 ([why it ends on the 12th](term-system.md#what-to-expect-each-day)), and the 14 days before the final once it has a date ([term-system.md](term-system.md#the-review-sweep-v76)). To look at after 12 February: how many extra writes it added on his real deck, and whether hard words first was the right order. The heavy stretch before it is 16 to 30 January, at the ceiling every day.
- **The forecast to 26 February** and "What your time gets you": whether they match the clock, once he has studied a few weeks with Lessons 9 to 12 in.
- **The no-class days** are shown under the schedule and cannot be edited there yet; nothing depends on them, since the ladder runs through holidays.

**Known and left.** None of these stops a button or a drill. The first list is v86's (26 December 2026), when every item the checkers had left open was tried again:

- A crash-course mark on a term word rewrites its rung, and a word written today can leave today's "done" that way. Whether the crash course should skip term words is his to say.
- Opening the next lesson's set by hand does not move where-you-are.
- A card type switched on in Settings makes no cards for the words already in the deck.
- 117 words of the older books are queued in his deck and never served (the maintenance allowance is 0). They count nowhere.
- At 1180 × 740 some answers of Books 1 and 2 are taller than the screen and scroll. At 1024 × 768, which is not one of his sizes, long words may run a few pixels under the buttons: not measured since v81.
- The tone coach's first take, for the range of the voice, waits for Stop.
- The header of the older books' review starts again at "0 done" after a reload.
- A new learner, parked: the old crash-course range, "already owned", "No backup in over a week" on a new deck, "Confidence · shared with Notion".
- At 1180 × 796, 故宮博物院（故宮） and 世貿展覽館 (Books 1 and 2) as new words run under the grade buttons; every word of Book 3 fits (v107). Two cases still run under them there, both older than v107: a long word after **Check** with writing on the screen (his strokes stand above the answer), and a long word while "Were you still studying?" stands above the first card. And when the page is scrolled, a strip of the card shows between the top bar and the tabs. To be looked at on the iPad itself.
- 填一填: a wrong choice can be a near-synonym that fits the blank as well (提高／改善, 訂購／購買); the English is the guide. A list of such pairs would keep them apart.
- The Library's heading of a lesson, and the head of its sheet, count its names too (68 words for Lesson 10, 67 in the list while names are off).
- A device that spent a lesson's first day on a release without that lesson keeps the lesson before as his class (`tmFollow`, `js/term.js`): Lesson 8 on a device still on v105 on 19 January. It should be put right when the lesson is there. A tile of 排一排 for the last lesson can hold a character he has not met (about 1 in 90, from Core 1000 sentences). A number in a story (一, 三, 十) gives no reading. All three found by the checker of v110; the first shows only on a device not opened in time.
- The stories of Lessons 1 to 8: what a tap says in its place (`tools/content/story-words.txt` has Lessons 9 on; [content.md](content.md)).
- A deck put back (Import, a snapshot, Erase) on a device that was offline does not know what another device had already sent meanwhile: that work goes. And a device that missed the putting back, and comes after another device's ordinary copy, can bring the old deck's cards back. Put a deck back with every device online.
- A device on an older release than v87 follows none of the new sync rules, and v84 itself can lose words when devices come back together on a slow connection: open the app on every device once, online. Until then do not press "Keep … version" on a joining device: v84 takes the kept deck whole and drops what it has not sent.
- "Keep" while another device is offline with work it has not sent: that work comes in afterwards, as it should, but the day's count can then differ from the words done (5 counted, 2 done). If that device's clock is also minutes fast, the reviews of the deck not chosen come back with it. And a room copy that arrives while the question is still open is taken before the answer. No write is lost in any of them.
- "Keep" closed before it is sent, then "Use": the next copy still goes out marked as put back. And a deck put back overnight can show yesterday as "0 of 0 written" though its cards and counts are there.
- Undo in the message after "Learning …" (a class word) and after the dictionary's "Added … to My words" takes the word out without naming it, so another device that already had it can bring it back. Delete on the word's own sheet does name it (v102). And a device on v101 or older in the same room can still bring a deleted word back.
- A card undone on one device can come back with its undone grade from another that had already received it ([decisions.md](decisions.md), v87).
- After some orders of a teacher's marks, a write of the same word and Undo, the day's count of graded cards (`S.log`) is one off; the cards themselves are right (found by v102's checker, v101 the same).

Carried over from the notes of v79 to v104, where each was written down as small and left for later:

- **Counting the time** (v92, v97): a study screen opened for a second after a long time on Today moves the session's end there; an hour away, a grade, ← back and Leave it out ends the session at the return; the time chosen running out on an open card makes Today say "Carry on" and the tap open the end screen. Minutes and answers are right in all of them.
- **Places on the screen** (v97): the figures of Progress inside Everything else have uneven rules between them on a phone; at 1180 × 796 the last line of the first card's answer is partly under the grade buttons; at 375 × 667 "exit" scrolls out of sight after a long Dictation answer.
- **The writing pad** (v95): about 8 of 288 very unevenly written right characters are called wrong, and 犭 for 扌 passes; leaving Review during a rewrite drops the rest of it; one kept rehearsal at a time; strokes that arrive after 3.5 seconds do not show on that card. The limits wait for his own hand.
- **Refresh** (v93): 128 characters that are also words can read differently on the wall (the best word that holds it) and in the entry (the word itself).
- **Sync and devices**: a device started offline says "syncing…" after an answer, not "offline" (v101); another device's "older version" goes with the next thing saved there, not with its opening (v89); with the older books' number at 0, the deck not yet spread and two devices open, a pause of a second on 3 while going up spreads at 3 a day on the other device (v88; his deck has 15).
- **Sentences** (v83): 排一排 accepts one order only, though the subject of a two-clause sentence can often move (上了大學以後，我不再… / 我上了大學以後，不再…); reduplicated verbs keep a full tone unless listed; a ？ inside a phrase counts as an unread character. A Core 1000 sentence counts as "this lesson's" only while the class is on the book's last lesson (v79).
- **Seen and not explained** (v104): WebKit on this Mac froze for some 30 seconds a few times when a sound started (a page with nothing but a sound stalls 1 to 3 seconds there too), and one start of v104 in the checker's Chrome took over 20 seconds, once in some 35. Neither could be made to happen again.

## The crash course (v68)

- On 10 December 168 of its 850 words were sorted. Its line on Today stays, inside the fold, until every word is sorted.
- **"The pull scan thing"** in his message of 25 November was never made out, and the question of a fifth entry in the phone's bottom bar is still his.

## Content

- **A native speaker's look** at Book 3, all twelve lessons: the lists are on his Desktop ([handoff.md](handoff.md#what-is-still-his-to-do)). Also the usage phrases (用法), and the Which pattern? pairs of v66 (`python3 tools/check_pairs.py --list`), because only a reader can say that one choice is right for the meaning given. Doubts from v79 to put to one: 一來 written yì lái; the traps of 6.1, 6.2 and 7.2 are stricter than speech; 上不了線, 網站塞車了, 成功買到票.
- **Four words of Lesson 12 show TBCL level 1** (候選人, 漢人, 客家人, 閩南人): the official list has no level for them and the rule then takes the level of their ending, 人 ([content.md](content.md#word-levels-and-the-core-1000-v71)). True to the rule, too low for the word. A look at the rule for the whole course is worth more than four exceptions.
- **Ten patterns of Book 3 whose own round is short** (32.3, 33.4, 34.1, 34.5, 34.7, 38.3, 38.7, 39.5, 40.1, 41.1 by their ids: `g32-3` and so on): five to seven questions in place of eight, because a round never asks one sentence twice and theirs are mostly the same sentence in two situations. Two or three more sentences each in `tools/content/gramq/` mend it.
- **Left by the checker of v113 and v114, all of it older than they are** (for prompt 17): a grammar card in Review (the cloze) hides only the first place a word stands in the sentence, and the blank of 4.5 can fall on the 上 of 早上: the drill that had the same faults is gone since v115, and the cards go in release B; 著, 急著 and 睡著 (w596, w1137, w1201) have no simplified form in `data/words.js` (着, 急着, 睡着), so Library → Filter → Trad ≠ Simp leaves them out while their entry says 简; the release check finds a word that belongs in `SIMP_SPELT` (js/chars.js) only when another word disagrees about the character (it does not see 倒楣).
- **Book 4**, the same way, after Book 3.
- **Everyday words the course never lists as words** stand in the phrases and sentences of Lessons 9 to 12 with their pinyin written syllable by syllable, because only a word of the course is joined: 護士 鼻子 診所 加班 進入 準時 上台 女性 西部 北方 村子 院子 石頭 呼吸 表演 職業 失業 報名 進口 拉麵 料理 港式 起司 牛排 自助餐 叫做 餐具 理由 展覽 鐵路 範圍 被子 背後 場所 空間 負責 經理 髮型 辭職 開會 發電 開放 整修 完成 博士 隊伍 爭取 學生會 班長 社長. Adding them to `EXTRA` in `tools/check_usage.py` joins them; the pinyin itself is right either way.
- **Small, found by the checker of v106, all older than it:** Settings → Term schedule → Add a lesson gives Book 3 a Lesson 13, which the book does not have; the Reading sprint drops a full stop inside a sentence before it cuts it, so 很多錢。拿早餐 shows 錢拿; Grammar → Families files a pattern by a character in it, so 到底 stands under 在 · 到 · 著; the part 丷 has a gloss that means nothing ("kwukyel"); some older character entries end in the middle of a word (塗: "to scribble, to da").
- **Characters called a compound whose breakdown shows fewer than two parts** (v79; counted again on 1 January, 25 of them): 一 不 之 五 今 介 入 力 印 友 司 年 才 既 春 有 步 段 母 每 泰 由 白 非 黑. And `check_usage.py` cannot place a phrase for X分之Y under its head.
- **The usage phrases** besides: a pack of phrase clips so they play in her voice instead of the system one; phrases as scheduled cards of their own.
- **台 and 臺** are both used in the pairs' sentences (the older ones write 台).
- **The app stands on its own material, not the publisher's text (Thorne, 16 November 2026).** The textbook's dialogues are not needed and are not to be added. Write original dialogues per lesson from that lesson's vocabulary and grammar (the Stories and the essays below are the start of this); grammar explanations stay original, informed by open references, dictionaries and Thorne's own study. To do before other learners are let in: list everything in the app that is the publisher's wording rather than ours or an open source's (the app holds no dialogue text today: `DLGMAP` in `data/course.js` only says which of a lesson's two dialogues a word belongs to. To look at: the lesson titles, the word lists' English glosses and example sentences where they follow the book, the 注音 in `tools/content/readings.json`, anything else that came out of the DangDai app's files) and replace or drop each one.
- **Short essays per lesson**, original, built from each lesson's vocabulary and grammar. Thorne asked for these and will say which lesson to start with.
- **Stories** cover Book 3, two a lesson; Books 1–2 and more settings per lesson are still to write ([content.md](content.md)).

## Voice

*Parked on 10 December 2026: V0 to V4 wait as they stand ([voice.md](voice.md#the-plan-one-answer-key-for-the-clips-and-the-tone-coach), [master-plan.md](master-plan.md)), except Kate's part of V2.*

- **Kate** ([voice.md](voice.md#kate-elevenlabs-the-pack)): every word and character up to Book 3 Lesson 8 is in the app (v84, cleaned in v103), and the first sentences of Book 3 Lesson 5 (v104). **First, from 18 January: the words of Lessons 9 to 12** (v106), 289 of the 307 words and all 118 new characters: the device's voice says them until then. Lesson 9 before the others, its words are asked from 19 January ([voice.md](voice.md#sentences-in-her-voice-v104), a new edition of the word pack). Then: his marks and a Taiwanese ear on the two pages, and the wrong ones made again under a new file name; the sentences, a lesson at a time ([voice.md](voice.md#sentences-in-her-voice-v104), prompt 16), the new ones of v113 among them. Nine lines in doubt, about 190 short phrases and speaker B are described there.
- **Small, from the checker:** a voice whose index could not be fetched at the start has no button in Settings until the next start; a device that holds only 雲哲's pack and starts offline before Kate has ever loaded uses the device voice. Heteronyms still share one clip in the 曉臻 pack (得 de/děi, 了 le/liǎo), which plays when Kate's cannot.
- **Thorne's own voice** (`me`, `audio-me`). The recorder page, the BreezyVoice builder and the app slot shipped in v42; the pack itself is not built. It ships only after Thorne approves the sound by ear ([voice.md](voice.md)).
- **V0**: the audit, the listening set and the "sounds wrong" button are done; the listening session with a native speaker remains. **V1** has no winner: Azure was not run (no key), ElevenLabs made 9 of 62 words before its free queue refused, BreezyVoice was not run. **V2**: a native reader's pass over a sample of the phrases before they are recorded (`tools/check_register.py` flagged nothing in 8,026 lines on 22 November). **V3** and **V4** have not begun. He hears the wrong tone about a third of the time, and it is not yet known whether the clip plays it wrong, the tone coach grades him wrong, or both, so the two are fixed together.

## App

*Parked on 10 December 2026: other users, the backend's steps 7 to 11, the move of his deck and the removal of the room code. They wait, exactly as written, in [backend.md](backend.md#the-build-order-parked); the rights questions are in [multi-user.md](multi-user.md), the contract in [sync.md](sync.md), the review's findings in [review-users-branches.md](review-users-branches.md).*

- **The backup file of 7 November** (244,791 bytes) was never found, and its time in Drive's trash ended about 7 December. It held the Book 1 Lessons 10 to 13 catch-up sorting and three study days the live deck lacks. If it turns up: compare and merge on copies with `tools/merge_deck.mjs`, apply only after he has seen the counts, by Import on the Mac ([archive/roadmap.md](archive/roadmap.md#app) has the steps).
- **The my-mistakes deck**, which he named on 21 November, is Release C of prompt 17.
- **The "which pattern?" drill** (v66, [content.md](content.md#which-pattern-句型-v66)): pinyin on the answer side (the characters open the dictionary, which has it); clips for its sentences once phrases are recorded (the system voice reads them today).
- **The dictionary** ([architecture.md](architecture.md#the-dictionary)). First: **vulgar words rank early** (the entry for 你, after "25 more", lists 你媽 and two curses, because they are written with course characters; `dcRank` should put entries CC-CEDICT marks vulgar last, or leave them out of the lists while keeping them findable by search). Open: **word frequencies**, so that the dictionary's words are listed most common first (it needs the CC-CEDICT source and a list such as the one jieba ships, MIT, downloaded: ask Thorne before downloading); **the radical by name** (the entry does not say 部首 子; Unicode's Unihan table has it); **examples for words outside the course**; **a search button in the top bar** (a change to the shell: his to ask for); tappable characters inside the example sentences, the Grammar tab's examples and the sentence drills; a course word not yet in the deck cannot be added from its entry (the Library row's + does it).
- **My words:** share a deck with someone else; meanings for what the dictionary does not hold (slang such as 沒差 and whole phrases get pinyin from their parts and no meaning; a language model could write one, which needs somewhere to keep its key: a Supabase function, once the backend is in); looking a word up by its simplified form; sorting many words at once (today it is one word at a time, from its ✎); topics for course words.
- **A new app icon.** The Home Screen icon is still the red seal; the app itself now uses the plain mark.
- **Left from prompt 07** (v75): one reading view for Stories and the listening player (the text alone, a tap for a small sheet, a quiet toggle for level underlines, the audio bar fixed at the bottom, the spoken line lit); one frame for every drill (ten items, a thin progress line, right or wrong on the item, a one-screen result), which the sheet quizzes and the family drill already use.

Structure:

- **Take out what is dead**, from the list in [dead-code.md](dead-code.md): prompt 20, part 4, after 4 January.
- **Build the old-book review and the Drill tab directly**, in one pass, as Today (v69) and Settings (v77) are: `renderRev` and `renderDrill` still build a page and then add to it.
- **Scenarios for what the harness never reaches**: [dead-code.md](dead-code.md) lists the functions no scenario calls; the exam's marking and undo and the tone coach with a recorded take are the largest.
- **Load the course on demand.** `data/usage.js` waits for the first card since v97; the rest (levels, grammar, components, words) is still read at the start. Only if a measurement on his phone ever says start-up is slow (v75 measured 122 ms with the CPU slowed four times). A learner on Book 1 does not need Book 3: split `data/` by book and fetch what the learner's position needs.
- **Modules.** The scripts share one global scope and inline `onclick` handlers call functions by name. Moving to ES modules would let a file say what it uses; it means replacing the inline handlers first.
- **Leaner sync.** Send changes rather than the whole deck: it comes with the backend (352 bytes a review instead of the whole deck).

## Release and repo

- **The app's web address does not change before accounts exist.** The deck lives in each browser's storage, and that storage belongs to the address: a device that opens the app at a new address starts empty. A move to another host or domain happens only once decks come back by signing in, and is rehearsed first (Thorne, 21 November 2026).
- **Every running cost is written in [costs.md](costs.md) as it appears**: the monthly figure, what it pays for, when it would start. Thorne reads it before any of them is switched on.
- **No tracking of learners without a privacy note.** Error reports and usage counts come with step 12 of the backend, never record audio or what is in a deck, and say plainly what they collect.
- **Thorne's decisions, which no session makes**: who the app is for (students of this one textbook series, which needs the publisher's permission, or any learner bringing their own words); asking NTNU MTC / Linking Publishing about the word lists (the longest wait in the whole plan, needing no code, so it can start now); the name, the price, and whether payments come at all.
- **The single-user app is archived again before each release that changes how the deck is stored or synced**: the tag `single-user-final` on the last commit before accounts, and one before the room code is removed. An archived copy is never served from the live address: it would share the storage key and the room with the real app and could overwrite the deck. Open the zip on this Mac on a local port instead.
- **A step's worktree is pruned when the step is merged.**
- **What the checker noted about the "could not start" message and v64 left alone on purpose**: it stays cream and white at night; **Try again** is 39 px high on the phone (44 is the rule); a data file cut at its line break is reported as "Something stopped it part-way" without its name; `index.html` itself cut inside its first script shows a blank page. Small, and all on a screen nobody should ever see; do them together.
- **`tools/oldworker.mjs` has the numbers 62 and 63 written into its checks**: make it take the releases from the folders it is given. And decide whether Playwright stays in a scratch folder or the repository gets a `package.json` for test tools only.
- **Seen by the checker on v64's pass, not reproduced, worth closing**: while a new worker takes over, a page of the old release can get scripts of the new one (forced with ten frames opened 9 ms apart: four ran v63's page on v64's scripts; all started). The cure is the worker answering a page only with files of the release that page belongs to (the `?v=` number says which).
- **The QR library belongs in the shell list.** `assets/qrcode.min.js` is a script the page loads before it starts, and the one it asks for without a release number, but it is stored with the assets, without a hash; an install fails if it could not be stored, which keeps a device from being unable to start offline. Moving it under the files `tools/stamp.mjs` lists (or loading it only when a QR code is drawn) would be cleaner.
- **The checker:** let a second pass on the same release carry over what the first found good and re-test only what the edits can reach; so far it is told so by hand.
- **Not looked at by anyone so far** (v79's checker): the cloze cards of the grammar points of Lessons 5 to 8 in Review; swipes and press-and-hold on the lessons added since v79; night colours on their screens at tablet size.
- **Walk the rest of the feature map.** What in [feature-map.md](feature-map.md) is not marked *(walked)* has not been checked against the app as a whole.
