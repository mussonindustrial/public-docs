import type { Git } from '../git.ts'
import type { DocSource } from './doc-sources.ts'
import type { DocSet } from './types.ts'

const docsIndexFiles = ['index.mdx', 'index.md']

export function readDocsTreeHash(git: Git, ref: string, docSet: DocSet): string | null {
  const indexPaths = docsIndexFiles.map((file) => `${docSet.sourceDirectory}/${file}`)
  const hasIndex = git.run('ls-tree', '--name-only', ref, '--', ...indexPaths).trim().length > 0
  return hasIndex ? git.run('rev-parse', `${ref}:${docSet.sourceDirectory}`).trim() : null
}

export function hasDocs(source: DocSource, docSet: DocSet) {
  const indexPaths = docsIndexFiles.map((file) => `${docSet.sourceDirectory}/${file}`)
  return [...source.readFiles(indexPaths).values()].some((content) => content !== null)
}

export function readModuleVersion(source: DocSource, docSet: DocSet): string | null {
  const packagePath = `modules/${docSet.id}/package.json`
  const packageJson = source.readFiles([packagePath]).get(packagePath)
  return packageJson ? JSON.parse(packageJson.toString('utf8')).version : null
}
