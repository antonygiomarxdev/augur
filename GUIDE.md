# The guide

What working with Claude Code on real work taught. Read the official docs first: this file adds to them and does not replace them. Where a rule is this guide's own choice and not the docs', it says so. Links for every topic are in [`REFERENCES.md`](REFERENCES.md).

The rules a session reads live in [`plugins/augur/RULES.md`](plugins/augur/RULES.md). This guide explains why, and holds what does not fit in a rule.

## Contents

- [The flow](#the-flow)
- [Merge setting](#merge-setting)
- [Branch flow](#branch-flow)
- [Which skill, which shape](#which-skill-which-shape)
- [When a team pays](#when-a-team-pays)
- [Verify, do not relay](#verify-do-not-relay)
- [Review](#review)
- [Put what must hold in a hook](#put-what-must-hold-in-a-hook)
- [Lessons and probes](#lessons-and-probes)
- [With Scriptorium](#with-scriptorium)
- [Cost](#cost)
- [Safety](#safety)
- [Status](#status)
- [Known limits](#known-limits)

## The flow

| Step | Who | Skill |
| --- | --- | --- |
| 1. Brief | Opus and the owner, until the owner approves | `augur:brief` |
| 2. Work | The lead delegates each piece to a Sonnet subagent that drives the project's scriba, a headless coding CLI | `augur:work`, `augur:auriga`, then `augur:scriba-<name>` |
| 3. Check | The session runs the brief's check (a one-line fix: the project's tests, and a try by hand when none covers the change) and pastes its output | |
| 4. Review | A fresh reading of every piece (a one-line fix, the lead reads), then scaled by risk | `augur:lector`, `augur:censor` |
| 5. Learn | Reflect on the run, probe a rule change | `memoria:reflect`, `memoria:probe` |

**Brief.** A brief is one page: the goal in one line, what must be true and for whom, the files, the check that proves it, what is out of scope, and the few decisions for the owner, each with a recommendation. Work that starts from a guess ends in rework. A one-line fix, a question or a one-file read needs no brief.

**Work.** The lead plans, reruns the check, reviews and commits. Each piece goes to one `augur:auriga` subagent, which drives the scriba one round at a time, so the lead never blocks. The project picks the scriba and the model in `.augur/config.json` (`"scriba": "pi"` or `"opencode"`, or a project skill `scriba-<name>`), and `.augur/scriba.md` logs every run by spec. The scriba gets one small spec, complete and short; a spec that does not fit one run is split, not padded in the prompt. Run the scriba bare (no extensions, packages, skills or MCP servers), with stdin closed, as its skill says. A round with no output after 10 minutes is stuck: stop that one process by its PID and run it again. After 3 rounds that do not converge, or when the scriba does not start, the piece stops and the lead brings it to the owner; the lead writes the code only where the owner set `"leadWrites": true` (or, for one session, `AUGUR_LEAD_WRITES=1`). A gap in the approved text stops the piece in every project: nobody writes code for it, and the owner approves the corrected text first.

**Check and review.** The check is a command with a pass or fail result. Then a fresh `augur:lector` reads the diff against the approved text, on every piece but a one-line fix: one writer wrote the code and its tests, so a value it invented passes both. It named such a value in 9 of 9 readings, and a gap built in silence in 10 of 12, so it can miss one; a reading costs about $0.19 (RC-10). Low risk (one module, covered by tests): the session's own rerun and that reading are the review. Shared code, security, data, a public interface or a migration: also a fresh censor that did not write the code.

**When something does not fit.** A failed step, a skill that does not match the task, two rules that disagree: the session says so in one line that starts with `Augur:`, and goes on the safe path. Those lines feed the lessons. When the cause is Augur itself, the session also drafts a field report for the Augur repo, with no project names, and publishes it once the owner says yes: Augur feedback travels as issues, not as messages between sessions.

## Merge setting

Who merges a pull request is set per project in `.augur/config.json` (the old `.puppeteering/config.json` is still read without it). The default is the owner. With `"merge": "auto"`, the session merges once the gates and the review pass. See [`plugins/augur/README.md`](plugins/augur/README.md#merge-setting) for the exact rules, what the merge gate blocks, and how to make GitHub itself hold the line.

## Branch flow

The flow is set per project in `.augur/config.json`: `"flow": "trunk"` (the default) or `"flow": "gitflow"`.

- **trunk:** one long branch, `main`. A short branch per change, a pull request into `main`, a merge. What is merged can be released.
- **gitflow:** `develop` takes the daily work and `main` moves only when the owner merges a release. Branches for a feature, a fix or a doc start from `develop` and their pull requests target it. With `"merge": "auto"` the session merges into `develop`; `merge-gate` denies a merge into `main`, a merge whose base it cannot read, and a push to `main`. The owner merges the release pull request from `develop` to `main`, and that merge publishes the tag and the release. The hook reads words, not shell: a merge through `gh api graphql` or hidden in a variable is not seen, so protect `main` on GitHub too. Keep the GitHub default branch at `main`, so an install reads what the owner published.
- **While a release pull request is open,** nothing else goes into `develop`. The release pull request follows `develop`, so a later change rides along, and its pending changeset stops the publish. It happened on augur 2.4.0, which was never tagged.
- **A hotfix:** a branch from `main`, a pull request to `main`, then bring `main` back into `develop`. Run `npm run release:version` on the hotfix branch so the version is bumped and no changeset is left: changesets pending on `main` stop the publish and only print a warning. Nothing does the back-merge for you: if you forget it, the next release undoes the fix.
- **A merged worktree:** the lead removes a worktree as soon as it sees its PR merged, whoever merged it, with `git worktree remove` run from another folder. With uncommitted changes or unpushed commits it does not remove it and asks the owner; untracked files count as uncommitted changes. Removal deletes ignored files too: when any matter (`.env`, local data) it asks the owner. It leaves one an open session is using. A folder left behind after removal is the owner's to delete. Never `--force`, never delete the branch. At the start of a session a hook lists the worktrees left over.

Augur itself runs gitflow ([REQ-43](docs/requests/REQ-43-git-flow.md)).

## Which skill, which shape

Pick the skill by the step, and the shape by the work. This is this guide's own choice, built on the measurements under [When a team pays](#when-a-team-pays).

**Which skill.**

| The situation | Take |
| --- | --- |
| A question, a one-file read | No skill: answer it |
| A one-line fix in code | No brief: one `augur:auriga` with the owner's message as its text (`augur:work`, "A one-line fix"). With Scriptorium, a fix to behavior that has an FRD takes the `scriptorium:fix` row below |
| Multi-step work with no approved brief or spec | `augur:brief`; in a project with `.scriptorium/config.json`, `scriptorium:request`, then its spec, and no brief |
| An approved brief or spec, code to write | `augur:work` |
| The approved text has a gap | No code: the question goes to the owner, the text is corrected and approved again |
| A bug in behaviour that already has an FRD (Scriptorium) | `scriptorium:fix`, then `augur:work` |
| CI, configuration, dependencies, a refactor (Scriptorium) | `scriptorium:ops`, then `augur:work` |
| A piece is built and its check passes | `augur:lector`; a one-line fix, the lead reads |
| Code is ready and touches shared code, security, data or a public interface | `augur:censor`; with Scriptorium, `scriptorium:review` |
| A run went wrong or a rule did not fit | `memoria:reflect` |
| A rule should change | `memoria:probe`; the rule changes only on its RC-n row |
| Something visual for Augur | `augur-design` (this repo only) |

**Which shape.** Ask in this order and stop at the first yes.

| Question | Shape | Why |
| --- | --- | --- |
| Is it one piece of work? | **One `augur:auriga` subagent** drives the scriba | The scriba run stays out of the lead's context and the lead stays free for the owner. The default. |
| Does a step need a reader that has not seen the work (review, probe iudex)? | **One subagent** | A fresh context is the point; it reports and ends. |
| Is the answer spread over many files, and only the conclusion matters (a search, a map, a side question)? | **One subagent** | Its file dumps stay out of this session's context. |
| Are there two or more pieces on disjoint files that do not wait on each other? | **Parallel `augur:auriga` subagents** | Each owns one piece end to end and reports. They do not talk to each other. |
| Must those milites talk to each other while they work (a shared contract, a hand-off)? | **Agent team** in the terminal (`cohors:team`) | Only a team has a shared task list and messages. Most token-heavy shape. |

A subagent does not see this conversation: its prompt carries the goal, the files, the check and "report, do not commit". Whatever the shape, this session reruns the check of every piece before it commits it, and says which shape it chose and why.

## When a team pays

Subagents are the default: one `augur:auriga` per piece, so the lead never blocks on a scriba run (owner, 2026-12-18, REQ-31). An auriga is cheap: Sonnet reads little, the scriba does the work. Agent teams cost more: each teammate rereads the context and they message each other. Anthropic measured multi-agent systems at "about 15x more tokens than chats" and found most coding tasks less parallel than research ([multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)). A fixed role split cost about 55% more for no gain (Anthropic, "Unhobbling agent harnesses"). The official docs call agent teams experimental and token-heavy.

Use an agent team only when the milites must talk while they work (a shared contract, a hand-off), and say why. Independent pieces and a fresh iudex need only subagents.

Milites are generic: each owns one piece end to end, with no fixed role. Skill: `cohors:team`. A team that has one person's attention as its only censor is limited by that attention: run as many agents as you can properly review ([the orchestration tax](https://addyosmani.com/blog/orchestration-tax/)).

If you run one, these held up:
- A miles does not see the lead's conversation. Its brief carries the goal, its files, the check, what it must not touch, and "report, do not commit".
- No two running pieces share a file. Fix each miles' files in its prompt.
- One instruction per message, stated once, as the last line.
- A teammate's message is never an approval.
- Agent teams need `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`, and the shared task list on newer models needs `CLAUDE_CODE_ENABLE_TODO_TOOLS=1` (see [`setup/settings.json`](setup/settings.json)). Check that `TaskList` answers before you rely on it.
- The Claude desktop app runs named agents as subagents, with no shared list. For a real team with a shared list, use the terminal.

## Verify, do not relay

- A report is a claim. Read its commands and output, then run the check again.
- Telling a miles to run the check is not the check. *Observed in another project* (mill, [lesson 13](https://github.com/antonygiomarxdev/mill/blob/main/LESSONS.md)): three agents whose briefs said "actually RUN these commands" reported "verified by inspection".
- Verify by running the behaviour, not by reading the shape of the result. *Observed in another project* (mill, [lesson 17](https://github.com/antonygiomarxdev/mill/blob/main/LESSONS.md)): tests asserted the configured `core.hooksPath` and never ran a hook, so every worktree ran no hooks while all tests passed. State the acceptance test as something observable: make a violating commit and assert it is rejected.
- Give every piece of work a check that returns pass or fail, and ask for the command and its output as evidence. Define success before the work starts; see Osmani on [agentic verification](https://addyo.substack.com/p/agentic-verification).
- A brief states only what was just run. Whoever writes it runs its start check, and names every file the change reaches.
- Do not cite an issue, a spec or a page you have not opened.
- A pull request says what was not verified, because a check always leaves something out.
- Prove a test with a hand mutant: break the code, watch it fail, restore it. Run the mutant on a copy, never the live file.
- A task that fixes a security bug says so, and its test stubs the dangerous call (set the override variable, or point `PATH` at a stub) instead of letting the real call happen. *Observed* ([issue #15](https://github.com/antonygiomarxdev/augur/issues/15)): a test for "the hook never runs a package fetched by name" ran the real call and downloaded another project's package.
- A test run while something else edits the same tree proves nothing. Make the final run with everything idle.

## Review

- A censor is a session that did not write the code. The [best practices](https://code.claude.com/docs/en/best-practices) say why: it is not swayed by the reasoning that produced the code.
- Review against a spec, and say to skip style: a censor asked to find problems always finds something.
- Ask censores to run things, not to read them, and to report what they did not check.
- A censor holds the method; the rules come from the project. Examples a project may adopt into its own docs: backend (dependency direction, error paths, negative examples tested), frontend (UI rules, screenshot, UX states), hooks (exit codes, `stop_hook_active`, Windows and Linux), docs (claims opened and linked), security (the test stubs the dangerous call). No agent applies these by itself.
- Keep the censor until its last report is in. Do not call the work ready before then.
- Read the decisions an agent made, not only its summary. Accepting output because it looks right is what Osmani calls [cognitive surrender](https://addyosmani.com/blog/cognitive-surrender/).

## Put what must hold in a hook

`CLAUDE.md` is context, and `command` and `http` hooks are deterministic. If you keep adding emphasis to a line and it is still missed, make it a hook. Delete hooks that are only preferences. *Observed in another project* (mill, [lesson 10](https://github.com/antonygiomarxdev/mill/blob/main/LESSONS.md)): a skill said "you MUST spawn censor" and "coverage must be ≥90%"; the censor was never spawned and 85.5% coverage went on. A script that exits non-zero stops the work; a MUST in markdown does not.

| Hook | Use |
| --- | --- |
| `SessionStart` | Add the rules to the session. augur does this at start, resume, `/clear` and compaction |
| `PreToolUse` | Deny a dangerous command. A deny holds in every permission mode. augur's merge gate uses it |
| `Stop` | Send the session back when a check fails. By default it blocks at most 8 times in a row with no tool call between. `CLAUDE_CODE_STOP_HOOK_BLOCK_CAP` changes that |
| `TaskCreated`, `TaskCompleted` | Refuse a task with no check, or completion until the check passes |

Exit code 2 blocks and sends stderr back. Keep `CLAUDE.md` short, under 200 lines, and move procedures to [skills](https://code.claude.com/docs/en/skills).

## Lessons and probes

[`LESSONS.md`](LESSONS.md) holds what failed in real runs. Each lesson has five fields and a status. After a goal's pull request is merged or closed, or after an `Augur:` line, `memoria:reflect` writes at most one lesson with `Status: observed`.

A lesson becomes a rule, a `RULES.md` line or a hook only with `Status: adopted`, and only on an RC-n row of [the rule ledger](docs/retro/rule-ledger.md) whose verdict is not `confounded`. `memoria:probe` produces that row: the same task runs with the current rules and with the change, at least 2 runs a side, judged blind by `memoria:iudex`. Every change to a rule adds an RC-n row: `confounded` when more than one rule changed or one run is all there is.

## With Scriptorium

Augur does not decide what to build. [Scriptorium](https://github.com/antonygiomarxdev/scriptorium) does: a checked chain of documents from the product down to small approved specs. A small spec is a ready brief: rows quoted from its parent, at most 3 files, one done command. So `augur:brief` steps aside in a project with `.scriptorium/config.json`, and the owner approves once ([REQ-47](docs/requests/REQ-47-brief-steps-aside.md)). Hand pi the spec path, not a retelling. A miles that needs a file outside the spec stops and asks; fix the spec, not the report. *Observed* ([issue #11](https://github.com/antonygiomarxdev/augur/issues/11)): briefs that retold the decision made milites optimise for the brief, and one touched six files where the spec named three. Run the final gates on every system CI covers.

## Cost

- The scriba writes the code; its scriba skill says where its cost is. Report it with the check's output.
- Use Sonnet for any miles the session starts: the [costs page](https://code.claude.com/docs/en/costs) says "It balances capability and cost for coordination tasks." For simple subagent tasks it says to specify `model: haiku`. Opus stays with the owner on the brief.
- Keep state in files and an issue tracker, and start a new session at a natural stop: `/clear` costs nothing. A session's context outweighs its duplicates.
- Wait on several CI runs with one watcher, not one each.
- If a reviewed pull request falls behind, merge the base into it rather than rebasing, when your merge check keeps a review across merge commits. Then only CI runs again.
- The built-in `Explore` runs on your session's model. A subagent [named `Explore`](https://code.claude.com/docs/en/sub-agents#built-in-subagents) in `~/.claude/agents` overrides it, so `model: haiku` makes every search cheaper. Set `omitClaudeMd: true` too: the built-in starts without `CLAUDE.md`, and an override does not unless you say so.
- On a Pro, Max, Ultra, Team or Enterprise plan, `/usage` shows the share by subagent type. Measure before you tune.

## Safety

- Subagents and teammates start in the session's permission mode, including `bypassPermissions`. Pre-approve the common operations instead.
- A teammate's message is never your approval, and a teammate that was denied something cannot relay it.
- A rule that stops milites must hold in every directory they work in. Test it from a sibling worktree: `${CLAUDE_PROJECT_DIR}` stays at the project root while the hook's `cwd` follows the worktree.
- Never kill a process by name. Kill only the PIDs you started.
- Anything that changes production waits for a person's yes, for that step.

## Status

Before telling anyone where things stand, list the agents and read the last comment of each open pull request. Say plainly when the process is not what the documents say.

## Known limits

- The measured gain of Augur's rules is thin: the probes in [the rule ledger](docs/retro/rule-ledger.md) say what has and has not been run.
- Agent teams: `/resume` and `/rewind` do not restore in-process teammates; one team per session; no nested teams; task status can lag, so check whether stuck work is really done; split panes need tmux or iTerm2.
- Keep a status file a restarted session can read, with each miles' files and piece.
