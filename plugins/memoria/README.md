# memoria

<p align="center"><img src="../../assets/memoria.jpg" alt="The augur writes one line on a wax tablet beside a stack of finished ones, while a blindfolded judge weighs two closed tablets." width="100%"></p>

The memory of Augur: lessons from each run, and blind probes of rule changes.

## Skills and agents

| Name | Does |
| --- | --- |
| `memoria:reflect` | Turns a finished run into at most one lesson in [`LESSONS.md`](../../LESSONS.md), with `Status: observed` |
| `memoria:probe` | Runs the same task with the current rules and with a change, at least 2 runs a side, judged blind, and records an RC-n row in [the rule ledger](../../docs/retro/rule-ledger.md) |
| `memoria:reflector` (agent) | A fresh read of a finished run that writes the lesson, or nothing |
| `memoria:judge` (agent) | Compares two blinded outputs of one task and picks one, or calls them equal, with one note per difference |

A lesson becomes a rule only with `Status: adopted`, on an RC-n row whose verdict is not `confounded`. See [`GUIDE.md`](../../GUIDE.md#lessons-and-probes).

## Install

```
/plugin marketplace add antonygiomarxdev/augur
/plugin install memoria@augur
```

It works with [augur](../augur), which asks for a lesson when a run showed a rule wrong.

## Turn it off

```
/plugin disable memoria
```
