// Allowlisted HTTP fetching for GitHub (pinned trees/blobs) and skills.sh discovery.
import { badPath, checkFileListCollisions, MAX_FILES, MAX_SKILL_BYTES, META, validId } from './storage.js';

export const ALLOWED_HOSTS = new Set(['raw.githubusercontent.com', 'api.github.com', 'skills.sh']);
const MAX_REDIRECTS = 3;
const MAX_TREE_BYTES = 10 * 1024 * 1024;
const MAX_API_JSON_BYTES = 1 * 1024 * 1024;
const TREE_CACHE = new Map();

function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

function assertPositiveBound(value, hardMax, name) {
  if (!Number.isInteger(value) || value < 1 || value > hardMax) {
    throw new Error(`invalid ${name}: ${value} (expected integer 1..${hardMax})`);
  }
}

function oversizeError(maxBytes, label, details = {}) {
  const isSkill = label === 'skill';
  const msg = isSkill ? 'skill is larger than 5 MB' : `${label} is larger than ${formatBytes(maxBytes)}`;
  const err = new Error(msg);
  err.code = isSkill ? 'SKILL_TOO_LARGE' : 'RESPONSE_TOO_LARGE';
  err.details = { maxBytes, ...details };
  return err;
}

function limitError(code, message, details) {
  const err = new Error(message);
  err.code = code;
  err.details = details;
  return err;
}

function blobSize(blob) {
  if (blob.size === undefined || blob.size === null) return 0;
  if (typeof blob.size !== 'number' || !Number.isFinite(blob.size) || blob.size < 0) {
    throw new Error(`invalid file size: ${blob.path}`);
  }
  return blob.size;
}

function validIncludePattern(pattern) {
  if (typeof pattern !== 'string' || !pattern) return false;
  const dir = pattern.endsWith('/') ? pattern.slice(0, -1) : pattern;
  return Boolean(dir) && dir.toLowerCase() !== META && !badPath(dir);
}

function matchesInclude(filePath, patterns) {
  if (filePath === 'SKILL.md') return true;
  return patterns.some((p) => (p.endsWith('/') ? filePath.startsWith(p) : filePath === p));
}

function topLargest(files, count = 5) {
  return [...files].sort((a, b) => b.size - a.size).slice(0, count);
}

export async function request(url, timeout = 20_000) {
  let current = String(url);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const parsed = new URL(current);
    if (parsed.protocol !== 'https:' || parsed.port || !ALLOWED_HOSTS.has(parsed.hostname)) throw new Error(`host not allowed: ${current}`);
    const headers = { 'user-agent': 'maze' };
    // Never send GITHUB_TOKEN anywhere except api.github.com.
    if (parsed.hostname === 'api.github.com' && process.env.GITHUB_TOKEN) {
      headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }
    const res = await fetch(current, {
      redirect: 'manual',
      signal: AbortSignal.timeout(timeout),
      headers,
    });
    if (res.status >= 300 && res.status < 400) {
      await res.body?.cancel?.().catch(() => {});
      const loc = res.headers?.get?.('location');
      if (!loc || hop === MAX_REDIRECTS) throw new Error(`redirect refused (${res.status}): ${current}`);
      current = new URL(loc, current).href;
      continue;
    }
    if (!res.ok) {
      await res.body?.cancel?.().catch(() => {});
      throw new Error(`download failed (${res.status}): ${current}`);
    }
    return res;
  }
  throw new Error(`too many redirects: ${url}`);
}

