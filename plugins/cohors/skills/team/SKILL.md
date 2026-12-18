---
name: team
description: Use only when the workers of an approved brief must talk to each other while they work (a shared contract, a hand-off). Starts an agent team of generic workers that each own one piece end to end. Not the default - independent pieces go to augur:auriga subagents.
---

# Team (only when workers must talk)

The default is subagents: the lead delegates each piece to one `augur:auriga` (see `augur:work`), in parallel when pieces are independent. An agent team is the most token-heavy shape: each teammate rereads the context and they message each other. A fixed role split cost about 55% more for no gain (Anthropic, "Unhobbling agent harnesses"). Use a team only when the workers must talk while they work, and say why.

Independent pieces, parallel gain or a fresh judge need no team: use `augur:auriga` or `augur:reviewer` subagents.

## How

1. Split the approved brief into pieces, one per worker, each with its files, its rows and its check.
2. Spawn one generic worker per piece in an agent team. Agent teams need `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` in the settings' `env`; without it, use subagents, and if the workers really must talk, say so with an `Augur:` line. No fixed roles: no builder, researcher or tester. Each worker owns its piece end to end and drives its own writer rounds as in `augur:work`, with the project's writer from `.augur/config.json`; put the writer and model in each worker's brief.
3. You are the lead: you coordinate and do not write the code; each worker drives the writer. Workers never change `.augur/`: a worker that learns something about the writer reports it, and you decide whether it goes in `.augur/writer.md`.
4. Run Sonnet workers; Opus stays with the owner on the brief.
5. Each worker reports its check's output. Rerun one check yourself before you commit.
6. Shut the workers down when their piece is committed.

## Report to the owner

Why a team was used (what the workers had to say to each other), the pieces, each check's output and the total cost.
