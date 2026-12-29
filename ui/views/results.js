// Results tab: durable build history, live reconnecting poller, phase stepper, cancel,
// Open Result / Open Folder, and interactive Before/After tabs (Side-by-Side, Drag Slider, Scores, Diff).
import { api, fileUrl, h } from '../lib.js';

let pollTimer = null;
let compareTab = 'summary';

const PHASES = ['preparing', 'building', 'judging', 'reporting', 'done'];

function statusTagClass(status) {
  if (status === 'done') return 'ok';
  if (status === 'running') return 'accent';
  if (status === 'cancelled' || status === 'interrupted') return 'warn';
  return 'bad';
}

function verdictLine(report) {
  if (!report) return '';
  const by = report.delta == null ? '' : ` by ${Math.abs(report.delta)}%`;
  if (report.verdict === 'better') return `Better with Maze skills${by}.`;
  if (report.verdict === 'worse') return `Worse with Maze skills${by}.`;
  if (report.verdict === 'same') return 'No meaningful difference (within 2%).';
  return 'Unscored — compare both results directly.';
}

function renderStepper(phase, status) {
  const idx = PHASES.indexOf(phase);
  return h('div', { class: 'stepper' },
    PHASES.map((p, i) => {
      const cls = status === 'done' || i < idx ? 'step done' : i === idx && status === 'running' ? 'step active' : 'step';
      return h('span', { class: cls }, p[0].toUpperCase() + p.slice(1));
    }),
  );
}

function renderCompare(job) {
  const r = job.result?.report;
  if (!r) return null;
  const dir = job.result?.dir;
  const reportPng = fileUrl(job.id, dir, r.png);
  const beforeImg = fileUrl(job.id, dir, r.beforeImage);
  const afterImg = fileUrl(job.id, dir, r.afterImage);

  const body = h('div', {});
  const drawTab = (name) => {
    compareTab = name;
    for (const btn of tabs.querySelectorAll('button')) {
      btn.setAttribute('aria-selected', String(btn.dataset.tab === name));
    }
    if (name === 'summary') {
      body.replaceChildren(
        h('p', { class: `notice ${r.verdict === 'better' ? 'ok' : r.verdict === 'worse' ? 'warn' : ''}` }, verdictLine(r)),
        reportPng
          ? h('a', { href: reportPng, target: '_blank', rel: 'noopener noreferrer', class: 'mt-sm block' },
              h('img', { class: 'report-img', src: reportPng, alt: `Before and after report. ${verdictLine(r)}` }),
            )
          : h('pre', { class: 'log mt-sm' }, r.markdown || 'No report image was captured.'),
      );
    } else if (name === 'slider') {
      if (!beforeImg || !afterImg) {
        body.replaceChildren(h('p', { class: 'notice' }, 'Interactive slider is available when both sides produced preview images.'));
        return;
      }
      const afterWrap = h('div', { class: 'compare-after-wrap' }, h('img', { src: afterImg, alt: 'With Maze skills' }));
      afterWrap.style.clipPath = 'inset(0 0 0 50%)';
      const slider = h('input', {
        type: 'range',
        min: '0',
        max: '100',
        value: '50',
        'aria-label': 'Slide between without skills and with Maze skills',
        oninput: (e) => {
          afterWrap.style.clipPath = `inset(0 0 0 ${e.target.value}%)`;
        },
      });
      body.replaceChildren(
        h('p', { class: 'hint' }, 'Left: Without skills · Right: With Maze skills'),
        h('div', { class: 'compare-slider mt-sm' },
          h('img', { src: beforeImg, alt: 'Without skills' }),
          afterWrap,
          slider,
        ),
      );
    } else if (name === 'scores') {
      const rows = r.rows || [];
      if (!rows.length) {
        body.replaceChildren(h('p', { class: 'notice' }, 'No numeric rubric scores were recorded.'));
        return;
      }
      body.replaceChildren(
        h('table', { class: 'score-table' },
          h('thead', {}, h('tr', {}, h('th', {}, 'Metric'), h('th', {}, 'Without skills'), h('th', {}, 'With skills'), h('th', {}, 'Change'))),
          h('tbody', {},
            rows.map((row) => {
              const delta = Number.isFinite(row.before) && Number.isFinite(row.after) ? row.after - row.before : null;
              return h('tr', {},
                h('th', {}, row.metric, row.note ? h('div', { class: 'hint' }, row.note) : null),
                h('td', {}, String(row.before ?? '–')),
                h('td', {}, String(row.after ?? '–')),
                h('td', {}, delta === null ? '–' : `${delta > 0 ? '+' : ''}${delta}`),
              );
            }),
          ),
        ),
      );
    }
  };

  const tabs = h('div', { class: 'tabs', role: 'tablist' },
    [
      ['summary', 'Side-by-side report'],
      ['slider', 'Interactive slider'],
      ['scores', 'Rubric scores'],
    ].map(([id, label]) =>
      h('button', {
        type: 'button',
        class: 'tab-btn',
        role: 'tab',
        'data-tab': id,
        'aria-selected': String(compareTab === id),
        onclick: () => drawTab(id),
      }, label),
    ),
  );
  drawTab(compareTab);
  return h('div', { class: 'card mt-md' }, h('h3', {}, 'Before & after proof'), tabs, body);
}

