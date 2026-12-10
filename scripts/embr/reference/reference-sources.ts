import { basename } from 'node:path'
import type { PreviewSources } from '../docs/preview-sources.ts'
import type { DocSetManifest, DocVersion } from '../docs/types.ts'
import { isFileForModule, parseModuleFileName } from '../shipped-modules.ts'
import type { Catalog, ModuleDownload } from '../types.ts'
import { findBranchArtifact } from './build-artifacts.ts'
import { downloadOnce } from './downloads.ts'
import { readLocalReference } from './local-reference.ts'
import { listModls, readModlReference } from './modl.ts'
import { cachedReference } from './reference-cache.ts'
import type { ModuleReference } from './types.ts'

export type ReferenceSources = {
  catalog: Catalog
  token: string | undefined
  previewSources: PreviewSources
}

export async function fetchModuleReference(
  sources: ReferenceSources,
  docSet: DocSetManifest,
  version: DocVersion,
): Promise<ModuleReference | null> {
  if (!version.preview) return releasedReference(releaseDownload(sources.catalog, version.sourceRef, docSet))
  const preview = await previewReference(sources, docSet, version)
  if (preview) return preview
  console.warn(`Using the last released ${docSet.name} reference for ${version.label}`)
  return releasedReference(latestLineDownload(sources.catalog, version.line, docSet))
}

async function previewReference(sources: ReferenceSources, docSet: DocSetManifest, version: DocVersion) {
  const worktree = sources.previewSources.get(version.line)?.worktree
  const local = worktree ? readLocalReference(worktree, docSet) : null
  if (local) return local
  if (!sources.token) {
    console.warn(`Skipping the ${docSet.name} build reference for ${version.label}: previews need GITHUB_TOKEN`)
    return null
  }
  return artifactReference(version.sourceRef, sources.token, docSet)
}

async function artifactReference(branch: string, token: string, docSet: DocSetManifest) {
  const artifact = await findBranchArtifact(branch, token)
  if (!artifact) return null
  return cachedReference(`artifact:${artifact.id}:${docSet.id}`, async () => {
    const modls = listModls(await downloadOnce(artifact.archive_download_url, token))
    const modl = [...modls].find(([path]) => isModlFor(path, docSet))?.[1]
    return modl ? readModlReference(modl) : null
  })
}

function releasedReference(download: ModuleDownload | undefined) {
  if (!download) return Promise.resolve(null)
  return cachedReference(`release:${download.sha256 ?? download.url}`, async () =>
    readModlReference(await downloadOnce(download.url)),
  )
}

const releaseDownload = (catalog: Catalog, releaseName: string, docSet: DocSetManifest) =>
  catalog.releases.find((release) => release.name === releaseName)?.modules.find((module) => module.id === docSet.id)
    ?.download

const latestLineDownload = (catalog: Catalog, line: string, docSet: DocSetManifest) =>
  catalog.releases
    .filter((release) => release.line === line)
    .flatMap((release) => release.modules.filter((module) => module.id === docSet.id))[0]?.download

function isModlFor(path: string, docSet: DocSetManifest) {
  const fileName = parseModuleFileName(basename(path))
  return fileName !== null && isFileForModule(fileName, docSet)
}
