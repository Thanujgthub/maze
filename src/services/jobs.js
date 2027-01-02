// Durable build jobs stored under ~/.maze/jobs/<id>/ so reloads and restarts keep history.
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, openSync, fstatSync, readSync, closeSync, writeFileSync, appendFileSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { join } from 'node:path';
import { home, readJson, writeJson } from '../infra/storage.js';

const jobsDir = () => join(home(), 'jobs');
const jobDir = (id) => join(jobsDir(), id);
const active = new Map();

function sanitizeJobId(id) {
  return typeof id === 'string' && /^[\w-]{1,80}$/.test(id);
}

function pidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err.code === 'EPERM';
  }
}

function persist(job) {
  try {
    mkdirSync(jobDir(job.id), { recursive: true });
    writeJson(join(jobDir(job.id), 'job.json'), {
      id: job.id,
      pid: job.pid ?? process.pid,
      status: job.status,
      phase: job.phase,
      topic: job.topic,
      field: job.field,
      subs: job.subs,
      dir: job.dir,
      agent: job.agent,
      mode: job.mode,
      compare: job.compare,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
      result: job.result ?? null,
      error: job.error ?? null,
    });
  } catch {}
}

function readLogTail(id) {
  let fd;
  try {
    fd = openSync(join(jobDir(id), 'log.txt'), 'r');
    const size = fstatSync(fd).size;
    const limit = 256 * 1024;
    const buffer = Buffer.alloc(Math.min(size, limit + 1));
    const start = size - buffer.length;
    const count = readSync(fd, buffer, 0, buffer.length, start);
    const lines = buffer.toString('utf8', 0, count).split(/\r?\n/);
    if (size > limit) lines.shift(); // The first line may start mid-character.
    return lines.filter(Boolean).slice(-500);
  } catch {
    return [];
  } finally {
    if (fd !== undefined) closeSync(fd);
  }
}

function readDiskJob(id, withLog = true) {
  if (!sanitizeJobId(id)) return null;
  const meta = readJson(join(jobDir(id), 'job.json'), null);
  if (!meta || meta.id !== id) return null;
  // Only mark "running" -> "interrupted" when this process does not own it and its recorded PID is dead.
  if (meta.status === 'running' && !active.has(id) && (!meta.pid || meta.pid === process.pid || !pidAlive(meta.pid))) {
    meta.status = 'interrupted';
    meta.phase = 'interrupted';
    meta.error = meta.error || 'Server restarted before this build finished.';
    meta.updatedAt = new Date().toISOString();
    try {
      writeJson(join(jobDir(id), 'job.json'), meta);
    } catch {}
  }
  return withLog ? { ...meta, log: readLogTail(id) } : meta;
}

export function createJobRecord(opts) {
  const id = randomUUID();
  const now = new Date().toISOString();
  const controller = new AbortController();
  const job = {
    id,
    pid: process.pid,
    status: 'running',
    phase: 'preparing',
    topic: String(opts.topic || '').slice(0, 2000),
    field: opts.field || '',
    subs: Array.isArray(opts.subs) ? opts.subs : [],
    dir: opts.dir || '',
    agent: opts.agent || '',
    mode: opts.mode || 'new',
    compare: Boolean(opts.compare),
    createdAt: now,
    updatedAt: now,
    log: [],
    result: undefined,
    error: undefined,
  };
  const requestFile = join(jobDir(id), 'cancel.json');
  const timer = setInterval(() => {
    const request = readJson(requestFile, null);
    if (request?.expiresAt > Date.now()) cancelJob(id);
  }, 200).unref();
  active.set(id, { job, controller, timer });
  persist(job);
  return { job, signal: controller.signal };
}

export function updateJob(id, patch) {
  const entry = active.get(id);
  if (!entry || entry.job.status === 'cancelled') return;
  Object.assign(entry.job, patch, { updatedAt: new Date().toISOString() });
  persist(entry.job);
}

export function appendJobLog(id, line) {
  const entry = active.get(id);
  if (!entry) return;
  const text = String(line ?? '');
  entry.job.log.push(text);
  if (entry.job.log.length > 500) entry.job.log.splice(0, entry.job.log.length - 500);
  entry.job.updatedAt = new Date().toISOString();
  try {
    mkdirSync(jobDir(id), { recursive: true });
    appendFileSync(join(jobDir(id), 'log.txt'), `${text}\n`);
  } catch {}
}

export function finishJob(id, patch) {
  const entry = active.get(id);
  if (!entry) return;
  clearInterval(entry.timer);
  updateJob(id, patch);
  active.delete(id);
}

export function cancelJob(id) {
  const entry = active.get(id);
  if (!entry) return false;
  clearInterval(entry.timer);
  entry.job.status = 'cancelled';
  entry.job.phase = 'cancelled';
  entry.job.error = 'Cancelled by user';
  entry.job.updatedAt = new Date().toISOString();
  entry.controller.abort();
  persist(entry.job);
  return true;
}

// Only the owner publishes cancelled, after dispatching the abort signal.
export async function requestJobCancellation(id) {
  const job = getJob(id);
  if (job?.status !== 'running') return false;
  if (cancelJob(job.id)) return true;
  const expiresAt = Date.now() + 3000;
  writeJson(join(jobDir(job.id), 'cancel.json'), { expiresAt });
  do {
    await delay(100);
    const current = readDiskJob(job.id, false);
    if (current?.status !== 'running') return current?.status === 'cancelled';
  } while (Date.now() < expiresAt);
  throw new Error(`Job owner did not acknowledge cancellation: ${job.id}`);
}

function jobIds() {
  const names = existsSync(jobsDir()) ? readdirSync(jobsDir()).filter(sanitizeJobId) : [];
  return new Set([...names, ...active.keys()]);
}

export function getJob(id) {
  if (!sanitizeJobId(id)) return undefined;
  const exact = active.get(id)?.job ?? readDiskJob(id);
  if (exact) return exact;
  if (id.length < 6) return undefined;
  let match;
  for (const name of jobIds()) {
    if (!name.startsWith(id) || !(active.has(name) || readDiskJob(name, false))) continue;
    if (match) return undefined;
    match = name;
  }
  if (match) return active.get(match)?.job ?? readDiskJob(match) ?? undefined;
}

export function listJobs(limit = 50) {
  return [...jobIds()]
    .map(id => active.get(id)?.job ?? readDiskJob(id, false))
    .filter(Boolean)
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
    .slice(0, limit)
    .map(job => active.has(job.id) ? job : { ...job, log: readLogTail(job.id) });
}
