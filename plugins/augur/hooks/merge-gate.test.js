const { test, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const hook = path.join(__dirname, 'merge-gate.js');
const readme = path.join(__dirname, '..', 'README.md');
const made = [];
after(() => made.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));

// Required per test, so a missing module fails each test on its own and the README test still runs.
const gate = () => require('./merge-gate.js');

// A project folder; config is a string written as .puppeteering/config.json, or undefined for none.
function project(config) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-merge-'));
  made.push(root);
  if (config !== undefined) {
    fs.mkdirSync(path.join(root, '.puppeteering'));
    fs.writeFileSync(path.join(root, '.puppeteering', 'config.json'), config);
  }
  return root;
}
// A project folder with config written as dir/config.json (for example '.augur').
function projectIn(dir, config) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-merge-'));
  made.push(root);
  fs.mkdirSync(path.join(root, dir), { recursive: true });
  fs.writeFileSync(path.join(root, dir, 'config.json'), config);
  return root;
}
// A git repo whose origin/main holds .augur/config.json = refConfig (a string, or undefined for no config).
// The working-tree copy is removed afterwards, so a test writes its own.
function gitRepo(refConfig) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-merge-'));
  made.push(root);
  const git = (args) => spawnSync('git', args, { cwd: root });
  git(['init', '-q']);
  git(['config', 'user.email', 't@t']);
  git(['config', 'user.name', 't']);
  if (typeof refConfig === 'string') {
    fs.mkdirSync(path.join(root, '.augur'));
    fs.writeFileSync(path.join(root, '.augur', 'config.json'), refConfig);
    git(['add', '.augur/config.json']);
  }
  git(['commit', '-q', '--allow-empty', '-m', 'base']);
  git(['update-ref', 'refs/remotes/origin/main', 'HEAD']);
  if (typeof refConfig === 'string') fs.rmSync(path.join(root, '.augur', 'config.json'));
  return root;
}
const bash = (command, cwd) => ({ tool_name: 'Bash', tool_input: { command }, cwd });
const tool = (name, cwd) => ({ tool_name: name, tool_input: {}, cwd });
function run(input) {
  assert.ok(fs.existsSync(hook), 'merge-gate.js exists');
  return spawnSync(process.execPath, [hook], { input: typeof input === 'string' ? input : JSON.stringify(input), encoding: 'utf8' });
}

const DENIED = [
  bash('gh pr merge 12 --squash'),
  bash('git push origin main'),
  bash('git push origin HEAD:master'),
  bash('git push -u origin main'),
  tool('mcp__github__merge_pull_request'),
  tool('mcp__github__enable_pr_auto_merge'),
];
const ALLOWED = [
  bash('git push origin feature/main-menu'),
  bash('git push origin claude/x'),
  bash('gh pr view 12'),
  bash('git merge origin/main'),
  tool('mcp__github__get_merge_status'),
];
const label = (i) => i.tool_name === 'Bash' ? i.tool_input.command : i.tool_name;

// MG-1
test('covers: merge/REQ-18/MG-1 mergeSetting gives owner with no config file', () => {
  assert.strictEqual(gate().mergeSetting(project()), 'owner');
});

test('covers: merge/REQ-18/MG-1 mergeSetting gives owner for a file that is not JSON', () => {
  assert.strictEqual(gate().mergeSetting(project('not json {')), 'owner');
});

test('covers: merge/REQ-18/MG-1 mergeSetting gives owner with no merge key', () => {
  assert.strictEqual(gate().mergeSetting(project('{"other": "auto"}')), 'owner');
});

test('covers: merge/REQ-18/MG-1 mergeSetting gives owner for "merge": "never"', () => {
  assert.strictEqual(gate().mergeSetting(project('{"merge": "never"}')), 'owner');
});

test('covers: merge/REQ-18/MG-1 mergeSetting gives owner for "merge": "owner"', () => {
  assert.strictEqual(gate().mergeSetting(project('{"merge": "owner"}')), 'owner');
});

test('covers: merge/REQ-18/MG-1 mergeSetting gives auto only for "merge": "auto"', () => {
  assert.strictEqual(gate().mergeSetting(project('{"merge": "auto"}')), 'auto');
});

