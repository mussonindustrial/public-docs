import { strFromU8, unzipSync } from 'fflate'
import type { ModuleReference } from './types.ts'

const referenceEntry = 'doc/reference.json'
const modlFile = /\.modl$/

export function readModlReference(modl: Uint8Array): ModuleReference | null {
  const entries = unzipSync(modl, { filter: (entry) => entry.name === referenceEntry })
  const reference = entries[referenceEntry]
  return reference ? JSON.parse(strFromU8(reference)) : null
}

export function listModls(archive: Uint8Array): Map<string, Uint8Array> {
  const entries = unzipSync(archive, { filter: (entry) => modlFile.test(entry.name) })
  return new Map(Object.entries(entries))
}
