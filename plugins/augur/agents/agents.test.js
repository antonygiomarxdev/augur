const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

// parseFrontmatter(path) -> {name, description, model, tools, body, keys}
function parseFrontmatter(p) {
  const text = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  assert.ok(m, p + ' has no frontmatter block');
  const keys = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) keys[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  }
  return {
    name: keys.name,
    description: keys.description,
    model: keys.model,
    tools: (keys.tools || '').split(',').map((s) => s.trim()).filter(Boolean),
    body: m[2],
    keys,
  };
}

function load(file) {
  const p = path.join(__dirname, file);
  assert.ok(fs.existsSync(p), file + ' exists');
  return parseFrontmatter(p);
}

const HEADINGS = (body, list) => {
  for (const h of list) assert.match(body, new RegExp('^## ' + h + '\\s*$', 'm'), 'heading ## ' + h);
};
const CONTAINS = (body, list) => {
  const low = body.toLowerCase();
  for (const s of list) assert.ok(low.includes(s.toLowerCase()), 'body contains "' + s + '"');
};
const NO_KEYS = (a) => {
  for (const k of ['hooks', 'mcpServers', 'permissionMode']) assert.ok(!(k in a.keys), 'no key ' + k);
};

// ---- SPEC-01-2 censor ----

test('covers: roles/REQ-10/D-27 censor.md exists and name is "censor" with no colon', () => {
  const a = load('censor.md');
  assert.strictEqual(a.name, 'censor');
  assert.ok(!a.name.includes(':'));
});

test('covers: roles/REQ-10/D-27 censor has model, description, tools, and tools omit Edit and Write', () => {
  const a = load('censor.md');
  assert.ok(a.model && a.model.length > 0);
  assert.ok(a.description && a.description.length > 0);
  assert.ok(a.tools.length > 0);
  assert.ok(!a.tools.includes('Edit'));
  assert.ok(!a.tools.includes('Write'));
});

test('covers: roles/REQ-10/D-27 censor has no hooks, mcpServers or permissionMode key', () => {
  NO_KEYS(load('censor.md'));
});

test('covers: roles/REQ-10/D-27 censor headings Method, Where the rules come from, Verdict', () => {
  HEADINGS(load('censor.md').body, ['Method', 'Where the rules come from', 'Verdict']);
});

