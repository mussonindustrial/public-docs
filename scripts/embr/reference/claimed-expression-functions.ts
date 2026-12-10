import { readMarkdownFiles } from './markdown-files.ts'

const expressionFunctionTag = /<ExpressionFunction\s+name="([^"]+)"/g

export function findClaimedExpressionFunctions(docsDirectory: string): Map<string, string> {
  return new Map(
    readMarkdownFiles(docsDirectory).flatMap(({ path, content }) =>
      [...content.matchAll(expressionFunctionTag)].map((match) => [match[1], path] as const),
    ),
  )
}
