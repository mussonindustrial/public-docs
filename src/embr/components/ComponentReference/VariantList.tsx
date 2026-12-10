import CodeBlock from '@theme/CodeBlock'
import type { VariantReference } from '../../../../scripts/embr/reference/types'
import styles from './styles.module.css'

export function VariantList({ variants }: { variants: VariantReference[] }) {
  return (
    <>
      {variants.map((variant) => (
        <details key={variant.id} className={styles.variant}>
          <summary>
            <strong>{variant.label}</strong>
            {variant.tooltip && <span className={styles.tooltip}> {variant.tooltip}</span>}
          </summary>
          <CodeBlock language="json">{JSON.stringify(variant.props, null, 2)}</CodeBlock>
        </details>
      ))}
    </>
  )
}
