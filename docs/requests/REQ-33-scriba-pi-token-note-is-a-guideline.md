# REQ-33: The scriba-pi token command is a guideline

Status: Accepted

## Summary
`augur:scriba-pi` shows the bare command with `opencode-console token`, and one line named a Windows path for it. Each user installs on their own OS and sets up their own token command, so the skill gives a guideline, not a path.

Last change: 2026-12-18, accepted by the owner
## Who asked and when
The owner, 2026-12-18, answering the next-steps list.

## What they said
> "tened cuidado porque al final cada instalación en su lugar va a tener como que su propio lugar donde se instalan y demás. Yo a veces uso Linux, a veces uso Windows, entonces pienso yo que cada uno cuando lo instala debería como que hacer su setup y ponerlo. Nosotros dar como los guidelines nada más."

## The problem behind it
A skill that names one machine's path misleads every other install.

## Must be true
- `plugins/augur/skills/scriba-pi/SKILL.md` names no absolute path, user folder or OS-specific install path.
- It says the token command is the user's to set up: full path, or on `PATH`, or any command that prints the key. It still says never print the token.

## Check
`git grep -nE "opencode-console.exe|/c/Users|C:\\\\|/home/" -- plugins/augur/skills` prints nothing; `node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` prints `fail 0`.

## Out of scope
The specula removal (its own request).

## Files
Short path: `plugins/augur/skills/scriba-pi/SKILL.md`
Short path: `docs/requests/REQ-33-scriba-pi-token-note-is-a-guideline.md`
Short path: `.changeset/scriba-pi-token-guideline.md`
