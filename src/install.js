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
  const badFlag = args.find((a) => a.startsWith('-'));
  if (badFlag) throw new Error(`unknown option: ${badFlag}; see "maze help"`);

  const add = action === 'install' || action === 'init';
  const adapters = getAgentAdapters();
  const validTargets = new Set(['all', 'detected', ...adapters.map((a) => a.id)]);

  const requested = args;
  const target = requested[0] || (action === 'init' ? 'detected' : 'all');
  for (const t of requested.length ? requested : [target]) {
    if (!validTargets.has(t)) throw new Error(`unknown target: ${t}; use ${[...validTargets].join(', ')}`);
  }

  let selected;
  if (!add && target === 'all') {
    selected = adapters.filter((a) => {
      const status = agentStatus(a);
      return status.mcpConfigured || status.hookConfigured || (a.kind === 'cli' && (Boolean(a.cli()) || a.detect()));
    });
    if (!selected.length) {
      console.log('Maze is not connected to any agent.');
      return;
    }
  } else if (target === 'all') {
    // Keep default `maze install` scoped to CLI agents (claude/codex) when detected, so existing scripts stay predictable.
    selected = adapters.filter((a) => a.kind === 'cli' && Boolean(a.cli()));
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
    try {
      for (const line of configureAgent(adapter, add)) console.log(line);
    } catch (err) {
      if (selected.length === 1) throw err;
      console.error(`${adapter.id}: ${err.message}`);
      process.exitCode = 1;
    }
  }
  if (add) console.log(`Run "maze doctor" to verify all connections, or "maze uninstall ${target}" to undo.`);
}
