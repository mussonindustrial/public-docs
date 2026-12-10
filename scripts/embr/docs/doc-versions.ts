import type { Git } from '../git.ts'
import type { Catalog, Release } from '../types.ts'
import { coreDocSet } from './doc-sets.ts'
import { readDocsTreeHash } from './docs-tree.ts'
import type { DocSet, DocVersion } from './types.ts'
import { groupUnchangedSnapshots, type DocSnapshot, type DocSnapshotGroup } from './version-groups.ts'

type VersionGroup = DocSnapshotGroup & { preview: boolean }

export function selectDocVersions(
  git: Git,
  catalog: Catalog,
  docSet: DocSet,
  previewRefs: Map<string, string>,
): DocVersion[] {
  return catalog.lines.flatMap((line) => {
    const groups: VersionGroup[] = groupUnchangedSnapshots(releasedSnapshots(git, catalog, docSet, line)).map(
      (group) => ({ ...group, preview: false }),
    )
    const previewRef = previewRefs.get(line)
    const preview = previewRef ? previewGroup(git, docSet, previewRef) : null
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

function previewGroup(git: Git, docSet: DocSet, ref: string): VersionGroup | null {
  if (!readDocsTreeHash(git, ref, docSet)) return null
  const packageSpec = `${ref}:modules/${docSet.id}/package.json`
  const packageJson = git.readFiles([packageSpec]).get(packageSpec)
  return { ref, versions: packageJson ? [JSON.parse(packageJson).version] : [], preview: true }
}

function releasedVersion(release: Release, docSet: DocSet) {
  if (docSet.id === coreDocSet.id) return release.date
  return release.modules.find((module) => module.id === docSet.id)?.version ?? release.date
}

function toDocVersion(line: string, group: VersionGroup, latest: boolean): DocVersion {
  const first = group.versions[0]
  const last = group.versions.at(-1)!
  const range = first === last ? first : `${first} â€“ ${last}`
  return {
    name: latest ? line : `${line}-${first}`,
    path: latest ? line : `${line}/${first}`,
    line,
    label: group.preview ? `${range} preview` : range,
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
