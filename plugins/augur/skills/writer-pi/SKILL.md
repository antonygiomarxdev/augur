---
name: writer-pi
description: Use from augur:work when the project's writer is pi (.augur/config.json "writer": "pi") - how to run one headless pi round, read its cost and tell when it failed.
---

# Writer: pi

pi is a minimal coding CLI: a short system prompt and few tools, so little context is spent on anything but the task. Keep it close to its factory configuration: no project extensions.

## One round

From the repo root:

```
pi -p --no-session --mode json [--model <provider>/<model>] "$(cat <prompt file>)" > <round>.jsonl 2> <round>.err
```

`--model` comes from `.augur/config.json` `"model"`; without it pi uses its own default (`defaultProvider` and `defaultModel` in `~/.pi/agent/settings.json`).

## Size the prompt

One file per prompt. A long prompt that edits several files can hang: pi writes nothing or exits 124 on the timeout. Several one-file prompts run in parallel do finish.

## Read the result

- Judge by the file, not the exit code: pi often writes the file even when the process does not exit. Read the diff before you call a round failed.
- Cost: sum `usage.cost.total` on the `message_end` events, for the run log line in `.augur/writer.md`.
- Failed before writing: `<round>.jsonl` holds only the `session` line, and `<round>.err` says why. `No API key found` or `No models available` means pi is not logged in: tell the owner to run `pi` and `/login`; it is not a code failure.

## Not installed

`pi --version` fails: the project picks another writer, or the session writes.
