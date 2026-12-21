#!/usr/bin/env node
// augur: PreToolUse hook (REQ-41). Killing a process by name ends other sessions' processes too: deny it on Bash.
const fs = require('fs');
const path = require('path');

const REASON = 'Augur: killing a process by name ends other sessions\' processes too. Kill only the PID you started (taskkill /PID <pid> /T /F, kill <pid>). To allow it, set AUGUR_KILL_BY_NAME=1.';

// The owner's personal hook patterns, copied as they are.
const PATTERNS = [
  /\btaskkill\b[^\n]*\s\/{1,2}im\b/i,
  /\bpkill\b/i,
  /\bkillall\b/i,
  /\bstop-process\b[^\n]*-(name|processname)\b/i,
  /\bwmic\b[^\n]*\bprocess\b[^\n]*\b(delete|terminate)\b/i,
];

// null to allow, { reason } to deny. Any error allows the call. agent_id is not filtered: subagents are covered too.
function decide(input, env, fsLike) {
  try {
    if (!input || typeof input !== 'object') return null;
    const e = env && typeof env === 'object' ? env : {};
    const f = fsLike || fs;
    if (String(input.tool_name || '') !== 'Bash') return null;
    if (e.AUGUR_KILL_BY_NAME === '1') return null;

    const rootRaw = e.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
    const configPath = path.join(path.resolve(String(rootRaw)), '.augur', 'config.json');
    try {
      f.readFileSync(configPath, 'utf8');
    } catch (err) {
      return null;
    }

    const toolInput = input.tool_input && typeof input.tool_input === 'object' ? input.tool_input : {};
    const command = toolInput.command;
    if (typeof command !== 'string' || !command) return null;
    return PATTERNS.some((p) => p.test(command)) ? { reason: REASON } : null;
  } catch (err) {
    return null;
  }
}

// Read the PreToolUse JSON from stdin and print a deny, or nothing. hooks.json calls run(); a direct `node kill-gate.js` does too.
function run() {
  setTimeout(() => process.exit(0), 1000).unref();
  let raw = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (c) => { raw += c; });
  process.stdin.on('error', () => process.exit(0));
  process.stdin.on('end', () => {
    try {
      const input = JSON.parse(raw.replace(/^﻿/, ''));
      const d = decide(input, process.env, fs);
      if (d) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: d.reason } }));
    } catch (e) {
      // Not parseable: not a call this hook judges.
    }
    process.exit(0);
  });
}

module.exports = { decide, run };

if (require.main === module) run();
