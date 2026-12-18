# REQ-26: short briefs, and pi sized by the file

Status: Accepted

## Summary
`augur:brief` says a brief is short and each criterion passes or fails on its own. `augur:writer-pi` says one file per prompt, and judge a round by the file, not the exit code.

Last change: 2026-12-18, accepted by the owner
## Who asked and when
The owner, 2026-12-18. The pi evidence comes from the RUMAI lead session (MCP v2), relayed to this session.

## What they said
> "dale, eso si, los briefs no deben ser grandes, deben ser briefs cortos con criterios bien definidos"

## The problem behind it
A long brief hides the criteria the check must prove. In RUMAI, pi hung (exit 124, no edit) on long multi-file prompts, while one-file prompts run in parallel finished, and the file was often written even when the process did not exit.

## What is out of scope
The other writer skills and augur:work.

## Files
Short path: `plugins/augur/skills/brief/SKILL.md`
Short path: `plugins/augur/skills/writer-pi/SKILL.md`
Short path: `.changeset/short-briefs-pi-evidence.md`
Short path: `docs/requests/REQ-26-short-briefs-pi-evidence.md`
