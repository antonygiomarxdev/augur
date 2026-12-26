# Onboarding

Read this first if you are a Claude Code session, or a person, about to use Augur. It covers setup, the flow, and working on this repo. The rules themselves are in [`GUIDE.md`](GUIDE.md) and [`plugins/augur/RULES.md`](plugins/augur/RULES.md). This page points to them and adds what to do on day one.

Augur ships three plugins:

| Plugin | What it is | Where |
| --- | --- | --- |
| augur | The core: the rules, the merge gate, the skills `brief` and `work`, the agents `auriga`, `lector` and `censor` | [`plugins/augur/`](plugins/augur) |
| cohors | Optional: the skill `team`, for the rare work that needs a team | [`plugins/cohors/`](plugins/cohors) |
| memoria | Optional: lessons and blind probes of rule changes | [`plugins/memoria/`](plugins/memoria) |

## 1. Set up once

Tested on Claude Code 2.1.327. You also need git and pi on your `PATH`.

**Install the plugins.** Send these as prompts, one at a time:

```
/plugin marketplace add antonygiomarxdev/augur
/plugin install augur@augur
```

From a local clone, pass the folder instead: `/plugin marketplace add C:\Users\<you>\dev\augur`. Add the optional plugins with `/plugin install cohors@augur` and `/plugin install memoria@augur`. After changing a plugin, run `/reload-plugins`.

**augur** points every session at the rules. At each start, resume, `/clear` and compaction, it adds `RULES.md` to the session's context. A subagent or teammate is told to skip the rules. See [`plugins/augur/README.md`](plugins/augur/README.md).

**Teams (optional).** Only if you install cohors and want agent teams, merge [`setup/settings.json`](setup/settings.json) into `~/.claude/settings.json`. It sets `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` and `CLAUDE_CODE_ENABLE_TODO_TOOLS=1`. The flow does not need them.

## 2. Use the flow

The rules are short. A session follows them in this order:

1. **Brief.** Skill `augur:brief`. Opus and you refine one page: the goal, what must be true, the files, the check, what is out of scope. You approve it; the session never approves it itself. A one-line fix or a question needs no brief. In a project with Scriptorium, its request and specs take the place of the brief.
2. **Work.** Skill `augur:work`. The lead delegates each piece to an `augur:auriga` subagent, which drives pi; pi writes the code with a cheap model. The lead reads the diff, reruns the check and commits. When what you approved has a gap, the piece stops and you get the question.
3. **Check.** The session pastes the check's output. A report is a claim until a command proves it.
4. **Review.** On every piece, `augur:lector`, a fresh read-only agent, compares the code with what you approved; a one-line fix, the session reads itself. Low risk: the session reruns the check. Shared code, security, data or a public interface: also `augur:censor`, a fresh session that did not write the code.
5. **Learn.** `memoria:reflect` records at most one lesson. A rule changes only after `memoria:probe`.

When a step fails or something does not fit, the session reports a line that starts with `Augur:`. Read those lines: they are how the rules improve.

**Merging.** You merge, unless `.puppeteering/config.json` in your project says `{ "merge": "auto" }`. See [Merge setting](GUIDE.md#merge-setting).

**Subagents by default, a team only when needed.** The lead delegates each piece to an `augur:auriga` subagent and stays free. `cohors:team` is for milites that must talk while they work. See [`GUIDE.md`](GUIDE.md#when-a-team-pays).

Rules a new session breaks most often:

| Rule | Why |
| --- | --- |
| Report command output, not "it works" | A report is a claim: [Verify, do not relay](GUIDE.md#verify-do-not-relay) |
| Never kill a process by name (`taskkill /IM`, `pkill`); kill only the PIDs you started | It closed the owner's browser once |
| One commit per verified piece, in English, with no attribution lines (no `Co-Authored-By`, no session link) | This repo's rule |
| A mutant runs on a copy of the code, never the live file | A mutant is a write; it clobbered a miles once |

## 3. Mind the OS and the surface

Everything built here must work on Windows, macOS and Linux, in the terminal and in the desktop app. Known differences:

| Where | Difference |
| --- | --- |
| Windows | Files check out with CRLF. A script that patches text with `\n` matches nothing; use the Edit tool |

Each brief names the OS and the surface. Each fix is checked on more than one, or says which it was not checked on.

## 4. Work on this repo

| Path | What |
| --- | --- |
| `plugins/augur/` | The core: `RULES.md`, `hooks/`, `skills/`, `agents/` |
| `plugins/cohors/`, `plugins/memoria/` | The skills and agents of each plugin |
| `social/` | Drafts for posts on X. Ignored by git |

Commands:

| Command | Where | Does |
| --- | --- | --- |
| `node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` | repo root | Core tests |

**Versions.** Each plugin keeps its version in `.claude-plugin/plugin.json`. Add each change to the plugin's `CHANGELOG.md` under `## Unreleased`, in the same commit. See [`CONTRIBUTING.md`](CONTRIBUTING.md#versions).

## 5. When something is wrong

| Symptom | Cause and fix |
| --- | --- |
| No rules at session start | augur is not installed or not enabled: `/plugin`. |
| The session stops and says pi did not start | pi is not on `PATH`, or has no key. The `Augur:` line gives the error. Fix it, name another scriba, or let the lead write, in this project with `"leadWrites": true` in `.augur/config.json`, or in one session with `AUGUR_LEAD_WRITES=1` |
| `TaskList` does not answer in a team | `CLAUDE_CODE_ENABLE_TODO_TOOLS` is not set |

Not verified yet: teammates in split panes, and macOS and Linux.
