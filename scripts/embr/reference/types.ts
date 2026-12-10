export type JsonSchema = {
  type?: string | string[]
  description?: string
  default?: unknown
  enum?: unknown[]
  properties?: Record<string, JsonSchema>
  items?: JsonSchema
  $ref?: string
  $defs?: Record<string, JsonSchema>
  definitions?: Record<string, JsonSchema>
  anyOf?: JsonSchema[]
  oneOf?: JsonSchema[]
  required?: string[]
}

export type EventReference = {
  name: string
  description: string | null
  schema: JsonSchema | null
}

export type VariantReference = {
  id: string
  label: string
  tooltip: string | null
  props: unknown
}

export type ComponentReference = {
  id: string
  name: string
  paletteCategory: string | null
  deprecated: boolean
  props: JsonSchema | null
  events: EventReference[]
  variants: VariantReference[]
}

export type ModuleReference = {
  formatVersion: number
  module: {
    id: string
    name: string
    version: string
    description: string
    requiredIgnitionVersion: string
  }
  components: ComponentReference[]
  scriptModules?: ScriptModuleReference[]
  expressionFunctions?: ExpressionFunctionReference[]
  javascript?: unknown
}

export type ExpressionFunctionReference = {
  name: string
  category: string
  arguments: string
  description: string | null
  parameters: { name: string; description: string | null }[]
  returns: string | null
  scopes: string[]
}

export type ScriptParameterReference = {
  name: string
  type: string | null
  description: string | null
  optional: boolean
  default: string | null
}

export type ScriptFunctionReference = {
  name: string
  description: string | null
  parameters: ScriptParameterReference[]
  overloads?: string[][]
  returns: { type: string; description: string | null } | null
  deprecation: string | null
}

export type ScriptModuleReference = {
  path: string
  scopes: string[]
  functions: ScriptFunctionReference[]
}

export type ScriptFunctionPageData = ScriptFunctionReference & {
  module: string
  scopes: string[]
}
