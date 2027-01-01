const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const hookFile = path.join(__dirname, 'worktree-remind.js');
// Required per test, so a missing module fails each test on its own.
const mod = () => require('./worktree-remind.js');

const RULE = 'Augur: these worktrees have a merged PR. Remove each with `git worktree remove` from another folder; with uncommitted changes (untracked files count) or unpushed commits ask the owner first; for one listed as not checked, look at its git status before removing; removal deletes ignored files too, so ask when they matter; leave one an open session is using; a folder left behind is the owner\'s to delete; never --force, never delete the branch.';
const isStatus = (file, args) => file === 'git' && args.includes('status');
const ASK = 'uncommitted or untracked files: ask the owner';

function recorder(handler) {
  const calls = [];
  const exec = (file, args, options) => {
    calls.push({ file, args: [...args], options });
    return handler(file, args, options);
  };
  return { exec, calls };
}

function porcelain(worktrees) {
  return worktrees.map((w) => {
    const lines = [`worktree ${w.path}`, `HEAD ${w.head}`];
    if (w.branch) lines.push(`branch ${w.branch}`);
    if (w.detached) lines.push('detached');
    return lines.join('\n');
  }).join('\n\n') + '\n';
}

function merged(entries) {
  return JSON.stringify(entries.map(([number, headRefOid]) => ({ number, headRefOid })));
}

