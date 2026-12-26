# REQ-41: No killing processes by name (kill gate)

Status: Accepted

## Summary
`RULES.md` says "Never kill a process by name", but a rule in context is up to the model. A `PreToolUse` hook on Bash now refuses the commands that kill by name. It exists only for installers of `augur` and acts only in projects that have `.augur/config.json`. The owner already runs the same rule as a personal global hook (`~/.claude/hooks/no-kill-by-name.mjs`); this ships it with the plugin.

Last change: 2026-12-20, accepted by the owner
## Who asked and when
The owner, 2026-12-20, after reading the Claude Code best-practices article ("a never or always in CLAUDE.md is still up to the model") and asking how it applies to the product: "Si" to the brief with its defaults.

## What they said
> "Si, y lo del enlace que te pasé?" (approval of the brief: fixed list of commands, one real event as the check, a censor only if the live check fails.)

## The problem behind it
Killing by image name ends other sessions' processes too: the owner lost Chrome and every `node.exe` that way. Killing by PID is safe; killing by name is not.

## Must be true
- `plugins/augur/hooks/kill-gate.js` denies a Bash command that matches one of the owner's five patterns, case-insensitive: `taskkill` with `/IM`, `pkill`, `killall`, `Stop-Process` with `-Name` or `-ProcessName`, and `wmic` on a process with `delete` or `terminate`. The deny reason says to kill the PID you started.
- Killing by PID (`taskkill /PID`, `kill 123`, `Stop-Process -Id`) is allowed.
- It applies to the lead and to subagents: the rule is for everyone.
- It acts only when the project root has `.augur/config.json`. Escape: `AUGUR_KILL_BY_NAME=1`.
- An error or a missing config allows the call: exit 0, no output. A config that is not valid JSON still counts as present, so the gate acts (corrected by REQ-53).
- Plugin hook only: nothing is added to user settings or to any other project.

## Check
`node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` prints `fail 0`; `check.ts status` passes. One real event, run with `--setting-sources project` so the personal hook is not loaded: a headless `claude -p --plugin-dir plugins/augur` session in a project with `.augur/config.json` runs a kill-by-name command and is refused with the Augur reason; the same with a PID is not refused by the hook.

## Out of scope
Commands hidden in a nested shell string or built by expansion, a probe, changing `RULES.md`, the owner's personal hook.

## Files
Short path: `plugins/augur/hooks/kill-gate.js`
Short path: `plugins/augur/hooks/kill-gate.test.js`
Short path: `plugins/augur/hooks/hooks.json`
Short path: `docs/requests/REQ-41-kill-gate.md`
Short path: `.changeset/kill-gate.md`
