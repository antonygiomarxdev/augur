---
"augur": minor
---

Roles carry Latin names. Agents: `augur:reviewer` is now `augur:censor`, `memoria:judge` is `memoria:iudex`, `memoria:reflector` is `memoria:annalis`. Skills: `augur:writer-pi` and `augur:writer-opencode` are `augur:scriba-pi` and `augur:scriba-opencode`. In `.augur/config.json` the key `writer` is now `scriba`, and the run log `.augur/writer.md` is `.augur/scriba.md`; the old key and log are read only when the new ones are missing. Upgrade: rename the key and the log file, rename any project scriba skill folder `.claude/skills/writer-<name>/` to `.claude/skills/scriba-<name>/` (the old folder no longer resolves), and call the agents and skills by their new names.
