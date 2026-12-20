---
"augur": minor
---

A PreToolUse hook refuses code writes by the lead in a project with `.augur/config.json` and tells it to delegate to `augur:auriga`; `leadWrites: true` or `AUGUR_LEAD_WRITES=1` turns it off (REQ-40, RC-6).
