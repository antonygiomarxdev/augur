# REQ-54: a merged worktree is removed

Status: Accepted

## Summary
No step of Augur removes a worktree, so merged ones pile up in every project. The lead removes the worktree when its PR is merged, and a hook lists the ones left over.

Last change: 2027-01-01, accepted by the owner

## Who asked and when
The owner, 2027-01-01.

## What they said
> "los worktrees ... se acumulan en todos los proyectos porque nadie los borra"

To the brief: approved, with option A (the hook asks GitHub; without `gh` or network it says nothing).

## The problem behind it
`augur:work` ends at the commit of each piece. Nobody owns the worktree after the merge.

## Must be true
- **Rule.** The lead removes a worktree as soon as it sees its PR merged, whoever merged it, with `git worktree remove` run from another folder. With uncommitted changes or unpushed commits it does not remove it and asks the owner. It leaves one that an open session is using. Untracked files count as uncommitted changes. Removal deletes ignored files too: when any matter (`.env`, local data) it asks the owner. A folder left behind after removal is the owner's to delete. Never `--force`, never delete the branch. `plugins/augur/skills/work/SKILL.md`, `plugins/augur/RULES.md` and `GUIDE.md` say this.
- **Hook.** At the start of a session (`startup` and `resume`, not `clear` or `compact`) in a git repo with linked worktrees, a `SessionStart` hook lists each one whose `HEAD` is the head commit of a merged PR (`gh pr list --state merged --limit 200`), with its path and PR number, and the rule in one line.
- A listed worktree with uncommitted or untracked files is marked so, to ask the owner.
- Never listed: the main worktree, and a worktree on `main`, `master` or `develop`.
- A registered worktree whose folder is gone is skipped; the others are still listed.
- A worktree whose state cannot be read is listed as not checked; the others are listed as usual. The same for those left when the hook's time runs short: it prints what it has.
- It only lists. It removes and changes nothing, not even a git index (`--no-optional-locks`).
- It is silent, and exits 0, when nothing is left over, outside a git repo, without `gh`, without network, or on any error. With no linked worktree it does not call `gh`.
- The `gh` call is cut at 8 seconds.

## Check
`node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` prints `fail 0`, and `check.ts status` passes. Live: the hook run in this repo lists a worktree whose PR is merged and not the main one.

## Out of scope
Removing branches. Backing up ignored files. PRs older than the last 200 merged.

## Files
Short path: `docs/requests/REQ-54-worktree-cleanup.md`
Short path: `plugins/augur/hooks/worktree-remind.js`
Short path: `plugins/augur/hooks/worktree-remind.test.js`
Short path: `plugins/augur/hooks/hooks.json`
Short path: `plugins/augur/skills/work/SKILL.md`
Short path: `plugins/augur/RULES.md`
Short path: `GUIDE.md`
Short path: `plugins/augur/README.md`
Short path: `.changeset/worktree-cleanup.md`
Short path: `.changeset/worktree-cleanup-review.md`
Short path: `.changeset/worktree-cleanup-nogit.md`
Short path: `.augur/scriba.md`
