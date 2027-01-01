# The briefs the writers of a lesson get

How Book 3 Lesson 6 was written for v81 (25 December 2026): seven writers at once, one file each, none of whom sees the textbook. These are the briefs as they were sent, to be reused for Lessons 7 and 8 and after: change the lesson, its words, its grammar points, its pairs and its situations, and keep the rules. What each writer returns goes into a doubts file, a `## Name` part each, which `tools/native_list.py` puts at the end of the lists for a native speaker ([content.md](content.md)).

- The first three wrote in a scratch folder because the checker was at work on the release before; with nothing else going on they can write in place, as the last four did.
- The two halves of the sentences are joined into `tools/content/sentences/B3-L<n>.txt` (words of both halves, then the grammar points) and checked with `--file`; the usage section is appended to the lesson pair's file in `tools/content/usage/`.
- Only the main session installs (`--write`), after every checker passes on the whole.
- Lesson 7 (v82) was written the same way, all seven in a scratch copy of `tools/` and `data/` with the lesson's sections added to it, so that each writer could run the checkers on its own file while the checker had the repository; the main session copied the seven files in afterwards and ran every checker again on the whole.
- A lesson that lists one written word twice (亂 in Lesson 7: adverb and state verb) gets a line of phrases, three sentences and a word page for each; the sentence and the page name the second one by its id (`亂 w1677`). Tell the writers which is which.
- Tell the sentence writers to say which of their words the tools print as separate syllables, and which reduplicated verbs they used: the list of both is still open (`docs/handoff.md`).
- A word the book gives no part of speech (五月天; 新加坡 and 日文 in Lesson 8) is a name to the tools and a word to the 聽寫: tell the sentence writers to give it its three sentences.

## Usage phrases

```text
You are writing the usage phrases (用法) for Book 3 Lesson 6 of a Mandarin study app (Taiwan Mandarin, traditional characters) in the repository /Users/thornekieffer/Desktop/zika. The learner is a student at NTNU's Mandarin Training Center in Taipei; these phrases appear on the answer side of every flashcard, so each must be correct, natural Taiwan Mandarin that a person in Taipei would actually say.

Create exactly one new file, OUTSIDE the repository: <scratch>/usage-3.6.txt, containing one section `== 3.6` (Book 3 Lesson 6). Do not edit, add or delete any file in the repository (another agent is testing it right now). Do not look at any textbook photos; everything is your own original writing (the repository is public; nothing is copied from the textbook).

First read:
- tools/content/usage/00-format.txt (the format),
- tools/content/usage/b3-l05-06.txt (how Lesson 5 was written: the style, length and number of phrases to match; your section will later be appended to this file by the main session),
- the section "## Usage phrases (用法)" of docs/content.md (the rules and how pinyin is generated and forced).

Then run from the repo root: `python3 tools/check_usage.py --words 3.6` to list Lesson 6's 66 entries (with reading, part of speech and gloss) and the characters you may use.

Rules:
- One line per word of Lesson 6, in the lesson's order, for every word except the person's name 李文彥 (65 words). `詞: 中文 = English | 中文 = English | …`
- Three to five items per word: collocations first, shortest first; then one or two short full sentences ending in 。？！. At least two items and at least one full sentence per word.
- Every item contains its headword (for a separable phrase such as 開玩笑, 出問題 the characters in order is enough: 開了一個玩笑, 出了問題; for 忙得過來 also 忙不過來 is NOT the headword — keep 忙得過來 in at least the items the checker needs, and you may add 忙不過來 only if the checker accepts it).
- Use the word in the sense and part of speech the lesson teaches (the gloss printed by --words). E.g. 種 here is the verb zhòng "to grow (plants)": 種菜; 長 is zhǎng "to grow": 長得很好; 熟 is "ripe" (shóu); 片 is the measure for a stretch of land: 一片田; 條件 "terms, good qualities"; 黑 "dark, black" (also tanned: 曬黑 only if 曬 is taught); 跑 here is in the lesson for "run" (also 跑來跑去 if natural); 其中 "among which"; 師傅 "master of a trade"; 休閒 is a state verb/attribute (休閒農場 only if 場 is available); 隨著 "along with (a change)"; 消費 intransitive; 一方面 used in pairs (一方面…，一方面…); 由於 formal "due to"; 寧可 "would rather"; 天然 attributive only (天然的堆肥, not 很天然 as a predicate unless you are sure).
- A phrase may use ONLY characters met by the end of Book 3 Lesson 6 (numerals allowed). The checker lists any other character: reword rather than argue.
- Situations of your own: small farmers and a farmers' market, growing vegetables without pesticide, a cousin who went back to the countryside to farm, weather and harvest, where food comes from, a quiet farming village turning to tourism; mixed with class, renting, food and the MRT. Taiwan wording only (番茄, 捷運 not 地鐵, no erhua).
- English: plain and natural, the meaning of the phrase as used.
- Pinyin is generated by the tool, not typed. Where a character has two readings and the tool would choose wrongly, force it in place as the format file describes: 你得(děi)去, 長(zhǎng)得很快, 種(zhòng)菜, 睡不著(zháo), 好好地(de). NOTE: 種 is both zhǒng (kind: 一種, 品種) and zhòng (to grow); 長 both cháng (long) and zhǎng (to grow): force the reading whenever one of them stands outside a listed word, and proofread every one of them in the --show output.

Check with (from the repo root; the file is outside the repo, give its full path):

    python3 tools/check_usage.py --file <scratch>/usage-3.6.txt
    python3 tools/check_usage.py --file <scratch>/usage-3.6.txt --show 3.6      # every phrase with its generated pinyin: proofread every line
    python3 tools/check_usage.py --file <scratch>/usage-3.6.txt --review        # every place a reading had to be chosen

(If one of those flag combinations is not accepted, run `python3 tools/check_usage.py --help` and use what it offers.) Fix and rerun until the checker reports no problem for your file, then proofread the --show output line by line for a wrong reading or an unnatural phrase, and fix those too. NEVER run any tool with `--write`. No git commands at all, not even git status.

Return a short report: the number of words and phrases, the checker's final output, any word you had to write around because a needed character is not yet taught, every reading you forced, and any phrase you are unsure a native speaker would say.
```

