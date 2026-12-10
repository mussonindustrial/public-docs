import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Catalog } from '../../scripts/embr/types'

const catalogPath = 'generated/embr/catalog.json'

export function readCatalog(siteDir: string): Catalog {
  const path = join(siteDir, catalogPath)
  if (!existsSync(path)) {
    throw new Error(`Missing ${catalogPath}. Run \`npm run embr:catalog\` first.`)
  }
  return JSON.parse(readFileSync(path, 'utf8'))
}
