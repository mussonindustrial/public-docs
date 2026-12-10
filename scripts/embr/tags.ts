import type { Git } from './git.ts'
import type { ReleaseTag } from './types.ts'

const releaseTagPattern = /^releases\/([^/]+)\/(\d{4}\.\d{1,2}\.\d{1,2})$/

export function listReleaseTags(git: Git): ReleaseTag[] {
  return git
    .run('tag', '--list', 'releases/*')
    .split('\n')
    .map(parseReleaseTag)
    .filter((tag): tag is ReleaseTag => tag !== null)
    .sort(compareReleaseTags)
}

function parseReleaseTag(name: string): ReleaseTag | null {
  const match = releaseTagPattern.exec(name.trim())
  return match ? { name: name.trim(), line: match[1], date: match[2] } : null
}

export function compareNumerically(a: string, b: string) {
  return a.localeCompare(b, 'en', { numeric: true })
}

function compareReleaseTags(a: ReleaseTag, b: ReleaseTag) {
  return compareNumerically(a.date, b.date) || compareNumerically(a.line, b.line)
}
