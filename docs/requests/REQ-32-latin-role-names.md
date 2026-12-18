# REQ-32: Augur's roles carry Latin names

Status: Accepted
## Summary
Rename the published roles to Latin names that fit Augur's theme: reviewer to censor, judge to iudex, reflector to annalis, writer to scriba (skills, config key, run log), and a team's worker to miles. A minor release with an upgrade note. <!-- lint-ok: names the old English term on purpose -->
Last change: 2026-12-18, accepted by the owner
## Who asked and when
The owner, 2026-12-18, after the driver agent of REQ-31 got a generic English name. <!-- lint-ok: names the old English term on purpose -->
## What they said
> "¿Sabes qué sí siento que perdimos? Que empezamos a dejar de combinar las cosas como, o sea, como con la temática que tenía lo de Augur. Es decir, empezamos a poner worker, empezamos a poner diferentes nombres que ya no son consistentes como con lo que teníamos antes. Pusimos ese driver." <!-- lint-ok: names the old English term on purpose -->
> "Sí, lo veo bien, fíjate. Ahí sí ya me cuadra más."
> "Hacelo entonces"
## The problem behind it
Augur's plugins have Latin names (augur, cohors, memoria, specula) and its documents come from Scriptorium, but its roles had plain English names (writer, reviewer, judge, reflector, worker). The theme was part of the product, and the mix made it feel generic. <!-- lint-ok: names the old English term on purpose -->
## Must be true
- The agents are `augur:censor`, `memoria:iudex` and `memoria:annalis`; the skills are `augur:scriba-pi` and `augur:scriba-opencode`.
- `.augur/config.json` names the CLI under `scriba`, and the log is `.augur/scriba.md`; the old `writer` key and `.augur/writer.md` are still read. <!-- lint-ok: names the old English term on purpose -->
- The glossary has a row for each name with its Latin meaning, and lists the old English word under Avoid.
- Current docs and plugin text use the new names. History (requests, decisions, changelogs, lessons, approved specs) keeps the old ones.
## Check
`node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` prints `fail 0`; `bash tools/smoke.sh` passes with `augur:scriba-opencode` loaded; `git grep -nwE "reviewer|reflector|writer|worker"` over the plugin folders returns only history files. <!-- lint-ok: names the old English term on purpose -->
## Out of scope
The specula office characters, which still read "reviewer" as a keyword. The lead keeps its name. <!-- lint-ok: names the old English term on purpose -->
## Files
Short path: `.augur/config.json`
Short path: `.augur/scriba.md`
Short path: `.claude-plugin/marketplace.json`
Short path: `AGENTS.md`
Short path: `GUIDE.md`
Short path: `ONBOARDING.md`
Short path: `README.md`
Short path: `docs/GLOSSARY.md`
Short path: `docs/PRODUCT.md`
Short path: `plugins/augur/.claude-plugin/plugin.json`
Short path: `plugins/augur/README.md`
Short path: `plugins/augur/RULES.md`
Short path: `plugins/augur/agents/agents.test.js`
Short path: `plugins/augur/agents/auriga.md`
Short path: `plugins/augur/agents/censor.md`
Short path: `plugins/augur/hooks/remind.js`
Short path: `plugins/augur/hooks/remind.test.js`
Short path: `plugins/augur/skills/scriba-opencode/SKILL.md`
Short path: `plugins/augur/skills/scriba-pi/SKILL.md`
Short path: `plugins/augur/skills/work/SKILL.md`
Short path: `plugins/cohors/.claude-plugin/plugin.json`
Short path: `plugins/cohors/README.md`
Short path: `plugins/cohors/skills/team/SKILL.md`
Short path: `plugins/memoria/README.md`
Short path: `plugins/memoria/agents/annalis.md`
Short path: `plugins/memoria/agents/iudex.md`
Short path: `plugins/memoria/skills/probe/SKILL.md`
Short path: `plugins/memoria/skills/reflect/SKILL.md`
Short path: `tools/smoke.sh`
Short path: `docs/DECISIONS.md`
Short path: `docs/requests/REQ-32-latin-role-names.md`
Short path: `.changeset/latin-role-names.md`
Short path: `.changeset/latin-names-round-2.md`
Short path: `plugins/memoria/.claude-plugin/plugin.json`
Short path: `.changeset/bump-memoria-cohors.md`
