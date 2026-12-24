# REQ-49: The tests run on every pull request

Status: Accepted

## Summary
Augur's tests run only on the machine of whoever changes it. A workflow runs them on every pull request, on Windows and on Linux, so a failure shows before the change reaches `develop`.

Last change: 2026-12-24, accepted by the owner
## Who asked and when
The owner, 2026-12-24, after a red run in another repository led to the finding that this one runs no tests on a pull request.

## What they said
> "Si" (to "¿Agrego un CI que corra las pruebas en cada PR?", with its cost: a wait before each merge, and Linux failures nobody sees today.)

## The problem behind it
`.github/workflows/` holds only `release.yml`, which runs no tests. A pull request shows no result, and Linux is never tried although users install Augur there.

## Must be true
- `.github/workflows/ci.yml` runs on `pull_request`, whatever the base branch.
- It has one job on a matrix of `ubuntu-latest` and `windows-latest`; a failure on one does not cancel the other.
- The job uses Node 22, as `release.yml` does, and runs two commands: the tests of `plugins/augur/hooks`, `plugins/augur/agents` and `tools`, and `node tools/lessons-check.mjs`.
- It installs no packages: the tests use only what Node ships.
- Its token can only read the repository's contents.

## Check
On the pull request of this change, `gh pr checks` shows both systems as `pass`. With one test broken on purpose, both show `fail`; that commit is then taken off the branch.

## Out of scope
- Making the check required on `develop`: a repository setting, and the owner's to choose.
- The Version Packages pull request. GitHub holds the runs of a pull request opened with `GITHUB_TOKEN` until someone with write access presses "Approve workflows to run".
- Scriptorium's document checks, which run at each commit on the machine that writes it.

## Files
Short path: `docs/requests/REQ-49-tests-on-pull-requests.md`
Short path: `.github/workflows/ci.yml`
Short path: `.changeset/tests-on-pull-requests.md`
Short path: `.augur/scriba.md`
