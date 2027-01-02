import assert from 'node:assert/strict';
import test from 'node:test';
test('trial evidence expires after a hold, file change or policy update', async () => {
  const { trialKey } = await import('../scripts/trial-key.js');
  const skill = { id: 'a/b/c', flags: [], files: [{path:'a', size:10}] };
  const key = trialKey(skill, 'v1');
  assert.equal(key, trialKey(structuredClone(skill), 'v1'));
  assert.notEqual(key, trialKey(skill, 'v2'));
  assert.notEqual(key, trialKey({...skill, flags:['review-required']}, 'v1'));
  assert.notEqual(key, trialKey({...skill, files:[{path:'b',size:10}]}, 'v1'));
});
