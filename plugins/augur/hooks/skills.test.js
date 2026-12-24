const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const plugin = path.resolve(__dirname, '..');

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

test('hooks.json has SessionStart and no UserPromptSubmit', () => {
  const h = JSON.parse(fs.readFileSync(path.join(plugin, 'hooks', 'hooks.json'), 'utf8')).hooks;
  assert.ok(h.SessionStart);
  assert.strictEqual(h.UserPromptSubmit, undefined);
});

test('covers: method/REQ-47/brief brief skill steps aside for Scriptorium', () => {
  const text = fs.readFileSync(path.join(plugin, 'skills', 'brief', 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  assert.ok(m, 'no frontmatter');
  const desc = m[1].match(/^description: (.*)$/m)[1];
  assert.ok(desc.includes('.scriptorium/config.json'));
  assert.ok(m[2].includes('.scriptorium/config.json'));
  for (const s of ['scriptorium:request', 'write no brief', 'not installed']) {
    assert.ok(m[2].includes(s), 'body mentions ' + s);
  }
});

test('covers: method/REQ-47/rules RULES.md says Scriptorium replaces the brief', () => {
  const rules = fs.readFileSync(path.join(plugin, 'RULES.md'), 'utf8').replace(/\r\n/g, '\n');
  assert.ok(rules.includes('.scriptorium/config.json'));
  assert.ok(rules.includes('scriptorium:request'));
  assert.ok(rules.includes('not installed'));
});

test('covers: method/REQ-47/work work skill starts from an approved spec', () => {
  const text = fs.readFileSync(path.join(plugin, 'skills', 'work', 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  assert.ok(m, 'no frontmatter');
  const desc = m[1].match(/^description: (.*)$/m)[1];
  assert.ok(desc.includes('approved spec'));
});
