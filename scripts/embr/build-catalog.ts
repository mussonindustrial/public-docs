import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { buildCatalog } from './catalog.ts'
import { prepareEmbrRepository } from './embr-repository.ts'
import { createGit } from './git.ts'
import { fetchGitHubReleases } from './github.ts'

const githubRepository = 'mussonindustrial/embr'
const catalogPath = resolve('generated/embr/catalog.json')

const git = createGit(prepareEmbrRepository())
const githubReleases = await fetchGitHubReleases(githubRepository, process.env.GITHUB_TOKEN)
const catalog = buildCatalog(git, githubReleases)

mkdirSync(dirname(catalogPath), { recursive: true })
writeFileSync(catalogPath, JSON.stringify(catalog, null, 2))

console.log(
  `Wrote ${catalog.releases.length} releases and ${catalog.moduleVersions.length} module versions to ${catalogPath}`,
)
