---
name: work
description: Use after the owner approved a brief, to do the work - one session drives a cheap writer (a headless coding CLI the project chose) to write the code, then runs the check and reviews by risk. The default way to get code written.
---

# Work (Augur step 2)

One session does the work. It reads, plans, checks and commits; a writer writes the code. A team is not needed for one piece of work (see `cohors:team` for when it is).

## Two phases, one lead

- **Plan with Opus.** The brief (goal, rows, spec) is refined with the owner on Opus (`augur:brief`).
- **Lead with Sonnet.** Once the owner approved the brief, the same session switches to Sonnet (`/model sonnet`), or a new Sonnet session starts from the brief. That session is the lead of the work.
- **The lead coordinates and does not write the code.** The writer writes. The lead writes code only as the fallback below, and says so with an `Augur:` line.
- **The lead picks the shape by the work:** itself driving the writer for one piece (the default); one subagent for a focused task where only the result matters, such as a fresh review or a search across many files; `cohors:team` when independent pieces run in parallel or must talk while they work.

Augur does not choose the writer: the project does. Augur ships writer skills for the ones it knows (`augur:writer-pi`, `augur:writer-opencode`); a project adds its own as a project skill named `writer-<name>` in `.claude/skills/`, and it wins over Augur's skill of the same name.

## A writer is any CLI that

- runs headless: one prompt in, it edits files in the current folder, it exits;
- takes the prompt as an argument or a file, with no question back;
- touches nothing outside the repo it is started in;
- best, but not required: prints its cost and keeps no project extensions that eat context.

## The project's state: `.augur/`

- `.augur/config.json` holds the choice: `{ "merge": "owner", "writer": "opencode", "model": "opencode/deepseek-v4.1-flash-free" }`. `writer` names a writer skill without its `writer-` prefix; `model` is optional, and without it the writer uses its own default.
- `.augur/writer.md` is the run log: one line per writer run, newest first. The spec id joins it to Scriptorium's rework queue (`docs/metrics/rework.md`):
  `date | spec | writer and model | rounds, cost, time | review rounds | asked: yes/no/unsure | result`
  `2026-12-18 | SPEC-03-1 | pi opencode-go/deepseek-v4.1-flash | 1 round, $0.01, 40 s | 0 | asked: no | ok, check passes`
  `spec` is the SPEC id, or `-` in a project without Scriptorium. `asked` is yes when the writer stopped to ask instead of finishing: a round with no edit, or a question in its output.

## Steps

1. **Pick the writer.** Read `.augur/config.json` and `.augur/writer.md`. No `writer` set: see which writer CLIs are installed (`pi --version`, `opencode --version`, any `writer-*` project skill), propose one to the owner with what `writer.md` says, and save it to the config only after the owner says yes. The owner changes writer or model by saying so: update the config.
2. **Write the writer's prompt** from one spec: with Scriptorium, the approved small spec (its quoted rows, its Files table, its done command); without it, the approved brief. Add "change only these files", one prompt per file, and save it in the scratchpad. The writer gets the spec, and the spec must be complete and short. A spec too big or too vague for one writer run is split into smaller specs in Scriptorium; do not patch it with text in the prompt.
3. **Run one round** as the writer's skill says, from the repo root.
4. **Watch for a hang.** A round with no output after 10 minutes is stuck: stop that one process by its PID and run the round again.
5. **Read the diff.** `git diff --stat`, then the changed lines. Check the line endings did not change (`git diff --ignore-cr-at-eol --stat` must match), and that no file outside the brief changed.
6. **Run the check** from the brief and paste its output. Failing: write the failure into the next prompt and run another round. After 3 rounds that do not converge, write it yourself or bring it to the owner.
7. **Review by risk.**
   - Low risk (one module, covered by tests): your own rerun of the check is the review.
   - Shared code, security, data, a public interface or a migration: spawn `augur:reviewer`, who did not write the code.
8. **Log the run:** one line in `.augur/writer.md` for every writer run, in the format above. With Scriptorium, when `asked` is yes or the result failed, also write one R-n row in `docs/metrics/rework.md`: change = the spec id, and the cause from its list.
9. **Commit** one commit per verified piece. Merge only as `.augur/config.json` allows.

## Report to the owner

The check's output, the writer and model, its cost, the rounds, and any `Augur:` line about a step that failed or did not fit.

## When the writer fails

The writer missing, not logged in, or failing for a reason other than the code: say so with an `Augur:` line, and write the code in this session. Record it in `.augur/writer.md`.