test('covers: merge/REQ-18/MG-1 mergeSetting reads .augur/config.json: "merge": "auto" gives auto', () => {
  assert.strictEqual(gate().mergeSetting(projectIn('.augur', '{"merge": "auto"}')), 'auto');
});

test('covers: merge/REQ-18/MG-1 mergeSetting ignores .puppeteering auto when .augur/config.json says owner', () => {
  const root = project('{"merge": "auto"}');
  fs.mkdirSync(path.join(root, '.augur'));
  fs.writeFileSync(path.join(root, '.augur', 'config.json'), '{"merge": "owner"}');
  assert.strictEqual(gate().mergeSetting(root), 'owner');
});

test('covers: merge/REQ-18/MG-1 mergeSetting reads .puppeteering/config.json auto when .augur/config.json is absent', () => {
  assert.strictEqual(gate().mergeSetting(project('{"merge": "auto"}')), 'auto');
});

test('covers: merge/REQ-29 mergeSetting reads auto from origin/main when the working tree has no config', () => {
  assert.strictEqual(gate().mergeSetting(gitRepo('{"merge": "auto"}')), 'auto');
});

test('covers: merge/REQ-29 mergeSetting reads owner from origin/main when the working tree says auto', () => {
  const root = gitRepo('{"merge": "owner"}');
  fs.mkdirSync(path.join(root, '.augur'), { recursive: true });
  fs.writeFileSync(path.join(root, '.augur', 'config.json'), '{"merge": "auto"}');
  assert.strictEqual(gate().mergeSetting(root), 'owner');
});

test('covers: merge/REQ-29 mergeSetting gives owner when origin/main has no config and the working tree says auto', () => {
  const root = gitRepo(undefined);
  fs.mkdirSync(path.join(root, '.augur'), { recursive: true });
  fs.writeFileSync(path.join(root, '.augur', 'config.json'), '{"merge": "auto"}');
  assert.strictEqual(gate().mergeSetting(root), 'owner');
});

// MG-2
test('covers: merge/REQ-18/MG-2 under owner the merge calls are denied with a reason naming the setting and the recommendation', () => {
  const { decide } = gate();
  for (const input of DENIED) {
    const d = decide(input, 'owner');
    assert.ok(d && typeof d.reason === 'string', 'denied: ' + label(input));
    const low = d.reason.toLowerCase();
    for (const s of ['merge setting', 'owner', 'recommendation']) assert.ok(low.includes(s), label(input) + ' reason names "' + s + '"');
  }
});

test('covers: merge/REQ-18/MG-2 under owner other calls are allowed', () => {
  const { decide } = gate();
  for (const input of ALLOWED) assert.strictEqual(decide(input, 'owner'), null, 'allowed: ' + label(input));
});

test('covers: merge/REQ-18/MG-2 under auto the merge calls are allowed', () => {
  const { decide } = gate();
  for (const input of DENIED) assert.strictEqual(decide(input, 'auto'), null, 'allowed under auto: ' + label(input));
});

test('covers: merge/REQ-18/MG-2 stdin that is not JSON exits 0 with no output', () => {
  const r = run('not json {');
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
});

// MG-1 through the hook: the setting comes from the project folder in cwd.
test('covers: merge/REQ-18/MG-1 the hook run in a project whose config says auto allows gh pr merge', () => {
  const r = run(bash('gh pr merge 12 --squash', project('{"merge": "auto"}')));
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
});

test('covers: merge/REQ-18/MG-1 the hook run in a project whose config says owner denies gh pr merge', () => {
  const r = run(bash('gh pr merge 12 --squash', project('{"merge": "owner"}')));
  assert.strictEqual(r.status, 0);
  const out = JSON.parse(r.stdout).hookSpecificOutput;
  assert.strictEqual(out.hookEventName, 'PreToolUse');
  assert.strictEqual(out.permissionDecision, 'deny');
  assert.ok(out.permissionDecisionReason && out.permissionDecisionReason.length > 0, 'a reason');
});

