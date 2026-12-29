// Atomic, locked filesystem storage, Windows-safe path validation, and prototype-safe JSON maps.
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, renameSync, rmSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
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

function breakIfStale(lockFile, staleMs = 30_000) {
  try {
    const st = statSync(lockFile);
    if (Date.now() - st.mtimeMs > staleMs) {
      unlinkSync(lockFile);
      return true;
    }
    const text = readFileSync(lockFile, 'utf8');
    const pid = Number(text.split(':')[0]);
    if (pid && !isPidAlive(pid)) {
      unlinkSync(lockFile);
      return true;
    }
  } catch {}
  return false;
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
  let fd;
  while (fd === undefined) {
    try {
      fd = openSync(lockFile, 'wx');
      writeFileSync(fd, `${process.pid}:${Date.now()}`);
    } catch (err) {
      if (!['EEXIST', 'EPERM', 'EACCES', 'EBUSY'].includes(err.code)) throw err;
      if (breakIfStale(lockFile)) continue;
      if (Date.now() >= deadline) throw new Error(`storage lock timed out: ${name}`);
      sleepSync(20);
    }
  }
  try {
    return fn();
  } finally {
    try {
      closeSync(fd);
    } catch {}
    try {
      if (existsSync(lockFile)) unlinkSync(lockFile);
    } catch {}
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
  let fd;
  while (fd === undefined) {
    try {
      fd = openSync(lockFile, 'wx');
      writeFileSync(fd, `${process.pid}:${Date.now()}`);
    } catch (err) {
      if (!['EEXIST', 'EPERM', 'EACCES', 'EBUSY'].includes(err.code)) throw err;
      if (breakIfStale(lockFile, 120_000)) continue;
      if (Date.now() >= deadline) throw new Error(`storage lock timed out: ${name}`);
      await new Promise((r) => setTimeout(r, 40));
    }
  }
  try {
    return await fn();
  } finally {
    try {
      closeSync(fd);
    } catch {}
    try {
      if (existsSync(lockFile)) unlinkSync(lockFile);
    } catch {}
  }
}
