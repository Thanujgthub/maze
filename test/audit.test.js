import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, utimesSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { after, test } from 'node:test';
import { agentStatus } from '../src/infra/agents.js';
import { withLock, withLockSync } from '../src/infra/storage.js';
import { findBrowser } from '../src/report.js';
import { getPack, savePack } from '../src/services/custom.js';

test('landing pack has one design lead and all steps resolve to members', () => {
  const pack = getPack('landing-page-pro');
  assert.equal(pack.members.filter(id => /\/(frontend-design|impeccable)$/.test(id)).length, 1);
  assert.ok(pack.steps.every(step => pack.members.includes(step.skill)));
});

test('saving an oversized pack reports the limit instead of losing members', () => {
  const members = Array.from({ length: 13 }, (_, i) => 'one/repo/skill-' + i);
  assert.throws(() => savePack({ title: 'Large', members }), /12/);
});

const root = mkdtempSync(join(tmpdir(), 'maze-audit-'));
process.env.MAZE_HOME = root;
after(() => rmSync(root, { recursive: true, force: true }));

test('sync rejects a stray cleanup target before using the working directory', () => {
  const result = spawnSync(process.execPath, [resolve('bin/maze.js'), 'sync', 'other', '--clean'], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /unexpected.*other/);
});

for (const lock of [withLockSync, withLock]) {
  test(`${lock.name} protects a live owner even after the stale interval`, async () => {
    await lock('active', () => {
      utimesSync(join(root, 'locks', 'active.lock'), new Date(0), new Date(0));
      assert.throws(() => withLockSync('active', () => {}, { timeoutMs: 0 }), /timed out/);
    });
  });
  test(`${lock.name} leaves a replacement owner's lock alone`, async () => {
    const file = join(root, 'locks', lock.name + '.lock');
    await lock(lock.name, () => writeFileSync(file, '123:replacement'));
    assert.equal(readFileSync(file, 'utf8'), '123:replacement');
  });
}

test('Codex detection respects comments and quoted TOML keys', () => {
  const mcpFile = join(root, 'config.toml');
  for (const [line, expected] of [['# [mcp_servers.maze]', false], ['[mcp_servers."maze"] # local', true], ["[ 'mcp_servers' . 'maze' ]", true]]) {
    writeFileSync(mcpFile, line);
    assert.equal(agentStatus({ id: 'codex', detect: () => true, mcpFile }).mcpConfigured, expected, line);
  }
});

test('browser override must point to a file', () => {
  process.env.MAZE_BROWSER = root;
  assert.equal(findBrowser(), null);
});

test('a crashed recovery process cannot permanently block a lock', () => {
  withLockSync('initialize', () => {});
  const path = join(root, 'locks', 'orphan.lock');
  for (const file of [path, path + '.recover']) {
    writeFileSync(file, '');
    utimesSync(file, new Date(0), new Date(0));
  }
  assert.equal(withLockSync('orphan', () => 42, { timeoutMs: 200 }), 42);
});

test('cleanup cannot consume a flag as the destination', () => {
  const result = spawnSync(process.execPath, [resolve('bin/maze.js'), 'sync', '--dir', '--clean'], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /missing value for --dir/);
});
