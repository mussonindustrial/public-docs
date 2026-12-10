import type { WorkspacePackage } from './workspace-packages.ts'
import type { Change } from './types.ts'

const versionBumpOnly = /^version bump\.?$/i

export function resolveChanges(
  packages: Map<string, WorkspacePackage>,
  packageName: string,
  version: string,
): Change[] {
  const changes = collectChanges(packages, packageName, version, new Set())
  return dedupeChanges(changes.filter((change) => !versionBumpOnly.test(change.markdown)))
}

function collectChanges(
  packages: Map<string, WorkspacePackage>,
  packageName: string,
  version: string,
  visited: Set<string>,
): Change[] {
  const key = `${packageName}@${version}`
  const changelogVersion = packages.get(packageName)?.changelog.get(version)
  if (visited.has(key) || !changelogVersion) return []
  visited.add(key)

  const dependencyCommits = new Set(changelogVersion.dependencyCommits)
  const dependencyChanges = changelogVersion.dependencies.flatMap((dependency) =>
    collectChanges(packages, dependency.name, dependency.version, visited)
      .filter((change) => change.commit !== null && dependencyCommits.has(change.commit))
      .map((change) => ({ ...change, via: change.via ?? dependency.name })),
  )
  return [...changelogVersion.changes, ...dependencyChanges]
}

function dedupeChanges(changes: Change[]) {
  const seen = new Set<string>()
  return changes.filter((change) => {
    const key = `${change.commit}|${change.markdown}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