// MG-5
test('covers: merge/REQ-18/MG-5 the README documents the merge setting, its values and gh pr merge', () => {
  const text = fs.readFileSync(readme, 'utf8');
  assert.match(text, /^#+ Merge setting\s*$/im, 'a "Merge setting" heading');
  const low = text.toLowerCase();
  for (const s of ['.puppeteering/config.json', 'owner', 'auto', 'gh pr merge']) assert.ok(low.includes(s), 'README holds "' + s + '"');
});

// Added by the builder after the tests were committed: the hook must work when launched the way hooks.json launches it
// (node -e "require(...)"), where require.main is not the hook. The tester's tests ran the file directly and could not see it.
test('covers: merge/REQ-18/MG-2 the hooks.json PreToolUse command denies gh pr merge under owner', () => {
  const hooks = JSON.parse(fs.readFileSync(path.join(__dirname, 'hooks.json'), 'utf8'));
  const entry = hooks.hooks.PreToolUse[0];
  assert.ok(new RegExp(entry.matcher).test('Bash'), 'matcher covers Bash');
  assert.ok(new RegExp('^(?:' + entry.matcher + ')$').test('mcp__github__merge_pull_request'), 'matcher covers MCP tools');
  const cmd = entry.hooks[0].command;
  const code = cmd.slice(cmd.indexOf('"') + 1, cmd.lastIndexOf('"')).replace(/\\"/g, '"');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-merge-json-'));
  try {
    const input = JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'gh pr merge 3' }, cwd: dir });
    const r = spawnSync(process.execPath, ['-e', code], { input, encoding: 'utf8', env: { ...process.env, CLAUDE_PLUGIN_ROOT: path.join(__dirname, '..') } });
    assert.strictEqual(r.status, 0, r.stderr);
    assert.strictEqual(JSON.parse(r.stdout).hookSpecificOutput.permissionDecision, 'deny');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// Added by the builder when the owner amended MG-2 to a coarse word rule (2026-11-28), after four reviews found a new
// bypass after each shell-parser fix. These replace the builder's earlier parser tests; the tester's tests above stand.
const shellCall = (command) => ({ tool_name: 'Bash', tool_input: { command } });
const mcp = (name, input) => ({ tool_name: name, tool_input: input });

test('covers: merge/REQ-18/MG-2 under owner, push with main or master is denied in any shell form', () => {
  const { decide } = gate();
  for (const c of [
    'git push origin master',
    '/usr/bin/git push origin main',
    'git --config-env x=Y push origin main',
    'bash -c "git push origin main"',
    'out="$(git push origin main 2>&1)"',
    'cat <(git push origin main)',
    "git push origin $'main'",
    'git push origin ma{i,}n',
    'git push origin m\\ain',
    'GIT${IFS}PUSH${IFS}origin${IFS}main',
    'b=main; git push origin $b',
    'echo main | xargs git push origin',
    'cat <<E\nit\'s done\nE\ngit push origin main',
    'git push origin &>/dev/null main',
  ]) assert.ok(decide(shellCall(c), 'owner'), 'denied: ' + c);
});

test('covers: merge/REQ-18/MG-2 under owner, gh or pulls with merge is denied in any form', () => {
  const { decide } = gate();
  for (const c of ['gh --repo o/r pr merge 1', 'gh -R o/r pr merge 1', 'gh pr \\\nmerge 1', 'gh "pr" merge 1', 'gh api -X PUT repos/o/r/pulls/1/merge', 'curl -X PUT https://api.github.com/repos/o/r/pulls/1/merge'])
    assert.ok(decide(shellCall(c), 'owner'), 'denied: ' + c);
});

test('covers: merge/REQ-18/MG-2 under owner, a command that only mentions the words is denied, and the reason says to rewrite it', () => {
  const { decide } = gate();
  const d = decide(shellCall('git commit -m "never git push origin main"'), 'owner');
  assert.ok(d, 'denied');
  assert.match(d.reason, /rewrite/i);
});

