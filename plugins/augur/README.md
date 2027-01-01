# augur

<p align="center"><img src="../../assets/augur.jpg" alt="A Roman augur on a hill raises a curved staff and traces a square in the sky; three birds cross inside it. A wax tablet lies at his feet and a small watchtower stands on a far hill." width="100%"></p>

The core of Augur: an opinionated way to work with Claude Code. Agree a brief, delegate each piece to a Sonnet subagent that drives a cheap scriba the project chose, check with a command, review by risk, learn from the run.

It injects the rules at session start and blocks merging unless you allow it.

## What it does

- `SessionStart` (startup, resume, clear, compact): `hooks/inject.js` reads `RULES.md` and adds it as context. When the repo has `GUIDE.md`, the rules point to the local files; otherwise they point to the GitHub copy.
- `SessionStart` (startup, resume): `hooks/worktree-remind.js` lists the linked worktrees whose `HEAD` is the head commit of a merged PR (asking `gh`), marks those with uncommitted or untracked files, lists a worktree it cannot check as not checked, and removes nothing; it is silent without `gh` or network.
- `PreToolUse`: `hooks/merge-gate.js` enforces the merge setting, below.
- `PreToolUse`: `hooks/write-gate.js` refuses code the lead writes with `Write` or `Edit`, in a project with `.augur/config.json`. It does not see code written through Bash.

## Skills and agents

| Name | Does |
| --- | --- |
| `augur:brief` | Refines a brief with the owner until the owner approves it. With Scriptorium it steps aside for `scriptorium:request` |
| `augur:work` | The lead delegates each piece to `augur:auriga`, which drives the project's scriba, a headless coding CLI that writes the code |
| `augur:auriga` | A Sonnet subagent that drives the scriba for one piece, runs the check and reports. On a gap in the spec it stops and says so. Does not commit |
| `augur:scriba-pi`, `augur:scriba-opencode` | How to run one round of pi or opencode headless, read its cost and tell when it failed |
| `augur:lector` | A fresh, read-only reading of each built piece but a one-line fix against its spec: what the code chose where the spec is silent, and what it misses. Finds a wrong value the tests repeat. Pinned to `claude-sonnet-5-6`, not the alias `sonnet`; not tested on Bedrock, Google Cloud or Foundry |
| `augur:censor` | A fresh review of a pushed head, never by the author. Returns PASS or FAIL, each finding citing a row or a failed gate |

When a step fails or does not fit, the session reports a line that starts with `Augur:`. When Augur itself is the cause, it also drafts a [field report](../../.github/ISSUE_TEMPLATE/field-report.yml) for the owner to publish.

## The scriba is yours

Augur does not pick the scriba or the model. Each project keeps its choice in `.augur/`:

```json
{ "merge": "owner", "scriba": "opencode", "model": "opencode/deepseek-v4.1-flash-free" }
```

- `scriba` names a scriba skill without its `scriba-` prefix. Augur ships `pi` and `opencode`. For another CLI, add a project skill `.claude/skills/scriba-<name>/SKILL.md` that says how to run one round and read its cost; a project skill wins over Augur's of the same name.
- `model` is optional; without it the scriba uses its own default.
- Before 1.1 the key was `writer` and the log `.augur/writer.md`; both are still read when the new ones are missing. A project skill folder `.claude/skills/writer-<name>/` must be renamed to `scriba-<name>/`.
- `.augur/scriba.md` is the run log: one line per scriba run, with the spec, the scriba and model, rounds, cost, time, review rounds, whether the scriba asked instead of finishing, and the result. The session reads it before it picks; with Scriptorium the spec id joins it to `docs/metrics/rework.md`.

With no scriba set, the session sees which scribae are installed, proposes one, and saves it after you say yes. With none working, the piece stops and the session asks you: fix the scriba, choose another, or let the lead write, in this project with `"leadWrites": true` in `.augur/config.json`, or in one session with `AUGUR_LEAD_WRITES=1`.

## Merge setting

Who merges a pull request is set per project in `.augur/config.json`, in the project root (the old `.puppeteering/config.json` is still read when `.augur/config.json` does not exist):

```json
{ "merge": "owner" }
```

- `owner`, the default: the agents review the pull request and the censor ends with `Merge: recommend` or `Merge: do not merge`; you merge. A missing or unreadable file, a missing key or any other value also means `owner`.
- `auto`: the session merges once the gates and the review pass.

The gate reads the file from the remote default branch (`origin/HEAD`, else `origin/main`, else `origin/master`), not from the working tree, so a stale checkout cannot turn `auto` into `owner` and a branch cannot give itself `auto`. Without git or a remote it reads the working tree. It never fetches: a ref that was never fetched, or has no config file, means `owner`.

Under `owner`, `hooks/merge-gate.js` runs on `PreToolUse` and denies a Bash command that holds the word `push` with `main` or `master`, or the word `merge` with `gh` or `pulls`, in any case, with quotes, backslashes, braces and `$` ignored; and any tool whose name ends in `merge_pull_request` or `enable_pr_auto_merge`. It reads words, not shell syntax, on purpose: every attempt to parse bash left a new way around it. So `gh pr merge 3`, `git push origin main` and `bash -c "git push origin main"` are denied, and so is a commit message that only mentions a push to main: the agent is told to rewrite it.

What the hook cannot see: a branch name held in a variable or produced by a command, a git alias, a bare `git push` while on main, and a merge made through the API by another program. It is a guard rail for the agents, not a lock.

### The real gate: branch protection on GitHub

The hook only guards the agents' own calls. To make sure nothing reaches `main` without your approval, protect the branch on GitHub.

**First, give the agents their own identity.** GitHub never counts the approval of a pull request's author. If the agents push and open pull requests with your login, you cannot approve them, and as an admin they can bypass the rule. Let them work as a separate account or a GitHub App (for example the Claude GitHub App), with write access, and keep your own account for approving.

**Then add the rule**, either way:

- *Ruleset:* **Settings**, **Rules**, **Rulesets**, **New branch ruleset**. Target `main`, turn on **Require a pull request before merging** with **Required approvals** set to 1, and leave the **Bypass list** empty.
- *Classic:* **Settings**, **Branches**, **Add classic branch protection rule** for `main`. Turn on **Require a pull request before merging** and **Require approvals** (1), and turn on **Do not allow bypassing the above settings**, so admins are held too.

With that rule, and the agents on their own identity, nothing lands on `main` without your approval. Under `auto`, require status checks (**Require status checks to pass before merging**, with at least one check selected) instead of approvals, so the agents can merge once the checks pass.

On a private repository, rulesets and branch protection need a paid GitHub plan (Pro, Team or Enterprise).

## Install

```
/plugin marketplace add antonygiomarxdev/augur
/plugin install augur@augur
```

The optional plugins are `cohors` and `memoria`: `/plugin install cohors@augur`, and so on.

## Turn it off

```
/plugin disable augur
```

## Where it runs

- Windows, macOS and Linux: the hooks are plain Node with no dependencies.
- Terminal and desktop app: `SessionStart` hooks run in both. Only the terminal was tested.
- The worktree list of `hooks/worktree-remind.js` needs git and `gh` (logged in), and says nothing without `gh`.

## Check

```
node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js
```
