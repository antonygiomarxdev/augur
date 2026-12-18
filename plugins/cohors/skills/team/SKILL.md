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
2. Spawn one generic worker per piece (subagents with the Agent tool; agent teams in the CLI when the workers must talk). No fixed roles: no builder, researcher or tester. Each worker owns its piece end to end and drives its own pi round as in `augur:work`.
3. Run Sonnet workers; Opus stays with the owner on the brief.
4. Each worker reports its check's output. Rerun one check yourself before you commit.
5. Shut the workers down when their piece is committed.

## Report to the owner

Why a team was used (which condition), the pieces, each check's output and the total cost.