test('covers: merge/REQ-18/MG-2 under owner, everyday commands are allowed', () => {
  const { decide } = gate();
  for (const c of [
    'git push origin feature',
    'git push -u origin claude/practical-ptolemy-yb5icg',
    'git push origin main-fix',
    'git log main',
    'git merge origin/main',
    'git commit -m "update main.js"',
    'git push origin main.js-fix',
    'gh pr view 12',
    'gh pr merge-queue-status',
    'npm run build',
    'a'.repeat(200000),
  ]) assert.strictEqual(decide(shellCall(c), 'owner'), null, 'allowed: ' + c.slice(0, 60));
});

test('covers: merge/REQ-18/MG-2 a long command is judged fast', () => {
  const { decide } = gate();
  const t = Date.now();
  assert.strictEqual(decide(shellCall('git push origin x '.repeat(50000)), 'owner'), null);
  assert.ok(Date.now() - t < 2000, 'under 2 s');
});

test('covers: merge/REQ-18/MG-1 the hook reads the setting from CLAUDE_PROJECT_DIR before the call\'s folder', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-merge-root-'));
  try {
    fs.mkdirSync(path.join(root, '.puppeteering'));
    fs.writeFileSync(path.join(root, '.puppeteering', 'config.json'), '{"merge": "auto"}');
    fs.mkdirSync(path.join(root, 'sub'));
    const input = JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'gh pr merge 1' }, cwd: path.join(root, 'sub') });
    const r = spawnSync(process.execPath, [path.join(__dirname, 'merge-gate.js')], { input, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: root } });
    assert.strictEqual(r.status, 0);
    assert.strictEqual(r.stdout, '', 'auto from the project root');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('covers: merge/REQ-18/MG-5 the README says what the hook cannot see and how to turn on branch protection', () => {
  const low = fs.readFileSync(readme, 'utf8').toLowerCase();
  for (const s of ['cannot see', 'variable', 'alias', 'branch protection', 'require approvals', 'require a pull request before merging', 'do not allow bypassing', 'bypass list', 'own identity', 'author'])
    assert.ok(low.includes(s), 'README holds "' + s + '"');
});

// REQ-43: merge flow. Under gitflow with auto, only feature branches are merged into develop; main and master need the owner.
test('covers: merge/REQ-43 flowSetting gives gitflow only for flow exactly "gitflow"', () => {
  const { flowSetting } = gate();
  assert.strictEqual(flowSetting(project('{"flow": "gitflow"}')), 'gitflow');
  assert.strictEqual(flowSetting(project()), 'trunk');
  assert.strictEqual(flowSetting(project('not json {')), 'trunk');
  assert.strictEqual(flowSetting(project('{"flow": "trunk"}')), 'trunk');
  assert.strictEqual(flowSetting(project('{"merge": "auto"}')), 'trunk');
  assert.strictEqual(flowSetting(project('{"flow": "GitFlow"}')), 'trunk');
  assert.strictEqual(flowSetting(projectIn('.augur', '{"flow": "gitflow"}')), 'gitflow');
});

test('covers: merge/REQ-43 flowSetting reads gitflow from origin/main over the working tree', () => {
  const { flowSetting } = gate();
  assert.strictEqual(flowSetting(gitRepo('{"flow": "gitflow"}')), 'gitflow');
  const root = gitRepo('{"flow": "trunk"}');
  fs.mkdirSync(path.join(root, '.augur'), { recursive: true });
  fs.writeFileSync(path.join(root, '.augur', 'config.json'), '{"flow": "gitflow"}');
  assert.strictEqual(flowSetting(root), 'trunk');
});

test('covers: merge/REQ-43 gitflow with auto allows gh pr merge when lookup gives develop', () => {
  const { decide } = gate();
  const cases = [
    ['gh pr merge 12 --squash', { number: '12', repo: null, selector: null }],
    ['gh pr merge https://github.com/o/r/pull/12', { number: null, repo: null, selector: 'https://github.com/o/r/pull/12' }],
  ];
  for (const [command, descriptor] of cases) {
    const calls = [];
    const lookup = (d) => { calls.push(d); return 'develop'; };
    assert.strictEqual(decide(shellCall(command), 'auto', lookup, 'gitflow'), null, 'allowed: ' + command);
    assert.deepStrictEqual(calls, [descriptor], 'lookup got the descriptor for ' + command);
  }
});

