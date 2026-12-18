---
name: team
description: Use only when work splits into independent pieces on disjoint files, when running them in parallel really pays, or when a fresh judge must check work it has not seen. Starts generic workers that each own one piece end to end. Not the default.
---

# Team (opt-in)

Teams and subagents cost tokens: each one rereads the context, and a fixed role split cost about 55% more for no gain (Anthropic, "Unhobbling agent harnesses"). One session is the default. A team is the exception, and you say why.

## Use a team only when

- **Independent pieces:** two or more pieces of an approved brief touch disjoint files and do not wait on each other.
- **Parallel pays:** the pieces are long enough that running them at once saves real time.
- **Fresh judge:** a reviewer or a probe judge must not have seen the work.

Not one of these: do the work in this session (`augur:work`).

## How

1. Split the approved brief into pieces, one per worker, each with its files, its rows and its check.
2. Spawn one generic worker per piece: subagents with the Agent tool, or an agent team when the workers must talk. Agent teams need `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` in the settings' `env`; without it, use subagents, and if the workers really must talk, say so with an `Augur:` line. No fixed roles: no builder, researcher or tester. Each worker owns its piece end to end and drives its own writer rounds as in `augur:work`, with the project's writer from `.augur/config.json`; put the writer and model in each worker's brief.
3. You are the lead: you coordinate and do not write the code; each worker drives the writer. Workers never change `.augur/`: a worker that learns something about the writer reports it, and you decide whether it goes in `.augur/writer.md`.
4. Run Sonnet workers; Opus stays with the owner on the brief.
5. Each worker reports its check's output. Rerun one check yourself before you commit.
6. Shut the workers down when their piece is committed.

## Report to the owner

Why a team was used (which condition), the pieces, each check's output and the total cost.
