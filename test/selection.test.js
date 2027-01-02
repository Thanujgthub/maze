import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { candidates } from '../src/core.js';

const home = mkdtempSync(join(tmpdir(), 'maze-selection-'));
process.env.MAZE_HOME = home;
process.env.MAZE_CATALOG = join(home, 'catalog.json');
test.after(() => rmSync(home, { recursive: true, force: true }));

function skill(name, score, extra = {}) {
  return { id: 'fixture/tools/' + name, name, score, fields: ['fixture'], subs: [], why: '', description: '', ...extra };
}
const defaults = ['typography', 'animation', 'branding', 'layout'].map(name => skill(name, 99));
writeFileSync(process.env.MAZE_CATALOG, JSON.stringify({ skills: [
  ...defaults,
  skill('postgres-backups', 60),
  skill('postgres-migrations', 40),
  skill('postgres-migrations-pro', 100, { flags: ['needs-key'] }),
  skill('compact', 80, { saver: {} }),
] }));

test('a narrow build brings the matching specialist and saver only', () => {
  assert.deepEqual(candidates('postgres migrations', 'fixture').map(s => s.name), ['postgres-migrations', 'compact']);
});

test('generic builds retain the field defaults and saver', () => {
  assert.deepEqual(candidates('make something new', 'fixture').slice(0, 5).map(s => s.name),
    [...defaults.map(s => s.name), 'compact']);
});
