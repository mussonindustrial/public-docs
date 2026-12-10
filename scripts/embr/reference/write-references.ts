import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { coreDocSet } from '../docs/doc-sets.ts'
import type { DocSetManifest, DocVersion } from '../docs/types.ts'
import { findClaimedComponents } from './claimed-components.ts'
import { fetchModuleReference, type ReferenceSources } from './reference-sources.ts'
import type { ComponentReference, ModuleReference } from './types.ts'

export const componentReferenceDirectory = '_reference/components'
const defaultPagesDirectory = 'reference'

export async function writeReferences(sources: ReferenceSources, docSets: DocSetManifest[], siteDirectory: string) {
  for (const docSet of docSets.filter((candidate) => candidate.id !== coreDocSet.id)) {
    for (const version of docSet.versions) {
      const reference = await fetchModuleReference(sources, docSet, version)
      if (!reference) continue
      const versionDirectory = join(siteDirectory, `${docSet.pluginId}_versioned_docs`, `version-${version.name}`)
      writeComponentReferences(versionDirectory, reference)
      writeDefaultComponentPages(versionDirectory, reference)
      publishReference(siteDirectory, docSet, version, reference)
      console.log(`Reference for ${docSet.name} ${version.label}: ${reference.components.length} components`)
    }
  }
}

function writeComponentReferences(versionDirectory: string, reference: ModuleReference) {
  const directory = join(versionDirectory, componentReferenceDirectory)
  mkdirSync(directory, { recursive: true })
  for (const component of reference.components) {
    writeFileSync(join(directory, `${component.id}.json`), JSON.stringify(component))
  }
}

function writeDefaultComponentPages(versionDirectory: string, reference: ModuleReference) {
  const claimed = findClaimedComponents(versionDirectory)
  const unclaimed = reference.components.filter((component) => !claimed.has(component.id))
  if (unclaimed.length === 0) return

  const directory = join(versionDirectory, defaultPagesDirectory)
  mkdirSync(directory, { recursive: true })
  writeFileSync(join(directory, '_category_.json'), JSON.stringify({ label: 'Component Reference' }))
  for (const component of unclaimed) {
    writeFileSync(join(directory, `${component.id}.mdx`), defaultComponentPage(component))
  }
}

function defaultComponentPage(component: ComponentReference) {
  return `---
title: ${JSON.stringify(component.name)}
---

# ${component.name}

<ComponentReference id="${component.id}" />
`
}

function publishReference(siteDirectory: string, docSet: DocSetManifest, version: DocVersion, reference: ModuleReference) {
  const directory = join(siteDirectory, 'generated/static/embr', docSet.id, version.path)
  mkdirSync(directory, { recursive: true })
  writeFileSync(join(directory, 'reference.json'), JSON.stringify(reference, null, 2))
}
