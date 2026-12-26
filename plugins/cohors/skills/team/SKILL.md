---
name: team
description: Use only when the milites of an approved brief or spec must talk to each other while they work (a shared contract, a hand-off). Starts an agent team of generic milites that each own one piece end to end. Not the default - independent pieces go to augur:auriga subagents.
---

# Team (only when milites must talk)

The default is subagents: the lead delegates each piece to one `augur:auriga` (see `augur:work`), in parallel when pieces are independent. An agent team is the most token-heavy shape: each teammate rereads the context and they message each other. A fixed role split cost about 55% more for no gain (Anthropic, "Unhobbling agent harnesses"). Use a team only when the milites must talk while they work, and say why.

Independent pieces, parallel gain or a fresh iudex need no team: use `augur:auriga` or `augur:censor` subagents.

## How

1. Split the approved brief, or the approved specs in a project with Scriptorium, into pieces, one per miles, each with its files, its rows and its check.
2. Spawn one generic miles per piece in an agent team. Agent teams need `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` in the settings' `env`; without it, use subagents, and if the milites really must talk, say so with an `Augur:` line. No fixed roles: no builder, researcher or tester. Each miles owns its piece end to end and drives its own scriba rounds as in `augur:work`, with the project's scriba from `.augur/config.json`; put the scriba and model in each miles' brief.
3. You are the lead: you coordinate and do not write the code; each miles drives the scriba. Milites never change `.augur/`: a miles that learns something about the scriba reports it, and you decide whether it goes in `.augur/scriba.md`.
4. Run Sonnet milites; Opus stays with the owner on the brief.
5. Each miles reports its check's output. For every piece, before you commit it: rerun its check yourself and have a fresh `augur:lector` read its diff, as steps 5 to 8 of `augur:work` say.
6. Shut the milites down when their piece is committed.

## Report to the owner

Why a team was used (what the milites had to say to each other), the pieces, each check's output and the total cost.
