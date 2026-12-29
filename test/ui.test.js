import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { createServer } from '../src/ui.js';

const tmp = mkdtempSync(join(tmpdir(), 'maze-ui-'));
process.env.MAZE_HOME = join(tmp, 'home');
process.env.MAZE_CATALOG = join(tmp, 'catalog.json');

const ID = 'owner/repo/demo';
writeFileSync(process.env.MAZE_CATALOG, JSON.stringify({
  version: 1,
  skills: [{ id: ID, name: 'demo', description: 'Demo skill', why: 'Better videos', fields: ['video'], subs: ['video/shorts'], repo: 'owner/repo', ref: 'a'.repeat(40), path: '', files: [{ path: 'SKILL.md', size: 4 }], size: 4, installs: 1000, score: 80, flags: [] }, { id: 'owner/repo/keyed', name: 'keyed', fields: ['video'], subs: ['video/shorts'], score: 99, size: 4, flags: ['needs-key'] }],
}));
const cacheSkill = (id) => {
  const dir = join(process.env.MAZE_HOME, 'cache', id.replaceAll('/', '@'));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'SKILL.md'), 'text');
  writeFileSync(join(dir, '.maze.json'), JSON.stringify({ id, name: id.split('/')[2], ref: 'a'.repeat(40), size: 4, vetted: id === ID, pinned: false, lastUsed: new Date().toISOString() }));
};
cacheSkill(ID);
cacheSkill('other/repo/stray');

const jobDir = join(tmp, 'out');
mkdirSync(jobDir);
writeFileSync(join(jobDir, 'index.html'), '<script>1</script>');
mkdirSync(join(tmp, 'secret'));
writeFileSync(join(tmp, 'secret', 'key.txt'), 'secret');
symlinkSync(join(tmp, 'secret'), join(jobDir, 'link'), 'junction');

const started = [];
const run = {
  detectAgents: () => ['claude'],
  startJob: (opts) => String(started.push(opts)),
  getJob: (id) => (started[id - 1] ? { id, status: 'done', log: 'ok', result: { dir: jobDir }, error: null } : undefined),
};

const server = createServer({ run });
let port;
let token;

// node:http rather than fetch, because fetch does not allow setting Host.
const send = (path, { method = 'GET', headers = {}, body } = {}) =>
  new Promise((done, fail) => {
    const req = request({ host: '127.0.0.1', port, path, method, headers }, (res) => {
      let text = '';
      res.on('data', (c) => (text += c));
      res.on('end', () => {
        let data = text;
        try {
          data = JSON.parse(text);
        } catch {}
        done({ status: res.statusCode, headers: res.headers, data });
      });
    });
    req.on('error', fail);
    req.end(body);
  });
const get = (path, headers) => send(path, { headers: { 'x-maze-token': token, ...headers } });
const post = (path, body, type = 'application/json') =>
  send(path, { method: 'POST', headers: { 'x-maze-token': token, 'content-type': type }, body: typeof body === 'string' ? body : JSON.stringify(body) });

before(async () => {
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  port = server.address().port;
  token = (await send('/')).data.match(/name="maze-token"\s+content="([0-9a-f]{64})"/)[1];
});
after(() => {
  server.close();
  rmSync(tmp, { recursive: true, force: true });
});

test('the page is served with the token filled in and cannot be framed', async () => {
  const page = await send('/');
  assert.equal(page.status, 200);
  assert.ok(!page.data.includes('__MAZE_TOKEN__'));
  assert.match(page.headers['content-security-policy'], /frame-ancestors 'none'/);
});

test('requests from elsewhere get 403', async () => {
  assert.equal((await send('/api/state')).status, 403);
  assert.equal((await get('/api/state', { 'x-maze-token': 'wrong' })).status, 403);
  assert.equal((await send(`/api/state?t=${token}`)).status, 403);
  assert.equal((await get('/api/state', { host: `evil.example:${port}` })).status, 403);
  assert.equal((await send('/', { headers: { host: 'evil.example' } })).status, 403);
  assert.equal((await get('/api/state', { origin: 'http://evil.example' })).status, 403);
  assert.equal((await get('/api/state', { host: `localhost:${port}`, origin: `http://localhost:${port}` })).status, 200);
});

