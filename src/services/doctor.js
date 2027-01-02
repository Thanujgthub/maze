// System & universal agent diagnostics (`maze doctor` and Dashboard Agents tab).
import { accessSync, constants, existsSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { agentStatus, BIN, getAgentAdapters, isEphemeralPath, onPath } from '../infra/agents.js';
import { home, readJson } from '../infra/storage.js';
import { findBrowser } from '../report.js';

export function runDoctor({ cwd = process.cwd(), loadCatalog, usage, listCustom } = {}) {
  const [major, minor] = process.versions.node.split('.').map(Number);
  const nodeOk = major > 22 || (major === 22 && minor >= 12);

  const catalog = loadCatalog ? loadCatalog() : { skills: [], fields: [] };
  const catalogOk = catalog.skills.length > 0 && catalog.fields.length > 0;

  const cacheDir = join(home(), 'cache');
  let cacheWritable = false;
  try {
    mkdirSync(cacheDir, { recursive: true });
    accessSync(cacheDir, constants.W_OK);
    cacheWritable = true;
  } catch {}

  const adapters = getAgentAdapters();
  const agents = adapters.map(agentStatus);
  const browser = findBrowser();
  const ffmpeg = onPath('ffmpeg');
  const ephemeral = isEphemeralPath(BIN);

  const projectRoot = resolve(cwd);
  const manifestPath = join(projectRoot, 'maze.json');
  const hasManifest = existsSync(manifestPath);
  const manifest = hasManifest ? readJson(manifestPath, null) : null;

  const checks = [
    { id: 'node', label: 'Node.js runtime', ok: nodeOk, detail: `v${process.versions.node}${nodeOk ? '' : ' (need >= 22.12.0)'}` },
    { id: 'launcher', label: 'Install location', ok: !ephemeral, detail: ephemeral ? `${BIN} (temporary _npx cache; install globally with npm i -g maze-skills)` : BIN },
    { id: 'catalog', label: 'Skill catalog', ok: catalogOk, detail: `${catalog.skills.length} skills across ${catalog.fields.length} fields` },
    { id: 'cache', label: 'Cache directory', ok: cacheWritable, detail: `${cacheDir}${usage ? ` (${usage().count} cached)` : ''}` },
    { id: 'browser', label: 'Headless browser (reports)', ok: Boolean(browser), detail: browser || 'Not found (install Edge or Chrome for PNG reports)' },
    { id: 'ffmpeg', label: 'FFmpeg (video previews)', ok: Boolean(ffmpeg), detail: ffmpeg || 'Not found (optional; needed for video frame captures)' },
  ];

  const customCount = listCustom ? listCustom().length : 0;
  const connectedCount = agents.filter((a) => a.mcpConfigured).length;
  const detectedCount = agents.filter((a) => a.detected).length;

  return {
    ok: nodeOk && catalogOk && cacheWritable,
    nodeVersion: process.versions.node,
    ephemeralLauncher: ephemeral,
    catalogCount: catalog.skills.length,
    fieldCount: catalog.fields.length,
    customCount,
    detectedCount,
    connectedCount,
    checks,
    agents,
    project: {
      dir: projectRoot,
      hasManifest,
      field: manifest?.field || null,
      skillsCount: Array.isArray(manifest?.skills) ? manifest.skills.length : manifest?.skills && typeof manifest.skills === 'object' ? Object.keys(manifest.skills).length : 0,
    },
  };
}
