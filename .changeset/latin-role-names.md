---
"augur": minor
---

Roles carry Latin names. Agents: `augur:reviewer` is now `augur:censor`, `memoria:judge` is `memoria:iudex`, `memoria:reflector` is `memoria:annalis`. Skills: `augur:writer-pi` and `augur:writer-opencode` are `augur:scriba-pi` and `augur:scriba-opencode`. In `.augur/config.json` the key `writer` is now `scriba`, and the run log `.augur/writer.md` is `.augur/scriba.md`; the old key and log are still read. Upgrade: rename the key and the log file, and call the agents by their new names.
