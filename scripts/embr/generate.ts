import { parsePreviewRefs } from './docs/preview-refs.ts'
import { generateSite } from './generate-site.ts'

await generateSite({
  token: process.env.GITHUB_TOKEN,
  previewRefs: parsePreviewRefs(process.env.EMBR_DOCS_PREVIEW),
  localEmbr: null,
})
