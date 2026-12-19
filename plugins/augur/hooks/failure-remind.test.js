const { test } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { spawnSync } = require('child_process');

const plugin = path.resolve(__dirname, '..');
const hook = path.join(plugin, 'hooks', 'failure-remind.js');

function run(input) {
  return spawnSync(process.execPath, [hook], { input, encoding: 'utf8' });
}

const sample = { tool_name: 'Bash', tool_input: { command: 'false' }, error: 'Exit code 1' };

test('a Bash failure gives PostToolUseFailure JSON that asks for an Augur: report', () => {
  const r = run(JSON.stringify(sample));
  assert.strictEqual(r.status, 0);
  const out = JSON.parse(r.stdout).hookSpecificOutput;
  assert.strictEqual(out.hookEventName, 'PostToolUseFailure');
  assert.match(out.additionalContext, /Augur:/);
  assert.match(out.additionalContext, /not expected/);
});

test('a teammate (agent_id) gets no output', () => {
  const r = run(JSON.stringify({ ...sample, agent_id: 'abc' }));
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
});

test('a non-Bash failure gets no output', () => {
  const r = run(JSON.stringify({ ...sample, tool_name: 'Read' }));
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
});

test('an interrupt gets no output', () => {
  const r = run(JSON.stringify({ ...sample, is_interrupt: true }));
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
});

test('bad JSON gives no output and exit 0', () => {
  const r = run('not json');
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
});

test('JSON with a BOM still outputs', () => {
  const r = run('\uFEFF' + JSON.stringify(sample));
  assert.strictEqual(r.status, 0);
  assert.match(r.stdout, /PostToolUseFailure/);
});