test('state shape', async () => {
  const { data } = await get('/api/state');
  assert.equal(data.fields.length, 8);
  assert.deepEqual(data.agents, ['claude']);
  assert.ok(data.defaultDir.endsWith('maze-projects'));
  assert.equal(data.usage.count, 2);
  assert.deepEqual(data.skills.map((s) => [s.id, s.cached, s.vetted]), [[ID, true, true], ['owner/repo/keyed', false, true], ['other/repo/stray', true, false]]);
  assert.ok(Array.isArray(data.packs) && data.packs.length >= 6);
  for (const key of ['name', 'why', 'description', 'fields', 'subs', 'size', 'installs', 'score', 'flags', 'pinned']) assert.ok(key in data.skills[0], key);
  assert.deepEqual((await get('/api/box?field=video&subs=shorts')).data.skills.map((s) => s.id), [ID]);
  assert.deepEqual((await get('/api/find?q=demo+videos')).data.remote, []);
});

test('POST takes only small JSON', async () => {
  assert.equal((await post('/api/remove', 'id=x', 'text/plain')).status, 415);
  assert.equal((await post('/api/remove', { id: 'x'.repeat(70_000) })).status, 413);
});

test('build validation, then a job that reaches done', async () => {
  const good = { topic: 'a video', field: 'video', subs: ['shorts'], dir: join(tmp, 'new'), agent: 'claude', compare: true };
  const bad = [{ topic: ' ' }, { topic: 'x'.repeat(2001) }, { field: 'nope' }, { subs: ['seo'] }, { agent: 'codex' }, { dir: jobDir }, { dir: 'relative/path' }, { dir: process.env.MAZE_CATALOG }];
  for (const change of bad) {
    const res = await post('/api/build', { ...good, ...change });
    assert.equal(res.status, 400, JSON.stringify(change));
    assert.ok(res.data.error);
  }
  assert.equal(started.length, 0);
  const { data } = await post('/api/build', good);
  assert.equal(data.jobId, '1');
  assert.deepEqual(started[0], good);
  assert.equal((await get('/api/job/1')).data.status, 'done');
  assert.equal((await get('/api/job/99')).status, 404);
});

test('the file route stays inside the job folder', async () => {
  const file = (path) => send(`/api/file?${new URLSearchParams({ job: '1', path, t: token })}`);
  const ok = await file('index.html');
  assert.equal(ok.status, 200);
  assert.match(ok.headers['content-disposition'], /^attachment/);
  assert.match(ok.headers['content-security-policy'], /sandbox/);
  for (const path of ['../catalog.json', 'a/../../catalog.json', '..\\catalog.json', process.env.MAZE_CATALOG, 'link/key.txt', '.']) {
    assert.equal((await file(path)).status, 403, path);
  }
  assert.equal((await send(`/api/file?job=1&path=index.html&t=wrong`)).status, 403);
});

test('keep, remove and cap change the state', async () => {
  const row = async (id) => (await get('/api/state')).data.skills.find((s) => s.id === id);
  assert.equal((await post('/api/keep', { id: ID, pinned: true })).data.skill.pinned, true);
  assert.equal((await row(ID)).pinned, true);
  const capped = (await post('/api/cap', { megabytes: 0 })).data;
  assert.deepEqual(capped.removed, ['other/repo/stray']);
  assert.equal(capped.usage.cap, 0);
  assert.equal((await post('/api/remove', { id: ID })).data.usage.count, 0);
  assert.equal((await row(ID)).cached, false);
  assert.equal((await post('/api/remove', { id: ID })).status, 404);
  assert.equal((await post('/api/use', { id: 'not/in/catalog' })).status, 400);
});

test('invalid custom skill, sync, agent toggle, and malformed URL return 400', async () => {
  assert.equal((await post('/api/custom/create', { name: 5 })).status, 400);
  const emptyDir = join(tmp, 'no-maze-json');
  mkdirSync(emptyDir, { recursive: true });
  assert.equal((await post('/api/sync', { dir: emptyDir })).status, 400);
  assert.equal((await post('/api/agents/toggle', { id: 'unknown-agent', connect: true })).status, 400);
  assert.equal((await send('//')).status, 400);
});

test('build forwards explicit empty skillIds array', async () => {
  const before = started.length;
  const payload = { topic: 'no skills video', field: 'video', subs: ['shorts'], dir: join(tmp, 'new-empty-skills'), agent: 'claude', compare: false, skillIds: [] };
  const res = await post('/api/build', payload);
  assert.equal(res.status, 200);
  assert.equal(started.length, before + 1);
  assert.deepEqual(started[before].skillIds, []);
});
