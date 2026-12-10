import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { buildCatalog } from './catalog.ts'
import { createGit } from './git.ts'
import { fetchGitHubReleases } from './github.ts'

const embrRepository = resolve(process.env.EMBR_REPOSITORY ?? '../embr')
const githubRepository = 'mussonindustrial/embr'
const catalogPath = resolve('generated/embr/catalog.json')

const git = createGit(embrRepository)
const githubReleases = await fetchGitHubReleases(githubRepository, process.env.GITHUB_TOKEN)
const catalog = buildCatalog(git, githubReleases)

mkdirSync(dirname(catalogPath), { recursive: true })
writeFileSync(catalogPath, JSON.stringify(catalog, null, 2))

console.log(
  `Wrote ${catalog.releases.length} releases and ${catalog.moduleVersions.length} module versions to ${catalogPath}`,
)
