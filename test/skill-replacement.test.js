import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { use, keep, list } from '../src/core.js';
import { addSkill, customSkillDir } from '../src/services/custom.js';

function setup(t) {
  const home = fs.mkdtempSync(join(tmpdir(), 'maze-replace-'));
  process.env.MAZE_HOME = home;
  t.after(() => fs.rmSync(home, { recursive:true, force:true }));
  return home;
}

async function failRename(dest, action) {
  const rename = fs.renameSync;
  let faults = 0;
  try {
    fs.renameSync = (from, to) => {
      if (to === dest && faults < 7) {
        faults++;
        throw Object.assign(new Error('busy publication'), { code: 'EBUSY' });
      }
      return rename(from, to);
    };
    syncBuiltinESMExports();
    await assert.rejects(action(), /busy publication/);
    assert.equal(faults, 7);
  } finally {
    fs.renameSync = rename;
    syncBuiltinESMExports();
  }
}

test('failed refresh preserves a pinned guide and its revision', async t => {
  setup(t);
  const skill = JSON.parse(fs.readFileSync('catalog/catalog.json')).skills.find(s => s.files.length === 1 && !s.flags.length);
  t.mock.method(globalThis, 'fetch', async () => new Response('# Original'));
  const { dir } = await use(skill.id);
  keep(skill.id);
  const meta = join(dir, '.maze.json');
  const previous = 'a'.repeat(40);
  fs.writeFileSync(meta, JSON.stringify({ ...JSON.parse(fs.readFileSync(meta)), ref: previous }));
  await failRename(dir, () => use(skill.id));
  assert.equal(fs.readFileSync(join(dir,'SKILL.md'),'utf8'), '# Original');
  assert.equal(list()[0].pinned, true);
  assert.equal(list()[0].ref, previous);
});

for (const registry of [false,true]) {
  test('restore custom skill when ' + (registry ? 'registry' : 'folder') + ' publication fails', async t => {
    const home = setup(t);
    const source = join(home,'sample');
    fs.mkdirSync(source);
    const file = join(source,'SKILL.md');
    fs.writeFileSync(file,'# Original');
    const { id } = await addSkill(source);
    const dest = customSkillDir(id);
    const index = join(home,'custom.json');
    const before = fs.readFileSync(index,'utf8');
    fs.writeFileSync(file,'# Updated');
    await failRename(registry ? index : dest, () => addSkill(source));
    assert.equal(fs.readFileSync(join(dest,'SKILL.md'),'utf8'), '# Original');
    assert.equal(fs.readFileSync(index,'utf8'), before);
    await addSkill(source);
    assert.equal(fs.readFileSync(join(dest,'SKILL.md'),'utf8'), '# Updated');
  });
}
