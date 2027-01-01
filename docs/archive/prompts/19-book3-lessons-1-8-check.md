# Prompt 19: Book 3 Lessons 1 to 8, checked against every page

From Thorne, written with my consulting session on 31 December 2026. This file is `docs/prompts/19-book3-lessons-1-8-check.md`. Its twin is prompt 18, which builds Lessons 9 to 12. **They run at the same time, in two windows.**

**What I want:** these eight lessons are already in the app. Go through every page of volumes 3-1 and 3-2, put right whatever is wrong, and fill in whatever is thin.

**Why it is needed.** Lessons 5 to 8 were typed from my photos of the printed book. One grammar page was blurred and one reading page was missing. The publisher's own files have never been compared with them. For Lessons 1 to 4 the words came from the files, and the explanations were written after.

Read CLAUDE.md, docs/handoff.md, docs/content.md, docs/writers-briefs.md, docs/term-system.md and prompt 11. The usual rules hold: decide and act, write decisions down, one commit a release, the harness, the release check, the checker's PASS. If some releases are already built, go on from the first one that is not.

## TWO SESSIONS AT ONCE

Prompts 18 and 19 run at the same time on this Mac. 18 owns Lessons 9 to 12, 19 owns Lessons 1 to 8. They share `data/*.js`, which are one long line each, so two edits always clash. These rules keep that from hurting anything:

1. **Nobody works in the main folder.** `~/Desktop/zika` stays on `main` with nothing unfinished in it. Each session has a worktree of its own, made from the newest **local** `main`:
   - 18: `git worktree add -b book3-new .claude/worktrees/book3-new main`
   - 19: `git worktree add -b book3-check .claude/worktrees/book3-check main`
   If yours is already there from an earlier night, go on in it.
2. **One lock for the main folder:** `mkdir ~/.cache/zika-book3/landing`. If it already exists, the other session is landing: do other work and try again later. Write your prompt's number and the time in a file inside it, and remove the folder when you are done. A lock older than three hours whose owner has made no commit since is dead: take it over and say so.
3. **First, under that lock:** the prompt files 17, 18 and 19 may still be uncommitted in the main folder. If they are, commit them there with their lines in `docs/prompts/README.md`, before you make your worktree. If anything else is unfinished there, stop and tell me.
4. **Landing a release**, under the lock: rebase your branch on `main`. For every generated file (`data/*.js`, `sw.js`, `index.html`, `assets/strokes.json`, `assets/radicals.json`) take `main`'s version and **run the tools again** from the source files; never merge those by hand. Take the next free version number now, not before. Then `stamp.mjs`, `check.mjs`, the harness, and a PASS from `verify-app` on these exact files. Then, in the main folder, `git merge --ff-only <your branch>`. Release the lock.
5. **Only 18 adds words.** New ids go on the end, so 19 never adds one: it puts a missing word on its report instead.
6. In shared text files (`book3_grammar.py`, `pairs.txt`, `traps.txt`, the notes in `docs/`) each session touches only its own lessons and its own heading.
7. Each checks its own build on its own port, with at most three harness jobs at once.
8. **The DangDai window can serve one session at a time.** Lock: `mkdir ~/.cache/zika-book3/screen`, the same way. Reading the files needs no lock.

**Push nothing without my yes.** Never touch my real deck, the sync room or a device. No prompt 17 work until both of these are finished.

## THE SOURCE, AND EVERY PAGE OF IT

I have downloaded all of Book 3 in the DangDai app. My consulting session opened both new volumes on 31 December: 3-2 (Lessons 5 to 8) and 3-3 (Lessons 9 to 12) both open, with their grammar lists.

- **Read the files first, not the screen.** docs/content.md ("Where the content comes from") says how to find them: `mdfind -name ".syd" | grep SoyongMebook`. `MBLCECC008` is Lessons 1 to 4, `009` is 5 to 8, `010` is 9 to 12. The words are in the `.sqlite`, the page pictures are PNG files you can open and look at, and the grammar text is in the `.syd`. **Open them read-only and change nothing in that folder.**
- **Use the screen for what the files do not show**, and to settle a doubt, if this session can see the screen. In the app: open the volume, then START for the pages, or Vocabulary, Chinese Character, Grammar, Bits of Chinese Culture and Practices. Do not press the bin at the top right: it deletes the volume. Go in short steps: after a tap the page takes a second to slide in.
- If the files of a volume cannot be found or read, do it all from the screen. If you have no screen either, stop and tell me.
- **Every page means every page.** Keep a list outside the repository, `~/.cache/zika-book3/pages-<your prompt>.md`, with one line for each page picture and each grammar point: its name, read or not, and what it gave. A lesson is finished when none of its lines is empty. Report the count.
- **What may go into the app:** words with their pinyin, part of speech and meaning, the lesson titles, the pattern names. **What may not:** a dialogue line, a reading, an example sentence, an exercise or a page picture, not even reworded line by line. The repository is public. Read the pages to know exactly how a word and a pattern are used, then write your own sentences.
- **When sources differ:** my teacher first, then this app, then the printed book. Write each difference down.

