import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const cacheDirectory = resolve('generated/embr/downloads')

export async function downloadOnce(url: string, token?: string): Promise<Uint8Array> {
  const cachePath = join(cacheDirectory, createHash('sha256').update(url).digest('hex'))
  if (existsSync(cachePath)) return readFileSync(cachePath)

  const response = await fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
  if (!response.ok) throw new Error(`Download failed (${response.status}): ${url}`)
  const content = new Uint8Array(await response.arrayBuffer())
  mkdirSync(cacheDirectory, { recursive: true })
  writeFileSync(cachePath, content)
  return content
}
