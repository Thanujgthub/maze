// Local dashboard server on 127.0.0.1 with strict static allowlist, per-start token,
// durable jobs, Skill Inspector, Prompt Tester, Custom Skills/Packs, and Agent Doctor API.
import { spawn, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { createReadStream, existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { createServer as httpServer } from 'node:http';
import { homedir } from 'node:os';
import { extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';
import * as core from './core.js';
import { listAgentStatuses, setAgentConnection } from './install.js';
import { addSkill, createSkill, deletePack, listPacks, loadCustomSkills, removeCustomSkill, savePack } from './services/custom.js';
import { runDoctor } from './services/doctor.js';
import { syncProject } from './services/sync.js';

const UI_DIR = new URL('../ui/', import.meta.url);
const ICON_FILE = new URL('../assets/icon.svg', import.meta.url);
const MAX_BODY = 64 * 1024;
const IMAGES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.bmp': 'image/bmp', '.avif': 'image/avif', '.svg': 'image/svg+xml' };
const STATIC_FILES = new Map([
  ['/style.css', { path: new URL('style.css', UI_DIR), type: 'text/css; charset=utf-8' }],
  ['/app.js', { path: new URL('app.js', UI_DIR), type: 'application/javascript; charset=utf-8' }],
  ['/lib.js', { path: new URL('lib.js', UI_DIR), type: 'application/javascript; charset=utf-8' }],
  ['/views/build.js', { path: new URL('views/build.js', UI_DIR), type: 'application/javascript; charset=utf-8' }],
  ['/views/results.js', { path: new URL('views/results.js', UI_DIR), type: 'application/javascript; charset=utf-8' }],
  ['/views/skills.js', { path: new URL('views/skills.js', UI_DIR), type: 'application/javascript; charset=utf-8' }],
  ['/views/agents.js', { path: new URL('views/agents.js', UI_DIR), type: 'application/javascript; charset=utf-8' }],
  ['/icon.svg', { path: ICON_FILE, type: 'image/svg+xml' }],
]);
const PAGE_CSP =
  "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

class Refused extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const need = (ok, message, status = 400) => {
  if (!ok) throw new Refused(status, message);
};
const asBad = (fn) => {
  try {
    return fn();
  } catch (e) {
    if (e instanceof Refused) throw e;
    throw new Refused(400, e.message);
  }
};

function skills() {
  const cached = new Map(core.list().map((s) => [s.id, s]));
  const st = core.stats();
  const row = (s, local, vetted) => ({
    id: s.id,
    name: s.name,
    why: s.why || '',
    description: s.description || '',
    fields: s.fields || [],
    subs: s.subs || [],
    size: s.size,
    installs: s.installs ?? null,
    score: s.score ?? null,
    flags: [...new Set([...(s.flags || []), ...(local?.flags || [])])],
    cached: Boolean(local) || Boolean(s.custom && s.id.startsWith('local/custom/')),
    pinned: Boolean(local?.pinned) || Boolean(s.custom && s.id.startsWith('local/custom/')),
    custom: Boolean(s.custom),
    vetted,
    stats: Object.hasOwn(st, s.id) ? st[s.id] : { uses: 0, wins: 0, losses: 0 },
  });
  const listed = core.loadCatalog().skills.map((s) => {
    const local = cached.get(s.id);
    cached.delete(s.id);
    return row(s, local, !s.flags?.includes('review-required'));
  });
  return [...listed, ...[...cached.values()].map((s) => row(s, s, false))];
}

const changed = (id) => ({ usage: core.usage(), skill: skills().find((s) => s.id === id) || null });

async function readBody(req) {
  need(/^application\/json\b/i.test(req.headers['content-type'] || ''), 'send JSON', 415);
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    need(size <= MAX_BODY, 'request is too large', 413);
    chunks.push(chunk);
  }
  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    need(false, 'invalid JSON');
  }
  need(body && typeof body === 'object' && !Array.isArray(body), 'send a JSON object');
  return body;
}

function checkDir(dir, mode, run) {
  need(typeof dir === 'string' && isAbsolute(dir), 'The folder must be a full path, for example one inside your home folder.');
  if (process.platform === 'win32') {
    need(/^[a-z]:[\\/]/i.test(dir) || dir.startsWith('\\\\'), 'On Windows, include the drive letter (for example C:\\projects\\my-app).');
  }
  if (mode === 'enhance') {
    need(existsSync(dir) && statSync(dir).isDirectory(), 'Choose an existing git repository folder.');
    const git = spawnSync('git', ['-C', dir, 'rev-parse', '--show-toplevel'], { encoding: 'utf8', windowsHide: true });
    need(git.status === 0, 'That folder is not inside a git repository. Enhance mode uses git worktrees to keep your original files untouched.');
    return;
  }
  let st;
  try {
    st = statSync(dir);
  } catch (error) {
    need(error.code === 'ENOENT', 'That folder cannot be used: it cannot be read.');
    // Ensure parent component on Windows is not a regular file.
    const parent = resolve(dir, '..');
    if (parent !== resolve(dir)) {
      const pSt = statSync(parent, { throwIfNoEntry: false });
      need(!pSt || pSt.isDirectory(), 'A parent path component is a file, not a folder.');
    }
    return;
  }
  need(st.isDirectory(), 'That path is a file, not a folder.');
  const entries = readdirSync(dir);
  need(!entries.length || run.canRetryBuild?.(dir, entries), 'That folder already has files in it. Choose a new or empty folder.');
}

function openLocalPath(target) {
  if (!existsSync(target)) return false;
  if (process.platform === 'win32') spawn('explorer', [target], { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
  else spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [target], { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
  return true;
}

function sendFile(res, job, path) {
  const root = job?.result?.dir;
  need(root, 'no result folder', 404);
  need(path && !isAbsolute(path) && !path.split(/[\\/]/).includes('..'), 'path not allowed', 403);
  let real;
  let inside;
  try {
    real = realpathSync(resolve(root, path));
    inside = relative(realpathSync(root), real);
  } catch {
    need(false, 'file not found', 404);
  }
  need(inside && inside !== '..' && !inside.startsWith(`..${sep}`) && !isAbsolute(inside), 'path not allowed', 403);
  need(statSync(real).isFile(), 'file not found', 404);
  const filename = encodeURIComponent(real.split(sep).pop());
  const image = IMAGES[extname(real).toLowerCase()];
  res.writeHead(200, {
    'content-type': image || 'application/octet-stream',
    'content-security-policy': "sandbox; default-src 'none'; style-src 'unsafe-inline'",
    'content-disposition': image ? `inline; filename*=UTF-8''${filename}` : `attachment; filename*=UTF-8''${filename}`,
  });
  createReadStream(real).on('error', () => res.destroy()).pipe(res);
}

const normKey = (dir) => {
  const r = resolve(dir);
  return process.platform === 'win32' || process.platform === 'darwin' ? r.toLowerCase() : r;
};

export function createServer({ run, defaultDirOverride } = {}) {
  const token = randomBytes(32).toString('hex');
  const building = new Map();

  async function api(req, res, url) {
    const route = `${req.method} ${url.pathname}`;
    const query = url.searchParams;
    const given = req.headers['x-maze-token'] ?? (route === 'GET /api/file' ? query.get('t') : null);
    need(given === token, 'bad or missing token', 403);

    if (route === 'GET /api/state') {
      return {
        fields: core.loadCatalog().fields,
        skills: skills(),
        packs: listPacks(),
        usage: core.usage(),
        agents: await run.detectAgents(),
        defaultDir: defaultDirOverride || join(homedir(), 'maze-projects'),
      };
    }
    if (route === 'GET /api/find') {
      const q = (query.get('q') || '').slice(0, 200);
      const field = query.get('field') || undefined;
      return {
        local: core.find(q, { field, explain: query.get('explain') === '1', limit: 25, allowMore: true }),
        remote: query.get('remote') === '1' && q.trim() ? await core.findRemote(q) : [],
      };
    }
    if (route === 'GET /api/inspect') {
      const id = query.get('id') || '';
      need(id, 'missing skill id');
      return await core.peek(id).catch((e) => {
        throw new Refused(400, e.message);
      });
    }
    if (route === 'GET /api/test-prompt') {
      const prompt = (query.get('prompt') || '').slice(0, 1000);
      const dir = query.get('dir') || undefined;
      return core.suggest(prompt, { cwd: dir && existsSync(dir) ? dir : undefined, limit: 3 });
    }
    if (route === 'GET /api/detect-stack') {
      const dir = query.get('dir') || '';
      return core.detectStack(dir);
    }
    if (route === 'GET /api/box') {
      const subs = (query.get('subs') || '').split(',').filter(Boolean);
      const usable = core.candidates((query.get('topic') || '').slice(0, 2000), query.get('field'), subs);
      return { skills: usable.slice(0, 5).map(({ id, name, why, description }) => ({ id, name, why: why || description || '' })) };
    }
    if (route === 'GET /api/packs') return { packs: listPacks() };
    if (route === 'GET /api/doctor') {
      return runDoctor({ cwd: query.get('dir') || process.cwd(), loadCatalog: core.loadCatalog, usage: core.usage, listCustom: loadCustomSkills });
    }
    if (route === 'GET /api/agents') return { agents: listAgentStatuses() };
    if (route === 'GET /api/jobs') {
      return { jobs: typeof run.listJobs === 'function' ? await run.listJobs() : [] };
    }
    if (route === 'GET /api/file') return void sendFile(res, await run.getJob(query.get('job')), query.get('path'));
    if (req.method === 'GET' && url.pathname.startsWith('/api/job/')) {
      const job = await run.getJob(url.pathname.slice('/api/job/'.length));
      need(job, 'no such job', 404);
      return job;
    }

    if (req.method === 'POST') {
      const body = await readBody(req);
      if (route === 'POST /api/use') {
        need(body.unvetted === true || !core.getSkill(body.id)?.flags?.includes('review-required'), 'Held for safety review. Inspect this skill before manual use.');
        const loaded = await core.use(body.id, { allowUnvetted: body.unvetted === true }).catch((error) => {
          throw new Refused(400, error.message);
        });
        return changed(loaded.id ?? body.id);
      }
      if (route === 'POST /api/remove') {
        need(core.remove(body.id), 'that skill is not on this computer', 404);
        return changed(body.id);
      }
      if (route === 'POST /api/keep') {
        need(typeof body.pinned === 'boolean', 'pinned must be true or false');
        need(core.keep(body.id, body.pinned), 'that skill is not on this computer', 404);
        return changed(body.id);
      }
      if (route === 'POST /api/cap') {
        const { megabytes } = body;
        need(Number.isFinite(megabytes) && megabytes >= 0 && megabytes <= 1e7, 'the cap must be a number of megabytes, 0 or more');
        core.config({ capBytes: Math.round(megabytes * 1024 * 1024) });
        const removed = core.evict();
        return { usage: core.usage(), skill: null, removed };
      }
      if (route === 'POST /api/custom/create') {
        const res = asBad(() => createSkill({ name: body.name, dir: body.dir, field: body.field, description: body.description }));
        return res;
      }
      if (route === 'POST /api/custom/add') {
        const entry = await addSkill(body.source, {
          allowFlagged: body.force === true,
          field: body.field || 'app',
          downloader: async (meta) => {
            const r = await core.use(meta.id, { allowUnvetted: true, ref: meta.ref, refuseFlaggedUnvetted: body.force !== true });
            if (r.refused) throw new Error(`custom skill has safety flags (${r.flags.join(', ')}); pass force to import anyway`);
            return r;
          },
        }).catch((e) => {
          throw new Refused(400, e.message);
        });
        return { skill: entry, skills: skills() };
      }
      if (route === 'POST /api/custom/remove') {
        need(removeCustomSkill(body.id), 'custom skill not found', 404);
        return { removed: true, skills: skills() };
      }
      if (route === 'POST /api/packs/save') {
        const pack = asBad(() => savePack(body));
        return { pack, packs: listPacks() };
      }
      if (route === 'POST /api/packs/delete') {
        need(asBad(() => deletePack(body.id)), 'pack not found', 404);
        return { deleted: true, packs: listPacks() };
      }
      if (route === 'POST /api/agents/toggle') {
        const messages = asBad(() => setAgentConnection(body.id, body.connect === true));
        return { messages, agents: listAgentStatuses() };
      }
      if (route === 'POST /api/sync') {
        const result = await syncProject(body.dir || process.cwd(), { clean: body.clean === true, useSkill: core.use, getSkill: core.getSkill }).catch((e) => {
          throw new Refused(400, e.message);
        });
        return result;
      }
      if (req.method === 'POST' && /^\/api\/job\/[\w-]+\/cancel$/.test(url.pathname)) {
        const id = url.pathname.split('/')[3];
        const cancel = run.requestJobCancellation ?? run.cancelJob;
        const ok = await cancel?.(id);
        need(ok, 'job is not running', 404);
        return { cancelled: true };
      }
      if (req.method === 'POST' && /^\/api\/job\/[\w-]+\/open$/.test(url.pathname)) {
        const id = url.pathname.split('/')[3];
        const job = await run.getJob(id);
        need(job?.result?.dir, 'job has no output folder yet', 404);
        const what = body.what === 'result' ? 'result' : 'folder';
        const target = what === 'result' && job.result.deliverable ? job.result.deliverable : job.result.dir;
        const ok = openLocalPath(target);
        need(ok, 'path no longer exists on disk', 404);
        return { opened: what };
      }
      if (route === 'POST /api/build') {
        const { field, dir, agent, compare, mode = 'new', skillIds } = body;
        const subs = body.subs ?? [];
        const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
        need(topic && topic.length <= 2000, 'Say what should be built, in 1 to 2000 characters.');
        const chosen = core.loadCatalog().fields.find((f) => f.id === field);
        need(chosen, 'Choose a field.');
        need(Array.isArray(subs) && subs.every((s) => chosen.subs.some((x) => x.id === s)), 'Those narrower choices do not belong to the field.');
        need((await run.detectAgents()).includes(agent), 'Choose an agent that is installed on this computer.');
        need(mode === 'new' || mode === 'enhance', 'mode must be new or enhance');
        checkDir(dir, mode, run);
        const folderKey = normKey(dir);
        const earlier = building.get(folderKey);
        need(!earlier || (await run.getJob(earlier))?.status !== 'running', 'A build is already running in that folder.');
        const payload = { topic, field, subs, dir: resolve(dir), agent, compare: mode === 'new' && compare === true };
        if (mode !== 'new') payload.mode = mode;
        if (skillIds !== undefined) {
          need(Array.isArray(skillIds), 'skillIds must be an array.');
          need(skillIds.length <= 5, 'Choose up to 5 skills for a build.');
          payload.skillIds = skillIds;
        }
        const jobId = await run.startJob(payload);
        building.set(folderKey, jobId);
        return { jobId };
      }
    }
    need(false, 'not found', 404);
  }

  const server = httpServer(async (req, res) => {
    res.setHeader('x-content-type-options', 'nosniff');
    res.setHeader('referrer-policy', 'no-referrer');
    res.setHeader('cache-control', 'no-store');
    const json = (status, data) => {
      res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(data));
    };
    try {
      const { port } = server.address();
      const { host, origin } = req.headers;
      need(host === `127.0.0.1:${port}` || host === `localhost:${port}`, 'forbidden', 403);
      need(origin === undefined || origin === `http://${host}`, 'forbidden', 403);
      const url = asBad(() => new URL(req.url, `http://${host}`));
      if (url.pathname.startsWith('/api/')) {
        const data = await api(req, res, url);
        if (data !== undefined) json(200, data);
      } else if (req.method === 'GET' && STATIC_FILES.has(url.pathname)) {
        const asset = STATIC_FILES.get(url.pathname);
        res.writeHead(200, { 'content-type': asset.type });
        res.end(readFileSync(asset.path));
      } else {
        need(req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html'), 'not found', 404);
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'content-security-policy': PAGE_CSP, 'x-frame-options': 'DENY' });
        res.end(readFileSync(new URL('index.html', UI_DIR), 'utf8').replaceAll('__MAZE_TOKEN__', token));
      }
    } catch (error) {
      if (res.headersSent) return res.destroy();
      json(error.status || 500, { error: String(error.message || error) });
    }
  });
  return server;
}

const listen = (server, port) =>
  new Promise((done, fail) => {
    const onError = (error) => {
      server.off('listening', onListening);
      fail(error);
    };
    const onListening = () => {
      server.off('error', onError);
      done();
    };
    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(port, '127.0.0.1');
  });

function openBrowser(url) {
  const [cmd, args] =
    process.platform === 'win32' ? ['rundll32', ['url.dll,FileProtocolHandler', url]] : [process.platform === 'darwin' ? 'open' : 'xdg-open', [url]];
  spawn(cmd, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
}

export function parseDashboardArgs(argv) {
  const { values } = parseArgs({
    args: argv,
    options: { port: { type: 'string', default: '0' }, 'no-open': { type: 'boolean' } },
  });
  if (values.port === '' || !/^\d+$/.test(values.port)) throw new Error(`bad port: ${values.port}`);
  const port = Number(values.port);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error(`bad port: ${values.port}`);
  return { port, open: !values['no-open'] };
}

export async function main(argv) {
  const { port, open } = parseDashboardArgs(argv);
  let run;
  try {
    run = await import('./run.js');
  } catch (error) {
    console.error(`maze: builds are off, the runner did not load (${String(error.message).split('\n')[0]})`);
    run = {
      detectAgents: () => [],
      startJob: () => {
        throw new Error('runner not available');
      },
      getJob: () => undefined,
      listJobs: () => [],
      cancelJob: () => false,
    };
  }
  const server = createServer({ run });
  await listen(server, port);
  const url = `http://127.0.0.1:${server.address().port}/`;
  console.log(`Maze dashboard: ${url}`);
  if (open) openBrowser(url);
  return server;
}
