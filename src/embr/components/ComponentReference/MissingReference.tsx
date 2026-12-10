import Admonition from '@theme/Admonition'

export function MissingReference({ id }: { id: string }) {
  return (
    <Admonition type="note">
      The reference for <code>{id}</code> isn't available for this version.
    </Admonition>
  )
}
