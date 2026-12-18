---
"augur": patch
---

The merge gate reads the merge setting from the remote default branch, not the working tree: a stale checkout no longer blocks an auto merge, and a branch cannot set auto for itself.