async function readBytesLimited(res, maxBytes, label) {
  const encoding = res.headers?.get?.('content-encoding');
  const contentLength = res.headers?.get?.('content-length');
  if (!encoding && contentLength !== null && contentLength !== undefined && contentLength !== '') {
    const declared = Number(contentLength);
    if (Number.isFinite(declared) && declared > maxBytes) {
      await res.body?.cancel?.().catch(() => {});
      throw oversizeError(maxBytes, label, { declaredBytes: declared });
    }
  }

  if (!res.body) {
    const text = await res.text();
    const bytes = Buffer.byteLength(text, 'utf8');
    if (bytes > maxBytes) throw oversizeError(maxBytes, label, { bytes });
    return Buffer.from(text, 'utf8');
  }

  const chunks = [];
  let bytes = 0;
  if (typeof res.body.getReader === 'function') {
    const reader = res.body.getReader();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > maxBytes) {
          await reader.cancel().catch(() => {});
          throw oversizeError(maxBytes, label, { bytes });
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }
  } else {
    for await (const chunk of res.body) {
      bytes += chunk.byteLength;
      if (bytes > maxBytes) throw oversizeError(maxBytes, label, { bytes });
      chunks.push(chunk);
    }
  }
  return Buffer.concat(chunks, bytes);
}

export async function readTextLimited(res, maxBytes = MAX_SKILL_BYTES) {
  assertPositiveBound(maxBytes, MAX_SKILL_BYTES, 'maxBytes');
  return (await readBytesLimited(res, maxBytes, 'skill')).toString('utf8');
}

async function readJsonLimited(res, maxBytes, label) {
  return JSON.parse((await readBytesLimited(res, maxBytes, label)).toString('utf8'));
}

export const encodePath = (p) => p.split('/').map(encodeURIComponent).join('/');

