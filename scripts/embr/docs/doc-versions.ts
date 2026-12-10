import type { Git } from '../git.ts'
import type { Catalog, Release } from '../types.ts'
import { coreDocSet } from './doc-sets.ts'
import type { DocSource } from './doc-sources.ts'
import { hasDocs, readDocsTreeHash, readModuleVersion } from './docs-tree.ts'
import type { PreviewSources } from './preview-sources.ts'
import type { DocSet, DocVersion } from './types.ts'
import { groupUnchangedSnapshots, type DocSnapshot, type DocSnapshotGroup } from './version-groups.ts'

type VersionGroup = DocSnapshotGroup & { preview: boolean }

export function selectDocVersions(
  git: Git,
  catalog: Catalog,
  docSet: DocSet,
  previewSources: PreviewSources,
): DocVersion[] {
  return catalog.lines.flatMap((line) => {
    const groups: VersionGroup[] = groupUnchangedSnapshots(releasedSnapshots(git, catalog, docSet, line)).map(
      (group) => ({ ...group, preview: false }),
    )
    const previewSource = previewSources.get(line)
    const preview = previewSource ? previewGroup(previewSource, docSet) : null
    if (preview) groups.push(preview)
    return groups.map((group, index) => toDocVersion(line, group, index === groups.length - 1)).reverse()
  })
}

function releasedSnapshots(git: Git, catalog: Catalog, docSet: DocSet, line: string): DocSnapshot[] {
  return catalog.releases
    .filter((release) => release.line === line && release.tagMatchesShippedModules)
    .reverse()
    .flatMap((release) => {
      const treeHash = readDocsTreeHash(git, release.name, docSet)
      return treeHash ? [{ ref: release.name, treeHash, version: releasedVersion(release, docSet) }] : []
    })
}

function previewGroup(source: DocSource, docSet: DocSet): VersionGroup | null {
  if (!hasDocs(source, docSet)) return null
  const version = readModuleVersion(source, docSet)
  return { ref: source.ref, versions: version ? [version] : [], preview: true }
}

function releasedVersion(release: Release, docSet: DocSet) {
  if (docSet.id === coreDocSet.id) return release.date
  return release.modules.find((module) => module.id === docSet.id)?.version ?? release.date
}

function toDocVersion(line: string, group: VersionGroup, latest: boolean): DocVersion {
  const range = versionRange(group.versions)
  return {
    name: latest ? line : `${line}-${group.versions[0]}`,
    path: latest ? line : `${line}/${group.versions[0]}`,
    line,
    label: group.preview ? previewLabel(range) : range!,
    moduleVersions: group.versions,
    sourceRef: group.ref,
    editBranch: group.preview ? group.ref : `${line}/main`,
    latest,
    preview: group.preview,
  }
}

function versionRange(versions: string[]) {
  const [first, last] = [versions[0], versions.at(-1)]
  if (!first) return null
  return first === last ? first : `${first} – ${last}`
}

const previewLabel = (range: string | null) => (range ? `${range} preview` : 'Preview')
