import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { report } from '../src/report.js';

const tmp = await mkdtemp(join(tmpdir(), 'maze-report-test-'));
process.env.MAZE_HOME = join(tmp, 'home');
process.env.MAZE_BROWSER = join(tmp, 'no-such-browser');
after(() => rm(tmp, { recursive: true, force: true }));

let n = 0;
const make = (opts) => report({ title: 'T', outDir: join(tmp, String(n++)), ...opts });
const row = (before, after, metric = 'm') => ({ metric, before, after });

test('verdict and delta', async () => {
  const cases = [
    [[row(5, 8), row(5, 7)], 'better', 50],
    [[row(100, 102)], 'same', 2],
    [[row(100, 102.01)], 'better', 2.01],
    [[row(100, 97.99)], 'worse', -2.01],
    [[row(100, 98)], 'same', -2],
    [[row(10, 6)], 'worse', -40],
    [[row(0, 3)], 'better', null],
    [[row(0, 0)], 'same', 0],
    [[], 'unscored', null],
    [[row('5', 8), row(1, NaN), row(undefined, 2)], 'unscored', null],
    [[row(10, 12), row(100, undefined)], 'better', 20],
  ];
  for (const [rows, verdict, delta] of cases) {
    const r = await make({ rows });
    assert.deepEqual([r.verdict, r.delta], [verdict, delta], JSON.stringify(rows));
  }
});

test('markdown table shape', async () => {
  const { markdown } = await make({ rows: [row(2, 4, 'a|b'), row('n/a', 1, 'c')] });
  assert.deepEqual(markdown.split('\n').slice(0, 5), [
    '| Metric | Without skills | With skills | Change |',
    '| --- | ---: | ---: | ---: |',
    '| a\\|b | 2 | 4 | +2 |',
    '| c | n/a | 1 | \u2013 |',
    '| Total | 2 | 4 | +2 |',
  ]);
  assert.match(markdown, /\nVerdict: Better\./);
});

test('no rows gives a one-line summary with the report path', async () => {
  const r = await make({});
  assert.ok(!r.markdown.includes('\n'));
  assert.ok(r.markdown.includes(r.html));
});

test('every agent-supplied string is escaped', async () => {
  const x = '<script>alert(1)</script>';
  const r = await make({
    title: x, task: x, before: x, after: x,
    rows: [{ metric: x, before: x, after: 1, note: x }],
    skills: [x, { name: x, why: x }],
  });
  const html = await readFile(r.html, 'utf8');
  assert.ok(!html.includes('<script>alert'));
  assert.ok(html.includes('&#60;script&#62;alert'));
  assert.ok(!r.markdown.includes('<script'));
});

test('without a browser: png is null and report.html is written', async () => {
  const r = await make({ rows: [row(1, 2)] });
  assert.equal(r.png, null);
  assert.ok(existsSync(r.html));
});
