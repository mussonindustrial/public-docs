const referenceDirectory = '_reference'

export const componentReferencePath = (id: string) => `${referenceDirectory}/components/${id}.json`

export const scriptFunctionReferencePath = (module: string, name: string) =>
  `${referenceDirectory}/scripting/${module}/${name}.json`

export const expressionFunctionReferencePath = (name: string) => `${referenceDirectory}/expressions/${name}.json`