test('covers: merge/REQ-43 gitflow with auto denies gh pr merge when lookup gives main or master', () => {
  const { decide } = gate();
  for (const branch of ['main', 'master', 'main\n']) {
    const d = decide(shellCall('gh pr merge 12 --squash'), 'auto', () => branch, 'gitflow');
    assert.ok(d && typeof d.reason === 'string', 'denied for ' + JSON.stringify(branch));
  }
});

test('covers: merge/REQ-43 gitflow with auto denies gh pr merge when lookup throws or returns empty', () => {
  const { decide } = gate();
  const throwing = () => { throw new Error('no branch'); };
  const empty = () => '';
  for (const lookup of [throwing, empty]) {
    const d = decide(shellCall('gh pr merge 12 --squash'), 'auto', lookup, 'gitflow');
    assert.ok(d && typeof d.reason === 'string', 'denied when the base branch cannot be read');
    assert.match(d.reason, /could not be read/i);
  }
});

test('covers: merge/REQ-43 gitflow with auto denies pushing main or master with an owner-only reason', () => {
  const { decide } = gate();
  for (const command of ['git push origin main', 'git push -u origin HEAD:master']) {
    const d = decide(shellCall(command), 'auto', () => 'develop', 'gitflow');
    assert.ok(d && typeof d.reason === 'string', 'denied: ' + command);
    assert.match(d.reason, /only the owner/i);
  }
});

test('covers: merge/REQ-43 gitflow with auto allows feature pushes and everyday commands without calling lookup', () => {
  const { decide } = gate();
  const calls = [];
  const lookup = (cmd) => { calls.push(cmd); return 'develop'; };
  for (const command of [
    'git push origin feature/x',
    'git push -u origin claude/x',
    'npm run build',
    'gh pr view 12',
    'git merge origin/main',
  ]) {
    assert.strictEqual(decide(shellCall(command), 'auto', lookup, 'gitflow'), null, 'allowed: ' + command);
  }
  assert.strictEqual(calls.length, 0, 'lookup is never called');
});

test('covers: merge/REQ-43 auto with trunk flow allows every DENIED call and never calls lookup', () => {
  const { decide } = gate();
  for (const flow of [undefined, 'trunk']) {
    const calls = [];
    const lookup = (cmd) => { calls.push(cmd); return 'main'; };
    for (const input of DENIED) {
      assert.strictEqual(decide(input, 'auto', lookup, flow), null, 'allowed with flow ' + flow + ': ' + label(input));
    }
    assert.strictEqual(calls.length, 0, 'lookup is never called with flow ' + flow);
  }
});

test('covers: merge/REQ-43 owner with gitflow still denies every DENIED call and never calls lookup', () => {
  const { decide } = gate();
  const calls = [];
  const lookup = (cmd) => { calls.push(cmd); return 'develop'; };
  for (const input of DENIED) {
    const d = decide(input, 'owner', lookup, 'gitflow');
    assert.ok(d && typeof d.reason === 'string', 'denied: ' + label(input));
    assert.ok(d.reason.toLowerCase().includes('merge setting'), label(input) + ' reason names the merge setting');
  }
  assert.strictEqual(calls.length, 0, 'lookup is never called');
});

test('covers: merge/REQ-43 gitflow with auto denies MCP merge tools as unreadable without calling lookup', () => {
  const { decide } = gate();
  for (const name of ['mcp__github__merge_pull_request', 'mcp__github__enable_pr_auto_merge']) {
    const calls = [];
    const lookup = (cmd) => { calls.push(cmd); return 'develop'; };
    const d = decide(tool(name), 'auto', lookup, 'gitflow');
    assert.ok(d && typeof d.reason === 'string', 'denied: ' + name);
    assert.match(d.reason, /could not be read/i);
    assert.strictEqual(calls.length, 0, 'lookup is never called for ' + name);
  }
});

