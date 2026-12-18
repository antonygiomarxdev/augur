const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const plugin = path.resolve(__dirname, '..');
const inject = path.join(plugin, 'hooks', 'inject.js');

function run(root) {
  return spawnSync(process.execPath, [inject], {
    env: { ...process.env, CLAUDE_PLUGIN_ROOT: root },
    encoding: 'utf8',
  });
}

test('emits valid SessionStart JSON with the rules and a path to GUIDE.md that exists', () => {
  const r = run(plugin);
  assert.strictEqual(r.status, 0);
  const out = JSON.parse(r.stdout);
  assert.strictEqual(out.hookSpecificOutput.hookEventName, 'SessionStart');
  const text = out.hookSpecificOutput.additionalContext;
  assert.match(text, /Augur/);
  const m = text.match(/(\S+\/GUIDE\.md)/);
  assert.ok(m, 'no GUIDE.md path in the text');
  assert.ok(fs.existsSync(m[1]), 'GUIDE.md path does not exist: ' + m[1]);
});

test('uses the GitHub URL when the repo has no GUIDE.md', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'augur-'));
  const root = path.join(tmp, 'mods', 'augur');
  fs.mkdirSync(root, { recursive: true });
  fs.copyFileSync(path.join(plugin, 'RULES.md'), path.join(root, 'RULES.md'));
  const r = run(root);
  assert.strictEqual(r.status, 0);
  const text = JSON.parse(r.stdout).hookSpecificOutput.additionalContext;
  assert.ok(text.includes('https://github.com/antonygiomarxdev/augur/blob/main/GUIDE.md'));
  assert.ok(!text.includes('{DOCS}'));
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('exits 0 and prints nothing when the rules file is missing', () => {
  const r = run(path.join(os.tmpdir(), 'augur-missing-' + process.pid));
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, '');
});

// ---- merge SPEC-01-2 merge policy text ----

test('covers: merge/REQ-18/MG-4 the injected rules hold .puppeteering/config.json, auto and wait', () => {
  const r = run(plugin);
  assert.strictEqual(r.status, 0);
  const text = JSON.parse(r.stdout).hookSpecificOutput.additionalContext.toLowerCase();
  for (const s of ['.puppeteering/config.json', 'auto', 'wait']) assert.ok(text.includes(s), 'rules hold "' + s + '"');
});

test('covers: merge/REQ-18/MG-4 GUIDE.md no longer says "takes it to a merged pull request" and names the merge setting', () => {
  const guide = fs.readFileSync(path.join(plugin, '..', '..', 'GUIDE.md'), 'utf8').toLowerCase();
  assert.ok(!guide.includes('takes it to a merged pull request'), 'old wording gone');
  assert.ok(guide.includes('merge setting'), 'names the merge setting');
});
