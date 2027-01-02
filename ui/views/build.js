// Build tab: prompt-first composer, auto-suggested field, Starter Packs, skill checkboxes,
// New Folder vs Enhance Git Repo (worktree) mode, consent notice, and durable job launch.
import { api, h, slugify } from '../lib.js';

const EXAMPLES = [
  { label: 'Coffee shop landing page', field: 'web', subs: ['landing-page'], topic: 'A warm, modern landing page for a neighborhood specialty coffee roaster with menu, story, and map' },
  { label: '30s animated explainer', field: 'video', subs: ['animated-video'], topic: 'A 30-second animated explainer video showing how public-key encryption keeps messages private' },
  { label: 'Startup pitch deck', field: 'docs', subs: ['slides'], topic: 'A 10-slide investor pitch deck for an AI developer tools startup with problem, product, and traction' },
];

const MAX_SKILLS = 5;

let draft = {
  topic: '',
  field: '',
  subs: new Set(),
  mode: 'new',
  dir: '',
  dirEdited: false,
  agent: '',
  compare: false,
  pack: false,
  candidates: [],
  selectedSkills: new Set(),
  skippedSkills: new Set(),
};

let renderId = 0;
let suggestReq = 0;
let previewTimer = null;
let previewPending = false;
let previewError = '';

function cancelPreview() {
  clearTimeout(previewTimer);
  previewTimer = null;
  suggestReq++;
}

function nextSuggestedDir(base, topic, usedJobs) {
  const sep = base.includes('\\') ? '\\' : '/';
  const cleanBase = base.replace(/[\\/]+$/, '');
  const slug = slugify(topic);
  const taken = new Set((usedJobs || []).map((j) => String(j.dir || '').toLowerCase()));
  let candidate = `${cleanBase}${sep}${slug}`;
  for (let n = 2; taken.has(candidate.toLowerCase()); n++) {
    candidate = `${cleanBase}${sep}${slug}-${n}`;
  }
  return candidate;
}

