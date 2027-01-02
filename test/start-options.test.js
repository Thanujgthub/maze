import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import * as ui from '../src/ui.js';

test('start help explains automatic registration', () => {
  assert.match(execFileSync(process.execPath, ['bin/maze.js','start','--help'], { encoding: 'utf8' }), /Usage: maze start.*connect/is);
});

test('startup validates dashboard arguments before registration', () => {
  assert.throws(() => ui.parseDashboardArgs(['--port','99999']), /bad port/);
  assert.throws(() => ui.parseDashboardArgs(['--typo']), /unknown option/i);
  assert.equal(ui.parseDashboardArgs(['--no-open']).port, 0);
});