## Sentences, 生詞一 half

```text
You are writing original Chinese practice sentences for 字卡, a study app for the NTNU textbook "A Course in Contemporary Chinese" (Taiwan Mandarin, traditional characters). Repo: /Users/thornekieffer/Desktop/zika. Read these first: tools/content/sentences/00-format.txt (the line format), the top 80 lines of tools/content/sentences/B3-L5.txt (the model: how Lesson 5 was written, including the optional sixth column "other way"), and the docstring at the top of tools/check_sentences.py.

YOUR PIECE: Book 3 Lesson 6, first half. Write the file <scratch>/B3-L6-a.txt, beginning with the line `# lesson: B3 L6`. It holds:
1. Three sentences for every word of Lesson 6's 生詞一 that is not a person's name: one short (6–10 characters), one middle (10–16), one long (16–24 characters, two clauses with a comma). The words: run `python3 tools/check_usage.py --words 3.6` — it lists all 66 entries of the lesson in the book's order with part of speech, pinyin and gloss, and the characters you may use. 生詞一 is the first 32 entries of that list, from 李文彥 (a person's name: skip it) to 看天吃飯, so 31 words (in tools/content/book3_words_L5-8.txt they are the Lesson 6 entries numbered 1.01 to 1.32). Write the target column exactly as the word is written in that list. Use each word in the sense and part of speech its gloss gives: 種 is the verb zhòng "to grow (plants)", 長 is zhǎng "to grow", 熟 is "ripe", 片 is the measure for a stretch of land (一片田), 條件 "terms, good qualities", 黑 "dark, black", 敢 "to dare".
2. Eight sentences for each of grammar points g36-1 (因為…才…), g36-2 (…不說，（S）也…), g36-3 (再加上), g36-4 (什麼都…，就是…): read their entries in tools/content/book3_grammar.py (search "g36-1" etc.) and their trap lines in tools/content/sentences/traps.txt so that your sentences show the pattern as the card explains it and never fall into its trap. Target column = the pattern as Lesson 5's grammar sentences write theirs (look at how B3-L5.txt writes grammar sentences: the pattern with … between its pieces, and the grammar id in the fifth column).
About a third of the sentences get an "other way" in the sixth column, as in Lesson 5: a different natural way to say the same thing using other vocabulary or grammar he knows.

