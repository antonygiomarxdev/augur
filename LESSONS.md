# Lessons

Newest first. Each one is something a real run showed. A rule in the guide changes when a run shows it wrong, and the run goes here.

A new entry has five lines in this order (REQ-15, checked by `node tools/lessons-check.mjs`): `Cue:` the shape of the situation, not this run's facts; `Lesson:` an operation on a named rule, hook or role; `Evidence:` the runs, and the RC-n rows of [the rule ledger](docs/retro/rule-ledger.md) it rests on; `Confidence:` high, medium or low, and why; `Status:` observed, or adopted once the lesson is a rule.

## 2026-12: the owner's first report of a class was fixed as one instance, and the class came back as a second owner report

Cue: the owner reports a defect from a real device, the test engine cannot reproduce it, and the fix is a test that pins one cause.

Lesson: Extend the GUIDE "Verify, do not relay" line "A pull request says what was not verified": when a fix says "does not reproduce here" or "needs a check on a real device", the lead opens a task in the same turn for the class (every behaviour that device adds on its own: auto-linking, native inputs, dark mode of embeds, text scale), and the pull request stays unmerged, or the item stays on a list the lead reads before each deploy, until that task reports.

Evidence: koda, lead session, 2026-12-06 to 2026-12-08.
- Skipped. PR #28 (2026-12-06) fixed the "Hasta" time field that overflowed on the owner's iPhone, and its body says the bug "does not reproduce in Chromium or desktop WebKit ... needs a check on a real iPhone after deploy". Task 386's audit reported "Not checked: real iPhone". No task for the class was created. Two days later the owner reported the written example number turned into dialer links on iPhone/Brave (REQ-20, PR #54, one meta tag). The request form was not in that audit's screens (the lead's account at 2026-12-08 00:22:27).
- Followed, after the second report. Task 456 (reviewer-ui, WebKit iPhone and Chromium Android, 320 to 430 px, 200% text, 52 captures against production) found five more defects in one pass: dark Turnstile on the light page, bar covering a third of the screen at 200% text, empty "Hora", 31 day chips cut at the edge, 13 px hint (REQ-21, PR #55). Reviewer-ui itself could not reproduce the dialer link: Playwright WebKit runs no iOS data detectors.
- Replay: `gh pr list --state all --search "real iPhone in:body" --json number,title,state` in the koda repo. Each hit should have a later task or REQ naming the class. Today the only hit, #28, has none before REQ-20.
No RC row applies.

Confidence: medium. Two reports of one class in one run, and the sweep of task 456 found more than the single fixes did; I cannot say a sweep on 2026-12-06 would have found the number links, since no engine here produces them (the meta tag needs a static check of the head).

Status: observed

## 2026-12: a scratch build was applied to the code specs and left out of the review of the docs that approved the next ones

Cue: a reviewer is briefed to check a package of approved specs by gates and quoted rows, and a builder later runs the specs for the first time.

Lesson: Apply the entry "a spec that passed its format check failed when built" to every PR that approves specs, not only the first: the Reviewer's brief for such a PR names the specs to build in a scratch copy, red then green, and lists the Files rows as the first thing the build must satisfy. Keep the gates; add the build.

Evidence: koda PRs #51, #52, #56, 2026-12-03 to 2026-12-08.
- Followed. Review task 134 (2026-12-03 02:23): "Build SPEC-13-1..5 and SPEC-12-1..13 in a scratch copy ... Replay one attack the specs did not list"; the lead's report of 2026-12-03 00:56 lists "LESSONS applied: build each spec in a scratch copy before approval".
- Skipped. The brief for PR #51 (2026-12-07 22:02) said "Gates first ... check the refreshed specs change only rows/wording", and reviewer-ui passed it (22:13). No build. The builders then found rows wrong: PR #52 (next day) touched 11 spec files, split 63-8 and 63-10 into 63-8/63-8b and 63-10/63-10b because the domain package export and the migration journal were missing from their Files rows, and added test-file rows to three more; PR #56 changed 8 files for the same kind of row and added the format rules the screens lacked. The owner approved the same specs twice in about a day (PR #51, then the split).
- Replay: `gh pr diff 52 --name-only` and `gh pr diff 56 --name-only` in the koda repo, then `git log --format=%s -- docs/workspace/specs/SPEC-63-10-db-time-off-table.md`. A spec edited by a PR after the one that approved it, for a Files row, is the signal.
No RC row applies.

Confidence: medium. Same lead and same rule, followed once and not once; the briefs differ in kind (code specs against docs-only refresh), so the build may not have been meant for the second, and I did not read the review's full report to see whether it built anything.

Status: observed

## 2026-12: the Reflect task stopped being created after the second foundation run, and 46 pull requests went by with none

Cue: a goal opens with a Reflect task blocked by the review, and later goals are created as chat and fix tasks with no Reflect task.

Lesson: Add to the GUIDE "The pile" a trigger that is not the lead's memory: every owner-reported defect (a screenshot, a message, a REQ made from one) creates, in the same turn as its fix task, a Reflect task blocked by that fix, whose output is one line in the fix's REQ: "missed because: <the check that did not run>". The lead does not answer the owner's report as "fixed" until that line exists. The guide today does not mention the Reflect role at all.

Evidence: koda, lead session, 2026-11-30 to 2026-12-08.
- Followed. Reflect tasks 10, 83, 98, 106, 123 and 135 were each created with `addBlockedBy` on the review and owner `reflector`, one per PR through 2026-12-02; LESSONS.md holds entries up to PR #7 (task 123), none from task 135, and the 2026-12-03 brief applied them ("LESSONS applied", task 134).
- Skipped. After task 135 (2026-12-02 23:04) no Reflect task exists until 2026-12-08 01:37, after the owner wrote "Todas estas cosas no estamos aprendiendo, se supone que había algo de retro". The newest earlier entry is for PR #7. PRs #8 to #56 include 46 merges since 2026-12-04, and the owner reported at least these defects in them: phone refused for a valid number (hotfix #49), save errors on the wife's account, example number as links (#54), form that sends with the consent box unticked, calendar parts "pequeñas o cortadas". The lead's own words at 2026-12-08 01:38: "La retro existía, pero solo la corrimos una vez".
- Replay: `gh pr list --state merged --limit 100 --json number,mergedAt` in the koda repo, and `git log --format='%ad %s' --date=short -- LESSONS.md` in puppeteering: merged PRs per entry written. Run it again after the next goal; a rule that worked leaves an entry or a "missed because" line per owner report.
No RC row applies.

Confidence: high that the tasks stopped and the owner's reports went unexamined; low that this trigger would have prevented the defects, since the first two lessons above are the ones that name a check, and this one only makes sure someone looks.

Status: observed

## 2026-12: a spec's own tests passed on a security hole that the reviewer's attack replay found

Cue: a spec row states a threat (a guard, a check, a boundary), and its "Tests first" bullets were written by the same author as its code.

Lesson: Add to the Reviewer's spec-review brief (the build-in-scratch step of the entry "a spec that passed its format check failed when built") that for each spec row naming a threat, the reviewer also writes one attack the spec did not list and replays it against the built code, after building the spec's own tests from its bullets.

Evidence: koda PR #7 (squash 5838cba), lead session, 2026-12-01.
- Task 122's brief said "build each spec in a scratch copy (LESSONS)" and "each finding's full text". Its writers had already built their own specs green (task 120 "proven", task 125 "built from spec text, all green"), and `cli spec` passed all 11. The reviewer built the 11 specs in a scratch clone and found F1: SPEC-10-5's origin guard covered only routes registered after `mountIdentity`; a POST route registered earlier in `createApp()` answered 200 to `Origin: https://evil.example`, and the spec's own test ("/api/anything" with a bad origin) could not detect it.
- Two earlier lessons were applied in the same brief and held: no builder waited for finding text (the fix tasks carried F1-F7 in full), against three waits in the TP-01 run.
- Same run, another check that passed on the writer's word and failed on a rerun: ops reported the repo `biome ci` at exit 0 for SPEC-09-1, and the lead's rerun gave exit 1 (ops' own unformatted test); ops corrected it.
No RC row applies.

Confidence: medium. One hole in one run; the replay was the reviewer's own idea, and I did not see a run without it to compare.

Status: observed

## 2026-12: a fix task that cited review findings by number left the builder waiting for their text

Cue: a reviewer reports findings to the lead, and the lead makes a fix task for a builder that never received that report.

Lesson: Extend the GUIDE "The pile" line "A task carries its brief, its files and how it is verified. A teammate does not inherit the lead's conversation": a fix task carries the full text of every review finding it names (what is wrong, where, the change wanted), never only its number, and it does not rely on the reviewer forwarding the report. For a LOW note folded into a later task, paste it the same way.

Evidence: koda PR #5 (squash eedb592), lead session, 2026-12-01.
- Skipped three times. Task 107 said "Fix F1-F7 of review 105" and described only F2, F3, F6, F7b and F7c; at 12:59:06 builder reported it was waiting for F1, F4, F5 and F7a, which the lead sent at 12:59:16. Task 111 named review 108 N1 without its text; builder reported it missing at 13:56:17, and it proved already satisfied. Task 113 said "review 112 notes 1-4" and described only note 4; builder reported notes 1-3 missing at 14:00:23, and the lead sent them at 14:00:27.
- Followed: the findings those tasks did spell out were applied without asking, and task 117, with all three review 114 notes written in full, was reported done about 40 seconds after its start message (14:05:13 to 14:05:47).
No RC row applies.

Confidence: high that the missing text caused the three waits, since builder named it each time; medium on size, since each wait was short and the reviewer also sent the text on request.

Status: observed

## Archived

- 2026-11: a spec that passed its format check failed when built, and Haiku then needed no help — archived in docs/retro/lessons/2026-11.md
- 2026-11: the lead checked the work it could see and waited on the work it could not — archived in docs/retro/lessons/2026-11.md
- 2026-11: a pause held when the pile changed first, and did not when only a message went — archived in docs/retro/lessons/2026-11.md
- 2026-11: a teammate that set itself as owner got its own assignment later — archived in docs/retro/lessons/2026-11.md
- 2026-11: a task owner set on a running teammate crossed its report — archived in docs/retro/lessons/2026-11.md
- 2026-11: after a resume the reviewer was no longer on the team — archived in docs/retro/lessons/2026-11.md
- 2026-11: a reviewer wrote a pass before running the check — archived in docs/retro/lessons/2026-11.md
- 2026-11: a pause message did not pause, and a two-part answer was executed — archived in docs/retro/lessons/2026-11.md
- 2026-11: a teammate that may not close its task was sent back to it — archived in docs/retro/lessons/2026-11.md
- 2026-11: the idle hook does not wake a teammate that is already idle — archived in docs/retro/lessons/2026-11.md
- 2026-11: setting the owner on a blocked task wakes the teammate early — archived in docs/retro/lessons/2026-11.md
- 2026-11: a change to a finished task needs a new task — archived in docs/retro/lessons/2026-11.md
- 2026-11: an assignment by message crossed the teammate's idle notice — archived in docs/retro/lessons/2026-11.md
- 2026-11: the guide said more than the docs — archived in docs/retro/lessons/2026-11.md
- 2026-11: a resumed lead kept running beside its old self — archived in docs/retro/lessons/2026-11.md
- 2026-11: sessions got the rules but did not start a team — archived in docs/retro/lessons/2026-11.md
- 2026-11: the lead did the work itself — archived in docs/retro/lessons/2026-11.md
- 2026-11: a stop in plain text does not end a teammate — archived in docs/retro/lessons/2026-11.md
- 2026-11: teammates spawned from the desktop app had no task tools — archived in docs/retro/lessons/2026-11.md
- 2026-11: CRLF files defeat patch scripts — archived in docs/retro/lessons/2026-11.md
- 2026-11: a teammate killed the owner's browser — archived in docs/retro/lessons/2026-11.md
- 2026-11: a finished teammate reads every message as its task again — archived in docs/retro/lessons/2026-11.md
- 2026-11: a reviewer's mutant is a write — archived in docs/retro/lessons/2026-11.md
- 2026-11: a team with no task list is subagents — archived in docs/retro/lessons/2026-11.md
- 2026-11: reusing teammates needs a rule that fits the pile — archived in docs/retro/lessons/2026-11.md
- 2026-11: parallel work finds what serial work hid — archived in docs/retro/lessons/2026-11.md
- 2026-11: the lead was the bottleneck — archived in docs/retro/lessons/2026-11.md
- 2026-11: a document said the opposite of the goal — archived in docs/retro/lessons/2026-11.md
- 2026-11: two researchers wrote the same file — archived in docs/retro/lessons/2026-11.md
- 2026-11: the same report arrived twice — archived in docs/retro/lessons/2026-11.md
- 2026-11: reported as working, sitting idle — archived in docs/retro/lessons/2026-11.md
- 2026-11: several builders of one role duplicate work — archived in docs/retro/lessons/2026-11.md
- 2026-11: the idle hook claimed tasks the lead had meant for someone else — archived in docs/retro/lessons/2026-11.md
- 2026-11: flakes from several builders testing on one machine — archived in docs/retro/lessons/2026-11.md
- 2026-11: the lead edited a file a teammate owned, and the fixes crossed — archived in docs/retro/lessons/2026-11.md