export function frontmatterField(md, key) {
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(String(md || ''))?.[1];
  if (!fm) return '';
  const lines = fm.split(/\r?\n/);
  const re = new RegExp(`^${key}\\s*:`);
  const at = lines.findIndex((l) => re.test(l));
  if (at < 0) return '';
  let value = lines[at].replace(re, '');
  if (/^[>|][+-]?$/.test(value.trim())) value = '';
  for (let j = at + 1; j < lines.length && /^\s+\S/.test(lines[j]); j++) value += ' ' + lines[j].trim();
  return value.trim().replace(/^(['"])([\s\S]*)\1$/, '$2').replace(/\s+/g, ' ');
}

export async function findRemote(query, knownIds, limit = 5) {
  const n = Math.max(1, Math.min(limit, 5));
  // Request a larger page before filtering out catalog skills so common queries aren't starved.
  const fetchCount = Math.max(30, n * 6);
  try {
    const res = await request(`https://skills.sh/api/search?q=${encodeURIComponent(query)}&limit=${fetchCount}`, 8000);
    const data = await readJsonLimited(res, MAX_API_JSON_BYTES, 'search response');
    const list = Array.isArray(data?.skills) ? data.skills : [];
    return list
      .filter((s) => validId(s.id) && !knownIds.has(s.id) && s.installs >= 100)
      .slice(0, n)
      .map((s) => ({ id: s.id, name: s.name, repo: s.source, installs: s.installs, vetted: false }));
  } catch {
    return [];
  }
}

export async function resolveRemote(id, { ref: pinnedRef, maxFiles = MAX_FILES, maxBytes = MAX_SKILL_BYTES, include } = {}) {
  if (!validId(id)) throw new Error(`bad skill id: ${id}`);
  assertPositiveBound(maxFiles, MAX_FILES, 'maxFiles');
  assertPositiveBound(maxBytes, MAX_SKILL_BYTES, 'maxBytes');
  if (include !== undefined) {
    if (!Array.isArray(include)) throw new Error('unsafe include path: expected an array');
    for (const pattern of include) {
      if (!validIncludePattern(pattern)) throw new Error(`unsafe include path: ${pattern}`);
    }
  }

  const [owner, name, skillId] = id.split('/');
  const repo = `${owner}/${name}`;
  const ref = pinnedRef || (await readJsonLimited(await request(`https://api.github.com/repos/${repo}/commits/HEAD`), MAX_API_JSON_BYTES, 'commit response')).sha;
  if (!/^[0-9a-f]{40}$/i.test(ref)) throw new Error(`bad ref: ${ref}`);

  const cacheKey = `${repo}@${ref}`;
  let blobs = TREE_CACHE.get(cacheKey);
  if (!blobs) {
    const tree = await readJsonLimited(
      await request(`https://api.github.com/repos/${repo}/git/trees/${ref}?recursive=1`),
      MAX_TREE_BYTES,
      'repository tree',
    );
    if (tree.truncated) {
      throw limitError('REPO_TREE_TRUNCATED', `repository too large to list: ${repo}`, { id, repo, ref });
    }
    if (!Array.isArray(tree.tree)) throw new Error(`bad repository tree: ${repo}`);
    blobs = tree.tree.filter((e) => e && e.type === 'blob' && typeof e.path === 'string');
    TREE_CACHE.set(cacheKey, blobs);
    if (TREE_CACHE.size > 64) TREE_CACHE.delete(TREE_CACHE.keys().next().value);
  }

  // Exact subfolder match first; root SKILL.md only matches when skillId matches repo name.
  const subHits = blobs
    .filter((b) => b.path.endsWith('/SKILL.md') && b.path.split('/').at(-2) === skillId)
    .sort((a, b) => a.path.length - b.path.length);

  let skillMd = subHits[0];
  if (!skillMd) {
    const rootMd = blobs.find((b) => b.path === 'SKILL.md');
    if (rootMd && skillId.toLowerCase() === name.toLowerCase()) skillMd = rootMd;
    else if (rootMd) {
      const rootSize = blobSize(rootMd);
      if (rootSize > maxBytes) {
        throw oversizeError(maxBytes, 'skill', { id, repo, ref, fileCount: 1, totalBytes: rootSize, maxFiles });
      }
      // Allow root SKILL.md only if its frontmatter `name:` matches the requested skillId.
      const res = await request(`https://raw.githubusercontent.com/${repo}/${ref}/SKILL.md`, 10_000).catch(() => null);
      if (res) {
        const md = await readTextLimited(res, maxBytes);
        if (frontmatterField(md, 'name').toLowerCase() === skillId.toLowerCase()) skillMd = rootMd;
      }
    }
  }
  if (!skillMd) throw new Error(`no skill "${skillId}" in ${repo}`);

  const path = skillMd.path === 'SKILL.md' ? '' : skillMd.path.slice(0, -'/SKILL.md'.length);
  if (path && badPath(path)) throw new Error(`unsafe skill path: ${path}`);

  const allFiles = blobs
    .filter((b) => !path || b.path.startsWith(path + '/'))
    .map((b) => ({ path: path ? b.path.slice(path.length + 1) : b.path, size: blobSize(b) }));

  const files = include ? allFiles.filter((f) => matchesInclude(f.path, include)) : allFiles;
  const totalBytes = files.reduce((n, f) => n + f.size, 0);
  const details = { id, repo, ref, path, fileCount: files.length, totalBytes, maxFiles, maxBytes, largestFiles: topLargest(files) };

  if (files.length > maxFiles) {
    throw limitError('SKILL_TOO_MANY_FILES', `skill has too many files: ${files.length} > ${maxFiles} (${formatBytes(totalBytes)})`, details);
  }
  if (totalBytes > maxBytes) {
    throw limitError(
      'SKILL_TOO_LARGE',
      `skill is larger than 5 MB (${formatBytes(totalBytes)} > ${formatBytes(maxBytes)}, ${files.length} files)`,
      details,
    );
  }

  checkFileListCollisions(files);

  if (include && files.length < allFiles.length) {
    const allBytes = allFiles.reduce((n, f) => n + f.size, 0);
    return {
      id,
      name: skillId,
      repo,
      ref,
      path,
      files,
      partial: true,
      omittedCount: allFiles.length - files.length,
      omittedBytes: allBytes - totalBytes,
      totalFiles: allFiles.length,
      totalBytes: allBytes,
    };
  }
  return { id, name: skillId, repo, ref, path, files };
}

export function clearTreeCache() {
  TREE_CACHE.clear();
}
