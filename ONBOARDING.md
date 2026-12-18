# Onboarding

Read this first if you are a Claude Code session, or a person, about to use Augur. It covers setup, the flow, reading the office, and working on this repo. The rules themselves are in [`GUIDE.md`](GUIDE.md) and [`plugins/augur/RULES.md`](plugins/augur/RULES.md). This page points to them and adds what to do on day one.

Augur ships four plugins:

| Plugin | What it is | Where |
| --- | --- | --- |
| augur | The core: the rules, the reminder hook, the merge gate, the skills `brief` and `work`, the agent `reviewer` | [`plugins/augur/`](plugins/augur) |
| cohors | Optional: the skill `team`, for the rare work that needs a team | [`plugins/cohors/`](plugins/cohors) |
| memoria | Optional: lessons and blind probes of rule changes | [`plugins/memoria/`](plugins/memoria) |
| specula | Optional: shows what every agent is doing, with an office in the browser and a band above the prompt | [`plugins/specula/`](plugins/specula) |

## 1. Set up once

Tested on Claude Code 2.1.327. You also need git and pi on your `PATH`. Building the office needs Node with npm. The sprite exporter and the video recorder need Chrome or Edge.

**Install the plugins.** Send these as prompts, one at a time:

```
/plugin marketplace add antonygiomarxdev/augur
/plugin install augur@augur
```

From a local clone, pass the folder instead: `/plugin marketplace add C:\Users\<you>\dev\augur`. Add the optional plugins with `/plugin install cohors@augur`, `/plugin install memoria@augur` and `/plugin install specula@augur`. After changing a plugin, run `/reload-plugins`.

**augur** points every session at the rules. At each start, resume, `/clear` and compaction, it adds `RULES.md` to the session's context. It adds a short reminder of the flow to each work prompt in the main session. A subagent or teammate is told to skip the rules. See [`plugins/augur/README.md`](plugins/augur/README.md).

**specula** is the office and the band, below. In every session, in any repo, it picks up:
- the project, from the session's folder;
- the lead and each agent or teammate, with its name, type, description and status;
- every tool call, with its file or command, duration and outcome;
- the shared task list, when a team uses one: who created, took and finished each task;
- messages between agents, and final reports;
- alerts: stuck, looping, quiet.

**Teams (optional).** Only if you install cohors and want agent teams, merge [`setup/settings.json`](setup/settings.json) into `~/.claude/settings.json`. It sets `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` and `CLAUDE_CODE_ENABLE_TODO_TOOLS=1`. The flow does not need them.

## 2. Use the flow

The rules are short. A session follows them in this order:

1. **Brief.** Skill `augur:brief`. Opus and you refine one page: the goal, what must be true, the files, the check, what is out of scope. You approve it; the session never approves it itself. A one-line fix or a question needs no brief.
2. **Work.** Skill `augur:work`. The lead delegates each piece to an `augur:auriga` subagent, which drives pi; pi writes the code with a cheap model. The lead reads the diff, reruns the check and commits.
3. **Check.** The session pastes the check's output. A report is a claim until a command proves it.
4. **Review.** Low risk: the session reruns the check. Shared code, security, data or a public interface: `augur:reviewer`, a fresh session that did not write the code.
5. **Learn.** `memoria:reflect` records at most one lesson. A rule changes only after `memoria:probe`.

When a step fails or something does not fit, the session reports a line that starts with `Augur:`. Read those lines: they are how the rules improve.