## THE ORDER

Class started Lesson 6 today. The Lesson 5 test is on Monday 4 January, and Lesson 6's 聽寫 are on 5 and 6 January. So: **5 and 6 first, then 7 and 8, then 1 to 4.**

| Lesson | 聽寫 1 | 聽寫 2 | Lesson test |
|---|---|---|---|
| 5 | done | done | Mon 4 Jan |
| 6 | Tue 5 Jan | Wed 6 Jan | Fri 8 Jan |
| 7 | Tue 12 Jan | Wed 13 Jan | Fri 15 Jan |
| 8 | Mon 18 Jan | Tue 19 Jan | Thu 21 Jan |

## WHAT IS THERE NOW (counted on v105)

| Lesson | Words | Phrases | Word pages | Grammar points | Stories |
|---|---|---|---|---|---|
| 1 | 56 | 265 | 53 | 7 | 2 |
| 2 | 56 | 277 | 56 | 7 | 2 |
| 3 | 74 | 303 | 68 | 9 | 2 |
| 4 | 64 | 284 | 59 | 8 | 2 |
| 5 | 68 | 328 | 67 | 8 | 2 |
| 6 | 66 | 317 | 65 | 8 | 2 |
| 7 | 75 | 362 | 73 | 7 | 2 |
| 8 | 85 | 411 | 83 | 8 | 2 |

Each grammar point's own card has two example sentences.

## RELEASE A: LESSONS 5 AND 6 RIGHT, AS SOON AS YOU CAN

1. **The words.** `python3 tools/import_dangdai.py --book 3 --volume …/MBLCECC009 --words tools/content/book3_words_L5-8.txt --compare` lists every difference and writes nothing. Then read every word of both lessons against its page as well, since a tool cannot see what both sources have wrong.
2. **Each difference gets a decision and a line** in `tools/content/book3_fixes_L1-8.txt`: word id, field, old, new, why. A small script applies that file to `WORDS`, so it can be run again after each rebase. **An id never changes, no word moves to another place, and no word is taken out.** My cards hang on them. A word the volume has and we lack goes on the report.
3. **The grammar, point by point.** Read the whole point in the book: the function, the structures, negative, question, the usage notes. Then read our card. Is the idea right? Is a structure missing that the book teaches? Is our trap true, or stricter than the book? Three were doubted before: the traps of 6.1, 6.2 and 7.2. Page 54 of the printed book (the end of Lesson 6 Ⅲ, the start of Ⅳ) could not be read then: read it now.
4. **Look at what hangs on a correction:** if a pinyin, a meaning or a pattern changes, then its phrases, sentences, pairs, stories, listening and Kate's clip may be wrong too. A clip that is now wrong is switched off so that the device's voice says it, and joins her queue. Spend no credits.

Tell me "ready to push" as soon as this has its PASS, with what changed for Lesson 5 in a list I can read in one minute before the test.

## RELEASE B: LESSONS 7 AND 8, THE SAME

## RELEASE C: LESSONS 1 TO 4, THE SAME

With `MBLCECC008`. The importer skips lessons that are already in, so write the comparison as a dry run of the volume against `WORDS`, and keep it as an option of the tool: it will check Lessons 9 to 12 one day too.

## RELEASE D: FILL WHAT IS THIN

Only now, when all of it is right.

1. **Grammar cards.** Two examples are not enough to feel a pattern. Give each of the 62 points six, grouped: the everyday use first, then the negative or the question where there is one, then one that stacks an earlier pattern. Each with its English. Yours, never the book's.
2. **What the book teaches and we do not.** From your page list: a second use of a word, a structure of a pattern, a fixed phrase, a Taiwan note from Bits of Chinese Culture. Put each where it belongs (a phrase, a word page, a card's note). Do not make a new screen for it.
3. **Overlaps.** Where a point of Lessons 1 to 8 extends or competes with an earlier one, the card says so in one line, names the lesson, and says what changed. The earlier card gets a short line pointing forward.
4. **Words with no page or no phrases** that are not people's names: fill them.

Leave the drills, the wrong choices and new pairs alone. Prompt 17 does those next.

**The Chinese is read twice:** one writes, another reads every line as a teacher in Taipei would. Taiwan words and readings, traditional characters, and only words met by that lesson. Doubts go on the lists on the Desktop.

## DONE WHEN

- Every page of volumes 3-1 and 3-2 has a filled line in the list.
- Every word, reading, meaning and pattern of Lessons 1 to 8 agrees with the book, or stands on a list with the reason.
- On a copy of my deck, every card, rung, count and id is where it was.
- content.md, the roadmap, the feature map and the hand-over are true.

**At the end, one short report:** what was wrong and is now right, by lesson, worst first; what changed on a card I have already studied; pages read out of pages there; where the book, the printed copy and my teacher differ; what nobody has checked; and "ready to push" or what stopped it. Then stop.
