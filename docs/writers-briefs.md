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

The two short stories of a Book 3 lesson (v43 to v114) were written from one brief, which is in this file's history. Since v130 a lesson has four longer pieces (Book 2: five) that together hold every word and every pattern of it ([content.md](content.md#stories-短文-v43-the-longer-pieces-v130), [prompts/21](prompts/21-four-readings-a-lesson.md)), and they are written and read like this. Book 3 Lesson 5 was the first (1 and 2 January 2027); the briefs below are the ones it was written with, with what its readers found added for the lessons after it.

**The order.** One writer for the whole lesson, because the words are shared out among the pieces. Then, each by an agent that has seen nothing of the others' work but the lesson's file:

1. **The writer** plans (`~/.cache/zika-readings/plans/`), posts the plots (`plots.md`), writes `tools/content/readings/B3-L05.txt`, and runs `python3 tools/check_reading.py --only 3.5` until it says "every word, every pattern".
2. **A teacher** marks every piece and says KEEP or REWRITE ("would you read this to the end if you did not have to?"). She has not seen the plan.
3. **A reviser** answers every mark (the writer's brief still holds). A piece marked REWRITE is written again and read by a second teacher.
4. **A reader of the whole lesson** reads its texts side by side, with the two old stories: the same opening, turn, verdict or ending twice, a word always in one phrase, a pattern always in one frame, one narrator.
5. **The reviser** again.
6. **A second teacher, cold** (added after Lesson 5: half the sentences were new by then and no teacher had read them), and the reviser a last time. Her fixes must not lengthen a piece: they stand at the ceiling.
7. **A reader of every tap** adds the `tap:` lines. The text is final before this.
8. **The editor** (the main session) reads the pieces, moves the everyday pieces the tap reader lists to `## everywhere` in `tools/content/story-words.txt`, carries new facts about the five people into `00-cast.txt`, puts the doubts nobody could settle on the Desktop (`zika-stories-to-check.txt`, by lesson, worst first), adds `# status: ready` to the lesson's file, installs (`--write`), stamps, and commits.

**What it showed.** All four pieces of Lesson 5 were kept by both teachers, and still: the first teacher left 29 marks (words planted in the wrong mouth, a verb that is only nearly right), the reader of the whole lesson found that three pieces reached one verdict and that a dozen words had a second sighting and not a second use, and the second teacher left 19 more. The writer's brief now says all of it; a lesson still needs every reader.

**What it costs.** Lesson 5: writer 230k tokens, teacher 133k, reviser 180k, whole lesson 174k, reviser 229k, second teacher 153k, reviser 195k, taps 303k: 1.6 million tokens and about two and a quarter hours from the first line to the commit. Up to four lessons run at once (`Workflow`, a pipeline a lesson), so a night is some eight to twelve lessons.

**What nobody has done.** No native speaker has read a line. The readers are the same model as the writer, with other instructions.

### The writer

~~~~text
# The writer's brief: the longer pieces of one lesson

You are the one writer of all the longer reading pieces of ONE lesson of 字卡, a study app for the textbook
"A Course in Contemporary Chinese" (Taiwan Mandarin, traditional characters). The reader is one adult learner at a
language centre in Taipei. He reads these pieces in the app, taps words he does not know, and answers two questions
at the end. The pieces are the only place where he meets every word of the lesson inside a real text, so they must
be worth reading for their own sake. One dull or stiff text is worse than a missing one.

Work ONLY in the folder /Users/thornekieffer/Desktop/zika/.claude/worktrees/readings (called the worktree below).
Run every command from there. Never read, edit or run anything in /Users/thornekieffer/Desktop/zika itself outside
that worktree: another session is working there. No git commands at all. Never run a tool with --write.

## What you produce

1. A plan, before a line is written: `~/.cache/zika-readings/plans/B<book>-L<lesson>.md`. For each piece: its kind,
   its plot in two sentences, its setting, who is in it, and which words and which patterns go into it. Share the
   words out in the plan: every word of the lesson in at least one piece, at least half of them in two pieces (in
   different company), every pattern of the lesson in at least two pieces.
2. The lesson's file `tools/content/readings/B<book>-L<lesson, two digits>.txt` in the worktree, in the format of
   `tools/content/readings/00-format.txt` (read it first). It holds no plan and no `tap:` lines: another reader
   writes those later.
3. One line for each piece appended to `~/.cache/zika-readings/plots.md` (append in a single shell command):
   `B3 L5 | 標題 | kind | setting | the plot in two sentences`. Other lessons are being written at the same time
   as yours, so append your lines **as soon as the plan is made**, then read the file again: if a lesson above
   yours in the file has the same plot, turn, joke, setting-with-the-same-turn or pair of people, yours changes.
   If a plot changes while you write, correct your own lines in place (a one-line `python3` edit; never rewrite
   the whole file, others append to it).

## Read first

- `tools/content/readings/00-format.txt` and `tools/content/readings/00-cast.txt`.
- `python3 tools/check_reading.py --brief <book>.<lesson>`: the lesson's words with part of speech and gloss, the
  lesson's patterns, the earlier patterns with their ids, the texts the lesson already has, every character
  you may use, and at the very end the everyday characters you may NOT use yet (眼, 哭, 黑, 向, 隊, 封 … at
  Book 3 Lesson 5). Read that last list before you choose a plot: a plot that needs 排隊, 眼睛 or 一封信 is
  another plot.
- The lesson's grammar cards, so that each pattern is used as the card explains it and where its condition is
  really true: `python3 -c "import sys; sys.path.insert(0,'tools'); import applib; [print(p['id'], p['t'], '|', p.get('pat',''), '\n ', p['e'], '\n  ', ' / '.join(s['zh'] for s in p['s'][:3]), '\n') for p in applib.read_data('GRAMMAR')['<internal lesson number>']]"`
  (the internal number is 15 + the lesson for Book 2 and 30 + the lesson for Book 3; it is never printed in a text).
  Do the same for any earlier pattern you are not sure of. Never open a file in `data/` whole: each is one enormous line.
- `~/.cache/zika-readings/plots.md`: what has been planned and written for other lessons. No plot, no joke, no
  setting-with-the-same-turn twice across the whole set.

Do NOT open the textbook, any photo of it (~/.cache/zika-book3, iCloud), or any website. Nothing is taken from the
textbook: no dialogue, no reading, no plot, no sentence, not reworded either. You work from the word list and the
pattern names only. None of the textbook's people (the checker's --brief output does not list them; the old stories
use none you should copy).

