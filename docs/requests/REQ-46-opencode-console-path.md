# REQ-46: scriba-pi finds opencode-console when it is not on PATH

Status: Accepted

## Summary
Sessions report that pi has no key although the owner is logged in, and then write the code themselves. The installer leaves `opencode-console` off the `PATH`, and the skill calls it by name only.

Last change: 2026-12-21, accepted by the owner
## Who asked and when
The owner, 2026-12-21, with a screenshot of another session.

## What they said
> "siempre sale esto y todos dicen esto aunque este conectado"

## The problem behind it
The round command fails to get the key, so the cheap scriba is skipped.

## Must be true
- The round command in `augur:scriba-pi` uses `opencode-console` from the `PATH`, else from `$HOME/.local/share/opencode-console/cli/`, without printing the token.

## Check
From a shell without `opencode-console` on the `PATH`, `OC="$(command -v opencode-console || echo "$HOME/.local/share/opencode-console/cli/opencode-console")"; "$OC" token >/dev/null; echo $?` prints `0`. `check.ts status` passes and the node tests print `fail 0`.

## Out of scope
Installers, user `PATH` settings, `scriba-opencode`, other ways to get the key.

## Files
Short path: `docs/requests/REQ-46-opencode-console-path.md`
Short path: `plugins/augur/skills/scriba-pi/SKILL.md`
Short path: `.changeset/opencode-console-path.md`
