import Admonition from '@theme/Admonition'
import CodeBlock from '@theme/CodeBlock'
import type { ExpressionFunctionReference } from '../../../../scripts/embr/reference/types'
import { BundleHtml } from '../ScriptFunction/BundleHtml'
import { ParameterTable } from '../ScriptFunction/ParameterTable'
import { ScopeList } from '../ScriptFunction/ScopeList'

type ExpressionFunctionProps = {
  name: string
  expressionFunction: ExpressionFunctionReference | null
}

export default function ExpressionFunction({ name, expressionFunction }: ExpressionFunctionProps) {
  if (!expressionFunction) {
    return (
      <Admonition type="note">
        The reference for <code>{name}</code> isn't available for this version.
      </Admonition>
    )
  }
  const parameters = expressionFunction.parameters.map((parameter) => ({ ...parameter, type: null }))
  return (
    <>
      {expressionFunction.description && <BundleHtml as="p" html={expressionFunction.description} />}
      <CodeBlock language="text">{`${name}(${expressionFunction.arguments})`}</CodeBlock>
      {parameters.length > 0 && <ParameterTable parameters={parameters} />}
      {expressionFunction.returns && (
        <p>
          <strong>Returns</strong> <BundleHtml html={expressionFunction.returns} />
        </p>
      )}
      <ScopeList scopes={expressionFunction.scopes} />
    </>
  )
}
