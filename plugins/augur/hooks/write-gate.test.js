const { test, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const hook = path.join(__dirname, 'write-gate.js');
const made = [];
after(() => made.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));

const gate = () => require('./write-gate.js');

// A project folder; config is a string written as .augur/config.json, or undefined for none.
function project(config) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-write-'));
  made.push(root);
  if (config !== undefined) {
    fs.mkdirSync(path.join(root, '.augur'));
    fs.writeFileSync(path.join(root, '.augur', 'config.json'), config);
  }
  return root;
}
const writeInput = (tool, filePath, cwd, extra) => ({
  tool_name: tool,
  tool_input: { file_path: filePath },
  cwd,
  ...(extra || {}),
});
const input = (tool, filePath, cwd) => writeInput(tool, filePath, cwd);
const label = (i) => `${i.tool_name} ${i.tool_input && i.tool_input.file_path}`;

const DENIED = project('{}');
const outside = path.resolve(DENIED, '..', 'outside.js');

test('covers: write-gate/REQ-40 Write of a .js in a project with config {} is denied', () => {
  const d = gate().decide(input('Write', path.join(DENIED, 'src', 'a.js'), DENIED), {}, fs);
  assert.ok(d && typeof d.reason === 'string');
});

test('covers: write-gate/REQ-40 Edit of a .py in a project with config {} is denied', () => {
  const d = gate().decide(input('Edit', path.join(DENIED, 'src', 'a.py'), DENIED), {}, fs);
  assert.ok(d && typeof d.reason === 'string');
});

test('covers: write-gate/REQ-40 MultiEdit of a .ts in a project with config {} is denied', () => {
  const d = gate().decide(input('MultiEdit', path.join(DENIED, 'src', 'a.ts'), DENIED), {}, fs);
  assert.ok(d && typeof d.reason === 'string');
});

test('covers: write-gate/REQ-40 the deny reason names augur:auriga and the escapes', () => {
  const d = gate().decide(input('Write', path.join(DENIED, 'src', 'a.js'), DENIED), {}, fs);
  assert.strictEqual(
    d.reason,
    'Augur: the lead does not write code. Delegate this piece to augur:auriga (see augur:work). If the scriba does not start, stop and tell the owner: nobody writes the code in its place, not through Bash either. Only the owner lets the lead write, with "leadWrites": true in .augur/config.json or AUGUR_LEAD_WRITES=1.',
  );
});

test('covers: write-gate/REQ-40 a Windows backslash path with an upper-case drive is denied', { skip: process.platform !== 'win32' }, () => {
  const root = project('{}');
  const winRoot = root.replace(/\\/g, '/').toLowerCase();
  const driveUpper = winRoot[0].toUpperCase() + winRoot.slice(1);
  const filePath = (driveUpper + '/src/a.js').replace(/\//g, '\\');
  const d = gate().decide({ tool_name: 'Write', tool_input: { file_path: filePath } }, { CLAUDE_PROJECT_DIR: winRoot }, fs);
  assert.ok(d && typeof d.reason === 'string', 'denied: ' + filePath);
});

const ALLOWED = [];
{
  const noConfig = project(undefined);
  ALLOWED.push(['no config', input('Write', path.join(noConfig, 'src', 'a.js'), noConfig), {}]);
  ALLOWED.push(['agent_id present', writeInput('Write', path.join(DENIED, 'src', 'a.js'), DENIED, { agent_id: 'sub-1' }), {}]);
  const lead = project('{"leadWrites": true}');
  ALLOWED.push(['leadWrites true', input('Write', path.join(lead, 'src', 'a.js'), lead), {}]);
  ALLOWED.push(['.md file', input('Write', path.join(DENIED, 'README.md'), DENIED), {}]);
  ALLOWED.push(['docs/x.js', input('Write', path.join(DENIED, 'docs', 'x.js'), DENIED), {}]);
  ALLOWED.push(['.augur/x.js', input('Write', path.join(DENIED, '.augur', 'x.js'), DENIED), {}]);
  ALLOWED.push(['.changeset/x.js', input('Write', path.join(DENIED, '.changeset', 'x.js'), DENIED), {}]);
  ALLOWED.push(['file outside root', input('Write', outside, DENIED), {}]);
  ALLOWED.push(['AUGUR_LEAD_WRITES=1', input('Write', path.join(DENIED, 'src', 'a.js'), DENIED), { AUGUR_LEAD_WRITES: '1' }]);
  ALLOWED.push(['Bash', { tool_name: 'Bash', tool_input: { command: 'echo hi' }, cwd: DENIED }, {}]);
  ALLOWED.push(['Read', input('Read', path.join(DENIED, 'src', 'a.js'), DENIED), {}]);
  ALLOWED.push(['garbage null', null, {}]);
  ALLOWED.push(['garbage string', 'not an object', {}]);
  ALLOWED.push(['garbage number', 42, {}]);
  ALLOWED.push(['garbage object', {}, {}]);
}

test('covers: write-gate/REQ-40 calls that are allowed return null', () => {
  const { decide } = gate();
  for (const [name, i, env] of ALLOWED) assert.strictEqual(decide(i, env, fs), null, 'allowed: ' + name);
});

function run(inputText, env) {
  assert.ok(fs.existsSync(hook), 'write-gate.js exists');
  return spawnSync(process.execPath, [hook], {
    input: inputText,
    encoding: 'utf8',
    env: { ...process.env, ...(env || {}) },
  });
}

test('covers: write-gate/REQ-40 stdin that is not JSON exits 0 with no output', () => {
  const r = run('not json {');
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
});

test('covers: write-gate/REQ-40 input with a UTF-8 BOM is parsed and denied', () => {
  const root = project('{}');
  const payload = JSON.stringify(input('Write', path.join(root, 'src', 'a.js'), root));
  const r = run('\uFEFF' + payload, { CLAUDE_PROJECT_DIR: root });
  assert.strictEqual(r.status, 0);
  assert.match(r.stdout, /deny/);
});
