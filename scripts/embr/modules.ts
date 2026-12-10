import type { Git } from './git.ts'

export type ModuleSnapshot = {
  id: string
  name: string
  version: string
}

const moduleNamePattern = /name\.set\("([^"]+)"\)/

export function readModulesAt(git: Git, tag: string): ModuleSnapshot[] {
  const ids = listModuleIds(git, tag)
  const files = git.readFiles(ids.flatMap((id) => [packageSpec(tag, id), gradleSpec(tag, id)]))
  return ids.flatMap((id) => {
    const packageJson = files.get(packageSpec(tag, id))
    const gradle = files.get(gradleSpec(tag, id))
    if (!packageJson || !gradle) return []
    const name = moduleNamePattern.exec(gradle)?.[1] ?? id
    return [{ id, name, version: JSON.parse(packageJson).version }]
  })
}

function listModuleIds(git: Git, tag: string) {
  return git
    .run('ls-tree', '-d', '--name-only', tag, 'modules/')
    .split('\n')
    .filter(Boolean)
    .map((path) => path.replace(/^modules\//, ''))
}

const packageSpec = (tag: string, id: string) => `${tag}:modules/${id}/package.json`
const gradleSpec = (tag: string, id: string) => `${tag}:modules/${id}/build.gradle.kts`
