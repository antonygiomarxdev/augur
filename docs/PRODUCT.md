# Augur: product overview

Status: Draft

## Summary

Augur is an opinionated way to work with Claude Code, shipped as four Claude Code plugins. It serves one owner who gives work to Claude Code sessions. Opus refines a brief with the owner until the owner approves it. Then the lead delegates each piece to a Sonnet subagent that drives a cheap writer model through pi, and the writer writes the code. Agent teams only when workers must talk. A report is a claim until a command proves it, and whoever wrote the code does not review it. What must hold is enforced by a hook, not by a line of advice.

Last change: 2026-12-18, REQ-31: the lead delegates each piece to an auriga subagent that drives a bare writer; agent teams only when workers must talk

Decisions not yet absorbed: [DECISIONS.md](DECISIONS.md). Terms: [GLOSSARY.md](GLOSSARY.md).

## 1. Problem

Starting ten agents takes a minute; knowing that what they built is right takes all of the owner's attention. Runs of the earlier team method in this repo recorded these failures, each in LESSONS.md:

- Three builders on one pile built the same task twice three times, because the owner was set late ([archived lesson, "2026-11: several builders of one role duplicate work"](retro/lessons/2026-11.md#2026-11-several-builders-of-one-role-duplicate-work)).
- A change to a task already marked done was lost: the builder answered "task 9 is already done" ([LESSONS.md, "2026-11: a change to a finished task needs a new task"](retro/lessons/2026-11.md#2026-11-a-change-to-a-finished-task-needs-a-new-task), a lesson from another session).
- Five times an assignment crossed the teammate's idle notice and the teammate said "already done" about the previous task ([LESSONS.md, "2026-11: a change to a finished task needs a new task"](retro/lessons/2026-11.md#2026-11-a-change-to-a-finished-task-needs-a-new-task), a lesson from another session).
- Both review rounds failed work that had 48 to 52 passing tests: promised checks that did not exist, and a stop rule that could loop ([LESSONS.md, "2026-11: a change to a finished task needs a new task"](retro/lessons/2026-11.md#2026-11-a-change-to-a-finished-task-needs-a-new-task), a lesson from another session).
- A coordinator called the work ready before the last review report arrived, and a real blocker shipped unreviewed ([LESSONS.md, "2026-11: a change to a finished task needs a new task"](retro/lessons/2026-11.md#2026-11-a-change-to-a-finished-task-needs-a-new-task), a lesson from another session).
- A teammate killed the owner's browser by killing a process by name ([docs/retro/lessons/2026-11.md, "2026-11: a teammate killed the owner's browser"](retro/lessons/2026-11.md#2026-11-a-teammate-killed-the-owners-browser)).
- A resumed coordinator kept running beside its old self, and both led the same pull requests ([LESSONS.md, "2026-11: a resumed lead kept running beside its old self"](retro/lessons/2026-11.md#2026-11-a-resumed-lead-kept-running-beside-its-old-self), a lesson from another session).
- A task dependency cleared when the blocking task completed, not when its PR merged, so two PRs were built on the wrong base (issue #10, 2026-11-19).
- The owner cannot see what each agent is doing without asking the coordinator (memory note (paraphrase), monitor purpose, 2026-11-18).

Most of these failures came from running a team on work that did not need one. The rules forced a task pile and fixed roles (builder, researcher, reviewer, tester) on every multi-step prompt (REQ-20, inventory of 2026-12-18). Outside evidence points the same way:

- Anthropic's "Unhobbling agent harnesses" advises against predefined specialist roles and mandatory delegation, at about 55% more cost (REQ-20).
- The official Agent Teams docs call teams experimental and token-heavy, and best for independent work (REQ-20).
- Probes RC-2 to RC-4 measured no gain from the Claude layer on a scoped task, at 30 to 70 times pi's cost ([rule ledger](retro/rule-ledger.md), rows RC-2 to RC-4; three of its four rows are `confounded`).

Counted from LESSONS.md, the git log and GitHub on 2026-11-20 (D-10):

- 21 lessons in LESSONS.md (19 from main, 2 from another session), each a failure or a change a run forced.
- 74 commits on 4 days (2026-11-05, 18, 19, 20), 6 merged pull requests, 4 issues (3 closed), one field report with 3 collisions in one run.
- Runs that LESSONS counts: a pile of about 40 tasks with 3 builders and 1 reviewer; 15 tasks with 2 builders and 1 reviewer in 2 review rounds; 16 tasks on another project (issue #10); 7 pull requests at once; 9 fresh-session probes (3 + 3 + 3); one conversation with 143 wake-ups and 791 requests.
- Not countable from the repo: the number of sessions and of runs that left no commit. The owner is the only source.

These counts were not redone after 2026-11-20.

## 2. Product

Augur is one product: a way of working, shipped as one Claude Code marketplace with four plugins, each under its own name (REQ-21). It runs on Claude Code (D-12).

- **augur (the core).** Injects the rules at session start, reminds the flow on each work prompt in the main session, and blocks merging unless the owner allows it. Skills `brief` and `work`, agent `reviewer`.
- **cohors (optional).** The skill `team`: generic teammates, one per independent piece, only when a team pays.
- **memoria (optional).** The skills `reflect` and `probe`, the agents `reflector` and `judge`: at most one lesson per run, and a blind probe before a rule changes.
- **specula (optional).** The monitor: a band above the prompt and an office in the browser that show what every agent is doing, since when, and what is stuck.

The written way of working (README, ONBOARDING, GUIDE, LESSONS, REFERENCES) explains why each rule exists.

```mermaid
flowchart LR
  O[Owner] --> B[Brief with Opus]
  B --> S[Lead]
  S --> D[augur:auriga subagents]
  D --> P[pi writes with a cheap model]
  P --> C[Check: command and output]
  C --> R[Review scaled by risk]
  R --> O
  S -.workers must talk.-> T[Agent team]
  M[specula] -.shows.-> O
```

## 3. Users

- **Owner:** the person who approves the brief and reads what was done. Works on Windows, macOS or Linux, in a terminal or in the desktop app.
- **Session:** the main Claude Code session. It refines the brief, drives pi, runs the check, commits, and reports to the owner.
- **Teammate:** a generic session that owns one piece end to end, only in an agent team (cohors), which runs only when workers must talk. A teammate has no fixed role, unlike the role in the glossary (Q-22).

The owner is the only user (D-8). The session and its teammates are sessions the owner starts.

## 4. Principles

1. **Agree the brief first.** Opus refines the brief with the owner until the owner approves it. Work that starts from a guess ends in rework. (REQ-20)
2. **The lead delegates; a team only when workers must talk.** Each piece goes to one Sonnet subagent (`augur:auriga`) that drives the writer, so the lead never blocks. An agent team runs only when workers must talk while they work, and the lead says why. Workers are generic: no fixed roles. (REQ-31, D-34; amends REQ-20, which replaced "one coordinator per goal with a team by role", D-1 and D-4)
3. **A cheap model writes.** The session reads, plans, checks and commits; pi, in its factory configuration, writes the code with a cheap model. (REQ-20)
4. **A report is a claim.** Read the command and its output, then run the check again.
5. **Whoever wrote it does not review it.** Review is scaled by risk: low risk is the session's own rerun of the check; shared code, security, data or a public interface gets a fresh reviewer. (REQ-20)
6. **What must hold is enforced.** A line in a document is advice; a hook the machine runs every time is a guarantee. Delete rules that are only preferences.
7. **Evidence over assertion.** Every rule comes from a run or an official source, says which, and says what was not measured. A rule changes only after a blind probe.
8. **Know without asking.** The owner can tell what any agent is doing and why without asking the session. Information comes before looks. (Owner, 2026-11-18; memory note (paraphrase): can I tell what an agent is doing and why, without asking the lead?)
9. **Every behaviour fits the owner's OS and surface.** Nothing is done until it is checked on the surfaces it claims, or says which it was not. (Owner, 2026-11-18; memory note (paraphrase), D-3)
10. **Report what does not fit.** When a step fails or a rule does not fit, the session tells the owner in one line that starts with `Augur:`, and keeps going on the safe path. (REQ-20)

## 5. Use cases

| ID | Name | Description |
|---|---|---|
| UC-1 | Learn the way of working | An owner or a session reads the onboarding and guide and knows the flow, when a team pays, and what failed before. |
| UC-2 | Agree a brief and do the work | Opus and the owner agree a brief; then the lead delegates each piece to a Sonnet subagent that drives pi to write the code; the lead reruns the brief's check and pastes its output. |
| UC-3 | Get the rules in every session | A session receives the rules at start, resume, clear and compaction, and a reminder of the flow on each work prompt, without the owner pasting anything. |
| UC-5 | Watch what every agent is doing | The owner sees each agent's task, current action, last words, history and alerts for stuck, looping or quiet, without asking the session. |
| UC-6 | Open the monitor on any surface | The owner opens the monitor from the terminal or the desktop app on any OS, and learns plainly when it could not open. |
| UC-7 | Report what the way of working got wrong | The owner files a field report or docs mismatch, or the session reports an `Augur:` line, and the rules change with the run that shows it. |
| UC-8 | Work in the desktop app | The owner gets the brief, the work, independent review and the monitor in the desktop app too, not only in the terminal (D-16). |
| UC-10 | Run a team only when workers must talk | The session splits an approved brief into pieces whose workers must talk while they work, starts one generic teammate per piece, collects each check's output, and says why a team was used (cohors). |
| UC-11 | Learn from a run | A finished run leaves at most one lesson, and a rule changes only after a blind probe recorded in the rule ledger (memoria). |
| UC-12 | Choose who merges | The owner sets per project whether the owner or the session merges; by default the owner does, and a hook blocks the agents' merges (REQ-18). |

UC-4 (keep teammates on their tasks) and UC-9 (the herdr panel) are retired: the idle hook and the herdr panel were deleted (REQ-20, REQ-21). Their IDs are not reused.

## 6. Scope

In this version: the written way of working (README, onboarding, guide, lessons, references) and the four plugins augur, cohors, memoria and specula (REQ-21). Platform: Claude Code (D-12). The desktop app is in (D-16). pi is the writer the auriga subagents drive; Augur does not extend or integrate into pi (REQ-20).

Out: the Herdr desktop app panel and the monitor state file only it read (REQ-21); the pi engine and REQ-19 (REQ-20); fixed roles, including the tester role (REQ-20); a task pile and a team by default (REQ-20); the demo video, sprite and social drafts (D-7); a coordinator of coordinators (D-6); peer-to-peer coordination between sessions (D-5); general prompting advice; and any claim about a surface or OS that nobody ran.

## 7. Slice map

| Slice | Folder | Covers | Use cases |
|---|---|---|---|
| method | `docs/method/` | The guide, onboarding, lessons, probes, the judge and the reflector | UC-1, UC-2, UC-7, UC-8, UC-11 |
| roles | `docs/roles/` | The `reviewer` agent | UC-2 |
| merge | `docs/merge/` | The merge setting, the merge-gate hook and its docs | UC-12 |
| monitor | `docs/monitor/` | specula: the band and the office page | UC-5, UC-6 |
| ops | `docs/ops/` | Releases, changesets, version checks and Scriptorium install | none |

No folder covers UC-3 (rules injection and the reminder) or UC-10 (cohors) yet. See Q-21.

## 8. Success criteria

Set by the owner on 2026-11-20 (D-9). Criteria 2 to 4 still hold:

2. No two agents take the same task in a run: no double claim, by two teammates or by two sessions. Measured per run from the task files and LESSONS.
3. No task is built twice in a run. Measured per run from the task files and the branches.
4. The owner knows what each agent is doing without asking the session. Judged by the owner on a real run with the monitor.

Criterion 1 ("a fresh session in any project starts the pile and a team on a multi-step prompt, in 3 of 3 probes") is overturned by REQ-20: a team is no longer the default. Its replacement is Q-20.

## 9. Constraints and facts

| Fact | Effect | Verified |
|---|---|---|
| Claude Code is the platform (D-12) | PRODUCT and FRDs name Claude Code as a fact. Platform-specific rules live in the TP | Owner, 2026-11-20 |
| An auriga subagent drives pi, which must be on the `PATH`; the writer runs bare, as `augur:writer-pi` says, on the latest DeepSeek Flash (`opencode-go/deepseek-v4.1-flash`) | Without pi, `augur:work` cannot hand off the writing | README, "Quick start"; plugins/augur/README.md |
| Agent teams are an experimental feature of Claude Code, switched on by a setting | cohors depends on it and can break when it changes; the core does not | REQ-20; official agent-teams page |
| The official desktop page says: "Agent teams: coordinated teams, where Claude as the team lead assigns tasks to teammates from a shared task list, are available in the CLI, not in Desktop." | A team in the desktop app cannot rest on agent teams (D-16) | https://code.claude.com/docs/en/desktop, read 2026-11-20 |
| A teammate does not see the session's conversation | Every piece carries its whole brief | GUIDE, "When a team pays" |
| Teams do not isolate teammates' files | A team runs only on pieces with disjoint files | REQ-20; GUIDE, "When a team pays" |
| The merge gate reads words, not shell syntax, and cannot see every path to `main` | It is a guard rail; branch protection on GitHub is the real gate | plugins/augur/README.md, "Merge setting" |
| A mod receives thinking blocks with empty text | The monitor shows that an agent thinks, not what | plugins/specula/README.md, "What it cannot show" |
| Windows drops the query of a file link it opens | The monitor opens a launcher page | plugins/specula/README.md, "Where it runs" |
| The hooks were tested only in the terminal, and only on Windows | macOS, Linux and the desktop app are not verified | plugins/augur/README.md, "Where it runs"; ONBOARDING |

## 10. Open questions

The owner answered Q-1 to Q-19 on 2026-11-20 (D-6 to D-24). REQ-20 and REQ-21 open these:

- **Q-20.** What replaces success criterion 1? Recommendation: "a fresh session in any project asks for a brief before multi-step work, and starts no team by default, in 3 of 3 probes".
- **Q-21.** Which slice holds UC-3 (rules and reminder) and UC-10 (cohors)? Recommendation: a new slice `core` for UC-3 and a new slice `cohors` for UC-10, created when their first request is accepted.
- **Q-22.** D-1, D-4, D-25, D-26, D-27, D-31 and D-33 rest on fixed roles, a coordinator that delegates, or herdr; the glossary still defines Coordinator, Teammate (with a role), Pile and Add-on for the old product. Recommendation: mark those decisions superseded by REQ-20 and REQ-21, and redefine Teammate as a generic session with no role.
