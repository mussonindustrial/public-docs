export type ReleaseTag = {
  name: string
  line: string
  date: string
}

export type ModuleDownload = {
  fileName: string
  url: string
  size: number
  sha256: string | null
}

export type ReleasedModule = {
  id: string
  name: string
  version: string
  download: ModuleDownload
}

export type Release = ReleaseTag & {
  publishedAt: string | null
  tagMatchesShippedModules: boolean
  modules: ReleasedModule[]
}

export type ChangeKind = 'major' | 'minor' | 'patch'

export type Change = {
  kind: ChangeKind
  commit: string | null
  scope: string | null
  via: string | null
  markdown: string
}

export type ModuleVersion = {
  moduleId: string
  line: string
  version: string
  firstReleasedOn: string
  releasedOn: string[]
  changes: Change[]
}

export type ModuleSummary = {
  id: string
  name: string
}

export type Catalog = {
  lines: string[]
  modules: ModuleSummary[]
  releases: Release[]
  moduleVersions: ModuleVersion[]
}
