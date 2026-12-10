import Link from '@docusaurus/Link'
import { usePluginData } from '@docusaurus/useGlobalData'
import { useActivePluginAndVersion } from '@docusaurus/plugin-content-docs/client'
import { docSetIdOf } from '../../embr-docs'
import { formatFileSize, lineLabel } from '../../format'
import type { CatalogGlobalData } from '../../page-types'
import { embrRoutes } from '../../routes'
import styles from './styles.module.css'

export default function ModuleDownload() {
  const { latestReleases } = usePluginData('embr-catalog') as CatalogGlobalData
  const active = useActivePluginAndVersion()
  if (!active) throw new Error('<ModuleDownload /> must be used on an Embr module docs page')

  const moduleId = docSetIdOf(active.activePlugin.pluginId)
  const line = active.activeVersion.name
  const release = latestReleases.find((candidate) => candidate.line === line)
  const module = release?.modules.find((candidate) => candidate.id === moduleId)
  if (!release || !module) return null

  return (
    <div className={styles.card}>
      <div>
        <div className={styles.title}>
          {module.name} {module.version} for {lineLabel(line)}
        </div>
        <div className={styles.links}>
          Released in <Link to={embrRoutes.release(release.date)}>{release.date}</Link>.{' '}
          <Link to={`${embrRoutes.moduleChangelog(moduleId)}?line=${line}`}>Changelog</Link>
          {' | '}
          <Link to={`${embrRoutes.downloads}?line=${line}`}>All downloads</Link>
        </div>
      </div>
      <div className={styles.actions}>
        <a className="button button--primary" href={module.download.url} download>
          Download ({formatFileSize(module.download.size)})
        </a>
      </div>
    </div>
  )
}
