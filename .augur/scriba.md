# Scriba log

One line per scriba run, newest first: date | spec | scriba and model | rounds, cost, time | review rounds | asked: yes/no/unsure | result. Lines before 2026-12-18's format change keep the old shape.

2027-01-01 | REQ-54 worktree hook, tests and texts | pi opencode-go/deepseek-v4.1-flash | 5 rounds (7, 3, 1, 7 and 2 one-file prompts), $0.090, 8 to 132 s each | 2 (augur:lector, 4 findings; augur:censor, PASS with notes) | asked: no | ok, 211 tests pass
2026-12-26 | REQ-53 texts and tests | pi opencode-go/deepseek-v4.1-flash | 5 rounds (8, 7, 4, 1 and 1 one-file prompts), $0.047, 10 to 42 s each | 3 (augur:lector: 7, 6 and 2 findings) | asked: no (the scriba never asked; one lector choice, the check of a one-line fix, went to the owner) | ok, 197 tests pass
2026-12-24 | REQ-51 texts, hook and tests | pi opencode-go/deepseek-v4.1-flash | 3 rounds (14, 6 and 1 one-file prompts), $0.034, 9 to 35 s each | 2 (augur:lector, 2 findings; augur:censor, FAIL: rows with no test) | asked: no | ok, 195 tests pass
2026-12-24 | REQ-48 minor case | pi opencode-go/deepseek-v4.1-flash | 2 rounds (one file each), $0.003, 13 and 27 s | 1 (augur:censor, FAIL on the text before it) | asked: no | ok, 153 tests pass, 2 mutants killed
2026-12-24 | REQ-48 review fixes | pi opencode-go/deepseek-v4.1-flash | 3 rounds (one file each), $0.004, 17 to 28 s each | 2 (augur:censor FAIL, augur:lector 4 findings) | asked: no | ok, 153 tests pass, 4 mutants killed
2026-12-24 | REQ-48 lector model pin | pi opencode-go/deepseek-v4.1-flash | 2 rounds, $0.003, 27 and 19 s | 0 | asked: no | ok, 153 tests pass
2026-12-24 | REQ-48 texts and tests | pi opencode-go/deepseek-v4.1-flash | 1 round (12 one-file prompts), $0.033, 12 to 60 s each | 0 | asked: no | ok, 153 tests pass
2026-12-24 | REQ-49 ci.yml | pi opencode-go/deepseek-v4.1-flash | 1 round, $0.001, 31 s | 0 | asked: no | ok, 186 tests pass
2026-12-23 | REQ-47 texts | pi opencode-go/deepseek-v4.1-flash | 3 rounds (15 one-file prompts), $0.018, 9 to 31 s each | 1 (augur:censor, FAIL: a fallback missing in RULES.md) | asked: no | ok; the auriga found a GUIDE row the spec had missed
2026-12-23 | REQ-47 hooks and tests | pi opencode-go/deepseek-v4.1-flash | 1 round, $0.003, 40 s | 0 | asked: no | ok, 147 tests pass
2026-12-18 | REQ-29 test file | pi claude-haiku-5-5 | 1 round, $0.009, time not measured | 1 (augur:censor, PASS) | asked: no | ok, 3 tests, mutant kills them; run alone after the parallel run below
2026-12-18 | REQ-29 test file | pi (default model) | 1 round, $0, 600 s | - | asked: no | failed: exit 124, no output at all, run in parallel with the merge-gate.js run
2026-12-18 | REQ-29 merge-gate.js | pi claude-haiku-5-5 | 1 round, $0.006, time not measured | 1 (augur:censor, PASS) | asked: no | ok, 87 tests pass; lead added the one-line lazy git call
2026-12-18 | opencode opencode/deepseek-v4.1-flash-free | merge gate reads .augur/config.json, 2 files (REQ-24) | 1 round, $0, 51 s | ok, 24 tests pass
2026-12-18 | pi (default model, opencode-go/deepseek-v4.1-flash) | same task | 0 rounds, 3 s | failed: "No API key found", pi not logged in (~/.pi/agent/auth.json empty)
