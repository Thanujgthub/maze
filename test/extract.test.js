import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { extractSkill } from '../src/core.js';

test('selected files from a large package are staged separately and never registered', async t => {
  const root = mkdtempSync(join(tmpdir(), 'maze-extract-'));
  process.env.MAZE_HOME = join(root, 'home');
  const orig = globalThis.fetch;
  t.after(() => { globalThis.fetch = orig; rmSync(root, { recursive: true, force: true }); });
  const files = ['SKILL.md','guide.md','docs/example.md','movie.mov'].map(path => ({ type:'blob', path, size:path === 'movie.mov' ? 9e6 : 8 }));
  globalThis.fetch = async url => {
    if (url.includes('/commits/')) return Response.json({ sha:'a'.repeat(40) });
    if (url.includes('/trees/')) return Response.json({ tree:files });
    assert.ok(!url.endsWith('movie.mov'));
    return new Response('Example.');
  };
  const result = await extractSkill('org/demo/demo', ['guide.md', 'docs/'], root);
  assert.equal(result.omittedCount, 1);
  assert.deepEqual(readdirSync(result.dir).sort(), ['SKILL.md','docs','guide.md']);
  assert.deepEqual(readdirSync(join(result.dir, 'docs')), ['example.md']);
  assert.deepEqual(readdirSync(join(root,'home','cache')), []);
  await assert.rejects(extractSkill('org/demo/demo', ['movie.mov'], root), /5 MB/);
});
