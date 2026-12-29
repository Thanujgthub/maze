// Agents tab: visual health doctor across 12+ AI tools, 1-click connect/disconnect, and project sync.
import { api, h } from '../lib.js';

export async function renderAgents(root, store) {
  root.replaceChildren(
    h('h1', { id: 'agents-title' }, 'Agents & system health'),
    h('p', { class: 'lead' }, 'Checking installed editors, CLIs, browser, and FFmpeg...'),
  );
  try {
    await store.refreshDoctor();
  } catch (err) {
    store.showError(err);
    return;
  }
  const doc = store.doctor;
  const syncMsg = h('div', { class: 'mt-sm' });
  const syncDirInput = h('input', { type: 'text', 'aria-label': 'Project folder containing maze.json', placeholder: doc.project?.dir || 'Project folder containing maze.json', value: doc.project?.dir || '' });

  const toggle = async (agent, connect) => {
    try {
      await api('/api/agents/toggle', { id: agent.id, connect });
      await renderAgents(root, store);
    } catch (err) {
      store.showError(err);
    }
  };

  root.replaceChildren(
    h('div', { class: 'row-inline justify-between' },
      h('div', {},
        h('h1', { id: 'agents-title' }, 'Agents & system health'),
        h('p', { class: 'lead' }, `${doc.connectedCount} connected · ${doc.detectedCount} detected of ${doc.agents.length} supported tools.`),
      ),
      h('button', { type: 'button', onclick: () => renderAgents(root, store) }, 'Refresh checks'),
    ),
    h('div', { class: 'health-grid' },
      doc.checks.map((c) =>
        h('div', { class: 'card' },
          h('div', { class: 'agent-head' },
            h('b', {}, c.label),
            h('span', { class: `tag ${c.ok ? 'ok' : 'warn'}` }, c.ok ? 'OK' : 'Notice'),
          ),
          h('p', { class: 'hint' }, c.detail),
        ),
      ),
    ),
    h('h2', { class: 'mt-lg' }, 'Connected AI agents & IDEs'),
    h('div', { class: 'agent-grid' },
      doc.agents.map((a) =>
        h('div', { class: 'card agent-card' },
          h('div', { class: 'agent-head' },
            h('b', {}, a.label),
            h('span', { class: `tag ${a.mcpConfigured ? 'ok' : a.detected ? 'accent' : ''}` },
              a.mcpConfigured ? 'Connected' : a.detected ? 'Detected' : 'Not found',
            ),
          ),
          h('p', { class: 'agent-path mono' }, a.mcpFile),
          a.hookConfigured !== null
            ? h('p', { class: 'hint' }, `Prompt auto-suggest hook: ${a.hookConfigured ? 'active' : 'off'}`)
            : h('p', { class: 'hint' }, 'Uses MCP tools (no native per-prompt hook)'),
          h('div', { class: 'row-inline' },
            a.mcpConfigured
              ? h('button', { type: 'button', class: 'small danger', onclick: () => toggle(a, false) }, 'Disconnect')
              : h('button', {
                  type: 'button',
                  class: 'small primary',
                  disabled: a.kind === 'cli' && !a.cliOnPath,
                  onclick: () => toggle(a, true),
                }, a.kind === 'cli' && !a.cliOnPath ? 'CLI not on PATH' : 'Connect'),
          ),
        ),
      ),
    ),
    h('div', { class: 'card mt-lg' },
      h('h3', {}, 'Project skill sync (maze sync)'),
      h('p', { class: 'hint' }, 'Projects pinned maze.json skills into .agents/skills/ and .claude/skills/ so teammates and any editor pick them up with zero MCP setup.'),
      h('form', {
        class: 'tester-form',
        onsubmit: async (e) => {
          e.preventDefault();
          try {
            const res = await api('/api/sync', { dir: syncDirInput.value.trim() });
            syncMsg.replaceChildren(h('p', { class: 'notice ok' }, `Synced ${res.synced.length} skills (${res.skipped.length} skipped).`));
          } catch (err) {
            syncMsg.replaceChildren(h('p', { class: 'notice bad' }, err.message));
          }
        },
      }, syncDirInput, h('button', { type: 'submit' }, 'Sync project')),
      syncMsg,
    ),
  );
}
