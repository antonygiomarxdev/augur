# Augur

<p align="center"><img src="assets/augur.jpg" alt="A Roman augur on a hill raises a curved staff and traces a square in the sky; three birds cross inside it. A wax tablet lies at his feet and a small watchtower stands on a far hill." width="100%"></p>

**An opinionated way to work with Claude Code: agree a brief, delegate each piece to a subagent that drives a cheap writer model, and trust only what a command proved.**

Augur is a set of Claude Code plugins. The lead delegates each piece to a Sonnet subagent. A cheap model writes the code. Agent teams only when workers must talk. Every claim carries a check.

<p align="center">
  <img src="assets/office.gif" alt="The specula office in the browser: pixel-art critters at their desks. The coordinator wears a crown; builders, a reviewer, a researcher and a designer type at their desks, walk over to report, and one builder turns red as stuck when the same test fails four times. The Team panel on the right lists each agent's task, what it is doing now and its last message." width="100%">
</p>
<p align="center"><sub>What the <code>specula</code> plugin shows: every agent, its task, what it is running right now, and who is stuck.</sub></p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="ONBOARDING.md">Onboarding</a> ·
  <a href="GUIDE.md">Guide</a> ·
  <a href="LESSONS.md">Lessons</a> ·
  <a href="REFERENCES.md">Official docs</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

---

## The flow

```mermaid
flowchart LR
  B["1. Brief: Opus and the owner"] --> W["2. Work: subagents drive a writer"]
  W --> C["3. Check: run it, paste the output"]
  C --> R["4. Review: scaled by risk"]
  R --> L["5. Learn: reflect and probe"]
```

1. **Brief.** Opus refines the brief with you until you approve it: the goal, what must be true, the files, the check, what is out of scope.
2. **Work.** The lead delegates each piece to a Sonnet subagent (`augur:auriga`) that drives a cheap writer, a headless coding CLI the project chose (pi, opencode or your own), which writes the code. The lead plans, reruns the check, reviews and commits, and stays free for you.
3. **Check.** The lead reruns the brief's check and pastes its output. A report is a claim until a command proves it.
4. **Review.** Scaled by risk. Low risk: the lead reruns the check. Shared code, security, data or a public interface: a fresh reviewer that did not write the code.
5. **Learn.** A run that showed a rule wrong leaves at most one lesson. A rule changes only after a blind probe.

When a step fails or does not fit, the session tells you in one line that starts with `Augur:`.

### Session, subagent or team

Subagents by default; an agent team only when workers must talk. Take the first row that fits:

| If | Use |
| --- | --- |
| It is one piece of work | One `augur:auriga` subagent, driving the writer |
| A step needs a reader who has not seen the work, such as a review | One subagent |
| The answer is spread over many files and only the conclusion matters | One subagent |
| Two or more independent pieces on disjoint files | Parallel `augur:auriga` subagents, one per piece |
| Those workers must talk while they work | An agent team, with `cohors:team` |

Workers are generic: no fixed roles. Which skill to take at each step is in [the guide](GUIDE.md#which-skill-which-shape).

## The plugins

| Plugin | What it does | Where |
| --- | --- | --- |
| **augur** | The core. Injects the rules at session start, reminds the flow on each work prompt, blocks merging unless you allow it. Skills `brief` and `work`, agent `reviewer` | [`plugins/augur/`](plugins/augur) |
| **cohors** | Optional. The skill `team`: generic workers, only when a team pays | [`plugins/cohors/`](plugins/cohors) |
| **memoria** | Optional. Lessons from each run and blind probes of rule changes | [`plugins/memoria/`](plugins/memoria) |
| **specula** | Optional. A band above the prompt and an office in the browser that show what every agent is doing, and what is stuck | [`plugins/specula/`](plugins/specula) |

The way of working behind them is in [`GUIDE.md`](GUIDE.md) and [`LESSONS.md`](LESSONS.md).

## Quick start

You need Claude Code, git, and one headless coding CLI on your `PATH` as the writer, such as [pi](https://github.com/earendil-works/pi) or [opencode](https://opencode.ai). Without one, the lead writes the code itself. In Claude Code, send one prompt each:

```
/plugin marketplace add antonygiomarxdev/augur
/plugin install augur@augur
```

To take a local clone, pass its folder instead: `/plugin marketplace add <path to the clone>`. Add the optional plugins the same way:

```
/plugin install cohors@augur
/plugin install memoria@augur
/plugin install specula@augur
```

Run `/reload-plugins` after an install. Then describe a piece of work in a session. Augur asks for the brief first.

**Merging.** By default you merge. To let the session merge once the gates and the review pass, put `{ "merge": "auto" }` in `.augur/config.json` in your project. The same file names your writer and model. See [`plugins/augur/README.md`](plugins/augur/README.md#the-writer-is-yours).

## The specula office

specula watches all of this from outside the session's conversation, so you never have to ask what everyone is doing:

<p align="center">
  <img src="assets/office-stuck.png" alt="The office mid-run: builder-2 has a red label, and its card at the top of the Team panel says it is stuck because the same test failed 4 times in a row." width="100%">
</p>

| Alert | Means |
| --- | --- |
| `LOOPING` | The same call, with the same arguments, 3 times or more in a row |
| `STUCK` | One call has run for 5 minutes |
| `QUIET` | Working, with no activity for 2 minutes |

## The idea in five rules

1. **Agree the brief first.** Work that starts from a guess ends in rework.
2. **The lead delegates and stays free.** Each piece goes to one subagent that drives the writer; an agent team only when workers must talk.
3. **A report is a claim.** Read the command and its output, then run the check again.
4. **Whoever wrote it does not review it.** A session that did not watch the code being written is not swayed by the reasoning behind it.
5. **What must hold goes in a hook.** A line in a document is advice. A hook runs every time.

## With Scriptorium: what to build, then how

Augur does not decide what to build. [Scriptorium](https://github.com/antonygiomarxdev/scriptorium) does: a checked chain of documents, from the product down to small approved specs. Each approved spec is a brief a cheap model can finish: rows quoted from its parent, at most 3 files, one done command. This repo writes its own documents with Scriptorium ([`docs/`](docs)).

## What's inside

| Path | What it is |
| --- | --- |
| [`ONBOARDING.md`](ONBOARDING.md) | Start here: setup, the flow, reading the office, working on this repo |
| [`GUIDE.md`](GUIDE.md) | The way of working: the flow, merging, verification, review, cost and limits |
| [`LESSONS.md`](LESSONS.md) | What failed in real runs, and what changed because of it |
| [`REFERENCES.md`](REFERENCES.md) | The official Claude Code docs for each topic, and further reading |
| [`plugins/`](plugins) | The plugins: augur, cohors, memoria, specula |
| [`office-app/`](office-app) | The source of the specula office page |
| [`docs/`](docs) | This repo's own product documents, in the Scriptorium chain |

## Contributing

Run it on your own project and tell us what happened: that is the most useful thing you can bring. A rule that failed you, with what you ran, is worth more than a new rule. Start with [`CONTRIBUTING.md`](CONTRIBUTING.md).

## About the name

In Rome, an augur read signs before a decision. This project is an unofficial, independent project. It is not affiliated with Anthropic.

The idea of animating agents at work came from [a post by @hayatomaruu](https://x.com/hayatomaruu/status/2117739581625802835).

## License

[MIT](LICENSE).
