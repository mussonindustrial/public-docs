import { join } from 'node:path'
import { findClaimedExpressionFunctions } from './claimed-expression-functions.ts'
import { ensureCategory, frontMatter, writeGeneratedFile } from './generated-files.ts'
import { expressionFunctionReferencePath } from './reference-paths.ts'
import { relativeLink } from './relative-link.ts'
import type { ExpressionFunctionReference, ModuleReference } from './types.ts'

const expressionPagesDirectory = 'expressions'

export function writeExpressionPages(versionDirectory: string, reference: ModuleReference) {
  const claimed = findClaimedExpressionFunctions(versionDirectory)
  const functions = reference.expressionFunctions ?? []
  for (const expressionFunction of functions) {
    const path = join(versionDirectory, expressionFunctionReferencePath(expressionFunction.name))
    writeGeneratedFile(path, JSON.stringify(expressionFunction))
  }

  const categories = Map.groupBy(functions, (expressionFunction) => expressionFunction.category)
  for (const [category, categoryFunctions] of categories) {
    if (categoryFunctions.every((expressionFunction) => claimed.has(expressionFunction.name))) continue
    const directory = join(versionDirectory, expressionPagesDirectory)
    ensureCategory(directory, 'Expressions')
    const pagePath = join(directory, `${category.toLowerCase()}.mdx`)
    writeGeneratedFile(pagePath, categoryPage(category, categoryFunctions, claimed, pagePath))
  }
}

function categoryPage(
  category: string,
  functions: ExpressionFunctionReference[],
  claimed: Map<string, string>,
  pagePath: string,
) {
  const sections = functions.map((expressionFunction) => {
    const claimingFile = claimed.get(expressionFunction.name)
    const body = claimingFile
      ? `See [${expressionFunction.name}](${relativeLink(pagePath, claimingFile)}).`
      : `<ExpressionFunction name="${expressionFunction.name}" />`
    return `## ${expressionFunction.name}\n\n${body}`
  })
  return `${frontMatter({ title: category })}# ${category}\n\n${sections.join('\n\n')}\n`
}
