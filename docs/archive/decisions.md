The decisions that still shape the app are in [../decisions.md](../decisions.md).

# Decisions since replaced

Newest first, as they were written. Each says in its first line what took its place.

## 2026-12-26 — v91, the nearest 聽寫 first, Taiwan's stroke order, and a fairer clock (prompt 13, Release 1)

*One point of this entry; the rest stands in [decisions.md](../decisions.md). v92 asks him instead; the two limits are in its entry.*

- **The clock allows ten minutes of silence on a new word and three on any other card**, and a hidden page is judged by the same pause instead of being all "away": he learns on paper, and the phone locks itself meanwhile. What it costs: a few minutes in another app can count as study. Release 2 asks him instead.

## 2026-12-26 — v90, his real pace: each sitting is timed and kept in its day's record (prompt 9, part 4)

*Replaced by v92: sittings became sessions in `S.study`, his pace is by new character, and no day is measured against an hour.*

[archive/prompts/09-harden-what-is-live.md](prompts/09-harden-what-is-live.md), part 4. A new field in the deck, `S.term.days[day].sit`; no migration, because nothing that exists changes: a deck without it has no sittings and keeps the guess.

- **What is timed is the day's set and nothing else.** Catch-up's ladder, the drills and the rehearsal are left out: Today's time is the time of the day's set, and it is measured on the day's set. A write elsewhere still counts as the word's write (one record); it just has no clock.
- **One entry per sitting, written at each answer**, not at the end: an iPhone that kills the page loses nothing but the pause after the last answer. Its key is the device and the start (`dv`, `s`), so the merge keeps both devices' sittings of one day as a union and never doubles one; the same sitting on both sides keeps the copy whose last answer is later (`mgSits` in `js/merge.js`). Merging a copy in again changes nothing (the merge tool's selftest and the harness check it).
- **Time away**: the page hidden, the Review tab left, or a pause past two minutes without a touch or a key. The first two minutes of a pause count as study (a hard character can take that long to write on paper); the rest does not. A pause of thirty minutes or more, or the day turning at 04:00, ends the sitting and the next answer starts another.
- **No timer at all.** A pause is measured at the next touch or key (a listener in `js/boot.js`), so nothing runs while no sitting is open, and nothing ever asks a server.
- **His pace is two medians over his last twenty sittings**: seconds a write (each sitting's time on its writes over its writes), and seconds more a new word takes (meeting and copying it; its write from memory is a write). The same shape as the guess it replaces (15 s and 25 s more), so the two can be compared. A sitting of fewer than three answers says too little and is not counted, toward the five or the medians. With no new word timed yet, the new-word part stays the guess. All devices' sittings count together: he writes on paper whatever the screen.
- **A day past an hour only names what could wait.** The term has no way to move one word to tomorrow; the day's ceiling (Card strategy → Most writes in a day) is how a day is made smaller. What is named: writes on the fourth rung or above that no 聽寫, test or sweep is owed (not the eve pass, not a sweep's writes), and new words of sets with no date ahead. Never the first three rungs, a word met today, a miss, or new words of a set whose 聽寫 or test is ahead. Nothing is said while the time is still the guess.

## 2026-12-12 — v76, lesson tests, the review sweep, not losing a day to sync

*One point of this entry; the rest stands in [decisions.md](../decisions.md). They are in since v79 and v106.*

- **Book 3 Lessons 5 to 12 (item 3) are not in this release:** volumes MBLCECC009 and MBLCECC010 still show only a cover in the DangDai app. Today already says "its words are not in the app yet" for them, and the mock test and the sweep take only words the app has.

## 2026-12-11 — v71, word levels, the Core 1000 and categories: the calls made on the way

*One point of this entry; the rest stands in [decisions.md](../decisions.md). Since v92 words from outside the lessons come only at a tap.*

