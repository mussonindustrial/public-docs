import type { ScriptFunctionReference } from '../../../../scripts/embr/reference/types'

export function scriptFunctionCalls(path: string, scriptFunction: ScriptFunctionReference): string {
  const overloads = scriptFunction.overloads ?? []
  if (overloads.length > 0) {
    return overloads.map((names) => `${path}(${names.map((name) => `${name}=${name}`).join(', ')})`).join('\n')
  }
  const parameters = scriptFunction.parameters.map((parameter) =>
    parameter.optional ? `[${parameter.name}]` : parameter.name,
  )
  return `${path}(${parameters.join(', ')})`
}
