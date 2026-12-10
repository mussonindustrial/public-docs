import type {
  ChangeKind,
  ModuleSummary,
  Release,
  ReleasedModule,
} from '../../scripts/embr/types'

export type VersionBump = ChangeKind | 'initial'

export type RenderedChange = {
  kind: ChangeKind
  commit: string | null
  scope: string | null
  via: string | null
  html: string
}

export type VersionEntry = {
  moduleId: string
  moduleName: string
  line: string
  version: string
  bump: VersionBump
  firstReleasedOn: string
  publishedAt: string | null
  changes: RenderedChange[]
}

export type LineDownloads = {
  line: string
  latest: Release
  previous: Release[]
}

export type DownloadsPageData = {
  lines: LineDownloads[]
}

export type ReleaseSummary = {
  date: string
  publishedAt: string | null
  lines: Release[]
}

export type ReleasesPageData = {
  releases: ReleaseSummary[]
}

export type ReleaseLineDetails = {
  line: string
  release: Release
  updates: VersionEntry[]
  unchanged: ReleasedModule[]
}

export type ReleasePageData = {
  date: string
  publishedAt: string | null
  lines: ReleaseLineDetails[]
}

export type ModuleLineHistory = {
  line: string
  versions: VersionEntry[]
}

export type ModuleChangelogPageData = {
  module: ModuleSummary
  lines: ModuleLineHistory[]
}

export type CatalogGlobalData = {
  latestReleases: Release[]
}
