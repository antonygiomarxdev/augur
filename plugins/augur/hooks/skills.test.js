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

test('covers: method/REQ-48/work work skill checks each piece and stops at a gap', () => {
  const text = fs.readFileSync(path.join(plugin, 'skills', 'work', 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  assert.ok(m, 'no frontmatter');
  for (const s of ['augur:lector', 'On every piece', 'Nobody writes code for it', 'the owner approves it again', 'A real gap stops the piece.', 'These rounds count toward the 3 of step 6', 'no way to build it loses or exposes data or costs money', 'Two rows that disagree and a name the code does not have are never minor', 'In doubt, it is not minor.', "Anything else is the owner's to settle, not yours."]) {
    assert.ok(m[2].includes(s), 'body mentions ' + s);
  }
  assert.match(m[2], /^## When the text has a gap$/m);
  assert.match(m[2], /^8\. \*\*Review by risk\.\*\*$/m);
});

test('covers: method/REQ-48/work work skill steps are numbered 1 to 10', () => {
  const text = fs.readFileSync(path.join(plugin, 'skills', 'work', 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n');
  const lines = text.split('\n');
  const start = lines.indexOf('## Steps');
  assert.ok(start !== -1, 'no Steps section');
  let end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  if (end === -1) end = lines.length;
  const numbers = lines.slice(start + 1, end).filter(l => /^\d+\./.test(l)).map(l => Number(l.match(/^(\d+)\./)[1]));
  assert.deepStrictEqual(numbers, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test('covers: method/REQ-48/rules RULES.md has the lector and stops at a gap', () => {
  const rules = fs.readFileSync(path.join(plugin, 'RULES.md'), 'utf8').replace(/\r\n/g, '\n');
  assert.ok(rules.includes('On every piece, a fresh `augur:lector` reads the diff'));
  assert.ok(rules.includes('nobody writes code for it, you included'));
});
