// Custom user skills (`maze create`, `maze add`) and shareable Skill Packs (`maze pack`).
// Custom skill snapshots live in ~/.maze/custom/, completely independent of LRU cache eviction.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { BUILTIN_PACKS } from '../domain/packs.js';
import { RISKS, scan } from '../domain/scanner.js';
import { frontmatterField, resolveRemote } from '../infra/network.js';
import { checkFileListCollisions, home, MAX_FILES, MAX_SKILL_BYTES, META, readJson, publishDirectory, validId, withLockSync, writeJson } from '../infra/storage.js';

const customFile = () => join(home(), 'custom.json');
const packsFile = () => join(home(), 'packs.json');
const customDir = () => join(home(), 'custom');

const slugify = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'custom-skill';

function walkLocal(dir, prefix = '') {
  const out = [];
  for (const entry of readdirSync(join(dir, prefix), { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.name === '.git' || entry.name === 'node_modules' || rel.toLowerCase() === META) continue;
    const full = join(dir, rel);
    const lst = lstatSync(full);
    if (lst.isSymbolicLink()) throw new Error(`symlinks are not allowed in custom skills: ${rel}`);
    if (lst.isDirectory()) out.push(...walkLocal(dir, rel));
    else if (lst.isFile()) out.push({ path: rel, size: lst.size });
  }
  return out;
}

export function loadCustomSkills() {
  const list = readJson(customFile(), []);
  return Array.isArray(list) ? list.filter((s) => s && validId(s.id)) : [];
}

export function customSkillDir(id) {
  const slug = id.split('/').at(-1);
  return join(customDir(), id.replaceAll('/', '@'));
}

export function createSkill({ name, dir, field = 'app', description = '' } = {}) {
  const slug = slugify(name);
  if (!name?.trim()) throw new Error('skill name is required');
  const targetDir = resolve(dir || slug);
  const file = join(targetDir, 'SKILL.md');
  if (existsSync(file)) throw new Error(`${file} already exists`);
  mkdirSync(targetDir, { recursive: true });
  const desc = description?.trim() || `Expert workflow for ${name.trim()}.`;
  const content = `---
name: ${slug}
description: ${desc}
field: ${field}
---

# ${name.trim()}

## When to use
Use this skill when working on tasks related to ${desc}

## Core principles
- Start by inspecting existing project conventions before making edits.
- Prefer simple, verifiable changes over unnecessary abstractions.
- State assumptions clearly and check edge cases before finishing.

## Workflow
1. Identify the goal, constraints, and existing files involved.
2. Apply targeted changes that match the repository's style.
3. Verify the result with concrete tests, screenshots, or output checks.

## Pitfalls to avoid
- Guessing APIs or file paths without reading them first.
- Leaving dead code, unused imports, or untested assumptions behind.
`;
  writeFileSync(file, content, 'utf8');
  return { name: slug, dir: targetDir, skillMd: file };
}

export async function addSkill(source, { allowFlagged = false, field = 'app', downloader } = {}) {
  if (!source?.trim()) throw new Error('provide a local folder path or owner/repo/skill id');
  const src = source.trim();

  // Branch 1: local folder containing SKILL.md
  const resolved = resolve(src);
  const asPath = existsSync(resolved) ? realpathSync(resolved) : resolved;
  if (existsSync(asPath) && statSync(asPath).isDirectory()) {
    const mdFile = join(asPath, 'SKILL.md');
    if (!existsSync(mdFile)) throw new Error(`no SKILL.md found in ${asPath}`);
    const files = walkLocal(asPath);
    checkFileListCollisions(files);
    if (files.length > MAX_FILES) throw new Error('skill has too many files');
    const totalBytes = files.reduce((n, f) => n + f.size, 0);
    if (totalBytes > MAX_SKILL_BYTES) throw new Error('skill is larger than 5 MB');

    const md = readFileSync(mdFile, 'utf8');
    if (md.includes('\0')) throw new Error('SKILL.md is not plain text');

    const flagSet = new Set();
    for (const f of files) {
      const text = readFileSync(join(asPath, f.path), 'utf8');
      const binary = text.includes('\0');
      for (const fl of scan(binary ? text.replaceAll('\0', '') : text, { binary })) flagSet.add(fl);
    }
    const flags = [...flagSet];
    if (!allowFlagged && flags.some((f) => RISKS.includes(f))) {
      throw new Error(`custom skill has safety flags (${flags.join(', ')}); pass --force to import anyway`);
    }

    const rawName = frontmatterField(md, 'name') || basename(asPath);
    const baseSlug = slugify(rawName);
    const name = baseSlug === 'custom-skill' && /[^\x00-\x7f]/.test(rawName)
      ? `${baseSlug}-${createHash('sha256').update(rawName).digest('hex').slice(0, 6)}`
      : baseSlug;
    const description = frontmatterField(md, 'description') || `Local custom skill from ${basename(asPath)}`;
    const declaredField = frontmatterField(md, 'field') || field;
    const id = `local/custom/${name}`;
    const dest = customSkillDir(id);

    const entry = {
      id,
      name,
      description,
      why: description.split(/[.!?]/)[0].slice(0, 120),
      fields: [declaredField],
      subs: [],
      repo: 'local/custom',
      ref: '0'.repeat(40),
      path: '',
      files,
      size: totalBytes,
      installs: 0,
      score: 85,
      flags,
      custom: true,
      sourcePath: asPath,
      addedAt: new Date().toISOString(),
    };
    withLockSync('custom-registry', () => {
      const all = loadCustomSkills();
      const old = all.find((s) => s.id === id);
      const fromSnapshot = existsSync(dest) && realpathSync(dest) === asPath;
      if (old?.sourcePath && resolve(old.sourcePath) !== asPath && !fromSnapshot && !allowFlagged) {
        throw new Error(`${id} already exists (from ${old.sourcePath}); rename it or pass --force`);
      }
      if (fromSnapshot && old?.sourcePath) entry.sourcePath = old.sourcePath;

      mkdirSync(customDir(), { recursive: true });
      const staged = mkdtempSync(join(customDir(), '.tmp-'));
      try {
        cpSync(asPath, staged, {
          recursive: true,
          filter: (p) => {
            const base = basename(p);
            return base !== '.git' && base !== 'node_modules' && base.toLowerCase() !== META;
          },
        });
        writeJson(join(staged, META), { id, name, ref: entry.ref, size: totalBytes, vetted: true, pinned: true, custom: true, flags, fetchedAt: entry.addedAt, lastUsed: entry.addedAt });
        publishDirectory(staged, dest, () => {
          writeJson(customFile(), [...all.filter((s) => s.id !== id), entry]);
        });
      } finally {
        rmSync(staged, { recursive: true, force: true });
      }
    });
    return entry;
  }

  // Branch 2: remote GitHub id ("owner/repo/skill")
  if (!validId(src)) throw new Error(`not a local folder or valid skill id: ${src}`);
  const meta = await resolveRemote(src);
  const loaded = downloader ? await downloader(meta) : null;
  const entry = {
    id: meta.id,
    name: meta.name,
    description: `Imported from ${meta.repo}`,
    why: `Custom pinned skill imported from ${meta.repo}`,
    fields: [field],
    subs: [],
    repo: meta.repo,
    ref: meta.ref,
    path: meta.path,
    files: meta.files,
    size: meta.files.reduce((n, f) => n + (f.size || 0), 0),
    installs: 0,
    score: 80,
    flags: loaded?.flags || [],
    custom: true,
    addedAt: new Date().toISOString(),
  };
  withLockSync('custom-registry', () => {
    const all = loadCustomSkills().filter((s) => s.id !== entry.id);
    all.push(entry);
    writeJson(customFile(), all);
  });
  return entry;
}

export function removeCustomSkill(id) {
  let removed = false;
  withLockSync('custom-registry', () => {
    const all = loadCustomSkills();
    const next = all.filter((s) => s.id !== id);
    if (next.length !== all.length) {
      writeJson(customFile(), next);
      if (id.startsWith('local/custom/')) rmSync(customSkillDir(id), { recursive: true, force: true });
      removed = true;
    }
  });
  return removed;
}

// ---- Skill Packs ("Stacks" / "Recipes") ----

export function listPacks() {
  const custom = readJson(packsFile(), []);
  const userPacks = Array.isArray(custom) ? custom.filter((p) => p && typeof p.id === 'string').map((p) => ({ ...p, builtin: false })) : [];
  const byId = new Map(BUILTIN_PACKS.map((p) => [p.id, p]));
  for (const p of userPacks) byId.set(p.id, p);
  return [...byId.values()];
}

export const getPack = (id) => listPacks().find((p) => p.id === id) || null;

export function savePack(pack) {
  if (!pack || typeof pack !== 'object') throw new Error('pack must be an object');
  const id = slugify(pack.id || pack.title);
  if (!pack.title?.trim()) throw new Error('pack title is required');
  const members = Array.isArray(pack.members) ? [...new Set(pack.members.filter(validId))] : [];
  if (!members.length) throw new Error('pack must include at least one valid skill id');
  if (members.length > 12) throw new Error('a pack can contain at most 12 skills');
  const record = {
    schemaVersion: 1,
    id,
    title: pack.title.trim().slice(0, 100),
    description: String(pack.description || '').trim().slice(0, 300),
    field: String(pack.field || 'app'),
    subs: Array.isArray(pack.subs) ? pack.subs.map(String) : [],
    members,
    steps: Array.isArray(pack.steps)
      ? pack.steps.filter((s) => s && s.title && validId(s.skill)).map((s, i) => ({ id: String(s.id || `step-${i + 1}`), title: String(s.title), skill: s.skill }))
      : [],
    updatedAt: new Date().toISOString(),
  };
  withLockSync('packs-registry', () => {
    const raw = readJson(packsFile(), []);
    const all = (Array.isArray(raw) ? raw : []).filter((p) => p?.id !== id);
    all.push(record);
    writeJson(packsFile(), all);
  });
  return { ...record, builtin: false };
}

export function deletePack(id) {
  let removed = false;
  withLockSync('packs-registry', () => {
    const raw = readJson(packsFile(), []);
    const all = Array.isArray(raw) ? raw : [];
    const next = all.filter((p) => p?.id !== id);
    if (next.length !== all.length) {
      writeJson(packsFile(), next);
      removed = true;
    }
  });
  if (!removed && BUILTIN_PACKS.some((p) => p.id === id)) throw new Error('built-in packs cannot be deleted');
  return removed;
}

export function exportPack(id) {
  const pack = getPack(id);
  if (!pack) throw new Error(`unknown pack: ${id}`);
  const { builtin, ...rest } = pack;
  return { schemaVersion: 1, ...rest, exportedAt: new Date().toISOString() };
}

export function importPack(input) {
  let data = typeof input === 'string' && existsSync(input) ? readFileSync(input) : input;
  if (Buffer.isBuffer(data)) {
    if (data[0] === 0xff && data[1] === 0xfe) data = data.toString('utf16le');
    else if (data[0] === 0xfe && data[1] === 0xff) data = new TextDecoder('utf-16be').decode(data);
    else data = data.toString('utf8');
  }
  return savePack(typeof data === 'string' ? JSON.parse(data.replace(/^\uFEFF/, '')) : data);
}
