# REQ-39: Success criterion 1 and the finding behind it (Q-20)

Status: Accepted

## Summary
Criterion 1 of PRODUCT was overturned by REQ-20 and had no replacement (Q-20). It is now "a fresh session starts no team by default". The probe that measured it also showed that the lead writes the code itself and skips the brief.

Last change: 2026-12-20, accepted by the owner
## Who asked and when
The owner, 2026-12-19, from the open list: replace criterion 1 (Q-20). On 2026-12-20 they approved option A below.

## What they said
> "Una sesión nueva no arranca un equipo por defecto, sí."
> "El problema es que se mantenga eso en el contexto y que realmente le hagan caso... Las reglas están ahí para nada. Nadie las cumple después."
> "No todo lo va a escribir Claude, esa es la idea de ahorrar."

## The problem behind it
The lead should begin as lead, read the phase of the work from the context, and choose subagents or a team. The measured sessions skipped the brief and wrote five files themselves, with no scriba, even with the Augur rules loaded. Rules in context are not enough.

## Must be true
- PRODUCT section 8 has criterion 1 as above, with the measurement, and Q-20 is answered (D-37).
- The finding (no brief, no scriba) is recorded as a finding, not as a criterion.

## Check
`grep -c "D-37" docs/DECISIONS.md docs/PRODUCT.md` prints `1` for each; `check.ts status` passes.
Measured: 3 fresh `claude -p --model sonnet --plugin-dir plugins/augur` sessions, a multi-step prompt (a CSV to JSON CLI with tests, a README and a workflow): tools used Bash, Glob, Write, with no Agent or team tool; 0 of 3 asked for a brief; 0 of 3 used a scriba. Limits: headless mode cannot converse, the request was clear, no `.augur/config.json`.

## Out of scope
Making the flow hold. That is the next brief (enforcement by a hook, not a rule).

## Files
Short path: `docs/PRODUCT.md`
Short path: `docs/DECISIONS.md`
Short path: `docs/requests/REQ-39-success-criterion-1.md`