RULES
- Entirely your own sentences. Do NOT open the textbook photos (~/.cache/zika-book3 or iCloud) and do not reproduce any textbook dialogue, reading or example sentence, even reworded. No textbook characters' names (no 李文彥, 美真, 家華, 吳寶春, and none of the earlier lessons' cast). Use 我, 我室友, 我同學, 我表哥, 我妹妹, 老闆, 小王 etc.
- A person in Taipei would say it: natural, spoken Taiwan Mandarin, no mainland wording (番茄, 捷運 not 地鐵, no erhua). Situations for this lesson, of your own making: a cousin who farms in the countryside, growing vegetables and tomatoes without pesticide, compost, weather and harvest, a farmer's income and how hard the work is, helping in the field for a weekend; mix in class, renting a room, food, the MRT.
- Only characters taught by the end of Book 3 Lesson 6 (the checker enforces this; numerals are fine). Reuse grammar from Book 3 Lessons 1–5 on purpose in the long sentences (see the titles in tools/content/book3_grammar.py for g31-* to g35-*): that is where the learner needs practice.
- Leave the pinyin column empty while writing, then run `python3 tools/check_sentences.py --fill <scratch>/B3-L6-a.txt` to fill it with the course's readings; where a character has two readings and the tool picks the wrong one, force it in place as the format file describes (e.g. 得(děi), 種(zhòng)菜, 長(zhǎng)得很快). 種 is both zhǒng (kind: 一種, 品種) and zhòng (to grow); 長 both cháng and zhǎng: check every one of them in the filled pinyin.
- Check with `python3 tools/check_sentences.py --file <scratch>/B3-L6-a.txt` until it reports no problem for your words and your four grammar points. It will complain that the lesson's other 34 words (小農 to 一方面) and grammar points g36-5 to g36-8 have no sentences: another writer has those; ignore exactly those complaints and nothing else.
- NEVER run any tool with --write. Do not edit, add or delete any file in the repository (another agent is testing it right now); write only your one file in the scratchpad. No git commands at all, not even git status.

When done, reply with: the counts (words covered, sentences, other ways), the checker's final output for your file, and a short list of your own doubts for a native speaker (sentences you are least sure a Taipei speaker would say, readings you forced, words you wrote around).
```

## Sentences, 生詞二 half

```text
You are writing original Chinese practice sentences for 字卡, a study app for the NTNU textbook "A Course in Contemporary Chinese" (Taiwan Mandarin, traditional characters). Repo: /Users/thornekieffer/Desktop/zika. Read these first: tools/content/sentences/00-format.txt (the line format), the top 80 lines of tools/content/sentences/B3-L5.txt (the model: how Lesson 5 was written, including the optional sixth column "other way"), and the docstring at the top of tools/check_sentences.py.

YOUR PIECE: Book 3 Lesson 6, second half. Write the file <scratch>/B3-L6-b.txt, beginning with the line `# lesson: B3 L6`. It holds:
1. Three sentences for every word of Lesson 6's 生詞二: one short (6–10 characters), one middle (10–16), one long (16–24 characters, two clauses with a comma). The words: run `python3 tools/check_usage.py --words 3.6` — it lists all 66 entries of the lesson in the book's order with part of speech, pinyin and gloss, and the characters you may use. 生詞二 is the last 34 entries of that list, from 小農 to 一方面 (in tools/content/book3_words_L5-8.txt they are the Lesson 6 entries numbered 2.01 to 2.34). Write the target column exactly as the word is written in that list. Use each word in the sense and part of speech its gloss gives: 跑 "to run", 其中 "among which", 師傅 "master of a trade", 休閒 a state verb/attribute, 隨著 "along with (a change)", 消費 intransitive, 由於 formal "due to", 寧可 "would rather", 接近 "to come close to", 長大 zhǎngdà.
2. Eight sentences for each of grammar points g36-5 (寧可…，也要…), g36-6 (像…的 + N), g36-7 (一方面…，一方面…), g36-8 (隨著…，…也…): read their entries in tools/content/book3_grammar.py (search "g36-5" etc.) and their trap lines in tools/content/sentences/traps.txt so that your sentences show the pattern as the card explains it and never fall into its trap. Target column = the pattern as Lesson 5's grammar sentences write theirs (look at how B3-L5.txt writes grammar sentences: the pattern with … between its pieces, and the grammar id in the fifth column).
About a third of the sentences get an "other way" in the sixth column, as in Lesson 5: a different natural way to say the same thing using other vocabulary or grammar he knows.

