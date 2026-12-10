import Admonition from '@theme/Admonition'
import CodeBlock from '@theme/CodeBlock'
import type { ScriptFunctionPageData } from '../../../../scripts/embr/reference/types'
import { BundleHtml } from './BundleHtml'
import { ParameterTable } from './ParameterTable'
import { ScopeList } from './ScopeList'

type ScriptFunctionProps = {
  module: string
  name: string
  scriptFunction: ScriptFunctionPageData | null
}

export default function ScriptFunction({ module, name, scriptFunction }: ScriptFunctionProps) {
  if (!scriptFunction) {
    return (
      <Admonition type="note">
        The reference for <code>{`${module}.${name}`}</code> isn't available for this version.
      </Admonition>
    )
  }
  const parameterNames = scriptFunction.parameters.map((parameter) => parameter.name).join(', ')
  return (
    <>
      {scriptFunction.deprecation && <Admonition type="caution">{scriptFunction.deprecation}</Admonition>}
      {scriptFunction.description && <BundleHtml as="p" html={scriptFunction.description} />}
      <CodeBlock language="python">{`${module}.${name}(${parameterNames})`}</CodeBlock>
      {scriptFunction.parameters.length > 0 && <ParameterTable parameters={scriptFunction.parameters} />}
      {scriptFunction.returns && (
        <p>
          <strong>Returns</strong> <code>{scriptFunction.returns.type}</code>
          {scriptFunction.returns.description && (
            <>
              {' '}
              <BundleHtml html={scriptFunction.returns.description} />
            </>
          )}
        </p>
      )}
      <ScopeList scopes={scriptFunction.scopes} />
    </>
  )
}
