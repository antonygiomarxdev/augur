#!/usr/bin/env node
// augur: PostToolUseFailure hook that asks the model to report an unexpected failed command
// with an "Augur:" line. Only for the main session, a Bash failure, and not an interrupt.
// Any failure exits 0 with no output: a tool call must never fail because of this hook.
const TEXT = 'Augur: a command failed. If this failure was not expected (a check, CI, a scriba round, a build), tell the owner in one line that starts with "Augur:" and record it per the Augur rules; if it was expected (a grep with no match, a probe), ignore this.';

// Windows may leave stdin open without end: exit quietly after 1 s.
setTimeout(() => process.exit(0), 1000).unref();

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => { raw += c; });
process.stdin.on('error', () => process.exit(0));
process.stdin.on('end', () => {
  try {
    const input = JSON.parse(raw.replace(/^\uFEFF/, ''));
    if (input.tool_name !== 'Bash') return;
    if (input.agent_id) return; // a teammate or subagent
    if (input.is_interrupt) return;
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: { hookEventName: 'PostToolUseFailure', additionalContext: TEXT },
    }));
  } catch (e) {
    // Silent on purpose.
  }
});
