# Running costs

Every cost the app has or would have, written here as it appears and before it is switched on ([master-plan.md](master-plan.md#toward-a-real-product-added-21-november-later-the-same-evening)). Thorne reads this before any of them starts. A figure marked *to check* has not been read off the provider's own price list on the date given; check it when the step comes.

**Today the app costs nothing a month.** Nothing below is switched on.

| Service | What it pays for | A month | When it would start | State |
|---|---|---|---|---|
| GitHub Pages | Serving the app from the public repository | 0 | running | free |
| Firebase (Spark plan) | The room-code sync, until v71 removes it | 0 | running | free |
| Supabase, project `zika-dev` | The test database: tables, sign-in, the pushed signal | 0 | running since 16 November 2026 | free plan; pauses after about a week idle and is restored by hand |
| Supabase, the real project | Thorne's deck from the move (backend step 10) on | 0 on the free plan | before v70 | not made yet. The free plan has no automatic backups: the devices and the export files are the backup |
| Supabase, a paid plan for the real project | A project that does not pause, with automatic backups | about $25 (*to check*: the figure an earlier session reported on 16 November) | before anyone outside (step 12) | not started; Thorne's yes needed |
| A mail service | The confirmation and password-reset emails; Supabase's built-in sender is for testing only | *to check* | before anyone outside (step 12) | not chosen |
| Azure Speech | Licensed voice clips, if the Voice V1 test picks it: a one-off cost for building the packs, not a monthly one. The paid tier's terms allow the audio to be used in an app others use | one-off, about **$3.86** for one voice with every syllable pinned (8,633 clips; $7.71 for two voices; $1.33 a voice as plain text). $15 a million characters, read on Microsoft's price list on 21 November 2026 ([voice.md](voice.md#v1--side-by-side)) | Voice V1 (under $1 for the 62 test words), then V2 | no account yet; needs Thorne's Azure account with a Speech resource on the paid tier, and his yes |
| ElevenLabs | The Voice V1 test through the connector, on Thorne's existing account; a full pack only if V1 picks it. Only a paid plan's audio may be used in an app others use | the test: free plan, 15 credits used for 9 words on 21 November, 106 more for the other 53. The full set: **$22**, one month of the Creator plan (44,320 credits a voice) | V1 now; V2 only on his yes | 9 of 62 test words made; the free queue refused the rest |
| ElevenLabs, Kate's voice pack | A one-off: 2,438 clips saved as files. The app never calls the service | 0 beyond the Starter plan Thorne already pays for (30,037 credits a month). **10,659 credits used**: 10,097.5 on the clips, 108.5 on a spelling test, 202 on one transcription, and about 251 the batches' own prices do not explain | 26 December 2026 | words done; 10,312 credits left on 26 December, refilled on 18 January. The phrases and sentences are the next row ([voice.md](voice.md#sentences-in-her-voice-v104)) |
| ElevenLabs, Kate's sentences | One-offs, a lesson at a time, saved as files | 0 beyond the same Starter plan. **7,244 credits used on 30 December 2026** for Book 3 Lesson 5: 84 batches, 875 takes of 847 lines, 28 of them second takes; two small trials of 20 | 30 December 2026 | 3,068 credits left (he set the stop at 3,000), refilled to 30,037 on 18 January. What is next, at half a credit a character: Lesson 5's last phrases 860, Lesson 6 7,690, Lesson 7 7,800, Lesson 8 10,220: 26,570, which one month's credits just hold. **Before them come the words of Lessons 9 to 12** (289 words and 118 characters, v106), about 1,700 at what a clip of the word pack cost (10,097.5 credits for 2,438 clips): with them about 28,300 of the 30,037. Then Lessons 1 to 4 26,600; the Core 1000 11,530; Book 2 about 19,600; Book 1 about 15,000; TOCFL 2,100; the guide 350 |
| A domain, another host | An address of the app's own; a private repository (Pages from one needs a paid GitHub plan) | *to check* | not before v70, and only after a rehearsal: the address rule | not decided; his decision |

## Checking a sentence inside the app (written 1 January 2027, not built)

**Today it costs nothing.** *Check mine* (v118) opens the Claude app or claude.ai with the question filled in, on the plan Thorne already has, and he pastes the fixed sentence back. Nothing below exists. This is what it would take for the answer to come back inside the app.

**What a month would cost.** Read on Anthropic's own price page on 1 January 2027 ([platform.claude.com/docs/en/about-claude/pricing](https://platform.claude.com/docs/en/about-claude/pricing)), in US dollars a million tokens. The smallest model is Claude Haiku 5.5.

| Model | In | Out | One check | 30 a day, 900 a month |
|---|---|---|---|---|
| Claude Haiku 5.5 | $0.10 | $0.50 | $0.0005 | **about $0.45** |
| Claude Sonnet 5.6 | $2 | $10 | $0.01 | about $9 |
| Claude Opus 5.6 | $4 | $20 | $0.02 | about $18 |

One check is reckoned at 1,000 tokens in (the question, the pattern's note, his sentence) and 800 out (a short answer and the thinking before it, which is billed as output). That is a guess on the high side; nothing was measured, because measuring costs money too. The price is not what decides it: the smallest model may be wrong about a Taiwanese sentence more often than he can notice. Before choosing one, 40 sentences whose answers his teacher has given would go to all three, for well under $2.

**What else it costs to begin.** The API is billed apart from the Claude app. There is no free tier, and the smallest purchase of credit is $5. A Max plan comes with $100 of API credit a month, an Ultra plan with $200, claimed under Settings, Billing; on either of those, all three rows above would cost him nothing more. A Pro plan has none.

**Where the key would live.** Not in the app: the repository and the page are public, and anyone who opens the page can read what is in it. Anthropic says the same: call from a back end of your own, not from a browser. So it takes one small function on a server, which holds the key as its secret, takes the sentence, asks, and sends the answer back. Supabase can run one (the test project is there, parked), with a pass phrase typed once on each device and never synced, so that nobody else can spend his money, and a monthly limit set in Anthropic's Console on a workspace that only this key belongs to. About two nights of work with its tests, and one more service that can be down; *Check mine* as it is now would be taken out the same day, not kept beside it.

**The recommendation: not yet.** Use *Check mine* for two weeks first. If he sends ten or more sentences a week and the leaving and coming back is what stops him from sending more, it is worth it. He decides.
