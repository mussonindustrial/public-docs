import { parseChangelog, type ChangelogVersion } from './changelog.ts'
import type { Git } from './git.ts'

export type WorkspacePackage = {
  name: string
  directory: string
  changelog: Map<string, ChangelogVersion>
}

const packageJsonPath = /(^|\/)package\.json$/

export function readWorkspacePackages(git: Git, tag: string): Map<string, WorkspacePackage> {
  const directories = git
    .run('ls-tree', '-r', '--name-only', tag)
    .split('\n')
    .filter((path) => packageJsonPath.test(path) && !path.includes('node_modules'))
    .map((path) => path.replace(packageJsonPath, '$1').replace(/\/$/, ''))

  const specFor = (directory: string, file: string) =>
    `${tag}:${directory ? `${directory}/` : ''}${file}`
  const files = git.readFiles(
    directories.flatMap((directory) => [
      specFor(directory, 'package.json'),
      specFor(directory, 'CHANGELOG.md'),
    ]),
  )

  const packages = new Map<string, WorkspacePackage>()
  for (const directory of directories) {
    const { name } = JSON.parse(files.get(specFor(directory, 'package.json'))!)
    const changelog = files.get(specFor(directory, 'CHANGELOG.md'))
    packages.set(name, {
      name,
      directory,
      changelog: changelog ? parseChangelog(changelog) : new Map(),
    })
  }
  return packages
}

export function findModulePackage(packages: Map<string, WorkspacePackage>, moduleId: string) {
  return [...packages.values()].find((workspacePackage) => workspacePackage.directory === `modules/${moduleId}`)
}
