# Prompt 12 — Kate's voice in the app

From Thorne, written with his consulting session on 26 December 2026. Do what this file says.

**This replaces the earlier Prompt 12 ("one product, not nine pages"). That one is withdrawn: do none of it.** The look, the tabs and the first run stay as they are.

Read CLAUDE.md, docs/handoff.md and docs/voice.md first. Same working rules as always: decide and act, write decisions down, the checker's PASS, no push without my yes.

## YOU ARE THE SECOND WINDOW

Another session is building Prompt 11 (Lessons 7 and 8) in the main folder right now, with unfinished files in it. Follow "Two sessions at once" in docs/releasing.md. Your area is Voice.

- **Never edit, stage, stash or commit in the main folder.** Make your own copy from the last commit and work only there: `git worktree add -b kate .claude/worktrees/kate main`. This file is not committed yet, so copy it across.
- **Stage 1, now:** make the clips, check them, build the pack and the listening page. Keep raw clips in `~/.cache/zika-voice/kate/`. Run no harness, no checker and no local model while the other session is working: the Mac is short of memory.
- **Stage 2, only when the main folder has no unfinished files and the other session has stopped or is between releases:** rebase onto `main`, wire the voice into the app, take the next free version number, run the release check, the harness and the checker. If the other session is still busy, stop after stage 1 and tell me "clips ready".
- Prompt 11's own voice clips (曉臻 and 雲哲, section 4) are on hold. Kate comes first.

## THE TRICK THAT MAKES HER WORK

Given Chinese characters, Kate says some words the mainland way. **Given the exact sounds in IPA between slashes, she says them the Taiwan way.** So 星期 is sent as `/ɕiŋ˥ tɕʰi˧˥/`, not as 星期. Use it for every Taiwan reading and every character with more than one reading, and plain characters for the rest. The evidence, the spellings that worked and the limits are below.

## WHAT I WANT

I listened to three Taiwanese voices on ElevenLabs and picked **"Kate - Clear & Warm Taiwan Mandarin"**. Make every word in the app speak in her voice, with the Taiwan readings right. This un-parks the voice rebuild (V2) for her alone.

- Voice id `GtmTpQCao3r0Mlh20d92`, model `eleven_v4`.
- Every clip is made **once** and saved as a file in `assets/`, like the packs we have. The app never calls ElevenLabs, and no key goes in the repository.
- Do not clone her. Use her from the Voice Library, on my plan.

## THE MONEY

My plan is Starter: 30,037 credits a month. 20,971 were left on 26 December at 01:10, and they refill on 18 January.

| What | Characters |
|---|---|
| Every word in the app (1,670 clips) | 3,255 |
| Every single character that is not a word (760 clips) | 760 |
| All usage phrases (7,570) | 48,689 |

- Use the ElevenLabs connector if this session has it. It charged half a credit a character in the test. If it is missing, stop and tell me; do not ask me for a key in chat.
- **Never buy credits, change my plan or pay for anything.** Read the balance before you start and after every ten batches. Stop at 3,000 left.
- Write what it cost in docs/costs.md.

## WHAT THE TEST SHOWED

My consulting session made fourteen words twice in Kate's voice and ran them through the app's own tone analysis. Nobody has checked these by ear yet.

- **Given plain characters,** she measures the mainland way on several Taiwan readings: 星期 as xīngqī, 炸 as zhà, 喂 as wèi, and 和 rising like hé.
- **Given the sound in IPA between slashes,** every one of those came out with the right tone. V1 found that ElevenLabs could not be pinned. With `eleven_v4` it can.
- Tones that matched the course: 12 of 20 syllables from characters, 17 of 20 from IPA.
- IPA is not better everywhere: 亞洲's 洲 was right from characters and wrong from IPA. It also costs about four times as many characters.
- The first one or two items of the IPA list were the shakiest.
- Fourteen words in one request, separated by 。, cut cleanly into fourteen clips on the silences, both times.

IPA that worked:

```
和 hàn /xan˥˩/        星期 xīngqí /ɕiŋ˥ tɕʰi˧˥/      炸 zhá /ʈʂa˧˥/
喂 wéi /weɪ˧˥/        熟 shóu /ʂoʊ˧˥/               垃圾 lèsè /lɤ˥˩ sɤ˥˩/
企業 qìyè /tɕʰi˥˩ jɛ˥˩/   研究 yánjiù /jɛn˧˥ tɕjoʊ˥˩/   下載 xiàzài /ɕja˥˩ tsaɪ˥˩/
```

## HOW TO MAKE THE CLIPS

1. **Batches of about twenty,** separated by 。, one take each. Start every batch with a throwaway word and drop it. Cut on the silences. If the number of pieces is not the number of words, throw the batch away and split it in two.
2. **Characters or IPA:**
   - IPA for every Taiwan reading, and for every word whose characters have more than one reading (種 zhòng, 長 zhǎng, 得, 了, 當, 行, 便, 覺, 為, 著 …). The list starts from `tools/content/voice_v1_words.txt`.
   - Plain characters for everything else.
   - The expected reading is the course's pinyin. Settle the thirteen words where it disagrees with `readings.json` first (docs/voice.md lists them).
3. **Check every clip** with the audit's tone analysis against the expected tones. A flagged clip gets up to two more takes, the last one in IPA, and the best one is kept. A third tone that only falls low is normal Taiwan speech, not a fault.
4. **The rule that cannot bend:** a word with a Taiwan reading that still measures the mainland way is left out, and the device voice says it. 種 zhòng and 長 zhǎng get clips of their own under `字@pinyin`.
5. Trim the silence, level the loudness, mono, small enough that the whole pack stays under 20 MB.

**In this order:** Book 3 from Lesson 1 to Lesson 8, then Book 2 from Lesson 1, then Book 1 from Lesson 1. Make each lesson's words together with the single characters new in it, and finish a lesson before starting the next, so that stopping early leaves whole lessons done.

## IN THE APP

- A new voice in Settings → Sound: "Kate", pack `audio-kate`. 曉臻 and 雲哲 stay.
- Kate becomes my voice when I take the release. A device still on an older version falls back to 曉臻, as it does today for a voice it does not know.
- The tone coach draws its native curve from her clips, with her own pitch range measured.
- `check.mjs` reports her coverage beside the others. `Sounds wrong` marks name her.
- Nothing in my deck changes except the voice setting.

**Then the phrases, as a second release,** only with credits that are left, in the same order: Book 3 from Lesson 1, then Book 2, then Book 1. A usage phrase plays Kate's clip where there is one and the device voice where there is not.

## FOR MY EARS

I cannot trust a measurement for this, and neither can you. Make one page on the Desktop, `~/Desktop/kate-check/index.html`, that opens by double-click and plays:

- every word with a Taiwan reading;
- every clip still flagged after its last take;
- thirty others picked at random.

Each shows the word and its pinyin with two buttons, right and wrong, and "Copy the wrong ones" at the end. I will go through it with a Taiwanese ear and paste the list back. Remake those.

## DONE WHEN

- Every Book 3 word has a Kate clip or is on the list of those left out, with the reason.
- Lesson 5's words play in her voice at phone and iPad size, online and with the network off after the first load. One file load, not one a word.
- The release check, the harness and the checker's PASS. "Ready to push."
- docs/voice.md holds what was made, what it cost, how often she had to be retaken, and that ElevenLabs can now be pinned. master-plan.md, roadmap.md and the prompts README are true.
- Tell me: credits used and left, clips made, clips left out, and what no one has heard.
