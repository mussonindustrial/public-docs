import { readMarkdownFiles } from './markdown-files.ts'

const componentReferenceTag = /<Component(?:Properties|Events|Variants)\s+id="([^"]+)"/g

export function findClaimedComponents(docsDirectory: string): Set<string> {
  return new Set(
    readMarkdownFiles(docsDirectory).flatMap(({ content }) =>
      [...content.matchAll(componentReferenceTag)].map((match) => match[1]),
    ),
  )
}
