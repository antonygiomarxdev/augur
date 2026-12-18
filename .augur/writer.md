# Writer log

One line per writer run, newest first: date | spec | writer and model | rounds, cost, time | review rounds | asked: yes/no/unsure | result. Lines before 2026-12-18's format change keep the old shape.

2026-12-18 | opencode opencode/deepseek-v4.1-flash-free | merge gate reads .augur/config.json, 2 files (REQ-24) | 1 round, $0, 51 s | ok, 24 tests pass
2026-12-18 | pi (default model, opencode-go/deepseek-v4.1-flash) | same task | 0 rounds, 3 s | failed: "No API key found", pi not logged in (~/.pi/agent/auth.json empty)
