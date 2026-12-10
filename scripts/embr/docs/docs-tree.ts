import type { Git } from '../git.ts'
import type { DocSet } from './types.ts'

const docsIndexFiles = ['index.mdx', 'index.md']

export function readDocsTreeHash(git: Git, ref: string, docSet: DocSet): string | null {
  const indexPaths = docsIndexFiles.map((file) => `${docSet.sourceDirectory}/${file}`)
  const hasIndex = git.run('ls-tree', '--name-only', ref, '--', ...indexPaths).trim().length > 0
  return hasIndex ? git.run('rev-parse', `${ref}:${docSet.sourceDirectory}`).trim() : null
}
