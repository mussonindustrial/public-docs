import type { Change, ChangeKind } from './types.ts'

export type PackageRef = {
  name: string
  version: string
}

export type ChangelogVersion = {
  changes: Change[]
  dependencyCommits: string[]
  dependencies: PackageRef[]
}

type ChangelogEntry = {
  kind: ChangeKind
  commit: string | null
  lines: string[]
}

const versionHeading = /^## (\S+)\s*$/
const kindHeading = /^### (Major|Minor|Patch) Changes\s*$/
const entryStart = /^- (?:([0-9a-f]{7,40}): )?(.*)$/
const scopePrefix = /^\(([^)]+)\)\s*(?:-\s*)?(.*)$/
const dependencyUpdate = /^Updated dependencies \[([^\]]*)\]/
const dependencyRef = /^- (@?[^@\s]+)@(\S+)$/

export function parseChangelog(markdown: string): Map<string, ChangelogVersion> {
  const versions = new Map<string, ChangelogVersion>()
  let current: ChangelogVersion | null = null
  let kind: ChangeKind | null = null
  let entry: ChangelogEntry | null = null

  const finishEntry = () => {
    if (entry && current) recordEntry(current, entry)
    entry = null
  }

  for (const line of markdown.split(/\r?\n/)) {
    const versionMatch = versionHeading.exec(line)
    const kindMatch = kindHeading.exec(line)
    const entryMatch = entryStart.exec(line)
    if (versionMatch) {
      finishEntry()
      current = { changes: [], dependencyCommits: [], dependencies: [] }
      versions.set(versionMatch[1], current)
      kind = null
    } else if (kindMatch) {
      finishEntry()
      kind = kindMatch[1].toLowerCase() as ChangeKind
    } else if (entryMatch && kind) {
      finishEntry()
      entry = { kind, commit: entryMatch[1] ?? null, lines: [entryMatch[2]] }
    } else if (entry && line.startsWith('  ')) {
      entry.lines.push(line.slice(2))
    }
  }
  finishEntry()
  return versions
}

function recordEntry(version: ChangelogVersion, entry: ChangelogEntry) {
  const dependencyMatch = dependencyUpdate.exec(entry.lines[0])
  if (!dependencyMatch) {
    version.changes.push(toChange(entry))
    return
  }
  version.dependencyCommits.push(...dependencyMatch[1].split(',').map((commit) => commit.trim()))
  for (const line of entry.lines.slice(1)) {
    const refMatch = dependencyRef.exec(line.trim())
    if (refMatch) version.dependencies.push({ name: refMatch[1], version: refMatch[2] })
  }
}

function toChange({ kind, commit, lines }: ChangelogEntry): Change {
  const [summary, ...details] = lines
  const scopeMatch = scopePrefix.exec(summary)
  const description = scopeMatch ? scopeMatch[2] : summary
  return {
    kind,
    commit,
    scope: scopeMatch?.[1] ?? null,
    via: null,
    markdown: [description, ...details].join('\n').trim(),
  }
}
