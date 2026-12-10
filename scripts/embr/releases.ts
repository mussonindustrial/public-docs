import type { GitHubRelease } from './github.ts'
import type { ModuleSnapshot } from './modules.ts'
import { identifyShippedModule, parseShippedModules, toModuleDownload } from './shipped-modules.ts'
import type { ModuleSummary, Release, ReleasedModule, ReleaseTag } from './types.ts'

export function readRelease(
  tag: ReleaseTag,
  githubRelease: GitHubRelease,
  taggedModules: ModuleSnapshot[],
  knownModules: ModuleSummary[],
): Release {
  const modules = parseShippedModules(githubRelease.assets).map(
    (shipped): ReleasedModule => ({
      ...identifyShippedModule(shipped, knownModules),
      version: shipped.version,
      download: toModuleDownload(shipped.asset),
    }),
  )
  return {
    ...tag,
    publishedAt: githubRelease.published_at,
    tagMatchesShippedModules: tagMatchesShippedModules(taggedModules, modules),
    modules,
  }
}

function tagMatchesShippedModules(taggedModules: ModuleSnapshot[], shippedModules: ReleasedModule[]) {
  return (
    taggedModules.length === shippedModules.length &&
    shippedModules.every((shipped) =>
      taggedModules.some((tagged) => tagged.id === shipped.id && tagged.version === shipped.version),
    )
  )
}
