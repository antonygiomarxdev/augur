# Lessons

Newest first. Each one is something a real run showed. A rule in the guide changes when a run shows it wrong, and the run goes here.

## 2026-11: the lead drifted from the guide it wrote

A second run, after the guide existed. Against its own rules the lead used one reviewer for seven pull requests, wrote the fix tests of four PRs and the change of a fifth itself while its builders waited, sent briefs and fixes by message instead of through the list, left the status document five days stale, and kept over a hundred teammates listed, most idle for days. The person running it noticed first ("siento que no estamos siguiendo el proceso"), the same way as the lesson on the missing task list.

Two causes were not the lead's taste. A rule added that morning, builders run Stryker before handing over, took hours because builders backgrounded it, the runs died, and each waited for a notice that never came; and a stack of PRs made every merge re-run the CI above it, so each fix looked cheaper to do by hand.

Changed: the review and fix rules in the guide above, a time box and a foreground rule for long steps, and the stacked-PR steps. Learned: a rule the lead can skip when it is busy needs a check, not a sentence; the repository carries the open mechanisms as tasks.

## 2026-11: a team with no task list is subagents

A team ran for a day with zero tasks in its shared list. On newer models the Task tools are off by default, and `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` does not turn them on. The person running it noticed before the lead did: the agents looked like subagents, because they nearly were.

Changed: `CLAUDE_CODE_ENABLE_TODO_TOOLS=1` in the user settings. The tools loaded in the running session once the file was saved. A new teammate had them, and took tasks from the list with no task named in its prompt.

Learned: the lead's own tasks need an owner, or a teammate can claim them. Setting one sends the lead a notice per task.

Open: whether teammates already running get the tools, and how several of one role compete.

## 2026-11: reusing teammates needs a rule that fits the pile

The lead reused teammates across pull requests with no rule, and most sat idle. It then proposed "new task, new builder", which goes against the docs' few teammates with several tasks each. The rule is not settled, and the cost of an idle teammate is not measured.

## 2026-11: parallel work finds what serial work hid

With seven pull requests open at once, and an independent reviewer on each, reviews found real defects that gates had passed: a synced table with no `id` column, which would have kept one row on the phone, and a guard against teammates running git that held only in the lead's checkout.

A throwaway probe, run beside the rest, showed that an OAuth token issued to a client could do more than the design assumed. Ask of any credential you hand to a third party: what else accepts it?

Cost seen: each merge makes the other pull requests re-integrate and re-run their gate, and CI on one self-hosted runner queues.

## 2026-11: the lead was the bottleneck

The lead wrote each brief by hand and started a track only when another ended. Researchers drafting briefs removed that. The briefs still held defects that builders caught before their first edit: a path that did not exist, a required step the same brief forbade. A brief's start check must be run by whoever writes it.

## 2026-11: a document said the opposite of the goal

The team's own document said one team means one pull request at a time, so the lead worked in series while builders were already working in other worktrees. A rule that describes the first days of a tool goes stale. Re-measure it when the way of working changes.
