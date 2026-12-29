// Tests for durable jobs, cancellation, enhance git worktree mode, CLI validation,
// and stateless Streamable HTTP MCP server (`maze serve`).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { serveHttp } from '../src/mcp.js';
import { report } from '../src/report.js';
import { build, cancelJob, getJob, listJobs, startJob } from '../src/run.js';

const BIN = fileURLToPath(new URL('../bin/maze.js', import.meta.url));
const root = mkdtempSync(join(tmpdir(), 'maze-jobs-cli-'));
process.env.MAZE_HOME = join(root, 'home');
process.env.MAZE_BROWSER = join(root, 'no-browser');
delete process.env.MAZE_CATALOG;
after(() => rmSync(root, { recursive: true, force: true }));

const cli = (...args) =>
  spawnSync(process.execPath, [BIN, ...args], { env: process.env, encoding: 'utf8' });

test('CLI supports --version, per-command --help, and rejects whitespace cap and unknown flags', () => {
  const v = cli('--version');
  assert.equal(v.status, 0);
  assert.equal(v.stdout.trim(), '0.2.0');

  for (const sub of ['find', 'build', 'ui', 'report', 'cap', 'doctor', 'pack', 'sync']) {
    const h = cli(sub, '--help');
    assert.equal(h.status, 0, `${sub} --help failed: ${h.stderr}`);
    assert.match(h.stdout, /Usage:/i);
  }

  assert.notEqual(cli('cap', '   ').status, 0);
  assert.notEqual(cli('cap', '-5').status, 0);
  assert.notEqual(cli('keep', 'a/b/c', '--of').status, 0);
  assert.equal(cli('pack', 'list').status, 0);
});

test('durable jobs persist to disk, list across restarts, and support cancelJob', async () => {
  let resolveRun;
  const startedId = startJob({
    topic: 'Durable test job',
    field: 'web',
    dir: join(root, 'durable-out'),
    agent: 'claude',
    skillIds: [],
    run: ({ signal }) =>
      new Promise((resolve) => {
        resolveRun = resolve;
        signal.addEventListener('abort', () => resolve({ code: 130, output: 'cancelled' }), { once: true });
      }),
  });
  await new Promise((r) => setTimeout(r, 40));
  assert.ok(existsSync(join(process.env.MAZE_HOME, 'jobs', startedId, 'job.json')));
  assert.ok(listJobs().some((j) => j.id === startedId));
  assert.equal(cancelJob(startedId), true);
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(getJob(startedId).status, 'cancelled');
  if (resolveRun) resolveRun({ code: 130, output: 'done' });
});

