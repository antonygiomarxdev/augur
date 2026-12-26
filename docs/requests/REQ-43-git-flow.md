# REQ-43: Git flow, adopted here and optional for users

Status: Accepted

## Summary
`main` moves on every merged change, so installers receive code the owner did not choose to publish. This repo adopts git flow: work integrates into `develop`, and `main` moves only when the owner merges a release. For other projects it is an option: `"flow": "gitflow"` in `.augur/config.json`, `"trunk"` by default.

Last change: 2026-12-20, accepted by the owner
## Who asked and when
The owner, 2026-12-20, asked "Estamos siguiendo git flow?" and then: "Deberíamos implementarlo ... debería ser opcional pero nosotros si lo implementamos". Approved the brief and its three decisions: "Dale, lo veo bien".

## What they said
> "Deberíamos implementarlo, de hecho pensé que esto definía usar gitflow, debería ser opcional pero nosotros si lo implementamos"
> "Dale, lo veo bien" (the default branch stays `main`; merges to `develop` are auto, merges to `main` are the owner's; a hotfix is documented only.)

## The problem behind it
Installers read `main`. Today that is whatever was merged last. The owner wants a point where they decide what is published.

## Must be true
- A `develop` branch exists. Feature, fix and docs branches start from it and their PRs target it. The GitHub default branch stays `main`.
- With `"flow": "gitflow"` and `"merge": "auto"`, `merge-gate` allows merging a PR whose base is not `main` or `master`, and denies a merge into `main`, a merge it cannot read the base of (the API form with no PR number, the MCP form with no PR number, owner or repo, or a lookup that gives no base; corrected by REQ-53), and a push to `main`; the PR is found from `gh pr merge N`, from the API form `pulls/N/merge`, and from the input of the MCP merge tools; a command with more than one merge is denied, because the hook judges one PR. With `"flow"` missing or `"trunk"` it behaves as before. It reads `flow` where it reads `merge`.
- `release.yml` runs on pushes to `develop` and `main`. On `develop` it opens the "Version Packages" PR against `develop` and never publishes. On `main` it publishes the tag and the GitHub release and never opens a version PR: when changesets are pending on `main` it publishes nothing and prints a warning. `.changeset/config.json` has `baseBranch` `develop`.
- This repo's `.augur/config.json` has `"flow": "gitflow"`.
- A hotfix is documented in `GUIDE.md`: branch from `main`, PR to `main`, then bring it back to `develop`.

## Check
`node --test plugins/augur/hooks/*.test.js plugins/augur/agents/*.test.js` prints `fail 0`; `check.ts status` passes. End to end: a change merged into `develop`, the Version Packages PR merged into `develop`, a release PR `develop` to `main` merged by the owner, and the tag and GitHub release published.

Landing: this change reaches `main` once through the old flow with a changeset pending, so the guard skips publishing; `develop` is then created from `main` and the Version Packages PR opens there.

## Out of scope
Automatic hotfix back-merge, the other items of issue 58, `RULES.md`, branch protection (a separate step the owner approves).

## Files
Short path: `docs/requests/REQ-43-git-flow.md`
Short path: `plugins/augur/hooks/merge-gate.js`
Short path: `plugins/augur/hooks/merge-gate.test.js`
Short path: `plugins/augur/hooks/release-workflow.test.js`
Short path: `.github/workflows/release.yml`
Short path: `.changeset/config.json`
Short path: `.augur/config.json`
Short path: `GUIDE.md`
Short path: `.changeset/git-flow.md`
Short path: `.changeset/git-flow-gate-fix.md`
Short path: `.changeset/git-flow-one-merge.md`
Short path: `.changeset/release-window.md`
