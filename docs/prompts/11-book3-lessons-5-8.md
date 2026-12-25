# Prompt 11 — Book 3 Lessons 5 to 8 into the whole app, from my textbook photos

From Thorne, written with his consulting session on 25 December 2026. Do what this file says.

Read CLAUDE.md, docs/handoff.md, docs/content.md and docs/term-system.md first. Same working rules as always: decide and act, write decisions down, the checker's PASS, no push without my yes. The house rules and the five rules in docs/design.md hold.

This replaces the Lessons 5–8 half of prompt 03's item 3. I could not get volume MBLCECC009 in the DangDai app, so the source is my own printed book. Lessons 9 to 12 stay out until I have them; Today and the Library go on saying "not in the app yet" for those.

## WHY, AND THE DEADLINE

Class is on Lesson 5 now. By the term schedule:

| Lesson | First set opens | 聽寫 1 | 聽寫 2 | Lesson test |
|---|---|---|---|---|
| 5 | **Sat 26 Dec** | Tue 29 Dec | Wed 30 Dec | Mon 4 Jan |
| 6 | Sat 2 Jan | Tue 5 Jan | Wed 6 Jan | Fri 8 Jan |
| 7 | Sat 9 Jan | Tue 12 Jan | Wed 13 Jan | Fri 15 Jan |
| 8 | Fri 15 Jan | Mon 18 Jan | Tue 19 Jan | Thu 21 Jan |

So the words come first and the practice material follows, one lesson at a time:

- **Release A, tonight:** all four lessons are in the app: words, sets, titles, strokes, grammar points, and Lesson 5's usage phrases. Tell me "ready to push" the moment A has its PASS. Do not start B first and make me wait.
- **Release B:** everything else for Lesson 5. Aim for Mon 28 Dec.
- **Releases C, D, E:** the same for Lessons 6, 7 and 8, each before its first set opens.
- **Voice clips** run in the background and ship as a release of their own.

Each release takes the next free version number (v78 is live) and is a commit that can go out alone. Prompt 09's parts 2 to 4 are still on their branches: leave them there, merge none of them here.

## 0. THE SOURCES

**The word list is done.** It is the block at the end of this file. First step: save that block, exactly as it is, as `tools/content/book3_words_L5-8.txt` (cut it out with a script; do not retype it). My consulting session read it off the photos and checked it against the pages: 294 entries in the book's order, with set, pinyin, part of speech, meaning and simplified form. Its header explains the format.

| Lesson | Title | 生詞一 + 生詞二 | New characters | Grammar points |
|---|---|---|---|---|
| 5 | 現在流行什麼？ · What Are the Trends Now? | 33 + 35 = 68 | 37 | 8 |
| 6 | 到鄉下住一晚！ · Spending the Night in the Countryside | 32 + 34 = 66 | 33 | 8 |
| 7 | 我最親的家「人」 · My Closest "Family" | 40 + 35 = 75 | 30 | 7 |
| 8 | 我想做自己 · I Just Want to Be Myself | 36 + 49 = 85 | 45 | 8 |

**The photos** are in iCloud Drive, 103 HEIC files in four folders. Three of the folder names end in a space, so quote every path:

```
~/Library/Mobile Documents/com~apple~CloudDocs/Semester 2 NTNU /
    Lesson 5 photos /   IMG_2671–2699
    Lesson 6 photos/    IMG_2700–2723
    Lesson 7 photos/    IMG_2724–2748
    Lesson 8 photos /   IMG_2748–2772   (2748 is a second copy of Lesson 7's last page)
```

Work on JPEG copies outside the repository, and never move, rename or delete anything in my folder:

```bash
SRC="$HOME/Library/Mobile Documents/com~apple~CloudDocs/Semester 2 NTNU "
OUT="$HOME/.cache/zika-book3/photos"; mkdir -p "$OUT"
find "$SRC" -name '*.HEIC' -print0 | while IFS= read -r -d '' f; do
  sips -s format jpeg -Z 2600 "$f" --out "$OUT/$(basename "${f%.HEIC}").jpg" >/dev/null || echo "not read: $f"
done
```

A file that cannot be read is probably still in iCloud only: download it, then run it again.

What is on which photo (book pages in brackets):

| | Lesson 5 | Lesson 6 | Lesson 7 | Lesson 8 |
|---|---|---|---|---|
| Dialogue | 2673–2675 (2–4) | 2700–2702 (36–38) | 2724–2726 (70–72) | 2750, 2749, 2751 (108–110) |
| 生詞一 | 2678–2681 (7–10) | 2703–2705 (42–44) | 2728–2731 (77–80) | 2752–2754 (115–117) |
| Reading 短文 | 2681–2682 (10–11) | 2706–2707 (45–46) | 2732 (81) | 2755–2756 (118–119) |
| 生詞二 | 2683–2685 (14–16) | 2709–2711 (48–50) | 2734–2736 (85–87) | 2757–2760 (122–125) |
| Grammar | 2686–2697 (17–28) | 2712–2720 (51–59) | 2737–2745 (88–96) | 2761–2769 (126–134) |
| Grammar examples in English | 2698–2699 (29–30) | 2721–2723 (60–62) | 2746–2748 (97–99) | 2770–2772 (135–137) |

Two gaps, and neither stops you. 2715 (page 54: the end of Lesson 6 Ⅲ and the start of Ⅳ) is too blurred to read; section 2 below and the English on 2721–2722 cover it. Page 82, the end of Lesson 7's reading, was not photographed. 2671 is the book's own table of parts of speech, useful for the guide.

**What the photos are for:** settling a doubt about a word, seeing exactly how a grammar point is used, and knowing what each lesson is about so that your own sentences live in the same situations.

**What they are not for:** this repository is public and that text is the publisher's. No photo, page, dialogue line, reading or example sentence goes into the repository, the app, the notes or a commit message, not even reworded line by line. Only word metadata does (docs/content.md, "What may be copied"). Everything else you write yourself.

## 1. RELEASE A — THE WORDS, IN THE WHOLE APP

