// Data-driven universal agent & IDE adapter table (12+ tools), JSON patching & safe launcher detection.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { delimiter, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renameWithRetry } from './storage.js';

process.env.NoDefaultCurrentDirectoryInExePath = '1';

export const BIN = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'bin', 'maze.js');
const WIN = process.platform === 'win32';
const MAC = process.platform === 'darwin';

// Matches Maze hooks written with bare "node" OR an absolute node executable path.
export const MAZE_HOOK = /^(?:"[^"]*node(?:\.exe)?"|'[^']*node(?:\.exe)?'|node)\s+(?:"[^"]*[\\/]bin[\\/]maze\.js"|'[^']*[\\/]bin[\\/]maze\.js')\s+hook(?:\s+--format\s+\w+)?$/i;

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const userHome = () => process.env.MAZE_USER_HOME || homedir();
const appData = () => process.env.APPDATA || join(userHome(), 'AppData', 'Roaming');
const localAppData = () => process.env.LOCALAPPDATA || join(userHome(), 'AppData', 'Local');

export const isEphemeralPath = (binPath = BIN) => /[\\/]_npx[\\/]|pnpm[\\/]dlx/i.test(binPath);

export function onPath(name) {
  const dirs = (process.env.PATH || '')
    .split(delimiter)
    .map((d) => d.trim().replace(/^"(.*)"$/, '$1'))
    .filter(Boolean);
  for (const dir of dirs) {
    for (const ext of WIN ? ['.exe', '.cmd', '.bat'] : ['']) {
      const file = join(dir, name + ext);
      try {
        const st = statSync(file);
        if (!st.isFile()) continue;
        if (!WIN && (st.mode & 0o111) === 0) continue;
        return resolve(file);
      } catch {}
    }
  }
  return null;
}

// Escape POSIX single-quoted shell tokens safely so paths containing $, `, or " never expand.
function shSingleQuote(s) {
  return `'${String(s).replaceAll("'", "'\\''")}'`;
}

export function mcpLaunchSpec({ bin = BIN, useAbsoluteNode = true } = {}) {
  if (isEphemeralPath(bin)) {
    return WIN
      ? { command: 'cmd', args: ['/c', 'npx', '-y', 'maze-skills', 'mcp'], ephemeral: true }
      : { command: 'npx', args: ['-y', 'maze-skills', 'mcp'], ephemeral: true };
  }
  return { command: useAbsoluteNode ? process.execPath : 'node', args: [bin, 'mcp'], ephemeral: false };
}

