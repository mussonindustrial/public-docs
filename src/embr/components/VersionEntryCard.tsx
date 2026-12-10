import Link from '@docusaurus/Link'
import useBrokenLinks from '@docusaurus/useBrokenLinks'
import { formatPublishedDate } from '../format'
import type { VersionBump, VersionEntry } from '../page-types'
import { embrRoutes, versionAnchor } from '../routes'
import { ChangeList } from './ChangeList'
import styles from './VersionEntryCard.module.css'

const bumpBadges: Record<VersionBump, { label: string; className: string }> = {
  major: { label: 'Major', className: 'badge--danger' },
  minor: { label: 'Minor', className: 'badge--primary' },
  patch: { label: 'Patch', className: 'badge--secondary' },
  initial: { label: 'Initial', className: 'badge--success' },
}

type VersionEntryCardProps = {
  entry: VersionEntry
  title: string
}

export function VersionEntryCard({ entry, title }: VersionEntryCardProps) {
  const badge = bumpBadges[entry.bump]
  const anchor = versionAnchor(entry.line, entry.version)
  useBrokenLinks().collectAnchor(anchor)
  return (
    <section id={anchor} className={`${styles.entry} ${styles[entry.bump] ?? ''}`}>
      <div className={styles.header}>
        <h3>{title}</h3>
        <span className={`badge ${badge.className}`}>{badge.label}</span>
        <span className={styles.meta}>
          {formatPublishedDate(entry.publishedAt)} in{' '}
          <Link to={embrRoutes.release(entry.firstReleasedOn)}>release {entry.firstReleasedOn}</Link>
        </span>
      </div>
      {entry.changes.length > 0 ? (
        <ChangeList changes={entry.changes} />
      ) : (
        <p className={styles.empty}>Rebuilt against updated dependencies. No functional changes.</p>
      )}
    </section>
  )
}
