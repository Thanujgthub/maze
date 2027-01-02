import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { find, loadCatalog, suggest, withSaver } from '../src/core.js';
import { pickSaver } from '../src/domain/search.js';

process.env.MAZE_HOME = mkdtempSync(join(tmpdir(), 'maze-saver-routing-'));
delete process.env.MAZE_CATALOG;
after(() => rmSync(process.env.MAZE_HOME, { recursive: true, force: true }));

const catalog = loadCatalog();
const savers = catalog.skills.filter((s) => s.saver);
const free = (s) => !s.saver.needs?.length && !s.flags?.length;
const pick = (text, field, usable = free) => pickSaver(savers, text, field, usable)?.name;

test('new savers do not hijack default or unrelated tasks in quality, docs, app, or automation', () => {
  assert.equal(pick('make something new', 'quality'), 'ponytail');
  assert.equal(pick('make something new', 'docs'), 'caveman');
  assert.equal(pick('make something new', 'automation'), 'caveman');
  assert.equal(pick('make something new', 'app'), 'ponytail');

  assert.equal(pick('debug a crash in the backend', 'quality'), 'ponytail');
  assert.equal(pick('write unit tests for auth', 'quality'), 'ponytail');
  assert.equal(pick('security audit of login flow', 'quality'), 'ponytail');
  assert.equal(pick('write a technical documentation report', 'docs'), 'caveman');
  assert.equal(pick('edit my word document', 'docs'), 'caveman');
  assert.equal(pick('build a mcp server automation', 'automation'), 'caveman');
  assert.equal(pick('build a REST API server that returns JSON', 'app'), 'ponytail');
  assert.equal(pick('check the build log for errors', 'app'), 'ponytail');
  assert.equal(pick('trim whitespace from user input', 'app'), 'ponytail');
  assert.equal(pick('leave headroom in the api rate limit', 'app'), 'ponytail');
});

test('explicit triggers route accurately to the three new savers and existing savers', () => {
  assert.equal(pick('/caveman-compress CLAUDE.md', 'quality'), 'caveman-compress');
  assert.equal(pick('/caveman-compress', 'docs'), 'caveman-compress');
  assert.equal(pick('use caveman-compress on my todo list', 'automation'), 'caveman-compress');
  assert.equal(pick('compress CLAUDE.md memory file', 'quality'), 'caveman-compress');
  assert.equal(pick('compress AGENTS.md', 'docs'), 'caveman-compress');
  assert.equal(pick('compress CLAUDE.md to save tokens', 'docs'), 'caveman-compress');

  assert.equal(pick('/caveman-commit', 'quality'), 'caveman-commit');
  assert.equal(pick('/commit', 'quality'), 'caveman-commit');
  assert.equal(pick('write a commit message', 'quality'), 'caveman-commit');
  assert.equal(pick('commit these changes with conventional commits', 'quality'), 'caveman-commit');
  assert.equal(pick('write a commit message for this diff', 'quality'), 'caveman-commit');

  assert.equal(pick('/headroom', 'app'), 'headroom');
  assert.equal(pick('use headroom to compress this output', 'app'), 'headroom');
  assert.equal(pick('compress this large json payload', 'app'), 'headroom');
  assert.equal(pick('summarize the 5000 line build log', 'app'), 'headroom');
  assert.equal(pick('grep output is too long, trim it', 'quality'), 'headroom');
  assert.equal(pick('running out of context, compress this output', 'quality'), 'headroom');
  assert.equal(pick('context is full, reduce tokens', 'automation'), 'headroom');
  assert.equal(pick('compress this output, without a proxy', 'app'), 'headroom');
  assert.equal(pick('compress this 1000-row JSON array', 'app'), 'headroom');

  assert.equal(pick('/caveman-review', 'quality'), 'caveman-review');
  assert.equal(pick('review my pull request diff', 'quality'), 'caveman-review');
  assert.equal(pick('review this pull request to reduce tokens', 'quality'), 'caveman-review');
  assert.equal(pick('use caveman on this draft', 'docs'), 'caveman');
  assert.equal(pick('use ponytail for this bug fix', 'quality'), 'ponytail');
});

test('context compression never silently loses important detail or overrides explicit opt-outs', () => {
  const blocked = [
    ['do not compress this, explain in full', 'quality'],
    ['do not compress this build log', 'app'],
    ['no compression needed, show full output', 'quality'],
    ['compress this build log without losing important detail', 'app'],
    ['do not lose detail when summarizing this error log', 'quality'],
    ['compress CLAUDE.md without losing instructions', 'docs'],
    ['give me the full pytest log verbatim', 'quality'],
    ['show the complete log, do not truncate', 'app'],
    ['keep every line of this grep output', 'quality'],
    ['stop caveman mode', 'docs'],
    ['normal mode please', 'quality'],
  ];
  for (const [text, field] of blocked) {
    assert.equal(pick(text, field), undefined, text);
  }

  // Secret-looking files must never be routed to caveman-compress (it sends file text to a model provider).
  for (const text of [
    '/caveman-compress .env',
    'compress credentials.md',
    'compress secrets.md',
    '/caveman-compress .netrc',
  ]) {
    assert.notEqual(pick(text, 'docs'), 'caveman-compress', text);
    assert.notEqual(pick(text, 'quality'), 'caveman-compress', text);
  }
});

