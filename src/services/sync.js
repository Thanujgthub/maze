// Portable project skill sync (`maze sync`): projects `maze.json` skills into
// `.agents/skills/` (universal standard) and `.claude/skills/` (Claude Code).
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { RISKS } from '../domain/scanner.js';
import { badPath, META, readJson, validId } from '../infra/storage.js';

const TARGET_ROOTS = ['.agents/skills', '.claude/skills'];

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
      if (spec?.ref && /^[0-9a-f]{40}$/i.test(spec.ref)) pins[id] = spec.ref;
    }
  }
  if (raw.pins && typeof raw.pins === 'object') {
    for (const [id, ref] of Object.entries(raw.pins)) {
      if (validId(id) && /^[0-9a-f]{40}$/i.test(ref)) pins[id] = ref;
    }
  }
  return { version: raw.version || 1, field: raw.field || null, subs: Array.isArray(raw.subs) ? raw.subs : [], skills: [...new Set(skills)], pins };
}

function safeFolder(id) {
  return id.split('/').at(-1).replace(/[^\w.-]+/g, '-').replace(/^\.+/, '') || 'skill';
}

function isMazeOwned(folder) {
  const meta = readJson(join(folder, META), null);
  return Boolean(meta && validId(meta.id));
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
        const full = join(target, entry.name);
        if (isMazeOwned(full)) {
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
      const loaded = await useSkill(id, { allowUnvetted: force || !listed, ref: manifest.pins[id] });
      if (!force && loaded.flags?.some((f) => RISKS.includes(f))) {
        skipped.push({ id, reason: `safety flags: ${loaded.flags.join(', ')}` });
        continue;
      }
      for (const rel of TARGET_ROOTS) assertNoEscape(root, join(rel, folder));
      const conflictRoot = TARGET_ROOTS.find((rel) => {
        const dest = join(root, rel, folder);
        return existsSync(dest) && !isMazeOwned(dest);
      });
      if (conflictRoot) {
        skipped.push({ id, reason: `${conflictRoot}/${folder} exists and is not managed by Maze` });
        continue;
      }
      usedFolders.add(folderKey);
      const written = [];
      for (const rel of TARGET_ROOTS) {
        const dest = join(root, rel, folder);
        mkdirSync(join(root, rel), { recursive: true });
        rmSync(dest, { recursive: true, force: true });
        cpSync(loaded.dir, dest, { recursive: true });
        written.push(`${rel}/${folder}`);
      }
      if (written.length) synced.push({ id, name: loaded.name, targets: written });
    } catch (err) {
      skipped.push({ id, reason: err.message });
    }
  }
  return { root, field: manifest.field, synced, skipped, removed: [] };
}