**Import**
- Give `tools/import_dangdai.py` a second way in, `--words FILE`, that reads the format above and then goes through the same code as a volume: ids on from w1478, the book's order, `DLGMAP` from the set digit, `LESSON_TITLES` in English as the others are, `BOOKS`, grammar from `book3_grammar.py`. One path with two readers, not a second importer. Lessons 5–8 are internal lessons 35–38 and their grammar ids are g35-1 and so on.
- Before writing anything, check the file by machine: 294 entries, the set sizes above, numbers without gaps, a syllable for every character. Then check by eye: compare ten entries a lesson with the photos, and every entry a tool complains about. Where the file and the page disagree the page wins; fix the file and tell me.
- If I get volume 009 later, `--words` and `--volume` must be comparable: add a `--compare` that lists the differences and writes nothing.

**Things in this list that will trip the code**
- **Twelve entries are written like a course word I already have:** 種 zhòng (B1 L4 has zhǒng), 長 zhǎng (B2 L6 has cháng), 跑, 幫助, 叫, 打, 送, 先生 (husband), 追, 開, 門 (measure word), 經過 (after). **Two are in these lessons twice:** 成功 (Lesson 5 Vp, Lesson 8 Vs) and 亂 (Lesson 7, Adv and Vs). Each is a word of its own with its own id, as the book has it. Check that the pinyin front tells them apart, that 種 and 長 play the right reading, and that usage, sentences and word pages attach to the right one.
- **People:** 李文彥, 美真, 家華, 吳寶春 are names: `isName()` must catch all four, so they are never asked in writing. 五月天, 新加坡 and 日文 are not people and stay words. The seven with no label go in `tools/content/course-pos.txt`.
- **`EMBA（高級管理人員工商管理碩士）`** stays in the list and the Library but is never asked in writing, like a name.
- **`X分之Y`:** what I write is 分之. The front says "X fēn zhī Y"; the answer shows 百分之八十 and 三分之二 as uses.

