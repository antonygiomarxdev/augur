# Augur

This repo ships Augur: an opinionated way to work with Claude Code, in four plugins. Read [`ONBOARDING.md`](ONBOARDING.md) first, then
[`GUIDE.md`](GUIDE.md) and [`LESSONS.md`](LESSONS.md).

The rules are **injected by the `augur` plugin** from `plugins/augur/RULES.md`. Do not copy them here: a second copy drifts.

## Where things are

| Path | What |
|---|---|
| `docs/` | The Scriptorium chain: `PRODUCT.md`, `DECISIONS.md`, `CHECKS.md`, `INVARIANTS.md`, `GLOSSARY.md`, `CROSS-CUTTING.md`, and one folder per slice with `specs/` |
| `docs/requests/` | One request per change, with who asked and what they said |
| `plugins/augur/` | The core: rules text, hooks, skills `brief` and `work`, agents `auriga` and `reviewer` |
| `plugins/cohors/` | Agent teams, only when workers must talk: skill `team` |
| `plugins/memoria/` | Lessons and probes: skills `reflect` and `probe`, agents `reflector` and `judge` |
| `plugins/specula/` | The monitor: the office page and the band |
| `office-app/` | Office source (Phaser + React). `plugins/specula/office/index.html` is generated: never edit it |
| `tools/` | Repo checks |
| `DESIGN.md` | Visual language and tokens; apply with the project skill `augur-design` |

## Commands

| Command | Where | Does |
|---|---|---|
| `node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` | repo root | Core tests |
| `claude plugin test plugins/specula` | repo root | Monitor tests |
| `npm test`, `npm run build` | `office-app` | Office tests, then write the office page into specula |
| `bun ~/.claude/plugins/cache/scriptorium/scriptorium/0.16.3/scripts/check.ts status` | repo root | The document chain's status |

## Document rules

- A spec rests on an FRD; an FRD on a slice PRD; a PRD on `PRODUCT.md`. `check.ts status` fails a document whose parent is missing.
- A row with no command fails: every rule carries an executable check in `docs/CHECKS.md` or `docs/INVARIANTS.md`.
- The Scriptorium skills are installed for this harness under `~/.agents/skills/scriptorium/`.
