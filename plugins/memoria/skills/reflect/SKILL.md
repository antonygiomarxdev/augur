---
name: reflect
description: Turn a finished run into at most one observed lesson. Use when a goal's pull request is merged or closed, or when a run showed a rule or a step of the process did not fit.
---

# Reflect on a run (REQ-17)

Run it once the goal's pull request is merged or closed, or when the run produced an `Augur:` line about a step that failed or did not fit. The session can do it itself, or hand it to the reflector (`agents/reflector.md`) for a fresh read.

The one who reflects:

- reads the run: the tasks, the reports, the review findings and the rule ledger;
- looks for a contrast the run shows, and writes at most one LESSONS.md entry, or none when there is no contrast;
- writes the five lines in order (Cue, Lesson, Evidence, Confidence, Status) with `Status: observed`, above the earlier-format marker;
- never writes `Status: adopted` and never edits a rule: a lesson is adopted only through the probe skill, on a rule-ledger row that is not confounded;
- runs `node tools/lessons-check.mjs` and reports its result.
