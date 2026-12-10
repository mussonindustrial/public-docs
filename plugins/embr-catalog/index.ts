import type { LoadContext, Plugin } from '@docusaurus/types'
import type { Catalog } from '../../scripts/embr/types'
import type { CatalogGlobalData } from '../../src/embr/page-types'
import { embrRoutes } from '../../src/embr/routes'
import { readCatalog } from './catalog-file'
import {
  toDownloadsPage,
  toModuleChangelogPages,
  toReleasePages,
  toReleasesPage,
} from './page-data'
import { buildVersionEntries } from './version-entries'

const pageComponent = (name: string) => `@site/src/embr/pages/${name}`

export default function embrCatalogPlugin(context: LoadContext): Plugin<Catalog> {
  return {
    name: 'embr-catalog',

    async loadContent() {
      return readCatalog(context.siteDir)
    },

    async contentLoaded({ content: catalog, actions }) {
      const addPage = async (route: string, component: string, data: unknown) => {
        const dataFile = `${route.replace(/^\//, '').replaceAll('/', '-')}.json`
        const dataPath = await actions.createData(dataFile, JSON.stringify(data))
        actions.addRoute({
          path: context.baseUrl + route.replace(/^\//, ''),
          component: pageComponent(component),
          exact: true,
          modules: { data: dataPath },
        })
      }

      actions.setGlobalData({
        latestReleases: catalog.lines.map((line) => catalog.releases.find((release) => release.line === line)!),
      } satisfies CatalogGlobalData)

      const entries = buildVersionEntries(catalog)
      await addPage(embrRoutes.downloads, 'DownloadsPage', toDownloadsPage(catalog))
      await addPage(embrRoutes.releases, 'ReleasesPage', toReleasesPage(catalog))
      for (const release of toReleasePages(catalog, entries)) {
        await addPage(embrRoutes.release(release.date), 'ReleasePage', release)
      }
      for (const changelog of toModuleChangelogPages(catalog, entries)) {
        await addPage(embrRoutes.moduleChangelog(changelog.module.id), 'ModuleChangelogPage', changelog)
      }
    },
  }
}
