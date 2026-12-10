import { join } from 'node:path'
import { findClaimedComponents } from './claimed-components.ts'
import { ensureCategory, frontMatter, writeGeneratedFile } from './generated-files.ts'
import { componentReferencePath } from './reference-paths.ts'
import type { ComponentReference, ModuleReference } from './types.ts'

const componentPagesDirectory = 'components'

export function writeComponentPages(versionDirectory: string, reference: ModuleReference) {
  const claimed = findClaimedComponents(versionDirectory)
  for (const component of reference.components) {
    writeGeneratedFile(join(versionDirectory, componentReferencePath(component.id)), JSON.stringify(component))
  }

  const unclaimed = reference.components.filter((component) => !claimed.has(component.id))
  if (unclaimed.length === 0) return
  const directory = join(versionDirectory, componentPagesDirectory)
  ensureCategory(directory, 'Components')
  for (const component of unclaimed) {
    writeGeneratedFile(join(directory, `${componentSlug(component)}.mdx`), componentPage(component))
  }
}

const componentSlug = (component: ComponentReference) => component.id.split('.').at(-1)!

function componentPage(component: ComponentReference) {
  const sections = [
    `# ${component.name}`,
    `Component type \`${component.id}\`${component.paletteCategory ? `, in the ${component.paletteCategory} palette` : ''}.`,
    component.deprecated ? ':::caution\n\nThis component is deprecated.\n\n:::' : null,
    component.props ? `## Properties\n\n<ComponentProperties id="${component.id}" />` : null,
    component.events.length > 0 ? `## Events\n\n<ComponentEvents id="${component.id}" />` : null,
    component.variants.length > 0 ? `## Palette Variants\n\n<ComponentVariants id="${component.id}" />` : null,
  ]
  return `${frontMatter({ title: component.name })}${sections.filter(Boolean).join('\n\n')}\n`
}
