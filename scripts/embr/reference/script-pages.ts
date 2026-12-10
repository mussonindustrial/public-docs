import { join } from 'node:path'
import { findClaimedScriptFunctions, scriptFunctionKey } from './claimed-script-functions.ts'
import { ensureCategory, frontMatter, writeGeneratedFile } from './generated-files.ts'
import { scriptFunctionReferencePath } from './reference-paths.ts'
import type { ModuleReference } from './types.ts'

const scriptPagesDirectory = 'scripting'

export function writeScriptPages(versionDirectory: string, reference: ModuleReference) {
  const claimed = findClaimedScriptFunctions(versionDirectory)
  for (const module of reference.scriptModules ?? []) {
    const moduleDirectory = join(versionDirectory, scriptPagesDirectory, module.path)
    for (const scriptFunction of module.functions) {
      const data = { ...scriptFunction, module: module.path, scopes: module.scopes }
      writeGeneratedFile(
        join(versionDirectory, scriptFunctionReferencePath(module.path, scriptFunction.name)),
        JSON.stringify(data),
      )
      if (claimed.has(scriptFunctionKey(module.path, scriptFunction.name))) continue
      ensureCategory(join(versionDirectory, scriptPagesDirectory), 'Scripting')
      ensureCategory(moduleDirectory, module.path)
      writeGeneratedFile(
        join(moduleDirectory, `${scriptFunction.name}.mdx`),
        functionPage(module.path, scriptFunction.name),
      )
    }
  }
}

function functionPage(module: string, name: string) {
  const path = `${module}.${name}`
  return `${frontMatter({ title: path, sidebar_label: name })}# ${path}\n\n<ScriptFunction module="${module}" name="${name}" />\n`
}
