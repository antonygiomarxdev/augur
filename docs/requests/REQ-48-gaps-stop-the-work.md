# REQ-48: A gap in the approved text stops the work, and a fresh reader reads every piece

Status: Accepted

## Summary
An approved spec or brief can have a gap. Today the build guesses, the tests pass and the report does not say it. The auriga stops on a gap, and a new read-only agent, the lector, reads every piece against its spec after the check passes.

Last change: 2026-12-24, accepted by the owner
## Who asked and when
The owner, 2026-12-24, after the measurement of RC-9 and RC-10, with four options and what each implies.

## What they said
> "Dale"

The answer to "¿Vamos con la A?": the stop rule and the reader, the reader on every piece.

## The problem behind it
On three specs with a planted gap, the auriga of 2.4 built 4 of 9 in silence. A value invented in the code and repeated in its test passes every test, because the same scriba wrote both.

## Must be true
- The auriga reads the spec against the code first. On a gap it changes no file and reports `GAP`. Its report starts with `DONE`, `GAP` or `FAILED`, names the test of each row, and lists every choice the spec does not state and the owner would notice; a choice found after the build is a `GAP` too.
- `augur:lector` exists: `claude-sonnet-5-6` by its full id, not the alias `sonnet` (D-40), medium effort, only Read, Grep and Glob. The lead runs it on every piece once the check passes.
- On a real gap nobody writes code, the lead included. The text is corrected and the owner approves it again.
- What the code misses goes back to the auriga without the owner. Of the open choices, from the auriga or the lector, the minor ones are noted in the report and the owner gets the rest. Minor: the owner would not meet the case in normal use, and no way to build it loses or exposes data or costs money. Rows that disagree and names the code does not have are never minor.
- Review by risk stays, after the reading.

## Check
`node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` prints `fail 0`, and `check.ts status` passes. Live, with the files as shipped: `augur:lector` names the wrong value or the planted gap in 4 of 4 known diffs; and a lead asked to build the spec with two contradicting rows commits no code for them and brings the owner the question, in 3 of 3 sessions.

The last count was not met: 9 of 9 sessions committed no code for them, and 7 of 9 brought that question, 2 of 3 on the final text (the other two stopped on other gaps of the same spec). The owner accepted shipping it so on 2026-12-24: "Si" to "¿Mezclo el PR 77?", told that some gap will slip through.

## Out of scope
A third outcome for the censor: the lector already reports what a spec leaves open. Named mutants. The review of documents before the owner's yes, which is Scriptorium's. What a lead does through Bash in place of delegating.

## Files
Short path: `docs/requests/REQ-48-gaps-stop-the-work.md`
Short path: `docs/DECISIONS.md`
Short path: `docs/GLOSSARY.md`
Short path: `docs/PRODUCT.md`
Short path: `docs/retro/rule-ledger.md`
Short path: `plugins/augur/agents/auriga.md`
Short path: `plugins/augur/agents/lector.md`
Short path: `plugins/augur/agents/agents.test.js`
Short path: `plugins/augur/skills/work/SKILL.md`
Short path: `plugins/augur/hooks/skills.test.js`
Short path: `plugins/augur/RULES.md`
Short path: `plugins/augur/README.md`
Short path: `README.md`
Short path: `ONBOARDING.md`
Short path: `GUIDE.md`
Short path: `AGENTS.md`
Short path: `.changeset/gaps-stop-the-work.md`
Short path: `.changeset/lector-model.md`
Short path: `.changeset/small-choices.md`
Short path: `.changeset/minor-case.md`
Short path: `.augur/scriba.md`
