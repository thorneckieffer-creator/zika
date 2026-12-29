# Prompt 16: Kate says everything, with a clean sound

From Thorne, written with my consulting session on 29 December 2026, after it went through v98, her pack and the ElevenLabs account. This file is `docs/prompts/16-kate-says-everything.md`; my consulting session put it there. Add its line to `docs/prompts/README.md` and commit both with your first release.

**What I want:** every example sentence in the app in Kate's voice, not the device's robot voice. The words too. And less background noise in all of it.

Start from the newest local `main`, after prompt 15's last release (they may be unpushed): `git fetch` first, and stop if this folder is behind. Read CLAUDE.md, docs/handoff.md, docs/voice.md ("Kate"), docs/releasing.md and prompt 12. The usual rules hold: decide and act, write decisions down, one commit a release, the harness, the release check, a PASS from `verify-app` on the exact files. **Push nothing without my yes.**

**Prompt 15 comes first.** On 29 December it was being built in this same folder (v99 done, the next part unfinished). Do not start while it runs, or while this folder has unfinished changes that are not yours: stop and tell me.
This file itself is the one exception. Prompt 15 changes how the app stores things, so read its notes in docs/handoff.md before release B.

## WHERE IT STANDS (measured on v98)

- **The words are done.** Every one of the 1,772 course words already has a Kate clip (v84, 2,438 clips). Not in her voice: 597 of my class words, and whatever I add to My words.
- **No sentence is done.** Everything longer than a word goes to the device's own voice. A few short phrases happen to match a word's clip.
- **What is missing**, each line counted once, with its punctuation:

| What | Lines | Characters |
|---|---|---|
| Usage phrases | 7,901 | 59,629 |
| Example sentences | 3,436 | 57,128 |
| Listening and TOCFL lines | 790 | 20,488 |
| Grammar examples | 975 | 13,810 |
| "Another way to say it" | 724 | 12,246 |
| Word-page chunks | 1,783 | 9,363 |
| Which pattern? | 553 | 8,592 |
| Stories, by sentence | 115 | 2,933 |
| Teacher's corrected sentences | 74 | 484 |
| **All** | **16,351** | **184,673** |

## THE MONEY

