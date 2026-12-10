import { join } from 'node:path'
import type { DocSetManifest, DocVersion } from './types.ts'

export const versionDirectory = (siteDirectory: string, docSet: DocSetManifest, version: DocVersion) =>
  join(siteDirectory, `${docSet.pluginId}_versioned_docs`, `version-${version.name}`)
