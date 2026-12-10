import type { JsonSchema } from './types.ts'

export type SchemaRow = {
  path: string
  name: string
  depth: number
  type: string
  description: string | null
  defaultValue: string | null
  enumValues: string[]
}

const maxDepth = 3
const maxDefaultLength = 40

export function flattenSchema(root: JsonSchema): SchemaRow[] {
  return propertyRows(root, root, '', 0, new Set())
}

function propertyRows(root: JsonSchema, schema: JsonSchema, parentPath: string, depth: number, seenRefs: Set<string>): SchemaRow[] {
  const resolved = resolve(root, schema)
  return Object.entries(resolved.properties ?? {}).flatMap(([name, property]) => {
    const path = parentPath ? `${parentPath}.${name}` : name
    const target = resolve(root, property)
    const row: SchemaRow = {
      path,
      name,
      depth,
      type: typeLabel(root, property),
      description: target.description ?? property.description ?? null,
      defaultValue: defaultLabel(property.default ?? target.default),
      enumValues: (target.enum ?? []).map((value) => JSON.stringify(value)),
    }
    if (depth + 1 >= maxDepth || (property.$ref && seenRefs.has(property.$ref))) return [row]
    const nextSeen = property.$ref ? new Set([...seenRefs, property.$ref]) : seenRefs
    const child = nestedObject(root, target)
    return [row, ...(child ? propertyRows(root, child.schema, `${path}${child.suffix}`, depth + 1, nextSeen) : [])]
  })
}

function nestedObject(root: JsonSchema, schema: JsonSchema): { schema: JsonSchema; suffix: string } | null {
  if (schema.properties) return { schema, suffix: '' }
  const items = schema.items ? resolve(root, schema.items) : null
  return items?.properties ? { schema: items, suffix: '[]' } : null
}

const localReference = '#/'
const sharedSchemaName = /([^/:]+?)(\.schema)?\.json$/

function resolve(root: JsonSchema, schema: JsonSchema): JsonSchema {
  if (!schema.$ref) return schema
  if (!schema.$ref.startsWith(localReference)) return { ...schema, type: sharedSchemaLabel(schema.$ref) }
  const name = schema.$ref.split('/').at(-1)!
  return root.$defs?.[name] ?? root.definitions?.[name] ?? { ...schema, type: name }
}

function sharedSchemaLabel(reference: string): string {
  return sharedSchemaName.exec(reference)?.[1] ?? reference
}

function typeLabel(root: JsonSchema, schema: JsonSchema): string {
  const resolved = resolve(root, schema)
  const variants = resolved.anyOf ?? resolved.oneOf
  if (variants) return [...new Set(variants.map((variant) => typeLabel(root, variant)))].join(' | ')
  if (resolved.type === 'array' && resolved.items) return `${typeLabel(root, resolved.items)}[]`
  if (Array.isArray(resolved.type)) return resolved.type.join(' | ')
  return resolved.type ?? (resolved.properties ? 'object' : 'any')
}

function defaultLabel(value: unknown): string | null {
  if (value === undefined) return null
  const json = JSON.stringify(value)
  return json.length > maxDefaultLength ? `${json.slice(0, maxDefaultLength)}…` : json
}
