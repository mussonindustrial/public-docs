import { flattenSchema } from '../../../../scripts/embr/reference/schema-rows'
import type { JsonSchema } from '../../../../scripts/embr/reference/types'
import styles from './styles.module.css'

const indentPerDepth = 1.25

export function PropertyTable({ schema }: { schema: JsonSchema }) {
  const rows = flattenSchema(schema)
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
            <td className={styles.name} style={{ paddingLeft: `${0.75 + row.depth * indentPerDepth}rem` }} title={row.path}>
              <code>{row.name}</code>
            </td>
            <td className={styles.type}>
              <code>{row.type}</code>
            </td>
            <td>{row.defaultValue && <code>{row.defaultValue}</code>}</td>
            <td>
              {row.description}
              {row.enumValues.length > 0 && (
                <div className={styles.values}>
                  One of {row.enumValues.map((value) => <code key={value}>{value}</code>).reduce((list, value) => [...list, ', ', value], [] as React.ReactNode[]).slice(1)}
                </div>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
