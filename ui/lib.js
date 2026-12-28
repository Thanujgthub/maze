// Shared DOM helper, authenticated API client, formatting, and safe Windows/POSIX file URL builder.

export const TOKEN =
  document.querySelector('meta[name="maze-token"]')?.content || '';

export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === false || value == null) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

export async function api(path, body) {
  const headers = { 'x-maze-token': TOKEN };
  if (body !== undefined) headers['content-type'] = 'application/json';
  let res;
  try {
    res = await fetch(path, body !== undefined ? { method: 'POST', headers, body: JSON.stringify(body) } : { headers });
  } catch {
    throw new Error('Maze is not answering. Check that the dashboard server is still running.');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 403) throw new Error('This page is out of date. Reload it.');
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status}).`);
  return data;
}

export const formatBytes = (b = 0) =>
  b < 1024 ? `${b} B` : b < 1048576 ? `${Math.round(b / 1024)} KB` : `${(b / 1048576).toFixed(1)} MB`;

export const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export const slugify = (text = '') =>
  String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+/, '').slice(0, 40).replace(/-+$/, '') || 'my-project';

// Case-insensitive and trailing-slash safe on Windows (handles c:\ vs C:\ and D:\ root).
export function fileUrl(jobId, dir, targetPath) {
  if (!jobId || !dir || !targetPath) return null;
  let rel = String(targetPath);
  const normDir = String(dir).replace(/[\\/]+$/, '');
  if (/^([a-z]:|[\\/])/i.test(rel)) {
    const win = /^[a-z]:/i.test(normDir) || normDir.includes('\\');
    const a = win ? rel.toLowerCase().replaceAll('/', '\\') : rel;
    const b = win ? normDir.toLowerCase().replaceAll('/', '\\') : normDir;
    const sep = win ? '\\' : '/';
    if (!a.startsWith(b + sep)) return null;
    rel = rel.slice(normDir.length + 1);
  }
  return `/api/file?${new URLSearchParams({ job: jobId, path: rel, t: TOKEN })}`;
}
