# REQ-24: the writer is the project's choice, with writer skills to extend

Status: Accepted

## Summary
Augur stops naming one writer (pi with one model). `augur:work` becomes the guide a writer must meet, Augur ships one skill per known writer (pi, opencode), a project adds its own writer skill when it wants another, and each project keeps its choice and what worked in `.augur/`. The config moves from `.puppeteering/config.json` to `.augur/config.json`, with the old path still read.

Last change: 2026-12-18, accepted by the owner
## Who asked and when
The owner, 2026-12-18, while making the core and cohors stable for any project.

## What they said
> "no deberíamos de nosotros específicamente decirle a alguien si quiere utilizar Pi con Open Code o lo que sea. Ese skill debería ser más como que darte los guidelines, pero vos después en cada uno de los proyectos tengas como una memoria de estado o algo así de qué es lo que vos utilizas ahí, qué te funciona con modelo."

> "debería de traerte ya skills que vos puedas utilizar para eso y que ellos puedan extender internamente cada proyecto con sus propios skills si quieren. Ya."

## The problem behind it
`augur:work` pins `pi --model opencode-go/deepseek-v4.1-flash`: anyone without that provider in pi fails at step 2. The config path still carries the old name. Nothing records, per project, which writer and model worked.

## What is out of scope
memoria (the Learn step), specula, renaming the repo folder.

## Files
Short path: `plugins/augur/RULES.md`
Short path: `plugins/augur/README.md`
Short path: `plugins/augur/CHANGELOG.md`
Short path: `plugins/augur/skills/work/SKILL.md`
Short path: `plugins/augur/skills/writer-pi/SKILL.md`
Short path: `plugins/augur/skills/writer-opencode/SKILL.md`
Short path: `plugins/augur/agents/reviewer.md`
Short path: `plugins/augur/hooks/merge-gate.js`
Short path: `plugins/augur/hooks/merge-gate.test.js`
Short path: `plugins/augur/hooks/inject.js`
Short path: `plugins/augur/hooks/remind.js`
Short path: `plugins/cohors/skills/team/SKILL.md`
Short path: `plugins/cohors/README.md`
Short path: `plugins/cohors/.claude-plugin/plugin.json`
Short path: `README.md`
Short path: `GUIDE.md`
Short path: `.augur/config.json`
Short path: `.augur/writer.md`
Short path: `tools/smoke.sh`
Short path: `docs/requests/REQ-24-writer-skills.md`
Short path: `.changeset/writer-skills.md`
