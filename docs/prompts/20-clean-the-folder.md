# Prompt 20: Clean the folder

From Thorne, written with my consulting session on 1 January 2027, after it went through the whole folder at v114: every branch, every worktree, the notes, the tools and the code. This file is `docs/prompts/20-clean-the-folder.md`; my consulting session put it there. Add its line to `docs/prompts/README.md` and commit both with your first commit.

**What I want:** a folder that holds what the app needs now and nothing else. Archive what might matter one day, throw out what won't, and make the notes short enough that every later session starts faster. **The app itself does not change by one byte in parts 1 to 3.** I have a lesson test on Monday 4 January and I study from the live app.

**I have a lot of usage, so be thorough.** Spend it on proving that a thing is dead before it goes, and on checking afterwards that nothing was lost. Do not spend it on new tools or a new structure.

**This comes before prompt 17.** Prompt 17 is several nights long and reads most of the notes every night, so short notes pay off there first.

## WHAT MY CONSULTING SESSION FOUND (measured at v114, `8770d3e`)

The folder is 2.9 GB. What the app and its history need is about 0.3 GB.

| What | Size | What it is |
|---|---|---|
| `.claude/review/` | 1.5 GB, 4,261 files | The checker's old screenshots, recordings and scratch scripts. The gate reads only `verdict.txt`, `report.md` and `state.json`. |
| `.claude/worktrees/` | 1.2 GB, 17 folders | Copies of the app from finished releases. None had an uncommitted change on 1 January. |
| `.git` | 183 MB | 41 local branches, 4,566 loose objects, and stray copies such as `index 2`, `index 3`, `index 4` |
| `firebase/*.log` | 4.6 MB | Left by the emulator |
| `zika-v17/`, `voice-samples/` | 0.9 MB | An old copy of the app (both files are in git already) and 28 BreezyVoice test clips |
| `docs/` | 1.2 MB | `handoff.md` is 87 KB and says "replace it at the end of each session", but still holds every release back to v79. `decisions.md` is 172 KB, `CLAUDE.md` 30 KB. |

A session that reads what CLAUDE.md tells it to read first (CLAUDE.md, the master plan, the hand-over, the roadmap) reads about 190 KB before it does anything.

**The code is already fairly clean.** Of 1,621 functions in `js/`, a name search found two that nothing calls. So the gain is in the folder, git and the notes. Do not go looking for a big rewrite.

These are leads. **Measure again before you act on any of them.**

## START HERE

1. `git fetch`. Stop and tell me if this folder is behind GitHub, or has changes that are not yours (this file is the one exception).
2. Make sure no other Claude session is working in this folder or in any worktree: look for running processes and for files changed in the last hour. If one is, stop and tell me.
3. Read CLAUDE.md, docs/master-plan.md, docs/handoff.md, docs/releasing.md, docs/roadmap.md, docs/prompts/README.md and prompt 17.
4. Run `node tools/check.mjs` and `node tools/review.mjs status`, and write down the fingerprint. On 1 January it was `71ad5f16f564`. **It must be the same at the end of parts 1, 2 and 3.**
5. **If some parts are already done, go on from the first one that is not.** I may paste the same short prompt again.

## HOW TO WORK

- Decide and act. Do not stop to ask me about things on the lists below: this prompt is my yes for them.
- **Nothing is deleted before its archive exists and has been tested.**
- **Two places outside the repository:** `~/Desktop/zika-archive/cleanup-2027-01/keep/` for what should be kept, and `~/Desktop/zika-archive/cleanup-2027-01/trash/` for what should go. Files that are not in git are moved to `trash`, not deleted. I will empty it myself.
- **Never push, and never delete anything on GitHub, without my yes.**
- Never rewrite history. Never touch my deck, the sync room or a device.
- If you are not sure whether something is dead, it stays, and it goes on the list in your report with your reason.
- One commit a step, with a plain description and no version number.

## MUST STAY