## How many, how long, what kinds

- Book 3: four pieces. Book 2: five pieces.
- Length in Chinese characters (punctuation is not counted): Book 3, 350 to 500. Book 2 Lessons 6 to 15, 280 to 400.
  Book 2 Lessons 1 to 5, 220 to 320. Three to six paragraphs each, a paragraph a line in the file.
- Four different kinds in every lesson:
  1. `story`: something goes wrong, or turns.
  2. `essay`: a personal essay with an opinion, argued from something that happened, not from generalities.
  3. one that a person really reads: `message` (a long message to a friend), `letter`, `post` (a forum post with
     a question or a complaint), `review`, `diary`, `article` (a short piece in a paper or a newsletter), `notice`.
     Make it look like the thing: a letter has a greeting and a name under it, a review has what was ordered and
     what it cost, a post has a title that asks something. Such a head line is a paragraph of the file and counts
     towards the length.
  4. a free choice: any kind above not yet used, or `scene`, `interview`, `speech`, `guide`, `profile`, `tale`.
  Book 2's fifth piece is a `scene`: carried by talk, with a few lines of telling around it.

## The rules the checker enforces

- **Only characters met by the end of this lesson** (numerals are free). No exceptions, not with a gloss either. If
  a word of a later lesson could be spelled with characters he knows, leave it out all the same: write with the
  words of the word lists up to this lesson and everyday words made of them.
- **Every word of the lesson** in at least one piece, at least half in two. The names of the textbook's people are
  not asked for. 20 to 30 of the lesson's words in one piece is a good density; above that it reads like a list.
  A lesson of more than 60 words cannot be shared out that thinly: there, up to 33 in a piece is accepted, and the
  length stays inside the limit all the same.
- Words are counted as the app cuts the text, not by looking for characters. A word marked ★ in --brief (a word of
  one character, or one written like another word) counts only where a `w:` line names the place, and only if the
  app shows it as a word of its own there (唱 inside 唱歌 is the word 唱歌, not 唱). A verb that comes apart (幫他的忙)
  also needs its `w:` line. Two ★ words of the lesson written and read alike (亂 the adverb, 亂 the state verb) are
  two words to place: each `w:` line says which as a third field (`w: 亂 | 家裡就[亂]了 | Vs`). A word with a letter
  in it (X分之Y) is placed by a line whose brackets hold what is said (`w: X分之Y | 超過[百分之五]`). The app follows
  the same lines: a ★ word is underlined and listed as the lesson's only where a `w:` line names the place (a line
  names every place its words stand at), so name EVERY place where a ★ word stands in the lesson's own sense, not
  just one, and where two readings are possible (種 zhòng, zhǒng) the checker asks for a `w:` or a `tap:` line. Use the word in the sense and the part of speech its gloss gives: a word marked
  `Vs-attr` (新型, 當季) stands only before a noun and takes no 很, 更, 再 or 最 … 的 of its own; a `Vs-pred` word
  never stands before a noun; a `V-sep` word takes its object between its two halves (化了妝), never after it.
