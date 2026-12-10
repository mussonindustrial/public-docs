import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { buildCatalog } from './catalog.ts'
import { listDocSets } from './docs/doc-sets.ts'
import { generateDocs } from './docs/generate-docs.ts'
import { collectPreviewSources, type LocalEmbr } from './docs/preview-sources.ts'
import { writeRedirects } from './docs/redirects.ts'
import { prepareEmbrRepository } from './embr-repository.ts'
import { createGit } from './git.ts'
import { fetchGitHubReleases } from './github.ts'
import { writeReferences } from './reference/write-references.ts'

export type SiteOptions = {
  token: string | undefined
  previewRefs: Map<string, string>
  localEmbr: LocalEmbr | null
}

export type GeneratedSite = Awaited<ReturnType<typeof generateSite>>

const githubRepository = 'mussonindustrial/embr'
export const siteDirectory = resolve('.')
const outputDirectory = resolve('generated/embr')
const staticDirectory = resolve('generated/static')

export async function generateSite({ token, previewRefs, localEmbr }: SiteOptions) {
  const git = createGit(prepareEmbrRepository())
  const catalog = buildCatalog(git, await fetchGitHubReleases(githubRepository, token))
  const previewSources = collectPreviewSources(git, catalog, previewRefs, localEmbr)
  const docSets = generateDocs(git, catalog, siteDirectory, previewSources)
  const referenceSources = { catalog, token, previewSources }
  await writeReferences(referenceSources, docSets, siteDirectory)

  mkdirSync(outputDirectory, { recursive: true })
  writeFileSync(join(outputDirectory, 'catalog.json'), JSON.stringify(catalog, null, 2))
  writeFileSync(join(outputDirectory, 'docs.json'), JSON.stringify(docSets, null, 2))
  mkdirSync(staticDirectory, { recursive: true })
  writeRedirects(docSets, staticDirectory)

  console.log(`Wrote ${catalog.releases.length} releases and ${catalog.moduleVersions.length} module versions`)
  for (const docSet of docSets) {
    console.log(`Docs for ${docSet.name}: ${docSet.versions.map((version) => version.label).join(', ')}`)
  }
  return { git, docSets, previewSources, referenceSources, docSetIds: listDocSets(catalog).map((docSet) => docSet.id) }
}
