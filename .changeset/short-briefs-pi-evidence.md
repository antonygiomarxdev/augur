---
"augur": patch
---

`augur:brief` keeps a brief to one screen, with each criterion one line that passes or fails on its own. `augur:writer-pi` sends one file per prompt, since long multi-file prompts can hang, and judges a round by the file, not the exit code.