- **The intake is a step, run when My words, Brain → TOCFL or the day's set's last screen is drawn (that screen keeps its three offers and adds none)**, and only once `tmLeft()` is 0. It adds at most `coreIntake` (5) a day, most frequent first by 《通用詞頻表》, never a word whose form is already among My words or taught by the course. Working it out from the cards alone (like the day's set) was weighed and dropped: the words have to be in My words to be studied, edited and synced.

*One point of this entry; the rest stands in [decisions.md](../decisions.md). The same: a tap for each (`lvTakeBtn`, `js/levels.js`).*

- **v74: one intake for the class words and the Core 1000** (`lvIntake`, `js/levels.js`): two sources, each its own daily number, class words first; a word counts against its number on the day it came in unless it came by a tap (`tap`), so Learn never uses up the day's number. The old `lvCoreIntake` is gone (replace, do not layer).

## 2026-12-10 — v69, the term system: how it was built, and the calls made on the way

*One point of this entry; the rest stands in [decisions.md](../decisions.md). Since v70 they are not served at all.*

- **Write cards of the older books**: in scope when the word has a crash-course mark, or is on the hard list, or its write card is already started and not parked as known. The old rule ("the live lesson only") had nothing left to mean.

*One point of this entry; the rest stands in [decisions.md](../decisions.md). No screen shows a streak since v92; `streakCount` stays for the sync summary.*

- **The streak on Today counts finished days** (`tmStreak`). The study-day streak (`streakCount`) stays for the sync summary, which describes something else (the older books' last screen showed it until v92).

*One point of this entry; the rest stands in [decisions.md](../decisions.md). The ring, the bar and the count left went with v92.*

- **Counts are words.** A word missed and waiting to be asked again is one word, not yet done: the ring, the bar and "N done · N left" all say so.

## 2026-11-25 — v68: the exam tab removed, the writing test becomes the crash course

*One point of this entry; the rest stands in [decisions.md](../decisions.md). The numbers were given again on 10 December.*

- **The number.** This is v68 and its repairs are v69 (above), so the accounts release is v70 and the removal of the room code v71; the notes were renumbered.

## 2026-11-16 — v65 went out without the checker's PASS, on Thorne's word

*One release; the rule it used is in [releasing.md](../releasing.md#the-checker).*

The checker's first pass on v65 was a FAIL with two faults, both at phone width: a dictionary entry scrolled sideways on a long word's row, and the Library's repaired word rows were arranged differently from row to row. Both were fixed (every one of the 2,046 entries and 1,461 rows measured at 390 px), with the smaller things it listed. While its second pass was running Thorne asked whether the dictionary was out, was told it was waiting on that pass, and said: "push it now for an unverified, untested version. It's fine. Just push it now so I can check it out." So it was pushed with `git push --no-verify`, as [releasing.md](../releasing.md) allows only on those words. What stood behind it at that moment: the release check, the service-worker upgrade from v64 with a deck (22 of 22, run before the fixes), the harness (every scripted screen identical to v64 apart from the intended changes; identical to the first v65 build apart from one line after the fixes; no error in the random-use runs), and the first pass's own findings that a v64 deck opens in v65 unchanged and that no key reaches a card under the sheet. What did not: a PASS for the bytes that shipped, and real Safari or a real iPhone. The second pass was left to finish, and about twenty-five minutes after the push it recorded a PASS for the same files (fingerprint `543a72588e81`, commit `7d26dc5`): what is live is what passed. What it left for the author to settle is on the [roadmap](../roadmap.md).

## 2026-11-15 — accounts and sync by record: the design is chosen, the code waits for its review

*Replaced on 16 November by Supabase ([decisions.md](../decisions.md)).*

Decided in outline by this session and worked out in full by the second one, on two branches that add new files only and are not merged: `origin/users-accounts` (its `docs/multi-user.md` is the design; `js/account.js`, the security rules and their tests) and `origin/users-sync` (`docs/sync.md`, `js/sync-records.js` and its tests).

- **Stay on Firebase Realtime Database.** The app keeps the truth on the device and works offline; what the cloud has to do is carry small records between one person's devices, which is what a tree of paths with per-user rules does, with no server to run. A relational database earns its keep when there are classes, teachers and shared decks; revisit then.
- **A person is a Firebase uid.** Every device signs in anonymously as today; an account is that same uid with an email and password attached, so the deck does not move when someone signs up. Email and password first because it is the one method that never leaves the page inside an installed iPhone app; Google and Apple after a test on a real device.
- **A second device** signs in with the same email, or shows a short code that a device owning the deck approves. The old sync code and room stay exactly as they are until the learner moves the deck, once, by choice.
- **The deck is `users/<uid>/rec/…`, one record per card, setting, day and list member**, the later stamp winning per record, day counts kept per device and summed. Measured on a 3,155-card deck: 352 bytes written per review instead of 981 KB.
- **Nothing is wired in until an independent review of both branches has reported**, and nothing changes in the live Firebase project before Thorne's exam. Wiring means: the script tags, the hooks listed in each branch's notes (`saveNow`, `fbBoot`, `fbAdopt`, the last line of `js/boot.js`), removing the anonymous sign-in line where an account exists, new My-words ids that cannot collide between two offline devices, and harness scenarios for two devices.

## 2026-11-15 — a second session works beside this one, by agreement

*That arrangement is over; the rules for two sessions are in [releasing.md](../releasing.md#two-sessions-at-once).*

Thorne opened a second window and asked for more agents. The split agreed between the two sessions: this one owns the restructure on `next` and applies and verifies everything with the harness; the other one's agents read the layers and wrote the single definitions (each checked against its original before delivery), reviewed every push independently, and are drafting the multi-user design (accounts, storage per person, sync by record) on branches of their own, as new files that touch no existing function. Their review found real things: the service worker's version skew, the tools broken by the data move, and start-up saves that would have marked an idle device as holding unsent work.

## 2026-11-15 — the restructure is released as v63, before the exam, on Thorne's word

*One release, long since replaced.*

The plan below was to hold it until after the exam of 18 November. On the 15th Thorne asked for it to be released once the review of the user branches had reported. **It went out without the checker's PASS, on his instruction** ("Just push it now so I can use it", after being told the third pass had failed): the checker failed it three times, each time on the "could not start" message and never on the app in use, and after the third the rule is to stop and ask him. What was still open when it was pushed is in [roadmap.md](../roadmap.md) under Release and repo. What it was held to: the release check; the harness against a recording (identical but for the version label) and against v62 itself (the same deck in memory on opening, the same deck stored after a graded card; the differences are the new-device screens, the sync note of whether a deck ever had cards, and the two-day sibling list being trimmed when another device's save is taken); the upgrade test from a v62 device carrying a deck, a sync code and stored audio; and the checker's three passes, which found a deck made with v62 opening byte for byte the same, every tab matching v62, and normal starts clean at all three sizes. If a device misbehaves after it, the way back is to publish the v62 files again under the next version number (`git revert` of the release, then bump `APP_VERSION` and `VERSION` in the old places). That was tried before the release, by hand, in headless Chrome: a device running v63 under its worker, with a deck it had saved, a sync code and stored audio, was given the single-file app numbered 64; it became it, dropped the v63 shell, kept every card, My words, the log, the link and the audio, and opened offline.

## 2026-11-15 — the restructure lives on `next`, not on `main`

*`next` was merged as v63 and v64 and is gone.*

`main` is the app on Thorne's devices and he has an exam coming. The restructure (files split out of `index.html`, one definition per function, the foundations for other users) is developed on the branch `next` in `.claude/worktrees/next` and is merged only when he says he is ready to launch, or after the exam. `main` still takes small fixes; `next` is rebased on them before the merge and takes the next version number then.
