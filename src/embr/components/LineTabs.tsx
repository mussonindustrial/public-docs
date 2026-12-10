import TabItem from '@theme/TabItem'
import Tabs from '@theme/Tabs'
import type { ReactNode } from 'react'
import { lineLabel } from '../format'

type LineTabsProps<T extends { line: string }> = {
  items: T[]
  children: (item: T) => ReactNode
}

export function LineTabs<T extends { line: string }>({ items, children }: LineTabsProps<T>) {
  return (
    <Tabs groupId="embr-line" queryString="line">
      {items.map((item) => (
        <TabItem key={item.line} value={item.line} label={lineLabel(item.line)}>
          {children(item)}
        </TabItem>
      ))}
    </Tabs>
  )
}
