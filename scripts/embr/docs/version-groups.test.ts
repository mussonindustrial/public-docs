import assert from 'node:assert/strict'
import { test } from 'node:test'
import { groupUnchangedSnapshots } from './version-groups.ts'

test('releases with unchanged docs share one group that ends at the newest release', () => {
  const groups = groupUnchangedSnapshots([
    { ref: 'releases/8.3/1', treeHash: 'a', version: '0.14.0' },
    { ref: 'releases/8.3/2', treeHash: 'a', version: '0.14.1' },
    { ref: 'releases/8.3/3', treeHash: 'b', version: '0.15.0' },
  ])
  assert.deepEqual(groups, [
    { ref: 'releases/8.3/2', versions: ['0.14.0', '0.14.1'] },
    { ref: 'releases/8.3/3', versions: ['0.15.0'] },
  ])
})

test('a module version repeated across releases is listed once', () => {
  const groups = groupUnchangedSnapshots([
    { ref: 'releases/8.3/1', treeHash: 'a', version: '0.14.0' },
    { ref: 'releases/8.3/2', treeHash: 'a', version: '0.14.0' },
  ])
  assert.deepEqual(groups, [{ ref: 'releases/8.3/2', versions: ['0.14.0'] }])
})

test('docs that change back start a new group', () => {
  const groups = groupUnchangedSnapshots([
    { ref: 'r1', treeHash: 'a', version: '1.0.0' },
    { ref: 'r2', treeHash: 'b', version: '1.1.0' },
    { ref: 'r3', treeHash: 'a', version: '1.2.0' },
  ])
  assert.equal(groups.length, 3)
})
