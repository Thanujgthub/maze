// Safe before/after report generator (HTML, JSON, and optional PNG via headless browser).
// Never passes Office/binary files or untrusted remote URLs from MCP into Chromium.
import { execFile } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const WIDTH = 1600;
const IMAGE = /\.(png|jpe?g|gif|webp|avif|bmp|svg)$/i;
const VIDEO = /\.(mp4|webm|mov|mkv|avi|m4v)$/i;
const HTML = /\.html?$/i;
const URL_RE = /^https?:\/\//i;
const DOC_BINARY = /\.(pptx?|docx?|xlsx?|pdf|zip|blend|fbx|glb|gltf)$/i;

export function findBrowser() {
  const env = process.env.MAZE_BROWSER;
  if (env) return statSync(env, { throwIfNoEntry: false })?.isFile() ? env : null;
  let paths;
  if (process.platform === 'win32') {
    const roots = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean);
    paths = [
      ['Microsoft', 'Edge', 'Application', 'msedge.exe'],
      ['Google', 'Chrome', 'Application', 'chrome.exe'],
      ['Chromium', 'Application', 'chrome.exe'],
      ['BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe'],
    ].flatMap((p) => roots.map((r) => join(r, ...p)));
  } else if (process.platform === 'darwin') {
    paths = ['Microsoft Edge', 'Google Chrome', 'Chromium', 'Brave Browser'].flatMap((n) => [
      `/Applications/${n}.app/Contents/MacOS/${n}`,
      `${process.env.HOME || ''}/Applications/${n}.app/Contents/MacOS/${n}`,
    ]);
  } else {
    paths = ['microsoft-edge', 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'brave-browser']
      .flatMap((n) => [`/usr/bin/${n}`, `/usr/local/bin/${n}`])
      .concat('/snap/bin/chromium');
  }
  return paths.find((p) => p && statSync(p, { throwIfNoEntry: false })?.isFile()) ?? null;
}

function run(cmd, args) {
  return new Promise((done) => {
    try {
      execFile(
        cmd,
        args,
        { timeout: 60_000, killSignal: 'SIGKILL', maxBuffer: 64 << 20, windowsHide: true },
        (err, stdout) => done({ ok: !err, stdout: String(stdout || '') }),
      );
    } catch {
      done({ ok: false, stdout: '' });
    }
  });
}

async function browse(browser, args) {
  const profile = await mkdtemp(join(tmpdir(), 'maze-browser-'));
  const linuxFlags = process.platform === 'linux' ? ['--no-sandbox', '--disable-dev-shm-usage'] : [];
  try {
    return await run(browser, [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--no-first-run',
      ...linuxFlags,
      `--user-data-dir=${profile}`,
      ...args,
    ]);
  } finally {
    await rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }).catch(() => {});
  }
}

export async function screenshot(input, outPng, { width = 1280, height = 800, allowRemoteUrl = false } = {}) {
  const browser = findBrowser();
  const isUrl = URL_RE.test(input);
  if (isUrl && !allowRemoteUrl) return false;
  if (!browser || (!isUrl && !existsSync(input))) return false;
  if (!isUrl && DOC_BINARY.test(input)) return false;
  const out = resolve(outPng);
  await rm(out, { force: true });
  await browse(browser, [
    `--screenshot=${out}`,
    `--window-size=${width},${height}`,
    '--virtual-time-budget=8000',
    isUrl ? input : pathToFileURL(resolve(input)).href,
  ]);
  return existsSync(out);
}

export async function frame(videoPath, outPng) {
  if (!existsSync(videoPath)) return false;
  const video = resolve(videoPath);
  const out = resolve(outPng);
  await rm(out, { force: true });
  const probe = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]);
  const duration = Number.parseFloat(probe.stdout);
  for (const at of [duration > 0 ? duration / 2 : 1, 0]) {
    await run('ffmpeg', ['-v', 'error', '-y', '-ss', String(at), '-i', video, '-frames:v', '1', out]);
    if (existsSync(out)) return true;
  }
  return false;
}

