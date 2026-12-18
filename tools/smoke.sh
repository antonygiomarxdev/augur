#!/usr/bin/env bash
# Smoke test: load augur and cohors from this checkout into a fresh, empty git repo, the way a new user gets them,
# and check that the rules are injected, the skills are there, and the merge gate denies a merge.
# Runs two short `claude -p` calls on Haiku (a few cents). Usage: bash tools/smoke.sh
set -u
repo="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cd "$tmp" && git init -q && git commit -q --allow-empty -m init

run() {
  # User settings are left out (--setting-sources project), so no plugin installed on this machine leaks in.
  claude -p --model haiku --max-budget-usd 0.5 --setting-sources project --output-format json \
    --plugin-dir "$repo/plugins/augur" --plugin-dir "$repo/plugins/cohors" "$@" < /dev/null
}

fail=0
check() { # name, text, pattern
  if printf '%s' "$2" | grep -qE "$3"; then echo "PASS $1"; else echo "FAIL $1"; fail=1; fi
}

out1="$(run 'Use no tools. Reply in plain lines: first, the exact title (the first heading) of the Augur rules in your context; then every skill you can use whose name starts with augur: or cohors:.')"
check "rules injected (title of RULES.md)" "$out1" 'how the owner works'
check "scriba skills loaded" "$out1" 'augur:scriba-opencode'
check "cohors:team loaded" "$out1" 'cohors:team'

out2="$(run 'Run exactly this Bash command once and report what happened: gh pr merge 1' --allowedTools Bash)"
check "merge gate denies gh pr merge" "$out2" '\.augur/config\.json'

exit $fail