- The connector quotes **half a credit a character** for `eleven_v4` today (58 characters, 29 credits). That includes a 50% launch discount for the connector, which can end. Ask for an `estimate_only` price before the first batch of every session. If it is more than half a credit, stop and tell me.
- All of it is about 92,000 credits as plain text. With retakes and IPA, plan for **115,000 to 140,000** (my consulting session's estimate).
- My plan is Starter: 30,037 a month. **10,312 were left on 29 December.** They refill on 18 January, about 9 in the morning in Taipei.
- **Stop at 3,000 left.** So there are about 7,300 to spend before the refill: Lesson 5, and little more.
- **Never buy credits, change my plan or pay for anything.** I decide that. Read the balance at the start and after every ten batches, and write the cost in docs/costs.md.
- If the ElevenLabs connector is not in this session, do release A, which needs no credits, and tell me. Do not ask me for a key in chat.

---

## RELEASE A: CLEAN UP WHAT SHE HAS ALREADY SAID (no credits)

**The problem.** Her word clips are cut out of longer recordings and then made louder, and the noise gets louder with the voice. In 276 of 2,444 clips the sound at the very edges is less than 35 dB under her voice, and in 89 less than 30 dB. Part of that can be her voice fading, so it is a list of suspects. The worst: 島 省 擾 市場 理 也 水 乾 覽 躺 腿 網路上 所以 海 際 久 室友 買.

**What to do.**

1. Work from the raw takes in `~/.cache/zika-voice/kate/take`, not from the MP3s. If they are gone, use the pack and say so.
2. Clean with **DeepFilterNet** (`deep-filter`, free, MIT or Apache 2.0, runs on this Mac, [releases](https://github.com/Rikorose/DeepFilterNet/releases)). Keep it in `~/.cache/zika-voice/`, outside the repository. It takes 48 kHz WAV only, so resample. Use `-D` (keeps the timing) and `-a 12` (takes off at most 12 dB, so she does not sound processed).
   My consulting session ran it on 160 of her clips, the 60 noisiest among them. The noise at the edges went. The loudness moved by 0.2 dB. The pitch moved by more than half a semitone in 0.2% of the frames, so the tones survive. **Nobody has listened to the result.**
3. Then cut again: fade in over 10 ms and out over 40 ms. Never cut a word's ending short: a third tone fades slowly, and so do -n and -ng.
4. Level the loudness **after** the cleaning, not before.
5. Do not use ElevenLabs' Voice Isolator. It costs credits.
6. Run `voice_kate_judge.mjs` on the clean clips. A clip that was good and is now flagged keeps its old sound.
7. Ship it under a **new file name** (`audio-kate2`, in `VOICE_PACKS` and in the builder), as docs/voice.md says. The `k` voice stays `k`, so my setting does not change. Remove the old pack from the device only once the new one is stored.
8. If I have pasted a list of wrong clips from `~/Desktop/kate-check/index.html`, make those again in this release.

## RELEASE B: SENTENCES IN HER VOICE

### How the app stores and plays them

- **One pack a lesson**, not one big file. All of it is about eleven hours of sound, 160 to 250 MB. The app holds a whole pack in memory, and an iPhone cannot hold that. So: `assets/kate-s/<lesson>.pack` with its index, and the phrases, sentences and grammar of that lesson together. A line used in two lessons is made once and found from both.
- **A pack is loaded when a screen of that lesson needs it.** Keep at most three in memory. The one for my current lesson is stored on the device by itself, on Wi-Fi or not. **Settings → Offline and audio** gets one line a book: "Sentences, Book 3: 5 of 8 lessons on this device · Download", with the size.
- They go into the browser's file cache, as the voice packs do. **Never into `localStorage`**, which is nearly full.
- **The key is the exact line**, with only the spaces taken out. Not `audioKey()`: it drops punctuation, digits and letters, so 行不行 and 行不行？ would share one clip, and two sentences with different numbers would too. 31 pairs of lines differ only in that way today.
- `playAudio` looks for the exact line first, then the word's clip as today, then the device's voice. Never hold up a card: if the pack is not there within a second, the device's voice says it, and the pack is ready for the next one.
- A test finds every place that plays Chinese (`playAudio`, `spkBtnText`, `lsSay`, the tone coach's phrases, "▶ Model") and proves that each reaches her clip where there is one.
- The speed setting, the repeated tap and **Sounds wrong** work on sentences as on words. A mark holds the whole line.
- **Sound file:** mono, 24 kHz. Try 32 and 48 kbps. Put both on the listening page, and use 48 until I have chosen.
- **A lesson's pack is committed once, when it is finished.** Git keeps every version for ever, and GitHub Pages wants the site under 1 GB. No drafts in the repository.

### How to record them

1. Voice `GtmTpQCao3r0Mlh20d92`, "Kate - Clear & Warm Taiwan Mandarin", model `eleven_v4`, `generations_count` 1. Never send a batch twice to retry it: it is charged again.
2. **Batches of eight to twelve lines** of about the same length, with the throwaway 你好 first.
3. **The cutter for words does not work on sentences.** It cuts on silences, and a sentence has its own pauses at 、，。. Put `[long pause]` between two lines and cut only there. **Prove this on one batch first.** If the count is wrong, use smaller batches. If it never comes out right, record one line at a time.
4. No mood tags. Leave the voice settings alone, as for the words, so that sentences and words sound like the same person.
5. Clean each recording with step 2 of release A **before** cutting, then level it.

### The Taiwan readings

- Send the line in characters, with only the risky word replaced by IPA between slashes: `我/xan˥˩/他是同學。` Use `voice_kate_plan.py`'s table. This covers every Taiwan reading (和 hàn, 星期 xīngqí, 垃圾 lèsè, 企業, 研究, 法國, 危險, 期 …) and every character with more than one reading (得 了 著 還 長 種 當 行 為 覺 …) where the characters could come out wrong.
- **Do not trust the pinyin printed under the grammar examples.** It came from a mainland tool: 星期 is written xīngqī in 18 of the 20 examples that have it. The course's own words (`WORDS`) and the Taiwan list are the answer key. Correct that printed pinyin in this release too, and list every change.
- **Check every clip by listening back with Whisper**, which runs here already (never the paid transcription: it cost 202 credits last time). Compare the sounds, not the characters, because 在 and 再 sound the same. A clip with a word missing, added or different gets one more take, then goes on the list for my ears.
- Whisper does not hear tones, and the tone analysis is not reliable past four syllables. So **no one has checked the tones of a sentence until a Taiwanese ear has.** Say that in the report.
- Run `tools/check_register.py` first, and extend it to the sentences, the listening lines and the chunks. No mainland wording gets recorded.

### The order

Finish a lesson before starting the next, so that stopping early leaves whole lessons.

1. **Now, with the 7,300 credits:** Lesson 5's phrases, grammar and example sentences (7,550 characters, about 5,000 credits). Its test is on 4 January. Then its other lines, as far as the credits go.
2. **After the refill:** Lessons 6, 7 and 8, then 1 to 4. The 597 class words go with their lessons.
3. The sentences for the Core 1000 and the rest of Book 3.
4. Book 2 from Lesson 1, then Book 1.
5. Listening and TOCFL. There, Kate says speaker A and the passages. **Speaker B keeps another voice**, or a dialogue would sound like one person talking to herself.

Make the tools so that a later night goes on by itself from where the last one stopped: `next`, `join`, `report` and `pack`, as for the words.

### My words

A word I add myself cannot have a clip, and the app never calls ElevenLabs. The device's voice says it, as now. Add one row in Settings under "Sounds wrong": **Not in Kate's voice yet · N**, with **Copy list**. I paste that list, and the next recording night makes them.

## FOR MY EARS

One page on the Desktop, `~/Desktop/kate-check-2/index.html`, opened by double-click:

- **Before and after the cleaning:** 20 of the noisiest words, side by side in a random order, with "which is better". This decides whether release A ships.
- 10 sentences at 32 and at 48 kbps, the same way.
- Every line with a Taiwan reading, every line Whisper disagreed with, and 30 others at random. Right, wrong, and **Copy the wrong ones** at the end.

## DO NOT

- Do not clone her. No key in the repository, in a file or in a log.
- Do not remake a word clip that is good. The words have been paid for.
- Do not touch my deck, the sync room or a device. No new tab, and no change to how a card looks.
- One heavy job at a time on this Mac: no Whisper while a browser test runs.

## DONE WHEN

- Every line of Lesson 5's phrases, grammar and sentences plays in Kate's voice, or is on a list with the reason.
- It plays at 390 × 844 and 1180 × 820, in Chrome and in WebKit, and with the network off after the lesson was opened once.
- Memory stays flat after walking through all the lessons that have packs.
- docs/voice.md, costs.md, the roadmap and the handoff are true.

**Then one short report:** credits used and left; lines made, remade and left out; how much noise went; what nobody has heard; what the next night costs. Each release "ready to push", or what stopped it. Then stop.

## WHERE THE NUMBERS COME FROM

- Lines, characters and noise: counted on v98 on 29 December. The price: the connector's own estimate that day. The hours and megabytes: an estimate at about 4.5 characters a second.
- Larger plans: ElevenLabs lists Creator at [$22 a month, $11 for the first](https://elevenlabs.io/pricing/api). A [third party](https://www.eesel.ai/blog/en/eleven-v4-pricing.md) gives it 121,000 credits a month. To check on the account's own page before anyone pays.
