---
name: work
description: Use after the owner approved a brief, to do the work - one session drives pi, a cheap writer model, to write the code, then runs the check and reviews by risk. The default way to get code written.
---

# Work (Augur step 2)

One session does the work. It reads, plans, checks and commits; pi writes the code with a cheap model. A team is not needed for one piece of work (see `cohors:team` for when it is).

## Steps

1. **Write pi's prompt** from the approved brief: the goal, the files, the rows that must hold, the check command, and "change only these files". Save it to a file in the scratchpad.
2. **Run pi** from the repo root, one round:

   ```
   pi -p --no-session --mode json --model opencode-go/deepseek-v4.1-flash "$(cat <prompt file>)" > <round>.jsonl
   ```

   Cost is `usage.cost.total` on the `message_end` events. pi keeps its factory configuration: no project extensions.
3. **Watch for a hang.** A round with no output after 10 minutes is stuck: stop that one process by its PID and run the round again.
4. **Read the diff.** `git diff --stat`, then the changed lines. Check the line endings did not change (`git diff --ignore-cr-at-eol --stat` must match), and that no file outside the brief changed.
5. **Run the check** from the brief and paste its output. Failing: write the failure into the next pi prompt and run another round. After 3 rounds that do not converge, write it yourself or bring it to the owner.
6. **Review by risk.**
   - Low risk (one module, covered by tests): your own rerun of the check is the review.
   - Shared code, security, data, a public interface or a migration: spawn `augur:reviewer`, who did not write the code.
7. **Commit** one commit per verified piece. Merge only as `.puppeteering/config.json` allows.

## Report to the owner

The check's output, pi's cost, the rounds, and any `Augur:` line about a step that failed or did not fit.

## When pi is not the writer

pi missing or failing for a reason other than the code: say so with an `Augur:` line and write the code in this session.
