# REQ-31: The lead delegates to subagents that drive a bare writer

Status: Accepted

## Summary
The lead never blocks on a writer run. Each piece of work goes to one Sonnet subagent (`augur:auriga`) that drives pi or opencode headless, bare, on the latest DeepSeek Flash on opencode-go, runs the check and reports. Agent teams only when workers must talk. Amends REQ-20's "one session by default".

Last change: 2026-12-18, accepted by the owner
## Who asked and when
The owner, 2026-12-18, after a foreground pi probe blocked the session and most pi rounds hung.

## What they said
> "no me sirve que esto corra siempre en primer plano, la idea es que el lead delegue, estamos olvidando los principios"

> "La parte de agent Teams solo va cuando se requiera y si no, vamos con subagentes y cada subagente es un Sonnet y ese Sonnet utiliza pi o el open code, ambos headless. Ya, y una extensión ni nada, que solo funcionen y con el modelo del open code go del DeepSeek 4.1 Flash [...] Debería decir el último DeepSeek Flash"

> "dale y estas cosas apuntalas, porque se olvidan, en cuanto este el analisis lo estandarizas"

## The problem behind it
REQ-20 made one session do the work and drive the writer itself, so every writer round blocked the session the owner talks to. pi rounds started from a tool shell hung on open stdin (11 of 13 on 2026-12-18), and pi loaded extensions it did not need. The findings of 2026-12-17 were not in Augur, so they were lost by the next day.

## Must be true
- RULES.md and `augur:work` say the lead delegates each piece to one `augur:auriga` subagent and never blocks on a writer run; the lead reruns the check, reviews, commits and merges.
- `plugins/augur/agents/auriga.md` exists: Sonnet, writes the prompt, runs the round, reads the diff, runs the check, reports with the output pasted, does not commit.
- `cohors:team` is for workers that must talk while they work, and nothing else.
- `augur:writer-pi` gives the bare command: `< /dev/null`, `-ne -ns --no-mcp --no-prompt-templates --no-themes`, `OPENCODE_API_KEY` from `opencode-console token`, and XDG unset, each with its measured reason.
- `augur:writer-opencode` says the opencode-go provider must be configured, and what to use until it is.
- The model is "the latest DeepSeek Flash on opencode-go"; `.augur/config.json` holds `opencode-go/deepseek-v4.1-flash`.

## Check
`node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` prints `fail 0`; `bash tools/smoke.sh` passes; one real run where the lead delegates a one-file edit to `augur:auriga` and the file changes.

## Out of scope
`~/bin/piw` (outside the repo). Configuring the opencode-go provider for opencode. The folder rename. Linking `/scriptorium:feedback`.

## Files
Short path: `plugins/augur/RULES.md`
Short path: `plugins/augur/hooks/remind.js`
Short path: `plugins/augur/hooks/remind.test.js`
Short path: `plugins/augur/skills/work/SKILL.md`
Short path: `plugins/augur/skills/writer-pi/SKILL.md`
Short path: `plugins/augur/skills/writer-opencode/SKILL.md`
Short path: `plugins/augur/agents/auriga.md`
Short path: `plugins/augur/agents/agents.test.js`
Short path: `plugins/augur/README.md`
Short path: `plugins/augur/.claude-plugin/plugin.json`
Short path: `plugins/cohors/skills/team/SKILL.md`
Short path: `plugins/cohors/README.md`
Short path: `plugins/cohors/.claude-plugin/plugin.json`
Short path: `AGENTS.md`
Short path: `docs/GLOSSARY.md`
Short path: `.claude-plugin/marketplace.json`
Short path: `.augur/config.json`
Short path: `GUIDE.md`
Short path: `README.md`
Short path: `ONBOARDING.md`
Short path: `docs/PRODUCT.md`
Short path: `docs/DECISIONS.md`
Short path: `.changeset/lead-delegates-bare-writer.md`
Short path: `docs/requests/REQ-31-lead-delegates-bare-writer.md`
