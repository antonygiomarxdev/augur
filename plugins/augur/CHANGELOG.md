# puppet-teams

## 2.6.0

### Minor Changes

- 8b0a04f: In a project with Scriptorium, `augur:brief` steps aside for `scriptorium:request` and its chain, so the owner approves once. The reminder added to each work prompt is removed (REQ-47).
- eed1afc: A gap in an approved spec or brief stops the piece: `augur:auriga` reports `GAP` and changes nothing, and nobody writes code for it until the owner approves the corrected text. A new read-only agent, `augur:lector`, reads every piece against its spec once the check passes, and finds what tests written by the same hand cannot (REQ-48).
- 3ed2f4d: A scriba that does not start stops the piece: the lead tells the owner the error and the choices, and writes code only where the owner set `"leadWrites": true`. The auriga starts with the scriba's skill in its context, so it no longer reads an old copy (REQ-51).

### Patch Changes

- 59731a5: The rules say what to do when a project has Scriptorium but its skills are not installed: say so and use the brief. `augur:work` names the approved spec beside the brief (REQ-47).
- 7a56120: `augur:lector` is pinned to `claude-sonnet-5-6`. The alias `sonnet` can give an older Sonnet, and with 5.5 the lector named a gap built in silence in 1 of 21 readings, against 10 of 12 with 5.6 (REQ-48). Not tested on Bedrock, Google Cloud or Foundry, where that id may not exist.
- c6d8c63: `augur:work` defines a minor open case once: the owner would not meet it in normal use, and no way to build it loses or exposes data or costs money. Only a minor case is settled by the lead, as one more row in the auriga's prompt; everything else goes to the owner (REQ-48).
- e2628cf: `augur:scriba-pi` finds `opencode-console` in its install folder when it is not on the `PATH` (REQ-46).
- 0fdac5e: The guide says to add nothing to `develop` while a release pull request is open (REQ-43).
- d6ef286: Where the owner already set `"leadWrites": true`, the rules and `augur:work` agree: the lead writes and says so. The auriga follows the scriba skill in its context, so a project's own skill wins (REQ-51).
- b6da0e8: In `augur:work`, the rounds that fix what the lector found count toward the limit of 3 (REQ-48).

## 2.5.0

### Minor Changes

- 3290ff4: New skill `augur:agents`: lists the session's agents with their task, age, status and the state of their PR, marks only those whose work is finished, and retires an agent only after the owner says yes (REQ-44).

## 2.4.0

### Minor Changes

- eacfd9b: With `"flow": "gitflow"` in `.augur/config.json`, `merge-gate` allows merging a PR whose base is not main and denies a merge into main, a merge whose base it cannot read, and a push to main; trunk stays the default (REQ-43).

### Patch Changes

- c720bfd: In gitflow, `merge-gate` reads the PR from the API form `pulls/N/merge`, from `--repo`, and from the MCP merge tools before it allows a merge; the release workflow no longer opens a version PR on `main` when changesets are pending (REQ-43).
- f2976fa: In gitflow, `merge-gate` denies a command that merges more than one PR, so a chained merge cannot hide a merge into main (REQ-43).

## 2.3.0

### Minor Changes

- 946416c: A PreToolUse hook on Bash refuses commands that kill a process by name in a project with `.augur/config.json`; `AUGUR_KILL_BY_NAME=1` turns it off (REQ-41).
- 695d14d: A PreToolUse hook refuses code writes by the lead in a project with `.augur/config.json` and tells it to delegate to `augur:auriga`; `leadWrites: true` or `AUGUR_LEAD_WRITES=1` turns it off (REQ-40, RC-6).

## 2.2.0

### Minor Changes

- 9fc1079: A PostToolUseFailure hook reminds the lead to report an unexpected failed Bash command with an "Augur:" line (issue 48, REQ-37).

### Patch Changes

- 649dd43: The auriga treats a hook refusal as a stop and reports it (issue 26, REQ-38).

## 2.1.1

### Patch Changes

- b64b98c: `augur:work` step 8 points at `/scriptorium:feedback` (Scriptorium 0.17.0 and later) for a failed or asked scriba run, and keeps the by-hand row for older versions.

## 2.1.0

### Minor Changes

- 4bec925: The specula plugin (the band and the office page) is removed, so Augur is three plugins: augur, cohors and memoria. If you installed it, run `/plugin uninstall specula@augur`.

### Patch Changes

- 4972c4b: `augur:scriba-pi` gives the token command as a guideline: each user sets it up for their own OS and install, and no path is named.

## 2.0.0

### Major Changes

