import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { coreDocSet } from '../docs/doc-sets.ts'
import { versionDirectory } from '../docs/site-paths.ts'
import type { DocSetManifest, DocVersion } from '../docs/types.ts'
import { writeComponentPages } from './component-pages.ts'
import { writeExpressionPages } from './expression-pages.ts'
import { writeJavaScriptPages } from './javascript-pages.ts'
import { fetchModuleReference, type ReferenceSources } from './reference-sources.ts'
import { writeScriptPages } from './script-pages.ts'
import type { ModuleReference } from './types.ts'

export async function writeReferences(sources: ReferenceSources, docSets: DocSetManifest[], siteDirectory: string) {
  for (const docSet of docSets) {
    for (const version of docSet.versions) {
      await writeVersionReference(
        sources,
        docSet,
        version,
        siteDirectory,
        versionDirectory(siteDirectory, docSet, version),
      )
    }
  }
}

export async function writeVersionReference(
  sources: ReferenceSources,
  docSet: DocSetManifest,
  version: DocVersion,
  siteDirectory: string,
  directory: string,
) {
  if (docSet.id === coreDocSet.id) return
  const reference = await fetchModuleReference(sources, docSet, version)
  if (!reference) return
  writeComponentPages(directory, reference)
  writeScriptPages(directory, reference)
  writeExpressionPages(directory, reference)
  await writeJavaScriptPages(directory, reference)
  publishReference(siteDirectory, docSet, version, reference)
  const scriptModules = reference.scriptModules?.length ?? 0
  const expressionFunctions = reference.expressionFunctions?.length ?? 0
  console.log(
    `Reference for ${docSet.name} ${version.label}: ${reference.components.length} components, ${scriptModules} script modules, ${expressionFunctions} expression functions`,
  )
}

function publishReference(
  siteDirectory: string,
  docSet: DocSetManifest,
  version: DocVersion,
  reference: ModuleReference,
) {
  const directory = join(siteDirectory, 'generated/static/embr', docSet.id, version.path)
  mkdirSync(directory, { recursive: true })
  writeFileSync(join(directory, 'reference.json'), JSON.stringify(reference, null, 2))
}
