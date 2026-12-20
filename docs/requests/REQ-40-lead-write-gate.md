# REQ-40: The lead does not write code (write gate)

Status: Accepted

## Summary
Measured sessions with the Augur rules loaded wrote the code themselves and skipped the scriba (REQ-39). A `PreToolUse` hook on `Write` and `Edit` now refuses code writes by the lead, with the reason "delegate this piece to augur:auriga". It exists only for installers of `augur` and acts only in projects that have `.augur/config.json`.

Last change: 2026-12-20, accepted by the owner
## Who asked and when
The owner, 2026-12-20, after REQ-39: "Las reglas están ahí para nada. Nadie las cumple después", and "solo debe aplicar a los que instalen, no debe ser general".

## What they said
> "Dale, pero solo debe aplicar a los que instalen, no debe ser general"
> "Si" (to the brief: hard refusal, code by file suffix, an escape key.)

## The problem behind it
The lead should delegate the writing to a cheap scriba to save cost. Rules in context did not make it happen: 0 of 3 sessions delegated.

## Must be true
- `plugins/augur/hooks/write-gate.js` denies `Write`, `Edit` and `MultiEdit` when: no `agent_id` (main session), the project root has `.augur/config.json`, the file is inside the root, its suffix is code (js mjs cjs jsx ts tsx py go rs java kt rb php cs c cpp h hpp swift sh ps1 sql vue svelte), and no escape is set.
- Escape: `"leadWrites": true` in `.augur/config.json`, or the environment variable `AUGUR_LEAD_WRITES=1`.
- Never denied: docs and config files, `.augur/`, `.changeset/`, files outside the root, a subagent or teammate (`agent_id`), other tools.
- Any error, bad JSON or missing config allows the call: exit 0, no output.
- The deny reason says to delegate to `augur:auriga` and names the escape.
- The hook is a plugin hook only: nothing is added to user settings or to any other project.

## Check
`node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` prints `fail 0`; `check.ts status` passes. Probe RC-6: 3 fresh sessions a side (no hook, hook) on one multi-step prompt; count sessions that write code themselves and sessions that delegate.

## Out of scope
Forcing the brief, forcing a team, RULES.md, the merge gate.

## Files
Short path: `plugins/augur/hooks/write-gate.js`
Short path: `plugins/augur/hooks/write-gate.test.js`
Short path: `plugins/augur/hooks/hooks.json`
Short path: `docs/requests/REQ-40-lead-write-gate.md`
Short path: `docs/retro/rule-ledger.md`
Short path: `.changeset/lead-write-gate.md`