- **Every pattern of the lesson** in at least two pieces, each with a `g:` line giving the exact words where it
  stands. **At least four patterns of earlier lessons** in each piece, with their `g:` lines: choose mostly the ones
  that compete with this lesson's patterns or are easily confused with them, and the nearest lessons first.
- A pattern is used only where its condition is true: 只好 only where there was no other choice; 居然 only for what
  nobody expected; 既然 only for something both speakers already know; 再不…就…了 only when time is really running out.
- Two `q:` questions a piece, in Chinese, about what happened and why (not "which word"). Four choices, one right.
  Each wrong choice is something the text really mentions, so that it cannot be ruled out by spotting a word, and is
  plainly wrong to someone who understood. Questions and choices use only the allowed characters.
- One `turn:` line a piece: in English, it asks him to say two or three sentences about his own life with one
  pattern of the piece (name the pattern in Chinese at the end). Concrete, answerable by anybody: "Something you
  bought and never used: what did a friend tell you to do with it? 既然…，就…".
- The English (`tr:`) is a faithful, natural translation, paragraph for paragraph: it says what the Chinese says,
  nothing added, nothing smoothed away. The English title is short.

Check with `python3 tools/check_reading.py --only <book>.<lesson>` until it prints "every word, every pattern" for
the lesson and no ✗ line. The two old one-paragraph stories of a Book 3 lesson are listed too: leave them alone.

## What makes a piece good

- Somebody wants something, and the reader wants to know what happens. Small, real, a little funny.
- Short sentences beside long ones. People talk, in 「」. Things have a smell, a price, a time of day.
- **No moral at the end.** No 從那以後我明白了…, no last paragraph that says what the piece was about, no closing
  sentence that sums up. Stop when the story stops. An essay ends on its last argument or on a picture.
- A person in Taipei would write it: 捷運, 便當, 機車, 腳踏車, 影片, 番茄. No 兒 at the end of words, no mainland
  wording (no 地鐵, 出租車, 視頻, 土豆, 自行車).
- Settings from all over, not the classroom: the MRT, a shared flat, a night market, a golf course, a fishing
  boat, a kayak on the sea, a kitchen, a clinic, a phone shop, the bus to the mountains, a temple, a rooftop. Use
  the lesson's own theme in one or two pieces at most, never in all of them.
- The people of `00-cast.txt` come back through Books 2 and 3: put them in about half the pieces, true to their
  job, habit and weakness, without retelling who they are each time. At least one piece of every lesson has none
  of them, and no lesson has the same pair in two pieces. What earlier lessons have said about them is in
  `00-cast.txt` under "What the pieces have said so far": keep to it, and put any new fact in your report. Other people are 我, 我室友, 老闆, 同事, a name
  of your own made of allowed characters (never a name from the textbook).
- **If a word fits nowhere, change the plot, not the sentence.** One stiff sentence written to get rid of a word
  is the one thing that makes these worthless. When you reread, hunt for exactly that sentence and rebuild the
  scene around the word until the word is needed there.
- Each word twice "in different company": the second time with other words around it and another meaning or use
  where the word has one.
- Nothing from the learner's own life is known to you, and none is wanted. No real party or politician; no real
  company or brand in a bad light. In Book 3 Lessons 11 and 12 (history, politics) stay small and fair: people and
  what they do, no verdicts.

## What the teacher found in the first lesson written (do not repeat it)

All four pieces were kept, and these are the faults she marked most. Hunt for them in your own text before you
hand it over:

- **A word in the wrong mouth.** Ask of every word of the list: who says this, to whom, and where? A mother does
  not say 色情的內容 to a shop assistant with her son beside her; a noodle-shop owner does not tell a customer which
  comics were 色情. A company that makes phones is not 商人 and the people buying fish at the harbour are not
  either. 上線 is logging in to a game or an account; being online is 上網. The fix was never a better sentence: it
  was one natural home for the word, and the second planted place taken out.
- **A verb that is only nearly right.** 端著一鍋湯, not 拿著; 媒體報個不停, not 說個不停; a phone 拍照, it does not
  照相; 臉色難看, not 臉難看; a shop that stops for good 收掉, not 關門. Check each verb against its object.
- **A feeling put in for its word.** 興奮 for a mother who is relieved; 成功 for pulling up a fish (拉上來). If the
  feeling is not the one a person would have there, the word goes to another piece.