RULES
- Entirely your own sentences. Do NOT open the textbook photos (~/.cache/zika-book3 or iCloud) and do not reproduce any textbook dialogue, reading or example sentence, even reworded. No textbook characters' names (no 李文彥, 美真, 家華, 吳寶春, and none of the earlier lessons' cast). Use 我, 我室友, 我同學, 我表哥, 我妹妹, 老闆, 小王 etc.
- A person in Taipei would say it: natural, spoken Taiwan Mandarin, no mainland wording (番茄, 捷運 not 地鐵, no erhua). Situations for this lesson, of your own making: a farmers' market in the city, small farmers selling their own vegetables, where ingredients come from, trusting the grower, treating the land well, a farming village that became a place for weekend visitors, an article about it; mix in class, renting a room, food, the MRT.
- Only characters taught by the end of Book 3 Lesson 6 (the checker enforces this; numerals are fine). Reuse grammar from Book 3 Lessons 1–5 on purpose in the long sentences (see the titles in tools/content/book3_grammar.py for g31-* to g35-*): that is where the learner needs practice.
- Leave the pinyin column empty while writing, then run `python3 tools/check_sentences.py --fill <scratch>/B3-L6-b.txt` to fill it with the course's readings; where a character has two readings and the tool picks the wrong one, force it in place as the format file describes (e.g. 得(děi), 種(zhòng)菜, 長(zhǎng)得很快). 種 is both zhǒng (kind: 一種, 品種) and zhòng (to grow); 長 both cháng and zhǎng: check every one of them in the filled pinyin.
- Check with `python3 tools/check_sentences.py --file <scratch>/B3-L6-b.txt` until it reports no problem for your words and your four grammar points. It will complain that the lesson's first 31 words (表哥 to 看天吃飯) and grammar points g36-1 to g36-4 have no sentences: another writer has those; ignore exactly those complaints and nothing else.
- NEVER run any tool with --write. Do not edit, add or delete any file in the repository (another agent is testing it right now); write only your one file in the scratchpad. No git commands at all, not even git status.

When done, reply with: the counts (words covered, sentences, other ways), the checker's final output for your file, and a short list of your own doubts for a native speaker (sentences you are least sure a Taipei speaker would say, readings you forced, words you wrote around).
```

## Word pages

```text
You are writing "word pages" for 字卡, a study app for the NTNU textbook "A Course in Contemporary Chinese" (Taiwan Mandarin, traditional characters). Repo: /Users/thornekieffer/Desktop/zika. Read first: tools/content/wordpages/00-format.txt (the format), all of tools/content/wordpages/B3-L5.txt (the model: how many words get a page, how 搭配 chunks and 比一比 lines look), and the "Sentences and word pages" section of docs/content.md.

