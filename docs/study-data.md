# The study record

Since v92 the app keeps what he did, answer by answer, and how long it took, so that it can be analysed later ("My amount of studying and time in the app can be tracked for data analysis later on", Thorne, 26 December 2026). The code is `js/study.js` (`sd*`). Nothing leaves the deck: the record syncs and is backed up with it, and two files come out by hand.

## What is stored

`S.study = { v: 1, days: { 'YYYY-MM-DD': { s, a, p, q, o } } }`. A day begins at 04:00, as in the term. 200 days are kept.

**`s`, the sessions**, one object each:

| Field | What it is |
|---|---|
| `s`, `e` | first moment, and the end of what counts, milliseconds since 1970 |
| `dv` | the device's id (its name is in `S.devs`) |
| `ch` | what he had chosen: `m30` thirty minutes, `c10` ten new characters, `free` until he stops, empty for study begun outside Start |
| `o` | what the session was for (v93): `w` write only, `r` Refresh only; left out for both |
| `t` | milliseconds studied by kind: `n` new characters, `m` new words made of characters he has met, `w` writing, `p` practice (v98, Learn again), `r` reading (and Refresh), `l` listening, `s` sentences, `g` grammar |
| `nc`, `nw` | new characters, new words |
| `w` | words written from memory, first try of the day |
| `a` | answers |
| `x` | how often the session was put right afterwards (a silence answered, an answer taken back); left out when never. In a merge the copy put right more often is the later one, then the one that ends later |

**`a`, the answers**, one string a device: `{ '<device id>': 'answer,answer,…' }`. An answer is about 15 letters:

`0k2jw3zc.c.3` = `0k2j` seconds since 04:00 in base 36, four letters · `w` its kind · `3` its grade · `zc` the word (`w` + this number in base 36; any other name follows a `~`) · `.c` the seconds it took, base 36 · `.3` days since it was last right, base 36, left out when it never was · a `+` at the end when it was written on the screen's pad.

