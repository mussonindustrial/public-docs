export type DocSet = {
  id: string
  name: string
  sourceDirectory: string
}

export type DocVersion = {
  line: string
  label: string
  sourceRef: string
  editBranch: string
  preview: boolean
}

export type DocSetManifest = DocSet & {
  pluginId: string
  versions: DocVersion[]
}
