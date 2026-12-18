const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const plugin = path.resolve(__dirname, '..');
const remind = path.join(plugin, 'hooks', 'remind.js');

function run(input) {
  return spawnSync(process.execPath, [remind], { input, encoding: 'utf8' });
}

test('main prompt gives UserPromptSubmit JSON that recalls the Augur flow', () => {
  const r = run(JSON.stringify({ prompt: 'fix the bug in the login flow' }));
  assert.strictEqual(r.status, 0);
  const out = JSON.parse(r.stdout).hookSpecificOutput;
  assert.strictEqual(out.hookEventName, 'UserPromptSubmit');
  assert.match(out.additionalContext, /augur:brief/);
});

test('a teammate (agent_id) gets no output', () => {
  const r = run(JSON.stringify({ prompt: 'fix the bug in the login flow', agent_id: 'abc' }));
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
});

test('bad JSON gives no output and exit 0', () => {
  const r = run('not json');
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
});

test('JSON with a BOM still outputs', () => {
  const r = run('\uFEFF' + JSON.stringify({ prompt: 'fix the bug in the login flow' }));
  assert.strictEqual(r.status, 0);
  assert.match(r.stdout, /augur:work/);
});

test('a short prompt gets no output', () => {
  const r = run(JSON.stringify({ prompt: 'ok' }));
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
});

test('a slash command gets no output', () => {
  const r = run(JSON.stringify({ prompt: '/help me with something long' }));
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
});

test('a work prompt recalls the flow, keeps teams for milites that must talk and asks for an Augur: report', () => {
  const r = run(JSON.stringify({ prompt: 'add a retry to the gateway and test it' }));
  assert.strictEqual(r.status, 0);
  const text = JSON.parse(r.stdout).hookSpecificOutput.additionalContext;
  for (const s of ['augur:brief', 'augur:work', 'cohors:team', 'pi', '"Augur:"']) assert.ok(text.includes(s), 'names ' + s);
  assert.doesNotMatch(text, /TaskList|standing team|Researcher/);
});

for (const [dir, name] of [['augur', 'brief'], ['augur', 'work'], ['cohors', 'team'], ['memoria', 'probe'], ['memoria', 'reflect']]) {
  test('skill ' + name + ' has name and a description', () => {
    const text = fs.readFileSync(path.join(plugin, '..', dir, 'skills', name, 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n');
    const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    assert.ok(m, 'no frontmatter');
    assert.match(m[1], new RegExp('^name: ' + name + '$', 'm'));
    const desc = m[1].match(/^description: (.*)$/m)[1];
    assert.ok(desc.length > 20 && desc.length < 1536);
    assert.ok(!/[<>]/.test(desc));
  });
}

test('no hook or skill forces a team by role', () => {
  const rules = fs.readFileSync(path.join(plugin, 'RULES.md'), 'utf8');
  assert.doesNotMatch(rules, /standing team|FIRST ACTION|TaskList/);
  assert.ok(!fs.existsSync(path.join(plugin, 'skills', 'agent-teams')));
  const h = JSON.parse(fs.readFileSync(path.join(plugin, 'hooks', 'hooks.json'), 'utf8')).hooks;
  assert.ok(!h.TeammateIdle);
});

test('hooks.json has SessionStart and UserPromptSubmit', () => {
  const h = JSON.parse(fs.readFileSync(path.join(plugin, 'hooks', 'hooks.json'), 'utf8')).hooks;
  assert.ok(h.SessionStart);
  assert.match(h.UserPromptSubmit[0].hooks[0].command, /hooks\/remind\.js/);
});
