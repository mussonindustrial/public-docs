import type { Git } from '../git.ts'
import type { Catalog, Release } from '../types.ts'
import { coreDocSet } from './doc-sets.ts'
import type { DocSet, DocVersion } from './types.ts'

export function selectDocVersions(
  git: Git,
  catalog: Catalog,
  docSet: DocSet,
  previewRefs: Map<string, string>,
): DocVersion[] {
  return catalog.lines.flatMap((line) => {
    const previewRef = previewRefs.get(line)
    const version = previewRef
      ? previewVersion(git, docSet, line, previewRef)
      : releasedVersion(catalog, docSet, line)
    return version && hasDocs(git, version.sourceRef, docSet) ? [version] : []
  })
}

function releasedVersion(catalog: Catalog, docSet: DocSet, line: string): DocVersion | null {
  const release = catalog.releases.find(
    (candidate) => candidate.line === line && candidate.tagMatchesShippedModules,
  )
  if (!release) return null
  return {
    line,
    label: `Ignition ${line} (${releasedLabel(release, docSet)})`,
    sourceRef: release.name,
    editBranch: `${line}/main`,
    preview: false,
  }
}

function previewVersion(git: Git, docSet: DocSet, line: string, ref: string): DocVersion {
  const packageSpec = `${ref}:modules/${docSet.id}/package.json`
  const packageJson = git.readFiles([packageSpec]).get(packageSpec)
  const versionNote = packageJson ? `${JSON.parse(packageJson).version} preview` : 'preview'
  return {
    line,
    label: `Ignition ${line} (${versionNote})`,
    sourceRef: ref,
    editBranch: ref,
    preview: true,
  }
}

function releasedLabel(release: Release, docSet: DocSet) {
  if (docSet.id === coreDocSet.id) return release.date
  return release.modules.find((module) => module.id === docSet.id)?.version ?? release.date
}

const docsIndexFiles = ['index.mdx', 'index.md']

function hasDocs(git: Git, ref: string, docSet: DocSet) {
  const indexPaths = docsIndexFiles.map((file) => `${docSet.sourceDirectory}/${file}`)
  return git.run('ls-tree', '--name-only', ref, '--', ...indexPaths).trim().length > 0
}
