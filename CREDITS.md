# Credits and licences

What 字卡 is made of that is not its own, where it comes from, and on what terms. The app is a personal study tool. It is not affiliated with NTNU, the publisher, the TOCFL or anybody named here.

| What | Where in the repository | From | Terms |
|---|---|---|---|
| Stroke order of the characters | `assets/strokes.json` | 中華民國教育部《國字標準字體筆順學習網》, <https://stroke-order.learningweb.moe.edu.tw/>, by way of the npm package `taiwan-strokes`. 曬 alone is from Make Me a Hanzi | [CC BY-NC-ND 3.0 TW](https://creativecommons.org/licenses/by-nc-nd/3.0/tw/): with credit, unchanged, **not for commercial use** |
| Parts of the characters | `data/components.js` | [Make Me a Hanzi](https://github.com/skishore/makemeahanzi) (its dictionary) | LGPL 3.0 or later |
| Dictionary | `assets/dict.txt` | [CC-CEDICT](https://cc-cedict.org/wiki/), shortened, its pinyin written the Taiwan way | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/): this file is shared under the same licence |
| Word levels and frequency | `data/levels.js` | 《TBCL華語文詞表2026修訂版》 and 《通用詞頻表》, 國家教育研究院, <https://coct.naer.edu.tw/page.jsp?ID=41> | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Band number of a course word | `data/levels.js` | 《華語八千詞表》, 國家華語測驗推動工作委員會 | No licence is given, so only the number per course word is kept, never the list |
| Word lists of the course | `data/words.js`, `data/course.js` | *A Course in Contemporary Chinese* 當代中文課程, 國立臺灣師範大學國語教學中心, 聯經出版 | The publisher's. Only words, readings, parts of speech and short meanings are used. No dialogue, reading, exercise or example sentence of the book is here |
| Voice "Kate" | `assets/audio-kate2.*` | Made with [ElevenLabs](https://elevenlabs.io/) | Under the terms of the account that made it |
| Voices 曉臻 and 雲哲 | `assets/audio-tw.*`, `assets/audio-tw-m.*` | Microsoft's speech service, through `edge-tts` | Microsoft's; made for personal study |
| Stroke animation | `assets/hanzi-writer.min.js` | [Hanzi Writer](https://hanziwriter.org/) 3.7.3 | MIT |
| QR codes | `assets/qrcode.min.js` | qrcode-generator 1.4.4, Kazuhiko Arase | MIT |
| When a card comes back (Books 1 and 2, grammar) | `js/core.js` | [FSRS-5](https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm), written again from its description | |
| Sync | loaded from Google when a device has a sync code | [Firebase](https://firebase.google.com/) JavaScript SDK | Apache 2.0 |
| Look-up links | on the answer side of a card | 萌典, MDBG, Pleco, Skritter | Links only |

Everything else (the code, the sentences, the stories, the listening, the usage phrases, the grammar explanations and the pairs) was written for this app.

**Because of the stroke order, the app as it stands may not be sold or carry advertising.**