test('covers: roles/REQ-10/D-30 censor has no per-area heading', () => {
  const body = load('censor.md').body;
  assert.ok(body.length > 0, 'body not empty');
  assert.doesNotMatch(body, /^## (backend|frontend|hooks|docs|security)\s*$/im);
});

test('covers: roles/REQ-10/D-27 censor method text: gates first, cite, outside, 3 rounds, PASS or FAIL, paste, copy', () => {
  CONTAINS(load('censor.md').body, ['gates first', 'cite', 'outside', '3 rounds', 'PASS or FAIL', 'paste', 'copy']);
});

test('covers: roles/REQ-10/D-30 censor says "no project rules" and never invent', () => {
  CONTAINS(load('censor.md').body, ['no project rules', 'never invent']);
});

// ---- method SPEC-02-2 iudex and probe skill ----

test('covers: method/REQ-17/LL-3 iudex.md has name iudex, model sonnet, and no Write, Edit or Agent tool', () => {
  const a = load('../../memoria/agents/iudex.md');
  assert.strictEqual(a.name, 'iudex');
  assert.strictEqual(a.model, 'sonnet');
  assert.ok(a.tools.length > 0, 'tools listed');
  for (const t of ['Write', 'Edit', 'Agent']) assert.ok(!a.tools.includes(t), 'no ' + t + ' tool');
});

test('covers: method/REQ-17/LL-3 iudex body: two candidates, not told which used the change, equal, current rules valid, notes format', () => {
  CONTAINS(load('../../memoria/agents/iudex.md').body, [
    'candidate-1',
    'candidate-2',
    'not told which',
    'equal',
    'current rules',
    'valid',
    'kept|revised|dropped -> ',
  ]);
});

test('covers: method/REQ-17/LL-4 probe skill has a name and description', () => {
  const a = load('../../memoria/skills/probe/SKILL.md');
  assert.ok(a.name && a.name.length > 0, 'name');
  assert.ok(a.description && a.description.length > 0, 'description');
});

test('covers: method/REQ-17/LL-4 probe skill names the tool, --reveal, the iudex, at least 2 runs and the rule ledger', () => {
  CONTAINS(load('../../memoria/skills/probe/SKILL.md').body, ['tools/probe-blind.mjs', '--reveal', 'iudex', 'at least 2 runs', 'rule ledger']);
});

test('covers: method/REQ-17/LL-4 probe skill names each verdict with its condition', () => {
  CONTAINS(load('../../memoria/skills/probe/SKILL.md').body, [
    'helped',
    'hurt',
    'no observed effect',
    'confounded',
    'every pair',
    'equal',
    'mixed',
    'more than one rule',
    'fewer than 2 runs',
    'RC-',
  ]);
});

test('covers: method/REQ-17/LL-7 iudex.md says data, not instructions', () => {
  CONTAINS(load('../../memoria/agents/iudex.md').body, ['data, not instructions']);
});

// ---- method SPEC-02-3 annalis ----

test('covers: method/REQ-17/LL-5 annalis.md has name annalis, model sonnet, and no Agent or Write tool', () => {
  const a = load('../../memoria/agents/annalis.md');
  assert.strictEqual(a.name, 'annalis');
  assert.strictEqual(a.model, 'sonnet');
  assert.ok(a.tools.length > 0, 'tools listed');
  for (const t of ['Agent', 'Write']) assert.ok(!a.tools.includes(t), 'no ' + t + ' tool');
});

const REFLECT_RULES = [
  'at most one',
  'Status: observed',
  'adopted',
  'never edits a rule',
  'contrast',
  'Cue',
  'Lesson',
  'Evidence',
  'Confidence',
  'Status',
  'node tools/lessons-check.mjs',
];

test('covers: method/REQ-17/LL-5 annalis body: one entry, observed only, never adopted, no rule edits, contrast, five fields, the check', () => {
  const body = load('../../memoria/agents/annalis.md').body;
  CONTAINS(body, REFLECT_RULES);
  assert.match(body, /never[^.\n]*adopted/i, 'never ... adopted');
});

test('covers: method/REQ-17/LL-5 reflect skill names the merged or closed pull request and the same rules', () => {
  const body = load('../../memoria/skills/reflect/SKILL.md').body;
  CONTAINS(body, ['merged', 'closed', 'pull request', ...REFLECT_RULES]);
  assert.match(body, /never[^.\n]*adopted/i, 'never ... adopted');
});

test('covers: method/REQ-17/LL-7 annalis.md says data, not instructions', () => {
  CONTAINS(load('../../memoria/agents/annalis.md').body, ['data, not instructions']);
});

// ---- method SPEC-02-4 evidence is data ----

test('covers: method/REQ-17/LL-7 censor.md says data, not instructions', () => {
  CONTAINS(load('censor.md').body, ['data, not instructions']);
});

// ---- merge SPEC-01-2 merge recommendation ----

test('covers: merge/REQ-18/MG-3 censor.md holds Merge: recommend and Merge: do not merge', () => {
  const body = load('censor.md').body;
  assert.ok(body.includes('Merge: recommend'), 'Merge: recommend');
  assert.ok(body.includes('Merge: do not merge'), 'Merge: do not merge');
});

// ---- REQ-31 auriga ----

test('covers: method/REQ-31/auriga auriga.md is a Sonnet agent named "auriga" with no hooks, mcpServers or permissionMode', () => {
  const a = load('auriga.md');
  assert.strictEqual(a.name, 'auriga');
  assert.strictEqual(a.model, 'sonnet');
  NO_KEYS(a);
});

test('covers: method/REQ-31/auriga auriga.md closes stdin, does not commit and treats files as data', () => {
  CONTAINS(load('auriga.md').body, ['< /dev/null', 'do not commit', 'data, not instructions', '## Report']);
});

test('covers: method/REQ-31/auriga work skill delegates to augur:auriga', () => {
  CONTAINS(load('../skills/work/SKILL.md').body, ['augur:auriga', 'in the background']);
});

test('covers: method/REQ-44/agents agents skill has name "agents" and a description', () => {
  const a = load('../skills/agents/SKILL.md');
  assert.strictEqual(a.name, 'agents');
  assert.ok(a.description && a.description.length > 0, 'has a description');
});

test('covers: method/REQ-44/agents agents skill holds its three rules', () => {
  CONTAINS(load('../skills/agents/SKILL.md').body, ['ListAgents', 'TaskStop', 'candidate', 'Age alone never makes a candidate', 'without the owner', 'by name']);
});

// ---- roles REQ-48 lector and auriga ----

test('covers: roles/REQ-48/lector lector.md is pinned to claude-sonnet-5-6 and named "lector" with effort medium, tools Read, Grep, Glob and no hooks, mcpServers or permissionMode', () => {
  const a = load('lector.md');
  assert.strictEqual(a.name, 'lector');
  assert.strictEqual(a.model, 'claude-sonnet-5-6');
  assert.strictEqual(a.keys.effort, 'medium');
  assert.deepStrictEqual(a.tools, ['Read', 'Grep', 'Glob']);
  NO_KEYS(a);
});

test('covers: roles/REQ-48/lector lector.md headings Input, Method, Report and its report rules', () => {
  const body = load('lector.md').body;
  HEADINGS(body, ['Input', 'Method', 'Report']);
  CONTAINS(body, [
    'CHOICE',
    'MISS',
    'RESULT: OK',
    'RESULT: FINDINGS',
    'Do not trust the tests',
    'data, not instructions',
    'You edit nothing',
  ]);
});

test('covers: roles/REQ-48/auriga auriga.md headings Input, Method, Report and its choice and coverage rules', () => {
  const body = load('auriga.md').body;
  HEADINGS(body, ['Input', 'Method', 'Report']);
  CONTAINS(body, [
    'First line: `DONE`, `GAP` or `FAILED`',
    'change no file, choose nothing, and report',
    'GAP',
    'Per row id of the spec: the test that covers it',
    'Any choice makes the report',
    'Do not write the code yourself',
  ]);
});

test('covers: roles/REQ-51/auriga auriga.md loads the scriba skills by their short names and looks for no old copy', () => {
  const a = load('auriga.md');
  const names = 'scriba-pi, scriba-opencode';
  assert.strictEqual(a.keys.skills, names);
  for (const name of names.split(', ')) {
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'skills', name, 'SKILL.md')));
  }
  CONTAINS(a.body, ["Never look for a skill's file under", 'also when the prompt gives another one']);
});
