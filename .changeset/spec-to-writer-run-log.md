---
"augur": minor
---

`augur:work` hands the writer one small spec, one prompt per file, and a spec that does not fit one run is split in Scriptorium, not padded in the prompt. `.augur/writer.md` becomes the run log: one line per writer run with the spec id, review rounds and whether the writer asked instead of finishing; with Scriptorium a failed or asked run also gets a row in `docs/metrics/rework.md`.
