import type { ComponentReference } from '../../../../scripts/embr/reference/types'
import { MissingReference } from './MissingReference'
import { VariantList } from './VariantList'

type ComponentVariantsProps = {
  id: string
  component: ComponentReference | null
}

export default function ComponentVariants({ id, component }: ComponentVariantsProps) {
  if (!component) return <MissingReference id={id} />
  return <VariantList variants={component.variants} />
}
