---
name: work
description: Use after the owner approved a brief, to do the work - the lead delegates each piece to a Sonnet subagent (augur:auriga) that drives a cheap headless scriba the project chose, then the lead reruns the check and reviews by risk. The default way to get code written.
---

# Work (Augur step 2)

The lead delegates. It plans, reviews and commits; a Sonnet subagent (`augur:auriga`) drives the scriba for each piece; the scriba writes the code. The lead never waits on a scriba run, so it stays free for the owner. An agent team is only for milites that must talk while they work (`cohors:team`).

## Two phases, one lead

- **Plan with Opus.** The brief (goal, rows, spec) is refined with the owner on Opus (`augur:brief`).
- **Lead delegates.** Once the owner approved the brief, the lead splits it into pieces and spawns one `augur:auriga` subagent per piece (Sonnet). Independent pieces on disjoint files run in parallel.
- **The lead does not write the code and does not drive the scriba itself.** The auriga drives the scriba, in its own context. The lead writes code only as the fallback below, and says so with an `Augur:` line.
- **Other shapes:** one subagent for a focused task where only the result matters, such as a fresh review (`augur:censor`) or a search across many files; `cohors:team` only when milites must talk while they work.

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
   **Gap pass, before delegating (REQ-45).** Without being asked, list every place the change must reach and give each one to a piece. Find them by use, not only by name: paths, commands, config files, CI, docs that describe the behaviour. Name the one real run that proves the result and add it to the check.
3. **Delegate each piece** to one `augur:auriga` subagent, in the background. Its prompt carries the piece's goal, its rows or spec path, the files it may change, the check, the repo root and the round command from the scriba's skill with the model filled in. Independent pieces start at once. Tell the auriga that a hook refusal is a stop, never a path to get around.
4. **Stay free.** While aurigae run, the lead answers the owner and does other work. It reads each auriga's report when it lands.
5. **Read the diff.** `git diff --stat`, then the changed lines. Check the line endings did not change (`git diff --ignore-cr-at-eol --stat` must match), and that no file outside the piece changed.
6. **Rerun the check** from the brief and paste its output. A report is a claim until the lead reruns it. Failing: send the failure back to the same auriga for another round. After 3 rounds that do not converge, write it yourself or bring it to the owner.
7. **Review by risk.**
   - Low risk (one module, covered by tests): your own rerun of the check is the review.
   - Shared code, security, data, a public interface or a migration: spawn `augur:censor`, who did not write the code.
8. **Log the run:** one line in `.augur/scriba.md` for every scriba run the aurigae report, in the format above. Aurigae never write `.augur/`. With Scriptorium, when `asked` is yes or the result failed, also run `/scriptorium:feedback` (Scriptorium 0.17.0 and later): it writes the R-n row in `docs/metrics/rework.md` (change = the spec id, and the cause from its list) and, only when the gap is in Scriptorium itself, drafts an issue the owner approves before it is published. With an older Scriptorium, write the row by hand.
9. **Commit** one commit per verified piece. Merge only as `.augur/config.json` allows.

## Report to the owner

What was not verified, listed before you say done: each place from the gap pass that no command or run proved, without being asked. The check's output, the scriba and model, its cost, the rounds, the aurigae used, and any `Augur:` line about a step that failed or did not fit.

## When the scriba fails

The scriba missing, not logged in, or failing for a reason other than the code: say so with an `Augur:` line, and write the code in this session. Record it in `.augur/scriba.md`.
