import test, { afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { clearTreeCache, readTextLimited, request, resolveRemote } from '../src/infra/network.js';
import { MAX_FILES, MAX_SKILL_BYTES } from '../src/infra/storage.js';

const REF = 'c'.repeat(40);
const origFetch = globalThis.fetch;

let calls;
let routes;

function mockFetch(impl) {
  globalThis.fetch = async (url, init) => {
    calls.push(String(url));
    if (impl) return impl(String(url), init);
    const hit = Object.entries(routes).find(([part]) => String(url).includes(part));
    return hit ? hit[1]() : new Response('nope', { status: 404 });
  };
}

const jsonRes = (body, headers = {}) => new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json', ...headers } });

beforeEach(() => {
  clearTreeCache();
  calls = [];
  routes = {};
  mockFetch();
});

afterEach(() => {
  clearTreeCache();
  globalThis.fetch = origFetch;
});

function treeFixture(entries, truncated = false) {
  return {
    '/commits/HEAD': () => jsonRes({ sha: REF }),
    '/git/trees/': () => jsonRes({ truncated, tree: entries }),
  };
}

function makeSubfolderEntries(prefix, count, bytesPerFile) {
  return [
    { type: 'blob', path: `${prefix}/SKILL.md`, size: 100 },
    ...Array.from({ length: count - 1 }, (_, i) => ({
      type: 'blob',
      path: `${prefix}/assets/file-${i}.bin`,
      size: bytesPerFile,
    })),
  ];
}

test('resolveRemote rejects byte-oversized package with structured diagnostics (app-store-screenshots shape: 196 files, ~7 MB)', async () => {
  const entries = makeSubfolderEntries('skills/app-store-screenshots', 196, 37_000);
  routes = treeFixture(entries);
  await assert.rejects(
    resolveRemote('parthjadhav/app-store-screenshots/app-store-screenshots', { ref: REF }),
    (err) => {
      assert.equal(err.code, 'SKILL_TOO_LARGE');
      assert.match(err.message, /skill is larger than 5 MB/);
      assert.equal(err.details.fileCount, 196);
      assert.equal(err.details.totalBytes, 100 + 195 * 37_000);
      assert.equal(err.details.maxBytes, MAX_SKILL_BYTES);
      assert.equal(err.details.maxFiles, MAX_FILES);
      assert.equal(err.details.largestFiles.length, 5);
      return true;
    },
  );
});

test('resolveRemote rejects file-count-oversized package with structured diagnostics (archify shape: 814 files, 26.5 MiB)', async () => {
  const entries = makeSubfolderEntries('archify', 814, 34_130);
  routes = treeFixture(entries);
  await assert.rejects(
    resolveRemote('tt-a1i/archify/archify', { ref: REF }),
    (err) => {
      assert.equal(err.code, 'SKILL_TOO_MANY_FILES');
      assert.match(err.message, /skill has too many files/);
      assert.match(err.message, /814 > 400/);
      assert.equal(err.details.fileCount, 814);
      assert.equal(err.details.maxFiles, MAX_FILES);
      assert.equal(err.details.totalBytes, 100 + 813 * 34_130);
      assert.equal(err.details.largestFiles.length, 5);
      return true;
    },
  );
});

test('resolveRemote rejects truncated GitHub tree with REPO_TREE_TRUNCATED', async () => {
  routes = treeFixture([], true);
  await assert.rejects(
    resolveRemote('acme/huge/skill', { ref: REF }),
    (err) => {
      assert.equal(err.code, 'REPO_TREE_TRUNCATED');
      assert.match(err.message, /repository too large to list/);
      return true;
    },
  );
});

test('resolveRemote rejects invalid ids, non-finite/oversized limits, and negative blob sizes before trusting them', async () => {
  for (const id of ['nope', 'a/../b', 'a/b/c/d', 'a/b/..']) {
    await assert.rejects(resolveRemote(id, { ref: REF }), /bad skill id/);
  }
  assert.equal(calls.length, 0);

  for (const opts of [
    { maxFiles: 0 },
    { maxFiles: -5 },
    { maxFiles: Infinity },
    { maxFiles: MAX_FILES + 1 },
    { maxFiles: 1.5 },
    { maxBytes: 0 },
    { maxBytes: -1 },
    { maxBytes: NaN },
    { maxBytes: Infinity },
    { maxBytes: MAX_SKILL_BYTES + 1 },
  ]) {
    await assert.rejects(resolveRemote('acme/repo/demo', { ref: REF, ...opts }), /invalid max(Files|Bytes)/);
  }
  assert.equal(calls.length, 0);

  routes = treeFixture([
    { type: 'blob', path: 'skills/demo/SKILL.md', size: 10 },
    { type: 'blob', path: 'skills/demo/bad.bin', size: -1 },
  ]);
  await assert.rejects(resolveRemote('acme/repo/demo', { ref: REF }), /invalid file size/);
});

test('resolveRemote supports explicit bounded include selection on oversized packages while keeping SKILL.md', async () => {
  const entries = [
    { type: 'blob', path: 'SKILL.md', size: 512 },
    { type: 'blob', path: 'LICENSE', size: 256 },
    { type: 'blob', path: 'references/guide.md', size: 1024 },
    { type: 'blob', path: 'references/nested/notes.md', size: 512 },
    ...Array.from({ length: 1231 }, (_, i) => ({
      type: 'blob',
      path: `media/frame-${i}.png`,
      size: 42_000,
    })),
  ];
  routes = treeFixture(entries);
  const res = await resolveRemote('vincentwei1021/video-shotcraft/video-shotcraft', {
    ref: REF,
    include: ['references/', 'LICENSE'],
  });
  assert.deepEqual(
    res.files.map((f) => f.path).sort(),
    ['LICENSE', 'SKILL.md', 'references/guide.md', 'references/nested/notes.md'],
  );
  assert.equal(res.partial, true);
  assert.equal(res.omittedCount, 1231);
  assert.equal(res.omittedBytes, 1231 * 42_000);
  assert.equal(res.totalFiles, 1235);
  assert.equal(res.totalBytes, 512 + 256 + 1024 + 512 + 1231 * 42_000);
});

test('resolveRemote include selection rejects unsafe patterns and still enforces byte/file bounds', async () => {
  for (const bad of ['../secret', '/etc/passwd', 'a\\b/', 'C:/x', 'CON/', '.maze.json', '*.md', '', '/', 'a//b/']) {
    await assert.rejects(
      resolveRemote('acme/repo/demo', { ref: REF, include: [bad] }),
      /unsafe include path/,
      `expected rejection for ${JSON.stringify(bad)}`,
    );
  }
  assert.equal(calls.length, 0);

  routes = treeFixture([
    { type: 'blob', path: 'skills/demo/SKILL.md', size: MAX_SKILL_BYTES + 1 },
    { type: 'blob', path: 'skills/demo/ref/a.md', size: 10 },
  ]);
  await assert.rejects(
    resolveRemote('acme/repo/demo', { ref: REF, include: ['ref/'] }),
    (err) => err.code === 'SKILL_TOO_LARGE',
  );
});

test('resolveRemote enforces safe paths and case-collision checks on returned file lists', async () => {
  routes = treeFixture([
    { type: 'blob', path: 'skills/demo/SKILL.md', size: 10 },
    { type: 'blob', path: 'skills/demo/CON.txt', size: 10 },
  ]);
  await assert.rejects(resolveRemote('acme/repo/demo', { ref: REF }), /unsafe file path/);

  clearTreeCache();
  routes = treeFixture([
    { type: 'blob', path: 'skills/demo/SKILL.md', size: 10 },
    { type: 'blob', path: 'skills/demo/Readme.md', size: 10 },
    { type: 'blob', path: 'skills/demo/README.md', size: 10 },
  ]);
  await assert.rejects(resolveRemote('acme/repo/demo', { ref: REF }), /case-colliding file path/);

  clearTreeCache();
  routes = treeFixture([
    { type: 'blob', path: 'skills/demo/SKILL.md', size: 10 },
    { type: 'blob', path: 'skills/demo/.maze.json', size: 10 },
  ]);
  await assert.rejects(resolveRemote('acme/repo/demo', { ref: REF }), /unsafe file path/);
});

test('resolveRemote allows include to exclude unrelated colliding files while validating selected ones', async () => {
  routes = treeFixture([
    { type: 'blob', path: 'SKILL.md', size: 10 },
    { type: 'blob', path: 'references/ok.md', size: 20 },
    { type: 'blob', path: 'examples/CON.txt', size: 20 },
  ]);
  const res = await resolveRemote('acme/repo/repo', { ref: REF, include: ['references/'] });
  assert.deepEqual(res.files.map((f) => f.path).sort(), ['SKILL.md', 'references/ok.md']);
  assert.equal(res.partial, true);
  assert.equal(res.omittedCount, 1);
});

test('resolveRemote bounds oversized GitHub tree JSON responses', async () => {
  routes = {
    '/commits/HEAD': () => jsonRes({ sha: REF }),
    '/git/trees/': () => new Response('x'.repeat(10 * 1024 * 1024 + 1), { headers: { 'content-type': 'application/json' } }),
  };
  await assert.rejects(
    resolveRemote('acme/repo/demo', { ref: REF }),
    (err) => err.code === 'RESPONSE_TOO_LARGE' && /repository tree/.test(err.message),
  );
});

test('readTextLimited rejects uncompressed oversized Content-Length early, cancels stream, and rejects invalid limits', async () => {
  let cancelled = false;
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('should-not-read'));
    },
    cancel() {
      cancelled = true;
    },
  });
  const res = new Response(body, { headers: { 'content-length': String(MAX_SKILL_BYTES + 10) } });
  await assert.rejects(
    readTextLimited(res),
    (err) => err.code === 'SKILL_TOO_LARGE' && /skill is larger than 5 MB/.test(err.message),
  );
  assert.equal(cancelled, true);

  for (const bad of [0, -1, NaN, Infinity, MAX_SKILL_BYTES + 1]) {
    await assert.rejects(readTextLimited(new Response('ok'), bad), /invalid maxBytes/);
  }
});

