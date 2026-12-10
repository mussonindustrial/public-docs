export function BundleHtml({ html, as: Element = 'span' }: { html: string; as?: 'span' | 'p' }) {
  return <Element dangerouslySetInnerHTML={{ __html: html }} />
}
