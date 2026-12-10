import { basename } from 'node:path'
import type { DocSetManifest, DocVersion } from '../docs/types.ts'
import { isFileForModule, parseModuleFileName } from '../shipped-modules.ts'
import type { Catalog } from '../types.ts'
import { findBranchArtifact } from './build-artifacts.ts'
import { downloadOnce } from './downloads.ts'
import { listModls, readModlReference } from './modl.ts'
import { cachedReference } from './reference-cache.ts'
import type { ModuleReference } from './types.ts'

export type ReferenceSources = {
  catalog: Catalog
  token: string | undefined
}

export function fetchModuleReference(
  sources: ReferenceSources,
  docSet: DocSetManifest,
  version: DocVersion,
): Promise<ModuleReference | null> {
  return version.preview ? previewReference(sources, docSet, version) : releasedReference(sources, docSet, version)
}

async function releasedReference(sources: ReferenceSources, docSet: DocSetManifest, version: DocVersion) {
  const release = sources.catalog.releases.find((candidate) => candidate.name === version.sourceRef)
  const download = release?.modules.find((candidate) => candidate.id === docSet.id)?.download
  if (!download) return null
  return cachedReference(`release:${download.sha256 ?? download.url}`, async () =>
    readModlReference(await downloadOnce(download.url)),
  )
}

async function previewReference(sources: ReferenceSources, docSet: DocSetManifest, version: DocVersion) {
  const token = sources.token
  if (!token) {
    console.warn(`Skipping the ${docSet.name} reference for ${version.label}: previews need GITHUB_TOKEN`)
    return null
  }
  const artifact = await findBranchArtifact(version.sourceRef, token)
  if (!artifact) return null
  return cachedReference(`artifact:${artifact.id}:${docSet.id}`, async () => {
    const modls = listModls(await downloadOnce(artifact.archive_download_url, token))
    const modl = [...modls].find(([path]) => isModlFor(path, docSet))?.[1]
    return modl ? readModlReference(modl) : null
  })
}

function isModlFor(path: string, docSet: DocSetManifest) {
  const fileName = parseModuleFileName(basename(path))
  return fileName !== null && isFileForModule(fileName, docSet)
}
