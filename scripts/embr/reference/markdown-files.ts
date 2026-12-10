import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const markdownFile = /\.mdx?$/

export function readMarkdownFiles(directory: string): { path: string; content: string }[] {
  return readdirSync(directory, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && markdownFile.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
    .map((path) => ({ path, content: readFileSync(path, 'utf8') }))
}
