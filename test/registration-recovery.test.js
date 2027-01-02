import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { configureAgent } from '../src/install.js';

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'maze registration '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const win = process.platform === 'win32';
  const cli = join(dir, win ? 'codex.cmd' : 'codex');
  const mcpFile = join(dir, 'config.toml');
  writeFileSync(cli, win
    ? '@echo off\r\necho partial>"%~dp0config.toml"\r\nif "%2"=="add" exit /b 1\r\nexit /b 0\r\n'
    : '#!/bin/sh\necho partial > "${0%/*}/config.toml"\n[ "$2" != add ]\n', { mode: 0o700 });
  return { kind: 'cli', id: 'codex', cli: () => cli, mcpFile, hookFile: join(dir, 'hooks.json') };
}

test('failed replacement restores current config and preserves the first backup', (t) => {
  const adapter = fixture(t);
  const original = '[mcp_servers.maze]\r\ncommand = "previous"\r\n';
  writeFileSync(adapter.mcpFile, original);
  writeFileSync(adapter.mcpFile + '.maze-backup', 'older');
  assert.throws(() => configureAgent(adapter, true), /mcp add failed/);
  assert.equal(readFileSync(adapter.mcpFile, 'utf8'), original);
  assert.equal(readFileSync(adapter.mcpFile + '.maze-backup', 'utf8'), 'older');
  assert.equal(existsSync(adapter.hookFile), false);
});

test('failed first registration removes partial config', (t) => {
  const adapter = fixture(t);
  assert.throws(() => configureAgent(adapter, true), /mcp add failed/);
  assert.equal(existsSync(adapter.mcpFile), false);
});

test('invalid hooks leave shared JSON config unchanged', (t) => {
  const { mcpFile } = fixture(t);
  const original = '{"hooks":[],"other":1}';
  writeFileSync(mcpFile, original);
  const adapter = { kind: 'json', id: 'gemini', mcpFile, hookFile: mcpFile,
    keyPath: ['mcpServers', 'maze'], entry: () => ({ command: 'node' }) };
  assert.throws(() => configureAgent(adapter, true), /unexpected shape/);
  assert.equal(readFileSync(mcpFile, 'utf8'), original);
});
