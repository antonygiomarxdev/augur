# REQ-27: a brief is saved as a Scriptorium request

Status: Accepted

## Summary
In a project that uses Scriptorium, `augur:brief` saves the brief as a request (REQ), not as a spec: the goal in the Summary, the files as `Short path:` lines, and `## Must be true`, `## Check` and `## Out of scope` sections. The small specs come after the REQ is accepted.

Last change: 2026-12-18, accepted by the owner
## Who asked and when
The owner, 2026-12-18, asking the Augur and Scriptorium sessions to agree on briefs. The mapping was agreed with the Scriptorium session (scr), which adds the matching optional sections to its REQ template on its side.

## What they said
> "pienso que esto deberian ponerse de acuerdo tamb con scr"

## The problem behind it
"a Scriptorium request or spec" let a brief become a spec, skipping the request that records why the change exists. One brief format, owned by Augur; Scriptorium owns what happens after it.

## Must be true
- `augur:brief` step 4 names a REQ, not a spec, for a project that uses Scriptorium.

## Check
`grep -c "request (REQ)" plugins/augur/skills/brief/SKILL.md` prints 1.

## Out of scope
The Scriptorium template and skills (owned by the Scriptorium repo).

## Files
Short path: `plugins/augur/skills/brief/SKILL.md`
Short path: `.changeset/brief-saves-as-req.md`
Short path: `docs/requests/REQ-27-brief-saves-as-req.md`
