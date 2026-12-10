import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { listFilesUnder } from '../file-tree.ts'
import type { Git } from '../git.ts'

export type DocSource = {
  ref: string
  worktree: string | null
  listFiles: (directory: string) => string[]
  readFiles: (paths: string[]) => Map<string, Buffer | null>
}

export function gitDocSource(git: Git, ref: string): DocSource {
  return {
    ref,
    worktree: null,
    listFiles: (directory) =>
      git
        .run('ls-tree', '-r', '--name-only', ref, `${directory}/`)
        .split('\n')
        .filter(Boolean)
        .map((path) => path.slice(directory.length + 1)),
    readFiles: (paths) => {
      const blobs = git.readBlobs(paths.map((path) => `${ref}:${path}`))
      return new Map(paths.map((path) => [path, blobs.get(`${ref}:${path}`) ?? null]))
    },
  }
}

export function worktreeDocSource(root: string, branch: string): DocSource {
  return {
    ref: branch,
    worktree: root,
    listFiles: (directory) => listFilesUnder(join(root, directory)),
    readFiles: (paths) => new Map(paths.map((path) => [path, readWorktreeFile(join(root, path))])),
  }
}

const readWorktreeFile = (path: string) => (existsSync(path) ? readFileSync(path) : null)
