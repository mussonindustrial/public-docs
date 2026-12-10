import type { Catalog, Release } from '../../scripts/embr/types'
import type {
  DownloadsPageData,
  ModuleChangelogPageData,
  ReleasePageData,
  ReleasesPageData,
  ReleaseSummary,
  VersionEntry,
} from '../../src/embr/page-types'
import { compareVersions } from './semver'

export function toDownloadsPage(catalog: Catalog): DownloadsPageData {
  return {
    lines: catalog.lines.map((line) => {
      const [latest, ...previous] = catalog.releases.filter((release) => release.line === line)
      return { line, latest, previous }
    }),
  }
}

export function toReleasesPage(catalog: Catalog): ReleasesPageData {
  return { releases: summarizeReleasesByDate(catalog) }
}

export function toReleasePages(catalog: Catalog, entries: VersionEntry[]): ReleasePageData[] {
  return summarizeReleasesByDate(catalog).map(({ date, publishedAt, lines }) => ({
    date,
    publishedAt,
    lines: lines.map((release) => {
      const updates = entries.filter(
        (entry) => entry.line === release.line && entry.firstReleasedOn === date,
      )
      const updatedIds = new Set(updates.map((entry) => entry.moduleId))
      return {
        line: release.line,
        release,
        updates: updates.sort((a, b) => a.moduleName.localeCompare(b.moduleName)),
        unchanged: release.modules.filter((module) => !updatedIds.has(module.id)),
      }
    }),
  }))
}

export function toModuleChangelogPages(
  catalog: Catalog,
  entries: VersionEntry[],
): ModuleChangelogPageData[] {
  return catalog.modules.map((module) => ({
    module,
    lines: catalog.lines
      .map((line) => ({
        line,
        versions: entries
          .filter((entry) => entry.moduleId === module.id && entry.line === line)
          .sort((a, b) => compareVersions(b.version, a.version)),
      }))
      .filter((history) => history.versions.length > 0),
  }))
}

function summarizeReleasesByDate(catalog: Catalog): ReleaseSummary[] {
  const byDate = new Map<string, Release[]>()
  for (const release of catalog.releases) {
    byDate.set(release.date, [...(byDate.get(release.date) ?? []), release])
  }
  return [...byDate].map(([date, lines]) => ({
    date,
    publishedAt: lines[0].publishedAt,
    lines: lines.sort((a, b) => catalog.lines.indexOf(a.line) - catalog.lines.indexOf(b.line)),
  }))
}
