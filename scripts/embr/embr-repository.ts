import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

const embrRemote = 'https://github.com/mussonindustrial/embr.git'
const managedClonePath = resolve('generated/embr.git')

export function prepareEmbrRepository(): string {
  const override = process.env.EMBR_REPOSITORY
  if (override) return resolve(override)
  syncManagedClone()
  return managedClonePath
}

function syncManagedClone() {
  if (!existsSync(managedClonePath)) {
    runGit('clone', '--bare', '--quiet', embrRemote, managedClonePath)
    return
  }
  runGit(
    '-C',
    managedClonePath,
    'fetch',
    '--quiet',
    '--prune',
    '--prune-tags',
    '--force',
    'origin',
    '+refs/heads/*:refs/heads/*',
    '+refs/tags/*:refs/tags/*',
  )
}

const runGit = (...args: string[]) => execFileSync('git', args, { stdio: 'inherit' })
