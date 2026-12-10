import type { ScriptParameterReference } from '../../../../scripts/embr/reference/types'
import { BundleHtml } from './BundleHtml'
import styles from './styles.module.css'

type DocumentedParameter = Pick<ScriptParameterReference, 'name' | 'type' | 'description'>

export function ParameterTable({ parameters }: { parameters: DocumentedParameter[] }) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Parameter</th>
          <th>Type</th>
          <th>Description</th>
        </tr>
      </thead>
      <tbody>
        {parameters.map((parameter) => (
          <tr key={parameter.name}>
            <td className={styles.nowrap}>
              <code>{parameter.name}</code>
            </td>
            <td className={styles.nowrap}>{parameter.type && <code>{parameter.type}</code>}</td>
            <td>{parameter.description && <BundleHtml html={parameter.description} />}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
