#!/usr/bin/env node
// augur: PreToolUse hook (REQ-18, docs/merge/specs/SPEC-01-1-merge-gate-hook.md).
// Under the project's merge setting "owner" (the default), the calls that merge are denied: the owner merges.
// Under "auto" they are allowed, unless the flow option (REQ-43) is "gitflow": then main is the owner's alone.
// Every other call, and input it cannot parse, is allowed.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const REASON = "This project's merge setting is owner (.augur/config.json): the owner merges. "
  + 'Give the owner the review and a merge recommendation (Merge: recommend or Merge: do not merge), and wait. '
  + 'This hook reads words, not shell: if the command only mentions push and main, or gh and merge (a commit message, a note), rewrite it without them.';

// The first of these refs that exists is the default branch the setting is read from.
const DEFAULT_REFS = ['origin/HEAD', 'origin/main', 'origin/master'];
const GIT_OPTS = { stdio: ['ignore', 'pipe', 'ignore'], timeout: 3000, encoding: 'utf8' };

function defaultRef(dir) {
  for (const ref of DEFAULT_REFS) {
    try {
      execFileSync('git', ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`], { ...GIT_OPTS, cwd: dir });
      return ref;
    } catch (e) {
      // This ref is missing: try the next.
    }
  }
  return null;
}

// The config text at the ref, or null when neither file is there.
function committedConfig(dir, ref) {
  for (const file of ['.augur/config.json', '.puppeteering/config.json']) {
    try {
      return execFileSync('git', ['show', `${ref}:${file}`], { ...GIT_OPTS, cwd: dir });
    } catch (e) {
      // Not at this ref: try the next.
    }
  }
  return null;
}

// REQ-29: the config from the remote default branch when there is one, else from the working tree; null when unreadable.
function readConfig(root) {
  const dir = String(root || '.');
  const ref = defaultRef(dir);
  if (ref) {
    const text = committedConfig(dir, ref);
    if (text === null) return null;
    try {
      return JSON.parse(text.replace(/^\uFEFF/, ''));
    } catch (e) {
      return null;
    }
  }
  const current = path.join(dir, '.augur', 'config.json');
  const legacy = path.join(dir, '.puppeteering', 'config.json');
  try {
    const file = fs.existsSync(current) ? current : legacy;
    return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  } catch (e) {
    return null;
  }
}

// 'auto' only when the config says so; anything else, a missing or unreadable file included, is 'owner'.
function mergeSetting(root) {
  const cfg = readConfig(root);
  return cfg && cfg.merge === 'auto' ? 'auto' : 'owner';
}

// REQ-43: 'gitflow' only when the config says exactly that; anything else is 'trunk'.
function flowSetting(root) {
  const cfg = readConfig(root);
  return cfg && cfg.flow === 'gitflow' ? 'gitflow' : 'trunk';
}

const MERGE_TOOL = /(merge_pull_request|enable_pr_auto_merge)$/;

// MG-2: a coarse word rule, not a shell parser. Four reviews found a new bypass after each parser fix, so the hook
// reads no shell syntax: it lowercases the text, reads ${IFS} and $IFS as spaces, drops quotes, backslashes, braces,
// commas and $, and looks at words (runs of letters, digits, _, - and .). A command that only mentions the words is
// denied too, and the reason asks for it to be rewritten. GitHub branch protection is the real gate.
function wordList(command) {
  const text = command.toLowerCase().replace(/\$\{ifs\}|\$ifs/g, ' ').replace(/["'\\{},$]/g, '');
  return text.split(/[^a-z0-9_.-]+/).filter(Boolean);
}

function words(command) {
  return new Set(wordList(command));
}

function pushesMain(command) {
  const w = words(command);
  return w.has('push') && (w.has('main') || w.has('master'));
}

function mergesPr(command) {
  const w = words(command);
  return w.has('merge') && (w.has('gh') || w.has('pulls'));
}

// Raw tokens with quotes grouped and stripped, so a quoted value is one token.
function rawTokens(command) {
  const out = [];
  let cur = '';
  let q = null;
  for (const ch of command) {
    if (q) {
      if (ch === q) q = null;
      else cur += ch;
    } else if (ch === '"' || ch === "'") {
      q = ch;
    } else if (/\s/.test(ch)) {
      if (cur) { out.push(cur); cur = ''; }
    } else {
      cur += ch;
    }
  }
  if (cur) out.push(cur);
  return out;
}

// Repo from --repo/-R anywhere, else from a repos/OWNER/REPO/ url path.
function commandRepo(command) {
  const t = rawTokens(command);
  for (let i = 0; i < t.length; i += 1) {
    const tok = t[i];
    if (tok === '--repo' || tok === '-R') {
      if (i + 1 < t.length) return t[i + 1];
    } else if (tok.startsWith('--repo=')) {
      return tok.slice(7);
    } else if (tok.startsWith('-R=')) {
      return tok.slice(3);
    }
  }
  const m = command.match(/repos\/([\w.-]+\/[\w.-]+)\//i);
  return m ? m[1] : null;
}

// Flags after `merge` that consume the next token; their =value forms are one token.
const VALUE_FLAGS = new Set(['--body', '-b', '--body-file', '-F', '--subject', '-t', '--match-head-commit', '--author-email', '-A', '--repo', '-R']);

function mergeSelector(command) {
  const t = rawTokens(command);
  let i = t.findIndex((x) => x.toLowerCase() === 'merge');
  if (i === -1) return null;
  for (i += 1; i < t.length; i += 1) {
    const tok = t[i];
    if (tok.startsWith('-')) {
      if (VALUE_FLAGS.has(tok)) i += 1;
      continue;
    }
    return tok;
  }
  return null;
}

// REQ-43: what to look up for a Bash merge call; null when no PR can be identified (API form without a number).
function bashDescriptor(command) {
  const list = wordList(command);
  const ghPrMerge = list.some((w, i) => w === 'pr' && list[i + 1] === 'merge');
  const repo = commandRepo(command);
  if (!ghPrMerge) {
    const m = command.match(/pulls\/(\d+)\/merge/i);
    return m ? { number: m[1], repo, selector: null } : null;
  }
  const sel = mergeSelector(command);
  if (!sel) return { number: null, repo, selector: null };
  return /^\d+$/.test(sel) ? { number: sel, repo, selector: null } : { number: null, repo, selector: sel };
}

// MCP merge tools carry the number and owner/repo in tool_input.
function mcpDescriptor(input) {
  const ti = (input && input.tool_input) || {};
  const raw = ti.pullNumber !== undefined ? ti.pullNumber : (ti.pull_number !== undefined ? ti.pull_number : ti.number);
  const number = (typeof raw === 'number' || typeof raw === 'string') && /^\d+$/.test(String(raw)) ? String(raw) : null;
  const repo = typeof ti.owner === 'string' && ti.owner && typeof ti.repo === 'string' && ti.repo ? `${ti.owner}/${ti.repo}` : null;
  return { number, repo, selector: null };
}

// REQ-43: the PR's base branch from gh; errors are left for decide to catch.
function ghBase(descriptor, dir) {
  const d = descriptor || {};
  const target = d.number || d.selector;
  const args = ['pr', 'view', ...(target ? [String(target)] : []), ...(d.repo ? ['--repo', String(d.repo)] : []), '--json', 'baseRefName', '--jq', '.baseRefName'];
  return execFileSync('gh', args, { stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000, encoding: 'utf8', cwd: dir }).trim();
}

const FLOW_MAIN_REASON = 'In gitflow only the owner moves main, via a release PR from develop. '
  + 'Push the feature branch and open a PR to develop. '
  + 'This hook reads words, not shell: if the command only mentions push and main, rewrite it.';

const FLOW_PR_MAIN_REASON = 'This PR targets main: in gitflow only the owner merges into main (a release PR from develop). '
  + 'Give the owner the review and a merge recommendation (Merge: recommend or Merge: do not merge), and wait.';

const FLOW_BASE_REASON = 'The PR base branch could not be read, so this hook cannot tell whether it targets main: in gitflow the owner merges. '
  + 'Give the owner the review and a merge recommendation (Merge: recommend or Merge: do not merge), and wait.';

// REQ-43: one command may merge one PR; batch merges hide a main-bound PR behind a develop-bound one.
const FLOW_MULTI_REASON = 'This command merges more than one PR, and in gitflow this hook checks one PR at a time: '
  + 'one command may merge one PR, run the merges one at a time.';

// null to allow, { reason } to deny.
function decide(input, setting, lookup, flow) {
  if (!input || typeof input !== 'object') return null;
  const tool = String(input.tool_name || '');
  const command = tool === 'Bash' ? String((input.tool_input && input.tool_input.command) || '') : '';
  if (setting === 'auto') {
    if (flow !== 'gitflow') return null;
    if (tool === 'Bash' && pushesMain(command)) return { reason: FLOW_MAIN_REASON };
    let descriptor = null;
    if (MERGE_TOOL.test(tool)) {
      descriptor = mcpDescriptor(input);
      if (!descriptor.number || !descriptor.repo) return { reason: FLOW_BASE_REASON };
    } else if (tool === 'Bash' && mergesPr(command)) {
      const list = wordList(command);
      let count = 0;
      for (let i = 0; i + 1 < list.length; i += 1) if (list[i] === 'pr' && list[i + 1] === 'merge') count += 1;
      count += (command.match(/pulls\/\d+\/merge/gi) || []).length;
      if (count > 1) return { reason: FLOW_MULTI_REASON };
      descriptor = bashDescriptor(command);
      if (!descriptor) return { reason: FLOW_BASE_REASON };
    } else {
      return null;
    }
    let base = null;
    try {
      base = lookup ? lookup(descriptor) : null;
    } catch (e) {
      base = null;
    }
    const branch = typeof base === 'string' ? base.trim().toLowerCase() : '';
    if (!branch) return { reason: FLOW_BASE_REASON };
    if (branch === 'main' || branch === 'master') return { reason: FLOW_PR_MAIN_REASON };
    return null;
  }
  // Owner setting (or anything else): the flow option does not change it.
  if (MERGE_TOOL.test(tool)) return { reason: REASON };
  if (tool !== 'Bash') return null;
  return (pushesMain(command) || mergesPr(command)) ? { reason: REASON } : null;
}

// Read the PreToolUse JSON from stdin and print a deny, or nothing. hooks.json calls run(); a direct `node merge-gate.js` does too.
function run() {
  // The base lookup can take up to 5 s; hooks.json allows 10 s.
  setTimeout(() => process.exit(0), 8000).unref();
  let raw = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (c) => { raw += c; });
  process.stdin.on('error', () => process.exit(0));
  process.stdin.on('end', () => {
    try {
      const input = JSON.parse(raw.replace(/^\uFEFF/, ''));
      // Read the setting (git calls) only for a call that would be denied under owner.
      let d = null;
      if (decide(input, 'owner')) {
        const dir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
        const setting = mergeSetting(dir);
        const flow = setting === 'auto' ? flowSetting(dir) : 'trunk';
        d = decide(input, setting, (x) => ghBase(x, dir), flow);
      }
      if (d) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: d.reason } }));
    } catch (e) {
      // Not parseable: not a call this hook judges.
    }
    process.exit(0);
  });
}

module.exports = { mergeSetting, flowSetting, decide, run };

if (require.main === module) run();
