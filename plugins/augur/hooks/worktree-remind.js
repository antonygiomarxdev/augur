#!/usr/bin/env node
// augur: SessionStart hook (REQ-54) that lists linked worktrees whose HEAD is the head commit of a merged PR.
// It only reads: it removes and changes nothing.
// Any failure exits 0 with no output: a session must never fail because of this hook.
const { execFileSync } = require('child_process');
const fs = require('fs');

const RULE = 'Augur: these worktrees have a merged PR. Remove each with `git worktree remove` from another folder; with uncommitted changes or unpushed commits ask the owner first; leave one an open session is using; never --force, never delete the branch.';
const OPTS = { stdio: ['ignore', 'pipe', 'ignore'], encoding: 'utf8' };
const GIT_TIMEOUT = 5000;
const GH_TIMEOUT = 8000;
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
function report(cwd, exec = execFileSync, exists = fs.existsSync) {
  try {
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
    const byHead = new Map();
    for (const pr of prs || []) {
      if (!pr || typeof pr.headRefOid !== 'string' || byHead.has(pr.headRefOid)) continue;
      byHead.set(pr.headRefOid, pr.number);
    }

    const lines = [RULE];
    for (const w of linked) {
      if (!w.head || !byHead.has(w.head)) continue;
      if (w.branch && SKIP_BRANCHES.has(w.branch)) continue;
      let status;
      try {
        status = exec(
          'git',
          ['status', '--porcelain', '--untracked-files=normal'],
          { ...OPTS, cwd: w.path, timeout: GIT_TIMEOUT },
        );
      } catch (e) {
        // A registered worktree whose folder is gone is skipped; the others are still listed.
        if (!exists(w.path)) continue;
        return null;
      }
      const dirty = String(status || '').trim() !== '';
      let line = `${w.path} PR #${byHead.get(w.head)}`;
      if (dirty) line += ' uncommitted or untracked files: ask the owner';
      lines.push(line);
    }
    return lines.length > 1 ? lines.join('\n') : null;
  } catch (e) {
    return null;
  }
}

// Read the SessionStart JSON from stdin and print the context, or nothing.
function run() {
  // The gh call is cut at 8 s; allow the rest of the work before exiting quietly.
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
      const text = report(cwd);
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
