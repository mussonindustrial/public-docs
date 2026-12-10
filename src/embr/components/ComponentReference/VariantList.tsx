import type { VariantReference } from '../../../../scripts/embr/reference/types'
import styles from './styles.module.css'

export function VariantList({ variants }: { variants: VariantReference[] }) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Variant</th>
          <th>Description</th>
        </tr>
      </thead>
      <tbody>
        {variants.map((variant) => (
          <tr key={variant.id}>
            <td className={styles.name}>{variant.label}</td>
            <td>{variant.tooltip}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
