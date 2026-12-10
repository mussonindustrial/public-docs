import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { embrRoutes } from '../../../src/embr/routes.ts'
import type { DocSetManifest } from './types.ts'

const legacySlugs: Record<string, string> = {
  charts: 'embr-charts',
  core: 'embr-core',
  periscope: 'embr-periscope',
  thermo: 'embr-thermodynamics',
}

const legacyVersions = ['8.1']

export function writeRedirects(docSets: DocSetManifest[], staticDirectory: string) {
  const rules = docSets.flatMap((docSet) => legacyRules(docSet))
  writeFileSync(join(staticDirectory, '_redirects'), `${rules.join('\n')}\n`)
}

function legacyRules(docSet: DocSetManifest) {
  const slug = legacySlugs[docSet.id]
  if (!slug) return []
  const home = embrRoutes.docSetHome(docSet.id)
  const versionRules = legacyVersions.flatMap((legacyVersion) => {
    const version = docSet.versions.find((candidate) => candidate.path === legacyVersion)
    const target = version ? `${home}${version.path}/` : home
    return redirect(`/ignition/${legacyVersion}/${slug}`, target)
  })
  return [...versionRules, ...redirect(`/ignition/${slug}`, home)]
}

const redirect = (from: string, to: string) => [`${from} ${to} 301`, `${from}/* ${to} 301`]
