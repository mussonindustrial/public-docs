import assert from 'node:assert/strict'
import { test } from 'node:test'
import { flattenSchema } from './schema-rows.ts'

test('nested objects and array items become indented rows with full paths', () => {
  const rows = flattenSchema({
    type: 'object',
    properties: {
      instances: { type: 'array', items: { $ref: '#/$defs/instance' }, default: [] },
      style: { type: 'object', properties: { classes: { type: 'string' } } },
    },
    $defs: { instance: { type: 'object', properties: { viewPath: { type: 'string', description: 'View path.' } } } },
  })
  assert.deepEqual(
    rows.map((row) => [row.path, row.depth, row.type]),
    [
      ['instances', 0, 'object[]'],
      ['instances[].viewPath', 1, 'string'],
      ['style', 0, 'object'],
      ['style.classes', 1, 'string'],
    ],
  )
  assert.equal(rows[1].description, 'View path.')
  assert.equal(rows[0].defaultValue, '[]')
})

test('self-referencing definitions stop instead of recursing forever', () => {
  const rows = flattenSchema({
    properties: { node: { $ref: '#/$defs/node' } },
    $defs: { node: { type: 'object', properties: { child: { $ref: '#/$defs/node' } } } },
  })
  assert.deepEqual(
    rows.map((row) => row.path),
    ['node', 'node.child'],
  )
})

test('enums and union types are labelled', () => {
  const [row] = flattenSchema({
    properties: { mode: { anyOf: [{ type: 'string' }, { type: 'number' }], enum: ['a', 1] } },
  })
  assert.equal(row.type, 'string | number')
  assert.deepEqual(row.enumValues, ['"a"', '1'])
})

test('shared schemas from other files are labelled by name and not expanded', () => {
  const rows = flattenSchema({
    properties: { style: { $ref: 'urn:ignition-schema:schemas/style-properties.schema.json' } },
  })
  assert.deepEqual(
    rows.map((row) => [row.path, row.type]),
    [['style', 'style-properties']],
  )
})

test('a reference to a missing definition is labelled with its name', () => {
  const [row] = flattenSchema({ properties: { breakpointsBase: { $ref: '#/$defs/breakpoint_base' } } })
  assert.equal(row.type, 'breakpoint_base')
})

test('a path selects a nested schema and depth limits the rows', () => {
  const schema = {
    properties: {
      instances: { type: 'array', items: { $ref: '#/$defs/instance' } },
      instanceCommon: { $ref: '#/$defs/instance', description: 'Shared.' },
    },
    $defs: {
      instance: {
        type: 'object',
        description: 'Instance.',
        properties: {
          viewPath: { type: 'string' },
          viewPosition: { type: 'object', properties: { grow: { type: 'number' } } },
        },
      },
    },
  }
  assert.deepEqual(
    flattenSchema(schema, { path: 'instances[]' }).map((row) => row.path),
    ['viewPath', 'viewPosition', 'viewPosition.grow'],
  )
  assert.deepEqual(
    flattenSchema(schema, { path: 'instanceCommon', depth: 1 }).map((row) => row.path),
    ['viewPath', 'viewPosition'],
  )
  assert.equal(flattenSchema(schema, { depth: 1 })[1].description, 'Shared.')
})
