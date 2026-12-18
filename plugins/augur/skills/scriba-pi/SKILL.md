---
name: scriba-pi
description: Use from augur:work when the project's scriba is pi (.augur/config.json "scriba": "pi") - how to run one headless pi round, read its cost and tell when it failed.
---

# Scriba: pi

pi is a minimal coding CLI: a short system prompt and few tools, so little context is spent on anything but the task. Run it bare: no extensions, packages, skills, MCP servers, prompt templates or themes.

## One round

From the repo root:

```
OPENCODE_API_KEY="$(opencode-console token)" env -u XDG_DATA_HOME -u XDG_STATE_HOME \
  timeout 600 pi -p --no-session --mode json -ne -ns --no-mcp --no-prompt-templates --no-themes \
  --model <provider>/<model> "$(cat <prompt file>)" < /dev/null > <round>.jsonl 2> <round>.err
```

Each part is there for a measured reason (2026-12-17 and 18, one-file edits on Windows):

- `< /dev/null` closes stdin. With `-p`, pi reads piped stdin as more input; from a tool shell stdin stays open, and pi waits with no output until the timeout. Without it 11 of 13 rounds hung with exit 124 and an empty log; with it 8 of 8 finished in 10 to 17 s, parallel rounds included.
- `-ne -ns --no-mcp --no-prompt-templates --no-themes` load nothing but the model and pi's own tools, so no extension or package can slow or break the start.
- `OPENCODE_API_KEY` carries the login. With no extension loaded, pi has no other source for the opencode-go key and fails with `No API key found for opencode-go`. `opencode-console token` prints a short-lived token of the owner's OpenCode Console login; never print it or write it to a file.
- The command in the example is a guideline: `opencode-console` may not be on your `PATH`, and where it lives depends on your operating system and how you installed it, so each user sets this up for their own machine — call it by its full path, or put it on `PATH`, or replace the substitution with whatever prints your opencode-go key. Never print the token.
- `env -u XDG_DATA_HOME -u XDG_STATE_HOME`: with those set, pi looked in the wrong folder and failed with `No API key found`.
- `--model` comes from `.augur/config.json` `"model"`: the latest DeepSeek Flash on opencode-go (`pi --list-models | grep -i flash` lists them).

## Size the prompt

One file per prompt: the round stays short and its diff easy to read. Several one-file rounds can run in parallel.

## Read the result

- Judge by the file, not the exit code: pi often writes the file even when the process does not exit. Read the diff before you call a round failed.
- Cost: sum `usage.cost.total` on the `message_end` events, for the run log line in `.augur/scriba.md`.
- Failed before writing: `<round>.jsonl` holds only the `session` line, and `<round>.err` says why. `No API key found` or `No models available` means the key did not reach pi: check that `opencode-console token` prints a token (without printing it) and that the XDG variables are unset; if the token is empty, tell the owner to run `opencode-console login`. It is not a code failure.

## Not installed

`pi --version` fails: the project picks another scriba, or the session writes.
