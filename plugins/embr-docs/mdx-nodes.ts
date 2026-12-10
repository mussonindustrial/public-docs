export type MdxNode = { type: string; children?: MdxNode[]; [key: string]: unknown }
export type JsxAttribute = { type: string; name: string; value: unknown }
export type JsxElement = MdxNode & { name: string | null; attributes: JsxAttribute[] }

export const nullLiteral = { type: 'Literal', value: null, raw: 'null' }

export const identifier = (name: string) => ({ type: 'Identifier', name })

export function expressionAttribute(name: string, expression: object): JsxAttribute {
  return {
    type: 'mdxJsxAttribute',
    name,
    value: {
      type: 'mdxJsxAttributeValueExpression',
      value: '',
      data: { estree: program([{ type: 'ExpressionStatement', expression }]) },
    },
  }
}

export function defaultImport(name: string, path: string): MdxNode {
  return {
    type: 'mdxjsEsm',
    value: `import ${name} from ${JSON.stringify(path)}`,
    data: {
      estree: program([
        {
          type: 'ImportDeclaration',
          specifiers: [{ type: 'ImportDefaultSpecifier', local: identifier(name) }],
          source: { type: 'Literal', value: path, raw: JSON.stringify(path) },
        },
      ]),
    },
  }
}

const program = (body: object[]) => ({ type: 'Program', sourceType: 'module', body })
