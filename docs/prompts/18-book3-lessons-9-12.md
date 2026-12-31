# Prompt 18: Book 3 Lessons 9 to 12, the whole lesson each

From Thorne, written with my consulting session on 31 December 2026. This file is `docs/prompts/18-book3-lessons-9-12.md`. Its twin is prompt 19, which checks Lessons 1 to 8. **They run at the same time, in two windows.**

**What I want:** the rest of Book 3 in the app, built from every page of the last volume, as full as Lessons 5 to 8 are.

Read CLAUDE.md, docs/handoff.md, docs/content.md, docs/lessons-9-12.md, docs/writers-briefs.md, docs/term-system.md and prompt 11, which did this for Lessons 5 to 8. The usual rules hold: decide and act, write decisions down, one commit a release, the harness, the release check, the checker's PASS. If some releases are already built, go on from the first one that is not.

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

## THE DATES

| Lesson | Title | 聽寫 1 | 聽寫 2 | Lesson test |
|---|---|---|---|---|
| 9 | 網購時代 · The Age of Online Shopping | 22 Jan | 25 Jan | 27 Jan |
| 10 | 我住院了 · I'm Staying in the Hospital | 28 Jan | 29 Jan | 2 Feb |
| 11 | 台灣故事 · The Story of Taiwan | 15 Feb | 16 Feb | 18 Feb |
| 12 | 我要去投票 · I'm Going to Cast My Vote | 22 Feb | 23 Feb | 25 Feb |

A set opens three days before its 聽寫, so Lesson 9's first words are needed on **19 January**. The titles are as the DangDai app shows them. There is time, so do it well.

## RELEASE A: THE WORDS AND THE GRAMMAR OF ALL FOUR LESSONS

Land this first, and as early as you can: prompt 19 rebuilds on top of it.

1. **Import from the volume** with `tools/import_dangdai.py --book 3 --volume …/MBLCECC010`, `--dry-run` first. It was only ever run on volumes 1-1 to 3-1, so do not trust it blindly: check the number of words in each 生詞 against the page pictures, and read **every** entry against its page (word, pinyin, part of speech, meaning, order, which 生詞).
2. **Everything a new lesson touches**, as in prompt 11 section 1: strokes and parts for the new characters, levels, categories, class words, Notion links, sets, the parts of speech the book leaves out, names that are never asked in writing.
3. **The traps of prompt 11, again.** Look for: a word written like one I already have but with another reading or meaning; a word listed twice; a word I already learned from class or the Core 1000. That card, its id and its history stay exactly as they are. List every one of them and what happens to it, on a copy of my deck.
4. **All 25 grammar points** below, in the book's order. Read each point's page before you write it.
5. **The forecast.** Run `term_sim.mjs forecast` with the real word counts and replace the table in docs/term-system.md. 13 and 14 February were over 100 writes with made-up counts. If they still are, end the 春假 sweep two days sooner, and say what moves.

### The 25 points

The titles come from the app. The notes are my consulting session's, written without the pages, so **the page wins**. Write each card as I learn: sentence first, then the idea in plain words, then the short pattern, then the mistake to avoid. Name the earlier lesson when it extends or competes with one, and say what changed.

**Lesson 9**

| Id | Pattern | The idea | The trap, and what it connects to |
|---|---|---|---|
| g39-1 | 靠 | What or who gets you there: 靠自己, 靠打工付學費. | Not for a plain tool: 用筷子, not 靠筷子. 靠 is already a word of B3 L7. |
| g39-2 | 既…又… | One thing is two things at once. | Same subject, and both good or both bad. Like 又…又 (B1 L8), more written. 既然 (B3 L5) is another word. |
| g39-3 | …以內 | Inside a limit: 三天以內. | It goes after the amount. 不到 (B3 L1) says the number was not reached; 以內 sets the limit. |
| g39-4 | 占 | How big a part: A 占 B 的 + share. | Goes with 百分之… (B3 L8). |
| g39-5 | （在）NP 上 | "When it comes to": 在價格上. | An idea, not a place: compare 桌子上 (B1 L6). Its rival is 方面 (Lesson 12). |
| g39-6 | 給…帶來 | Something has an effect on someone, good or bad: 給大家帶來方便. | What is brought is an effect, not a thing you carry. |
| g39-7 | 結果 | What happened in the end, often not what was hoped. | 所以 explains why; 結果 tells what came of it. Often after 本來. |

**Lesson 10**

