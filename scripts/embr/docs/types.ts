export type DocSet = {
  id: string
  name: string
  sourceDirectory: string
}

export type DocVersion = {
  name: string
  path: string
  line: string
  label: string
  moduleVersions: string[]
  sourceRef: string
  editBranch: string
  latest: boolean
  preview: boolean
}

export type DocSetManifest = DocSet & {
  pluginId: string
  versions: DocVersion[]
}