test('covers: merge/REQ-43 the hook denies a push to main under gitflow and auto, and allows it under trunk and auto', () => {
  const deniedRoot = project('{"merge": "auto", "flow": "gitflow"}');
  const denied = run(bash('git push origin main', deniedRoot));
  assert.strictEqual(denied.status, 0);
  const out = JSON.parse(denied.stdout).hookSpecificOutput;
  assert.strictEqual(out.hookEventName, 'PreToolUse');
  assert.strictEqual(out.permissionDecision, 'deny');
  assert.match(out.permissionDecisionReason, /only the owner/i);

  const allowedRoot = project('{"merge": "auto"}');
  const allowed = run(bash('git push origin main', allowedRoot));
  assert.strictEqual(allowed.status, 0);
  assert.strictEqual(allowed.stdout, '');
});

// REQ-43: API form and repo/selector parsing for the lookup descriptor.
test('covers: merge/REQ-43 gitflow with auto checks the base of gh api and curl merge calls', () => {
  const { decide } = gate();
  const commands = [
    'gh api -X PUT repos/o/r/pulls/5/merge',
    'curl -X PUT https://api.github.com/repos/o/r/pulls/5/merge',
  ];
  for (const command of commands) {
    for (const [base, ok] of [['main', false], ['develop', true]]) {
      const calls = [];
      const lookup = (d) => { calls.push(d); return base; };
      const d = decide(shellCall(command), 'auto', lookup, 'gitflow');
      if (ok) assert.strictEqual(d, null, 'allowed: ' + command + ' -> ' + base);
      else assert.ok(d && typeof d.reason === 'string', 'denied: ' + command + ' -> ' + base);
      assert.deepStrictEqual(calls, [{ number: '5', repo: 'o/r', selector: null }], 'lookup descriptor: ' + command);
    }
  }
});

test('covers: merge/REQ-43 gitflow with auto denies an api merge with no pulls/N/merge number without calling lookup', () => {
  const { decide } = gate();
  const calls = [];
  const lookup = (d) => { calls.push(d); return 'develop'; };
  const d = decide(shellCall('gh api -X PUT repos/o/r/pulls/merge'), 'auto', lookup, 'gitflow');
  assert.ok(d && typeof d.reason === 'string', 'denied without a PR number');
  assert.match(d.reason, /could not be read/i);
  assert.strictEqual(calls.length, 0, 'lookup is never called');
});

test('covers: merge/REQ-43 gitflow with auto reads the repo from --repo, -R, and command position', () => {
  const { decide } = gate();
  for (const command of [
    'gh pr merge 12 --repo o/r',
    'gh pr merge 12 -R o/r',
    'gh --repo o/r pr merge 12',
  ]) {
    const calls = [];
    const lookup = (d) => { calls.push(d); return 'develop'; };
    assert.strictEqual(decide(shellCall(command), 'auto', lookup, 'gitflow'), null, 'allowed: ' + command);
    assert.deepStrictEqual(calls, [{ number: '12', repo: 'o/r', selector: null }], 'lookup descriptor: ' + command);
  }
});

test('covers: merge/REQ-43 gitflow with auto skips --body and finds the PR number', () => {
  const { decide } = gate();
  const calls = [];
  const lookup = (d) => { calls.push(d); return 'develop'; };
  assert.strictEqual(decide(shellCall('gh pr merge --squash --body "x y" 12 -R o/r'), 'auto', lookup, 'gitflow'), null);
  assert.deepStrictEqual(calls, [{ number: '12', repo: 'o/r', selector: null }]);
});

test('covers: merge/REQ-43 gitflow with auto treats a branch name after merge as the selector', () => {
  const { decide } = gate();
  const calls = [];
  const lookup = (d) => { calls.push(d); return 'develop'; };
  assert.strictEqual(decide(shellCall('gh pr merge some-branch --squash'), 'auto', lookup, 'gitflow'), null);
  assert.deepStrictEqual(calls, [{ number: null, repo: null, selector: 'some-branch' }]);
});

