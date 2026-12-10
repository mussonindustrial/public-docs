import Link from '@docusaurus/Link'
import type { ReleasedModule } from '../../../scripts/embr/types'
import { formatFileSize } from '../format'
import { embrRoutes } from '../routes'
import styles from './DownloadTable.module.css'

type DownloadTableProps = {
  line: string
  modules: ReleasedModule[]
}

export function DownloadTable({ line, modules }: DownloadTableProps) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Module</th>
          <th>Version</th>
          <th>Checksum</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {modules.map((module) => (
          <tr key={module.id}>
            <td>{module.name}</td>
            <td className={styles.version}>
              <Link to={embrRoutes.moduleVersion(module.id, line, module.version)}>
                {module.version}
              </Link>
            </td>
            <td>
              <details className={styles.checksum}>
                <summary>SHA-256</summary>
                <code>{module.download.sha256 ?? 'Not published'}</code>
              </details>
            </td>
            <td className={styles.download}>
              <a className="button button--primary button--sm" href={module.download.url} download>
                Download ({formatFileSize(module.download.size)})
              </a>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
