---
"augur": minor
---

With `"flow": "gitflow"` in `.augur/config.json`, `merge-gate` allows merging a PR whose base is not main and denies a merge into main, a merge whose base it cannot read, and a push to main; trunk stays the default (REQ-43).
