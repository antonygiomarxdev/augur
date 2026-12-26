const { test, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const hook = path.join(__dirname, 'kill-gate.js');
const made = [];
after(() => made.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));

const gate = () => require('./kill-gate.js');

function project(config) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-kill-'));
  made.push(root);
  if (config !== undefined) {
    fs.mkdirSync(path.join(root, '.augur'));
    fs.writeFileSync(path.join(root, '.augur', 'config.json'), config);
  }
  return root;
}
const bash = (command, cwd, extra) => ({ tool_name: 'Bash', tool_input: { command }, cwd, ...(extra || {}) });

const ROOT = project('{}');

const DENIED = [
  ['taskkill /IM', 'taskkill /F /IM node.exe'],
  ['taskkill //im', 'taskkill //F //IM chrome.exe'],
  ['pkill', 'pkill -f node'],
  ['killall', 'killall chrome'],
  ['Stop-Process -Name', 'Stop-Process -Name chrome -Force'],
  ['Stop-Process -ProcessName', 'Stop-Process -ProcessName node'],
  ['wmic terminate', 'wmic process where name="node.exe" call terminate'],
  ['wmic delete', 'wmic process where name="node.exe" delete'],
  ['mixed case', 'TaskKill /f /Im node.exe'],
];

for (const [name, command] of DENIED) {
  test(`covers: kill-gate/REQ-41 ${name} is denied`, () => {
    const d = gate().decide(bash(command, ROOT), {}, fs);
    assert.ok(d && typeof d.reason === 'string', 'denied: ' + command);
  });
}

test('covers: kill-gate/REQ-41 the deny reason says to kill the PID and names the escape', () => {
  const d = gate().decide(bash('pkill node', ROOT), {}, fs);
  assert.strictEqual(
    d.reason,
    'Augur: killing a process by name ends other sessions\' processes too. Kill only the PID you started (taskkill /PID <pid> /T /F, kill <pid>). To allow it, set AUGUR_KILL_BY_NAME=1.',
  );
});

test('covers: kill-gate/REQ-41 a call with agent_id set is still denied', () => {
  const d = gate().decide(bash('pkill node', ROOT, { agent_id: 'sub-1' }), {}, fs);
  assert.ok(d && typeof d.reason === 'string');
});

const noConfig = project(undefined);
const ALLOWED = [
  ['taskkill /PID', bash('taskkill /PID 123 /T /F', ROOT), {}],
  ['kill 123', bash('kill 123', ROOT), {}],
  ['Stop-Process -Id', bash('Stop-Process -Id 5', ROOT), {}],
  ['no pattern', bash('echo hi', ROOT), {}],
  ['not Bash', { tool_name: 'Write', tool_input: { command: 'pkill node' }, cwd: ROOT }, {}],
  ['AUGUR_KILL_BY_NAME=1', bash('pkill node', ROOT), { AUGUR_KILL_BY_NAME: '1' }],
  ['no config', bash('pkill node', noConfig), {}],
  ['garbage null', null, {}],
  ['garbage string', 'not an object', {}],
  ['garbage object', {}, {}],
];

test('covers: kill-gate/REQ-41 calls that are allowed return null', () => {
  const { decide } = gate();
  for (const [name, i, env] of ALLOWED) assert.strictEqual(decide(i, env, fs), null, 'allowed: ' + name);
});

function run(inputText, env) {
  return spawnSync(process.execPath, [hook], {
    input: inputText,
    encoding: 'utf8',
    env: { ...process.env, ...(env || {}) },
  });
}

test('covers: kill-gate/REQ-41 stdin that is not JSON exits 0 with no output', () => {
  const r = run('not json {');
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
});

test('covers: kill-gate/REQ-41 the script prints the deny JSON and exits 0', () => {
  const r = run(JSON.stringify(bash('killall node', ROOT)), { CLAUDE_PROJECT_DIR: ROOT });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(JSON.parse(r.stdout).hookSpecificOutput.permissionDecision, 'deny');
});

test('covers: kill-gate/REQ-41 a config that is not valid JSON still counts: the gate denies', () => {
  const root = project('{');
  for (const [name, command] of DENIED) {
    const d = gate().decide(bash(command, root), {}, fs);
    assert.ok(d && typeof d.reason === 'string', 'denied: ' + command);
  }
  assert.strictEqual(gate().decide(bash('kill 123', root), {}, fs), null);
});
