# Class sentences — what the teacher said and corrected

Written on 11 December 2026 by Thorne's consulting session (the one that can read his class notes in Notion, which are made from his Wispr recordings of class). The developer session never writes these files; it reads them. More lessons are added the same way.

## Files

- `B3-L<n>.txt`: one sentence per line, six fields separated by ` | `:
  `Chinese | pinyin | English | target word | grammar point | source`
  - **pinyin is empty on purpose.** A machine pass got 得, 長 and other two-reading characters wrong. Fill it from the course's own readings and check those characters by hand, then write it back here.
  - **target word** is always inside the sentence: the grammar point's own word where the sentence shows one, otherwise a word of that lesson's vocabulary.
  - **source**: `老師` she said it or recast it in class; `同學` a classmate's sentence she accepted.
- `B3-L<n>-corrections.txt`: one pair per line, `what a student said | what she changed it to`. A `／` on the right separates two versions she offered.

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