**Merging.** You merge, unless `.puppeteering/config.json` in your project says `{ "merge": "auto" }`. See [Merge setting](GUIDE.md#merge-setting).

**Subagents by default, a team only when needed.** The lead delegates each piece to an `augur:auriga` subagent and stays free. `cohors:team` is for workers that must talk while they work. See [`GUIDE.md`](GUIDE.md#when-a-team-pays).

Rules a new session breaks most often:

| Rule | Why |
| --- | --- |
| Report command output, not "it works" | A report is a claim: [Verify, do not relay](GUIDE.md#verify-do-not-relay) |
| Never kill a process by name (`taskkill /IM`, `pkill`); kill only the PIDs you started | It closed the owner's browser once |
| One commit per verified piece, in English, with no attribution lines (no `Co-Authored-By`, no session link) | This repo's rule |
| A mutant runs on a copy of the code, never the live file | A mutant is a write; it clobbered a worker once |
| `npm run build` rewrites the generated `plugins/specula/office/index.html`. Never edit that file; rebuild it from all sources before committing | Two UI changes would otherwise collide on it |

## 3. Read the office

Press **Office** in the band, or run `/office`. The browser opens `office/open-<session>.html`, which redirects to this session's page. Every session has its own state file, so two repos never mix.

Read it in this order:
1. **Team panel, right side.** One card per agent, problems first. A red card means stuck, looping, an error, or blocked by another task, and says which. Each card shows the task, what the agent is doing NOW with a live clock, what it last said, and its last report.
2. **Click a card, or a critter.** A drawer opens with the agent's timeline: each call with its duration and ok or error, the messages it sent and received, the files it edited, and the tasks it took and finished. A Code Mode script shows as one "Code" entry with its calls inside it.
3. **History**, under the panel: every task created, taken and done, with who and when.
4. **The map.** It is for a glance: who is awake, who walks to report. Agents sleep when they have no task. Fake office staff (HR, the boss's pet, an intern) walk around for fun; they are pale and unnamed, and never count as agents.

The office dresses each agent by what it does. It reads the agent's type first, then whole words in its name, then words in its description. A name with no role word shows as a Helper, with a scarf. The full table is in [`docs/monitor/ux/UX-01-characters.md`](docs/monitor/ux/UX-01-characters.md).

Page options:

| Option | Does |
| --- | --- |
| `?s=<session>` | Which session to show. The launcher adds it for you |
| `?theme=christmas`, `halloween`, `easter`, `newyear`, `none` | Forces a seasonal theme. By default the date picks it |
| `?extras=off` | Hides the fake office staff |
| `?shiny=all` | Every critter gold (normally 1 in 4096) |

What the office cannot show: thinking text, progress as a percentage, and full detail for teammates in split panes (tmux). An alert says where to look; it is not proof that something is wrong.

## 4. Mind the OS and the surface

Everything built here must work on Windows, macOS and Linux, in the terminal and in the desktop app. Known differences:

| Where | Difference |
| --- | --- |
| Windows | `start` drops the `?query` and `#hash` of a `file:` URL. That is why Office opens a launcher page |
| Windows | Files check out with CRLF. A script that patches text with `\n` matches nothing; use the Edit tool |
| Desktop app | No `$.session.info`. `$.process.run` may reject |
| Desktop app, vscode, mobile | A non-https Link draws as plain text. A Markdown `file:` link works |
| Any surface | The engine rejects a bare `$.session` read: wrap the call in a try |

Each brief names the OS and the surface. Each fix is checked on more than one, or says which it was not checked on. The specula README has a "Where it runs" table.

## 5. Work on this repo

| Path | What |
| --- | --- |
| `plugins/augur/` | The core: `RULES.md`, `hooks/`, `skills/`, `agents/` |
| `plugins/cohors/`, `plugins/memoria/` | The skills and agents of each plugin |
| `plugins/specula/hooks/` | The monitor: `register.tsx` (hooks, band, state file), `theatre.ts` (pure state logic), tests |
| `plugins/specula/office/index.html` | The built office page. Do not edit it; it is generated |
| `office-app/` | The office source: Phaser 3 scene, React HUD, Vite, TypeScript |
| `office-app/src/office/` | Pure rules: archetypes, moods, seats, extras, shiny |
| `office-app/src/scene/` | The Phaser scene: layout, costumes, themes, labels |
| `office-app/src/hud/` | The React Team panel, detail drawer and history |
| `office-app/tools/sprite-export/` | Regenerates every sprite sheet |
| `office-app/tools/demo-video/` | Records a demo video |
| `social/` | Drafts for posts on X. Ignored by git |

First, in `office-app`, run `npm install`: a fresh clone or worktree has no `node_modules`.

Commands:

| Command | Where | Does |
| --- | --- | --- |
| `node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` | repo root | Core tests |
| `claude plugin test plugins/specula` | repo root | Monitor tests |
| `claude plugin validate plugins/specula` | repo root | Checks the monitor's hooks and manifest |
| `npm test` | `office-app` | Office tests |
| `npm run build` | `office-app` | Typecheck, then write the office page into specula |
| `node office-app/tools/sprite-export/export.mjs` | repo root | All sprite sheets |
| `node office-app/tools/demo-video/record.mjs --size=square --theme=christmas` | repo root | A 31 s demo MP4 |

To see the office without a live session, write a fake `state-x.js` next to `index.html` and open `index.html?s=x`. `office-app/tools/demo-video/story.mjs` builds full fake states you can copy. The file must not declare a top-level `const` or `let`, because the loader re-adds it every second: wrap it in an IIFE.

**Versions.** Each plugin keeps its version in `.claude-plugin/plugin.json`, and `office-app/package.json` mirrors specula's; a test fails if they differ. Add each change to the plugin's `CHANGELOG.md` under `## Unreleased`, in the same commit. See [`CONTRIBUTING.md`](CONTRIBUTING.md#versions).

## 6. When something is wrong

| Symptom | Cause and fix |
| --- | --- |
| The office page is blank or does not update | It was opened without `?s=` and is reading an old `state.js`. Press Office, or open `office/open-<session>.html`. Hard reload with Ctrl+F5 after a rebuild |
| The header says "no session picked" | Same cause: there is no `?s=`, or the state is stale |
| The header says "cannot load state-<key>.js" | That session has not written its file yet, or specula is not loaded: run `/reload-plugins` |
| No band above the prompt | specula is not installed or not enabled: `/plugin` |
| No rules at session start | augur is not installed or not enabled: `/plugin`. |
| The session never mentions pi | pi is not on `PATH`. The session says so with an `Augur:` line and writes the code itself |
| `TaskList` does not answer in a team | `CLAUDE_CODE_ENABLE_TODO_TOOLS` is not set |
| No thinking text on a card | A mod receives thinking blocks with empty text in Claude Code 2.1.327, even with `showThinkingSummaries`. The card shows that an agent is thinking and for how long, not what |
| Code Mode does not start | [Code Mode](https://code.claude.com/docs/en/code-mode) refuses "an installed mod that checks tool calls", and specula hooks `tool.call`. Start `claude` with `CLAUDE_CODE_EXPERIMENTAL_CODE_MODE=1` (from that page) and read the line at the top of the session. Whether specula blocks it is not settled |

Not verified yet: teammates in split panes, Code Mode with specula installed, and macOS and Linux.
