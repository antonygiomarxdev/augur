# REQ-21: Split Augur into plugins, each under its own name

Status: Accepted

## Summary
Augur ships as one Claude Code marketplace with several plugins, as the old pi Augur shipped several packages that each did one thing. The folder `mods/` becomes `plugins/`. Each plugin carries its own name, with no `augur-` prefix.

Last change: 2026-12-18, accepted by the owner
## Who asked and when
The owner, 2026-12-18, after REQ-20, on how the pieces of the repository are laid out.

## What they said
- "No es que sean mods como tal [...] al final son como piezas, o sea, como que todos son diferentes piezas."
- "Augur core está bien, luego el resto de cosas que vimos como otros plugins, herdr no, revisa como estaba distribuido en el otro repo, habían varios que hacían diferentes cosas."
- "Para mi que si, pero no sé si todos con ese prefijo, prefiero que se llamen directamente su nombre."
- "Elimina ese puppet monitor, lo voy a quitar y los worktrees viejos y demás."

## The problem behind it
- `mods/` means nothing to Claude Code: the repository is the marketplace and each plugin is installed on its own.
- One plugin holding rules, team, lessons and the monitor cannot be taken in parts.

## Proposed shape
- `plugins/augur`: the core. Rules, the SessionStart and prompt hooks, merge-gate, the skills `brief` and `work`, the `reviewer` agent.
- `plugins/cohors`: the skill `team`, opt-in teams (old cohors: the cohort).
- `plugins/memoria`: the skills `reflect` and `probe`, the agents `reflector` and `judge` (old memoria: lessons).
- `plugins/specula`: the monitor, formerly `mods/puppet-monitor` (old specula: the lookout).
- No plugin for acta, signum, templum or nuntius until there is something to put in it. `mods/puppet-herdr` is deleted, and specula stops writing `~/.claude/puppet-monitor/<folder>.json`, which only herdr read. `mods/puppet-teams-pi` stays where it is until its owner is consulted.

Short path: `plugins/augur/RULES.md`
Short path: `plugins/augur/hooks/remind.js`
Short path: `plugins/augur/skills/work/SKILL.md`
Short path: `plugins/augur/README.md`
Short path: `plugins/augur/CHANGELOG.md`
Short path: `plugins/cohors/.claude-plugin/plugin.json`
Short path: `plugins/cohors/README.md`
Short path: `plugins/cohors/skills/team/SKILL.md`
Short path: `plugins/memoria/.claude-plugin/plugin.json`
Short path: `plugins/memoria/README.md`
Short path: `plugins/memoria/skills/reflect/SKILL.md`
Short path: `plugins/memoria/skills/probe/SKILL.md`
Short path: `plugins/specula/.claude-plugin/plugin.json`
Short path: `plugins/specula/hooks/register.tsx`
Short path: `plugins/specula/hooks/theatre.ts`
Short path: `office-app/src/types.ts`
Short path: `plugins/specula/types/index.d.ts`
Short path: `plugins/specula/README.md`
Short path: `.claude-plugin/marketplace.json`
Short path: `package.json`
Short path: `office-app/vite.config.ts`
Short path: `office-app/tools/demo-video/record.mjs`

## Decision
Accepted by the owner on 2026-12-18 ("Para mi que si [...] prefiero que se llamen directamente su nombre").