test('enhance mode runs in isolated git worktree and leaves original repo clean', async () => {
  const repo = join(root, 'git-repo');
  mkdirSync(repo, { recursive: true });
  spawnSync('git', ['init'], { cwd: repo });
  spawnSync('git', ['config', 'user.email', 'test@example.com'], { cwd: repo });
  spawnSync('git', ['config', 'user.name', 'Test'], { cwd: repo });
  writeFileSync(join(repo, 'app.js'), 'export const v = 1;\n');
  spawnSync('git', ['add', 'app.js'], { cwd: repo });
  spawnSync('git', ['commit', '-m', 'init'], { cwd: repo });

  const res = await build({
    topic: 'Bump version to 2',
    field: 'quality',
    dir: repo,
    agent: 'claude',
    mode: 'enhance',
    skillIds: [],
    run: async ({ cwd }) => {
      writeFileSync(join(cwd, 'app.js'), 'export const v = 2;\n');
      return { code: 0, output: 'ok', skillsRead: [] };
    },
  });
  assert.equal(res.mode, 'enhance');
  assert.match(res.branch, /^maze\//);
  assert.match(res.diff, /\+export const v = 2;/);
  assert.equal(readFileSync(join(repo, 'app.js'), 'utf8'), 'export const v = 1;\n');
  spawnSync('git', ['worktree', 'remove', '--force', res.worktreeDir], { cwd: repo });
});

test('enhance mode captures untracked, staged, and committed changes, avoids duplicate exclude entries, and cleans clean worktree on failure', async () => {
  const repo = join(root, 'git-repo-full');
  mkdirSync(repo, { recursive: true });
  spawnSync('git', ['init'], { cwd: repo });
  spawnSync('git', ['config', 'user.email', 'test@example.com'], { cwd: repo });
  spawnSync('git', ['config', 'user.name', 'Test'], { cwd: repo });
  writeFileSync(join(repo, 'app.js'), 'export const v = 1;\n');
  spawnSync('git', ['add', 'app.js'], { cwd: repo });
  spawnSync('git', ['commit', '-m', 'init'], { cwd: repo });

  const res = await build({
    topic: 'Enhance with mixed git changes',
    field: 'quality',
    dir: repo,
    agent: 'claude',
    mode: 'enhance',
    skillIds: [],
    run: async ({ cwd }) => {
      writeFileSync(join(cwd, 'committed.txt'), 'committed\n');
      spawnSync('git', ['add', 'committed.txt'], { cwd });
      spawnSync('git', ['commit', '-m', 'agent commit'], { cwd });
      writeFileSync(join(cwd, 'staged.txt'), 'staged\n');
      spawnSync('git', ['add', 'staged.txt'], { cwd });
      writeFileSync(join(cwd, 'untracked.txt'), 'untracked\n');
      return { code: 0, output: 'ok', skillsRead: [] };
    },
  });
  assert.match(res.statusText, /committed\.txt/);
  assert.match(res.statusText, /staged\.txt/);
  assert.match(res.statusText, /untracked\.txt/);
  assert.match(res.diff, /\+committed/);
  assert.match(res.diff, /\+staged/);
  assert.match(res.diff, /\+untracked/);
  spawnSync('git', ['worktree', 'remove', '--force', res.worktreeDir], { cwd: repo });

  // Run a failing enhance build that leaves no tracked/untracked changes; worktree and branch should be cleaned up.
  const branchesBefore = spawnSync('git', ['branch', '--list', 'maze/*'], { cwd: repo, encoding: 'utf8' }).stdout.trim().split('\n').filter(Boolean);
  await assert.rejects(
    build({
      topic: 'Fail cleanly',
      field: 'quality',
      dir: repo,
      agent: 'claude',
      mode: 'enhance',
      skillIds: [],
      run: async () => {
        throw new Error('enhance failed');
      },
    }),
    /enhance failed/,
  );
  const branchesAfter = spawnSync('git', ['branch', '--list', 'maze/*'], { cwd: repo, encoding: 'utf8' }).stdout.trim().split('\n').filter(Boolean);
  assert.equal(branchesAfter.length, branchesBefore.length);

  const excludePath = spawnSync('git', ['rev-parse', '--git-path', 'info/exclude'], { cwd: repo, encoding: 'utf8' }).stdout.trim();
  const excludeText = readFileSync(join(repo, excludePath), 'utf8');
  assert.equal((excludeText.match(/\.maze\//g) || []).length, 1);
});

test('jobs keep live PID running status intact and support unique prefix lookup', () => {
  const liveId = '11111111-2222-3333-4444-555555555555';
  const liveDir = join(process.env.MAZE_HOME, 'jobs', liveId);
  mkdirSync(liveDir, { recursive: true });
  writeFileSync(
    join(liveDir, 'job.json'),
    JSON.stringify({
      id: liveId,
      pid: process.ppid,
      status: 'running',
      phase: 'building',
      topic: 'External live build',
      field: 'web',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }),
  );

  const found = getJob(liveId);
  assert.equal(found.status, 'running');
  assert.equal(found.phase, 'building');
  assert.equal(getJob('11111111-2222').id, liveId);

  const deadId = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
  const deadDir = join(process.env.MAZE_HOME, 'jobs', deadId);
  mkdirSync(deadDir, { recursive: true });
  writeFileSync(
    join(deadDir, 'job.json'),
    JSON.stringify({
      id: deadId,
      pid: 999999,
      status: 'running',
      phase: 'building',
      topic: 'Dead build',
      field: 'web',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }),
  );
  assert.equal(getJob(deadId).status, 'interrupted');
});

test('report refuses remote URLs and Office files without launching browser', async () => {
  const office = join(root, 'deck.pptx');
  writeFileSync(office, 'fake pptx');
  const r = await report({
    title: 'Docs',
    outDir: join(root, 'rep'),
    before: 'https://evil.example/leak',
    after: office,
    rows: [{ metric: 'Clarity', before: 5, after: 8 }],
  });
  assert.equal(r.verdict, 'better');
  assert.ok(existsSync(r.json));
  const parsed = JSON.parse(readFileSync(r.json, 'utf8'));
  assert.equal(parsed.rows.length, 1);
  const html = readFileSync(r.html, 'utf8');
  assert.match(html, /Remote URLs are disabled/);
  assert.match(html, /Document deliverable: deck\.pptx/);
});

test('Streamable HTTP MCP server (`maze serve`) answers /health and /mcp tools/list', async () => {
  const srv = await serveHttp(['--port', '0', '--host', '127.0.0.1']);
  try {
    const port = srv.address().port;
    const health = await (await fetch(`http://127.0.0.1:${port}/health`)).json();
    assert.equal(health.ok, true);
    assert.equal(health.mode, 'remote-readonly');

    const res = await fetch(`http://127.0.0.1:${port}/mcp`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }),
    });
    assert.equal(res.status, 200);
    const body = await res.text();
    assert.match(body, /maze_find/);
    assert.match(body, /maze_inspect/);
    assert.doesNotMatch(body, /maze_compare/);
  } finally {
    srv.close();
  }
});
