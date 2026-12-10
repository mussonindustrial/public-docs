import { spawn } from 'node:child_process'
import { resolve } from 'node:path'
import { parsePreviewRefs } from './docs/preview-refs.ts'
import { generateSite } from './generate-site.ts'
import { resolveGitHubToken } from './github.ts'
import { findLocalEmbr } from './local-embr.ts'
import { watchLocalEmbr } from './watch-local-embr.ts'

const site = await generateSite({
  token: resolveGitHubToken(),
  previewRefs: parsePreviewRefs(process.env.EMBR_DOCS_PREVIEW),
  localEmbr: findLocalEmbr(),
})
watchLocalEmbr(site)

const docusaurusCli = resolve('node_modules/@docusaurus/core/bin/docusaurus.mjs')
const docusaurus = spawn(process.execPath, [docusaurusCli, 'start', ...process.argv.slice(2)], { stdio: 'inherit' })
docusaurus.on('exit', (code) => process.exit(code ?? 0))
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) process.on(signal, () => docusaurus.kill(signal))