Kinds: `n` learned (shown, copied), `c` written cold, `p` first write from memory, `w` write, `a` written again after a miss, `r` read, `l` listened, `s` sentence, `g` grammar, `t` tones, `q` a slip gone over (v96: one character of the word, so no count of the day's words reads it), `e` written in class, with the teacher's mark (v94; no session and no time, at noon on a day gone by), `o` practice (v98, below). Grades: 1 missed, 2 shaky, 3 right, 4 easy, `x` taken back. For `n` and `c` the grade's place holds how many of the word's characters were new.

**A grammar answer's name** (v116) says the pattern, how it was asked and which question: `g:g35-6/c1ab9` is pattern `g35-6`, `c` 能不能說 (`f` which one fits, `s` a sentence of his own, which he marks himself), and a number made from the question's words. Two more are not answers and have the kind `o` and grade 0: `g:g35-6/v`, a new pattern's card was shown to him in the minutes, and `g:g35-6/o`, he opened the card himself (once a day). Everything the app knows about how well he holds a pattern is read from these (`gkRead`, `js/gramknow.js`); there is no grammar record besides. A name without the `/` is from before v116: it says that the pattern was asked, and proves nothing.

**Practice, `o`** (Learn again, `js/again.js`), has grades of its own: `0` the word was shown to be copied (not an answer: a session's `a` does not count it), `1` missed, `2` shaky, `3` right the first time it was asked in the round, `4` right after that. No rule about how well he knows a word reads them, but two: a word shown or asked in practice today proves no long gap today, written (`tmSeen`) or read (`sdSeen`), and Refresh leaves it out, and "The ones I missed" on the Learn again sheet. A word started in a round, or one that was today's write, is logged as what it is (`n`, `p`, `w`), not as practice.

**`p`, time on paper** put in by hand: `{ at, dv, m, l, n }`, when it was put in, the device, minutes, lesson, a note; `x: 1` alone when it was taken out again. It counts in his minutes and never in his pace.

**`q`, how a 聽寫 or a test went** (v94, `js/marks.js`), under the day it was written: `{ at, dv, l, k, n, … }`, `k` being `d1`, `d2` or `test`, `l` the lesson, `n` its words. One row holds `rd`, the ids that were ready that morning, kept before the day's first write; another `w`, the ids marked wrong (and, for a test, `r`, those marked right: the rest was not on it), or `skip: 1` when he does not want to be asked. `x: 1` on one taken back; the last one that is not says how it went.

**`o`, the words started over** (v98, `tmOver` in `js/term.js`), under the day it was done: `{ at, dv, l, k, p, w }`, when and on which device, the lesson, the set (1, 2, 0 for both), the part (`all`, `a`, `b`, `miss`) and the ids; `x`, when it was taken back. The card of each word carries `o: { at, dv, w }`, `w` being the whole card as it was, for seven days; nothing he did is removed from the record, and the best the word ever held stays on the card (`k.b`).

**Everything is only ever added to.** An answer taken back is marked, an entry taken out is marked, and so is a start over. Of an answer whose seconds differ on two copies, 0 wins (he left a silence out of it), else the larger number. So two devices' copies are made one by keeping what either holds (`mgStudy`, js/merge.js), in any order, as often as they meet. The sittings that v90 and v91 kept in the term's day records (`S.term.days[day].sit`) become sessions (`mgSitsOut`), whenever a deck that holds any is loaded, adopted or merged: a device still on those releases may bring more, so this waits on what the deck holds and not on a flag.

**How big it gets:** 90 answers and three sessions a day over a whole term (88 days, one in ten without study) is 136 KB; 220 answers and six sessions a day is 309 KB. His deck was 450 KB on 25 December. The room and the backup carry it whole. Reset, Import and Restore close the open session with the deck it belongs to.

## The characters he writes wrong

`S.slip[character]` (v96, `js/slips.js`): `at` when it last changed (of two copies the later row wins), `id` the word it was in, `l` the day of the last slip, `c` the days since then it was written right, `m` the strokes left out (`{stroke number in assets/strokes.json: times}`), `w` what he wrote instead (`{character: times}`), `x` times with a stroke too many, `p` days missed on paper, where nothing more is known. Two days in `c` and it is closed: `{at, c}` alone, kept sixty days. `g` the day it was last gone over in a round (it is not offered again that day). `c` holds no day from before `l`: a result of a past day, put in later, counts for its own day.

**On the device only, never synced:** `zika_marks_undo`, what Undo needs for the last result of a 聽寫 (v94); `zika_ink`, the last 200 characters whose suggested grade he changed on the writing pad (v95; the character, what the marker said, what he said, his lines on a square of 1000), for Settings' **Copy for tuning**; `zika_run`, a rehearsal or mock test under way, so that a closed app goes on where it was.

## His mistakes

`S.mis[id]` (v117, `js/mistakes.js`), a row for each mistake in a sentence: `at` when the row last changed (of two copies the later row wins; a copy from a release that does not know them gets them put back, `mgRows` in `js/merge.js`), `la` and `l` when and on which day it was last made, `d` the first day, `n` how often, `k` where it is from (`s` 句子, `f` which pattern, `g` a grammar question, `x` 改一改, `o` one of his own sentences (v118), `m` typed by him), `w` what he said, `r` the right way (several with ／ between), `e` the situation or the English, `y` why, `o` who said so (`c` class teacher, `t` tutor, `o` somebody else, `a` Claude), `v` what the others said instead (`[{o, r}]`), `h` 1 when he has changed the row himself (a drill that catches the same one again counts it and leaves his words alone), `p` the pattern and `g` 1 while that is the app's guess, `t` whether the pattern was used where it does not go (`u`) or left out (`m`; missing when both sentences have it, or neither), `x` the day it left the list. A row with nothing but `at` and `x` was taken off by him, or the answer that made it was taken back.

An answer that puts one right is a grammar answer named `m:<id>`. Whether a mistake is had for good is worked out each time from those and from the days its pattern was asked (`msState`). What he has typed into **Add a mistake** and not saved yet is on that device alone (`zika_mistake_draft`). **What he typed is his: no line of it goes into the repository.**

## His own sentences

`S.own[id]` (v118, `js/own.js`), a row for each sentence he made with a pattern: `at` when the row last changed (of two copies the later row wins; put back into a copy from an older release, `mgRows` in `js/merge.js`), `d` the day he made it, `p` the pattern, `w` what he said, `e` the situation the question gave, `c` what came back (`y` it was right, `f` it was put right; nothing while it is not checked), `r` the fixed sentence, `q` when he asked Claude, until he has said what came back (`c` and `r` from an earlier time stand meanwhile). A row with nothing but `at` and `x` was taken off. A sentence that was put right is also a row of his mistakes (`k` `o`, `o` `a`). The mark of one taken off is kept for good, so that a device that was away cannot bring it back. What is typed and not saved is on that device alone, in `zika_mistake_draft` (`own:<pattern>`, `fix:<id>`). **What he wrote is his: no line of it goes into the repository.** What he says in 口試 is never stored at all.

## How long a word has held

Since v93 a word's reading card (`:rec`) and writing card (`:prod`) carry what they have proved, in `S.cards[…].k` (`js/know.js`, whose head says the rule):

| Field | What it is |
|---|---|
| `p` | the longest gap in days he came back from right, since the last miss: 3, 7, 14 and 28 are the levels. A gap starts at the last answer, or later when the characters were put in front of him later (shown to be learned: the writing gap only; or read in Refresh that day) |
| `b` | the best before that miss |
| `y`, `l` | the day it was last right, the day it was last answered |
| `x` | 1 while the last answer is a miss |
| `u` | the day its level, a week or more, was reached |
| `e` | 1 while `y` is a guess: the word was shaky last time, before v93, on a rung only a right write reaches, and `y` is the first day that write can have been. No screen gives such a day, and an answer after it is kept without its gap |

A card without `k`, or whose scheduler has a later answer than `l` (a device on an older release), is read by `knOf`. A ✓ or ★ by hand leaves `k` as it was; a ★ in the crash course is a right write of its day, and its other piles are a miss of one (and, for a word he cannot read, of its reading) when something was proved. `S.cards['w…:rec'].w` is the day a word was not known in Refresh; it goes with the next right answer or write. Settings: `S.settings.what` (`both`, `write`, `read`), `S.settings.rf` (`sc` the words Refresh was last on, `ty` typing, `g` its amount). `S.hist.c[day]` has a fourth number since v93, the words only marked by hand, and a day that has it holds the new digits in `S.hist.s`.

**A pattern** (v116) has the same record in two halves, worked out from the answers each time and never stored: **knows when to use it** (能不能說 and which one fits) and **can say it** (his own sentence). One day of one half counts as one grade. For the first: two different questions right and none wrong is right, one alone is half of it (the pattern is due again the next day, and right then it counts from the day the first answer came after), a miss that was the first answer of the day is a miss, a later one is shaky. For the second: the day's first sentence, and only on a day when nothing had shown him the pattern before it. A gap starts at the last answer, or at the last day he had the pattern's card open.

## The clock

No timer runs. At every touch or key the time since the last one is study if a study screen was showing: up to ten minutes while a new word is learned, up to three on anything else, because he writes on paper and the phone locks itself. After a longer silence on a card he writes, the app asks once, "Were you still studying?", with **Count N minutes** and **Leave it out**; unanswered, the ten or three minutes stand. The answer finds the time wherever it has gone since: into a grade, into the day when he left for another tab, or still waiting on the card, and it moves the amount he chose with it when he had tapped Keep going in between. A touch on the question itself never raises another. The app closed on such a card (an iPhone does it by itself behind another app) is a silence too: up to three minutes count as on any card, and are kept if it is closed again; after a longer one, opened again within ninety minutes, the app asks, and nothing of it counts unless he says so. Ninety minutes away from every study screen (thirty where nothing is written) or a new day end the session, at the last touch on one (after a silence that was too long, at the end of the part of it that stands), whatever he taps when he is back: Finish, Pause, Today, the Library, or the app opened again hours later. A minute on the card after coming back, or an answer, is going on, and then it ends later. **Pause** counts nothing; after ninety minutes of it, or on the last screen, going on starts another session with the same amount. Marking a rehearsal at its end is study. Today, the Library, Brain and Settings are not study screens; a drill, a story, a listening item, a grammar page and Study in My words are. An answer takes the time since the one before it; one given in place of an answer he took back takes that one's time too. An answer taken back is taken out of its session's counts, also when that session is over, and in the crash course too.

## His pace

Three kinds, kept apart, each his own once enough are timed (`sdPaceOf`): a new character (ten; until then his own figure of six minutes), a new word made of characters he has met (ten; one minute), a write of a word he knows (twenty; fifteen seconds). A new word's cost is everything it took on the day it was met, shown and first written, divided by the characters that were new in it. The slowest and the quickest tenth are left out; the last 60, 60 and 200 count. From five of a group on, new characters are also given by strokes (Taiwan's): under 10, 10 to 14, 15 or more.

## The two files

Settings → Backup and sync → **Export study data** (on an iPhone or iPad through the share sheet). UTF-8 with a mark at the front, so that a spreadsheet reads the characters. A note that begins with `=`, `+`, `-` or `@` gets an apostrophe in front, or the spreadsheet would work it out as a formula.

`zika-sessions-<day>.csv`: `day` · `start` and `end` (local time) · `device` · `chosen` (as `ch` above) · `minutes` (studied, one decimal) · `new_characters_min`, `new_words_min`, `writing_min`, `practice_min` (v98), `reading_min`, `listening_min`, `sentences_min`, `grammar_min` (where they went; Refresh is under `reading_min`) · `paper_min` (an entry on paper has a row of its own, with this alone) · `new_characters`, `new_words`, `words_written`, `answers` · `lesson`, `note` (paper only) · `what` (v93: both, write or refresh).

`zika-answers-<day>.csv`: `day` · `time` · `device` · `word` · `pinyin` · `book`, `lesson` · `kind` (in words: learned, written cold, first write from memory, write, written again after a miss, read, listened, sentence, grammar (since v116 in five words: can it be said here, which one fits, said himself, shown, card opened; since v117 also a mistake put right, with the right sentence in the column `word`), tones, a slip gone over, written in class, and since v98 practice and shown in practice) · `grade` (1 to 4; empty for a word shown or written cold; for practice 3 is right the first time, 4 right after that) · `right` (1 for grade 3 or 4 and for a cold write, 0 otherwise, empty for a word only shown) · `seconds` (0: not timed, because the word was left half way, a silence was taken out of it, or it was marked with others at the end of a run: a 聽寫 rehearsal, a TOCFL set. The minutes are in the session either way) · `days_since_right` (empty when it never was) · `new_characters` (for a word shown or written cold) · `strokes` (the whole word's, Taiwan's) · `on` (paper or screen, for what is written). An answer taken back is in neither file.

## For the analysis

The backup file carries the record under `study`, in the form above; his consulting session reads it there. `node -e` with `js/study.js` loaded gives `sdAnswers(day)` and `sdSum(day)`; the page is not needed (the first half of the file touches neither the page nor the deck; `tools/term_sim.mjs` loads it that way). The nightly block `S.term.nj` gains `min`, `paper` and `nc` on days that have them ([term-system.md](term-system.md#the-records)).
