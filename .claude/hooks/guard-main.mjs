// PreToolUse hook for Bash: enforces the Git rules in CLAUDE.md, so they don't depend on the model remembering them.
// Blocks: commits, merges, rebases and resets while on main; any push to main; force pushes;
// deleting remote branches; pushing tags; merging pull requests through gh.
// Exit code 2 blocks the command and shows the message to Claude.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

let input;
try {
  input = JSON.parse(readFileSync(0, 'utf8'));
} catch {
  process.exit(0);
}

const cmd = String(input?.tool_input?.command ?? '');
if (!/\b(git|gh)\b/.test(cmd)) process.exit(0);

let branch = '';
try {
  branch = execFileSync('git', ['branch', '--show-current'], {
    cwd: input.cwd || process.env.CLAUDE_PROJECT_DIR || '.',
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }).trim();
} catch {
  // Not a git repository yet: nothing to protect.
}

const isPush = /\bgit\s+push\b/.test(cmd);
const targetsMain = /(?:^|[\s:])(?:refs\/heads\/)?main(?=\s|$|;|&|\|)/.test(cmd);
const reasons = [];

if (branch === 'main' && /\bgit\s+(commit|merge|rebase|cherry-pick|reset|revert|am|pull)\b/.test(cmd)) {
  reasons.push('You are on main, which only Volodymyr changes. Ask for a working branch first.');
}
if (isPush && (targetsMain || branch === 'main')) {
  reasons.push('Pushing to main is not allowed.');
}
if (isPush && /(\s--force(-with-lease|-if-includes)?\b|\s-[a-zA-Z]*f\b|\s\+\S)/.test(cmd)) {
  reasons.push('Force push is not allowed.');
}
if (isPush && /(\s--delete\b|\s-d\b|\s:\S|\s--tags\b|\s--follow-tags\b|\s--mirror\b|\s--all\b)/.test(cmd)) {
  reasons.push('Deleting remote branches, pushing tags or pushing all refs is not allowed.');
}
if (/\bgh\s+pr\s+merge\b/.test(cmd) || /\bgh\s+api\b[^|;&]*\/(merges|pulls\/\d+\/merge)\b/.test(cmd)) {
  reasons.push('Merging pull requests is not allowed.');
}

if (reasons.length) {
  console.error(`Blocked by .claude/hooks/guard-main.mjs:\n- ${reasons.join('\n- ')}\nDon't work around this: stop and ask Volodymyr.`);
  process.exit(2);
}
process.exit(0);
