export function parsePreviewRefs(setting: string | undefined): Map<string, string> {
  if (!setting) return new Map()
  return new Map(
    setting.split(',').map((entry) => {
      const [line, ref] = entry.split('=').map((part) => part.trim())
      if (!line || !ref) throw new Error(`EMBR_DOCS_PREVIEW entry "${entry}" must look like <line>=<git ref>`)
      return [line, ref]
    }),
  )
}
