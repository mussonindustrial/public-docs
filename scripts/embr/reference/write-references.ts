import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { coreDocSet } from '../docs/doc-sets.ts'
import type { DocSetManifest, DocVersion } from '../docs/types.ts'
import { findClaimedComponents } from './claimed-components.ts'
import { fetchModuleReference, type ReferenceSources } from './reference-sources.ts'
import type { ComponentReference, ModuleReference } from './types.ts'

export const componentReferenceDirectory = '_reference/components'
const componentPagesDirectory = 'components'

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

  const directory = join(versionDirectory, componentPagesDirectory)
  if (!existsSync(directory)) {
    mkdirSync(directory, { recursive: true })
    writeFileSync(join(directory, '_category_.json'), JSON.stringify({ label: 'Components' }))
  }
  for (const component of unclaimed) {
    writeFileSync(join(directory, `${componentSlug(component)}.mdx`), defaultComponentPage(component))
  }
}

const componentSlug = (component: ComponentReference) => component.id.split('.').at(-1)!

function defaultComponentPage(component: ComponentReference) {
  const sections = [
    `# ${component.name}`,
    `Component type \`${component.id}\`${component.paletteCategory ? `, in the ${component.paletteCategory} palette` : ''}.`,
    component.deprecated ? ':::caution\n\nThis component is deprecated.\n\n:::' : null,
    component.props ? `## Properties\n\n<ComponentProperties id="${component.id}" />` : null,
    component.events.length > 0 ? `## Events\n\n<ComponentEvents id="${component.id}" />` : null,
    component.variants.length > 0 ? `## Palette Variants\n\n<ComponentVariants id="${component.id}" />` : null,
  ]
  return `---\ntitle: ${JSON.stringify(component.name)}\n---\n\n${sections.filter(Boolean).join('\n\n')}\n`
}

function publishReference(siteDirectory: string, docSet: DocSetManifest, version: DocVersion, reference: ModuleReference) {
  const directory = join(siteDirectory, 'generated/static/embr', docSet.id, version.path)
  mkdirSync(directory, { recursive: true })
  writeFileSync(join(directory, 'reference.json'), JSON.stringify(reference, null, 2))
}
