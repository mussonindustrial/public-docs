import { useActiveEmbrDocsPluginId, useEmbrDocsVersions } from '@site/src/embr/docs-versions'
import { EmbrDropdown, type EmbrDropdownPlacement } from './EmbrDropdown'

export default function EmbrModuleVersionDropdown(placement: EmbrDropdownPlacement) {
  const pluginId = useActiveEmbrDocsPluginId()
  return pluginId ? <ModuleVersionDropdown pluginId={pluginId} {...placement} /> : null
}

function ModuleVersionDropdown({ pluginId, ...placement }: EmbrDropdownPlacement & { pluginId: string }) {
  const { docSet, activeVersion, linkTo } = useEmbrDocsVersions(pluginId)
  const lineVersions = docSet.versions.filter((version) => version.line === activeVersion.line)
  return (
    <EmbrDropdown
      {...placement}
      label={activeVersion.label}
      items={lineVersions.map((version) => ({
        label: version.latest ? `${version.label} (latest)` : version.label,
        to: linkTo(version),
        active: version.name === activeVersion.name,
      }))}
    />
  )
}
