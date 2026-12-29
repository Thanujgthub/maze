// Durable build jobs stored under ~/.maze/jobs/<id>/ so reloads and restarts keep history.
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { home, readJson, writeJson } from '../infra/storage.js';

const jobsDir = () => join(home(), 'jobs');
const jobDir = (id) => join(jobsDir(), id);
const active = new Map(); // id -> { job, controller }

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

function readDiskJob(id) {
  if (!sanitizeJobId(id)) return null;
  const meta = readJson(join(jobDir(id), 'job.json'), null);
  if (!meta) return null;
  let log = [];
  const logFile = join(jobDir(id), 'log.txt');
  if (existsSync(logFile)) {
    try {
      log = readFileSync(logFile, 'utf8').split(/\r?\n/).filter(Boolean).slice(-500);
    } catch {}
  }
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
  return { ...meta, log };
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
  active.set(id, { job, controller });
  persist(job);
  return { job, signal: controller.signal };
}

export function updateJob(id, patch) {
  const entry = active.get(id);
  if (!entry) return;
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
  Object.assign(entry.job, patch, { updatedAt: new Date().toISOString() });
  persist(entry.job);
  active.delete(id);
}

export function cancelJob(id) {
  const entry = active.get(id);
  if (!entry) return false;
  entry.job.status = 'cancelled';
  entry.job.phase = 'cancelled';
  entry.job.error = 'Cancelled by user';
  entry.job.updatedAt = new Date().toISOString();
  persist(entry.job);
  entry.controller.abort();
  return true;
}

export function getJob(id) {
  const entry = active.get(id);
  if (entry) return entry.job;
  const exact = readDiskJob(id);
  if (exact) return exact;
  if (typeof id === 'string' && /^[\w-]{6,80}$/.test(id)) {
    const matches = listJobs().filter((j) => j.id.startsWith(id));
    if (matches.length === 1) return matches[0];
  }
  return undefined;
}

export function listJobs(limit = 50) {
  const byId = new Map();
  if (existsSync(jobsDir())) {
    for (const name of readdirSync(jobsDir())) {
      if (!sanitizeJobId(name)) continue;
      const disk = readDiskJob(name);
      if (disk) byId.set(name, disk);
    }
  }
  for (const [id, { job }] of active) byId.set(id, job);
  return [...byId.values()]
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
    .slice(0, limit);
}
