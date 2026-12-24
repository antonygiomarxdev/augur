#!/usr/bin/env node
// augur: PreToolUse hook (REQ-40). The lead does not write code: deny code writes in the main session.
const fs = require('fs');
const path = require('path');

const REASON = 'Augur: the lead does not write code. Delegate this piece to augur:auriga (see augur:work). If the scriba does not start, stop and tell the owner: nobody writes the code in its place, not through Bash either. Only the owner lets the lead write, with "leadWrites": true in .augur/config.json or AUGUR_LEAD_WRITES=1.';

const WRITE_TOOLS = new Set(['Write', 'Edit', 'MultiEdit']);
const CODE_EXTS = new Set(['js', 'mjs', 'cjs', 'jsx', 'ts', 'tsx', 'py', 'go', 'rs', 'java', 'kt', 'rb', 'php', 'cs', 'c', 'cpp', 'h', 'hpp', 'swift', 'sh', 'ps1', 'sql', 'vue', 'svelte']);
const SKIP_PREFIXES = ['.augur/', '.changeset/', 'docs/'];

// null to allow, { reason } to deny. Any error allows the call.
function decide(input, env, fsLike) {
  try {
    if (!input || typeof input !== 'object') return null;
    const e = env && typeof env === 'object' ? env : {};
    const f = fsLike || fs;
    if (!WRITE_TOOLS.has(String(input.tool_name || ''))) return null;
    if (input.agent_id) return null;
    if (e.AUGUR_LEAD_WRITES === '1') return null;

    const rootRaw = e.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
    const root = path.resolve(String(rootRaw));
    const configPath = path.join(root, '.augur', 'config.json');
    let cfg;
    try {
      cfg = JSON.parse(String(f.readFileSync(configPath, 'utf8')).replace(/^\uFEFF/, ''));
    } catch (err) {
      return null;
    }
    if (cfg && cfg.leadWrites === true) return null;

    const toolInput = input.tool_input && typeof input.tool_input === 'object' ? input.tool_input : {};
    const filePath = toolInput.file_path;
    if (typeof filePath !== 'string' || !filePath) return null;
    const resolved = path.resolve(root, filePath);

    let rootNorm = root.replace(/\\/g, '/').replace(/\/+$/, '');
    let fileNorm = resolved.replace(/\\/g, '/');
    if (/^[a-z]:/i.test(rootNorm) && /^[a-z]:/i.test(fileNorm)) {
      rootNorm = rootNorm.toLowerCase();
      fileNorm = fileNorm.toLowerCase();
    }
    if (!fileNorm.startsWith(rootNorm + '/')) return null;
    const rel = fileNorm.slice(rootNorm.length + 1);

    const lowRel = rel.toLowerCase();
    for (const prefix of SKIP_PREFIXES) {
      if (lowRel.startsWith(prefix)) return null;
    }
    const base = lowRel.slice(lowRel.lastIndexOf('/') + 1);
    const dot = base.lastIndexOf('.');
    if (dot < 0) return null;
    const ext = base.slice(dot + 1);
    if (!CODE_EXTS.has(ext)) return null;
    return { reason: REASON };
  } catch (err) {
    return null;
  }
}

// Read the PreToolUse JSON from stdin and print a deny, or nothing. hooks.json calls run(); a direct `node write-gate.js` does too.
function run() {
  setTimeout(() => process.exit(0), 1000).unref();
  let raw = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (c) => { raw += c; });
  process.stdin.on('error', () => process.exit(0));
  process.stdin.on('end', () => {
    try {
      const input = JSON.parse(raw.replace(/^\uFEFF/, ''));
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
