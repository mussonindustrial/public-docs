import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { findClaimedScriptFunctions, scriptFunctionKey } from './claimed-script-functions.ts'
import { ensureCategory, frontMatter, writeGeneratedFile } from './generated-files.ts'
import { scriptFunctionReferencePath } from './reference-paths.ts'
import { relativeLink } from './relative-link.ts'
import type { ModuleReference, ScriptModuleReference } from './types.ts'

const scriptPagesDirectory = 'scripting'
const indexFiles = ['index.md', 'index.mdx']

type ClaimedFunctions = Map<string, string>

export function writeScriptPages(versionDirectory: string, reference: ModuleReference) {
  const claimed = findClaimedScriptFunctions(versionDirectory)
  for (const module of reference.scriptModules ?? []) {
    for (const scriptFunction of module.functions) {
      const data = { ...scriptFunction, module: module.path, scopes: module.scopes }
      const path = join(versionDirectory, scriptFunctionReferencePath(module.path, scriptFunction.name))
      writeGeneratedFile(path, JSON.stringify(data))
    }
    const pagePath = packagePagePath(versionDirectory, module, claimed)
    if (pagePath) writeGeneratedFile(pagePath, packagePage(module, claimed, pagePath))
  }
}

function packagePagePath(versionDirectory: string, module: ScriptModuleReference, claimed: ClaimedFunctions) {
  const claimingFiles = module.functions
    .map((scriptFunction) => claimed.get(scriptFunctionKey(module.path, scriptFunction.name)))
    .filter((path) => path !== undefined)
  const everyFunctionClaimedByOnePage =
    claimingFiles.length === module.functions.length && new Set(claimingFiles).size === 1
  if (everyFunctionClaimedByOnePage) return null

  const claimingDirectories = new Set(claimingFiles.map((path) => dirname(path)))
  const [sharedDirectory] = claimingDirectories
  if (claimingDirectories.size === 1 && !indexFiles.some((name) => existsSync(join(sharedDirectory, name)))) {
    return join(sharedDirectory, 'index.mdx')
  }

  const directory = join(versionDirectory, scriptPagesDirectory)
  ensureCategory(directory, 'Scripting')
  return join(directory, `${module.path}.mdx`)
}

function packagePage(module: ScriptModuleReference, claimed: ClaimedFunctions, pagePath: string) {
  const sections = module.functions.map((scriptFunction) => {
    const claimingFile = claimed.get(scriptFunctionKey(module.path, scriptFunction.name))
    const body = claimingFile
      ? `See [${scriptFunction.name}](${relativeLink(pagePath, claimingFile)}).`
      : `<ScriptFunction module="${module.path}" name="${scriptFunction.name}" />`
    return `## ${scriptFunction.name}\n\n${body}`
  })
  return `${frontMatter({ title: module.path })}# ${module.path}\n\n${sections.join('\n\n')}\n`
}
