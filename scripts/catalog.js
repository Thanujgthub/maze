#!/usr/bin/env node
// Dev-time catalog pipeline, not shipped to users.
//   node scripts/catalog.js collect [field...]   skills.sh search -> candidates pinned to a GitHub commit
//   node scripts/catalog.js build                candidates + scout verdicts -> catalog/catalog.json
//   node scripts/catalog.js savers               pin the token savers of catalog/savers.json -> catalog.json
//   node scripts/catalog.js licenses             record each skill's license at its pinned commit -> catalog.json, THIRD_PARTY_NOTICES.md
//   node scripts/catalog.js verify               offline integrity, schema, and safety-scan check
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scan } from '../src/domain/scanner.js';
import { encodePath, request, resolveRemote } from '../src/infra/network.js';
import { renameWithRetry, validId, checkFileListCollisions, MAX_SKILL_BYTES, MAX_FILES } from '../src/infra/storage.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const work = join(root, 'catalog', 'work');
const fields = JSON.parse(readFileSync(join(root, 'catalog', 'fields.json'), 'utf8'));

const PER_FIELD = 60;
const PER_SUB = 10;
const MIN_INSTALLS = 300;
const MIN_SCORE = 60;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url, headers = {}) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers });
      if (r.ok) return r;
      if (r.status === 404) return null;
    } catch {}
    await sleep(6000 * (i + 1));
  }
  return null;
}

async function pool(items, n, fn) {
  const out = [];
  let i = 0;
  const worker = async () => {
    while (i < items.length) {
      const k = i++;
      out[k] = await fn(items[k], k);
    }
  };
  await Promise.all(Array.from({ length: n }, worker));
  return out;
}

