# SPEC-19-2: A report costs the coordinator no context

Status: Draft
Rests on: ../../requests/REQ-19-puppeteering-on-pi-and-omp.md

## Summary

A teammate's report must not enter the coordinator's context by default. The full text goes to disk and to a session entry the human can read (on pi, `pi.appendEntry`, which is durable and never sent to the model); the model receives one line per report and reads the rest only when it asks with `TeamInbox` (REQ-19 U2). Claude Code's own idle notification does enter the lead's context; this is stricter, not different in behaviour.

Last change: 2026-12-10, CTX-1 states the mailbox text, and the CTX-3 code gap is an open question

One spec is one agent run: at most 80 lines, 3 files and one done command. Too big: split it into another spec, never add context. A spec decides nothing new.

## Rows

- CTX-1: On `agent_settled` the teammate appends the full report as an `agent-teams-report` session entry and sends the lead `Task #<id>: ` followed by the report cut at `reportCapBytes` in the mailbox. The entry is not model context.
- CTX-2: The lead appends each delivered message as an `agent-teams-report` entry, then sends the model one digest line per report: sender, first 160 characters, and the hint that `TeamInbox` rereads the full text. `node tools/engine-check.mjs` (ENG-5) fails when a report body is sent instead of a digest.
- CTX-3: A report is capped at `reportCapBytes` (4096) in the mailbox body and in the transcript entry; the coordinator's own tool output never carries a report body.
- CTX-4: Verifying is running the check, not reading the diff: the coordinator reruns the command a report names, and closes the task only then (GUIDE, "Verify, do not relay").
- CTX-5: The pile reaches the model one line per task. A full brief is read with `TaskGet`, on demand.

## Files
| Path | Create or change | Holds |
|---|---|---|
| `mods/puppet-teams-pi/engine/{index,tools}.ts` | Create | `digest()`, the lead loop, the `agent-teams-report` entry and its renderer; `TeamInbox` (read on demand), `TaskGet`, `reportCapBytes` |
| `mods/puppet-teams-pi/extensions/host-pi.ts` | Create | `appendEntry` and `registerEntryRenderer` for pi |
| `docs/pi/specs/PARITY.md` | Create | The row that says this is stricter than Claude, and why |

## Reuses
- `GUIDE.md` `Verify, do not relay`: the rule this spec makes cheap.
- `pi.appendEntry()`: durable TUI-only content, not sent to the LLM (`docs/extensions.md` in the pi package).

## Tests first
CTX-1, CTX-2, CTX-3, CTX-4, CTX-5. CTX-2: the `tools/engine-check.mjs` rule "Reports reach the model as a digest, never as the full body". CTX-1, CTX-3, CTX-4 and CTX-5 have no test, see Open questions.

## Build
The files listed in Files, already written except `docs/pi/specs/PARITY.md`; this spec records them.

## Done when
`node tools/engine-check.mjs`

## Out of scope
The pile and the claim (SPEC-19-1). The pi binding as a whole (SPEC-19-3).

## Open questions
- Q-1 (Owner: only the owner accepts a row with no test): CTX-1 has no test that the settled report becomes an `agent-teams-report` entry and a mailbox message. Add one, or accept the row untested?
- Q-2 (Owner: only the owner accepts a row with no test): CTX-3 has no test that a report over `reportCapBytes` is cut in the mailbox body and the entry. Add one, or accept the row untested?
- Q-3 (Owner: a method rule needs the owner's choice of check): CTX-4 is a method rule for the coordinator, with no executable check. Which check holds it?
- Q-4 (Owner: only the owner accepts a row with no test): CTX-5 has no test that the pile reaches the model one line per task. Add one, or accept the row untested?
- Q-5 (Lead): `docs/pi/specs/PARITY.md` does not exist yet. Keep it in this spec, or move it to its own?
- Q-6 (Owner: it changes the method, L-1): CTX-3 is the intended behaviour, but the code does not hold it. `mods/puppet-teams-pi/engine/index.ts:166` writes the uncapped body to the transcript entry; `mods/puppet-teams-pi/engine/tools.ts:334-335` appends the uncapped report and, in `--print` mode, returns the capped report in `SpawnTeammate`'s tool result. May headless mode carry the capped report into the coordinator's context?
