# SPEC-19-1: The agent-teams engine

Status: Draft
Rests on: ../../requests/REQ-19-puppeteering-on-pi-and-omp.md

## Summary

An engine that supplies what a platform without agent teams is missing — the shared pile, the mailboxes, one child agent per role — behind a tool surface that keeps the Claude Code names. It imports no harness package, so it can be published on its own (REQ-19 U1). The host binding is SPEC-19-3.

Last change: 2026-12-10, review fixes: Reuses, and one open question per untested clause

One spec is one agent run: at most 80 lines, 3 files and one done command. Too big: split it into another spec, never add context. A spec decides nothing new.

## Rows

- ENG-1: `mods/puppet-teams-pi/engine/` holds the pile (`store.ts`), the mailboxes (`mailbox.ts`), the team layout (`team.ts`), the child agent (`teammate.ts`), the tool surface (`tools.ts`) and the two loops (`index.ts`). None of these files imports a harness package; `node tools/engine-check.mjs` fails if one does.
- ENG-3: The tool surface is `TaskCreate`, `TaskGet`, `TaskList`, `TaskUpdate`, `SendMessage`, `SpawnTeammate`, `TeamInbox`, `TeamStatus`, `DelegateTasks`, with hand-written JSON Schema, so any host that validates JSON Schema can register it.
- ENG-4: A claim is one decision under one lock: read, check pending and owner, write. `node --test mods/puppet-teams-pi/tests/store.test.ts` fails if two concurrent claims both win.
- ENG-5: A teammate is one `--mode rpc` child of the same binary the coordinator runs, stopped by pid only: SIGTERM, then the process tree. Nothing kills by name (ENG-3 of `tools/engine-check.mjs`).
- ENG-6: The engine's teammate half claims the lowest free task for its role after it has been briefed, marks it in progress, and on `agent_settled` writes one report carrying the task id.

## Files
| Path | Create or change | Holds |
|---|---|---|
| `mods/puppet-teams-pi/engine/types.ts` | Create | `EngineHost`, `EngineConfig`, the tool and result types, teammate env names |
| `mods/puppet-teams-pi/engine/{store,mailbox,team,teammate,tools,index}.ts` | Create | The engine, with no harness import |
| `mods/puppet-teams-pi/tests/store.test.ts` | Create | Eight unit checks, each naming the failure it replays |

## Reuses
Nothing to reuse: the engine is new; the community package `pi-agent-teams` does not fit (REQ-19, The problem behind it, point 2).

## Tests first
ENG-1, ENG-3, ENG-4, ENG-5, ENG-6, in existing checks. ENG-1: the `tools/engine-check.mjs` rule "The engine imports no harness package". ENG-3: the `tools/engine-check.mjs` rule "The tool surface is the Claude parity set". ENG-4: `store.test.ts` "only one of two concurrent claims wins". ENG-5: the `tools/engine-check.mjs` rule "Nothing kills a process by name"; the rpc spawn has no test, see Open questions. ENG-6: `store.test.ts` "role-scoped claim skips tasks of other roles"; the report on `agent_settled` has no test, see Open questions.

## Build
The engine files listed in Files, already written; this spec records them.

## Done when
`node --test mods/puppet-teams-pi/tests/store.test.ts`

## Out of scope
The pi binding and `tools/engine-check.mjs` (SPEC-19-3). The report digest (SPEC-19-2). omp, not verified.

## Open questions
- Q-1 (Owner: only the owner accepts a row with no test): ENG-5 has no test that a teammate is spawned as a `--mode rpc` child of the coordinator's binary. Add one, or accept the row untested?
- Q-2 (Owner: only the owner accepts a row with no test): ENG-6 has no test that a settled teammate writes one report carrying the task id. Add one, or accept the row untested?
- Q-3 (Owner: only the owner accepts a row with no test): ENG-6 has no test that a teammate claims the lowest free task for its role. Add one, or accept the clause untested?
- Q-4 (Owner: only the owner accepts a row with no test): ENG-6 has no test that a teammate claims only after it has been briefed. Add one, or accept the clause untested?
- Q-5 (Owner: only the owner accepts a row with no test): ENG-6 has no test that a claim marks the task in progress. Add one, or accept the clause untested?
- Q-6 (Owner: only the owner accepts a row with no test): ENG-5 has no test that a teammate is stopped with SIGTERM, then the process tree. Add one, or accept the clause untested?
- Q-7 (Owner: only the owner accepts a row with no test): ENG-3 has no test for "hand-written JSON Schema"; the `tools/engine-check.mjs` rule "The tool surface is the Claude parity set" checks only that the nine names are registered. Add one, or accept the clause untested?
