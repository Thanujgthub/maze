import { trialKey } from './trial-key.js';
import { existsSync, mkdirSync, mkdtempSync, statSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadCatalog, use, peek, RISKS, getSkill, writeProject } from '../src/core.js';
import { syncProject } from '../src/services/sync.js';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const client = new Client({ name: 'maze-load-trial', version: '1' });
const home = mkdtempSync(join(tmpdir(), 'maze-live-'));
process.env.MAZE_HOME = home;
delete process.env.MAZE_CATALOG;
const target = new URL('../docs/sector-review/live-loads.json', import.meta.url);
const previous = process.argv.includes('--retry') && existsSync(target) ? JSON.parse(readFileSync(target)) : [];
const queue = [];
const results = [];
for (const skill of loadCatalog().skills) {
  const key = trialKey(skill);
  const prior = previous.find(r => r.trialKey === key && r.id === skill.id && r.sync === 'verified' && r.mcp === 'returned' && r.status === 'loaded' &&
    r.ref === skill.ref && r.files === skill.files.length && r.bytes === skill.size);
  if (prior) results.push(prior);
  else queue.push(skill);
}
async function worker() {
  while (queue.length) {
    const s = queue.shift();
    const row = { trialKey:trialKey(s), id:s.id, ref:s.ref, files:s.files.length, bytes:s.size };
    for (let attempt = 1; attempt <= 2; attempt++) {
      row.attempts = attempt;
      try {
        const loaded = await use(s.id);
        const preview = await peek(s.id);
        if (!preview.cached || preview.ref !== s.ref || !loaded.skillMd.trim()) throw Error('Cache or entry mismatch');
        for (const f of s.files) {
          if (statSync(join(loaded.dir,f.path)).size !== f.size) throw Error('Size mismatch ' + f.path);
        }
        if (readFileSync(join(loaded.dir,'SKILL.md'),'utf8') !== loaded.skillMd) throw Error('Entry mismatch');
        row.flags = loaded.flags;
        row.status = s.flags.includes('review-required') ? 'held' :
          loaded.flags.some(f => RISKS.includes(f)) ? 'review' : 'loaded';
        const response = await client.callTool({name:'maze_use', arguments:{id:s.id}});
        const body = response.content[0]?.text || '';
        if (response.isError || (row.status === 'held'
          ? !body.includes('held for safety review') || body.includes(loaded.skillMd)
          : !body.endsWith(loaded.skillMd))) throw Error('Unexpected MCP response');
        row.mcp = row.status === 'held' ? 'withheld' : 'returned';
        const project = mkdtempSync(join(home, 'project-'));
        try {
          writeProject(project, { skills: [s.id], pins: { [s.id]:s.ref } });
          const result = await syncProject(project, { getSkill, useSkill: use });
          if (row.status === 'held') {
            if (result.synced.length || !result.skipped[0]?.reason.includes('safety flags')) throw Error('Missing safety hold');
            row.sync = 'withheld';
          } else {
            const targets = result.synced[0]?.targets;
            if (targets?.length !== 2) throw Error(result.skipped[0]?.reason || 'Missing target');
            for (const path of targets) for (const f of s.files) {
              if (!readFileSync(join(project,path,f.path)).equals(readFileSync(join(loaded.dir,f.path)))) throw Error('Mirror mismatch');
            }
            if ((await syncProject(project,{clean:true})).removed.length !== 2) throw Error('Cleanup failed');
            row.sync = 'verified';
          }
        } finally {
          rmSync(project, {recursive:true,force:true});
        }
        delete row.error;
        break;
      } catch (e) {
        row.status = 'failed';
        row.error = e.message;
        if (attempt === 1) await delay(1000);
      }
    }
    results.push(row);
    if (results.length % 25 === 0 || row.status !== 'loaded') console.log(results.length,row.id,row.status,row.error || row.flags);
  }
}
try {
  await client.connect(new StdioClientTransport({
    command: process.execPath, args: [fileURLToPath(new URL('../bin/maze.js', import.meta.url)), 'mcp'],
    env: { MAZE_HOME: home }, cwd: home,
  }));
  await Promise.all(Array.from({length:4}, worker));
  results.sort((a,b)=>a.id.localeCompare(b.id));
  mkdirSync(new URL('.', target), { recursive:true });
  writeFileSync(target, JSON.stringify(results,null,2)+'\n');
  console.log('Total',results.length);
  if(results.some(r=>!['loaded','held'].includes(r.status)))process.exitCode=1;
} finally {
  await client.close();
  rmSync(home,{recursive:true,force:true});
}
