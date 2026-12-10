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
}