test('covers: merge/REQ-43 gitflow with auto looks up a bare gh pr merge with empty descriptor fields', () => {
  const { decide } = gate();
  for (const [lookupBranch, ok] of [['develop', true], ['main', false]]) {
    const calls = [];
    const lookup = (d) => { calls.push(d); return lookupBranch; };
    const d = decide(shellCall('gh pr merge --squash'), 'auto', lookup, 'gitflow');
    if (ok) assert.strictEqual(d, null, 'allowed for ' + lookupBranch);
    else assert.ok(d && typeof d.reason === 'string', 'denied for ' + lookupBranch);
    assert.deepStrictEqual(calls, [{ number: null, repo: null, selector: null }], 'lookup called once with null fields');
  }
  const throwing = () => { throw new Error('no branch'); };
  const d = decide(shellCall('gh pr merge --squash'), 'auto', throwing, 'gitflow');
  assert.ok(d && typeof d.reason === 'string', 'denied when lookup throws');
  assert.match(d.reason, /could not be read/i);
});

// REQ-43: MCP merge tools carry owner, repo and pull number in tool_input.
const MCP_MERGE_NAMES = ['mcp__github__merge_pull_request', 'mcp__github__enable_pr_auto_merge'];

test('covers: merge/REQ-43 gitflow with auto checks MCP merge base from owner/repo/pullNumber', () => {
  const { decide } = gate();
  for (const name of MCP_MERGE_NAMES) {
    for (const [base, ok] of [['develop', true], ['main', false]]) {
      const calls = [];
      const lookup = (d) => { calls.push(d); return base; };
      const d = decide(mcp(name, { owner: 'o', repo: 'r', pullNumber: 7 }), 'auto', lookup, 'gitflow');
      if (ok) assert.strictEqual(d, null, 'allowed: ' + name + ' -> ' + base);
      else assert.ok(d && typeof d.reason === 'string', 'denied: ' + name + ' -> ' + base);
      assert.deepStrictEqual(calls, [{ number: '7', repo: 'o/r', selector: null }], 'lookup descriptor: ' + name);
    }
  }
});

test('covers: merge/REQ-43 MCP merge accepts pull_number, number, and a digit-string number', () => {
  const { decide } = gate();
  const inputs = [
    [{ owner: 'o', repo: 'r', pull_number: 7 }, '7'],
    [{ owner: 'o', repo: 'r', number: 8 }, '8'],
    [{ owner: 'o', repo: 'r', pullNumber: '9' }, '9'],
    [{ owner: 'o', repo: 'r', number: '10' }, '10'],
  ];
  for (const name of MCP_MERGE_NAMES) {
    for (const [input, number] of inputs) {
      const calls = [];
      const lookup = (d) => { calls.push(d); return 'develop'; };
      assert.strictEqual(decide(mcp(name, input), 'auto', lookup, 'gitflow'), null, 'allowed: ' + name + ' ' + JSON.stringify(input));
      assert.deepStrictEqual(calls, [{ number, repo: 'o/r', selector: null }], 'lookup descriptor: ' + name + ' ' + JSON.stringify(input));
    }
  }
});

test('covers: merge/REQ-43 MCP merge without a number or without owner/repo is denied without lookup', () => {
  const { decide } = gate();
  const inputs = [
    {},
    { owner: 'o', repo: 'r' },
    { owner: 'o', repo: 'r', pullNumber: 'x' },
    { repo: 'r', pullNumber: 7 },
    { owner: 'o', pullNumber: 7 },
    { pullNumber: 7 },
  ];
  for (const name of MCP_MERGE_NAMES) {
    for (const input of inputs) {
      const calls = [];
      const lookup = (d) => { calls.push(d); return 'develop'; };
      const d = decide(mcp(name, input), 'auto', lookup, 'gitflow');
      assert.ok(d && typeof d.reason === 'string', 'denied: ' + name + ' ' + JSON.stringify(input));
      assert.match(d.reason, /could not be read/i);
      assert.strictEqual(calls.length, 0, 'lookup not called: ' + name + ' ' + JSON.stringify(input));
    }
  }
});

