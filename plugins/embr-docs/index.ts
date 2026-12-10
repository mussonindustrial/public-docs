import type { Plugin, PluginConfig } from '@docusaurus/types'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { DocSetManifest, DocVersion } from '../../scripts/embr/docs/types'
import { embrRoutes } from '../../src/embr/routes'
import { remarkReference } from './remark-reference'
import { homeFirstSidebarItems } from './sidebar-items'

const manifestPath = 'generated/embr/docs.json'
const embrRepository = 'https://github.com/mussonindustrial/embr'

export function embrDocsPlugins(siteDir: string): PluginConfig[] {
  const manifest = readManifest(siteDir)
  return [docsManifestPlugin(manifest), ...manifest.map(docSetPlugin)]
}

function docsManifestPlugin(manifest: DocSetManifest[]): PluginConfig {
  return (): Plugin => ({
    name: 'embr-docs-manifest',
    async contentLoaded({ actions }) {
      actions.setGlobalData(manifest)
      for (const docSet of manifest) {
        actions.addRoute({
          path: embrRoutes.docSetHome(docSet.id),
          component: '@site/src/embr/pages/DocSetHomePage',
          exact: true,
          props: { pluginId: docSet.pluginId },
        })
      }
    },
  })
}

function docSetPlugin(docSet: DocSetManifest): PluginConfig {
  const versionsByName = new Map(docSet.versions.map((version) => [version.name, version]))
  return [
    '@docusaurus/plugin-content-docs',
    {
      id: docSet.pluginId,
      path: join(manifestPath, '..'),
      routeBasePath: `embr/${docSet.id}`,
      includeCurrentVersion: false,
      lastVersion: docSet.versions[0].name,
      versions: Object.fromEntries(docSet.versions.map((version) => [version.name, versionOptions(version)])),
      editUrl: ({ version, docPath }: { version: string; docPath: string }) =>
        editUrl(docSet, versionsByName.get(version)!, docPath),
      sidebarCollapsible: true,
      sidebarItemsGenerator: homeFirstSidebarItems,
      remarkPlugins: [remarkReference],
    },
  ]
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
    path: version.path,
    banner: 'none' as const,
    noIndex: version.preview || !version.latest,
  }
}

const editUrl = (docSet: DocSetManifest, version: DocVersion, docPath: string) =>
  `${embrRepository}/edit/${version.editBranch}/${docSet.sourceDirectory}/${docPath}`
