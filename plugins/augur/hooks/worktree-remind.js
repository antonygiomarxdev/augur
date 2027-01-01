#!/usr/bin/env node
// augur: SessionStart hook (REQ-54) that lists linked worktrees whose HEAD is the head commit of a merged PR.
// It only reads: it removes and changes nothing, not even a git index.
// report() keeps its work within an 11 s budget; run()'s timer only covers stdin that never closes. hooks.json allows 15 s.
// Any failure exits 0 with no output: a session must never fail because of this hook.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const RULE = 'Augur: these worktrees have a merged PR. Remove each with `git worktree remove` from another folder; with uncommitted changes (untracked files count) or unpushed commits ask the owner first; for one listed as not checked, look at its git status before removing; removal deletes ignored files too, so ask when they matter; leave one an open session is using; a folder left behind is the owner\'s to delete; never --force, never delete the branch.';
const OPTS = { stdio: ['ignore', 'pipe', 'ignore'], encoding: 'utf8' };
const GIT_TIMEOUT = 5000;
const GH_TIMEOUT = 8000;
const BUDGET = 11000;
const MIN_REMAINING = 500;
const SKIP_BRANCHES = new Set(['refs/heads/main', 'refs/heads/master', 'refs/heads/develop']);

// `git worktree list --porcelain` entries; the first one is the main worktree.
function parseWorktrees(text) {
  const entries = [];
  let cur = null;
  for (const line of String(text || '').split(/\r?\n/)) {
    if (line.startsWith('worktree ')) {
      cur = { path: line.slice('worktree '.length), head: null, branch: null };
      entries.push(cur);
    } else if (cur && line.startsWith('HEAD ')) {
      cur.head = line.slice('HEAD '.length);
    } else if (cur && line.startsWith('branch ')) {
      cur.branch = line.slice('branch '.length);
    }
  }
  return entries;
}

// The context text, or null when silent. Never throws.
function report(cwd, exec = execFileSync, exists = fs.existsSync, now = Date.now) {
  try {
    const started = now();
    const list = exec('git', ['worktree', 'list', '--porcelain'], { ...OPTS, cwd, timeout: GIT_TIMEOUT });
    const entries = parseWorktrees(list);
    const linked = entries.slice(1);
    if (linked.length === 0) return null;

    const raw = exec(
      'gh',
      ['pr', 'list', '--state', 'merged', '--limit', '200', '--json', 'number,headRefOid'],
      { ...OPTS, cwd, timeout: GH_TIMEOUT },
    );
    const prs = JSON.parse(raw);
    if (!Array.isArray(prs)) return null;
    const byHead = new Map();
    for (const pr of prs) {
      if (!pr || typeof pr !== 'object' || typeof pr.number !== 'number' || typeof pr.headRefOid !== 'string') {
        return null;
      }
      if (byHead.has(pr.headRefOid)) continue;
      byHead.set(pr.headRefOid, pr.number);
    }

    const lines = [RULE];
    for (const w of linked) {
      if (!w.head || !byHead.has(w.head)) continue;
      if (w.branch && SKIP_BRANCHES.has(w.branch)) continue;
      const base = `${w.path} PR #${byHead.get(w.head)}`;
      const dirExists = exists(w.path);
      if (dirExists && !exists(path.join(w.path, '.git'))) {
        lines.push(`${base} not checked`);
        continue;
      }
      const remaining = BUDGET - (now() - started);
      if (remaining < MIN_REMAINING) {
        if (dirExists) lines.push(`${base} not checked`);
        continue;
      }
      let status;
      try {
        status = exec(
          'git',
          ['--no-optional-locks', 'status', '--porcelain', '--untracked-files=normal'],
          { ...OPTS, cwd: w.path, timeout: Math.min(GIT_TIMEOUT, remaining) },
        );
      } catch (e) {
        // A registered worktree whose folder is gone is skipped; the others are listed as not checked.
        if (dirExists) lines.push(`${base} not checked`);
        continue;
      }
      const dirty = String(status || '').trim() !== '';
      let line = base;
      if (dirty) line += ' uncommitted or untracked files: ask the owner';
      lines.push(line);
    }
    return lines.length > 1 ? lines.join('\n') : null;
  } catch (e) {
    return null;
  }
}

// Read the SessionStart JSON from stdin and print the context, or nothing.
function run(exec, exists) {
  // This timer only covers stdin that never closes; report() has its own 11 s budget. hooks.json allows 15 s.
  setTimeout(() => process.exit(0), 12000).unref();
  let raw = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (c) => { raw += c; });
  process.stdin.on('error', () => process.exit(0));
  process.stdin.on('end', () => {
    try {
      let cwd = process.cwd();
      try {
        const input = JSON.parse(raw.replace(/^\uFEFF/, ''));
        if (input && typeof input.cwd === 'string' && input.cwd) cwd = input.cwd;
      } catch (e) {
        // Missing or not JSON: use process.cwd().
      }
      const text = report(cwd, exec, exists);
      if (text) {
        process.stdout.write(JSON.stringify({
          hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text },
        }));
      }
    } catch (e) {
      // Silent on purpose.
    }
  });
}

module.exports = { report, run };

if (require.main === module) run();
