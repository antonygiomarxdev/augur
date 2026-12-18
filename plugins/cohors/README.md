# cohors

<p align="center"><img src="../../assets/cohors.jpg" alt="The augur sends off three helpers, each carrying one wax tablet down its own path." width="100%"></p>

Agent teams for Augur. Subagents are the default (`augur:auriga`); cohors is for workers that must talk while they work.

## When to use it

Only when the workers must talk to each other while they work (a shared contract, a hand-off), and the lead says why. Independent pieces go to `augur:auriga` subagents, a fresh judge to `augur:reviewer`.

Workers are generic: each owns one piece end to end, and drives its own rounds with the project's writer (`.augur/config.json`, see [augur](../augur)). There are no fixed roles.

## Skill

| Name | Does |
| --- | --- |
| `cohors:team` | Splits an approved brief into pieces, starts one generic worker per piece, collects each check's output, and reports why a team was used |

Agent teams need `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` in your settings' `env` (see [`setup/settings.json`](../../setup/settings.json)); without it, cohors uses subagents. See also [`GUIDE.md`](../../GUIDE.md#when-a-team-pays).

## Install

```
/plugin marketplace add antonygiomarxdev/augur
/plugin install cohors@augur
```

It works with [augur](../augur), which holds the flow and the rules.

## Turn it off

```
/plugin disable cohors
```
