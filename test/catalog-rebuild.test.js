import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('a clean checkout can reconstruct reviewed entries without network and rejects invalid publication', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'maze-release-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const path of ['package.json','scripts/catalog.js','src','catalog/fields.json','catalog/catalog.json','catalog/savers.json']) {
    cpSync(path, join(cwd, path), { recursive: true });
  }
  const run = cmd => spawnSync(process.execPath, ['scripts/catalog.js', cmd], {
    cwd, encoding: 'utf8', env: { ...process.env, PATH: '', GITHUB_TOKEN: '' },
  });
  const file = join(cwd, 'catalog/catalog.json');
  const read = () => JSON.parse(readFileSync(file));
  const byId = cat => Object.fromEntries(cat.skills.map(s => [s.id, s]));
  const order = read().skills.map(s => s.id);
  const before = byId(read());
  for (const cmd of ['seed','build']) {
    const result = run(cmd);
    assert.equal(result.status, 0, result.stderr);
  }
  assert.deepEqual(byId(read()), before);
  assert.equal(read().skills.findIndex((s,i) => s.id !== order[i]), -1);
  assert.notEqual(run('seed').status, 0);
  const published = readFileSync(file, 'utf8');
  const savers = join(cwd, 'catalog/savers.json');
  const chosen = JSON.parse(readFileSync(savers));
  chosen[0].fields = ['missing-field'];
  writeFileSync(savers, JSON.stringify(chosen));
  assert.notEqual(run('build').status, 0);
  assert.equal(readFileSync(file, 'utf8'), published);
  chosen[0].ref = '0'.repeat(40);
  writeFileSync(savers, JSON.stringify(chosen));
  assert.notEqual(run('build').status, 0);
  assert.equal(readFileSync(file, 'utf8'), published);
});
