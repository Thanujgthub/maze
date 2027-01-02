import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const policy = createHash('sha256');
const sources = readdirSync(join(root, 'src'), { recursive: true })
  .filter(path => path.endsWith('.js')).sort().map(path => join('src', path));
for (const path of [...sources, 'scripts/trial-loads.js', 'package-lock.json']) {
  policy.update(path).update(readFileSync(join(root, path)));
}
const revision = policy.digest('hex');

export function trialKey(skill, version = revision) {
  return createHash('sha256').update(JSON.stringify([version, skill])).digest('hex');
}
