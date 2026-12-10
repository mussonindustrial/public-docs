import { EmbrPage } from '../components/EmbrPage'
import { LineTabs } from '../components/LineTabs'
import { VersionEntryCard } from '../components/VersionEntryCard'
import type { ModuleChangelogPageData } from '../page-types'

export default function ModuleChangelogPage({ data }: { data: ModuleChangelogPageData }) {
  return (
    <EmbrPage
      title={`${data.module.name} Changelog`}
      description={`Every ${data.module.name} version, newest first, with the release that shipped it.`}
    >
      <LineTabs items={data.lines}>
        {({ versions }) =>
          versions.map((entry) => (
            <VersionEntryCard key={entry.version} entry={entry} title={entry.version} />
          ))
        }
      </LineTabs>
    </EmbrPage>
  )
}
