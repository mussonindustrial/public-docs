import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { LocalEmbr } from './docs/preview-sources.ts'

const siblingCheckout = '../embr'

export function findLocalEmbr(): LocalEmbr | null {
  const path = resolve(process.env.EMBR_WORKTREE ?? siblingCheckout)
  if (!existsSync(join(path, '.git'))) return null
  const branch = execFileSync('git', ['-C', path, 'rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).trim()
  return { path, branch }
}
