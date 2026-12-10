import Heading from '@theme/Heading'
import type { EventReference } from '../../../../scripts/embr/reference/types'
import { PropertyTable } from './PropertyTable'

export function EventList({ events }: { events: EventReference[] }) {
  return (
    <>
      {events.map((event) => (
        <section key={event.name}>
          <Heading as="h4">
            <code>{event.name}</code>
          </Heading>
          {event.description && <p>{event.description}</p>}
          {event.schema && <PropertyTable schema={event.schema} />}
        </section>
      ))}
    </>
  )
}