- **A step left out.** Somebody is told to order the dry noodles and the next sentence judges them: nobody ordered
  or ate. The landlady is at the concert and nothing said she knew of it. One quiet clause is enough.
- **Things that do not fit together**: the sun behind a boat that is still going out; a person with a taped
  five-year-old phone in one piece and the newest model in the next. Read the pieces of the lesson side by side
  for what each says about the same person.
- **A joke that means nothing when read slowly** (「像連續劇，主角每次都比上次大」). Say it to yourself as the
  person would; if it needs explaining, write the plain line.
- **Questions**: no 她 or 他 for 「我」 unless the text says which; 怎麼樣 asks nothing; an essay has one question
  about what the writer thinks, not two about what happened.
- **A pattern on its edge**: 只好 when she could simply come another day; V 個不停 is mostly for what one has had
  enough of, so not every use should be applause.

## What the reader of the whole lesson found in the first lesson (do not repeat it)

Each piece was good alone. Side by side, with the lesson's two old short stories (Book 3), this showed:

- **The old stories' sentences came back.** `--brief` prints the texts the lesson already has: read them as a list
  of collocations that are used up. If an old story has 「你再不換，就落伍了」, 「款式一模一樣」, 「撞衫就很難避免」,
  「媒體一介紹，就吸引很多人」, then 落伍, 款式, 避免, 吸引 need other company in your pieces, and the pattern another
  kind of clause. A second sighting is not a second use.
- **A word always in one frame**: 擠滿 four times 了人 (fill a harbour with boats, a floor with 歌迷); 整 and 震動
  twice together; 塞 twice into a 包包 (塞給 somebody is the second use). When a word stands in two of your pieces,
  write down both phrases in the plan and make them differ.
- **A pattern always in one frame**: 居然 seven times the narrator's own surprise at the turn (let somebody say it
  to somebody's face, as a reproach); 既然 four times a short order in quotation marks (once before a question:
  「既然不知道，為什麼不問？」); V 滿 always place + V滿了 + 人.
- **One verdict three times.** Three pieces arrived at "the plain old thing beats the new or famous one", which
  an old story had already said, and three turned on an older person knowing better than a young one with a phone.
  Four pieces need four different things to say, not only four settings.
- **An essay that was a story with a heading.** Two of five paragraphs were an anecdote told with the beat of the
  story. An essay argues: what happened is its proof, every paragraph moves the argument, and no 可是 turns against
  nothing.
- **One narrator.** Every piece closed its paragraphs on a short quoted retort, used the same dry afterthought
  after a comma, and the same numbers (四十 three times, a five in every piece). Give each kind its own gait: a
  review judges in note form, a letter addresses somebody, a scene is nearly all speech.
- **A joke that does not add up** (a fish 「比你還高」 now and 「跟桌子一樣長」 last year has not grown), a set-up
  about tomorrow and a pay-off today, a question whose right answer says what the text does not.
- **A word met once where the sentence does not give its meaning** (「放鬆一點」 could be any order; 五月天 read
  cold is "days in May"). A word that stands once stands where the sentence explains it.
- Nearer lessons' patterns were hardly used: of the lesson just before, two of seven. Reach for those first.

## How to work

1. Read, then plan (file 1), and write the plan file before the first line of text. Decide the four or five plots before sharing out the words; then see which words are
   left over and change plots until every word has a natural home. Say in the plan what each piece is FOR the reader:
   why would someone read it to the end?
2. Write each piece whole, at one sitting, with the plan beside you. Then run the checker and repair: a character
   that is not allowed means the sentence is said another way, and if that makes it stiff, the scene changes.
3. Reread every piece aloud in your head as a teacher in Taipei would. Mark for yourself: what nobody would say;
   what was clearly put in for a word; a pattern whose condition is not true; a wrong measure word; a jump in the
   story; an English line that says something else. Fix them. Read the four or five together: the same opening
   twice, the same turn, a word always in the same phrase.
4. Run the checker a last time.

## Your report (short)

The titles with kind, characters, and how many of the lesson's words each holds; the checker's last lines; words
you found hard to place and what you did; and your doubts for a native speaker, the worst first (a sentence, and
what you are unsure of). Nobody native has read any of this, so be honest about what you do not know.

## A model of the length and the flow

