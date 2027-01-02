// Atomic, locked filesystem storage, Windows-safe path validation, and prototype-safe JSON maps.
import { closeSync, mkdirSync, openSync, readFileSync, renameSync, rmSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

export const MAX_SKILL_BYTES = 5 * 1024 * 1024;
export const MAX_FILES = 400;
export const DEFAULT_CAP = 200 * 1024 * 1024;
export const META = '.maze.json';

export const home = () => process.env.MAZE_HOME || join(homedir(), '.maze');

// Accepts standard GitHub ids ("owner/repo/skill") and local custom ids ("local/ns/slug").
const ID_RE = /^[\w.-]+\/[\w.-]+\/[\w.-]+$/;
export const validId = (id) =>
  typeof id === 'string' && ID_RE.test(id) && !id.split('/').some((p) => p === '.' || p === '..');

// Reserved Windows device filenames and illegal characters.
const WIN_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

export function badPath(p) {
  if (typeof p !== 'string' || !p) return true;
  if (/[\\:\0<>"|?*]/.test(p) || p.startsWith('/')) return true;
  return p.split('/').some((part) => !part || part === '.' || part === '..' || /[. ]$/.test(part) || WIN_RESERVED.test(part));
}

export function checkFileListCollisions(files) {
  const seen = new Set();
  for (const f of files || []) {
    if (badPath(f.path)) throw new Error(`unsafe file path: ${f.path}`);
    const lower = f.path.toLowerCase();
    if (lower === META) throw new Error(`unsafe file path: ${f.path}`);
    if (seen.has(lower)) throw new Error(`case-colliding file path: ${f.path}`);
    seen.add(lower);
  }
}

export function readJson(file, fallback) {
  try {
    return JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    return fallback;
  }
}

// Prototype-pollution safe object map (null prototype).
export function readMap(file) {
  const raw = readJson(file, null);
  const out = Object.create(null);
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const key of Object.keys(raw)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
      out[key] = raw[key];
    }
  }
  return out;
}

function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

// Windows Defender and concurrent readers can cause brief EPERM/EACCES on rename.
export function renameWithRetry(from, to, retries = 6) {
  for (let i = 0; ; i++) {
    try {
      renameSync(from, to);
      return;
    } catch (err) {
      if (i >= retries || !['EPERM', 'EACCES', 'EBUSY'].includes(err.code)) throw err;
      sleepSync(15 * (i + 1));
    }
  }
}

// Caller holds the skill or registry lock. Keep the backup outside staging
// so the caller's cleanup cannot destroy it if recovery also fails.
export function publishDirectory(staged, dest, commit) {
  const backup = join(dirname(dest), '.backup-' + randomUUID());
  let saved = false;
  try {
    renameWithRetry(dest, backup);
    saved = true;
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
  let installed = false;
  try {
    renameWithRetry(staged, dest);
    installed = true;
    commit?.();
  } catch (err) {
    try {
      if (installed) renameWithRetry(dest, staged);
      if (saved) renameWithRetry(backup, dest);
    } catch (recovery) {
      const hint = saved ? ' Previous copy retained at ' + backup : '';
      throw new AggregateError([err, recovery], 'Skill rollback failed for ' + dest + '.' + hint);
    }
    throw err;
  }
  if (saved) {
    try {
      rmSync(backup, { recursive: true, force: true, maxRetries: 3 });
    } catch {
      console.warn('Previous skill copy could not be removed at ' + backup);
    }
  }
}

export function writeJson(file, data) {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n');
  try {
    renameWithRetry(tmp, file);
  } catch (err) {
    rmSync(tmp, { force: true });
    throw err;
  }
}

export function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err.code === 'EPERM';
  }
}

function releaseLock(file, owner) {
  try {
    if (readFileSync(file, 'utf8') !== owner) return false;
    unlinkSync(file);
    return true;
  } catch {
    return false;
  }
}

function breakIfStale(lockFile, staleMs = 30_000) {
  // Serialize recovery so two waiters cannot unlink a newly acquired lock.
  const guard = lockFile + '.recover';
  const token = process.pid + ':' + randomUUID();
  let fd;
  try {
    try {
      fd = openSync(guard, 'wx');
    } catch (err) {
      if (err.code !== 'EEXIST') return false;
      const previous = readFileSync(guard, 'utf8');
      if (Date.now() - statSync(guard).mtimeMs <= staleMs || isPidAlive(Number(previous.split(':')[0]))) return false;
      if (!releaseLock(guard, previous)) return false;
      fd = openSync(guard, 'wx');
    }
    writeFileSync(fd, token);
    const owner = readFileSync(lockFile, 'utf8');
    const pid = Number(owner.split(':')[0]);
    if (Number.isInteger(pid) && pid > 0) {
      if (isPidAlive(pid)) return false;
    } else if (Date.now() - statSync(lockFile).mtimeMs <= staleMs) {
      return false;
    }
    return releaseLock(lockFile, owner);
  } catch {
    return false;
  } finally {
    if (fd !== undefined) {
      closeSync(fd);
      releaseLock(guard, token);
    }
  }
}

/**
 * Cross-process exclusive lock helper using atomic `openSync(..., 'wx')`.
 * Supports synchronous callbacks.
 */
export function withLockSync(name, fn, { timeoutMs = 8000 } = {}) {
  const lockDir = join(home(), 'locks');
  mkdirSync(lockDir, { recursive: true });
  const lockFile = join(lockDir, `${name.replace(/[^\w.-]/g, '_')}.lock`);
  const deadline = Date.now() + timeoutMs;
  const owner = process.pid + ':' + randomUUID();
  let fd;
  while (fd === undefined) {
    try {
      fd = openSync(lockFile, 'wx');
      writeFileSync(fd, owner);
    } catch (err) {
      if (fd !== undefined) {
        closeSync(fd);
        unlinkSync(lockFile);
        throw err;
      }
      if (!['EEXIST', 'EPERM', 'EACCES', 'EBUSY'].includes(err.code)) throw err;
      if (Date.now() >= deadline) throw new Error(`storage lock timed out: ${name}`);
      if (breakIfStale(lockFile)) continue;
      sleepSync(20);
    }
  }
  try {
    return fn();
  } finally {
    try {
      closeSync(fd);
    } catch {}
    releaseLock(lockFile, owner);
  }
}

/**
 * Async variant of cross-process lock so parallel downloads of one skill serialize cleanly.
 */
export async function withLock(name, fn, { timeoutMs = 30_000 } = {}) {
  const lockDir = join(home(), 'locks');
  mkdirSync(lockDir, { recursive: true });
  const lockFile = join(lockDir, `${name.replace(/[^\w.-]/g, '_')}.lock`);
  const deadline = Date.now() + timeoutMs;
  const owner = process.pid + ':' + randomUUID();
  let fd;
  while (fd === undefined) {
    try {
      fd = openSync(lockFile, 'wx');
      writeFileSync(fd, owner);
    } catch (err) {
      if (fd !== undefined) {
        closeSync(fd);
        unlinkSync(lockFile);
        throw err;
      }
      if (!['EEXIST', 'EPERM', 'EACCES', 'EBUSY'].includes(err.code)) throw err;
      if (Date.now() >= deadline) throw new Error(`storage lock timed out: ${name}`);
      if (breakIfStale(lockFile, 120_000)) continue;
      await new Promise((r) => setTimeout(r, 40));
    }
  }
  try {
    return await fn();
  } finally {
    try {
      closeSync(fd);
    } catch {}
    releaseLock(lockFile, owner);
  }
}
