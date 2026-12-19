# REQ-38: A hook refusal is a stop (issue 26)

Status: Accepted

## Summary
A subagent that meets a hook refusal may look for another way to do the same thing. The auriga's definition and step 3 of `augur:work` now say a refusal is a stop to report.

Last change: 2026-12-19, accepted by the owner
## Who asked and when
Public field report, issue 26. The owner approved doing it on 2026-12-19.

## What they said
> "Si" (to: close the obsolete issues and do issue 26, one sentence in `auriga.md` and in `work` step 3.)

## The problem behind it
An auriga has Bash and Write, and `merge-gate.js` can refuse a call. Nothing told it to stop instead of working around the refusal.

## Must be true
- `plugins/augur/agents/auriga.md` says a refused call is a stop, reported in one line.
- `plugins/augur/skills/work/SKILL.md` step 3 tells the lead to say so in the auriga prompt.

## Check
`grep -c "hook refusal\|hook that refuses" plugins/augur/agents/auriga.md plugins/augur/skills/work/SKILL.md` prints `1` for each file; `node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` prints `fail 0`; `check.ts status` passes.

## Out of scope
Issues 15 and 17. Changing any hook.

## Files
Short path: `plugins/augur/agents/auriga.md`
Short path: `plugins/augur/skills/work/SKILL.md`
Short path: `docs/requests/REQ-38-hook-refusal-is-a-stop.md`