**Everything a new lesson touches**
- `tools/add_characters.py`: strokes and components for the 145 new characters (none of them is in strokes.json today). There is no volume, so readings come from the word list first, the dictionary second. Bump the `?v=` on strokes.json in js/chars.js and sw.js.
- `python3 tools/import_levels.py --write` and `check_categories.py --write`. **59 of the Core 1000's gap words become course words** (整 跳 市場 心情 流行 照顧 爺爺 醫院 努力 其實 …). They leave the gap list and the daily intake.
- **20 of my class words become course words:** 期中考 條件 幸福 國中 通過 照顧 分手 蔬菜 辛苦 改變 出問題 (Lesson 1's file); 氣候 誇張 拒絕 公平 安排 開玩笑 (Lesson 2's); 許多 緊張 減少 (Lesson 3's). `check_classwords.py` will now refuse those lines. You may fill the course-lesson field on exactly those lines, and nothing else in those files; then `--write`. 幫助 is not one of them: my class word is already tied to the B2 L14 noun, and stays there.
- **One word, one record, and nothing of mine is lost.** If I have already learned one of those words as a My word, that card, its id and its history stay exactly as they are. The app stops offering the word a second time from Core 1000 or From class; the course word gets the quiet "said in class" mark. On a copy of my real deck, list every such word and what happens to it.
- `tools/content/notion-links.txt`: add these two lines, then `check_notion.py --write`. Lessons 6 to 8 have no Notion page yet and fall back to the Book 3 index.
  ```
  B3 L4 | page | - | B3 L4 | https://app.notion.com/p/43b6bf9d399581c7ac94e261160e120d
  B3 L5 | page | - | B3 L5 | https://app.notion.com/p/43f6bf9d399581dba889c04b57423db9
  ```
- **Usage phrases for all of Lesson 5** (`tools/content/usage/b3-l05-06.txt`, section 3.5), because the answer side of every card shows them. Lessons 6–8 come with their own releases.
- **Grammar cards for all 31 points** (section 2).

**The term system fills itself.** The dates are already in my deck, so the sets of Lessons 5 to 8 should appear with nothing changed in js/term.js. Prove it on a copy of my real backup (`My Drive/字卡 zika sync/zika-progress.json`):
- On 26 December, Lesson 5's 生詞一 opens, half its words new that day and half the next. On the 28th all of it comes once; 生詞二 opens on the 27th.
- Opening the app a day late, on the 27th or the 28th, still gets every word in before its 聽寫.
- Run `node tools/term_sim.mjs forecast` with the real counts in place of the made-up 62 a lesson, and replace that table in docs/term-system.md. Lesson 8 is the biggest lesson of the term so far (85 entries, 83 to write). Tell me which January days reach the ceiling and what moves.

## 2. THE 31 GRAMMAR POINTS

Add Lessons 5–8 to `tools/content/book3_grammar.py`, in the book's order and with the book's pattern as the title, as Lessons 1–4 have it. The notes below are my consulting session's, in plain English: use them for the explanation, the pattern line and the trap. Read the photo of each point before writing it. The example sentences are yours, two a card, using only words met by that lesson.

How I learn, so write the cards this way: sentence first, then the idea in plain words, then the pattern, then the mistake to avoid. When a point extends or competes with an earlier one, name the earlier lesson and say what is the same and what changed.

**Lesson 5**

| Id | Pattern | The idea | The trap, and what it connects to |
|---|---|---|---|
| g35-1 | V + 滿 · crowded with | Place + V + 滿了 + things: the whole place is covered or packed. The verb says how: 坐滿, 掛滿, 擠滿. | The place comes first. The book points back to B1 L6 (place + 有 + N) and B2 L7: same order, and 滿了 adds "all over". |
| g35-2 | V + 出（來） · to come into being | Something that was not there now is: 想出, 寫出, 做出, 說出. 得／不 go in the middle: 想不出來. | 來 is optional, but needed with 把 or when the object is moved to the front. 想出來 (a new idea) is not 想起來 (it came back to me, B2 L3). In B2 L7, 出 was real movement. |
| g35-3 | 不如 · not as good as | A 不如 B: B is better. The quality can be left off. | A quality at the end must be a good one: ✗ 不如那個舊. A bit more written than 沒有…那麼, which cannot drop its adjective. |
| g35-4 | 再不…，就…了 · if you don't … soon | Pressing: keep not doing it and something bad follows. 就 and 了 can drop out; 恐怕, 會 and 要 fit the second half. | Not 再…也 (B3 L3 Ⅸ), where nothing changes however far you go. |
| g35-5 | V + 掉 · away, off, gone | The thing is got rid of: 丟掉, 吃掉, 賣掉, 脫掉. 得／不 fit in: 洗不掉. | Not with verbs of getting: ✗ 買掉. With V走 the person leaves and takes the thing along; with V掉 it is simply gone. |
| g35-6 | 居然 · to one's surprise | An adverb for "I did not expect that". Often after 沒想到. | It goes after the subject and before the verb, not where English puts "surprisingly". |
| g35-7 | 既然…（就）… · since …, then … | Accepts a fact both sides know, and moves on to a decision or advice. | 因為 explains why; 既然 says "given that, let's …". 既然 can stand before or after the subject; 就 comes after the second subject. |
| g35-8 | V + 個不停 · to keep on …ing | It will not stop, and the speaker is tired of it. | Only actions that can go on: ✗ 高興個不停. 個 counts nothing here, and no object follows. |

**Lesson 6**

| Id | Pattern | The idea | The trap, and what it connects to |
|---|---|---|---|
| g36-1 | 因為…，才… · only because | This one reason, and no other, made it happen. Often ends in 的. | Only for what has already happened. For a plan, 因為…所以. Another job for 才 (B2 L3, B2 L11). |
| g36-2 | …不說，（S）也… · not only that, but | A complaint with two parts, the second worse. | Bad things only: ✗ 成績好不說. 不但…還 (B3 L4 Ⅰ) takes two good things or two bad ones. |
| g36-3 | 再加上 · on top of that | Puts one more item on the pile, good or bad, before the result. | 再說 (B3 L2 Ⅲ) adds another argument to win a point; 再加上 adds another cause, and the result follows. |
| g36-4 | 什麼都…，就是… · everything but | Everything is fine, or done, or there, with one exception, and 就是 names it. | The second half goes against the first: 什麼都有，就是沒有…. (The page is blurred; see the English on 2722.) |
| g36-5 | 寧可…，也要… · would rather …, so as to | 寧可 + what I will put up with, 也要 + what matters more. | The unpleasant half comes first. One subject for both. |
| g36-6 | 像…的 + N · such as, like | 像 + examples or a person + 這樣／那樣的 + noun. | Not 像…一樣 (B2 L9), which compares two things. Grows out of 像 "such as" (B2 L10). |
| g36-7 | 一方面…，一方面… · for one thing …, for another | Two sides of, or two reasons for, one thing. 也 or 還 often in the second. A bit written. | 一邊…一邊 (B2 L1) is two actions at the same moment. |
| g36-8 | 隨著…，…也… · as …, so … | One thing changes and another changes with it; 越來越 is common in both halves. Formal. | The first half must be something that changes. |

**Lesson 7**

| Id | Pattern | The idea | The trap, and what it connects to |
|---|---|---|---|
| g37-1 | 亂 + V · carelessly, any old how | Doing it with no order and no thought for what follows. Also modest about yourself: 我亂寫的. | Always negative. 隨便 + V is "as you like" and can be friendly: 隨便坐, not 亂坐. |
| g37-2 | 各 V 各的 · each does their own | The same verb twice: 各吃各的, 各付各的. | The subject is more than one person, and nothing follows 的. |
| g37-3 | 就算…，也… · even if | Granted, or imagined; the result does not change. Very spoken. | 雖然 is for a fact. 不管 (B3 L1 Ⅶ) needs a question form after it. |
| g37-4 | 因為 + noun，S · because of | 因為 + a noun phrase, often …的關係 or …的影響. | 因為 already takes a clause (B1 L10); here a noun is enough. |
| g37-5 | 一來…，二來… · first …, second … | Say the point, then give the reasons in order. 三來 is possible. | The same job as 一方面 (g36-7) but more spoken, and it can go past two. |
| g37-6 | V 來 V 去 · over and over, back and forth | Repeated action, often for nothing: 想來想去, 換來換去. A comment usually follows. | Action verbs only. An object moves to the front. |
| g37-7 | 不再…了 · not any more | A habit or belief has been given up. | It keeps its 了. 別再…了 tells someone else to stop. |

**Lesson 8**

| Id | Pattern | The idea | The trap, and what it connects to |
|---|---|---|---|
| g38-1 | 不是…就是… · either … or … | One of these two and nothing else. Also a grumble about someone who only ever does two things. | **不是…而是 (B3 L4 Ⅲ) throws the first out and gives the right answer; 不是…就是 keeps both open.** A test will ask this. |
| g38-2 | 算了 · forget it | Let it go. Alone, or at the start, middle or end. | 就算了 after a condition is "then never mind"; 就算 at the front is "even if" (g37-3). |
| g38-3 | 這樣一來 · that way, in that case | Opens the sentence that says what follows from what was just said. | 這樣下去 (a B3 L1 word) is "if it goes on like this". |
| g38-4 | 早就…了 · long ago | It happened far earlier than you seem to think. | 已經…了 is neutral; 早就 pushes back. |
| g38-5 | 從…起 · from … on | The starting point in time. Formal. | In speech, 從…開始. |
| g38-6 | 卻 · but, yet | Against what you would expect. | An adverb: after the subject, before the verb. ✗ 卻他沒來 → 他卻沒來. It can stand together with 可是, 但是 or 雖然. |
| g38-7 | 因為…而… · because …, and so | Written style. One subject; 而 goes before the second verb. | No 所以 with it. Next to 因為…才 (g36-1). |
| g38-8 | 經過 · after, through | 經過 + a process (考慮, 努力, 討論), then the result, often with 才 or 終於. | In B2 L1 經過 was a verb, to pass a place. |

If my teacher teaches a point differently, she wins; my consulting session will send the change.

## 3. RELEASES B TO E — ONE LESSON AT A TIME

The same set for each lesson that Lessons 1–4 have, in the same files and formats, each passing its checking tool:

| What | Where | How much |
|---|---|---|
| Usage phrases | `tools/content/usage/` | every word that is not a name (Lesson 5's are done in A) |
| Sentences | `sentences/B3-L<n>.txt` | three a word, short, middle and long; eight a grammar point |
| Traps | `sentences/traps.txt` | one a grammar point, from section 2 |
| Word pages | `wordpages/B3-L<n>.txt` | 搭配 and 比一比, as many as Lessons 1–4 |
| Which pattern? | `pairs.txt` | below |
| Stories | `reading_passages.py` | two a lesson |
| Listening | `listening/B3-L<n>.txt` | six dialogues and two passages, with questions |

In round numbers, all four lessons come to 870 word sentences, 248 grammar sentences, 32 listening items and 8 stories. One writer per file, as the notes describe. If time runs short in a lesson, finish in the order of the table and ship what is finished.

**Which pattern? pairs to write** (the test in one line, from section 2). Mark them "not yet read by Thorne or his teacher", as Lessons 1–4's are:

- Lesson 5: 想出來／想起來 · V掉／V走 · 不如／沒有…那麼 · 既然／因為 · 再不／再…也
- Lesson 6: 因為…才／因為…所以 · …不說，也／不但…還 · 一方面／一邊 · 再加上／再說
- Lesson 7: 亂／隨便 · 就算／雖然 · 就算／不管
- Lesson 8: **不是…就是／不是…而是** · 早就／已經 · 卻／但是

**How the sentences should sound**
- A person in Taipei would say it. Situations from these lessons: concert tickets and a jammed site, clothes and bumping into someone in the same jacket, comics and games; a farm, a market, organic vegetables; a grandfather's dog, living alone or married, who looks after whom; exams, a roommate up all night, choosing a job your parents did not choose. Mix in class, renting, food and the MRT.
- No textbook cast and none of the book's plots.
- Reuse grammar from Lessons 1–4 on purpose in the long sentences, and from Lesson 5 on in the later lessons. That is where I need the practice.
- `check_register.py` finds no mainland wording that you have not looked at.
- Every sentence and pair goes on the lists for a native speaker on the Desktop, in new files (`~/Desktop/zika-sentences-to-check-L5.txt` and so on), so that marks on the old lists are not lost.

**My class's material:** `tools/content/class/` has nothing past Lesson 3 yet. My consulting session writes those files. Build so that dropping in B3-L4 to L8 later needs only the two checking tools.

## 4. THE VOICE CLIPS

The front of a write card is the voice and the pinyin, so clips matter, but nothing waits for them: until they exist the device's zh-TW voice speaks.

- 雲哲 (`audio-tw-m`) is complete to Lesson 4. Lesson 5 needs 96 clips, all four lessons 388. 曉臻 (`audio-tw`), the default voice, is missing 338 clips from before and 411 for these lessons.
- Order: Lesson 5 for 雲哲, Lesson 5 for 曉臻, then Lessons 6–8 for 雲哲, then the rest of 曉臻. At about 190 clips an hour with refusals, run it in the background and let it resume.
- Check 種 zhòng, 長 zhǎng, 亂, 主角 zhǔjiǎo, 熟 shóu, 期中考 qízhōng kǎo and 企業家 qìyèjiā with `tools/voice_audit.mjs`. A clip with the wrong tone is left out: the device voice is better than a wrong clip.
- Bump `ASSETS`, and ship it as a release of its own.
- No paid service.

## 5. PROTECT MY PROGRESS

- No existing word id, grammar id, lesson number, storage key or room path changes. Words are only appended.
- On a copy of my real backup, before and after release A: every card that exists is byte for byte the same, My words is untouched, and nothing is scheduled for Lessons 6–8 before their sets open.
- My three devices take the release at different times. A device still on v78 that takes a deck holding Lesson 5 cards from a newer one must not lose them or fail. Test it with two devices in the harness, both ways round.
- Never touch my real deck, the room or a device.

## DONE WHEN

**Release A**
- `--words` imports the four lessons; 294 words, 31 grammar points, 1,772 words in all. `check.mjs` reports no character of Lessons 5–8 without strokes, and any without a breakdown is listed for me.
- A harness scenario on the real 進度表 runs from 26 December to 4 January with Lesson 5's real words: the set opens, both 聽寫 eve passes, the rehearsal, the mock test, and the lesson test's eve. The scenario that shows "not in the app yet" now does so with Lesson 9.
- The answer side of every new word fits at 1180 × 796 with its buttons. Check the longest: 行行出狀元, 世界麵包大賽, 小題大作, 智慧型手機.
- The Library, Brain, the dictionary, Grammar, the 聽寫 rehearsal and "try it first" each opened on Lessons 5 and 8 at the three sizes.
- Release check, snap check, the checker's PASS, "ready to push".

**Releases B to E**
- Every checking tool passes on the new files and prints its counts. The sentence and listening data still load on demand, and the app opens as fast as v78: measure it.
- The checker's PASS and "ready to push", each before that lesson's first set opens.

**The notes, in the same commits**
- content.md: the printed book as a second source, `--words`, and where the photo copies are kept.
- term-system.md, feature-map.md, roadmap.md, the "before 26 December" row in master-plan.md, docs/prompts/README.md, and the handoff.

**The report to me:** what is ready to push, what differed between the word file and the pages, the words of mine that became course words, the January days at the ceiling, and what nobody has tested.

## THE WORD LIST — save this block as `tools/content/book3_words_L5-8.txt`

```text
# Book 3 Lessons 5–8: the textbook's word lists, 294 entries (當代中文課程 3-2).
# Written 25 December 2026 by Thorne's consulting session, read off the photos of his own textbook and checked
# entry by entry against the printed pages (order, characters, pinyin, part of speech, meaning).
# Word metadata only. The book's dialogues, essays and example sentences are not here and never go in this repository.
#
# == B3 L5 | Chinese title | English title        opens a lesson
# set.number | word | pinyin | part of speech | meaning | simplified (left out when it is the same)
#
#   set       1 = 生詞一 (the dialogue), 2 = 生詞二 (the reading): this is the DLGMAP digit
#   number    the number printed in the book; the order is the book's order
#   part of speech   the book's label; Ph for the entries the book lists under Phrases; empty for its Names
#   meaning   the book's gloss, except the four people (李文彥, 美真, 家華, 吳寶春), worded so that isName() knows them
#
# The pinyin is the book's, Taiwan readings included: 主角 zhǔjiǎo, 熟 shóu, 期望 qíwàng, 期中考 qízhōng kǎo,
# 企業家 qìyèjiā, 跌倒 dié dǎo. Never "correct" one to a mainland reading.

== B3 L5 | 現在流行什麼？ | What Are the Trends Now?
1.01 | 流行 | liúxíng | Vst | popular |
1.02 | 唉 | āi | Ptc | Oh no! Oh boy! |
1.03 | 演唱會 | yǎnchànghuì | N | concert | 演唱会
1.04 | 塞車 | sāichē | Vs | net congestion, jam | 塞车
1.05 | 上線 | shàngxiàn | V-sep | to log in, go online | 上线
1.06 | 成功 | chénggōng | Vp | to succeed |
1.07 | 倒楣 | dǎoméi | Vs | out of luck, down on one's luck | 倒霉
1.08 | 樂團 | yuètuán | N | (music) band | 乐团
1.09 | 唱 | chàng | V | to sing |
1.10 | 興奮 | xīngfèn | Vs | excited | 兴奋
1.11 | 迷 | mí | Vst | to be enamored with, be into, be obsessed with |
1.12 | 歌詞 | gēcí | N | lyrics | 歌词
1.13 | 難過 | nánguò | Vs | sad | 难过
1.14 | 不如 | bùrú | Vst | inferior to |
1.15 | 現場 | xiànchǎng | N | live; lit. on-site | 现场
1.16 | 跳 | tiào | Vi | to jump |
1.17 | 整 | zhěng | Det | entire, whole |
1.18 | 震動 | zhèndòng | Vi | to vibrate, to shake | 震动
1.19 | 漫畫 | mànhuà | N | comics | 漫画
1.20 | 內容 | nèiróng | N | content | 内容
1.21 | 色情 | sèqíng | Vs | pornographic; obscene |
1.22 | 放鬆 | fàngsōng | Vst | to relax | 放松
1.23 | 心情 | xīnqíng | N | mood |
1.24 | 五月天 | Wǔyuètiān |  | Mayday (name of a Taiwanese rock band) |
1.25 | 算了 | suàn le | Ph | forget it; let it be! |
1.26 | 受歡迎 | shòu huānyíng | Ph | well-received; well-liked; popular | 受欢迎
1.27 | 擠滿 | jǐmǎn | Ph | crowded with, packed with | 挤满
1.28 | 租書店 | zūshū diàn | Ph | book rental store | 租书店
1.29 | 平板電腦 | píngbǎn diànnǎo | Ph | tablet computer | 平板电脑
1.30 | 智慧型手機 | zhìhuìxíng shǒujī | Ph | smartphone | 智慧型手机
1.31 | 殺時間 | shā shíjiān | Ph | to kill time | 杀时间
1.32 | 漫畫展 | mànhuà zhǎn | Ph | comic (book) exhibition | 漫画展
1.33 | 來不及 | lái bù jí | Ph | not be in time for, not make it on time | 来不及
2.01 | 撞衫 | zhuàngshān | Vs | "wardrobe clash": two people unintentionally wearing the same garment |
2.02 | 它 | tā | N | it |
2.03 | 塞 | sāi | V | to stuff, cram, squeeze (into) |
2.04 | 當季 | dāngjì | N | in season | 当季
2.05 | 款式 | kuǎnshì | N | style (of clothes) |
2.06 | 連續劇 | liánxùjù | N | TV series | 连续剧
2.07 | 主角 | zhǔjiǎo | N | leading role, leading actor |
2.08 | 甜美 | tiánměi | Vs | sweet and cute, lovely |
2.09 | 寄 | jì | V | to mail |
2.10 | 居然 | jūrán | Adv | unexpectedly, counter to assumption |
2.11 | 害 | hài | V | to adversely impact somebody so that they… |
2.12 | 既然 | jìrán | Conj | since, given that… |
2.13 | 服裝 | fúzhuāng | N | clothing, garments | 服装
2.14 | 媒體 | méitǐ | N | the media | 媒体
2.15 | 方式 | fāngshì | N | method, ways |
2.16 | 吸引 | xīyǐn | Vst | to attract, to draw |
2.17 | 避免 | bìmiǎn | V | to avoid |
2.18 | 包包 | bāobāo | N | bag, purse |
2.19 | 商人 | shāngrén | N | businessperson |
2.20 | 產品 | chǎnpǐn | N | product | 产品
2.21 | 電子 | diànzǐ | N | electronics | 电子
2.22 | 市場 | shìchǎng | N | market | 市场
2.23 | 新型 | xīnxíng | Vs-attr | new style |
2.24 | 落伍 | luòwǔ | Vs | behind the times, passé, old-fashioned |
2.25 | 知音 | zhīyīn | N | bosom buddy, confidant |
2.26 | 想像 | xiǎngxiàng | V | to imagine |
2.27 | 喇叭褲 | lǎbākù | N | bell-bottom pants | 喇叭裤
2.28 | 印象 | yìnxiàng | N | impression |
2.29 | 遊戲 | yóuxì | N | game | 游戏
2.30 | 化妝 | huàzhuāng | V-sep | to apply cosmetics, to make up | 化妆
2.31 | 一模一樣 | yìmó yíyàng | Ph | identical | 一模一样
2.32 | 淺藍色 | qiǎn lánsè | Ph | light blue | 浅蓝色
2.33 | 脫掉 | tuōdiào | Ph | to take off (clothing) | 脱掉
2.34 | 小題大作 | xiǎotí dàzuò | Ph | to make a mountain out of a molehill, to make a big deal of nothing | 小题大作
2.35 | 推出 | tuīchū | Ph | to introduce, to roll out (products) |

== B3 L6 | 到鄉下住一晚！ | Spending the Night in the Countryside
1.01 | 李文彥 | Lǐ Wényàn |  | name of a man, an American-born Chinese | 李文彦
1.02 | 表哥 | biǎogē | N | cousin (older male cousin, from a female lineage) |
1.03 | 隨便 | suíbiàn | Adv | as one pleases, to act freely | 随便
1.04 | 種 | zhòng | V | to grow (plants) | 种
1.05 | 蔬菜 | shūcài | N | vegetable |
1.06 | 農夫 | nóngfū | N | farmer | 农夫
1.07 | 減少 | jiǎnshǎo | V | to reduce, to decrease | 减少
1.08 | 農藥 | nóngyào | N | pesticide | 农药
1.09 | 天然 | tiānrán | Vs-attr | natural |
1.10 | 堆肥 | duīféi | N | compost |
1.11 | 辛苦 | xīnkǔ | Vs | tough, hard, bitter (life, work, etc.) |
1.12 | 地位 | dìwèi | N | position, status |
1.13 | 收入 | shōurù | N | income |
1.14 | 利潤 | lìrùn | N | profit | 利润
1.15 | 屋子 | wūzi | N | house |
1.16 | 番茄 | fānqié | N | tomato |
1.17 | 品種 | pǐnzhǒng | N | variety, species | 品种
1.18 | 氣候 | qìhòu | N | climate | 气候
1.19 | 長 | zhǎng | Vi | to grow | 长
1.20 | 熟 | shóu | Vp | to be ripe, to ripen |
1.21 | 片 | piàn | M | measure word for a stretch, swath (of land) |
1.22 | 田 | tián | N | field, plot of land, paddy |
1.23 | 照顧 | zhàogù | V | to take care of | 照顾
1.24 | 敢 | gǎn | Vaux | to dare |
1.25 | 條件 | tiáojiàn | N | terms, conditions, (here) good qualities (in a prospective spouse) | 条件
1.26 | 黑 | hēi | Vp | dark, black |
1.27 | 摘下來 | zhāi xiàlái | Ph | to pluck, to pick (e.g., fruit from a tree) | 摘下来
1.28 | 做不動 | zuò bú dòng | Ph | to be unable to physically function due to old age | 做不动
1.29 | 基因改造 | jīyīn gǎizào | Ph | genetically modified |
1.30 | 忙得過來 | máng de guòlái | Ph | to be able to manage everything | 忙得过来
1.31 | 開玩笑 | kāi wánxiào | Ph | to joke, to kid | 开玩笑
1.32 | 看天吃飯 | kàntiān chīfàn | Ph | livelihood depends on the whims of nature | 看天吃饭
2.01 | 小農 | xiǎonóng | N | small farmer | 小农
2.02 | 市集 | shìjí | N | bazaar, market |
2.03 | 食材 | shícái | N | food materials, ingredients |
2.04 | 產地 | chǎndì | N | place of origin | 产地
2.05 | 盡量 | jìnliàng | Adv | to do one's best to | 尽量
2.06 | 友善 | yǒushàn | Vs | friendly |
2.07 | 對待 | duìdài | V | to treat | 对待
2.08 | 土地 | tǔdì | N | land |
2.09 | 信任 | xìnrèn | Vst | to trust |
2.10 | 寧可 | níngkě | Vst | would rather | 宁可
2.11 | 跑 | pǎo | Vi | to run |
2.12 | 支持 | zhīchí | V | to support |
2.13 | 文章 | wénzhāng | N | article |
2.14 | 推銷 | tuīxiāo | V | to promote, to market | 推销
2.15 | 其中 | qízhōng | N | of these, of which, amongst which |
2.16 | 師傅 | shīfù | N | master (of a trade) | 师傅
2.17 | 農村 | nóngcūn | N | farming village | 农村
2.18 | 長大 | zhǎngdà | Vi | to grow up | 长大
2.19 | 幫助 | bāngzhù | V | to help | 帮助
2.20 | 拜訪 | bàifǎng | V | to pay someone a visit | 拜访
2.21 | 出產 | chūchǎn | V | to produce | 出产
2.22 | 由於 | yóuyú | Conj | due to, because of | 由于
2.23 | 許多 | xǔduō | Det | many | 许多
2.24 | 接近 | jiējìn | Vst | to come close to, to approach |
2.25 | 自然 | zìrán | N | nature |
2.26 | 變成 | biànchéng | Vpt | to become | 变成
2.27 | 休閒 | xiūxián | Vs | leisure | 休闲
2.28 | 隨著 | suízhe | Prep | along with, with the happening of | 随著
2.29 | 觀光 | guānguāng | Vi | to tour, to sightsee | 观光
2.30 | 消費 | xiāofèi | Vi | to be a consumer, to purchase things | 消费
2.31 | 安靜 | ānjìng | Vs | quiet | 安静
2.32 | 消失 | xiāoshī | Vp | to disappear |
2.33 | 出問題 | chū wèntí | Ph | to go wrong, to have problems | 出问题
2.34 | 一方面 | yì fāngmiàn | Ph | on the one hand |

== B3 L7 | 我最親的家「人」 | My Closest “Family”
1.01 | 親 | qīn | Vs | close (as of familial relationship) | 亲
1.02 | 爺爺 | yéye | N | grandpa (father's side) | 爷爷
1.03 | 鄰居 | línjū | N | neighbor | 邻居
1.04 | 狗 | gǒu | N | dog |
1.05 | 叫 | jiào | Vi | to bark |
1.06 | 嗯 | en | Ptc | an interjection indicating the speaker's agreement |
1.07 | 奶奶 | nǎinai | N | grandma (father's side) |
1.08 | 過世 | guòshì | Vp | to die, pass away (honorific) | 过世
1.09 | 領養 | lǐngyǎng | V | to adopt | 领养
1.10 | 隻 | zhī | M | measure word for animals | 只
1.11 | 可愛 | kě'ài | Vs | cute | 可爱
1.12 | 孤單 | gūdān | Vs | lonely | 孤单
1.13 | 牠 | tā | N | it (animals) | 它
1.14 | 髒 | zāng | Vs | dirty | 脏
1.15 | 洗澡 | xǐzǎo | V-sep | to take a bath |
1.16 | 養 | yǎng | V | to raise, to keep | 养
1.17 | 亂 | luàn | Adv | arbitrarily, without rhyme or reason | 乱
1.18 | 咬 | yǎo | V | to bite |
1.19 | 打 | dǎ | V | to hit, beat, smack, slap |
1.20 | 分手 | fēnshǒu | Vp | to break up (said of romantic relationships) |
1.21 | 緊張 | jǐnzhāng | Vs | tense | 紧张
1.22 | 減輕 | jiǎnqīng | V | to reduce | 减轻
1.23 | 送 | sòng | V | to take to |
1.24 | 美容院 | měiróngyuàn | N | beauty salon |
1.25 | 推車 | tuīchē | N | stroller | 推车
1.26 | 主人 | zhǔrén | N | master, owner |
1.27 | 相處 | xiāngchǔ | Vi | to get along (with), to spend time together | 相处
1.28 | 生 | shēng | V | to give birth, to bear |
1.29 | 寵物 | chǒngwù | N | pet | 宠物
1.30 | 單身 | dānshēn | Vs | to be single | 单身
1.31 | 醫院 | yīyuàn | N | hospital | 医院
1.32 | 意見 | yìjiàn | N | suggestion, opinion | 意见
1.33 | 建立 | jiànlì | V | to establish |
1.34 | 散步 | sànbù | V-sep | to take a walk |
1.35 | 家庭 | jiātíng | N | family |
1.36 | 真正 | zhēnzhèng | Vs-attr | real, true, genuine |
1.37 | 幸福 | xìngfú | N | happiness, blessing |
1.38 | 跌倒 | dié dǎo | Ph | to fall down |
1.39 | 當成 | dāng chéng | Ph | to consider, view as, regard | 当成
1.40 | 忍不住 | rěn bú zhù | Ph | to be beyond the limits of endurance |
2.01 | 多元 | duōyuán | Vs-attr | diverse, diversified |
2.02 | 阿姨 | āyí | N | aunt (mother's sisters) |
2.03 | 先生 | xiānshēng | N | husband |
2.04 | 下班 | xiàbān | V-sep | to get off work |
2.05 | 改 | gǎi | V | to correct, check (homework) |
2.06 | 公公 | gōnggōng | N | father-in-law (of a female) |
2.07 | 全 | quán | Adv | completely, entirely |
2.08 | 靠 | kào | V | to depend on, rely on |
2.09 | 單親 | dānqīn | Vs-attr | single parent | 单亲
2.10 | 貴族 | guìzú | N | nobility, aristocrat | 贵族
2.11 | 時代 | shídài | N | period, time of | 时代
2.12 | 強 | qiáng | Vs | strong | 强
2.13 | 追 | zhuī | V | to go after someone romantically, to chase |
2.14 | 自由 | zìyóu | Vs | free |
2.15 | 獨立 | dúlì | Vs | independent | 独立
2.16 | 安排 | ānpái | V | to handle, to arrange |
2.17 | 享受 | xiǎngshòu | Vst | to enjoy |
2.18 | 身邊 | shēnbiān | N | by one's side | 身边
2.19 | 伴 | bàn | N | companion |
2.20 | 同居 | tóngjū | Vi | to live together (as a couple), to cohabit |
2.21 | 成家 | chéngjiā | Vp | to set up a family, to marry (from the male's perspective) |
2.22 | 負擔 | fùdān | V | to bear (a burden, responsibility) | 负担
2.23 | 養家 | yǎngjiā | V-sep | to support one's family | 养家
2.24 | 責任 | zérèn | N | responsibility | 责任
2.25 | 亂 | luàn | Vs | to be in turmoil, be in chaos | 乱
2.26 | 教養 | jiàoyǎng | V | to raise, bring up, train, educate (one's children) | 教养
2.27 | 接受 | jiēshòu | V | to accept |
2.28 | 組成 | zǔchéng | V | to form | 组成
2.29 | 道德 | dàodé | Vs | moral |
2.30 | 因此 | yīncǐ | Conj | therefore, so |
2.31 | 完整 | wánzhěng | Vs | complete, integral, whole |
2.32 | 美真 | Měizhēn |  | name of a woman |
2.33 | 家華 | Jiāhuá |  | name of a man | 家华
2.34 | 風雲人物 | fēngyún rénwù | Ph | mover and shaker, popular and influential person | 风云人物
2.35 | 下決心 | xià juéxīn | Ph | to resolve, make up one's mind (to do something) | 下决心

== B3 L8 | 我想做自己 | I Just Want to Be Myself
1.01 | 整夜 | zhěngyè | N | all night |
1.02 | 開 | kāi | V | to turn on, to power on | 开
1.03 | 燈 | dēng | N | light, lamp | 灯
1.04 | 電玩 | diànwán | N | video game | 电玩
1.05 | 球賽 | qiúsài | N | ball game | 球赛
1.06 | 激動 | jīdòng | Vs | to be excited | 激动
1.07 | 喊 | hǎn | Vi | to yell, shout |
1.08 | 公職 | gōngzhí | N | government posts | 公职
1.09 | 其實 | qíshí | Adv | in fact, actually | 其实
1.10 | 公務員 | gōngwùyuán | N | civil servant | 公务员
1.11 | 煩 | fán | Vs | a "drag", a pain in the neck | 烦
1.12 | 聽話 | tīnghuà | Vs-sep | to listen, to obey | 听话
1.13 | 失業率 | shīyèlǜ | N | unemployment rate | 失业率
1.14 | 門 | mén | M | measure word for academic courses | 门
1.15 | 讀書 | dúshū | V-sep | to study | 读书
1.16 | 學分 | xuéfēn | N | (academic) credits | 学分
1.17 | 修 | xiū | V | to take (courses) |
1.18 | 專心 | zhuānxīn | Vs | to focus on, concentrate | 专心
1.19 | 修課 | xiūkè | V-sep | to take a class | 修课
1.20 | 輔系 | fǔxì | N | minor (in college) | 辅系
1.21 | 瘋 | fēng | Vp | to go crazy, to be insane | 疯
1.22 | 誇張 | kuāzhāng | Vs | to be exaggerated | 夸张
1.23 | 舉行 | jǔxíng | V | to hold (a conference, exhibition) | 举行
1.24 | 遺憾 | yíhàn | Vs | regretful (that something undesirable happened), a pity, a shame | 遗憾
1.25 | 兒子 | érzi | N | son | 儿子
1.26 | 期望 | qíwàng | N | expectations |
1.27 | 狀元 | zhuàngyuán | N | top-ranking in a public exam | 状元
1.28 | 努力 | nǔlì | Vs | diligent in |
1.29 | 怎麼回事 | zěnme huíshì | Ph | What's wrong? | 怎么回事
1.30 | 大喊大叫 | dàhǎn dàjiào | Ph | to yell, yelling, shouting |
1.31 | 期中考 | qízhōng kǎo | Ph | mid-term exam |
1.32 | 密集班 | mìjí bān | Ph | intensive course |
1.33 | 畢業展 | bìyè zhǎn | Ph | graduation exhibition | 毕业展
1.34 | 服裝設計 | fúzhuāng shèjì | Ph | fashion design | 服装设计
1.35 | 醫學系 | yīxué xì | Ph | department of medicine | 医学系
1.36 | 行行出狀元 | hángháng chū zhuàngyuán | Ph | there is a leader in every industry | 行行出状元
2.01 | 冠軍 | guànjūn | N | champion, championship | 冠军
2.02 | 大賽 | dàsài | N | a major, usually international, competition | 大赛
2.03 | 通過 | tōngguò | Vpt | to pass | 通过
2.04 | 高級 | gāojí | Vs-attr | high level, advanced | 高级
2.05 | 碩士 | shuòshì | N | master's degree | 硕士
2.06 | 面試 | miànshì | N | interview | 面试
2.07 | 卻 | què | Adv | but, yet | 却
2.08 | 國中 | guózhōng | N | junior middle school | 国中
2.09 | 學歷 | xuélì | N | educational background | 学历
2.10 | 拒絕 | jùjué | V | to reject | 拒绝
2.11 | 引起 | yǐnqǐ | Vpt | to stir up, generate, cause |
2.12 | 彈性 | tánxìng | N | flexibility | 弹性
2.13 | 改變 | gǎibiàn | V | to undergo change | 改变
2.14 | 制度 | zhìdù | N | system |
2.15 | 基礎 | jīchǔ | N | foundation, fundamentals | 基础
2.16 | 認真 | rènzhēn | Vs | earnest, serious | 认真
2.17 | 公平 | gōngpíng | Vs | fair |
2.18 | 出生 | chūshēng | Vp | to be born |
2.19 | 窮 | qióng | Vs | poor | 穷
2.20 | 父親 | fùqīn | N | father | 父亲
2.21 | 母親 | mǔqīn | N | mother | 母亲
2.22 | 學徒 | xuétú | N | apprentice | 学徒
2.23 | 吃苦 | chīkǔ | Vs-sep | experience tough times |
2.24 | 明白 | míngbái | Vst | to understand |
2.25 | 當兵 | dāngbīng | V-sep | to be a soldier, to do military service | 当兵
2.26 | 認字 | rènzì | Vi | to learn characters | 认字
2.27 | 烘焙 | hōngbèi | V | to bake |
2.28 | 學習 | xuéxí | V | to study | 学习
2.29 | 技術 | jìshù | N | skills | 技术
2.30 | 藝術 | yìshù | N | art | 艺术
2.31 | 經過 | jīngguò | Prep | after | 经过
2.32 | 終於 | zhōngyú | Adv | finally | 终于
2.33 | 億 | yì | N | 100 million | 亿
2.34 | 夢想 | mèngxiǎng | N | dream, ideals (not during sleep) | 梦想
2.35 | 成為 | chéngwéi | Vpt | to become | 成为
2.36 | 企業家 | qìyèjiā | N | entrepreneur | 企业家
2.37 | 分店 | fēndiàn | N | branch store, branch office |
2.38 | 原因 | yuányīn | N | reason |
2.39 | 錄取 | lùqǔ | V | to accept (application), to admit | 录取
2.40 | 成功 | chénggōng | Vs | successful |
2.41 | 鼓勵 | gǔlì | V | to encourage | 鼓励
2.42 | 吳寶春 | Wú Bǎochūn |  | name of a man, a famous baker from Taiwan | 吴宝春
2.43 | 新加坡 | Xīnjiāpō |  | Singapore |
2.44 | 日文 | Rìwén |  | Japanese language or writing |
2.45 | 世界麵包大賽 | shìjiè miànbāo dàsài | Ph | The Bakery World Cup | 世界面包大赛
2.46 | EMBA（高級管理人員工商管理碩士） | EMBA (gāojí guǎnlǐ rényuán gōngshāng guǎnlǐ shuòshì) | Ph | Executive Master of Business Administration | EMBA（高级管理人员工商管理硕士）
2.47 | 小時候 | xiǎo shíhòu | Ph | in one's childhood | 小时候
2.48 | 大開眼界 | dàkāi yǎnjiè | Ph | to have one's eyes opened | 大开眼界
2.49 | X分之Y | X fēn zhī Y | Ph | pattern for indicating percentages or fractions |
```
