// Checks the prompt hook's matching against the shipped catalog: a real task finds its field, small talk finds nothing.
import assert from 'node:assert/strict';
import test from 'node:test';

delete process.env.MAZE_CATALOG;
const { find, loadCatalog } = await import('../src/core.js');
const { licenseId } = await import('../scripts/catalog.js');
const hook = (prompt) => find(prompt, { limit: 3, strict: true }).map((h) => h.skill);

test('the shipped catalog loads', () => {
  assert.ok(loadCatalog().skills.length >= 200);
});

test('every shipped skill has had its license checked', () => {
  assert.deepEqual(loadCatalog().skills.filter((s) => s.license === undefined).map((s) => s.id), []);
});

test('license text maps to an SPDX id, and unknown text to null', () => {
  assert.equal(licenseId('Apache License\n   Version 2.0, January 2004'), 'Apache-2.0');
  assert.equal(licenseId('Apache 2.0'), 'Apache-2.0');
  assert.equal(licenseId('Permission... MIT License'), 'MIT');
  assert.equal(licenseId('Complete terms in LICENSE.txt'), null);
  assert.equal(licenseId('limited permission, all rights reserved'), null);
  assert.equal(licenseId(undefined), null);
});

test('a clear task finds skills of its field', () => {
  const tasks = {
    video: 'make an animated explainer video about black holes for my youtube channel',
    web: 'build a landing page for my coffee shop',
    docs: 'make a pitch deck for investors',
    '3d': 'build a small platformer game in godot',
    quality: 'review my pull request for bugs before I merge it',
  };
  for (const [field, prompt] of Object.entries(tasks)) assert.ok(hook(prompt).some((s) => s.fields.includes(field)), prompt);
});

test('prompts that are not such a task stay silent', () => {
  const prompts = [
    'What are the best practices for growing tomatoes?',
    'what is the best way to learn spanish as a native english speaker',
    'can you design a workout plan for the next four weeks',
    'the server keeps crashing after the last change. look at the logs and tell me what went wrong',
    'thanks, that looks good',
  ];
  for (const prompt of prompts) assert.deepEqual(hook(prompt).map((s) => s.name), [], prompt);
});

// ---- token savers ----

const { candidates, getSkill, NOT_BROUGHT, suggest, withSaver } = await import('../src/core.js');
const { pickSaver } = await import('../src/domain/search.js');
const savers = loadCatalog().skills.filter((s) => s.saver);

test('every field has a saver that needs no program and no key', () => {
  for (const f of loadCatalog().fields) {
    const free = (s) => !s.saver.needs?.length && !s.flags.some((x) => NOT_BROUGHT.includes(x));
    assert.ok(pickSaver(savers, 'make something new', f.id, free), f.id);
  }
});

test('a saver is paired by the words of the task, and only when it may be used', () => {
  const pick = (text, field, usable) => pickSaver(savers, text, field, usable)?.name;
  assert.equal(pick('find the slowest orders in this csv', 'data'), 'query');
  assert.equal(pick('find the slowest orders in this csv', 'data', (s) => !s.saver.needs), 'caveman');
  assert.equal(pick('a habit tracker for android', 'app'), 'agent-device');
  assert.equal(pick('a habit tracker', 'app'), 'ponytail');
  assert.equal(pick('turn this codebase into a graph', 'app'), 'ponytail', 'graphify is never brought unasked');
});

test('a build gets up to four available specialists and one saver among its first five', () => {
  for (const f of loadCatalog().fields) {
    const five = candidates('make something new', f.id).slice(0, 5);
    assert.equal(five.filter((s) => s.saver).length, 1, f.id);
    const available = candidates('make something new', f.id).filter(s => !s.saver);
    assert.equal(five.length, Math.min(4, available.length) + 1, f.id);
  }
});

test('the prompt hook adds a saver to a match and stays silent without one', () => {
  const { hits } = suggest('build a landing page for my coffee shop');
  assert.ok(hits.length >= 2 && hits.length <= 4);
  assert.equal(hits.filter((h) => h.skill.saver).length, 1);
  assert.ok(!hits[0].skill.saver);
  assert.deepEqual(suggest('What are the best practices for growing tomatoes?').hits, []);
  assert.deepEqual(withSaver([], 'anything', { field: 'web' }), []);
});

test('the remote server never pairs a saver that needs a program', () => {
  const task = { skill: getSkill('anthropics/skills/xlsx'), relevance: 1, cached: false };
  const out = withSaver([task], 'find the slowest orders in this csv', { field: 'data', remote: true });
  assert.equal(out[1].skill.name, 'caveman');
});

test('savers are found by asking to save tokens, not by every task of their field', () => {
  assert.ok(find('how can I reduce tokens', { limit: 5 }).every((h) => h.skill.saver));
  assert.ok(find('set up design tokens for my design system', { limit: 5 }).every((h) => !h.skill.saver));
});
