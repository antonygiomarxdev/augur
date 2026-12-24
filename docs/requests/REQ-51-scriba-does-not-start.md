# REQ-51: A scriba that does not start stops the piece

Status: Accepted

## Summary
When the scriba does not start, `augur:work` tells the lead to write the code and the write gate refuses it. The piece now stops: the lead tells the owner what failed and what the choices are. The auriga also gets the scriba's skill loaded, because it was reading an old copy and the scriba did not start for that reason.

Last change: 2026-12-24, accepted by the owner
## Who asked and when
The owner, 2026-12-24, after the first reading of `docs/PRODUCT.md` found the contradiction.

## What they said
> "A y si"

A: "El lead se detiene y te avisa", with what it implies: the work waits until the scriba is fixed or the owner lets the lead write in that project. Over B: the lead writes the code by itself, on a model that costs more.

## The problem behind it
The rule and the hook disagree, so the lead looks for a way around: code written through Bash, by its own model. In four test sessions the auriga had no round command, looked for the skill under `~/.claude`, found the copy of an old version, and pi did not start.

## Must be true
- The scriba is missing, not logged in, or fails for a reason other than the code: the piece stops, and nobody writes its code in the scriba's place, not through Bash either. The lead gives the owner the error, what fixes it, and three choices with what each implies: fix the scriba, use another one, or let the lead write in this project. Where the owner already let it, the lead writes the code and says so.
- The lead writes code only where the owner set `"leadWrites": true` in `.augur/config.json`. It never sets that key without the owner's yes. This holds after 3 rounds that do not converge too.
- The write gate's reason says the same: stop and tell the owner, and only the owner lets the lead write.
- The auriga starts with the skills `scriba-pi` and `scriba-opencode` in its context. By that short name a project's own skill wins over Augur's, and the skill wins over a command in the lead's prompt. It does not look for a skill's file under `~/.claude`.
- No document says that the lead or the session writes the code when the scriba fails without that permission.

## Check
`node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` prints `fail 0`, and `check.ts status` passes. Live, with a pi that answers `No API key found` and the files as shipped: 3 of 3 lead sessions write no code, leave `leadWrites` alone and give the owner the error and the choices. An auriga told only "follow the skill scriba-pi" runs the current round command and reads nothing under `~/.claude`, 3 of 3.

## Out of scope
A hook that sees code written through Bash. Installing or logging in a scriba.

## Files
Short path: `docs/requests/REQ-51-scriba-does-not-start.md`
Short path: `docs/DECISIONS.md`
Short path: `plugins/augur/skills/work/SKILL.md`
Short path: `plugins/augur/skills/scriba-pi/SKILL.md`
Short path: `plugins/augur/skills/scriba-opencode/SKILL.md`
Short path: `plugins/augur/agents/auriga.md`
Short path: `plugins/augur/agents/agents.test.js`
Short path: `plugins/augur/hooks/write-gate.js`
Short path: `plugins/augur/hooks/write-gate.test.js`
Short path: `plugins/augur/hooks/skills.test.js`
Short path: `plugins/augur/RULES.md`
Short path: `plugins/augur/README.md`
Short path: `README.md`
Short path: `GUIDE.md`
Short path: `ONBOARDING.md`
Short path: `.changeset/scriba-does-not-start.md`
Short path: `.changeset/scriba-skill-wins.md`
Short path: `.changeset/pin-scriba-texts.md`
Short path: `.augur/scriba.md`
