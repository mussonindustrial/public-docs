import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { ModuleReference } from './types.ts'

const cacheDirectory = resolve('.cache/embr-references')

export async function cachedReference(
  key: string,
  read: () => Promise<ModuleReference | null>,
): Promise<ModuleReference | null> {
  const path = join(cacheDirectory, `${hashKey(key)}.json`)
  if (existsSync(path)) return JSON.parse(readFileSync(path, 'utf8'))
  const reference = await read()
  mkdirSync(cacheDirectory, { recursive: true })
  writeFileSync(path, JSON.stringify(reference))
  return reference
}

const hashKey = (key: string) => createHash('sha256').update(key).digest('hex')
