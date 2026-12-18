---
name: brief
description: Use before any multi-step work - a feature, a fix across files, a refactor, research that feeds a change. Refine a brief with the owner until the owner approves it, so the work starts from one agreed page instead of a guess.
---

# Brief (Augur step 1)

The brief is the page the work runs from. Opus writes it with the owner; nobody starts the work before the owner says it is right.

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
4. **Save it** where the project keeps such pages. With Scriptorium, as a request (REQ): the goal in its Summary, each file as a `Short path:` line, and `## Must be true`, `## Check` and `## Out of scope` sections; the small specs come after, through the fix or spec chain. Without Scriptorium, the plan in the conversation is enough.

Then go to `augur:work`.

## Skip when

A question, a one-file read or a one-line fix: no brief.
