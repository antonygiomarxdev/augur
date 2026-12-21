---
"augur": minor
---

A PreToolUse hook on Bash refuses commands that kill a process by name in a project with `.augur/config.json`; `AUGUR_KILL_BY_NAME=1` turns it off (REQ-41).
