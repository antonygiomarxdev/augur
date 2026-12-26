# REQ-53: Augur's texts agree with each other

Status: Accepted

## Summary
The third reading of `docs/PRODUCT.md` found places where two texts of Augur, or a text and its hook, ask for different things. Each one gets a single answer, in every text that states it.

Last change: 2026-12-26, accepted by the owner
## Who asked and when
The owner, 2026-12-24, after the third reading of `docs/PRODUCT.md`.

## What they said
> "Si"

To "A y sí": a one-line fix goes to the auriga (over "the lead writes it directly"), and the twelve points of the reading are corrected as proposed, with what each implies.

> "Si a las 3" (2026-12-26): to the open decisions, among them the check of a one-line fix (the project's tests, over "always a new test").

## The problem behind it
The guide tells the lead to do a one-line fix and the write gate refuses it. A session that meets two answers picks one, and the owner finds out later.

## Must be true
- **One-line fix.** The owner asks for a change in one place of one code file and their message says the result: there is no brief. One auriga builds it with the owner's words as its text, and the lead reads the diff in place of the lector. The check is the project's tests; when none covers the change, the lead also tries it by hand and says how, and no new test is required. The censor by risk, the log and the commit stay. When the message leaves the result open, or a second place must change, it needs a brief. Documents, and configuration in files such as `.json` or `.yaml`, are not code: the lead may change them. A configuration file in a programming language is code, as the write gate already has it. With Scriptorium, a fix to behavior that has an FRD goes through `scriptorium:fix` instead.
- **Team.** The lead reruns the check of every piece and a fresh lector reads every piece, as without a team. A team also starts from approved specs, not only from a brief.
- **Permission to write.** `AUGUR_LEAD_WRITES=1`, set by the owner, is the same permission as `"leadWrites": true`, for one session.
- **Kill gate.** It acts whenever `.augur/config.json` exists, also when it is not valid JSON. This corrects REQ-41, which said that bad JSON allows the call.
- **Merge gate.** With no PR number in `gh pr merge`, or with another repo, it looks the base up, and denies only when it gets none. This corrects REQ-43 to what the hook and its tests do.
- **opencode runs bare.** The round's command loads no plugin, no MCP server and no skill of the owner's or the project's. A provider that is only in the owner's `opencode.json` does not load bare: that file may hold keys, so nobody reads or copies it, and the scriba counts as failed.

## Check
`node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` prints `fail 0`, and `check.ts status` passes. Live: two opencode rounds with the shipped command edit the file and name no skill, no plugin and no MCP server (opencode's own tools that read MCP servers stay).

## Out of scope
The gates do not see the PowerShell tool. Code written through Bash. `docs/PRODUCT.md` (REQ-52).

## Files
Short path: `docs/requests/REQ-53-texts-agree.md`
Short path: `docs/requests/REQ-41-kill-gate.md`
Short path: `docs/requests/REQ-43-git-flow.md`
Short path: `docs/DECISIONS.md`
Short path: `plugins/augur/skills/work/SKILL.md`
Short path: `plugins/augur/skills/brief/SKILL.md`
Short path: `plugins/augur/skills/scriba-opencode/SKILL.md`
Short path: `plugins/cohors/skills/team/SKILL.md`
Short path: `plugins/cohors/README.md`
Short path: `plugins/augur/README.md`
Short path: `plugins/augur/RULES.md`
Short path: `GUIDE.md`
Short path: `README.md`
Short path: `ONBOARDING.md`
Short path: `plugins/augur/agents/lector.md`
Short path: `plugins/augur/hooks/skills.test.js`
Short path: `plugins/augur/hooks/kill-gate.test.js`
Short path: `.changeset/texts-agree.md`
Short path: `.changeset/texts-agree-notes.md`
Short path: `.augur/scriba.md`
