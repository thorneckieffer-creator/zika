# Prompt 9 — Parts of speech in plain English, and hardening what is live

From Thorne, written with his consulting session on 12 December 2026. Do what this file says.

Read CLAUDE.md, docs/handoff.md, docs/term-system.md and the term-system section of docs/roadmap.md first. Same working rules as always: decide and act, write decisions down, the checker's PASS, no push without my yes. The house rules in docs/design.md hold.

WHERE THINGS STAND
v70 to v76 were built overnight and I pushed all of them together on 12 December at about 10:00 Taipei. The live site serves v76. My three devices went from v69 straight to v76, with a sync merge that has only ever met a stand-in for the room. So apart from part 1, this adds little to study with. It makes what is live safer and truer, and it clears what the checkers left open.

YOU HAVE ABOUT 45 MINUTES, OR UNTIL MY USAGE RUNS OUT
- Work down the parts in order. Each part is a commit of its own on main, made only after the release check and the harness pass for it, so that I can push the finished parts and leave the rest.
- Start the independent checker as soon as part 1 is built, again after part 2, and again on whatever has been added when time is nearly gone. A part the checker has not passed is committed with "unchecked" in its message and said so in the handoff. I will not push an unchecked part.
- When time is nearly gone, stop cleanly: nothing half-edited on main, the handoff true, one short report.
- Take the next free version number for part 1 and one more for each later part that is finished, so that each can be pushed alone.
- Book 3 Lessons 5–12 are not part of this: I do not have the volumes until next week.

=====================================================================
0. THE NOTES TELL THE TRUTH (two minutes)
=====================================================================
docs/handoff.md still says v69 is live and v70–v76 are unpushed. Correct it: v76 is live, all eight commits pushed on 12 December. Say plainly what no one has tested on a real device.

=====================================================================
1. PARTS OF SPEECH I CAN ACTUALLY READ — in My words, the Library and Grammar
=====================================================================
v74 gave every word the book's label (N, Vs, Vst, Vp, V-sep …) and a card per label. I like that it is exact. But I think in English parts of speech, and the codes alone mean nothing to me yet. Make the English name the front door and the book's code the small print, and give me one place that explains all of it and how the pieces make a sentence.

