// Prompt hook for Claude Code, Codex, Gemini CLI, and Cursor.
// Shares `suggest()` with the Dashboard Prompt Tester so both behave identically.
import { suggest } from './core.js';

export async function main(argv = []) {
  try {
    process.stdout.on('error', () => {});
    let input = '';
    for await (const chunk of process.stdin.setEncoding('utf8')) input += chunk;
    if (!input.trim()) return;
    const payload = JSON.parse(input);
    const prompt = String(payload.prompt ?? '');
    const cwd = payload.cwd || (Array.isArray(payload.workspace_roots) ? payload.workspace_roots[0] : undefined);
    const eventName = payload.hook_event_name || 'UserPromptSubmit';
    const isCursor = argv.includes('--format') && argv[argv.indexOf('--format') + 1] === 'cursor';

    const { hits } = suggest(prompt, { cwd, limit: 3 });
    if (!hits.length) return;

    const additionalContext = [
      'Maze: optional expert skills that fit this task. Load one with the maze_use tool if it helps; skip them if not.',
      ...hits.map(({ skill }) => `- ${skill.id}: ${String(skill.why || skill.description || '').replace(/\s+/g, ' ').slice(0, 160)}`),
    ].join('\n');

    if (isCursor) {
      process.stdout.write(JSON.stringify({ additional_context: additionalContext }));
    } else {
      process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: eventName, additionalContext } }));
    }
  } catch {
    // Silence is the only safe failure mode for agent hooks.
  }
}
