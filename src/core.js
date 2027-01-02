// Public core facade over domain/search, domain/scanner, infra/storage, infra/network, and custom skills.
// Preserves all v0.1 exports while delegating to clean, locked, well-factored modules.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NOT_BROUGHT, RISKS, scan, scanDetailed } from './domain/scanner.js';
import { buildSearchIndex, inSubs, pickSaver, qualityScore, sanitizePrompt, searchIndex, suggestPrompt, technologyFilter } from './domain/search.js';
import { detectStack } from './domain/stack.js';
import { onPath } from './infra/agents.js';
import { encodePath, findRemote as networkFindRemote, frontmatterField, readTextLimited, request, resolveRemote } from './infra/network.js';
import { badPath, checkFileListCollisions, DEFAULT_CAP, home, MAX_FILES, MAX_SKILL_BYTES, META, readJson, readMap, publishDirectory, validId, withLock, withLockSync, writeJson } from './infra/storage.js';
import { customSkillDir, loadCustomSkills } from './services/custom.js';

export { home, validId, scan, scanDetailed, RISKS, NOT_BROUGHT, sanitizePrompt, detectStack };

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOWNLOAD_MS = 120_000;

// ---- catalog (bundled + user custom skills merged at read time) ----

let cache;
export function loadCatalog() {
  const file = process.env.MAZE_CATALOG || join(pkg, 'catalog', 'catalog.json');
  const customPath = join(home(), 'custom.json');
  const stat = statSync(file, { throwIfNoEntry: false });
  const cStat = statSync(customPath, { throwIfNoEntry: false });
  const key = `${file}|${stat?.mtimeMs}|${stat?.size}|${customPath}|${cStat?.mtimeMs}|${cStat?.size}`;
  if (cache?.key !== key) {
    const raw = readJson(file, {})?.skills;
    const bundled = Array.isArray(raw) ? raw : [];
    const custom = loadCustomSkills();
    const byId = new Map(bundled.map((s) => [s.id, s]));
    for (const s of custom) byId.set(s.id, s);
    cache = {
      key,
      data: {
        skills: [...byId.values()],
        fields: readJson(join(pkg, 'catalog', 'fields.json'), []),
      },
      index: null,
    };
  }
  return cache.data;
}

export const getSkill = (id) => loadCatalog().skills.find((s) => s.id === id);

function getIndex() {
  const { skills, fields } = loadCatalog();
  if (!cache.index) cache.index = buildSearchIndex(skills, fields);
  return cache.index;
}

// ---- search & box ----

export function find(query, { field, subs, limit = 5, strict = false, stack = [], explain = false, allowMore = false } = {}) {
  const id = typeof query === 'string' ? query.trim() : '';
  const skill = !strict && validId(id) && getSkill(id);
  if (skill) {
    if (limit <= 0 || (field && !skill.fields?.includes(field)) || !inSubs(skill, field, subs)) return [];
    const hit = { skill, relevance: 1, cached: Boolean(readMeta(id)) || (id.startsWith('local/custom/') && existsSync(join(customSkillDir(id), 'SKILL.md'))) };
    if (explain) hit.reason = { exactId: true, bm25: 0, matchedTerms: [], matchedPhrases: [], suppressed: [], conflict: 1, stackBoost: 1, needsKey: skill.flags?.includes('needs-key') };
    return [hit];
  }
  return searchIndex(getIndex(), query, {
    field,
    subs,
    limit,
    strict,
    stack,
    stats: stats(),
    isCached: (id) => Boolean(readMeta(id)) || (id.startsWith('local/custom/') && existsSync(join(customSkillDir(id), 'SKILL.md'))),
    explain,
    allowMore,
  });
}