1a. English name first, the code beside it
- Everywhere a label shows (the chips in My words and the Library, a word's row, the answer side, the dictionary entry), it reads as the English name with the book's code small and grey after it: "Adjective · Vs". My teacher and the book use the codes, so they never disappear.
- The names:
    N        Noun
    V        Action verb
    Vi       Action verb, no object
    V-sep    Splitting verb (verb + object in one word)
    Vs       Adjective
    Vs-attr  Adjective, only before a noun
    Vs-pred  Adjective, only after the subject
    Vst      Feeling or state verb (takes an object)
    Vp       Change verb (happens in an instant)
    Vpt      Change verb with an object
    Vaux     Helper verb
    Adv      Adverb
    Conj     Linking word
    Prep     Preposition
    M        Measure word
    Det      Pointing word (this, that, every)
    Ptc      Particle
    Ph       Set phrase
  The sub-kinds the deck also holds (Vp-sep, Vs-sep) take their parent's name with "splitting" added.
- In My words the "Part of speech" chips are grouped the way English groups them, so I find things: Nouns · Verbs (action, no-object, splitting, feeling, change, helper) · Adjectives · Adverbs · Small words (prepositions, linking words, measure words, pointing words, particles) · Set phrases. Tapping "Verbs" shows its kinds with a count each; tapping a kind lists its words.

1b. The guide — one page, reachable from every label
A page called "Parts of speech", opened from the chip row in My words, from any label's card, and from the top of Grammar. It is written for someone who knows English grammar from school and nothing more. Two halves.

How a Chinese sentence is built. Four frames, each drawn as a row of coloured slots with one real sentence under it and the English beside it, the slots tappable to their part of speech:
- Doing something: who · when · with whom or where · does what · to what.
      我 昨天 跟朋友 在夜市 吃了 臭豆腐。
  English says it back to front: "I ate stinky tofu at the night market with friends yesterday." In Chinese the when, the with-whom and the where all come BEFORE the verb.
- Describing something: who · 很 or 不 · adjective. No "is".
      這件外套很暖和。   ✗ 這件外套是暖和。
- Something changed: who · change verb · 了. Not yet: 還沒.
      學校開學了。  他還沒到。
- Doing something to a thing and where it ended up: who · 把 · the thing · verb · result.
      我把發票弄丟了。
Use words I have met; every sentence gets its speaker and tappable words.

What each kind is. One card per label, all on this page in the grouped order above, each built in this order and no other, because this is how I learn:
  1. Three real sentences using words from my lessons, the word in question highlighted.
  2. One line of intuition in plain English: how to think about it.
  3. One short pattern line.
  4. The trap: the mistake an English speaker makes, shown wrong and right, and a quick test that keeps me out of it.
  5. "Like English … / unlike English …" in one line each.
  No linguistics terms unless the plain words come first and the term after, in brackets.
Start from these, improve the wording, keep the facts:
    Adjective (Vs). 這件外套很暖和。老師很嚴。這裡的規定很清楚。 A Chinese adjective is already a verb: it means "is warm", not "warm". So no 是. Pattern: subject + 很／不／非常 + adjective. Trap: ✗ 老師是嚴 → 老師很嚴. Test: could I put 很 in front of it?
    Feeling or state verb (Vst). 我很羨慕你。媽媽很擔心我。他怕蟑螂。 It behaves like an adjective (it takes 很) and like a verb (it takes an object) at once. Trap: leaving out 很 where English has "really", or treating it as an action: ✗ 我在喜歡他.
    Change verb (Vp). 學校開學了。我忘了。他還沒到。 It is a switch, not a dial: it happens in an instant, so there is no "very" and no "is doing". Pattern: subject + change verb + 了; not yet = 還沒 + verb. Trap: ✗ 我很忘 · ✗ 他不到 (for "hasn't arrived") → 他還沒到.
    Splitting verb (V-sep). 百貨公司打八折。我跟他見過面。請你簽個名。 It looks like one word but is a verb with its object built in, so nothing else can be its object, and numbers, 了 and 過 go in the middle. Trap: ✗ 我見面他 → 我跟他見面 · ✗ 打折八 → 打八折. Test: is the second half a thing (面, 折, 名, 假, 卡)? Then it splits.
    Action verb (V) and no-object verb (Vi). 我買了一件外套。他退了那雙鞋。 · 妹妹哭了。 Like English, except the object follows straight after with no little word between.
    Helper verb (Vaux). 你應該多休息。我會開車。這裡可以刷卡。 Goes before the main verb; "not" is always 不. Trap: 會 (learned skill) against 能 and 可以 (able, allowed).
    Adverb (Adv). 我幾乎每天都運動。難怪他沒來。恐怕會下雨。 It goes before the verb, never at the end. Trap: ✗ 我運動幾乎每天.
    Preposition (Prep). 我跟朋友去。我在圖書館念書。我把發票弄丟了。 It brings a noun in BEFORE the verb, where English puts it after. Trap: ✗ 我念書在圖書館.
    Linking word (Conj). 雖然很貴，但是品質很好。…，再說也不貴。 They come in pairs more often than in English: 雖然…但是, 因為…所以, 不但…而且.
    Measure word (M). 一件外套 · 一輛腳踏車 · 一頓飯. English has a few ("a pair of", "a cup of"); Chinese needs one every time a number or 這／那 meets a noun. Trap: ✗ 一腳踏車.
    Pointing word (Det). 這 那 每 各. Followed by a measure word: 這件, 每個.
    Particle (Ptc). 了 嗎 吧 啊 的. No meaning alone; it colours the sentence. Each has its own grammar point; link to it.
    Noun (N) and set phrase (Ph). Short cards: a noun needs a measure word to be counted; a set phrase is learned and used whole (一般來說, 沒辦法, 嚇一跳).

1c. Using it
- Each card ends with "Show me my words" (that label's list) and "Try 5": five "which is right?" items built from the card's trap, using words I have met.
- A word's entry gains one line under its label: the rule that follows from it, in a sentence with that very word. For 羨慕: "Feeling verb: takes 很 and an object. 我很羨慕你。"
- Settings → Look and feel: show labels as English, the book's code, or both (both by default).
- The text of the guide lives in a content file I can edit (tools/content/pos-guide.txt), installed by a checking tool that holds the example sentences to the same vocabulary rule as the sentence lab.

=====================================================================
2. THE OLD-BOOK WALL — spread it before it lands
=====================================================================
About 670 cards from Books 1 and 2 that I parked as mastered in mid-November come due between 9 and 20 February, about 150 more between 1 and 9 March, and several hundred are overdue today. February 3–14 is the Book 3 review sweep. v70 caps how many old-book cards are served a day, but the due dates still sit in a heap, so the heap just waits.

- Reschedule the due dates of old-book cards (never a Book 3 card, never a My words card) so that from tomorrow no day holds more than the daily old-book number (the v70 setting). Overdue cards first, most forgotten first; then the February and March heaps pulled forward into the empty days of December and January; nothing new lands inside 3–14 February or in the 14 days before a final exam if one is set.
- Moving a card earlier is only a change of date: its stability, difficulty and history are untouched, and the next review grades it as FSRS would on the day it is really seen.
- A migration behind a flag in S.settings, idempotent, carried across a sync merge, with a snapshot before it. Two devices that both run it must end with the same dates: make the new date a pure function of the card and the deck, not of the device or the clock at run time.
- Before I push: in docs/term-system.md, a table of old-book cards due per day for the next 100 days, before and after, from a copy of my real backup.
- Review's "older books" line says how many are waiting today and that the rest are spread, so I stop seeing a number in the hundreds.

=====================================================================
3. A DEVICES CHECK AND A ONE-TAP REPORT — new, small, for my peace of mind
=====================================================================
I cannot test Safari, the iPhone and the iPad for you, and you cannot either. Give me a way to see that they are fine.

- Settings → Backup and sync gains a "Devices" block: one row per device that has opened this deck, with the name I gave it or its kind (Mac, iPad, iPhone), the app version it last ran, when it last saved and when it last synced, and today's "done / to write" as that device sees it. A device on an older version than this one is marked. The rows live in the deck and merge as a union keyed by the device id, the newer row winning.
- The same block shows the last five sync events on this device in plain words: "took the room's copy", "merged with the iPad's copy: 12 cards from there, 30 from here", "sent mine", with the time, and Undo where an undo still exists.
- "Copy a report": one tap puts on the clipboard a short plain-text summary I can paste to you or to my consulting session: version, device, the date, today's set numbers, the last seven days' term records, the devices block, the last five sync events, the flags set in S.settings, and any error the app caught this session. No card contents, no sync code.
- If the app catches an error while saving, syncing or migrating, it keeps the last five with their time for that report, and a quiet line appears on Today, "Something went wrong while saving. Copy a report", until I dismiss it.

=====================================================================
4. MY REAL PACE
=====================================================================
"About 20 minutes" is fifteen seconds a write and forty a new word, by guess.
- Each sitting records when it started and ended, how many writes and how many new words it held, and how long I was away from it (the page hidden or no input for two minutes does not count as study time). Keep it per day in the term's record.
- Once five sittings exist, Today's estimate uses my own median seconds per write and per new word, and says "about 34 minutes at your pace". Until then it keeps the guess and says "an estimate".
- Brain shows one small line: my pace this week against last week.
- If my pace says a day will run past 60 minutes, Today says so in the morning and names what can move to tomorrow without touching a 聽寫 or a test.

=====================================================================
5. WHAT THE CHECKERS LEFT OPEN — clear the list
=====================================================================
From docs/roadmap.md ("Seen by the checker on v69 and left open") and the handoffs of v70 to v76. Fix each or write one line on why not:
- The Library's + and − on a term word make two empty cards: take them off term rows.
- A term word's dictionary entry still shows FSRS's "memory right now" line: show its rung and next write.
- Catch-up: a row "0 due, 12 new" whose Review button answers "Nothing due".
- Restart (crash course) and Know it all use the browser's confirm box: use the app's own sheet.
- Every load asks for assets/audio-me-index.json and gets a 404: stop asking until the pack exists.
- Opening the next set by hand does not move where-you-are.
- A crash-course mark on a term word rewrites its rung: the crash course skips term words.
- Study lesson and » in the Library add old-book words nothing serves: serve them through the old-book number, or remove the buttons.
- The tab keys do nothing while a drill round is open.
- "1 words"; the "met" tag's tint on a category sheet; the level chip wrapping onto its own line on the phone; no My words count on the phone's More tab; no level chip on a My words answer side.
- zika_pre_v69 stays where it is for now.

=====================================================================
6. CLEAN-UP I WILL NOT SEE — only with time left
=====================================================================
- Settings rebuilt in one pass into the five groups of docs/design.md, every setting that no longer does anything deleted, each remaining one with a single line of plain words.
- Code that nothing calls any more, removed: what v69 to v76 replaced and left behind (the lanes, the weekday plan, backlog mode for term words, the old queue editor, the old time-lapse).
- The proof is the harness: every saved state identical before and after, every page differing only in Settings. If that cannot be shown in the time left, do not start this part; leave it on the roadmap.

DONE WHEN
- Each finished part is its own commit, with the checker's verdict or "unchecked" in the handoff beside it.
- A harness scenario for part 1 (the English names on chips, rows and the answer side; the guide opened from My words, a label and Grammar; a card's Try 5; the three display settings), part 2 (the spread, twice, on two devices, same dates), part 3 (two devices in the block, a merge in the log, a caught error on Today, the report's text) and part 4 (five sittings, the estimate changing).
- On a copy of my real deck: no Book 3 card and no My words card changed by part 2; today's set the same before and after every part.
- The report says what is ready to push, what is unchecked, and what was not reached.
