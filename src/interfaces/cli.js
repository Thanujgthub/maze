// Unified CLI dispatcher with per-command --help, --version, strict flag checks, and --json support.
import { readFileSync } from 'node:fs';
import * as maze from '../core.js';
import { addSkill, createSkill, deletePack, exportPack, getPack, importPack, listPacks, loadCustomSkills, removeCustomSkill, savePack } from '../services/custom.js';
import { runDoctor } from '../services/doctor.js';
import { syncProject } from '../services/sync.js';

const PKG_VERSION = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')).version;
const size = (bytes) => (bytes < 1024 * 1024 ? `${Math.ceil(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);
const short = (text = '') => (text.length > 100 ? `${text.slice(0, 97)}...` : text);
const say = (line = '') => console.log(String(line).replace(/[\x00-\x08\x0b-\x1f\x7f-\x9f]/g, ''));
const need = (value, what) => {
  if (!value) throw new Error(`missing ${what}; see "maze help"`);
  return value;
};

const HELP = `maze ${PKG_VERSION}: expert AI agent skills downloaded only on demand

Setup & Diagnostics
  maze start [--port n] [--no-open]       connect detected agents, run doctor and start dashboard
  maze init [agent...|detected|all]       detect and connect installed agents (12+ tools)
  maze install [agent...|detected|all]    register Maze MCP server (and prompt hook where supported)
  maze uninstall [agent...|all]           remove Maze from agents
  maze doctor [--json]                    verify Node, catalog, cache, agents, browser & ffmpeg

Discovery & Inventory
  maze find <query...> [--field id] [--remote] [--explain] [--project dir]
  maze inspect <id>                       preview SKILL.md, metadata, commit & licence without caching
  maze use <id> [--unvetted]              download a skill into ~/.maze/cache
  maze box [field] [sub...]               list fields, or top skills in a field
  maze ls                                 list cached skills and disk usage
  maze keep <id> [--off]                  pin/unpin a skill from LRU eviction
  maze rm <id> | --all                    remove cached skill(s)
  maze cap <megabytes>                    set cache limit (default 200 MB)

Custom Skills, Packs & Project Sync
  maze create <name> [--dir path] [--field id] [--description text]
  maze extract <owner/repo/skill> --include <file|folder/>   save a subset for review
  maze add <local-dir | owner/repo/skill> [--field id] [--force]
  maze remove-custom <id>
  maze pack list | show <id> | export <id> | import <file> | delete <id>
  maze sync [--dir path] [--clean] [--force]

Build, Compare & UI
  maze build "<topic>" --field id [--sub id]... [--skill id]... [--dir path] [--agent claude|codex] [--compare | --enhance]
  maze jobs [list | show <id> | cancel <id>]
  maze report --title t --before a --after b [--rows rows.json] [--out dir]
  maze ui [--port n] [--no-open]
  maze mcp                                run stdio MCP server
  maze serve [--port n] [--host addr]     run stateless read-only Streamable HTTP /mcp server
  maze --version | --help`;

const CMD_HELP = {
  find: 'Usage: maze find <query...> [--field id] [--remote] [--explain] [--project dir] [--json]',
  inspect: 'Usage: maze inspect <id> [--json]',
  use: 'Usage: maze use <id> [--unvetted]',
  ls: 'Usage: maze ls [--json]',
  rm: 'Usage: maze rm <id> | --all',
  keep: 'Usage: maze keep <id> [--off]',
  box: 'Usage: maze box [field] [sub...]',
  cap: 'Usage: maze cap <megabytes>',
  start: 'Usage: maze start [--port n] [--no-open]  Connect detected agents, run doctor and start the dashboard.',
  doctor: 'Usage: maze doctor [--dir path] [--json]',
  create: 'Usage: maze create <name> [--dir path] [--field id] [--description text]',
  extract: 'Usage: maze extract <owner/repo/skill> --include SKILL.md [--include references/]',
  add: 'Usage: maze add <local-dir | owner/repo/skill> [--field id] [--force]',
  'remove-custom': 'Usage: maze remove-custom <id>',
  pack: 'Usage: maze pack <list | show <id> | export <id> | import <file> | delete <id>>',
  sync: 'Usage: maze sync [--dir path] [--clean] [--force]',
  jobs: 'Usage: maze jobs [list | show <id> | cancel <id>] [--json]',
  build: 'Usage: maze build "<topic>" --field id [--sub id]... [--skill id]... [--dir path] [--agent claude|codex] [--compare | --enhance]',
  report: 'Usage: maze report --title t --before a --after b [--rows rows.json] [--out dir]',
  ui: 'Usage: maze ui [--port n] [--no-open]',
  serve: 'Usage: maze serve [--port n] [--host 127.0.0.1]',
  init: 'Usage: maze init [agent...|detected|all]',
  install: 'Usage: maze install [agent...|detected|all]',
  uninstall: 'Usage: maze uninstall [agent...|all]',
  mcp: 'Usage: maze mcp (runs stdio MCP server)',
  hook: 'Usage: maze hook [--format cursor] (reads hook payload from stdin)',
};

function takeFlag(args, name) {
  const out = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === name) {
      out.push(need(args[i + 1], `value for ${name}`));
      i++;
    } else if (a.startsWith(`${name}=`)) {
      out.push(need(a.slice(name.length + 1), `value for ${name}`));
    }
  }
  return out;
}

function stripFlags(args, valueFlags = [], boolFlags = []) {
  const pos = [];
  const unknown = [];
  const vSet = new Set(valueFlags);
  const bSet = new Set(boolFlags);
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--') {
      pos.push(...args.slice(i + 1));
      break;
    }
    if (vSet.has(a)) {
      i++;
      continue;
    }
    if (a.startsWith('--') && a.includes('=') && vSet.has(a.slice(0, a.indexOf('=')))) continue;
    if (bSet.has(a)) continue;
    if (a.startsWith('-')) unknown.push(a);
    else pos.push(a);
  }
  if (unknown.length) throw new Error(`unknown option: ${unknown[0]}; see "maze help"`);
  return pos;
}

const MODULES = { mcp: 'mcp', hook: 'hook', install: 'install', uninstall: 'install', init: 'install', ui: 'ui', build: 'run', report: 'report', serve: 'mcp' };

const commands = {
  async find(args) {
    const field = takeFlag(args, '--field').at(-1);
    const project = takeFlag(args, '--project').at(-1);
    const remoteFlag = args.includes('--remote');
    const explain = args.includes('--explain');
    const asJson = args.includes('--json');
    const pos = stripFlags(args, ['--field', '--project'], ['--remote', '--explain', '--json']);
    if (field && !maze.loadCatalog().fields.some((f) => f.id === field)) throw new Error(`unknown field: ${field}`);
    const query = need(pos.join(' '), 'query');
    const stack = project ? maze.detectStack(project).tags : [];
    const hits = maze.find(query, { field, stack, explain });
    const remote = remoteFlag ? await maze.findRemote(query) : [];
    if (asJson) return say(JSON.stringify({ hits, remote, stack }, null, 2));
    for (const { skill, cached, reason } of hits) {
      say(`${skill.id}  ${size(skill.size)}${cached ? '  cached' : ''}${skill.custom ? '  custom' : ''}${skill.flags?.includes('review-required') ? '  REVIEW REQUIRED' : ''}`);
      say(`  ${short(skill.why || skill.description)}`);
      if (explain && reason?.exactId) {
        say('  Exact skill ID match');
      } else if (explain && reason) {
        say(`  score=${reason.bm25} terms=[${reason.matchedTerms.join(', ')}]${reason.suppressed?.length ? ` negated=[${reason.suppressed.join(', ')}]` : ''}${reason.conflict < 1 ? ` damped=${reason.conflict}` : ''}${reason.stackBoost > 1 ? ` stackBoost=${reason.stackBoost.toFixed(2)}` : ''}`);
      }
    }
    for (const r of remote) say(`${r.id}  unvetted  ${r.installs} installs`);
    if (!hits.length && !remote.length) say('No matching skills.');
  },
  async inspect(args) {
    const asJson = args.includes('--json');
    const [id] = stripFlags(args, [], ['--json']);
    const info = await maze.peek(need(id, 'skill id'));
    if (asJson) return say(JSON.stringify(info, null, 2));
    say(`${info.name} (${info.id})`);
    say(`Status: ${info.vetted ? (info.custom ? 'custom' : 'vetted') : 'unvetted'} · ${info.cached ? 'on this computer' : 'remote'} · ${size(info.size)}`);
    if (info.ref) say(`Commit: ${info.ref}`);
    say(`Licence: ${info.license || 'Not stated'}`);
    if (info.flags.length) say(`Flags: ${info.flags.join(', ')}`);
    say(`Files (${info.files.length}): ${info.files.slice(0, 10).map((f) => f.path).join(', ')}${info.files.length > 10 ? ', ...' : ''}`);
    say('---');
    say(info.skillMd.slice(0, 4000));
  },
  async use(args) {
    const unvetted = args.includes('--unvetted');
    const [id] = stripFlags(args, [], ['--unvetted']);
    if (!unvetted && maze.getSkill(id)?.flags?.includes('review-required')) throw new Error('Held for safety review. Inspect this skill before manual use.');
    const loaded = await maze.use(need(id, 'skill id'), { allowUnvetted: unvetted });
    say(`${loaded.name}  ${loaded.vetted ? 'vetted' : 'UNVETTED'}  ${size(loaded.size)}  ${loaded.files.length} files`);
    say(`Read: ${loaded.dir}${process.platform === 'win32' ? '\\' : '/'}SKILL.md`);
    if (loaded.flags.length) say(`Warning, safety flags: ${loaded.flags.join(', ')}`);
  },
  ls(args) {
    const asJson = args.includes('--json');
    stripFlags(args, [], ['--json']);
    const items = maze.list();
    const u = maze.usage();
    if (asJson) return say(JSON.stringify({ skills: items, usage: u }, null, 2));
    for (const s of items) say(`${s.id}  ${size(s.size)}${s.pinned ? '  pinned' : ''}${s.vetted ? '' : '  unvetted'}  used ${s.lastUsed.slice(0, 10)}`);
    say(`${u.count} skills, ${size(u.bytes)} of ${size(u.cap)}`);
  },
  rm(args) {
    const all = args.includes('--all');
    const pos = stripFlags(args, [], ['--all']);
    if (all) {
      if (pos.length) throw new Error('do not pass a skill id together with --all');
      const removed = maze.list().filter((s) => maze.remove(s.id));
      return say(`Removed ${removed.length} skills.`);
    }
    const id = need(pos[0], 'skill id or --all');
    if (pos.length > 1) throw new Error(`unexpected extra argument: ${pos[1]}`);
    if (!maze.remove(id)) throw new Error(`not in the cache: ${id}`);
    say(`Removed ${id}`);
  },
  keep(args) {
    const pinned = !args.includes('--off');
    const [id] = stripFlags(args, [], ['--off']);
    need(id, 'skill id');
    if (!maze.keep(id, pinned)) throw new Error(`not in the cache: ${id}`);
    say(`${pinned ? 'Pinned' : 'Unpinned'} ${id}`);
  },
  box(args) {
    const [field, ...subs] = stripFlags(args);
    const { fields } = maze.loadCatalog();
    if (!field) {
      for (const f of fields) say(`${f.id.padEnd(10)} ${f.label}\n           ${f.subs.map((s) => s.id).join(', ')}`);
      return;
    }
    const info = fields.find((f) => f.id === field);
    if (!info) throw new Error(`unknown field: ${field}`);
    for (const sub of subs) {
      const clean = sub.includes('/') ? sub.split('/')[1] : sub;
      if (!info.subs.some((s) => s.id === clean)) throw new Error(`unknown sub-category "${sub}" for field "${field}"`);
    }
    const skills = maze.box(field, subs);
    for (const s of skills) say(`${s.id}  ${size(s.size)}${s.flags?.includes('review-required') ? '  REVIEW REQUIRED' : ''}\n  ${short(s.why || s.description)}`);
    if (!skills.length) say('No skills in this box yet.');
  },
  cap(args) {
    const [raw] = stripFlags(args);
    const val = need(raw, 'megabytes').trim();
    if (!/^\d+(\.\d+)?$/.test(val)) throw new Error(`cap must be a non-negative number of megabytes (got "${raw}")`);
    const n = Number(val);
    maze.config({ capBytes: Math.round(n * 1024 * 1024) });
    const removed = maze.evict();
    say(`Cap set to ${size(maze.config().capBytes)}.${removed.length ? ` Removed: ${removed.join(', ')}` : ''}`);
  },
  doctor(args) {
    const dir = takeFlag(args, '--dir').at(-1) || process.cwd();
    const asJson = args.includes('--json');
    stripFlags(args, ['--dir'], ['--json']);
    const report = runDoctor({ cwd: dir, loadCatalog: maze.loadCatalog, usage: maze.usage, listCustom: loadCustomSkills });
    if (asJson) return say(JSON.stringify(report, null, 2));
    say(`Maze doctor (${report.ok ? 'OK' : 'ISSUES FOUND'})`);
    for (const c of report.checks) say(`  ${c.ok ? '[ok]  ' : '[warn]'} ${c.label}: ${c.detail}`);
    say(`\nAgents (${report.connectedCount} connected, ${report.detectedCount} detected of ${report.agents.length}):`);
    for (const a of report.agents) {
      if (!a.detected && !a.mcpConfigured) continue;
      const hookText = a.hookConfigured === null ? '' : `, hook ${a.hookConfigured ? 'on' : 'off'}`;
      say(`  ${a.mcpConfigured ? '[on]  ' : '[off] '} ${a.label.padEnd(20)} (${a.mcpFile}${hookText})`);
    }
    if (report.project.hasManifest) {
      say(`\nProject manifest: maze.json (field: ${report.project.field || 'none'}, ${report.project.skillsCount} skills)`);
    }
  },
  create(args) {
    const dir = takeFlag(args, '--dir').at(-1);
    const field = takeFlag(args, '--field').at(-1) || 'app';
    const description = takeFlag(args, '--description').at(-1) || '';
    const [name] = stripFlags(args, ['--dir', '--field', '--description']);
    const created = createSkill({ name: need(name, 'skill name'), dir, field, description });
    say(`Created custom skill scaffold: ${created.skillMd}`);
    say(`Register it with: maze add "${created.dir}"`);
  },
  async extract(args) {
    const ids = stripFlags(args, ['--include']);
    if (ids.length !== 1) throw new Error(CMD_HELP.extract);
    const result = await maze.extractSkill(ids[0], takeFlag(args, '--include'));
    say('Review folder: ' + result.dir + ' at ' + result.ref);
    say(result.omittedCount + ' files omitted. Check references and licenses before importing. No skills registered.');
  },
  async add(args) {
    const field = takeFlag(args, '--field').at(-1) || 'app';
    const force = args.includes('--force');
    const [source] = stripFlags(args, ['--field'], ['--force']);
    const entry = await addSkill(need(source, 'folder path or owner/repo/skill id'), {
      allowFlagged: force,
      field,
      downloader: async (meta) => {
        const r = await maze.use(meta.id, { allowUnvetted: true, ref: meta.ref, refuseFlaggedUnvetted: !force });
        if (r.refused) throw new Error(`custom skill has safety flags (${r.flags.join(', ')}); pass --force to import anyway`);
        return r;
      },
    });
    say(`Added custom skill: ${entry.id} (${size(entry.size)})`);
  },
  'remove-custom'(args) {
    const [id] = stripFlags(args);
    if (!removeCustomSkill(need(id, 'custom skill id'))) throw new Error(`not a custom skill: ${id}`);
    say(`Removed custom skill: ${id}`);
  },
  pack(args) {
    const [sub = 'list', arg] = stripFlags(args);
    if (sub === 'list') {
      for (const p of listPacks()) say(`${p.id.padEnd(22)} ${p.title} (${p.members.length} skills${p.builtin ? ', built-in' : ', custom'})`);
      return;
    }
    if (sub === 'show') {
      const p = getPack(need(arg, 'pack id'));
      if (!p) throw new Error(`unknown pack: ${arg}`);
      say(`${p.title} (${p.id})\n${p.description}\nField: ${p.field}\nSkills:`);
      for (const m of p.members) say(`  - ${m}`);
      if (p.steps?.length) {
        say('Steps:');
        for (const s of p.steps) say(`  1. ${s.title} (${s.skill})`);
      }
      return;
    }
    if (sub === 'export') {
      return say(JSON.stringify(exportPack(need(arg, 'pack id')), null, 2));
    }
    if (sub === 'import') {
      const saved = importPack(need(arg, 'pack JSON file'));
      return say(`Imported pack: ${saved.id} (${saved.members.length} skills)`);
    }
    if (sub === 'delete') {
      if (!deletePack(need(arg, 'pack id'))) throw new Error(`pack not found: ${arg}`);
      return say(`Deleted pack: ${arg}`);
    }
    throw new Error(`unknown pack subcommand: ${sub}`);
  },
  async sync(args) {
    if (args.some((arg, i) => arg === '--dir' && args[i + 1]?.startsWith('--'))) throw new Error('missing value for --dir');
    const dir = takeFlag(args, '--dir').at(-1) || process.cwd();
    const clean = args.includes('--clean');
    const force = args.includes('--force');
    const extra = stripFlags(args, ['--dir'], ['--clean', '--force']);
    if (extra.length) throw new Error('unexpected argument: ' + extra[0] + '. Use --dir <path> to select a project.');
    const res = await syncProject(dir, { clean, force, useSkill: maze.use, getSkill: maze.getSkill });
    if (clean) return say(`Removed ${res.removed.length} Maze-managed skill folders.`);
    say(`Synced ${res.synced.length} skills into .agents/skills/ and .claude/skills/`);
    for (const s of res.skipped) say(`  skipped ${s.id}: ${s.reason}`);
  },
  async jobs(args) {
    const asJson = args.includes('--json');
    const [sub = 'list', id] = stripFlags(args, [], ['--json']);
    const jobs = await import('../services/jobs.js');
    if (sub === 'list') {
      const list = jobs.listJobs();
      if (asJson) return say(JSON.stringify(list, null, 2));
      if (!list.length) return say('No build jobs yet.');
      for (const j of list) say(`${j.id}  ${j.status.padEnd(11)}  ${j.field.padEnd(9)}  ${short(j.topic)}`);
      return;
    }
    if (sub === 'show') {
      const job = jobs.getJob(need(id, 'job id'));
      if (!job) throw new Error(`no such job: ${id}`);
      return say(JSON.stringify(job, null, 2));
    }
    if (sub === 'cancel') {
      if (!await jobs.requestJobCancellation(need(id, 'job id'))) throw new Error(`job is not running: ${id}`);
      return say(`Cancelled job ${id}`);
    }
    throw new Error(`unknown jobs subcommand: ${sub}`);
  },
  help: () => say(HELP),
  version: () => say(PKG_VERSION),
  async start(args) {
    const uiMod = await import('../ui.js');
    uiMod.parseDashboardArgs(args);
    const installMod = await import('../install.js');
    await installMod.main(['init']);
    await commands.doctor([]);
    return uiMod.main(args);
  },
};

export async function main([rawCmd = 'help', ...args]) {
  let command = rawCmd;
  if (command === '--version' || command === '-v') return say(PKG_VERSION);
  if (command === '--help' || command === '-h') return say(HELP);
  if (args.includes('--help') || args.includes('-h')) {
    return say(CMD_HELP[command] || HELP);
  }
  if (Object.hasOwn(commands, command)) return commands[command](args);
  if (!Object.hasOwn(MODULES, command)) throw new Error(`unknown command: ${command}; see "maze help"`);
  const mod = await import(new URL(`../${MODULES[command]}.js`, import.meta.url));
  if (command === 'serve') return mod.serveHttp(args);
  if (MODULES[command] === 'install') return mod.main([command, ...args]);
  return mod.main(args);
}
