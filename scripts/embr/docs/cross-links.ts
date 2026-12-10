const markdownFile = /\.mdx?$/

export function pinCrossLinksToLine(path: string, content: Buffer, line: string, docSetIds: string[]) {
  if (!markdownFile.test(path)) return content
  const docSets = docSetIds.join('|')
  const unversionedLink = new RegExp(`(\\]\\(|\\]: )/embr/(${docSets})/(?!${escape(line)}/)`, 'g')
  return Buffer.from(content.toString('utf8').replace(unversionedLink, `$1/embr/$2/${line}/`))
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