export function hookCommand(bin = BIN, extraArgs = '') {
  const suffix = extraArgs ? ` ${extraArgs}` : '';
  if (WIN) return `node "${bin.replaceAll('\\', '/')}" hook${suffix}`;
  // Double-quoted when safe, single-quoted if path contains shell metacharacters.
  const norm = bin;
  if (/[$`"\\]/.test(norm)) return `${shSingleQuote(process.execPath)} ${shSingleQuote(norm)} hook${suffix}`;
  return `node "${norm}" hook${suffix}`;
}

function claudeDesktopDir() {
  if (WIN) {
    const pkgDir = join(localAppData(), 'Packages');
    if (existsSync(pkgDir)) {
      try {
        const store = readdirSync(pkgDir).find((n) => /^Claude_/i.test(n));
        if (store) {
          const candidate = join(pkgDir, store, 'LocalCache', 'Roaming', 'Claude');
          if (existsSync(candidate)) return candidate;
        }
      } catch {}
    }
    return join(appData(), 'Claude');
  }
  if (MAC) return join(userHome(), 'Library', 'Application Support', 'Claude');
  return join(userHome(), '.config', 'Claude');
}

function vscodeUserDir() {
  if (WIN) return join(appData(), 'Code', 'User');
  if (MAC) return join(userHome(), 'Library', 'Application Support', 'Code', 'User');
  return join(userHome(), '.config', 'Code', 'User');
}

function windsurfDir() {
  const devin = WIN ? join(appData(), 'devin') : join(userHome(), '.config', 'devin');
  if (existsSync(devin)) return devin;
  const legacy = join(userHome(), '.codeium', 'windsurf');
  return existsSync(legacy) ? legacy : devin;
}

function zedConfigFile() {
  if (WIN) return join(appData(), 'Zed', 'settings.json');
  return join(userHome(), '.config', 'zed', 'settings.json');
}

// Handles dangling symlinks safely by reading symlink target if lstat says symlink.
function resolveTarget(file) {
  try {
    if (lstatSync(file).isSymbolicLink()) return realpathSync(file);
  } catch {}
  return file;
}

export function patchSettings(file, command, add, { eventName = 'UserPromptSubmit' } = {}) {
  const exists = existsSync(file);
  if (!exists && !add) return false;
  let settings = {};
  if (exists) {
    const raw = readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
    if (raw.trim()) {
      try {
        settings = JSON.parse(raw);
      } catch (error) {
        throw new Error(`${file} is not valid JSON, so it was not changed: ${error.message.split('\n')[0]}`);
      }
    }
  }
  const hooks = isObject(settings) ? (settings.hooks ?? {}) : null;
  const groups = isObject(hooks) ? (hooks[eventName] ?? []) : null;
  if (!Array.isArray(groups) || groups.some((g) => !isObject(g) || (g.hooks !== undefined && !Array.isArray(g.hooks)))) {
    throw new Error(`${file} has an unexpected shape under hooks.${eventName}, so it was not changed`);
  }

  const ours = (h) => h?.command === command || MAZE_HOOK.test(h?.command ?? '');
  const found = groups.flatMap((g) => g.hooks ?? []).filter(ours);
  if (add ? found.length === 1 && found[0].command === command : !found.length) return false;

  const next = groups.flatMap((g) => {
    if (!Array.isArray(g.hooks) || !g.hooks.some(ours)) return [g];
    const rest = g.hooks.filter((h) => !ours(h));
    return rest.length ? [{ ...g, hooks: rest }] : [];
  });
  if (add) next.push({ hooks: [{ type: 'command', command }] });
  if (next.length) hooks[eventName] = next;
  else delete hooks[eventName];
  if (Object.keys(hooks).length) settings.hooks = hooks;
  else delete settings.hooks;

  mkdirSync(dirname(file), { recursive: true });
  const target = resolveTarget(file);
  if (exists && !existsSync(`${file}.maze-backup`)) copyFileSync(file, `${file}.maze-backup`);
  const tmp = `${target}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(settings, null, 2) + '\n', { mode: exists ? statSync(target).mode : 0o600 });
  renameWithRetry(tmp, target);
  return true;
}

/**
 * Safely sets or removes a nested key in a JSON config file (e.g. ['mcpServers', 'maze']).
 * Treats empty files as `{}`. Refuses to overwrite invalid JSON/JSONC.
 */
export function patchJson(file, keyPath, value) {
  const exists = existsSync(file);
  const remove = value === undefined;
  if (!exists && remove) return false;
  let root = {};
  if (exists) {
    const raw = readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
    if (raw.trim()) {
      try {
        root = JSON.parse(raw);
      } catch (error) {
        throw new Error(`${file} is not valid JSON (or has comments), so it was not changed: ${error.message.split('\n')[0]}`);
      }
    }
    if (!isObject(root)) throw new Error(`${file} root is not a JSON object`);
  }

  let cur = root;
  for (let i = 0; i < keyPath.length - 1; i++) {
    const k = keyPath[i];
    if (cur[k] === undefined) {
      if (remove) return false;
      cur[k] = {};
    }
    if (!isObject(cur[k])) throw new Error(`${file} has non-object under ${keyPath.slice(0, i + 1).join('.')}`);
    cur = cur[k];
  }
  const leaf = keyPath.at(-1);
  if (remove) {
    if (!(leaf in cur)) return false;
    delete cur[leaf];
  } else {
    if (JSON.stringify(cur[leaf]) === JSON.stringify(value)) return false;
    cur[leaf] = value;
  }

  mkdirSync(dirname(file), { recursive: true });
  const target = resolveTarget(file);
  if (exists && !existsSync(`${file}.maze-backup`)) copyFileSync(file, `${file}.maze-backup`);
  const tmp = `${target}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(root, null, 2) + '\n', { mode: exists ? statSync(target).mode : 0o600 });
  renameWithRetry(tmp, target);
  return true;
}

export function hasJsonEntry(file, keyPath) {
  if (!existsSync(file)) return false;
  try {
    const raw = readFileSync(file, 'utf8').replace(/^\uFEFF/, '').trim();
    if (!raw) return false;
    let cur = JSON.parse(raw);
    for (const k of keyPath) {
      if (!isObject(cur) || !(k in cur)) return false;
      cur = cur[k];
    }
    return cur !== undefined;
  } catch {
    return false;
  }
}

function hasHook(file, eventName = 'UserPromptSubmit') {
  if (!existsSync(file)) return false;
  try {
    const raw = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
    const groups = raw?.hooks?.[eventName];
    return Array.isArray(groups) && groups.some((g) => Array.isArray(g?.hooks) && g.hooks.some((h) => MAZE_HOOK.test(h?.command ?? '')));
  } catch {
    return false;
  }
}

const stdEntry = (opts) => {
  const spec = mcpLaunchSpec(opts);
  return { command: spec.command, args: spec.args };
};

export function getAgentAdapters() {
  const h = userHome();
  const claudeDir = process.env.CLAUDE_CONFIG_DIR || join(h, '.claude');
  const codexDir = join(h, '.codex');
  const cdDir = claudeDesktopDir();
  const cursorDir = join(h, '.cursor');
  const wsDir = windsurfDir();
  const vsDir = vscodeUserDir();
  const copilotDir = join(h, '.copilot');
  const agyDir = join(h, '.gemini', 'config');
  const geminiSettings = join(h, '.gemini', 'settings.json');
  const clineCli = join(h, '.cline', 'data', 'settings', 'cline_mcp_settings.json');
  const clineExt = join(vsDir, 'globalStorage', 'saoudrizwan.claude-dev', 'settings', 'cline_mcp_settings.json');
  const rooExt = join(vsDir, 'globalStorage', 'rooveterinaryinc.roo-cline', 'settings', 'mcp_settings.json');
  const openCodeFile = join(h, '.config', 'opencode', 'opencode.json');
  const zedFile = zedConfigFile();

  return [
    {
      id: 'claude',
      label: 'Claude Code',
      kind: 'cli',
      detect: () => Boolean(onPath('claude') || existsSync(claudeDir)),
      cli: () => onPath('claude'),
      mcpFile: join(h, '.claude.json'),
      configTarget: join(claudeDir, 'settings.json'),
      keyPath: ['mcpServers', 'maze'],
      hookFile: join(claudeDir, 'settings.json'),
      hookEvent: 'UserPromptSubmit',
      entry: (opts) => stdEntry(opts),
    },
    {
      id: 'codex',
      label: 'Codex CLI',
      kind: 'cli',
      detect: () => Boolean(onPath('codex') || existsSync(codexDir)),
      cli: () => onPath('codex'),
      mcpFile: join(codexDir, 'config.toml'),
      configTarget: join(codexDir, 'config.toml'),
      hookFile: join(codexDir, 'hooks.json'),
      hookEvent: 'UserPromptSubmit',
      entry: (opts) => stdEntry(opts),
    },
    {
      id: 'claude-desktop',
      label: 'Claude Desktop',
      kind: 'json',
      detect: () => existsSync(cdDir),
      mcpFile: join(cdDir, 'claude_desktop_config.json'),
      configTarget: join(cdDir, 'claude_desktop_config.json'),
      keyPath: ['mcpServers', 'maze'],
      entry: (opts) => stdEntry(opts),
    },
    {
      id: 'cursor',
      label: 'Cursor / Grok Build',
      kind: 'json',
      detect: () => Boolean(onPath('cursor') || onPath('grok') || existsSync(cursorDir)),
      mcpFile: join(cursorDir, 'mcp.json'),
      configTarget: join(cursorDir, 'mcp.json'),
      keyPath: ['mcpServers', 'maze'],
      entry: (opts) => stdEntry(opts),
    },
    {
      id: 'windsurf',
      label: 'Windsurf / Devin',
      kind: 'json',
      detect: () => Boolean(existsSync(wsDir)),
      mcpFile: join(wsDir, 'mcp_config.json'),
      configTarget: join(wsDir, 'mcp_config.json'),
      keyPath: ['mcpServers', 'maze'],
      entry: (opts) => stdEntry(opts),
    },
    {
      id: 'vscode',
      label: 'VS Code Copilot',
      kind: 'json',
      detect: () => Boolean(onPath('code') || existsSync(copilotDir) || existsSync(vsDir)),
      mcpFile: join(copilotDir, 'mcp-config.json'),
      configTarget: join(copilotDir, 'mcp-config.json'),
      keyPath: ['mcpServers', 'maze'],
      entry: (opts) => ({ type: 'stdio', ...stdEntry(opts) }),
    },
    {
      id: 'antigravity',
      label: 'Antigravity (agy)',
      kind: 'json',
      detect: () => Boolean(onPath('agy') || existsSync(agyDir)),
      mcpFile: join(agyDir, 'mcp_config.json'),
      configTarget: join(agyDir, 'mcp_config.json'),
      keyPath: ['mcpServers', 'maze'],
      entry: (opts) => stdEntry(opts),
    },
    {
      id: 'gemini',
      label: 'Gemini CLI',
      kind: 'json',
      detect: () => Boolean(onPath('gemini') || existsSync(geminiSettings)),
      mcpFile: geminiSettings,
      configTarget: geminiSettings,
      keyPath: ['mcpServers', 'maze'],
      hookFile: geminiSettings,
      hookEvent: 'BeforeAgent',
      entry: (opts) => stdEntry(opts),
    },
    {
      id: 'cline',
      label: 'Cline',
      kind: 'json',
      detect: () => existsSync(dirname(clineExt)) || existsSync(join(h, '.cline')),
      mcpFile: existsSync(join(h, '.cline')) && !existsSync(dirname(clineExt)) ? clineCli : clineExt,
      configTarget: existsSync(join(h, '.cline')) && !existsSync(dirname(clineExt)) ? clineCli : clineExt,
      keyPath: ['mcpServers', 'maze'],
      entry: (opts) => stdEntry(opts),
    },
    {
      id: 'roo',
      label: 'Roo Code',
      kind: 'json',
      detect: () => existsSync(dirname(rooExt)),
      mcpFile: rooExt,
      configTarget: rooExt,
      keyPath: ['mcpServers', 'maze'],
      entry: (opts) => stdEntry(opts),
    },
    {
      id: 'opencode',
      label: 'OpenCode',
      kind: 'json',
      detect: () => Boolean(onPath('opencode') || existsSync(dirname(openCodeFile))),
      mcpFile: openCodeFile,
      configTarget: openCodeFile,
      keyPath: ['mcp', 'maze'],
      entry: (opts) => {
        const spec = mcpLaunchSpec(opts);
        return { type: 'local', command: [spec.command, ...spec.args] };
      },
    },
    {
      id: 'zed',
      label: 'Zed',
      kind: 'json',
      detect: () => Boolean(onPath('zed') || existsSync(dirname(zedFile))),
      mcpFile: zedFile,
      configTarget: zedFile,
      keyPath: ['context_servers', 'maze'],
      entry: (opts) => stdEntry(opts),
    },
  ];
}

function runCli(binPath, args) {
  const options = { encoding: 'utf8', windowsHide: true };
  let res;
  if (WIN && /\.(?:cmd|bat)$/i.test(binPath)) {
    const quote = (a) => (/^[\w.:\\/=-]+$/.test(a) ? a : `"${a}"`);
    // cmd expands the variable once, preserving literal percent signs in paths.
    const command = [binPath, ...args].map(quote).join(' ');
    res = spawnSync('%MAZE_AGENT_COMMAND%', { ...options, shell: true, env: { ...process.env, MAZE_AGENT_COMMAND: command } });
  } else {
    res = spawnSync(binPath, args, options);
  }
  return { ok: res.status === 0, error: (res.stderr || res.stdout || res.error?.message || '').trim().split('\n')[0] };
}

function hasCodexMcp(file) {
  if (!existsSync(file)) return false;
  try {
    return /^[ \t]*\[\s*(?:mcp_servers|"mcp_servers"|'mcp_servers')\s*\.\s*(?:maze|"maze"|'maze')\s*\][ \t]*(?:#.*)?$/m.test(readFileSync(file, 'utf8'));
  } catch {
    return false;
  }
}

export function agentStatus(adapter) {
  const detected = adapter.detect();
  const cli = adapter.cli ? Boolean(adapter.cli()) : false;
  let mcpConfigured = false;
  if (adapter.id === 'codex') mcpConfigured = hasCodexMcp(adapter.mcpFile);
  else if (adapter.id === 'claude') {
    mcpConfigured = hasJsonEntry(adapter.mcpFile, adapter.keyPath) || hasJsonEntry(adapter.configTarget, adapter.keyPath);
  } else {
    mcpConfigured = hasJsonEntry(adapter.mcpFile, adapter.keyPath);
  }
  const hookConfigured = adapter.hookFile ? hasHook(adapter.hookFile, adapter.hookEvent) : null;
  return {
    id: adapter.id,
    label: adapter.label,
    kind: adapter.kind,
    detected,
    cliOnPath: cli,
    mcpFile: adapter.mcpFile,
    hookFile: adapter.hookFile || null,
    mcpConfigured,
    hookConfigured,
  };
}

export function configureAgent(adapter, add, opts) {
  if (!add || (adapter.kind !== 'cli' && !adapter.hookFile)) return applyConnection(adapter, add, opts);

  // The permanent backup can predate subsequent edits. Recover this attempt only.
  const file = resolveTarget(adapter.mcpFile);
  const before = existsSync(file) ? readFileSync(file) : null;
  const mode = before === null ? 0o600 : statSync(file).mode;
  try {
    return applyConnection(adapter, add, opts);
  } catch (error) {
    try {
      if (before === null) {
        if (existsSync(file)) unlinkSync(file);
      } else if (!existsSync(file) || !before.equals(readFileSync(file))) {
        const tmp = `${file}.${process.pid}.restore`;
        writeFileSync(tmp, before, { mode, flag: 'wx' });
        renameWithRetry(tmp, file);
      }
    } catch (restoreError) {
      throw new Error(`${error.message}; failed to restore ${file}: ${restoreError.message}`, { cause: error });
    }
    throw error;
  }
}

function applyConnection(adapter, add, { useAbsoluteNode } = {}) {
  const ephemeral = isEphemeralPath(BIN);
  const messages = [];
  const scope = { claude: ['--scope', 'user'], codex: [] };

  if (adapter.kind === 'cli') {
    const binPath = adapter.cli();
    if (binPath) {
      const remove = () => runCli(binPath, ['mcp', 'remove', ...scope[adapter.id], 'maze']);
      if (add) {
        const backup = `${adapter.mcpFile}.maze-backup`;
        if (existsSync(adapter.mcpFile) && !existsSync(backup)) copyFileSync(adapter.mcpFile, backup);
        remove();
        const spec = mcpLaunchSpec({ useAbsoluteNode: useAbsoluteNode ?? false });
        const res = runCli(binPath, ['mcp', 'add', ...scope[adapter.id], 'maze', '--', spec.command, ...spec.args]);
        if (!res.ok) throw new Error(`${adapter.id} mcp add failed: ${res.error}`);
        messages.push(`${adapter.id}: added the "maze" MCP server`);
      } else {
        const res = remove();
        messages.push(res.ok ? `${adapter.id}: removed the "maze" MCP server` : `${adapter.id}: MCP server not removed: ${res.error}`);
      }
    } else if (add) {
      throw new Error(`not found on PATH: ${adapter.id}`);
    } else {
      messages.push(`${adapter.id}: CLI not on PATH; skipped MCP server removal`);
    }
  } else {
    const changed = patchJson(adapter.mcpFile, adapter.keyPath, add ? adapter.entry({ useAbsoluteNode: useAbsoluteNode ?? true }) : undefined);
    messages.push(`${adapter.id}: ${changed ? (add ? 'added' : 'removed') : add ? 'already configured in' : 'not present in'} ${adapter.mcpFile}`);
  }

  if (adapter.hookFile) {
    if (add && ephemeral) {
      messages.push(`${adapter.id}: skipped prompt hook (running from ephemeral _npx path; install globally with "npm i -g maze-skills && maze init" for fast hooks)`);
    } else {
      const changed = patchSettings(adapter.hookFile, hookCommand(BIN), add, { eventName: adapter.hookEvent });
      const done = add ? ['added the prompt hook to', 'prompt hook already in'] : ['removed the prompt hook from', 'no prompt hook in'];
      messages.push(`${adapter.id}: ${done[changed ? 0 : 1]} ${adapter.hookFile}`);
    }
  }
  return messages;
}
