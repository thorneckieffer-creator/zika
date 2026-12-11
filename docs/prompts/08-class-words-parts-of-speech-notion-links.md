# Prompt 8 — Class words into My words, parts of speech, and links into Notion

From Thorne, written with his consulting session. Do what this file says.

Read CLAUDE.md, docs/handoff.md, docs/design.md and tools/content/class/README.md first. Same working rules as always: decide and act, write decisions down, the checker's PASS, no push without my yes. The house rules in docs/design.md hold: nothing new gets a tab, one filled button per screen, no AI call at run time, my progress is protected. This release takes the next free version number.

WHY
In class my teacher uses far more words than the textbook lists, and those are the words I lose. My class notes in Notion hold every one since Book 3 started: 813 entries for Lessons 1 to 3, of which about 590 are not course words. I want them in the app where I can see and learn them. I also want every word labelled by what kind of word it is in the grammar sense, and I want to jump from the app to the exact place in my Notion notes.

=====================================================================
1. CLASS WORDS INTO MY WORDS
=====================================================================
The files are already in tools/content/class/: B3-L1-words.txt, B3-L2-words.txt, B3-L3-words.txt. More lessons will be added the same way by another session, never by you. Seven fields, separated by " | ":

    word | pinyin | meaning | group | class day | 🇹🇼 | course lesson

- pinyin is copied from my Notion page. Where it is given it is the authority, Taiwan readings included (期 qí, 垃圾 lèsè, 訊息 xùnxí, 品質 pǐnzhí, 研究所 yánjiùsuǒ). For some entries it holds only the hard syllable, and for some it is empty. Complete those from the course's own readings, check two-reading characters by hand, and write the result back into the file. Never replace a reading the file gives.
- group is the heading she grouped the words under that day ("Weather", "Hotpot"). class day is month/day.
- 🇹🇼 marks Taiwan usage; the meaning often carries the mainland form in brackets. Show both.
- course lesson is filled when the word is already a course word (226 of them).
- Lines starting "# ?" could not be read into the format. Put each into the format by hand where it is clear, and list the rest for me.

Install them with a checking tool into a data file, loaded when its screen opens.

What I see:
- My words gains a list "From class": lesson, then class day (newest first), then her groups, each row the word, pinyin, meaning, the 🇹🇼 mark. All of it is visible and searchable from the first day, and the dictionary finds these words too.
- A class word that is already a course word is never copied. The course word gets a quiet "said in class · 12/9" mark on its entry, and her meaning beside the book's where they differ. One word, one record.
- The rest are NOT all cards on day one. A word becomes a card (a reading card that day, a listening card from the next, as the Core 1000 words do) when I tap "Learn" on it or on a whole group, or through a daily number I set (default 5, 0 allowed), newest class day first, once the day's set is done. Never in Today's numbers. Use the Core 1000 mechanism for this, shared, not copied. When both are on, class words come first.
- "Write it too" on a class word puts it on the writing ladder, the way My words' "put on the ladder" does.
- A class word's entry shows her sentences that contain it (tools/content/class/B3-L<n>.txt), where there are any.
- A meter at the top of "From class": seen in class / learning / can read / can write.

Protecting my progress: every class word has the same id on every device (derived from its lesson and its characters, never from a counter), the first install is a migration behind a flag in S.settings, running it twice changes nothing, and nothing already in My words is touched. A word I added to My words myself that is also a class word stays mine and gains the class mark.

=====================================================================
2. PARTS OF SPEECH — the book's own labels, made useful
=====================================================================
The course words carry the book's part-of-speech labels (547 N, 161 V, 135 Vs and so on; 74 have none). Make them a second row of category chips, "Part of speech", across course words, class words and the Core 1000, using the pos: lines tools/content/categories.txt already supports.

