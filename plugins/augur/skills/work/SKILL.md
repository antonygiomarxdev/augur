---
name: work
description: Use after the owner approved a brief or, with Scriptorium, an approved spec, or when the owner asks for a one-line fix, to do the work - the lead delegates each piece to a Sonnet subagent (augur:auriga) that drives a cheap headless scriba the project chose, then the lead reruns the check, a fresh augur:lector reads the diff against the spec (a one-line fix, the lead reads it), and the review scales by risk. The default way to get code written.
---

# Work (Augur step 2)

The lead delegates. It plans, reviews and commits; a Sonnet subagent (`augur:auriga`) drives the scriba for each piece; the scriba writes the code. The lead never waits on a scriba run, so it stays free for the owner. An agent team is only for milites that must talk while they work (`cohors:team`).

## Two phases, one lead

- **Plan with Opus.** The brief (goal, rows, spec) is refined with the owner on Opus (`augur:brief`). With Scriptorium, the approved spec takes its place.
- **Lead delegates.** Once the owner approved the brief or the spec, the lead splits it into pieces and spawns one `augur:auriga` subagent per piece (Sonnet). Independent pieces on disjoint files run in parallel.
- **The lead does not write the code and does not drive the scriba itself.** The auriga drives the scriba, in its own context. The lead writes code only where the owner set `"leadWrites": true` in `.augur/config.json`, and says so with an `Augur:` line. `AUGUR_LEAD_WRITES=1`, set by the owner in the environment, is the same permission for one session.
- **Other shapes:** one subagent for a focused task where only the result matters, such as a reading (`augur:lector`), a fresh review (`augur:censor`) or a search across many files; `cohors:team` only when milites must talk while they work.

Augur does not choose the scriba: the project does. Augur ships scriba skills for the ones it knows (`augur:scriba-pi`, `augur:scriba-opencode`); a project adds its own as a project skill named `scriba-<name>` in `.claude/skills/`, and it wins over Augur's skill of the same name.

## A scriba is any CLI that

- runs headless: one prompt in, it edits files in the current folder, it exits;
- takes the prompt as an argument or a file, with no question back;
- touches nothing outside the repo it is started in;
- runs bare: no extensions, packages, skills or MCP servers loaded, only the model and its tools;
- best, but not required: prints its cost.

## The project's state: `.augur/`

- `.augur/config.json` holds the choice: `{ "merge": "owner", "scriba": "pi", "model": "opencode-go/deepseek-v4.1-flash" }`. `scriba` names a scriba skill without its `scriba-` prefix (the old key `writer` and the old log `.augur/writer.md` are still read when the new ones are missing); `model` is optional, and without it the scriba uses its own default.
- The model is the latest DeepSeek Flash on opencode-go. When a newer Flash ships (`pi --list-models | grep -i flash`), the lead proposes the new id to the owner and updates `model` after the owner says yes.
- `.augur/scriba.md` is the run log: one line per scriba run, newest first. The spec id joins it to Scriptorium's rework list (`docs/metrics/rework.md`):
  `date | spec | scriba and model | rounds, cost, time | review rounds | asked: yes/no/unsure | result`
  `2026-12-18 | SPEC-03-1 | pi opencode-go/deepseek-v4.1-flash | 1 round, $0.01, 40 s | 0 | asked: no | ok, check passes`
  `spec` is the SPEC id, or `-` in a project without Scriptorium. `asked` is yes when the scriba stopped to ask instead of finishing: a round with no edit, or a question in its output.

## Steps

