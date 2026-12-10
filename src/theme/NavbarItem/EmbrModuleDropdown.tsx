import { usePluginData } from '@docusaurus/useGlobalData'
import { useActiveEmbrDocsPluginId } from '@site/src/embr/docs-versions'
import { embrRoutes } from '@site/src/embr/routes'
import { coreDocSet } from '../../../scripts/embr/docs/doc-sets'
import type { DocSetManifest } from '../../../scripts/embr/docs/types'
import { EmbrDropdown, type EmbrDropdownPlacement } from './EmbrDropdown'

const defaultLabel = 'Ignition Modules'

export default function EmbrModuleDropdown(placement: EmbrDropdownPlacement) {
  const manifest = usePluginData('embr-docs-manifest') as DocSetManifest[]
  const activePluginId = useActiveEmbrDocsPluginId()
  const activeDocSet = manifest.find((docSet) => docSet.pluginId === activePluginId)
  const modules = manifest.filter((docSet) => docSet.id !== coreDocSet.id).sort((a, b) => a.name.localeCompare(b.name))
  return (
    <EmbrDropdown
      {...placement}
      label={activeDocSet?.name ?? defaultLabel}
      items={modules.map((docSet) => ({
        label: docSet.name,
        to: embrRoutes.docSetHome(docSet.id),
        active: docSet.pluginId === activePluginId,
      }))}
    />
  )
}
