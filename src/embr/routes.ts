export const embrRoutes = {
  docSetHome: (docSetId: string) => `/embr/${docSetId}/`,
  downloads: '/embr/downloads',
  releases: '/embr/releases',
  release: (date: string) => `/embr/releases/${date}`,
  moduleChangelog: (moduleId: string) => `/embr/${moduleId}/changelog`,
  moduleVersion: (moduleId: string, line: string, version: string) =>
    `/embr/${moduleId}/changelog?line=${line}#${versionAnchor(line, version)}`,
}

export const versionAnchor = (line: string, version: string) =>
  `ignition-${line}-v${version}`.replaceAll('.', '-')