test('readTextLimited cancels stream when chunked response exceeds limit without Content-Length', async () => {
  let pulled = 0;
  let cancelled = false;
  const chunk = new Uint8Array(64);
  const body = new ReadableStream({
    pull(controller) {
      pulled++;
      controller.enqueue(chunk);
    },
    cancel() {
      cancelled = true;
    },
  });
  await assert.rejects(
    readTextLimited(new Response(body), 100),
    (err) => err.code === 'SKILL_TOO_LARGE' && /5 MB/.test(err.message),
  );
  assert.equal(cancelled, true);
  assert.ok(pulled <= 3, `expected early abort, pulled ${pulled} chunks`);
});

test('request cancels redirect and error response bodies before leaving', async () => {
  let redirectCancelled = false;
  let errorCancelled = false;
  mockFetch((url) => {
    if (url.endsWith('/start')) {
      const body = new ReadableStream({ cancel() { redirectCancelled = true; } });
      return new Response(body, { status: 302, headers: { location: 'https://api.github.com/fail' } });
    }
    const body = new ReadableStream({ cancel() { errorCancelled = true; } });
    return new Response(body, { status: 404 });
  });
  await assert.rejects(request('https://api.github.com/start'), /download failed \(404\)/);
  assert.equal(redirectCancelled, true);
  assert.equal(errorCancelled, true);
});
