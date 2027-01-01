# Class sentences — what the teacher said and corrected

**To bring a lesson in** (added on 2 January 2027 by the app's own session): put the lesson's files here and run `node tools/class_in.mjs`. It says which lines do not fit and why, builds the rest into the app and checks it. `node tools/class_in.mjs --look FOLDER` reads files somewhere else and changes nothing. No code has to change for a new lesson.

What the command forgives, and what it asks (2 January 2027): a list's `- ` or `1. ` in front, a table's bars, its heading and the line under it, a `-` in an empty field and characters nobody can see are taken off or passed over. The same line twice goes in once. Named and left out: a file that is not UTF-8, a day there is no such date for, a line with one of the course's own people (陳月美, 安同). **Anybody else's name is for the writer to keep out: the app and these files are public.** The command only asks: at the top of its report, *Is this a person?* lists what looks like a name (王小明, a capital inside the pinyin), takes the line all the same, and misses names made of everyday words (小美). Write 同學. Waiting: pinyin with tone numbers or with no tones at all, and readings no machine gets right (下午一點, 一年級, 排成一行). Taken and named: pinyin that is not the course's own reading, a target word that is not in its sentence. The report speaks of the lines that are not in the last commit, so that what somebody has just written stands on its own.

Written on 11 December 2026 by Thorne's consulting session (the one that can read his class notes in Notion, which are made from his Wispr recordings of class). The developer session never writes these files; it reads them. More lessons are added the same way.

## Files

- `B3-L<n>.txt`: one sentence per line, six fields separated by ` | `:
  `Chinese | pinyin | English | target word | grammar point | source`
  - **pinyin may stay empty.** A machine pass once got 得, 長 and other two-reading characters wrong, so the app fills a line in only when its course and its dictionary read it the same way. The other lines (about one in four) wait, and `class_in.mjs` prints each with the reading to check: write the right one in here.
  - **target word** is always inside the sentence: the grammar point's own word where the sentence shows one, otherwise a word of that lesson's vocabulary.
  - **source**: `老師` she said it or recast it in class; `同學` a classmate's sentence she accepted.
- `B3-L<n>-corrections.txt`: one pair per line, `what a student said | what she changed it to`. A `／` on the right separates two versions she offered.
  - **Two more fields, both optional** (since 2 January 2027): `what a student said | what she changed it to | pattern | why`. Lines with two fields stay as they are.
  - **pattern** is the grammar point it is about, in the characters the app's Grammar tab has (從來, 不但…還…, 對…來說), of that lesson or an earlier one. Left empty, the app looks for the lesson's own patterns in the two sentences, which finds about one in three and lists them as guesses. A pattern of one character (滿, 看, 由) is never guessed. A correction about a word and not about a pattern has `-` there: the app then looks for none. Only a pattern written here brings its rule ("What has to be true") onto the screen; one the app found itself does not, because it is often not what she corrected.
  - **why** is one short line in English, only when she gave a reason: `It did not happen, so 沒 and not 不.` Do not make one up. It is shown under her version, and never before he has tried.

## Rules

- She is the authority. A sentence is never reworded; one that looks wrong goes on a list for Thorne.
- Nothing here is the textbook's text: the book's examples, the dialogue lines and her retellings of them were left out.
- No classmate is named. Names were replaced with 同學. Her jokes about people were left out.
- Sentences written by Claude for Thorne ("mine" on the Notion pages) were left out; the app writes its own.
- Traditional characters, as on the Notion pages. Numerals are as she said them.

## Counts on 11 December

Lesson 1: 47 sentences. Lesson 2: 51. Lesson 3 (first day of class only): 39.

## Class words (added late on 11 December)

- `B3-L<n>-words.txt`: every word she used in class beyond the textbook's list, from the running word lists on Thorne's Notion lesson pages. Seven fields separated by ` | `:
  `word | pinyin | meaning | group | class day | 🇹🇼 | course lesson`
  - **pinyin** is copied from the Notion page. Where it is given it is the authority, Taiwan readings included (期 qí, 垃圾 lèsè, 訊息 xùnxí, 品質 pǐnzhí). Some entries hold only the hard syllable and some are empty: complete those, never replace one that is given.
  - **group** is the heading she grouped that day's words under; **class day** is month/day.
  - **🇹🇼** marks Taiwan usage; the meaning often carries the mainland form in brackets.
  - **course lesson** is filled when the word is already a course word.
  - Lines starting `# ?` could not be read into the format.
- Counts on 11 December: Lesson 1: 297 words. Lesson 2: 426. Lesson 3 (first day only): 90. 813 in all, 226 of them already course words. A word that came up on more than one day is listed once, under the first lesson it appeared in.
- `../notion-links.txt` holds the links into his Notion notes, down to each grammar point's own heading. The block ids were read off the pages; never invent one.