export function suggest(prompt, { cwd, limit = 3 } = {}) {
  const field = cwd ? readProject(cwd)?.field : undefined;
  const stack = cwd ? detectStack(cwd).tags : [];
  const res = suggestPrompt(prompt, {
    index: getIndex(),
    field,
    stack,
    stats: stats(),
    isCached: (id) => Boolean(readMeta(id)),
    limit,
  });
  const hits = withSaver(res.hits, prompt, {
    field: res.hits.some((h) => h.skill.fields?.includes(field)) ? field : undefined,
  });
  return { ...res, skippedReason: hits.length ? null : res.skippedReason || 'No skill cleared the confidence threshold', hits };
}

const saverUsable = (s, { remote = false } = {}) =>
  !s.flags?.some((f) => NOT_BROUGHT.includes(f)) && (s.saver.needs || []).every((name) => !remote && name.split('|').some(onPath));

// The token saver to pair with a task, or undefined. One that needs a program is offered only when that program is here.
function saverFor(text, inFields, { remote = false } = {}) {
  return pickSaver(loadCatalog().skills, text, inFields, (s) => saverUsable(s, { remote }));
}

// Adds one token saver to the matches of a task. No match stays no match, and the total stays at 5 or fewer.
export function withSaver(hits, text, { field, remote } = {}) {
  if (!hits.length) return hits;
  if (hits.some((h) => h.skill.id === text?.trim())) return hits;
  const usableHits = hits.filter((h) => !h.skill.saver || saverUsable(h.skill, { remote }));
  if (!usableHits.length) return [];
  const taskHits = usableHits.filter((h) => !h.skill.saver);
  const skill = saverFor(text, field || usableHits.flatMap((h) => h.skill.fields || []), { remote });
  const existing = skill && usableHits.find((h) => h.skill.id === skill.id);
  if (!skill || (!taskHits.length && !existing)) return taskHits;
  return [...taskHits.slice(0, 4), existing || { skill, relevance: 0, cached: Boolean(readMeta(skill.id)) }];
}

export function box(field, subs = []) {
  if (!field) return [];
  const st = stats();
  return loadCatalog()
    .skills.filter((s) => s.fields?.includes(field) && inSubs(s, field, subs))
    .sort((a, b) => qualityScore(b, st) - qualityScore(a, st));
}

export async function findRemote(query, limit = 5) {
  const known = new Set(loadCatalog().skills.map((s) => s.id));
  return networkFindRemote(query, known, limit);
}

export function candidates(topic, field, subs = []) {
  const id = typeof topic === 'string' ? topic.trim() : '';
  const skill = validId(id) && getSkill(id);
  if (skill) {
    if (!skill.fields?.includes(field) || !inSubs(skill, field, subs) || skill.flags?.some(f => NOT_BROUGHT.includes(f))) return [];
    if (skill.saver?.needs?.some(tool => !tool.split('|').some(onPath))) return [];
    return [skill];
  }
  const usable = (skill) => !skill.saver && !skill.flags?.some((f) => NOT_BROUGHT.includes(f));
  const hits = topic ? find(topic, { field, subs, explain: true, limit: 50, allowMore: true })
    .filter(h => usable(h.skill)) : [];
  // Shared category labels can match every skill in a field. Only narrow
  // the build when search also matched a specialist's name or tags.
  const focused = hits.map(({ skill, reason }) => ({
    skill,
    terms: reason.matchedTerms.filter(term => /\((name|tags)\)$/.test(term)).map(term => term.split('(')[0]),
  })).filter(hit => hit.terms.length);
  // Drop partial matches covered by a more specific skill, while keeping
  // independent topics in a multi-part request.
  const out = new Set();
  for (const { skill, terms } of focused) {
    if (skill === hits[0]?.skill || !focused.some(other => other.terms.length > terms.length && terms.every(t => other.terms.includes(t)))) out.add(skill);
  }
  if (!out.size) {
    const boxed = box(field, subs).filter(usable).filter(technologyFilter(topic || ''));
    const matched = hits.slice(0, 5).map(h => h.skill);
    for (let i = 0; i < Math.max(boxed.length, matched.length); i++) {
      for (const skill of [boxed[i], matched[i]]) if (skill) out.add(skill);
    }
  }
  // A build takes the first 5: four for the task and one that saves tokens.
  const list = [...out];
  if (field === 'web') {
    const leads = list.filter(s => ['impeccable', 'frontend-design'].includes(s.name));
    const lead = leads.find(s => s.name === 'impeccable') || leads[0];
    for (const other of leads) if (other !== lead) list.splice(list.indexOf(other), 1);
  }
  const saver = saverFor(`${topic || ''} ${subs.join(' ')}`, field);
  if (saver) list.splice(4, 0, saver);
  return list;
}

