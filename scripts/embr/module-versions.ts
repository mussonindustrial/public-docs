import { resolveChanges } from './change-resolution.ts'
import type { Git } from './git.ts'
import type { Change, ModuleVersion, Release } from './types.ts'
import { findModulePackage, readWorkspacePackages } from './workspace-packages.ts'

export function collectModuleVersions(git: Git, releasesOldestFirst: Release[]): ModuleVersion[] {
  const versions = new Map<string, ModuleVersion>()
  for (const release of releasesOldestFirst) {
    for (const module of release.modules) {
      const key = moduleVersionKey(module.id, release.line, module.version)
      const existing = versions.get(key)
      if (existing) {
        existing.releasedOn.push(release.date)
        continue
      }
      versions.set(key, {
        moduleId: module.id,
        line: release.line,
        version: module.version,
        firstReleasedOn: release.date,
        releasedOn: [release.date],
        changes: [],
      })
    }
  }

  const changes = readChangesFromTrustedTags(git, releasesOldestFirst)
  for (const [key, version] of versions) version.changes = changes.get(key) ?? []
  return [...versions.values()].reverse()
}

function readChangesFromTrustedTags(git: Git, releasesOldestFirst: Release[]) {
  const changes = new Map<string, Change[]>()
  for (const release of releasesOldestFirst.filter((release) => release.tagMatchesShippedModules)) {
    const packages = readWorkspacePackages(git, release.name)
    for (const module of release.modules) {
      const modulePackage = findModulePackage(packages, module.id)
      if (!modulePackage) continue
      for (const version of modulePackage.changelog.keys()) {
        changes.set(
          moduleVersionKey(module.id, release.line, version),
          resolveChanges(packages, modulePackage.name, version),
        )
      }
    }
  }
  return changes
}

const moduleVersionKey = (moduleId: string, line: string, version: string) =>
  `${moduleId}|${line}|${version}`
