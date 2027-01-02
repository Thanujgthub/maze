// Portable project skill sync (`maze sync`): projects `maze.json` skills into
// `.agents/skills/` (universal standard) and `.claude/skills/` (Claude Code).
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { RISKS } from '../domain/scanner.js';
import { badPath, META, readJson, renameWithRetry, validId } from '../infra/storage.js';

const TARGET_ROOTS = ['.agents/skills', '.claude/skills'];
const REF_RE = /^[0-9a-f]{40}$/i;

function validatePin(id, ref) {
  if (typeof ref !== 'string' || !REF_RE.test(ref)) {
    throw new Error(`invalid pin for ${id}: expected a 40-character hex commit SHA`);
  }
  return ref;
}

function parseManifest(raw) {
  if (!raw || typeof raw !== 'object') return null;
  let skills = [];
  const pins = {};
  if (Array.isArray(raw.skills)) {
    skills = raw.skills.filter(validId);
  } else if (raw.skills && typeof raw.skills === 'object') {
    for (const [id, spec] of Object.entries(raw.skills)) {
      if (!validId(id)) continue;
      skills.push(id);
      if (spec && typeof spec === 'object' && Object.hasOwn(spec, 'ref') && spec.ref !== undefined) {
        pins[id] = validatePin(id, spec.ref);
      }
    }
  }
  if (raw.pins && typeof raw.pins === 'object') {
    for (const [id, ref] of Object.entries(raw.pins)) {
      if (!validId(id)) continue;
      pins[id] = validatePin(id, ref);
    }
  }
  return { version: raw.version || 1, field: raw.field || null, subs: Array.isArray(raw.subs) ? raw.subs : [], skills: [...new Set(skills)], pins };
}

function safeFolder(id) {
  return id.split('/').at(-1).replace(/[^\w.-]+/g, '-').replace(/^\.+/, '') || 'skill';
}

function managedId(folder) {
  const meta = readJson(join(folder, META), null);
  return meta && validId(meta.id) ? meta.id : null;
}

function findConflict(root, folder, id) {
  for (const rel of TARGET_ROOTS) assertNoEscape(root, join(rel, folder));
  for (const rel of TARGET_ROOTS) {
    const dest = join(root, rel, folder);
    if (!lstatSync(dest, { throwIfNoEntry: false })) continue;
    const owner = managedId(dest);
    if (!owner) return `${rel}/${folder} exists and is not managed by Maze`;
    if (owner !== id) return `${rel}/${folder} is already managed by "${owner}"`;
  }
  return null;
}

function removeStageDirs(plan) {
  for (const item of plan) {
    if (item.staged || lstatSync(item.stage, { throwIfNoEntry: false })) {
      try {
        rmSync(item.stage, { recursive: true, force: true });
      } catch {}
    }
  }
}