- 16f1a6f: Rename puppet-teams to Augur. One session works and pi writes; teams are opt-in. New skills brief, work and team; the agent-teams skill, the tester agent and the TeammateIdle hook are removed. The prompt hook recalls the flow and asks for an Augur: line when a step fails or does not fit. Old installs: uninstall puppet-teams@puppeteering and puppet-monitor@puppeteering, remove the puppeteering marketplace, then add this repo and install augur@augur.

### Minor Changes

- f27af7e: Roles carry Latin names. Agents: `augur:reviewer` is now `augur:censor`, `memoria:judge` is `memoria:iudex`, `memoria:reflector` is `memoria:annalis`. Skills: `augur:writer-pi` and `augur:writer-opencode` are `augur:scriba-pi` and `augur:scriba-opencode`. In `.augur/config.json` the key `writer` is now `scriba`, and the run log `.augur/writer.md` is `.augur/scriba.md`; the old key and log are read only when the new ones are missing. Upgrade: rename the key and the log file, rename any project scriba skill folder `.claude/skills/writer-<name>/` to `.claude/skills/scriba-<name>/` (the old folder no longer resolves), and call the agents and skills by their new names.
- c055c8c: The lead delegates each piece to a new `augur:auriga` Sonnet subagent that drives a bare headless writer (pi with stdin closed, no extensions, the opencode-go key from `opencode-console token`) on the latest DeepSeek Flash. Agent teams only when workers must talk.
- 597e192: `augur:work` hands the writer one small spec, one prompt per file, and a spec that does not fit one run is split in Scriptorium, not padded in the prompt. `.augur/writer.md` becomes the run log: one line per writer run with the spec id, review rounds and whether the writer asked instead of finishing; with Scriptorium a failed or asked run also gets a row in `docs/metrics/rework.md`.
- 3b42206: The writer is the project's choice. `augur:work` is a guide any headless coding CLI can meet; new skills `augur:writer-pi` and `augur:writer-opencode` say how to run one round of each, and a project adds its own as a `writer-<name>` project skill. Each project keeps its writer, model and merge setting in `.augur/config.json`, and what worked in `.augur/writer.md`. The merge gate reads `.augur/config.json`, and still reads `.puppeteering/config.json` when the new file does not exist.

### Patch Changes

- 99ca827: In a project that uses Scriptorium, `augur:brief` saves the brief as a request (REQ), with its criteria, check and scope as sections; the small specs come after.
- 7278d51: When Augur itself fails, the session drafts a field report for the Augur repo and publishes it once the owner says yes.
- 089bbcf: The merge gate reads the merge setting from the remote default branch, not the working tree: a stale checkout no longer blocks an auto merge, and a branch cannot set auto for itself.
- 96e70a2: `augur:brief` keeps a brief to one screen, with each criterion one line that passes or fails on its own. `augur:writer-pi` sends one file per prompt, since long multi-file prompts can hang, and judges a round by the file, not the exit code.

## 0.5.0

### Minor Changes

- 077d1e5: The learning loop: a rule change is probed blind (tools/probe-blind.mjs, the judge agent, the probe skill) before it is adopted, and every pile ends with a reflector that writes at most one observed lesson (REQ-17). Merging is the owner's choice per project: `.puppeteering/config.json` with `"merge": "owner"` (the default) or `"auto"`, enforced by a PreToolUse hook; the reviewer ends with a merge recommendation (REQ-18).
- 3796217: The merge gate is a coarse word rule instead of a shell parser: under owner it denies a command that holds push with main or master, or merge with gh or pulls, in any form, and asks for a command that only mentions them to be rewritten. The README says what it cannot see and how to turn on GitHub branch protection, the real gate.

### Patch Changes

- b39a0fd: The README names the classic protection button and the status-check option as GitHub shows them, and says private repositories need a paid plan for branch protection.
- 56c6e3d: The README's branch-protection steps are accurate for GitHub: the agents need their own account or app, rulesets keep the bypass list empty, classic rules turn on "Do not allow bypassing", and auto uses required status checks.
- 2564ba1: The merge gate also catches a push to main or master wrapped in bash -c, a subshell, backticks or a redirection, and no longer denies a push whose later line or comment names main.
- fd446c0: The merge gate reads command substitution inside double quotes and process substitution, scans in linear time, and denies a command too long or nested too deep to read instead of letting it through.
- 64d8867: The merge gate splits shell text the way the shell does: a quoted # or a quoted option value no longer hides a push to main, and only text a shell runs (bash -c, eval) is read again as commands.

## 0.4.0

### Minor Changes

- edbc1b3: Add tester and reviewer agents
