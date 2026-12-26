---
name: brief
description: Use before any multi-step work - a feature, a fix across files, a refactor, research that feeds a change. Refine a brief with the owner until the owner approves it, so the work starts from one agreed page instead of a guess. In a project with .scriptorium/config.json, use scriptorium:request instead.
---

# Brief (Augur step 1)

The brief is the page the work runs from. Opus writes it with the owner; nobody starts the work before the owner says it is right.

## With Scriptorium, step aside

If the repo root has `.scriptorium/config.json`, write no brief and ask the owner to approve none: the request and its chain are that page, and the owner is asked once.

- A change or a feature: `scriptorium:request`, then the chain it leads to.
- A bug or a small change to behaviour that has an FRD: `scriptorium:fix`.
- CI, configuration, dependencies or a refactor: `scriptorium:ops`.

When the owner has approved the spec, go to `augur:work`. If those skills are not installed, say so in one line that starts with `Augur:` and use the steps below.

## Steps

1. **Read first.** Read the code and the documents the task touches (the request, the spec, CLAUDE.md or AGENTS.md). Ask only what the code and the documents cannot answer.
2. **Write the brief** in this shape. Keep it short: it fits on one screen, each part a line or a few bullets. A brief that grows past that is two briefs.
   - **Goal:** one line, the outcome behind the task.
   - **Must be true:** each criterion one line, pass or fail on its own, and for whom. "Faster" or "cleaner" is not a criterion; "the list loads in under 1 s with 500 rows" is.
   - **Files:** the files to change, and the ones that must not change.
   - **Check:** the command that proves it is done (tests, a script, a grep), and what it prints when it passes.
   - **Out of scope:** what this work does not do.
   - **Decisions for the owner:** only the few that matter, each with your recommendation. Default the rest and say so.
3. **Refine with the owner.** Show the brief, take the corrections, show it again. The owner approves it in their own words; you never mark it approved yourself.
4. **Keep it.** The plan in the conversation is enough.

Then go to `augur:work`.

## Skip when

A question, a one-file read or a one-line fix: no brief. A one-line fix in code still goes to an `augur:auriga`, as `augur:work` says in "A one-line fix".
