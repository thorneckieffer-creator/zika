# Adding a book

The content area: the files in `data/` (`words.js`, `grammar.js`, `components.js`, `readings.js`, `usage.js`, each one `const NAME = <one line of JSON>;`, and `course.js` with `BOOKS`, `LESSON_TITLES` and `DLGMAP`), `tools/applib.py` (how every tool reads and writes them), `assets/strokes.json`, `tools/import_dangdai.py`, `tools/add_characters.py`, `tools/content/`. The schemas are in [architecture.md](architecture.md#key-structures); what is still to import is in [roadmap.md](roadmap.md).

## The dictionary

`assets/dict.txt` is the word list behind the dictionary entries and the Library's search ([architecture.md](architecture.md#the-dictionary)), and what My words fills pinyin and meanings from. It is [CC-CEDICT](https://www.mdbg.net/chinese/dictionary?page=cc-cedict) (CC BY-SA 4.0: free to redistribute with credit, which the add sheet and the README give), reduced by `tools/build_dict.py`:

```bash
# download cedict_1_0_ts_utf-8_mdbg.txt.gz from the page above and unpack it, then
python3 tools/build_dict.py /path/to/cedict.txt     # writes assets/dict.txt; then bump ?v= in DC.url (js/dict.js)
```

- One line per traditional headword of up to eight characters: the everyday reading first, up to three other readings after it. A gloss is at most four short items, without its measure words (since 2026 the source writes them in brackets after a meaning).
- **The pinyin is written the way the course writes it**, and the course is the measure: of the 1,941 course words the dictionary holds it reads 97.8% the way the course does (90.7% before the rules below); `node tools/check.mjs` prints the figure and fails under 97%. The rules, each found by comparing the two syllable by syllable (`taiwan_style()` in the tool):
  - a stated Taiwan reading is used (垃圾 lèsè), and longer words follow it (垃圾車);
  - a character keeps its Taiwan reading inside words (期 qí, 績 jī, 究 jiù, 微 wéi), except four the course does not teach that way (法, 應, 亞, 括);
  - Taiwan's full tone replaces the mainland's neutral one (朋友 péngyǒu, 衣服 yīfú, 回來 huílái), except on particles and suffixes, doubled characters and a few words (意思, 東西);
  - 一 and 不 carry the tone they are spoken with (yíyàng, yìqǐ, búcuò).
- Where the neutral tone hides which of a character's two readings is meant, a table says it (`FULL`, v126: 答應 dāyìng, 思量 sīliáng, 妥當 tuǒdàng), from the Ministry's dictionary, the course or the meaning. The course's own reading always wins for a course word, so these only show in words outside the course.
- Not in it: slang and phrases (沒差), which get pinyin from their parts and no meaning.
- **The most common word is first (v126).** The lines are in the order of 《通用詞頻表》 (the list of [Word levels](#word-levels-and-the-core-1000-v71), read from `~/.cache/zika-levels/freq.xlsx`): 61,147 of the 122,443 words are in it, the others follow in CC-CEDICT's own order. Everything that lists dictionary words keeps the file's order, so nothing in the app works it out.
- **The first line, `#`, is for a search typed in simplified:** 3,275 simplified characters, each with every traditional one it stands for (发 發髮, 里 裡里), taken from the two spellings CC-CEDICT gives of each word.

## Where the content comes from

1. **The publisher's 當代中文 (DangDai) app, installed on Thorne's Mac.** It is the authoritative source. Each downloaded volume is a folder of local files, not just screens:
   - Find the folder with `mdfind -name ".syd" | grep SoyongMebook` → `…/Application Support/SoyongMebook/MBLCECC00N/`.
   - A volume holds five lessons. `MBLCECC002–004` are Book 1 (L1–5, 6–10, 11–15), `005–007` are Book 2, `008–010` are Book 3, and so on.
   - `*-01-03.sqlite` → table `newwords`: `id` (`b02u11_d2v003` = book 2, lesson 11, dialogue 2, item 3), `entry`, `pinyin`, `zhuyin`, `partofspeech`, `explantion` (sic), `category` (Vocabulary / Phrases / Names), `vocorder`. Table `menu` has lesson titles; `chinesecharacter` has radical and stroke count.
   - The volumes of Books 1 and 2 keep dialogue and essay pages as images (`bNNuNN_tNNpNN.png`). In volume 010 (looked at on 31 December 2026) every text is in the `.syd` as HTML, with the lesson's words marked in it, and the only pictures are the lesson scenes, the photos of the culture notes, one chart and three sizes of each character's strokes. Audio is per-syllable MP3.
   - The exercises are in two more tables of the same shape, `*-02-01.sqlite` (traditional) and `*-02-02.sqlite` (simplified). Their listening recordings are sound only.
   - `<ISBN>-01-03.syd` is a text container (UTF-16) holding the lesson texts and the grammar section; the grammar titles are lines like `III. 差一點（就）… almost`. Read it for understanding only.
   - **What came from where:** Books 1–2 and Book 3 Lessons 1–4 (`MBLCECC008`) from the volumes; Lessons 5–8 from the printed book (v79, below), before `009` was downloaded; **Lessons 9–12 from `MBLCECC010` (v106, 31 December 2026)**, which Thorne had downloaded with `009` that day.
   - **What volume 010 needed that the older ones did not** (v106, all in `tools/import_dangdai.py` and `tools/add_characters.py`): a person's name has no part of speech there, so the volume's own category "Names" is what lets such a row through (17 names; each is given its label in `tools/content/course-pos.txt`); four slips of the volume are put right in `TYPOS`, `REWORD` and `RIGHT` (a stray "as" in the meaning of 精彩, 愛林 in small letters, the reading of 隊 as "uì", 20％); a word that begins with its bracket, (台)斤, is written 斤（台斤）, because the app takes what stands before the bracket as the word; three names (愛林, 鄭成功, 蔣介石) are glossed as names, so that they are never asked in writing while names are off.
   - Lessons 5–8, imported from the printed book, were checked against volume 009 afterwards, and Lessons 1–4 against 008 again ([Corrections](#corrections)).
   - **How the `.syd` file is built** (worked out on 31 December 2026, so that a page cannot be missed): from byte 200 a tree of nodes, each with a name (128 bytes, UTF-16LE) and five 32-bit numbers (0x94, type, count, –, size). Type 0 is a folder with `count` children, 4 is text (UTF-16LE), 10 is a file such as a PNG. For each lesson it holds the two texts (`DIALTASC`), one page a grammar point (`GRAM_HTML…gNN`), the culture page in Chinese and English (`CLT_HTML`) and the pictures; read to its last byte, both volumes parse without a gap. The exercises are in the `.sqlite` files.
   - Its folder is only ever read. The bin at the top right of the app deletes a volume.
2. **Zhong Chinese** (app.zhongchinese.com) for cross-checking. The Chrome extension currently blocks that domain for Claude; Thorne has to allow it in the extension's site permissions.
3. **The printed book, from Thorne's own photos (v79, Book 3 Lessons 5–8).** When a volume is not downloaded in the publisher's app, the words come from a text file typed from the book's word lists and checked against photos of its pages. The file is `tools/content/book3_words_L5-8.txt`:
   - a lesson starts with `== B3 L5 | 中文 title | English title`, and each word is one line, `set.number | word | pinyin | part of speech | meaning | simplified` (`1.12` is the twelfth word of 生詞一). The importer refuses a file whose numbers do not run from 1 without a gap in each set, whose pinyin does not have one syllable for each character, or whose word has neither a part of speech nor a name's gloss.
   - The photos stay in his iCloud Drive and are never moved, renamed or put in the repository. The tools read JPEG copies kept outside it, in `~/.cache/zika-book3/photos/` (made with `sips -s format jpeg`; 102 pages for Lessons 5–8).
   - **The page wins.** Every entry of the four lessons was read against its page on 25 December 2026 (number, word, pinyin, part of speech, meaning); nine glosses and one simplified form were corrected in the file, and its three header lines say so. The simplified column is not printed in the book, so it is checked only for length. The book's one misprint ("happyiness" for 幸福) is not copied.
   - When the publisher's volume is downloaded later, `python3 tools/import_dangdai.py --book 3 --volume "$V" --words FILE --compare` lists every difference between the two and writes nothing. A lesson is imported from one source only: the importer refuses a lesson that both sources offer.

When the sources differ, the order is: his teacher, the publisher's app, the printed book. Each difference is written down ([Corrections](#corrections)).

The app's Books 1–2 word list has been checked against the publisher's table: 1,228 entries on both sides, same order, pinyin identical apart from nine cosmetic differences.

## What may be copied

Word lists and their metadata (pinyin, part of speech, a short gloss, which dialogue a word belongs to) go into the app. **The textbook's dialogues, essays and example sentences do not** — this repository is public and those texts are the publisher's. Read them to learn how the vocabulary and grammar are used, then write original sentences and short essays that use the same words and patterns. That is also what Thorne asked for: new short essays built from each lesson's vocabulary and grammar.

## Steps (as done for Book 3, Lessons 1–4, from the publisher's app)

```bash
V="…/SoyongMebook/MBLCECC009"
# 1. write tools/content/book3_grammar.py entries for the new lessons (original explanations and sentences)
python3 tools/import_dangdai.py --book 3 --volume "$V"     # words, titles, BOOKS, DLGMAP, grammar
python3 tools/add_characters.py --volume "$V"               # strokes.json, radicals.json + COMPONENTS
# 2. bump ?v= on strokes.json and radicals.json (js/chars.js, sw.js), APP_VERSION and VERSION; then node tools/stamp.mjs
node tools/check.mjs
```

From the printed book (as done for Book 3, Lessons 5–8, v79):

```bash
# 1. write the lessons' entries in tools/content/book3_grammar.py; python3 tools/check_grammar.py checks them
#    (a draft in text can be checked and turned into P(…) lines: --draft FILE, then --draft FILE --emit)
python3 tools/import_dangdai.py --book 3 --words tools/content/book3_words_L5-8.txt   # --dry-run first
python3 tools/add_characters.py                              # strokes and parts for every character new to WORDS
python3 tools/import_levels.py --write                       # the new words' TBCL levels; the Core 1000's gap shrinks
python3 tools/check_categories.py --write; python3 tools/check_classwords.py --write; python3 tools/check_notion.py --write
python3 tools/check_sentences.py --write; python3 tools/check_usage.py --write
# 2. bump ?v= on strokes.json and radicals.json (js/chars.js, sw.js), APP_VERSION and VERSION; node tools/stamp.mjs; node tools/check.mjs
```

What each of these had to learn for a second source:

- **The importer** (`--words`, repeatable, with or without `--volume`) appends the words with new ids, in the book's order, and writes the titles, `BOOKS` and `DLGMAP` as it does for a volume. Since v79 it installs the book's grammar from `book<N>_grammar.py` on every run, for every lesson of the book the app holds, and stops if a lesson would lose a point: the file is the only source of a Book 3 grammar card.
- **`add_characters.py`** takes a character's reading from the volume's table when there is one, then from the first course word that holds the character, then from the dictionary; it prints the characters it added and those it could not break into parts (之, 印 and 於 in Lessons 5–8).
- **`check_grammar.py`** (new) holds every Book 3 grammar card to the rules the importer never checked: each sentence uses only characters met by that lesson, holds one of the point's target strings, ends in 。？ or ！, has English and one pinyin syllable for each character; and it lists the sentences whose pinyin is not the course's reading, to be looked at.
- **`check_sentences.py`**: a word that joins the course stops being a Core 1000 gap word, and its sentences in `tools/content/sentences/core-*.txt` no longer have a home. They are left out with one line of report (177 sentences of 59 words at v79) and stay in their files; each lesson's own sentence file takes them over ([roadmap.md](roadmap.md)).
- **A word with no character to write** (EMBA, Lesson 8) is a course word like any other in the Library and the dictionary, and is in no 聽寫 set, drill of writing or rehearsal (`tmSkips`, [term-system.md](term-system.md)). **X分之Y** is written 分之; its pinyin keeps the two letters.

What the importer does by hand, for reference:

1. Add the book to `BOOKS` (use the real lesson count from the app's `menu` tables).
2. Append words to `WORDS` with new ids continuing from the current maximum, in `vocorder`. Never interleave: snapshots are positional.
3. Add `LESSON_TITLES`, the lesson's `DLGMAP` string (from the `_d1` / `_d2` part of each id; later books pair a dialogue with an essay), and `GRAMMAR` entries with original example sentences.
4. Add any new characters to `assets/strokes.json`, `assets/radicals.json` ([the strokes](#the-strokes-v91)) and `COMPONENTS`.
5. Make the new words' clips and ship the pack under a new file name ([voice.md](voice.md)).
6. `node tools/check.mjs` reports any lesson without words, character without strokes, or word without a clip.

## What a grammar card has beside its own two sentences (v113)

`tools/content/grammar_more.txt` holds, by point id: `ov:` (the overlap with an earlier point), `fw:` (on the earlier card, the line pointing forward), `u:` / `n:` / `q:` / `m:` (sentences: everyday, negative, question, with an earlier pattern and its id) and `t:` (more words the card may blank). `import_dangdai.py` puts it into `data/grammar.js` with the cards, `check_grammar.py` checks it under the cards' own rules.

- **Six a point for Book 3 Lessons 1 to 8**: the two in `book3_grammar.py` and four here. Written by one session, then all 248 read by a second reader that had not written them (as a teacher in Taipei would; a model, not a person): 24 changed. His own reading and his teacher's are still open (`~/Desktop/zika-grammar-to-check-L1-8.txt`).
- **Held against the book by script**: no new sentence shares seven characters in a row with volumes 3-1 and 3-2, but for the pattern itself.
- **The cards of Books 1 and 2** have their overlap in `data/grammar.js`; only their `fw` line comes from this file, and the importer changes nothing else on them.
- **A word page may carry `台灣:`**, what the word brings with it in Taiwan, told in our own words.

## Corrections

Lessons that are already in, held against their source again (Book 3 Lessons 1–8 against volumes 3-1 and 3-2, from v111 on).

```bash
python3 tools/import_dangdai.py --book 3 --volume "$V" --check           # every word of the source beside the app's own; writes nothing
python3 tools/fix_words.py tools/content/book3_fixes_L1-8.txt            # what the decided lines would change; --write does it
```

- **`tools/content/book3_fixes_L1-8.txt` (Books 1 and 2: `book12_fixes.txt`) is where a word is corrected**, one line a decision: word id, field, old, new, why. A line whose old and new are the same was looked at and kept; `--check` then leaves it out (`--all` shows it). `data/words.js` is never edited by hand for this.
- **The script can be run again at any time**, after a rebase or a new import. It leaves a word alone that already holds the new value, and stops at one that holds neither the old nor the new. No id changes, no word moves, none is added or taken out.
- **After a correction, everything built from the words is made again.** A changed grammar card reaches `data/grammar.js` through `check_grammar.py` and then `import_dangdai.py --book 3 --words tools/content/book3_words_L5-8.txt` (it rewrites the cards and leaves the words of lessons already in alone); a changed word goes in with `fix_words.py … --write`. Then run every checker with `--write` (`check_sentences`, `check_pairs`, `check_usage`, `check_listening`, `check_reading`, `import_levels`, `check_categories`, `check_classwords`, `check_notion`), then `node tools/stamp.mjs`.
- **Kate's clips are found by the exact line** ([voice.md](voice.md)): a changed sentence is said by the device's voice until she has read the new one, so a spoken line is changed only when it is wrong.
- **A grammar card is held to the book's own account of the point**: its function, structures, negative, question and usage notes. The card says it in our words with our examples. A trap may not be stricter than the book without saying so.
- **…不說 (6.2), v114.** The book gives it for complaints only and marks it wrong with good things. It is said of good things in Taipei all the same, so the card and the pair say "mostly", and the trap says what to write in a test.

## The strokes (v91)

He is graded on writing in Taiwan, and until v90 the app showed mainland China's strokes (Make Me a Hanzi, through Hanzi Writer): 112 of the course's characters had another number of strokes, and more had another order (成 馬 必 出 重 情 動 感 花 迎).

- **`assets/strokes.json`** (1,269 characters since v106) is now the Ministry of Education's own data, 《國字標準字體筆順學習網》 (https://stroke-order.learningweb.moe.edu.tw/), taken from the npm package `taiwan-strokes` 1.0.0, which holds it in Hanzi Writer's format: 1,151 characters, with 嚐, 汙 and 崁, which had no strokes before. **曬 is not in it** and keeps the mainland data it had (its strokes are the same in number).
- **The licence is CC BY-NC-ND 3.0 TW: credit, no paid use, no changes.** The characters are copied byte for byte in content, and nothing is ever added to them in the file (the release check fails on a `radStrokes` in it). The credit is in Settings → About and the README. What it means for other users is in [multi-user.md](multi-user.md#where-it-stands).
- **`assets/radicals.json`** is ours: for each character, which of those strokes are its radical, so that the radical keeps its colour (Thorne, 26 December 2026: "I feel like colored radicals are fine"). `tools/radicals.py` works it out by laying each character over the same one in `hanzi-writer-data`, which marks the radical, and pairing the strokes; 1,008 characters had one at v91, against 750 before; 1,114 of 1,269 at v106. A character that is its own radical, or whose radical is not marked there, stays in one colour. `js/chars.js` puts the two together in memory.
- **A character outside the course** gets its strokes from the same package on jsDelivr, and none when it is not there: mainland order never comes back as a stand-in.
- **The shapes are the Ministry's 楷書, written with a brush**, and the font on the card is a printed one. Forty common characters laid beside Noto Sans TC (26 December) have the same parts in the same places; what a learner may notice is only the hand: 辶 with its turn (近 這 過), 艹 as four strokes with a gap (花), 說 and 內 with a drawn first stroke, 食 and 飯 with a slanting roof. The font on his own devices, PingFang TC, is not in the cloud and was not compared.
- **More strokes than before:** 艹 is four (花 7 → 8), 辶 is four (近 7 → 8), 阝 is three on either side (都 院), and 及 建 瓶 殺 畢 have one more each. **Fewer:** 充 棄 流 為 統 育 have one less.

## Stories (短文, v43; the longer pieces, v130)

Original texts to read for each lesson, shown by the `story` drill mode (functions prefixed `rd`, `js/stories.js`). Thorne asked for new texts in different settings built from each lesson's vocabulary and grammar; they are written for the app, never copied from the textbook.

**Two kinds, one list a lesson.** What he has read is kept by place in the lesson's list (`S.read['35:1']`, a count), so the order never changes and new texts only ever go at the end.

- **The short stories (v43 to v110)**: two a lesson of Book 3, one paragraph each, 141 to 220 characters. Source: `tools/content/reading_passages.py`, `R[(book, lesson)] = [{t, en, zh, tr}]`. They stay byte for byte as they are, as warm-ups.
- **The longer pieces (v130, [prompt 21](prompts/21-four-readings-a-lesson.md))**: four a lesson of Book 3 and five a lesson of Book 2, three to six paragraphs, which together hold **every word** and **every pattern** of the lesson. Source: one file a lesson, `tools/content/readings/B3-L05.txt`; `00-format.txt` beside it says how a file is written, `00-cast.txt` who the five people are that come back through Books 2 and 3. A piece carries its kind (story, essay, message, letter, post, review, diary, article, notice, scene, …), its paragraphs in Chinese and English, the patterns in it with the exact words where each stands (`g:`), the places of words the tool cannot find by itself (`w:`), what a tap says where the word list is wrong (`tap:`), two questions with four choices (`q:`) and a line that asks him to say something of his own with one pattern (`turn:`). How they are written and read: [writers-briefs.md](writers-briefs.md#stories).

**The rules `python3 tools/check_reading.py` enforces** (`--write` installs into `data/readings.js`; `--brief 3.5` prints what a writer needs; `--taps 3.5` what every tap says; `--only 3.5` one lesson; `--file` a draft anywhere; `--out` what would be installed, to look at a draft in the app):

- Only characters that appear in some word up to the text's lesson (numerals are free). No exceptions.
- Length: Book 2 Lessons 1 to 5, 220 to 320 characters; Book 2 Lessons 6 to 15, 280 to 400; Book 3, 350 to 500. Three to six paragraphs, the same number in Chinese and in English.
- A lesson has a story, an essay, one text that one really reads (a message, letter, post, review, diary, article or notice) and a free choice, and no kind twice; Book 2 also a scene carried by talk.
- Every word of the lesson is in at least one of the longer pieces, and at least half are in two. The textbook's people and the people of history are no words to read (`PEOPLE` in the tool); places, 五月天 and the like are.
- **Words are counted as the app cuts the text, not by looking for the characters** (`tools/rdseg.mjs` runs `rdSegment` out of `js/stories.js` itself): 下, 過 and 整 stand inside many other words. A word of one character, a word written like another one (種 zhǒng, 種 zhòng) and a verb that comes apart (幫他的忙) count only where a `w:` line names the place, and a teacher confirms it. Two words of a lesson written and read alike (亂 the adverb, 亂 the state verb) are told apart by a third field on that line (`| Vs`), and a word with a letter in it (X分之Y) is counted where the brackets hold what is said in its place (`w: X分之Y | 超過[百分之五]`). **The app is told the same places** (v130, `lw` in a passage: `[start, word id]` the word that stands there and no other, `[start, '']` none of the lesson's): such a word is underlined, listed and offered for the hard list only where a `w:` line names it. Where it stands under a `tap:` line and is not named, another sense is meant (我叫方小雨, 開分店) and `--taps` marks the place ☆: the editor reads every ☆ of a lesson and names the ones that are the lesson's word after all (芒果占第二位). Where it stands with no line at all the word list speaks; if that would be two readings (種 zhòng, zhǒng) the checker stops and asks for a `w:` or a `tap:` line. **A word that stands split is the lesson's word at each of its parts** (fourth reading): for a `w:` line with two brackets the checker puts every part that is a piece of its own in `lw` (受 and 歡迎 in 很受年輕人歡迎; 化了妝 where a `tap:` line holds it whole; 百分之五 for X分之Y), so the app underlines it, says its lesson and offers the word for the hard list. Not a half that is a word of the lesson by itself (傷 in 受了傷 stays 傷), and not a piece that is less than its half (不 in 貨比三家不吃虧). `--taps` shows them with ★ and the word in brackets.
- Every pattern of the lesson is in at least two pieces, and a piece has at least four patterns of earlier lessons; the words given for a pattern must stand in the text.
- Two questions a piece, four different choices, one right; the questions use only the lesson's characters too.

**What a tap says (v108).** The app cuts a text into the longest words met by its lesson and shows the word list's meaning, which is often not the one meant in that place (開 "to drive" in 開店), or a word is cut in two (加班). A line names the piece in its words, its reading and its meaning there; the tool checks that it stands in the text, that no two overlap and that there is a syllable for each character, and puts it in the passage as `own`. The whole piece gets a link to its entry when the dictionary has it with that reading; a fourth field takes that away (`no entry`: the word written so is another one, 一家 "the whole family") or the speaker (`no voice`: the device's voice reads it another way, 得看). **A line on a word an earlier lesson teaches, in that lesson's sense, names the lesson** in the fourth field (`tap: 五[分] | fēn | point, mark | word B3 L1`; `word B3 L1 N` when that lesson has two written so): the card then ends "· here · B3 L1" and the word can go on the hard list. Without it a course word under a line was nobody's word (分 "marks" four times in the Lesson 5 review). The editor looks for such lines when a lesson's tap lines are in: a line exactly on a word of an earlier Book 3 lesson, meaning what that lesson taught.

- For the short stories the lines are in `tools/content/story-words.txt` under `## B3 L9 title` (Lessons 9 on have them, 1 to 8 not yet).
- For the longer pieces they are `tap:` lines under the piece in the lesson's own file.
- A piece of two characters or more that means the same wherever it stands (早就, 看到, 上面, the names of the people who come back) is written once, under `## everywhere` at the end of `story-words.txt`. It is used in the longer pieces only, where it stands on the app's own word boundaries, where no `tap:` line of the piece covers the place, never around a word of the piece's own lesson, and never on a word the course has taught by that lesson with the same reading (兒子 is an everyday word in Lesson 5 and a word of Lesson 8: from there on the word list says it, with its lesson, and it can go on the hard list). A line may use brackets there too (`[上]個星期`).
- Read every tap of a new text before it goes in (`--taps`). Two releases were stopped over wrong taps.
- **A lesson is installed only when its file says `# status: ready`** under its first line. The editor writes that line when the three readings are done; until then the checker reads the file only when it is asked for by name (`--only 3.6`, `--taps 3.6`), so a lesson still being written never stops another from being installed.

**In the app:** the list opens on the next piece of his lesson with one button, Read; a text is paragraphs, each with its ▶ and its English; the answer to a tap stays at the foot of the screen; Grammar colours the places of the patterns; at the end two questions, a line of his own to say, and the words he tapped, none of which goes on the hard list until he presses the button ([feature-map.md](feature-map.md#stories-and-phrases-walked)). `data/readings.js` is loaded when the screen is first opened, as `data/sentences.js` is.

**Two words written alike:** a text cannot say which it means (種 zhǒng or zhòng), and carries no pinyin. The app shows the word of the text's own lesson first and, when the readings differ, one word for each reading (`rdSegment`, v81). Where a `tap:` line gives the reading of another course word written the same (兩種 zhǒng in the lesson that teaches 種 zhòng "to plant"), the place is that other word: it is not underlined as the lesson's and does not count as one (v130). `▶` reads a sentence at a time: in Kate's voice when she has every sentence of what is asked for (of the two short stories of Lesson 5, 網路塞車了; her pack lacks one line of the other), else in the device's voice, which reads as it will.

**Nobody native has read any of it.** The writers' and readers' doubts are in `~/Desktop/zika-stories-to-check.txt`, by lesson, the worst first.

## Usage phrases (用法)

For each word, a few short collocations and then one or two short sentences, so a word is learned with the company it keeps (搬 → 搬東西, 搬到台北, 搬出去, 我下個月要搬到學校附近。). Thorne asked for these in November 2026: first Book 2 Lessons 6–15 (v50), then every lesson, a lesson picker for practising them, and a sentence on every write card (v51).

- **Source of truth:** the `.txt` files in `tools/content/usage/`, one per run of lessons (`b1-l01-03.txt` …), read in name order. One line per word: `詞: 中文 = English | 中文 = English`; sections are `== 2.6` (book.lesson). `00-format.txt` there describes the format. Written for the app, never copied from the textbook.
- **The rules,** enforced by `python3 tools/check_usage.py`: a phrase uses only characters met by the end of its word's lesson (numerals allowed); it contains its headword (for a separable verb, the characters in order: 潛過水); every word of a covered lesson has at least two phrases and at least one full sentence (ending 。？！), people's names excepted. `--write` installs them into the `const USAGE = …;` line of `data/usage.js`. `--words 2.6` lists a lesson's words and the characters it may use; `--file PATH` checks one file; `--show 2.6` prints a lesson with its pinyin for proofreading; `--review` lists every place a reading had to be chosen.
- **Pinyin is generated, not typed.** A phrase is cut into the longest words `WORDS` knows and each keeps the publisher's reading and spacing; a character standing alone takes the reading it has in `WORDS`; standalone 一 and 不 get their tone change; 了 after 不 or 得 is liǎo. Where a character has several readings the default is in `DEFAULT` in the tool, and the phrase can force one in place: `你得(děi)去`, `長(zhǎng)大`, `睡不著(zháo)`, `熱情地(de)`, `陳(Chén)先生`. Everyday words the course never lists (台灣, 電腦, 醫院) are in `EXTRA` so they are written as one word; add to it when `--show` prints a common word as separate syllables. After adding phrases, read the `--review` list. A release that adds lessons therefore respaces older lines wherever a new word now covers them (v79: tīng huà became tīnghuà, and xiǎoshíhòu became xiǎo shíhòu, as the book prints 小時候); the characters and the English do not change.
- **Writing them:** three to five per word (two or three in the first lessons of Book 1, where few characters exist); collocations first, shortest first; sentences last and short. Use the word in the sense the lesson teaches (the gloss in `WORDS`), plus a second very common sense where there is one (酸: 我的腿很酸). The checker's list of unknown characters is the guide to rewording. Several lessons can be written at once, one writer per file, each checking with `--file`.
- **In the app** (`js/usage.js`, `us*`):
  - `usBlock(w)` puts a sentence and two phrases on the answer side of a review card (sentence first; the rest one tap away), and all of them in the Brain's word detail (`usBlock(w,true)`). Since v81 a third argument sets how many it shows; the day's set on the iPad on its side uses it to show fewer, or since v107 none and one line that opens them, when the answer would not fit (`tmSitFit`, [feature-map.md](feature-map.md)). A phrase is spoken by the system voice when tapped (the packs hold words, not phrases). `S.settings.usageCards === false` turns the list off.
  - `usHint(w)` (off unless `S.settings.usageHint === true`) shows the sentence with the word left blank on the question side of a write card.
  - The 用法 drill opens on a start screen: pick the book and lesson, then a 12-phrase quiz, the whole lesson, or *Browse the phrases* (every word of the lesson with all its phrases). The hard list and the words due now can be quizzed too. A question gives the English and the phrase with the word blanked. `S.us[wordId] = [right, missed, last answer 1/0]` orders the quiz (never asked first, then missed last time) and draws the lesson's progress bar; a miss changes nothing else, and the finish screen offers to put the missed words on the hard list.
- **Coverage:** every lesson of Books 1–3 that the app holds. `node tools/check.mjs` prints the totals.
- **Who wrote them:** Claude, lesson by lesson; nobody who speaks Mandarin natively has reviewed them. If Thorne or a teacher flags a phrase, fix it in the source file and rerun `--write`.

## Questions that test a grammar rule (v115)

What "Drill this lesson" asks ([prompts/17-grammar-that-sticks.md](archive/prompts/17-grammar-that-sticks.md), release A). Before it, the wrong choices were put together by the app (random words, the sentence shuffled), and could be told by eye. Now every question is written, and asks whether what has to be true **is** true.

- **The source is `tools/content/gramq/`**: a file a lesson of Book 3 and `B1-B2.txt` for the older patterns they compete with. `00-format.txt` is the format and says what makes a question good. Nothing else has to change for a new one.
- **For each pattern:** `cond`, what has to be true before it can be said, in one plain line (also on the pattern's card, and under every answer); `miss` (v117), the same turned round in a few words, for the line at the top of his mistakes ("只好 when there was a choice · 3 times"); `yes` and `no`, a situation in English and a sentence, with the reason, and for a no what to say there instead; `say`, a situation and two good sentences. The third kind of question, which of two patterns fits, is not written here: it is the pairs of `pairs.txt` (below) that the pattern is in.
- **A no is good Chinese in the wrong situation**, never broken Chinese. The best questions use the same sentence twice, a yes in one situation and a no in the other: then the sentence tells him nothing. The app never asks both in one round.
- **`python3 tools/check_gramq.py`** holds every pattern of Book 3 to: a condition; at least two yes and two no (six together when it has no rival), at least two "say it", eight questions in all with its pairs; nothing in a sentence from a later lesson; the pattern really in the sentence; no sentence twice, none that its card shows; no reason that says the other way is right too; no grammar jargon, no mainland word. `--list` prints everything with its pinyin, `--blind FILE` the sentences alone, `--write` installs `data/gramq.js`.
- **His class teacher is the authority** on the conditions she has given (the table in prompt 17). Nothing is asked about 我恐怕…, where she said no once and allowed one the next day; nor is 只好 asked in front of the person (只好我去), which she corrected (只好我買 → 我只好買): three sentences of the pair 不得不／只好 that taught it were replaced.
- **Read twice by others than the writers** (1 January 2027): every line as a Taiwanese teacher would, and by one who tried to answer them without knowing the rule. About 330 lines changed. Then 120 questions drawn by chance were played as Thorne would: one more could be answered by reading alone, and was replaced. Nobody who grew up with the language has read them yet; if Thorne's teacher says otherwise about a line, the file is changed and `--write` run again.
- **The older patterns without questions of their own** (Books 1 and 2, all but 27) are asked only as "say it", with the whole sentences on their card that hold the pattern (`gqAskable` in `js/gramquiz.js`).
- **A brief for writing more** is in [writers-briefs.md](writers-briefs.md).

## Which pattern? (句型, v66)

**How long a test may be** (v107, scenario `pair-fit`): after an answer "Next" is in sight at 1180 × 796 without scrolling, for every sentence of every pair. That leaves four lines for the test (some 230 letters), two when the pair has three choices, one line for each side, and two for the reason. "Next" itself is held at the foot of the screen, so what a longer test costs is that the end of the explanation is under it: since v121 the scenario allows none of it there, and half a line of "Ask Claude".

Pairs of patterns that both look as if they fit, each with the one-line test that decides between them. The drill shows a sentence with a blank and its English, and the pair as the choices; the answer side gives the right word, why, the test, and the same frame with each choice used correctly.

- **The source is `tools/content/pairs.txt`**; its first lines describe the format. A pair is added there and nowhere else: no code changes.
- **`python3 tools/check_pairs.py`** checks it, **`--list`** prints every sentence with its answer filled in to read through, and **`--write`** installs it as `PAIRS` in `data/pairs.js`.
- **What the tool enforces**: every character is one the course teaches; a sentence is asked only from the lesson by which all its characters have been met (worked out by the tool and stored with the sentence), and never before the pair's own lesson; at least four of a pair's sentences can be asked at the pair's own lesson; one blank, an answer among two to four choices (the keys 1 to 4 choose), every choice the answer somewhere and with a side-by-side line; a side-by-side line uses only characters met by the pair's own lesson, since it is shown with every answer; no sentence that turns into another of the file's sentences when a wrong choice is put in.
- **What only a reader can check**: that for the meaning the English gives, one choice is right and the others are wrong. The English is on the question side for exactly this reason (他十點___來 takes 就 or 才; "He didn't come until ten" takes one). Write it so that it says which.
- **Whose they are**: the first eighteen pairs and their tests are Thorne's, from teacher-checked notes (21 November 2026). The other seven, and the older sentences of six of the eighteen, were the "Which one?" drill's list in the code until v65; they were carried over with their keys, so the tallies in `S.cf` still belong to them. Two things were changed to fit the rules: the old 因果 family offered four words, and its 要不然 and 如果 sentences are now a pair of their own (要不然／如果); the old 比較 family offered five, and its one 一樣 sentence went, since 跟…一樣／像…一樣 is a pair. Five of those older sentences used characters the course does not teach (抽菸, 聰明 and others) and were reworded.
- **A pair's key never changes** once it has shipped: the tally is kept under it.
- **Pick-type sentences** (`pick:`) ask for the whole sentence instead of a word, for word order: where 了 goes, and time-when against duration.
- Wording follows the course: Taiwan usage, plain English, no linguistics terms beyond the course's own (Vs).
- **Book 3 Lessons 1–4 (v72):** eleven pairs written from those lessons (的時候／的話, 不管／雖然, 差一點／好不容易, V成／V到, 一般／一般來說, 原來／難怪, 幾乎／差一點, 再…也／不管…都, 說／談, 而是／而且, 從來／一直), under a note in the file that they are not yet read by Thorne or his teacher; the list for that reading is `~/Desktop/zika-pairs-to-check.txt`.
- **Book 3 Lesson 6 (v81):** four more (因為…才／因為…所以, …不說，也／不但…還, 一方面／一邊, 再加上／再說), 39 sentences; their list is `~/Desktop/zika-pairs-to-check-L6.txt`. 一方面／一邊 is asked with whole sentences to pick from, because both patterns are said twice and a blank beside the other half gives the answer away. …不說 and 不但…還 are asked by their place alone, because 不說 is said of good things too in Taipei, though the book marks that wrong (v114).
- **Book 3 Lesson 7 (v82):** three more (亂／隨便, 就算／雖然, 就算／不管), 35 sentences, all blanks; their list is `~/Desktop/zika-pairs-to-check-L7.txt`. 亂／隨便 asks nothing after 不能／別／不要, where both are said; 就算 granting a fact (就算他是你哥哥，也…) is not asked, because 雖然…也 is not impossible there; 就算／不管 turns on the question form with 都 against one case with 也, as the cards teach it and as speech does not always keep it.
- **Book 3 Lesson 5 (v80):** five more (想出來／想起來, V掉／V走, 不如／沒有…那麼, 既然／因為, 再不／再…也), under their own note; their list is `~/Desktop/zika-pairs-to-check-L5.txt`. 不如／沒有…那麼 is the weakest: the card says the two say the same, so its sentences are built so that only one fits (不如 with nothing after B; 沒有 with 那麼 and a bad quality).


## Word levels and the Core 1000 (v71)

Every course word carries Taiwan's official level, so the app can show where it stands against the TOCFL test, and the words of the first three levels that the course does not teach (the **gap words**) can come in through My words.

- **The lists.** 《TBCL華語文詞表2026修訂版》 (13,290 words, levels 1 to 7) and 《通用詞頻表》 (frequency ranks), both from 國家教育研究院 at https://coct.naer.edu.tw/page.jsp?ID=41 under **CC BY 4.0**: they may be shipped with credit, and the credit is in Settings → About and the README. The TOCFL is built on TBCL from 2027, so TBCL is the level the app shows. 《華語八千詞表》 (華測會, tocfl.edu.tw) comes with **no licence**, so only its band number per course word is kept; the list itself is not shipped and My words take TBCL only ([decisions.md](decisions.md), 11 December 2026).
- **Where they are kept.** Downloaded by hand into `~/.cache/zika-levels/` (`tbcl2026.xlsx`, `freq.xlsx`, `8000.xlsx`), outside the repository. `python3 tools/import_levels.py` reports, `--md` prints the tables below, `--write` writes `data/levels.js` (`LEVELS`). The tool reads the spreadsheets with Python's standard library alone; its header describes the file it writes.
- **The rules.** A form is a word as written without the homograph number (筆1 → 筆); "爸爸／爸" is two forms and the variant column adds more; a course word "故宮博物院（故宮）" is two forms, "忘（了）" is 忘了 and 忘; a form ending in 兒 also matches it without (一會兒 ↔ 一會); a word listed twice takes its lowest level; a course word found in neither list is **class only**. A course word not in the main list may take its level from the list's appendices (附錄一, 附錄二: names, places, set phrases).
- **The Core 1000** is TBCL levels 1 to 3: 1,269 words (why, rather than 八千詞 入門 + 基礎: [decisions.md](decisions.md), 11 December 2026). A gap word's reading is the list's, checked against `assets/dict.txt`; where the two differ (78 words) the list's Taiwan reading is kept (血 xiě). Its meaning is hand-written in `tools/content/core-glosses.txt` (`forms | pinyin | meaning`, one line for each of the 488 gap words, the everyday sense first: 裡 "in, inside", 月 "month; moon"); the importer reports any gap word without one, and only then falls back on the first gloss `dict.txt` gives for that reading. After changing the file: `python3 tools/import_levels.py --write`.

What the import found (11 December 2026). The third column counts course words, and several course words can share one list entry (的 is three course words), so it can be more than the entries matched: at level 1, 399 course words match 326 of the 400 entries, which leaves 74 gap words.

| TBCL level | Words in the list | Course words at this level | Gap words (no course word) |
|---|---|---|---|
| 1 | 400 | 399 | 74 |
| 2 | 402 | 267 | 148 |
| 3 | 467 | 216 | 266 |
| 4 | 1440 | 231 | 1205 |
| 5 | 2642 | 65 | 2572 |
| 6 | 3854 | 11 | 3835 |
| 7 | 4085 | 5 | 4078 |
| all | 13290 | 1194 | 12178 |

| Book | Course words | In the TBCL list | Class only (TBCL) |
|---|---|---|---|
| 1 | 569 | 469 | 100 |
| 2 | 659 | 532 | 127 |
| 3 | 250 | 193 | 57 |

Of the 1,478 course words, 1,194 have a TBCL level (35 of them from an appendix), 1,113 have a 八千詞 band, and 259 are in neither list. Of the Core 1000, 781 are course words and 488 are gap words.

## Categories (v71)

Kinds of word (function words, measure words, time words, eating out …) across the course, the Core 1000 and My words. A category is a tag, never a copy: it names course word ids, places in the TBCL list for gap words, and the forms it lists, by which the app finds the learner's own words.

- **The source is `tools/content/categories.txt`**; its first lines describe the format (`## Name`, then `words:` and `pos:` lines). A category is added or changed there and nowhere else.
- **`python3 tools/check_categories.py`** reports what each category holds and every listed word neither the course nor the Core 1000 has (it stays, for My words to fill); **`--write`** installs it as `CATEGORIES` in `data/categories.js`. It needs `data/levels.js` first.
- **A category's key never changes** once it has shipped: it is written from the name, so to rename one, give it its old key on a `key:` line.
- **Golf** is empty on purpose: Thorne fills it from My words, by putting words under a My words topic called Golf (any category shows the My words under a topic of its own name).

## Sentences and word pages (v72)

Original sentences around every word and grammar point, for 句子 Sentences (five drills), the dictionary's word pages and the pattern cards in Grammar. Written at build time from each lesson's vocabulary; nothing is generated in the app.

- **The sources** are `tools/content/sentences/` and `tools/content/wordpages/`; each folder's `00-format.txt` describes its lines. A sentence: `Chinese | pinyin | English | target | grammar id | other way`. A file is a lesson (`# lesson: B3 L1`) or the Core 1000 (`# core`). The trap of each grammar point is one line of `sentences/traps.txt`. A word page: `## 清楚` (or `## 分 | w1246`, `## 當 | dàng` where two words are written alike; a lesson's file means that lesson's word), then `搭配:` chunks and `比一比: other word | the test`.
- **`python3 tools/check_sentences.py`** checks everything and reports the counts; `--fill FILE` writes the course's pinyin into empty pinyin columns; `--list` prints every sentence numbered (with its other way) for a native speaker; `--write` installs `data/sentences.js`.
- **The other right orders** (v123) are in `tools/content/orders.txt`, one line a sentence: `the sentence | another order | another`; a sentence alone was read and has none. `--unread` lists the sentences of 3 to 12 words nobody has read, above all new class sentences: write their line (what a teacher in Taipei would tick without a word; when in doubt, not), have a second reader judge it, then `--write`. A sentence whose text changes loses its line, and the tool says so.
- **A word listed twice in one lesson** (Book 3 Lesson 7: 亂 the adverb, w1629, and 亂 the state verb, w1677): a plain target is the first of the two; the second is named by its id in the target column (`亂 w1677`), as a word page names it in its heading (`## 亂 | w1677`). The usage file gives it two lines, in the lesson's order.
- **一 and 不 inside a Core 1000 word are written as they are said** (v82): the official list writes the dictionary tone (一半 yībàn, 不見了 bùjiànle), the course writes what is said (一樣 yíyàng), and the pinyin of a sentence or of a listening line is the course's. `said_tones` in `tools/check_usage.py`, used by the sentence and the listening tools, changes four words (一半, 一塊, 一切, 不見了) and with them 23 sentence entries (19 sentences and four other ways) and ten listening lines that v72 to v81 showed with the dictionary tone. 一 before 兩 is yì (一兩分鐘 yìliǎng fēnzhōng), in a word of the list and standing alone.
- **What the tool enforces:** only characters met by the sentence's lesson (numerals exempt; a Core 1000 sentence: the course's characters and its own word's); the target really in it (a separable verb may be split; a grammar sentence's target is its pattern, pieces in order); the pinyin equals the course's reading, and no character without one (force a reading in place: 得(děi)); no wording `check_register.py` flags; no sentence twice; English present; three sentences a word, one short (6–10 characters), one middle (10–16), one long (16–24, two clauses); eight a grammar point; a trap for every grammar point of a covered lesson; 搭配 chunks that hold the word and use taught characters.
- **What only a reader can check:** that a person in Taipei would say it. `~/Desktop/zika-sentences-to-check.txt` lists all of them; a sentence he marks is removed, not argued with. The writers' own doubts were noted when they were written (already-formal words such as 已, 所, 房屋; 早點 as breakfast; 地鐵 left out because the register check flags it).
- **Since v110 (1 January 2027):** 4,492 sentences, 828 word pages, 65 pairs (610 sentences), 9,697 usage phrases for 2,054 words, 24 stories: Lesson 9 added 266, 70, three (36), 346 for 70, and 2; Lesson 10 (v108) 249, 67, three (36), 334 for 67, and 2; Lesson 11 (v109) 297, 83, three (34), 410 for 83, and 2; Lesson 12 (v110) 300, 84, five (60), 417 for 84, and 2.
- **Since v83 (26 December 2026):** 3,473 sentences, 524 word pages, 51 pairs (444 sentences), 8,190 usage phrases for 1,750 words, 16 stories: Lesson 8 added 316, 83, 3 (36), 411 for 84, and 2.
- **Read again on 26 December 2026 (v85):** two reviewers who had written none of it read Lessons 5 to 8 (sentences, phrases, pairs, stories, listening) without seeing each other's notes: 36 and 54 findings, most of the clear ones shared. A script then compared every reading in the app (12,457 lines) with the dictionary, word by word. Corrected: five wrong English patterns (寧可…也要 was "so long as"), six sentences, four listening lines, one story, four pairs, and the readings 底下 dǐxià, 做生意 zuò shēngyì, 著急 zhāojí, 待 dāi, 差 chā; place names joined with a capital (臺北 Táiběi, 高雄 Gāoxióng); a second sentence in a line starts with a capital. The 40 doubts left are in `~/Desktop/zika-ask-teacher.txt`. The long lists on the Desktop were made before this and still show the old wording of the corrected lines.
- **A frame, X分之Y** (v83): its letters stand for what is put in. `frame_of` in `tools/check_usage.py` gives 分之, which is what a phrase, a sentence or a chunk of it must hold; 之 reads zhī and 一 after 之 is yī.
- **58 everyday words are read as one word** (v83, `EXTRA` in `tools/check_usage.py`: 設計, 整理, 會議, 牛肉麵, 好不容易 …), so their pinyin is joined and they are one tile in 排一排. No installed reading changed; 回答 (huídá) and 行業 (hángyè) no longer need forcing. Where a source line still forces one inside the word (行(háng)業 in B3-L8, 回答(dá) in 完整's phrase, 黑(hēi)色 in four TOCFL lines) the pinyin still prints split: take the forcing out when those files are next touched.
- **What there was at v82 (25 December 2026):** 3,157 sentences, Lesson 7's 275 among them (three for each of its 73 words, eight or more for each of its 7 grammar points, 95 other ways) with 73 word pages (441 in all); the Core 1000's gap words are 427 now. Before it, in v81, 2,882 sentences: Book 3 Lessons 1–4 (934, with 260 for its 31 grammar points and 328 other ways), Lesson 5 (268: three for each of its 68 words, eight or more for each of its 8 grammar points, 92 other ways), Lesson 6 (259: three for each of its 65 words, eight for each of its 8 grammar points, 90 other ways), the Core 1000's 429 gap words (1,284; the 177 sentences of the 59 words the course now teaches are left out by the tool, which lists the lessons still without their own), 368 word pages (67 for Lesson 5, 65 for Lesson 6).
- **A lesson is written by more than one writer when it is large** (Lesson 5: one for 生詞一 and grammar points 1 to 4, one for 生詞二 and points 5 to 8), each in a file of its own checked with `--file`, then joined into `B3-L<n>.txt`. A word the tool calls a name because the book gives it no part of speech (五月天, 新加坡, 日文) is still a word of the 聽寫: give it its three sentences.
- **The file is loaded on demand** (`snLoad`, js/sentences.js): 571 KB, 208 KB compressed, parsed in about 5 ms, fetched the first time a screen needs it and kept by the service worker with the release (`tools/stamp.mjs` lists it among the shell files).
- **Next lessons:** Book 4, the same way, one lesson a release. The briefs the writers get are kept in [writers-briefs.md](writers-briefs.md). The lists for a native speaker are one file a lesson from Lesson 5 on (`~/Desktop/zika-sentences-to-check-L5.txt`, `-L6.txt`: sentences, word pages, stories, listening and the writers' own doubts), so that marks on the older lists are not lost. `python3 tools/native_list.py 6 --version 81 --doubts <file>` writes a lesson's two lists and refuses to overwrite one; the doubts file is kept by the session as the writers report, a `## Name` part for each (parts named "Which pattern…" go to the pairs list).
- **After a change to a source file, install and check again before anything else.** v80's text file held a sentence (for 五月天) that had been swapped after the data was written, with a character the course does not teach; the data never had it, and the next full check found it. A sentence changed by hand is filled (`--fill`), checked and written in the same breath.

## His class's sentences (v73)

`tools/content/class/` holds what his teacher said and corrected, Book 3 lesson by lesson, written by his consulting session from his class notes (its README says how). This session never writes them, except the pinyin column, which it fills and checks.

**A new lesson, or more lines of an old one: `node tools/class_in.mjs`** (v119). It reads every file, reports, builds `data/sentences.js`, `data/classwords.js`, `data/categories.js` and what else counts on them, stamps, and runs the release check; what is left is a release like any other. `--look` only reports, `--look FOLDER` on files that are somewhere else, `--all` prints every line of the report.

- **One reader, `tools/class_files.py`**, for all four builders. A line that does not fit is left out and named, and the rest goes in: one slip never holds a lesson back. The release check names the files with lines the app does not have.
- **Empty pinyin** is filled in when the course and `assets/dict.txt` read the line alike. When they do not, or a character is one no rule gets right (得, 長, 還你, 週一), the line waits until the reading is written in. Measured on the 4,355 sentences whose pinyin was checked by hand: it asks about one in four, and what it fills in alone is right in all but three (外頭, where the two differ by a light tone).
- **Corrections may have a pattern and a reason** as third and fourth field. In `SENTENCES.x` a row's fifth value is the reason and the sixth is 1 when the notes name the pattern; `-` in the pattern's place means there is none.

- **The pinyin** is the course's reading (`python3 tools/check_sentences.py --fill` style) corrected by hand for the two-reading characters, then written back into the file. `--warn` lists where it differs from the course's reader, and every difference is deliberate (a character the course does not teach, 得 děi, 當 dàng, 重 chóng, 地 de, no erhua).
- **Installed with the sentences**: her sentences as rows tagged 老師 or 同學, her corrections as `x`, each on the grammar point it names, else matched to one of its lesson by the pattern's words on either side. The vocabulary rule only warns; a line with the name of a person of the course is left out (write 同學).
- **Sentences that look wrong** go to him in `~/Desktop/zika-class-to-check.txt`; none is reworded here.
- **What there is (11 December 2026):** 137 sentences (Lessons 1–3) and 84 corrections, 28 of them on a grammar point.

## Listening and TOCFL practice (v73)

- **The sources:** `tools/content/listening/B3-L<n>.txt` (six dialogues and two passages a lesson, two or three questions each) and `tools/content/tocfl/listening.txt`, `reading.txt` (40 items each). The format is in `tools/content/listening/00-format.txt`.
- **`python3 tools/check_listening.py`** checks them and reports counts per lesson and, for a TOCFL set, its words by TBCL level; `--write` installs `data/listening.js` (214 KB, fetched when Listening or TOCFL practice opens).
- **What only a reader can check:** that it sounds like Taipei, and that a wrong choice cannot be ruled out by spotting a word. The writers' doubts (words written around characters not met yet, a few inferred answers) are in the v73 handoff.
- **What there is (1 January 2027, v110):** Book 3 Lessons 1–12 (96 items, 288 questions; Lesson 5's eight came with v80, Lesson 6's with v81, Lesson 7's with v82, Lesson 8's with v83, Lesson 9's with v107, Lesson 10's with v108, Lesson 11's with v109, Lesson 12's with v110); TOCFL listening 40 items, 104 questions (TBCL L1 79%, L2 11%, L3 5%, L4+ 5%); TOCFL reading 40 items, 99 questions (L1 72%, L2 13%, L3 8%, L4+ 7%).

## His class words (v74)

`tools/content/class/B3-L<n>-words.txt`, written by his consulting session from the running word lists on his Notion lesson pages: `word | pinyin | meaning | group | class day | 🇹🇼 | course lesson | part of speech`. This session fills only the pinyin where it is empty or partial (from the course's readings, two-reading characters by hand; a reading the file gives is never replaced) and the eighth field; lines `# ?` it could not read into the format it puts in by hand where they are clear (group "Not grouped", no day) and leaves the rest for him. `tools/class_files.py` holds the rules (a syllable a character, the day, the course lesson of a course word, no word twice, the labels) and `tools/check_classwords.py --write` installs `data/classwords.js`; `node tools/class_in.mjs` runs both.

With Lessons 9 to 12 (v106) eighteen more of these became course words, and only their eighth field was filled: 冰箱, 競爭, 公立, 政府, 告, 危險, 飲食, 合理, 超過, 蛋餅, 煎, 服務, 店面, 網購, 節儉, 普遍, 燒, 曬乾.

On 11 December: Lesson 1 304 words (109 course words), Lesson 2 434 (97), Lesson 3 90 (24): 828, 598 not in the course; 69 of her groups; 165 with one of her sentences. Pinyin filled: 121 (97 empty, 24 partial). Left as `# ?` for him: 科系 (a course word, listed in Lesson 2 already), 不管 and 除了…以外 (grammar), 有位子可以旁聽嗎？ and 那個小時不算 (sentences), 語法練習 (a heading), 貨物售出，概不退換 (a notice). The tool's warnings he may want to look at: 影響, 麻煩, 習慣, 建議 and 換 name a course lesson other than the one the course teaches them in; 新生／舊生 is a course word with no course lesson given.

## Parts of speech (v74)

The book's labels, a chip row of their own ("## N … row: pos" at the end of `tools/content/categories.txt`, each with its card: what:, ex:, rule:, trap:, and for V-sep, Vs and Vp quiz: lines, eight, six and six). Course words carry the book's label; the 74 the book gives none (names and places) are in `tools/content/course-pos.txt`; class words in their eighth field; the Core 1000's gap words in the fourth field of `tools/content/core-glosses.txt`. A label written by this session starts with `~`: not yet checked by a person. The counts of those, for his consulting session to review (`python3 tools/check_categories.py` prints them):

- class words (598, the ones not in the course): N 295 · Ph 141 · V 46 · V-sep 42 · Vs 31 · Adv 9 · Vp 8 · Vs-attr 7 · Vi 5 · Vp-sep 4 · M 4 · Vst 3 · Vpt 1 · Conj 1 · Vs-sep 1 · Det 1
- Core 1000 gap words (488): N 323 · Vs 37 · V 25 · M 20 · V-sep 19 · Adv 15 · Ph 10 · Vi 8 · Det 5 · Conj 5 · Vst 4 · Vs-attr 4 · Vaux 4 · Ptc 3 · Vp 3 · Prep 2 · Vpt 1
- course words with none (74): N 74

Result compounds (收到, 弄丟) and longer phrases were labelled Ph, as the book labels its own (收到, 碰到, 換成).

## Links into Notion (v74)

`tools/content/notion-links.txt` (`lesson | kind | keys | title | url`, kind page, section or grammar), written by his consulting session from his pages; `python3 tools/check_notion.py` checks every url is `https://app.notion.com/p/<32 hex>[#<32 hex>]`, matches every Book 3 grammar point to its heading by the longest key in its pattern (else the lesson's 語法 section, else the page) and writes `data/notionlinks.js`. On 11 December: 3 lesson pages, 13 sections, 21 grammar headings; Lesson 1's seven points and Lesson 2's seven each have their own, Lesson 3 two of seven (the rest its 語法 section), Lesson 4 none (the Book 3 index) until its page exists. Four headings match no point of the course (試 + V, 變, 看起來…, 感覺 vs 覺得) and are kept for her sentences.

