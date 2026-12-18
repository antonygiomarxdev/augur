# REQ-34: Remove specula, the office and the mods

Status: Accepted

## Summary
Remove the specula plugin (the band above the prompt and the office page in the browser), its source `office-app/`, its slice `docs/monitor/` and its three images, and every mention of them in the current docs. Augur goes from four plugins to three: augur, cohors, memoria. History keeps the old text.

Last change: 2026-12-18, accepted by the owner
## Who asked and when
The owner, 2026-12-18, answering the next-steps list.

## What they said
> "Especula dice el tema del Office App, quitarlo y quitar esa onda de los mods y demás. Probablemente después haga otro, pero no me interesa en este punto."

## The problem behind it
The office is a large piece the owner does not use now: 113 files, a Phaser and React build, and a plugin that hooks every session. It also made Augur's docs talk about a monitor and Claude Code mods.

## Must be true
- `plugins/specula/`, `office-app/`, `docs/monitor/`, `assets/office.gif`, `assets/office-stuck.png` and `assets/specula.jpg` are gone, and `.claude-plugin/marketplace.json` lists augur, cohors and memoria.
- No current document (README, ONBOARDING, GUIDE, AGENTS, CONTRIBUTING, DESIGN, PRODUCT, CHECKS, INVARIANTS, CROSS-CUTTING, GLOSSARY, the plugin READMEs) tells the reader to install, build, run or read specula or the office.
- A decision row records the removal and that a new monitor may come later as a new plugin.
- Requests, decisions, changelogs, lessons and approved specs keep the old text.

## Check
`git grep -niE "specula|office-app|office page" -- . ':!docs/requests' ':!docs/DECISIONS.md' ':!**/CHANGELOG.md' ':!LESSONS.md' ':!docs/retro' ':!docs/merge' ':!docs/method' ':!docs/ops' ':!docs/roles' ':!.changeset' | grep -v REQ-34` prints nothing (the two PRODUCT lines that record the removal carry "REQ-34"); `node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` prints `fail 0`; `bash tools/smoke.sh` passes; `check.ts status` passes; both JSON manifests parse.

## Out of scope
A new monitor. Users who installed specula uninstall it themselves: `/plugin uninstall specula@augur`.

## Files
Short path: `plugins/specula/`
Short path: `office-app/`
Short path: `docs/monitor/`
Short path: `assets/office.gif`
Short path: `assets/office-stuck.png`
Short path: `assets/specula.jpg`
Short path: `ONBOARDING.md`
Short path: `README.md`
Short path: `docs/PRODUCT.md`
Short path: `docs/CHECKS.md`
Short path: `docs/INVARIANTS.md`
Short path: `docs/CROSS-CUTTING.md`
Short path: `docs/GLOSSARY.md`
Short path: `docs/DECISIONS.md`
Short path: `AGENTS.md`
Short path: `CONTRIBUTING.md`
Short path: `DESIGN.md`
Short path: `.claude/skills/augur-design/SKILL.md`
Short path: `.gitignore`
Short path: `.claude-plugin/marketplace.json`
Short path: `plugins/augur/README.md`
Short path: `.changeset/remove-specula.md`
Short path: `.changeset/remove-specula-round-2.md`
Short path: `docs/requests/REQ-34-remove-specula.md`