- **Everything the app serves:** `index.html`, `js/`, `css/`, `data/`, `assets/`, `sw.js`, `manifest.webmanifest`, `voice.html`, `.nojekyll`. Parts 1 to 3 do not edit these, not even a comment.
- **Everything that builds or checks it:** `tools/` and `tools/content/`, which are the sources of `data/`. Leave the tools where they are: prompts 16 and 17, the checker and the notes call them by these paths. A content file that no script names is not dead, because most are read by folder.
- **What is parked.** I said on 10 December that nothing of it is deleted: the branches `engine`, `backend`, `users-sync`, `users-accounts`, `review/users-sync` and `review/users-accounts`, the worktree `.claude/worktrees/engine`, `db/`, `firebase/` (but not its logs), the voice tools, and the notes `sync.md`, `backend.md`, `multi-user.md` and `review-users-branches.md`.
- **The archive of the old app:** the tag `single-user-v65`, the branch `archive/single-user`, and what is already in `~/Desktop/zika-archive/`.
- **What prompts 16 and 17 need:** both files, `docs/voice.md`, `docs/writers-briefs.md`, `docs/costs.md`, `docs/content.md`, `docs/term-system.md`, `docs/design.md`, `docs/study-data.md`, `docs/review-checklist.md`, `docs/feature-map.md`, `tools/content/class/`, and the roadmap's list "Known and left".
- **Outside the folder:** the lists for my teacher and for a native speaker on the Desktop, `~/Desktop/kate-check-2/`, `~/.config/zika/`, `~/.cache/zika-voice/` (Kate's recordings cost credits), `~/.cache/zika-book3/`, `~/.cache/zika-levels/`. Do not touch them.

---

## PART 1: ARCHIVE, THEN EMPTY

1. **Save every commit first.**
   - Some commits belong to no branch any more (54 on 1 January). List them with `git fsck --unreachable --no-reflogs`, and give each a temporary ref under `refs/rescue/` so that they go in too.
   - Make one bundle of all refs: `git bundle create <keep>/zika-all-2027-01.bundle --all`.
   - **Test it:** `git bundle verify`, then clone it into a scratch folder and compare every ref with this repository, one by one. They must all match. Only then go on.
   - Write `<keep>/README.txt`: what the bundle is, the date, a table of every branch with its last commit and what became of it, and the two commands that bring a branch back.
   - The hand-over says an older bundle holds every local branch. It was made before `parked/v100-backup`, `prompt-19-wip`, `book3-new` and `book3-check`, so do not rely on it.
2. **The worktrees.** All but `engine` go. For each: check again that `git status` shows nothing uncommitted, move its `.claude/review/` to `trash`, unlock it if it is locked, then `git worktree remove` **without** `--force`. If git refuses, find out why and leave that one.
3. **The local branches.** Keep `main` and the seven named above. The other 33 go, after the bundle has passed its test. They are finished releases (`v77`, `v86` to `v90`, `round1`, `book3-new`, `book3-check`, `next`), work in progress that shipped in another form (`wip/*`, `part2` to `part4`, `r2`, `round3`, `v86tmp`, `v86tmp2`, `prompt-10-wip`, `prompt-19-wip`, `parked/v100-backup`, `worktree-agent-*`), and two records (`kate`, `mac-before-v97`).
   **Before you delete each one that holds commits `main` does not have, look at what is in them.** If something useful never reached `main`, write one line about it in the README and the report, and keep the branch.
4. **`.claude/review/`:** everything but `verdict.txt`, `report.md` and `state.json` to `trash`. If a scratch script there tests something that no tool tests, name it in the report.
5. **Left-overs:** `zika-v17/`, `firebase/*.log`, every `__pycache__/` and `.DS_Store` to `trash`; `voice-samples/` to `keep`. Take out `.gitignore` lines that no longer match anything that could come back. Fix `.claude/settings.local.json`, which still points into the worktree `next`.
6. **Inside `.git`:** the stray copies with a number in the name (`index 2`, `worktrees/r88/index 2` and so on) to `trash`. Then remove `refs/rescue/`, run `git worktree prune`, `git gc` with its normal settings, and `git fsck`.
   Names like these usually come from iCloud. Find out whether the Desktop is synced to iCloud Drive, which can damage a git folder, and tell me. **Do not move the folder.**
7. **Recordings:** in `~/.cache/zika-snap/`, move to `trash` the recordings whose worktree is gone. Everything else under `~/.cache/zika-*` stays; give me the sizes.

**Test it:** the release check ends with "OK — v114", the fingerprint is the same, `git fsck` is clean, the push gate is still in `.git/hooks/pre-push`, and a fresh `git worktree add` and `remove` works.

## PART 2: NOTES A SESSION CAN READ

**The rule: history moves, it does not vanish.** What is no longer true today goes to `docs/archive/`, word for word. What is still true stays and gets shorter.

1. **`docs/handoff.md`, under 10 KB:** what is live, what waits for me, what is not tested, what is next, where the parked work stands, and what to know. Everything about v79 to v113 goes to `docs/archive/releases.md`, newest first. Before you move a release, look for anything in it that is still open, and put that in the roadmap.
2. **`CLAUDE.md`, under 15 KB:** who owns what, the commitment, the rules that protect progress, how I want it built, the rules before changing the code, releasing in short, and where to find the rest. The long file table goes to a new `docs/layout.md`. **Do not weaken or reword a rule to save space.** The rules that protect progress and my own quoted words stay exactly as they are.
3. **`docs/master-plan.md`:** it is mine, so do not rewrite it. Move the sections about finished November work to the archive as they stand, and leave one line where each was. The change of direction, how to work, the two lines of code, the dates and the product section stay.
4. **`docs/decisions.md`:** decisions that still shape the app stay. Those about something since replaced go to `docs/archive/decisions.md`. The first line of each file points to the other.
5. **`docs/roadmap.md`:** only what is open. Try each item against today's code before you call it done.
6. **`docs/prompts/`:** the prompts that are built (02 to 13, 18 and 19) go to `docs/archive/prompts/`. 16, 17 and this one stay. The README keeps the order of what is left and "Running them one after another".
7. **Finished notes:** `docs/lessons-9-12.md` and `docs/grammar-pinyin-v104.md` go to the archive. Nobody has read the pinyin list yet, so that stays on my list in the hand-over.
8. **The feature map** keeps every entry. Take out only what describes a screen that is gone.
9. Comments in `js/` and `css/` name some of these notes, and you may not edit them now. So these keep their names and places: `content.md`, `decisions.md`, `design.md`, `multi-user.md`, `study-data.md`, `sync.md`, `term-system.md`, `voice.md`.
10. CLAUDE.md says what to read first and what to read only when it is needed, and that `docs/archive/` is not read unless someone is looking for history. Then put one line in "Keep these notes true": at the end of a session the hand-over is replaced, and the old one goes to the archive.

**Test it, with a reader who did not do the work:** a fresh subagent gets only the new notes and answers these. How do I release? What must never be renamed? What may not be pushed, and when? What is parked, and where is it? What does prompt 17 start with? What is Thorne still supposed to do by hand? Then it compares old and new notes and lists every rule, open item and warning that is missing. Put those back. Last, a script (not kept) checks that every link and every `docs/…` path in the repository leads somewhere.

## PART 3: THE LIST OF DEAD CODE AND DEAD TOOLS

Look for everything, and remove only what devices never load.

1. **Tools:** for each file in `tools/`, who calls it, when it last ran for a release, and whether anything still needs it. Remove one only if its job is over for good and nothing parked uses it. I expect very few.
2. **The app:** run `node tools/snap.mjs run --coverage` or `check --coverage` and go through `never-called.txt`. Together with a name search, sort what you find into *dead*, *reached only by hand* and *not sure*. Cover functions, style rules, settings nobody reads, scripts, and files in `data/` and `assets/`. Write it to `docs/dead-code.md` with the evidence for each line. **Change nothing in the app.**

   Leads from my consulting session: the functions `tlShort` (`js/brain.js`) and `lvCatBar` (`js/levels.js`); the styles `compline`, `dcl`, `gpt`, `lpline`, `seal`, `tchip`, `ticker`, `tl-scrub`, `veil`, `wchip`.
   Traps: `tmForecast` is used by `tools/term_sim.mjs` and `dlgWords` by a harness script. Many class names are put together in code (`'k'+…`, `'tone'+…`, `hm…`), so a search for the whole name does not find them. Handlers in the page call functions by name.
3. **Things that work but that I may not want** are my decision. List each with its size and what I would lose, and leave it: the third voice 雲哲 (`audio-tw-m.pack`, 24 MB), `voice.html` with its link in Settings, and anything else like them.

---

## PART 4: TAKE THE DEAD CODE OUT (ONLY LATER)

Not in the first run. Do this only when all of these are true:

- it is after the evening of Monday 4 January;
- parts 1 to 3 are done;
- prompt 17 is not in the middle of a release, and has not done its own clean-up of the code (Release F, item 8).

Then one release with the next free version number. Take out only what `docs/dead-code.md` calls *dead*. Nothing on screen changes: record the harness before, and it must come back identical after. Release check, the service worker's test, and a PASS from `verify-app`. Then stop, and tell me it is ready. I push it on the evening after a test, never the evening before a test or a 聽寫.

## DO NOT

- No new tools, no build step, no new folder structure for `js/`, `data/` or `tools/`.
- No `git push`, `--force`, `git clean`, `git reset --hard`, `filter-repo`, and no `rm -rf` on anything that is not in the bundle or in `trash`.
- Do not delete on GitHub. Two branches there are fully contained in `main`: `next` and `build/v91-daily-loop`. Give me the exact commands and wait.

## DONE WHEN

- The folder is about 0.3 GB, with one extra worktree (`engine`) and eight local branches, or you can say why there is more.
- Every commit that existed this morning can be brought back from the bundle, and you have tried it.
- `git diff --stat 8770d3e -- index.html js css data assets sw.js manifest.webmanifest voice.html` prints nothing, and the fingerprint is the one you wrote down.
- CLAUDE.md, the master plan, the hand-over and the roadmap together are under 80 KB, and the fresh reader found every rule in them.
- Prompt 17 can start from `main` as it is.

**At the end, one short report:** the size before and after; what went to `keep` and what to `trash`; any branch you kept and why; what you were not sure about; what is ready to push; and what only I can do, with the exact taps (emptying `trash`, the GitHub branches, the list in part 3). Then stop.
