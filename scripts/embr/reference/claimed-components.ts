import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const markdownFile = /\.mdx?$/
const componentReferenceTag = /<Component(?:Properties|Events|Variants)\s+id="([^"]+)"/g

export function findClaimedComponents(docsDirectory: string): Set<string> {
  const claimed = new Set<string>()
  for (const path of listMarkdownFiles(docsDirectory)) {
    for (const match of readFileSync(path, 'utf8').matchAll(componentReferenceTag)) claimed.add(match[1])
  }
  return claimed
}

function listMarkdownFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && markdownFile.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
}
