import { useActiveEmbrDocsPluginId, useEmbrDocsVersions } from '@site/src/embr/docs-versions'
import { lineLabel } from '@site/src/embr/format'
import { EmbrDropdown, type EmbrDropdownPlacement } from './EmbrDropdown'

export default function EmbrPlatformDropdown(placement: EmbrDropdownPlacement) {
  const pluginId = useActiveEmbrDocsPluginId()
  return pluginId ? <PlatformDropdown pluginId={pluginId} {...placement} /> : null
}

function PlatformDropdown({ pluginId, ...placement }: EmbrDropdownPlacement & { pluginId: string }) {
  const { docSet, activeVersion, latestOfLine, linkTo } = useEmbrDocsVersions(pluginId)
  const lines = [...new Set(docSet.versions.map((version) => version.line))]
  return (
    <EmbrDropdown
      {...placement}
      label={lineLabel(activeVersion.line)}
      items={lines.map((line) => ({
        label: lineLabel(line),
        to: linkTo(latestOfLine(line)),
        active: line === activeVersion.line,
      }))}
    />
  )
}
