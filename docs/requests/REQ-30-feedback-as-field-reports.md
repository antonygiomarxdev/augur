# REQ-30: Augur feedback goes as field-report issues

Status: Accepted

## Summary
When a session finds that Augur itself failed (a hook, a skill, a rule), it drafts a field report for the Augur repo and publishes it after the owner says yes, instead of messaging the session that maintains Augur. Same shape as Scriptorium's agent-feedback issues.

Last change: 2026-12-18, accepted by the owner
## Who asked and when
The owner, 2026-12-18, after the RUMAI tools session reported the merge-gate bug (REQ-29) by a message to this session.

## What they said
> "el feedback no deberia ser directo a esta sesion, deberia manejarse como issues igual, asi como vamos a hacer con scr"

## The problem behind it
Messages between sessions reach only sessions on the same machine that are alive at the time; feedback from another machine or a closed session is lost, and nothing tracks it.

## Must be true
- RULES.md tells a session to draft a field report when Augur itself is the cause, to search open `field-report` issues first, to leave out project and product names, and to publish only after the owner says yes.
- GUIDE.md and plugins/augur/README.md say the same in one sentence each.

## Check
`grep -c "field report" plugins/augur/RULES.md GUIDE.md plugins/augur/README.md` prints at least 1 for each file, and `node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` prints `fail 0`.

## Out of scope
A new label or template: the `field-report` template and label already exist. Scriptorium's agent-feedback skill: scr owns it.

## Files
Short path: `plugins/augur/RULES.md`
Short path: `GUIDE.md`
Short path: `plugins/augur/README.md`
Short path: `.changeset/feedback-as-field-reports.md`
Short path: `docs/requests/REQ-30-feedback-as-field-reports.md`