export function renderResults(root, store) {
  clearTimeout(pollTimer);
  const jobs = store.jobs || [];
  if (!store.activeJobId && jobs.length) store.activeJobId = jobs[0].id;
  const selected = jobs.find((j) => j.id === store.activeJobId) || null;

  const schedulePoll = () => {
    if (document.getElementById('results-view').hidden) return;
    if (!jobs.some((j) => j.status === 'running')) return;
    pollTimer = setTimeout(async () => {
      try {
        await store.refreshJobs();
        if (!document.getElementById('results-view').hidden) renderResults(root, store);
      } catch {
        schedulePoll();
      }
    }, 2000);
  };

  const list = h('ul', { class: 'job-list' },
    jobs.length
      ? jobs.map((j) =>
          h('li', {},
            h('button', {
              type: 'button',
              class: `job-item${selected?.id === j.id ? ' selected' : ''}`,
              onclick: () => { store.activeJobId = j.id; renderResults(root, store); },
            },
              h('div', { class: 'job-item-top' },
                h('span', { class: `tag ${statusTagClass(j.status)}` }, j.status),
                h('span', { class: 'muted' }, j.field || ''),
              ),
              h('div', { class: 'job-item-topic' }, (j.topic || 'Untitled build').slice(0, 70)),
            ),
          ),
        )
      : [h('li', { class: 'notice' }, 'No builds yet. Start one on the Build tab.')],
  );

  let detail;
  if (!selected) {
    detail = h('div', { class: 'card' },
      h('p', { class: 'muted' }, 'Select a build on the left to view live logs, deliverables, git diffs, and before/after proof.'),
    );
  } else {
    const res = selected.result || {};
    const deliverableUrl = fileUrl(selected.id, res.dir, res.deliverable);
    const openTarget = async (what) => {
      try {
        await api(`/api/job/${encodeURIComponent(selected.id)}/open`, { what });
      } catch (err) {
        store.showError(err);
      }
    };
    const cancel = async () => {
      try {
        await api(`/api/job/${encodeURIComponent(selected.id)}/cancel`, {});
        await store.refreshJobs();
        renderResults(root, store);
      } catch (err) {
        store.showError(err);
      }
    };

    detail = h('div', { class: 'stack-gap' },
      h('div', { class: 'card stack-gap' },
        h('div', { class: 'row-inline justify-between' },
          h('div', {},
            h('h2', {}, selected.topic || 'Build'),
            h('p', { class: 'hint mono' }, `${selected.mode === 'enhance' ? 'Enhance worktree' : 'New build'} · ${selected.agent || 'agent'} · ${selected.dir || ''}`),
          ),
          h('span', { class: `tag ${statusTagClass(selected.status)}` }, selected.status),
        ),
        renderStepper(selected.phase || selected.status, selected.status),
        selected.error ? h('p', { class: 'notice bad' }, selected.error) : null,
        res.warning ? h('p', { class: 'notice warn' }, res.warning) : null,
        h('div', { class: 'row-inline' },
          selected.status === 'running'
            ? h('button', { type: 'button', class: 'danger', onclick: cancel }, 'Cancel build')
            : null,
          res.dir
            ? h('button', { type: 'button', onclick: () => openTarget('folder') }, 'Open folder')
            : null,
          res.deliverable && res.mode !== 'enhance'
            ? h('button', { type: 'button', class: 'primary', onclick: () => openTarget('result') }, 'Open result')
            : null,
          deliverableUrl && res.mode !== 'enhance'
            ? h('a', { class: 'button', href: deliverableUrl, download: true }, 'Download main file')
            : null,
        ),
        res.skills?.length
          ? h('p', { class: 'hint' }, `Skills provided: ${res.skills.map((s) => s.name || s.id).join(', ')}`)
          : null,
        res.mode === 'enhance'
          ? h('div', {},
              h('p', { class: 'notice ok' }, `Branch ${res.branch} ready in isolated worktree (your original repo was untouched).`),
              h('pre', { class: 'diff-view mt-sm' }, res.diff || res.statusText || 'No diff recorded.'),
            )
          : null,
      ),
      renderCompare(selected),
      h('div', { class: 'card' },
        h('h3', {}, 'Live log'),
        h('pre', { class: 'log mt-sm', tabindex: '0', 'data-job-id': selected.id }, (selected.log || []).join('\n') || '(waiting for output...)'),
      ),
    );
  }

  const prevLog = root.querySelector('pre.log[tabindex]');
  const wasLogFocused = prevLog && document.activeElement === prevLog;
  const wasPinned = prevLog ? prevLog.scrollHeight - prevLog.scrollTop - prevLog.clientHeight <= 8 : false;
  const prevScrollTop = prevLog ? prevLog.scrollTop : 0;
  const prevJobId = prevLog?.dataset.jobId;

  root.replaceChildren(
    h('h1', { id: 'results-title' }, 'Build results & history'),
    h('p', { class: 'lead' }, 'Jobs persist across page reloads and server restarts. Inspect logs, open outputs, or compare before and after.'),
    h('div', { class: 'results-layout' }, list, detail),
  );
  const nextLog = root.querySelector('pre.log[tabindex]');
  if (nextLog && prevLog && prevJobId === selected?.id) {
    nextLog.scrollTop = wasPinned ? nextLog.scrollHeight : prevScrollTop;
    if (wasLogFocused) nextLog.focus({ preventScroll: true });
  }
  schedulePoll();
}
