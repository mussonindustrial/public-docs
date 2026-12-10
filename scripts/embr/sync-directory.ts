import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { listFilesUnder } from './file-tree.ts'

export function syncDirectory(source: string, target: string) {
  const sourceFiles = listFilesUnder(source)
  for (const path of sourceFiles) {
    const content = readFileSync(join(source, path))
    const targetPath = join(target, path)
    if (existsSync(targetPath) && readFileSync(targetPath).equals(content)) continue
    mkdirSync(dirname(targetPath), { recursive: true })
    writeFileSync(targetPath, content)
  }
  const kept = new Set(sourceFiles)
  for (const path of listFilesUnder(target).filter((path) => !kept.has(path))) rmSync(join(target, path))
}
