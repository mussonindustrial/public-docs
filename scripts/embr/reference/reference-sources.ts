import type { DocSetManifest, DocVersion } from '../docs/types.ts'
import { basename } from 'node:path'
import { isFileForModule, parseModuleFileName } from '../shipped-modules.ts'
import type { Catalog } from '../types.ts'
import { fetchBranchModls } from './build-artifacts.ts'
import { downloadOnce } from './downloads.ts'
import { readModlReference } from './modl.ts'
import type { ModuleReference } from './types.ts'

export type ReferenceSources = {
  catalog: Catalog
  token: string | undefined
}

export async function fetchModuleReference(
  sources: ReferenceSources,
  docSet: DocSetManifest,
  version: DocVersion,
): Promise<ModuleReference | null> {
  const modl = version.preview
    ? await previewModl(sources, docSet, version)
    : await releasedModl(sources, docSet, version)
  return modl ? readModlReference(modl) : null
}

async function releasedModl(sources: ReferenceSources, docSet: DocSetManifest, version: DocVersion) {
  const release = sources.catalog.releases.find((candidate) => candidate.name === version.sourceRef)
  const module = release?.modules.find((candidate) => candidate.id === docSet.id)
  return module ? downloadOnce(module.download.url) : null
}

async function previewModl(sources: ReferenceSources, docSet: DocSetManifest, version: DocVersion) {
  if (!sources.token) {
    console.warn(`Skipping the ${docSet.name} reference for ${version.label}: previews need GITHUB_TOKEN`)
    return null
  }
  const modls = await fetchBranchModls(version.sourceRef, sources.token)
  if (!modls) return null
  const entry = [...modls].find(([path]) => {
    const fileName = parseModuleFileName(basename(path))
    return fileName !== null && isFileForModule(fileName, docSet)
  })
  return entry?.[1] ?? null
}
