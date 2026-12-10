import type { PluginConfig } from '@docusaurus/types'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { DocSetManifest, DocVersion } from '../../scripts/embr/docs/types'

const manifestPath = 'generated/embr/docs.json'
const embrRepository = 'https://github.com/mussonindustrial/embr'

export function embrDocsPlugins(siteDir: string): PluginConfig[] {
  return readManifest(siteDir).map((docSet) => [
    '@docusaurus/plugin-content-docs',
    {
      id: docSet.pluginId,
      path: join(manifestPath, '..'),
      routeBasePath: `embr/${docSet.id}`,
      includeCurrentVersion: false,
      lastVersion: docSet.versions[0].line,
      versions: Object.fromEntries(docSet.versions.map((version) => [version.line, versionOptions(version)])),
      editUrl: ({ version, docPath }: { version: string; docPath: string }) =>
        editUrl(docSet, docSet.versions.find((candidate) => candidate.line === version)!, docPath),
      sidebarCollapsible: true,
    },
  ])
}

function readManifest(siteDir: string): DocSetManifest[] {
  const path = join(siteDir, manifestPath)
  if (!existsSync(path)) {
    throw new Error(`Missing ${manifestPath}. Run \`npm run embr:generate\` first.`)
  }
  return JSON.parse(readFileSync(path, 'utf8'))
}

function versionOptions(version: DocVersion) {
  return {
    label: version.label,
    path: version.line,
    banner: 'none' as const,
    noIndex: version.preview,
  }
}

const editUrl = (docSet: DocSetManifest, version: DocVersion, docPath: string) =>
  `${embrRepository}/edit/${version.editBranch}/${docSet.sourceDirectory}/${docPath}`
