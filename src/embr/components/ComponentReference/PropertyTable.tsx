import { flattenSchema, type SchemaSelection } from '../../../../scripts/embr/reference/schema-rows'
import type { JsonSchema } from '../../../../scripts/embr/reference/types'
import styles from './styles.module.css'

const indentPerDepth = 1.25

type PropertyTableProps = {
  schema: JsonSchema
  selection?: SchemaSelection
}

export function PropertyTable({ schema, selection }: PropertyTableProps) {
  const rows = flattenSchema(schema, selection)
  if (rows.length === 0) return null
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Name</th>
          <th>Type</th>
          <th>Default</th>
          <th>Description</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.path}>
            <td
              className={styles.name}
              style={{ paddingLeft: `${0.75 + row.depth * indentPerDepth}rem` }}
              title={row.path}
            >
              <code>{row.name}</code>
            </td>
            <td className={styles.type}>
              <code>{row.type}</code>
            </td>
            <td className={styles.default}>{row.defaultValue && <code>{row.defaultValue}</code>}</td>
            <td>
              {row.description}
              {row.enumValues.length > 0 && (
                <div className={styles.values}>
                  One of <EnumValues values={row.enumValues} />
                </div>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function EnumValues({ values }: { values: string[] }) {
  return values.map((value, index) => (
    <span key={value}>
      {index > 0 && ', '}
      <code>{value}</code>
    </span>
  ))
}
