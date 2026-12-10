import type { Git } from './git.ts'
import type { GitHubRelease } from './github.ts'
import { collectModuleVersions } from './module-versions.ts'
import { readModulesAt, type ModuleSnapshot } from './modules.ts'
import { readRelease } from './releases.ts'
import { compareNumerically, listReleaseTags } from './tags.ts'
import type { Catalog, ModuleSummary } from './types.ts'

export function buildCatalog(git: Git, githubReleases: Map<string, GitHubRelease>): Catalog {
  const tags = listReleaseTags(git)
  const taggedModules = new Map(tags.map((tag) => [tag.name, readModulesAt(git, tag.name)]))
  const knownModules = summarizeModules([...taggedModules.values()])
  const releasesOldestFirst = tags.flatMap((tag) => {
    const githubRelease = githubReleases.get(tag.name)
    if (!githubRelease) return []
    return [readRelease(tag, githubRelease, taggedModules.get(tag.name)!, knownModules)]
  })
  return {
    lines: [...new Set(releasesOldestFirst.map((release) => release.line))]
      .sort(compareNumerically)
      .reverse(),
    modules: knownModules,
    releases: [...releasesOldestFirst].reverse(),
    moduleVersions: collectModuleVersions(git, releasesOldestFirst),
  }
}

function summarizeModules(snapshotsOldestFirst: ModuleSnapshot[][]): ModuleSummary[] {
  const modules = new Map<string, ModuleSummary>()
  for (const snapshot of snapshotsOldestFirst) {
    for (const { id, name } of snapshot) modules.set(id, { id, name })
  }
  return [...modules.values()].sort((a, b) => a.name.localeCompare(b.name))
}
