import type { Git } from '../git.ts'
import type { Catalog } from '../types.ts'
import { gitDocSource, worktreeDocSource, type DocSource } from './doc-sources.ts'
import type { DocVersion } from './types.ts'

export type LocalEmbr = { path: string; branch: string }

export type PreviewSources = Map<string, DocSource>

export function collectPreviewSources(
  git: Git,
  catalog: Catalog,
  previewRefs: Map<string, string>,
  localEmbr: LocalEmbr | null,
): PreviewSources {
  const sources: PreviewSources = new Map([...previewRefs].map(([line, ref]) => [line, gitDocSource(git, ref)]))
  if (!localEmbr) return sources
  const line = localEmbr.branch.split('/')[0]
  if (!catalog.lines.includes(line)) {
    console.warn(`Not previewing ${localEmbr.path}: branch ${localEmbr.branch} does not start with an Ignition line`)
    return sources
  }
  console.log(`Previewing the ${line} docs from ${localEmbr.path} (${localEmbr.branch})`)
  sources.set(line, worktreeDocSource(localEmbr.path, localEmbr.branch))
  return sources
}

export const docSourceFor = (git: Git, previewSources: PreviewSources, version: DocVersion) =>
  (version.preview ? previewSources.get(version.line) : undefined) ?? gitDocSource(git, version.sourceRef)
