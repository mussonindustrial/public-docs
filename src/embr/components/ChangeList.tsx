import type { RenderedChange } from '../page-types'
import styles from './ChangeList.module.css'

const kindOrder = ['major', 'minor', 'patch'] as const

export function ChangeList({ changes }: { changes: RenderedChange[] }) {
  const moduleChanges = changes
    .filter((change) => !change.via)
    .sort((a, b) => kindOrder.indexOf(a.kind) - kindOrder.indexOf(b.kind))
  const libraryChanges = changes.filter((change) => change.via)

  return (
    <>
      {moduleChanges.length > 0 && (
        <ul className={styles.list}>
          {moduleChanges.map((change, index) => (
            <ChangeItem key={index} change={change} />
          ))}
        </ul>
      )}
      {libraryChanges.length > 0 && (
        <details className={styles.library}>
          <summary>Shared library changes ({libraryChanges.length})</summary>
          <ul className={styles.list}>
            {libraryChanges.map((change, index) => (
              <ChangeItem key={index} change={change} />
            ))}
          </ul>
        </details>
      )}
    </>
  )
}

function ChangeItem({ change }: { change: RenderedChange }) {
  return (
    <li className={styles.change}>
      {change.scope && <span className={`badge badge--secondary ${styles.scope}`}>{change.scope}</span>}
      <div>
        <div dangerouslySetInnerHTML={{ __html: change.html }} />
        {change.via && <span className={styles.via}>from {change.via}</span>}
      </div>
    </li>
  )
}
