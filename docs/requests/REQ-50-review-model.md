# REQ-50: A model is named to read documents before approval

Status: Accepted

## Summary
Scriptorium 0.19.0 approves a new or changed document only after a fresh reader found no gaps in it, and it does not choose the model of that reader. This repository names one, `claude-sonnet-5-6`; without it, no new or changed document can be approved here.

Last change: 2026-12-24, accepted by the owner
## Who asked and when
The owner, 2026-12-24, when Scriptorium 0.19.0 came out.

## What they said
> "Si" (to "¿Pongo `claude-sonnet-5-6` como revisor de documentos en Augur?", with the options another model and no model, and the cost of each.)

## The problem behind it
`.scriptorium/config.json` has only the key `format`, so `check.ts review-doc` stops with "reviewModel is not set in the project configuration".

## Must be true
- `.scriptorium/config.json` has `"reviewModel": "claude-sonnet-5-6"`, the full id, and `format` stays 3. The alias `sonnet` gave two different models on one machine within hours.
- The documents approved before stay approved.

What it implies: a reading of each new or changed document before the owner is asked. The two last specs of Scriptorium cost $0.38 and $0.40 each in readings. The id is changed by hand when a newer model is wanted.

## Check
With Scriptorium 0.19.0, `check.ts status` and `check.ts drift` print `PASS`, and `check.ts review-doc docs/PRODUCT.md`, a draft, starts the reader and gives its answer instead of the line above.

## Out of scope
Closing the gaps that reading finds, and approving `docs/PRODUCT.md`.

## Files
Short path: `docs/requests/REQ-50-review-model.md`
Short path: `.scriptorium/config.json`
Short path: `.changeset/review-model.md`
