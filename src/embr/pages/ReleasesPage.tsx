import Link from '@docusaurus/Link'
import { EmbrPage } from '../components/EmbrPage'
import { formatPublishedDate, lineLabel } from '../format'
import type { ReleasesPageData } from '../page-types'
import { embrRoutes } from '../routes'

export default function ReleasesPage({ data }: { data: ReleasesPageData }) {
  return (
    <EmbrPage
      title="Embr Releases"
      description="Every Embr release, with the module versions it shipped for each Ignition version."
    >
      <table>
        <thead>
          <tr>
            <th>Release</th>
            <th>Published</th>
            <th>Ignition versions</th>
          </tr>
        </thead>
        <tbody>
          {data.releases.map((release) => (
            <tr key={release.date}>
              <td>
                <Link to={embrRoutes.release(release.date)}>{release.date}</Link>
              </td>
              <td>{formatPublishedDate(release.publishedAt)}</td>
              <td>{release.lines.map((line) => lineLabel(line.line)).join(', ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </EmbrPage>
  )
}
