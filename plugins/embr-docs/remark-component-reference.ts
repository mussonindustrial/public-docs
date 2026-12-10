import { existsSync } from 'node:fs'
import { join, sep } from 'node:path'
import { componentReferenceDirectory } from '../../scripts/embr/reference/write-references'

const toPosixPath = (path: string) => path.split(sep).join('/')

type Node = { type: string; children?: Node[]; [key: string]: unknown }
type JsxAttribute = { type: string; name: string; value: unknown }
type JsxElement = Node & { name: string | null; attributes: JsxAttribute[] }
type VFile = { path: string }

const versionDirectoryPattern = /^(.*_versioned_docs\/version-[^/]+)\//
const componentTag = 'ComponentReference'

export function remarkComponentReference() {
  return (tree: Node, file: VFile) => {
    const versionDirectory = versionDirectoryPattern.exec(toPosixPath(file.path))?.[1]
    if (!versionDirectory) return

    const imports: Node[] = []
    visitComponentReferences(tree, (element) => {
      const id = element.attributes.find((attribute) => attribute.name === 'id')?.value
      const referencePath = toPosixPath(join(versionDirectory, componentReferenceDirectory, `${id}.json`))
      if (!existsSync(referencePath)) {
        element.attributes.push(expressionAttribute('component', { type: 'Literal', value: null, raw: 'null' }))
        return
      }
      const identifier = `componentReference${imports.length}`
      imports.push(defaultImport(identifier, referencePath))
      element.attributes.push(expressionAttribute('component', { type: 'Identifier', name: identifier }))
    })
    tree.children = [...imports, ...(tree.children ?? [])]
  }
}

function visitComponentReferences(node: Node, visit: (element: JsxElement) => void) {
  if (node.type === 'mdxJsxFlowElement' && (node as JsxElement).name === componentTag) visit(node as JsxElement)
  for (const child of node.children ?? []) visitComponentReferences(child, visit)
}

function expressionAttribute(name: string, expression: object): JsxAttribute {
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

function defaultImport(identifier: string, path: string): Node {
  return {
    type: 'mdxjsEsm',
    value: `import ${identifier} from ${JSON.stringify(path)}`,
    data: {
      estree: program([
        {
          type: 'ImportDeclaration',
          specifiers: [{ type: 'ImportDefaultSpecifier', local: { type: 'Identifier', name: identifier } }],
          source: { type: 'Literal', value: path, raw: JSON.stringify(path) },
        },
      ]),
    },
  }
}

const program = (body: object[]) => ({ type: 'Program', sourceType: 'module', body })