Each label gets a card of four lines: what it is in plain words, two words I know, the one rule that follows from it, and the mistake it prevents. Write these from the table below, with examples drawn from words I have met.

    N        a thing or person              發票 品質        takes a measure word
    V        an action done to something    買 退 換         takes an object straight after
    Vi       an action with no object       哭 跑            ✗ 哭他
    V-sep    a verb that splits (離合詞)      請假 見面 刷卡    the amount or 了 goes inside: 請了三天假; a person needs 跟: 跟他見面, ✗ 見面他
    Vs       a describing word              貴 暖和 清楚      takes 很 and 不, never 是: ✗ 他是高
    Vs-attr  describes only before a noun   公共 一般        ✗ 很公共
    Vs-pred  describes only after           夠               ✗ 夠的錢
    Vst      a feeling or state about something  喜歡 怕 羨慕 擔心   takes an object AND 很: 很怕蟑螂
    Vp       a change that happens in an instant   忘 到 壞 開學   了, not 很; "not yet" is 沒: 還沒到
    Vpt      an instant change with an object      發現 考上        發現了問題
    Vaux     a helper before another verb   會 能 可以 應該   negated with 不, the main verb follows
    Adv      goes before the verb, never last    幾乎 並 恐怕 難怪 尤其
    Conj     joins two clauses              雖然 不但 再說
    Prep     brings in a noun before the verb    把 被 跟 對 從
    M        measure word                   件 輛 頓 趟
    Det      points or counts               這 那 每 各
    Ptc      a particle with no meaning alone    了 嗎 吧 啊
    Ph       a set phrase, learned whole    一般來說 沒辦法 嚇一跳

- Class words, Core 1000 words and the 74 course words with no label: give each the label the book's system would give it, write it into the file it came from (an eighth field on the class words, marked ~ as not yet checked), and keep a count per label in the notes so my consulting session can review the files.
- The label shows small beside the level chip on a word's row and on the answer side. Tapping it opens that label's card.
- A label's sheet lists its words with their state and offers one button, "Drill this kind": recognition, then 聽寫 rehearsal, as the other categories do.
- The V-sep, Vs and Vp cards each get a five-item "which is right?" drill built from the rule on the card (請了三天假 or 請假了三天), using words I have met.

=====================================================================
3. LINKS INTO NOTION — to the exact place
=====================================================================
tools/content/notion-links.txt holds the links, read off my Notion pages on 11 December. Five fields: lesson | kind | keys | title | url. kind is page (the lesson's page), section (a part of it) or grammar (one grammar point's own heading). A url ending in #… opens the page scrolled to that block; this was tested in Chrome. Never invent or edit an id; a missing one is asked for.

- Replace the hand-kept NOTION_LESSON table for Book 3 with data installed from this file by a small tool that checks every url has the form https://app.notion.com/p/<32 hex>, with or without #<32 hex>. Books 1 and 2 keep the links they have.
- Where a quiet "Notion ↗" appears, one per place:
  - a Book 3 lesson's header in Library and in Grammar → the lesson page
  - a Book 3 grammar card, and "Which pattern?" feedback → that grammar point's own heading (match by the keys)
  - one of her sentences or corrections → its grammar point's heading
  - a class word's entry → that lesson's 🆕 新詞 section
  - a Book 3 course word's entry → that lesson's 生詞 section where the file has one, otherwise the lesson page
  - Today's current lesson → the lesson page
- A thing with no exact link falls back to its lesson page, then to the Book 3 index. Never a dead link, never a link that goes nowhere.
- Links open in a new tab; on the iPhone and iPad they are plain links, so the Notion app takes them if it is installed. Nothing special-cased.

DONE WHEN
- The checking tools pass on the three word files and the links file and report their counts.
- A harness scenario: the "From class" list on a deck with My words of its own, the migration twice, a word learned by tap, the daily number after a finished set, a course word showing its class mark, a label's sheet and drill, and every kind of Notion link resolving to a url from the file.
- On a copy of my real deck: nothing in My words changed, no card rescheduled, Today's numbers the same before and after.
- Feature map, content notes, the checker's PASS, "ready to push".
