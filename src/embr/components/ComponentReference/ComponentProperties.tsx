import type { SchemaSelection } from '../../../../scripts/embr/reference/schema-rows'
import type { ComponentReference } from '../../../../scripts/embr/reference/types'
import { MissingReference } from './MissingReference'
import { PropertyTable } from './PropertyTable'

type ComponentPropertiesProps = SchemaSelection & {
  id: string
  component: ComponentReference | null
}

export default function ComponentProperties({ id, component, path, depth }: ComponentPropertiesProps) {
  if (!component?.props) return <MissingReference id={id} />
  return <PropertyTable schema={component.props} selection={{ path, depth }} />
}
