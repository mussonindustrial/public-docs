import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { DocSet } from '../docs/types.ts'
import type { ModuleReference } from './types.ts'

export const localReferencePath = (worktree: string, docSet: DocSet) =>
  join(worktree, 'modules', docSet.id, 'build', 'reference', 'reference.json')

export function readLocalReference(worktree: string, docSet: DocSet): ModuleReference | null {
  const path = localReferencePath(worktree, docSet)
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null
}
