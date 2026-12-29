// Allowlisted HTTP fetching for GitHub (pinned trees/blobs) and skills.sh discovery.
import { validId } from './storage.js';

export const ALLOWED_HOSTS = new Set(['raw.githubusercontent.com', 'api.github.com', 'skills.sh']);
const MAX_REDIRECTS = 3;
const TREE_CACHE = new Map();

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
      const loc = res.headers?.get?.('location');
      if (!loc || hop === MAX_REDIRECTS) throw new Error(`redirect refused (${res.status}): ${current}`);
      current = new URL(loc, current).href;
      continue;
    }
    if (!res.ok) throw new Error(`download failed (${res.status}): ${current}`);
    return res;
  }
  throw new Error(`too many redirects: ${url}`);
}

export async function readTextLimited(res, maxBytes = 5 * 1024 * 1024) {
  if (!res.body) {
    const text = await res.text();
    if (Buffer.byteLength(text, 'utf8') > maxBytes) throw new Error('skill is larger than 5 MB');
    return text;
  }

  const chunks = [];
  let bytes = 0;
  for await (const chunk of res.body) {
    bytes += chunk.byteLength;
    if (bytes > maxBytes) throw new Error('skill is larger than 5 MB');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, bytes).toString('utf8');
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
    const data = await res.json();
    const list = Array.isArray(data?.skills) ? data.skills : [];
    return list
      .filter((s) => validId(s.id) && !knownIds.has(s.id) && s.installs >= 100)
      .slice(0, n)
      .map((s) => ({ id: s.id, name: s.name, repo: s.source, installs: s.installs, vetted: false }));
  } catch {
    return [];
  }
}

export async function resolveRemote(id, { ref: pinnedRef, maxFiles = 400 } = {}) {
  const [owner, name, skillId] = id.split('/');
  const repo = `${owner}/${name}`;
  const ref = pinnedRef || (await (await request(`https://api.github.com/repos/${repo}/commits/HEAD`)).json()).sha;
  if (!/^[0-9a-f]{40}$/i.test(ref)) throw new Error(`bad ref: ${ref}`);

  const cacheKey = `${repo}@${ref}`;
  let blobs = TREE_CACHE.get(cacheKey);
  if (!blobs) {
    const tree = await (await request(`https://api.github.com/repos/${repo}/git/trees/${ref}?recursive=1`)).json();
    if (tree.truncated) throw new Error(`repository too large to list: ${repo}`);
    blobs = (tree.tree || []).filter((e) => e.type === 'blob');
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
      // Allow root SKILL.md only if its frontmatter `name:` matches the requested skillId.
      const res = await request(`https://raw.githubusercontent.com/${repo}/${ref}/SKILL.md`, 10_000).catch(() => null);
      if (res) {
        const md = await readTextLimited(res);
        if (frontmatterField(md, 'name').toLowerCase() === skillId.toLowerCase()) skillMd = rootMd;
      }
    }
  }
  if (!skillMd) throw new Error(`no skill "${skillId}" in ${repo}`);

  const path = skillMd.path === 'SKILL.md' ? '' : skillMd.path.slice(0, -'/SKILL.md'.length);
  const files = blobs
    .filter((b) => !path || b.path.startsWith(path + '/'))
    .map((b) => ({ path: path ? b.path.slice(path.length + 1) : b.path, size: b.size }));
  if (files.length > maxFiles) throw new Error('skill has too many files');
  return { id, name: skillId, repo, ref, path, files };
}

export function clearTreeCache() {
  TREE_CACHE.clear();
}
