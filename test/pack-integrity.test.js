import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadCatalog, NOT_BROUGHT } from '../src/core.js';
import { BUILTIN_PACKS } from '../src/domain/packs.js';

process.env.MAZE_HOME = mkdtempSync(join(tmpdir(), 'maze-pack-integrity-'));
delete process.env.MAZE_CATALOG;
after(() => rmSync(process.env.MAZE_HOME, { recursive: true, force: true }));

const EXPECTED_IDS = [
  'nextjs-saas',
  'animated-explainer',
  'landing-page-pro',
  'data-storytelling',
  'threejs-interactive',
  'code-hardening',
  'low-token-workflow',
  'plan-and-verify',
  'agent-and-mcp-builder',
];

const EXCLUSIVE_GROUPS = [
  ['design lead', (id) => /\/(frontend-design|impeccable)$/.test(id)],
  ['minimal-code guide', (id) => /\/(ponytail|karpathy-guidelines)$/.test(id)],
  ['pre-plan design interview', (id) => /\/(brainstorming|grill-me)$/.test(id)],
  ['general security guide', (id) => /\/(security-audit|security-and-hardening)$/.test(id)],
  ['TDD guide', (id) => /\/(tdd|test-driven-development)$/.test(id)],
  ['debugging loop', (id) => /\/(systematic-debugging|diagnosing-bugs|debugging-and-error-recovery)$/.test(id)],
];

const VIDEO_RENDERER_FAMILIES = [
  ['hyperframes', (id) => /^heygen-com\/hyperframes\/hyperframes/.test(id)],
  ['remotion', (id) => /^remotion-dev\/skills\/remotion-/.test(id)],
  ['manim', (id) => /\/manim/.test(id)],
];

test('built-in packs retain expected IDs and stay unique', () => {
  const ids = BUILTIN_PACKS.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const expected of EXPECTED_IDS) {
    assert.ok(ids.includes(expected), `missing built-in pack id: ${expected}`);
  }
});

test('all pack members exist, fit the five-skill budget, and avoid risky or binary-gated defaults', () => {
  const { skills } = loadCatalog();
  const byId = new Map(skills.map((s) => [s.id, s]));

  for (const pack of BUILTIN_PACKS) {
    assert.equal(pack.builtin, true, `${pack.id} must be marked builtin`);
    assert.ok(pack.title?.trim(), `${pack.id} missing title`);
    assert.ok(pack.description?.trim(), `${pack.id} missing description`);
    assert.ok(pack.members.length >= 1 && pack.members.length <= 5, `${pack.id} must have 1-5 members`);
    assert.equal(new Set(pack.members).size, pack.members.length, `${pack.id} has duplicate members`);

    for (const id of pack.members) {
      const skill = byId.get(id);
      assert.ok(skill, `${pack.id} references unknown skill: ${id}`);
      assert.ok(!skill.flags?.some((f) => NOT_BROUGHT.includes(f)), `${pack.id} includes blocked skill: ${id}`);
      assert.ok(!skill.flags?.includes('needs-key'), `${pack.id} includes needs-key skill: ${id}`);
      assert.ok(!(skill.saver?.needs?.length), `${pack.id} includes CLI-gated saver: ${id}`);
    }
  }
});

test('pack fields, subs, and step references resolve cleanly', () => {
  const { skills, fields } = loadCatalog();
  const byId = new Map(skills.map((s) => [s.id, s]));
  const fieldById = new Map(fields.map((f) => [f.id, f]));

  for (const pack of BUILTIN_PACKS) {
    const field = fieldById.get(pack.field);
    assert.ok(field, `${pack.id} uses unknown field: ${pack.field}`);
    const validSubs = new Set(field.subs.map((s) => s.id));
    const memberSubs = new Set(pack.members.flatMap((id) => byId.get(id)?.subs || []));

    for (const sub of pack.subs || []) {
      assert.ok(validSubs.has(sub), `${pack.id} uses unknown sub: ${pack.field}/${sub}`);
      assert.ok(memberSubs.has(`${pack.field}/${sub}`), `${pack.id} lists uncovered sub: ${pack.field}/${sub}`);
    }

    assert.ok(Array.isArray(pack.steps) && pack.steps.length >= 1, `${pack.id} must define steps`);
    const stepIds = new Set();
    const memberSet = new Set(pack.members);
    for (const step of pack.steps) {
      assert.ok(step.id?.trim() && step.title?.trim(), `${pack.id} has incomplete step`);
      assert.ok(!stepIds.has(step.id), `${pack.id} has duplicate step id: ${step.id}`);
      stepIds.add(step.id);
      assert.ok(memberSet.has(step.skill), `${pack.id} step ${step.id} references non-member: ${step.skill}`);
    }
  }
});

test('packs avoid redundant or competing guides', () => {
  for (const pack of BUILTIN_PACKS) {
    for (const [label, match] of EXCLUSIVE_GROUPS) {
      const matches = pack.members.filter(match);
      assert.ok(matches.length <= 1, `${pack.id} mixes multiple ${label}s: ${matches.join(', ')}`);
    }
    const renderers = VIDEO_RENDERER_FAMILIES.filter(([, match]) => pack.members.some(match)).map(([name]) => name);
    assert.ok(renderers.length <= 1, `${pack.id} mixes competing video renderers: ${renderers.join(', ')}`);
  }
});
