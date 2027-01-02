import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { candidates, find, loadCatalog } from '../src/core.js';

const root = mkdtempSync(join(tmpdir(), 'maze-upgrade-'));
process.env.MAZE_HOME = root;
delete process.env.MAZE_CATALOG;
test.after(() => rmSync(root, { recursive: true, force: true }));

for (const [field, name, query] of [
  ['quality','security-threat-model','threat model trust boundaries'],
  ['deploy','gh-fix-ci','diagnose GitHub Actions failing CI checks'],
  ['automation','playwright-cli','playwright CLI browser automation'],
  ['app','supabase-postgres-best-practices','postgres query optimization indexes'],
  ['research','huggingface-papers','Hugging Face papers metadata'],
  ['data','huggingface-vision-trainer','fine tune vision trainer object detection'],
  ['audio','transcribe','transcribe audio speaker labels'],
  ['audio','speech','speech narration voiceover'],
]) test('find ' + name + ' in ' + field, () => {
  const skill = loadCatalog().skills.find(s => s.name === name);
  assert.ok(skill);
  assert.equal(skill.size, skill.files.reduce((n,f) => n + f.size,0));
  assert.ok(find(query,{field}).some(h => h.skill.id === skill.id));
  if (skill.flags.includes('needs-key')) assert.ok(!candidates(query,field).includes(skill));
});

test('each shipped ID resolves exactly and respects field, limit and safety holds', () => {
  for (const skill of loadCatalog().skills) {
    const hits = find(skill.id, { explain: true });
    assert.deepEqual(hits.map(h => h.skill.id), [skill.id], skill.id);
    assert.equal(hits[0].reason.exactId, true);
    assert.deepEqual(find(skill.id, { field: 'unknown' }), []);
    assert.deepEqual(find(skill.id, { limit: 0 }), []);
    const selected = candidates(skill.id, skill.fields[0]);
    if (skill.flags.includes('review-required') || skill.flags.includes('needs-key')) assert.deepEqual(selected, []);
    else if (!skill.saver?.needs?.length) assert.equal(selected[0]?.id, skill.id);
  }
});
