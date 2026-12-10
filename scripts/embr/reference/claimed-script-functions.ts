import { readMarkdownFiles } from './markdown-files.ts'

const scriptFunctionTag = /<ScriptFunction\s+module="([^"]+)"\s+name="([^"]+)"/g

export const scriptFunctionKey = (module: string, name: string) => `${module}.${name}`

export function findClaimedScriptFunctions(docsDirectory: string): Map<string, string> {
  return new Map(
    readMarkdownFiles(docsDirectory).flatMap(({ path, content }) =>
      [...content.matchAll(scriptFunctionTag)].map((match) => [scriptFunctionKey(match[1], match[2]), path] as const),
    ),
  )
}
