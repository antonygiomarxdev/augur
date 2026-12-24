# Glossary

One word per thing. A check fails when an `Avoid` word appears in a document under `docs/`.

| Term | Meaning | Avoid |
|---|---|---|
| Session | The Claude Code session the owner talks to, also called the lead: refines the brief with the owner, delegates each piece to an auriga, reruns the check and commits. When a team runs it also leads it (the platform calls that the team lead) | manager, boss |
| Auriga | A Sonnet subagent (`augur:auriga`) that drives the scriba for one piece, runs the check and reports. It does not commit. Latin: charioteer | driver, minion |
| Teammate | A generic session that owns one piece end to end, only in an agent team (cohors), which runs only when milites must talk. It has no fixed role. Also called a miles (Latin: soldier; plural milites) | worker, minion |
| Scriba | The headless coding CLI that writes the code (pi, opencode or another), driven by an auriga. Skills `augur:scriba-pi`, `augur:scriba-opencode`. Latin: scribe; plural scribae | writer |
| Lector | The fresh agent (`augur:lector`) that reads a built piece against its approved spec or brief and lists what the code chose or missed. It edits and runs nothing. Latin: reader | reader agent |
| Gap | A case an approved spec or brief leaves open, two rows that ask for different results, or a name the code does not have, where two builders would differ and the owner would notice. It stops the piece | loophole |
| Censor | The fresh agent (`augur:censor`) that reviews a pushed head against the project's documents and gates. Never the author. Latin: the magistrate who assessed; plural censores | reviewer |
| Iudex | The agent (`memoria:iudex`) that compares two blinded outputs in a probe. Latin: judge | judge |
| Annalis | The agent (`memoria:annalis`) that reads a finished run and writes at most one lesson. Latin: annalist | reflector |
| Owner | The person who agrees the brief with the session and reads what it did | customer |
| Pile | The shared task list of an agent team: one task per independent piece, with its dependencies | backlog, queue |
| Report | What a session or teammate says it did. A claim until a command proves it | status update |
| Plugin | One of the three Claude Code plugins of Augur: augur, cohors, memoria | extension |
