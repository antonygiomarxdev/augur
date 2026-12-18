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

## 2026-11: a spec that passed its format check failed when built, and Haiku then needed no help

Cue: small specs are written by one model and handed to a smaller one, and a reviewer approves them before the implementer starts.

Lesson: Add to the Reviewer's brief for a spec review (GUIDE "The pile", the spec-driven pile) that it builds each Build section in a scratch copy and runs the spec's own commands, besides the reading checks; keep the rule that the writer runs the Done command before assigning (GUIDE, "A brief is the path of one approved small spec"). Run a hand mutant at the per-spec check when a row has a qualifier such as "in any case", since the lead's rerun of a done command only shows the test passes.

Evidence: koda PR #4 (squash 25da253), lead session, 2026-11-30, 13 specs written by Sonnet, implemented by Haiku (ops) one at a time.
- Task 95's brief asked only for reading checks. `cli.ts spec` passed all 12 specs, yet the reviewer also built them in a scratch copy and found 4 that must change before approval: 05-2 `lang="es-419"` is rejected by Biome 2.6.9, 02-4 invented its own catalog instead of D-42, 07-2 Node code would fail Biome in CI, 02-5 had no Biome step.
- Task 101 found 02-5 had lost its Biome step, and 02-6 still lacked it. Tasks 102 and 103 closed it. So 3 spec rounds, each found by running commands.
- Haiku finished 13 of 13 specs unaided: each test written first and run red (the lead later corrected that 02-4 and 02-5 skipped the red step), the lead reran each done command and committed per spec (39 tests pass at the end). It needed 1 review round on code.
- That round (task 97) found one weak test: 05-2's "contains no script tag in any case" was asserted case-sensitively, and a `<SCRIPT>` hand mutant left 4 of 4 tests green. The lead's 13 reruns had passed it.
No RC row applies.

Confidence: medium. One run, and no run without the scratch builds to compare; Haiku's clean result may also owe to the 80-line, 3-file spec cap.

Status: observed

## 2026-11: the lead checked the work it could see and waited on the work it could not

Cue: a teammate's idle notice says it is waiting for a background run, and its task stays in_progress.

Lesson: Sharpen the GUIDE "Idle with no final report means stalled" line (the teammate-pitfalls list) into a trigger on the notice's wording: an idle notice that says "running in the background" or "I'll wait for its notice" is a stall at once, so the lead reads the task's output file or the pile in that same turn, or tells the teammate to rerun it in the foreground, and does not tell the owner "waiting" or "working". Keep the line's rule; add the trigger and the output-file read.

Evidence: koda spike PR #3, lead session, 2026-11-30. Followed: at 11:53:27 the lead closed task 84 from its own curls, and at 11:57:00 listed the listeners by port and found five leftover workerd PIDs. Skipped: builder-storefront's idle notice at 11:56:06 ("The root check is running in the background. I'll wait for its completion notice") was relayed as "espera a que termine" (11:56:08); at 11:59:09 and 11:59:24 the lead wrote "sigo esperando"; at 12:17:48 it told the owner it would write when the run ended. The owner wrote "no veo a nadie" at 12:36:29; the lead then closed task 88 from the finished output (failures 0) at 12:36:44, about 40 minutes after the notice. Builder, meanwhile, said at 11:59:26 it would not run `check.sh` until builder-storefront posted done, so two teammates waited on each other. Same failure as the earlier entry "reported as working, sitting idle"; GUIDE line 169 already held the rule, and no RC row exists for it.

Confidence: medium. One run, and the lead's own earlier checks (84, the ports) show the rule was kept when the evidence was a command it could run itself; whether the trigger wording would have changed the lead's behavior at 11:56 is not tested.

Status: observed

## 2026-11: a pause held when the pile changed first, and did not when only a message went

Cue: the owner changes direction while a builder is mid-task, and the lead must stop that work.

Lesson: Keep the GUIDE "The pile" rule (change the pile before the message) and apply it to every pause, not only to open tasks: for a task the teammate already holds, set a hold owner and `pending` first, then send the one-line stop; and protect the files the teammate has half-edited (stash them, or tell it to leave them), since the stop reaches it late.

