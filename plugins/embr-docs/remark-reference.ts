import { existsSync } from 'node:fs'
import { join, sep } from 'node:path'
import {
  defaultImport,
  expressionAttribute,
  identifier,
  type JsxElement,
  type MdxNode,
  nullLiteral,
} from './mdx-nodes'
import { type ReferenceTag, referenceTags } from './reference-tags'

type VFile = { path: string }

const versionDirectoryPattern = /^(.*_versioned_docs\/version-[^/]+)\//

const toPosixPath = (path: string) => path.split(sep).join('/')

export function remarkReference() {
  return (tree: MdxNode, file: VFile) => {
    const versionDirectory = versionDirectoryPattern.exec(toPosixPath(file.path))?.[1]
    if (!versionDirectory) return

    const imports = new Map<string, string>()
    visitReferenceTags(tree, (element, tag) => {
      const attribute = (name: string) => String(element.attributes.find((candidate) => candidate.name === name)?.value)
      const referencePath = toPosixPath(join(versionDirectory, tag.path(attribute)))
      if (!existsSync(referencePath)) {
        element.attributes.push(expressionAttribute(tag.prop, nullLiteral))
        return
      }
      if (!imports.has(referencePath)) imports.set(referencePath, `reference${imports.size}`)
      element.attributes.push(expressionAttribute(tag.prop, identifier(imports.get(referencePath)!)))
    })
    const importNodes = [...imports].map(([path, name]) => defaultImport(name, path))
    tree.children = [...importNodes, ...(tree.children ?? [])]
  }
}

function visitReferenceTags(node: MdxNode, visit: (element: JsxElement, tag: ReferenceTag) => void) {
  const tag = node.type === 'mdxJsxFlowElement' ? referenceTags[(node as JsxElement).name ?? ''] : undefined
  if (tag) visit(node as JsxElement, tag)
  for (const child of node.children ?? []) visitReferenceTags(child, visit)
}
