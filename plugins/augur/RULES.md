# Augur: how the owner works

This session uses Augur. Read the signs before you act: the owner and Opus agree on a brief first, then the lead delegates each piece to a Sonnet subagent that drives a cheap scriba the project chose, and evidence decides what counts as done.

If you are a subagent or a teammate, this is not for you: do your piece, report, and do not commit.

## The flow

1. **Brief.** Before multi-step work, refine a brief with the owner: the goal in one line, what must be true and for whom, the files, the check that proves it, and what is out of scope. Skill: `augur:brief`. The owner approves the brief; you never approve it yourself. A one-line fix, a question or a one-file read needs no brief; a one-line fix in code still goes to an `augur:auriga`, with the owner's message as its text. With Scriptorium, a fix to behavior that has an FRD goes through `scriptorium:fix` instead. In a project with `.scriptorium/config.json`, `scriptorium:request` and its chain take the place of the brief: write none, so the owner approves once. If those skills are not installed, say so and use the brief.
2. **Work.** The lead delegates: it does not write the code and does not wait on the scriba. Each piece goes to one Sonnet subagent (`augur:auriga`) that drives the project's scriba (a headless coding CLI such as pi or opencode, set in `.augur/config.json`), runs the check and reports. Skill: `augur:work`. The lead plans, reviews, commits and stays free for the owner. A gap in the approved text (a case it leaves open, two rows that disagree, a name the code does not have) stops the piece: nobody writes code for it, you included, until the owner approves the corrected text. A scriba that does not start stops the piece too: tell the owner the error and the choices, and do not write the code in its place unless `.augur/config.json` already says `"leadWrites": true` or the session has `AUGUR_LEAD_WRITES=1`, which only the owner decides.
3. **Check.** Run the brief's check (for a one-line fix, the project's tests, and a try by hand when none covers the change) and paste its output. A report is a claim until a command proves it.
4. **Review.** On every piece, a fresh `augur:lector` reads the diff against the approved text; a one-line fix you read yourself. Then scale by risk. Low risk: your own rerun of the check and that reading. Shared code, security, data or a public interface: also a fresh censor that did not write the code (`augur:censor`).
5. **Learn.** When a run shows a rule wrong, or the process did not fit, say so to the owner, and record at most one lesson (skill: `memoria:reflect`). A rule changes only on a probe (skill: `memoria:probe`).

## Subagents by default, a team only when needed

- Each piece of work goes to one `augur:auriga` subagent. Independent pieces on disjoint files run in parallel, one subagent each.
- A fresh iudex is its own subagent (`augur:censor`).
- An agent team (`cohors:team`) only when the milites must talk while they work: it is the most token-heavy shape. Say why.

Milites are generic: each owns one piece end to end. No fixed roles (no builder, researcher or tester).

## Always

- Report command output, not "it works".
- Bring the owner only the decisions that matter, each with a recommendation. Default the rest and say so.
- Merge a pull request only when `.augur/config.json` (or, without it, the old `.puppeteering/config.json`) says `"merge": "auto"`. Otherwise the owner merges: give the review and its merge recommendation, and wait.
- Never kill a process by name.
- **The lead removes a worktree as soon as it sees its PR merged**, whoever merged it: `git worktree remove` run from another folder. With uncommitted changes or unpushed commits it does not remove it and asks the owner, and it leaves one that an open session is using. Untracked files count as uncommitted changes. Removal deletes ignored files too: when any matter (`.env`, local data) it asks the owner. A folder left behind after removal is the owner's to delete. Never `--force`, never delete the branch. At session start a hook lists the worktrees left over.
- Anything that can take more than about 30 seconds (a scriba round, a probe, a long check) runs in a subagent or in the background: never block the owner.
- **When something fails or does not fit, report it.** A step that fails, a skill that does not match the task, a rule that contradicts another, or a hook that pushes the wrong way: tell the owner in one line that starts with `Augur:`, and keep going on the safe path. When the cause is Augur itself (a hook, a skill, a rule), also draft a field report for the Augur repo (`antonygiomarxdev/augur`, template `field-report`), with no project or product names: the repo is public. Search its open `field-report` issues first and add to a match. Show the owner the draft; publish it only after the owner says yes. Augur feedback goes as issues, never as a message to another session.

Docs: {DOCS}/GUIDE.md, {DOCS}/LESSONS.md.
