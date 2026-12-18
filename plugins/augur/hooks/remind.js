#!/usr/bin/env node
// augur: UserPromptSubmit hook that recalls the Augur flow on each work prompt of the main session,
// and asks the model to report, with an "Augur:" line, anything in the process that fails or does not fit.
// Any failure exits 0 with no output: a prompt must never fail because of this hook.
const TEXT = 'Augur: for new multi-step work, follow the flow: brief with the owner first (augur:brief), then the lead delegates each piece to a Sonnet subagent (augur:auriga) that drives the writer the project chose (pi, opencode or another) (augur:work), run the check and paste its output, review scaled by risk. The lead never blocks on a writer run. An agent team only when workers must talk (cohors:team). If a step fails, a skill does not fit the task, or a rule or hook pushes the wrong way, tell the owner in one line that starts with "Augur:". A follow-up, a question or a one-line fix: ignore this.';

// Windows may leave stdin open without end: exit quietly after 1 s.
setTimeout(() => process.exit(0), 1000).unref();

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => { raw += c; });
process.stdin.on('error', () => process.exit(0));
process.stdin.on('end', () => {
  try {
    const input = JSON.parse(raw.replace(/^﻿/, ''));
    if (input.agent_id) return; // a teammate or subagent
    const p = String(input.prompt || '').trim();
    if (p.startsWith('/') || p.length <= 15) return; // slash command or short reply
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: TEXT },
    }));
  } catch (e) {
    // Silent on purpose.
  }
});
