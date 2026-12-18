# REQ-28: the writer gets one small spec, and every run is logged by spec

Status: Accepted

## Summary
`augur:work` hands the writer one small spec, complete and short, with one prompt per file. A spec that does not fit one writer run is split in Scriptorium, not padded in the prompt. `.augur/writer.md` becomes the run log: one line per writer run, keyed by spec id, so Scriptorium's rework list (`docs/metrics/rework.md`) can count findings per run.

Last change: 2026-12-18, accepted by the owner
## Who asked and when
The owner, 2026-12-18, through the Scriptorium session (scr), after asking the two sessions to agree on briefs and delegation. The owner said yes to the split and to the line format.

## What they said
The owner's rule, as relayed by scr: the writer gets a spec, and that spec must be complete and short; the way to get that is many small specs with clear criteria, each delegable; a spec that does not fit is split in Scriptorium, not padded in the prompt.

## The problem behind it
The owner wants to measure whether a small agent finishes a spec without questions. Scriptorium's rework list lists findings but has no denominator; the writer log held only the runs that taught something, without the spec.

## Must be true
- `augur:work` step 2 builds the prompt from one spec, one prompt per file, and says to split a spec that does not fit.
- `augur:work` logs every writer run in `.augur/writer.md` with the spec, review rounds, asked and result.

## Check
`grep -c "asked: yes/no/unsure" plugins/augur/skills/work/SKILL.md .augur/writer.md` prints 1 for each file.

## Out of scope
A hook that prefills the line (pi's JSON gives cost, the lead gives the rest; add a hook only if writing the line by hand proves costly). Scriptorium's `rework runs` command (scr's side, after real lines exist).

## Files
Short path: `plugins/augur/skills/work/SKILL.md`
Short path: `plugins/augur/skills/writer-pi/SKILL.md`
Short path: `plugins/augur/skills/writer-opencode/SKILL.md`
Short path: `plugins/augur/README.md`
Short path: `GUIDE.md`
Short path: `.augur/writer.md`
Short path: `.changeset/spec-to-writer-run-log.md`
Short path: `docs/requests/REQ-28-spec-to-writer-run-log.md`