function replaceTargets(root, folder, sourceDir) {
  const nonce = `${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const tag = folder.slice(0, 24);
  const plan = TARGET_ROOTS.map((rel) => {
    const parent = join(root, rel);
    return {
      rel,
      parent,
      dest: join(parent, folder),
      stage: join(parent, `.maze-stage-${tag}-${nonce}`),
      backup: join(parent, `.maze-bak-${tag}-${nonce}`),
      staged: false,
      backedUp: false,
      replaced: false,
    };
  });

  try {
    for (const item of plan) {
      mkdirSync(item.parent, { recursive: true });
      cpSync(sourceDir, item.stage, { recursive: true });
      item.staged = true;
    }
  } catch (err) {
    removeStageDirs(plan);
    throw err;
  }

  const written = [];
  try {
    for (const item of plan) {
      if (lstatSync(item.dest, { throwIfNoEntry: false })) {
        renameWithRetry(item.dest, item.backup);
        item.backedUp = true;
      }
    }
    for (const item of plan) {
      renameWithRetry(item.stage, item.dest);
      item.replaced = true;
      item.staged = false;
      written.push(`${item.rel}/${folder}`);
    }
  } catch (err) {
    const rollbackErrors = [];
    const preservedBackups = [];
    for (const item of [...plan].reverse()) {
      if (item.replaced) {
        try {
          renameWithRetry(item.dest, item.stage);
          item.replaced = false;
          item.staged = true;
        } catch (rbErr) {
          rollbackErrors.push(`${item.rel}/${folder}: ${rbErr.message}`);
          if (item.backedUp) preservedBackups.push(item.backup);
          continue;
        }
      }
      if (item.backedUp) {
        try {
          renameWithRetry(item.backup, item.dest);
          item.backedUp = false;
        } catch (rbErr) {
          rollbackErrors.push(`${item.rel}/${folder}: ${rbErr.message}`);
          preservedBackups.push(item.backup);
        }
      }
    }
    removeStageDirs(plan);
    if (rollbackErrors.length) {
      const backupNote = preservedBackups.length ? `; preserved backups: ${preservedBackups.join(', ')}` : '';
      const wrapped = new Error(`${err.message} (rollback failed: ${rollbackErrors.join('; ')}${backupNote})`);
      wrapped.rollbackFailed = true;
      throw wrapped;
    }
    throw err;
  }

  for (const item of plan) {
    if (item.backedUp) {
      try {
        rmSync(item.backup, { recursive: true, force: true });
      } catch {}
    }
  }
  return written;
}

function assertNoEscape(root, rel) {
  let ancestor = join(root, rel);
  while (!lstatSync(ancestor, { throwIfNoEntry: false })) {
    if (ancestor === root) return;
    ancestor = dirname(ancestor);
  }
  const fromRoot = relative(realpathSync(root), realpathSync(ancestor));
  if (fromRoot === '..' || fromRoot.startsWith(`..${sep}`) || isAbsolute(fromRoot)) {
    throw new Error(`${rel} points outside the project`);
  }
}

export async function syncProject(dir, { clean = false, force = false, useSkill, getSkill } = {}) {
  const root = resolve(dir || '.');
  for (const rel of TARGET_ROOTS) assertNoEscape(root, rel);
  if (clean) {
    const removed = [];
    for (const rel of TARGET_ROOTS) {
      const target = join(root, rel);
      if (!existsSync(target)) continue;
      for (const entry of readdirSync(target, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        if (entry.name.startsWith('.maze-bak-') || entry.name.startsWith('.maze-stage-')) continue;
        const full = join(target, entry.name);
        if (managedId(full)) {
          rmSync(full, { recursive: true, force: true });
          removed.push(`${rel}/${entry.name}`);
        }
      }
    }
    return { root, synced: [], skipped: [], removed };
  }

  const manifest = parseManifest(readJson(join(root, 'maze.json'), null));
  if (!manifest) throw new Error(`no maze.json found in ${root}`);
  if (!useSkill) throw new Error('useSkill dependency is required');

  const synced = [];
  const skipped = [];
  const usedFolders = new Set();
  for (const id of manifest.skills) {
    const folder = safeFolder(id);
    if (badPath(folder)) {
      skipped.push({ id, reason: 'unsafe folder name' });
      continue;
    }
    const folderKey = folder.toLowerCase();
    if (usedFolders.has(folderKey)) {
      skipped.push({ id, reason: `another skill already uses folder "${folder}"` });
      continue;
    }
    const listed = getSkill ? getSkill(id) : null;
    try {
      const conflict = findConflict(root, folder, id);
      if (conflict) {
        skipped.push({ id, reason: conflict });
        continue;
      }
      if (!force && listed?.flags?.some((f) => RISKS.includes(f)) && (!manifest.pins[id] || manifest.pins[id] === listed.ref)) {
        skipped.push({ id, reason: `safety flags: ${listed.flags.join(', ')}` });
        continue;
      }
      const loaded = await useSkill(id, { allowUnvetted: force || !listed, ref: manifest.pins[id] });
      if (!force && loaded.flags?.some((f) => RISKS.includes(f))) {
        skipped.push({ id, reason: `safety flags: ${loaded.flags.join(', ')}` });
        continue;
      }
      // A download can take minutes. Recheck ownership and resolved paths before writing.
      const changed = findConflict(root, folder, id);
      if (changed) throw new Error(changed);
      const written = replaceTargets(root, folder, loaded.dir);
      usedFolders.add(folderKey);
      if (written.length) synced.push({ id, name: loaded.name, targets: written });
    } catch (err) {
      if (err.rollbackFailed) usedFolders.add(folderKey);
      skipped.push({ id, reason: err.message });
    }
  }
  return { root, field: manifest.field, synced, skipped, removed: [] };
}