export function description(md) {
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(md)?.[1];
  if (!fm) return '';
  const lines = fm.split(/\r?\n/);
  const at = lines.findIndex((l) => /^description\s*:/.test(l));
  if (at < 0) return '';
  let value = lines[at].replace(/^description\s*:\s*/, '');
  if (/^[>|][+-]?$/.test(value.trim())) value = '';
  for (let j = at + 1; j < lines.length && /^\s+\S/.test(lines[j]); j++) value += ' ' + lines[j].trim();
  return value.trim().replace(/^(['"])([\s\S]*)\1$/, '$2').replace(/\s+/g, ' ');
}

// Preserves reserved PER_SUB seats first so popular subcategories never evict quiet ones during final slicing.
function selectWithSeats(pinned, subs, perSub = PER_SUB, limit = PER_FIELD) {
  const byInstalls = [...pinned].filter(Boolean).sort((a, b) => b.installs - a.installs);
  const picked = new Map();
  for (const s of subs) {
    for (const c of byInstalls.filter((c) => c.subs.includes(s.id)).slice(0, Math.min(perSub, Math.floor(limit / Math.max(1, subs.length)) + 2))) {
      if (picked.size < limit) picked.set(c.id, c);
    }
  }
  for (const c of byInstalls) {
    if (picked.size >= limit) break;
    picked.set(c.id, c);
  }
  return [...picked.values()].sort((a, b) => b.installs - a.installs);
}

async function collect(only = process.argv.slice(3)) {
  const todo = only.length ? fields.filter((f) => only.includes(f.id)) : fields;
  const token = process.env.GITHUB_TOKEN || execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim();
  const gh = { authorization: `Bearer ${token}`, 'user-agent': 'catalog-builder', accept: 'application/vnd.github+json' };

  const found = Object.fromEntries(todo.map((f) => [f.id, new Map()]));
  const queries = todo.flatMap((f) => f.subs.flatMap((s) => s.queries.map((q) => ({ f: f.id, s: s.id, q }))));
  await pool(queries, 2, async ({ f, s, q }) => {
    const r = await get(`https://skills.sh/api/search?q=${encodeURIComponent(q)}&limit=50`);
    const skills = r ? (await r.json()).skills || [] : [];
    if (!r) console.error(`search failed: ${q}`);
    for (const k of skills) {
      if (k.installs < MIN_INSTALLS || !/^[\w.-]+\/[\w.-]+$/.test(k.source || '')) continue;
      const c = found[f].get(k.id) || { id: k.id, name: k.name, repo: k.source, skillId: k.skillId, installs: k.installs, subs: [] };
      if (!c.subs.includes(s)) c.subs.push(s);
      found[f].set(k.id, c);
    }
  });

  const trees = new Map();
  const tree = (repo) => {
    if (!trees.has(repo)) {
      trees.set(
        repo,
        (async () => {
          const head = await get(`https://api.github.com/repos/${repo}/commits/HEAD`, gh);
          if (!head) return null;
          const ref = (await head.json()).sha;
          const t = await get(`https://api.github.com/repos/${repo}/git/trees/${ref}?recursive=1`, gh);
          if (!t) return null;
          const body = await t.json();
          if (body.truncated) return null;
          return { ref, blobs: body.tree.filter((e) => e.type === 'blob') };
        })(),
      );
    }
    return trees.get(repo);
  };

  for (const f of todo) {
    const all = [...found[f.id].values()].sort((a, b) => b.installs - a.installs);
    const poolPicked = selectWithSeats(all, f.subs, PER_SUB, Math.ceil(PER_FIELD * 1.4));

    const dir = join(work, 'skills', f.id);
    mkdirSync(dir, { recursive: true });
    const pinned = await pool(poolPicked, 6, async (c) => {
      const t = await tree(c.repo);
      if (!t) return null;
      const hits = t.blobs
        .filter((b) => b.path === 'SKILL.md' || b.path.endsWith('/SKILL.md'))
        .filter((b) => b.path === 'SKILL.md' || b.path.split('/').at(-2) === c.skillId);
      const exact = hits.filter((b) => b.path !== 'SKILL.md').sort((a, b) => a.path.length - b.path.length)[0];
      const skillMd = exact || hits[0];
      if (!skillMd) return null;
      const path = skillMd.path === 'SKILL.md' ? '' : skillMd.path.slice(0, -'/SKILL.md'.length);
      const files = t.blobs
        .filter((b) => (path ? b.path.startsWith(path + '/') : true))
        .map((b) => ({ path: path ? b.path.slice(path.length + 1) : b.path, size: b.size }));
      const size = files.reduce((n, x) => n + x.size, 0);
      if (size > MAX_SKILL_BYTES || files.length > MAX_FILES) return null;
      const raw = await get(`https://raw.githubusercontent.com/${c.repo}/${t.ref}/${skillMd.path}`);
      if (!raw) return null;
      const md = await raw.text();
      return { ...c, ref: t.ref, path, files, size, description: description(md), md };
    });

    const kept = selectWithSeats(pinned, f.subs, PER_SUB, PER_FIELD);
    kept.forEach((c, n) => {
      c.file = `catalog/work/skills/${f.id}/${String(n + 1).padStart(2, '0')}.md`;
      writeFileSync(join(root, c.file), c.md);
      delete c.md;
    });
    mkdirSync(join(work, 'candidates'), { recursive: true });
    writeFileSync(join(work, 'candidates', `${f.id}.json`), JSON.stringify(kept, null, 1));
    console.log(`${f.id}: ${all.length} found, ${kept.length} pinned`);
  }
}

const catalogFile = join(root, 'catalog', 'catalog.json');
const readCatalog = () => JSON.parse(readFileSync(catalogFile, 'utf8'));

// Recreate accepted inputs only. Rejected candidates and guide bodies aren't shipped.
function seed() {
  const { skills } = readCatalog();
  for (const group of ['candidates', 'verdicts']) {
    for (const f of fields) {
      const file = join(work, group, f.id + '.json');
      if (existsSync(file)) throw new Error('refusing to overwrite ' + file);
    }
  }
  for (const f of fields) {
    const candidates = skills.filter(s => !s.saver && s.fields.includes(f.id));
    const verdicts = candidates.map(({ id, why, score, flags, subs }) => ({
      id, why, score, flags, keep: true,
      subs: subs.filter(x => x.startsWith(f.id + '/')).map(x => x.slice(f.id.length + 1)),
    }));
    for (const [group, rows] of Object.entries({ candidates, verdicts })) {
      mkdirSync(join(work, group), { recursive: true });
      writeFileSync(join(work, group, f.id + '.json'), JSON.stringify(rows, null, 2), { flag: 'wx' });
    }
  }
}

async function build() {
  // Pass 1: union flags across ALL verdicts (including rejected ones!) so no safety flag is ever lost cross-field.
  const globalFlags = new Map();
  const verdictByField = new Map();
  for (const f of fields) {
    const file = join(work, 'verdicts', `${f.id}.json`);
    if (!existsSync(file)) {
      throw new Error(`missing verdicts file for field "${f.id}": ${file}`);
    }
    const list = JSON.parse(readFileSync(file, 'utf8'));
    verdictByField.set(f.id, list);
    for (const v of list) {
      if (!v?.id || !Array.isArray(v.flags) || !v.flags.length) continue;
      const set = globalFlags.get(v.id) || new Set();
      for (const fl of v.flags) set.add(fl);
      globalFlags.set(v.id, set);
    }
  }

  // Pass 2: build merged catalog preserving unioned flags and rejecting entries with non-needs-key safety flags.
  const SAFETY = new Set(['prompt-injection', 'remote-exec', 'secrets', 'destructive', 'obfuscated']);
  const skills = new Map();
  for (const f of fields) {
    const candFile = join(work, 'candidates', `${f.id}.json`);
    if (!existsSync(candFile)) throw new Error(`missing candidates file for field "${f.id}": ${candFile}`);
    const candidates = new Map(JSON.parse(readFileSync(candFile, 'utf8')).map((c) => [c.id, c]));
    const subIds = new Set(f.subs.map((s) => s.id));
    for (const v of verdictByField.get(f.id)) {
      const c = candidates.get(v.id);
      if (!c || !v.keep || !(v.score >= MIN_SCORE)) continue;
      const mergedFlags = [...(globalFlags.get(c.id) || [])];
      if (mergedFlags.some((fl) => SAFETY.has(fl))) {
        console.warn(`dropped ${c.id}: flagged by a reviewer (${mergedFlags.join(', ')})`);
        continue;
      }
      const subs = (v.subs || []).filter((s) => subIds.has(s)).map((s) => `${f.id}/${s}`);
      const old = skills.get(c.id);
      if (old) {
        if (!old.fields.includes(f.id)) old.fields.push(f.id);
        for (const s of subs) if (!old.subs.includes(s)) old.subs.push(s);
        old.score = Math.max(old.score, v.score);
        old.flags = [...new Set([...old.flags, ...mergedFlags])];
        continue;
      }
      skills.set(c.id, {
        id: c.id,
        name: c.name,
        description: c.description || v.why,
        why: v.why,
        fields: [f.id],
        subs,
        repo: c.repo,
        ref: c.ref,
        path: c.path,
        files: c.files,
        size: c.size,
        installs: c.installs,
        score: v.score,
        tags: v.tags ?? c.tags,
        flags: mergedFlags,
      });
    }
  }
  const out = {
    version: 1,
    built: new Date().toISOString().slice(0, 10),
    skills: [...skills.values()].sort((a, b) => b.score - a.score || b.installs - a.installs),
  };
  await savers(out);
}

// Token savers are chosen by hand in catalog/savers.json, so a rebuild adds them back.
async function savers(cat = readCatalog()) {
  const prior = new Map(readCatalog().skills.map(s => [s.id, s]));
  const chosen = JSON.parse(readFileSync(join(root, 'catalog', 'savers.json'), 'utf8'));
  const added = await pool(chosen, 5, async (choice) => {
    const { id, ref, installs, score, fields, subs, why, saver, flags } = choice;
    const old = prior.get(id);
    if (old?.ref === ref) return { ...old, ...choice };
    process.env.GITHUB_TOKEN ||= execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim();
    const { name, repo, path, files } = await resolveRemote(id, { ref });
    const md = await (await request(`https://raw.githubusercontent.com/${repo}/${ref}/${path ? encodePath(path) + '/' : ''}SKILL.md`)).text();
    const size = files.reduce((n, x) => n + x.size, 0);
    return { id, name, description: description(md) || why, why, fields, subs, repo, ref, path, files, size, installs, score, flags, saver };
  });
  const ids = new Set(added.map((s) => s.id));
  cat.skills = [...cat.skills.filter((s) => !s.saver && !ids.has(s.id)), ...added].sort((a, b) => b.score - a.score || b.installs - a.installs);
  for (const skill of cat.skills) {
    const old = prior.get(skill.id);
    if (old?.flags.includes('review-required') && !skill.flags.includes('review-required')) skill.flags.push('review-required');
    // Primary field and subcategory order are part of the reviewed routing data.
    for (const key of ['fields', 'subs']) {
      if (old && !skill.saver) {
        skill[key] = [...new Set([...old[key].filter(x => skill[key].includes(x)), ...skill[key]])];
      }
    }
    skill.tags ??= old?.tags || [];
    if (old?.ref === skill.ref) skill.license = old.license;
  }
  // Preserve routing tie-breaks on an offline rebuild with unchanged rankings.
  if (cat.skills.length === prior.size && cat.skills.every(s =>
    prior.get(s.id)?.score === s.score && prior.get(s.id)?.installs === s.installs)) {
    const order = new Map([...prior.keys()].map((id, i) => [id, i]));
    cat.skills.sort((a, b) => order.get(a.id) - order.get(b.id));
  }
  publish(cat, false);
  console.log(`savers: ${added.length} added, ${cat.skills.length} skills in total. Run "licenses" next.`);
}

const LICENSE_FILE = /^(licen[cs]e|copying)([.-].+)?$/i;

// Names the license a text states, as an SPDX id, or null when it is not one we recognise.
export function licenseId(text = '') {
  const t = String(text ?? '').replace(/\s+/g, ' ');
  if (/apache(?: license)?[ ,-]*(?:version )?2(?:\.0)?\b/i.test(t)) return 'Apache-2.0';
  if (/gnu general public license,? version 3|\bgpl-3\.0/i.test(t)) return 'GPL-3.0';
  if (/\bbsd-3-clause\b/i.test(t)) return 'BSD-3-Clause';
  if (/\bISC\b/.test(t)) return 'ISC';
  if (/\bMIT\b/.test(t)) return 'MIT';
  return null;
}

async function licenses() {
  const file = join(root, 'catalog', 'catalog.json');
  const cat = JSON.parse(readFileSync(file, 'utf8'));
  const token = process.env.GITHUB_TOKEN || execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim();
  const gh = { authorization: `Bearer ${token}`, 'user-agent': 'catalog-builder', accept: 'application/vnd.github+json' };
  // A 404 means "not there"; anything else that fails must not be recorded as "no license".
  const read = async (url, headers) => {
    for (let i = 0; i < 3; i++) {
      const r = await fetch(url, { headers }).catch(() => null);
      if (r?.ok) return r.text();
      if (r?.status === 404) return '';
      await sleep(2000 * (i + 1));
    }
    throw new Error(`could not read ${url}`);
  };

  const repos = new Map(cat.skills.map((s) => [`${s.repo}@${s.ref}`, s]));
  const byRepo = new Map();
  await pool([...repos], 8, async ([key, s]) => {
    const api = JSON.parse((await read(`https://api.github.com/repos/${s.repo}/license?ref=${s.ref}`, gh)) || '{}');
    let id = api.license?.spdx_id;
    if (!id || id === 'NOASSERTION') id = licenseId(Buffer.from(api.content || '', 'base64').toString('utf8').slice(0, 2000));
    if (!id) {
      const readme = JSON.parse((await read(`https://api.github.com/repos/${s.repo}/readme?ref=${s.ref}`, gh)) || '{}');
      const text = Buffer.from(readme.content || '', 'base64').toString('utf8');
      id = licenseId(/^#+\s*licen[cs]e\s*$([\s\S]{0,200})/im.exec(text)?.[1]);
    }
    byRepo.set(key, id);
  });

  // The closest statement wins: the skill's own license file, then its frontmatter, then its repository.
  await pool(cat.skills, 10, async (s) => {
    const base = `https://raw.githubusercontent.com/${s.repo}/${s.ref}/${s.path ? s.path + '/' : ''}`;
    const own = s.files.find((f) => LICENSE_FILE.test(f.path));
    const md = await read(base + 'SKILL.md');
    const stated = /^---\r?\n[\s\S]*?^\s*license\s*:\s*(.+)$[\s\S]*?^---/im.exec(md)?.[1];
    s.license = (own && licenseId((await read(base + own.path)).slice(0, 2000))) || licenseId(stated) || byRepo.get(`${s.repo}@${s.ref}`) || null;
  });
  publish(cat, true);

  notices();
  const missing = cat.skills.filter((s) => !s.license).map((s) => s.id);
  console.log(`licenses: ${cat.skills.length - missing.length} stated, ${missing.length} not stated${missing.length ? `: ${missing.join(', ')}` : ''}`);
}

function notices() {
  const cat = JSON.parse(readFileSync(join(root, 'catalog', 'catalog.json'), 'utf8'));
  const rows = new Map();
  for (const s of cat.skills) {
    const key = `${s.repo}\0${s.license || 'Not stated'}\0${s.ref}`;
    rows.set(key, { s, n: (rows.get(key)?.n || 0) + 1 });
  }
  const table = [...rows.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([key, { s, n }]) => {
    const [repo, license] = key.split('\0');
    return `| [${repo}](https://github.com/${repo}/tree/${s.ref}) | ${n} | ${license} |`;
  });
  writeFileSync(join(root, 'THIRD_PARTY_NOTICES.md'), `# Third-party notices

Maze's own code is under the [MIT License](LICENSE). That license does **not** cover the skills Maze lists.

The catalog holds metadata about each skill: its name, description, source and pinned commit. The skill files are not part of this repository or the npm package. Maze downloads them from their authors' repositories to your computer when you use them, and each skill stays under its author's license.

"Not stated" means no license was found in the skill, its repository or its README at the pinned commit. Check with the author before you copy, change or share those skills.

This table is generated by \`node scripts/catalog.js licenses\`. It is a convenience, not legal advice: the source repository is the authority.

| Source (pinned commit) | Skills | License |
|---|---:|---|
${table.join('\n')}

Is one of these skills yours, and is something wrong? [Open an issue](https://github.com/Thanujgthub/maze/issues) and we will correct or remove it.
`);
}

function publish(cat, requireLicense) {
  if (!verify(cat, requireLicense)) throw new Error('invalid catalog, publication cancelled');
  const tmp = catalogFile + '.' + process.pid + '.tmp';
  try {
    writeFileSync(tmp, JSON.stringify(cat));
    renameWithRetry(tmp, catalogFile);
  } finally {
    rmSync(tmp, { force: true });
  }
}

function verify(cat = readCatalog(), requireLicense = true) {
  const fieldMap = new Map(fields.map((f) => [f.id, new Set(f.subs.map((s) => `${f.id}/${s.id}`))]));
  const errors = [];
  const warnings = [];
  if (!cat.skills?.length) errors.push('empty catalog');
  const seen = new Set();
  const SAFETY = new Set(['prompt-injection', 'remote-exec', 'secrets', 'destructive', 'obfuscated']);

  // Build lookup to local SKILL.md copies when catalog/work exists.
  let scanned = 0;
  const localMd = new Map();
  for (const f of fields) {
    const candPath = join(work, 'candidates', `${f.id}.json`);
    if (!existsSync(candPath)) continue;
    for (const c of JSON.parse(readFileSync(candPath, 'utf8'))) {
      if (c.file && existsSync(join(root, c.file))) localMd.set(c.id, join(root, c.file));
    }
  }

  for (const s of cat.skills || []) {
    if (!validId(s.id)) errors.push(`invalid id: ${s.id}`);
    if (seen.has(s.id)) errors.push(`duplicate id: ${s.id}`);
    seen.add(s.id);
    if (!/^[0-9a-f]{40}$/i.test(s.ref || '')) errors.push(`invalid ref for ${s.id}: ${s.ref}`);
    if (!Array.isArray(s.files) || !s.files.some((x) => x.path === 'SKILL.md')) errors.push(`missing SKILL.md in ${s.id}`);
    if (Array.isArray(s.files)) {
      try { checkFileListCollisions(s.files); } catch (e) { errors.push(s.id + ': ' + e.message); }
      if (s.files.some(f => !Number.isSafeInteger(f.size) || f.size < 0) ||
          s.files.reduce((n, f) => n + f.size, 0) !== s.size || s.size > MAX_SKILL_BYTES) {
        errors.push('invalid file sizes in ' + s.id);
      }
    }
    if (s.files?.length > MAX_FILES) errors.push(`too many files (${s.files.length}) in ${s.id}`);
    if (!s.fields?.length || !s.fields.every((fid) => fieldMap.has(fid))) errors.push(`bad fields in ${s.id}`);
    if ((s.flags || []).some((fl) => SAFETY.has(fl))) errors.push(`safety-flagged skill shipped in catalog: ${s.id} (${s.flags.join(',')})`);
    if (!s.why) errors.push(`missing why in ${s.id}`);
    if (s.subs?.some((x) => !fieldMap.get(x.split('/')[0])?.has(x))) errors.push(`bad subs in ${s.id}`);
    if (requireLicense && s.license === undefined) errors.push(`license not checked for ${s.id}: run node scripts/catalog.js licenses`);

    const mdFile = localMd.get(s.id);
    if (mdFile) {
      scanned++;
      const hits = scan(readFileSync(mdFile, 'utf8'));
      if (hits.length) warnings.push(`scanner hit in ${s.id}: ${hits.join(', ')}`);
    }
  }

  console.log(`verify: ${cat.skills.length} skills, ${errors.length} errors, ${warnings.length} scanner warnings from ${scanned} local guides, ${cat.skills.filter(s => s.flags?.includes('review-required')).length} held for review`);
  for (const w of warnings) console.warn(`  WARN: ${w}`);
  for (const e of errors) console.error(`  ERROR: ${e}`);
  if (errors.length) process.exitCode = 1;
  return !errors.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const cmd = { collect, seed, build, savers, licenses, notices, verify }[process.argv[2]];
  if (!cmd) {
    console.error('usage: node scripts/catalog.js collect|seed|build|savers|licenses|notices|verify');
    process.exit(1);
  }
  await cmd();
}
