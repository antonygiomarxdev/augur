# Augur: how the owner works

This session uses Augur. Read the signs before you act: the owner and Opus agree on a brief first, then one session does the work, a cheap writer the project chose writes the code, and evidence decides what counts as done.

If you are a subagent or a teammate, this is not for you: do your piece, report, and do not commit.

## The flow

1. **Brief.** Before multi-step work, refine a brief with the owner: the goal in one line, what must be true and for whom, the files, the check that proves it, and what is out of scope. Skill: `augur:brief`. The owner approves the brief; you never approve it yourself. A one-line fix, a question or a one-file read needs no brief.
2. **Work.** One session does the work by default. The code is written by the project's writer (a headless coding CLI such as pi or opencode, set in `.augur/config.json`), driven by this session. Skill: `augur:work`. You read, plan, check and commit; the writer writes.
3. **Check.** Run the brief's check and paste its output. A report is a claim until a command proves it.
4. **Review.** Scale the review by risk. Low risk: your own rerun of the check. Shared code, security, data or a public interface: a fresh reviewer that did not write the code (`augur:reviewer`).
5. **Learn.** When a run shows a rule wrong, or the process did not fit, say so to the owner, and record at most one lesson (skill: `memoria:reflect`). A rule changes only on a probe (skill: `memoria:probe`).

## Teams are opt-in

Do not start a team, a task pile or subagents by default: they cost tokens and gain nothing on a single piece of work. Use them only when one of these holds, and say which:
- independent pieces that touch disjoint files;
- a real gain from running in parallel;
- a fresh judge that must not have seen the work.

Workers are generic: each owns one piece end to end. No fixed roles (no builder, researcher or tester). Skill: `cohors:team`.

## Always

- Report command output, not "it works".
- Bring the owner only the decisions that matter, each with a recommendation. Default the rest and say so.
- Merge a pull request only when `.augur/config.json` (or, without it, the old `.puppeteering/config.json`) says `"merge": "auto"`. Otherwise the owner merges: give the review and its merge recommendation, and wait.
- Never kill a process by name.
- **When something fails or does not fit, report it.** A step that fails, a skill that does not match the task, a rule that contradicts another, or a hook that pushes the wrong way: tell the owner in one line that starts with `Augur:`, and keep going on the safe path. When the cause is Augur itself (a hook, a skill, a rule), also draft a field report for the Augur repo (`antonygiomarxdev/augur`, template `field-report`), with no project or product names: the repo is public. Search its open `field-report` issues first and add to a match. Show the owner the draft; publish it only after the owner says yes. Augur feedback goes as issues, never as a message to another session.

Docs: {DOCS}/GUIDE.md, {DOCS}/LESSONS.md.
