# Voice packs

The voice area: `assets/audio-*`, `voice.html`, `tools/build_voice_pack.py`, `tools/build_voice_pack_breezy.py`, `tools/build_voice_staged.sh`, `tools/build_readings.py`, `tools/content/readings.json`, `tools/voice_audit.mjs` and `tools/voice_listen.html` (the packs measured against the answer key, and the page a native listener marks them on), `tools/voice_v1.mjs` and `tools/content/voice_v1_words.txt` (the side-by-side test of sources), and the audio functions in `js/audio.js` (`VOICE_PACKS`, `loadPack`, `playBundled`, `playAudio`, `pyKey`, `setVoice`). How playback falls through from pack to system voice is in [architecture.md](architecture.md#audio-playback).

Four slots in `VOICE_PACKS`: `k` (`audio-kate2`, Kate, his voice since v84), `f` (`audio-tw`, 曉臻, what a device plays when it does not know a voice or cannot load it), `m` (`audio-tw-m`, 雲哲) and `me` (`audio-me`, Thorne's own cloned voice). Settings offers only the packs whose index file exists. A clip key is the word's Han characters; words that share characters but not sound also have `字@pinyin` keys (`pyKey()` in the app, `py_id()` in the builder), and `speakWord` passes the word's pinyin so the right one plays.

Two builders:

- `tools/build_voice_pack.py` — Microsoft's read-aloud voices through edge-tts. Simple, but the service throttles hard (it stopped after 66 clips in November 2026).
- `tools/build_voice_pack_breezy.py` — BreezyVoice (open source, MediaTek Research): clones the voice on a short reference recording. `--keys-file` renders a list of clip keys into a folder and writes no pack. `voice.html` records that reference in the browser. `tools/build_readings.py` writes `tools/content/readings.json` (the publisher's 注音), which the builder uses to pin pronunciations.

BreezyVoice setup on this Mac lives in `~/.cache/zika-voice/bv/` (Miniforge, a Python 3.10 env with pynini from conda-forge, the BreezyVoice checkout, reference recordings in `prompts/`). Lessons learned the hard way:

- **Run it staged, never as one long job.** An uncapped run on the GPU filled the Mac's memory and pushed it deep into swap. `tools/build_voice_staged.sh` renders 120 clips per process at low priority with a pause between stages, caps the GPU allocator, and stops a stage that grows past 7 GB.
- A script that loads the model needs `if __name__ == '__main__':` (g2pw spawns processes on macOS).
- Pin `ruamel.yaml==0.18.6`; install `openai-whisper` unpinned; `setuptools<81`.
- Do not use the repo's text normaliser on macOS — it converts Traditional to Simplified.
- g2pw costs about 8 s per call regardless of size: batch every text into one call.
- The clone copies the reference's speaking pace as well as its sound.
- Claude cannot hear audio. Whisper listen-back catches gross failures on words of two or more syllables but is unreliable on single syllables; Thorne has to approve the sound by ear before a pack ships.

**A pack that devices may already hold is changed under a new file name** (`audio-kate2`, in `VOICE_PACKS` and the builder). Assets are cache-first, so an unchanged name keeps serving the old file, and bumping `ASSETS` in `sw.js` does not help: the worker carries every stored asset forward. The index is stored at the first start and the pack a moment later, so a changed pair under one name could also be mixed. A brand-new pack needs no bump. Either way run `node tools/check.mjs`, which reports every word without a clip.

The 雲哲 pack (`audio-tw-m`, 2,044 clips, every word and character through Book 3 Lesson 4) was built in November 2026 with `tools/build_voice_pack.py --voice zh-TW-YunJheNeural --out audio-tw-m --pause 2.0`. The read-aloud service lets a few dozen requests through and then refuses for a minute or two, so expect about 190 clips an hour; the builder backs off and resumes by itself, and a second run fills any clips that failed.

## The plan: one answer key for the clips and the tone coach

Thorne, 21 November 2026 ([master-plan.md](master-plan.md#voice--one-answer-key-for-the-clips-and-the-tone-coach)). He hears the wrong tone about a third of the time (a third for a first, a second for a fourth). It is not yet known whether the clip plays it wrong, the tone coach grades him wrong, or both.

**Why they go together.** The tone coach grades by comparing the learner's pitch with the native clip. A clip with the wrong tone teaches the wrong sound and marks a correct tone wrong. The goal is one verified native recording for every word, character and phrase, used for listening and as the coach's reference.

**How it fits the rest.** Voice packs are static files, not database records: none of this touches the sync engine, the adapter or accounts, so it runs beside the backend. The "sounds wrong" log is kept on the device, outside the deck. A licensed rebuild and a speaker's written agreement close the voice-rights question that stands before other learners ([roadmap.md](roadmap.md#app), step 12). The personal cloned voice stays on the device only. API keys (Azure, ElevenLabs) live in `~/.config/zika/`, never in the repository.

| # | Step | Done when |
|---|---|---|
| V0 | **Find out what is wrong, before changing anything** (tools only). The app's own tone analysis run over every clip in both packs (曉臻, 雲哲) against the expected tones (`tools/content/readings.json`'s 注音, plus sandhi); every clip whose measured tones disagree is listed. 40 flagged and 20 unflagged clips for Thorne and a native speaker to mark right or wrong by ear. A **"sounds wrong"** action on the speaker button that logs the word and the voice, kept on the device, with a "copy list" button. | a table: the clips' real error rate, and how often the analysis agrees with a native ear. By 30 November |
| V1 | **Side by side on about 60 hard words**: Taiwan readings (星期 xīngqí, 垃圾 lèsè, 和 hàn, 企業 qìyè), the heteronyms (得, 了, 當, 行), third-tone sandhi, the tone pairs Thorne misses most. Four sources: (a) the present packs; (b) Azure Speech, licensed, the same zh-TW voices, each syllable pinned with SSML `<phoneme alphabet="sapi" ph="…">` from the 注音; (c) ElevenLabs' best Mandarin voice; (d) BreezyVoice. Scored by `tools/tone_lab.mjs` and by a native speaker listening blind. Each source's cost for the full set (words, characters, all usage phrases) reported. | a winner by both scores, with its cost. By 30 November |
| V2 | **Rebuild from the winner**: every word, every character, a clip per reading for each heteronym (`字@pinyin`), and a new pack for the usage phrases (the system voice today). Covers the 338 words 曉臻 lacks. `ASSETS` bumped; the old packs kept until the new one is checked on all three devices. Before the phrases are recorded, a Taiwan-wording scan over the usage phrases, stories and grammar examples (`tools/check_register.py`: 視頻, 信息, 軟件, 出租車, 自行車, 地鐵, 摩托車, 網絡, erhua 兒 …), flagged for review and never replaced automatically, so that no mainland wording gets a native recording. | V0's check on the new pack, and a native ear on a fresh sample of 60, find no wrong clip. Week of 8 December |
| V3 | **Human recordings as the answer key.** A Taiwanese speaker (with a written agreement; paid if need be) records every word on a recorder page like `voice.html`, in short sessions. Three uses: a "native recording" choice when listening; the tone coach's reference; human voices for `tools/tone_lab.mjs`. A male speaker later. The session time is estimated first. | every course word recorded and checked, in a pack with the same layout |
| V4 | **The tone coach, measured on a learner.** Measured again on the human set. Then Thorne records about 100 words, a native speaker labels the tones he said, and the coach's grades are compared with those. A **"not sure"** verdict, grading only when confident; the pitch curve shows either way. Nothing larger on the coach before this. | agreement with a native ear on Thorne's own voice, as a number |

The V0 and V1 tables are shown to Thorne before V2 is built.

**The Taiwan-wording scan for V2 is written and has been run** (`python3 tools/check_register.py`, 22 November 2026): 8,026 lines read (6,772 usage phrases, 8 stories, 937 grammar examples, 309 lines of the pairs) against about ninety mainland words, twenty erhua forms and a few northern habits (`--terms` prints the list), and **nothing was flagged**. The list is a starting one: it finds what it names, so a native reader's pass over a sample is still wanted before the phrases are recorded. One thing it does not read is the app's own interface, and there is one case there: Today greets with 早安 and 午安 in the morning and at midday, and with 下午好 and 晚上好 after two and after six, which is the mainland's way of saying it (on the roadmap, for the repairs release). Both steps were run on 21 November as far as tools can take them, and both now wait for the listening session; V1 also waits for an Azure key and for the rest of two sources.

### V0 — what the audit found

Run on 21 November 2026, tools only (`tools/voice_audit.mjs`, `tools/voice_listen.html`). Nothing in the app changed; the "sounds wrong" button came after it, in v67 ([below](#the-sounds-wrong-list)). **No clip is called wrong here.** Claude cannot hear: the audit says where the analysis and the answer key disagree, and the listening set below is what turns that into an error rate.

**The method, in three lines.**

1. Every clip of both packs is decoded and put through the coach's own code (`tcTrack`, `tcAnalyse`, `tcJudge`, imported from `tools/tone_lab.mjs`, which loads `js/tone-analysis.js` as it is), with each voice's mid pitch and spread measured the way the coach measures its native voice.
2. The tone heard on each syllable is compared with the answer key: the publisher's 注音 (`tools/content/readings.json`) and, as a second witness, the course's pinyin; then sandhi (不 before a fourth tone → second; 一 → second before a fourth, fourth before a first, second or third, not after 第 and not word-final; third before third → second, left to right as `tcExpected` does). The 注音 and the pinyin already write 一 and 不 as spoken, so the first two rules changed no reading. **Neutral tones are not graded** (the classifier has four classes and no neutral one; 83 and 89 syllables), and the 兒 of 一會兒 and 餡兒 counts as neutral.
3. Each syllable is read twice: by the app's classifier, which was fitted on these very clips, and by one fitted without either pack voice. The same two are run on the bench's two people, whose tones are known; that gives the analysis's own error to hold the packs against.

**The table.**

| | 曉臻 (`audio-tw`) | 雲哲 (`audio-tw-m`) |
|---|---|---|
| Clips measured | 1,706 of 1,707 | 2,043 of 2,044 |
| Clips that could not be cut into their syllables | 0 | 0 |
| Syllables graded | 2,661 | 3,236 |
| Syllables whose measured tone is not the expected one, app's classifier | **359 (13.5%)** | **852 (26.3%)** |
| …classifier that never heard the voice | 633 (23.8%) | 1,037 (32.0%) |
| Clips with at least one such syllable (flagged), app's classifier | **338 (19.8%)** | **768 (37.6%)** |
| …classifier that never heard the voice | 586 (34.3%) | 947 (46.4%) |
| What the analysis reports on a person saying these same tones right | 12.0% of syllables (app's classifier, fitted on them), 14.7% (held out) | the same |
| By expected tone (app's classifier) | 1: 10% · 2: 24% · 3: 21% · 4: 5% | 1: 43% · 2: 36% · 3: 16% · 4: 15% |
| By place in the word | alone 11% · first 9% · middle 30% · last 18% | alone 34% · first 12% · middle 31% · last 33% |
| By length, 1 / 2 / 3 / 4+ characters | 11% · 13% · 19% · 22% | 34% · 21% · 27% · 29% |
| The coach's verdict if the clip were the learner's take: ok / close / no | 90.8% / 3.8% / 5.4% | 77.4% / 5.2% / 17.3% |
| Clips the coach would not pass in full (two-character words) | 13.6% (17.3%) | 32.6% (30.8%) |

Expected → measured, app's classifier; × is how many times more often than the analysis does the same thing to a person who said the tone right:

| | 曉臻 | 雲哲 |
|---|---|---|
| Far more often than the analysis's own error | 2 → 3: 132 (×5) · 3 → 4: 91 (×5) · 1 → 2: 46 (×15) | 1 → 4: 260 (×13; 207 of them one-character clips) · 2 → 3: 220 (×7) · 1 → 2: 25 (×7) |
| **The pairs Thorne named** | 1 → 3: 6 (×0.6) · 3 → 1: 0 · 4 → 2: 10 (×0.5) · 2 → 4: 13 (×0.9) | 1 → 3: 28 (×2.2) · 3 → 1: 2 (×0.2) · 4 → 2: 58 (×2.4) · 2 → 4: 20 (×1.2) |
| The analysis's usual confusions, for comparison | 4 → 3: 27 (×0.4) · 3 → 2: 3 (×0.05) · 4 → 1: 12 (×0.3) | 4 → 3: 88 (×1.0) · 3 → 2: 54 (×0.7) · 4 → 1: 28 (×0.5) |

**What it says.**

- **A flag is a suspect, not a verdict.** The analysis names the right tone on 84–88% of a new person's syllables, so a pack with no wrong clip at all would still show 12–15% of its syllables disagreeing. By volume, all of 曉臻's disagreement (13.5%) and about half of 雲哲's (26.3%) could be the analysis's own error.
- **By kind it is not the analysis's usual error.** The confusions it makes on people (4 → 3, 3 → 2, 4 → 1) are rarer here than on people; three or four other pairs are five to fifteen times over. Something systematic sits in those pairs, and measurement cannot say which of two things it is: (a) the voices say these tones in a way a Taiwanese ear accepts and the classifier reads as the neighbouring tone (a second tone that dips before it rises, a third tone that only falls, a first tone that sags at the end of a clip of one character: the bench had already shown that the synthetic voice never rises at the end of a third tone); or (b) those clips sound wrong. The listening set is spread over the pairs to decide this.
- **The two pairs Thorne named are not where the measurement points.** "A third for a first" and "a second for a fourth", either way round, are 29 of 曉臻's 359 disagreements and 108 of 雲哲's 852, at or near the rate the analysis produces on correct speech. What the measurement sees most is a second tone taken for a third (both voices), a third for a fourth (曉臻) and a first for a fourth (雲哲, single characters).
- **The coach's grade does not use the clip.** In the code the verdict is the classifier against the expected tone (`tcJudge` on `tcExpected`, `js/tone.js`); the native clip is only drawn as the reference curve. So a wrong clip cannot mark a right tone wrong. It can teach the wrong sound and draw a misleading curve.
- **The coach's own error is already about the size of what Thorne reports.** The bench's figure for a new voice (a right tone marked right 78–91% of the time) means a two-syllable word said perfectly gets a mark against it somewhere between one time in six and two in five (1 − 0.91² to 1 − 0.78², taking the syllables as independent). Measured here directly: fed the packs' own clips as if they were the learner, the coach fails to pass 14% of 曉臻's clips and 33% of 雲哲's, voices it was fitted on. Whatever the ears find about the clips, the coach's grading is a cause on its own; that is V4's subject.
- **The clearest suspects among the clips are the Taiwan readings.** On 113 syllables (112 words) both voices are measured as the same other tone. Among them: 和 hàn measured second tone in both (what hé would give), 炸 zhá and 喂 wéi measured fourth, 法國 Fǎguó measured fourth-first and fourth-third, 亞 and 亞洲 yà measured third, 下載 xiàzài measured fourth-third. These are in V1's word list, where an ear compares the sources.
- **The answer key has 13 words of its own to settle** before V2 pins any voice to it: the 注音 in `readings.json` and the course's pinyin disagree on 背包 (ㄅㄟˋ / bēi), 暑假 (ㄐㄧㄚˇ / jià), 天分 (ㄈㄣ / fèn), 只要 (ㄓ / zhǐ), 古蹟 (ㄐㄧˋ / jī), 待 (ㄉㄞˋ / dāi), 除了 and 為了 (ㄌㄧㄠˇ / le), 瓶子 (ㄗˇ / zi), 剛剛 (ㄍㄤ / gang), 餓死了 (ㄌㄜ with no dot / le), 一會兒 (ㄏㄨㄟˋ / huǐ) and 餡兒 (兒). The audit accepts either for these. For the other 1,446 words the key and the app's `tcExpected` give the same tones.

**Limits.** The app's classifier was fitted on these clips with these labels (1,164 of 曉臻's, 484 of 雲哲's), so its figures flatter the packs; the held-out one has never heard a voice of this kind and reads 58–61% of their second tones as something else, nearly always a third, which is at least partly the classifier meeting the voice. The yardstick is two people only (one reading single syllables, one a mainland speaker reading words), not a Taiwanese speaker and not a synthetic voice. A cut between syllables in the wrong place shows as a wrong tone, never as a failure: middle and last syllables disagree most. Clips whose key holds several readings (19 and 23) are graded against the one they match best. One clip per pack has no answer in the key (範, KTV).

**The listening set and how to run it.** 60 clips, 30 per voice: 20 flagged (two of each pair Thorne named where the pack has them, the rest in proportion to how often each pair occurs) and 10 unflagged (by length), drawn with a fixed seed from clips with one acceptable reading and one flagged syllable. The page shows the word, 注音, pinyin and the tones as they should be spoken; it does not show which clips are flagged. Two listeners mark each clip right, wrong or not sure, tap the syllable that is wrong and may leave a note; marks stay in that browser and download as a file.

```
node tools/voice_audit.mjs serve                 # then open, in one browser for both listeners:
http://127.0.0.1:8791/tools/voice_listen.html?set=v0
node tools/voice_audit.mjs score ~/Downloads/voice-marks-v0.json
```

`score` prints, per listener, how often the analysis and the ear agree, how often a flag is a wrong clip, how often an unflagged clip is wrong, and from those a rough error rate for each pack: the number the V0 row asks for. `node tools/voice_audit.mjs run` measures the packs again (about a minute; `clips.csv`, `clips.json`, `summary.md` and `summary.json` in `~/.cache/zika-voice/audit/`, one row per clip with expected and measured tones, the confidence of each syllable and the flags); `listen` draws the set again; `pagetest` opens the page in headless Chrome and checks that it loads, plays, marks, downloads and hides the flags.

### The "sounds wrong" list

The last part of V0, built in v67. When a word sounds wrong while studying, Thorne taps **Sounds wrong** beside the speaker: on the answer side of a word card in Review, or at the head of a dictionary entry (which is where a single character is). It is never on a question side. Tapping it again takes the mark off.

- **What a mark holds:** the word or character (for 故宮博物院（故宮）, the part that is spoken), its pinyin where the app has it, the voice that said it and the time. The voice is the pack's key (`f` 曉臻, `m` 雲哲, `me`) when a clip of that pack played, and `system` when the device's own voice spoke: because the source is set to the system voice, the pack has no clip for the word (338 words of 曉臻's), or the clip would not play. One mark per word and voice.
- **Where it is kept:** on the device, in the browser's storage under `zika_sounds_wrong_v1`. It is not in the deck: it does not sync, is not in the backup file or an export, and each device (and on an iPhone or iPad the Home Screen app and Safari separately) has its own list. Clearing the browser's data for the site removes it with everything else.
- **How he hands it over:** Settings → Audio & strokes → **Sounds wrong · N** → **Copy list**, then paste it into a message or a note. One line a word, tab-separated: the word, its pinyin, the voice, the date.

  ```
  垃圾	lèsè	曉臻 (audio-tw)	2026-11-24
  得	děi	雲哲 (audio-tw-m)	2026-11-24
  口試	kǒushì	system voice	2026-11-25
  ```

  **Clear** empties the list (with Undo) once it has been handed over. From each device separately.
- **What it is for:** his ear against the audit's flags. A word he marks that the audit also flags is very likely a wrong clip; one the audit did not flag is either a miss of the analysis or a reading he expects differently (the Taiwan readings); "system voice" lines say which words most need a clip. The marks go beside the listening session's, into the V2 rebuild's list of clips to check by a native ear. The tone coach's grade is a different complaint (the coach heard *him* wrong) and has no button: he notes those by hand, as the master plan asks.
- **In the code:** `aw*` in `js/audio.js` ([architecture.md](architecture.md#audio-playback)). The harness scenario is `sounds-wrong`.
- **A listening line (v73)** has the button too; its mark names the voice that says it: Kate's pack, or the system voice for speaker B.
- **Phrases and sentences (v104).** The button beside a card's word is about the line he heard last, until the word is played or another card comes; a toast then says which line was marked. Settings has a button for the last line heard anywhere. A line is kept whole, and the voice reads `Kate (kate-s/B3-L05-…)`.

### Listening (v73)

The listening studio and TOCFL practice say whole lines with the device's own voices, not the packs: a pack holds words. Speaker A (and a passage) takes the voice the app picks (`pickVoice`), speaker B the best other Taiwan voice of the device, or the same voice at a lower pitch where there is none. No paid audio. Not heard by ear yet: whether a device's two voices sound like two people, and how the readings forced in the source files (得 děi, 還 huán) come out of a device voice that does not know them.

### V1 — side by side

Run on 21 November 2026, tools only (`tools/voice_v1.mjs`, `tools/content/voice_v1_words.txt`, and the same listening page). **There is no winner yet**: one source could not be run and two ran only in part, and no native ear has listened. What is ready is the word list, each source's generator, the measurement, the blind page and the cost of the full set.

**The words.** 62 words of the course, each with the reading it should have (`tools/content/voice_v1_words.txt`; `node tools/voice_v1.mjs test` checks every line against `data/words.js` and `readings.json`): 17 Taiwan readings (星期 xīngqí, 垃圾 lèsè, 和 hàn, 企業 qìyè, 炸 zhá, 喂 wéi, 研究 yánjiù, 法國 Fǎguó, 亞洲, 下載, 休息, 可惜, 認識, 成績, 微波, 除夕, 誰), 19 words that fix one reading of a character with several (得 three ways, 了, 當, 行, 便, 覺, 樂, 為, 應, 調, 著), 6 with two or three third tones together, 5 with 一 or 不, and 15 that V0 flagged (among them the pairs Thorne named and the ones both voices were measured alike on).

**The table.** Agreement is the analysis against the expected tone, per graded syllable, with the app's classifier: a suspect, not a verdict. The words were chosen because they are hard and partly because V0 flagged them, so the packs' figures here are low by construction (over the whole packs they agree on 86.5% and 73.7% of syllables).

| Source | Clips | Could not be measured | Tone agreement with the expected reading | The packs on the same words (曉臻, 雲哲) | Cost of the full set, one voice | May the audio be given to other learners |
|---|---|---|---|---|---|---|
| (a) The present packs: 曉臻 | 62 of 62 | 0 | 73 of 119 syllables (61%); held-out classifier 58% | | $0; about 45 hours, the service lets about 190 clips an hour through | No licence found. It is Microsoft Edge's read-aloud service reached through `edge-tts`; the project's README says nothing about terms, and an answer on Microsoft's own Q&A site (not an official statement) says commercial use without an Azure subscription "could be a violation of our terms of service" |
| (a) The present packs: 雲哲 | 62 of 62 | 0 | 75 of 119 (63%); held out 57% | | the same | the same |
| (b) Azure Speech, the same two voices, every syllable pinned | **not run: no key** (`~/.config/zika/` holds none) | | | | **$3.86** with every word, character and reading pinned (257,165 billed characters at $15 a million); $1.33 as plain text. Two voices pinned: $7.71 | **Yes, on the paid tier**: "For Customers of the paid tier TTS Service only, Customer may use the audio output of prebuilt neural voices … including for commercial purposes" (Microsoft Product Terms). Not for building a competing speech service. Wording on storing or redistributing clips: not verified. The free tier's 500,000 characters a month would hold one voice, but that clause does not cover the free tier |
| (c) ElevenLabs, "Kate - Clear & Warm Taiwan Mandarin", model `eleven_v4` | **9 of 62** (the free queue refused the rest; see below) | 0 | 7 of 15 (47%) | 6 of 15, 10 of 15 | **$22**: 44,320 credits a voice at one credit a character is more than Starter's 30,000 a month ($6), so Creator for one month (121,000 credits; it also covers two voices, 88,640) | **Yes on a paid plan** ("All paid plans include a commercial license, provided you're not using Beta Services"); the free plan, which made these nine clips, "cannot be used for any commercial purpose". Whether `eleven_v4` counts as a beta service: not verified |
| (d) BreezyVoice, Thorne's cloned voice | **5 of 62**, from the samples of 14 November; **the rest not run: memory** | 0 | 4 of 9 (44%) | 8 of 9, 6 of 9 | $0; about 52 hours of this Mac for the 8,633 clips at 21.6 s a clip (measured on short words; the phrases are longer), in stages | **Yes**: code and weights are Apache-2.0 (the project says it is partly derived from CosyVoice, whose licence was not checked). The voice it copies needs its owner's agreement: Thorne's own is his; a speaker's needs it in writing |

By group, syllables agreeing: 曉臻 Taiwan readings 17/30, one reading of several 28/37, third tones together 7/13, 一 and 不 8/12, flagged in V0 13/27; 雲哲 22/30, 24/37, 8/13, 7/12, 14/27; ElevenLabs Taiwan readings 7/15 (its nine words are all from that group); BreezyVoice 1/2, 2/5, 1/2.

**What the measurement shows so far.**

- **On the Taiwan readings, three voices are measured the same way, and it is not the course's way.** 和 (hàn) is measured second tone in 曉臻, 雲哲 and ElevenLabs; 炸 (zhá) and 喂 (wéi) fourth in all three; 亞洲 (Yà-) third-first or third-second in all three; 下載 (-zài) fourth-third in all three. That is what one would measure if all three say hé, zhà, wèi, Yǎzhōu and xiàzǎi. An ear has to confirm it, but if so no voice says these words the course's way unless it is told to: the reading has to be pinned.
- **Only two of the four sources can be pinned.** Azure takes the reading of every syllable (`<phoneme alphabet="sapi">`, bopomofo); BreezyVoice takes `字[:ㄓㄚ2]`. (Out of date since 26 December 2026: `eleven_v4` takes IPA between slashes, [Kate](#kate-elevenlabs-the-pack).) ElevenLabs is given the characters and nothing else through this route, and the read-aloud service refuses SSML it would not have produced itself.
- **A third tone at the end of a word is where 曉臻 and the analysis part company.** 你好, 可以, 小姐, 哪裡 and 水果 are all measured second-fourth: the last syllable falls and does not rise. Whether that is a right Taiwanese third tone which the classifier takes for a fourth, or a wrong clip, is one of the things the listening session settles; it is also V0's second largest pair.
- **The nine and the five clips are too few to rank anything.** ElevenLabs' 7 of 15 against the packs' 6 and 10 on the same words, and BreezyVoice's 4 of 9 against 8 and 6, are counts, not rates.

**What was not run, and why.**

- **(b) Azure: no key.** The generator is written and tested: `node tools/voice_v1.mjs ssml` prints what would be sent (`<phoneme alphabet="sapi" ph="ㄒㄧㄥ ㄑㄧˊ">星期</phoneme>` inside the voice and a −12% rate, the pace the packs were made at), and `test` checks 248 documents (62 words, two voices, tones as written and as spoken): one bopomofo syllable per character, the tone mark last (nothing for a first tone, ˊ ˇ ˋ, ˙ for neutral), reading back as the 注音. `node tools/voice_v1.mjs azure` reads `~/.config/zika/azure.json` (`{"key": "…", "region": "…"}`), says how many characters it will bill and writes `azure-f/` and `azure-m/`. Microsoft's own example pins 你好 with two third tones, so the default pins the written tones; `--spoken` pins them after sandhi. Which the service says right is not known until it runs.
- **(c) ElevenLabs: 9 of 62.** The voice was chosen from the connector's list because it is labelled Taiwan Mandarin (the accent label `zh-taiwan-mandarin` exists; at least fourteen more voices carry it) and is described as clear and made for teaching; `eleven_v4` is the model the connector names as its default. One take a word, the bare word as the text, 15 credits in all, on the free plan (7,475 of 10,000 credits used after it). After nine clips the service answered "Free generations are busy right now: this take did not start. Nothing was charged." for 法國 and 休息. Those two were not asked for again and the other 51 words were not requested: 53 words, 106 characters, are still to make, when the free queue allows or on a paid plan.
- **(d) BreezyVoice: memory.** At 22:58 on 21 November macOS reported memory pressure at warning (`kern.memorystatus_vm_pressure_level` 2) with 22.0 of 22.5 GB of swap in use, and the same at 23:05 (23.3 of 23.6 GB), so the model was not started. The five clips are the ones already in the voice's cache from 14 November (垃圾, 便宜, 你好, 得 děi, 為什麼; Whisper had flagged 垃圾 and 便宜 then). `tools/build_voice_pack_breezy.py --keys-file` now renders a list of keys and writes no pack, and `~/.cache/zika-voice/v1/breezy-run.sh <repository>` runs the 62 words in stages of 24 under the 7 GB cap, refusing to start a stage unless pressure is normal.

**The full set, counted** (`node tools/voice_v1.mjs count`): 1,391 word clips (the 1,478 entries share some characters), 652 characters that are not words on their own, 6 clips for the three sets of characters the course reads two ways (得, 了, 當), and 6,584 distinct usage phrases (6,772 lines): **8,633 clips, 40,855 Han characters, 44,320 characters with punctuation** for one voice. Azure bills a Han character as two and bills the phoneme markup; ElevenLabs bills a credit a character.

**Where the prices and terms were read, all on 21 November 2026.** Azure: $15 per million characters for neural text to speech from Microsoft's retail prices API (`prices.azure.com`, East US, "S1 Neural Text To Speech Characters"; the pricing page itself showed no figure), the free tier and "each Chinese character is counted as two characters for billing" and the markup rule from `learn.microsoft.com` (text-to-speech), the licence from the Product Terms (`microsoft.com/licensing/terms`), the phone set and its example from `learn.microsoft.com` (speech-ssml-phonetic-sets). ElevenLabs: plans and credits from `elevenlabs.io/pricing`, the licence from its help centre; the credit a character on `eleven_v4` is what the connector charged for these clips. BreezyVoice: its GitHub and Hugging Face pages. `edge-tts`: its README and the Microsoft Q&A answer. Whether a bopomofo symbol bills once or twice at Azure is not stated; it is counted twice here.

**The blind page, and what remains for Thorne.**

```
node tools/voice_audit.mjs serve                 # the same server as V0
http://127.0.0.1:8791/tools/voice_listen.html?set=v1
node tools/voice_audit.mjs score ~/Downloads/voice-marks-v1.json
```

One card a word, with the reading it should have; under it the sources' clips as A, B, C…, unnamed, in an order that changes from word to word, as files with meaningless names (which is which is in `~/.cache/zika-voice/v1/listen-v1-key.json`, which the page never loads). Today that is 138 clips: both packs for all 62 words, ElevenLabs for 9, BreezyVoice for 5. The words are shuffled, so a session that stops half-way is still a fair sample. `score` prints, for each source, how many clips the ear called wrong and which words.

1. **The listening session**: V0's 60 clips and V1's 138, about half an hour for two people.
2. **An Azure key, if (b) is to run**: a Speech resource on the paid tier (the licence clause is for the paid tier; the whole set is under $8) and its key and region in `~/.config/zika/azure.json`. Then `node tools/voice_v1.mjs azure`.
3. **A yes to the other 53 ElevenLabs words** (106 credits of the 2,525 left on the free plan), and to BreezyVoice when the Mac has memory to spare.
4. After any of those: `node tools/voice_v1.mjs score`, then `blind`, and the page holds the new clips.

## Kate (ElevenLabs), the pack

Made on 26 December 2026 for prompt 12 ([archive/prompts/12-kate-voice.md](archive/prompts/12-kate-voice.md)): Thorne chose "Kate - Clear & Warm Taiwan Mandarin" (voice `GtmTpQCao3r0Mlh20d92`, model `eleven_v4`) by ear. **In the app since v84, as his voice. Nobody has listened to the clips yet:** the listening page waits for a native ear. The app never calls ElevenLabs: the pack is a static file like the others.

**What there is.** `assets/audio-kate2.pack` and its index: 2,438 clips under 2,444 keys, 11.5 MB, mono, 24 kHz, cleaned, trimmed and levelled. Every word and single character of Book 3 Lessons 1–8, Book 2 and Book 1. 種, 長, 得, 了 and 當 have a clip for each reading (`字@pinyin`). Nothing was left out.

**In the app (v84).** The migration `_v84` (`js/boot.js`) sets `S.settings.voicePack` to `k` once per deck and changes nothing else. A deck from an older release (sync and its undo, an imported file, an in-browser snapshot) does not take her away (`voiceKeep`). A device on an older release does not know `k` and plays 曉臻. When her pack cannot be loaded 曉臻 plays, and Kate is asked for again when the connection returns or he presses her button (`voiceRetry`). `audioClip(text, pinyin)` names the clip for a reading, for the speaker and the tone coach alike, so 種 zhòng is drawn from its own clip; before, the coach drew zhǒng. Her pitch, as the coach measures it: middle 14.9 semitones, spread 3.9. Her clips are trimmed, about 0.8 s for a two-character word where the others hold 1.9 s with their silence; Settings → Audio speed slows all of them.

**ElevenLabs can be pinned after all.** V1 below says it cannot. With `eleven_v4` the exact sound in IPA between slashes is followed (`/ɕiŋ˥ tɕʰi˧˥/` for 星期). Every Taiwan reading and every word with a character of several readings was sent that way, the rest as characters.

**The answer key is the course's pinyin**, also for the 13 words where `readings.json` disagrees ([above](#v0--what-the-audit-found)): the pinyin is what the card shows.

**What the measurement says** (tones only: it cannot hear a wrong consonant or vowel, so it cannot tell hàn from kàn):

| | |
|---|---|
| Good on the first take | 2,049 of 2,438 (84%) |
| Good after up to three takes | 2,274 (93%) |
| Still flagged, best take kept | 164 (7%), 13 of them among the 104 Taiwan readings |
| Taiwan readings measured the mainland way | 0 |

A flag is a suspect, not a verdict: the analysis itself misses 12–15% of a new voice's correct syllables. A third tone that only falls low is counted as right. The 13 Taiwan readings still flagged measure as neither reading, so the rule that leaves a mainland reading out did not apply to them; all 104 are on the listening page. One spelling test was also transcribed: 14 of 15 words came back as the right syllables.

### A clean sound (v103)

He heard a hiss and a click at the edges of some words. The clips were cut out of whole batches, and what is between two words there is the model's own breath and room, lifted with the word when it was levelled. `tools/voice_clean.py` goes back to the batches as they came, takes the noise out with DeepFilterNet (free, on this Mac), looks for each word's edges again in the clean sound, fades in and out, and levels last, so the noise is never lifted. No credit was spent and no word was made again.

| 2,438 clips | v84 | v103 |
|---|---|---|
| Noise at the edges, below the voice (median) | 49.4 dB | 59.9 dB |
| Clips with noise less than 35 dB below the voice | 260 | 63 |
| … less than 30 dB below | 75 | 7 |
| Clips cut shorter | | 0 |
| Good by the tone measurement | 2,274 | 2,268 |

Eight words measured worse in the clean sound and keep the old one: 隨便, 日文, 大吉大利, 營養, 好不好, 右邊, 我就是, 傳統. **These are measurements. Whether it sounds better is for his ear:** the first part of `~/Desktop/kate-check-2/index.html` plays twenty of the noisiest words, before and after, without saying which is which. v103 shipped on 30 December before he had listened; the words he prefers as before go back in under a new file name. The checker found thirteen words where the filter also took 10 to 13 dB off a stretch of the voice, mostly the h- at the start (呼 糊 湖 忽 或 糊塗 乎 戶 括 坡 回收 回國, and the end of 合); they are on the page too, and the ones he hears as better before go into `kept.json` and the pack is made again.

The pack has a new name, `audio-kate2`, by the rule above. A device speaks from the old one until the new one is stored whole and then deletes the old (`was` in `VOICE_PACKS`, `packRetire`, `js/audio.js`), so nobody is without a voice and nobody keeps both.

**What it cost**: see [costs.md](costs.md). 171 batches of up to 23 words.

**How it is made** (work files in `~/.cache/zika-voice/kate/`, outside the repository; the connector does the generating, so there is no key):

1. `tools/voice_kate_plan.py` lists the clips, their readings and which go as IPA.
2. `tools/voice_kate.py next <lessons>` prints the next batches, retakes included. Each starts with a throwaway 你好. Long IPA batches run together, so a batch stops growing at 230 characters; one that does not cut cleanly is asked for again in smaller ones.
3. `tools/voice_kate.py join <file> <batch>:<credits> …` cuts the audio on its silences, and `tools/voice_kate_judge.mjs` measures every take and keeps the best.
4. `tools/voice_kate.py pack` writes the pack; `tools/voice_kate_page.py` writes the listening page, `~/Desktop/kate-check/index.html`: the 104 Taiwan readings, the 151 other flagged clips and 30 at random.

Lessons learned: ask for about eight batches at a time (more are queued by the service and hold up the join); never transcribe a joined file (202 credits); never send a batch twice to retry it.

**Still to do**: Thorne's listening check and the remakes from it.

## Sentences in her voice (v104)

Until v104 the device's own voice read every phrase and sentence. Kate now says them, **a lesson at a time; Book 3 Lesson 5 is made**. The app still never calls ElevenLabs.

**No one has checked the tones of a sentence.** Whisper, on this Mac, checked the sounds: 838 of 847 lines came back as written. It does not hear tones. They are unchecked until a Taiwanese ear has heard them.

**What there is.** `assets/kate-s/B3-L05-<hash>.pack`: 836 lines, 35 minutes, 12.8 MB, mono, 24 kHz, 48 kbps. Of the lesson's 607 phrases, grammar examples and sentences 600 are clips and two are words that have their own; five are waiting. Beside them: the other ways, his teacher's sentences and corrections, the pairs, the stories, speaker A and the passages of the listening.

**What is not said by her, and why:**

- Nine lines Whisper heard differently after two takes. They stay out of the pack until he marks them right on the page: 他最近迷上了一個韓國樂團。 · 漫畫展的票 · 這件衣服太流行了，很容易撞衫。 · 真倒楣，我跟老闆穿了一樣的外套。 · 她今天心情很差，不管我說什麼，她都不想聽。 (these five from the phrases and sentences) · 很多客人是看到招牌才走進那家店的。 · 要是沒有網路，你覺得日子要怎麼過？ · 褲子上的咖啡怎麼洗都洗不乾淨，只好買新的。 · 不只是服裝，連續劇主角背的包包、… (a story: that story is read by the device's voice, whole).
- About 190 short phrases of the word pages (搭配), some 860 credits: the credits stopped at the limit he set.
- Speaker B, always: a dialogue would otherwise be one person talking to herself.
- Chunks with 「…」 in them, which nobody says aloud, and every other lesson, until its night comes.

**One pack a lesson.** Four bytes (how long the index is), the index `{line: [where, how long]}`, the clips. The key is the exact line with only the spaces out, not `audioKey()`: 行不行 and 行不行？ are two clips. A line two lessons share is recorded once and lies in both packs. A line that is only a word with a clip of its own (歌迷) is left out and keeps it. The file's name ends in a hash of what is in it, so a remade pack is a new file and an old one is never served for it. `data/katelines.js`, loaded with the page, holds for each lesson the file, its bytes and 32 bits a line, so the app knows whether she says a line before it loads anything. How the app plays them: [architecture.md](architecture.md#audio-playback).

**How a night goes** (`tools/voice_say.py`; the work files are in `~/.cache/zika-voice/kate-s/`, outside the repository; its docstring has the commands):

1. Read the balance. `plan`, then `next B3-L06 <credits>`: batches of eight to twelve lines of about the same length, 你好 first, a blank line between two. A risky word goes as IPA, the rest as characters.
2. One `creative_generate_speech` a batch, `eleven_v4`, `generations_count` 1, never twice for one batch; about eight at a time. `creative_get_generations` gives the links; `fetch` downloads, cleans and cuts. The cutter chooses the pauses by how long each line should take, because a sentence has pauses of its own: 84 of 84 batches cut right.
3. `hear` (Whisper `small`, free, not told what to expect), `judge`, `next` again for the one retake, `report`.
4. `pack B3-L06`, `node tools/stamp.mjs`, `node tools/kate_lines.mjs --playwright <folder>`, a release.
5. `voice_say_page.py B3-L06` writes the page for his ears, `mark` reads what he pastes back. `mine` takes the list from Settings → "Your own words not in Kate's voice"; those words become a pack of their own (`MINE`).

**First of all, the words of Lessons 9 to 12** (v106): 289 of the 307 words and all 118 new characters have no clip of hers (18, such as 臉, 滿 and 為 wèi, have one already, in the right reading), and until they do the device's voice says them. Lesson 9 first (its words are asked from 19 January), then 10, 11, 12: a new edition of the word pack, by the steps above (`voice_kate_plan.py`). Nothing was generated for them on 31 December: 3,068 credits were left until 18 January and were not for this.

**The order** (his): Lesson 5's remaining phrases, then Book 3 Lessons 6, 7, 8, then 1 to 4; the Core 1000; Book 2, Book 1; TOCFL and the guide. The prices are in [costs.md](costs.md).

**Lessons learned:** 音樂, 樂團, 餅乾 and 倒楣 sent as IPA are now and then swallowed; the second take sends them as characters (`EASY`). The service refused one download as a moderation matter, probably for a course word (色情), when the clips were joined in its sandbox; each batch's own link worked. The pinyin printed under the grammar examples came from a mainland tool and was wrong in 149 lines ([grammar-pinyin-v104.md](archive/grammar-pinyin-v104.md)); `tools/line_readings.py` finds and corrects it.

## Tone coach (聲調教練, beta; analysis rebuilt in v52)

A drill mode (`tcoach`, functions prefixed `tc`) that records the learner saying a word, shows the pitch curve of each syllable against the native clip's, and grades each tone. It runs entirely in the browser; no audio leaves the device.

- **Pipeline:** recording → 16 kHz → YIN pitch track over 25 ms windows, gated on the loud part of the take (`tcPitch`) → octave slips repaired by continuity, blips out, short gaps bridged (`tcClean`) → voiced stretches made into one per syllable: stray hiss dropped, close gaps merged, long stretches cut at the dip in loudness, quiet edges trimmed (`tcSyllables`) → each syllable reduced to 16 points (`tcShape`) → a small network, 17 inputs → 10 → 4 tones (`tcClassify`, weights in `TC_NET`) → the verdict against the expected tone (`tcJudge`: `ok`, `unsure`, `no`). `tcTrack` is the slow half (audio → cleaned track); `tcAnalyse` takes a track and is cheap.
- **Measure, do not guess: `tools/tone_lab.mjs`.** It loads `js/text.js` and `js/tone-analysis.js` as they are and runs that code on recordings with known tones. `prepare` builds the recordings under `~/.cache/zika-voice/tone-lab` (about 600 MB, not in the repo); `check` scores the app as it stands (40 s); `cv` refits with each voice held out, which is the honest number for a new speaker; `fit --write` refits and installs `TC_NET`. Run `check` and `cv` after any change to the functions above, and refit.
- **Every release is guarded too.** `node tools/check.mjs` synthesises the four tones at a low, a middle and a high voice, alone and in pairs (with a pause and run together), puts them through the same code, and fails the release if any is misheard; it also feeds the cleaner a fall of more than an octave (must be kept) and a creaky octave flicker (must be repaired). It needs no recordings and takes a second. Breaking the tracker's low range, or putting back the first cleaner's rule, both fail it. Since v125 it also walks from one tone to another in twenty steps and fails unless the verdict goes right, not sure, wrong. A third tone that climbs all the way back to where it started, which the earlier rule let through as a second tone, is "not sure" as one.
- **The ten voices:** two people from [audio-cmn](https://github.com/hugolpz/audio-cmn) (Chen Wang's 1,660 single syllables; Yue Tan's HSK words, the 492 that are also course words), the bundled 曉臻 clips, 雲哲 (485 clips left in the cache by a pack build), and six macOS voices (美佳, 婷婷, and the Taiwan Eddy, Grandpa, Reed, Sandy). About 17,000 graded syllables.
- **Where it stands (v52).** Held out, a voice is read correctly 72–88% of the time, 80% on average (the two people: 88% and 84%). With the grading rule of then, a correct tone was marked right 78–91% of the time and a wrong one let through 6–12%. The classifier shipped in v43 was fitted on 曉臻 alone and scored 63% and 65% on the two people (tone 3 read as tone 2: the synthetic voice never rises at the end of a third tone, people do) and 56% on 雲哲 (a falling tone right 46% of the time).
- **"Not sure" (v125).** The rule until then passed a tone that had a third of the likelihood even when another was likelier, and called everything else wrong. Held out, on the two people (2,388 syllables), it called a right tone wrong in 10.1% and let a wrong one through in 6.1%. Now a tone is right when it leads every other by a tenth, wrong when it is under a tenth itself, and in between the coach is not sure: 4.4% and 3.8%, with "not sure" on 11% of either (all ten voices: 15.7% → 6.9% and 8.8% → 5.8%, not sure on 15%). For a learner who says seven tones in ten right, that makes a "wrong" true nine times in ten instead of eight. Asking only for a gap between the two likeliest, whatever they are, was worse: at the same number of "not sure" it called a right tone wrong twice as often. `tone_lab.mjs check` now prints how often a right tone is called wrong.
- **What v52 fixed, each found with the bench:** the cleaner used to move any pitch more than 9.5 semitones from the speaker's middle by an octave, which turned a man's real falling tone into a rising one; a 40 ms window lost the track in the middle of a fast fall; the loudness gate followed the loudest click of the take, which threw away about a third of the voiced frames in Thorne's reference recording; the low dying tail of a syllable outweighed the tone itself; a run of syllables with no pause was cut at its midpoint whatever the loudness did.
- **Speaker normalisation:** pitch is judged against the speaker's own mid pitch and spread. For the native voice these are measured once per pack (`tcNativeStats`, cached in localStorage as `zika_tc_native2_<pack>`: the 2 is `TC_V`). For the learner they are learned from every recording (`S.vp`: frame count, sum, sum of squares, in semitones re 100 Hz); the first run asks for one read-aloud sentence. Until then a take is judged against its own middle, which the classifier was fitted to cope with (about three points worse).
- **Expected tones** come from the word's pinyin with third-tone sandhi applied (`tcExpected`); neutral tones are shown but not graded.
- **State:** `S.tone` holds totals per tone (`by`), a confusion count (`conf`, `"2>3"`), results per two-syllable tone pair (`pair`, `"24"`), and the best score per word (`w`). `S.tone` and `S.vp` both sync, and each carries the version of the analysis that made it (`v`). Since v67 there is one marker for the tone coach, the constant `TC_V` in `js/tone-analysis.js` (2 since the analysis was rebuilt in v52): `tcState()` starts either one again only if its `v` is *older* than `TC_V`, so an older device's copy cannot revive results of the first analysis, and results marked by a *newer* analysis than this copy of the app knows are left alone (with "not equal" two devices on different releases would wipe each other's results in turn). The native voice's measured range follows the same constant (`zika_tc_native<TC_V>_<pack>`). **Raise `TC_V` when a change to the analysis makes earlier grades or pitch statistics no longer comparable**, and nowhere else; no migration is needed for it, the data restarts itself where it is read.
- **What the learner gets:** per syllable a verdict, the tone it sounded like, and one line on what to change (`TC_TIP`); where third-tone sandhi changes the tone, the chip says so ("tone 2 (written 3)"); a round of ten words in which up to six practise the weakest tone or tone pair so far (`tcFocus`).
- **From a review card** (v54): the answer side of a word card has a microphone beside the speaker (`tcMicBtn`). It opens the same coach for that one word in a sheet (`tcQuick`; `TC.host` names the element `tcRender` paints into, and is null in the Drill tab). Closing the sheet, by its button or a tap outside it, releases the microphone; while it is open the review's keys do not grade the card behind it.
- **Short phrases** (v56): `tcStart('phr')` runs ten phrases instead of ten words — the usage lines (`USAGE`) of the words in scope that are two to four characters, nothing but characters, and more than the headword (`tcPhrases`; about seventy for a lesson; a lesson without usage lines gives those of the latest before it that has, `usNear`, v106). A phrase is an item made for the round (`TC.items`, id `p:w12:0`, read through `tcItem`), not a word: it has no clip, so there is no native curve and the system voice reads it, and it is not recorded in `S.tone.w`. Its tones still count in the totals and the pair map. The buttons are on the "Your tones" panel and at the end of a round.
- **Keys** (v57, for the Mac): Space records and stops, Enter moves on, A tries again, L listens, Esc closes the sheet. One capture-phase listener beside `tcQuickClose`; it acts only while the coach is on screen and swallows only the keys it uses.
- **The tone-pair map** (`tcPairMap`, v53) closes the Drill menu: the sixteen two-syllable pairs as a 4 × 4 grid with how often each came out right. Tapping a cell starts ten words of that pair (`tcStart('24')`), from the chosen scope or, when that holds fewer than five, from every lesson up to the learner's own. 3 + 3 has no cell: sandhi makes it 2 + 3.
- **Tried, and not worth repeating:** telling the classifier where a syllable sits in its word (first, last) changed nothing; a wider or narrower search window for the cut between syllables, a different pull towards the midpoint, and other edge-trim levels all land within a point of the shipped settings (cutting at the loudness dip is worth about one point over cutting at the midpoint); a larger or smaller network (6 to 24 hidden units) scores the same held out. Placing a new learner's mid pitch from the native clip of the same word, before the app has a voice profile, marks more right tones right (+4 points) and lets as many more wrong ones through, so it was left out. What would move the number is more voices, not more tuning.
- **The expected tones were checked too:** the course's pinyin already writes 一 and 不 with the tone they are spoken with (48 cases, none wrong; 第一手 keeps yī, as it should), so `tcExpected` only has to add third-tone sandhi.
- **Rooms are not studios.** The human word recordings were run again with half a second of room either side and noise mixed in: white noise at 20 dB and at 10 dB below the voice costs one or two points (85% → 84%, 83%), a finger's thump on Record costs nothing, mains hum 20 dB below the voice costs one point, and hum only 10 dB below it costs thirteen (the tracker follows the hum between syllables). A steady loud drone is the thing to keep away from the microphone.
- **Quiet microphones.** The coach records with the device's automatic gain off (it would bend the loudness the syllable cutter relies on), so levels can be low. The human recordings turned down to a tenth and to a thirtieth of their level score the same as at full level; at a hundredth they lose twelve points and a fifth of the words cannot be cut into syllables. So a take whose loud part is under `TC_QUIET` (`tcLoud`, v58) is not graded: the coach asks for it again, closer or louder. The same applies to the calibration sentence.
- **Limits, said plainly.** It has still not been validated against a learner: every voice in the bench is a native speaker or a synthetic one, and none is Thorne. Claude cannot hear; the checks are the bench, synthetic glides played into the real recorder in the browser, and the pitch statistics of Thorne's one reference recording. The curves are the real feedback and the grades a guide. 雲哲's and 美佳's second tones stay the weakest cells.
- **What 97% would take (measured 2026-11-15, after Thorne asked for it).** A scratch copy of the bench was given richer inputs and re-run with each voice held out:
  - *The ceiling of this design is about 91%.* A 64-unit network fitted **and scored on the same data** reads 91.5% of tones right. The pitch contour that reaches the classifier does not hold more than that, whatever is fitted to it, so 97% needs a different front end, not a better fit.
  - *Context and loudness are worth three to four points.* Adding five points of each neighbouring syllable's contour, the gaps either side, the word's length, eight points of the syllable's loudness and its untrimmed first and last pitch takes the held-out mean from 81.1% to 84.2% (the two people 86.7% → 89.9%; tone 2 73% → 83%, tone 3 73% → 81%). Telling it the tones the neighbours should have adds nothing more (84.5%). Not installed yet: it changes `tcClassify`'s inputs, the bench and the release self-test together.
  - *Last syllables are the weak place:* 75% right against 85% for the first syllable of a word (a second tone at the end of a word: 65%).
  - *Some labels are the bench's fault.* 41 word-syllables are read as the same other tone by most voices, nearly all Taiwan readings that the mainland voices say their own way (炸 zhá, 喂 wéi, 和 hàn, 星期 xīngqí, 垃圾 lèsè, 企業 qìyè, 研究 yánjiù, 法國 Fǎguó) or a neutral tone the course writes in full (舒服, 不好意思). They hold 7% of the word errors, about one point: worth excluding per voice, not the main story.
  - *Sure and unsure.* If the coach only commits when its top probability is high, the verdicts it gives are 97% right on the surest 85% of a held-out person's single syllables, on the surest 61% of the two people's syllables overall, and on the surest 34% across every voice (richer inputs; 59% and 7% for the last two as shipped).
  - *What others reach.* A network that listens to the sound itself (a mel spectrogram of the syllable) instead of a pitch contour is reported at 99.2% on isolated syllables ([ToneNet, Interspeech 2019](https://doi.org/10.21437/Interspeech.2019-1483)); in connected speech the reported figures are 88% ([Lugosch & Tomar 2018](https://arxiv.org/abs/1807.02465), AISHELL-1) and 92.6% ([Tang & Li 2021](https://arxiv.org/abs/2104.05657), AISHELL-3). So 97% is a known result for a syllable said alone and above anything published for syllables inside running speech. The training data exists and is free: [AISHELL-3](https://openslr.org/93/) (85 hours, 218 speakers, pinyin with tones, Apache 2.0, a 19 GB download).
  - *The route, in order:* (1) the richer inputs in the present design (the "not sure" verdict is in since v125); (2) the bench's labels cleaned and its last-syllable losses traced; (3) a small spectrogram network trained on AISHELL-3 and run in the browser, with the pitch curves kept as the picture the learner sees. Step 3 is a download and a long training run on Thorne's Mac: ask first.
- **Not done:** whole sentences (phrases stop at four syllables because cutting a longer run into syllables is not reliable enough: three- and four-syllable words score 79% and 78% in the bench against 83% for two); neutral-tone grading; more human voices in the bench, men above all. Two sources are ready to add: Mozilla Common Voice zh-TW, and Lingua Libre on Wikimedia Commons (category *Lingua Libre pronunciation-cmn*: about 880 course words across six more speakers, as WAV). Commons answers an unidentified script with HTTP 429 after a handful of files — it wants a User-Agent with contact details and a slow fetch, which is Thorne's call to give.
