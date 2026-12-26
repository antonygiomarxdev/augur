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

test('covers: method/REQ-51/work work skill stops when the scriba does not start', () => {
  const text = fs.readFileSync(path.join(plugin, 'skills', 'work', 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n');
  const lines = text.split('\n');
  const start = lines.indexOf('## When the scriba fails');
  assert.ok(start !== -1, 'no When the scriba fails section');
  let end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  if (end === -1) end = lines.length;
  const body = lines.slice(start + 1, end).join('\n');
  for (const s of ['the piece stops', 'not through Bash either', 'Fix the scriba', 'Use another scriba', 'Let the lead write in this project', 'Never set `leadWrites` without that yes', 'Where the owner already set `"leadWrites": true`, write the code', 'goes on as it was planned', 'change for the pieces that follow too', 'which costs more', 'it stays until the owner takes it off']) {
    assert.ok(body.includes(s), 'section mentions ' + s);
  }
  assert.ok(!body.includes('write the code in this session'), 'section does not allow writing in this session');
  for (const s of ['The lead writes code only where the owner set `"leadWrites": true` in `.augur/config.json`', 'After 3 rounds that do not converge, bring it to the owner with what failed in each round; with `"leadWrites": true` you may write it yourself instead', 'The auriga already has the round command of `scriba-pi` and `scriba-opencode`; for another scriba, add the command from its skill']) {
    assert.ok(text.includes(s), 'work skill mentions ' + s);
  }
});

test('covers: method/REQ-51/docs no document says the lead or the session writes when the scriba fails', () => {
  const root = path.resolve(plugin, '..', '..');
  const files = [
    path.join(root, 'README.md'),
    path.join(root, 'GUIDE.md'),
    path.join(root, 'ONBOARDING.md'),
    path.join(plugin, 'README.md'),
    path.join(plugin, 'RULES.md'),
    path.join(plugin, 'skills', 'work', 'SKILL.md'),
    path.join(plugin, 'skills', 'scriba-pi', 'SKILL.md'),
    path.join(plugin, 'skills', 'scriba-opencode', 'SKILL.md'),
  ];
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
    assert.doesNotMatch(text, /writes the code itself|or the session writes|write it yourself or/i, path.basename(file));
  }
  const rules = fs.readFileSync(path.join(plugin, 'RULES.md'), 'utf8').replace(/\r\n/g, '\n');
  assert.ok(rules.includes('A scriba that does not start stops the piece too'));
  assert.ok(rules.includes('unless `.augur/config.json` already says `"leadWrites": true`'));
  assert.ok(rules.includes('which only the owner decides'));
  const guide = fs.readFileSync(path.join(root, 'GUIDE.md'), 'utf8').replace(/\r\n/g, '\n');
  assert.ok(guide.includes('the lead writes the code only where the owner set `"leadWrites": true`'));
});

test('covers: method/REQ-53/texts the texts agree with each other', () => {
  const root = path.resolve(plugin, '..', '..');
  const work = fs.readFileSync(path.join(plugin, 'skills', 'work', 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n');
  const brief = fs.readFileSync(path.join(plugin, 'skills', 'brief', 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n');
  const rules = fs.readFileSync(path.join(plugin, 'RULES.md'), 'utf8').replace(/\r\n/g, '\n');
  const guide = fs.readFileSync(path.join(root, 'GUIDE.md'), 'utf8').replace(/\r\n/g, '\n');
  const team = fs.readFileSync(path.join(plugin, '..', 'cohors', 'skills', 'team', 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n');
  const opencode = fs.readFileSync(path.join(plugin, 'skills', 'scriba-opencode', 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n');
  const lines = work.split('\n');
  const start = lines.indexOf('## A one-line fix');
  const gap = lines.indexOf('## When the text has a gap');
  assert.ok(start !== -1, 'no A one-line fix section');
  assert.ok(gap !== -1, 'no When the text has a gap section');
  assert.ok(start < gap, 'A one-line fix comes before When the text has a gap');
  let end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  if (end === -1) end = lines.length;
  const body = lines.slice(start + 1, end).join('\n');
  for (const s of ['one place of one code file', 'it goes to an auriga like any other piece', 'in place of `augur:lector`', 'it needs a brief', 'is code.', 'with Scriptorium a request (`scriptorium:request`)', 'it goes through `scriptorium:fix`', 'The check is the project\'s tests.', 'No new test is required.', 'also try it by hand and say in your report how you tried it and what you saw']) {
    assert.ok(body.includes(s), 'section mentions ' + s);
  }
  for (const s of ['On every piece but a one-line fix (below)', '`AUGUR_LEAD_WRITES=1`, set by the owner in the environment, is the same permission for one session']) {
    assert.ok(work.includes(s), 'work skill mentions ' + s);
  }
  {
    const s = 'A one-line fix in code still goes to an `augur:auriga`';
    assert.ok(brief.includes(s), 'brief skill mentions ' + s);
  }
  for (const s of ['a one-line fix in code still goes to an `augur:auriga`', 'or the session has `AUGUR_LEAD_WRITES=1`', 'a one-line fix you read yourself']) {
    assert.ok(rules.includes(s), 'RULES.md mentions ' + s);
  }
  assert.ok(rules.includes('for a one-line fix, the project\'s tests, and a try by hand when none covers the change'), 'RULES.md mentions for a one-line fix, the project\'s tests, and a try by hand when none covers the change');
  const workDescLine = work.match(/^description: .*$/m);
  assert.ok(workDescLine, 'work skill has a description line');
  assert.ok(workDescLine[0].includes('or when the owner asks for a one-line fix'), 'work skill description mentions or when the owner asks for a one-line fix');
  assert.ok(workDescLine[0].includes('a one-line fix, the lead reads it'), 'work skill description mentions a one-line fix, the lead reads it');
  assert.ok(rules.includes('With Scriptorium, a fix to behavior that has an FRD goes through `scriptorium:fix` instead.'), 'RULES.md mentions With Scriptorium, a fix to behavior that has an FRD goes through scriptorium:fix instead');
  assert.ok(guide.includes('| A one-line fix in code | No brief: one `augur:auriga`'), 'GUIDE.md names the one-line fix row');
  assert.ok(!guide.includes('answer or do it'), 'GUIDE.md does not say answer or do it');
  assert.ok(guide.includes('reruns the check of every piece'), 'GUIDE.md mentions reruns the check of every piece');
  assert.ok(!guide.includes('reruns one check'), 'GUIDE.md does not say reruns one check');
  assert.ok(guide.includes('takes the `scriptorium:fix` row below'), 'GUIDE.md mentions takes the scriptorium:fix row below');
  assert.ok(guide.includes('a try by hand when none covers the change'), 'GUIDE.md mentions a try by hand when none covers the change');
  for (const s of ['For every piece, before you commit it: rerun its check yourself and have a fresh `augur:lector` read its diff', 'or the approved specs in a project with Scriptorium']) {
    assert.ok(team.includes(s), 'team skill mentions ' + s);
  }
  assert.ok(!team.includes('Rerun one check'), 'team skill does not say Rerun one check');
  const ol = opencode.split('\n');
  const ostart = ol.findIndex(l => l.startsWith('```'));
  assert.ok(ostart !== -1, 'no code block');
  let oend = ol.findIndex((l, i) => i > ostart && l.startsWith('```'));
  if (oend === -1) oend = ol.length;
  const block = ol.slice(ostart + 1, oend).join('\n');
  for (const s of ['OPENCODE_CONFIG_DIR="$(mktemp -d)"', 'OPENCODE_DISABLE_PROJECT_CONFIG=1', 'OPENCODE_DISABLE_CLAUDE_CODE=1', '"action":"skill","resource":"*","effect":"deny"', 'opencode --standalone run', '< /dev/null']) {
    assert.ok(block.includes(s), 'code block has ' + s);
  }
  const failStart = lines.indexOf('## When the scriba fails');
  assert.ok(failStart !== -1, 'no When the scriba fails section');
  let failEnd = lines.findIndex((l, i) => i > failStart && l.startsWith('## '));
  if (failEnd === -1) failEnd = lines.length;
  const failBody = lines.slice(failStart + 1, failEnd).join('\n');
  assert.ok(failBody.includes('the same with `AUGUR_LEAD_WRITES=1`'), 'When the scriba fails section mentions the same with AUGUR_LEAD_WRITES=1');
  assert.ok(failBody.includes('For this session only, the owner sets `AUGUR_LEAD_WRITES=1`'), 'When the scriba fails section mentions For this session only, the owner sets AUGUR_LEAD_WRITES=1');
  assert.ok(work.includes('you may write it yourself instead (the same with `AUGUR_LEAD_WRITES=1`)'), 'work skill mentions you may write it yourself instead');
  for (const [name, file] of [['GUIDE.md', path.join(root, 'GUIDE.md')], ['ONBOARDING.md', path.join(root, 'ONBOARDING.md')], ['plugins/augur/README.md', path.join(plugin, 'README.md')]]) {
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
    assert.ok(text.includes('AUGUR_LEAD_WRITES=1'), name + ' mentions AUGUR_LEAD_WRITES=1');
  }
  assert.ok(!guide.includes('`augur:lector`, always'), 'GUIDE.md does not say augur:lector, always');
  const rootReadme = fs.readFileSync(path.join(root, 'README.md'), 'utf8').replace(/\r\n/g, '\n');
  assert.ok(rootReadme.includes('a one-line fix, the lead reads'), 'README.md mentions a one-line fix, the lead reads');
  assert.ok(rootReadme.includes('a try by hand when none covers the change'), 'README.md mentions a try by hand when none covers the change');
  const pluginReadme = fs.readFileSync(path.join(plugin, 'README.md'), 'utf8').replace(/\r\n/g, '\n');
  assert.ok(pluginReadme.includes('of each built piece but a one-line fix'), 'plugins/augur/README.md mentions of each built piece but a one-line fix');
  const cohorsReadme = fs.readFileSync(path.join(plugin, '..', 'cohors', 'README.md'), 'utf8').replace(/\r\n/g, '\n');
  for (const s of ['Splits an approved brief or approved specs into pieces', 'reruns the check of every piece']) {
    assert.ok(cohorsReadme.includes(s), 'cohors README.md mentions ' + s);
  }
  assert.ok(opencode.includes('do not read or copy it'), 'scriba-opencode skill mentions do not read or copy it');
  assert.ok(!opencode.includes('copy its `provider` block'), 'scriba-opencode skill does not say copy its provider block');
  assert.ok(opencode.includes("this scriba cannot run the project's model"), 'scriba-opencode skill mentions this scriba cannot run the project\'s model');
});
