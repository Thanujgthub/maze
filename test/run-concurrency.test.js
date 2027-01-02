import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { build } from '../src/run.js';

for (const separate of [false, true]) {
  test(`active metadata survives a competing build in ${separate ? 'another process' : 'the same process'}`, async t => {
    const temp = mkdtempSync(join(tmpdir(), 'maze-concurrent-'));
    t.after(() => rmSync(temp, { recursive: true, force: true }));
    const previous = process.env.MAZE_HOME;
    process.env.MAZE_HOME = join(temp, 'home');
    t.after(() => {
      if (previous === undefined) delete process.env.MAZE_HOME;
      else process.env.MAZE_HOME = previous;
    });
    const dir = join(temp, 'output');
    const opts = { dir, topic: 'Bakery', field: 'web', agent: 'claude', skillIds: [] };
    const marker = join(dir, '.maze', 'partial');
    const compete = async (build, opts) => {
      try {
        await build({ ...opts, run: async () => { throw new Error('second runner started'); } });
      } catch (err) {
        return err.message;
      }
    };
    await assert.rejects(build({ ...opts, run: async () => {
      writeFileSync(marker, 'in progress');
      const message = separate
        ? execFileSync(process.execPath, ['--input-type=module', '-e', `
            import { build } from '${new URL('../src/run.js', import.meta.url)}';
            console.log(await (${compete})(build, ${JSON.stringify(opts)}));
          `], { encoding: 'utf8', timeout: 10000, env: { ...process.env, MAZE_HOME: join(temp, 'other') } })
        : await compete(build, opts);
      assert.match(message, /already.*build|build.*already/i);
      assert.equal(readFileSync(marker, 'utf8'), 'in progress');
      throw new Error('first runner failed');
    } }), /first runner failed/);

    await build({ ...opts, run: async () => {
      assert.equal(existsSync(marker), false);
      writeFileSync(join(dir, 'index.html'), 'retry');
      return { code: 0 };
    } });
  });
}

for (const isFile of [true, false]) {
  test('unowned .maze ' + (isFile ? 'file' : 'directory') + ' is preserved', async t => {
    const dir = mkdtempSync(join(tmpdir(), 'maze-unowned-'));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const meta = join(dir, '.maze');
    if (!isFile) mkdirSync(meta);
    const file = isFile ? meta : join(meta, 'notes');
    writeFileSync(file, 'keep');
    await assert.rejects(build({ dir, topic: 'Bakery', field: 'web', agent: 'claude',
      skillIds: [], run: async () => assert.fail('runner started') }), /not empty/);
    assert.equal(readFileSync(file, 'utf8'), 'keep');
  });
}
