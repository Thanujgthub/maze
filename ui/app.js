// Maze v2 Dashboard entrypoint: routing, shared state, and Skill Inspector drawer.
import { api, formatBytes, h } from './lib.js';
import { renderAgents } from './views/agents.js';
import { renderBuild } from './views/build.js';
import { renderResults } from './views/results.js';
import { renderSkills } from './views/skills.js';

const VIEWS = {
  build: { el: () => document.getElementById('build-view'), title: 'Build - Maze' },
  results: { el: () => document.getElementById('results-view'), title: 'Results - Maze' },
  skills: { el: () => document.getElementById('skills-view'), title: 'Skills - Maze' },
  agents: { el: () => document.getElementById('agents-view'), title: 'Agents - Maze' },
};

export const store = {
  state: null,
  jobs: [],
  activeJobId: null,
  doctor: null,
  showError(err) {
    const el = document.getElementById('status');
    el.textContent = typeof err === 'string' ? err : err?.message || 'Something went wrong.';
    el.hidden = false;
  },
  clearError() {
    document.getElementById('status').hidden = true;
  },
  async refreshState() {
    this.state = await api('/api/state');
    return this.state;
  },
  async refreshJobs() {
    const { jobs } = await api('/api/jobs');
    this.jobs = jobs || [];
    return this.jobs;
  },
  async refreshDoctor(dir) {
    const q = dir ? `?${new URLSearchParams({ dir })}` : '';
    this.doctor = await api(`/api/doctor${q}`);
    return this.doctor;
  },
  navigate(hash) {
    location.hash = `#${hash}`;
  },
  closeInspector,
  openInspector,
};

function closeInspector() {
  document.getElementById('inspector').hidden = true;
  document.getElementById('drawer-backdrop').hidden = true;
}

async function openInspector(id) {
  const drawer = document.getElementById('inspector');
  const backdrop = document.getElementById('drawer-backdrop');
  drawer.replaceChildren(
    h('div', { class: 'drawer-head' }, h('h2', {}, 'Loading skill...'), h('button', { type: 'button', onclick: closeInspector }, 'Close')),
  );
  drawer.hidden = false;
  backdrop.hidden = false;
  try {
    const info = await api(`/api/inspect?${new URLSearchParams({ id })}`);
    const safetyFlags = (info.flags || []).filter((f) => f !== 'needs-key');
    const needsKey = (info.flags || []).includes('needs-key');
    const ghUrl = info.repo && !info.repo.startsWith('local/') && info.ref ? `https://github.com/${info.repo}/tree/${info.ref}${info.path ? `/${info.path}` : ''}` : null;
    drawer.replaceChildren(
      ...[
        h('div', { class: 'drawer-head' },
          h('div', {},
            h('h2', {}, info.name),
            h('p', { class: 'muted mono mt-sm' }, info.id),
          ),
          h('button', { type: 'button', onclick: closeInspector }, 'Close'),
        ),
        h('div', { class: 'row-inline' },
          h('span', { class: `tag ${info.cached ? 'ok' : ''}` }, info.cached ? 'On this computer' : 'Remote (not cached)'),
          h('span', { class: `tag ${info.custom ? 'accent' : info.vetted ? 'ok' : 'warn'}` }, info.custom ? 'Custom' : info.vetted ? 'Reviewed' : 'Not reviewed'),
          needsKey ? h('span', { class: 'tag key' }, 'Paid API key') : null,
          safetyFlags.length ? h('span', { class: 'tag bad' }, `Risk flags: ${safetyFlags.join(', ')}`) : null,
        ),
        info.why ? h('p', {}, info.why) : null,
        h('dl', { class: 'facts' },
          h('dt', {}, 'Size'), h('dd', {}, formatBytes(info.size)),
          h('dt', {}, 'Licence'), h('dd', {}, info.license || 'Licence not stated'),
          h('dt', {}, 'Commit'), h('dd', { class: 'mono' }, info.ref ? info.ref.slice(0, 12) : 'Local'),
          h('dt', {}, 'Record'), h('dd', {}, `${info.stats?.uses || 0} uses · ${info.stats?.wins || 0} wins · ${info.stats?.losses || 0} losses`),
          ghUrl ? [h('dt', {}, 'Source'), h('dd', {}, h('a', { href: ghUrl, target: '_blank', rel: 'noopener noreferrer' }, 'View pinned commit on GitHub'))] : null,
        ),
        info.files?.length
          ? h('div', {},
              h('h3', {}, `Files (${info.files.length})`),
              h('div', { class: 'file-pills mt-sm' }, info.files.slice(0, 20).map((f) => h('span', { class: 'tag mono' }, f.path))),
            )
          : null,
        h('div', {},
          h('h3', {}, 'SKILL.md'),
          h('pre', { class: 'mt-sm' }, info.skillMd || '(empty)'),
        ),
      ].filter(Boolean),
    );
  } catch (err) {
    drawer.replaceChildren(
      h('div', { class: 'drawer-head' }, h('h2', {}, 'Could not load skill'), h('button', { type: 'button', onclick: closeInspector }, 'Close')),
      h('p', { class: 'notice bad' }, err.message),
    );
  }
}

function activeView() {
  const key = location.hash.replace(/^#/, '');
  // Preserve compatibility with legacy #create and #inventory URLs.
  if (key === 'create') return 'build';
  if (key === 'inventory') return 'skills';
  return VIEWS[key] ? key : 'build';
}

function renderActive() {
  const view = activeView();
  for (const [key, meta] of Object.entries(VIEWS)) {
    meta.el().hidden = key !== view;
  }
  for (const a of document.querySelectorAll('nav a')) {
    if (a.getAttribute('href') === `#${view}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  document.title = VIEWS[view].title;
  if (view === 'build') renderBuild(VIEWS.build.el(), store);
  if (view === 'results') renderResults(VIEWS.results.el(), store);
  if (view === 'skills') renderSkills(VIEWS.skills.el(), store);
  if (view === 'agents') renderAgents(VIEWS.agents.el(), store);
}

async function boot() {
  document.getElementById('drawer-backdrop').addEventListener('click', closeInspector);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeInspector();
  });
  window.addEventListener('hashchange', renderActive);
  try {
    await store.refreshState();
    await store.refreshJobs();
    renderActive();
  } catch (err) {
    store.showError(err);
  }
}

boot();
