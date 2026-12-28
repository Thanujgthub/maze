// Registers Maze with Claude Code, Codex, and 10+ other AI coding agents/IDEs.
import { agentStatus, configureAgent, getAgentAdapters, patchJson, patchSettings } from './infra/agents.js';

export { patchSettings, patchJson, getAgentAdapters, agentStatus, configureAgent };

export function listAgentStatuses() {
  return getAgentAdapters().map(agentStatus);
}

export function setAgentConnection(id, add, opts) {
  const adapter = getAgentAdapters().find((a) => a.id === id);
  if (!adapter) throw new Error(`unknown agent: ${id}`);
  return configureAgent(adapter, add, opts);
}

export async function main([action, ...args]) {
  const add = action === 'install' || action === 'init';
  const adapters = getAgentAdapters();
  const validTargets = new Set(['all', 'detected', ...adapters.map((a) => a.id)]);

  const requested = args.filter((a) => !a.startsWith('--'));
  const target = requested[0] || (action === 'init' ? 'detected' : 'all');
  for (const t of requested.length ? requested : [target]) {
    if (!validTargets.has(t)) throw new Error(`unknown target: ${t}; use ${[...validTargets].join(', ')}`);
  }

  let selected;
  if (target === 'all') {
    // Keep default `maze install` scoped to CLI agents (claude/codex) when detected, so existing scripts stay predictable.
    selected = adapters.filter((a) => a.kind === 'cli' && (add ? Boolean(a.cli()) : Boolean(a.cli()) || a.detect()));
    if (!selected.length && !add) selected = adapters.filter((a) => a.kind === 'cli');
  } else if (target === 'detected') {
    selected = adapters.filter((a) => a.detect() && (a.kind !== 'cli' || Boolean(a.cli())));
  } else {
    const ids = new Set(requested);
    selected = adapters.filter((a) => ids.has(a.id));
    if (add) selected = selected.filter((a) => a.kind !== 'cli' || Boolean(a.cli()));
  }

  if (!selected.length) {
    throw new Error(`not found on PATH or config dir: ${target === 'all' ? 'claude or codex' : target}`);
  }

  for (const adapter of selected) {
    for (const line of configureAgent(adapter, add)) console.log(line);
  }
  if (add) console.log(`Run "maze doctor" to verify all connections, or "maze uninstall ${target}" to undo.`);
}
