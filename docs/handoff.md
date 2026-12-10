# Handoff — 10 December 2026

Read [master-plan.md](master-plan.md) first, above all its "Change of direction"; this file says where the work stands. Replace it at the end of each session.

**The direction changed on 10 December.** The app is built for one learner, Thorne, for this term (Book 3, 1 December 2026 to 26 February 2027). The only open work is the term system, [term-system.md](term-system.md). Other users, the backend and the voice rebuild are parked where they stand; nothing of theirs is deleted and none of it is worked on until he says so.

**What is live:** v68, the crash course (`main` on GitHub at `1fc6c48`).

**What is local and not pushed** (each waits for his yes):

| Commit | What |
|---|---|
| `cd14728` | notes: v68 is live |
| `8f36712` | the crash-course repairs, committed as "v69" on 25 November, checker PASS then |
| this session's | the change of direction in the notes; then the term system, which is the v69 that goes out, with the repairs in it |

## Where the parked work stands

Unchanged since 25 November; the detail is in [roadmap.md](roadmap.md) under App and Voice.

- `engine` (worktree `.claude/worktrees/engine`, `b61bf46`): the sync engine and the adapter. Its first real run was stopped part-way on 22 November: 128 of 129 tests pass, the simulation (300 seeds) fails, the erase oracle is the newest thing in it. First thing there, when it comes back: `node --test tools/test/*.test.js`.
- `backend` is contained in `engine`. `next` equals an old `main`. `origin/users-sync`, `origin/users-accounts` and their review branches are as reviewed on 15 November.
- `zika-dev` (Supabase) was last used on 22 November and has paused by now; restoring it is by hand, and nothing needs it.
- Voice: V0 and V1 as far as tools go, no V1 winner; the listening session and an Azure key were the next steps.
- The 7 November backup file was never found.

## What to know

- **Book 3 Lessons 5 to 12 are not in the app.** Lesson 5's first set opens on 26 December. Thorne downloads volumes 009 and 010 in the DangDai app; then `tools/import_dangdai.py` ([content.md](content.md)).
- **The room-code sync still swaps whole decks.** A device with unsent changes can put an older deck over a newer one. If a deck is ever imported: sync and close the iPad and iPhone first, import on the Mac, open them one at a time; if asked, **Use theirs**.
- **His backup file** is `My Drive/字卡 zika sync/zika-progress.json` in the work Google account, synced to this Mac. A nightly Notion job of his reads it: `S.log` and `S.conf` keep their shape.
- **The Mac is short of memory.** One browser job at a time; a harness run takes about seven minutes.
- Not tested by anyone, still: real Safari, an iPhone or iPad, touch, sound by ear.
- Files outside the repository: `~/Desktop/zika-archive/`, `~/Desktop/zika-which-pattern-list.txt`, `~/.cache/zika-voice/`, recordings in `~/.cache/zika-snap/`.
