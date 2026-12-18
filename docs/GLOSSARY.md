# Glossary

One word per thing. A check fails when an `Avoid` word appears in a document under `docs/`.

| Term | Meaning | Avoid |
|---|---|---|
| Session | The Claude Code session the owner talks to, also called the lead: refines the brief with the owner, delegates each piece to an auriga, reruns the check and commits. When a team runs it also leads it (the platform calls that the team lead) | manager, boss |
| Auriga | A Sonnet subagent (`augur:auriga`) that drives the writer for one piece, runs the check and reports. It does not commit | worker, minion |
| Teammate | A generic session that owns one piece end to end, only in an agent team (cohors), which runs only when workers must talk. It has no fixed role | worker, minion |
| Owner | The person who agrees the brief with the session and reads what it did | customer |
| Pile | The shared task list of an agent team: one task per independent piece, with its dependencies | backlog, queue |
| Report | What a session or teammate says it did. A claim until a command proves it | status update |
| Plugin | One of the four Claude Code plugins of Augur: augur, cohors, memoria, specula | extension |
