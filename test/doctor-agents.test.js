// Hermetic tests for 12-agent adapters, patchJson, doctor, and ephemeral _npx protection.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, beforeEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { loadCatalog, usage } from '../src/core.js';
import { configureAgent, getAgentAdapters, hasJsonEntry, isEphemeralPath, MAZE_HOOK, patchJson, patchSettings } from '../src/infra/agents.js';
import { runDoctor } from '../src/services/doctor.js';

const root = mkdtempSync(join(tmpdir(), 'maze-agents-'));
const bin = fileURLToPath(new URL('../bin/maze.js', import.meta.url));
after(() => rmSync(root, { recursive: true, force: true }));

let homeDir;
beforeEach(() => {
  homeDir = mkdtempSync(join(root, 'user-'));
  process.env.MAZE_USER_HOME = homeDir;
  process.env.APPDATA = join(homeDir, 'AppData', 'Roaming');
  process.env.LOCALAPPDATA = join(homeDir, 'AppData', 'Local');
  process.env.MAZE_HOME = join(homeDir, '.maze');
});

test('12 agent adapters are registered with valid paths and JSON keys', () => {
  const list = getAgentAdapters();
  assert.equal(list.length, 12);
  const ids = list.map((a) => a.id);
  for (const want of ['claude', 'codex', 'claude-desktop', 'cursor', 'windsurf', 'vscode', 'antigravity', 'gemini', 'cline', 'roo', 'opencode', 'zed']) {
    assert.ok(ids.includes(want), `missing adapter: ${want}`);
  }
});

test('patchJson treats empty files as {}, refuses invalid JSON, backs up once, and removes cleanly', () => {
  const empty = join(homeDir, 'empty.json');
  writeFileSync(empty, '');
  assert.equal(patchJson(empty, ['mcpServers', 'maze'], { command: 'node', args: ['maze'] }), true);
  assert.equal(hasJsonEntry(empty, ['mcpServers', 'maze']), true);
  assert.equal(patchJson(empty, ['mcpServers', 'maze'], undefined), true);
  assert.equal(hasJsonEntry(empty, ['mcpServers', 'maze']), false);

  const bad = join(homeDir, 'bad.json');
  writeFileSync(bad, '{ /* comment */ }');
  assert.throws(() => patchJson(bad, ['mcpServers', 'maze'], { x: 1 }), /not valid JSON/);
});

test('configuring Cursor, Antigravity, Gemini CLI, OpenCode, and Zed stays hermetic in temp home', () => {
  const adapters = getAgentAdapters();
  for (const id of ['cursor', 'antigravity', 'gemini', 'opencode', 'zed']) {
    const adapter = adapters.find((a) => a.id === id);
    configureAgent(adapter, true);
    assert.ok(existsSync(adapter.mcpFile), `${id} config file not written`);
    assert.equal(hasJsonEntry(adapter.mcpFile, adapter.keyPath), true, `${id} entry missing`);
    if (id === 'zed') {
      const { maze } = JSON.parse(readFileSync(adapter.mcpFile, 'utf8')).context_servers;
      assert.equal(maze.command, process.execPath);
      assert.deepEqual(maze.args, [bin, 'mcp']);
    }
    configureAgent(adapter, false);
    assert.equal(hasJsonEntry(adapter.mcpFile, adapter.keyPath), false, `${id} entry not removed`);
  }
});

test('patchSettings rejects malformed groups and removes old single-quoted Maze hooks', () => {
  const file = join(homeDir, 'settings.json');
  const command = 'node "/new/bin/maze.js" hook';
  for (const group of [null, [], { hooks: 'invalid' }, { hooks: null }]) {
    const original = JSON.stringify({ hooks: { UserPromptSubmit: [group] } });
    writeFileSync(file, original);
    assert.throws(() => patchSettings(file, command, true), /unexpected shape under hooks\.UserPromptSubmit/);
    assert.equal(readFileSync(file, 'utf8'), original);
  }

  const old = "'/usr/local/bin/node' '/opt/maze $local/bin/maze.js' hook --format claude";
  assert.match(old, MAZE_HOOK);
  writeFileSync(file, JSON.stringify({ hooks: { UserPromptSubmit: [{ hooks: [{ command: old }] }] } }));
  assert.equal(patchSettings(file, command, false), true);
  assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')), {});
});

function maze(...args) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => key.toUpperCase() !== 'PATH'));
  return spawnSync(process.execPath, [bin, ...args], {
    cwd: homeDir, env: { ...env, PATH: homeDir, CLAUDE_CONFIG_DIR: join(homeDir, '.claude') }, encoding: 'utf8',
  });
}

test('maze uninstall all removes configured non-CLI agents and reports when none are connected', () => {
  const cursor = getAgentAdapters().find((a) => a.id === 'cursor');
  configureAgent(cursor, true);
  const result = maze('uninstall', 'all');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /cursor: removed/);
  assert.equal(hasJsonEntry(cursor.mcpFile, cursor.keyPath), false);
  assert.match(maze('uninstall', 'all').stdout, /Maze is not connected to any agent/);
});

test('maze continues after a malformed agent config and rejects unknown install options', () => {
  const adapters = getAgentAdapters();
  const cursor = adapters.find((a) => a.id === 'cursor');
  const zed = adapters.find((a) => a.id === 'zed');
  configureAgent(cursor, true);
  configureAgent(zed, true);
  const jsonc = '{ // comment\n "mcpServers": {}\n}';
  writeFileSync(cursor.mcpFile, jsonc);
  const result = maze('uninstall', 'cursor', 'zed');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /cursor: .*not valid JSON/);
  assert.equal(readFileSync(cursor.mcpFile, 'utf8'), jsonc);
  assert.equal(hasJsonEntry(zed.mcpFile, zed.keyPath), false);
  for (const flag of ['--typo', '-x']) {
    const rejected = maze('install', flag);
    assert.equal(rejected.status, 1);
    assert.ok(rejected.stderr.includes(`unknown option: ${flag}`));
  }
});

test('isEphemeralPath detects npm _npx and pnpm dlx cache paths', () => {
  assert.equal(isEphemeralPath('C:\\Users\\demo\\AppData\\Local\\npm-cache\\_npx\\abc\\node_modules\\maze-skills\\bin\\maze.js'), true);
  assert.equal(isEphemeralPath('/home/demo/.npm/_npx/123/node_modules/maze-skills/bin/maze.js'), true);
  assert.equal(isEphemeralPath('/tmp/pnpm/dlx/xyz/bin/maze.js'), true);
  assert.equal(isEphemeralPath('C:\\Program Files\\nodejs\\node_modules\\maze-skills\\bin\\maze.js'), false);
});

test('runDoctor reports system health and project manifest accurately', () => {
  const proj = join(homeDir, 'proj');
  mkdirSync(proj, { recursive: true });
  writeFileSync(join(proj, 'maze.json'), JSON.stringify({ version: 1, field: 'web', skills: ['a/b/c'] }));
  const report = runDoctor({ cwd: proj, loadCatalog, usage });
  assert.equal(report.ok, true);
  assert.ok(report.catalogCount >= 220);
  assert.equal(report.project.hasManifest, true);
  assert.equal(report.project.field, 'web');
  assert.equal(report.project.skillsCount, 1);
  assert.equal(report.agents.length, 12);
});