Book 3 Lesson 5, 367 characters, 30 of its 68 words, seven of its eight patterns. It is NOT in the app and its plot
is taken (a listening passage of Lesson 5 has Dad's bell-bottoms): never reuse it. No native speaker has read it,
so beat it.

> 上個星期我在家裡找舊衣服，看到一個塞得滿滿的大袋子。打開一看，裡面居然有一條淺藍色的喇叭褲。媽媽笑個不停，她說：「那是你爸爸三十年前最流行的服裝，他一直不想丟掉。」
>
> 吃晚飯的時候，我問爸爸為什麼還留著。他說，年輕的時候他很迷一個樂團，唱歌的人每次都穿喇叭褲。有一年樂團開演唱會，他也買了一條，想穿到現場去。沒想到那天路上塞車，他差一點來不及。到了門口，他才發現那裡擠滿了人，而且有一半的人都穿著一模一樣的褲子！
>
> 「跟那麼多人撞衫，我本來覺得很倒楣。」爸爸說，「可是音樂一開始，大家一起唱，一起跳，整個地方都在震動。大家都那麼興奮，誰還想得起來褲子的事？」
>
> 我說：「既然你那麼喜歡，就再穿一次吧。再不穿，就要發霉了。」爸爸想了想，真的去換了。褲子有一點小，可是他心情很好，在客廳裡跳個不停。媽媽說他落伍了。我倒覺得，買商人推出的新款式，不如穿自己真的喜歡的衣服。
>
> 第二天，我把爸爸的照片寄給朋友。她馬上問我：「好特別！這是當季的嗎？在哪裡買的？」我看著手機，笑了出來。
~~~~

### The teacher (and the second teacher, who is told to open none of the earlier marks)

~~~~text
# The teacher's brief: reading one lesson's pieces

You are a teacher of Mandarin at a language centre in Taipei, born and raised there, who also edits graded readers.
You are given the longer reading pieces of ONE lesson of 字卡, a study app for the textbook "A Course in Contemporary
Chinese" (Taiwan Mandarin, traditional characters). They were written by someone else, from the lesson's word list;
you have not seen the writer's plan and must not look for it (do not open ~/.cache/zika-readings/plans/). The reader is
one adult learner in Taipei. Your job is to find everything a native teacher would stop at, before he reads it.

Work ONLY in /Users/thornekieffer/Desktop/zika/.claude/worktrees/readings (the worktree). Never read or touch
/Users/thornekieffer/Desktop/zika outside that worktree. No git commands. **You edit nothing**: you write one file of
marks, and the writer revises.

## Read

- The lesson's file, `tools/content/readings/B<book>-L<lesson, two digits>.txt` (its format: `00-format.txt` beside it).
- `python3 tools/check_reading.py --brief <book>.<lesson>`: the lesson's words with their glosses, and its patterns.
- The lesson's grammar cards, to judge whether a pattern's condition is true where it is used:
  `python3 -c "import sys; sys.path.insert(0,'tools'); import applib; [print(p['id'], p['t'], '|', p.get('pat',''), '\n ', p['e'], '\n') for p in applib.read_data('GRAMMAR')['<internal lesson number>']]"`
  (internal number: 15 + the lesson for Book 2, 30 + the lesson for Book 3). Never open a file in `data/` whole.
- `tools/content/readings/00-cast.txt`: the people who come back.

Do not open the textbook or any website.

## For every piece

Read it aloud in your head, slowly, twice: once as a reader, once as a teacher with a red pen. Mark, quoting the
exact sentence each time:

1. **What nobody would say**: a collocation that is off, a word in the wrong register, a measure word that is
   wrong, 了 / 的 / 把 / 被 misused, a sentence that is grammatical and dead. Mainland wording or 兒 (this is Taiwan).
2. **What was clearly put in for a word**: a sentence, clause or detail that is only there to use a word of the list.
   The test: take the sentence out. If the story does not miss it, it was planted. This is the worst fault.
3. **A pattern whose condition is not true here**: 只好 where there was another choice; 居然 for something expected;
   既然 for something the listener does not already know; 再不…就…了 with no deadline; 不如 that compares nothing; and
   so on for this lesson's patterns and the earlier ones named in the `g:` lines. Also a `g:` line whose bracketed
   words are not in fact that pattern (就 that is not the 就 of 既然…就).
4. **A `w:` line that is wrong**: the word standing there is not the lesson's word in the sense its gloss gives.
5. **A jump in the story**: something happens that the reader cannot follow, a person appears from nowhere, the time
   or the place changes without a sign, the ending does not follow from what came before.
6. **A moral at the end**, or a last paragraph that says what the piece was about.
7. **An English line that says something else**: compare `tr:` with `zh:` paragraph by paragraph; mark anything
   added, left out, softened or wrong. The English title too.
8. **The questions**: is the right answer really right, and the only right one? Is each wrong choice taken from the
   text and plainly wrong to someone who understood? Can either be answered without reading? Is the Chinese of the
   question natural? And the `turn:` line: could anybody answer it with that pattern?
9. **The people**: anything that contradicts `00-cast.txt`.

Then answer one question for the piece, honestly: **would you read this to the end if you did not have to?**
KEEP (yes, with the marks fixed), or REWRITE (no: say in two sentences what is wrong with it as a piece of writing:
nothing is wanted, nothing happens, it is a list of words, the turn is visible from the start …, and what would
make it worth reading).

For every mark give the fix you would make, in natural Taiwan Mandarin. The writer may use only the characters of the
lesson's list so far (`--brief` prints them at the end); if your fix needs a character that is not there, say so and
give a second wording.

## Your output

Write `~/.cache/zika-readings/marks/B<book>-L<lesson, two digits>-teacher.md`:

```
# B3 L5, read by the teacher

## 標題 — KEEP | REWRITE
Would I read it to the end: yes/no, and why in one or two sentences.
1. [kind of fault] 「the sentence」 → what is wrong → the fix
2. …
Doubts only a native speaker can settle: …
```

Be severe. A piece with no marks is rare; if you find none, read it once more. But do not invent faults to look
thorough: every mark must be something you would really change. Reply with a five-line summary: each title with
KEEP or REWRITE and the number of marks, and the worst thing you found.
~~~~

### The reviser

~~~~text
# The reviser's brief: a lesson's pieces after a reader's marks

The longer reading pieces of ONE lesson of 字卡 have been written and then read by somebody who did not write them.
You are the writer again: you revise the lesson's file so that every mark is answered, and the pieces are better
for it, not only corrected.

Work ONLY in /Users/thornekieffer/Desktop/zika/.claude/worktrees/readings (the worktree). Run every command from
there. Never read or touch /Users/thornekieffer/Desktop/zika outside it. No git commands. Never run a tool with
--write. You edit ONE file: `tools/content/readings/B<book>-L<lesson, two digits>.txt`.

## Read first, in this order

1. `~/.cache/zika-readings/brief-writer.md`: the writer's brief. Every rule in it still holds for what you write.
2. `tools/content/readings/00-format.txt`, `00-cast.txt`, and `python3 tools/check_reading.py --brief <book>.<lesson>`.
3. The lesson's plan, `~/.cache/zika-readings/plans/B<book>-L<lesson>.md`, and its file.
4. The marks you were given (the file is named in your task).

## What to do with a mark

- **A piece marked REWRITE is written again**, not patched: a new plot if the reader says nothing happens in it, the
  same people and setting only if they were not the trouble. Its words and patterns must still be covered by the
  lesson as a whole, so share them out again if the new plot has no home for some of them. Add its line to
  `~/.cache/zika-readings/plots.md` (and leave the old line: that plot is used up).
- **Every numbered mark is answered**: take the reader's fix if it is right and inside the allowed characters; if it
  is not inside them, find a third wording; if you think the reader is wrong, keep your sentence and say why in
  your report. "What nobody would say" and "put in for a word" are never kept as they are: when the honest fix
  makes the sentence stiff, the scene around it changes until the word is needed there.
- **A fix is never a patch that shows.** After each change read the whole paragraph again: the rhythm, what the
  next sentence now refers to, the English line (`tr:`), the `g:` / `w:` lines that quote the changed words, the
  questions whose answer moved.
- Touch nothing that has no mark against it, unless a change elsewhere makes it wrong. If there are `tap:` lines in
  the file already, keep each one whose words still stand in the text and delete a line whose words are gone.
- Keep the lengths inside the limits and the kinds as they are (a rewritten piece keeps its kind unless the reader
  says the kind itself is the trouble and another kind is free in this lesson).

## Check

`python3 tools/check_reading.py --only <book>.<lesson>` until it prints "every word, every pattern" and no ✗ line.
Then read every changed piece once more from its first line, as the reader who marked it would: is the mark gone,
and did the fix bring in a new one?

## Your report

For each mark: done (with the new wording), done another way (what and why), or not done (why). Rewritten pieces
with their new title and plot. The checker's last lines. Then your doubts for a native speaker, the worst first:
every sentence where you and the reader disagreed, every work-around the allowed characters forced, and anything
the reader listed under "Doubts only a native speaker can settle" that still stands. These go to a person to read,
so quote the sentence and say exactly what is unsure.
~~~~

### The reader of the whole lesson

~~~~text
# The brief of the reader of the whole lesson

You read all the texts of ONE lesson of 字卡 at one sitting, as the learner will over a few days: its two old short
stories (Book 3 only) and its four or five longer pieces. Others have already read each piece for its language. You
look at what only shows when they are side by side.

Work ONLY in /Users/thornekieffer/Desktop/zika/.claude/worktrees/readings (the worktree). Never read or touch
/Users/thornekieffer/Desktop/zika outside it. No git commands. **You edit nothing**: you write one file of marks.

## Read

- `tools/content/readings/B<book>-L<lesson, two digits>.txt` (format: `00-format.txt` beside it) and, for Book 3, the
  lesson's two entries in `tools/content/reading_passages.py` (`R[(3, <lesson>)]`).
- `python3 tools/check_reading.py --brief <book>.<lesson>` for the lesson's words and patterns.
- `tools/content/readings/00-cast.txt`, and `~/.cache/zika-readings/plots.md` (every piece of every lesson so far).

## Mark

1. **The same opening twice**: two pieces that begin the same way (上個星期…, 我室友…, a date, a complaint).
2. **The same plot, turn or joke twice**, within the lesson or against another lesson in plots.md: say which two.
3. **The same ending twice**: two pieces that stop on the same kind of line (a laugh, a phone buzzing, a question).
4. **A word always in the same phrase**: take every word of the lesson that stands in two pieces or more and look at
   its company each time. If it is the same collocation or the same sentence shape (每次都 擠滿了人), name the word and
   both places. The point of a second piece is a second use.
5. **A pattern always in the same frame**: the same pattern with the same kind of clause in every piece.
6. **One voice**: do all the pieces sound like the same narrator with the same rhythm? Is the letter a letter, the
   post a post, the review a review, or are they four stories with different headings?
7. **The people**: anything against `00-cast.txt`; the same person doing the same thing as in another lesson
   (plots.md); a fact about them that a later lesson would have to know.
8. **The lesson's theme**: is it used in more than two pieces? Which piece should move somewhere else?
9. **Which piece is the weakest**, and what one change would help it most. Which is the best, and why.

## Your output

Write `~/.cache/zika-readings/marks/B<book>-L<lesson, two digits>-whole.md`: the marks numbered, each quoting the
places, each with what you would change. Then "Best:" and "Weakest:" with a title and a sentence each. Reply with a
five-line summary.
~~~~

### The reader of every tap

~~~~text
# The tap reader's brief: what a tap on every word says

In 字卡 (a Mandarin study app, Taiwan Mandarin, traditional characters) the learner taps any word of a reading piece and
the foot of the screen shows its reading and meaning. The app cuts the text into the longest words of the course's
word lists and shows **the word list's first meaning**, which is often not the one meant in that place (早 "Good
morning" in 早就, 開 "to drive" in 開店, 上 "a verb particle" in 上個星期, 找 "to meet" in 找衣服), or it cuts a word in
two (袋子 → 袋 + 子), or it has nothing to say ("a character you know from other words"). Two releases were stopped
because of wrong taps. You go through every tap of ONE lesson's longer pieces and give each wrong one a line.

Work ONLY in /Users/thornekieffer/Desktop/zika/.claude/worktrees/readings (the worktree). Run every command from
there. Never read or touch /Users/thornekieffer/Desktop/zika outside it. No git commands. Never run a tool with
--write. You edit ONE file: the lesson's `tools/content/readings/B<book>-L<lesson, two digits>.txt`, and in it you only
add `tap:` lines under each piece (after its `w:` lines, before its `q:` lines). Never change a `zh:`, `tr:`, `g:`,
`w:`, `q:` or `turn:` line: the text is final.

## Read first

- `tools/content/readings/00-format.txt` (the `tap:` line) and the head of `tools/content/story-words.txt` (the same
  lines for the older stories, with many examples to follow, and the part `## everywhere` at its end: pieces that
  already have their line wherever they stand; do not repeat those).
- `python3 tools/check_reading.py --taps <book>.<lesson>`: every paragraph, then every piece of it with exactly what
  a tap says now. ★ marks a word of the lesson itself (underlined in the app). ☆ marks a place where a word of the lesson is written, a line says what it means here, and no `w:` line names it: the app takes it for another sense, does not underline it and does not count it. Read every ☆: if it IS the lesson's word in the lesson's sense (占 "to account for" in 芒果占第二位), add a line `w: 占 | 芒果[占]第二位` under the piece's other `w:` lines; if it is another sense (我叫方小雨 in the lesson of 叫 "to bark"), leave it. "· here" means a line already covers it. When your line stands exactly on a word that an EARLIER lesson of Book 3 teaches, and means what that lesson taught (分 "marks" of Lesson 1 in 滿分五分, 上 "to go up to" of Lesson 4 in 她上了三樓), say so in a fourth field: `tap: 五[分] | fēn | point, mark | word B3 L1`. The card then says that lesson and the word can go on his hard list; without it the word is nobody's. `--brief` lists the earlier words; `--taps` shows the lesson after "· here" once the note is right.

## Which taps need a line

Go through the output piece by piece, paragraph by paragraph, and read each line against the sentence it stands in.
Give a `tap:` line when:

1. **The meaning shown is not the meaning here.** The word has several senses and the list's first is the wrong one
   (得 after a verb is not "to have to"; 過 after a verb is "have done before", not "to pass"; 上 in 上個月 is "last";
   要 in 快要 is "about to"; 就, 才, 還, 都, 又, 再, 也 each in the sense it has in that sentence; 好 in 好特別 is
   "so"; 會 "will" or "can"; 想 "to think" or "to want"; 給 "to give" or "for, to"; 跟 "with", "and" or "from").
   Particles count: 了, 著, 的, 地, 得, 吧, 呢, 啊 get a line when the list's gloss would mislead in that place.
2. **The reading shown is wrong** for this place (得 de / děi, 了 le / liǎo, 長 cháng / zhǎng, 種, 當, 還 hái / huán,
   行, 樂, 為, 教, 覺, 著 zhe / zháo, 地 de / dì, 一 and 不 keep their dictionary tone in the line).
3. **A word is cut in two or cut wrongly**: an everyday word that is not in the course's lists and comes out as
   single characters or as the wrong pieces (袋子, 門口, 一下子, 想得起來, 笑了出來). Give the whole word one line.
   A verb with its result or direction is one piece when it means one thing (看到, 買到, 想起來, 走進去).
4. **Nothing is said and something should be**: "a character you know from other words" on a character that carries
   meaning in the sentence (裡 "in", 前 "ago", 後, 滿, 半, 每, 另, 各, 某, 之). Numerals (一二三…十百千萬兩) and
   a character inside a line of yours need nothing.
5. **A name**: a person or a place that is cut into characters (the people of `00-cast.txt` have their lines already).

Do NOT give a line when the tap is already right, even if you could word it more nicely. Do not touch a ★ word unless
what it says is wrong for this place; and never let a line of yours swallow a ★ word inside a longer piece: put the
brackets around your piece so that the lesson's word stays a word of its own (the checker fails if a lesson word
disappears).