1. **Pick the scriba.** Read `.augur/config.json` and `.augur/scriba.md`. No `scriba` set: see which scriba CLIs are installed (`pi --version`, `opencode --version`, any `scriba-*` project skill), propose one to the owner with what `scriba.md` says, and save it to the config only after the owner says yes. The owner changes scriba or model by saying so: update the config.
2. **Split into pieces.** One piece per spec: with Scriptorium, the approved small spec (its quoted rows, its Files table, its done command); without it, a part of the approved brief. The spec must be complete and short; a spec too big or too vague for one scriba run is split into smaller specs in Scriptorium, not patched with text in the prompt. No two running pieces share a file.
3. **Delegate each piece** to one `augur:auriga` subagent, in the background. Its prompt carries the piece's goal, its rows or spec path, the files it may change, the check, the repo root, the scriba and the model. The auriga already has the round command of `scriba-pi` and `scriba-opencode`; for another scriba, add the command from its skill. Independent pieces start at once. Tell the auriga that a hook refusal is a stop, never a path to get around.
4. **Stay free.** While aurigae run, the lead answers the owner and does other work. It reads each auriga's report when it lands. A report that says `GAP` goes to "When the text has a gap", below.
5. **Read the diff.** `git diff --stat`, then the changed lines. Check the line endings did not change (`git diff --ignore-cr-at-eol --stat` must match), and that no file outside the piece changed.
6. **Rerun the check** from the brief, or the spec's done command, and paste its output. A report is a claim until the lead reruns it. Failing: send the failure back to the same auriga for another round. After 3 rounds that do not converge, bring it to the owner with what failed in each round; with `"leadWrites": true` you may write it yourself instead (the same with `AUGUR_LEAD_WRITES=1`). When the cause is the spec or the brief it is a gap, and nobody writes it.
7. **Have it read.** On every piece but a one-line fix (below), once the check passes. Write the piece's diff to a file outside the repo, new files included (`git add -N <new files>`, then `git diff -- <the piece's files> > <file>`), and spawn `augur:lector` with the spec's path (without a spec, a file with the approved brief), the diff's path and the repo root. A finding is a claim: check it against the text and the code before you act on it.
   - `MISS` that holds: back to the same auriga as another round, then one new reading. These rounds count toward the 3 of step 6, and step 6 says what to do after them.
   - `CHOICE` that is not minor: a gap, below, where "minor" is defined.
   - Minor `CHOICE`: one line in your report to the owner. It does not stop the piece.
   A clean reading lowers the risk; it does not prove there is no gap.
8. **Review by risk.**
   - Low risk (one module, covered by tests): your own rerun of the check and the reading are the review.
   - Shared code, security, data, a public interface or a migration: spawn `augur:censor`, who did not write the code.
9. **Log the run:** one line in `.augur/scriba.md` for every scriba run the aurigae report, in the format above. Aurigae never write `.augur/`. With Scriptorium, when `asked` is yes or the result failed, also run `/scriptorium:feedback` (Scriptorium 0.17.0 and later): it writes the R-n row in `docs/metrics/rework.md` (change = the spec id, and the cause from its list) and, only when the gap is in Scriptorium itself, drafts an issue the owner approves before it is published. With an older Scriptorium, write the row by hand.
10. **Commit** one commit per verified piece. Merge only as `.augur/config.json` allows.
- **Remove a merged worktree.** The lead removes a worktree as soon as it sees its PR merged, whoever merged it, with `git worktree remove` run from another folder. With uncommitted changes or unpushed commits it does not remove it and asks the owner; it leaves one an open session is using. Untracked files count as uncommitted changes. Removal deletes ignored files too: when any matter (`.env`, local data) it asks the owner. A folder left behind after removal is the owner's to delete. Never `--force`, never delete the branch. At the start of a session a hook lists the worktrees left over.

## A one-line fix

The owner asks for a change in one place of one code file, and their message says the result. It needs no brief, and it goes to an auriga like any other piece.

1. One `augur:auriga` builds it. Its text is the owner's words, copied as they are, with the file and the check, or with word that the project has no tests.
2. Read the diff yourself against those words, in place of `augur:lector`. Steps 5, 6, 8, 9 and 10 stay as they are.
3. The check is the project's tests. When no test covers the change, or the project has none, also try it by hand and say in your report how you tried it and what you saw. No new test is required.

When the message leaves the result open, or a second place must change, it is not a one-line fix: it needs a brief, or with Scriptorium a request (`scriptorium:request`). With Scriptorium, a fix to behavior that has an FRD is not one either, however small: it goes through `scriptorium:fix`. Documents, and configuration in files such as `.json` or `.yaml`, are not code: you may change them yourself. A configuration file in a programming language, such as `eslint.config.js`, is code.

## When the text has a gap

A gap is a case the approved spec or brief leaves open, two rows that ask for different results, or a name the code does not have, where two builders would differ and the owner would notice. An auriga reports it as `GAP`; a lector as a `CHOICE`.

An open case is **minor** when both are true: the owner would not meet it in normal use, and no way to build it loses or exposes data or costs money. Two rows that disagree and a name the code does not have are never minor. In doubt, it is not minor.

1. **Check it** against the words of the text and the code it names. When the text settles it, or the code leaves only one way to build it, send the piece back to the auriga and quote what settles it. A minor case does not stop the piece: add it to the auriga's prompt as one more row, with the input and the result, and put it in one line of your report. Anything else is the owner's to settle, not yours.
2. **A real gap stops the piece.** Nobody writes code for it: no other round, and not you. Code already written for it is not committed. Pieces that do not depend on it go on.
3. **Ask the owner:** the words of the text, the case, each option with what it implies, and your recommendation.
4. **Correct the text first.** With Scriptorium, through the skill that owns the document (`scriptorium:spec`, `scriptorium:frd`), and the owner approves it again. Without it, in the brief, with the owner's yes. Then delegate the piece again.
5. **Log it** with `asked: yes` and the result `GAP`.

## Report to the owner

The check's output, the scriba and model, its cost, the rounds, the aurigae used, and any `Augur:` line about a step that failed or did not fit.

## When the scriba fails

The scriba is missing, not logged in, or fails for a reason other than the code. Where the owner already set `"leadWrites": true`, write the code and say so with an `Augur:` line; the same with `AUGUR_LEAD_WRITES=1`. Everywhere else the piece stops, and nobody writes its code in the scriba's place, not through Bash either. Tell the owner, in a line that starts with `Augur:`, the error and what fixes it (for pi without a key, `opencode-console login`). Then give the choices, each with what it implies:

- **Fix the scriba.** The piece waits, and goes on as it was planned.
- **Use another scriba** that is installed. The project's `scriba` and `model` change for the pieces that follow too.
- **Let the lead write in this project.** The work goes on now, on the lead's own model, which costs more. The owner's yes sets `"leadWrites": true` in `.augur/config.json`, and it stays until the owner takes it off. For this session only, the owner sets `AUGUR_LEAD_WRITES=1` in the environment instead.

Never set `leadWrites` without that yes. Log the failed run in `.augur/scriba.md`.
