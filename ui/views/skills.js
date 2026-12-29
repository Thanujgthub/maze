// Skills tab: ranked BM25F search, On-computer/Kept/Custom/Packs filters, Skill Inspector,
// Create/Import custom skills, Live Prompt Tester, and storage cap controls.
import { api, compact, formatBytes, h, plural } from '../lib.js';

let filterMode = 'all';
let fieldFilter = '';
let searchQuery = '';
let remoteHits = [];
let remoteSearched = false;
let testerOutput = null;
let showAddForm = false;
let capMessage = null;
let searchReq = 0;

export function renderSkills(root, store) {
  const { fields = [], skills = [], packs = [], usage = { bytes: 0, cap: 0, count: 0 } } = store.state || {};

  const rowsList = h('ul', { class: 'rows mt-sm' });
  const countEl = h('p', { class: 'hint' });
  const remoteWrap = h('div', { class: 'mt-lg', hidden: !remoteHits.length && !remoteSearched });
  const testerResult = h('div', { class: 'mt-sm' });
  const capNote = h('div', { class: 'mt-sm' }, capMessage ? h('p', { class: `notice ${capMessage.kind}` }, capMessage.text) : null);

  const renderRows = async () => {
    const mine = ++searchReq;
    if (filterMode === 'packs') {
      countEl.textContent = plural(packs.length, 'pack');
      rowsList.replaceChildren(
        h('li', { class: 'skill-row' },
          h('div', { class: 'packs-grid span-all' },
            packs.map((p) =>
              h('div', { class: 'card stack-gap' },
                h('div', { class: 'row-inline justify-between' },
                  h('h3', {}, p.title),
                  h('span', { class: `tag ${p.builtin ? 'accent' : 'ok'}` }, p.builtin ? 'Built-in' : 'Custom'),
                ),
                h('p', { class: 'hint' }, p.description || ''),
                h('p', { class: 'mono hint' }, `${p.members.length} skills · field: ${p.field}`),
                h('div', { class: 'row-inline' },
                  h('button', { type: 'button', class: 'small', onclick: () => store.openInspector(p.members[0]) }, 'Inspect lead skill'),
                  !p.builtin
                    ? h('button', {
                        type: 'button',
                        class: 'small danger',
                        onclick: async () => {
                          try {
                            await api('/api/packs/delete', { id: p.id });
                            await store.refreshState();
                            renderSkills(root, store);
                          } catch (err) {
                            store.showError(err);
                          }
                        },
                      }, 'Delete pack')
                    : null,
                ),
              ),
            ),
          ),
        ),
      );
      return;
    }

    let pool = skills;
    if (filterMode === 'cached') pool = pool.filter((s) => s.cached);
    if (filterMode === 'kept') pool = pool.filter((s) => s.pinned);
    if (filterMode === 'custom') pool = pool.filter((s) => s.custom);
    if (fieldFilter) pool = pool.filter((s) => s.fields?.includes(fieldFilter));

    if (searchQuery.trim()) {
      try {
        const { local } = await api(`/api/find?${new URLSearchParams({ q: searchQuery.trim(), field: fieldFilter, explain: '1' })}`);
        if (mine !== searchReq) return;
        const rankedIds = new Map((local || []).map((h, i) => [h.skill.id, i]));
        const q = searchQuery.toLowerCase().split(/\s+/).filter(Boolean);
        pool = pool
          .filter((s) => rankedIds.has(s.id) || q.every((w) => `${s.name} ${s.why} ${s.description} ${s.id}`.toLowerCase().includes(w)))
          .sort((a, b) => (rankedIds.get(a.id) ?? 999) - (rankedIds.get(b.id) ?? 999));
      } catch (err) {
        if (mine === searchReq) store.showError(err);
        return;
      }
    }

    countEl.textContent = `${pool.length} of ${plural(skills.length, 'skill')}`;
    if (!pool.length) {
      rowsList.replaceChildren(h('li', { class: 'skill-row' }, h('p', { class: 'muted' }, 'No matching skills. Clear filters or try "Search skills.sh".')));
      return;
    }

    const fieldLabel = (ids) => (ids || []).map((id) => fields.find((f) => f.id === id)?.label || id).join(', ');
    rowsList.replaceChildren(
      ...pool.map((s) => {
        const needsKey = (s.flags || []).includes('needs-key');
        const safetyFlags = (s.flags || []).filter((f) => f !== 'needs-key');
        const act = async (path, body) => {
          try {
            await api(path, body);
            await store.refreshState();
            renderSkills(root, store);
          } catch (err) {
            store.showError(err);
          }
        };
        return h('li', { class: 'skill-row', 'data-id': s.id },
          h('div', {},
            h('button', { type: 'button', class: 'skill-title', onclick: () => store.openInspector(s.id) }, s.name),
            h('p', {}, s.why || s.description || s.id),
            h('div', { class: 'skill-tags' },
              s.custom ? h('span', { class: 'tag accent' }, 'Custom') : null,
              needsKey ? h('span', { class: 'tag key' }, 'Paid API key') : null,
              safetyFlags.length ? h('span', { class: 'tag bad' }, `Safety: ${safetyFlags.join(', ')}`) : null,
            ),
          ),
          h('div', { class: 'skill-meta' },
            h('b', {}, fieldLabel(s.fields) || 'Uncategorized'),
            [
              s.size != null ? formatBytes(s.size) : null,
              s.installs ? `${compact.format(s.installs)} installs` : null,
              s.score != null ? `review ${s.score}/100` : null,
            ].filter(Boolean).join(' · '),
          ),
          h('div', {},
            h('span', { class: `tag ${s.cached ? 'ok' : ''}` }, s.cached ? 'On this computer' : 'In inventory'),
          ),
          h('div', { class: 'actions' },
            h('button', { type: 'button', class: 'small', onclick: () => store.openInspector(s.id) }, 'Inspect'),
            s.custom
              ? h('button', { type: 'button', class: 'small danger', onclick: () => act('/api/custom/remove', { id: s.id }) }, 'Remove')
              : s.cached
                ? [
                    h('button', {
                      type: 'button',
                      class: 'small',
                      'aria-pressed': String(Boolean(s.pinned)),
                      onclick: () => act('/api/keep', { id: s.id, pinned: !s.pinned }),
                    }, s.pinned ? 'Kept' : 'Keep'),
                    h('button', { type: 'button', class: 'small danger', onclick: () => act('/api/remove', { id: s.id }) }, 'Delete'),
                  ]
                : h('button', { type: 'button', class: 'small', onclick: () => act('/api/use', { id: s.id, unvetted: !s.vetted }) }, 'Download'),
          ),
        );
      }),
    );
  };

  const renderRemote = () => {
    remoteWrap.hidden = !remoteHits.length && !remoteSearched;
    if (!remoteHits.length) {
      remoteWrap.replaceChildren(
        h('h2', {}, 'Public skills from skills.sh (unreviewed)'),
        h('p', { class: 'notice mt-sm' }, 'No public skills found.'),
      );
      return;
    }
    remoteWrap.replaceChildren(
      h('h2', {}, 'Public skills from skills.sh (unreviewed)'),
      h('ul', { class: 'rows mt-sm' },
        remoteHits.map((r) =>
          h('li', { class: 'skill-row' },
            h('div', {}, h('b', {}, r.name), h('p', { class: 'mono' }, r.id)),
            h('div', { class: 'skill-meta' }, h('b', {}, r.repo), `${compact.format(r.installs || 0)} installs`),
            h('div', {}, h('span', { class: 'tag warn' }, 'Not reviewed')),
            h('div', { class: 'actions' },
              h('button', { type: 'button', class: 'small', onclick: () => store.openInspector(r.id) }, 'Inspect'),
              h('button', {
                type: 'button',
                class: 'small',
                onclick: async () => {
                  try {
                    await api('/api/use', { id: r.id, unvetted: true });
                    await store.refreshState();
                    renderSkills(root, store);
                  } catch (err) {
                    store.showError(err);
                  }
                },
              }, 'Download'),
            ),
          ),
        ),
      ),
    );
  };

  const drawTesterResult = () => {
    if (!testerOutput) return testerResult.replaceChildren();
    if (!testerOutput.hits?.length) {
      testerResult.replaceChildren(h('p', { class: 'notice' }, `Hook stays silent: ${testerOutput.skippedReason}. (Sanitized: "${testerOutput.sanitized}")`));
      return;
    }
    testerResult.replaceChildren(
      h('div', { class: 'notice ok' },
        h('b', {}, `Would suggest ${plural(testerOutput.hits.length, 'skill')}:`),
        h('ul', { class: 'mt-sm indent-list' },
          testerOutput.hits.map((hit) => {
            const terms = hit.reason?.matchedTerms || [];
            const detail = hit.skill.saver && !terms.length ? 'paired token saver' : `terms: [${terms.join(', ')}]`;
            return h('li', {},
              h('b', {}, hit.skill.name),
              ` — ${detail}`,
              hit.reason?.suppressed?.length ? ` · negated: [${hit.reason.suppressed.join(', ')}]` : '',
            );
          }),
        ),
      ),
    );
  };

  const addSourceInput = h('input', { type: 'text', 'aria-label': 'Custom skill source path or ID', placeholder: 'Local folder path or owner/repo/skill' });
  const addPanel = showAddForm
    ? h('form', {
        class: 'card mt-md stack-gap',
        onsubmit: async (e) => {
          e.preventDefault();
          try {
            await api('/api/custom/add', { source: addSourceInput.value.trim(), field: fieldFilter || 'app' });
            showAddForm = false;
            await store.refreshState();
            renderSkills(root, store);
          } catch (err) {
            store.showError(err);
          }
        },
      },
        h('h3', {}, 'Import a custom skill'),
        h('p', { class: 'hint' }, 'Point to a local folder containing SKILL.md (stored outside cache eviction) or a GitHub owner/repo/skill id.'),
        h('div', { class: 'tester-form' }, addSourceInput, h('button', { type: 'submit', class: 'primary' }, 'Import skill')),
      )
    : null;

  const capInput = h('input', { type: 'number', min: '0', step: '1', 'aria-label': 'Storage cap in megabytes', value: String(Math.round((usage.cap || 0) / 1048576)) });
  const searchInput = h('input', {
    type: 'search',
    'aria-label': 'Search skills',
    placeholder: 'Try: Next.js landing page, Flutter app, pitch deck...',
    value: searchQuery,
    oninput: (e) => { searchQuery = e.target.value; renderRows(); },
  });
  const testerInput = h('input', { type: 'text', 'aria-label': 'Test prompt', placeholder: 'Test any user prompt (e.g. "build a Next.js SaaS dashboard with Tailwind")' });

  root.replaceChildren(
    ...[
      h('div', { class: 'row-inline justify-between' },
        h('div', {},
          h('h1', { id: 'skills-title' }, 'Skills & packs inventory'),
          h('p', { class: 'lead' }, 'Skills stay remote until needed. Click any skill name to inspect its SKILL.md, pinned commit, and licence.'),
        ),
        h('button', { type: 'button', onclick: () => { showAddForm = !showAddForm; renderSkills(root, store); } }, showAddForm ? 'Close import' : 'Import custom skill'),
      ),
      addPanel,
      h('div', { class: 'card storage' },
        h('div', { class: 'used' },
          h('p', {}, `${formatBytes(usage.bytes)} used of ${formatBytes(usage.cap)} · ${plural(usage.count, 'skill')} on this computer`),
          h('progress', { max: String(usage.cap || 1), value: String(Math.min(usage.cap || 1, usage.bytes || 0)) }),
        ),
        h('form', {
          class: 'cap-form',
          onsubmit: async (e) => {
            e.preventDefault();
            const megabytes = Number(capInput.value);
            if (capInput.value === '' || !Number.isFinite(megabytes) || megabytes < 0) {
              capMessage = { kind: 'bad', text: 'Enter a valid cap (0 MB or higher).' };
              capNote.replaceChildren(h('p', { class: 'notice bad' }, capMessage.text));
              return;
            }
            try {
              const { removed } = await api('/api/cap', { megabytes });
              capMessage = { kind: 'ok', text: removed?.length ? `Saved. Evicted: ${removed.join(', ')}` : 'Storage cap saved.' };
              await store.refreshState();
              renderSkills(root, store);
            } catch (err) {
              capMessage = { kind: 'bad', text: err.message };
              capNote.replaceChildren(h('p', { class: 'notice bad' }, capMessage.text));
            }
          },
        }, h('div', {}, h('label', { class: 'name' }, 'Cap (MB)'), capInput), h('button', { type: 'submit' }, 'Set cap')),
      ),
      capNote,
      h('div', { class: 'card tester' },
        h('h3', {}, 'Live prompt tester'),
        h('p', { class: 'hint' }, 'Runs the exact same sanitizer, negation guard, and BM25F matcher as the Claude Code / Codex prompt hook.'),
        h('form', {
          class: 'tester-form',
          onsubmit: async (e) => {
            e.preventDefault();
            try {
              testerOutput = await api(`/api/test-prompt?${new URLSearchParams({ prompt: testerInput.value })}`);
              drawTesterResult();
            } catch (err) {
              store.showError(err);
            }
          },
        }, testerInput, h('button', { type: 'submit' }, 'Test prompt')),
        testerResult,
      ),
      h('div', { class: 'pill-bar', role: 'group', 'aria-label': 'Filter skills' },
        [
          ['all', 'All'],
          ['cached', 'On this computer'],
          ['kept', 'Kept'],
          ['custom', 'Custom'],
          ['packs', 'Starter packs'],
        ].map(([id, label]) =>
          h('button', {
            type: 'button',
            class: 'small',
            'aria-pressed': String(filterMode === id),
            onclick: () => { filterMode = id; renderSkills(root, store); },
          }, label),
        ),
      ),
      h('form', {
        class: 'filters',
        onsubmit: async (e) => {
          e.preventDefault();
          if (!searchQuery.trim()) return;
          try {
            const { remote } = await api(`/api/find?${new URLSearchParams({ q: searchQuery.trim(), field: fieldFilter, remote: '1' })}`);
            remoteHits = remote || [];
            remoteSearched = true;
            renderRemote();
          } catch (err) {
            store.showError(err);
          }
        },
      },
        h('div', {},
          h('label', { class: 'name' }, 'Field'),
          h('select', {
            'aria-label': 'Filter by field',
            onchange: (e) => { fieldFilter = e.target.value; renderRows(); },
          }, h('option', { value: '' }, 'All fields'), ...fields.map((f) => h('option', { value: f.id, selected: fieldFilter === f.id ? true : false }, f.label))),
        ),
        h('div', {}, h('label', { class: 'name' }, 'Search skills'), searchInput),
        h('button', { type: 'submit' }, 'Search skills.sh'),
      ),
      countEl,
      rowsList,
      remoteWrap,
    ].filter(Boolean),
  );
  renderRows();
  renderRemote();
  drawTesterResult();
}
