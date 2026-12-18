# REQ-29: the merge gate reads the setting from the remote default branch

Status: Accepted

## Summary
The merge gate reads `.augur/config.json` (or the old `.puppeteering/config.json`) from the remote default branch (`origin/HEAD`, else `origin/main`, else `origin/master`) when the project has one, and from the working tree only when it has none. A stale checkout no longer turns "auto" into "owner", and a branch can no longer give itself "auto".

Last change: 2026-12-18, accepted by the owner
## Who asked and when
The owner, 2026-12-18, choosing "Rama base remota" when asked where the gate should read the setting. Reported by the RUMAI tools session: MCP v2 ran `gh pr merge` from a checkout 7 commits behind `origin/main`, without the file, and the gate denied a merge the owner wanted on auto.

## What they said
> "Rama base remota (Recommended)"

## The problem behind it
The gate read the working tree of `CLAUDE_PROJECT_DIR`: a checkout behind the remote fell back to owner, and a branch that edits its own config file could set auto for itself.

## Must be true
- A repo whose `origin/main` holds `{"merge": "auto"}` and whose working tree has no config gives `auto`.
- A repo whose `origin/main` holds `{"merge": "owner"}` and whose working tree says `auto` gives `owner`.
- A repo with an `origin/main` ref that has no config file gives `owner`, whatever the working tree says.
- A folder with no git remote reads the working tree as before (the existing MG-1 tests pass unchanged).

## Check
`node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` prints `fail 0`.

## Out of scope
Fetching: the gate reads the refs it has and never runs `git fetch`. A ref that was never fetched gives owner, the safe side.

## Files
Short path: `plugins/augur/hooks/merge-gate.js`
Short path: `plugins/augur/hooks/merge-gate.test.js`
Short path: `plugins/augur/README.md`
Short path: `.changeset/merge-gate-base-ref.md`
Short path: `docs/requests/REQ-29-merge-gate-base-ref.md`
