const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const hookFile = path.join(__dirname, 'worktree-remind.js');
// Required per test, so a missing module fails each test on its own.
const mod = () => require('./worktree-remind.js');

const RULE = 'Augur: these worktrees have a merged PR. Remove each with `git worktree remove` from another folder; with uncommitted changes or unpushed commits ask the owner first; leave one an open session is using; never --force, never delete the branch.';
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
    if (file === 'git' && args[0] === 'status') return '';
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  const text = mod().report(root, rec.exec);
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
    .filter((c) => c.file === 'git' && c.args[0] === 'status')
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
    if (file === 'git' && args[0] === 'status') return status[options.cwd];
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  const text = mod().report(root, rec.exec);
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
    if (file === 'git' && args[0] === 'status') return '';
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  const text = mod().report(root, rec.exec);
  assert.strictEqual(typeof text, 'string', 'a report is produced');
  const lines = text.split('\n');
  for (const excluded of [main, onMain, onMaster, onDevelop]) {
    assert.ok(!lines.some((l) => l.includes(excluded.path)), 'not listed: ' + excluded.path);
  }
  const featureLine = lines.find((l) => l.includes(feature.path));
  assert.ok(featureLine, 'the feature worktree is listed');
  assert.ok(featureLine.includes('PR #5'), 'with its PR number');

  const statusCwds = rec.calls
    .filter((c) => c.file === 'git' && c.args[0] === 'status')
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
    if (file === 'git' && args[0] === 'status') return '';
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  const text = mod().report(root, rec.exec);
  assert.strictEqual(typeof text, 'string', 'a report is produced');
  const commands = rec.calls.map((c) => `${c.file} ${c.args.join(' ')}`);
  assert.deepStrictEqual(commands, [
    'git worktree list --porcelain',
    'gh pr list --state merged --limit 200 --json number,headRefOid',
    'git status --porcelain --untracked-files=normal',
  ], 'only read-only commands are run');
});

test('covers: method/REQ-54/silent returns null and the hook exits 0 silently on nothing left, errors, and no linked worktree', () => {
  const root = '/repo';
  const main = { path: '/repo', head: '1111111', branch: 'refs/heads/main' };
  const linked = { path: '/worktrees/feature', head: '2222222', branch: 'refs/heads/feature' };
  const report = mod().report;

  const silent = (label, handler, exists) => {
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
    if (file === 'git' && args[0] === 'status') return '';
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
    if (file === 'git' && args[0] === 'status') return '';
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  silent('gh failing (without network)', (file, args) => {
    if (file === 'git' && args[0] === 'worktree') return porcelain([main, linked]);
    if (file === 'gh') {
      const error = new Error('error connecting to api.github.com');
      error.code = 'ECONNREFUSED';
      throw error;
    }
    if (file === 'git' && args[0] === 'status') return '';
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  for (const bad of ['not json {', '{}', 'null', '']) {
    silent('bad gh output: ' + JSON.stringify(bad), (file, args) => {
      if (file === 'git' && args[0] === 'worktree') return porcelain([main, linked]);
      if (file === 'gh') return bad;
      if (file === 'git' && args[0] === 'status') return '';
      throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
    });
  }

  const linked2 = { path: '/worktrees/second', head: '3333333', branch: 'refs/heads/second' };
  silent('git status failing for one listed worktree', (file, args, options) => {
    if (file === 'git' && args[0] === 'worktree') return porcelain([main, linked, linked2]);
    if (file === 'gh') return merged([[12, linked.head], [13, linked2.head]]);
    if (file === 'git' && args[0] === 'status') {
      if (options.cwd === linked2.path) throw new Error('fatal: status failed');
      return '';
    }
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  }, () => true);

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
    if (file === 'git' && args[0] === 'status') {
      if (options.cwd === gone.path) throw new Error('fatal: cannot change to ' + gone.path);
      return '';
    }
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  const text = report(root, rec.exec, (p) => p !== gone.path);
  assert.strictEqual(typeof text, 'string', 'a report is produced');
  const lines = text.split('\n');
  const presentLine = lines.find((l) => l.includes(present.path));
  assert.ok(presentLine, 'the worktree whose folder exists is listed');
  assert.ok(presentLine.includes('PR #13'), 'with its PR number');
  assert.ok(!lines.some((l) => l.includes(gone.path)), 'the worktree whose folder is gone is not listed');

  const onlyGone = recorder((file, args, options) => {
    if (file === 'git' && args[0] === 'worktree') return porcelain([main, gone]);
    if (file === 'gh') return merged([[12, gone.head]]);
    if (file === 'git' && args[0] === 'status') throw new Error('fatal: cannot change to ' + gone.path);
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });
  assert.strictEqual(report(root, onlyGone.exec, (p) => p !== gone.path), null, 'only a gone candidate means silence');
});

test('covers: method/REQ-54/timeout cuts the gh call at 8000 ms and runs it in the session cwd', () => {
  const root = '/session/project';
  const main = { path: '/session/project', head: '1111111', branch: 'refs/heads/main' };
  const feature = { path: '/worktrees/feature', head: '2222222', branch: 'refs/heads/feature' };
  const rec = recorder((file, args) => {
    if (file === 'git' && args[0] === 'worktree') return porcelain([main, feature]);
    if (file === 'gh') return merged([[12, feature.head]]);
    if (file === 'git' && args[0] === 'status') return '';
    throw new Error('unexpected command: ' + file + ' ' + args.join(' '));
  });

  const text = mod().report(root, rec.exec);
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
