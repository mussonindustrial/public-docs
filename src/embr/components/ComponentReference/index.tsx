import Admonition from '@theme/Admonition'
import Heading from '@theme/Heading'
import type { ComponentReference as ComponentReferenceData } from '../../../../scripts/embr/reference/types'
import { EventList } from './EventList'
import { PropertyTable } from './PropertyTable'
import { VariantList } from './VariantList'

type ComponentReferenceProps = {
  id: string
  component: ComponentReferenceData | null
}

export default function ComponentReference({ id, component }: ComponentReferenceProps) {
  if (!component) {
    return (
      <Admonition type="note">
        The reference for <code>{id}</code> isn't available for this version.
      </Admonition>
    )
  }
  return (
    <>
      <p>
        Component type <code>{component.id}</code>
        {component.paletteCategory && <>, in the <strong>{component.paletteCategory}</strong> palette</>}.
      </p>
      {component.deprecated && <Admonition type="caution">This component is deprecated.</Admonition>}
      {component.props && (
        <>
          <Heading as="h3">Properties</Heading>
          <PropertyTable schema={component.props} />
        </>
      )}
      {component.events.length > 0 && (
        <>
          <Heading as="h3">Events</Heading>
          <EventList events={component.events} />
        </>
      )}
      {component.variants.length > 0 && (
        <>
          <Heading as="h3">Palette variants</Heading>
          <VariantList variants={component.variants} />
        </>
      )}
    </>
  )
}