test('covers: method/REQ-54/list lists linked worktrees whose HEAD is a merged PR head, with path, PR number and the rule', () => {
  const root = '/repo';
  const main = { path: '/repo', head: '1111111', branch: 'refs/heads/main' };
  const feature = { path: '/worktrees/feature', head: '2222222', branch: 'refs/heads/feature' };
  const detached = { path: '/worktrees/detached', head: '3333333', detached: true };
  const rec = recorder((file, args) => {
    if (file === 'git' && args[0] === 'worktree') return porcelain([main, feature, detached]);
    if (file === 'gh') return merged([[12, feature.head], [99, feature.head], [7, detached.head]]);
    if (isStatus(file, args)) return '';
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  const text = mod().report(root, rec.exec, () => true);
  assert.strictEqual(typeof text, 'string', 'a report is produced');
  const lines = text.split('\n');
  assert.ok(lines.includes(RULE), 'the rule is on one exact line');

  const featureLine = lines.find((l) => l.includes(feature.path));
  assert.ok(featureLine, 'feature worktree path is listed');
  assert.ok(featureLine.includes('PR #12'), 'the first merged PR for the head is listed');
  assert.ok(!featureLine.includes('PR #99'), 'a later PR with the same head is not used');

  const detachedLine = lines.find((l) => l.includes(detached.path));
  assert.ok(detachedLine, 'a detached linked worktree is listed');
  assert.ok(detachedLine.includes('PR #7'), 'its PR number is listed');

  assert.ok(!lines.some((l) => l.includes(main.path)), 'the main worktree is not listed');

  const statusCwds = rec.calls
    .filter((c) => isStatus(c.file, c.args))
    .map((c) => c.options.cwd)
    .sort();
  assert.deepStrictEqual(statusCwds, [feature.path, detached.path].sort(), 'status runs only for listed worktrees');
});

test('covers: method/REQ-54/dirty marks a listed worktree with uncommitted or untracked files and leaves a clean one unmarked', () => {
  const root = '/repo';
  const main = { path: '/repo', head: '1111111', branch: 'refs/heads/main' };
  const clean = { path: '/worktrees/clean', head: '2222222', branch: 'refs/heads/clean' };
  const modified = { path: '/worktrees/modified', head: '3333333', branch: 'refs/heads/modified' };
  const untracked = { path: '/worktrees/untracked', head: '4444444', branch: 'refs/heads/untracked' };
  const status = {
    [clean.path]: '',
    [modified.path]: ' M file.txt\n',
    [untracked.path]: '?? new.txt\n',
  };
  const rec = recorder((file, args, options) => {
    if (file === 'git' && args[0] === 'worktree') return porcelain([main, clean, modified, untracked]);
    if (file === 'gh') return merged([[1, clean.head], [2, modified.head], [3, untracked.head]]);
    if (isStatus(file, args)) return status[options.cwd];
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  const text = mod().report(root, rec.exec, () => true);
  assert.strictEqual(typeof text, 'string', 'a report is produced');
  const lines = text.split('\n');
  const lineFor = (w) => {
    const line = lines.find((l) => l.includes(w.path));
    assert.ok(line, 'listed: ' + w.path);
    assert.ok(line.includes('PR #'), 'has its PR number: ' + w.path);
    return line;
  };

  const modifiedLine = lineFor(modified);
  assert.ok(modifiedLine.includes(ASK), 'a worktree with modified files asks the owner');
  const untrackedLine = lineFor(untracked);
  assert.ok(untrackedLine.includes(ASK), 'a worktree with untracked files asks the owner');
  const cleanLine = lineFor(clean);
  assert.ok(!cleanLine.includes(ASK), 'a clean worktree does not ask the owner');
});

test('covers: method/REQ-54/never never lists the main worktree or one on main, master or develop', () => {
  const root = '/repo';
  const main = { path: '/repo', head: '1111111', branch: 'refs/heads/main' };
  const onMain = { path: '/worktrees/on-main', head: '2222222', branch: 'refs/heads/main' };
  const onMaster = { path: '/worktrees/on-master', head: '3333333', branch: 'refs/heads/master' };
  const onDevelop = { path: '/worktrees/on-develop', head: '4444444', branch: 'refs/heads/develop' };
  const feature = { path: '/worktrees/feature', head: '5555555', branch: 'refs/heads/feature' };
  const all = [main, onMain, onMaster, onDevelop, feature];
  const rec = recorder((file, args) => {
    if (file === 'git' && args[0] === 'worktree') return porcelain(all);
    if (file === 'gh') return merged(all.map((w, i) => [i + 1, w.head]));
    if (isStatus(file, args)) return '';
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  const text = mod().report(root, rec.exec, () => true);
  assert.strictEqual(typeof text, 'string', 'a report is produced');
  const lines = text.split('\n');
  for (const excluded of [main, onMain, onMaster, onDevelop]) {
    assert.ok(!lines.some((l) => l.includes(excluded.path)), 'not listed: ' + excluded.path);
  }
  const featureLine = lines.find((l) => l.includes(feature.path));
  assert.ok(featureLine, 'the feature worktree is listed');
  assert.ok(featureLine.includes('PR #5'), 'with its PR number');

  const statusCwds = rec.calls
    .filter((c) => isStatus(c.file, c.args))
    .map((c) => c.options.cwd);
  assert.deepStrictEqual(statusCwds, [feature.path], 'status runs only for the listed worktree');
});

test('covers: method/REQ-54/readonly only runs git worktree list, gh pr list and git status', () => {
  const root = '/repo';
  const main = { path: '/repo', head: '1111111', branch: 'refs/heads/main' };
  const feature = { path: '/worktrees/feature', head: '2222222', branch: 'refs/heads/feature' };
  const rec = recorder((file, args) => {
    if (file === 'git' && args[0] === 'worktree') return porcelain([main, feature]);
    if (file === 'gh') return merged([[12, feature.head]]);
    if (isStatus(file, args)) return '';
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  const text = mod().report(root, rec.exec, () => true);
  assert.strictEqual(typeof text, 'string', 'a report is produced');
  const commands = rec.calls.map((c) => `${c.file} ${c.args.join(' ')}`);
  assert.deepStrictEqual(commands, [
    'git worktree list --porcelain',
    'gh pr list --state merged --limit 200 --json number,headRefOid',
    'git --no-optional-locks status --porcelain --untracked-files=normal',
  ], 'only read-only commands are run');
});

test('covers: method/REQ-54/silent returns null and the hook exits 0 silently on nothing left, errors, and no linked worktree', () => {
  const root = '/repo';
  const main = { path: '/repo', head: '1111111', branch: 'refs/heads/main' };
  const linked = { path: '/worktrees/feature', head: '2222222', branch: 'refs/heads/feature' };
  const report = mod().report;

  const silent = (label, handler, exists = () => true) => {
    const rec = recorder(handler);
    assert.strictEqual(report(root, rec.exec, exists), null, label);
    return rec;
  };

  let rec = silent('no linked worktree', (file, args) => {
    if (file === 'git' && args[0] === 'worktree') return porcelain([main]);
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });
  assert.strictEqual(rec.calls.some((c) => c.file === 'gh'), false, 'gh is not called with no linked worktree');
  assert.strictEqual(rec.calls.length, 1, 'only git worktree list ran with no linked worktree');

  silent('nothing left over', (file, args) => {
    if (file === 'git' && args[0] === 'worktree') return porcelain([main, linked]);
    if (file === 'gh') return merged([[12, '9999999']]);
    if (isStatus(file, args)) return '';
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  silent('git failing (not a repo)', (file, args) => {
    if (file === 'git' && args[0] === 'worktree') throw new Error('fatal: not a git repository');
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  silent('gh missing', (file, args) => {
    if (file === 'git' && args[0] === 'worktree') return porcelain([main, linked]);
    if (file === 'gh') {
      const error = new Error('spawnSync gh ENOENT');
      error.code = 'ENOENT';
      throw error;
    }
    if (isStatus(file, args)) return '';
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  silent('gh failing (without network)', (file, args) => {
    if (file === 'git' && args[0] === 'worktree') return porcelain([main, linked]);
    if (file === 'gh') {
      const error = new Error('error connecting to api.github.com');
      error.code = 'ECONNREFUSED';
      throw error;
    }
    if (isStatus(file, args)) return '';
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  for (const bad of ['not json {', '{}', 'null', '']) {
    silent('bad gh output: ' + JSON.stringify(bad), (file, args) => {
      if (file === 'git' && args[0] === 'worktree') return porcelain([main, linked]);
      if (file === 'gh') return bad;
      if (isStatus(file, args)) return '';
      throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
    });
  }

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-worktree-remind-'));
  try {
    const input = JSON.stringify({ cwd: dir });
    const r = spawnSync(process.execPath, [hookFile], { input, encoding: 'utf8' });
    assert.strictEqual(r.status, 0, 'hook exits 0 outside a git repo: ' + r.stderr);
    assert.strictEqual(r.stdout, '', 'hook prints nothing outside a git repo');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('covers: method/REQ-54/gone skips a registered worktree whose folder is gone and lists the others', () => {
  const root = '/repo';
  const main = { path: '/repo', head: '1111111', branch: 'refs/heads/main' };
  const gone = { path: '/worktrees/gone', head: '2222222', branch: 'refs/heads/gone' };
  const present = { path: '/worktrees/present', head: '3333333', branch: 'refs/heads/present' };
  const report = mod().report;

  const rec = recorder((file, args, options) => {
    if (file === 'git' && args[0] === 'worktree') return porcelain([main, gone, present]);
    if (file === 'gh') return merged([[12, gone.head], [13, present.head]]);
    if (isStatus(file, args)) {
      if (options.cwd === gone.path) throw new Error('fatal: cannot change to ' + gone.path);
      return '';
    }
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  const exists = (p) => p !== gone.path && p !== path.join(gone.path, '.git');
  const text = report(root, rec.exec, exists);
  assert.strictEqual(typeof text, 'string', 'a report is produced');
  const lines = text.split('\n');
  const presentLine = lines.find((l) => l.includes(present.path));
  assert.ok(presentLine, 'the worktree whose folder exists is listed');
  assert.ok(presentLine.includes('PR #13'), 'with its PR number');
  assert.ok(!lines.some((l) => l.includes(gone.path)), 'the worktree whose folder is gone is not listed');

  const onlyGone = recorder((file, args, options) => {
    if (file === 'git' && args[0] === 'worktree') return porcelain([main, gone]);
    if (file === 'gh') return merged([[12, gone.head]]);
    if (isStatus(file, args)) throw new Error('fatal: cannot change to ' + gone.path);
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });
  assert.strictEqual(report(root, onlyGone.exec, exists), null, 'only a gone candidate means silence');
});

test('covers: method/REQ-54/timeout cuts the gh call at 8000 ms and runs it in the session cwd', () => {
  const root = '/session/project';
  const main = { path: '/session/project', head: '1111111', branch: 'refs/heads/main' };
  const feature = { path: '/worktrees/feature', head: '2222222', branch: 'refs/heads/feature' };
  const rec = recorder((file, args) => {
    if (file === 'git' && args[0] === 'worktree') return porcelain([main, feature]);
    if (file === 'gh') return merged([[12, feature.head]]);
    if (isStatus(file, args)) return '';
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  const text = mod().report(root, rec.exec, () => true);
  assert.strictEqual(typeof text, 'string', 'a report is produced');

  const gh = rec.calls.find((c) => c.file === 'gh');
  assert.ok(gh, 'gh is called');
  assert.strictEqual(gh.options.timeout, 8000, 'gh timeout is 8000 ms');
  assert.strictEqual(gh.options.cwd, root, 'gh runs in the session cwd');

  for (const call of rec.calls) {
    assert.strictEqual(typeof call.options.timeout, 'number', 'timeout on ' + call.file + ' ' + call.args.join(' '));
    assert.ok(call.options.timeout > 0, 'positive timeout on ' + call.file + ' ' + call.args.join(' '));
    assert.strictEqual(call.options.encoding, 'utf8', 'encoding on ' + call.file + ' ' + call.args.join(' '));
    assert.deepStrictEqual(call.options.stdio, ['ignore', 'pipe', 'ignore'], 'stdio on ' + call.file + ' ' + call.args.join(' '));
  }
  assert.strictEqual(rec.calls[0].options.cwd, root, 'git worktree list runs in the session cwd');
});

test('covers: method/REQ-54/unchecked lists failing and timed out git status worktrees as not checked and the others as usual', () => {
  const root = '/repo';
  const main = { path: '/repo', head: '1111111', branch: 'refs/heads/main' };
  const failing = { path: '/worktrees/failing', head: '2222222', branch: 'refs/heads/failing' };
  const timingOut = { path: '/worktrees/timeout', head: '3333333', branch: 'refs/heads/timeout' };
  const clean = { path: '/worktrees/clean', head: '4444444', branch: 'refs/heads/clean' };
  const dirty = { path: '/worktrees/dirty', head: '5555555', branch: 'refs/heads/dirty' };
  const all = [main, failing, timingOut, clean, dirty];
  const rec = recorder((file, args, options) => {
    if (file === 'git' && args[0] === 'worktree') return porcelain(all);
    if (file === 'gh') return merged([[11, failing.head], [12, timingOut.head], [13, clean.head], [14, dirty.head]]);
    if (isStatus(file, args)) {
      if (options.cwd === failing.path) throw new Error('fatal: status failed');
      if (options.cwd === timingOut.path) {
        const error = new Error('spawnSync git ETIMEDOUT');
        error.code = 'ETIMEDOUT';
        error.killed = true;
        error.signal = 'SIGTERM';
        throw error;
      }
      if (options.cwd === dirty.path) return '?? new.txt\n';
      return '';
    }
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  const text = mod().report(root, rec.exec, () => true);
  assert.strictEqual(typeof text, 'string', 'a report is produced');
  const lines = text.split('\n');
  assert.ok(lines.includes(RULE), 'the rule is on one exact line');
  const lineFor = (w) => {
    const line = lines.find((l) => l.includes(w.path));
    assert.ok(line, 'listed: ' + w.path);
    return line;
  };

  const failingLine = lineFor(failing);
  assert.ok(failingLine.includes('PR #11'), 'the failing worktree keeps its PR number');
  assert.ok(failingLine.includes('not checked'), 'a failing status is listed as not checked');
  assert.ok(!failingLine.includes(ASK), 'a failing status does not ask the owner');

  const timeoutLine = lineFor(timingOut);
  assert.ok(timeoutLine.includes('PR #12'), 'the timed out worktree keeps its PR number');
  assert.ok(timeoutLine.includes('not checked'), 'a timed out status is listed as not checked');
  assert.ok(!timeoutLine.includes(ASK), 'a timed out status does not ask the owner');

  const cleanLine = lineFor(clean);
  assert.ok(cleanLine.includes('PR #13'), 'a clean worktree keeps its PR number');
  assert.ok(!cleanLine.includes(ASK), 'a clean worktree does not ask the owner');
  assert.ok(!cleanLine.includes('not checked'), 'a clean worktree is checked');

  const dirtyLine = lineFor(dirty);
  assert.ok(dirtyLine.includes('PR #14'), 'a dirty worktree keeps its PR number');
  assert.ok(dirtyLine.includes(ASK), 'a dirty worktree asks the owner');
  assert.ok(!dirtyLine.includes('not checked'), 'a dirty worktree is checked');

  const statusCwds = rec.calls
    .filter((c) => isStatus(c.file, c.args))
    .map((c) => c.options.cwd)
    .sort();
  assert.deepStrictEqual(statusCwds, [failing.path, timingOut.path, clean.path, dirty.path].sort(), 'status runs for each listed worktree');
});

test('covers: method/REQ-54/nogit lists a worktree whose folder has no .git file as not checked without running git status', () => {
  const root = '/repo';
  const main = { path: '/repo', head: '1111111', branch: 'refs/heads/main' };
  const noGit = { path: '/worktrees/no-git', head: '2222222', branch: 'refs/heads/no-git' };
  const dirty = { path: '/worktrees/dirty', head: '3333333', branch: 'refs/heads/dirty' };
  const rec = recorder((file, args, options) => {
    if (file === 'git' && args[0] === 'worktree') return porcelain([main, noGit, dirty]);
    if (file === 'gh') return merged([[21, noGit.head], [22, dirty.head]]);
    if (isStatus(file, args)) {
      if (options.cwd === dirty.path) return '?? new.txt\n';
      return '';
    }
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });
  const exists = (p) => p !== path.join(noGit.path, '.git');

  const text = mod().report(root, rec.exec, exists);
  assert.strictEqual(typeof text, 'string', 'a report is produced');
  const lines = text.split('\n');
  assert.ok(lines.includes(RULE), 'the rule is on one exact line');

  const noGitLine = lines.find((l) => l.includes(noGit.path));
  assert.ok(noGitLine, 'the worktree without a .git file is listed');
  assert.ok(noGitLine.includes('PR #21'), 'it keeps its PR number');
  assert.ok(noGitLine.includes('not checked'), 'a worktree whose folder has no .git file is listed as not checked');
  assert.ok(lines[1] === noGitLine, 'it is the first listed worktree');

  const statusCwds = rec.calls
    .filter((c) => isStatus(c.file, c.args))
    .map((c) => c.options.cwd);
  assert.ok(!statusCwds.includes(noGit.path), 'no git status ran for the worktree without .git');
  assert.deepStrictEqual(statusCwds, [dirty.path], 'status runs only for the worktree with a .git file');

  const dirtyLine = lines.find((l) => l.includes(dirty.path));
  assert.ok(dirtyLine, 'the dirty worktree is listed');
  assert.ok(dirtyLine.includes('PR #22'), 'it keeps its PR number');
  assert.ok(dirtyLine.includes(ASK), 'it is marked as having uncommitted or untracked files');
  assert.ok(!dirtyLine.includes('not checked'), 'it is checked');
});

test('covers: method/REQ-54/budget caps status timeouts at the time left and lists remaining candidates as not checked', () => {
  const root = '/repo';
  const main = { path: '/repo', head: '1111111', branch: 'refs/heads/main' };
  const first = { path: '/worktrees/first', head: '2222222', branch: 'refs/heads/first' };
  const second = { path: '/worktrees/second', head: '3333333', branch: 'refs/heads/second' };
  const remainingPresent = { path: '/worktrees/remaining-present', head: '4444444', branch: 'refs/heads/remaining-present' };
  const remainingGone = { path: '/worktrees/remaining-gone', head: '5555555', branch: 'refs/heads/remaining-gone' };
  const all = [main, first, second, remainingPresent, remainingGone];

  let clock = 1000000;
  const startClock = clock;
  const now = () => clock;
  const statusChecks = [];
  const rec = recorder((file, args, options) => {
    if (file === 'git' && args[0] === 'worktree') return porcelain(all);
    if (file === 'gh') return merged(all.slice(1).map((w, i) => [20 + i, w.head]));
    if (isStatus(file, args)) {
      statusChecks.push({
        cwd: options.cwd,
        timeout: options.timeout,
        remaining: 11000 - (clock - startClock),
      });
      if (options.cwd === first.path) {
        clock += 7000;
        return '';
      }
      if (options.cwd === second.path) {
        clock += 4000;
        return '';
      }
      return '';
    }
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  const exists = (p) => p !== remainingGone.path && p !== path.join(remainingGone.path, '.git');
  const text = mod().report(root, rec.exec, exists, now);
  assert.strictEqual(typeof text, 'string', 'a report is produced');
  const lines = text.split('\n');
  assert.ok(lines.includes(RULE), 'the rule is on one exact line');

  assert.deepStrictEqual(statusChecks.map((c) => c.cwd), [first.path, second.path], 'status stops once the budget is short');
  for (const check of statusChecks) {
    assert.ok(check.timeout <= check.remaining, `timeout ${check.timeout} does not exceed time left ${check.remaining}`);
    assert.strictEqual(check.timeout, Math.min(5000, check.remaining), 'timeout is 5000 or time left, whichever is smaller');
  }
  assert.ok(statusChecks.every((c) => c.timeout <= 5000), 'status timeout never exceeds 5000 ms');

  const firstLine = lines.find((l) => l.includes(first.path));
  assert.ok(firstLine && firstLine.includes('PR #20'), 'the first checked worktree is listed as usual');
  assert.ok(!firstLine.includes('not checked'), 'the first checked worktree is checked');
  const secondLine = lines.find((l) => l.includes(second.path));
  assert.ok(secondLine && secondLine.includes('PR #21'), 'the second checked worktree is listed as usual');
  assert.ok(!secondLine.includes('not checked'), 'the second checked worktree is checked');

  const remainingLine = lines.find((l) => l.includes(remainingPresent.path));
  assert.ok(remainingLine, 'a remaining candidate whose folder exists is listed');
  assert.ok(remainingLine.includes('PR #22'), 'with its PR number');
  assert.ok(remainingLine.includes('not checked'), 'as not checked without running git status');
  assert.ok(!lines.some((l) => l.includes(remainingGone.path)), 'a remaining candidate whose folder is gone is skipped');
});

test('covers: method/REQ-54/locks passes --no-optional-locks first on every status call', () => {
  const root = '/repo';
  const main = { path: '/repo', head: '1111111', branch: 'refs/heads/main' };
  const clean = { path: '/worktrees/clean', head: '2222222', branch: 'refs/heads/clean' };
  const dirty = { path: '/worktrees/dirty', head: '3333333', branch: 'refs/heads/dirty' };
  const failing = { path: '/worktrees/failing', head: '4444444', branch: 'refs/heads/failing' };
  const all = [main, clean, dirty, failing];
  const rec = recorder((file, args, options) => {
    if (file === 'git' && args[0] === 'worktree') return porcelain(all);
    if (file === 'gh') return merged([[1, clean.head], [2, dirty.head], [3, failing.head]]);
    if (isStatus(file, args)) {
      if (options.cwd === failing.path) throw new Error('fatal: status failed');
      if (options.cwd === dirty.path) return '?? new.txt\n';
      return '';
    }
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  const text = mod().report(root, rec.exec, () => true);
  assert.strictEqual(typeof text, 'string', 'a report is produced');
  const statusCalls = rec.calls.filter((c) => c.file === 'git' && c.args.includes('status'));
  assert.strictEqual(statusCalls.length, 3, 'status runs for every candidate');
  for (const call of statusCalls) {
    assert.strictEqual(call.args[0], '--no-optional-locks', 'first status arg is --no-optional-locks');
    assert.deepStrictEqual(call.args, ['--no-optional-locks', 'status', '--porcelain', '--untracked-files=normal'], 'status command is read-only');
  }
});

test('covers: method/REQ-54/registered registers the hook on its own SessionStart startup|resume entry with timeout 15', () => {
  const hooksJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'hooks.json'), 'utf8'));
  const sessionStart = hooksJson && hooksJson.hooks && hooksJson.hooks.SessionStart;
  assert.ok(Array.isArray(sessionStart), 'SessionStart entries exist');
  const entries = sessionStart.filter((entry) =>
    entry && Array.isArray(entry.hooks) &&
    entry.hooks.some((h) => h && typeof h.command === 'string' && h.command.includes("hooks/worktree-remind.js')).run()"))
  );
  assert.strictEqual(entries.length, 1, 'the hook is registered in exactly one SessionStart entry');
  const entry = entries[0];
  assert.strictEqual(entry.matcher, 'startup|resume', 'matcher is exactly startup|resume');
  assert.strictEqual(entry.hooks.length, 1, 'the entry has only the worktree-remind hook');
  const hook = entry.hooks[0];
  assert.ok(typeof hook.command === 'string' && hook.command.includes("hooks/worktree-remind.js')).run()"), 'command calls run()');
  assert.strictEqual(hook.timeout, 15, 'timeout is 15');
});

test('covers: method/REQ-54/run reads the cwd from stdin and prints SessionStart JSON with the worktree path', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-worktree-remind-run-'));
  const featurePath = path.join(root, 'feature');
  fs.mkdirSync(featurePath);
  fs.writeFileSync(path.join(featurePath, '.git'), 'gitdir: /nonexistent\n');
  try {
    const listOut = porcelain([
      { path: root, head: '1111111', branch: 'refs/heads/main' },
      { path: featurePath, head: '2222222', branch: 'refs/heads/feature' },
    ]);
    const ghOut = merged([[12, '2222222']]);
    const script = `
      const hook = require(${JSON.stringify(hookFile)});
      const root = ${JSON.stringify(root)};
      const listOut = ${JSON.stringify(listOut)};
      const ghOut = ${JSON.stringify(ghOut)};
      let first = true;
      const fakeExec = (file, args, options) => {
        if (first) {
          first = false;
          if (!options || options.cwd !== root) {
            throw new Error('first call cwd is not the input cwd: ' + (options && options.cwd));
          }
        }
        if (file === 'git' && args.includes('worktree')) return listOut;
        if (file === 'gh') return ghOut;
        if (file === 'git' && args.includes('status')) return '';
        throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
      };
      hook.run(fakeExec);
    `;
    const r = spawnSync(process.execPath, ['-e', script], {
      input: JSON.stringify({ cwd: root }),
      encoding: 'utf8',
    });
    assert.strictEqual(r.status, 0, 'hook exits 0: ' + r.stderr);
    const parsed = JSON.parse(r.stdout);
    assert.strictEqual(parsed.hookSpecificOutput.hookEventName, 'SessionStart', 'hook event name is SessionStart');
    assert.ok(parsed.hookSpecificOutput.additionalContext.includes(featurePath), 'the worktree path is in additionalContext');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('covers: method/REQ-54/rule RULES.md and SKILL.md state the removal rule', () => {
  const files = [
    path.join(__dirname, '..', 'RULES.md'),
    path.join(__dirname, '..', 'skills', 'work', 'SKILL.md'),
  ];
  const substrings = [
    'removes a worktree as soon as it sees its PR merged',
    'git worktree remove',
    'Untracked files count as uncommitted changes',
    'ignored files',
    'left behind',
    'Never `--force`, never delete the branch',
  ];
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    for (const substring of substrings) {
      assert.ok(text.includes(substring), `${path.basename(file)} contains ${JSON.stringify(substring)}`);
    }
  }
});
