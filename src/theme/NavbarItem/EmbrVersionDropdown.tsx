import { useActivePluginAndVersion } from '@docusaurus/plugin-content-docs/client'
import DocsVersionDropdownNavbarItem from '@theme/NavbarItem/DocsVersionDropdownNavbarItem'
import { isEmbrDocsPlugin } from '@site/src/embr/embr-docs'

type EmbrVersionDropdownProps = {
  position?: 'left' | 'right'
  mobile?: boolean
}

export default function EmbrVersionDropdown({ position, mobile }: EmbrVersionDropdownProps) {
  const active = useActivePluginAndVersion()
  if (!active || !isEmbrDocsPlugin(active.activePlugin.pluginId)) return null
  return (
    <DocsVersionDropdownNavbarItem
      docsPluginId={active.activePlugin.pluginId}
      dropdownItemsBefore={[]}
      dropdownItemsAfter={[]}
      items={[]}
      position={position}
      mobile={mobile}
    />
  )
}