test('covers: merge/REQ-43 MCP merge is denied when lookup throws or returns empty', () => {
  const { decide } = gate();
  const throwing = () => { throw new Error('no branch'); };
  const empty = () => '';
  for (const name of MCP_MERGE_NAMES) {
    for (const lookup of [throwing, empty]) {
      const d = decide(mcp(name, { owner: 'o', repo: 'r', pullNumber: 7 }), 'auto', lookup, 'gitflow');
      assert.ok(d && typeof d.reason === 'string', 'denied: ' + name);
      assert.match(d.reason, /could not be read/i);
    }
  }
});

test('covers: merge/REQ-43 the hook denies an MCP merge with no number under gitflow and auto', () => {
  const root = project('{"merge": "auto", "flow": "gitflow"}');
  const r = run({ ...mcp('mcp__github__merge_pull_request', { owner: 'o', repo: 'r' }), cwd: root });
  assert.strictEqual(r.status, 0);
  const out = JSON.parse(r.stdout).hookSpecificOutput;
  assert.strictEqual(out.hookEventName, 'PreToolUse');
  assert.strictEqual(out.permissionDecision, 'deny');
  assert.match(out.permissionDecisionReason, /could not be read/i);
});

test('covers: merge/REQ-43 gitflow with auto denies two gh pr merge calls in one command without lookup', () => {
  const { decide } = gate();
  const calls = [];
  const lookup = (d) => { calls.push(d); return d.number === '7' ? 'main' : 'develop'; };
  const d = decide(shellCall('gh pr merge 5 && gh pr merge 7'), 'auto', lookup, 'gitflow');
  assert.ok(d && typeof d.reason === 'string', 'denied');
  assert.match(d.reason, /one at a time/i);
  assert.strictEqual(calls.length, 0, 'lookup is never called');
});

test('covers: merge/REQ-43 gitflow with auto denies two gh api merge calls in one command without lookup', () => {
  const { decide } = gate();
  const calls = [];
  const lookup = (d) => { calls.push(d); return d.number === '7' ? 'main' : 'develop'; };
  const d = decide(shellCall('gh api repos/o/r/pulls/5/merge -X PUT && gh api repos/o/r/pulls/7/merge -X PUT'), 'auto', lookup, 'gitflow');
  assert.ok(d && typeof d.reason === 'string', 'denied');
  assert.strictEqual(calls.length, 0, 'lookup is never called');
});

test('covers: merge/REQ-43 gitflow with auto denies mixed gh pr merge and gh api merge in one command without lookup', () => {
  const { decide } = gate();
  const calls = [];
  const lookup = (d) => { calls.push(d); return d.number === '7' ? 'main' : 'develop'; };
  const d = decide(shellCall('gh pr merge 5 && gh api repos/o/r/pulls/7/merge -X PUT'), 'auto', lookup, 'gitflow');
  assert.ok(d && typeof d.reason === 'string', 'denied');
  assert.strictEqual(calls.length, 0, 'lookup is never called');
});

test('covers: merge/REQ-43 gitflow with auto still allows a single gh pr merge to develop', () => {
  const { decide } = gate();
  const calls = [];
  const lookup = (d) => { calls.push(d); return 'develop'; };
  assert.strictEqual(decide(shellCall('gh pr merge 5'), 'auto', lookup, 'gitflow'), null);
  assert.deepStrictEqual(calls, [{ number: '5', repo: null, selector: null }]);
});

test('covers: merge/REQ-43 gitflow with auto checks a gh pr merge after another command', () => {
  const { decide } = gate();
  const calls = [];
  const byNumber = (d) => { calls.push(d); return d.number === '7' ? 'main' : 'develop'; };
  const denied = decide(shellCall('echo x && gh pr merge 7'), 'auto', byNumber, 'gitflow');
  assert.ok(denied && typeof denied.reason === 'string', 'denied when lookup returns main by number');
  assert.deepStrictEqual(calls, [{ number: '7', repo: null, selector: null }]);
  const calls2 = [];
  const develop = (d) => { calls2.push(d); return 'develop'; };
  assert.strictEqual(decide(shellCall('echo x && gh pr merge 7'), 'auto', develop, 'gitflow'), null, 'allowed when lookup returns develop');
  assert.deepStrictEqual(calls2, [{ number: '7', repo: null, selector: null }]);
});
