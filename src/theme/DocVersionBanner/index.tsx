import Link from '@docusaurus/Link'
import DocVersionBanner from '@theme-original/DocVersionBanner'
import type { Props } from '@theme/DocVersionBanner'
import { useActiveEmbrDocsPluginId, useEmbrDocsVersions } from '@site/src/embr/docs-versions'
import { lineLabel } from '@site/src/embr/format'

export default function DocVersionBannerWrapper(props: Props) {
  const pluginId = useActiveEmbrDocsPluginId()
  return pluginId ? <OlderVersionBanner pluginId={pluginId} /> : <DocVersionBanner {...props} />
}

function OlderVersionBanner({ pluginId }: { pluginId: string }) {
  const { docSet, activeVersion, latestOfLine, linkTo } = useEmbrDocsVersions(pluginId)
  if (activeVersion.latest) return null
  const latest = latestOfLine(activeVersion.line)
  return (
    <div className="alert alert--warning margin-bottom--md" role="alert">
      These docs are for {docSet.name} {activeVersion.label} on {lineLabel(activeVersion.line)}. The latest is{' '}
      <Link to={linkTo(latest)}>{latest.label}</Link>.
    </div>
  )
}
