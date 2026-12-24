# REQ-47: With Scriptorium the brief steps aside, and the per-prompt reminder is removed

Status: Accepted

## Summary
In a project with Scriptorium the owner approves the same thing twice: a brief, then a request and its chain. The brief steps aside there. The reminder added to each work prompt goes away everywhere.

Last change: 2026-12-23, accepted by the owner
## Who asked and when
The owner, 2026-12-23, on the split agreed with Scriptorium: Scriptorium owns everything up to the owner's yes, Augur owns the build and what follows.

## What they said
> "Dale, avancemos entonces."

The answer to a brief that named both changes and their implications.

## The problem behind it
`augur:brief` writes a page of its own in a project whose request already is that page. The reminder repeats rules the session already holds, and with it in place 0 of 3 sessions asked for a brief or delegated (REQ-39). No run ever tested it alone.

## Must be true
- In a project with `.scriptorium/config.json`, `augur:brief` writes no brief and asks for no approval: it names the Scriptorium skill to use. Without that file it works as before.
- If the Scriptorium skills are not installed, the session says so and uses the brief.
- `RULES.md` says the same, and `augur:work` starts from an approved spec as it does from an approved brief.
- No hook runs on `UserPromptSubmit`, and no document says one does.

## Check
`node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` prints `fail 0`, and `check.ts status` passes. In headless sessions that ask to agree on the work first, or that call the brief by name, the change leads to `scriptorium:request` with no brief in a project with Scriptorium, and to a brief in one without it.

Measured 2026-12-23 (RC-8): 6 of 6 and 6 of 6; the plugin before the change wrote a brief in 6 of 6 with Scriptorium. The first form of this check, a plain feature request, could not show it: in 12 of 12 sessions, on both sides, no skill was loaded and the session wrote the code at once, with the reminder and without it.

## Out of scope
What happens at a gap in an approved document, the censor's third outcome, and the command that records a passed done command.

## Files
Short path: `docs/requests/REQ-47-brief-steps-aside.md`
Short path: `plugins/augur/skills/brief/SKILL.md`
Short path: `plugins/augur/skills/work/SKILL.md`
Short path: `plugins/augur/RULES.md`
Short path: `plugins/augur/hooks/hooks.json`
Short path: `plugins/augur/hooks/remind.js`
Short path: `plugins/augur/hooks/remind.test.js`
Short path: `plugins/augur/hooks/skills.test.js`
Short path: `plugins/augur/README.md`
Short path: `README.md`
Short path: `ONBOARDING.md`
Short path: `GUIDE.md`
Short path: `docs/PRODUCT.md`
Short path: `docs/CHECKS.md`
Short path: `docs/retro/RETRO.md`
Short path: `docs/retro/rule-ledger.md`
Short path: `.changeset/brief-steps-aside.md`
Short path: `.changeset/brief-fallback-in-rules.md`
Short path: `.augur/scriba.md`