| Id | Pattern | The idea | The trap, and what it connects to |
|---|---|---|---|
| g40-1 | 至於 | Turns to the next thing: "as for …". | Something related has been talked about first. It does not open a talk. |
| g40-2 | 看 | "It depends on": 要看天氣. | Nothing is looked at. A question often sits on one side: 去不去要看…. |
| g40-3 | 一向 | It has always been someone's way. | 一直 can be one stretch without a stop. 從來 (B3 L4) wants 不 or 沒. |
| g40-4 | 拿…來說 | Takes one as an example. | 對…來說 (B3 L4) is "from someone's point of view". |
| g40-5 | 受 | Receives something you cannot hold: 受歡迎, 受影響. | Only certain words follow it. 被 (B2 L11) takes an action. Grows out of 受到…的影響 (B3 L3). |
| g40-6 | 動不動就… | At the smallest thing, again and again. | A complaint. Not for a good habit. |

**Lesson 11**

| Id | Pattern | The idea | The trap, and what it connects to |
|---|---|---|---|
| g41-1 | 到底 | Presses for the real answer. | Not with 嗎: 你到底去不去？ |
| g41-2 | 甚至 | The furthest case in a row. | 連…都 (B2 L14) can stand with it, and they do not mean the same. |
| g41-3 | 這麼說 | "So that means …", from what was just said. | 這樣一來 (B3 L8) follows from what happens, not from what someone said. |
| g41-4 | 跟 B 有關的 A | A has to do with B. | 的 before the noun. |
| g41-5 | 不得不 | Had to, though one did not want to. | Two 不 make a yes. Rivals: 只好 (B3 L2) and 非…不可 (B3 L4). |
| g41-6 | 以及 | "And", written, before the last item. | 跟 and 和 when speaking. |

**Lesson 12**

| Id | Pattern | The idea | The trap, and what it connects to |
|---|---|---|---|
| g42-1 | 只不過…（而已） | Makes it small: "it's only …". | 而已 closes the sentence. |
| g42-2 | 由 | Whose job it is: 由老師決定. | 被 (B2 L11) is what happens to you; 由 is who takes care of it. |
| g42-3 | 難道… | "Don't tell me …": the speaker cannot believe it. | It can take 嗎, and 到底 cannot. |
| g42-4 | 滿 | Reaches the full number: 滿十八歲. | The number follows. V + 滿 (B3 L5) fills a place. |
| g42-5 | 為 | For someone's good. | Read wèi here. 為了 (B2 L7) is a purpose. |
| g42-6 | （在）…方面 | "In the area of". | Rival of NP 上 (Lesson 9). 一方面 (B3 L6) gives two sides. |

## RELEASES B, C, D, E: THE REST OF EACH LESSON

One lesson a release, 9 first, each before its first set opens. The amounts are what Lessons 5 to 8 have:

- **Usage phrases** for every word: collocations first, then one or two sentences. Lesson 5 has 328, Lesson 8 has 411.
- **Sentences:** three a word, and at least five more a grammar point. Lessons 5 to 7 have 259 to 275 each.
- **Word pages** for every word that is not a name.
- **Pairs for 句型:** every one of the 25 points gets a rival where a real one exists. The best ones: 到底／難道, 不得不／只好, 一向／一直／從來, 由／被, 受／被, 上／方面, 拿…來說／對…來說, 結果／所以, 為／為了, 以內／不到.
- **Two stories and eight listening items** (six 對話, two 短文), in the lesson's situations but your own: buying online and sending it back, seeing a doctor and staying in hospital, an old story of Taiwan, class elections.

**Be fair with Lessons 11 and 12.** History and voting are real and near. Invent small, everyday situations. No real party, politician or candidate, and no side taken.

**The Chinese is read twice.** One writer writes, another reads every line as a teacher in Taipei would, and a third looks only for sentences where a wrong choice would also be right. Doubts go on `~/Desktop/zika-sentences-to-check-L<n>.txt` and the pairs list beside it. Taiwan words, Taiwan readings, traditional characters, and only words met by that lesson.

**No voice clips.** There are 3,068 ElevenLabs credits left until 18 January and they are not for this. The new words join Kate's queue (docs/voice.md), Lesson 9 first. Until then the device's voice reads them.

## DONE WHEN

- Every page of volume 3-3 has a filled line in the list.
- All twelve lessons of Book 3 open in the Library, in every drill and in the term, and nothing says "not in the app yet".
- On a copy of my deck, Lesson 9's first set opens on 19 January by itself, and no card, rung or count from before has moved.
- content.md, term-system.md, the roadmap, the feature map and the hand-over are true. lessons-9-12.md says it is done.

**At the end, one short report:** each release with its number, words and points by lesson, pages read out of pages there, where the book and the app differed, what nobody has checked (the Chinese by a native speaker, sound, real devices), and "ready to push" or what stopped it. Then stop.
