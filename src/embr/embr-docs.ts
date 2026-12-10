const embrDocsPluginPrefix = 'embr-'

export const isEmbrDocsPlugin = (pluginId: string | undefined) =>
  pluginId?.startsWith(embrDocsPluginPrefix) ?? false

export const docSetIdOf = (pluginId: string) => pluginId.slice(embrDocsPluginPrefix.length)
