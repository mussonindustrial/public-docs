import {
  componentReferencePath,
  expressionFunctionReferencePath,
  scriptFunctionReferencePath,
} from '../../scripts/embr/reference/reference-paths'

type AttributeReader = (name: string) => string

export type ReferenceTag = {
  prop: string
  path: (attribute: AttributeReader) => string
}

const componentTag: ReferenceTag = {
  prop: 'component',
  path: (attribute) => componentReferencePath(attribute('id')),
}

export const referenceTags: Record<string, ReferenceTag> = {
  ComponentProperties: componentTag,
  ComponentEvents: componentTag,
  ComponentVariants: componentTag,
  ExpressionFunction: {
    prop: 'expressionFunction',
    path: (attribute) => expressionFunctionReferencePath(attribute('name')),
  },
  ScriptFunction: {
    prop: 'scriptFunction',
    path: (attribute) => scriptFunctionReferencePath(attribute('module'), attribute('name')),
  },
}