YOUR PIECE: write tools/content/wordpages/B3-L6.txt — the word pages for Book 3 Lesson 6, in exactly the format and at about the density of B3-L5.txt (count how many pages Lessons 1–5 have each: `grep -c '^## ' tools/content/wordpages/B3-L*.txt`; give Lesson 6 about as many — nearly every word, for the words where collocations or a contrast teach something).
- The lesson's words: `python3 tools/check_usage.py --words 3.6` lists all 66 entries (the first, 李文彥, is a person's name: no page) with part of speech, pinyin, gloss, and the characters you may use (everything taught by the end of Book 3 Lesson 6).
- 搭配: the chunks a Taipei speaker really uses the word in (verb + object, adjective + noun, measure words, set frames), each holding the word, only taught characters. Keep each chunk short (2–7 characters): the first four of a page are shown in one line on the flashcard's answer.
- 比一比: the other word a learner confuses it with, and the one-line test that decides, in plain English. Ideas for this lesson (use only if the other word is taught by Lesson 6 — check with `python3 -c` using tools/applib.py `read_data('WORDS')`, never open data/*.js whole): 辛苦 vs 累; 屋子 vs 房子; 熟 (ripe) vs 熟 as "cooked/familiar" only if taught; 照顧 vs 幫助 vs 幫忙; 收入 vs 薪水; 條件 vs 情況; 長 zhǎng vs 長大; 種 zhòng vs 種 zhǒng; 由於 vs 因為; 許多 vs 很多; 寧可 vs 不如; 隨便 vs 隨著; 變成 vs 變; 安靜 vs 靜; 消失 vs 不見; 拜訪 vs 參觀 vs 看; 支持 vs 幫助; 信任 vs 相信; 盡量 vs 努力 (only if taught); 市集 vs 市場 vs 夜市; 友善 vs 客氣.
- Where two course words are written alike (種 is zhǒng "kind" in an earlier lesson and zhòng "to grow" here; 長 is cháng and zhǎng; 熟, 黑, 跑, 片 may also have earlier entries), the heading needs the id or the reading as the format file describes: check each with read_data('WORDS').
- Entirely your own wording. Do NOT open the textbook photos (~/.cache/zika-book3 or iCloud) and copy nothing from the textbook. Taiwan usage, no mainland wording.
- Checking: run `python3 tools/check_sentences.py` (no arguments; it reads the word pages on a full run) and fix every line it reports about wordpages/B3-L6.txt. Before you start the run reports 0 problems, so any problem it prints is yours. Other agents are adding files for Lesson 6 at the same time (pairs, stories, listening): ignore anything not about your file.
- NEVER run any tool with --write. Add only this one file; edit no other file. No git commands at all, not even git status.

Reply with: how many pages, 搭配 chunks and 比一比 lines; the checker's lines about your file (or that there are none); and your own doubts for a native speaker.
```

## Which-pattern pairs

```text
You are writing "Which pattern?" pairs for 字卡, a study app for the NTNU textbook "A Course in Contemporary Chinese" (Taiwan Mandarin, traditional characters). Repo: /Users/thornekieffer/Desktop/zika. Read first: the "Which pattern? (句型, v66)" section of docs/content.md, the head of tools/content/pairs.txt (its first lines describe the format), and the five Book 3 Lesson 5 pairs at the end of tools/content/pairs.txt (the block under the last note saying they are not yet read by Thorne or his teacher) — these are your model for length, number of sentences, the test line and the side-by-side lines.

YOUR PIECE: four new pairs for Book 3 Lesson 6, appended at the END of tools/content/pairs.txt under a new note line of the same kind ("Book 3 Lesson 6 … not yet read by Thorne or his teacher"):
  1. 因為…才／因為…所以
  2. …不說，也／不但…還
  3. 一方面／一邊
  4. 再加上／再說
For each: the one-line test that decides between them, in plain English, and sentences with one blank where, for the meaning the English gives, exactly one choice is right. Write the English so that it says which. Read the Lesson 6 grammar cards in tools/content/book3_grammar.py (g36-1 因為…才, g36-2 …不說，也, g36-3 再加上, g36-7 一方面…一方面) and their trap lines in tools/content/sentences/traps.txt (lines beginning g36-1, g36-2, g36-3, g36-7: each trap names exactly the contrast of one of your pairs), and the earlier cards the other halves come from (search the grammar files in tools/content/ for 不但, 一邊, 再說, 所以) so the test agrees with the cards. Each pair gets a new key of its own in the file's key style; never change or reuse an existing key, and do not touch any existing line of the file.

RULES
- Entirely your own sentences; do NOT open the textbook photos (~/.cache/zika-book3 or iCloud); nothing copied or reworded from the textbook; no textbook cast names.
- A person in Taipei would say it; no mainland wording. Situations: a cousin who farms, vegetables without pesticide, a farmers' market, weather and harvest, a village with weekend visitors; and class, renting, food, the MRT.
- Only characters the course teaches by Book 3 Lesson 6 for these pairs (the tool works out each sentence's lesson; at least four sentences of a pair must be askable at the pair's own lesson, Book 3 Lesson 6; side-by-side lines only characters met by the pair's own lesson). `python3 tools/check_usage.py --words 3.6` prints the characters available. 種 as the verb "to grow" is zhòng and 長 "to grow" is zhǎng: if the format lets you force a reading, force these; look at how the tool prints them in --list.
- Check with `python3 tools/check_pairs.py` until it passes; read your sentences with `python3 tools/check_pairs.py --list` (answers filled in) and reread each: could a wrong choice also be right for that English? If so, fix the sentence or the English.
- NEVER run any tool with --write. Edit only tools/content/pairs.txt, only by appending. Other agents are adding files for Lesson 6 at the same time: touch nothing else. No git commands at all, not even git status.

Reply with: the keys and sentence counts of the four pairs, the checker's final output, and your doubts for a native speaker or teacher (any sentence where the other choice might be arguable).
```

## Stories

```text
You are writing two short original reading passages ("Stories", 短文) for 字卡, a study app for the NTNU textbook "A Course in Contemporary Chinese" (Taiwan Mandarin, traditional characters). Repo: /Users/thornekieffer/Desktop/zika. Read first: the "Stories (短文, v43)" section of docs/content.md, and in tools/content/reading_passages.py the entries for Book 3 Lessons 4 and 5 (`R[(3, 4)]`, `R[(3, 5)]`) — your model for length, tone, the fields {t, en, zh, tr} and how paragraphs are written.

YOUR PIECE: add `R[(3, 6)]` with two passages to tools/content/reading_passages.py, after the Lesson 5 entry, in the same style and of about the same length as Lesson 5's two (about 160–170 characters each).
- Built from Book 3 Lesson 6's vocabulary and grammar: `python3 tools/check_usage.py --words 3.6` lists the lesson's 66 entries and the characters you may use (everything taught by the end of Book 3 Lesson 6; numerals allowed). Use as many of the lesson's new words as read naturally, and its grammar points on purpose (因為…才, …不說，也…, 再加上, 什麼都…就是…, 寧可…也要…, 像…的, 一方面…一方面…, 隨著…也… — see g36-* in tools/content/book3_grammar.py and their traps in tools/content/sentences/traps.txt), plus grammar from Lessons 1–5.
- Two different settings of your own, not the textbook's: e.g. (1) a weekend helping on a relative's small farm, told by a student in Taipei — picking tomatoes, how hard the work is, living by the weather; (2) a short essay-like piece about a Saturday farmers' market in the city — small farmers, knowing where food comes from, paying a little more for it — or about a quiet farming village that changed as weekend visitors came. Entirely your own plots and sentences. Do NOT open the textbook photos (~/.cache/zika-book3 or iCloud); nothing copied or reworded from the textbook; no textbook cast names (no 李文彥, 美真, 家華, 吳寶春 or earlier lessons' cast).
- A person in Taipei would write it; no mainland wording (番茄, 捷運).
- Check with `python3 tools/check_reading.py` (see its docstring for options): it lists any character from a later lesson and how many of the lesson's new words each passage uses. Fix until clean, and aim for a new-word count in line with Lesson 5's passages (23 and 26). Also make sure the readings the tool would give 種 (zhòng when it is the verb "to grow") and 長 (zhǎng "to grow") are right if the stories carry pinyin; say in your report if you could not control it.
- Then read what a tap on every word says (v108): the app shows the word list's first meaning, which is often not the one meant (早 "Good morning" in 早就). Each such place gets a line in `tools/content/story-words.txt`: the words around it with the piece in brackets, its reading, its meaning there. The checker reads every tap.
- NEVER run any tool with --write. Edit only tools/content/reading_passages.py, only by adding the new entry. Other agents are adding files for Lesson 6 at the same time: touch nothing else. No git commands at all, not even git status.

Reply with: the two titles, their lengths in characters, how many of the lesson's new words each uses, the checker's final output, and your doubts for a native speaker.
```

## Listening items

```text
You are writing listening practice for 字卡, a study app for the NTNU textbook "A Course in Contemporary Chinese" (Taiwan Mandarin, traditional characters). Repo: /Users/thornekieffer/Desktop/zika. Read first: tools/content/listening/00-format.txt (the format), all of tools/content/listening/B3-L5.txt (the model: six dialogues and two passages, three questions each, how speakers, choices and answers are written), and the "Listening and TOCFL practice (v73)" section of docs/content.md.

YOUR PIECE: write tools/content/listening/B3-L6.txt — six dialogues and two passages for Book 3 Lesson 6 with their questions (24 questions), in exactly the format and at the length of B3-L5.txt.
- Built from Lesson 6's vocabulary and grammar: `python3 tools/check_usage.py --words 3.6` lists the lesson's 66 entries and the characters you may use (everything taught by the end of Book 3 Lesson 6). Use the lesson's grammar on purpose (因為…才, …不說，也…, 再加上, 什麼都…就是…, 寧可…也要…, 像…的, 一方面…一方面…, 隨著…也… — see g36-* in tools/content/book3_grammar.py and their traps in tools/content/sentences/traps.txt) and grammar from Lessons 1–5.
- Situations of your own: a cousin who went back to the countryside to farm, growing vegetables without pesticide, tomatoes that are not ripe yet, a typhoon and the harvest, a farmers' market in the city, where the ingredients of a restaurant come from, a weekend in a farming village, whether a farmer's income is enough; mix in class, renting, food, the MRT. Entirely your own plots and lines. Do NOT open the textbook photos (~/.cache/zika-book3 or iCloud); nothing copied or reworded from the textbook; no textbook cast names (no 李文彥, 美真, 家華, 吳寶春 or earlier lessons' cast) — use the speaker labels the Lesson 5 file uses.
- A person in Taipei would say it; no mainland wording (番茄, 捷運). Questions: a wrong choice must not be ruled out just by spotting a word; the answer must follow from what was said; spread the right answers across the positions.
- Readings: 種 as the verb "to grow" is zhòng and 長 "to grow" is zhǎng; the tool takes zhǒng and cháng unless forced. Force them the way the format file describes (as 得(děi) is forced), and look at the pinyin the checker generates for every 種 and 長 in your file.
- Check with `python3 tools/check_listening.py` (see its docstring; it reports counts per lesson) until Lesson 6 is clean.
- NEVER run any tool with --write. Add only this one file; edit nothing else. Other agents are adding files for Lesson 6 at the same time: touch nothing else. No git commands at all, not even git status.

Reply with: the counts (items, questions), the checker's final output for Lesson 6, and your doubts for a native speaker (lines you are least sure of, any answer that is inferred rather than stated).
```

## Questions that test a grammar rule (prompt 17)

One writer a lesson, each with its own file, so that all can write at once. Lesson 5 was written by the main session as the model. What is in `<…>` changes; the last part is the lesson's own.

```text
You are writing grammar questions for 字卡, a study app for the NTNU textbook "A Course in Contemporary Chinese" (Taiwan Mandarin, traditional characters). Repo: /Users/thornekieffer/Desktop/zika. The learner is a student at NTNU's Mandarin Training Center in Taipei. His weak point is using a pattern where its CONDITION is not true: good grammar, wrong situation. Until now the app's wrong choices were random words and he could answer by eye. These questions must be impossible to answer without knowing the rule.

Read first, whole: tools/content/gramq/00-format.txt (the format and what makes a question good) and tools/content/gramq/B3-L5.txt (the model: match its plainness, length and care). Then, for your lesson: each pattern's card (python3 -c with tools/applib.py read_data('GRAMMAR')['<index>'], fields t, e, pat, tgt, ov, fw, tw, s), its trap (tools/content/sentences/traps.txt), the pairs it is already in (tools/content/pairs.txt: search the pattern's id), his teacher's corrections where there are any (tools/content/class/B3-L*-corrections.txt), and the words he has met (python3 tools/check_usage.py --words <3.n>: the lesson's words, then every character allowed).

WRITE TWO FILES
1. tools/content/gramq/B3-L<n>.txt: for EVERY pattern of the lesson a condition (cond), at least five yes/no questions (at least six where the pattern has no rival), of which about half are "no", and two or three "say it". At least one pair per pattern is ONE sentence in two situations, a yes in one and a no in the other.
2. <scratch>/pairs-L<n>.txt: in the format of tools/content/pairs.txt (read its first 25 lines, and its last three pairs as the model), a new pair for each pattern listed below as having no rival: eight sentences, about half for each choice, where for the meaning the English gives exactly ONE choice is right. Use a real rival: a pattern or word he already has (any earlier lesson) that a learner would really hesitate over. If there is no real rival, do not force one: write "rival: none | the reason" in file 1 and give that pattern two more yes/no questions instead. New keys: 1–12 lower-case letters, not used in pairs.txt. In "points:" give the grammar id of each choice that has one. Write "→ 3.<n>" as the lesson where the choice becomes real.

THE CONDITION is the heart of it: one plain line that says what has to be true in the world before he can say this (not how the sentence is built). Where the card's explanation and the teacher's corrections differ, the teacher is right.

RULES
- A "no" is a correct, natural sentence that a teacher would accept by itself, said in a situation where its condition is false. Never broken grammar, a missing word or a wrong order; never a sentence that is merely untrue about a detail that has nothing to do with the pattern (a cat for a dog). What makes it wrong must be the pattern's condition.
- If a person in Taipei could say it in that situation, it is not a "no": change the situation until nobody could. Argue against yourself on every single one: imagine a speaker who says it there, with irony, exaggeration, or a different stress. This is the one thing that must never be wrong.
- By eye: cover the situation, and a yes must look like a no; cover the sentence, and the situation must not give the answer away. No situation uses the English name of the pattern ("surprisingly", "fortunately", "no matter").
- A Taipei speaker would say every Chinese line: natural, spoken, traditional characters, Taiwan words (捷運, 番茄, 機車), no erhua. Only characters, words and patterns met by the end of the lesson. Everyday life: class, food, weather, the MRT, sport, renting, friends. Your own sentences: never open the textbook photos (~/.cache/zika-book3 or iCloud); nothing copied or reworded from the textbook; none of its characters' names.
- No sentence the pattern's card already shows, and none of the sentences its pairs already ask.
- English: plain words, short sentences. No grammar jargon anywhere (not "complement", "clause", "adverbial"…).
- Do not ask anything that depends on 我恐怕…: his teacher has said both yes and no to it.

CHECK with  python3 tools/check_gramq.py --file tools/content/gramq/B3-L<n>.txt  (a pattern that only your new pairs cover is still reported "in no pair": ignore exactly that, and the count of six and of eight that comes with it once the pair is written) and  python3 tools/check_pairs.py --with <scratch>/pairs-L<n>.txt  until both are clean. Then run --list on each and reread every line with its pinyin: a reading the tool got wrong is forced in the Chinese, 你得(děi)去. Last, run  python3 tools/check_gramq.py --blind tools/content/gramq/B3-L<n>.txt  : for each bare sentence, could you tell whether it is a yes or a no? Rewrite the ones you can.

NEVER run a tool with --write. Edit no other file. No git commands at all, not even git status. Other writers are at work on the other lessons at the same time.

Reply with: what each pattern has (the checker's table), the new pairs' keys with their rival, and every line you are not sure of, with your reason: a "no" someone might still say, a sentence a Taipei speaker might word differently. Be honest and specific; a second reader gets that list first.

YOUR LESSON: Book 3 Lesson <n> (index <index>), patterns <ids>. Without a rival so far: <ids and ideas>.
```