async function artifact(input, side, outDir, { allowRemoteUrl = false } = {}) {
  if (!input) return { note: 'Not provided' };
  const isUrl = URL_RE.test(input);
  if (/^file:\/\//i.test(input)) return { note: 'file:// URLs are not rendered' };
  if (isUrl && !allowRemoteUrl) return { note: 'Remote URLs are disabled for reports' };
  if (!isUrl && !existsSync(input)) return { note: 'File not found' };
  if (!isUrl && DOC_BINARY.test(input)) return { note: `Document deliverable: ${basename(input)}` };
  if (!isUrl && IMAGE.test(input)) {
    const file = side + extname(input).toLowerCase();
    const dest = join(outDir, file);
    if (resolve(input) !== resolve(dest)) await copyFile(input, dest);
    return { file };
  }
  if (!isUrl && !VIDEO.test(input) && !HTML.test(input)) {
    return { note: `Text/code deliverable: ${basename(input)}` };
  }
  const file = `${side}.png`;
  const ok = !isUrl && VIDEO.test(input)
    ? await frame(input, join(outDir, file))
    : await screenshot(input, join(outDir, file), { allowRemoteUrl });
  return ok ? { file } : { note: 'Preview could not be captured' };
}

const round = (n) => Math.round(n * 100) / 100;
const signed = (n) => (round(n) > 0 ? '+' : round(n) < 0 ? '\u2212' : '\u00b1') + Math.abs(round(n));
const scored = (r) => Number.isFinite(r.before) && Number.isFinite(r.after);
const show = (v) => (v === undefined || v === null || v === '' ? '\u2013' : String(Number.isFinite(v) ? round(v) : v));
const change = (r) => (scored(r) ? signed(r.after - r.before) : '\u2013');

function totals(rows) {
  const counted = rows.filter(scored);
  if (!counted.length) return { verdict: 'unscored', delta: null };
  const before = counted.reduce((s, r) => s + r.before, 0);
  const after = counted.reduce((s, r) => s + r.after, 0);
  const pct = before ? ((after - before) / Math.abs(before)) * 100 : after ? null : 0;
  const verdict = pct !== null && Math.abs(pct) <= 2 ? 'same' : after > before ? 'better' : 'worse';
  let delta = pct === null ? null : Math.round(pct * 10) / 10;
  // A change outside the tie band must remain distinguishable from a tie.
  if (Math.abs(delta) === 2 && Math.abs(pct) > 2) delta = Math.abs(round(pct)) > 2 ? round(pct) : pct;
  return { verdict, delta, before, after, count: counted.length };
}

const LABEL = { better: 'Better', same: 'Same', worse: 'Worse', unscored: 'Not scored' };

function sentence({ verdict, delta, before, after }) {
  if (verdict === 'unscored') return 'No numeric metrics were provided, so this report gives no score.';
  const sum = `total ${round(before)} without skills, ${round(after)} with Maze skills`;
  const pct = delta === null ? '' : ` by ${Math.abs(delta)}%`;
  if (verdict === 'better') return `The result with Maze skills scored higher${pct}: ${sum}.`;
  if (verdict === 'worse') return `The result with Maze skills scored lower${pct}: ${sum}.`;
  return `No meaningful difference (within 2%): ${sum}.`;
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{background:#f6f6f7}
body{width:${WIDTH}px;padding:72px 64px;color:#16181d;font:18px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;overflow-wrap:anywhere}
.eyebrow{color:#1d4ed8;font-size:14px;font-weight:600;letter-spacing:.08em;text-transform:uppercase}
h1{font-size:44px;line-height:1.15;letter-spacing:-.02em;margin-top:8px}
.task{color:#4a4f59;font-size:20px;max-width:1100px;margin-top:16px;white-space:pre-wrap}
.verdict{display:flex;align-items:center;gap:24px;margin-top:40px;padding:20px 28px;background:#fff;border:1px solid #dcdee3;border-radius:10px;font-size:20px}
.verdict b{flex:none;font-size:28px;letter-spacing:-.01em;padding-right:24px;border-right:1px solid #dcdee3}
.verdict.better b{color:#1d4ed8}
.panes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:32px;margin-top:40px}
figcaption{font-size:20px;font-weight:600;padding-bottom:12px;border-bottom:3px solid #b9bcc4;margin-bottom:16px}
figure+figure figcaption{border-color:#1d4ed8}
.shot{height:450px;background:#e6e7ea;border:1px solid #dcdee3;border-radius:8px;overflow:hidden;display:flex;align-items:center;justify-content:center;color:#4a4f59}
.shot img{width:100%;height:100%;object-fit:contain}
h2{font-size:24px;letter-spacing:-.01em;margin:56px 0 16px}
h2 span{color:#4a4f59;font-size:16px;font-weight:400;margin-left:12px}
table{width:100%;border-collapse:collapse;table-layout:fixed;background:#fff;border:1px solid #dcdee3;font-variant-numeric:tabular-nums}
th,td{padding:16px 24px;text-align:right;border-bottom:1px solid #e6e7ea;vertical-align:top}
th:first-child{text-align:left;width:46%}
thead th{color:#4a4f59;font-size:14px;font-weight:600;letter-spacing:.04em;text-transform:uppercase}
tbody th{font-weight:500}
small{display:block;color:#4a4f59;font-size:15px;font-weight:400}
tfoot th,tfoot td{font-weight:700;border-top:2px solid #16181d}
ul{list-style:none;border-top:1px solid #dcdee3}
li{display:grid;grid-template-columns:320px minmax(0,1fr);gap:32px;padding:16px 0;border-bottom:1px solid #dcdee3}
li span{color:#4a4f59}
`;

function page({ title, task, result, panes, rows, skills }) {
  const figure = (label, side) =>
    `<figure><figcaption>${label}</figcaption><div class="shot">${side.file ? `<img src="${side.file}" alt="Result ${label.toLowerCase()}">` : esc(side.note)}</div></figure>`;
  const table = rows.length
    ? `<h2>Metrics<span>Higher is better</span></h2>
<table><thead><tr><th scope="col">Metric</th><th scope="col">Without skills</th><th scope="col">With skills</th><th scope="col">Change</th></tr></thead>
<tbody>${rows.map((r) => `<tr><th scope="row">${esc(r.metric)}${r.note ? `<small>${esc(r.note)}</small>` : ''}</th><td>${esc(show(r.before))}</td><td>${esc(show(r.after))}</td><td>${change(r)}</td></tr>`).join('\n')}</tbody>
${result.count ? `<tfoot><tr><th scope="row">Total${result.count < rows.length ? '<small>Rows with two numbers only</small>' : ''}</th><td>${round(result.before)}</td><td>${round(result.after)}</td><td>${signed(result.after - result.before)}</td></tr></tfoot>` : ''}</table>`
    : '';
  const used = skills.length
    ? `<h2>Skills provided to the Maze side</h2>
<ul>${skills.map((s) => `<li><b>${esc(s.name)}</b><span>${esc(s.why)}</span></li>`).join('\n')}</ul>`
    : '';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=${WIDTH}"><title>${esc(title)}</title><style>${CSS}</style></head>
<body>
<p class="eyebrow">Maze before and after report</p>
<h1>${esc(title)}</h1>
${task && task !== title ? `<p class="task">${esc(task)}</p>` : ''}
<p class="verdict ${result.verdict}"><b>${LABEL[result.verdict]}</b><span>${sentence(result)}</span></p>
${panes ? `<div class="panes">${figure('Without skills', panes[0])}${figure('With Maze skills', panes[1])}</div>` : ''}
${table}
${used}
<script>addEventListener('load',()=>{const d=document.documentElement.dataset;d.height=Math.ceil(document.body.getBoundingClientRect().height)})</script>
</body></html>
`;
}

async function capture(html, png) {
  const browser = findBrowser();
  if (!browser) return false;
  const { stdout } = await browse(browser, [`--window-size=${WIDTH},1000`, '--dump-dom', pathToFileURL(html).href]);
  const height = Number(stdout.match(/data-height="(\d+)"/)?.[1]);
  return height ? screenshot(html, png, { width: WIDTH, height }) : false;
}

function markdownTable(rows, result) {
  const cell = (v) => String(v ?? '').replace(/\s+/g, ' ').replace(/\|/g, '\\|').replace(/</g, '&lt;');
  const line = (...c) => `| ${c.map(cell).join(' | ')} |`;
  return [
    line('Metric', 'Without skills', 'With skills', 'Change'),
    '| --- | ---: | ---: | ---: |',
    ...rows.map((r) => line(r.metric, show(r.before), show(r.after), change(r))),
    ...(result.count ? [line('Total', round(result.before), round(result.after), signed(result.after - result.before))] : []),
    '',
    `Verdict: ${LABEL[result.verdict]}. ${sentence(result)}`,
  ].join('\n');
}

export async function report({ title = 'Before and after', outDir, task, before, after, rows, skills, allowRemoteUrl = false } = {}) {
  if (!outDir) throw new Error('report: outDir is required');
  const dir = resolve(outDir);
  await mkdir(dir, { recursive: true });
  const list = (Array.isArray(rows) ? rows : []).filter((r) => r && typeof r === 'object');
  const used = (Array.isArray(skills) ? skills : []).filter(Boolean).map((s) => (typeof s === 'string' ? { name: s } : { name: s.name || s.id, why: s.why }));
  const panes = before || after
    ? [await artifact(before, 'before', dir, { allowRemoteUrl }), await artifact(after, 'after', dir, { allowRemoteUrl })]
    : null;
  const result = totals(list);

  const html = join(dir, 'report.html');
  await writeFile(html, page({ title, task, result, panes, rows: list, skills: used }));
  const png = join(dir, 'report.png');
  await rm(png, { force: true });
  const shot = await capture(html, png);

  const jsonPath = join(dir, 'report.json');
  const payload = {
    title,
    task: task || '',
    verdict: result.verdict,
    delta: result.delta,
    beforeTotal: result.before ?? null,
    afterTotal: result.after ?? null,
    rows: list,
    skills: used,
    beforeImage: panes?.[0]?.file ? join(dir, panes[0].file) : null,
    afterImage: panes?.[1]?.file ? join(dir, panes[1].file) : null,
  };
  await writeFile(jsonPath, JSON.stringify(payload, null, 2) + '\n');

  const markdown = list.length
    ? markdownTable(list, result)
    : `${String(title).replace(/\s+/g, ' ').replace(/</g, '&lt;')}: ${LABEL[result.verdict].toLowerCase()}. Report: ${html}`;
  return {
    html,
    json: jsonPath,
    png: shot ? png : null,
    beforeImage: payload.beforeImage,
    afterImage: payload.afterImage,
    rows: list,
    markdown,
    verdict: result.verdict,
    delta: result.delta,
  };
}

export async function main(argv) {
  const string = { type: 'string' };
  const { values } = parseArgs({ args: argv, options: { title: string, task: string, before: string, after: string, rows: string, out: string } });
  let rows;
  if (values.rows) {
    rows = JSON.parse(await readFile(values.rows, 'utf8'));
    if (!Array.isArray(rows)) throw new Error('--rows must be a JSON array of { metric, before, after, note }');
  }
  const res = await report({ ...values, rows, outDir: values.out ?? 'maze-report', allowRemoteUrl: true });
  console.log(`${res.markdown}\n\nReport: ${res.html}\nImage:  ${res.png ?? 'not created (no browser found or it failed)'}`);
}