export function renderBuild(root, store) {
  const { fields = [], agents = [], packs = [], defaultDir = '' } = store.state || {};
  if (!draft.agent && agents.length) draft.agent = agents[0];
  if (!draft.dir && draft.mode === 'new') draft.dir = nextSuggestedDir(defaultDir, draft.topic, store.jobs);

  const myRender = ++renderId;
  const isCurrent = () => myRender === renderId;
  const shouldRefetch = Boolean(draft.field && !draft.pack && (previewPending || previewTimer));
  cancelPreview();
  if (shouldRefetch) {
    previewPending = true;
    previewError = '';
    draft.candidates = [];
    draft.selectedSkills = new Set();
  }

  const runningJob = (store.jobs || []).find((j) => j.status === 'running');

  const bringContainer = h('div', {});
  const budgetEl = h('p', { class: 'hint', 'aria-live': 'polite', hidden: true });
  const subsContainer = h('div', { class: 'chips' });
  const formError = h('p', { class: 'notice bad', role: 'alert', hidden: true });
  const dirInput = h('input', {
    type: 'text',
    id: 'build-dir',
    spellcheck: 'false',
    autocomplete: 'off',
    value: draft.dir,
    placeholder: draft.mode === 'enhance' ? '/path/to/git-repo' : `${defaultDir}/my-project`,
    oninput: (e) => {
      draft.dir = e.target.value;
      draft.dirEdited = true;
    },
  });
  const topicInput = h('textarea', {
    id: 'build-topic',
    maxlength: '2000',
    placeholder: 'Describe what you want built or improved...',
    oninput: (e) => {
      draft.topic = e.target.value;
      if (draft.mode === 'new' && !draft.dirEdited) {
        draft.dir = nextSuggestedDir(defaultDir, draft.topic, store.jobs);
        dirInput.value = draft.dir;
      }
      if (draft.field && !draft.pack) {
        cancelPreview();
        previewPending = true;
        previewError = '';
        draft.candidates = [];
        draft.selectedSkills = new Set();
        renderBring();
        syncSubmitState();
        previewTimer = setTimeout(() => {
          previewTimer = null;
          if (isCurrent()) refreshPreview();
        }, 250);
      }
    },
  });
  topicInput.value = draft.topic;

  function updateBudget() {
    if (!draft.field || previewPending || previewError || !draft.candidates.length) {
      budgetEl.hidden = true;
      return;
    }
    const count = draft.selectedSkills.size;
    const over = count > MAX_SKILLS;
    budgetEl.hidden = false;
    budgetEl.setAttribute('class', over ? 'notice bad' : 'hint');
    budgetEl.textContent = over
      ? `${count} of ${MAX_SKILLS} skills selected — uncheck ${count - MAX_SKILLS} to fit the ${MAX_SKILLS}-skill budget.`
      : `${count} of ${MAX_SKILLS} skills selected.`;
  }

  function syncSubmitState() {
    const buildBtn = root.querySelector('#start-build-btn');
    if (!buildBtn) return;
    const overBudget = draft.selectedSkills.size > MAX_SKILLS;
    buildBtn.disabled = !agents.length || previewPending || Boolean(previewError) || overBudget;
  }

  function renderBring() {
    updateBudget();
    if (!draft.field) {
      bringContainer.replaceChildren(h('p', { class: 'hint' }, 'Choose a field or click a Starter Pack to see which skills Maze will bring.'));
      return;
    }
    if (previewPending) {
      bringContainer.replaceChildren(h('p', { class: 'hint' }, 'Updating skill suggestions...'));
      return;
    }
    if (previewError) {
      bringContainer.replaceChildren(
        h('div', { class: 'notice bad stack-gap', role: 'alert' },
          h('p', {}, `Could not load skill suggestions: ${previewError}`),
          h('button', { type: 'button', class: 'small', onclick: () => refreshPreview() }, 'Retry'),
        ),
      );
      return;
    }
    if (!draft.candidates.length) {
      bringContainer.replaceChildren(h('p', { class: 'notice' }, 'No reviewed skills matched this choice yet. You can still build using your agent alone.'));
      return;
    }
    bringContainer.replaceChildren(
      budgetEl,
      h('ul', { class: 'bring-list' },
        draft.candidates.map((s) =>
          h('li', { class: 'bring-item' },
            h('input', {
              type: 'checkbox',
              checked: draft.selectedSkills.has(s.id) ? true : false,
              'aria-label': `Include ${s.name}`,
              onchange: (e) => {
                if (e.target.checked) {
                  draft.selectedSkills.add(s.id);
                  draft.skippedSkills.delete(s.id);
                } else {
                  draft.selectedSkills.delete(s.id);
                  if (!draft.pack) draft.skippedSkills.add(s.id);
                }
                updateBudget();
                syncSubmitState();
              },
            }),
            h('div', {},
              h('button', { type: 'button', class: 'skill-title', onclick: () => store.openInspector(s.id) }, s.name),
              h('p', {}, s.why || ''),
            ),
          ),
        ),
      ),
    );
  }

  async function refreshPreview() {
    if (!isCurrent()) return;
    if (!draft.field || draft.pack) {
      renderBring();
      syncSubmitState();
      return;
    }
    cancelPreview();
    const mine = suggestReq;
    previewPending = true;
    previewError = '';
    draft.candidates = [];
    draft.selectedSkills = new Set();
    renderBring();
    syncSubmitState();
    try {
      const qs = new URLSearchParams({ field: draft.field, subs: [...draft.subs].join(','), topic: draft.topic });
      const { skills } = await api(`/api/box?${qs}`);
      if (mine !== suggestReq || !isCurrent()) return;
      previewPending = false;
      previewError = '';
      draft.candidates = skills || [];
      draft.selectedSkills = new Set(draft.candidates.filter((s) => !draft.skippedSkills.has(s.id)).map((s) => s.id));
      renderBring();
      syncSubmitState();
    } catch (err) {
      if (mine !== suggestReq || !isCurrent()) return;
      previewPending = false;
      previewError = err?.message || 'Could not load skill suggestions.';
      draft.candidates = [];
      draft.selectedSkills = new Set();
      renderBring();
      syncSubmitState();
      store.showError(err);
    }
  }

  function renderSubs() {
    const f = fields.find((x) => x.id === draft.field);
    if (!f) {
      subsContainer.replaceChildren(h('p', { class: 'hint' }, 'Pick a field above to narrow your task.'));
      return;
    }
    subsContainer.replaceChildren(
      ...f.subs.map((s) =>
        h('label', {},
          h('input', {
            type: 'checkbox',
            checked: draft.subs.has(s.id) ? true : false,
            onchange: (e) => {
              draft.pack = false;
              if (e.target.checked) draft.subs.add(s.id);
              else draft.subs.delete(s.id);
              refreshPreview();
            },
          }),
          s.label,
        ),
      ),
    );
  }

  function selectField(fieldId, subs = []) {
    if (draft.field !== fieldId) draft.skippedSkills.clear();
    draft.pack = false;
    draft.field = fieldId;
    draft.subs = new Set(subs);
    for (const r of root.querySelectorAll('input[name="build-field"]')) r.checked = r.value === fieldId;
    renderSubs();
    refreshPreview();
  }

  function applyPack(pack) {
    cancelPreview();
    previewPending = false;
    previewError = '';
    draft.pack = true;
    draft.skippedSkills.clear();
    draft.field = pack.field;
    draft.subs = new Set(pack.subs || []);
    const byId = new Map((store.state?.skills || []).map((s) => [s.id, s]));
    draft.candidates = pack.members.map((id) => byId.get(id)).filter(Boolean);
    draft.selectedSkills = new Set(draft.candidates.map((s) => s.id));
    for (const r of root.querySelectorAll('input[name="build-field"]')) r.checked = r.value === pack.field;
    renderSubs();
    renderBring();
    syncSubmitState();
  }

  async function submitBuild(e) {
    e.preventDefault();
    formError.hidden = true;
    if (!draft.topic.trim()) {
      formError.textContent = 'Describe what should be built or improved first.';
      formError.hidden = false;
      topicInput.focus();
      return;
    }
    if (!draft.field) {
      formError.textContent = 'Choose a field so Maze knows which skill box and rubric to use.';
      formError.hidden = false;
      return;
    }
    if (previewPending || previewTimer) {
      formError.textContent = 'Wait for skill suggestions to finish updating before starting the build.';
      formError.hidden = false;
      return;
    }
    if (previewError) {
      formError.textContent = 'Retry skill suggestions or pick a Starter Pack before starting the build.';
      formError.hidden = false;
      return;
    }
    if (draft.selectedSkills.size > MAX_SKILLS) {
      formError.textContent = `Choose up to ${MAX_SKILLS} skills per build (currently ${draft.selectedSkills.size} selected).`;
      formError.hidden = false;
      return;
    }
    const buildBtn = root.querySelector('#start-build-btn');
    buildBtn.disabled = true;
    buildBtn.textContent = 'Starting...';
    try {
      const payload = {
        topic: draft.topic.trim(),
        field: draft.field,
        subs: [...draft.subs],
        dir: dirInput.value.trim(),
        agent: draft.agent,
        mode: draft.mode,
        compare: draft.mode === 'new' && draft.compare,
      };
      if (draft.pack || draft.candidates.length > 0) payload.skillIds = [...draft.selectedSkills];
      const { jobId } = await api('/api/build', payload);
      if (draft.mode === 'new') {
        draft.dir = '';
        draft.dirEdited = false;
      }
      store.activeJobId = jobId;
      await store.refreshJobs();
      store.navigate('results');
    } catch (err) {
      formError.textContent = err.message;
      formError.hidden = false;
      syncSubmitState();
      buildBtn.textContent = draft.mode === 'enhance' ? 'Enhance in worktree' : 'Build project';
    }
  }

  const fieldGrid = h('div', { class: 'fields' },
    fields.map((f) =>
      h('label', { class: 'choice' },
        h('input', {
          type: 'radio',
          name: 'build-field',
          value: f.id,
          checked: draft.field === f.id ? true : false,
          onchange: () => selectField(f.id),
        }),
        h('span', {}, h('b', {}, f.label), h('small', {}, f.blurb)),
      ),
    ),
  );

  const compareWrap = h('label', { class: 'switch', hidden: draft.mode === 'enhance' },
    h('input', {
      type: 'checkbox',
      role: 'switch',
      checked: draft.compare ? true : false,
      onchange: (e) => { draft.compare = e.target.checked; },
    }),
    h('span', {}, h('b', {}, 'Show before and after proof'), h('small', {}, ' Runs twice (bare vs. Maze skills) and scores both blind. Uses ~2x tokens.')),
  );

  const agentSelect = h('select', {
    id: 'build-agent',
    disabled: !agents.length,
    onchange: (e) => { draft.agent = e.target.value; },
  },
    ...(agents.length
      ? agents.map((a) => h('option', { value: a, selected: draft.agent === a ? true : false }, a === 'claude' ? 'Claude Code' : a === 'codex' ? 'Codex CLI' : a))
      : [h('option', { value: '' }, 'No agent found')]),
  );

  const modeToggle = h('div', { class: 'mode-toggle', role: 'group', 'aria-label': 'Build mode' },
    h('button', {
      type: 'button',
      'aria-pressed': String(draft.mode === 'new'),
      onclick: () => {
        draft.mode = 'new';
        draft.dirEdited = false;
        draft.dir = nextSuggestedDir(defaultDir, draft.topic, store.jobs);
        renderBuild(root, store);
      },
    }, 'New folder'),
    h('button', {
      type: 'button',
      'aria-pressed': String(draft.mode === 'enhance'),
      onclick: () => {
        draft.mode = 'enhance';
        draft.dir = '';
        draft.dirEdited = true;
        renderBuild(root, store);
      },
    }, 'Enhance git repo'),
  );

  const form = h('form', { class: 'build-layout', onsubmit: submitBuild, novalidate: true },
    h('div', { class: 'build-main' },
      runningJob
        ? h('div', { class: 'notice ok row-inline' },
            h('span', {}, `A build is currently running (${runningJob.phase || 'building'}): "${runningJob.topic.slice(0, 60)}"`),
            h('button', { type: 'button', class: 'small', onclick: () => { store.activeJobId = runningJob.id; store.navigate('results'); } }, 'Watch live'),
          )
        : null,
      h('div', { class: 'card stack-gap' },
        h('div', { class: 'row-inline justify-between' },
          h('label', { class: 'name', for: 'build-topic' }, 'What should be built or improved?'),
          modeToggle,
        ),
        topicInput,
        h('div', { class: 'examples' },
          h('span', { class: 'hint' }, 'Try:'),
          EXAMPLES.map((ex) =>
            h('button', {
              type: 'button',
              class: 'small',
              onclick: () => {
                draft.topic = ex.topic;
                topicInput.value = ex.topic;
                if (draft.mode === 'new' && !draft.dirEdited) {
                  draft.dir = nextSuggestedDir(defaultDir, draft.topic, store.jobs);
                  dirInput.value = draft.dir;
                }
                selectField(ex.field, ex.subs);
              },
            }, ex.label),
          ),
        ),
      ),
      h('div', { class: 'card stack-gap' },
        h('h2', {}, 'Choose a field'),
        fieldGrid,
        h('div', {},
          h('label', { class: 'name' }, 'Narrow it (optional)'),
          subsContainer,
        ),
        packs.length
          ? h('div', {},
              h('label', { class: 'name' }, 'Or apply a Starter Pack'),
              h('div', { class: 'packs-row' },
                packs.map((p) => h('button', { type: 'button', class: 'pack-chip', onclick: () => applyPack(p) }, p.title)),
              ),
            )
          : null,
      ),
      h('div', { class: 'card stack-gap' },
        h('div', { class: 'two' },
          h('div', {},
            h('label', { class: 'name', for: 'build-dir' }, draft.mode === 'enhance' ? 'Existing git repository folder' : 'Output folder'),
            dirInput,
            h('p', { class: 'hint' }, draft.mode === 'enhance'
              ? 'Runs in an isolated git worktree branch (maze/...) so your current files are never modified directly.'
              : 'Must be new or empty. Failed retries inside a folder holding only .maze/ work automatically.'),
          ),
          h('div', {},
            h('label', { class: 'name', for: 'build-agent' }, 'Agent'),
            agentSelect,
          ),
        ),
        !agents.length
          ? h('p', { class: 'notice warn' }, 'No coding agent CLI found on PATH. Install Claude Code or Codex, or open the Agents tab to check health.')
          : null,
        compareWrap,
        h('p', { class: 'consent' },
          'Heads up: starting a build runs your chosen coding agent autonomously in that folder — it can edit files and execute shell commands without asking each time.',
        ),
        formError,
        h('div', { class: 'row-inline' },
          h('button', { id: 'start-build-btn', class: 'primary', type: 'submit', disabled: !agents.length },
            draft.mode === 'enhance' ? 'Enhance in worktree' : 'Build project',
          ),
        ),
      ),
    ),
    h('aside', { class: 'build-side' },
      h('div', { class: 'card' },
        h('h2', {}, 'Skills Maze will bring'),
        h('p', { class: 'hint' }, `Uncheck any skill you want skipped (up to ${MAX_SKILLS} per build). Click a name to inspect its SKILL.md first.`),
        bringContainer,
      ),
    ),
  );

  root.replaceChildren(
    h('h1', { id: 'build-title' }, 'Build something from scratch'),
    h('p', { class: 'lead' }, 'Describe your goal, pick a field or pack, and let your agent work with the exact right skills on demand.'),
    form,
  );
  renderSubs();
  renderBring();
  syncSubmitState();
  if (shouldRefetch) refreshPreview();
}
