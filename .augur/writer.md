# Writer log

One line per writer run, newest first: date | spec | writer and model | rounds, cost, time | review rounds | asked: yes/no/unsure | result. Lines before 2026-12-18's format change keep the old shape.

2026-12-18 | REQ-29 test file | pi claude-haiku-5-5 | 1 round, $0.009, time not measured | 1 (augur:reviewer, PASS) | asked: no | ok, 3 tests, mutant kills them; run alone after the parallel run below
2026-12-18 | REQ-29 test file | pi (default model) | 1 round, $0, 600 s | - | asked: no | failed: exit 124, no output at all, run in parallel with the merge-gate.js run
2026-12-18 | REQ-29 merge-gate.js | pi claude-haiku-5-5 | 1 round, $0.006, time not measured | 1 (augur:reviewer, PASS) | asked: no | ok, 87 tests pass; lead added the one-line lazy git call
2026-12-18 | opencode opencode/deepseek-v4.1-flash-free | merge gate reads .augur/config.json, 2 files (REQ-24) | 1 round, $0, 51 s | ok, 24 tests pass
2026-12-18 | pi (default model, opencode-go/deepseek-v4.1-flash) | same task | 0 rounds, 3 s | failed: "No API key found", pi not logged in (~/.pi/agent/auth.json empty)
