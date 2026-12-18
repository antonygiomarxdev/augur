# SPEC-19-3: The pi host binding

Status: Draft
Rests on: ../../requests/REQ-19-puppeteering-on-pi-and-omp.md

## Summary

A thin host binding per platform is the only code that knows which platform it is. For pi it implements `EngineHost` and loads the puppeteering adapter; `tools/engine-check.mjs` holds the static rules that keep the engine of SPEC-19-1 free of any harness import.

Last change: 2026-12-10, ENG-2 names every file in extensions/ and the check walks the whole mod

One spec is one agent run: at most 80 lines, 3 files and one done command. Too big: split it into another spec, never add context. A spec decides nothing new.

## Rows

- ENG-2: `mods/puppet-teams-pi/extensions/host-pi.ts` implements `EngineHost` for pi. The files in `mods/puppet-teams-pi/extensions/` (today `host-pi.ts` and `index.ts`) are the only importers of `@earendil-works/*`; an importer anywhere else in `mods/puppet-teams-pi/` fails ENG-2.

## Files
| Path | Create or change | Holds |
|---|---|---|
| `mods/puppet-teams-pi/extensions/{host-pi,index}.ts` | Create | The pi binding and the puppeteering adapter |
| `tools/engine-check.mjs` | Create | The five static rules and their replays |

## Reuses
Nothing to reuse: no pi binding existed before REQ-19; the community package spawns `pi` from PATH, which breaks on Windows (REQ-19, The problem behind it, point 2).

## Tests first
ENG-2, in the `tools/engine-check.mjs` rule "Only the adapter files in extensions/ import a harness package", which walks all of `mods/puppet-teams-pi/`; `node tools/engine-check.mjs --self-test` replays a harness import placed in `engine/` and shows the rule catches it.

## Build
The binding and the check listed in Files, already written; this spec records them.

## Done when
`node tools/engine-check.mjs`

## Out of scope
The engine (SPEC-19-1). A binding for omp, not verified.

## Open questions
None.
