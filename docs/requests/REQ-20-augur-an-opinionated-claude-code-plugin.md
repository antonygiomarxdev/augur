# REQ-20: Augur, one opinionated Claude Code plugin; teams only when they pay

Status: Accepted

## Summary
Rename puppeteering to Augur, and reshape it. Today it is a team engine: every multi-step prompt is pushed to a task pile and a standing team by role (builder, researcher, reviewer, tester). Instead, Augur becomes an opinionated, configurable Claude Code plugin: a set of skills that centralise how the owner works. One session does the work by default and pi writes. A team is opt-in. The old pi project, also called Augur, is replaced by this one and archived.

Last change: 2026-12-18, accepted by the owner
## Who asked and when
The owner, 2026-12-18, after the RC-4 probe and the research shared with the "tools" session.

## What they said
- "Opus escribe y refina conmigo, una vez refinado y escrito paso a sonnet que orquesta otros sonnets que delegan a un pi cada uno."
- "No gastemos más pólvora en tratar de integrar el proyecto en pi, mejor mejoramos el cómo se integra con Claude y dejamos a pi o cualquier arnés que use opencode por debajo que escriba; el pi lo dejamos al mínimo, casi que de fábrica."
- "El problema era asignarles un rol como tal, pero el rol era como el de builder, researcher, etcétera."
- "Nosotros estamos utilizando la parte de Teams casi que siempre y la investigación claramente dice que eso se utiliza cuando se necesita realmente. [...] Reorganizar todo. [...] Que puedas configurar y tener un conjunto de skills que te ayuden a centralizar el cómo yo trabajo, pero de manera opinionada."
- "Yo quería sustituir ese proyecto que se llama Augur. [...] Hagámoslo, pero entonces elimina augur y cambiamos el nombre de este."
- "Necesito que actualices toda la documentación para que ahora se llame bien. [...] Y el tema de los agent teams, quitarlo. [...] Documentarlo. Créate vos los skills necesarios. Y yo pienso que un hook que recuerde cómo funciona, cómo es el proceso, y que si algo falla o algo no cuadra, que te lo reporte."

## The problem behind it
- The rules force a team and fixed roles on every multi-step prompt: RULES.md, hooks/remind.js, skills/agent-teams, the tester/reviewer/reflector agents and GUIDE.md (inventory of 2026-12-18).
- Anthropic's "Unhobbling agent harnesses" advises against predefined specialist roles and mandatory delegation, at about 55% more cost. The Agent Teams docs say teams are experimental and token-heavy, and best for independent work.
- RC-2 to RC-4 measured no gain from the Claude layer on a scoped task, at 30 to 70 times pi's cost (docs/retro/rule-ledger.md, rows RC-2 to RC-4).
- The old Augur (pi extensions, phase 0) is saved at C:/Users/anton/dev/augur-research-2026-12-18 (docs plus augur.bundle with all 83 commits). Its GitHub repo was empty; it is renamed augur-pi and archived.

## Proposed shape
- **Default:** Opus refines the brief with the owner until the owner approves it. Then one session does the work, and pi (factory configuration) writes the code.
- **Teams, opt-in:** only for independent pieces (disjoint files), a real parallel gain, or a fresh judge. Workers are generic and own a piece end to end. No fixed roles and no mandatory delegation.
- **Review:** an independent final review stays as a step, scaled by risk.
- **Kept:** probe, judge, rule ledger, LESSONS, merge-gate, Scriptorium by path, releases and the monitor.
- **Dropped or archived:** mods/puppet-teams-pi, REQ-19 and its specs, tools/engine-check.mjs, the tester role, role-keyed idle matching, and REQ-1, 2, 4, 5, 6, 7, 9 and 10.
- **Rename:** puppeteering becomes Augur; the plugin folder moves from mods/puppet-teams to mods/augur. The plugin and marketplace names change once, with an install note, because the old names break existing installs. The short path covers the new rules, the process reminder hook, the skills, the agents and the renamed docs:

Short path: `mods/augur/RULES.md`
Short path: `mods/augur/hooks/remind.js`
Short path: `mods/augur/hooks/inject.js`
Short path: `mods/augur/hooks/hooks.json`
Short path: `mods/augur/.claude-plugin/plugin.json`
Short path: `mods/augur/package.json`
Short path: `mods/augur/README.md`
Short path: `mods/augur/CHANGELOG.md`
Short path: `mods/augur/skills/brief/SKILL.md`
Short path: `mods/augur/skills/work/SKILL.md`
Short path: `mods/augur/skills/team/SKILL.md`
Short path: `mods/augur/skills/reflect/SKILL.md`
Short path: `mods/augur/skills/probe/SKILL.md`
Short path: `mods/augur/agents/reviewer.md`
Short path: `mods/augur/agents/reflector.md`
Short path: `mods/augur/agents/judge.md`
Short path: `.claude-plugin/marketplace.json`
Short path: `package.json`
Short path: `README.md`
Short path: `ONBOARDING.md`
Short path: `GUIDE.md`
Short path: `AGENTS.md`
Short path: `CONTRIBUTING.md`
Short path: `mods/puppet-monitor/README.md`

## Decision
Accepted by the owner on 2026-12-18 ("Hagámoslo"; "Necesito que actualices toda la documentación [...] Créate vos los skills necesarios").