Evidence: koda goal PR #2, one lead session, 2026-11-30. Task 28 at 06:21:55-06:21:57: `TaskUpdate` owner `team-lead-hold`, status `pending`, then "Stop task 28 now"; the builder reported at 06:24:52 it had stopped and began no new work, though the lead's stash had hit its live edits. Tasks 29 and 30 at 07:57:41-07:57:42: "Pause ... now" by message only, both left owned; the builder finished all six UX docs of task 30 and reported done at 08:00:50, and builder-storefront had task 29 committed at 08:01:35. No RC row applies: the pile-first rule has no ledger row yet.

Confidence: medium. The two cases sit in one run with the same lead, but they differ in timing (task 30 started about 1 minute before its pause, task 28 had been running longer) and teammate; one run is all there is.

Status: observed

<!-- Entries below use the earlier format. -->



## 2026-11: a teammate that set itself as owner got its own assignment later

A teammate that sets itself as owner of a task with TaskUpdate gets a `task_assignment` from itself, delivered after it has finished (researcher, task 122, 2026-11-21 00:28). Some crossings come from the tool, not from the lead. Rule: when a task_assignment names a task you already completed and you are the sender, say it is done and do not redo it.

## 2026-11: a task owner set on a running teammate crossed its report

Setting the owner on a task a running teammate had already claimed itself sent a `task_assignment` that crossed its report. It happened 3 times on 2026-11-20 (tasks 105, 103, and 106/107/112). Rule: set the owner only for an idle teammate.

## 2026-11: after a resume the reviewer was no longer on the team

After a resume, the reviewer was no longer a team member, and messages to it sat unread for 12 minutes. Rule: at resume, read the team config members first.

## 2026-11: a reviewer wrote a pass before running the check

A reviewer wrote "lint PASS (rerun)" before it ran the lint. A check is reported after its output exists, and the output is pasted.

## 2026-11: a pause message did not pause, and a two-part answer was executed

