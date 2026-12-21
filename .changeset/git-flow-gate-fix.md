---
"augur": patch
---

In gitflow, `merge-gate` reads the PR from the API form `pulls/N/merge`, from `--repo`, and from the MCP merge tools before it allows a merge; the release workflow no longer opens a version PR on `main` when changesets are pending (REQ-43).
