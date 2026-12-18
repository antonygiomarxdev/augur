# REQ-25: the office's files live outside the plugin

Status: Accepted

## Summary
specula writes `office/state-<session>.js` and `office/open-<session>.html` into its own plugin folder. When the plugin is loaded from a repo, that folder is in the repo: a session that once read a state file is shown every rewrite of it, and launchers pile up (229 files). The office page and its session files move to `~/.claude/specula/office/`, with `index.html` copied there when it changed.

Last change: 2026-12-18, accepted by the owner
## Who asked and when
The owner, 2026-12-18, after a session kept showing "Updated plugins\specula\office\state-....js".

## What they said
> "pq sale a cada rato esto?"

> "quita eso" ... "si"

## The problem behind it
The plugin root is the repo when the plugin is loaded with `--plugin-dir` or from a directory marketplace. Writing session files there puts noise in any session that reads them, and leaves files in the working tree (ignored by git, but there).

## What is out of scope
The office page itself and its build.

## Files
Short path: `plugins/specula/hooks/register.tsx`
Short path: `plugins/specula/hooks/office.test.tsx`
Short path: `plugins/specula/README.md`
Short path: `plugins/specula/CHANGELOG.md`
Short path: `docs/requests/REQ-25-specula-state-home.md`
