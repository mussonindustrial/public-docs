import { watch, watchFile, type Stats } from 'node:fs'
import { join } from 'node:path'
import { coreDocSet } from './docs/doc-sets.ts'
import { versionDirectory } from './docs/site-paths.ts'
import type { DocSetManifest, DocVersion } from './docs/types.ts'
import { writeDocVersion } from './docs/write-doc-version.ts'
import { siteDirectory, type GeneratedSite } from './generate-site.ts'
import { syncDirectory } from './sync-directory.ts'
import { localReferencePath } from './reference/local-reference.ts'
import { writeVersionReference } from './reference/write-references.ts'

const stagingDirectory = join(siteDirectory, 'generated/embr/staging')
const settleMilliseconds = 300
const referencePollMilliseconds = 1000

export function watchLocalEmbr(site: GeneratedSite) {
  for (const [line, source] of site.previewSources) {
    const worktree = source.worktree
    if (!worktree) continue
    for (const docSet of site.docSets) {
      const version = docSet.versions.find((candidate) => candidate.preview && candidate.line === line)
      if (!version) continue
      const rewrite = settled(() => rewriteVersion(site, docSet, version))
      watch(join(worktree, docSet.sourceDirectory), { recursive: true }, rewrite)
      if (docSet.id === coreDocSet.id) continue
      watchFile(localReferencePath(worktree, docSet), { interval: referencePollMilliseconds }, whenModified(rewrite))
    }
  }
}

async function rewriteVersion(site: GeneratedSite, docSet: DocSetManifest, version: DocVersion) {
  const source = site.previewSources.get(version.line)!
  const staging = join(stagingDirectory, docSet.pluginId, version.name)
  writeDocVersion(source, docSet, version, staging, site.docSetIds)
  await writeVersionReference(site.referenceSources, docSet, version, siteDirectory, staging)
  syncDirectory(staging, versionDirectory(siteDirectory, docSet, version))
  console.log(`Updated the ${docSet.name} ${version.label} docs`)
}

const whenModified = (action: () => void) => (current: Stats, previous: Stats) => {
  if (current.mtimeMs !== previous.mtimeMs) action()
}

function settled(action: () => Promise<void>) {
  let timer: NodeJS.Timeout | undefined
  return () => {
    clearTimeout(timer)
    timer = setTimeout(() => action().catch(console.error), settleMilliseconds)
  }
}
