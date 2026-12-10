import type { PluginOptions } from '@docusaurus/plugin-content-docs'

type SidebarItemsGenerator = PluginOptions['sidebarItemsGenerator']
type SidebarItems = Awaited<ReturnType<SidebarItemsGenerator>>
type SidebarItem = SidebarItems[number]

const homeDocId = 'index'

export const homeFirstSidebarItems: SidebarItemsGenerator = async ({ defaultSidebarItemsGenerator, ...args }) =>
  moveHomeFirst(await defaultSidebarItemsGenerator(args))

const isHome = (item: SidebarItem) => item.type === 'doc' && item.id === homeDocId

const moveHomeFirst = (items: SidebarItems): SidebarItems => [
  ...items.filter(isHome),
  ...items.filter((item) => !isHome(item)),
]
