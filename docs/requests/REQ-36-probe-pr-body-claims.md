# REQ-36: Probe the PR-body claims rule (issue 44)

Status: Accepted

## Summary
A public issue asks that rule 3 of RULES.md also cover the claims in a PR body: rerun the command behind each figure or test result before writing it. A rule changes only on a probe (REQ-15), so this runs the probe and records RC-5. The rule itself is not changed.

Last change: 2026-12-19, accepted by the owner
## Who asked and when
The owner, 2026-12-18, from the open list: "la sonda del issue #44", then "Dale, hacelo en ese orden".

## What they said
> "Dale, hacelo en ese orden"

## The problem behind it
A report is a claim until a command proves it. A stale figure in a PR body or a README slips past a review when nobody reruns the command.

## Must be true
- `docs/retro/rule-ledger.md` has an RC-5 row with the change, the task, the runs, the outside check, the blind picks and the verdict, and its limits.
- The verdict follows the probe table: mixed picks are `confounded`.
- RULES.md is not changed. The issue gets no comment unless the owner says yes.

## Check
`node tools/lessons-check.mjs` passes; `grep -c "RC-5" docs/retro/rule-ledger.md` prints `1`; `check.ts status` passes.

## Out of scope
Adopting the rule, and any reply on the public issue.

## Files
Short path: `docs/retro/rule-ledger.md`
Short path: `docs/requests/REQ-36-probe-pr-body-claims.md`
