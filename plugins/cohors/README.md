# cohors

<p align="center"><img src="../../assets/cohors.jpg" alt="The augur sends off three helpers, each carrying one wax tablet down its own path." width="100%"></p>

Opt-in teams for Augur. One session is the default; cohors is for the work that really needs more.

## When to use it

Only when one of these holds, and the session says which:
- independent pieces that touch disjoint files;
- a real gain from running in parallel;
- a fresh judge that must not have seen the work.

Workers are generic: each owns one piece end to end, and drives its own pi round. There are no fixed roles.

## Skill

| Name | Does |
| --- | --- |
| `cohors:team` | Splits an approved brief into pieces, starts one generic worker per piece, collects each check's output, and reports why a team was used |

For agent teams in the CLI, see [`setup/settings.json`](../../setup/settings.json) and [`GUIDE.md`](../../GUIDE.md#when-a-team-pays).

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
