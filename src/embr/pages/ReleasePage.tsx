import Link from '@docusaurus/Link'
import Heading from '@theme/Heading'
import { DownloadTable } from '../components/DownloadTable'
import { EmbrPage } from '../components/EmbrPage'
import { LineTabs } from '../components/LineTabs'
import { VersionEntryCard } from '../components/VersionEntryCard'
import { formatPublishedDate } from '../format'
import type { ReleasePageData } from '../page-types'
import { embrRoutes } from '../routes'

export default function ReleasePage({ data }: { data: ReleasePageData }) {
  return (
    <EmbrPage
      title={`Embr ${data.date}`}
      description={`Published ${formatPublishedDate(data.publishedAt)}.`}
    >
      <LineTabs items={data.lines}>
        {({ line, release, updates, unchanged }) => (
          <>
            <DownloadTable line={line} modules={release.modules} />
            <Heading as="h2">What changed</Heading>
            {updates.map((entry) => (
              <VersionEntryCard
                key={entry.moduleId}
                entry={entry}
                title={`${entry.moduleName} ${entry.version}`}
              />
            ))}
            {unchanged.length > 0 && (
              <p>
                Unchanged:{' '}
                {unchanged.map((module, index) => (
                  <span key={module.id}>
                    {index > 0 && ', '}
                    <Link to={embrRoutes.moduleVersion(module.id, line, module.version)}>
                      {module.name} {module.version}
                    </Link>
                  </span>
                ))}
              </p>
            )}
          </>
        )}
      </LineTabs>
    </EmbrPage>
  )
}
