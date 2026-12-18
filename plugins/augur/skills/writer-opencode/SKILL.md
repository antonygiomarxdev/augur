---
name: writer-opencode
description: Use from augur:work when the project's writer is opencode (.augur/config.json "writer": "opencode") - how to run one headless opencode round, read its cost and tell when it failed.
---

# Writer: opencode

opencode has a headless mode, `opencode run`, that takes one message, edits the files and exits.

## One round

From the repo root:

```
opencode run --format json --auto --archived [-m <provider>/<model>] "$(cat <prompt file>)" > <round>.jsonl 2> <round>.err
```

- `--auto` approves the edits it needs without asking; without it a headless round can stop on a permission.
- `--archived` keeps the run out of the owner's session list.
- `-m` comes from `.augur/config.json` `"model"`; `opencode models` lists what is available. Without it opencode uses its own default.

## Read the result

- Each step ends with a `step_finish` event whose `part` holds `cost` and `tokens`; sum `cost` over them, for the run log line in `.augur/writer.md`. A free model reports 0.
- Failed before writing: no `tool_use` event in `<round>.jsonl`, and `<round>.err` says why.

## Not installed

`opencode --version` fails: the project picks another writer, or the session writes.
