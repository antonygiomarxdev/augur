# REQ-22: finish the Augur rename and remove what is no longer used

Status: Accepted

## Summary
Finish REQ-20 and REQ-21 in one commit: the files the move to `plugins/` touched, the README and plugin illustrations, the renamed demo video, and the removal of the pi engine and the herdr docs.

Last change: 2026-12-18, accepted by the owner
## Who asked and when
The owner, 2026-12-18, after the plugin split and the illustrations.

## What they said
- "Hacelo todo vos, y que quede como debería quedar, elimina lo innecesario el tema del rename queda pendiente solo el de la carpeta si"

## The problem behind it
- The split moved files that no accepted request names, so the edit gate blocks the commit.
- `mods/puppet-teams-pi` and `tools/engine-check.mjs` belong to the pi integration the owner stopped (REQ-20). They were archived outside the repo, in `dev/_archive/augur-cleanup-2026-12-18`.

## Proposed shape
- Commit the split as it stands. Rename the local folder later, by the owner's script.

Short path: `assets/augur.jpg`
Short path: `assets/augur.mp4`
Short path: `assets/cohors.jpg`
Short path: `assets/memoria.jpg`
Short path: `assets/render-video.sh`
Short path: `assets/specula.jpg`
Short path: `plugins/augur/.claude-plugin/plugin.json`
Short path: `plugins/augur/agents/reviewer.md`
Short path: `plugins/augur/hooks/hooks.json`
Short path: `plugins/augur/hooks/inject.js`
Short path: `plugins/augur/hooks/merge-gate.js`
Short path: `plugins/augur/package.json`
Short path: `plugins/augur/skills/brief/SKILL.md`
Short path: `plugins/memoria/agents/judge.md`
Short path: `plugins/memoria/agents/reflector.md`
Short path: `plugins/specula/CHANGELOG.md`
Short path: `plugins/specula/hooks/hooks.json`
Short path: `plugins/specula/office/.gitignore`
Short path: `plugins/specula/office/index.html`
Short path: `plugins/specula/tsconfig.json`
