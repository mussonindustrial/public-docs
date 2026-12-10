export const embrRoutes = {
  downloads: '/embr/downloads',
  releases: '/embr/releases',
  release: (date: string) => `/embr/releases/${date}`,
  moduleChangelog: (moduleId: string) => `/embr/${moduleId}/changelog`,
  moduleVersion: (moduleId: string, line: string, version: string) =>
    `/embr/${moduleId}/changelog?line=${line}#${versionAnchor(version)}`,
}

export const versionAnchor = (version: string) => `v${version.replaceAll('.', '-')}`
