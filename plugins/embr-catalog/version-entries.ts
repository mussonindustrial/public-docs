import { marked } from 'marked'
import type { Catalog, Change, ModuleVersion } from '../../scripts/embr/types'
import type { RenderedChange, VersionEntry } from '../../src/embr/page-types'
import { bumpBetween, compareVersions } from './semver'

export function buildVersionEntries(catalog: Catalog): VersionEntry[] {
  const moduleNames = new Map(catalog.modules.map((module) => [module.id, module.name]))
  const publishedAt = new Map(
    catalog.releases.map((release) => [`${release.line}|${release.date}`, release.publishedAt]),
  )
  const history = groupByModuleLine(catalog.moduleVersions)

  return catalog.moduleVersions.map((moduleVersion) => {
    const lineHistory = history.get(moduleLineKey(moduleVersion))!
    const previous = lineHistory[lineHistory.indexOf(moduleVersion) - 1]
    return {
      moduleId: moduleVersion.moduleId,
      moduleName: moduleNames.get(moduleVersion.moduleId) ?? moduleVersion.moduleId,
      line: moduleVersion.line,
      version: moduleVersion.version,
      bump: bumpBetween(previous?.version, moduleVersion.version),
      firstReleasedOn: moduleVersion.firstReleasedOn,
      publishedAt: publishedAt.get(`${moduleVersion.line}|${moduleVersion.firstReleasedOn}`) ?? null,
      changes: moduleVersion.changes.map(renderChange),
    }
  })
}

function groupByModuleLine(moduleVersions: ModuleVersion[]) {
  const history = new Map<string, ModuleVersion[]>()
  for (const moduleVersion of moduleVersions) {
    const key = moduleLineKey(moduleVersion)
    history.set(key, [...(history.get(key) ?? []), moduleVersion])
  }
  for (const versions of history.values()) {
    versions.sort((a, b) => compareVersions(a.version, b.version))
  }
  return history
}

function renderChange({ markdown, ...change }: Change): RenderedChange {
  return { ...change, html: marked.parse(markdown, { async: false }) }
}

const moduleLineKey = ({ moduleId, line }: { moduleId: string; line: string }) => `${moduleId}|${line}`
