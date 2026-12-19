# REQ-37: Remind the lead to report a failed command (issue 48)

Status: Accepted

## Summary
The duty to report a failed step ("Augur:" line) is stated once at session start. Nothing prompts it when a command fails. A hook now adds a one-line reminder when a Bash command exits non-zero in the main session.

Last change: 2026-12-19, accepted by the owner
## Who asked and when
Public field report, issue 48. The owner approved the scope on 2026-12-19.

## What they said
> "Aprobado" (scope: Bash with a non-zero exit only; main session only; the text says "if the failure was not expected".) The owner then chose no probe (2026-12-19): the lead is Claude, so a probe would cost Claude sessions, and the reminder is one line and easy to remove. Adopted on a real-event check; remove it if it proves noisy.)

## The problem behind it
A CI job and a scriba round failed and the lead did not record them until the owner asked.

## Must be true
- A `PostToolUseFailure` hook on Bash, in the main session only (no `agent_id`), returns `additionalContext` with one line: if this failure was not expected, tell the owner in one line that starts with `Augur:`, and record it per the Augur rules.
- A teammate or subagent, bad JSON, or a non-Bash tool gives no output and exit 0.
- A user interrupt (`is_interrupt`) gives no output.
- The hook never fails a command: any error exits 0 with no output.

## Check
`node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` prints `fail 0`; `check.ts status` passes. One headless `claude -p` session with the hook loaded printed the reminder after `exit 3`; the main-session event has no `agent_id`.

## Out of scope
Detecting a scriba round that wrote nothing. Changing RULES.md.

## Files
Short path: `plugins/augur/hooks/failure-remind.js`
Short path: `plugins/augur/hooks/failure-remind.test.js`
Short path: `plugins/augur/hooks/hooks.json`
Short path: `docs/requests/REQ-37-failure-reminder-hook.md`
