# REQ-35: augur:work links /scriptorium:feedback

Status: Accepted

## Summary
Step 8 of `augur:work` tells the lead to write the rework row by hand. Scriptorium 0.17.0 ships `/scriptorium:feedback`, which writes that row and drafts an issue for Scriptorium when the gap is there. Step 8 now points at it.

Last change: 2026-12-18, accepted by the owner
## Who asked and when
The owner, 2026-12-18, from the open list of Augur work: link `/scriptorium:feedback` in step 8, once Scriptorium ships it.

## What they said
> "Mándale mensaje y se ponen de acuerdo" (about the Scriptorium session; it answered that v0.17.0, published 2026-12-18, carries the skill.)

## The problem behind it
A failed or asked scriba run is a finding. The lead wrote the row by hand and had no path to report a gap in Scriptorium itself.

## Must be true
- Step 8 of `plugins/augur/skills/work/SKILL.md` names `/scriptorium:feedback` and says it needs Scriptorium 0.17.0 or later.
- It keeps the old by-hand row for older versions, and says an issue is published only after the owner approves.

## Check
`grep -c "/scriptorium:feedback" plugins/augur/skills/work/SKILL.md` prints `1`; `node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` prints `fail 0`; `check.ts status` passes.

## Out of scope
Changing Scriptorium. The Augur field-report flow (issues on the Augur repo) is unchanged.

## Files
Short path: `plugins/augur/skills/work/SKILL.md`
Short path: `docs/requests/REQ-35-work-links-scriptorium-feedback.md`
Short path: `.changeset/work-links-feedback.md`
