import type { VersionBump } from '../../src/embr/page-types'

const parseVersion = (version: string) => version.split('.').map(Number)

export function compareVersions(a: string, b: string) {
  const [left, right] = [parseVersion(a), parseVersion(b)]
  for (let index = 0; index < 3; index++) {
    const difference = (left[index] ?? 0) - (right[index] ?? 0)
    if (difference !== 0) return difference
  }
  return 0
}

export function bumpBetween(previous: string | undefined, current: string): VersionBump {
  if (!previous) return 'initial'
  const [previousParts, currentParts] = [parseVersion(previous), parseVersion(current)]
  if (currentParts[0] !== previousParts[0]) return 'major'
  if (currentParts[1] !== previousParts[1]) return 'minor'
  return 'patch'
}
