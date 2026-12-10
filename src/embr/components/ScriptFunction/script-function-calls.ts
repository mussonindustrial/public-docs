import type { ScriptFunctionReference } from '../../../../scripts/embr/reference/types'

export const requiresNamedArguments = (scriptFunction: ScriptFunctionReference) =>
  (scriptFunction.overloads ?? []).length > 0

export function scriptFunctionCalls(path: string, scriptFunction: ScriptFunctionReference): string {
  if (requiresNamedArguments(scriptFunction)) {
    return scriptFunction.overloads!.map((names) => `${path}(${names.join(', ')})`).join('\n')
  }
  const parameters = scriptFunction.parameters.map((parameter) =>
    parameter.optional ? `[${parameter.name}]` : parameter.name,
  )
  return `${path}(${parameters.join(', ')})`
}
