import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

class FakeEvent {
  constructor(type) {
    this.type = type;
    this.defaultPrevented = false;
  }
  preventDefault() {
    this.defaultPrevented = true;
  }
}

class FakeElement {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.attrs = new Map();
    this.listeners = new Map();
    this.children = [];
    this.parentNode = null;
    this._text = '';
    this.value = '';
    this.checked = false;
    this.disabled = false;
    this.hidden = false;
    this.selected = false;
    this.focused = false;
  }
  get textContent() {
    if (!this.children.length) return this._text;
    return this.children.map((c) => (typeof c === 'string' ? c : c.textContent)).join('');
  }
  set textContent(v) {
    this.children = [];
    this._text = String(v ?? '');
  }
  setAttribute(name, value) {
    const str = String(value);
    this.attrs.set(name, str);
    if (name === 'checked') this.checked = true;
    if (name === 'disabled') this.disabled = true;
    if (name === 'hidden') this.hidden = true;
    if (name === 'selected') this.selected = true;
    if (name === 'value') this.value = str;
  }
  getAttribute(name) {
    return this.attrs.has(name) ? this.attrs.get(name) : null;
  }
  addEventListener(type, fn) {
    const list = this.listeners.get(type) || [];
    list.push(fn);
    this.listeners.set(type, list);
  }
  dispatchEvent(event) {
    const list = this.listeners.get(event.type) || [];
    for (const fn of list) fn.call(this, event);
    return !event.defaultPrevented;
  }
  click() {
    if (this.disabled) return;
    this.dispatchEvent(new FakeEvent('click'));
  }
  focus() {
    this.focused = true;
  }
  append(...nodes) {
    for (const n of nodes) {
      if (typeof n === 'string') {
        this.children.push(n);
      } else if (n) {
        n.parentNode = this;
        this.children.push(n);
      }
    }
  }
  replaceChildren(...nodes) {
    for (const c of this.children) {
      if (c && typeof c === 'object') c.parentNode = null;
    }
    this.children = [];
    this._text = '';
    this.append(...nodes.flat().filter((c) => c !== null && c !== undefined && c !== false));
  }
  querySelectorAll(selector) {
    const out = [];
    const match = (el) => {
      if (selector.startsWith('#')) return el.getAttribute('id') === selector.slice(1);
      if (selector.startsWith('.')) return (el.getAttribute('class') || '').split(/\s+/).includes(selector.slice(1));
      const inputName = selector.match(/^input\[name="([^"]+)"\]$/);
      if (inputName) return el.tagName === 'INPUT' && el.getAttribute('name') === inputName[1];
      return el.tagName === selector.toUpperCase();
    };
    const walk = (node) => {
      for (const child of node.children) {
        if (child && typeof child === 'object') {
          if (match(child)) out.push(child);
          walk(child);
        }
      }
    };
    walk(this);
    return out;
  }
  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }
}

const deferred = () => {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

const flush = () => new Promise((r) => setTimeout(r, 0));

const origDoc = globalThis.document;
const origFetch = globalThis.fetch;
let renderBuild;
let fetchHandler = async () => ({ ok: true, status: 200, json: async () => ({}) });

const makeSkills = (count) =>
  Array.from({ length: count }, (_, i) => ({
    id: `owner/repo/skill-${i + 1}`,
    name: `Skill ${i + 1}`,
    why: `Reason ${i + 1}`,
  }));

const makeStore = (packs, skills, errors = []) => ({
  state: {
    fields: [
      { id: 'web', label: 'Web', blurb: 'Websites', subs: [{ id: 'landing', label: 'Landing' }] },
      { id: 'video', label: 'Video', blurb: 'Videos', subs: [{ id: 'shorts', label: 'Shorts' }] },
    ],
    agents: ['claude'],
    defaultDir: '/tmp/maze-projects',
    packs,
    skills,
  },
  jobs: [],
  activeJobId: null,
  showError(err) {
    errors.push(err?.message || String(err));
  },
  async refreshJobs() {
    return this.jobs;
  },
  navigate() {},
  openInspector() {},
});

const jsonRes = (data, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => data,
});

const findButtonByText = (root, text) =>
  root.querySelectorAll('button').find((b) => b.textContent.trim() === text);

const toggleCheckbox = (cb, checked) => {
  cb.checked = checked;
  const ev = new FakeEvent('change');
  ev.target = cb;
  cb.dispatchEvent(ev);
};

const setInput = (el, value) => {
  el.value = value;
  const ev = new FakeEvent('input');
  ev.target = el;
  el.dispatchEvent(ev);
};

