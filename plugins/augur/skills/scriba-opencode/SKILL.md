---
name: scriba-opencode
description: Use from augur:work when the project's scriba is opencode (.augur/config.json "scriba": "opencode") - how to run one headless opencode round, read its cost and tell when it failed.
---

# Scriba: opencode

opencode has a headless mode, `opencode run`, that takes one message, edits the files and exits.

The opencode-go models (the latest DeepSeek Flash) need the opencode-go provider configured in this opencode install. On 2026-12-18 a plain `opencode` install had only the free `opencode/*` models, even with `OPENCODE_API_KEY` set: `provider.no-route: Model unavailable: opencode-go/deepseek-v4.1-flash`. Until `opencode --standalone models`, run with the variables of the round below, lists the model, this scriba cannot run the project's model (`augur:work`, "When the scriba fails").

## One round

From the repo root:

```
env OPENCODE_CONFIG_DIR="$(mktemp -d)" OPENCODE_DISABLE_PROJECT_CONFIG=1 OPENCODE_DISABLE_CLAUDE_CODE=1 \
  OPENCODE_CONFIG_CONTENT='{"permissions":[{"action":"skill","resource":"*","effect":"deny"}]}' \
  opencode --standalone run --format json --auto --archived [-m <provider>/<model>] "$(cat <prompt file>)" < /dev/null > <round>.jsonl 2> <round>.err
```

- The variables and `--standalone` run it bare: an empty config folder, no project configuration, no `.claude`, and every skill denied, so no plugin, MCP server or skill of the owner's loads. `--standalone` starts a private server that reads them, instead of the background service. A provider that is only in the owner's `opencode.json` does not load either. That file may hold keys: do not read or copy it. When the project's model needs such a provider, the round cannot run bare, which is a scriba that fails (`augur:work`, "When the scriba fails"). Checked with opencode 2.6.3 on 2026-12-24.
- `< /dev/null` closes stdin, so the round never waits on input.
- `--auto` approves the edits it needs without asking; without it a headless round can stop on a permission.
- `--archived` keeps the run out of the owner's session list.
- `-m` comes from `.augur/config.json` `"model"`; `opencode --standalone models`, with the same variables, lists what is available. Without it opencode uses its own default.

## Read the result

- Each step ends with a `step_finish` event whose `part` holds `cost` and `tokens`; sum `cost` over them, for the run log line in `.augur/scriba.md`. A free model reports 0.
- Failed before writing: no `tool_use` event in `<round>.jsonl`, and `<round>.err` says why.

## Not installed

`opencode --version` fails: opencode cannot start, and the piece stops. The lead brings it to the owner, as `augur:work` says in "When the scriba fails".