Scriptorium run, 2026-11-20, two Sonnet builders. The lead messaged "PAUSE now ... change no more files"; both finished their task, then each took and finished one more (one took two), because the next free task was still theirs. Only moving the open tasks to an owner no teammate has, then a shutdown request, stopped them. Separately, one answer held "(1) export it" and "No: ... leave both copies"; the builder had already exported, then reverted a file outside its spec. Changed: GUIDE, "The pile" (issues #12 and #14): change the pile before the message, and one instruction per message. Open: whether a teammate reads a message mid-turn is not measured.

## 2026-11: a teammate that may not close its task was sent back to it

On another project (rumai, 2026-11-20) the spawn prompt told ux-fixer "do not call TaskUpdate". It finished task 52 and could not close it. `idle.js` saw an owned in_progress task and sent "keep going on task 52" twice (guard file `ux-fixer:52` at 2); each time ux-fixer answered that it had already finished. The lead never closed 52, and a `shutdown_request` then unassigned it. The notices reached the lead at 23:29Z, seven hours late (session 45851d0f). Same day, 23:45, here: researcher-2 took task 105 itself as the lowest free task and finished it, then the lead's "New task 105" message arrived and it answered "already finished, not redoing it". Self-claim plus a message from the lead crosses even when both name the right task.

Changed: puppet-teams 0.3.2: the notice for an in_progress task says to mark it completed, or tell team-lead once and stop, or keep going. RULES.md: a spawn prompt that forbids TaskUpdate says "send team-lead one line with the task id", and the lead closes every finished task before any `shutdown_request`, since a shutdown unassigns open tasks. Open: the hook cannot see "already reported done", because the task files do not hold it.

## 2026-11: the idle hook does not wake a teammate that is already idle

`TeammateIdle` fires when a teammate goes idle. A teammate that was idle before its task was unblocked or assigned never triggers it, so only a message wakes it. Setting the owner sends one: see the 04:43 gap in [the earlier entry](#2026-11-an-assignment-by-message-crossed-the-teammates-idle-notice). Open: no hook fires when a task unblocks.

## 2026-11: setting the owner on a blocked task wakes the teammate early

The lead set owners ahead of time on tasks that were still blocked. Each owner set sends a `task_assignment` message, which woke the teammate while the task could not start (lead's report, 2026-11-20; the teammate's reply was not recorded). Issue #13 shows what a woken teammate may do next: set the blocked task to in_progress with `blockedBy` intact. Changed: puppet-teams 0.3.2 tells such a teammate to set the task back to pending. Open: whether to set the owner ahead or when the blocker completes is not decided.

## 2026-11: a change to a finished task needs a new task

Same scriptorium run: two builders, one reviewer, 15 tasks, two review rounds.

- **A change to a completed task was lost.** The lead added a required scope change to task 9's description and messaged the builder. The builder had already marked task 9 completed, read the message as its old task, and answered "task 9 is already done". What worked was a new task with a new number (task 12) for the change, and a message that names only the new number. Every later change went the same way, and none was lost.
- **"NEW task N, a different task" still crossed.** Five times a builder's idle notice predated the lead's assignment and said "already done" about the previous task. The builder picked up the new task on the next message each time. Read the timestamp before you resend.
- **A test run while another teammate writes is not evidence.** The reviewer saw 4 lint failures, and a builder saw 3 hook failures, each while another builder was editing the same tree. Both were gone on a quiet rerun. The lead's final run was made with the team idle.
- **The lead called the work ready before the last report.** The reviewer's last report, on the four files task 13 had been editing, arrived after the lead had told the owner the release was ready and had sent shutdowns. It found a real blocker: the migration skill wrote the status line last, so the new strict check failed every migrated document. The lead fixed it alone, and the fix shipped unreviewed.
- **Reviews found what tests passed.** Both rounds FAILed with 48-52 green tests. They found promised checks that did not exist, a Stop hook that could loop (it ignored `stop_hook_active`), and the migration blocker.
- **Tools.** Late in the run, `TaskList` and `TaskGet` returned empty for the reviewer, which worked from messages. A `TaskUpdate` that set the owner showed no owner in `TaskGet`. In a Code Mode session resumed after compaction, `Skill("puppet-teams:agent-teams")` answered "Unknown skill", while a fresh session listed it. The lead read the skill file instead.

Changed: GUIDE, Review and Verify.

## 2026-11: an assignment by message crossed the teammate's idle notice

In a scriptorium session, the lead spawned builder-1 and builder-2 with the same prompt and only then set owner builder-1 on task 1. In that gap builder-2 saw task 1 free, built it and marked it completed. builder-1 found it done and went idle. The lead's message "New task 2, not task 1 again" crossed that idle notice, and the lead's own `TaskUpdate` failed whole (`removeBlockedBy` is not a parameter), so task 2 had no owner and stayed blocked. builder-1 did read the message and finished task 2. Even so, the idle teammate was not woken by the task file, and nothing sent it back to the task list.

Changed: puppet-teams 0.3.0 added a `TeammateIdle` hook (`hooks/idle.js`) that reads `~/.claude/tasks/<session>/*.json` and, for an open task the teammate owns or a free one with its role, exits 2 with `new task N: <subject>, not task M again`. Review #74 left five notes; task 77 acted on two. Live probe on the lead's own team:

- First try failed: the session was resumed after a compaction, so `tasks/session-802855ec` held only a `.session-list` naming `session-827e1151`, where the tasks were. The hook found no tasks and the idle builder was not sent back.
- Now `idle.js` uses the first candidate dir that holds `*.json`, following `.session-list`. After that the hook fired for the builder: `new task 76: ..., not task 77 again`.

Gap, seen by the lead at 04:43: the hook fires only when a teammate goes idle. A teammate already idle when its task is unblocked (the reviewer, idle since 03:39, with #78 unblocked at about 03:55) is not woken. The lead set the owner, which sends a `task_assignment` message, and that woke it.

Rule: set the owner on the task before pointing a teammate at it, and an assignment by message also sets the owner.

## 2026-11: the guide said more than the docs

Checked against the official pages, about 60 claims held and 11 said too much: a limit stated as absolute, a default stated as fixed, or something seen in a run with no mark saying so. None were wrong. The animation had drifted further: it showed task states the docs do not have, and teammates under the lead's control when the docs say they work independently.

Changed: those 11 lines, the animation's states and captions, and the README. An independent session did the audit, and the lead checked its quotes against the pages.

Learned: re-read the docs for what a picture claims, not only the text. Not checked: what the linked articles say, beyond the links resolving.

## 2026-11: a resumed lead kept running beside its old self

The owner resumed a lead session in a second window while the first one was still running. Both held the same conversation, the same task list and the same worktrees, and both led. Each spawned its own builder or reviewer for the same pull request. One committed and pushed a fix round, created its task and posted its review. Minutes later the other assigned that same task to a new builder, which found the work already on the head. Both also ran the merge commands for two pull requests.

The shared task list caught it: a task the lead had not created appeared in the list. The leads split the work by message, one pull request and its worktree to each, and then told each other what they owned.

Open: no rule yet stops a second live lead. At start, a resumed lead should list the sessions on the machine and ask any session running the same conversation what it holds.

## 2026-11: sessions got the rules but did not start a team

The SessionStart rules reached 5 of 5 project folders (`claude -p` quoted "# Agent teams"), yet a session started a team only when the owner said so. The rules arrived once, and the skip clause read as covering most requests.

puppet-teams 0.2.0 added a `UserPromptSubmit` reminder (main session only; silent for `agent_id`, slash commands and prompts of 15 characters or less) and the `puppet-teams:agent-teams` skill. Probes with fresh sessions:

- One-file prompt: 3 of 3 correctly skipped the team. That probe did not test pile-first.
- Multi-step prompt (a `--verbose` flag, code, README and tests): 1 of 3 put TaskList first. One explored the code first, because it could not split the work without it.
- After 0.2.1 made that exploration the first task, a Researcher task: 3 of 3 called ToolSearch to load the task tools, then TaskList, then TaskCreate of a Researcher task.

Also in this run, the lead used teammates as one-shot subagents: one spawn per task, given a task number. A standing team by role, taking tasks from the pile, replaced that.

Changed: puppet-teams 0.2.1, the RULES.md FIRST ACTION line, and the `agent-teams` skill.

- 2026-11: the lead did the work itself — archived in docs/retro/lessons/2026-11.md

- 2026-11: a stop in plain text does not end a teammate — archived in docs/retro/lessons/2026-11.md

## 2026-11: teammates spawned from the desktop app had no task tools

In a Claude desktop (Code tab) session with both team variables set, the lead had TaskCreate, TaskList and TaskUpdate, and filled the pile. Its four teammates, spawned with the Agent tool and a `name`, had none of them. One found the tasks by reading `~/.claude/tasks/<session>/*.json`, picked the lowest free "Researcher." task, and was refused by the permission classifier when it tried to mark it. It finished as a subagent and handed back.

With no way to claim, two researchers both took task 1 and wrote the same file, minutes apart; the second write won. Two others edited task JSON files on disk before the lead's message arrived, then reverted. `SendMessage` to `team-lead` failed ("not reachable"); the agents reached the lead as `main`.

Answer: the docs do not say. The agent-teams page covers terminals only, and the desktop page does not mention teams. The run itself showed subagents with message access, not teammates. The guide now has a section for the app: [`GUIDE.md`](GUIDE.md#in-the-desktop-app). In that app the lead marks every task itself and assigns the next task by message ("new task N, not task M again").

2026-11-20: the desktop page says agent teams are CLI only (https://code.claude.com/docs/en/desktop), so the answer above is stale.

## 2026-11: CRLF files defeat patch scripts

On Windows the repo checks out with CRLF. Two builders patched files with scripts that matched multi-line strings written with `\n` while the files had `\r\n`, and the matches silently failed. The Edit tool handles line endings; a script must read with newline='' and use the file's own ending.

- 2026-11: a teammate killed the owner's browser — archived in docs/retro/lessons/2026-11.md

## 2026-11: a finished teammate reads every message as its task again

In one run, five builders each finished a task, and then got a message from the lead: a verification note, a "take task N next", or a shutdown request. Each re-read its finished task, said it would not redo it, and sometimes messaged itself, which looped once. Twice a builder took a message about a new task to be the old one, and the new task sat unclaimed until the lead named it again.

Also seen: a redirect sent while a teammate was mid-task arrived after it had finished against the old brief, twice. The work was usable once, and wasted once.

Changed: a message about a new task says "new task N, not task M again" and names the subject. A redirect to a running task goes into the task's description, which the teammate reads with TaskGet, as well as into a message. A shutdown goes alone, with no other request in the same message.

Open: whether a stop sent as its own message lands before a teammate finishes. The one stop sent this run did not.

## 2026-11: a reviewer's mutant is a write

A builder and a reviewer worked on different tasks that named the same file. The reviewer was not meant to edit it, but it proved a test with hand mutants on the live file, then restored the file from its own backup. That restore wiped the builder's edits, which had landed in between. The builder saw its changes vanish, stopped, and asked who owned the file. The test runs taken during the swaps proved nothing, because they had run against the mutant.

Changed: a mutant runs on a copy of the code, never on the live file, while another writer is at work. A review now waits for every task that writes its files, not only the one it reviews.

## 2026-11: a team with no task list is subagents

A team ran for a day with zero tasks in its shared list. On newer models the Task tools are off by default, and `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` does not turn them on. The person running it noticed before the lead did: the agents looked like subagents, because they nearly were.

Changed: `CLAUDE_CODE_ENABLE_TODO_TOOLS=1` in the user settings. The tools loaded in the running session once the file was saved. A new teammate had them, and took tasks from the list with no task named in its prompt.

Learned: the lead's own tasks need an owner, or a teammate can claim them. Setting one sends the lead a notice per task.

Open: whether teammates already running get the tools, and how several of one role compete.

## 2026-11: reusing teammates needs a rule that fits the pile

The lead reused teammates across pull requests with no rule, and most sat idle. It then proposed "new task, new builder", which goes against the docs' few teammates with several tasks each. The rule is not settled, and the cost of an idle teammate is not measured.

## 2026-11: parallel work finds what serial work hid

With seven pull requests open at once, and an independent reviewer on each, reviews found real defects that gates had passed: a synced table with no `id` column, which would have kept one row on the phone, and a guard against teammates running git that held only in the lead's checkout.

A throwaway probe, run beside the rest, showed that an OAuth token issued to a client could do more than the design assumed. Ask of any credential you hand to a third party: what else accepts it?

Cost seen: each merge makes the other pull requests re-integrate and re-run their gate, and CI on one self-hosted runner queues.

## 2026-11: the lead was the bottleneck

The lead wrote each brief by hand and started a track only when another ended. Researchers drafting briefs removed that. The briefs still held defects that builders caught before their first edit: a path that did not exist, a required step the same brief forbade. A brief's start check must be run by whoever writes it.

## 2026-11: a document said the opposite of the goal

The team's own document said one team means one pull request at a time, so the lead worked in series while builders were already working in other worktrees. A rule that describes the first days of a tool goes stale. Re-measure it when the way of working changes.

## 2026-11: two researchers wrote the same file

Three researchers were told to take the lowest free task for their role. Two claimed the first task at once; the second write replaced the first, and the report that survived described the file that did not. The lead then set an owner on every task and messaged them, but the message arrived after a researcher had taken the next one. Only re-running each task's check exposed both. In the next run each teammate's task and files were named in its spawn prompt, with no claiming: 24 files, no collisions.

## 2026-11: the same report arrived twice

Builders sent their report with a message and then stopped, and stopping delivers the final answer too, so the lead woke twice for one report. An instruction sent to a working teammate crossed with its report the same way. In one conversation 143 wake-ups and 791 requests carried about 464 thousand cached tokens each. The duplicates were about 6% by estimate; the size of the conversation was the larger cost. Only the conversation's own requests were counted, not the teammates'.

## 2026-11: reported as working, sitting idle

Five builders had started background commands and gone idle waiting for a notice that does not come for a teammate. The lead told the owner they were working for about an hour, until the owner asked where things stood and the agent list showed otherwise. In the same days, each merge sent every other pull request back for a rebase and a new review, though the merge check already accepted a merge of the base without one.

- 2026-11: several builders of one role duplicate work — archived in docs/retro/lessons/2026-11.md

## 2026-11: the idle hook claimed tasks the lead had meant for someone else

In Deputy, the lead created tasks without an owner and then messaged the teammate it meant. Before the message arrived, the idle hook gave the free task to whichever teammate went idle first. Diagrams (#209), pattern labels (#211) and product research (#219) were each done twice, and two researchers wrote the same scratch file. Messages saying "take it" or "stop" crossed with work already under way. What worked: set the owner with TaskUpdate in the same turn as TaskCreate, before any message, and tell every teammate to claim (set owner) before starting.

## 2026-11: flakes from several builders testing on one machine

Builders in separate worktrees ran the full Deputy suite (`bun test --parallel=22`) at the same time. With four suites at once even end-to-end tests missed their 15 to 25 s limits, and builders reported "flaky" tests that were machine overload. Wall-clock assertions (a close under 400 ms) failed first. Judge a flake on one suite per machine, and keep time bounds in tests far above the normal time: they catch a hang, not a slow run.

## 2026-11: the lead edited a file a teammate owned, and the fixes crossed

In podio, a designer owned a preview file. The lead fixed one string on disk while the designer fixed the other half of the same mismatch, from a message sent earlier. Messages arrive late, so each side kept undoing the other: the artifact went from version 4 to 7 in two minutes, flipping between two members. Rule: one writer per file. The lead sends the fix to the owner and never edits the owner's file, and a correction names the version it replaces so a late message can be recognized as stale.
