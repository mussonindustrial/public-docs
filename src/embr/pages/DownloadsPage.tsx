import Link from '@docusaurus/Link'
import Heading from '@theme/Heading'
import { DownloadTable } from '../components/DownloadTable'
import { EmbrPage } from '../components/EmbrPage'
import { LineTabs } from '../components/LineTabs'
import { formatPublishedDate } from '../format'
import type { DownloadsPageData } from '../page-types'
import { embrRoutes } from '../routes'

export default function DownloadsPage({ data }: { data: DownloadsPageData }) {
  return (
    <EmbrPage
      title="Embr Downloads"
      description="Choose your Ignition version to download the latest Embr modules. Install the .modl files from the Gateway's Config > Modules page."
    >
      <LineTabs items={data.lines}>
        {({ line, latest, previous }) => (
          <>
            <Heading as="h2">
              Release <Link to={embrRoutes.release(latest.date)}>{latest.date}</Link>
            </Heading>
            <p>Published {formatPublishedDate(latest.publishedAt)}.</p>
            <DownloadTable line={line} modules={latest.modules} />
            <Heading as="h3">Previous releases</Heading>
            <ul>
              {previous.map((release) => (
                <li key={release.name}>
                  <Link to={`${embrRoutes.release(release.date)}?line=${line}`}>{release.date}</Link>{' '}
                  ({formatPublishedDate(release.publishedAt)})
                </li>
              ))}
            </ul>
          </>
        )}
      </LineTabs>
    </EmbrPage>
  )
}