test('negated triggers suppress the negated saver without blocking the requested task', () => {
  assert.equal(pick('no commit message needed, just write tests', 'quality'), 'ponytail');
  assert.equal(pick('review this PR, not a commit message', 'quality'), 'caveman-review');
  assert.equal(pick('compress this build log, do not use headroom', 'app'), 'ponytail');
  assert.equal(pick('compress this build log, keep all errors', 'app'), 'headroom');
  assert.equal(pick('compress this review diff', 'quality'), 'headroom');
  assert.equal(pick('use caveman-compress on CLAUDE.md, not headroom', 'quality'), 'caveman-compress');
  assert.equal(pick('update CLAUDE.md with new API docs', 'docs'), 'caveman');
  assert.equal(pick('write a commit message, do not review', 'quality'), 'caveman-commit');
});

test('detail-preserving requests stay blocked even alongside commit or review triggers', () => {
  assert.equal(pick('compress CLAUDE.md without losing any detail', 'quality'), undefined);
  assert.equal(pick('do not compress this commit message', 'quality'), undefined);
  assert.equal(pick('review this PR and do not lose any finding', 'quality'), undefined);
});

test('headroom respects tool-based priority and usable filter', () => {
  assert.equal(pick('compress this build log', 'app', (s) => s.name !== 'headroom'), 'ponytail');
  assert.equal(pick('compress this postgres log', 'app', () => true), 'headroom');
});

test('suggest preserves raw prompt for saver policy and blocks implicit caveman-compress bypass', () => {
  const credPrompt = 'Please compress my memory file credentials.md to save tokens';
  const credRes = suggest(credPrompt);
  assert.ok(!credRes.hits.some((h) => h.skill.name === 'caveman-compress'), 'secret file must not route to caveman-compress');
  assert.ok(credRes.hits.filter((h) => h.skill.saver).length <= 1);
  assert.deepEqual(credRes.hits.map((h) => h.skill.name), ['headroom']);

  for (const prompt of [
    'Please compress my memory file credentials.md',
    'Please compress my memory file .env to save tokens',
    'Please compress my memory file secrets.md',
  ]) {
    const res = suggest(prompt);
    assert.ok(!res.hits.some((h) => h.skill.name === 'caveman-compress'), prompt);
    assert.ok(res.hits.filter((h) => h.skill.saver).length <= 1, prompt);
  }
  assert.deepEqual(suggest('Please compress my memory file credentials.md').hits, []);
  assert.ok(suggest('Please compress my memory file credentials.md').skippedReason);

  const claudeRes = suggest('Please compress my memory file CLAUDE.md to save tokens');
  assert.deepEqual(claudeRes.hits.map((h) => h.skill.name), ['caveman-compress']);
  assert.equal(claudeRes.hits[0].relevance, 1);

  for (const prompt of [
    'Please compress my memory file credentials.md without losing instructions',
    'stop caveman mode and compress my memory file',
  ]) {
    const res = suggest(prompt);
    assert.deepEqual(res.hits, [], prompt);
    assert.ok(res.skippedReason, prompt);
  }
});

test('withSaver removes direct saver bypass, caps at one saver, and keeps explicit inventory unchanged', () => {
  const byId = (id) => catalog.skills.find((s) => s.id === id);
  const compress = byId('juliusbrussee/caveman/caveman-compress');
  const headroom = byId('roman-ryzenadvanced/headroom-skill/headroom');
  const commit = byId('juliusbrussee/caveman/caveman-commit');
  const pm = byId('coreyhaines31/marketingskills/product-marketing');
  const taskSkills = catalog.skills.filter((s) => !s.saver && s.fields?.includes('quality')).slice(0, 5);
  const asHit = (skill, relevance = 0.8) => ({ skill, relevance, cached: false });

  // Saver-only hits blocked by policy return [] without inventing an unmatched fallback saver.
  assert.deepEqual(
    withSaver([asHit(compress), asHit(headroom), asHit(commit)], 'do not compress this, explain in full', { field: 'quality' }),
    [],
  );
  assert.deepEqual(
    withSaver([asHit(compress)], 'Please compress my memory file credentials.md', { field: 'docs' }),
    [],
  );
  assert.deepEqual(
    withSaver([asHit(compress), asHit(headroom), asHit(commit)], 'Please compress my memory file credentials.md to save tokens', { field: 'docs' }),
    [],
  );
  assert.deepEqual(
    withSaver([asHit(pm)], 'create a shared product marketing context file', { field: 'marketing' }),
    [],
  );

  // Mixed hits drop bypassed savers and cap at 4 task hits + at most 1 automatic saver.
  const mixed = withSaver(
    [...taskSkills.map((s) => asHit(s)), asHit(compress, 1), asHit(headroom, 0.9)],
    'Please compress my memory file credentials.md to save tokens',
    { field: 'quality' },
  );
  assert.equal(mixed.length, 5);
  assert.equal(mixed.filter((h) => !h.skill.saver).length, 4);
  assert.deepEqual(mixed.filter((h) => h.skill.saver).map((h) => h.skill.name), ['headroom']);
  assert.equal(mixed.at(-1).relevance, 0.9);

  // No-loss opt-out drops savers while keeping task hits.
  const optedOut = withSaver([asHit(taskSkills[0]), asHit(compress, 1)], 'do not compress this, explain in full', { field: 'quality' });
  assert.deepEqual(optedOut.map((h) => h.skill.id), [taskSkills[0].id]);

  // Explicit inventory search and exact ID lookup stay unchanged.
  const inventory = find('how can I reduce tokens', { limit: 5 });
  assert.ok(inventory.length > 0 && inventory.every((h) => h.skill.saver));
  assert.deepEqual(withSaver([asHit(compress, 1)], compress.id, { field: 'docs', remote: true }).map((h) => h.skill.id), [compress.id]);
});
