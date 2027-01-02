import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { cancelJob, createJobRecord, finishJob, getJob, listJobs, updateJob } from '../src/services/jobs.js';

const root = mkdtempSync(join(tmpdir(), 'maze-job-owner-'));
process.env.MAZE_HOME = root;
after(() => rmSync(root, { recursive: true, force: true }));
const bin = fileURLToPath(new URL('../bin/maze.js', import.meta.url));
const cancel = id => promisify(execFile)(process.execPath, [bin, 'jobs', 'cancel', id], { timeout: 10000 });

function fixture(id, createdAt, extra = {}) {
  const dir = join(root, 'jobs', id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'job.json'), JSON.stringify({ id, createdAt, status: 'done', ...extra }));
  return dir;
}

test('a separate CLI cancels by prefix and waits for owner acknowledgement', async (t) => {
  const { job, signal } = createJobRecord({});
  t.after(() => finishJob(job.id, {}));
  const { stdout } = await cancel(job.id.slice(0, 8));
  assert.match(stdout, /Cancelled job/);
  assert.equal(signal.aborted, true);
  assert.equal(job.status, 'cancelled');
});

test('late progress and completion cannot overwrite synchronous cancellation', () => {
  const { job } = createJobRecord({});
  assert.equal(cancelJob(job.id), true);
  updateJob(job.id, { phase: 'reporting' });
  assert.equal(job.phase, 'cancelled');
  finishJob(job.id, { status: 'done', phase: 'done' });
  assert.equal(getJob(job.id).status, 'cancelled');
});

test('prefix resolution includes older jobs and rejects ambiguity across pages', () => {
  fixture('shared-old', '1900');
  for (let i = 0; i < 52; i++) fixture('newer-' + i, '2000');
  fixture('shared-new', '2100');
  assert.equal(listJobs().length, 50);
  assert.equal(getJob('shared-o')?.id, 'shared-old');
  assert.equal(getJob('shared'), undefined);
});

test('disk history skips oversized partial lines and retains the latest complete lines', () => {
  const dir = fixture('large-log', '2200');
  writeFileSync(join(dir, 'log.txt'), 'x'.repeat(2 ** 21) + '\r\nlast 🧩\n');
  assert.deepEqual(getJob('large-log').log.map(s => s.length), ['last 🧩'.length]);
  assert.deepEqual(listJobs(1)[0].log, ['last 🧩']);
});

test('a live PID alone cannot acknowledge cancellation', async () => {
  const dir = fixture('unresponsive-owner', '1800', { pid: process.pid, status: 'running' });
  await assert.rejects(cancel('unresponsive-owner'), /did not acknowledge cancellation/);
  assert.equal(JSON.parse(readFileSync(join(dir, 'job.json'), 'utf8')).status, 'running');
});
