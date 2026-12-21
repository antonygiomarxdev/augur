# REQ-45: The lead looks for gaps before the owner has to ask

Status: Accepted

## Summary
Nobody looks for what the plan forgot until the owner asks. `augur:work` gets a gap pass before delegating and a list of what was not verified before "done". It ships only if a probe shows it helps. Probe RC-7 did not (confounded): not adopted, the text stays on branch `feat/gap-pass`.

Last change: 2026-12-21, accepted by the owner
## Who asked and when
The owner, 2026-12-21, approved the brief for issue 62, asked "buscale huecos a esos huecos", and approved the corrected brief: "si".

## What they said
> "si, estoy de acuerdo y buscale huecos a esos huecos"
> "si" (only `augur:work` changes; the "not verified" list is included although the probe cannot measure it.)

## The problem behind it
A plan built from a search by name misses what the search cannot see, and a report says done with nothing listed as unchecked (issue 62).

## Must be true
- Before delegating, the lead lists every place the change must reach, found by use and not only by name, and names the one real run that proves the result, without being asked.
- Before saying done, the lead lists what was not verified, without being asked. The probe does not measure this row.
- It is adopted only if the RC-7 row says `helped`.

## Check
`node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` prints `fail 0`; `check.ts status` passes. A probe with 3 runs a side on a task with a reference that a search by name misses: a mechanical count of runs that updated it, plus the iudex verdict on diffs only. Each run records whether it loaded `augur:work`; a change-side run that did not load it does not count. The current side runs first; a task it passes is discarded and recorded in the row.

## Out of scope
`augur:brief`, `RULES.md`, any hook, and the other two points of issue 62.

## Files
Short path: `docs/requests/REQ-45-gap-pass.md`
Short path: `plugins/augur/skills/work/SKILL.md`
Short path: `plugins/augur/agents/agents.test.js`
Short path: `.changeset/gap-pass.md`
Short path: `docs/retro/rule-ledger.md`
