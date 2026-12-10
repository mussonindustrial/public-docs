import {
  useActiveDocContext,
  useActivePluginAndVersion,
  useVersions,
} from '@docusaurus/plugin-content-docs/client'
import { usePluginData } from '@docusaurus/useGlobalData'
import type { DocSetManifest, DocVersion } from '../../scripts/embr/docs/types'
import { isEmbrDocsPlugin } from './embr-docs'

export type EmbrDocsVersions = {
  docSet: DocSetManifest
  activeVersion: DocVersion
  latestOfLine: (line: string) => DocVersion
  linkTo: (version: DocVersion) => string
}

export function useActiveEmbrDocsPluginId(): string | null {
  const active = useActivePluginAndVersion()
  const pluginId = active?.activePlugin.pluginId
  return active?.activeVersion && isEmbrDocsPlugin(pluginId) ? pluginId! : null
}

export function useEmbrDocsVersions(pluginId: string): EmbrDocsVersions {
  const manifest = usePluginData('embr-docs-manifest') as DocSetManifest[]
  const docSet = manifest.find((candidate) => candidate.pluginId === pluginId)!
  const versions = useVersions(pluginId)
  const { activeVersion, alternateDocVersions } = useActiveDocContext(pluginId)

  const linkTo = (target: DocVersion) => {
    const alternate = alternateDocVersions[target.name]
    if (alternate) return alternate.path
    const version = versions.find((candidate) => candidate.name === target.name)!
    return version.docs.find((doc) => doc.id === version.mainDocId)!.path
  }

  return {
    docSet,
    activeVersion: docSet.versions.find((version) => version.name === activeVersion!.name)!,
    latestOfLine: (line) => docSet.versions.find((version) => version.line === line && version.latest)!,
    linkTo,
  }
}
