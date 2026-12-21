# REQ-44: A skill that shows which agents are still needed

Status: Accepted

## Summary
The owner keeps agents active for the life of the work and removes them when they are no longer used. With ten agents running for hours, the owner cannot tell from the list which are still needed. A skill shows the facts and retires only what the owner confirms.

Last change: 2026-12-21, accepted by the owner
## Who asked and when
The owner, 2026-12-21, showed a phone list of ten background agents running for hours and said: "siempre se usan agentes y los dejan activos de por vida, cuando se dejen de usar se quitan", and that Augur "deberíamos tener algo que ayude a mejorar esto". Chose option A, a skill that lists and asks: "A".

## What they said
> "siempre se usan agentes y los dejan activos de por vida, cuando se dejen de usar se quitan"
> "nosotros deberíamos tener algo que ayude a mejorar esto"
> "A" (the skill lists, never retires by age, retires only on the owner's yes). The owner did not say which data to show; defaulted to purpose, age, status, last result and the state of the work's PR.

## The problem behind it
A long list of live agents hides which ones finished their work. A rule in text would be ignored and an age rule would kill agents the owner still uses.

## Must be true
- `augur:agents` lists the session's agents with name, task, age, status, last result and the state of the PR the task names, read only.
- A row is a candidate only when its work is finished; age alone never makes one.
- It retires an agent only after the owner's yes in the conversation, with `TaskStop`, and never by name or by age.

## Check
`node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` prints `fail 0`, including a test that the skill holds the three rules above; `check.ts status` passes. Live: run the skill in a session with two agents, one with a merged PR; it marks only that one a candidate and stops nothing before a yes.

## Out of scope
A hook or a timer that retires agents; agents of other sessions; changing `RULES.md`.

## Files
Short path: `docs/requests/REQ-44-agents-skill.md`
Short path: `plugins/augur/skills/agents/SKILL.md`
Short path: `plugins/augur/agents/agents.test.js`
Short path: `.changeset/agents-skill.md`
