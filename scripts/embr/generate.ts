import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { buildCatalog } from './catalog.ts'
import { generateDocs } from './docs/generate-docs.ts'
import { parsePreviewRefs } from './docs/preview-refs.ts'
import { writeRedirects } from './docs/redirects.ts'
import { prepareEmbrRepository } from './embr-repository.ts'
import { createGit } from './git.ts'
import { fetchGitHubReleases } from './github.ts'
import { writeReferences } from './reference/write-references.ts'

const githubRepository = 'mussonindustrial/embr'
const siteDirectory = resolve('.')
const outputDirectory = resolve('generated/embr')
const staticDirectory = resolve('generated/static')

const git = createGit(prepareEmbrRepository())
const githubReleases = await fetchGitHubReleases(githubRepository, process.env.GITHUB_TOKEN)
const catalog = buildCatalog(git, githubReleases)
const docSets = generateDocs(git, catalog, siteDirectory, parsePreviewRefs(process.env.EMBR_DOCS_PREVIEW))
await writeReferences({ catalog, token: process.env.GITHUB_TOKEN }, docSets, siteDirectory)

mkdirSync(outputDirectory, { recursive: true })
writeFileSync(join(outputDirectory, 'catalog.json'), JSON.stringify(catalog, null, 2))
writeFileSync(join(outputDirectory, 'docs.json'), JSON.stringify(docSets, null, 2))
mkdirSync(staticDirectory, { recursive: true })
writeRedirects(docSets, staticDirectory)

console.log(`Wrote ${catalog.releases.length} releases and ${catalog.moduleVersions.length} module versions`)
for (const docSet of docSets) {
  console.log(`Docs for ${docSet.name}: ${docSet.versions.map((version) => version.label).join(', ')}`)
}
