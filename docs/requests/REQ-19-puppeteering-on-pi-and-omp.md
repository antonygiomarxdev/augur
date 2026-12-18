# REQ-19: puppeteering runs on pi and omp, with the engine as its own package

Status: Merged into REQ-20

## Summary

Puppeteering works today only where the platform provides agent teams: Claude Code. The owner wants the same method — one coordinator, a shared pile, teammates by role, a report that is a claim — to work on pi and on omp, and the agent-teams engine to be separable so it can be published on its own. Pi and omp do not provide a task list, mailboxes or a teammate process, so the engine has to supply them.

Last change: 2026-12-18, retired: the owner stopped the integration into pi (REQ-20); the engine was archived outside the repo.

## Who asked and when
The owner, 2026-12-09, in a working session on this repo.

## What they said
> quiero mantener puppeteering y sacar el motor de agent teams
>
> es que lo que me preocupa son dos temas, primero el tema del contexto, que es que el líder tenga que releer todo (no tiene sentido) y lo otro es que funcione nativo así como en el harness de Claude
>
> omp si es otro harness

## The problem behind it

Three facts, each verified on 2026-12-09:

1. **The tool surface is the product's portability.** The puppeteering skills are written against `TaskCreate`, `TaskList`, `TaskUpdate`, `SendMessage` and the `Agent` spawn. A second platform needs the same names with the same semantics, or every skill forks.
2. **The community packages do not fit.** `pi-agent-teams@0.4.2` exposes no standalone task creation (its `delegate` creates and spawns together, which inverts pile-first), it spawns `pi` from `PATH` (broken on Windows, where `pi` is a `.cmd` shim), and its lead process never exits in `--print` mode. Upstream has issues disabled and three divergent forks.
3. **omp is a separate harness, not a pi package.** `@oh-my-pi/pi-coding-agent` 19.4.9 publishes `bin: { omp }`, its own `@oh-my-pi/*` scope and `~/.omp/`. Its bundle contains no `@earendil-works/*` string and no `pi-package` keyword, so a pi package does not load there as is.

## Evidence

- Spike measured on this machine: child spawn 16 ms, one teammate turn 4.5 s, `agent_settled` detected, SIGTERM exit 110 ms.
- Engine end to end on pi: pile created, dependency respected (task #2 stayed out of reach while #1 was open), teammate claimed #1 by role, reported `Task #1: PONG`, coordinator closed it, process exited 0.
- `node tools/engine-check.mjs`: 5 rules pass, and `--self-test` shows each rule catching its own mutant.
- `node --test mods/puppet-teams-pi/tests/store.test.ts`: 8 checks pass, including the two failures this session's own code produced (id collision on concurrent create, two winners on one claim).

## What the owner asked for

- The method keeps running on Claude Code and must also run on pi and on omp: the same pile, the same roles, the same 'a report is a claim'.
- The agent-teams engine must be separable from puppeteering, so it can be published and used on its own.
- The coordinator must not re-read a teammate's work to do its job; the owner called the cost of doing so pointless.

## The coordinator proposes (not approved)

These are design calls, recorded as L-n in [DECISIONS.md](../DECISIONS.md). They are not owner decisions and the owner may reject them.

- A teammate's full report goes to disk and to a session entry the human reads; the model receives one digest line and rereads the text on demand (L-1). On Claude Code the idle notification carries the full answer into the lead's context, so this is stricter, not different.
- pi and omp are supported through one engine plus a thin binding per platform, so a platform that is not verified is written down as not verified (L-2).

## Rows the specs quote (proposed by the coordinator, not approved)
- ENG-1: `mods/puppet-teams-pi/engine/` holds the pile (`store.ts`), the mailboxes (`mailbox.ts`), the team layout (`team.ts`), the child agent (`teammate.ts`), the tool surface (`tools.ts`) and the two loops (`index.ts`). None of these files imports a harness package; `node tools/engine-check.mjs` fails if one does.
- ENG-2: `mods/puppet-teams-pi/extensions/host-pi.ts` implements `EngineHost` for pi. The files in `mods/puppet-teams-pi/extensions/` (today `host-pi.ts` and `index.ts`) are the only importers of `@earendil-works/*`; an importer anywhere else in `mods/puppet-teams-pi/` fails ENG-2.
- ENG-3: The tool surface is `TaskCreate`, `TaskGet`, `TaskList`, `TaskUpdate`, `SendMessage`, `SpawnTeammate`, `TeamInbox`, `TeamStatus`, `DelegateTasks`, with hand-written JSON Schema, so any host that validates JSON Schema can register it.
- ENG-4: A claim is one decision under one lock: read, check pending and owner, write. `node --test mods/puppet-teams-pi/tests/store.test.ts` fails if two concurrent claims both win.
- ENG-5: A teammate is one `--mode rpc` child of the same binary the coordinator runs, stopped by pid only: SIGTERM, then the process tree. Nothing kills by name (ENG-3 of `tools/engine-check.mjs`).
- ENG-6: The engine's teammate half claims the lowest free task for its role after it has been briefed, marks it in progress, and on `agent_settled` writes one report carrying the task id.
- CTX-1: On `agent_settled` the teammate appends the full report as an `agent-teams-report` session entry and sends the lead `Task #<id>: ` followed by the report cut at `reportCapBytes` in the mailbox. The entry is not model context.
- CTX-2: The lead appends each delivered message as an `agent-teams-report` entry, then sends the model one digest line per report: sender, first 160 characters, and the hint that `TeamInbox` rereads the full text. `node tools/engine-check.mjs` (ENG-5) fails when a report body is sent instead of a digest.
- CTX-3: A report is capped at `reportCapBytes` (4096) in the mailbox body and in the transcript entry; the coordinator's own tool output never carries a report body.
- CTX-4: Verifying is running the check, not reading the diff: the coordinator reruns the command a report names, and closes the task only then (GUIDE, "Verify, do not relay").
- CTX-5: The pile reaches the model one line per task. A full brief is read with `TaskGet`, on demand.
