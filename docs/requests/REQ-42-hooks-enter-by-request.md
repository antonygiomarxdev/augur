# REQ-42: A hook enters by its request, a lesson enters by a probe

Status: Accepted

## Summary
Two rules read as one. REQ-15 and REQ-17 say a lesson becomes a rule only on a rule-ledger row that is not confounded. The write gate (REQ-40) shipped with RC-6 confounded and the kill gate (REQ-41) shipped with one live event and no row, so the ledger looked like we skipped our own process. This request says which rule governs which change.

Last change: 2026-12-20, accepted by the owner
## Who asked and when
The owner, 2026-12-20, asking which option was most consistent with the product: "Dale, la a".

## What they said
> "Cual es lo más consistente con el producto?"
> "Dale, la a" (to option A: write the scope of each rule down; the hooks already merged stay.)

## The problem behind it
A reader of the ledger sees a hook released on a confounded row and cannot tell whether that was a mistake or a rule.

## Must be true
- A hook that ships a product behavior enters by its own request and the Check written in it: a count, a live event, or a censor chosen by risk.
- The probe skill and the RC-n rows govern lessons that change `RULES.md` or the guide.
- D-38 records this. The RC-6 row says the hook ships on REQ-40 and no lesson is adopted on the row.
- The write gate and the kill gate stay as released.

## Check
`node tools/lessons-check.mjs` exits 0 and `check.ts status` passes.

## Out of scope
The wording of `plugins/memoria/skills/probe/SKILL.md`: its sentence names a hook, and a one-word fix rides the next release of that plugin. A probe for hooks.

## Files
Short path: `docs/requests/REQ-42-hooks-enter-by-request.md`
Short path: `docs/DECISIONS.md`
Short path: `docs/retro/rule-ledger.md`
