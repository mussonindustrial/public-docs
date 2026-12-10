import type { Catalog } from '../types.ts'
import type { DocSet } from './types.ts'

export const coreDocSet: DocSet = {
  id: 'core',
  name: 'Embr Core',
  sourceDirectory: 'docs/core',
}

export function listDocSets(catalog: Catalog): DocSet[] {
  return [
    ...catalog.modules.map((module) => ({
      id: module.id,
      name: module.name,
      sourceDirectory: `modules/${module.id}/docs`,
    })),
    coreDocSet,
  ]
}

export const docsPluginId = (docSet: DocSet) => `embr-${docSet.id}`
