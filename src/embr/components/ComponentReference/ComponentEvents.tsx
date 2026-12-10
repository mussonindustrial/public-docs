import type { ComponentReference } from '../../../../scripts/embr/reference/types'
import { EventList } from './EventList'
import { MissingReference } from './MissingReference'

type ComponentEventsProps = {
  id: string
  component: ComponentReference | null
}

export default function ComponentEvents({ id, component }: ComponentEventsProps) {
  if (!component) return <MissingReference id={id} />
  return <EventList events={component.events} />
}