// ---- cache & download ----

const cacheDir = () => join(home(), 'cache');
const skillDir = (id) => join(cacheDir(), id.replaceAll('/', '@'));

function readMeta(id) {
  if (!validId(id)) return null;
  const meta = readJson(join(skillDir(id), META), null);
  return meta?.id === id ? meta : null;
}

const walk = (dir, prefix = '') =>
  readdirSync(join(dir, prefix), { withFileTypes: true }).flatMap((e) => {
    const rel = prefix ? `${prefix}/${e.name}` : e.name;
    if (e.isDirectory()) return walk(dir, rel);
    return rel.toLowerCase() === META ? [] : [{ path: rel, size: statSync(join(dir, rel)).size }];
  });

function scanFolder(dir, files) {
  const seen = new Set();
  for (const f of files) {
    const text = readFileSync(join(dir, f.path), 'utf8');
    const binary = text.includes('\0');
    for (const flag of scan(binary ? text.replaceAll('\0', '') : text, { binary })) seen.add(flag);
  }
  return [...seen];
}

async function download(skill, dest, { refuseFlaggedUnvetted = false, byPin = false } = {}) {
  const { repo, ref, path = '', files } = skill;
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || repo.split('/').some((p) => p === '.' || p === '..')) throw new Error(`bad repo: ${repo}`);
  if (!/^[0-9a-f]{40}$/i.test(ref)) throw new Error(`bad ref: ${ref}`);
  if (path && badPath(path)) throw new Error(`unsafe skill path: ${path}`);
  const tooBig = () => new Error('skill is larger than 5 MB');
  if (!files?.some((f) => f.path === 'SKILL.md')) throw new Error('skill has no SKILL.md');
  if (files.reduce((n, f) => n + (f.size || 0), 0) > MAX_SKILL_BYTES) throw tooBig();
  if (files.length > MAX_FILES) throw new Error('skill has too many files');
  checkFileListCollisions(files);

  mkdirSync(cacheDir(), { recursive: true });
  const tmp = resolve(mkdtempSync(join(cacheDir(), '.tmp-')));
  try {
    for (const f of files) {
      if (!resolve(tmp, f.path).startsWith(tmp + sep)) throw new Error(`unsafe file path: ${f.path}`);
    }
    let total = 0;
    let failed;
    const deadline = Date.now() + DOWNLOAD_MS;
    const queue = [...files];
    const worker = async () => {
      for (let f; !failed && (f = queue.shift()); ) {
        try {
          if (Date.now() > deadline) throw new Error('skill download took too long');
          const res = await request(`https://raw.githubusercontent.com/${repo}/${ref}/${path ? encodePath(path) + '/' : ''}${encodePath(f.path)}`);
          const chunks = [];
          for await (const chunk of res.body || []) {
            total += chunk.length;
            if (total > MAX_SKILL_BYTES) throw tooBig();
            chunks.push(chunk);
          }
          const target = resolve(tmp, f.path);
          mkdirSync(dirname(target), { recursive: true });
          writeFileSync(target, Buffer.concat(chunks));
        } catch (err) {
          failed ||= err;
        }
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
    if (failed) throw failed;

    // Validate & scan inside staging BEFORE moving to cache, updating stats, or evicting anything.
    const stagedMd = readFileSync(join(tmp, 'SKILL.md'), 'utf8');
    if (stagedMd.includes('\0')) throw new Error(`${skill.id}: SKILL.md is not plain text`);
    const stagedFiles = walk(tmp);
    const flags = scanFolder(tmp, stagedFiles);
    if (refuseFlaggedUnvetted && !skill.vetted && flags.some((f) => RISKS.includes(f))) {
      return { refused: true, flags, name: skill.name, size: total };
    }

    const now = new Date().toISOString();
    writeJson(join(tmp, META), {
      id: skill.id,
      name: skill.name,
      ref,
      size: total,
      vetted: skill.vetted,
      byPin: Boolean(byPin),
      pinned: readMeta(skill.id)?.pinned || false,
      flags,
      fetchedAt: now,
      lastUsed: now,
    });
    publishDirectory(tmp, dest);
    return { refused: false, flags, name: skill.name, size: total };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

// Keep partial packages outside the active cache and custom registry.
export async function extractSkill(id, include, parent = process.cwd()) {
  if (!include?.length) throw new Error('Specify --include SKILL.md or an additional file or folder.');
  const spec = await resolveRemote(id, { include });
  for (const pattern of include) {
    if (!spec.files.some(f => pattern.endsWith('/') ? f.path.startsWith(pattern) : f.path === pattern))
      throw new Error('No file matched ' + pattern);
  }
  mkdirSync(cacheDir(), { recursive: true });
  const stage = mkdtempSync(join(cacheDir(), '.extract-'));
  try {
    const source = join(stage, 'files');
    const result = await download(spec, source, { refuseFlaggedUnvetted: true });
    if (result.refused) throw new Error('Refused flagged files: ' + result.flags.join(', '));
    rmSync(join(source, META));
    const dir = mkdtempSync(join(parent, 'maze-review-'));
    try {
      // mkdtempSync already created the root, so enforce no-overwrite on its children.
      for (const name of readdirSync(source)) {
        cpSync(join(source, name), join(dir, name), { recursive: true, force: false, errorOnExist: true });
      }
    } catch (error) {
      rmSync(dir, { recursive: true, force: true });
      throw error;
    }
    return { dir, ref: spec.ref, omittedCount: spec.omittedCount || 0 };
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

export async function peek(id) {
  if (!validId(id)) throw new Error(`bad skill id: ${id}`);
  const listed = getSkill(id);
  const localCustom = listed?.custom && id.startsWith('local/custom/');
  const localDir = localCustom ? customSkillDir(id) : skillDir(id);
  const localMdPath = join(localDir, 'SKILL.md');
  const meta = readMeta(id);
  let skillMd = null;
  const hasLocalMd = existsSync(localMdPath);
  const cached = Boolean(hasLocalMd && (localCustom || (meta && !meta.byPin && (!listed?.ref || meta.ref === listed.ref))));
  let ref = listed?.ref || meta?.ref || null;
  let files = listed?.files || [];

  if (cached) {
    skillMd = readFileSync(localMdPath, 'utf8');
    if (!files.length) files = walk(localDir);
  } else if (listed?.repo && listed?.ref) {
    const res = await request(`https://raw.githubusercontent.com/${listed.repo}/${listed.ref}/${listed.path ? encodePath(listed.path) + '/' : ''}SKILL.md`, 15_000);
    skillMd = await readTextLimited(res, MAX_SKILL_BYTES);
  } else {
    const remote = await resolveRemote(id);
    ref = remote.ref;
    files = remote.files;
    const res = await request(`https://raw.githubusercontent.com/${remote.repo}/${remote.ref}/${remote.path ? encodePath(remote.path) + '/' : ''}SKILL.md`, 15_000);
    skillMd = await readTextLimited(res, MAX_SKILL_BYTES);
  }

  const licenseFile = files.find((f) => /^(licen[cs]e|copying)(\..+)?$/i.test(f.path))?.path || null;
  const fmLicense = frontmatterField(skillMd, 'license') || null;
  const st = stats();
  const rec = Object.hasOwn(st, id) ? st[id] : { uses: 0, wins: 0, losses: 0 };

  return {
    id,
    name: listed?.name || id.split('/').at(-1),
    why: listed?.why || '',
    description: listed?.description || frontmatterField(skillMd, 'description'),
    fields: listed?.fields || [],
    subs: listed?.subs || [],
    repo: listed?.repo || id.split('/').slice(0, 2).join('/'),
    ref,
    path: listed?.path || '',
    size: listed?.size ?? meta?.size ?? skillMd.length,
    installs: listed?.installs ?? null,
    score: listed?.score ?? null,
    vetted: Boolean(listed && !listed.flags?.includes('review-required')),
    custom: Boolean(listed?.custom),
    cached,
    pinned: Boolean(meta?.pinned),
    flags: [...new Set([...(listed?.flags || []), ...(meta?.flags || [])])],
    files,
    license: listed?.license || fmLicense || (licenseFile ? `See ${licenseFile}` : null),
    stats: { uses: rec.uses || 0, wins: rec.wins || 0, losses: rec.losses || 0 },
    skillMd: skillMd.slice(0, 200_000),
  };
}

export async function use(id, { allowUnvetted = false, ref: pinnedRef, refuseFlaggedUnvetted = false } = {}) {
  if (!validId(id)) throw new Error(`bad skill id: ${id}`);
  const listed = getSkill(id);

  // Serve local custom skills directly from ~/.maze/custom without cache eviction.
  if (listed?.custom && id.startsWith('local/custom/')) {
    const dir = customSkillDir(id);
    if (!existsSync(join(dir, 'SKILL.md'))) throw new Error(`custom skill files missing: ${id}`);
    const files = walk(dir);
    const skillMd = readFileSync(join(dir, 'SKILL.md'), 'utf8');
    if (skillMd.includes('\0')) throw new Error(`${id}: SKILL.md is not plain text`);
    const found = scanFolder(dir, files);
    bumpUse(id);
    return { id, name: listed.name, vetted: true, custom: true, dir, skillMd, files, size: listed.size, flags: [...new Set([...(listed.flags || []), ...found])] };
  }

  if (!listed && !allowUnvetted) throw new Error(`${id} is not in the catalog; allow unvetted skills to load it`);

  return withLock(`skill-${id}`, async () => {
    const dir = skillDir(id);
    const meta = readMeta(id);
    const wantedRef = pinnedRef || listed?.ref;
    let fresh = meta && existsSync(join(dir, 'SKILL.md')) && (wantedRef ? meta.ref === wantedRef : !meta.byPin);
    let cachedFiles;
    if (fresh && listed?.ref === meta.ref && listed.files) {
      cachedFiles = walk(dir);
      const expected = new Set(listed.files.map(f => f.path));
      fresh = cachedFiles.length === expected.size && cachedFiles.every(f => expected.has(f.path));
    }

    if (!fresh) {
      const spec = listed && (!pinnedRef || pinnedRef === listed.ref)
        ? { ...listed, vetted: true }
        : { ...(await resolveRemote(id, { ref: pinnedRef })), vetted: Boolean(listed && pinnedRef === listed.ref) };
      const outcome = await download(spec, dir, {
        refuseFlaggedUnvetted,
        byPin: Boolean(pinnedRef && pinnedRef !== listed?.ref),
      });
      if (outcome.refused) {
        return { id, name: outcome.name, vetted: false, refused: true, dir: null, skillMd: '', files: [], size: outcome.size, flags: outcome.flags };
      }
    }

    const files = fresh && cachedFiles ? cachedFiles : walk(dir);
    const skillMd = readFileSync(join(dir, 'SKILL.md'), 'utf8');
    if (skillMd.includes('\0')) {
      rmSync(dir, { recursive: true, force: true });
      throw new Error(`${id}: SKILL.md is not plain text`);
    }
    const found = scanFolder(dir, files);
    const nextMeta = { ...readMeta(id), vetted: Boolean(listed && !listed.flags?.includes('review-required') && (!pinnedRef || pinnedRef === listed.ref)), lastUsed: new Date().toISOString(), flags: found };
    if (refuseFlaggedUnvetted && !nextMeta.vetted && found.some((f) => RISKS.includes(f))) {
      rmSync(dir, { recursive: true, force: true });
      return { id, name: nextMeta.name, vetted: false, refused: true, dir: null, skillMd: '', files: [], size: nextMeta.size, flags: found };
    }

    writeJson(join(dir, META), nextMeta);
    bumpUse(id);
    evict(id);
    return { id, name: nextMeta.name, vetted: nextMeta.vetted, dir, skillMd, files, size: nextMeta.size, flags: [...new Set([...(listed?.flags || []), ...found])] };
  });
}

function bumpUse(id) {
  if (!validId(id)) return;
  withLockSync('stats', () => {
    const file = join(home(), 'stats.json');
    const all = readMap(file);
    const own = all[id] && typeof all[id] === 'object' ? all[id] : { uses: 0, wins: 0, losses: 0 };
    own.uses = (Number.isFinite(own.uses) ? own.uses : 0) + 1;
    all[id] = own;
    writeJson(file, all);
  });
}

export function list() {
  if (!existsSync(cacheDir())) return [];
  const base = cacheDir();
  return readdirSync(base)
    .filter((name) => !name.startsWith('.tmp-'))
    .flatMap((name) => {
      const meta = readJson(join(base, name, META), null);
      if (!meta || !validId(meta.id)) return [];
      const expected = skillDir(meta.id);
      const actual = join(base, name);
      const matches = process.platform === 'win32' ? expected.toLowerCase() === actual.toLowerCase() : expected === actual;
      return matches ? [{ ...meta, dir: actual }] : [];
    });
}

export function remove(id) {
  if (!readMeta(id)) return false;
  rmSync(skillDir(id), { recursive: true, force: true });
  return true;
}

export function keep(id, pinned = true) {
  if (!validId(id)) return false;
  return withLockSync('cache-meta', () => {
    const meta = readMeta(id);
    if (!meta) return false;
    writeJson(join(skillDir(id), META), { ...meta, pinned });
    return true;
  });
}

export function usage() {
  const items = list();
  return { bytes: items.reduce((n, s) => n + s.size, 0), cap: config().capBytes, count: items.length };
}

export function evict(spare) {
  let { bytes, cap } = usage();
  const removed = [];
  for (const s of list().sort((a, b) => a.lastUsed.localeCompare(b.lastUsed))) {
    if (bytes <= cap) break;
    if (s.pinned || s.id === spare || !remove(s.id)) continue;
    bytes -= s.size;
    removed.push(s.id);
  }
  return removed;
}

export function config(patch) {
  const file = join(home(), 'config.json');
  if (!patch) return { capBytes: DEFAULT_CAP, ...readJson(file, {}) };
  return withLockSync('config', () => {
    const current = { capBytes: DEFAULT_CAP, ...readJson(file, {}) };
    const next = { ...current, ...patch };
    if (!(Number.isFinite(next.capBytes) && next.capBytes >= 0)) throw new Error('cap must be a number of 0 or more');
    writeJson(file, next);
    return next;
  });
}

// ---- stats and project box ----

export const stats = () => readMap(join(home(), 'stats.json'));

export function record(ids, outcome) {
  if (outcome !== 'win' && outcome !== 'loss') throw new Error(`bad outcome: ${outcome}`);
  const safeIds = [...new Set((Array.isArray(ids) ? ids : []).filter(validId))];
  if (!safeIds.length) return;
  withLockSync('stats', () => {
    const file = join(home(), 'stats.json');
    const all = readMap(file);
    for (const id of safeIds) {
      const own = all[id] && typeof all[id] === 'object' ? all[id] : { uses: 0, wins: 0, losses: 0 };
      const field = outcome === 'win' ? 'wins' : 'losses';
      own[field] = (Number.isFinite(own[field]) ? own[field] : 0) + 1;
      all[id] = own;
    }
    writeJson(file, all);
  });
}

export const readProject = (dir) => readJson(join(dir, 'maze.json'), null);
export const writeProject = (dir, data) => writeJson(join(dir, 'maze.json'), data);
