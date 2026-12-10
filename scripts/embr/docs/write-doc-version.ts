import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { Git } from '../git.ts'
import { pinCrossLinksToLine } from './cross-links.ts'
import type { DocSet, DocVersion } from './types.ts'

export function writeDocVersion(
  git: Git,
  docSet: DocSet,
  version: DocVersion,
  targetDirectory: string,
  docSetIds: string[],
) {
  const prefix = `${docSet.sourceDirectory}/`
  const paths = git
    .run('ls-tree', '-r', '--name-only', version.sourceRef, prefix)
    .split('\n')
    .filter(Boolean)
  const blobs = git.readBlobs(paths.map((path) => `${version.sourceRef}:${path}`))
  for (const path of paths) {
    const relativePath = path.slice(prefix.length)
    const target = join(targetDirectory, relativePath)
    const content = blobs.get(`${version.sourceRef}:${path}`)!
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, pinCrossLinksToLine(relativePath, content, version.line, docSetIds))
  }
}