before(async () => {
  globalThis.document = {
    createElement: (tag) => new FakeElement(tag),
    querySelector: () => ({ content: 'test-token' }),
  };
  globalThis.fetch = (url, opts) => fetchHandler(String(url), opts);
  ({ renderBuild } = await import('../ui/views/build.js'));
});

after(() => {
  globalThis.document = origDoc;
  globalThis.fetch = origFetch;
});

test('renders all packs including custom packs past the first six', () => {
  const skills = makeSkills(2);
  const packs = Array.from({ length: 8 }, (_, i) => ({
    id: `pack-${i + 1}`,
    title: `Pack ${i + 1}`,
    field: 'web',
    subs: ['landing'],
    members: [skills[0].id],
  }));
  const root = new FakeElement('div');
  renderBuild(root, makeStore(packs, skills));
  const chips = root.querySelectorAll('.pack-chip').map((b) => b.textContent.trim());
  assert.deepEqual(chips, packs.map((p) => p.title));
});

test('stale preview resolving after mode switch and pack choice cannot overwrite pack or submission', async () => {
  const skills = makeSkills(3);
  const webSkill = skills[0];
  const packSkill = skills[1];
  const packs = [{ id: 'p1', title: 'My Pack', field: 'video', subs: ['shorts'], members: [packSkill.id] }];
  const delayedWeb = deferred();
  const submitted = [];

  fetchHandler = async (url, opts) => {
    if (url.startsWith('/api/box')) return delayedWeb.promise;
    if (url === '/api/build') {
      submitted.push(JSON.parse(opts.body));
      return jsonRes({ jobId: 'job-1' });
    }
    return jsonRes({});
  };

  const root = new FakeElement('div');
  const store = makeStore(packs, skills);
  renderBuild(root, store);

  setInput(root.querySelector('#build-topic'), 'Build something awesome');
  const webRadio = root.querySelectorAll('input[name="build-field"]').find((r) => r.value === 'web');
  toggleCheckbox(webRadio, true);

  assert.equal(root.querySelector('#start-build-btn').disabled, true);

  // Switch mode (re-renders build view while web preview is still pending)
  findButtonByText(root, 'Enhance git repo').click();
  assert.equal(root.querySelector('#start-build-btn').disabled, true);

  // Choose pack
  findButtonByText(root, 'My Pack').click();
  assert.match(root.querySelector('.bring-list').textContent, /Skill 2/);
  assert.equal(root.querySelector('#start-build-btn').disabled, false);

  // Now resolve the stale web request
  delayedWeb.resolve(jsonRes({ skills: [webSkill] }));
  await flush();
  await flush();

  assert.match(root.querySelector('.bring-list').textContent, /Skill 2/);
  assert.doesNotMatch(root.querySelector('.bring-list').textContent, /Skill 1/);

  setInput(root.querySelector('#build-dir'), '/tmp/repo');
  root.querySelector('form').dispatchEvent(new FakeEvent('submit'));
  await flush();

  assert.equal(submitted.length, 1);
  assert.deepEqual(submitted[0].skillIds, [packSkill.id]);
});

test('preview error clears stale skills, blocks submission, and allows retry', async () => {
  const skills = makeSkills(2);
  const errors = [];
  const submitted = [];
  let boxCall = 0;

  fetchHandler = async (url, opts) => {
    if (url.startsWith('/api/box')) {
      boxCall++;
      if (boxCall === 1) return jsonRes({ skills: [skills[0]] });
      if (boxCall === 2) return jsonRes({ error: 'Box unavailable' }, 500);
      return jsonRes({ skills: [skills[1]] });
    }
    if (url === '/api/build') {
      submitted.push(JSON.parse(opts.body));
      return jsonRes({ jobId: 'job-2' });
    }
    return jsonRes({});
  };

  const root = new FakeElement('div');
  const store = makeStore([], skills, errors);
  renderBuild(root, store);

  setInput(root.querySelector('#build-topic'), 'Create a demo');
  const webRadio = root.querySelectorAll('input[name="build-field"]').find((r) => r.value === 'web');
  toggleCheckbox(webRadio, true);
  await flush();
  await flush();
  assert.match(root.querySelector('.bring-list').textContent, /Skill 1/);
  assert.equal(root.querySelector('#start-build-btn').disabled, false);

  // Switch to video where /api/box fails
  const videoRadio = root.querySelectorAll('input[name="build-field"]').find((r) => r.value === 'video');
  toggleCheckbox(videoRadio, true);
  await flush();
  await flush();

  assert.equal(root.querySelector('.bring-list'), null);
  assert.equal(root.querySelector('#start-build-btn').disabled, true);
  assert.match(root.textContent, /Box unavailable/);

  // Direct submit is blocked even if form submit fires
  root.querySelector('form').dispatchEvent(new FakeEvent('submit'));
  await flush();
  assert.equal(submitted.length, 0);

  // Retry succeeds and loads video skill
  findButtonByText(root, 'Retry').click();
  await flush();
  await flush();
  assert.match(root.querySelector('.bring-list').textContent, /Skill 2/);
  assert.equal(root.querySelector('#start-build-btn').disabled, false);
});

