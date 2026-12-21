---
name: agents
description: Use when the owner asks which agents are still running, or when many agents are active and the owner wants to know which are still needed - lists the session's agents with purpose, age and state, and retires only the ones the owner confirms.
---

# Agents (who is still needed)

The owner works with agents all the time and leaves them active while the work lives. An agent is removed only when it is no longer used. This skill shows the facts the owner needs to decide; it never decides.

## Steps

1. **List.** Call `ListAgents` and `TaskList`. For each agent get its name and task text; `TaskGet` gives its status and age.
2. **Add the state of its work.** When the task names a pull request, read its state with `gh pr view <n> --json state,mergedAt,baseRefName` (read only). When it names a spec or a branch, say whether the branch is merged. Do not guess: write `unknown` when you cannot read it.
3. **Show one table**, oldest first: name, task, age, status, last result in a few words, state of its work (`PR merged`, `PR open`, `unknown`). Mark a row `candidate` only when its work is finished: its PR is merged or closed, or its result says it was delivered. Age alone never makes a candidate.
4. **Ask which to retire.** One question, the candidates listed with what retiring each costs (its context is lost; a finished result stays in the log). Retire only the agents the owner names, with `TaskStop`. An agent the owner did not name stays.
5. **Report** what was retired and what stays, one line each.

## Never

- Retire an agent because it is old or idle. The owner keeps agents active for life.
- Retire an agent without the owner's yes in this conversation.
- Kill a process by name. `TaskStop` on the task id is the only way.
- Merge, close or change a pull request from here: this skill reads and stops agents, nothing else.
