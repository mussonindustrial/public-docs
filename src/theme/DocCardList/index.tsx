import { useCurrentSidebarSiblings, useDoc } from '@docusaurus/plugin-content-docs/client'
import type { PropSidebarItem } from '@docusaurus/plugin-content-docs'
import DocCardList from '@theme-original/DocCardList'
import type { Props } from '@theme/DocCardList'

export default function DocCardListWrapper(props: Props) {
  return props.items ? <DocCardList {...props} /> : <SiblingDocCardList {...props} />
}

function SiblingDocCardList(props: Props) {
  const siblings = useCurrentSidebarSiblings()
  const { metadata } = useDoc()
  const isCurrentDoc = (item: PropSidebarItem) => item.type === 'link' && item.docId === metadata.id
  return <DocCardList {...props} items={siblings.filter((item) => !isCurrentDoc(item))} />
}