test('shows five-skill selection budget and blocks pack overflow until unchecked to five', async () => {
  const skills = makeSkills(7);
  const packs = [{ id: 'big', title: 'Big Pack', field: 'web', subs: ['landing'], members: skills.map((s) => s.id) }];
  const submitted = [];

  fetchHandler = async (url, opts) => {
    if (url === '/api/build') {
      submitted.push(JSON.parse(opts.body));
      return jsonRes({ jobId: 'job-3' });
    }
    return jsonRes({});
  };

  const root = new FakeElement('div');
  renderBuild(root, makeStore(packs, skills));

  setInput(root.querySelector('#build-topic'), 'Big pack build');
  findButtonByText(root, 'Big Pack').click();

  assert.match(root.textContent, /7 of 5/);
  assert.equal(root.querySelector('#start-build-btn').disabled, true);

  root.querySelector('form').dispatchEvent(new FakeEvent('submit'));
  await flush();
  assert.equal(submitted.length, 0);

  const checkboxes = root.querySelector('.bring-list').querySelectorAll('input');
  assert.equal(checkboxes.length, 7);
  toggleCheckbox(checkboxes[6], false);
  toggleCheckbox(checkboxes[5], false);

  assert.match(root.textContent, /5 of 5/);
  assert.equal(root.querySelector('#start-build-btn').disabled, false);

  setInput(root.querySelector('#build-dir'), '/tmp/big-pack');
  root.querySelector('form').dispatchEvent(new FakeEvent('submit'));
  await flush();

  assert.equal(submitted.length, 1);
  assert.equal(submitted[0].skillIds.length, 5);
  assert.deepEqual(submitted[0].skillIds, skills.slice(0, 5).map((s) => s.id));
});

test('debounce window blocks stale submission and pack cancels pending debounce', async () => {
  const skills = makeSkills(3);
  const packs = [{ id: 'p2', title: 'Debounce Pack', field: 'web', subs: ['landing'], members: [skills[2].id] }];
  const submitted = [];
  let boxCalls = 0;

  fetchHandler = async (url, opts) => {
    if (url.startsWith('/api/box')) {
      boxCalls++;
      return jsonRes({ skills: [skills[0]] });
    }
    if (url === '/api/build') {
      submitted.push(JSON.parse(opts.body));
      return jsonRes({ jobId: 'job-4' });
    }
    return jsonRes({});
  };

  const root = new FakeElement('div');
  renderBuild(root, makeStore(packs, skills));

  const webRadio = root.querySelectorAll('input[name="build-field"]').find((r) => r.value === 'web');
  toggleCheckbox(webRadio, true);
  await flush();
  await flush();
  assert.equal(boxCalls, 1);
  assert.match(root.querySelector('.bring-list').textContent, /Skill 1/);

  // Typing invalidates the loaded preview immediately during debounce
  setInput(root.querySelector('#build-topic'), 'Updated topic while debouncing');
  assert.equal(root.querySelector('#start-build-btn').disabled, true);
  assert.equal(root.querySelector('.bring-list'), null);

  root.querySelector('form').dispatchEvent(new FakeEvent('submit'));
  await flush();
  assert.equal(submitted.length, 0);

  // Picking a pack cancels the debounce timer so /api/box is never called again
  findButtonByText(root, 'Debounce Pack').click();
  await new Promise((r) => setTimeout(r, 320));
  assert.equal(boxCalls, 1);
  assert.match(root.querySelector('.bring-list').textContent, /Skill 3/);
  assert.equal(root.querySelector('#start-build-btn').disabled, false);
});

test('a pack with no available members never triggers automatic selection', async () => {
  const root = new FakeElement('div');
  const submitted = [];
  fetchHandler = async (url, opts) => {
    if (url === '/api/build') submitted.push(JSON.parse(opts.body));
    return jsonRes({ jobId: 'empty-pack' });
  };
  renderBuild(root, makeStore([{ title: 'Unavailable Pack', field: 'web', members: ['missing/repo/demo'] }], []));
  findButtonByText(root, 'Unavailable Pack').click();
  setInput(root.querySelector('#build-topic'), 'Example');
  root.querySelector('form').dispatchEvent(new FakeEvent('submit'));
  await flush();
  assert.deepEqual(submitted[0]?.skillIds, []);
});
