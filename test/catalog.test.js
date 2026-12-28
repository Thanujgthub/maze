// Checks the prompt hook's matching against the shipped catalog: a real task finds its field, small talk finds nothing.
import assert from 'node:assert/strict';
import test from 'node:test';

delete process.env.MAZE_CATALOG;
const { find, loadCatalog } = await import('../src/core.js');
const hook = (prompt) => find(prompt, { limit: 3, strict: true }).map((h) => h.skill);

test('the shipped catalog loads', () => {
  assert.ok(loadCatalog().skills.length >= 200);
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
