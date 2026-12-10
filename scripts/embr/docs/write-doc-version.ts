import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pinCrossLinksToLine } from './cross-links.ts'
import type { DocSource } from './doc-sources.ts'
import type { DocSet, DocVersion } from './types.ts'

export function writeDocVersion(
  source: DocSource,
  docSet: DocSet,
  version: DocVersion,
  targetDirectory: string,
  docSetIds: string[],
) {
  rmSync(targetDirectory, { recursive: true, force: true })
  const paths = source.listFiles(docSet.sourceDirectory)
  const files = source.readFiles(paths.map((path) => `${docSet.sourceDirectory}/${path}`))
  for (const path of paths) {
    const content = files.get(`${docSet.sourceDirectory}/${path}`)
    if (!content) continue
    const target = join(targetDirectory, path)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, pinCrossLinksToLine(path, content, version.line, docSetIds))
  }
}
