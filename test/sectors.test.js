import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadCatalog, candidates, find, withSaver } from '../src/core.js';
import { detectStack } from '../src/domain/stack.js';
import { writeFileSync, mkdirSync } from 'node:fs';

process.env.MAZE_HOME = mkdtempSync(join(tmpdir(), 'maze-sectors-'));
delete process.env.MAZE_CATALOG;
after(() => rmSync(process.env.MAZE_HOME, { recursive: true, force: true }));

test('16 sectors have their own checks, rubrics and usable pinned specialists', () => {
  const { fields, skills } = loadCatalog();
  assert.equal(new Set(fields.map(f => f.id)).size, 16);
  assert.equal(new Set(fields.map(f => f.check)).size, 16);
  for (const f of fields) {
    assert.ok(f.check && f.deliverable && f.subs.length);
    assert.equal(f.rubric.length, 5);
    assert.ok(candidates('', f.id).some(s => !s.saver), f.id);
    for (const sub of f.subs) {
      assert.ok(skills.some(s => s.subs.includes(f.id + '/' + sub.id)), f.id + '/' + sub.id);
    }
  }
});

test('automatic web selection uses at most one design lead', () => {
  const leads = candidates('impeccable frontend design landing page', 'web')
    .filter(s => ['frontend-design', 'impeccable'].includes(s.name));
  assert.equal(leads.length, 1);
});

test('negated openai excludes openai skills and hyperframes damps remotion symmetrically', () => {
  assert.ok(!find('transcribe audio without OpenAI API', { field: 'audio' }).some(h => h.skill.id.startsWith('openai/')));
  const hf = find('animated hyperframes explainer video', { field: 'video', explain: true });
  const remotion = hf.find(h => h.skill.id.startsWith('remotion-dev/'));
  if (remotion) assert.equal(remotion.reason.conflict, 0.25);
});

test('trading sector routes safely and excludes needs-key skills from automatic builds', () => {
  assert.ok(find('backtest a quantitative strategy with lookahead bias checks', { field: 'trading' }).length > 0);
  const auto = candidates('trade crypto on okx exchange', 'trading').map(s => s.id);
  for (const keyed of ['okx/agent-skills/okx-cex-trade', 'okx/agent-skills/okx-cex-portfolio', 'gmgnai/gmgn-skills/gmgn-portfolio', 'ml4t/skills/live-trading', 'HKUDS/Vibe-Trading/ccxt', 'anthropics/financial-services/option-vol-analysis']) {
    assert.ok(!auto.includes(keyed), keyed);
  }
});

test('withSaver filters unavailable tool-gated savers and falls back cleanly', () => {
  const { skills } = loadCatalog();
  const blender = skills.find(s => s.id === 'el4cteo/blender-skills/blender-core');
  const mesh = skills.find(s => s.id === 'cloudai-x/threejs-skills/threejs-fundamentals');
  const only = withSaver([{ skill: blender, relevance: 1, cached: false }], 'model a chair in blender', { field: '3d', remote: true });
  assert.deepEqual(only, []);
  const mixed = withSaver([{ skill: mesh, relevance: 1, cached: false }, { skill: blender, relevance: 0.9, cached: false }], 'model a chair in blender', { field: '3d', remote: true });
  assert.ok(!mixed.some(h => h.skill.id === blender.id));
  assert.ok(mixed.some(h => h.skill.name === 'caveman'));
  const exact = withSaver([{ skill: blender, relevance: 1, cached: false }], blender.id, { field: '3d', remote: true });
  assert.equal(exact[0]?.skill.id, blender.id);
});

test('detectStack recognizes Unity, Blender, and OpenSCAD projects', () => {
  const unityDir = mkdtempSync(join(tmpdir(), 'maze-unity-'));
  const blendDir = mkdtempSync(join(tmpdir(), 'maze-blend-'));
  const scadDir = mkdtempSync(join(tmpdir(), 'maze-scad-'));
  try {
    mkdirSync(join(unityDir, 'ProjectSettings'), { recursive: true });
    writeFileSync(join(unityDir, 'ProjectSettings', 'ProjectVersion.txt'), 'm_EditorVersion: 6000.0.1f1\n');
    writeFileSync(join(blendDir, 'scene.blend'), 'BLENDER');
    writeFileSync(join(scadDir, 'bracket.scad'), 'cube([10,10,10]);');
    assert.ok(detectStack(unityDir).tags.includes('unity'));
    assert.equal(detectStack(unityDir).suggestedField, '3d');
    assert.ok(detectStack(blendDir).tags.includes('blender'));
    assert.equal(detectStack(blendDir).suggestedField, '3d');
    assert.ok(detectStack(scadDir).tags.includes('openscad'));
    assert.equal(detectStack(scadDir).suggestedField, '3d');
  } finally {
    rmSync(unityDir, { recursive: true, force: true });
    rmSync(blendDir, { recursive: true, force: true });
    rmSync(scadDir, { recursive: true, force: true });
  }
});