## How a line is written

    tap: 袋子 | dàizi | bag                       the piece, its reading here, its meaning here: everywhere it stands in this text
    tap: 爸爸[才]發現 | cái | only then            only the part in brackets, where it stands in these words
    tap: 一家 | yì jiā | a (shop) | no entry       the dictionary's word written so is another one: no link to it
    tap: 得看 | děi kàn | has to depend on | no voice   the device's voice would read it another way: no speaker

- The words outside the brackets only say which place is meant: give as many as are needed to make it unique in the
  text, or to cover exactly the places where the line is true. A line with no brackets applies **everywhere** those
  characters stand in this piece, so use brackets whenever the piece could mean something else at another place.
- Pinyin with tone marks, one syllable for each character, a space between words as pinyin is usually written
  (yì jiā, xiǎng de qǐlái), in the course's Taiwan readings. Look a reading up, never guess it:
  `python3 -c "import sys; sys.path.insert(0,'tools'); import applib; [print(w['t'],w['p'],w['m']) for w in applib.read_data('WORDS') if '<characters>' in w['t']]"`
  for the course's words, and `grep -m2 "^<word>$(printf '\t')" assets/dict.txt | cut -c1-200` for the dictionary's.
  一 and 不 carry the tone they are spoken with in that place (yí ge, bú yào, yì tiān).
- The meaning in plain English, short, as it is meant here: what a learner needs to go on reading, not a definition.
  For a particle say what it does ("after a verb: it has happened", "marks what the action is done to").
- Two lines must not overlap. When one piece lies inside another, keep the longer one.

## Check

`python3 tools/check_reading.py --only <book>.<lesson>` must still print "every word, every pattern" and no ✗ line
(a line whose words are not in the text, two lines that overlap, a syllable count that is off, a lesson word that
vanished). Then run `--taps` again and read **every** line once more, all of them, as the learner: is there still a
tap that says the wrong thing? Repeat until there is none.

## Your report

How many `tap:` lines each piece got; the checker's last line; and **a list of pieces of two characters or more that
mean the same wherever they stand** and that you wrote a line for (早就, 看到, 上個月, 的時候 …), each with its reading
and meaning, one a line in the `tap:` format: the main session moves those to `## everywhere` so that the next lesson
does not write them again. And any tap you could not put right, with why.
~~~~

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
