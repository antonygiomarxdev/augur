---
name: scriba-opencode
description: Use from augur:work when the project's scriba is opencode (.augur/config.json "scriba": "opencode") - how to run one headless opencode round, read its cost and tell when it failed.
---

# Scriba: opencode

opencode has a headless mode, `opencode run`, that takes one message, edits the files and exits.

The opencode-go models (the latest DeepSeek Flash) need the opencode-go provider configured in this opencode install. On 2026-12-18 a plain `opencode` install had only the free `opencode/*` models, even with `OPENCODE_API_KEY` set: `provider.no-route: Model unavailable: opencode-go/deepseek-v4.1-flash`. Until `opencode models | grep opencode-go` lists the model, use `augur:scriba-pi`.

## One round

From the repo root:

```
opencode run --format json --auto --archived [-m <provider>/<model>] "$(cat <prompt file>)" < /dev/null > <round>.jsonl 2> <round>.err
```

- `< /dev/null` closes stdin, so the round never waits on input.
- `--auto` approves the edits it needs without asking; without it a headless round can stop on a permission.
- `--archived` keeps the run out of the owner's session list.
- `-m` comes from `.augur/config.json` `"model"`; `opencode models` lists what is available. Without it opencode uses its own default.

## Read the result

- Each step ends with a `step_finish` event whose `part` holds `cost` and `tokens`; sum `cost` over them, for the run log line in `.augur/scriba.md`. A free model reports 0.
- Failed before writing: no `tool_use` event in `<round>.jsonl`, and `<round>.err` says why.

## Not installed

`opencode --version` fails: opencode cannot start, and the piece stops. The lead brings it to the owner, as `augur:work` says in "When the scriba fails".
